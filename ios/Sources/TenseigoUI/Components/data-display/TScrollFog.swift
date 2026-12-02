import SwiftUI

/// 가로로 넘치는 줄(칩 · 탭 여러 개)의 끝을 흐려 「더 있어요」를 알린다 — 더 볼 것이 있는 쪽만 space.8 폭으로.
/// 너비 · 바깥 여백은 감싸는 쪽에 준다. 포커스 고리 자리로 안쪽 space.1 을 두고 바깥에서 같은 만큼 빼 두었다.
/// 흐림은 눈에만 보이는 신호다 — 읽기 프로그램은 줄의 모든 칸을 그대로 읽는다.
public struct TScrollFog<Content: View>: View {
  private let hideScrollbar: Bool
  private let content: Content
  @State private var edges = ScrollFogEdges()

  /// `hideScrollbar` 는 스크롤 막대를 숨긴다(손가락으로만 미는 칩 줄)
  public init(hideScrollbar: Bool = false, @ViewBuilder content: () -> Content) {
    self.hideScrollbar = hideScrollbar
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
    .mask { FogMask(edges: edges) }
    .padding(-TenseigoSpace.s1)
  }

  /// 1pt 넘게 남았을 때만 그쪽을 흐린다(웹 fogEdges 와 같다)
  nonisolated static func edges(offset: CGFloat, contentWidth: CGFloat, containerWidth: CGFloat) -> ScrollFogEdges {
    ScrollFogEdges(start: offset > 1, end: contentWidth - containerWidth - offset > 1)
  }
}

/// 어느 쪽 끝에 더 볼 것이 있나
struct ScrollFogEdges: Equatable {
  var start = false
  var end = false
}

/// 흐릴 쪽만 space.8 폭으로 투명해지는 가림 — 가운데는 그대로 보인다. 오른쪽에서 왼쪽으로 쓰는 화면에서는 HStack 이 뒤집혀 시작 쪽이 오른쪽이 된다
private struct FogMask: View {
  let edges: ScrollFogEdges

  var body: some View {
    // 가림은 알파만 본다 — 색은 의미 없다
    HStack(spacing: 0) {
      if edges.start { LinearGradient(colors: [.clear, .black], startPoint: .leading, endPoint: .trailing).frame(width: TenseigoSpace.s8) }
      Rectangle()
      if edges.end { LinearGradient(colors: [.black, .clear], startPoint: .leading, endPoint: .trailing).frame(width: TenseigoSpace.s8) }
    }
  }
}
