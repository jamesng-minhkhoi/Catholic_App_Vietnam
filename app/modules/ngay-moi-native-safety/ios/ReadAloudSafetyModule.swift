import ExpoModulesCore
import AVFoundation
import UIKit

public final class ReadAloudSafetyModule: Module {
  private var observerTokens: [NSObjectProtocol] = []
  private weak var initialVoiceOverFocus: AnyObject?
  private var focusRecorded = false
  private var activeOfflineSpeech: OfflineSpeech?

  public func definition() -> ModuleDefinition {
    Name("ReadAloudSafety")
    Events("onInterrupted")

    AsyncFunction("offlineVoiceIdentifiers") { () -> [String] in
      // Enumerate the OS voices available to AVSpeechSynthesizer; never speak
      // or request a voice download. JS must select an exact listed identifier.
      Array(Set(AVSpeechSynthesisVoice.speechVoices().filter(Self.isSystemVoice).map(\.identifier))).sorted()
    }
    AsyncFunction("speakOffline") { (text: String, voiceId: String, rate: Double, promise: Promise) in
      self.speakOffline(text, voiceId: voiceId, rate: rate, promise: promise)
    }.runOnQueue(.main)
    AsyncFunction("stopOfflineSpeech") { () in
      self.stopOfflineSpeech()
    }.runOnQueue(.main)
    AsyncFunction("openVoiceSettings") { () -> Bool in false }
    AsyncFunction("startMonitoring") { () -> Bool in
      self.startMonitoring()
    }.runOnQueue(.main)
    AsyncFunction("stopMonitoring") { () in
      self.stopMonitoring()
    }.runOnQueue(.main)

    OnDestroy {
      // Serialize observer state changes on the main queue; callbacks capture
      // self weakly and deinit also removes all remaining observers.
      DispatchQueue.main.async { [weak self] in self?.stopMonitoring() }
    }
  }

  deinit {
    observerTokens.forEach(NotificationCenter.default.removeObserver)
    // Module deallocation can occur away from the main queue; hand any
    // remaining utterance to main for immediate cancellation.
    if let speech = activeOfflineSpeech {
      if Thread.isMainThread { speech.finish(false) }
      else { DispatchQueue.main.async { speech.finish(false) } }
    }
  }

  private static func isSystemVoice(_ voice: AVSpeechSynthesisVoice) -> Bool {
    // Personal Voice is intentionally outside the feature. Do not prompt for
    // permission to use a person's sensitive voice model.
    if #available(iOS 17.0, *), voice.voiceTraits.contains(.isPersonalVoice) { return false }
    // iOS can also enumerate third-party speech-provider voices, whose
    // network behavior is opaque. Fail closed to Apple's known system voice
    // identifier namespaces; unsupported identifiers are intentionally absent.
    return ["com.apple.voice.", "com.apple.ttsbundle.", "com.apple.eloquence.",
            "com.apple.speech.synthesis.voice."].contains { voice.identifier.hasPrefix($0) }
  }

  private func speakOffline(_ text: String, voiceId: String, rate: Double, promise: Promise) {
    guard !observerTokens.isEmpty, UIApplication.shared.applicationState == .active,
          !text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty,
          text.utf16.count <= 2000, !voiceId.isEmpty, voiceId.utf16.count <= 512,
          rate.isFinite, (0.5...2.0).contains(rate),
          AVSpeechSynthesisVoice.speechVoices().contains(where: { $0.identifier == voiceId && Self.isSystemVoice($0) }),
          let voice = AVSpeechSynthesisVoice(identifier: voiceId),
          voice.identifier == voiceId, Self.isSystemVoice(voice) else {
      promise.resolve(false)
      return
    }
    stopOfflineSpeech()
    let speech = OfflineSpeech(text: text, voice: voice, rate: rate, promise: promise) { [weak self] id in
      if self?.activeOfflineSpeech?.id == id { self?.activeOfflineSpeech = nil }
    }
    activeOfflineSpeech = speech
    speech.start(voiceId: voiceId)
  }

  private func stopOfflineSpeech() {
    activeOfflineSpeech?.finish(false)
  }

  // The delegate only reports this owned synthesizer/utterance. Completion and
  // cancellation are serialized on the main queue; no text is logged or stored.
  private final class OfflineSpeech: NSObject, AVSpeechSynthesizerDelegate, @unchecked Sendable {
    let id = UUID()
    private let synthesizer = AVSpeechSynthesizer()
    private let utterance: AVSpeechUtterance
    private let promise: Promise
    private let onFinish: (UUID) -> Void
    private var finished = false
    private var timeout: DispatchWorkItem?

    init(text: String, voice: AVSpeechSynthesisVoice, rate: Double, promise: Promise, onFinish: @escaping (UUID) -> Void) {
      self.utterance = AVSpeechUtterance(string: text)
      self.promise = promise
      self.onFinish = onFinish
      super.init()
      utterance.voice = voice
      utterance.rate = min(AVSpeechUtteranceMaximumSpeechRate,
                           max(AVSpeechUtteranceMinimumSpeechRate, Float(rate) * AVSpeechUtteranceDefaultSpeechRate))
      // Keep the shared application audio session and system defaults. Do not
      // set category, activate forcibly, change routing, or bypass silent mode.
      synthesizer.usesApplicationAudioSession = true
      synthesizer.mixToTelephonyUplink = false
      synthesizer.delegate = self
    }

    func start(voiceId: String) {
      guard !finished, utterance.voice?.identifier == voiceId else { finish(false); return }
      let task = DispatchWorkItem { [weak self] in self?.finish(false) }
      timeout = task
      DispatchQueue.main.asyncAfter(deadline: .now() + 300, execute: task)
      synthesizer.speak(utterance)
    }

    func speechSynthesizer(_ synth: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) {
      complete(synth, utterance: utterance, success: true)
    }
    func speechSynthesizer(_ synth: AVSpeechSynthesizer, didCancel utterance: AVSpeechUtterance) {
      complete(synth, utterance: utterance, success: false)
    }

    private func complete(_ synth: AVSpeechSynthesizer, utterance: AVSpeechUtterance, success: Bool) {
      guard synth === synthesizer, utterance === self.utterance else { return }
      DispatchQueue.main.async { [weak self] in self?.finish(success) }
    }

    func finish(_ success: Bool) {
      guard !finished else { return }
      finished = true
      timeout?.cancel()
      timeout = nil
      synthesizer.delegate = nil
      if !success { _ = synthesizer.stopSpeaking(at: .immediate) }
      // Clear module ownership before resolving so a later request does not
      // accidentally reuse this completed utterance or accept stale callbacks.
      onFinish(id)
      promise.resolve(success)
    }
  }

  private func startMonitoring() -> Bool {
    guard UIApplication.shared.applicationState == .active else { return false }
    if !observerTokens.isEmpty { return true }
    let center = NotificationCenter.default
    let audioSession = AVAudioSession.sharedInstance()
    if UIAccessibility.isVoiceOverRunning {
      initialVoiceOverFocus = UIAccessibility.focusedElement(using: .notificationVoiceOver) as AnyObject?
      focusRecorded = initialVoiceOverFocus != nil
    }
    observerTokens = [
      center.addObserver(forName: AVAudioSession.interruptionNotification, object: audioSession, queue: .main) { [weak self] note in
        guard let raw = note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
              AVAudioSession.InterruptionType(rawValue: raw) == .began else { return }
        self?.interrupt("interruption")
      },
      center.addObserver(forName: AVAudioSession.routeChangeNotification, object: audioSession, queue: .main) { [weak self] note in
        guard let raw = note.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt,
              let reason = AVAudioSession.RouteChangeReason(rawValue: raw),
              reason == .oldDeviceUnavailable || reason == .noSuitableRouteForCategory else { return }
        self?.interrupt("audio-route")
      },
      center.addObserver(forName: UIApplication.willResignActiveNotification, object: nil, queue: .main) { [weak self] _ in
        self?.interrupt("background")
      },
      center.addObserver(forName: UIAccessibility.elementFocusedNotification, object: nil, queue: .main) { [weak self] note in
        self?.handleVoiceOverFocus(note)
      }
    ]
    return true
  }

  private func handleVoiceOverFocus(_ note: Notification) {
    guard !observerTokens.isEmpty, UIAccessibility.isVoiceOverRunning,
          let focused = note.userInfo?[UIAccessibility.focusedElementUserInfoKey] as AnyObject? else { return }
    // The start action itself has focus. Ignore a repeat notification for that
    // element, or establish an initial identity if focus was unavailable at start.
    if !focusRecorded {
      initialVoiceOverFocus = focused
      focusRecorded = true
      return
    }
    if focused === initialVoiceOverFocus { return }
    interrupt("screen-reader-focus")
  }

  private func stopMonitoring() {
    let tokens = observerTokens
    observerTokens.removeAll()
    stopOfflineSpeech()
    focusRecorded = false
    initialVoiceOverFocus = nil
    tokens.forEach(NotificationCenter.default.removeObserver)
  }

  private func interrupt(_ reason: String) {
    guard !observerTokens.isEmpty else { return }
    // Cancel this owned native synthesizer before notifying JS; never resume automatically.
    stopMonitoring()
    sendEvent("onInterrupted", ["reason": reason])
  }
}
