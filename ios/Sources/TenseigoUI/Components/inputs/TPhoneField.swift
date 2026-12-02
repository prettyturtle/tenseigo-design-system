import SwiftUI
import UIKit

/// 전화번호 칸 — TTextField 위에 한국 번호 모양(010-1234-5678 · 02-123-4567 · 031-…)을 치는 대로 입힌다. 값은 숫자만 주고받는다.
/// 전화 키패드와 기기 자동 채우기(전화번호)를 켠다. 검사는 `TPhoneField.isValid` 로 부모가 하고 status 로 알린다.
public struct TPhoneField: View {
  private let label: String
  private let digits: Binding<String>?
  private let defaultValue: String
  private let placeholder: String?
  private let help: String?
  private let reserveHelp: Bool
  private let status: TFieldStatus
  private let hideLabel: Bool
  private let leadingIcon: TIcon?
  private let clearable: Bool
  private let readOnly: Bool
  private let submitLabel: SubmitLabel?
  private let onSubmit: ((String) -> Void)?
  private let onNext: (() -> Void)?
  private let onValueChange: ((String, String) -> Void)?

  /// `digits` 는 숫자만(01012345678). `onValueChange` 는 숫자와 하이픈을 넣은 모양을 함께 준다.
  /// `onSubmit` 은 숫자만으로, `onNext` 는 다음 칸으로 초점을 넘길 때 — 주면 키보드 위 막대가 「완료」 대신 「다음」(TTextField 와 같다)
  public init(_ label: String, digits: Binding<String>? = nil, defaultValue: String = "", placeholder: String? = nil, help: String? = nil, reserveHelp: Bool = true, status: TFieldStatus = .default, hideLabel: Bool = false, leadingIcon: TIcon? = nil, clearable: Bool = false, readOnly: Bool = false, submitLabel: SubmitLabel? = nil, onSubmit: ((String) -> Void)? = nil, onNext: (() -> Void)? = nil, onValueChange: ((String, String) -> Void)? = nil) {
    self.label = label
    self.digits = digits
    self.defaultValue = defaultValue
    self.placeholder = placeholder
    self.help = help
    self.reserveHelp = reserveHelp
    self.status = status
    self.hideLabel = hideLabel
    self.leadingIcon = leadingIcon
    self.clearable = clearable
    self.readOnly = readOnly
    self.submitLabel = submitLabel
    self.onSubmit = onSubmit
    self.onNext = onNext
    self.onValueChange = onValueChange
  }

  public var body: some View {
    TTextField(
      label, variant: .default, value: digits, defaultValue: Self.digits(defaultValue), placeholder: placeholder, help: help, reserveHelp: reserveHelp, status: status, result: nil, digitMask: Self.mask, unit: nil,
      leadingIcon: leadingIcon, clearable: clearable, showCount: false, countLimit: nil, micActive: false, romaji: nil, capsLockHint: false, hideLabel: hideLabel, rows: 2, maxRows: 5, length: 6, readOnly: readOnly,
      keyboard: .phonePad, contentType: .telephoneNumber, submitLabel: submitLabel, onSettle: onValueChange.map { change in { d in change(d, Self.format(d)) } }, onSubmit: onSubmit, onMicPress: nil, onRomajiInput: nil, onComplete: nil, onNext: onNext
    )
  }

  /// 한국 전화번호 형식 — TTextField 의 mask 와 같은 계산
  nonisolated static let mask = DigitMask(format: { format($0) }, digits: { digits($0) }, maxLength: { maxLength($0) })

  /// 숫자만 — +82 는 0 으로
  nonisolated static func allDigits(_ s: String) -> String {
    let t = s.trimmingCharacters(in: .whitespacesAndNewlines)
    let d = DigitMask.onlyDigits(DigitMask.halfWidth(t))
    guard t.hasPrefix("+82") else { return d }
    var rest = Substring(d.dropFirst(2))
    if rest.first == "0" { rest = rest.dropFirst() }
    return "0" + rest
  }

  nonisolated static func maxLength(_ d: String) -> Int { d.hasPrefix("050") ? 12 : 11 }

  /// 숫자만 남긴다. +82 는 0 으로 바꾸고, 11자리(050 은 12자리)를 넘으면 자른다 — 웹 `phoneDigits`
  public nonisolated static func digits(_ s: String) -> String {
    let d = allDigits(s)
    return String(d.prefix(maxLength(d)))
  }

  /// 한국 전화번호 모양 — 치는 중에도 있는 자리까지 하이픈을 넣는다 — 웹 `formatKrPhone`
  public nonisolated static func format(_ s: String) -> String {
    let d = digits(s)
    let g = { (sizes: [Int]) in DigitMask.groupDigits(d, sizes) }
    if d.wholeMatch(of: #/1[5-9].*/#) != nil { return g([4, 4]) }
    if d.hasPrefix("02") { return g(d.count <= 9 ? [2, 3, 4] : [2, 4, 4]) }
    if d.hasPrefix("050") { return g(d.count <= 11 ? [4, 3, 4] : [4, 4, 4]) }
    if d.hasPrefix("010") { return g([3, 4, 4]) }
    if d.hasPrefix("0") { return g(d.count <= 10 ? [3, 3, 4] : [3, 4, 4]) }
    return d
  }

  /// 걸 수 있는 한국 전화번호인가 — 하이픈은 있어도 없어도 된다. mobileOnly 면 휴대폰(010 · 011 · 016~019)만 — 웹 `isValidKrPhone`
  public nonisolated static func isValid(_ s: String, mobileOnly: Bool = false) -> Bool {
    // 자르지 않고 본다 — 자리 수가 넘치면 틀린 번호다
    let d = allDigits(s)
    if d.wholeMatch(of: #/010\d{8}/#) != nil || d.wholeMatch(of: #/01[16-9]\d{7,8}/#) != nil { return true }
    if mobileOnly { return false }
    return d.wholeMatch(of: #/02\d{7,8}/#) != nil
      || d.wholeMatch(of: #/0(3[1-3]|4[1-4]|5[1-5]|6[1-4])\d{7,8}/#) != nil
      || d.wholeMatch(of: #/070\d{8}/#) != nil
      || d.wholeMatch(of: #/050\d{8,9}/#) != nil
      || d.wholeMatch(of: #/1[5-9]\d{6}/#) != nil
  }
}
