// mobile/targets/watch/WatchStore.swift
// iPhone ile WatchConnectivity oturumu:
//  - applicationContext ile gelen özeti saklar (saat telefondan uzakken de son
//    gönderilen kelime gösterilir) ve komplikasyonu yeniler.
//  - Mini quiz sonuçlarını transferUserInfo ile telefona yollar (kuyruklanır).
import Foundation
import SwiftUI
import WatchConnectivity
import WidgetKit

final class WatchStore: NSObject, ObservableObject, WCSessionDelegate {
  @Published var digest: WatchDigest?
  private var pending: [String] = []

  override init() {
    super.init()
    digest = WatchDigest.loadSaved()
    guard WCSession.isSupported() else { return }
    let session = WCSession.default
    session.delegate = self
    session.activate()
  }

  private func apply(json: String) {
    guard let parsed = WatchDigest.decode(json) else { return }
    UserDefaults(suiteName: lexisWatchGroup)?.set(json, forKey: lexisWatchDigestKey)
    DispatchQueue.main.async { self.digest = parsed }
    WidgetCenter.shared.reloadAllTimelines()
  }

  func submitQuiz(total: Int, correct: Int, durationSecs: Int) {
    let obj: [String: Any] = [
      "id": UUID().uuidString,
      "total": total,
      "correct": correct,
      "durationSecs": durationSecs,
    ]
    guard
      let data = try? JSONSerialization.data(withJSONObject: obj),
      let json = String(data: data, encoding: .utf8)
    else { return }
    DispatchQueue.main.async { self.send(json) }
  }

  private func send(_ json: String) {
    if WCSession.isSupported(), WCSession.default.activationState == .activated {
      WCSession.default.transferUserInfo(["quiz": json])
    } else {
      pending.append(json)
    }
  }

  // MARK: WCSessionDelegate

  func session(
    _ session: WCSession,
    activationDidCompleteWith activationState: WCSessionActivationState,
    error: Error?
  ) {
    guard activationState == .activated else { return }
    if let json = session.receivedApplicationContext["digest"] as? String {
      apply(json: json)
    }
    DispatchQueue.main.async {
      let items = self.pending
      self.pending = []
      for json in items { self.send(json) }
    }
  }

  func session(_ session: WCSession, didReceiveApplicationContext applicationContext: [String: Any]) {
    if let json = applicationContext["digest"] as? String {
      apply(json: json)
    }
  }
}
