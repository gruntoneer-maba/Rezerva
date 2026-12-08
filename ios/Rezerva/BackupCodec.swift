import CommonCrypto
import CryptoKit
import Foundation
import Security

/// The password-protected backup file (.rzb), byte for byte the same as Android's BackupCodec.java:
///   "RZB1" | iterations (UInt32 BE) | salt (16) | nonce (12) | AES-256-GCM ciphertext | tag (16)
///   key = PBKDF2-HMAC-SHA256(UTF-8 password, salt, iterations, 32 bytes); the 36-byte header is authenticated.
///   plaintext = "RZC1" then entries: name length (UInt16 BE) | name | data length (UInt32 BE) | data.
enum BackupCodec {
    /// OWASP 2023 figure for PBKDF2-HMAC-SHA256; older files (210 000) still open, the count is in the header.
    static let iterations: UInt32 = 600_000
    static let headerSize = 36

    enum Failure: Error { case badPassword, badFormat }

    static func looksLikeBackup(_ d: Data) -> Bool {
        return d.count >= 4 && d.prefix(4) == Data("RZB1".utf8)
    }

    static func pack(_ entries: [(String, Data)]) -> Data {
        var out = Data("RZC1".utf8)
        for (name, data) in entries {
            let n = Data(name.utf8)
            out.append(contentsOf: [UInt8(n.count >> 8 & 0xFF), UInt8(n.count & 0xFF)])
            out.append(n)
            let l = UInt32(data.count)
            out.append(contentsOf: [UInt8(l >> 24 & 0xFF), UInt8(l >> 16 & 0xFF), UInt8(l >> 8 & 0xFF), UInt8(l & 0xFF)])
            out.append(data)
        }
        return out
    }

    static func unpack(_ d: Data) throws -> [(String, Data)] {
        let b = [UInt8](d)
        guard b.count >= 4, b[0] == 0x52, b[1] == 0x5A, b[2] == 0x43, b[3] == 0x31 else { throw Failure.badFormat }
        var out: [(String, Data)] = []
        var p = 4
        while p < b.count {
            guard p + 2 <= b.count else { throw Failure.badFormat }
            let nl = Int(b[p]) << 8 | Int(b[p + 1])
            p += 2
            guard p + nl + 4 <= b.count else { throw Failure.badFormat }
            let name = String(decoding: b[p..<(p + nl)], as: UTF8.self)
            p += nl
            let dl = Int(b[p]) << 24 | Int(b[p + 1]) << 16 | Int(b[p + 2]) << 8 | Int(b[p + 3])
            p += 4
            guard dl <= b.count - p else { throw Failure.badFormat }
            out.append((name, Data(b[p..<(p + dl)])))
            p += dl
        }
        return out
    }

    static func key(_ password: String, salt: Data, iterations: UInt32) throws -> SymmetricKey {
        var derived = [UInt8](repeating: 0, count: 32)
        let pw = [UInt8](password.utf8)
        guard !pw.isEmpty else { throw Failure.badPassword }
        let saltBytes = [UInt8](salt)
        let status = pw.withUnsafeBufferPointer { pwp -> Int32 in
            pwp.baseAddress!.withMemoryRebound(to: Int8.self, capacity: max(pw.count, 1)) { pwc in
                CCKeyDerivationPBKDF(CCPBKDFAlgorithm(kCCPBKDF2), pwc, pw.count, saltBytes, saltBytes.count,
                                     CCPseudoRandomAlgorithm(kCCPRFHmacAlgSHA256), iterations, &derived, 32)
            }
        }
        guard status == Int32(kCCSuccess) else { throw Failure.badFormat }
        return SymmetricKey(data: derived)
    }

    static func seal(_ plain: Data, password: String) throws -> Data {
        var salt = Data(count: 16)
        var nonce = Data(count: 12)
        guard salt.withUnsafeMutableBytes({ SecRandomCopyBytes(kSecRandomDefault, 16, $0.baseAddress!) }) == errSecSuccess,
              nonce.withUnsafeMutableBytes({ SecRandomCopyBytes(kSecRandomDefault, 12, $0.baseAddress!) }) == errSecSuccess
        else { throw Failure.badFormat }
        var header = Data("RZB1".utf8)
        let it = iterations
        header.append(contentsOf: [UInt8(it >> 24 & 0xFF), UInt8(it >> 16 & 0xFF), UInt8(it >> 8 & 0xFF), UInt8(it & 0xFF)])
        header.append(salt)
        header.append(nonce)
        let box = try AES.GCM.seal(plain, using: try key(password, salt: salt, iterations: it),
                                   nonce: try AES.GCM.Nonce(data: nonce), authenticating: header)
        var out = header
        out.append(box.ciphertext)
        out.append(box.tag)
        return out
    }

    static func open(_ file: Data, password: String) throws -> Data {
        let b = [UInt8](file)
        guard looksLikeBackup(file), b.count >= headerSize + 16 else { throw Failure.badFormat }
        let it = UInt32(b[4]) << 24 | UInt32(b[5]) << 16 | UInt32(b[6]) << 8 | UInt32(b[7])
        guard it >= 1000, it <= 5_000_000 else { throw Failure.badFormat }
        let header = Data(b[0..<headerSize])
        let salt = Data(b[8..<24])
        let nonce = Data(b[24..<36])
        let body = Data(b[headerSize..<(b.count - 16)])
        let tag = Data(b[(b.count - 16)...])
        do {
            let box = try AES.GCM.SealedBox(nonce: try AES.GCM.Nonce(data: nonce), ciphertext: body, tag: tag)
            return try AES.GCM.open(box, using: try key(password, salt: salt, iterations: it), authenticating: header)
        } catch CryptoKitError.authenticationFailure {
            throw Failure.badPassword
        }
    }
}
