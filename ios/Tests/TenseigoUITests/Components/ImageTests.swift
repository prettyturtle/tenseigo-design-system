import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct ImageTests {
  private struct Broken: Error {}

  @Test func ratioTakesNumbersAndNatural() {
    let wide: TImageRatio = 16.0 / 9.0
    #expect(wide == .fixed(16.0 / 9.0))
    let square: TImageRatio = 1
    #expect(square == .fixed(1))
    #expect(TImageRules.aspect(wide) == CGFloat(16.0 / 9.0))
    // 비율을 모르면 받기 전 자리는 1/1
    #expect(TImageRules.aspect(.natural) == 1)
    #expect(TImageRules.aspect(.fixed(0)) == 1)
  }

  @Test func phasesMapToStatus() {
    #expect(TImageRules.status(.empty) == .loading)
    #expect(TImageRules.status(.failure(Broken())) == .error)
    #expect(TImageRules.status(.success(Image(systemName: "photo"))) == .loaded)
    // 빠른 스크롤로 취소된 받기는 실패가 아니라 받는 중
    #expect(TImageRules.status(.failure(URLError(.cancelled))) == .loading)
    #expect(TImageRules.isCancelled(.failure(URLError(.cancelled))))
    #expect(!TImageRules.isCancelled(.failure(URLError(.notConnectedToInternet))))
    #expect(TImageRules.status(.failure(URLError(.notConnectedToInternet))) == .error)
  }

  @Test func emptyAddressFailsRightAway() {
    #expect(TImageRules.url("") == nil)
    #expect(TImageRules.url("https://example.com/a.png")?.host() == "example.com")
  }

  /// https · data 주소만 받는다
  @Test(arguments: [
    ("https://cdn.tenseigo.app/a.png", true), ("HTTPS://cdn.tenseigo.app/a.png", true), ("data:image/png;base64,AAAA", true),
    ("http://example.com/a.png", false), ("file:///etc/passwd", false), ("javascript:alert(1)", false), ("a.png", false), ("", false),
  ])
  func onlyHttpsAndDataAddresses(_ src: String, _ allowed: Bool) {
    #expect((TImageRules.url(src) != nil) == allowed)
  }

  @Test func readsAltOrTheFailureText() {
    let failed = TenseigoMessages.builtin(.ko).ui.imageFailed
    #expect(TImageRules.accessibilityLabel(status: .loaded, alt: "교실 배경", failedTemplate: failed) == "교실 배경")
    #expect(TImageRules.accessibilityLabel(status: .loading, alt: "교실 배경", failedTemplate: failed) == "교실 배경")
    #expect(TImageRules.accessibilityLabel(status: .error, alt: "교실 배경", failedTemplate: failed) == "교실 배경 (이미지를 불러오지 못했어요)")
    // 꾸밈 그림은 읽지 않는다
    #expect(TImageRules.accessibilityLabel(status: .error, alt: "", failedTemplate: failed) == nil)
  }

  @Test func pressLabelDefaultsToOpenText() {
    #expect(TenseigoMessages.fill(TenseigoMessages.builtin(.ko).ui.imageOpen, ["alt": "사쿠라"]) == "사쿠라 크게 보기")
  }

  @Test func radiusComesFromTokens() {
    #expect(TImageRadius.allCases.map(\.points) == [0, TenseigoRadius.sm, TenseigoRadius.md, TenseigoRadius.lg, TenseigoRadius.xl, TenseigoRadius.full])
  }

  @MainActor @Test func trailingClosureIsFallbackWhenItBuildsAView() {
    var opened = 0
    #expect(!TImage(src: "", alt: "a") { Text("배경 없음").tenseigoText(TenseigoTypeScale.resolve(.app).caption) }.isPressable)
    #expect(TImage(src: "", alt: "a") { opened = 1 }.isPressable)
    #expect(TImage(src: "", alt: "a", overlay: { Text("+3") }) { opened += 1 }.isPressable)
    #expect(TImage(src: "", alt: "a") { opened = 2 } fallback: { Text("없음") }.isPressable)
    #expect(!TImage(src: "", alt: "a").isPressable)
    // 뒤 클로저는 실패 내용 칸으로 — 앞의 overlay 칸에 들어가지 않는다
    #expect(TImage(src: "", alt: "a") { Text("배경 없음") } is TImage<EmptyView, Text>)
    #expect(TImage(src: "", alt: "a", overlay: { Text("+3") }) { Text("없음") } is TImage<Text, Text>)
    #expect(TImage(src: "", alt: "a") { opened = 1 } is TImage<EmptyView, EmptyView>)
    #expect(opened == 0)
  }
}
