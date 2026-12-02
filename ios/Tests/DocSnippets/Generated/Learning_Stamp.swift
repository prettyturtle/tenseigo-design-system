// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/Stamp.page.tsx:103
struct DocSnippet_Learning_Stamp_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TStamp(stamp: .maru)
    TStamp(stamp: .check, delay: 180)
    TStamp(stamp: .hanamaru, delay: 360)

    // 다시 찍기: id 를 바꾼다
    TStamp(stamp: .maru).id(<#T##round##Int#>)
  }
}

// site/src/pages/learning/Stamp.page.tsx:133
struct DocSnippet_Learning_Stamp_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TStamp(stamp: .nijuumaru)          // ◎ 아주 잘함
    TSchoolStamp(kind: .yokudekimashita)   // よくできました
  }
}
