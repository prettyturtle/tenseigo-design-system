import SwiftUI

/// 모바일 화면 아래에 붙는 큰 주요 버튼 칸 — 화면의 `.safeAreaInset(edge: .bottom) { TBottomCTA(...) }` 에 둔다.
/// 버튼은 폭을 꽉 채우고(lg), 버튼 하나 또는 주요 + 보조 둘을 나란히 · 위아래로 놓는다. 순서는 대화 상자와 같다 — 가로는 보조 왼쪽 · 주요 오른쪽, 폭이 모자라거나 세로면 주요가 위.
/// 입력 중에 단추를 누르면 키보드가 내려간다(`.tenseigo` 의 바깥 누름). 다음 칸으로 초점을 넘기는 「다음」 단추처럼 키보드를 남길 칸이면 `TBottomCTA(...).tenseigoKeepsKeyboard()`.
public struct TBottomCTA: View {
  /// 버튼 하나 — 글과 TButton 의 종류 · 로딩 · 꺼짐. 크기와 폭은 TBottomCTA 가 정한다
  public struct Action {
    let label: String
    let variant: TButton.Variant?
    let loading: Bool
    let disabled: Bool
    let action: () -> Void

    /// `variant` 를 비우면 주요는 primary, 보조는 secondary
    public init(_ label: String, variant: TButton.Variant? = nil, loading: Bool = false, disabled: Bool = false, action: @escaping () -> Void) {
      self.label = label
      self.variant = variant
      self.loading = loading
      self.disabled = disabled
      self.action = action
    }
  }

  /// row: 나란히(좁으면 주요가 위로) · column: 위아래(주요가 위)
  public enum Layout: Sendable, CaseIterable {
    case row, column
  }

  /// sticky · fixed: 화면 아래에 붙어 바탕 · 위쪽 그러데이션을 그린다(앱에서는 둘 다 `.safeAreaInset` 자리). static: 이미 붙어 있는 부모 안에 두어 바탕 없이
  public enum Position: Sendable, CaseIterable {
    case sticky, fixed, `static`
  }

  public enum HelperPlacement: Sendable, CaseIterable {
    case above, below
  }

  public enum Size: Sendable, CaseIterable {
    case md, lg
  }

  private let layout: Layout
  private let position: Position
  private let size: Size
  private let helper: String?
  private let helperPlacement: HelperPlacement
  private let aboveTabs: Bool
  private let fade: Bool
  private let primary: Action
  private let secondary: Action?
  @Environment(\.tenseigo) private var ts
  /// 칸 아래 안전 영역 — 키보드가 뜨면 키보드 높이까지 든다. 웹 max(space.5, 안전 영역) 을 맞추려고 잰다
  @State private var safeBottom: CGFloat = 0
  /// 키보드를 뺀 아래 안전 영역(홈 표시줄) — 위의 값보다 크게 차이 나면 키보드가 떠 있다
  @State private var homeBottom: CGFloat = 0

  /// `aboveTabs` 는 아래 탭 막대 바로 위에 둘 때 — 아래 여백을 space.3 으로 줄인다
  public init(
    layout: Layout = .row,
    position: Position = .sticky,
    size: Size = .lg,
    helper: String? = nil,
    helperPlacement: HelperPlacement = .above,
    aboveTabs: Bool = false,
    fade: Bool = true,
    primary: Action,
    secondary: Action? = nil
  ) {
    self.layout = layout
    self.position = position
    self.size = size
    self.helper = helper
    self.helperPlacement = helperPlacement
    self.aboveTabs = aboveTabs
    self.fade = fade
    self.primary = primary
    self.secondary = secondary
  }

  /// 칸 아래 여백 — 탭 위 · 키보드 위면 space.3, 아니면 안전 영역과 합쳐 space.5 가 되게(안전 영역이 더 크면 더하지 않는다).
  /// 키보드가 뜨면 안전 영역이 키보드 높이라 0 이 되어 단추가 키보드에 붙으므로, 홈 표시줄 영역(homeBottom)과 견줘 키보드를 가린다
  /// `homeBottom` 을 비우면 키보드가 없는 것으로 본다
  nonisolated static func bottomPadding(safeBottom: CGFloat, homeBottom: CGFloat? = nil, aboveTabs: Bool) -> CGFloat {
    if aboveTabs || keyboardUp(safeBottom: safeBottom, homeBottom: homeBottom ?? safeBottom) { return TenseigoSpace.s3 }
    return max(0, TenseigoSpace.s5 - safeBottom)
  }

  /// 안전 영역이 홈 표시줄보다 확연히(1pt 넘게) 크면 키보드가 떠 있다
  nonisolated static func keyboardUp(safeBottom: CGFloat, homeBottom: CGFloat) -> Bool {
    safeBottom > homeBottom + 1
  }

  public var body: some View {
    let backed = position != .static
    let keyboardUp = Self.keyboardUp(safeBottom: safeBottom, homeBottom: homeBottom)
    VStack(spacing: TenseigoSpace.s2) {
      if helperPlacement == .above { note }
      buttons
      if helperPlacement == .below { note }
    }
    .padding(.horizontal, TenseigoSpace.s5)
    .padding(.top, TenseigoSpace.s3)
    .padding(.bottom, backed ? Self.bottomPadding(safeBottom: safeBottom, homeBottom: homeBottom, aboveTabs: aboveTabs) : 0)
    // 키보드가 오르내리며 여백이 바뀔 때 — 동작 줄이기면 바로
    .animation(ts.reduceMotion ? nil : TenseigoEase.standard(TenseigoDuration.base), value: keyboardUp)
    .frame(maxWidth: TenseigoComponent.Sheet.maxWidth)
    .frame(maxWidth: .infinity)
    .background {
      if backed {
        ts.colors.bg
          .ignoresSafeArea(edges: .bottom)
          // 위쪽 가장자리를 바탕색으로 서서히 덮어 지나가는 내용이 칸에 잘려 보이지 않게
          .overlay(alignment: .top) {
            if fade {
              LinearGradient(colors: [ts.colors.bg.opacity(0), ts.colors.bg], startPoint: .top, endPoint: .bottom)
                .frame(height: TenseigoSpace.s6)
                .offset(y: -TenseigoSpace.s6)
                .allowsHitTesting(false)
            }
          }
      }
    }
    .onGeometryChange(for: CGFloat.self) { $0.safeAreaInsets.bottom } action: { safeBottom = $0 }
    // 키보드 영역을 무시한 빈 뷰의 안전 영역은 홈 표시줄만 — 시트 안에서도 그 시트의 아래 안전 영역
    .background {
      Color.clear
        .ignoresSafeArea(.keyboard)
        .onGeometryChange(for: CGFloat.self) { $0.safeAreaInsets.bottom } action: { homeBottom = $0 }
        .accessibilityHidden(true)
    }
  }

  @ViewBuilder private var note: some View {
    if let helper {
      Text(helper)
        .tenseigoText(ts.type.caption)
        .foregroundStyle(ts.colors.textMuted)
        .multilineTextAlignment(.center)
        .frame(maxWidth: .infinity)
    }
  }

  @ViewBuilder private var buttons: some View {
    if let secondary {
      switch layout {
      case .row:
        // 둘이 나란히 들어가면 보조 → 주요, 모자라면 주요가 위로
        ViewThatFits(in: .horizontal) {
          HStack(spacing: TenseigoSpace.s2) {
            button(secondary, fallback: .secondary)
            button(primary, fallback: .primary)
          }
          stack(secondary)
        }
      case .column:
        stack(secondary)
      }
    } else {
      button(primary, fallback: .primary)
    }
  }

  private func stack(_ secondary: Action) -> some View {
    VStack(spacing: TenseigoSpace.s2) {
      button(primary, fallback: .primary)
      button(secondary, fallback: .secondary)
    }
  }

  private func button(_ a: Action, fallback: TButton.Variant) -> some View {
    TButton(a.label, variant: a.variant ?? fallback, size: size == .lg ? .lg : .md, loading: a.loading, block: true, action: a.action)
      .disabled(a.disabled)
  }
}
