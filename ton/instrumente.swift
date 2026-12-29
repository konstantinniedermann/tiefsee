// Spielt Noten mit den Instrumenten von macOS und schreibt sie als Tondatei.
// Aufruf: swift instrumente.swift noten.json aus.wav
import AVFoundation

struct Spur: Decodable { let programm: UInt8; let laut: Float; let seite: Float; let hall: Float; let noten: [[Double]] }
struct Stueck: Decodable { let dauer: Double; let spuren: [Spur] }

let bank = URL(fileURLWithPath: "/System/Library/Components/CoreAudio.component/Contents/Resources/gs_instruments.dls")
let stueck = try JSONDecoder().decode(Stueck.self, from: Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1])))
let format = AVAudioFormat(standardFormatWithSampleRate: 48000, channels: 2)!
let engine = AVAudioEngine()
try engine.enableManualRenderingMode(.offline, format: format, maximumFrameCount: 128)

struct Ereignis { let bild: Int64; let sampler: Int; let note: UInt8; let staerke: UInt8 }
var ereignisse: [Ereignis] = []
var sampler: [AVAudioUnitSampler] = []
for (i, s) in stueck.spuren.enumerated() {
  let q = AVAudioUnitSampler()
  let hall = AVAudioUnitReverb()
  let mix = AVAudioMixerNode()
  hall.loadFactoryPreset(.mediumHall)
  hall.wetDryMix = s.hall
  engine.attach(q); engine.attach(hall); engine.attach(mix)
  engine.connect(q, to: mix, format: format)
  engine.connect(mix, to: hall, format: format)
  engine.connect(hall, to: engine.mainMixerNode, format: format)
  mix.outputVolume = s.laut
  mix.pan = s.seite
  sampler.append(q)
  for n in s.noten {
    ereignisse.append(Ereignis(bild: Int64(n[0] * 48000), sampler: i, note: UInt8(n[1]), staerke: UInt8(max(1, min(127, n[3])))))
    ereignisse.append(Ereignis(bild: Int64((n[0] + n[2]) * 48000), sampler: i, note: UInt8(n[1]), staerke: 0))
  }
}
try engine.start()
for (i, s) in stueck.spuren.enumerated() {
  try sampler[i].loadSoundBankInstrument(at: bank, program: s.programm, bankMSB: 0x79, bankLSB: 0)
}
// Bei gleicher Zeit zuerst loslassen, dann anschlagen
ereignisse.sort { ($0.bild, $0.staerke) < ($1.bild, $1.staerke) }

// Die Datei wird erst am Ende der Funktion geschlossen, vorher fehlt ihr die Länge
func schreibe() throws {
  let ziel = try AVAudioFile(forWriting: URL(fileURLWithPath: CommandLine.arguments[2]), settings: [
    AVFormatIDKey: kAudioFormatLinearPCM, AVSampleRateKey: 48000, AVNumberOfChannelsKey: 2,
    AVLinearPCMBitDepthKey: 16, AVLinearPCMIsFloatKey: false,
  ])
  let puffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: 128)!
  var naechstes = 0
  let ende = Int64(stueck.dauer * 48000)
  while engine.manualRenderingSampleTime < ende {
    while naechstes < ereignisse.count, ereignisse[naechstes].bild <= engine.manualRenderingSampleTime {
      let e = ereignisse[naechstes]
      if e.staerke > 0 { sampler[e.sampler].startNote(e.note, withVelocity: e.staerke, onChannel: 0) }
      else { sampler[e.sampler].stopNote(e.note, onChannel: 0) }
      naechstes += 1
    }
    if try engine.renderOffline(128, to: puffer) == .success { try ziel.write(from: puffer) }
  }
}
try schreibe()
