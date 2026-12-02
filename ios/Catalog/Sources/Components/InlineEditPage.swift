import SwiftUI
import TenseigoUI

/// InlineEdit — 저장 성공 · 실패 · 라벨 보임 · 비활성
struct InlineEditPage: View {
  @State private var title = "편의점에서 계산하기"
  @State private var memo = "다음 주에 다시 볼 것"
  @State private var name = ""

  struct Offline: Error {}

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "저장", note: "누르면 같은 자리에서 입력칸이 됩니다. 완료를 누르거나 칸 밖을 누르면 저장하고, 저장하는 동안 기다림 표시가 뜹니다.") {
        TInlineEdit("장면 제목", text: $title) { _ in try await Task.sleep(for: .seconds(1)) }
      }
      CatalogSection(title: "저장 실패", note: "실패하면 원래 값으로 돌아가고 오류 문구와 오류 진동이 납니다.") {
        TInlineEdit("메모", text: $memo) { _ in
          try await Task.sleep(for: .milliseconds(600))
          throw Offline()
        }
      }
      CatalogSection(title: "라벨 보임 · 빈 값 · 비활성", note: "라벨을 눈에도 보일 수 있습니다. 값이 비면 안내 글이 보입니다.") {
        TInlineEdit("별명", text: $name, showLabel: true, maxLength: 12)
        TInlineEdit("장면 번호", text: .constant("S-0042")).disabled(true)
      }
    }
  }
}
