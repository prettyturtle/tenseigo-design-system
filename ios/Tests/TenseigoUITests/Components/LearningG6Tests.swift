import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct TimelineSlotTests {
  @Test func labelJoinsDateTitleSubtitleAndState() {
    let learn = TenseigoMessages.builtin(.ko).learn
    let text = TTimelineSlotText.label(month: "4月", day: "14", weekday: "火", title: "先輩にあいさつ", subtitle: "선배에게 인사하기", state: .open, learn: learn)
    #expect(text == "\(TenseigoMessages.fill(learn.slotDate, ["month": "4月", "day": "14"])) 火, 先輩にあいさつ, 선배에게 인사하기, \(learn.slotOpen)")
    #expect(TTimelineSlotText.label(month: "4月", day: "20", weekday: nil, title: "お花見", subtitle: nil, state: .locked, learn: learn).hasSuffix(learn.slotLocked))
  }
}

@Suite struct CharacterCardTests {
  let learn = TenseigoMessages.builtin(.ko).learn

  @Test func unlockedReadsNameRoleHeartsAndNew() {
    let text = TCharacterCard.label(name: "다이치", role: "배구부 2학년", bond: 3, isNew: true, unlocked: true, hint: nil, learn: learn)
    #expect(text == "다이치, 배구부 2학년, \(TenseigoMessages.fill(learn.ofMax, ["label": learn.bond, "n": 3, "max": 5])), \(learn.newPerson)")
  }

  @Test func lockedReadsOnlyTheLockAndHint() {
    #expect(TCharacterCard.label(name: "다이치", role: nil, bond: nil, isNew: false, unlocked: false, hint: "4월 20일 장면에서 만나요", learn: learn) == "\(learn.lockedPerson), 4월 20일 장면에서 만나요")
  }
}

@Suite struct StickerBookTests {
  let ui = TenseigoMessages.builtin(.ko).ui

  @Test func columnsGrowWithWidth() {
    #expect(TStickerBook.columns(width: 390) == 3)
    #expect(TStickerBook.columns(width: 448) == 4)
    #expect(TStickerBook.columns(width: 672) == 5)
  }

  @Test func readsEarnedAndLocked() {
    let s = TSticker(id: "t", name: "2027년 칠석", art: nil, earned: true, year: 2027, season: .summer, isNew: true)
    #expect(TStickerBook.label(s, ui: ui) == "2027년 칠석, \(TenseigoMessages.fill(ui.stickerYear, ["year": 2027])), \(ui.stickerNew)")
    let locked = TSticker(id: "w", name: "첫 주 개근", art: nil, earned: false, hint: "7일 연속 등교하면 받아요")
    #expect(TStickerBook.label(locked, ui: ui) == "\(ui.stickerLocked), 7일 연속 등교하면 받아요")
    #expect(TStickerBook.tone(.autumn) == .autumn)
  }
}

@Suite struct DailyScheduleTests {
  let ui = TenseigoMessages.builtin(.ko).ui

  @Test func knownSlotsUseTheDictionaryUnlessGiven() {
    #expect(TDailySchedule.text(TScheduleSlot(id: "morning", done: true), ui: ui) == (ui.scheduleMorning, ui.scheduleMorningHint))
    #expect(TDailySchedule.text(TScheduleSlot(id: "class", done: false, hint: "새 장면 1/2"), ui: ui) == (ui.scheduleClass, "새 장면 1/2"))
    #expect(TDailySchedule.text(TScheduleSlot(id: "club", done: false), ui: ui) == ("club", nil))
  }
}

@Suite struct ShareCardTests {
  @Test func wrapsByFullWidthUnits() {
    #expect(TShareCard.wrapLines("한 학기 동안 하루도 빠지지 않고 등교했으므로 이 상장을 줍니다.", maxUnits: 14) == ["한 학기 동안 하루도 빠지지", "않고 등교했으므로 이 상장을", "줍니다."])
    // 한 낱말이 넘치면 글자에서 끊는다
    #expect(TShareCard.wrapLines("가나다라마바사아자차카타파하거너", maxUnits: 14) == ["가나다라마바사아자차카타파하", "거너"])
    // 반각은 0.5
    #expect(TShareCard.wrapLines("abcdefghijklmnopqrstuvwxyz12", maxUnits: 14) == ["abcdefghijklmnopqrstuvwxyz12"])
  }

  @Test func fileNameAndSeals() {
    #expect(TShareCard.fileName("연속 등교 7일") == "연속-등교-7일.png")
    #expect(TShareCard.fileName("  ") == "card.png")
    #expect(TShareCard.defaultSeal(.certificate) == .shu && TShareCard.defaultSeal(.diploma) == .iwai && TShareCard.defaultSeal(.streak) == .kaikin)
  }
}

@Suite struct CharacterCardSafety {
  let learn = TenseigoMessages.builtin(.ko).learn

  /// 화면의 하트(5개까지)와 같은 수를 읽는다
  @Test func bondIsClampedLikeTheHearts() {
    let seven = TCharacterCard.label(name: "다이치", role: nil, bond: 7, isNew: false, unlocked: true, hint: nil, learn: learn)
    let five = TCharacterCard.label(name: "다이치", role: nil, bond: 5, isNew: false, unlocked: true, hint: nil, learn: learn)
    #expect(seven == five)
    let minus = TCharacterCard.label(name: "다이치", role: nil, bond: -2, isNew: false, unlocked: true, hint: nil, learn: learn)
    #expect(minus == TCharacterCard.label(name: "다이치", role: nil, bond: 0, isNew: false, unlocked: true, hint: nil, learn: learn))
  }

  /// 그림 주소는 TImage 와 같은 규칙 — 없거나 https · data 밖이면 받지 않는다(대체 그림)
  @Test func artURLFollowsTheImageRules() {
    #expect(UnlockArt.safeURL(nil) == nil)
    #expect(UnlockArt.safeURL(URL(string: "http://cdn.example/a.png")) == nil)
    #expect(UnlockArt.safeURL(URL(string: "file:///etc/passwd")) == nil)
    #expect(UnlockArt.safeURL(URL(string: "https://cdn.tenseigo.app/a.png")) != nil)
  }
}

@Suite struct ShareCardSafety {
  /// 제어 · 방향 바꿈 글자도 - 로 — 확장자를 속이는 이름을 만들지 않는다
  @Test func controlAndBidiCharactersAreReplaced() {
    #expect(TShareCard.fileName("상장\u{202E}gnp.exe") == "상장-gnp.exe.png")
    #expect(TShareCard.fileName("a\u{0007}b") == "a-b.png")
  }

  /// 배율은 1~8, 유한하지 않으면 기본
  @Test func scaleIsClamped() {
    #expect(TShareCard.clampScale(0) == 1)
    #expect(TShareCard.clampScale(100) == 8)
    #expect(TShareCard.clampScale(.infinity) == TShareCardLayout.defaultScale)
    #expect(TShareCard.clampScale(3) == 3)
  }
}
