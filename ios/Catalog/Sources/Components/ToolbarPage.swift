import SwiftUI
import TenseigoUI

/// Toolbar — 아이콘 막대 · 넘침 · 글자 버튼 · 세로
struct ToolbarPage: View {
  @State private var bold = false
  @State private var italic = false
  @State private var last = "없음"

  private var overflow: [TToolbarItem] {
    [
      TToolbarItem(value: "strike", label: "취소선", icon: TIcon(.strikethrough)) { last = "취소선" },
      TToolbarItem(value: "code", label: "코드", icon: TIcon(.code)) { last = "코드" },
      TToolbarItem(value: "link", label: "링크", icon: TIcon(.link)) { last = "링크" },
      TToolbarItem(value: "quote", label: "인용", icon: TIcon(.quote)) { last = "인용" },
      TToolbarItem(value: "clear", label: "서식 지우기", icon: TIcon(.eraser), danger: true) { last = "서식 지우기" },
    ]
  }

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "글자 서식", note: "버튼 · 구분선을 그대로 늘어놓습니다. 화면 읽기는 막대 이름 아래에서 칸을 하나씩 읽습니다.") {
        TToolbar(label: "글자 서식") {
          TIconButton("되돌리기", icon: TIcon.undo, variant: .ghost) { last = "되돌리기" }
          TDivider(orientation: .vertical)
          TIconButton("굵게", icon: TIcon.bold, variant: .ghost, pressed: $bold)
          TIconButton("기울임", icon: TIcon(.italic), variant: .ghost, pressed: $italic)
        }
        // 「되돌리기」를 눌렀을 때 결과가 이 칸에서도 보이게
        TokenLabel(name: "마지막 동작", value: last)
      }
      CatalogSection(title: "넘침", note: "자리가 모자라면 뒤에서부터 「더 보기」 메뉴로 옮깁니다. 화면을 돌려 폭을 바꿔 보세요.") {
        TToolbar(label: "글자 서식", overflow: overflow) {
          TIconButton("굵게", icon: TIcon.bold, variant: .ghost, pressed: $bold)
          TIconButton("기울임", icon: TIcon(.italic), variant: .ghost, pressed: $italic)
          TDivider(orientation: .vertical)
        }
        TokenLabel(name: "마지막 동작", value: last)
      }
      CatalogSection(title: "글자 버튼", note: "gap: .sm 은 칸 사이를 space.2 로 띄웁니다. 한 줄에 안 들어가면 다음 줄로 넘어갑니다.") {
        TToolbar(label: "미리보기 조작", gap: .sm) {
          TButton("처음부터", variant: .secondary, size: .sm) {}
          TButton("느리게", variant: .secondary, size: .sm) {}
          TButton("자막 숨기기", variant: .secondary, size: .sm) {}
          TButton("후리가나", variant: .secondary, size: .sm) {}
        }
      }
      CatalogSection(title: "세로", note: "세로 막대는 칸을 위에서 아래로 쌓습니다.") {
        TToolbar(label: "그리기 도구", orientation: .vertical) {
          TIconButton("펜", icon: TIcon(.pencil), variant: .ghost) {}
          TIconButton("지우개", icon: TIcon(.eraser), variant: .ghost) {}
          TIconButton("되돌리기", icon: TIcon.undo, variant: .ghost) {}
        }
      }
    }
  }
}
