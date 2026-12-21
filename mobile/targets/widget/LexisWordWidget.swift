// mobile/targets/widget/LexisWordWidget.swift
// Günün Kelimesi widget'ı: küçük, orta ve kilit ekranı (inline/circular/rectangular).
// Metinler 13 dil için uygulamadan gelir (widgetStrings.ts); burada dil tablosu yok.
// Arapçada layoutDirection sağdan sola çevrilir; CJK için sistem fontu kullanılır.
import SwiftUI
import WidgetKit

struct LexisEntry: TimelineEntry {
  let date: Date
  let digest: LexisDigest
}

struct LexisProvider: TimelineProvider {
  func placeholder(in context: Context) -> LexisEntry {
    LexisEntry(date: Date(), digest: .placeholder)
  }

  func getSnapshot(in context: Context, completion: @escaping (LexisEntry) -> Void) {
    completion(LexisEntry(date: Date(), digest: context.isPreview ? .placeholder : .load()))
  }

  func getTimeline(in context: Context, completion: @escaping (Timeline<LexisEntry>) -> Void) {
    let now = Date()
    let entry = LexisEntry(date: now, digest: .load())
    // Her gece yarısından 5 dk sonra, en geç 3 saat içinde yeniden oku.
    let midnight = Calendar.current.nextDate(
      after: now, matching: DateComponents(hour: 0, minute: 5), matchingPolicy: .nextTime
    ) ?? now.addingTimeInterval(3 * 3600)
    let next = min(midnight, now.addingTimeInterval(3 * 3600))
    completion(Timeline(entries: [entry], policy: .after(next)))
  }
}

private let lexisNavy = Color(red: 7 / 255, green: 29 / 255, blue: 69 / 255)
private let lexisBlue = Color(red: 55 / 255, green: 138 / 255, blue: 221 / 255)

struct LexisWidgetView: View {
  @Environment(\.widgetFamily) var family
  let entry: LexisEntry

  private var d: LexisDigest { entry.digest }
  private var homeURL: URL { URL(string: "lexis://dashboard")! }
  private var quizURL: URL { URL(string: "lexis://quiz")! }

  var body: some View {
    Group {
      switch family {
      case .accessoryInline: inline
      case .accessoryCircular: circular
      case .accessoryRectangular: rectangular
      case .systemMedium: medium
      default: small
      }
    }
    .environment(\.layoutDirection, d.rtl ? .rightToLeft : .leftToRight)
  }

  // MARK: Ana ekran

  private var small: some View {
    VStack(alignment: .leading, spacing: 4) {
      Text(d.ui.title.uppercased())
        .font(.system(size: 10, weight: .bold))
        .foregroundColor(lexisBlue)
        .lineLimit(1)
      if d.state == "word", let t = d.today {
        Text(t.word)
          .font(.system(size: 24, weight: .heavy))
          .foregroundColor(.white)
          .lineLimit(2)
          .minimumScaleFactor(0.5)
        Text(t.meaning)
          .font(.system(size: 13))
          .foregroundColor(.white.opacity(0.8))
          .lineLimit(3)
          .minimumScaleFactor(0.8)
      } else {
        Text(d.state == "soon" ? d.ui.soon : d.ui.open)
          .font(.system(size: 14, weight: .semibold))
          .foregroundColor(.white)
          .lineLimit(4)
      }
      Spacer(minLength: 0)
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)  // RTL'de leading otomatik sağa döner
    .widgetURL(homeURL)
    .lexisBackground()
  }

  private var medium: some View {
    HStack(alignment: .top, spacing: 12) {
      VStack(alignment: .leading, spacing: 4) {
        HStack {
          Text(d.ui.title.uppercased())
            .font(.system(size: 10, weight: .bold))
            .foregroundColor(lexisBlue)
            .lineLimit(1)
          if d.state == "word", let t = d.today, !t.level.isEmpty {
            Text(t.level)
              .font(.system(size: 10, weight: .bold))
              .foregroundColor(.white)
              .padding(.horizontal, 6).padding(.vertical, 1)
              .background(lexisBlue.opacity(0.6)).clipShape(Capsule())
          }
        }
        if d.state == "word", let t = d.today {
          Text(t.word)
            .font(.system(size: 26, weight: .heavy))
            .foregroundColor(.white)
            .lineLimit(1).minimumScaleFactor(0.5)
          Text(t.meaning)
            .font(.system(size: 14, weight: .medium))
            .foregroundColor(.white.opacity(0.9))
            .lineLimit(2)
          if !t.example.isEmpty {
            Text(t.example)
              .font(.system(size: 12).italic())
              .foregroundColor(.white.opacity(0.6))
              .lineLimit(2)
          }
        } else {
          Text(d.state == "soon" ? d.ui.soon : d.ui.open)
            .font(.system(size: 15, weight: .semibold))
            .foregroundColor(.white)
            .lineLimit(4)
        }
        Spacer(minLength: 0)
      }
      .frame(maxWidth: .infinity, alignment: .leading)

      VStack(spacing: 8) {
        if d.state == "word" {
          Text("🔥 \(d.streak)")
            .font(.system(size: 18, weight: .heavy))
            .foregroundColor(.white)
          Text(d.ui.streakText)
            .font(.system(size: 10))
            .foregroundColor(.white.opacity(0.7))
            .multilineTextAlignment(.center)
            .lineLimit(2)
        }
        Spacer(minLength: 0)
        Link(destination: quizURL) {
          Text(d.ui.quiz)
            .font(.system(size: 12, weight: .bold))
            .foregroundColor(.white)
            .padding(.horizontal, 10).padding(.vertical, 6)
            .background(lexisBlue).clipShape(Capsule())
        }
      }
      .frame(width: 92)
    }
    .widgetURL(homeURL)
    .lexisBackground()
  }

  // MARK: Kilit ekranı

  private var inline: some View {
    Text("🔥 \(d.streak) · \(d.ui.quiz)")
      .widgetURL(quizURL)
  }

  private var circular: some View {
    ZStack {
      AccessoryWidgetBackground()
      VStack(spacing: 0) {
        Image(systemName: "flame.fill").font(.system(size: 12))
        Text("\(d.streak)").font(.system(size: 18, weight: .heavy))
      }
    }
    .widgetURL(quizURL)
  }

  private var rectangular: some View {
    VStack(alignment: .leading, spacing: 1) {
      Text(d.ui.title).font(.system(size: 11, weight: .bold)).lineLimit(1)
      if d.state == "word", let t = d.today {
        Text(t.word).font(.system(size: 16, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.6)
        Text(t.meaning).font(.system(size: 12)).lineLimit(2)
      } else {
        Text(d.state == "soon" ? d.ui.soon : d.ui.open).font(.system(size: 12)).lineLimit(3)
      }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .widgetURL(homeURL)
  }
}

extension View {
  /// iOS 17+ containerBackground, iOS 16'da düz arka plan.
  @ViewBuilder func lexisBackground() -> some View {
    if #available(iOSApplicationExtension 17.0, *) {
      self.containerBackground(for: .widget) { lexisNavy }
    } else {
      self.padding().background(lexisNavy)
    }
  }
}

struct LexisWordWidget: Widget {
  let kind = "LexisWordWidget"

  var body: some WidgetConfiguration {
    StaticConfiguration(kind: kind, provider: LexisProvider()) { entry in
      LexisWidgetView(entry: entry)
    }
    .configurationDisplayName("Lexis")
    .description("Word of the Day · Streak · Quick Quiz")
    .supportedFamilies([
      .systemSmall, .systemMedium,
      .accessoryInline, .accessoryCircular, .accessoryRectangular,
    ])
  }
}
