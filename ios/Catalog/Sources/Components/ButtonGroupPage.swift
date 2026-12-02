import SwiftUI
import TenseigoUI

/// ButtonGroup — 떨어진 묶음(정렬 넷 · 줄바꿈) · 붙인 묶음 · 세로 묶음 · 너비 채우기
struct ButtonGroupPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var question = 3

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "대화 상자 버튼", note: "간격 8pt 로 떨어뜨리고 끝에 붙입니다. 순서는 「취소 왼쪽, 확인 오른쪽」입니다.") {
        TButtonGroup(align: .end) {
          TButton("취소", variant: .secondary) {}
          TButton("그만두기") {}
        }
      }
      CatalogSection(title: "정렬", note: "start · center · end · between 입니다. 가로 묶음은 너비가 모자라면 다음 줄로 넘어갑니다.") {
        ForEach(TButtonGroupAlign.allCases, id: \.self) { align in
          VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
            TokenLabel(name: "align: .\(align)")
            TButtonGroup(align: align) {
              TButton("하나", variant: .secondary, size: .sm) {}
              TButton("둘", variant: .secondary, size: .sm) {}
              TButton("셋", size: .sm) {}
            }
            .padding(TenseigoSpace.s2)
            .background(ts.colors.surface2, in: RoundedRectangle(cornerRadius: TenseigoRadius.md))
          }
        }
        TButtonGroup {
          ForEach(["오늘", "이번 주", "이번 달", "올해", "전체 기간"], id: \.self) { period in
            TButton(period, variant: .secondary, size: .sm) {}
          }
        }
      }
      CatalogSection(title: "붙인 묶음", note: "맞닿은 모서리를 펴고 테두리를 한 줄로 겹칩니다. 도구 묶음은 이름을 붙여 읽어 줍니다. 버튼마다 누르는 영역은 44pt 입니다.") {
        TButtonGroup(label: "문제 이동", attached: true) {
          TButton("이전", variant: .secondary, leadingIcon: .chevronLeft) { question = max(1, question - 1) }
          TButton("\(question) / 10", variant: .secondary) {}
          TButton("다음", variant: .secondary, trailingIcon: .chevronRight) { question = min(10, question + 1) }
        }
        TButtonGroup(label: "보기 방식", orientation: .vertical, attached: true) {
          TButton("목록", variant: .secondary, size: .sm) {}
          TButton("격자", variant: .secondary, size: .sm) {}
        }
      }
      CatalogSection(title: "세로 묶음", note: "선택지가 셋일 때 세로로 쌓습니다. 버튼 폭은 가장 넓은 버튼에 맞춥니다.") {
        TButtonGroup(orientation: .vertical) {
          TButton("저장하고 나가기", leadingIcon: .save) {}
          TButton("저장 안 하고 나가기", variant: .secondary, leadingIcon: .logOut) {}
          TButton("취소", variant: .ghost) {}
        }
      }
      CatalogSection(title: "너비 채우기", note: "block 은 버튼들이 부모 너비를 똑같이 나눠 채웁니다. 세로 묶음이면 부모 폭으로 늘어납니다.") {
        TButtonGroup(block: true) {
          TButton("취소", variant: .secondary) {}
          TButton("확인") {}
        }
        TButtonGroup(orientation: .vertical, block: true) {
          TButton("저장하고 나가기", leadingIcon: .save) {}
          TButton("취소", variant: .ghost) {}
        }
      }
    }
  }
}
