import SwiftUI
import TenseigoUI

/// Divider — 가로 · inset · 가운데 글자 · 세로
struct DividerPage: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "가로", note: "color.border 1pt 선입니다.") {
        Text("위 내용").tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
        TDivider()
        Text("아래 내용").tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
      }
      CatalogSection(title: "inset", note: "목록에서 글자 시작점부터 선을 긋도록 앞을 16pt 비웁니다.") {
        VStack(alignment: .leading, spacing: 0) {
          ForEach(["오늘의 장면", "단어장", "복습 노트"], id: \.self) { title in
            Text(title).tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
              .padding(.horizontal, TenseigoSpace.s4)
              .padding(.vertical, TenseigoSpace.s3)
            if title != "복습 노트" { TDivider(inset: true) }
          }
        }
        .background(ts.colors.surface, in: RoundedRectangle(cornerRadius: TenseigoRadius.lg))
      }
      CatalogSection(title: "가운데 글자", note: "가로일 때만 씁니다. 선은 읽지 않고 글자만 읽습니다.") {
        TButton("이메일로 계속", block: true) {}
        TDivider(label: "또는")
        TButton("Apple 로 계속", variant: .secondary, block: true) {}
      }
      CatalogSection(title: "세로", note: "부모 높이만큼 늘어납니다. 가로 묶음에 fixedSize 를 걸어 높이를 내용에 맞춥니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          Text("이용약관").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
          TDivider(orientation: .vertical)
          Text("개인정보 처리방침").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
        }
        .fixedSize(horizontal: false, vertical: true)
      }
    }
  }
}
