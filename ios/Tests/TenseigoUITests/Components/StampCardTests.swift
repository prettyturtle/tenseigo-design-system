import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct StampCardTests {
  @Test func attendanceMatchesTheWeb() {
    #expect(TStampCardRules.attendance([true, false, true]) == (2, 3, false))
    #expect(TStampCardRules.attendance([true, true]) == (2, 2, true))
    // 날이 없으면 개근이 아니다
    #expect(TStampCardRules.attendance([]) == (0, 0, false))
  }

  @Test func rallyColumnsFollowCardWidth() {
    #expect(TStampCardRules.rallyColumns(width: 320) == 3)
    #expect(TStampCardRules.rallyColumns(width: 384) == 4)
    #expect(TStampCardRules.rallyColumns(width: 512) == 5)
    #expect(TStampCardRules.rallyColumns(width: 672) == 6)
  }

  @Test func cardTextsComeFromTheDictionary() {
    let learn = TenseigoMessages.builtin(.ko).learn
    #expect(TenseigoMessages.fill(learn.rallyOf, ["title": "一年スタンプラリー"]) == "一年スタンプラリー 스탬프 랠리")
    #expect(TenseigoMessages.fill(learn.radioTotal, ["total": 14]) == "/ 14일")
    #expect(learn.stampGot == "모음" && learn.stampNotYet == "아직" && learn.radioAttend == "출석")
    #expect(TRadioTaisoCard.Stamp.allCases.map(\.definition.id) == ["taiso", "shusseki"])
    #expect(TenseigoMessages.builtin(.ko).ui.radioTaisoTitle == "なつやすみ ラジオ体操" && TenseigoMessages.builtin(.ja).ui.radioTaisoTitle == "なつやすみ ラジオ体操")
  }

  @Test func teacherMarksAreBuiltinStamps() {
    let marks: [TStampDefinition] = [.nijuumaru, .sankaku, .hoshi, .oohanamaru, .kurukuru, .namisen, .yajirushi, .kagikakko]
    #expect(marks.map(\.id) == ["nijuumaru", "sankaku", "hoshi", "oohanamaru", "kurukuru", "namisen", "yajirushi", "kagikakko"])
    // 펜 자국은 0.9초 안 · 빨간 펜
    #expect(marks.allSatisfy { $0.duration <= 0.9 + 0.001 && $0.tone == .correct })
  }
}

@Suite struct StampCardWidth {
  /// 열 수 · 여백은 카드 폭(여백 포함)으로 — 웹 @container 와 같은 기준
  @Test func cardWidthIncludesThePadding() {
    // 안쪽 368 → 카드 400(여백 16 × 2) — 웹은 카드 400 에서 4열
    #expect(TStampCardRules.cardWidth(content: 368) == 400)
    #expect(TStampCardRules.rallyColumns(width: TStampCardRules.cardWidth(content: 368)) == 4)
    // 448 을 넘으면 여백이 space.5 라 20 × 2
    #expect(TStampCardRules.cardWidth(content: 420) == 460)
    #expect(TStampCardRules.cardPadding(400) == TenseigoSpace.s4 && TStampCardRules.cardPadding(448) == TenseigoSpace.s5)
  }

  /// 출석 칸 도장은 안쪽 여백을 뺀 상자의 3/4
  @Test func radioStampFitsInsideThePadding() {
    #expect(TRadioTaisoCard.stampSide(cell: 48) == (48 - TenseigoSpace.s1 * 2) * 0.75)
    #expect(TRadioTaisoCard.stampSide(cell: 2) == 0)
  }
}
