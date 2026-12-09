import SwiftUI

/// AI 가 만든 내용이라는 표시 — TBadge(soft) 와 THelpTip 을 묶은 것으로 새 색이 없다.
/// 표시는 내용과 같은 묶음 안(바로 앞 · 위)에 두어 읽기 프로그램도 내용과 함께 읽게 한다. 색만으로 알리지 않고 글자 「AI 생성」이 늘 있다.
public struct TAiLabel: View {
  /// inline: 글 · 제목 옆의 작은 표시 + 「?」 도움말 · block: 내용 맨 위의 머리 줄(설명을 글자로 보여 준다)
  public enum Variant: Sendable, CaseIterable {
    case inline, block
  }

  private let variant: Variant
  private let label: String?
  private let help: String?
  @Environment(\.tenseigo) private var ts

  /// `label` 은 표시 글자(기본 사전의 「AI 생성」), `help` 는 무엇을 AI 가 만들었는지 · 믿어도 되는지 한두 문장(기본 사전의 설명)
  public init(variant: Variant = .inline, label: String? = nil, help: String? = nil) {
    self.variant = variant
    self.label = label
    self.help = help
  }

  public var body: some View {
    let t = ts.messages.ui
    let text = label ?? t.aiLabel
    let explain = help ?? t.aiLabelHelp
    switch variant {
    case .inline:
      HStack(spacing: TenseigoSpace.s1) {
        TBadge(text, tone: .soft, icon: TIcon(.sparkles))
        THelpTip(label: TenseigoMessages.fill(t.helpOf, ["label": text])) {
          Text(explain)
        }
      }
    case .block:
      HStack(alignment: .top, spacing: TenseigoSpace.s2) {
        TBadge(text, tone: .soft, icon: TIcon(.sparkles))
        Text(explain)
          .tenseigoText(ts.type.caption)
          .foregroundStyle(ts.colors.textMuted)
          .fixedSize(horizontal: false, vertical: true)
          .frame(maxWidth: .infinity, alignment: .leading)
      }
      .padding(.bottom, TenseigoSpace.s3)
      .overlay(alignment: .bottom) { Rectangle().fill(ts.colors.border).frame(height: 1) }
      // 머리 줄은 한 덩이로 — 「AI 생성, 설명」 차례로 읽는다
      .accessibilityElement(children: .combine)
    }
  }
}
