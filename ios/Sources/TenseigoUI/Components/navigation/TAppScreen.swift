import SwiftUI

/// 앱 화면 틀 — 위 막대(TTopBar) · 굴러가는 본문 · 아래 칸(TBottomCTA · TTabBar). 위 · 아래 칸은 붙어 있고 본문이 그 사이로 굴러간다.
/// 안전 영역 · 키보드 피하기는 시스템(safeAreaInset)이 맡는다 — 위 막대는 상태 표시줄까지, 아래 칸은 홈 표시줄까지 제 바탕을 칠한다.
/// 넓은 화면에서 본문은 가운데 열(sheet.maxWidth). 본문이 밑으로 스크롤되면 top 의 TTopBar 에 아래 선이 나타난다.
/// `top` 을 주면 NavigationStack 의 시스템 막대를 숨긴다 — 뒤로 가기는 TTopBar 의 onBack 에서 `dismiss()` 로.
// hako-debt: 계약의 aside(넓은 화면 오른쪽 칸) · 휴대폰 가로 놓임 갈래가 아직 없다 — 패드 화면을 만들 때 horizontalSizeClass 로 본문 HStack 오른쪽 칸 · 좁으면 아래로 더한다
public struct TAppScreen<Top: View, Bottom: View, Content: View>: View {
  private let padded: Bool
  private let top: Top
  private let bottom: Bottom
  private let content: Content
  @State private var scrolled = false
  @Environment(\.tenseigo) private var ts

  /// `padded` 를 끄면 본문이 가장자리까지(목록 줄처럼) — 여백은 좌우 space.5 · 위 space.4 · 아래 space.8
  public init(
    padded: Bool = true,
    @ViewBuilder top: () -> Top = { EmptyView() },
    @ViewBuilder bottom: () -> Bottom = { EmptyView() },
    @ViewBuilder content: () -> Content
  ) {
    self.padded = padded
    self.top = top()
    self.bottom = bottom()
    self.content = content()
  }

  public var body: some View {
    ScrollView {
      content
        .padding(TAppScreenRules.contentInsets(padded: padded))
        .frame(maxWidth: TenseigoComponent.Sheet.maxWidth, alignment: .leading)
        .frame(maxWidth: .infinity)
    }
    // 본문을 끌어내리면 키보드도 따라 내려간다(iOS 관례)
    .scrollDismissesKeyboard(.interactively)
    .onScrollGeometryChange(for: Bool.self) { TAppScreenRules.isScrolled(offset: $0.contentOffset.y, topInset: $0.contentInsets.top) } action: { _, now in
      scrolled = now
    }
    .safeAreaInset(edge: .top, spacing: 0) {
      if Top.self != EmptyView.self { top.environment(\.tAppScreenScrolled, scrolled) }
    }
    .safeAreaInset(edge: .bottom, spacing: 0) {
      if Bottom.self != EmptyView.self { bottom }
    }
    .background(ts.colors.bg)
    .foregroundStyle(ts.colors.text)
    .toolbar(Top.self == EmptyView.self ? .automatic : .hidden, for: .navigationBar)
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
}
