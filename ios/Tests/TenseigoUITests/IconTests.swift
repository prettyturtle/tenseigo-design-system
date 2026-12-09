import SwiftUI
import Testing
@testable import TenseigoUI

// 메뉴 · 탭 항목처럼 아이콘을 데이터로 — 메인 액터 밖(전역 상수)에서 만들고 읽을 수 있어야 한다(컴파일이 곧 검사)
private let menuIcons: [TIcon] = [.home, TIcon(.gift, size: .lg).label("선물"), TIcon.heart.size(16)]
private let menuNames: [TIcon.Name] = menuIcons.map(\.name)

@Suite struct Icons {
  @Test func iconsAreUsableAsPlainData() {
    #expect(menuNames == [.house, .gift, .heart])
    #expect(Set(menuIcons).count == 3)
  }

  @Test func everyIconResolvesToAPathInsideTheGrid() {
    #expect(TIcon.Name.allCases.count > 1500)
    #expect(Set(TIconGlyph.raw.keys) == Set(TIcon.Name.allCases.map(\.rawValue)), "lucide.json 과 TIcon.Name 이 어긋남")
    var bad: [String] = []
    for name in TIcon.Name.allCases {
      let glyph = TIconGlyph.of(name)
      guard !glyph.stroke.isEmpty else {
        bad.append("\(name.rawValue): 경로 없음")
        continue
      }
      // 24 격자 안 — 둥근 선 끝이 조금 넘는 것까지
      let box = glyph.stroke.boundingRect
      if box.minX < -1 || box.minY < -1 || box.maxX > 25 || box.maxY > 25 { bad.append("\(name.rawValue): \(box)") }
    }
    #expect(bad.isEmpty, "\(bad.prefix(10))")
  }

  @Test func filledDotsAreKeptSeparately() {
    #expect(!TIconGlyph.of(.chartScatter).fill.isEmpty)
    #expect(TIconGlyph.of(.heart).fill.isEmpty)
  }

  @Test func aliasesPointToTheSameIcon() {
    #expect(TIcon.home.name == .house)
    #expect(TIcon.heart.name == .heart)
    // lucide 1.x 에서 trash-2 는 trash 의 별칭이 됐다 — 웹 Trash2 와 같은 그림
    #expect(TIcon.trash2.name == .trash)
  }

  @Test func parserReadsOnlyTheNormalizedCommands() {
    #expect(TIconGlyph.parse("M1 2L3 4L9 10Z")?.boundingRect == CGRect(x: 1, y: 2, width: 8, height: 8))
    #expect(TIconGlyph.parse("M0 0C0 4 4 4 4 0Q2 -2 0 0Z") != nil)
    #expect(TIconGlyph.parse("M-1.5 .5L2 2")?.boundingRect.minX == -1.5)
    #expect(TIconGlyph.parse("A1 1 0 0 1 2 2") == nil)
    #expect(TIconGlyph.parse("M1") == nil)
  }

  @Test func sizesFollowTheTokensAndAcceptPixelLiterals() {
    #expect(TIcon.Size.sm.points == TenseigoIcon.sizeSm && TIcon.Size.lg.points == TenseigoIcon.sizeLg)
    let sizes: [TIcon.Size] = [16, 20, 24]
    #expect(sizes == [.sm, .md, .lg])
    #expect(TIcon.heart.size(16) == TIcon(.heart, size: .sm))
    #expect(TIcon.heart.label("좋아요") == TIcon(.heart, label: "좋아요"))
  }

  /// 실제로 그려 보면 칸 크기가 토큰 크기다
  @MainActor @Test func renderedFrameIsTheTokenSize() {
    for size in [TIcon.Size.sm, .md, .lg] {
      let fit = UIHostingController(rootView: TIcon(.heart, size: size)).sizeThatFits(in: CGSize(width: 100, height: 100))
      #expect(fit == CGSize(width: size.points, height: size.points))
    }
  }
}
