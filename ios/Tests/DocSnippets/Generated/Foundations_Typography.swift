// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/foundations/Typography.page.tsx:119
struct DocSnippet_Foundations_Typography_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {

    VStack(alignment: .leading) {
      TRubyText("{先輩|せんぱい}、お{疲|つか}れ{様|さま}です！", style: ts.type.jaLine)
      Text("[센빠이, 오츠카레사마데스]").tenseigoText(ts.type.pron).foregroundStyle(ts.colors.pron)
      Text("선배, 수고하셨습니다!").tenseigoText(ts.type.body)
    }
  }
}

// site/src/pages/foundations/Typography.page.tsx:201
struct DocSnippet_Foundations_Typography_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {

    // 크기 · 줄 높이 · 자간을 함께, Dynamic Type 에 맞춰 커진다
    Text("선배에게 인사하는 날").tenseigoText(ts.type.title)
    TRubyText("お{早|はよ}う", style: ts.type.jaLine, pron: "[오하요-]")
  }
}
