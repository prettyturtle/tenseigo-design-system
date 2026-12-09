import SwiftUI
import TenseigoUI

/// 팝오버 — 제목 · 닫기 함수 · 위아래 · 맞추는 쪽
struct PopoverPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var saved = false
  @State private var furigana = true

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "단어 뜻", note: "누르면 버튼 옆에 작은 패널이 열립니다. 바깥을 누르면 닫히고, 화면을 막지 않습니다. 아이폰에서도 시트가 아니라 말풍선으로 열립니다.") {
        TPopover(title: "先輩") { close in
          Text("선배 — 학교 · 동아리에 먼저 들어온 사람.")
          TButton(saved ? "단어장에 넣었어요" : "단어장에 넣기", size: .sm) {
            saved = true
            close()
          }
        } trigger: { toggle in
          TButton("先輩", variant: .secondary, action: toggle)
        }
      }
      CatalogSection(title: "짧은 설정 · 맞추는 쪽", note: "제목이 없으면 label 을 읽어 줍니다. 앵커의 시작 쪽에 맞추었습니다.") {
        TPopover(placement: .bottom, align: .start, label: "표시 설정") { _ in
          TSwitch("후리가나", checked: $furigana)
        } trigger: { toggle in
          TIconButton("표시 설정", icon: .settings2, variant: .outline, action: toggle)
        }
      }
      CatalogSection(title: "위로", note: "아래에 자리가 없으면 위로 뒤집힙니다. 위를 먼저 고를 수도 있습니다.") {
        TPopover(title: "お疲れさまです", placement: .top) { _ in
          Text("수고하셨습니다 — 일을 마친 사람에게 하는 인사.")
        } trigger: { toggle in
          TButton("위로 열기", variant: .ghost, action: toggle)
        }
      }
    }
  }
}
