import Foundation
import LocalAuthentication
import Security

/// The automatic, password-protected backup on iPhone: the app data plus every leaflet and photo,
/// sealed with BackupCodec and written to a folder the person chose (iCloud Drive or On My iPhone).
/// The password is kept in the Keychain, on this device only; the folder is kept as a bookmark.
enum BackupManager {
    static let prefix = "rezerva-backup-"
    static let ext = "rzb"
    static let keep = 4
    private static let service = "ie.rezerva.backup"
    private static let defaults = UserDefaults.standard

    // MARK: - Status

    /// {"folder": name or null, "pw": bool, "last": ms, "size": bytes, "err": text or null}
    static func status() -> String {
        var o: [String: Any] = [
            "pw": password() != nil,
            "last": defaults.double(forKey: "rzBackupLast"),
            "size": defaults.integer(forKey: "rzBackupSize"),
        ]
        if let f = folderURL()?.lastPathComponent { o["folder"] = f } else { o["folder"] = NSNull() }
        if let e = defaults.string(forKey: "rzBackupErr") { o["err"] = e } else { o["err"] = NSNull() }
        let d = (try? JSONSerialization.data(withJSONObject: o)) ?? Data()
        return String(data: d, encoding: .utf8) ?? "{}"
    }

    static func record(size: Int, error: String?) {
        if let e = error {
            defaults.set(e, forKey: "rzBackupErr")
        } else {
            defaults.set(Date().timeIntervalSince1970 * 1000, forKey: "rzBackupLast")
            defaults.set(size, forKey: "rzBackupSize")
            defaults.removeObject(forKey: "rzBackupErr")
        }
    }

    // MARK: - Folder

    static func setFolder(_ url: URL) -> String? {
        let scoped = url.startAccessingSecurityScopedResource()
        defer { if scoped { url.stopAccessingSecurityScopedResource() } }
        guard let bm = try? url.bookmarkData(options: [], includingResourceValuesForKeys: nil, relativeTo: nil) else { return nil }
        defaults.set(bm, forKey: "rzBackupFolder")
        defaults.removeObject(forKey: "rzBackupErr")
        return url.lastPathComponent
    }

    static func folderURL() -> URL? {
        guard let bm = defaults.data(forKey: "rzBackupFolder") else { return nil }
        var stale = false
        guard let url = try? URL(resolvingBookmarkData: bm, options: [], relativeTo: nil, bookmarkDataIsStale: &stale) else { return nil }
        if stale, let fresh = try? url.bookmarkData(options: [], includingResourceValuesForKeys: nil, relativeTo: nil) {
            defaults.set(fresh, forKey: "rzBackupFolder")
        }
        return url
    }

    /// Turns the automatic backup off: forgets the folder and the password. Backups already made stay.
    static func forget() {
        for k in ["rzBackupFolder", "rzBackupLast", "rzBackupSize", "rzBackupErr"] { defaults.removeObject(forKey: k) }
        let q: [CFString: Any] = [kSecClass: kSecClassGenericPassword, kSecAttrService: service]
        SecItemDelete(q as CFDictionary)
    }

    // MARK: - Password (Keychain, this device only, never in iCloud Keychain)

    @discardableResult
    static func setPassword(_ pw: String) -> Bool {
        guard pw.count >= 8, pw.count <= 200 else { return false }
        let base: [CFString: Any] = [kSecClass: kSecClassGenericPassword, kSecAttrService: service, kSecAttrAccount: "password"]
        SecItemDelete(base as CFDictionary)
        var add = base
        add[kSecValueData] = Data(pw.utf8)
        add[kSecAttrAccessible] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
        return SecItemAdd(add as CFDictionary, nil) == errSecSuccess
    }

    static func password() -> String? {
        let q: [CFString: Any] = [kSecClass: kSecClassGenericPassword, kSecAttrService: service, kSecAttrAccount: "password",
                                  kSecReturnData: true, kSecMatchLimit: kSecMatchLimitOne]
        var out: CFTypeRef?
        guard SecItemCopyMatching(q as CFDictionary, &out) == errSecSuccess, let d = out as? Data else { return nil }
        return String(data: d, encoding: .utf8)
    }

    /// Face ID, Touch ID or the passcode before the password is shown or printed. No passcode set: shown directly.
    static func confirmIdentity(reason: String, done: @escaping (Bool) -> Void) {
        let ctx = LAContext()
        var err: NSError?
        guard ctx.canEvaluatePolicy(.deviceOwnerAuthentication, error: &err) else {
            done(err?.code == LAError.passcodeNotSet.rawValue)
            return
        }
        ctx.evaluatePolicy(.deviceOwnerAuthentication, localizedReason: reason.isEmpty ? "Rezerva" : reason) { ok, _ in
            DispatchQueue.main.async { done(ok) }
        }
    }

    // MARK: - Making and restoring backups

    private static func safe(_ n: String) -> Bool {
        let allowed = CharacterSet(charactersIn: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789._-")
        // Photos and PDFs only (".bin" for an unknown type saved earlier): never a web page or script.
        let ext = (n as NSString).pathExtension.lowercased()
        return !n.isEmpty && n.count <= 120 && !n.hasPrefix(".") && n.unicodeScalars.allSatisfy { allowed.contains($0) }
            && ["pdf", "png", "jpg", "jpeg", "webp", "gif", "heic", "heif", "bin"].contains(ext)
    }

    static func build(state: String, leafJson: String) throws -> Data {
        guard let pw = password() else { throw NSError(domain: "rz", code: 1, userInfo: [NSLocalizedDescriptionKey: "password"]) }
        var entries: [(String, Data)] = [("state.json", Data(state.utf8))]
        let names = (try? JSONSerialization.jsonObject(with: Data(leafJson.utf8))) as? [String] ?? []
        for n in names where safe(n) {
            if let url = Store.leafletURL(n), let d = try? Data(contentsOf: url) { entries.append(("leaflets/" + n, d)) }
        }
        return try BackupCodec.seal(BackupCodec.pack(entries), password: pw)
    }

    static func fileName() -> String {
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.dateFormat = "yyyy-MM-dd"
        return prefix + f.string(from: Date()) + "." + ext
    }

    /// Writes today's file into the chosen folder and keeps the newest four. Returns the size.
    static func writeToFolder(_ data: Data) throws -> Int {
        guard let folder = folderURL() else { throw NSError(domain: "rz", code: 2, userInfo: [NSLocalizedDescriptionKey: "folder"]) }
        let scoped = folder.startAccessingSecurityScopedResource()
        defer { if scoped { folder.stopAccessingSecurityScopedResource() } }
        let dest = folder.appendingPathComponent(fileName())
        var coordErr: NSError?
        var writeErr: Error?
        NSFileCoordinator().coordinate(writingItemAt: dest, options: .forReplacing, error: &coordErr) { url in
            do { try data.write(to: url, options: .atomic) } catch { writeErr = error }
        }
        if let e = coordErr ?? writeErr { throw e }
        let fm = FileManager.default
        if let all = try? fm.contentsOfDirectory(at: folder, includingPropertiesForKeys: nil) {
            let ours = all.filter { $0.lastPathComponent.hasPrefix(prefix) && $0.pathExtension == ext }
                .sorted { $0.lastPathComponent > $1.lastPathComponent }
            for old in ours.dropFirst(keep) {
                NSFileCoordinator().coordinate(writingItemAt: old, options: .forDeleting, error: nil) { url in try? fm.removeItem(at: url) }
            }
        }
        return data.count
    }

    /// Opens a backup, puts its leaflets back and returns (state json, leaflet names as a JSON array).
    static func restore(_ file: Data, password: String) throws -> (String, String) {
        let entries = try BackupCodec.unpack(try BackupCodec.open(file, password: password))
        var state: String?
        var names: [String] = []
        for (name, data) in entries {
            if name == "state.json" { state = String(data: data, encoding: .utf8); continue }
            guard name.hasPrefix("leaflets/") else { continue }
            let n = String(name.dropFirst(9))
            guard safe(n), let url = Store.leafletURL(n) else { continue }
            let size = (try? FileManager.default.attributesOfItem(atPath: url.path)[.size] as? Int) ?? -1
            if size != data.count {
                guard (try? data.write(to: url, options: .atomic)) != nil else { continue }
            }
            names.append(n)
        }
        guard let s = state else { throw BackupCodec.Failure.badFormat }
        let nd = (try? JSONSerialization.data(withJSONObject: names)) ?? Data("[]".utf8)
        return (s, String(data: nd, encoding: .utf8) ?? "[]")
    }
}
