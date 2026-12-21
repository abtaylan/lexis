// mobile/targets/watch-complication/LexisComplication.swift
// Saat yüzü komplikasyonu (watchOS 10+): seri (circular/corner/inline) ve
// günün kelimesi (rectangular). Veri saat uygulamasından App Group ile gelir.
import SwiftUI
import WidgetKit

struct CompEntry: TimelineEntry {
  let date: Date
  let digest: CompDigest
}

struct CompProvider: TimelineProvider {
  func placeholder(in context: Context) -> CompEntry {
    CompEntry(date: Date(), digest: .placeholder)
  }

  func getSnapshot(in context: Context, completion: @escaping (CompEntry) -> Void) {
    completion(CompEntry(date: Date(), digest: context.isPreview ? .placeholder : .load()))
  }

  func getTimeline(in context: Context, completion: @escaping (Timeline<CompEntry>) -> Void) {
    let now = Date()
    let entry = CompEntry(date: now, digest: .load())
    completion(Timeline(entries: [entry], policy: .after(now.addingTimeInterval(3 * 3600))))
  }
}

struct CompView: View {
  @Environment(\.widgetFamily) var family
  let entry: CompEntry
  private var d: CompDigest { entry.digest }

  var body: some View {
    Group {
      switch family {
      case .accessoryCorner:
        Text("\(d.streak)")
          .widgetLabel { Text(d.ui.streakText) }
      case .accessoryInline:
        Text("🔥 \(d.streak)")
      case .accessoryRectangular:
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
      default: // accessoryCircular
        ZStack {
          AccessoryWidgetBackground()
          VStack(spacing: 0) {
            Image(systemName: "flame.fill").font(.system(size: 12))
            Text("\(d.streak)").font(.system(size: 18, weight: .heavy))
          }
        }
      }
    }
    .environment(\.layoutDirection, d.rtl ? .rightToLeft : .leftToRight)
    .containerBackground(for: .widget) { Color.clear }
  }
}

struct LexisComplication: Widget {
  let kind = "LexisComplication"

  var body: some WidgetConfiguration {
    StaticConfiguration(kind: kind, provider: CompProvider()) { entry in
      CompView(entry: entry)
    }
    .configurationDisplayName("Lexis")
    .description("Streak · Word of the Day")
    .supportedFamilies([
      .accessoryCircular, .accessoryRectangular, .accessoryInline, .accessoryCorner,
    ])
  }
}

@main
struct LexisComplicationBundle: WidgetBundle {
  var body: some Widget {
    LexisComplication()
  }
}
