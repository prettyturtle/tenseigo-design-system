import SwiftUI
import TenseigoUI

/// Stopwatch — 버튼 있음 · 부모가 조절, clock · tenths
struct StopwatchPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var speaking = false

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "시작 · 일시 정지 · 초기화", note: "시작 버튼이 일시 정지로 바뀝니다. 0 일 때는 초기화를 누를 수 없습니다.") {
        TStopwatch()
          .tenseigoText(ts.type.title)
          .foregroundStyle(ts.colors.text)
      }
      CatalogSection(title: "부모가 조절 · 십분의 일초", note: "다른 버튼이 시작과 끝을 정하고, 스톱워치는 시간만 보입니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          TIconButton(speaking ? "말하기 끝내기" : "말하기 시작", icon: speaking ? .square : .mic, variant: .tonal) { speaking.toggle() }
          TStopwatch(running: $speaking, format: .tenths, controls: false, label: "말한 시간")
            .tenseigoText(ts.type.headline)
            .foregroundStyle(ts.colors.text)
        }
      }
      CatalogSection(title: "format", note: "clock 은 00:00, tenths 는 00:00.0 입니다. 한 시간이 넘으면 1:02:05 로 씁니다.") {
        ForEach(TStopwatch.Format.allCases, id: \.self) { format in
          VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
            TokenLabel(name: "format: .\(format)")
            TStopwatch(format: format)
              .tenseigoText(ts.type.headline)
              .foregroundStyle(ts.colors.text)
          }
        }
      }
    }
  }
}
