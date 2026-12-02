// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/stamps/TeacherMarks.page.tsx:127
struct DocSnippet_Stamps_TeacherMarks_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TStamp(stamp: .nijuumaru)    // ◎ 아주 잘함
    TStamp(stamp: .sankaku)      // △ 부분 정답
    TStamp(stamp: .hoshi)        // ☆ 별
    TStamp(stamp: .oohanamaru)   // 큰 하나마루 — 만점
    TStamp(stamp: .kurukuru, size: 32)   // 잘한 줄 옆 くるくる
    TStamp(stamp: .yajirushi)    // 여기 다시 보기
    TStamp(stamp: .kagikakko)    // 「」 강조
  }
}

// site/src/pages/stamps/TeacherMarks.page.tsx:166
struct DocSnippet_Stamps_TeacherMarks_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    HStack(alignment: .top, spacing: TenseigoSpace.s3) {
      TStamp(stamp: .maru, size: 40, decorative: true)
        .frame(width: 40, height: 40)
        .accessibilityLabel("정답")
        .id(<#T##round##Int#>)
      HStack(spacing: 0) {
        TRubyText("{本当|ほんとう}に")
          .overlay(alignment: .bottom) {
            // 물결 밑줄 — 글 폭 × 낮은 상자에 맞춰 그린다
            GeometryReader { g in   // 낮은 상자 안에 비율대로(웹 viewBox 와 같다)
              TStamp(stamp: .namisen, size: min(g.size.width, g.size.height * 100 / 24), delay: 820, decorative: true)
                .frame(width: g.size.width, height: g.size.height)
            }
            .frame(height: 20)
            .offset(y: TenseigoSpace.s2)
          }
        TRubyText("ありがとうございます。")
      }
      .tenseigoText(ts.type.jaLine, family: .jp)
    }
    TStamp(stamp: .oohanamaru, size: 96, delay: 1400).id(<#T##round##Int#>)   // 만점 카드
  }
}
