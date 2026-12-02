import SwiftUI
import TenseigoUI

/// Switch — 설정 목록(block) · 설명 · 라벨 숨김 · 비활성
struct SwitchPage: View {
  @State private var furi = true

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "설정 목록", note: "라벨은 왼쪽, 스위치는 오른쪽입니다. 라벨 글자를 눌러도 바뀝니다. 누르는 동안 손잡이가 늘어납니다.") {
        VStack(spacing: 0) {
          TSwitch("후리가나 표시", checked: $furi, block: true)
          TSwitch("대사 자동 재생", block: true)
          TSwitch("AI 자유 대화 (Plus AI)", description: "Plus 구독에서 쓸 수 있어요", block: true, disabled: true)
        }
      }
      CatalogSection(title: "상태", note: "꺼짐 · 켜짐 · 비활성입니다. 켜짐은 색과 손잡이 위치가 함께 바뀝니다.") {
        TSwitch("꺼짐")
        TSwitch("켜짐", defaultChecked: true)
        TSwitch("켜진 채 비활성", defaultChecked: true, disabled: true)
      }
      CatalogSection(title: "라벨 숨김", note: "라벨은 눈에서만 숨기고 화면 읽기는 그대로 읽습니다.") {
        TSwitch("방해 금지", hideLabel: true)
      }
    }
  }
}
