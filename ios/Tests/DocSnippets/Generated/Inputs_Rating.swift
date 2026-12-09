// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/Rating.page.tsx:87
struct DocSnippet_Inputs_Rating_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var stars = 0
  var body: some View {

    TRating("장면 평가", value: $stars)
  }
}

// site/src/pages/inputs/Rating.page.tsx:102
struct DocSnippet_Inputs_Rating_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TRating("평균 평가", value: 4.3, size: .sm)   // 값만 넘기면 읽기 전용
  }
}

// site/src/pages/inputs/Rating.page.tsx:158
struct DocSnippet_Inputs_Rating_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    HStack { TAvatar(name: <#author#>, size: .sm, decorative: true); Text(<#T##author##String#>).bold(); TRelativeTime(date: <#review.createdAt#>) }
    TRating("이 리뷰의 별점", value: Double(<#T##review.score##Int#>), size: .sm)
    TTruncate(lines: 2) { Text(<#T##review.body##String#>) }
    TChip("도움돼요", icon: .thumbsUp, size: .sm, selected: <#$helpful#>, count: <#review.helpful#>)
  }
}
