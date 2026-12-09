import SwiftUI
import Testing
@testable import TenseigoUI

// 웹 WordTile size(이슈 #31)와 같은 규칙 — web/ui/test/wordTileSize.test.ts
@Suite struct WordTileSizeRules {
  @Test func sizeFollowsOwnThenGroupThenMd() {
    #expect(TWordTile.resolvedSize(nil, group: nil) == .md)
    #expect(TWordTile.resolvedSize(nil, group: .sm) == .sm)
    #expect(TWordTile.resolvedSize(.md, group: .sm) == .md)
    #expect(TWordTile.resolvedSize(.sm, group: .md) == .sm)
    #expect(TWordTile.resolvedSize(.sm, group: nil) == .sm)
  }

  @Test func smMetricsLikeTheContract() {
    #expect(TenseigoComponent.WordTile.smMinHeight == 44)
    #expect(TenseigoComponent.WordTile.smPaddingY == 2)
    // md 는 그대로
    #expect(TenseigoComponent.WordTile.minHeight == 52)
  }

  @Test func hiddenReadingOnlyForPlainTilesInRubySmGroup() {
    #expect(TWordTile.readingRoom(size: .sm, groupRuby: true, text: "いつも"))
    #expect(!TWordTile.readingRoom(size: .sm, groupRuby: true, text: "{学校|がっこう}に"))
    // 혼자 쓰는 sm 조각(무리 없음) · 후리가나 없는 무리 · md 는 읽기 자리를 두지 않는다
    #expect(!TWordTile.readingRoom(size: .sm, groupRuby: false, text: "いつも"))
    #expect(!TWordTile.readingRoom(size: .md, groupRuby: true, text: "いつも"))
  }

  @Test func blankReadingHasNoInk() {
    let blank = Ruby.blankReading.allSatisfy { $0.isWhitespace }
    #expect(blank)
    #expect(!Ruby.blankReading.isEmpty)
  }
}
