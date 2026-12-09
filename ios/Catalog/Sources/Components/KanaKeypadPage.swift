import SwiftUI
import TenseigoUI

/// KanaKeypad — 50음 자판 · 가타카나
struct KanaKeypadPage: View {
  @State private var value = ""
  @State private var kata = ""

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "가나 자판", note: "50음 표 그대로 행마다 다섯 칸입니다. ゛ ゜ 小 는 마지막 글자에 표시를 달고, 다시 누르면 뗍니다. 달 수 없을 때는 흐립니다.") {
        TTextField("친 글자", variant: .ja, value: $value, readOnly: true)
        TKanaKeypad(value: $value)
      }
      CatalogSection(title: "가타카나로 시작", note: "defaultScript 로 처음 글자를 정합니다.") {
        TTextField("친 글자", variant: .ja, value: $kata, readOnly: true)
        TKanaKeypad(value: $kata, defaultScript: .katakana)
      }
    }
  }
}
