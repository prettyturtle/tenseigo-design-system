import CoreGraphics
import SwiftUI
import Testing
@testable import TenseigoUI

// 「가져다 쓰기만 하면 되는」 점검(입력 묶음) — 부품이 기본으로 처리하는 키보드 · 기기 · 접근성 규칙

@Suite struct InputKeyboard {
  @Test func listOpensUpOnlyWhenTheKeyboardCoversItAndAboveIsRoomier() {
    // 키보드가 없으면 아래로
    #expect(!KeyboardSpace.opensUp(fieldTop: 600, fieldBottom: 648, keyboardTop: nil, listHeight: 230))
    // 칸 아래에서 키보드까지 100 — 목록 230 이 안 들어가고 위(600)가 넓다
    #expect(KeyboardSpace.opensUp(fieldTop: 600, fieldBottom: 648, keyboardTop: 748, listHeight: 230))
    // 아래 자리가 넉넉하면 그대로
    #expect(!KeyboardSpace.opensUp(fieldTop: 100, fieldBottom: 148, keyboardTop: 500, listHeight: 230))
    // 아래가 모자라도 위가 더 좁으면 그대로
    #expect(!KeyboardSpace.opensUp(fieldTop: 60, fieldBottom: 108, keyboardTop: 200, listHeight: 230))
  }

  @Test func keyboardTopIsNilWhenTheKeyboardIsOffScreen() {
    #expect(KeyboardSpace.top(keyboard: CGRect(x: 0, y: 500, width: 390, height: 344), screenHeight: 844) == 500)
    #expect(KeyboardSpace.top(keyboard: CGRect(x: 0, y: 844, width: 390, height: 344), screenHeight: 844) == nil)
    #expect(KeyboardSpace.top(keyboard: .zero, screenHeight: nil) == nil)
  }

  @Test func arrowsWalkEnabledRowsAndWrap() {
    let on = [true, false, true]
    #expect(ListKeys.step(active: nil, down: true, enabled: on) == 0)
    #expect(ListKeys.step(active: nil, down: false, enabled: on) == 2)
    // 꺼진 줄(1)은 건너뛴다
    #expect(ListKeys.step(active: 0, down: true, enabled: on) == 2)
    // 끝에서 처음으로
    #expect(ListKeys.step(active: 2, down: true, enabled: on) == 0)
    #expect(ListKeys.step(active: nil, down: true, enabled: [false, false]) == nil)
    #expect(ListKeys.step(active: nil, down: true, enabled: []) == nil)
  }

  @Test func returnIsOneInsertedNewline() {
    #expect(TextEdits.insertedNewline(old: "こんにちは", now: "こんにちは\n"))
    #expect(TextEdits.insertedNewline(old: "ab", now: "a\nb"))
    // 붙여넣기 · 다른 글자는 아니다
    #expect(!TextEdits.insertedNewline(old: "ab", now: "ab\n\n"))
    #expect(!TextEdits.insertedNewline(old: "ab", now: "abc"))
    #expect(!TextEdits.insertedNewline(old: "ab", now: "a"))
  }

  @Test func limitCutsOnlyPastTheMax() {
    #expect(TextEdits.limited("가나다라", max: 3) == "가나다")
    #expect(TextEdits.limited("가나", max: 3) == "가나")
    #expect(TextEdits.limited("가나다라", max: nil) == "가나다라")
  }
}

@Suite struct DropinInputs {
  /// 열린 동안은 연 때의 갈래 — 돌려서 compact ↔ regular 가 바뀌어도 열린 시트 · 목록이 사라지지 않는다
  @Test func openPresentationIsFrozen() {
    #expect(TSelectPresentation.auto.usesSheet(compact: true, frozen: nil))
    #expect(!TSelectPresentation.auto.usesSheet(compact: false, frozen: nil))
    #expect(TSelectPresentation.auto.usesSheet(compact: false, frozen: true))
    #expect(!TSelectPresentation.auto.usesSheet(compact: true, frozen: false))
  }

  /// 켬/끔 레이블은 손잡이가 비운 쪽 — 켬 왼쪽 · 끔 오른쪽(길 51 · 손잡이 27 · 안쪽 2)
  @Test func onOffLabelSitsWhereTheKnobIsNot() {
    #expect(SwitchTrack.labelX(checked: true) == 2)
    #expect(SwitchTrack.labelX(checked: false) == 22)
  }

  /// 서명은 그은 때의 비율로 — 칸 폭이 바뀌어도 늘이지 않고 가운데에
  @Test func signatureKeepsItsAspect() {
    #expect(TSignaturePad.inkBox(CGSize(width: 300, height: 100), aspect: nil) == CGRect(x: 0, y: 0, width: 300, height: 100))
    #expect(TSignaturePad.inkBox(CGSize(width: 300, height: 100), aspect: 2) == CGRect(x: 50, y: 0, width: 200, height: 100))
    #expect(TSignaturePad.inkBox(CGSize(width: 100, height: 100), aspect: 2) == CGRect(x: 0, y: 25, width: 100, height: 50))
  }

  /// 새 획 앞에 지금 칸 기준으로 옮겨도 보이는 자리는 같다
  @Test func rebasingKeepsTheDrawing() {
    let v = TSignaturePad.Value(strokes: [[.init(x: 0, y: 0), .init(x: 0.5, y: 1)]], aspect: 2)
    let r = TSignaturePad.rebased(v, to: CGSize(width: 300, height: 100))
    #expect(r.aspect == 3)
    #expect(r.strokes == [[.init(x: 50.0 / 300.0, y: 0), .init(x: 150.0 / 300.0, y: 1)]])
  }

  /// 체크 상자 힌트는 설명 · 꺼진 까닭만 — 오류는 이름 뒤에 읽는다
  @Test func checkboxHintLeavesTheErrorToTheName() {
    #expect(TCheckbox.hint(description: "선택", extra: nil) == "선택")
    #expect(TCheckbox.hint(description: nil, extra: nil) == "")
  }

  /// 태그 최대 개수 — 못 넣은 조각만 칸에 남기고, 이미 있는 태그와 겹친 조각은 버린다
  @Test func tagOverflowLeavesOnlyTheDroppedPieces() {
    #expect(TTagInput.leftover(["a"], TTagInput.split("b, c"), rest: "", max: 2) == "c")
    #expect(TTagInput.leftover(["a", "b"], ["c", "d"], rest: "", max: 2) == "c, d")
    #expect(TTagInput.leftover(["a", "b"], ["c"], rest: " e", max: 2) == "c, e")
    #expect(TTagInput.leftover(["a", "b"], ["A"], rest: "", max: 2) == "")
    #expect(TTagInput.leftover(["a", "b"], ["c", "C"], rest: "", max: 2) == "c")
    #expect(TTagInput.leftover(["a"], ["b"], rest: "x", max: 2) == "x")
    #expect(TTagInput.leftover(["a", "b"], ["c"], rest: "", max: nil) == "")
  }

  /// 반환 키 갈래 — 창 저장 · 칸의 onSubmit/onNext · 무시
  @Test func submitRoutes() {
    typealias R = TTextField.SubmitRoute
    let rows: [(multiline: Bool, fromBar: Bool, submit: Bool, next: Bool, dialog: Bool, composing: Bool, route: R)] = [
      // 확인 창 안 한 줄 칸, 할 일 없음 → 창 저장(조합 중이면 무시)
      (false, false, false, false, true, false, .dialogSave),
      (false, false, false, false, true, true, .ignore),
      // 칸에 onSubmit · onNext 가 있으면 창 안이어도 칸이 받는다
      (false, false, true, false, true, false, .field),
      (false, false, false, true, true, false, .field),
      // 창 밖 한 줄 칸
      (false, false, true, false, false, false, .field),
      (false, false, false, false, false, false, .ignore),
      // 여러 줄 칸 — 반환 키는 줄바꿈, 키보드 위 막대만
      (true, false, true, true, false, false, .ignore),
      (true, true, false, true, false, false, .field),
      (true, true, false, false, true, false, .ignore),
    ]
    for r in rows {
      #expect(TTextField.submitRoute(multiline: r.multiline, fromBar: r.fromBar, hasSubmit: r.submit, hasNext: r.next, inDialog: r.dialog, composing: r.composing) == r.route)
    }
  }

  /// 대화 입력 하드웨어 Return — 줄바꿈 하나 · 조합 아님 · Shift 없는 하드웨어 Return 일 때만 보낸다
  @Test func chatReturnSendsOnlyHardwareReturn() {
    typealias C = TChatComposer<EmptyView>
    #expect(C.returnSends(old: "はい", now: "はい\n", composing: false, hardwareReturn: true))
    #expect(!C.returnSends(old: "はい", now: "はい\n", composing: true, hardwareReturn: true))
    #expect(!C.returnSends(old: "はい", now: "はい\n", composing: false, hardwareReturn: false))
    #expect(!C.returnSends(old: "はい", now: "はい!", composing: false, hardwareReturn: true))
  }
}
