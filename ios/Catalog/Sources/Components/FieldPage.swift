import SwiftUI
import TenseigoUI

/// Field — 라벨 + 내용 + 도움말 줄(TFieldFrame). 입력 부품 하나로 끝나지 않는 질문에 쓴다
struct FieldPage: View {
  @State private var picked: [String] = []
  private let topics = ["인사", "학교", "동아리", "편의점"]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "칩 줄을 한 질문으로", note: "고르지 않으면 도움말 줄이 오류(✕)로 바뀝니다. 도움말 줄은 두 줄 높이를 미리 잡아 두어 아래가 들썩이지 않습니다.") {
        TFieldFrame(
          "관심 주제",
          status: picked.isEmpty ? .error : .default,
          help: picked.isEmpty ? "하나 이상 선택해 주세요" : "고른 주제의 장면이 먼저 나와요",
          aside: "\(picked.count)/\(topics.count)"
        ) {
          TFlowLayout {
            ForEach(topics, id: \.self) { t in
              TChip(t, selected: Binding(get: { picked.contains(t) }, set: { on in picked = on ? picked + [t] : picked.filter { $0 != t } }))
            }
          }
        }
      }
      CatalogSection(title: "상태", note: "도움말 줄의 색과 아이콘만 바뀝니다.") {
        TFieldFrame("성공", status: .success, help: "사용할 수 있는 이름이에요") { Color.clear.frame(height: TenseigoSpace.s1) }
        TFieldFrame("비활성", help: "지금은 바꿀 수 없어요", disabled: true) { Color.clear.frame(height: TenseigoSpace.s1) }
        TFieldFrame("자리 비우기", reserveHelp: false) { Color.clear.frame(height: TenseigoSpace.s1) }
      }
    }
  }
}
