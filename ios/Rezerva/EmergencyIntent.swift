import AppIntents
import Foundation

/// Lets people build a Shortcut such as "Set Low Power Mode: On" followed by
/// "Start emergency mode", because apps can't turn on Low Power Mode themselves.
@available(iOS 16.0, *)
enum EmergencyKind: String, AppEnum {
    case power, storm, flood, boil, evac, gas

    static let typeDisplayRepresentation: TypeDisplayRepresentation = "Emergency"
    static let caseDisplayRepresentations: [EmergencyKind: DisplayRepresentation] = [
        .power: "Power cut",
        .storm: "Storm",
        .flood: "Flood",
        .boil: "Boil water notice",
        .evac: "Evacuation",
        .gas: "Gas smell or CO alarm"
    ]
}

@available(iOS 16.0, *)
struct StartEmergencyModeIntent: AppIntent {
    static let title: LocalizedStringResource = "Start emergency mode"
    static let openAppWhenRun: Bool = true

    @Parameter(title: "Emergency", default: .power)
    var kind: EmergencyKind

    @MainActor
    func perform() async throws -> some IntentResult {
        EmergencyLaunch.request(kind.rawValue)
        return .result()
    }
}

@available(iOS 16.0, *)
struct RezervaShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: StartEmergencyModeIntent(), phrases: ["Start emergency mode in \(.applicationName)"])
    }
}
