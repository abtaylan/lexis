// modules/lexis-watch-ios/ios/LexisWatchModule.swift
// iPhone tarafı Apple Watch köprüsü (WatchConnectivity).
//  - sendDigest(json): günün kelimesi / seri / son 7 gün özetini saate gönderir
//    (updateApplicationContext: saat uzaktayken de en son değer saklanır).
//  - drainQuizResults(): saatte çözülen mini quiz sonuçlarını (JSON string
//    listesi) döndürüp kuyruğu temizler.
import ExpoModulesCore
import WatchConnectivity

public class LexisWatchModule: Module {
  public func definition() -> ModuleDefinition {
    Name("LexisWatch")

    OnCreate {
      LexisWatchBridge.shared.activate()
    }

    AsyncFunction("sendDigest") { (json: String) -> Bool in
      return LexisWatchBridge.shared.sendDigest(json)
    }

    AsyncFunction("drainQuizResults") { () -> [String] in
      return LexisWatchBridge.shared.drainResults()
    }
  }
}

final class LexisWatchBridge: NSObject, WCSessionDelegate {
  static let shared = LexisWatchBridge()

  private let resultsKey = "lexis_watch_quiz_results"
  private let lock = NSLock()
  private var pendingDigest: String?

  func activate() {
    guard WCSession.isSupported() else { return }
    let session = WCSession.default
    session.delegate = self
    if session.activationState != .activated {
      session.activate()
    }
  }

  func sendDigest(_ json: String) -> Bool {
    guard WCSession.isSupported() else { return false }
    activate()
    let session = WCSession.default
    guard session.activationState == .activated else {
      // Oturum henüz hazır değil: etkinleşince gönderilecek.
      lock.lock(); pendingDigest = json; lock.unlock()
      return false
    }
    guard session.isPaired, session.isWatchAppInstalled else { return false }
    do {
      try session.updateApplicationContext([
        "digest": json,
        // her çağrıda değişsin ki aynı içerik de saate iletilsin
        "ts": Date().timeIntervalSince1970,
      ])
      return true
    } catch {
      return false
    }
  }

  func drainResults() -> [String] {
    lock.lock(); defer { lock.unlock() }
    let defaults = UserDefaults.standard
    let items = defaults.stringArray(forKey: resultsKey) ?? []
    defaults.removeObject(forKey: resultsKey)
    return items
  }

  private func storeResult(_ json: String) {
    lock.lock(); defer { lock.unlock() }
    let defaults = UserDefaults.standard
    var items = defaults.stringArray(forKey: resultsKey) ?? []
    items.append(json)
    defaults.set(items, forKey: resultsKey)
  }

  // MARK: WCSessionDelegate

  func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) {
    guard activationState == .activated else { return }
    lock.lock()
    let json = pendingDigest
    pendingDigest = nil
    lock.unlock()
    if let json = json { _ = sendDigest(json) }
  }

  func sessionDidBecomeInactive(_ session: WCSession) {}

  func sessionDidDeactivate(_ session: WCSession) {
    // Saat değişince oturumu yeniden etkinleştir.
    session.activate()
  }

  func session(_ session: WCSession, didReceiveUserInfo userInfo: [String: Any] = [:]) {
    if let json = userInfo["quiz"] as? String {
      storeResult(json)
    }
  }
}
