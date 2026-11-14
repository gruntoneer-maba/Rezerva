import Foundation

/// Picks the text for the app language (en, ro, pl, uk, ga).
func tr(_ lang: String, _ en: String, _ ro: String, _ pl: String, _ uk: String, _ ga: String) -> String {
    switch lang {
    case "ro": return ro
    case "pl": return pl
    case "uk": return uk
    case "ga": return ga
    default: return en
    }
}

/// Texts the page saved for the chosen language (state "nt"): notifications and the QR scanner in any of the
/// app's languages. Empty until the page has saved once with this version.
func savedTexts() -> [String: String] {
    guard let text = Store.read(), let data = text.data(using: .utf8),
          let state = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] else { return [:] }
    return state["nt"] as? [String: String] ?? [:]
}

/// A saved text with {n} and {t} filled in, or the fallback (the built-in five languages).
func nt(_ m: [String: String], _ key: String, _ fallback: String, _ n: Any = "", _ t: Any = "") -> String {
    guard let v = m[key], !v.isEmpty else { return fallback }
    return v.replacingOccurrences(of: "{n}", with: "\(n)").replacingOccurrences(of: "{t}", with: "\(t)")
}
