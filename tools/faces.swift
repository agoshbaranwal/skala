// Faces in pictures of people, for tools/pics.py (Round 27): the square crop is placed on the face, never across it.
// Uses Apple's Vision framework on this Mac (nothing leaves the computer). Reads image paths, one per line, on stdin; writes
// one JSON line per image: {"path": ..., "w": ..., "h": ..., "faces": [[x, y, w, h], ...]} in pixels, origin top-left.
//   swiftc -O tools/faces.swift -o .cache/faces && ls .cache/pics/raw/* | .cache/faces
import Foundation
import Vision
import ImageIO

while let line = readLine() {
    let path = line.trimmingCharacters(in: .whitespaces)
    if path.isEmpty { continue }
    var out: [String: Any] = ["path": path, "faces": []]
    let url = URL(fileURLWithPath: path)
    if let src = CGImageSourceCreateWithURL(url as CFURL, nil), let img = CGImageSourceCreateImageAtIndex(src, 0, nil) {
        let w = Double(img.width), h = Double(img.height)
        out["w"] = w; out["h"] = h
        let req = VNDetectFaceRectanglesRequest()
        let handler = VNImageRequestHandler(cgImage: img, options: [:])
        do {
            try handler.perform([req])
            var faces: [[Double]] = []
            for f in req.results ?? [] {
                let b = f.boundingBox  // normalised, origin bottom-left
                faces.append([b.origin.x * w, (1 - b.origin.y - b.size.height) * h, b.size.width * w, b.size.height * h].map { ($0 * 10).rounded() / 10 })
            }
            out["faces"] = faces
        } catch {
            out["error"] = "\(error)"
        }
    } else {
        out["error"] = "unreadable"
    }
    if let data = try? JSONSerialization.data(withJSONObject: out), let s = String(data: data, encoding: .utf8) {
        print(s)
        fflush(stdout)
    }
}
