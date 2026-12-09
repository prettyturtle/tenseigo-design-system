// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/learning/StickerBook.page.tsx:64
struct DocSnippet_Learning_StickerBook_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TStickerBook(stickers: [
      TSticker(id: "first-tame", name: "사쿠라와 처음 반말", art: URL(string: "/stickers/first-tame.png"), earned: true),
      TSticker(id: "tanabata", name: "2027년 칠석", art: URL(string: "/stickers/tanabata.png"), earned: true, year: 2027, season: .summer, isNew: true),
      TSticker(id: "week-1", name: "첫 주 개근", art: URL(string: "/stickers/week-1.png"), earned: false, hint: "7일 연속 등교하면 받아요"),
    ]) { id in <#openSticker(id)#> }
  }
}
