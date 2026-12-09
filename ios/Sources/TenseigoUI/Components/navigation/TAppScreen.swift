import SwiftUI

/// 앱 화면 틀 — 위 막대(TTopBar) · 굴러가는 본문 · 아래 칸(TBottomCTA · TTabBar). 위 · 아래 칸은 붙어 있고 본문이 그 사이로 굴러간다.
/// 안전 영역 · 키보드 피하기는 시스템(safeAreaInset)이 맡는다 — 위 막대는 상태 표시줄까지, 아래 칸은 홈 표시줄까지 제 바탕을 칠한다.
/// 넓은 화면에서 본문은 가운데 열(sheet.maxWidth). 본문이 밑으로 스크롤되면 top 의 TTopBar 에 아래 선이 나타난다.
/// 휴대폰 가로(높이 480 미만 · 폭이 높이의 1.5배 이상)면 위 · 아래 칸도 본문과 함께 흘러간다(DESIGN.md 6장 「가로 화면」).
/// `aside` 는 옆 패널 — 틀 폭이 breakpoint.lg 이상이면 본문 오른쪽 칸(popover.maxWidth)에 붙어 따라오고, 좁으면 본문 아래.
/// `top` 을 주면 NavigationStack 의 시스템 막대를 숨긴다 — 뒤로 가기는 TTopBar 의 onBack 에서 `dismiss()` 로.
/// NavigationSplitView 의 detail 에 놓고 top 을 주면 시스템 막대와 함께 사이드바 여닫기 단추도 숨는다 — 앱이 TTopBar 의 leading 에 여닫는 단추를 둔다.
/// 본문을 끌어내리면 키보드도 따라 내려간다(.interactively). 본문 안에 따로 굴러가는 목록이 있으면 그 목록에 `.scrollDismissesKeyboard(.never)` 를 건다.
public struct TAppScreen<Top: View, Bottom: View, Aside: View, Content: View>: View {
  private let padded: Bool
  private let top: Top
  private let bottom: Bottom
  private let aside: Aside
  private let content: Content
  @State private var scrolled = false
  @State private var size = CGSize.zero
  @State private var topHeight: CGFloat = 0
  @State private var bottomHeight: CGFloat = 0
  @State private var flow = TAppScreenRules.Flow()
  @State private var asideBox = TAppScreenRules.AsideBox()
  @Environment(\.tenseigo) private var ts

  /// `padded` 를 끄면 본문이 가장자리까지(목록 줄처럼) — 여백은 좌우 space.5 · 위 space.4 · 아래 space.8
  public init(
    padded: Bool = true,
    @ViewBuilder top: () -> Top = { EmptyView() },
    @ViewBuilder bottom: () -> Bottom = { EmptyView() },
    @ViewBuilder aside: () -> Aside = { EmptyView() },
    @ViewBuilder content: () -> Content
  ) {
    self.padded = padded
    self.top = top()
    self.bottom = bottom()
    self.aside = aside()
    self.content = content()
  }

  private var hasTop: Bool { Top.self != EmptyView.self }
  private var hasBottom: Bool { Bottom.self != EmptyView.self }
  private var hasAside: Bool { Aside.self != EmptyView.self }

  public var body: some View {
    let landscape = TAppScreenRules.phoneLandscape(width: size.width, height: size.height)
    let wide = TAppScreenRules.wide(width: size.width)
    ScrollView {
      Group {
        if hasAside { withAside(wide: wide) } else { content.padding(TAppScreenRules.contentInsets(padded: padded)) }
      }
      .frame(maxWidth: hasAside && wide ? TenseigoBreakpoint.lg : TenseigoComponent.Sheet.maxWidth, alignment: .leading)
      .frame(maxWidth: .infinity)
    }
    // 휴대폰 가로 — 위 · 아래 칸이 안전 영역을 차지하지 않으니 굴림 칸 앞뒤에 칸 높이만큼 자리를 둔다.
    // contentMargins 가 아닌 까닭: 본문 안 굴림 칸(가로 탭 줄 · 표)까지 물려받는다
    // hako-debt: 가로에서 입력칸에 초점이 가면 시스템이 이 자리(막대 높이)를 피해 굴린다 — 막대가 밀려 나간 뒤에도 그만큼 덜 보인다. 문제되면 초점 칸을 직접 scrollTo 로
    .safeAreaPadding(.top, landscape ? topHeight : 0)
    .safeAreaPadding(.bottom, landscape ? bottomHeight : 0)
    // 본문을 끌어내리면 키보드도 따라 내려간다(iOS 관례)
    .scrollDismissesKeyboard(.interactively)
    .onScrollGeometryChange(for: Bool.self) { TAppScreenRules.isScrolled(offset: $0.contentOffset.y, topInset: $0.contentInsets.top) } action: { _, now in
      scrolled = now
    }
    // 가로 · 옆 패널이 없으면 값이 늘 0 이라 굴릴 때마다 다시 그리지 않는다
    .onScrollGeometryChange(for: TAppScreenRules.Flow.self) { geo in
      TAppScreenRules.flow(
        landscape: landscape, offset: geo.contentOffset.y, insets: geo.contentInsets, content: geo.contentSize.height, container: geo.containerSize.height,
        top: topHeight, bottom: bottomHeight, aside: hasAside && wide ? asideBox : nil,
        asideStart: TAppScreenRules.contentInsets(padded: padded).top + (landscape ? topHeight : 0))
    } action: { _, now in
      flow = now
    }
    .safeAreaInset(edge: .top, spacing: 0) {
      if hasTop {
        top.environment(\.tAppScreenScrolled, scrolled)
          .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { topHeight = $0 }
          .offset(y: landscape ? -flow.topLift : 0)
          // 가로면 막대는 그대로 그리되 안전 영역은 차지하지 않는다 — 크기 등급이 아니라 값으로 바꿔 막대 상태가 그대로 남는다
          .fixedSize(horizontal: false, vertical: landscape)
          .frame(height: landscape ? 0 : nil, alignment: .top)
      }
    }
    .safeAreaInset(edge: .bottom, spacing: 0) {
      if hasBottom {
        bottom
          .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { bottomHeight = $0 }
          .offset(y: landscape ? flow.bottomDrop : 0)
          .fixedSize(horizontal: false, vertical: landscape)
          .frame(height: landscape ? 0 : nil, alignment: .bottom)
      }
    }
    .background(ts.colors.bg)
    .foregroundStyle(ts.colors.text)
    .toolbar(hasTop ? .hidden : .automatic, for: .navigationBar)
    .onGeometryChange(for: CGSize.self) { $0.size } action: { size = $0 }
  }

  /// 옆 패널이 있는 본문 — 넓으면 두 칸(오른쪽 칸은 따라온다), 좁으면 본문 아래. 배치만 바꿔(AnyLayout) 본문 · 패널 상태가 그대로 남는다
  private func withAside(wide: Bool) -> some View {
    let layout = wide ? AnyLayout(HStackLayout(alignment: .top, spacing: TenseigoSpace.s8)) : AnyLayout(VStackLayout(alignment: .leading, spacing: TenseigoSpace.s6))
    return layout {
      VStack(alignment: .leading, spacing: 0) { content }
        .frame(maxWidth: .infinity, alignment: .leading)
      VStack(alignment: .leading, spacing: TenseigoSpace.s4) { aside }
        .frame(maxWidth: wide ? TenseigoComponent.Popover.maxWidth : .infinity, alignment: .leading)
        .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { asideBox.height = $0 }
        .offset(y: wide ? flow.asideLift : 0)
    }
    .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { asideBox.row = $0 }
    .padding(TAppScreenRules.contentInsets(padded: padded))
  }
}

/// 화면과 테스트가 같이 쓰는 규칙
enum TAppScreenRules {
  static func contentInsets(padded: Bool) -> EdgeInsets {
    padded ? EdgeInsets(top: TenseigoSpace.s4, leading: TenseigoSpace.s5, bottom: TenseigoSpace.s8, trailing: TenseigoSpace.s5) : EdgeInsets()
  }

  /// 본문 맨 위가 막대 밑으로 들어갔는가 — 끌어 내려 튕긴(음수) 자리는 맨 위로 본다
  static func isScrolled(offset: CGFloat, topInset: CGFloat) -> Bool {
    offset + topInset > 0
  }

  /// 휴대폰 가로 — 높이 480 미만이고 폭이 높이의 1.5배 이상(웹 phoneLandscape 와 같다). 높이만 보면 세로 화면에 키보드가 열려도 가로로 잘못 본다
  nonisolated static func phoneLandscape(width: CGFloat, height: CGFloat) -> Bool {
    height > 0 && height < 480 && width >= height * 1.5 // tokens-only: DESIGN.md 6장 「가로 화면」 기준(웹 phoneLandscape 와 같은 값)
  }

  /// 옆 패널이 오른쪽 칸으로 서는 폭 — 틀 폭 breakpoint.lg 이상(웹 lg:)
  nonisolated static func wide(width: CGFloat) -> Bool {
    width >= TenseigoBreakpoint.lg
  }

  /// 옆 패널을 따라오게 할 때 쓰는 잰 값 — 두 칸 줄 높이 · 패널 높이
  struct AsideBox: Equatable {
    var row: CGFloat = 0
    var height: CGFloat = 0
  }

  /// 굴림에 따라 옮길 거리 — 가로면 위 막대가 굴린 만큼 올라가고 아래 칸은 본문 끝에 닿을 때까지 밑에 있다. 옆 패널은 위 막대 아래 space.6 에 멈춰 따라온다
  struct Flow: Equatable {
    var topLift: CGFloat = 0
    var bottomDrop: CGFloat = 0
    var asideLift: CGFloat = 0
  }

  /// `insets` 는 굴림 칸의 안쪽 여백(안전 영역 + 붙은 칸), `content` 는 본문 높이, `container` 는 굴림 칸 높이, `asideStart` 는 본문 안에서 옆 패널이 시작하는 자리
  nonisolated static func flow(
    landscape: Bool, offset: CGFloat, insets: EdgeInsets, content: CGFloat, container: CGFloat, top: CGFloat, bottom: CGFloat, aside: AsideBox?, asideStart: CGFloat = 0
  ) -> Flow {
    var f = Flow()
    let scrolled = offset + insets.top
    if landscape {
      // 다 올라가면 값이 멈춰 더 그리지 않는다
      f.topLift = min(max(0, scrolled), top + insets.top)
      let remaining = content + insets.bottom - (offset + container)
      f.bottomDrop = min(max(0, remaining), bottom + insets.bottom)
    }
    if let aside {
      // 웹 sticky top = 붙은 위 막대 아래 space.6 — 두 칸 줄 바닥을 넘지 않는다
      let lift = scrolled - asideStart + TenseigoSpace.s6
      f.asideLift = min(max(0, lift), max(0, aside.row - aside.height))
    }
    return f
  }
}
