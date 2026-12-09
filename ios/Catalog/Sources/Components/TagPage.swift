import SwiftUI
import TenseigoUI

/// 태그 — 여섯 색 × soft · outline, sm · md, 앞 아이콘, 지우기 단추, 큰 글자
struct TagPage: View {
  @Environment(\.tenseigo) private var ts
  private static let start = ["존댓말", "배구부", "듣기"]
  @State private var filters = TagPage.start

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "색 · 옅은 바탕", note: "분류 이름표입니다. 고르는 것은 칩, 상태 숫자는 배지를 씁니다. 정답 빨강은 도장 전용이라 태그 색에 없고, 오답(wrong)은 차분한 회청색입니다.") {
        tones(.soft)
      }
      CatalogSection(title: "색 · 선", note: "바탕 없이 테두리와 글자만 칠합니다.") {
        tones(.outline)
      }
      CatalogSection(title: "크기와 아이콘", note: "높이 sm 24 · md 32 입니다. 앞 아이콘은 16 입니다.") {
        TFlowLayout {
          TTag("계절 이벤트", tone: .accent, size: .sm, icon: .sparkles)
          TTag("문형", size: .sm)
          TTag("가을", variant: .outline, size: .sm, icon: .leaf)
        }
        TFlowLayout {
          TTag("계절 이벤트", tone: .accent, icon: .sparkles)
          TTag("문형")
          TTag("가을", variant: .outline, icon: .leaf)
        }
      }
      CatalogSection(title: "지우기", note: "onRemove 를 주면 뒤에 × 단추가 붙습니다. 누르는 영역은 44 이고, 읽어 주는 이름은 「이름 지우기」입니다.") {
        if filters.isEmpty {
          TButton("모두 지웠어요 · 다시 채우기", variant: .ghost, size: .sm, leadingIcon: TIcon(.rotateCcw)) { filters = Self.start }
        } else {
          TFlowLayout(spacing: TenseigoSpace.s3) {
            ForEach(filters, id: \.self) { t in
              TTag(t, size: t == "듣기" ? .sm : .md, onRemove: { filters.removeAll { $0 == t } })
            }
          }
        }
      }
      CatalogSection(title: "긴 이름 · 큰 글자", note: "이름은 한 줄이고 넘치면 말줄임으로 자릅니다. 글자가 커지면 알약도 함께 커집니다.") {
        TTag("문화제 장면 대사 검수 — 3과 先輩に挨拶", tone: .warning)
          .frame(maxWidth: TenseigoSpace.s16 * 3, alignment: .leading)
        TFlowLayout {
          TTag("배포됨", tone: .success)
          TTag("마감 지남", tone: .danger, onRemove: {})
        }
        .dynamicTypeSize(.accessibility2)
      }
    }
  }

  private func tones(_ variant: TTag.Variant) -> some View {
    VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
      TFlowLayout {
        TTag("문형", tone: .neutral, variant: variant)
        TTag("계절", tone: .accent, variant: variant)
        TTag("배포됨", tone: .success, variant: variant)
      }
      TFlowLayout {
        TTag("검수 대기", tone: .warning, variant: variant)
        TTag("마감 지남", tone: .danger, variant: variant)
        TTag("오답", tone: .wrong, variant: variant)
      }
    }
  }
}
