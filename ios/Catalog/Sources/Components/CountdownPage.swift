import SwiftUI
import TenseigoUI

/// Countdown — clock · long, 째깍임 · 끝남
struct CountdownPage: View {
  @Environment(\.tenseigo) private var ts
  // 끝나는 때는 화면이 뜬 뒤에 정한다 — 그리는 중에 기기 시계를 읽지 않는다
  @State private var quizEnd: Date?
  @State private var eventEnd: Date?
  @State private var finished = false

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "시간 제한 문제", note: "분:초로 째깍이고, 0 이 되는 순간 한 번 알립니다. 화면 읽기는 매초 읽지 않습니다.") {
        if let quizEnd {
          HStack(spacing: TenseigoSpace.s3) {
            TCountdown(target: quizEnd, label: "남은 시간") { finished = true }
              .tenseigoText(ts.type.title)
              .foregroundStyle(ts.colors.text)
            TIconButton("다시 시작", icon: .rotateCcw, variant: .ghost) {
              finished = false
              self.quizEnd = .now.addingTimeInterval(30)
            }
          }
          Text("시간이 끝났어요").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
            .opacity(finished ? 1 : 0)
            .accessibilityHidden(!finished)
        }
      }
      CatalogSection(title: "이벤트 끝까지", note: "long 꼴은 큰 단위 둘(2일 3시간 · 4분 5초)입니다.") {
        if let eventEnd {
          TCountdown(target: eventEnd, format: .long)
            .tenseigoText(ts.type.headline)
            .foregroundStyle(ts.colors.text)
        }
      }
      CatalogSection(title: "끝남", note: "00:00(long 은 0초)에서 멈춥니다. 초는 올림이라 00:00 은 정말 끝났을 때만 보입니다.") {
        ForEach(TCountdown.Format.allCases, id: \.self) { format in
          VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
            TokenLabel(name: "format: .\(format)")
            TCountdown(target: .distantPast, format: format)
              .tenseigoText(ts.type.title)
              .foregroundStyle(ts.colors.text)
          }
        }
      }
    }
    .onAppear {
      quizEnd = .now.addingTimeInterval(30)
      eventEnd = .now.addingTimeInterval(2 * 86400 + 3 * 3600)
    }
  }
}
