import Foundation
import UserNotifications

/// iOS cannot run a daily background check reliably, so every time the data is saved the
/// upcoming reminders are worked out and scheduled ahead as local notifications
/// (first warning, second warning, and the day after expiry), grouped into one per day.
enum Reminders {
    private static let prefix = "rz-"
    private static var pending: DispatchWorkItem?

    /// Debounced: typing in the app saves often.
    static func rescheduleSoon() {
        pending?.cancel()
        let work = DispatchWorkItem { reschedule() }
        pending = work
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.0, execute: work)
    }

    private static func dayFormatter() -> DateFormatter {
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.calendar = Calendar(identifier: .gregorian)
        f.timeZone = TimeZone.current
        f.dateFormat = "yyyy-MM-dd"
        return f
    }

    static func reschedule() {
        guard let text = Store.read(),
              let data = text.data(using: .utf8),
              let state = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] else { return }
        let lang = state["lang"] as? String ?? "en"
        let texts = state["nt"] as? [String: String] ?? [:]
        let settings = state["settings"] as? [String: Any] ?? [:]
        let remind = settings["remind"] as? [String: Any] ?? [:]
        let on = remind["on"] as? Bool ?? true
        let a = (remind["d1"] as? NSNumber)?.intValue ?? 30
        let b = (remind["d2"] as? NSNumber)?.intValue ?? 7
        let d1 = max(a, b), d2 = min(a, b)
        let hour = min(23, max(0, (remind["hour"] as? NSNumber)?.intValue ?? 9))
        let list = state["remindList"] as? [[String: Any]] ?? []

        let center = UNUserNotificationCenter.current()
        center.getPendingNotificationRequests { requests in
            let old = requests.map { $0.identifier }.filter { $0.hasPrefix(prefix) }
            center.removePendingNotificationRequests(withIdentifiers: old)
            guard on else { return }

            let cal = Calendar.current
            let fmt = dayFormatter()
            let now = Date()
            var byDay: [String: (date: Date, lines: [String], expired: Int)] = [:]

            for item in list {
                guard let expText = item["exp"] as? String, let exp = fmt.date(from: expText) else { continue }
                let name = item["name"] as? String ?? ""
                let task = (item["kind"] as? String) == "task"
                // (days before expiry, days left shown); maintenance tasks only on the day they are due
                let stages: [(Int, Int)] = task ? [(0, 0)] : [(d1, d1), (d2, d2), (0, 0), (-1, -1)]
                var seen = Set<Int>()
                for (offset, left) in stages where !seen.contains(offset) {
                    seen.insert(offset)
                    guard let day = cal.date(byAdding: .day, value: -offset, to: exp),
                          let fire = cal.date(bySettingHour: hour, minute: 0, second: 0, of: day),
                          fire > now else { continue }
                    let key = fmt.string(from: day)
                    let when: String
                    if task {
                        when = nt(texts, "check", tr(lang, "check due", "verificare scadentă", "czas na kontrolę", "час перевірити", "seiceáil le déanamh"))
                    } else if left < 0 {
                        when = nt(texts, "expired", tr(lang, "expired", "expirat", "po terminie", "прострочено", "as dáta"))
                    } else if left == 0 {
                        when = nt(texts, "today", tr(lang, "expires today", "expiră azi", "traci ważność dziś", "спливає сьогодні", "ag dul as dáta inniu"))
                    } else {
                        when = nt(texts, "inDays", tr(lang, "expires in \(left) days", "expiră în \(left) zile", "za \(left) dni", "через \(left) дн.", "as dáta i gceann \(left) lá"), left)
                    }
                    var entry = byDay[key] ?? (date: fire, lines: [], expired: 0)
                    entry.lines.append("\(name) — \(when)")
                    if left < 0 { entry.expired += 1 }
                    byDay[key] = entry
                }
            }

            // iOS keeps at most 64 pending notifications per app.
            let days = byDay.sorted { $0.value.date < $1.value.date }.prefix(60)
            for (key, entry) in days {
                let n = entry.lines.count
                var title = n == 1
                    ? nt(texts, "one", tr(lang, "1 item needs attention", "1 articol necesită atenție", "Wymaga uwagi: 1", "Потребує уваги: 1", "Tá aird ag teastáil ó 1 mhír"))
                    : nt(texts, "many", tr(lang, "\(n) items need attention", "\(n) articole necesită atenție", "Wymaga uwagi: \(n)", "Потребують уваги: \(n)", "Tá aird ag teastáil ó \(n) mhír"), n)
                if entry.expired > 0 {
                    title += nt(texts, "expN", tr(lang, " · \(entry.expired) expired", " · \(entry.expired) expirate", " · po terminie: \(entry.expired)", " · прострочено: \(entry.expired)", " · as dáta: \(entry.expired)"), entry.expired)
                }
                let content = UNMutableNotificationContent()
                content.title = title
                var lines = Array(entry.lines.prefix(6))
                if entry.lines.count > 6 { lines.append("+\(entry.lines.count - 6)") }
                content.body = lines.joined(separator: "\n")
                content.sound = .default
                content.threadIdentifier = "rezerva-expiry"
                let comps = cal.dateComponents([.year, .month, .day, .hour, .minute], from: entry.date)
                let trigger = UNCalendarNotificationTrigger(dateMatching: comps, repeats: false)
                center.add(UNNotificationRequest(identifier: prefix + key, content: content, trigger: trigger))
            }
        }
    }

    static func showTest(lang: String) {
        let content = UNMutableNotificationContent()
        content.title = "Rezerva · test"
        content.body = nt(savedTexts(), "test", tr(lang, "This is how expiry reminders will look.", "Așa vor arăta mementourile de expirare.",
                          "Tak będą wyglądać przypomnienia o ważności.", "Так виглядатимуть нагадування про терміни.",
                          "Seo mar a bheidh meabhrúcháin dáta éaga."))
        content.sound = .default
        let trigger = UNTimeIntervalNotificationTrigger(timeInterval: 2, repeats: false)
        UNUserNotificationCenter.current().add(UNNotificationRequest(identifier: "test-\(Date().timeIntervalSince1970)", content: content, trigger: trigger))
    }
}
