import Foundation

/// The whole app state is one JSON document in Application Support; leaflets are files beside it.
enum Store {
    private static var baseDir: URL {
        let d = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true)
        return d
    }

    private static var stateURL: URL { baseDir.appendingPathComponent("state.json") }
    private static var backupURL: URL { baseDir.appendingPathComponent("state.json.bak") }

    static var leafletDir: URL {
        let d = baseDir.appendingPathComponent("leaflets", isDirectory: true)
        try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true)
        return d
    }

    /// The saved state, nil if there is none yet, or "\u{0}READ_ERROR" if it exists but can't be read
    /// (the page then won't save over it).
    static func read() -> String? {
        let fm = FileManager.default
        let url = fm.fileExists(atPath: stateURL.path) ? stateURL : backupURL
        guard fm.fileExists(atPath: url.path) else { return nil }
        if let s = try? String(contentsOf: url, encoding: .utf8) { return s }
        return "\u{0}READ_ERROR"
    }

    /// Writes atomically and keeps the previous version as state.json.bak. Returns false if it failed.
    @discardableResult
    static func write(_ json: String) -> Bool {
        guard let data = json.data(using: .utf8) else { return false }
        let fm = FileManager.default
        if fm.fileExists(atPath: stateURL.path) {
            try? fm.removeItem(at: backupURL)
            try? fm.copyItem(at: stateURL, to: backupURL)
        }
        do {
            try data.write(to: stateURL, options: .atomic)
            return true
        } catch {
            return false
        }
    }

    /// An id for this installation that is never backed up or restored, so data restored from a
    /// backup onto another iPhone gets its own sync identity.
    static func installId() -> String {
        var url = baseDir.appendingPathComponent("install-id")
        if let s = try? String(contentsOf: url, encoding: .utf8), !s.isEmpty { return s }
        let id = UUID().uuidString
        try? id.write(to: url, atomically: true, encoding: .utf8)
        var rv = URLResourceValues()
        rv.isExcludedFromBackup = true
        try? url.setResourceValues(rv)
        return id
    }

    /// Only plain file names inside the leaflets folder are accepted.
    static func leafletURL(_ name: String) -> URL? {
        if name.isEmpty || name.contains("/") || name.contains("..") { return nil }
        return leafletDir.appendingPathComponent(name)
    }

    /// Sync files handed to AirDrop/Share contain personal data: remove old ones.
    static func cleanShareFiles() {
        let fm = FileManager.default
        let tmp = fm.temporaryDirectory
        guard let files = try? fm.contentsOfDirectory(at: tmp, includingPropertiesForKeys: nil) else { return }
        for f in files where f.lastPathComponent.hasPrefix("rezerva-") && f.pathExtension == "json" {
            try? fm.removeItem(at: f)
        }
    }
}
