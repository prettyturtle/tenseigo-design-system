import SwiftUI
import TenseigoUI

/// MicButton — 길게 누르기 · 짧게 눌러 켜고 끄기 · 소리 크기 고리
struct MicButtonPage: View {
  @State private var listening = false
  @State private var level = 0.4
  @State private var mdListening = false

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "말하기", note: "누르고 있는 동안 듣고, 떼면 멈춥니다. 짧게 누르면 켜지고 다시 누르면 꺼집니다. 고리는 소리 크기에 맞춰 커집니다.") {
        TMicButton(listening: $listening, level: level)
          .frame(maxWidth: .infinity)
        TSlider("소리 크기", value: $level, min: 0, max: 1, step: 0.05)
      }
      CatalogSection(title: "크기", note: "size 로 지름을 고릅니다(sm 40 · md 56 · lg 72, 기본 lg). 고리 둘레에 비워 두는 자리, 아이콘, 안내 글자 간격이 함께 바뀝니다. sm 은 원이 40 이어도 누르는 영역은 44 입니다.") {
        TMicButton(listening: $mdListening, level: level, size: .md, label: "말하기 md")
          .frame(maxWidth: .infinity)
        // 좁은 폭 · 큰 글자에서는 줄을 바꾼다
        TFlowLayout(spacing: TenseigoSpace.s4) {
          ForEach(TMicButton.Size.allCases, id: \.self) { s in
            TMicButton(listening: .constant(true), level: 1, size: s, label: "듣는 중 \(s)")
          }
        }
        .frame(maxWidth: .infinity)
      }
      CatalogSection(title: "비활성", note: "마이크 권한이 없을 때처럼 쓸 수 없으면 흐리게 두고 누름과 화면 읽기 동작을 받지 않습니다.") {
        TMicButton(listening: .constant(false))
          .disabled(true)
          .frame(maxWidth: .infinity)
      }
    }
  }
}
