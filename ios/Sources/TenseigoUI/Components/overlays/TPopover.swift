import CoreText
import SwiftUI

/// 떠 있는 패널(Popover · HelpTip · Menu)이 원하는 쪽 — 모자라면 뒤집힌다
public enum TPopoverPlacement: Sendable {
  case bottom, top
}

/// 떠 있는 패널을 앵커에 맞추는 쪽
public enum TPopoverAlign: Sendable {
  case start, center, end
}

/// 버튼 옆에 붙는 작은 패널 — 단어 뜻 · 짧은 설정처럼 그 자리 내용. 누르면 열리고 바깥 누름 · Esc 로 닫힌다. 화면을 막지 않는다.
/// 아이폰에서도 시트가 아니라 말풍선으로 열린다. 자리가 모자라면 시스템이 반대쪽으로 뒤집고 화면 안으로 당긴다.
/// 트리거는 `toggle` 을, 내용은 `close` 를 받는다. 열림을 앱이 들고 있으려면 `isPresented:` 를 준다.
public struct TPopover<Content: View, Trigger: View>: View {
  private let title: String?
  private let placement: TPopoverPlacement
  private let align: TPopoverAlign
  private let label: String?
  private let binding: Binding<Bool>?
  private let content: (_ close: @escaping () -> Void) -> Content
  private let trigger: (_ toggle: @escaping () -> Void) -> Trigger
  @State private var own = false

  /// `title` 은 패널 위 한 줄(읽어 주는 이름), 제목이 없으면 `label` 을 읽어 준다
  public init(
    title: String? = nil,
    placement: TPopoverPlacement = .bottom,
    align: TPopoverAlign = .center,
    label: String? = nil,
    isPresented: Binding<Bool>? = nil,
    @ViewBuilder content: @escaping (_ close: @escaping () -> Void) -> Content,
    @ViewBuilder trigger: @escaping (_ toggle: @escaping () -> Void) -> Trigger
  ) {
    self.title = title
    self.placement = placement
    self.align = align
    self.label = label
    binding = isPresented
    self.content = content
    self.trigger = trigger
  }

  public var body: some View {
    let open = binding ?? $own
    trigger { open.wrappedValue.toggle() }
      .popover(isPresented: open, attachmentAnchor: .point(Self.anchor(placement, align)), arrowEdge: Self.arrowEdge(placement)) {
        PopoverPanel(title: title, label: label) {
          content { open.wrappedValue = false }
        }
      }
  }

  /// 화살표가 붙는 패널의 가장자리 — 아래로 열면 패널 위쪽(.top), 위로 열면 패널 아래쪽(.bottom).
  /// 이름과 반대처럼 보이지만 iOS 27.1 시뮬레이터에서 실제로 열어 확인했다(.bottom 을 주면 앵커 위로 뜬다)
  nonisolated static func arrowEdge(_ placement: TPopoverPlacement) -> Edge {
    placement == .bottom ? .top : .bottom
  }

  /// 앵커 점 — 원하는 쪽 가장자리에서 맞추는 쪽으로
  nonisolated static func anchor(_ placement: TPopoverPlacement, _ align: TPopoverAlign) -> UnitPoint {
    switch (placement, align) {
    case (.bottom, .start): .bottomLeading
    case (.bottom, .center): .bottom
    case (.bottom, .end): .bottomTrailing
    case (.top, .start): .topLeading
    case (.top, .center): .top
    case (.top, .end): .topTrailing
    }
  }
}

/// 떠 있는 패널 — surfaceRaised · space.4 여백 · 최대 popover.maxWidth. 제목은 label, 내용은 기본으로 caption · textMuted
struct PopoverPanel<Content: View>: View {
  let title: String?
  let label: String?
  @ViewBuilder let content: Content
  @Environment(\.tenseigo) private var ts

  var body: some View {
    VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
      if let title {
        Text(title).tenseigoText(ts.type.label).foregroundStyle(ts.colors.text)
          .accessibilityAddTraits(.isHeader)
      }
      content
        .tenseigoDefaultFont(ts.type.caption)
        .foregroundStyle(ts.colors.textMuted)
    }
    .padding(TenseigoSpace.s4)
    .frame(maxWidth: TenseigoComponent.Popover.maxWidth, alignment: .leading)
    .fixedSize(horizontal: false, vertical: true)
    .presentationCompactAdaptation(.popover)
    .presentationBackground(ts.colors.surfaceRaised)
    .accessibilityElement(children: .contain)
    .accessibilityLabel(title ?? label ?? "")
  }
}

extension View {
  /// 묶음 안의 글에 토큰 글꼴(크기 · 굵기 · 큰 글자)만 기본으로 — 앱이 넘긴 내용처럼 Text 하나하나에 `.tenseigoText` 를 걸 수 없을 때.
  /// 행간 · 자간은 담기지 않으므로 부품이 직접 그리는 글에는 `.tenseigoText` 를 쓴다
  func tenseigoDefaultFont(_ style: TenseigoTextStyle) -> some View {
    modifier(DefaultFontModifier(style: style))
  }
}

private struct DefaultFontModifier: ViewModifier {
  let style: TenseigoTextStyle
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize

  func body(content: Content) -> some View {
    content.font(Font(TenseigoTextMetrics(style, family: .sans, dynamicTypeSize: dynamicTypeSize).font as CTFont))
  }
}
