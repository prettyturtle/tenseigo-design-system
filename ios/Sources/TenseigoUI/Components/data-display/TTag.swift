import SwiftUI

/// 분류 이름표(문형 · 계절 이벤트 · 배구부). 고르는 것은 TChip, 상태 숫자는 TBadge. `onRemove` 를 주면 뒤에 × 버튼이 붙는다.
/// 모든 색 조합이 글자 대비 4.5 이상(다크 × 4계절 검사). 정답 빨강(correct)은 도장 전용이라 태그 색에 없다.
public struct TTag: View {
  /// 색 — 회색 · 계절 포인트 · 성공 · 주의 · 위험 · 오답(차분한 회청색)
  public enum Tone: Sendable, CaseIterable {
    case neutral, accent, success, warning, danger, wrong
  }

  /// soft = 옅은 바탕 · outline = 선만
  public enum Variant: Sendable, CaseIterable {
    case soft, outline
  }

  /// 높이 sm 24 · md 32 — 최소 높이라 큰 글자에서는 알약이 함께 커진다
  public enum Size: Sendable, CaseIterable {
    case sm, md
  }

  private let text: String
  private let tone: Tone
  private let variant: Variant
  private let size: Size
  private let icon: TIcon?
  private let onRemove: (() -> Void)?
  private let removeLabel: String?
  var family: TenseigoFontFamily = .sans
  @Environment(\.tenseigo) private var ts

  /// `removeLabel` 을 비우면 「<이름> 지우기」(화면 언어 문구)
  public init(_ text: String, tone: Tone = .neutral, variant: Variant = .soft, size: Size = .md, icon: TIcon? = nil, onRemove: (() -> Void)? = nil, removeLabel: String? = nil) {
    self.text = text
    self.tone = tone
    self.variant = variant
    self.size = size
    self.icon = icon
    self.onRemove = onRemove
    self.removeLabel = removeLabel
  }

  public var body: some View {
    let m = Self.metrics(size: size, removable: onRemove != nil)
    let p = Self.palette(tone: tone, variant: variant, colors: ts.colors)
    HStack(spacing: TenseigoSpace.s1) {
      if let icon { icon.size(.sm) }
      Text(text)
        .tenseigoText(ts.type.caption, family: family, weight: .semibold)
        .lineLimit(1)
        .truncationMode(.tail)
      if let onRemove {
        Button(action: onRemove) {
          TIcon(.x, size: .sm)
            .frame(width: m.removeSide, height: m.removeSide)
            .contentShape(Circle())
        }
        .buttonStyle(TPressStyle(.icon, shape: Circle()))
        .tenseigoHitArea()
        .tenseigoFocusRing(cornerRadius: TenseigoRadius.full)
        .accessibilityLabel(removeLabel ?? Self.removeText(template: ts.messages.ui.removeTag, label: text))
      }
    }
    .padding(.leading, m.leading)
    .padding(.trailing, m.trailing)
    .frame(minHeight: m.height)
    .foregroundStyle(p.fg)
    .background { Capsule().fill(p.bg) }
    .overlay { Capsule().strokeBorder(p.ring, lineWidth: 1).allowsHitTesting(false) }
    .accessibilityElement(children: .contain)
  }

  /// 글자에 쓸 글꼴 묶음 — 일본어 태그는 `.jp`(TTagGroup 의 lang)
  func family(_ family: TenseigoFontFamily) -> TTag {
    var copy = self
    copy.family = family
    return copy
  }

  // MARK: - 화면과 테스트가 같이 쓰는 규칙

  struct Metrics: Equatable {
    let height: CGFloat
    let leading: CGFloat
    let trailing: CGFloat
    /// × 단추의 보이는 크기(누르는 영역은 44)
    let removeSide: CGFloat
  }

  /// 웹 h-6 · h-8, px-2 · px-3, 지울 수 있으면 오른쪽 pr-1, × 는 size-4 · size-5
  nonisolated static func metrics(size: Size, removable: Bool) -> Metrics {
    let padX = size == .sm ? TenseigoSpace.s2 : TenseigoSpace.s3
    return Metrics(
      height: size == .sm ? TenseigoSpace.s6 : TenseigoSpace.s8,
      leading: padX,
      trailing: removable ? TenseigoSpace.s1 : padX,
      removeSide: size == .sm ? TenseigoSpace.s4 : TenseigoSpace.s5
    )
  }

  struct Palette: Equatable {
    let bg: Color
    let fg: Color
    let ring: Color
  }

  /// 웹 lib/tones 의 pillSoft · pillOutline 과 같은 칠
  nonisolated static func palette(tone: Tone, variant: Variant, colors c: TenseigoColors) -> Palette {
    let (soft, strong, line): (Color, Color, Color) =
      switch tone {
      case .neutral: (c.surface2, c.textMuted, c.borderStrong)
      case .accent: (c.accentSoft, c.accentStrong, c.accent)
      case .success: (c.successSoft, c.success, c.success)
      case .warning: (c.warningSoft, c.warning, c.warning)
      case .danger: (c.dangerSoft, c.danger, c.danger)
      case .wrong: (c.wrongSoft, c.wrong, c.wrong)
      }
    return variant == .soft ? Palette(bg: soft, fg: strong, ring: .clear) : Palette(bg: .clear, fg: strong, ring: line)
  }

  /// × 의 읽어 주는 이름
  nonisolated static func removeText(template: String, label: String) -> String {
    TenseigoMessages.fill(template, ["label": label])
  }
}
