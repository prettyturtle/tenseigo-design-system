import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct Select {
  let words = [
    TSelectOption(value: "senpai", label: "선배", prefix: "先輩", keywords: ["せんぱい"]),
    TSelectOption(value: "kouhai", label: "후배", prefix: "後輩"),
    TSelectOption(value: "abc", label: "ABC 마트"),
  ]

  @Test func searchIgnoresWidthAndCase() {
    #expect(SelectOptions.filter(words, query: "せんぱい").map(\.value) == ["senpai"])
    #expect(SelectOptions.filter(words, query: "後").map(\.value) == ["kouhai"])
    // 전각 · 대소문자
    #expect(SelectOptions.filter(words, query: "ａｂｃ").map(\.value) == ["abc"])
    #expect(SelectOptions.filter(words, query: "  ").count == 3)
    #expect(SelectOptions.filter(words, query: "없음").isEmpty)
    #expect(SelectOptions.normalize("ＡＢＣ①ｶﾅ") == "abc1カナ")
  }

  @Test func consecutiveGroupsGetOneHeader() {
    let people = [
      TSelectOption(value: "me", label: "하루", group: "이 장면 등장인물"),
      TSelectOption(value: "dai", label: "다이치", group: "이 장면 등장인물"),
      TSelectOption(value: "sakura", label: "사쿠라", group: "다른 인물"),
      TSelectOption(value: "x", label: "없음"),
    ]
    #expect(SelectOptions.groups(people).map(\.name) == ["이 장면 등장인물", "다른 인물", nil])
    #expect(SelectOptions.groups(people).map(\.items.count) == [2, 1, 1])
  }

  @Test func sheetOnPhones() {
    #expect(!TSelectPresentation.popover.usesSheet(compact: true))
    #expect(TSelectPresentation.auto.usesSheet(compact: true) && !TSelectPresentation.auto.usesSheet(compact: false))
    #expect(TSelectPresentation.sheet.usesSheet(compact: false))
  }

  @Test func japaneseLabelsAreTagged() {
    #expect(TSelectOption(value: "ja", label: "日本語", lang: "ja").labelText.languageIdentifier == "ja")
  }

  /// 실제로 그려 보면 — 목록 칸은 최소 44, 설명이 있으면 더 높다
  @MainActor @Test func optionRowsAreTouchHigh() {
    func fit(_ v: some View) -> CGSize { UIHostingController(rootView: v).sizeThatFits(in: CGSize(width: 320, height: 500)) }
    #expect(fit(SelectOptionRow(option: words[0], selected: true, marked: true) {}).height == TenseigoSize.touch)
    #expect(fit(SelectOptionRow(option: TSelectOption(value: "a", label: "하루", avatar: "하루", description: "주인공"), selected: false, marked: true) {}).height > TenseigoSize.touch)
  }
}

@Suite struct MultiSelect {
  @Test func togglingKeepsOrderAndRespectsMax() {
    #expect(TMultiSelect.toggled(["a"], value: "b", max: nil) == ["a", "b"])
    #expect(TMultiSelect.toggled(["a", "b"], value: "a", max: nil) == ["b"])
    // 최대에 닿으면 더하지 않고, 빼기는 된다
    #expect(TMultiSelect.toggled(["a", "b"], value: "c", max: 2) == ["a", "b"])
    #expect(TMultiSelect.toggled(["a", "b"], value: "b", max: 2) == ["a"])
    #expect(TMultiSelect.atLimit(count: 2, max: 2) && !TMultiSelect.atLimit(count: 9, max: nil))
  }

  @Test func summaryByCountNotWidth() {
    #expect(TMultiSelect.summary(count: 0, maxTags: 2, wrapTags: false) == .placeholder)
    #expect(TMultiSelect.summary(count: 2, maxTags: 2, wrapTags: false) == .tags)
    #expect(TMultiSelect.summary(count: 3, maxTags: 2, wrapTags: false) == .count)
    #expect(TMultiSelect.summary(count: 30, maxTags: 2, wrapTags: true) == .tags)
  }

  @Test func pickedFollowsSelectionOrder() {
    let options = [TSelectOption(value: "a", label: "가"), TSelectOption(value: "b", label: "나")]
    #expect(TMultiSelect.picked(["b", "zz", "a"], in: options).map(\.value) == ["b", "a"])
  }

  @Test func messagesFillTheCount() {
    let ui = TenseigoMessages.builtin(.ko).ui
    #expect(TenseigoMessages.fill(ui.multiSelectCount, ["n": 3]) == "3개 선택됨")
    #expect(TenseigoMessages.fill(ui.multiSelectMax, ["n": 3]) == "최대 3개까지 선택할 수 있어요")
  }
}

@Suite struct Combobox {
  let options = [TSelectOption(value: "senpai", label: "선배")]

  @Test func fieldShowsTheChosenLabelOrTypedText() {
    #expect(TCombobox.label(for: "senpai", in: options, freeText: false) == "선배")
    #expect(TCombobox.label(for: "모름", in: options, freeText: false) == "")
    #expect(TCombobox.label(for: "검색어", in: options, freeText: true) == "검색어")
  }

  @Test func freeTextHidesAnEmptyList() {
    #expect(TCombobox.showsList(open: true, freeText: false, matches: 0))
    #expect(!TCombobox.showsList(open: true, freeText: true, matches: 0))
    #expect(TCombobox.showsList(open: true, freeText: true, matches: 2))
    #expect(!TCombobox.showsList(open: false, freeText: false, matches: 2))
  }

  @Test func removalIsAnnounced() {
    #expect(TenseigoMessages.fill(TenseigoMessages.builtin(.ko).ui.itemRemovedOf, ["label": "선배"]) == "삭제했어요: 선배")
  }
}

@Suite struct ComboboxSubmit {
  let options = [TSelectOption(value: "seoul", label: "서울"), TSelectOption(value: "busan", label: "부산", disabled: true), TSelectOption(value: "bucheon", label: "부천")]

  /// Return — 빈 검색어는 고르지 않고, 친 글자가 있으면 좁혀진 첫 고를 수 있는 칸
  @Test func submitPicksOnlyWithAQuery() {
    #expect(TCombobox.submitPick(query: "", options: options) == nil)
    #expect(TCombobox.submitPick(query: "   ", options: options) == nil)
    #expect(TCombobox.submitPick(query: "부", options: options) == "bucheon")
    #expect(TCombobox.submitPick(query: "서", options: options) == "seoul")
    #expect(TCombobox.submitPick(query: "대구", options: options) == nil)
  }

  /// 앱이 값을 바꿀 때 칸 글자 맞추기 — freeText 는 초점이 있어도 값이 다르면
  @Test func syncsTextWhenTheAppChangesTheValue() {
    #expect(TCombobox.syncsText(freeText: true, focused: true, value: "", text: "abc"))
    #expect(!TCombobox.syncsText(freeText: true, focused: true, value: "abc", text: "abc"))
    #expect(!TCombobox.syncsText(freeText: false, focused: true, value: "seoul", text: "서"))
    #expect(TCombobox.syncsText(freeText: false, focused: false, value: "seoul", text: "서"))
  }
}

@Suite struct MultiSelectLimit {
  /// 최대는 목록에 있는 고른 값으로 센다 — 칸에 보이는 수와 같은 기준
  @Test func limitCountsOnlyKnownValues() {
    let known: Set = ["a", "b", "c"]
    // 목록에 없는 "gone" 은 세지 않아 하나 더 고를 수 있다
    #expect(TMultiSelect.toggled(["a", "gone"], value: "b", max: 2, known: known) == ["a", "gone", "b"])
    #expect(TMultiSelect.toggled(["a", "b"], value: "c", max: 2, known: known) == ["a", "b"])
    #expect(TMultiSelect.toggled(["a", "b"], value: "a", max: 2, known: known) == ["b"])
  }
}
