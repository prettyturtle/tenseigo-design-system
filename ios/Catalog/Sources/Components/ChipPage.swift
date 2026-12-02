import SwiftUI
import TenseigoUI

/// 칩 — 선택 칩 · 필터 칩 · 행동 칩, md · sm, 고름 · 비활성
struct ChipPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var topics: Set<String> = ["부활동"]
  @State private var filter = "all"
  @State private var helpful = false
  @State private var sent = ""

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "선택 칩", note: "고르면 왼쪽에 체크가 나타나고 글자가 옆으로 옮겨 갑니다. 골라도 칩 너비는 그대로입니다. 아이콘이 있으면 고를 때 체크로 바뀝니다.") {
        TFlowLayout {
          ForEach(["부활동", "존댓말", "반말"], id: \.self) { t in
            TChip(t, selected: member(t))
          }
          TChip("듣기", icon: .headphones, selected: member("듣기"))
          TChip("花見", selected: member("花見"))
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel("관심 주제")
      }
      CatalogSection(title: "필터 칩", note: "고르면 글자색으로 채웁니다. 오른쪽 개수는 자리 구분을 넣은 글로 줘도 됩니다.") {
        TFlowLayout {
          TChip("전체", variant: .filter, selected: pick("all"), count: "1,234")
          TChip("게시됨", variant: .filter, selected: pick("pub"), count: 31)
          TChip("초안", variant: .filter, selected: pick("draft"), count: 4)
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel("상태 필터")
      }
      CatalogSection(title: "작은 칩", note: "높이 28 · 글자 caption 입니다. 표 위 필터 막대처럼 촘촘한 곳에 씁니다.") {
        TFlowLayout {
          TChip("전체", variant: .filter, size: .sm, defaultSelected: true, count: "1,234")
          TChip("게시됨", variant: .filter, size: .sm, count: 31)
          TChip("존댓말", size: .sm, defaultSelected: true)
          TChip("반말", size: .sm)
          TChip("도움돼요", icon: .thumbsUp, size: .sm, selected: $helpful, count: helpful ? 13 : 12)
        }
      }
      CatalogSection(title: "행동 칩", note: "고름 없이 누르면 바로 일하는 칩입니다. 체크를 그리지 않고 모양 · 크기는 선택 칩과 같습니다.") {
        TFlowLayout {
          ForEach(["はい、そうです", "もう一度"], id: \.self) { r in
            TChip(r, toggle: false) { sent = r }
          }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel("답변 예시")
        Text(sent.isEmpty ? "아직 보내지 않았습니다." : "보냄: \(sent)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "비활성", note: "누를 수 없고 흐리게 그립니다.") {
        TFlowLayout {
          TChip("존댓말")
          TChip("존댓말", defaultSelected: true)
          TChip("게시됨", variant: .filter, defaultSelected: true, count: 31)
        }
        .disabled(true)
      }
    }
  }

  private func member(_ t: String) -> Binding<Bool> {
    Binding(get: { topics.contains(t) }, set: { on in if on { topics.insert(t) } else { topics.remove(t) } })
  }

  private func pick(_ v: String) -> Binding<Bool> {
    Binding(get: { filter == v }, set: { _ in filter = v })
  }
}
