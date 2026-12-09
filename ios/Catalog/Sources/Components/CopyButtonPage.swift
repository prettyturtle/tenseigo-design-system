import SwiftUI
import TenseigoUI

/// CopyButton — 아이콘 모양(종류 · 크기) · 글자 모양, 복사됨 1.4초
struct CopyButtonPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var last: String?

  var body: some View {
    CatalogScroll {
      Text(last.map { "클립보드에 넣은 글: \($0)" } ?? "누르면 글을 클립보드에 넣고 1.4초 동안 체크 + 「복사됨」으로 바뀝니다. 결과는 화면 읽기 프로그램이 읽고, 짧은 진동이 한 번 울립니다.")
        .tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      CatalogSection(title: "아이콘 모양", note: "기본입니다. 투명 · 테두리에서는 체크가 초록으로 바뀌고, 채운 바탕에서는 글자색 그대로입니다.") {
        HStack(spacing: TenseigoSpace.s2) {
          Text("sc-2026-0412").tenseigoText(ts.type.body, family: .mono).foregroundStyle(ts.colors.text)
          TCopyButton(text: "sc-2026-0412", label: "장면 ID 복사") { last = $0 }
        }
        HStack(spacing: TenseigoSpace.s3) {
          ForEach(TIconButton.Variant.allCases, id: \.self) { variant in
            TCopyButton(text: "\(variant)", variant: variant) { last = $0 }
          }
          TCopyButton(text: "sm", variant: .outline, size: .sm) { last = $0 }
          TCopyButton(text: "lg", variant: .outline, size: .lg) { last = $0 }
        }
      }
      CatalogSection(title: "글자 모양", note: "「복사」와 「복사됨」을 겹쳐 두어 바뀌어도 폭이 그대로입니다.") {
        TCopyButton(text: "https://tenseigo.dev/invite/7Q2K", label: "초대 링크 복사", appearance: .button) { last = $0 }
        HStack(spacing: TenseigoSpace.s2) {
          TCopyButton(text: "sm", appearance: .button, size: .sm) { last = $0 }
          TCopyButton(text: "primary", appearance: .button, variant: .primary) { last = $0 }
          TCopyButton(text: "lg", appearance: .button, variant: .ghost, size: .lg) { last = $0 }
        }
      }
      CatalogSection(title: "꺼짐", note: "투명도 0.38 로 흐리게 하고 누를 수 없습니다.") {
        HStack(spacing: TenseigoSpace.s2) {
          TCopyButton(text: "x").disabled(true)
          TCopyButton(text: "x", appearance: .button).disabled(true)
        }
      }
    }
  }
}
