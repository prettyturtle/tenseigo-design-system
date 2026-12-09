// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/stamps/SchoolStamp.page.tsx:75
struct DocSnippet_Stamps_SchoolStamp_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSchoolStamp(kind: .yokudekimashita)
    TSchoolStamp(kind: .taihenYokudekimashita, delay: 160)
    TSchoolStamp(kind: .ganbarimashita, size: 64)
    TSchoolStamp(kind: .mousukoshi)   // 꾸중이 아니라 격려 — 차분한 먹색

    // 정의만 꺼내 TStamp 에 넘겨도 같다
    TStamp(stamp: .yokudekimashita)
  }
}

// site/src/pages/stamps/SchoolStamp.page.tsx:101
struct DocSnippet_Stamps_SchoolStamp_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    ZStack(alignment: .topTrailing) {
      // …공책…
      if <#graded#> {
        TSchoolStamp(kind: <#kind#>, size: 96)
          .id(<#T##round##Int#>)
          .padding(TenseigoSpace.s2)
      }
    }
  }
}
