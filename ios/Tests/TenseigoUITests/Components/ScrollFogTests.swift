import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct ScrollFog {
  @Test func fogsOnlyTheSideWithMore() {
    // 넘치지 않음
    #expect(TScrollFog<EmptyView>.edges(offset: 0, contentWidth: 300, containerWidth: 300) == ScrollFogEdges(start: false, end: false))
    // 처음엔 끝 쪽, 밀면 양쪽, 끝까지 밀면 처음 쪽
    #expect(TScrollFog<EmptyView>.edges(offset: 0, contentWidth: 600, containerWidth: 300) == ScrollFogEdges(start: false, end: true))
    #expect(TScrollFog<EmptyView>.edges(offset: 120, contentWidth: 600, containerWidth: 300) == ScrollFogEdges(start: true, end: true))
    #expect(TScrollFog<EmptyView>.edges(offset: 300, contentWidth: 600, containerWidth: 300) == ScrollFogEdges(start: true, end: false))
    // 반 pt 차이는 끝으로 본다
    #expect(TScrollFog<EmptyView>.edges(offset: 0.5, contentWidth: 300.5, containerWidth: 299.5) == ScrollFogEdges(start: false, end: false))
  }

  /// 흐린 폭 — md space.8(기본, 전과 같음) · lg space.12(웹 FADE 와 같다)
  @MainActor @Test func fadeWidthFollowsTheToken() {
    #expect(TScrollFog<EmptyView>.fadeWidth(.md) == TenseigoSpace.s8)
    #expect(TScrollFog<EmptyView>.fadeWidth(.lg) == TenseigoSpace.s12)
    #expect(TScrollFog { EmptyView() }.fade == .md)
    #expect(TScrollFog(fade: .lg) { EmptyView() }.fade == .lg)
  }

  /// 실제로 그려 보면 — 포커스 고리 자리(안쪽 space.1)는 바깥에서 빼 두어 크기가 내용 그대로
  @MainActor @Test func keepsTheContentHeight() {
    let host = UIHostingController(rootView: TScrollFog { Color.red.frame(width: 100, height: 34) })
    #expect(host.sizeThatFits(in: CGSize(width: 300, height: 500)).height == 34)
    // 넓게 흐려도 자리는 같다
    let wide = UIHostingController(rootView: TScrollFog(fade: .lg) { Color.red.frame(width: 100, height: 34) })
    #expect(wide.sizeThatFits(in: CGSize(width: 300, height: 500)).height == 34)
  }
}
