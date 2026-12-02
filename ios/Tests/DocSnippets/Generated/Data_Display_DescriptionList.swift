// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/DescriptionList.page.tsx:41
struct DocSnippet_Data_Display_DescriptionList_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TDescriptionList(items: [
      .init("제목", value: "첫 등교"),
      .init("학기", value: "중1 1학기"),
      .init("장면 ID", value: "scene-0312") { TCopyButton(text: "scene-0312", label: "장면 ID 복사") },
      .init("메모", value: nil),
    ])
  }
}

// site/src/pages/data-display/DescriptionList.page.tsx:69
struct DocSnippet_Data_Display_DescriptionList_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TDescriptionList(layout: .stacked, columns: 3, items: [
      .init("가입일", value: "2026-11-02"), .init("요금제", value: "Plus"), .init("연속 등교", value: "12일"),
      .init("자기소개", value: "…", full: true),
    ])
  }
}

// site/src/pages/data-display/DescriptionList.page.tsx:100
struct DocSnippet_Data_Display_DescriptionList_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TDescriptionList(density: .compact, labelWidth: 88, items: [
      .init("대사", value: "行ってきます"),
      .init("정답 읽는 법", value: "いってきます", description: "히라가나로 적어요"),
      .init("음성 인식 결과", value: nil),
    ])
  }
}
