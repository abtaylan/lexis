// mobile/targets/widget/LexisShared.swift
// Uygulamanın (src/widgets/iosWidgetSync.ts) App Group'a yazdığı özet.
import Foundation

let lexisAppGroup = "group.app.lexis.mobile"
let lexisDigestKey = "lexis_digest"

struct LexisToday: Codable {
  let word: String
  let meaning: String
  let example: String
  let level: String
}

struct LexisUI: Codable {
  let title: String
  let quiz: String
  let open: String
  let soon: String
  let streakText: String
}

struct LexisDigest: Codable {
  let v: Int
  let locale: String
  let rtl: Bool
  let state: String // "word" | "open" | "soon"
  let streak: Int
  let today: LexisToday?
  let ui: LexisUI

  static let placeholder = LexisDigest(
    v: 1, locale: "en", rtl: false, state: "word", streak: 7,
    today: LexisToday(word: "serendipity", meaning: "a happy accident",
                      example: "Meeting you was pure serendipity.", level: "C1"),
    ui: LexisUI(title: "Word of the Day", quiz: "Quick Quiz",
                open: "Open Lexis to see today's word", soon: "Coming soon",
                streakText: "7 day streak")
  )

  /// Uygulama henüz hiç yazmadıysa (ilk kurulum) "uygulamayı aç" durumu.
  static let empty = LexisDigest(
    v: 1, locale: "en", rtl: false, state: "open", streak: 0, today: nil,
    ui: LexisUI(title: "Word of the Day", quiz: "Quick Quiz",
                open: "Open Lexis to see today's word", soon: "Coming soon",
                streakText: "")
  )

  static func load() -> LexisDigest {
    guard
      let defaults = UserDefaults(suiteName: lexisAppGroup),
      let raw = defaults.string(forKey: lexisDigestKey),
      let data = raw.data(using: .utf8),
      let digest = try? JSONDecoder().decode(LexisDigest.self, from: data)
    else { return .empty }
    return digest
  }
}
