import SwiftUI
import TenseigoUI

/// AiLabel — inline(「?」 도움말) · block(설명 머리 줄)
struct AiLabelPage: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "inline", note: "제목 옆의 작은 표시입니다. 「?」 를 누르면 설명이 열립니다.") {
        HStack(spacing: TenseigoSpace.s2) {
          Text("오늘의 문법 메모").tenseigoText(ts.type.headline).foregroundStyle(ts.colors.text)
          TAiLabel()
        }
      }
      CatalogSection(title: "block", note: "내용 맨 위의 머리 줄입니다. 설명을 글자로 보여 줍니다.") {
        VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
          TAiLabel(variant: .block, help: "AI가 대화를 보고 쓴 피드백이에요. 틀린 곳이 있을 수 있어요.")
          Text("「すみません」 대신 「失礼します」 를 쓰면 더 공손해요.").tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
        }
        .padding(TenseigoSpace.s4)
        .background(ts.colors.surface, in: RoundedRectangle(cornerRadius: TenseigoRadius.lg))
      }
      CatalogSection(title: "글자 바꾸기", note: "표시 글자와 설명을 바꿀 수 있습니다.") {
        TAiLabel(label: "AI 번역", help: "기계 번역이라 어색할 수 있어요.")
      }
    }
  }
}
