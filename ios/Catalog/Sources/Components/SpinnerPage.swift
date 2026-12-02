import SwiftUI
import TenseigoUI

/// Spinner — 크기 sm · md · lg, 색 accent · muted · current, 글자 옆(장식)
struct SpinnerPage: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    CatalogScroll {
      Text(ts.reduceMotion ? "동작 줄이기가 켜져 있어 돌지 않고 투명도만 숨 쉽니다." : "옅은 고리 위 짧은 호가 0.7초에 한 바퀴씩 일정한 속도로 돕니다.")
        .tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      CatalogSection(title: "크기", note: "16 · 24 · 40pt 입니다. 크기는 고정이라 옆 글자에 맞추려면 고르는 쪽이 정합니다.") {
        HStack(alignment: .bottom, spacing: TenseigoSpace.s6) {
          ForEach(TSpinner.Size.allCases, id: \.self) { size in
            VStack(spacing: TenseigoSpace.s2) {
              TSpinner(size: size)
              TokenLabel(name: ".\(size)")
            }
          }
        }
      }
      CatalogSection(title: "색", note: "accent 가 기본입니다. current 는 둘레 글자색을 따라 버튼 안에서 씁니다.") {
        HStack(spacing: TenseigoSpace.s6) {
          VStack(spacing: TenseigoSpace.s2) { TSpinner(tone: .accent); TokenLabel(name: ".accent") }
          VStack(spacing: TenseigoSpace.s2) { TSpinner(tone: .muted); TokenLabel(name: ".muted") }
          VStack(spacing: TenseigoSpace.s2) {
            TSpinner(tone: .current).foregroundStyle(ts.colors.danger)
            TokenLabel(name: ".current")
          }
        }
      }
      CatalogSection(title: "글자 옆", note: "옆에 같은 뜻의 글자가 있으면 decorative 로 숨겨 두 번 읽지 않게 합니다.") {
        HStack(spacing: TenseigoSpace.s2) {
          TSpinner(size: .sm, tone: .muted, decorative: true)
          Text("음성을 만드는 중…").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
        }
      }
    }
  }
}
