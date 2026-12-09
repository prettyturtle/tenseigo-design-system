import SwiftUI

/// 가나 카드(かるた) — 「글자 놀이」 에서 소리를 듣고 고르는 큰 가나 한 장. 칠 · 누름 · 흔들림 · 도장 · 진동은 TChoiceCard 와 같고,
/// 모양만 세로로 긴 카드(3 : 4)에 가나 하나를 가운데 크게 둔다. 폭은 부모 칸(보통 2열 격자)을 따른다
public struct TKanaCard: View {
  private let kana: String
  private let index: Int?
  private let state: TChoiceCardState
  private let label: String?
  private let readonly: Bool
  private let onSelect: (() -> Void)?
  @Environment(\.tenseigo) private var ts

  /// `label` 은 읽어 주는 이름의 앞부분(기본 「카드 n」) — 가나(일본어로 읽음)와 채점 결과는 늘 뒤에 붙는다. `readonly` 는 누를 수 없는 그림 카드(문제 카드)
  public init(kana: String, index: Int? = nil, state: TChoiceCardState = .idle, label: String? = nil, readonly: Bool = false, onSelect: (() -> Void)? = nil) {
    self.kana = kana
    self.index = index
    self.state = state
    self.label = label
    self.readonly = readonly
    self.onSelect = onSelect
  }

  public var body: some View {
    ChoiceShell(state: state, layout: .card, markAt: .corner, readonly: readonly, label: name, onSelect: onSelect) {
      Text(kana)
        .tenseigoText(Self.long(kana) ? ts.type.title : ts.type.display, family: .jp)
        .multilineTextAlignment(.center)
        .foregroundStyle(ts.colors.text)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .overlay(alignment: .topLeading) {
          if let index {
            // 웹 top-2 left-3 — 껍데기 안쪽 여백(s3) 기준이라 위만 s1 올린다
            Text(verbatim: "\(index)").tenseigoText(ts.type.caption, weight: .semibold).foregroundStyle(ts.colors.textMuted)
              .offset(y: -TenseigoSpace.s1)
          }
        }
    }
  }

  private var name: Text {
    let l = ts.messages.learn
    let prefix = label ?? index.map { TenseigoMessages.fill(l.cardIndex, ["n": $0]) } ?? ""
    let result: String? = state == .correct ? l.correct : state == .wrong ? l.wrong : nil
    return Text(prefix.isEmpty ? "" : "\(prefix), ") + Text(TRubyText.japanese(kana)) + Text(result.map { ", \($0)" } ?? "")
  }

  /// 가나 한두 박은 크게, 낱말 · 문장(다섯 글자 넘음)은 한 단계 작게 — 카드 안에서 낱말 가운데가 끊기지 않게
  nonisolated static func long(_ kana: String) -> Bool { kana.count > 5 }
}
