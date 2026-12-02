import SwiftUI
import TenseigoUI

/// Indicator — 둥근 · 네모, 위 끝 · 아래 끝, 0 보이기, 숨기기, 수 바뀜
struct IndicatorPage: View {
  var body: some View {
    IndicatorDemo().tToaster()
  }
}

private struct IndicatorDemo: View {
  @Environment(\.toast) private var toast
  @Environment(\.tenseigo) private var ts
  @State private var count = 3
  @State private var hidden = false

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "네모 · 수 바뀜", note: "아이콘 버튼 모서리에 숫자를 얹습니다. 수가 바뀌면 배지가 톡 튑니다. 버튼 이름에도 수를 넣습니다.") {
        HStack(spacing: TenseigoSpace.s6) {
          TIconButton("알림, 읽지 않음 \(count)개", icon: .bell, variant: .outline) { toast.show("알림 목록을 열어요", id: "bell") }
            .tIndicator(count: count, tone: .danger, shape: .square, label: "읽지 않은 알림 \(count)개")
          TButton("+1", variant: .secondary, size: .sm) { count += 1 }
          TButton("0 으로", variant: .ghost, size: .sm) { count = 0 }
        }
      }
      CatalogSection(title: "둥근 것", note: "둥근 것은 원의 45° 가장자리(상자 모서리에서 14.64% 안쪽)에 얹어 허공에 뜨지 않게 합니다. 위 끝은 알림 수, 아래 끝은 접속 상태입니다.") {
        HStack(spacing: TenseigoSpace.s8) {
          face("美").tIndicator(count: 12, label: "새 메시지 12개")
          face("大").tIndicator(tone: .success, placement: .bottomEnd, label: "접속 중")
          face("健").tIndicator(tone: .danger, label: "새 소식")
        }
      }
      CatalogSection(title: "0 · 숨기기", note: "0 은 기본으로 숨기고 showZero 면 보입니다. hidden 은 배지만 숨겨 감싼 것은 움직이지 않습니다.") {
        HStack(spacing: TenseigoSpace.s8) {
          face("0").tIndicator(count: 0, label: "새 메시지 없음")
          face("0").tIndicator(count: 0, showZero: true, label: "새 메시지 0개")
          face("숨").tIndicator(count: 5, hidden: hidden, label: "새 메시지 5개")
          TButton(hidden ? "보이기" : "숨기기", variant: .secondary, size: .sm) { hidden.toggle() }
        }
      }
    }
  }

  /// 아바타 자리 — 동그란 바탕에 글자 하나
  private func face(_ letter: String) -> some View {
    Text(letter)
      .tenseigoText(ts.type.label, family: .jp)
      .foregroundStyle(ts.colors.accentStrong)
      .frame(width: TenseigoSpace.s12, height: TenseigoSpace.s12)
      .background(ts.colors.accentSoft, in: Circle())
      .accessibilityHidden(true)
  }
}
