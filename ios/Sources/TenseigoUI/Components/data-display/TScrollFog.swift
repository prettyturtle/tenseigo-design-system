import SwiftUI

/// 흐린 폭 — md space.8(기본) · lg space.12(칩처럼 안쪽 여백이 있는 칸은 md 면 흐림이 여백에만 걸려 잘린 것처럼 보여 글자까지 흐린다)
public enum TScrollFogFade: Sendable, CaseIterable {
  case md, lg
}

/// 가로로 넘치는 줄(칩 · 탭 여러 개)의 끝을 흐려 「더 있어요」를 알린다 — 더 볼 것이 있는 쪽만 `fade` 폭(기본 space.8)으로.
/// 너비 · 바깥 여백은 감싸는 쪽에 준다. 포커스 고리 자리로 안쪽 space.1 을 두고 바깥에서 같은 만큼 빼 두었다.
/// 흐림은 눈에만 보이는 신호다 — 읽기 프로그램은 줄의 모든 칸을 그대로 읽는다.
public struct TScrollFog<Content: View>: View {
  public typealias Fade = TScrollFogFade

  private let hideScrollbar: Bool
  let fade: Fade
  private let content: Content
  @State private var edges = ScrollFogEdges()

  /// `hideScrollbar` 는 스크롤 막대를 숨긴다(손가락으로만 미는 칩 줄). `fade` 는 흐린 폭
  public init(hideScrollbar: Bool = false, fade: Fade = .md, @ViewBuilder content: () -> Content) {
    self.hideScrollbar = hideScrollbar
    self.fade = fade
    self.content = content()
  }

  public var body: some View {
    ScrollView(.horizontal, showsIndicators: !hideScrollbar) {
      content.padding(TenseigoSpace.s1)
    }
    .onScrollGeometryChange(for: ScrollFogEdges.self) { g in
      Self.edges(offset: g.contentOffset.x, contentWidth: g.contentSize.width, containerWidth: g.containerSize.width)
    } action: { _, new in
      edges = new
    }
    .mask { FogMask(edges: edges, width: Self.fadeWidth(fade)) }
    .padding(-TenseigoSpace.s1)
  }

  /// 1pt 넘게 남았을 때만 그쪽을 흐린다(웹 fogEdges 와 같다)
  nonisolated static func edges(offset: CGFloat, contentWidth: CGFloat, containerWidth: CGFloat) -> ScrollFogEdges {
    ScrollFogEdges(start: offset > 1, end: contentWidth - containerWidth - offset > 1)
  }

  /// 흐린 폭(웹 FADE 와 같다)
  nonisolated static func fadeWidth(_ fade: Fade) -> CGFloat {
    switch fade {
    case .md: TenseigoSpace.s8
    case .lg: TenseigoSpace.s12
    }
  }
}

/// 어느 쪽 끝에 더 볼 것이 있나
struct ScrollFogEdges: Equatable {
  var start = false
  var end = false
}

/// 흐릴 쪽만 width 폭으로 투명해지는 가림 — 가운데는 그대로 보인다. 오른쪽에서 왼쪽으로 쓰는 화면에서는 HStack 이 뒤집혀 시작 쪽이 오른쪽이 된다
private struct FogMask: View {
  let edges: ScrollFogEdges
  let width: CGFloat

  var body: some View {
    // 가림은 알파만 본다 — 색은 의미 없다
    HStack(spacing: 0) {
      if edges.start { LinearGradient(colors: [.clear, .black], startPoint: .leading, endPoint: .trailing).frame(width: width) }
      Rectangle()
      if edges.end { LinearGradient(colors: [.black, .clear], startPoint: .leading, endPoint: .trailing).frame(width: width) }
    }
  }
}
