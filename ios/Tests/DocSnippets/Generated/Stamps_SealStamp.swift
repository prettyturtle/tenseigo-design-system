// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/stamps/SealStamp.page.tsx:30
struct DocSnippet_Stamps_SealStamp_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TSealStamp(kind: .sumi)      // 済 — 복습을 끝낸 장면
    TSealStamp(kind: .ken)       // 検 — 검사필
    TSealStamp(kind: .hatsu)     // 初 — 처음 해 본 일
    TSealStamp(kind: .iwai)      // 祝 — 생일 · 진급
    TSealStamp(kind: .kaikin)    // 皆勤 — 개근
    TSealStamp(kind: .goukaku)   // 合格 — 시험 통과
    TSealStamp(kind: .shu)       // 秀 — 아주 잘함
  }
}
