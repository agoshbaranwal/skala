// stretch.swift <in.wav> <out.wav> <rate>: the same music faster (rate > 1) at the same pitch (AVAudioUnitTimePitch, offline).
import AVFoundation
let a = CommandLine.arguments
let file = try! AVAudioFile(forReading: URL(fileURLWithPath: a[1])), rate = Float(a[3])!
let eng = AVAudioEngine(), player = AVAudioPlayerNode(), tp = AVAudioUnitTimePitch()
tp.rate = rate
eng.attach(player); eng.attach(tp)
eng.connect(player, to: tp, format: file.processingFormat); eng.connect(tp, to: eng.mainMixerNode, format: file.processingFormat)
try! eng.enableManualRenderingMode(.offline, format: file.processingFormat, maximumFrameCount: 4096)
try! eng.start(); player.scheduleFile(file, at: nil); player.play()
func run() {
let out = try! AVAudioFile(forWriting: URL(fileURLWithPath: a[2]), settings: file.fileFormat.settings)
let buf = AVAudioPCMBuffer(pcmFormat: eng.manualRenderingFormat, frameCapacity: eng.manualRenderingMaximumFrameCount)!
let total = AVAudioFramePosition(Double(file.length) / Double(rate))
while eng.manualRenderingSampleTime < total {
  let n = min(AVAudioFrameCount(total - eng.manualRenderingSampleTime), buf.frameCapacity)
  if try! eng.renderOffline(n, to: buf) == .success { try! out.write(from: buf) } else { break }
}
print("ok", total)
}
run()
