import SwiftUI

/// 밝은 화면 ↔ 어두운 화면 전환 — 앱 설정의 밝기를 바꾸는 버튼(앱이 그 값을 `.tenseigo(theme:)` 에 넘긴다).
/// 앱 설정이 시스템 설정(`.tenseigo(theme: nil)`)이면 `isDark` 는 지금 보이는 밝기(`ts.theme == .dark`)로 읽고, 누르면 그 반대로 고정한다 — 시스템 설정으로 돌아가는 것은 설정 화면의 세 값 고르기 몫이다.
/// 해가 돌며 사라지고 달이 돌며 나타난다(동작 줄이기에서는 겹쳐 사라지기만). 켜짐(다크 모드)은 선택됨으로 읽는다.
public struct TThemeToggle: View {
  @Binding private var isDark: Bool
  private let label: String?
  private let variant: TIconButton.Variant
  private let size: TIconButton.Size
  @Environment(\.tenseigo) private var ts

  /// `label` 은 읽어 주는 이름(기본 사전의 「다크 모드」)
  public init(isDark: Binding<Bool>, label: String? = nil, variant: TIconButton.Variant = .outline, size: TIconButton.Size = .md) {
    _isDark = isDark
    self.label = label
    self.variant = variant
    self.size = size
  }

  public var body: some View {
    let sun = Self.glyph(visible: !isDark, sign: -1, reduceMotion: ts.reduceMotion)
    let moon = Self.glyph(visible: isDark, sign: 1, reduceMotion: ts.reduceMotion)
    let iconSize: TIcon.Size = size == .sm ? .sm : size == .md ? .md : .lg
    TIconButton(label ?? ts.messages.ui.darkMode, variant: variant, size: size, action: { isDark.toggle() }) {
      ZStack {
        TIcon(.sun, size: iconSize).rotationEffect(.degrees(sun.rotation)).scaleEffect(sun.scale).opacity(sun.opacity)
        TIcon(.moon, size: iconSize).rotationEffect(.degrees(moon.rotation)).scaleEffect(moon.scale).opacity(moon.opacity)
      }
      .animation(ts.springs.snappy, value: isDark)
    }
    .accessibilityAddTraits(isDark ? [.isToggle, .isSelected] : .isToggle)
  }

  /// 해 · 달의 모양 — 사라지는 쪽은 90° 돌며 0.5배, 동작 줄이기면 투명도만
  struct Glyph: Equatable {
    var rotation: Double
    var scale: CGFloat
    var opacity: Double
  }

  /// `sign` 은 사라질 때 도는 쪽(해는 -90°, 달은 +90°)
  nonisolated static func glyph(visible: Bool, sign: Double, reduceMotion: Bool) -> Glyph {
    if visible || reduceMotion { return Glyph(rotation: 0, scale: 1, opacity: visible ? 1 : 0) }
    return Glyph(rotation: 90 * sign, scale: hiddenScale, opacity: 0)
  }

  nonisolated static let hiddenScale: CGFloat = 0.5 // tokens-only: 웹 ThemeToggle 의 scale-50(사라지는 아이콘 크기)
}
