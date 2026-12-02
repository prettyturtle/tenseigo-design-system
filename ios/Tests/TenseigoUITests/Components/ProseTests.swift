import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct Prose {
  typealias B = TProse.Block

  @Test func readsMarkdownBlocks() {
    let md = """
      # 서비스 이용약관
      이 약관은 **유료 구독**을
      정합니다.

      ## 제2조 구독과 해지
      1. 구독은 매달 갱신됩니다.
      2. 언제든 해지할 수 있습니다.
        - 해지해도 기간 끝까지 씁니다.

      > 결제 전에 꼭 읽어 주세요.

      ---
      ```
      let a = 1
      ```
      | 요금제 | 가격 |
      |---|--:|
      | 월간 | 9,900원 |
      """
    #expect(TProse.blocks(md) == [
      .heading(1, "서비스 이용약관"),
      .paragraph("이 약관은 **유료 구독**을 정합니다."),
      .heading(2, "제2조 구독과 해지"),
      .list([
        TProse.ListItem(depth: 0, marker: "1.", text: "구독은 매달 갱신됩니다."),
        TProse.ListItem(depth: 0, marker: "2.", text: "언제든 해지할 수 있습니다."),
        TProse.ListItem(depth: 1, marker: "•", text: "해지해도 기간 끝까지 씁니다."),
      ]),
      .quote("결제 전에 꼭 읽어 주세요."),
      .rule,
      .code("let a = 1"),
      .table(header: ["요금제", "가격"], rows: [["월간", "9,900원"]]),
    ])
  }

  @Test func notHeadingsOrListsWithoutTheSpace() {
    #expect(TProse.heading("#해시태그") == nil && TProse.heading("##### 다섯") == nil)
    #expect(TProse.heading("### 셋")! == (3, "셋"))
    #expect(TProse.listItem("-1도") == nil && TProse.listItem("2024.12.02") == nil)
  }

  @Test func spacingCollapsesLikeWebMargins() {
    // 제목 위 여백이 문단 아래 여백보다 크면 그것을 쓴다
    #expect(TProse.gap(after: .paragraph("a"), before: .heading(1, "b"), size: .md) == TenseigoSpace.s10)
    #expect(TProse.gap(after: .heading(2, "a"), before: .paragraph("b"), size: .md) == TenseigoSpace.s4)
    #expect(TProse.gap(after: .paragraph("a"), before: .paragraph("b"), size: .sm) == TenseigoSpace.s3)
    #expect(TProse.gap(after: .heading(3, "a"), before: .paragraph("b"), size: .sm) == TenseigoSpace.s3)
    #expect(TProse.gap(after: .paragraph("a"), before: .rule, size: .md) == TenseigoSpace.s8)
  }

  @Test func emphasisIsWeightNotItalic() {
    #expect(TProse.inlineWeight(.stronglyEmphasized) == .bold)
    #expect(TProse.inlineWeight(.emphasized) == .semibold)
    #expect(TProse.inlineWeight([.emphasized, .stronglyEmphasized]) == .bold)
    #expect(TProse.inlineWeight([]) == nil)
    #expect(TProse.headingLevel(1) == .h1 && TProse.headingLevel(9) == .h4)
  }

  /// 한 줄 길이는 글자 폭 기준 — 큰 글자에서는 그만큼 넓다
  @MainActor @Test func measureFollowsTheTextSize() {
    let body = TenseigoTypeScale.resolve(.app).body
    let normal = TProse.measureWidth(body, dynamicTypeSize: .large)
    #expect(normal > 400 && normal < 800)
    #expect(TProse.measureWidth(body, dynamicTypeSize: .accessibility2) > normal)
  }
}

@Suite struct ProseLinks {
  /// 글 속 링크는 http · https · mailto · 상대 주소만 — 나머지는 글자만 남긴다
  @Test(arguments: [
    ("https://tenseigo.app/terms", true), ("http://a.b", true), ("mailto:help@tenseigo.app", true), ("/terms#refund", true), ("privacy", true),
    ("/settings", true), ("#guide", true), ("terms", true), ("//evil.example/x", false), ("///evil.example/x", false), ("//user@evil.example", false),
    ("javascript:alert(1)", false), ("tel:0101234", false), ("file:///etc/passwd", false), ("myapp://pay?all=1", false), ("data:text/html,x", false),
  ])
  func linksAreFilteredByScheme(_ address: String, _ allowed: Bool) throws {
    let url = try #require(URL(string: address))
    #expect(TProse.allowsLink(url) == allowed)
  }
}
