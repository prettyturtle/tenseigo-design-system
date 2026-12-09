import SwiftUI

/// 결과 화면 · 구역 — 끝냈다 · 불러오지 못했다 · 없는 페이지 · 볼 수 없다 · 모두 끝냈다를 그림 · 제목 · 설명 · 다음 할 일 버튼으로 말한다.
/// TEmptyState 그대로(같은 폭 · 간격 · 글자 · 동그라미)이고, 종류별 동그라미 색 · 아이콘 · 기본 문구만 정한다. 버튼은 주요가 위, 보조가 아래.
/// 화면이 결과로 바뀌면 부르는 쪽이 초점을 제목이나 주요 버튼으로 옮긴다(`.accessibilityFocused`).
public struct TResult: View {
  /// success 끝냄 · error 불러오지 못함 · notFound 없는 페이지 · forbidden 볼 수 없음 · emptyDone 할 일을 모두 끝냄
  public enum Variant: Sendable, CaseIterable {
    case success, error, notFound, forbidden, emptyDone
  }

  /// 다음 할 일 버튼 하나
  public struct Action {
    let label: String
    let loading: Bool
    let perform: () -> Void

    public init(_ label: String, loading: Bool = false, action: @escaping () -> Void) {
      self.label = label
      self.loading = loading
      perform = action
    }
  }

  private let variant: Variant
  private let icon: TIcon?
  private let art: AnyView?
  private let title: String?
  private let description: String?
  private let primary: Action?
  private let secondary: Action?
  private let headingLevel: Int
  private let size: TEmptyState.Size
  @Environment(\.tenseigo) private var ts

  /// `title` 을 주지 않으면 종류별 기본 제목과 기본 설명(error · notFound · forbidden)이 함께 나온다 — 제목을 직접 주면 기본 설명은 붙지 않는다.
  /// `icon` 은 동그라미 안 아이콘을 바꾼다. `headingLevel` 은 화면 전체 결과면 1, 화면 안 한 구역이면 2(기본)나 3
  public init(variant: Variant = .success, icon: TIcon? = nil, title: String? = nil, description: String? = nil, primary: Action? = nil, secondary: Action? = nil, headingLevel: Int = 2, size: TEmptyState.Size = .md) {
    self.init(variant: variant, icon: icon, art: nil, title: title, description: description, primary: primary, secondary: secondary, headingLevel: headingLevel, size: size)
  }

  /// 아이콘 대신 그림 자리(도장 · 캐릭터 그림)
  public init(variant: Variant = .success, @ViewBuilder art: () -> some View, title: String? = nil, description: String? = nil, primary: Action? = nil, secondary: Action? = nil, headingLevel: Int = 2, size: TEmptyState.Size = .md) {
    self.init(variant: variant, icon: nil, art: AnyView(art()), title: title, description: description, primary: primary, secondary: secondary, headingLevel: headingLevel, size: size)
  }

  private init(variant: Variant, icon: TIcon?, art: AnyView?, title: String?, description: String?, primary: Action?, secondary: Action?, headingLevel: Int, size: TEmptyState.Size) {
    self.variant = variant
    self.icon = icon
    self.art = art
    self.title = title
    self.description = description
    self.primary = primary
    self.secondary = secondary
    self.headingLevel = headingLevel
    self.size = size
  }

  public var body: some View {
    let look = Self.look(variant)
    let text = Self.texts(variant, title: title, description: description, ui: ts.messages.ui)
    let buttons: AnyView? =
      primary == nil && secondary == nil
      ? nil
      : AnyView(
        // 세로 묶음 — 폭은 가장 넓은 버튼에 맞춘다(웹 ButtonGroup vertical)
        TButtonGroup(orientation: .vertical) {
          if let primary { button(primary, variant: .primary) }
          if let secondary { button(secondary, variant: .secondary) }
        }
      )
    TEmptyState(icon: icon ?? look.icon, title: text.title, description: text.description, size: size, tone: look.tone, headingLevel: headingLevel, art: art, action: buttons)
  }

  private func button(_ a: Action, variant: TButton.Variant) -> some View {
    TButton(a.label, variant: variant, size: size == .sm ? .sm : .md, loading: a.loading, action: a.perform)
  }

  /// 종류별 아이콘 · 동그라미 색 — 웹 Result 의 looks
  nonisolated static func look(_ variant: Variant) -> (icon: TIcon, tone: TEmptyState.Tone) {
    switch variant {
    case .success: (TIcon(.circleCheck), .success)
    case .error: (TIcon(.circleAlert), .danger)
    case .notFound: (TIcon(.searchX), .neutral)
    case .forbidden: (TIcon(.lock), .neutral)
    case .emptyDone: (TIcon(.partyPopper), .accent)
    }
  }

  /// 제목 · 설명 — 제목을 주지 않으면 종류별 기본 제목과 기본 설명, 제목을 주면 준 설명만(웹 Result 와 같다)
  nonisolated static func texts(_ variant: Variant, title: String?, description: String?, ui: TenseigoMessages.UI) -> (title: String, description: String?) {
    let fallback: (String, String?) =
      switch variant {
      case .success: (ui.resultSuccess, nil)
      case .error: (ui.resultError, ui.resultErrorDescription)
      case .notFound: (ui.resultNotFound, ui.resultNotFoundDescription)
      case .forbidden: (ui.resultForbidden, ui.resultForbiddenDescription)
      case .emptyDone: (ui.resultEmptyDone, nil)
      }
    return (title ?? fallback.0, description ?? (title == nil ? fallback.1 : nil))
  }
}
