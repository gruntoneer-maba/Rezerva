import Foundation

/// The whole app state is one JSON document in Application Support; leaflets are files beside it.
enum Store {
    private static var baseDir: URL {
        let d = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true)
        return d
    }

    private static var stateURL: URL { baseDir.appendingPathComponent("state.json") }

    static var leafletDir: URL {
        let d = baseDir.appendingPathComponent("leaflets", isDirectory: true)
        try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true)
        return d
    }

    static func read() -> String? {
        return try? String(contentsOf: stateURL, encoding: .utf8)
    }

    static func write(_ json: String) {
        guard let data = json.data(using: .utf8) else { return }
        try? data.write(to: stateURL, options: .atomic)
    }

    /// Only plain file names inside the leaflets folder are accepted.
    static func leafletURL(_ name: String) -> URL? {
        if name.isEmpty || name.contains("/") || name.contains("..") { return nil }
        return leafletDir.appendingPathComponent(name)
    }
}
