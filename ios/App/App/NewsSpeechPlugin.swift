import Foundation
import Capacitor
import AVFoundation
import MediaPlayer

@objc(NewsSpeechPlugin)
public class NewsSpeechPlugin: CAPPlugin, CAPBridgedPlugin, AVSpeechSynthesizerDelegate {
    public let identifier = "NewsSpeechPlugin"
    public let jsName = "NewsSpeech"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "play", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "pause", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "resume", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stop", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "seek", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setRate", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise)
    ]
    private let synthesizer = AVSpeechSynthesizer()
    private var chunks: [String] = []
    private var index = 0
    private var rate: Double = 1
    private var title = "Göktürk Dergisi"
    private var state = "idle"
    private var activeUtterance: AVSpeechUtterance?
    private var observers: [NSObjectProtocol] = []
    private var remoteTargets: [(MPRemoteCommand, Any)] = []

    public override func load() {
        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            self.synthesizer.delegate = self
            self.synthesizer.usesApplicationAudioSession = true
            self.configureRemoteControls()
            let center = NotificationCenter.default
            self.observers.append(center.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: .main) { [weak self] note in
                if let value = note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
                   value == AVAudioSession.InterruptionType.began.rawValue { self?.pausePlayback() }
            })
            self.observers.append(center.addObserver(forName: AVAudioSession.routeChangeNotification, object: nil, queue: .main) { [weak self] note in
                if let value = note.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt,
                   value == AVAudioSession.RouteChangeReason.oldDeviceUnavailable.rawValue { self?.pausePlayback() }
            })
        }
    }
    private func activateAudio() throws {
        let audio = AVAudioSession.sharedInstance()
        try audio.setCategory(.playback, mode: .spokenAudio, options: [])
        try audio.setActive(true)
    }
    private func deactivateAudio() { try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation) }
    private func snapshot(error: String = "") -> [String: Any] { ["state": state, "index": index, "error": error] }
    private func emit(error: String = "") {
        var info: [String: Any] = [
            MPMediaItemPropertyTitle: title,
            MPMediaItemPropertyArtist: "Göktürk Dergisi · Bölüm \(index + 1) / \(chunks.count)",
            MPNowPlayingInfoPropertyPlaybackRate: state == "playing" ? rate : 0,
            MPNowPlayingInfoPropertyIsLiveStream: false
        ]
        if state == "idle" { info = [:] }
        MPNowPlayingInfoCenter.default().nowPlayingInfo = info.isEmpty ? nil : info
        notifyListeners("state", data: snapshot(error: error))
    }
    private func speakChunk() {
        guard chunks.indices.contains(index) else { return }
        activeUtterance = nil
        synthesizer.stopSpeaking(at: .immediate)
        guard let voice = AVSpeechSynthesisVoice(language: "tr-TR") else {
            state = "error"; emit(error: "Cihazın konuşma ayarlarından Türkçe ses yükleyin."); deactivateAudio(); return
        }
        do { try activateAudio() }
        catch { state = "error"; emit(error: "Ses oturumu başlatılamadı."); return }
        let utterance = AVSpeechUtterance(string: chunks[index])
        utterance.voice = voice
        utterance.rate = min(AVSpeechUtteranceMaximumSpeechRate, max(AVSpeechUtteranceMinimumSpeechRate, AVSpeechUtteranceDefaultSpeechRate * Float(rate)))
        activeUtterance = utterance
        state = "loading"; emit()
        synthesizer.speak(utterance)
    }
    @objc func play(_ call: CAPPluginCall) {
        guard let input = call.getArray("chunks") as? [String], !input.isEmpty,
              input.allSatisfy({ !$0.isEmpty && $0.count <= 4000 }),
              input.reduce(0, { $0 + $1.count }) <= 80000 else { call.reject("Haber metni geçersiz veya çok uzun."); return }
        DispatchQueue.main.async {
            self.chunks = input
            self.title = call.getString("title") ?? "Göktürk Dergisi"
            self.index = max(0, min(input.count - 1, call.getInt("index") ?? 0))
            self.rate = max(0.75, min(2, call.getDouble("rate") ?? 1))
            self.speakChunk(); call.resolve()
        }
    }
    private func pausePlayback() {
        guard state == "playing" || state == "loading" else { return }
        synthesizer.pauseSpeaking(at: .word)
        state = "paused"; emit(); deactivateAudio()
    }
    private func resumePlayback() {
        guard !chunks.isEmpty else { return }
        do { try activateAudio() }
        catch { state = "error"; emit(error: "Ses başka bir uygulama tarafından kullanılıyor."); return }
        if state == "ended" { index = 0; speakChunk() }
        else if synthesizer.isPaused && activeUtterance != nil { synthesizer.continueSpeaking(); state = "playing"; emit() }
        else { speakChunk() }
    }
    private func stopPlayback() {
        activeUtterance = nil; synthesizer.stopSpeaking(at: .immediate)
        chunks = []; index = 0; state = "idle"; emit(); deactivateAudio()
    }
    @objc func pause(_ call: CAPPluginCall) { DispatchQueue.main.async { self.pausePlayback(); call.resolve() } }
    @objc func resume(_ call: CAPPluginCall) { DispatchQueue.main.async { self.resumePlayback(); call.resolve() } }
    @objc func stop(_ call: CAPPluginCall) { DispatchQueue.main.async { self.stopPlayback(); call.resolve() } }
    @objc func seek(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard !self.chunks.isEmpty else { call.resolve(); return }
            self.index = max(0, min(self.chunks.count - 1, call.getInt("index") ?? 0))
            self.speakChunk(); call.resolve()
        }
    }
    @objc func setRate(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.rate = max(0.75, min(2, call.getDouble("rate") ?? 1))
            if self.state == "playing" || self.state == "loading" { self.speakChunk() }
            else if self.state == "paused" { self.activeUtterance = nil; self.synthesizer.stopSpeaking(at: .immediate) }
            self.emit(); call.resolve()
        }
    }
    @objc func status(_ call: CAPPluginCall) { DispatchQueue.main.async { call.resolve(self.snapshot()) } }
    public func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didStart utterance: AVSpeechUtterance) {
        guard utterance === activeUtterance, state != "paused" else { return }; state = "playing"; emit()
    }
    public func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) {
        guard utterance === activeUtterance else { return }
        if state == "paused" && index + 1 < chunks.count { index += 1; activeUtterance = nil; emit(); return }
        if index + 1 < chunks.count { index += 1; speakChunk() }
        else { activeUtterance = nil; state = "ended"; emit(); deactivateAudio() }
    }
    private func configureRemoteControls() {
        let center = MPRemoteCommandCenter.shared()
        func bind(_ command: MPRemoteCommand, action: @escaping () -> Void) {
            command.isEnabled = true
            let target = command.addTarget { _ in DispatchQueue.main.async(execute: action); return .success }
            remoteTargets.append((command, target))
        }
        bind(center.playCommand) { [weak self] in self?.resumePlayback() }
        bind(center.pauseCommand) { [weak self] in self?.pausePlayback() }
        bind(center.stopCommand) { [weak self] in self?.stopPlayback() }
        bind(center.togglePlayPauseCommand) { [weak self] in
            guard let self = self else { return }
            if self.state == "playing" { self.pausePlayback() } else { self.resumePlayback() }
        }
        bind(center.nextTrackCommand) { [weak self] in
            guard let self = self, self.index + 1 < self.chunks.count else { return }
            self.index += 1; self.speakChunk()
        }
        bind(center.previousTrackCommand) { [weak self] in
            guard let self = self, !self.chunks.isEmpty else { return }
            self.index = max(0, self.index - 1); self.speakChunk()
        }
    }
    deinit {
        observers.forEach { NotificationCenter.default.removeObserver($0) }
        remoteTargets.forEach { $0.0.removeTarget($0.1) }
    }
}
