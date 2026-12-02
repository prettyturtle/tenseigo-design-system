import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct AvatarTests {
  @Test func initialsMatchTheWeb() {
    #expect(TAvatarRules.initials(of: "大地") == "大")
    #expect(TAvatarRules.initials(of: "다이치 선배") == "다")
    #expect(TAvatarRules.initials(of: "さくら") == "さ")
    #expect(TAvatarRules.initials(of: "daichi sato") == "DS")
    #expect(TAvatarRules.initials(of: "Mina Kim Lee") == "MK")
    #expect(TAvatarRules.initials(of: "Sakura") == "S")
    #expect(TAvatarRules.initials(of: "  ") == "")
    #expect(TAvatarRules.initials(of: "") == "")
  }

  @Test func cjkUsesScriptPropertiesLikeTheWebRegex() {
    #expect(TAvatarRules.isCJK("大") && TAvatarRules.isCJK("カ") && TAvatarRules.isCJK("사") && TAvatarRules.isCJK("々"))
    // 장음 기호 ー 는 웹 정규식에서도 Common 이라 아니다
    #expect(!TAvatarRules.isCJK("ー") && !TAvatarRules.isCJK("M") && !TAvatarRules.isCJK("+3"))
  }

  @Test func sizesComeFromAvatarTokens() {
    #expect(TAvatarSize.allCases.map(\.points) == [28, 44, 64, 96])
    #expect(TAvatarSize.allCases.map(\.points) == [TenseigoComponent.Avatar.sizeSm, TenseigoComponent.Avatar.sizeMd, TenseigoComponent.Avatar.sizeLg, TenseigoComponent.Avatar.sizeXl])
  }

  @Test func initialsTypePerSize() {
    #expect(TAvatarRules.initialsLook(.sm) == .init(style: \.caption, weight: .bold))
    #expect(TAvatarRules.initialsLook(.md) == .init(style: \.headline, weight: .bold))
    #expect(TAvatarRules.initialsLook(.lg) == .init(style: \.title, weight: nil))
    #expect(TAvatarRules.initialsLook(.xl) == .init(style: \.display, weight: nil))
  }

  @Test func toneAndAddress() {
    let c = TenseigoColors.resolve(.light, .summer, .app)
    #expect(TAvatarRules.background(tone: .accent, colors: c) == c.accentSoft)
    #expect(TAvatarRules.background(tone: .neutral, colors: c) == c.surface2)
    #expect(TAvatarRules.url("") == nil)
    #expect(TAvatarRules.url("https://example.com/a.png") != nil)
    // TImage 와 같은 주소 규칙 — https · data 만, data 는 길이 상한
    #expect(TAvatarRules.url("http://example.com/a.png") == nil)
    #expect(TAvatarRules.url("javascript:alert(1)") == nil)
    #expect(TAvatarRules.url("data:image/png;base64,AAAA") != nil)
    #expect(TAvatarRules.url("data:image/png;base64," + String(repeating: "A", count: TAvatarRules.maxDataLength)) == nil)
  }
}
