import SwiftUI
import TenseigoUI

/// RelativeTime — 방금 · n분 전 · n시간 전 · 어제 · 날짜 · 다른 해, 시간대
struct RelativeTimePage: View {
  @Environment(\.tenseigo) private var ts
  // 기준 시각은 화면이 뜬 뒤에 정한다 — 그리는 중에 기기 시계를 읽지 않는다
  @State private var anchor: Date?

  private static let samples: [(name: String, ago: TimeInterval)] = [
    ("10초 전", 10), ("12분 전", 12 * 60), ("3시간 전", 3 * 3600), ("하루 전", 86400), ("3주 전", 21 * 86400), ("400일 전", 400 * 86400),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "글자", note: "같은 날은 「n시간 전」, 달력으로 하루 전이면 「어제」, 그보다 앞은 날짜, 해가 다르면 해까지 씁니다. 1분마다 다시 셉니다.") {
        if let anchor {
          ForEach(Self.samples, id: \.name) { sample in
            HStack(spacing: TenseigoSpace.s3) {
              TokenLabel(name: sample.name)
              TRelativeTime(date: anchor.addingTimeInterval(-sample.ago))
                .tenseigoText(ts.type.caption)
                .foregroundStyle(ts.colors.textSubtle)
            }
          }
        }
      }
      CatalogSection(title: "시간대", note: "날짜 경계는 정한 시간대(기본 서울)로 셉니다. 기기 시간대를 쓰지 않습니다.") {
        if let anchor, let la = TimeZone(identifier: "America/Los_Angeles") {
          HStack(spacing: TenseigoSpace.s3) {
            TokenLabel(name: "Asia/Seoul")
            TRelativeTime(date: anchor.addingTimeInterval(-20 * 3600)).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textSubtle)
          }
          HStack(spacing: TenseigoSpace.s3) {
            TokenLabel(name: "America/Los_Angeles")
            TRelativeTime(date: anchor.addingTimeInterval(-20 * 3600), timeZone: la).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textSubtle)
          }
        }
      }
    }
    .onAppear { anchor = .now }
  }
}
