import CoreImage
import Foundation

/// Builds a QR code with Core Image and returns it as "size:bits" (row-major, "1" = dark),
/// the same format the Android version returns, so the page can draw it on a canvas.
enum QR {
    static func matrix(_ text: String) -> String {
        guard let filter = CIFilter(name: "CIQRCodeGenerator"),
              let message = text.data(using: .utf8) else { return "0:" }
        filter.setValue(message, forKey: "inputMessage")
        filter.setValue("L", forKey: "inputCorrectionLevel")
        guard let image = filter.outputImage else { return "0:" }

        let extent = image.extent.integral
        let w = Int(extent.width), h = Int(extent.height)
        guard w > 0, h > 0 else { return "0:" }
        var px = [UInt8](repeating: 255, count: w * h)
        let context = CIContext(options: [.useSoftwareRenderer: true])
        px.withUnsafeMutableBytes { buf in
            if let base = buf.baseAddress {
                context.render(image, toBitmap: base, rowBytes: w, bounds: extent,
                               format: .L8, colorSpace: CGColorSpaceCreateDeviceGray())
            }
        }

        // Trim the quiet zone: the dark modules' bounding box is the code itself.
        var minX = w, minY = h, maxX = -1, maxY = -1
        for y in 0..<h {
            for x in 0..<w where px[y * w + x] < 128 {
                if x < minX { minX = x }
                if x > maxX { maxX = x }
                if y < minY { minY = y }
                if y > maxY { maxY = y }
            }
        }
        guard maxX >= minX, maxY >= minY else { return "0:" }
        let n = min(maxX - minX + 1, maxY - minY + 1)
        func dark(_ x: Int, _ y: Int) -> Bool { px[(minY + y) * w + (minX + x)] < 128 }

        // Core Image may hand rows back bottom-up. A vertically flipped QR is a mirror image and
        // cannot be read, so check where the three finder squares are and flip if needed.
        func finder(_ x0: Int, _ y0: Int, _ get: (Int, Int) -> Bool) -> Bool {
            for i in 0..<7 {
                if !get(x0 + i, y0) || !get(x0 + i, y0 + 6) || !get(x0, y0 + i) || !get(x0 + 6, y0 + i) { return false }
            }
            for i in 1..<6 {
                if get(x0 + i, y0 + 1) || get(x0 + i, y0 + 5) || get(x0 + 1, y0 + i) || get(x0 + 5, y0 + i) { return false }
            }
            for y in 2..<5 { for x in 2..<5 where !get(x0 + x, y0 + y) { return false } }
            return true
        }
        let flip = n >= 21 && !finder(n - 7, 0, dark) && finder(n - 7, n - 7, dark)

        var out = "\(n):"
        out.reserveCapacity(n * n + 8)
        for y in 0..<n {
            let row = flip ? (n - 1 - y) : y
            for x in 0..<n { out.append(dark(x, row) ? "1" : "0") }
        }
        return out
    }
}
