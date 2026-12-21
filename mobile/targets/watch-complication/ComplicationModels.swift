// mobile/targets/watch-complication/ComplicationModels.swift
// Saat uygulamasının App Group'a yazdığı özet (targets/watch/WatchStore.swift).
import Foundation

let lexisCompGroup = "group.app.lexis.mobile"
let lexisCompDigestKey = "lexis_digest_v1"

struct CompToday: Codable {
  let word: String
  let meaning: String
}

struct CompUI: Codable {
  let title: String
  let soon: String
  let open: String
  let streakText: String
}

struct CompDigest: Codable {
  let rtl: Bool
  let state: String
  let streak: Int
  let today: CompToday?
  let ui: CompUI

  static let placeholder = CompDigest(
    rtl: false, state: "word", streak: 7,
    today: CompToday(word: "serendipity", meaning: "a happy accident"),
    ui: CompUI(title: "Word of the Day", soon: "Coming soon", open: "Open Lexis", streakText: "7 day streak"))

  static let empty = CompDigest(
    rtl: false, state: "open", streak: 0, today: nil,
    ui: CompUI(title: "Word of the Day", soon: "Coming soon", open: "Open Lexis", streakText: ""))

  static func load() -> CompDigest {
    guard
      let raw = UserDefaults(suiteName: lexisCompGroup)?.string(forKey: lexisCompDigestKey),
      let data = raw.data(using: .utf8),
      let d = try? JSONDecoder().decode(CompDigest.self, from: data)
    else { return .empty }
    return d
  }
}
