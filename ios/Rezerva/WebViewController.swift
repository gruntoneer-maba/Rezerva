import QuickLook
import UIKit
import AVFoundation
import UniformTypeIdentifiers
import UserNotifications
import WebKit

/// Hosts the shared app (the same "www" folder as the Android version) and provides the
/// native functions it calls through `window.AndroidBridge`: storage, reminders, sharing
/// (AirDrop, Files), importing files, QR codes, the camera scanner and medicine leaflets.
final class WebViewController: UIViewController, WKScriptMessageHandler, WKUIDelegate, WKNavigationDelegate,
    UIDocumentPickerDelegate, UIImagePickerControllerDelegate, UINavigationControllerDelegate,
    QLPreviewControllerDataSource {

    private var web: WKWebView!
    private var pageReady = false
    private var pendingIncoming: String?
    private var pickingLeafletFor: String?   // medicine id while choosing a leaflet file; nil = importing data
    private var photoFor: String?
    private var previewURL: URL?
    private var pickingFolder = false
    /// A password-protected backup the person opened, waiting for its password.
    private var pendingRestore: Data?
    private var lockedWaiting = false
    private let backupQueue = DispatchQueue(label: "ie.rezerva.backup", qos: .utility)

    /// Same function names as the Android bridge. Calls that must return a value synchronously
    /// (load, version, qrMatrix) go through window.prompt, which WebKit answers in the delegate below.
    private static let shim = """
    (function () {
      function call(cmd, arg) { return window.prompt('RZ:' + cmd, arg == null ? '' : String(arg)); }
      function post(cmd, args) { window.webkit.messageHandlers.rz.postMessage({ cmd: cmd, args: args || [] }); }
      window.RZ_PLATFORM = 'ios';
      window.AndroidBridge = {
        load: function () { var r = call('load'); return r ? r : null; },
        save: function (j) { post('save', [j]); },
        version: function () { return call('version') || ''; },
        qrMatrix: function (t) { return call('qr', t) || '0:'; },
        schedule: function (h, on) { post('schedule', [h, on]); },
        testNotification: function (l) { post('test', [l]); },
        openUrl: function (u) { post('openUrl', [u]); },
        exportFile: function (n, m, c) { post('export', [n, m, c]); },
        shareFile: function (n, m, c, t) { post('share', [n, m, c, t]); },
        importFile: function () { post('import', []); },
        scanQr: function (l) { post('scan', [l]); },
        keepScreenOn: function (on) { post('keepOn', [on]); },
        pickLeaflet: function (id, mode) { post('pickLeaflet', [id, mode]); },
        openLeaflet: function (f, m) { post('openLeaflet', [f, m]); },
        deleteLeaflet: function (f) { post('deleteLeaflet', [f]); },
        printHtml: function (h, n) { post('print', [h, n]); },
        battery: function () { return call('battery') || '{}'; },
        hasTorch: function () { return call('hasTorch') === '1'; },
        torch: function (on) { post('torch', [!!on]); },
        setBrightness: function (l) { post('bright', [l]); },
        emNotify: function () {},
        setShortcuts: function (j) { post('shortcuts', [j]); },
        installId: function () { return call('installId') || ''; },
        backupStatus: function () { return call('backupStatus') || '{}'; },
        backupSetPassword: function (p) { return call('backupSetPassword', p) === '1'; },
        backupForget: function () { call('backupForget'); },
        backupChooseFolder: function () { post('backupFolder', []); },
        backupRun: function (s, l) { post('backupRun', [s, l]); },
        backupSaveCopy: function (s, l) { post('backupCopy', [s, l]); },
        backupReveal: function (t, p) { post('backupReveal', [t, p]); },
        backupRestore: function (p) { post('backupRestore', [p]); },
        backupRestoreCancel: function () { post('backupRestoreCancel', []); }
      };
    })();
    """

    override func loadView() {
        let config = WKWebViewConfiguration()
        let controller = WKUserContentController()
        controller.add(self, name: "rz")
        controller.addUserScript(WKUserScript(source: WebViewController.shim, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        config.userContentController = controller
        web = WKWebView(frame: .zero, configuration: config)
        web.uiDelegate = self
        web.navigationDelegate = self
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.isOpaque = false
        web.backgroundColor = .systemBackground
        view = web
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        if let dir = Bundle.main.url(forResource: "www", withExtension: nil) {
            web.loadFileURL(dir.appendingPathComponent("index.html"), allowingReadAccessTo: dir)
        }
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { _, _ in }
        Reminders.rescheduleSoon()
        Store.cleanShareFiles()
        NotificationCenter.default.addObserver(self, selector: #selector(emergencyRequested), name: EmergencyLaunch.notification, object: nil)
    }

    // MARK: - Lifecycle hooks used by SceneDelegate

    func flush() { js("window.appFlush && window.appFlush()"); restoreBrightness() }
    func resumed() {
        js("window.appResume && window.appResume()")
        if wantedBrightness >= 0 { applyBrightness() }
        deliverEmergency()
    }

    func handleIncoming(url: URL) {
        let scoped = url.startAccessingSecurityScopedResource()
        defer { if scoped { url.stopAccessingSecurityScopedResource() } }
        receive(url)
    }

    /// A data file (JSON) or a password-protected backup (.rzb).
    private func receive(_ url: URL) {
        let data = (try? Data(contentsOf: url, options: .mappedIfSafe)) ?? Data()
        if BackupCodec.looksLikeBackup(data) {
            pendingRestore = data
            if pageReady { js("window.onBackupLocked && window.onBackupLocked()") } else { lockedWaiting = true }
            return
        }
        deliverIncoming(String(data: data, encoding: .utf8) ?? "")
    }

    private func deliverIncoming(_ text: String) {
        if !pageReady { pendingIncoming = text; return }
        js("window.onImportData && window.onImportData(\(quote(text)))")
    }

    // MARK: - JavaScript helpers

    private func js(_ code: String) {
        DispatchQueue.main.async { [weak self] in self?.web?.evaluateJavaScript(code, completionHandler: nil) }
    }

    private func quote(_ s: String) -> String {
        guard let data = try? JSONSerialization.data(withJSONObject: [s]),
              var text = String(data: data, encoding: .utf8), text.count >= 2 else { return "\"\"" }
        text.removeFirst()
        text.removeLast()
        return text
    }

    // MARK: - Navigation

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        pageReady = true
        if let t = pendingIncoming {
            pendingIncoming = nil
            deliverIncoming(t)
        }
        if lockedWaiting {
            lockedWaiting = false
            js("window.onBackupLocked && window.onBackupLocked()")
        }
        deliverEmergency()
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url else { decisionHandler(.cancel); return }
        if WebViewController.isSafeExternal(url) {
            UIApplication.shared.open(url)
            decisionHandler(.cancel)
            return
        }
        // Only the app's own pages may load here (they have the bridge); everything else is refused.
        decisionHandler(WebViewController.isAppPage(url) ? .allow : .cancel)
    }

    /// Links that may leave the app: web, e-mail and phone. Never file:, javascript:, app-specific schemes…
    static func isSafeExternal(_ url: URL) -> Bool {
        guard let s = url.scheme?.lowercased() else { return false }
        return ["http", "https", "mailto", "tel"].contains(s)
    }

    /// A page of the bundled web app (or about:blank for printing frames).
    static func isAppPage(_ url: URL) -> Bool {
        if url.absoluteString == "about:blank" || url.absoluteString == "about:srcdoc" { return true }
        guard url.isFileURL, let www = Bundle.main.url(forResource: "www", withExtension: nil) else { return false }
        let root = www.standardizedFileURL.resolvingSymlinksInPath().path + "/"
        return url.standardizedFileURL.resolvingSymlinksInPath().path.hasPrefix(root)
    }

    // Links with target="_blank" ask for a new window; open them in Safari instead.
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = navigationAction.request.url, WebViewController.isSafeExternal(url) { UIApplication.shared.open(url) }
        return nil
    }

    // MARK: - Synchronous calls (window.prompt)

    func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String, defaultText: String?,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
        guard frame.isMainFrame, let page = frame.request.url, WebViewController.isAppPage(page) else {
            completionHandler(nil)
            return
        }
        switch prompt {
        case "RZ:load":
            completionHandler(Store.read() ?? "")
        case "RZ:version":
            let info = Bundle.main.infoDictionary ?? [:]
            let v = info["CFBundleShortVersionString"] as? String ?? ""
            let b = info["CFBundleVersion"] as? String ?? ""
            completionHandler(b.isEmpty ? v : "\(v) (\(b))")
        case "RZ:battery":
            UIDevice.current.isBatteryMonitoringEnabled = true
            let lvl = UIDevice.current.batteryLevel
            let st = UIDevice.current.batteryState
            let o: [String: Any] = ["level": lvl < 0 ? -1 : Int((lvl * 100).rounded()),
                                    "charging": st == .charging || st == .full,
                                    "saver": ProcessInfo.processInfo.isLowPowerModeEnabled]
            let d = (try? JSONSerialization.data(withJSONObject: o)) ?? Data()
            completionHandler(String(data: d, encoding: .utf8) ?? "{}")
        case "RZ:installId":
            completionHandler(Store.installId())
        case "RZ:hasTorch":
            completionHandler(AVCaptureDevice.default(for: .video)?.hasTorch == true ? "1" : "0")
        case "RZ:qr":
            completionHandler(QR.matrix(defaultText ?? ""))
        case "RZ:backupStatus":
            completionHandler(BackupManager.status())
        case "RZ:backupSetPassword":
            completionHandler(BackupManager.setPassword(defaultText ?? "") ? "1" : "0")
        case "RZ:backupForget":
            BackupManager.forget()
            completionHandler("1")
        default:
            completionHandler(nil)
        }
    }

    // MARK: - Fire-and-forget calls

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        // Only the app's own main page may use the bridge.
        guard message.frameInfo.isMainFrame, let page = message.frameInfo.request.url, WebViewController.isAppPage(page),
              let body = message.body as? [String: Any], let cmd = body["cmd"] as? String else { return }
        let args = body["args"] as? [Any] ?? []
        func str(_ i: Int) -> String {
            guard i < args.count else { return "" }
            if let s = args[i] as? String { return s }
            return "\(args[i])"
        }
        func bool(_ i: Int) -> Bool {
            guard i < args.count else { return false }
            if let b = args[i] as? Bool { return b }
            return (args[i] as? NSNumber)?.boolValue ?? false
        }

        switch cmd {
        case "save":
            if !Store.write(str(0)) { js("window.onSaveFail && window.onSaveFail()") }
            Reminders.rescheduleSoon()
        case "schedule":
            Reminders.rescheduleSoon()
        case "test":
            let lang = str(0)
            UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound]) { _, _ in
                Reminders.showTest(lang: lang)
            }
        case "openUrl":
            if let url = URL(string: str(0)), WebViewController.isSafeExternal(url) { UIApplication.shared.open(url) }
        case "export", "share":
            shareFile(name: str(0), content: str(2))
        case "import":
            pickFile(forLeaflet: nil)
        case "scan":
            scan(lang: str(0))
        case "keepOn":
            UIApplication.shared.isIdleTimerDisabled = bool(0)
        case "pickLeaflet":
            if str(1) == "photo" { takePhoto(for: str(0)) } else { pickFile(forLeaflet: str(0)) }
        case "openLeaflet":
            openLeaflet(str(0))
        case "torch":
            setTorch(bool(0))
        case "bright":
            let v = (args.first as? NSNumber)?.doubleValue ?? -1
            setBrightness(v)
        case "shortcuts":
            setShortcuts(str(0))
        case "print":
            printHtml(str(0), name: str(1))
        case "deleteLeaflet":
            if let url = Store.leafletURL(str(0)) { try? FileManager.default.removeItem(at: url) }
        case "backupFolder":
            pickingFolder = true
            let picker = UIDocumentPickerViewController(forOpeningContentTypes: [.folder])
            picker.delegate = self
            present(picker, animated: true)
        case "backupRun":
            runBackup(state: str(0), leaf: str(1), copy: false)
        case "backupCopy":
            runBackup(state: str(0), leaf: str(1), copy: true)
        case "backupReveal":
            let purpose = str(1)
            guard BackupManager.password() != nil else { deliverReveal(nil, purpose); return }
            BackupManager.confirmIdentity(reason: str(0)) { [weak self] ok in
                self?.deliverReveal(ok ? BackupManager.password() : nil, purpose)
            }
        case "backupRestore":
            restoreBackup(password: str(0))
        case "backupRestoreCancel":
            pendingRestore = nil
        default:
            break
        }
    }

    // MARK: - Emergency mode helpers

    private var savedBrightness: CGFloat?
    private var wantedBrightness: Double = -1

    private func setTorch(_ on: Bool) {
        guard let dev = AVCaptureDevice.default(for: .video), dev.hasTorch else { return }
        do {
            try dev.lockForConfiguration()
            if on { try dev.setTorchModeOn(level: AVCaptureDevice.maxAvailableTorchLevel) } else { dev.torchMode = .off }
            dev.unlockForConfiguration()
        } catch {}
    }

    /// iOS screen brightness is system-wide, so the original level is put back when
    /// emergency mode ends or the app goes to the background.
    private func setBrightness(_ level: Double) {
        wantedBrightness = level
        applyBrightness()
    }

    private func applyBrightness() {
        if wantedBrightness < 0 {
            if let b = savedBrightness { UIScreen.main.brightness = b; savedBrightness = nil }
        } else {
            if savedBrightness == nil { savedBrightness = UIScreen.main.brightness }
            UIScreen.main.brightness = CGFloat(min(1, max(0.05, wantedBrightness)))
        }
    }

    func restoreBrightness() {
        if let b = savedBrightness { UIScreen.main.brightness = b; savedBrightness = nil }
    }

    private func setShortcuts(_ json: String) {
        guard let data = json.data(using: .utf8),
              let arr = (try? JSONSerialization.jsonObject(with: data)) as? [[String: Any]] else { return }
        UIApplication.shared.shortcutItems = arr.compactMap { o in
            guard let id = o["id"] as? String, let label = o["label"] as? String else { return nil }
            return UIApplicationShortcutItem(type: EmergencyLaunch.shortcutPrefix + id, localizedTitle: label, localizedSubtitle: nil,
                                             icon: UIApplicationShortcutIcon(systemImageName: "exclamationmark.triangle"), userInfo: nil)
        }
    }

    @objc private func emergencyRequested() { deliverEmergency() }

    private func deliverEmergency() {
        guard pageReady, let kind = EmergencyLaunch.take() else { return }
        js("window.onEmShortcut && window.onEmShortcut(\(quote(kind)))")
    }

    // MARK: - Printing (the iOS print sheet can also save a PDF via Share)

    private func printHtml(_ html: String, name: String) {
        let info = UIPrintInfo(dictionary: nil)
        info.jobName = name.isEmpty ? "Rezerva" : name
        info.outputType = .general
        let pc = UIPrintInteractionController.shared
        pc.printInfo = info
        pc.printFormatter = UIMarkupTextPrintFormatter(markupText: html)
        if UIDevice.current.userInterfaceIdiom == .pad {
            pc.present(from: CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1), in: view, animated: true)
        } else {
            pc.present(animated: true)
        }
    }

    // MARK: - Sharing (AirDrop, Files, Mail ...)

    private func shareFile(name: String, content: String) {
        let safeName = name.replacingOccurrences(of: "/", with: "-")
        let url = FileManager.default.temporaryDirectory.appendingPathComponent(safeName.isEmpty ? "rezerva.json" : safeName)
        do {
            try content.data(using: .utf8)?.write(to: url, options: .atomic)
        } catch {
            js("window.onExportDone && window.onExportDone(false, \(quote(error.localizedDescription)))")
            return
        }
        let sheet = UIActivityViewController(activityItems: [url], applicationActivities: nil)
        sheet.completionWithItemsHandler = { [weak self] _, completed, _, _ in
            self?.js("window.onExportDone && window.onExportDone(\(completed ? "true" : "false"))")
        }
        if let pop = sheet.popoverPresentationController {
            pop.sourceView = view
            pop.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
            pop.permittedArrowDirections = []
        }
        present(sheet, animated: true)
    }

    // MARK: - Picking files (data import or leaflet)

    private func pickFile(forLeaflet medId: String?) {
        pickingLeafletFor = medId
        let types: [UTType] = medId == nil ? [.json, .plainText, .data] : [.pdf, .image]
        let picker = UIDocumentPickerViewController(forOpeningContentTypes: types, asCopy: true)
        picker.delegate = self
        picker.allowsMultipleSelection = false
        present(picker, animated: true)
    }

    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        guard let url = urls.first else { return }
        let scoped = url.startAccessingSecurityScopedResource()
        defer { if scoped { url.stopAccessingSecurityScopedResource() } }

        if pickingFolder {
            pickingFolder = false
            let name = BackupManager.setFolder(url)
            js("window.onBackupFolder && window.onBackupFolder(\(name.map { quote($0) } ?? "null"))")
            return
        }
        guard let med = pickingLeafletFor else {
            receive(url)
            return
        }
        pickingLeafletFor = nil
        let picked = url.pathExtension.lowercased()
        // Saved under a photo/PDF extension only (the backup leaves other types out).
        let ext = ["pdf", "png", "jpg", "jpeg", "webp", "gif", "heic", "heif"].contains(picked) ? picked : "jpg"
        let mime: String
        switch ext {
        case "pdf": mime = "application/pdf"
        case "png": mime = "image/png"
        case "heic", "heif": mime = "image/heic"
        default: mime = "image/jpeg"
        }
        let name = "\(safe(med))-\(Int(Date().timeIntervalSince1970 * 1000)).\(ext.isEmpty ? "jpg" : ext)"
        guard let dest = Store.leafletURL(name) else { return }
        do {
            try FileManager.default.copyItem(at: url, to: dest)
            js("window.onLeafletAdded && window.onLeafletAdded(\(quote(med)), \(quote(name)), \(quote(mime)))")
        } catch {
            js("window.onLeafletError && window.onLeafletError()")
        }
    }

    func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
        pickingLeafletFor = nil
        if pickingFolder {
            pickingFolder = false
            js("window.onBackupFolder && window.onBackupFolder(null)")
        }
    }

    // MARK: - Password-protected backup

    private func deliverReveal(_ pw: String?, _ purpose: String) {
        js("window.onBackupReveal && window.onBackupReveal(\(pw.map { quote($0) } ?? "null"), \(quote(purpose)))")
    }

    private func runBackup(state: String, leaf: String, copy: Bool) {
        backupQueue.async { [weak self] in
            do {
                let data = try BackupManager.build(state: state, leafJson: leaf)
                if copy {
                    let url = FileManager.default.temporaryDirectory.appendingPathComponent(BackupManager.fileName())
                    try data.write(to: url, options: .atomic)
                    DispatchQueue.main.async { self?.exportCopy(url, size: data.count) }
                } else {
                    let size = try BackupManager.writeToFolder(data)
                    BackupManager.record(size: size, error: nil)
                    self?.js("window.onBackupDone && window.onBackupDone(true, null, false, \(size))")
                }
            } catch {
                if !copy { BackupManager.record(size: 0, error: error.localizedDescription) }
                self?.js("window.onBackupDone && window.onBackupDone(false, \(self?.quote(error.localizedDescription) ?? "null"), \(copy), 0)")
            }
        }
    }

    private var copyURL: URL?
    private var copySize = 0

    /// "Save a copy": the Files sheet, where iCloud Drive, Google Drive or another place can be chosen.
    private func exportCopy(_ url: URL, size: Int) {
        copyURL = url
        copySize = size
        let picker = UIDocumentPickerViewController(forExporting: [url], asCopy: true)
        picker.delegate = copyDelegate
        copyDelegate.done = { [weak self] ok in
            guard let self = self else { return }
            if let u = self.copyURL { try? FileManager.default.removeItem(at: u) }
            self.copyURL = nil
            self.js("window.onBackupDone && window.onBackupDone(\(ok), null, true, \(ok ? self.copySize : 0))")
        }
        present(picker, animated: true)
    }

    private let copyDelegate = CopyPickerDelegate()

    private func restoreBackup(password: String) {
        guard let file = pendingRestore else {
            js("window.onBackupRestoreFail && window.onBackupRestoreFail('format')")
            return
        }
        backupQueue.async { [weak self] in
            guard let self = self else { return }
            do {
                let (state, names) = try BackupManager.restore(file, password: password)
                DispatchQueue.main.async { self.pendingRestore = nil }
                self.js("window.onBackupRestored && window.onBackupRestored(\(self.quote(state)), \(self.quote(names)))")
            } catch BackupCodec.Failure.badPassword {
                self.js("window.onBackupRestoreFail && window.onBackupRestoreFail('pw')")
            } catch {
                self.js("window.onBackupRestoreFail && window.onBackupRestoreFail('format')")
            }
        }
    }

    private func safe(_ s: String) -> String {
        let allowed = CharacterSet.alphanumerics.union(CharacterSet(charactersIn: "_-"))
        return String(s.unicodeScalars.map { allowed.contains($0) ? Character($0) : "_" })
    }

    // MARK: - Photographing a paper leaflet

    private func takePhoto(for medId: String) {
        photoFor = medId
        let picker = UIImagePickerController()
        picker.sourceType = UIImagePickerController.isSourceTypeAvailable(.camera) ? .camera : .photoLibrary
        picker.delegate = self
        present(picker, animated: true)
    }

    func imagePickerController(_ picker: UIImagePickerController,
                               didFinishPickingMediaWithInfo info: [UIImagePickerController.InfoKey: Any]) {
        let med = photoFor
        photoFor = nil
        picker.dismiss(animated: true)
        guard let med = med, let image = info[.originalImage] as? UIImage,
              let data = image.jpegData(compressionQuality: 0.85) else { return }
        let name = "\(safe(med))-\(Int(Date().timeIntervalSince1970 * 1000)).jpg"
        guard let dest = Store.leafletURL(name) else { return }
        do {
            try data.write(to: dest, options: .atomic)
            js("window.onLeafletAdded && window.onLeafletAdded(\(quote(med)), \(quote(name)), \"image/jpeg\")")
        } catch {
            js("window.onLeafletError && window.onLeafletError()")
        }
    }

    func imagePickerControllerDidCancel(_ picker: UIImagePickerController) {
        photoFor = nil
        picker.dismiss(animated: true)
    }

    // MARK: - Viewing a leaflet (Quick Look shows PDFs and photos offline)

    private func openLeaflet(_ name: String) {
        guard let url = Store.leafletURL(name), FileManager.default.fileExists(atPath: url.path) else {
            js("window.onLeafletError && window.onLeafletError()")
            return
        }
        previewURL = url
        let ql = QLPreviewController()
        ql.dataSource = self
        present(ql, animated: true)
    }

    func numberOfPreviewItems(in controller: QLPreviewController) -> Int {
        return previewURL == nil ? 0 : 1
    }

    func previewController(_ controller: QLPreviewController, previewItemAt index: Int) -> QLPreviewItem {
        return (previewURL ?? URL(fileURLWithPath: "/")) as NSURL
    }

    // MARK: - QR scanning

    private func scan(lang: String) {
        let scanner = ScanViewController()
        scanner.lang = lang
        scanner.modalPresentationStyle = .fullScreen
        scanner.onDone = { [weak self] payload in
            guard let self = self, let payload = payload else { return }
            self.js("window.onSyncData && window.onSyncData(\(self.quote(payload)))")
        }
        present(scanner, animated: true)
    }
}

/// Tells the page whether "Save a copy" was saved somewhere or cancelled.
final class CopyPickerDelegate: NSObject, UIDocumentPickerDelegate {
    var done: ((Bool) -> Void)?
    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) { done?(true); done = nil }
    func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) { done?(false); done = nil }
}
