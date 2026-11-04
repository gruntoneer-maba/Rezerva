import Foundation
import UIKit

/// Carries a request to open emergency mode (from a Home Screen quick action or the
/// Shortcuts app) to the web app, even if the page hasn't finished loading yet.
enum EmergencyLaunch {
    static let notification = Notification.Name("RZEmergencyRequest")
    private static let key = "rz.pendingEmergency"
    static let kinds = ["power", "storm", "flood", "boil", "evac", "gas"]

    static func request(_ kind: String) {
        guard kinds.contains(kind) else { return }
        UserDefaults.standard.set(kind, forKey: key)
        NotificationCenter.default.post(name: notification, object: nil)
    }

    static func take() -> String? {
        guard let k = UserDefaults.standard.string(forKey: key) else { return nil }
        UserDefaults.standard.removeObject(forKey: key)
        return k
    }

    static let shortcutPrefix = "ie.rezerva.app.em."

    @discardableResult
    static func handle(_ item: UIApplicationShortcutItem) -> Bool {
        guard item.type.hasPrefix(shortcutPrefix) else { return false }
        request(String(item.type.dropFirst(shortcutPrefix.count)))
        return true
    }
}
