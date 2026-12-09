// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/stamps/SeasonStamp.page.tsx:30
struct DocSnippet_Stamps_SeasonStamp_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSeasonStamp(kind: .sakura)   // 4월 お花見
    TSeasonStamp(kind: .hanabi)   // 8월 夏祭り
    TSeasonStamp(kind: .momiji)   // 11월 紅葉狩り
    TSeasonStamp(kind: .yuki)     // 1월 お正月 · 눈

    // 이벤트 색과 무관하게 붉은 잉크로
    TSeasonStamp(kind: .sakura, tone: .correct)
  }
}
