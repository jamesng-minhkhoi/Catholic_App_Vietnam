import ExpoModulesCore
import AVFoundation
import UIKit

public final class ReadAloudSafetyModule: Module {
  private var observerTokens: [NSObjectProtocol] = []
  private weak var initialVoiceOverFocus: AnyObject?
  private var focusRecorded = false

  public func definition() -> ModuleDefinition {
    Name("ReadAloudSafety")
    Events("onInterrupted")

    AsyncFunction("offlineVoiceIdentifiers") { () -> [String] in
      // Enumerate the OS voices available to AVSpeechSynthesizer; never speak
      // or request a voice download. JS must select an exact listed identifier.
      Array(Set(AVSpeechSynthesisVoice.speechVoices().map(\.identifier))).sorted()
    }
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
    focusRecorded = false
    initialVoiceOverFocus = nil
    tokens.forEach(NotificationCenter.default.removeObserver)
  }

  private func interrupt(_ reason: String) {
    guard !observerTokens.isEmpty else { return }
    // JS stops expo-speech; the module never speaks and never auto-resumes.
    stopMonitoring()
    sendEvent("onInterrupted", ["reason": reason])
  }
}
