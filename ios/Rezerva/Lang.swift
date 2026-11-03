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
