// mux.swift <video.mp4> <audio.wav> <out.mp4>: the video with the audio track (AAC), cut to the video's length.
import AVFoundation
let a = CommandLine.arguments
let v = AVURLAsset(url: URL(fileURLWithPath: a[1])), s = AVURLAsset(url: URL(fileURLWithPath: a[2])), out = URL(fileURLWithPath: a[3])
try? FileManager.default.removeItem(at: out)
let sem = DispatchSemaphore(value: 0)
Task {
  let comp = AVMutableComposition()
  let vd = try await v.load(.duration)
  let vt = try await v.loadTracks(withMediaType: .video)[0], st = try await s.loadTracks(withMediaType: .audio)[0]
  let cv = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid)!
  let ca = comp.addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid)!
  try cv.insertTimeRange(CMTimeRange(start: .zero, duration: vd), of: vt, at: .zero)
  let sd = try await s.load(.duration)
  try ca.insertTimeRange(CMTimeRange(start: .zero, duration: CMTimeMinimum(vd, sd)), of: st, at: .zero)
  let ex = AVAssetExportSession(asset: comp, presetName: AVAssetExportPresetHighestQuality)!
  try await ex.export(to: out, as: .mp4)
  print("ok", a[3]); sem.signal()
}
sem.wait()
