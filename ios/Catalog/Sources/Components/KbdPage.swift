import SwiftUI
import TenseigoUI

/// Kbd — 키 묶음 · 크기 · 읽어 주는 이름
struct KbdPage: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "단축키", note: "하드웨어 키보드가 있는 화면(iPad)에서만 둡니다. 단축키 등록은 .keyboardShortcut 이고, 같은 일을 하는 버튼이 늘 있어야 합니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          TKbd(keys: ["⌘", "K"], label: "Command K")
          Text("검색 열기").tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
        }
        HStack(spacing: TenseigoSpace.s3) {
          TKbd(keys: ["⌘", "⇧", "Z"], label: "Command Shift Z")
          Text("다시 실행").tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
        }
      }
      CatalogSection(title: "크기", note: "높이 20 · 24pt 입니다. 글자 따라 커집니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          TKbd("Esc", size: .sm)
          TKbd("Esc")
        }
      }
    }
  }
}
