import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct SplitButton {
  @Test func filledSplitsByOnePointAndOutlinedOverlapsTheBorder() {
    #expect(TSplitButton.spacing(.primary) == 1 && TSplitButton.spacing(.danger) == 1 && TSplitButton.spacing(.ghost) == 1)
    #expect(TSplitButton.spacing(.secondary) == -1)
    // 큰 글자(AX 크기)에서만 폭을 풀어 화면 밖으로 넘치지 않게
    #expect(TSplitButton.fixesWidth(.xxxLarge) && !TSplitButton.fixesWidth(.accessibility1))
  }

  @Test(arguments: [TenseigoLanguage.ko, .ja])
  func defaultMenuLabelIsMore(_ language: TenseigoLanguage) {
    #expect(!TenseigoMessages.builtin(language).ui.more.isEmpty)
  }
}

@Suite struct Toolbar {
  @Test func tryKeepingTheMostItemsFirst() {
    #expect(TToolbar<EmptyView>.keptCounts(3) == [3, 2, 1, 0])
    #expect(TToolbar<EmptyView>.keptCounts(0) == [0])
  }
}

@Suite struct ThemeToggle {
  @Test func sunAndMoonSwapWithTurnAndShrink() {
    #expect(TThemeToggle.glyph(visible: true, sign: -1, reduceMotion: false) == .init(rotation: 0, scale: 1, opacity: 1))
    #expect(TThemeToggle.glyph(visible: false, sign: -1, reduceMotion: false) == .init(rotation: -90, scale: 0.5, opacity: 0))
    #expect(TThemeToggle.glyph(visible: false, sign: 1, reduceMotion: false) == .init(rotation: 90, scale: 0.5, opacity: 0))
    // 동작 줄이기: 돌거나 줄지 않고 투명도만
    #expect(TThemeToggle.glyph(visible: false, sign: 1, reduceMotion: true) == .init(rotation: 0, scale: 1, opacity: 0))
  }

  @Test func defaultLabel() {
    #expect(TenseigoMessages.builtin(.ko).ui.darkMode == "다크 모드")
  }
}

