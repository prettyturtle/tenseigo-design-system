import Foundation
import SwiftUI
import Testing
@testable import TenseigoUI

// 기대값은 웹 lib/romaji · inputs/mask · TextField 가 같은 입력에서 내는 값이다(Node 에서 돌려 얻음)
@Suite struct TextField {
  static let romaji = ["umareta", "konnichiha", "konn", "kon", "matcha", "kitte", "shinbun", "kan'i", "paatii", "DISUNII", "xtsu", "ryokou", "tsukue", "nyuu", "k", "おt", "hon-", "fu", "thi", "n"]

  @Test func romajiToHiraganaLikeTheWeb() {
    #expect(Self.romaji.map { RomajiKana.toKana($0) } == ["うまれた", "こんにちは", "こnn", "こn", "まっちゃ", "きって", "しんぶn", "かんい", "ぱあちい", "ぢすにい", "っ", "りょこう", "つくえ", "にゅう", "k", "おt", "ほんー", "ふ", "てぃ", "n"])
  }

  @Test func romajiToKatakanaLikeTheWeb() {
    #expect(Self.romaji.map { RomajiKana.toKana($0, katakana: true) } == ["ウマレタ", "コンニチハ", "コnn", "コn", "マッチャ", "キッテ", "シンブn", "カンイ", "パアチイ", "ヂスニイ", "ッ", "リョコウ", "ツクエ", "ニュウ", "k", "おt", "ホンー", "フ", "ティ", "n"])
  }

  @Test func finishTurnsTrailingNIntoN() {
    #expect(["kon", "konn", "hon", "sakana"].map { RomajiKana.finish($0) } == ["こん", "こん", "ほん", "さかな"])
  }

  @Test func maskEditsLikeTheWeb() {
    let g = DigitMask.groups([3, 2, 5])
    let t = DigitMask.thousands
    let got = [
      g.edit(prevDigits: "", raw: "1", caret: 1), g.edit(prevDigits: "123", raw: "1234", caret: 4), g.edit(prevDigits: "1234", raw: "123-4", caret: 4),
      g.edit(prevDigits: "12345", raw: "123-45", caret: 5), g.edit(prevDigits: "12345", raw: "123-4", caret: 5), g.edit(prevDigits: "1234567890", raw: "123-45-678901", caret: 13),
      g.edit(prevDigits: "1234567890", raw: "1293-45-67890", caret: 3), t.edit(prevDigits: "1234", raw: "1,2345", caret: 6), t.edit(prevDigits: "", raw: "００７", caret: 3),
      t.edit(prevDigits: "1234", raw: "1234", caret: 1), t.edit(prevDigits: "1234", raw: "1,234", caret: 1, forward: true),
    ].map { "\($0.digits)|\($0.formatted)|\($0.caret)" }
    #expect(got == ["1|1|1", "1234|123-4|5", "1234|123-4|4", "12345|123-45|5", "1234|123-4|5", "1234567890|123-45-67890|12", "1234567890|123-45-67890|2", "12345|12,345|6", "7|7|1", "234|234|0", "1234|1,234|2"])
  }

  @Test func countIsCodePoints() {
    #expect(TTextField.count("가나다", limit: nil) == "3")
    #expect(TTextField.count("ab", limit: 10) == "2 / 10")
  }

  @Test func codeKeepsDigitsUpToLength() {
    #expect(String(TTextField.codeDigits("12a3４5678", length: 6)) == "123456")
  }

  @Test func resultHaptics() {
    #expect(TTextField.becameRight(nil, .correct) && TTextField.becameRight(.wrong, .partial))
    #expect(!TTextField.becameRight(.correct, .correct) && !TTextField.becameRight(nil, .wrong))
    #expect(TTextField.becameWrong(nil, .wrong) && !TTextField.becameWrong(.wrong, .wrong))
  }
}

@Suite struct FieldFrame {
  @Test func boxLooksFollowTheWebTable() {
    let look = FieldBoxLook.resolve
    #expect(look(.default, nil, false, false, false, false) == .init(background: .surface, border: .borderInput, ring: .none, focusOutline: false))
    #expect(look(.default, nil, false, false, true, false) == .init(background: .surface, border: .accentStrong, ring: .accentSoft, focusOutline: false))
    // 오류는 붉은 고리를 두고 포커스면 2pt 윤곽을 더한다
    #expect(look(.error, nil, false, false, false, false) == .init(background: .surface, border: .danger, ring: .danger, focusOutline: false))
    #expect(look(.error, nil, false, false, true, false) == .init(background: .surface, border: .danger, ring: .danger, focusOutline: true))
    #expect(look(.success, nil, false, false, true, false) == .init(background: .surface, border: .success, ring: .success, focusOutline: false))
    #expect(look(.default, .wrong, false, false, false, false) == .init(background: .surface, border: .wrong, ring: .none, focusOutline: false))
    #expect(look(.default, .partial, false, false, true, false) == .init(background: .surface, border: .correct, ring: .correct, focusOutline: false))
    #expect(look(.error, nil, true, false, true, false) == .init(background: .surface2, border: .border, ring: .none, focusOutline: false))
    #expect(look(.default, nil, false, true, true, false) == .init(background: .surface2, border: .none, ring: .focus, focusOutline: false))
    // 검색(둥근 칸)은 쉴 때 테두리 없는 surface2
    #expect(look(.default, nil, false, false, false, true) == .init(background: .surface2, border: .none, ring: .none, focusOutline: false))
  }

  @Test func helpGlyphs() {
    #expect(TFieldFrame<EmptyView>.glyph(status: .error, result: nil) == .x)
    #expect(TFieldFrame<EmptyView>.glyph(status: .success, result: nil) == .check)
    #expect(TFieldFrame<EmptyView>.glyph(status: .default, result: nil) == nil)
    #expect(TFieldFrame<EmptyView>.glyph(status: .error, result: .wrong) == nil)
  }

  @Test func shakesMatchDesignKeyframes() {
    #expect(FieldShake.offsets(.inputError) == [0, -6, 5, -3, 2, 0])
    #expect(FieldShake.offsets(.wrong) == [0, -4, 4, -4, 4, 0])
  }
}

@Suite struct TextFieldEdits {
  /// 금액 칸 — 앞의 0 은 한 번에 걷어 내고, 모두 0 이면 0 하나
  @Test func thousandsTrimsLeadingZeros() {
    let t = DigitMask.thousands
    #expect(t.digits("000123") == "123")
    #expect(t.digits("0") == "0")
    #expect(t.digits("0000") == "0")
    #expect(t.digits("") == "")
    #expect(t.digits("00,001,000") == "1000")
    // 아주 긴 0 붙여넣기도 한 번에
    #expect(t.digits(String(repeating: "0", count: 100_000) + "7") == "7")
  }

  /// 코드 칸에 친 글자 — 숫자만 칸 수까지 되쓰고, 바뀐 때만 값을 낸다. 읽기 전용이면 지금 값으로 되돌린다
  @Test func codeTypedNormalizesTheDraft() {
    #expect(TTextField.typed("1234567", current: "123456", length: 6, readOnly: false) == ("123456", nil))
    #expect(TTextField.typed("12345", current: "123456", length: 6, readOnly: false) == ("12345", "12345"))
    #expect(TTextField.typed("１２a3", current: "", length: 6, readOnly: false) == ("123", "123"))
    #expect(TTextField.typed("9", current: "12", length: 6, readOnly: true) == ("12", nil))
    #expect(TTextField.typed("12", current: "", length: -1, readOnly: false) == ("", nil))
  }

  /// 바깥 값이 바뀌었을 때 칸 글자 맞추기 — 조합 중에 앱이 값을 바꾸면 조합을 끝내고 맞춘다
  @Test func syncKeepsCompositionUnlessTheAppChangedTheValue() {
    #expect(EditProbe.sync(shown: "a", display: "a", composing: false, pushed: nil, value: "a") == .keep)
    #expect(EditProbe.sync(shown: "", display: "かn", composing: false, pushed: "かn", value: "") == .replace(""))
    #expect(EditProbe.sync(shown: "かn", display: "かｎ", composing: true, pushed: "かn", value: "かn") == .keep)
    #expect(EditProbe.sync(shown: "", display: "かn", composing: true, pushed: "かn", value: "") == .unmarkAndReplace(""))
  }

  /// 자동 고침 — 끌 칸에서만 끄고 나머지는 걸지 않는다
  @Test func autocorrectionIsOffOnlyWhereItHurts() {
    #expect(TTextField.disablesAutocorrection(variant: .password, masked: false, contentType: nil))
    #expect(TTextField.disablesAutocorrection(variant: .default, masked: true, contentType: nil))
    #expect(TTextField.disablesAutocorrection(variant: .default, masked: false, contentType: .emailAddress))
    #expect(TTextField.disablesAutocorrection(variant: .default, masked: false, contentType: .oneTimeCode))
    #expect(!TTextField.disablesAutocorrection(variant: .default, masked: false, contentType: nil))
    #expect(!TTextField.disablesAutocorrection(variant: .multiline, masked: false, contentType: .fullStreetAddress))
    #expect(TTextField.disablesAutocorrection(variant: .default, masked: false, contentType: .URL))
    #expect(TTextField.disablesAutocorrection(variant: .default, masked: false, contentType: nil, keyboard: .emailAddress))
    // 비밀번호 자동 채우기 칸은 변형이 비밀번호가 아니어도 고치지 않는다
    #expect(TTextField.disablesAutocorrection(variant: .default, masked: false, contentType: .newPassword))
  }

  /// 이메일 · 주소 칸은 첫 글자를 대문자로 바꾸지 않고, 그 밖에는 걸지 않아 앱이 건 값을 덮지 않는다
  @Test func autocapitalizationIsOffOnlyForAddressLikeFields() {
    #expect(TTextField.disablesAutocapitalization(variant: .default, masked: false, contentType: .emailAddress, keyboard: .default))
    #expect(TTextField.disablesAutocapitalization(variant: .default, masked: false, contentType: nil, keyboard: .emailAddress))
    #expect(TTextField.disablesAutocapitalization(variant: .default, masked: false, contentType: .username, keyboard: .default))
    #expect(TTextField.disablesAutocapitalization(variant: .ja, masked: false, contentType: nil, keyboard: .default))
    #expect(!TTextField.disablesAutocapitalization(variant: .default, masked: false, contentType: nil, keyboard: .default))
    #expect(!TTextField.disablesAutocapitalization(variant: .default, masked: false, contentType: .name, keyboard: .default))
  }

  /// 키보드를 주지 않으면 자동 채우기 종류로 — 이메일 · 주소 · 전화
  @Test func keyboardFollowsTheContentType() {
    #expect(TTextField.resolvedKeyboard(nil, contentType: .emailAddress, masked: false) == .emailAddress)
    #expect(TTextField.resolvedKeyboard(nil, contentType: .URL, masked: false) == .URL)
    #expect(TTextField.resolvedKeyboard(nil, contentType: .telephoneNumber, masked: false) == .phonePad)
    #expect(TTextField.resolvedKeyboard(nil, contentType: nil, masked: true) == .numberPad)
    #expect(TTextField.resolvedKeyboard(nil, contentType: .name, masked: false) == .default)
    #expect(TTextField.resolvedKeyboard(.asciiCapable, contentType: .emailAddress, masked: false) == .asciiCapable)
  }

  #if os(iOS)
  /// 키보드 위 「완료」 막대 — 반환 키가 없는 키보드와 여러 줄에만
  @Test func doneBarOnlyWithoutAReturnKey() {
    #expect(TTextField.needsDoneBar(keyboard: .numberPad, multiline: false))
    #expect(TTextField.needsDoneBar(keyboard: .phonePad, multiline: false))
    #expect(TTextField.needsDoneBar(keyboard: .decimalPad, multiline: false))
    #expect(TTextField.needsDoneBar(keyboard: .default, multiline: true))
    #expect(!TTextField.needsDoneBar(keyboard: .default, multiline: false))
    #expect(!TTextField.needsDoneBar(keyboard: .emailAddress, multiline: false))
  }
  #endif

  /// 오류 상태는 값(가린 칸은 이름)으로 읽는다
  @Test func errorIsSpokenWithTheValue() {
    let ui = TenseigoMessages.builtin(.ko).ui
    // 오류는 힌트가 아니라 값에 — 힌트를 끈 사람도 듣는다. 가린 비밀번호는 값 대신 이름에
    #expect(TTextField.spokenValue("sakura@", error: true, ui: ui) == "sakura@, 오류")
    #expect(TTextField.spokenValue("sakura", error: false, ui: ui) == "sakura")
    #expect(TTextField.spokenValue("", error: true, ui: ui) == "오류")
    #expect(TTextField.spokenLabel("비밀번호", error: true, ui: ui) == "비밀번호, 오류")
    #expect(TTextField.spokenLabel("비밀번호", error: false, ui: ui) == "비밀번호")
  }

  /// 음수 묶음은 빼고 음수 칸 수는 0 으로 — 앱이 죽지 않게
  @Test func negativeSizesAreClamped() {
    let m = TTextField.Mask.groups([3, -2, 4]).digitMask
    #expect(m.format("1234567") == "123-4567")
    #expect(TTextField.codeDigits("123", length: -3).isEmpty)
  }
}
