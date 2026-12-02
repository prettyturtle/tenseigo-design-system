import Foundation
import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct LinkTests {
  @Test func safeURLKeepsOnlyWebAndMail() {
    #expect(TLink.safeURL("https://www.nhk.or.jp/")?.absoluteString == "https://www.nhk.or.jp/")
    #expect(TLink.safeURL("  http://example.com/a?b=1 ")?.absoluteString == "http://example.com/a?b=1")
    #expect(TLink.safeURL("MAILTO:help@example.com") != nil)
    #expect(TLink.safeURL("HTTPS://EXAMPLE.COM") != nil)
    // 웹 safeHref 처럼 javascript: · data: · 상대 주소 · 공백 낀 주소는 막는다
    #expect(TLink.safeURL("javascript:alert(1)") == nil)
    #expect(TLink.safeURL("data:text/html,hi") == nil)
    #expect(TLink.safeURL("/terms") == nil)
    #expect(TLink.safeURL("https://exa mple.com") == nil)
    #expect(TLink.safeURL("https://") == nil)
  }

  @MainActor @Test func inlineTextIsUnderlinedLinkAndExternalGetsArrow() {
    let inline = TLink("학습 안내", href: "#guide").attributed
    #expect(String(inline.characters) == "학습 안내")
    #expect(inline.runs.allSatisfy { $0.link == URL(string: "#guide") && $0.underlineStyle == .single })
    let external = TLink("NHK", href: "https://www.nhk.or.jp/", variant: .standalone, external: true).attributed
    #expect(String(external.characters).hasSuffix("\u{2197}"))
    // 혼자 서는 링크는 밑줄 없이
    #expect(external.runs.allSatisfy { $0.underlineStyle == nil })
  }
}

@Suite struct LinkWithoutAddress {
  /// 주소로 읽히지 않으면 링크 모양 없이 글자만
  @MainActor @Test func unreadableHrefIsPlainText() {
    let plain = TLink("도움말", href: "", external: true).attributed
    #expect(String(plain.characters) == "도움말")
    #expect(plain.runs.allSatisfy { $0.link == nil && $0.underlineStyle == nil })
  }
}
