// mobile/targets/watch/WatchModels.swift
// Telefondan gelen özet (src/widgets/watchSync.ts) ve saatin yerel saklaması.
import Foundation

let lexisWatchGroup = "group.app.lexis.mobile"
let lexisWatchDigestKey = "lexis_digest_v1"

struct WatchToday: Codable {
  let word: String
  let meaning: String
  let example: String
  let level: String
}

struct WatchWordItem: Codable {
  let word: String
  let meaning: String
}

struct WatchUI: Codable {
  let title: String
  let quiz: String
  let open: String
  let soon: String
  let notEnough: String
  let again: String
  let score: String
  let streakText: String
}

struct WatchDigest: Codable {
  let locale: String
  let rtl: Bool
  let state: String // "word" | "soon" | "open"
  let streak: Int
  let today: WatchToday?
  let history: [WatchWordItem]
  let ui: WatchUI

  static func decode(_ json: String) -> WatchDigest? {
    guard let data = json.data(using: .utf8) else { return nil }
    return try? JSONDecoder().decode(WatchDigest.self, from: data)
  }

  static func loadSaved() -> WatchDigest? {
    guard let raw = UserDefaults(suiteName: lexisWatchGroup)?.string(forKey: lexisWatchDigestKey)
    else { return nil }
    return decode(raw)
  }
}
