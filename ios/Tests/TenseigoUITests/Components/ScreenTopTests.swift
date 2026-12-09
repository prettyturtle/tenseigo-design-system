import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct ScreenTopTests {
  @MainActor @Test func slotsAreOptional() {
    #expect(TScreenTop(title: "오늘의 일과") is TScreenTop<EmptyView, EmptyView>)
    #expect(TScreenTop(upper: "11월 27일", title: "오늘의 일과", art: { Text("印") }) is TScreenTop<Text, EmptyView>)
  }
}

@MainActor @Suite struct ScreenTopNarrow {
  /// 그려진 크기를 받아 두는 상자 — 화면이 그린 뒤에 읽는다
  final class Sizes {
    var art: CGSize = .zero
    var whole: CGSize = .zero
  }

  func render(width: CGFloat, size: DynamicTypeSize) -> Sizes {
    let box = Sizes()
    let view = TScreenTop(upper: "11월 27일 목요일", title: "오늘의 일과를 끝까지 해 봐요", lower: "남은 레슨 3개 · 복습 12문제") {
      Color.clear.frame(width: TenseigoSpace.s16, height: TenseigoSpace.s16)
        .onGeometryChange(for: CGSize.self) { $0.size } action: { box.art = $0 }
    }
    .onGeometryChange(for: CGSize.self) { $0.size } action: { box.whole = $0 }
    .frame(width: width)
    .fixedSize(horizontal: false, vertical: true)
    .environment(\.dynamicTypeSize, size)
    let host = UIHostingController(rootView: view.tenseigo())
    let window = UIWindow(frame: CGRect(x: 0, y: 0, width: width, height: 2000))
    window.rootViewController = host
    window.makeKeyAndVisible()
    host.view.layoutIfNeeded()
    RunLoop.main.run(until: Date().addingTimeInterval(0.2))
    window.isHidden = true
    return box
  }

  /// 320 폭 · 큰 글자에서도 그림은 제 크기 그대로, 글이 줄을 바꿔 칸이 높아진다
  @Test func artKeepsItsSizeAndTextWrapsAt320() {
    let wide = render(width: 1000, size: .large)
    let narrow = render(width: 320, size: .accessibility2)
    #expect(narrow.art == CGSize(width: TenseigoSpace.s16, height: TenseigoSpace.s16))
    #expect(wide.art == narrow.art)
    #expect(narrow.whole.width <= 320)
    #expect(narrow.whole.height > wide.whole.height)
  }
}
