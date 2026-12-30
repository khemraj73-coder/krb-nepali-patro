// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Khemraj Bhattarai
// iOS WidgetKit extension template (Home Screen & Lock Screen) consuming `krb.widget.v1`
// snapshot JSON stored in shared App Group container `group.com.khemraj.krbnepalipatro`.
#if canImport(WidgetKit) && canImport(SwiftUI)
import WidgetKit
import SwiftUI

struct PatroWidgetEntry: TimelineEntry {
    let date: Date
    let bsDate: String
    let adDate: String
    let tithi: String
    let festival: String
    let deepLink: String
}

struct PatroSnapshotBundle: Decodable {
    let schema: String
    let widgets: [WidgetItem]
    struct WidgetItem: Decodable {
        let widgetId: String
        let deepLink: String?
        let data: [String: String]?
    }
}

struct PatroTimelineProvider: TimelineProvider {
    private let appGroup = "group.com.khemraj.krbnepalipatro"

    func placeholder(in context: Context) -> PatroWidgetEntry {
        PatroWidgetEntry(date: Date(), bsDate: "वैशाख १, २०८३", adDate: "Apr 14, 2026", tithi: "चैत्र शुक्ल द्वितीया", festival: "", deepLink: "krbpatro://today")
    }

    func getSnapshot(in context: Context, completion: @escaping (PatroWidgetEntry) -> Void) {
        completion(loadEntry())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<PatroWidgetEntry>) -> Void) {
        let entry = loadEntry()
        // Battery-friendly hourly refresh (and midnight rollover)
        let nextRefresh = Calendar.current.date(byAdding: .hour, value: 1, to: Date()) ?? Date().addingTimeInterval(3600)
        completion(Timeline(entries: [entry], policy: .after(nextRefresh)))
    }

    private func loadEntry() -> PatroWidgetEntry {
        guard let url = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: appGroup)?.appendingPathComponent("widget_snapshot.json"),
              let data = try? Data(contentsOf: url),
              let bundle = try? JSONDecoder().decode(PatroSnapshotBundle.self, from: data),
              let today = bundle.widgets.first(where: { $0.widgetId == "patro.today" }),
              let payload = today.data else {
            return PatroWidgetEntry(date: Date(), bsDate: "KRB Nepali Patro", adDate: "Open app to sync", tithi: "", festival: "", deepLink: "krbpatro://today")
        }
        return PatroWidgetEntry(
            date: Date(),
            bsDate: payload["bsDate"] ?? "KRB Nepali Patro",
            adDate: payload["adDate"] ?? "",
            tithi: payload["tithi"] ?? "",
            festival: payload["festival"] ?? "",
            deepLink: today.deepLink ?? "krbpatro://today"
        )
    }
}

struct PatroWidgetView: View {
    @Environment(\.widgetFamily) var family
    let entry: PatroWidgetEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(entry.bsDate).font(.headline).lineLimit(1)
            Text(entry.adDate).font(.caption).foregroundColor(.secondary).lineLimit(1)
            if !entry.tithi.isEmpty {
                Text(entry.tithi).font(.caption2).lineLimit(1)
            }
            if !entry.festival.isEmpty && family != .accessoryRectangular {
                Text(entry.festival).font(.caption2).foregroundColor(.orange).lineLimit(1)
            }
        }
        .padding(family == .accessoryRectangular ? 0 : 8)
        .widgetURL(URL(string: entry.deepLink))
    }
}

@main
struct KRBPatroWidget: Widget {
    let kind: String = "KRBPatroTodayWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: PatroTimelineProvider()) { entry in
            PatroWidgetView(entry: entry)
        }
        .configurationDisplayName("KRB Nepali Patro")
        .description("Today's Bikram Sambat date, tithi, and upcoming festival.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular])
    }
}
#endif
