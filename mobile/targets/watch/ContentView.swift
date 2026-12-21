// mobile/targets/watch/ContentView.swift
// Üç ekran: Günün Kelimesi, Mini Quiz (5 soru), Seri. Metinler telefondaki
// dilde gelir (13 dil); Arapçada düzen sağdan sola çevrilir.
import SwiftUI

private let lexisBlue = Color(red: 55 / 255, green: 138 / 255, blue: 221 / 255)

struct ContentView: View {
  @EnvironmentObject var store: WatchStore

  var body: some View {
    TabView {
      WordView()
      QuizView()
      StreakView()
    }
    .tabViewStyle(.page)
    .environment(\.layoutDirection, (store.digest?.rtl ?? false) ? .rightToLeft : .leftToRight)
  }
}

// MARK: Günün kelimesi

struct WordView: View {
  @EnvironmentObject var store: WatchStore

  var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: 4) {
        let ui = store.digest?.ui
        Text((ui?.title ?? "Word of the Day").uppercased())
          .font(.system(size: 11, weight: .bold))
          .foregroundColor(lexisBlue)
        if let d = store.digest, d.state == "word", let t = d.today {
          HStack {
            Text(t.word)
              .font(.system(size: 24, weight: .heavy))
              .minimumScaleFactor(0.5)
              .lineLimit(2)
            if !t.level.isEmpty {
              Text(t.level)
                .font(.system(size: 10, weight: .bold))
                .padding(.horizontal, 5).padding(.vertical, 1)
                .background(lexisBlue.opacity(0.5)).clipShape(Capsule())
            }
          }
          Text(t.meaning).font(.system(size: 15, weight: .medium))
          if !t.example.isEmpty {
            Text(t.example)
              .font(.system(size: 12).italic())
              .foregroundColor(.secondary)
          }
        } else {
          Text(store.digest?.state == "soon" ? (ui?.soon ?? "Coming soon") : (ui?.open ?? "Open Lexis on your phone to get today's word"))
            .font(.system(size: 14, weight: .semibold))
        }
      }
      .frame(maxWidth: .infinity, alignment: .leading)
    }
  }
}

// MARK: Seri

struct StreakView: View {
  @EnvironmentObject var store: WatchStore

  var body: some View {
    VStack(spacing: 4) {
      Text("🔥").font(.system(size: 34))
      Text("\(store.digest?.streak ?? 0)")
        .font(.system(size: 40, weight: .heavy))
      Text(store.digest?.ui.streakText ?? "")
        .font(.system(size: 13))
        .foregroundColor(.secondary)
        .multilineTextAlignment(.center)
    }
  }
}

// MARK: Mini quiz

struct QuizQuestion {
  let word: String
  let options: [String]
  let correctIndex: Int
}

/// Son 7 günün kelimelerinden en çok 5 soru üretir (doğru anlam + 3 yanlış şık).
func buildQuiz(_ digest: WatchDigest) -> [QuizQuestion] {
  var seen = Set<String>()
  let pool = digest.history.filter {
    !$0.word.isEmpty && !$0.meaning.isEmpty && seen.insert($0.word).inserted
  }
  guard pool.count >= 2 else { return [] }
  return pool.shuffled().prefix(5).compactMap { w in
    var meanings = Set<String>()
    var wrong: [String] = []
    for h in pool.shuffled() where h.word != w.word && h.meaning != w.meaning {
      if meanings.insert(h.meaning).inserted { wrong.append(h.meaning) }
      if wrong.count == 3 { break }
    }
    if wrong.isEmpty { return nil }
    let options = (wrong + [w.meaning]).shuffled()
    return QuizQuestion(
      word: w.word, options: options, correctIndex: options.firstIndex(of: w.meaning) ?? 0)
  }
}

struct QuizView: View {
  @EnvironmentObject var store: WatchStore
  @State private var questions: [QuizQuestion] = []
  @State private var index = 0
  @State private var correct = 0
  @State private var picked: Int? = nil
  @State private var startedAt = Date()
  @State private var prepared = false

  var body: some View {
    ScrollView {
      VStack(spacing: 6) {
        if let d = store.digest {
          if questions.isEmpty {
            Text(d.ui.notEnough)
              .font(.system(size: 13, weight: .semibold))
              .multilineTextAlignment(.center)
          } else if index >= questions.count {
            Text("\(d.ui.score): \(correct)/\(questions.count)")
              .font(.system(size: 20, weight: .heavy))
            Button(d.ui.again) { restart() }
          } else {
            let q = questions[index]
            Text("\(index + 1)/\(questions.count)")
              .font(.system(size: 11)).foregroundColor(.secondary)
            Text(q.word)
              .font(.system(size: 20, weight: .heavy))
              .minimumScaleFactor(0.5).lineLimit(2)
            ForEach(0..<q.options.count, id: \.self) { i in
              Button {
                pick(i, in: q)
              } label: {
                Text(q.options[i])
                  .font(.system(size: 13))
                  .lineLimit(2).minimumScaleFactor(0.7)
                  .frame(maxWidth: .infinity)
              }
              .tint(tint(for: i, in: q))
            }
          }
        } else {
          Text("Open Lexis on your phone to get today's word")
            .font(.system(size: 13)).multilineTextAlignment(.center)
        }
      }
    }
    .onAppear {
      if !prepared, store.digest != nil { restart() }
    }
    .onChange(of: store.digest?.history.count ?? 0) { _ in
      // Yeni özet geldi ve henüz quiz hazır değilse hazırla.
      if questions.isEmpty { restart() }
    }
  }

  private func tint(for i: Int, in q: QuizQuestion) -> Color? {
    guard let p = picked else { return nil }
    if i == q.correctIndex { return .green }
    if i == p { return .red }
    return nil
  }

  private func restart() {
    guard let d = store.digest else { return }
    questions = buildQuiz(d)
    index = 0
    correct = 0
    picked = nil
    startedAt = Date()
    prepared = true
  }

  private func pick(_ i: Int, in q: QuizQuestion) {
    guard picked == nil else { return }
    picked = i
    if i == q.correctIndex { correct += 1 }
    DispatchQueue.main.asyncAfter(deadline: .now() + 0.7) {
      picked = nil
      index += 1
      if index >= questions.count {
        store.submitQuiz(
          total: questions.count,
          correct: correct,
          durationSecs: Int(Date().timeIntervalSince(startedAt))
        )
      }
    }
  }
}
