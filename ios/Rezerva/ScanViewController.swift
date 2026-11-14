import AVFoundation
import UIKit

/// Continuous camera scanner for the animated sync codes. Each code reads "RZV|session|index|total|data";
/// when every part of one session has been seen, the joined data is handed back.
final class ScanViewController: UIViewController, AVCaptureMetadataOutputObjectsDelegate {
    var lang = "en"
    private var texts: [String: String] = [:]
    var onDone: ((String?) -> Void)?

    private let session = AVCaptureSession()
    private var preview: AVCaptureVideoPreviewLayer?
    private let status = UILabel()
    private var parts: [Int: String] = [:]
    private var sessionId: String?
    private var total = 0
    private var finished = false

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black

        status.textColor = .white
        status.numberOfLines = 0
        status.textAlignment = .center
        status.font = .systemFont(ofSize: 16, weight: .medium)
        status.backgroundColor = UIColor.black.withAlphaComponent(0.6)
        status.layer.cornerRadius = 12
        status.clipsToBounds = true
        status.translatesAutoresizingMaskIntoConstraints = false
        texts = savedTexts()
        status.text = nt(texts, "scanPoint", tr(lang, "Point the camera at the QR codes on the other phone",
                         "Îndreptați camera spre codurile QR de pe celălalt telefon",
                         "Skieruj aparat na kody QR na drugim telefonie",
                         "Наведіть камеру на QR-коди на іншому телефоні",
                         "Dírigh an ceamara ar na cóid QR ar an bhfón eile"))

        let close = UIButton(type: .system)
        close.setTitle(nt(texts, "close", tr(lang, "Close", "Închide", "Zamknij", "Закрити", "Dún")), for: .normal)
        close.titleLabel?.font = .systemFont(ofSize: 17, weight: .semibold)
        close.tintColor = .white
        close.backgroundColor = UIColor.black.withAlphaComponent(0.6)
        close.layer.cornerRadius = 10
        close.contentEdgeInsets = UIEdgeInsets(top: 8, left: 16, bottom: 8, right: 16)
        close.translatesAutoresizingMaskIntoConstraints = false
        close.addTarget(self, action: #selector(cancelTapped), for: .touchUpInside)

        view.addSubview(status)
        view.addSubview(close)
        let g = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            close.topAnchor.constraint(equalTo: g.topAnchor, constant: 12),
            close.trailingAnchor.constraint(equalTo: g.trailingAnchor, constant: -16),
            status.leadingAnchor.constraint(equalTo: g.leadingAnchor, constant: 16),
            status.trailingAnchor.constraint(equalTo: g.trailingAnchor, constant: -16),
            status.bottomAnchor.constraint(equalTo: g.bottomAnchor, constant: -24),
            status.heightAnchor.constraint(greaterThanOrEqualToConstant: 56)
        ])

        AVCaptureDevice.requestAccess(for: .video) { granted in
            DispatchQueue.main.async {
                if granted { self.startCamera() } else { self.finish(nil) }
            }
        }
    }

    private func startCamera() {
        guard let device = AVCaptureDevice.default(for: .video),
              let input = try? AVCaptureDeviceInput(device: device),
              session.canAddInput(input) else { finish(nil); return }
        session.addInput(input)
        let output = AVCaptureMetadataOutput()
        guard session.canAddOutput(output) else { finish(nil); return }
        session.addOutput(output)
        output.setMetadataObjectsDelegate(self, queue: .main)
        output.metadataObjectTypes = [.qr]

        let layer = AVCaptureVideoPreviewLayer(session: session)
        layer.videoGravity = .resizeAspectFill
        layer.frame = view.bounds
        view.layer.insertSublayer(layer, at: 0)
        preview = layer
        let s = session
        DispatchQueue.global(qos: .userInitiated).async { s.startRunning() }
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        preview?.frame = view.bounds
    }

    func metadataOutput(_ output: AVCaptureMetadataOutput, didOutput metadataObjects: [AVMetadataObject],
                        from connection: AVCaptureConnection) {
        for object in metadataObjects {
            if let code = object as? AVMetadataMachineReadableCodeObject, let text = code.stringValue {
                handle(text)
            }
        }
    }

    private func handle(_ text: String) {
        if finished { return }
        let a = text.split(separator: "|", maxSplits: 4, omittingEmptySubsequences: false).map(String.init)
        guard a.count == 5, a[0] == "RZV" else {
            status.text = nt(texts, "scanNot", tr(lang, "That is not a Rezerva code", "Acesta nu este un cod Rezerva", "To nie jest kod Rezerva",
                             "Це не код Rezerva", "Ní cód Rezerva é sin"))
            return
        }
        guard let index = Int(a[2]), let count = Int(a[3]), count > 0 else { return }
        if a[1] != sessionId {
            sessionId = a[1]
            parts.removeAll()
            total = count
        }
        parts[index] = a[4]
        status.text = nt(texts, "scanRead", tr(lang, "Codes read: ", "Coduri citite: ", "Odczytane kody: ", "Зчитано кодів: ", "Cóid léite: ")
            + "\(parts.count) / \(total)", parts.count, total)
        guard parts.count >= total else { return }
        var joined = ""
        for i in 1...total {
            guard let p = parts[i] else { return }
            joined += p
        }
        finish(joined)
    }

    @objc private func cancelTapped() { finish(nil) }

    private func finish(_ payload: String?) {
        if finished { return }
        finished = true
        let s = session
        DispatchQueue.global(qos: .userInitiated).async { if s.isRunning { s.stopRunning() } }
        let done = onDone
        dismiss(animated: true) { done?(payload) }
    }
}
