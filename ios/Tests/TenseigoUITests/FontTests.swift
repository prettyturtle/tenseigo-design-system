import CoreText
import CryptoKit
import SwiftUI
import Testing
import UIKit
@testable import TenseigoUI

@Suite struct Fonts {
  private let wght = 0x7767_6874

  @Test func packagedFontsRegister() {
    TenseigoFonts.register()
    TenseigoFonts.register()
    for family in [TenseigoFontFamily.sans, .jp] {
      #expect(!UIFont.fontNames(forFamilyName: family.names[0]).isEmpty, "\(family.names[0]) 가 등록되지 않음")
    }
  }

  /// 번들의 글꼴이 ios/FONTS.md 에 적은 원본 그대로인지 — 바이너리 교체가 diff 에 보이지 않으므로 해시를 코드에 둔다
  @Test func bundledFontsMatchRecordedHashes() throws {
    let expected = [
      "PretendardVariable.ttf": "3090ccde0442bb347aa7685d9ba8b17436a60682df6e8f92a9a670de14056e22",
      "NotoSansJP-Variable.ttf": "c2f3b4d463500a2ddcd3849cded1fceeb9fd6d1c32e6cbecd568453ba50fc68f",
    ]
    let folder = try #require(TenseigoFonts.folder)
    let files = try FileManager.default.contentsOfDirectory(atPath: folder.path).filter { $0.hasSuffix(".ttf") }.sorted()
    #expect(files == expected.keys.sorted())
    for (name, hash) in expected {
      let data = try Data(contentsOf: folder.appendingPathComponent(name))
      #expect(SHA256.hash(data: data).map { String(format: "%02x", $0) }.joined() == hash, "\(name)")
    }
    for license in ["OFL-Pretendard.txt", "OFL-NotoSansJP.txt"] {
      #expect(FileManager.default.fileExists(atPath: folder.appendingPathComponent(license).path), "\(license) 가 앱에 실리지 않음")
    }
  }

  @Test func weightsRoundTripTheGeneratorTable() {
    let weights: [Font.Weight] = [.ultraLight, .thin, .light, .regular, .medium, .semibold, .bold, .heavy, .black]
    #expect(weights.map(\.tenseigoValue) == [100, 200, 300, 400, 500, 600, 700, 800, 900])
  }

  @Test(arguments: [TenseigoFontFamily.sans, .jp])
  func familyFontUsesOurFileAtTheTokenWeight(_ family: TenseigoFontFamily) {
    let font = TenseigoTextMetrics.font(family: family, size: 17, weight: 700)
    #expect(font.familyName == family.names[0])
    let variation = CTFontCopyVariation(font as CTFont) as? [Int: Double]
    #expect(variation?[wght] == 700)
  }

  /// 섞인 글을 우리 글꼴로 — 한국어 글의 한자는 Noto Sans JP, 일본어 글의 한글은 Pretendard 로 잇는다
  @Test func mixedScriptsCascadeToTheOtherFamily() {
    func lastRun(_ text: String, _ family: TenseigoFontFamily) -> CTFont {
      let font = TenseigoTextMetrics.font(family: family, size: 17, weight: 700)
      let line = CTLineCreateWithAttributedString(NSAttributedString(string: text, attributes: [.font: font]))
      let run = (CTLineGetGlyphRuns(line) as! [CTRun]).last!
      return (CTRunGetAttributes(run) as NSDictionary)[kCTFontAttributeName] as! CTFont
    }
    for (text, family, other) in [("가漢", TenseigoFontFamily.sans, "Noto Sans JP"), ("あ가", .jp, "Pretendard Variable")] {
      let used = lastRun(text, family)
      #expect(CTFontCopyFamilyName(used) as String == other)
      // 이어 그린 글꼴도 같은 굵기로
      #expect((CTFontCopyVariation(used) as? [Int: Double])?[wght] == 700)
    }
  }

  /// 시스템 「굵은 글씨」 — 켰을 때만 400→600 · 600→700, 900 상한
  @Test func boldTextSettingRaisesTheWeight() {
    #expect([300, 400, 500, 600, 700, 800, 900].map { TenseigoTextMetrics.legibleWeight($0, bold: true) } == [500, 600, 600, 700, 800, 900, 900])
    #expect(TenseigoTextMetrics.legibleWeight(400, bold: false) == 400)
    let body = TenseigoTypeScale.resolve(.app).body
    let bold = TenseigoTextMetrics(body, family: .sans, dynamicTypeSize: .large, legibility: .bold)
    #expect((CTFontCopyVariation(bold.font as CTFont) as? [Int: Double])?[wght] == Double(TenseigoTextMetrics.legibleWeight(body.weight.tenseigoValue, bold: true)))
    let regular = TenseigoTextMetrics(body, family: .sans, dynamicTypeSize: .large, legibility: .regular)
    // 기본 굵기(400)는 가변 글꼴의 기본 인스턴스라 변형 값이 비어 있다
    #expect(((CTFontCopyVariation(regular.font as CTFont) as? [Int: Double])?[wght] ?? 400) == Double(body.weight.tenseigoValue))
    // 고정폭도 따라 굵어진다
    let mono = TenseigoTextMetrics(body, family: .mono, dynamicTypeSize: .large, legibility: .bold)
    #expect(mono.font.fontDescriptor.symbolicTraits.contains(.traitMonoSpace))
  }

  @Test func metricsFollowTheTokenAtDefaultSize() {
    let body = TenseigoTypeScale.resolve(.app).body
    let m = TenseigoTextMetrics(body, family: .sans, dynamicTypeSize: .large)
    #expect(m.size == body.size && m.lineHeight == body.lineHeight)
    #expect(abs(m.tracking - body.trackingEm * body.size) < 0.0001)
    #expect(TenseigoTextMetrics(body, family: .jp, dynamicTypeSize: .large).tracking == 0)
    #expect(TenseigoTextMetrics(body, family: .mono, dynamicTypeSize: .large).font.fontDescriptor.symbolicTraits.contains(.traitMonoSpace))
  }

  /// 실제로 그린 높이 — 한 줄은 토큰 행간, 줄이 늘면 행간만큼씩. 토큰 행간이 글꼴 본래 높이보다 작으면 둘째 줄부터 본래 높이(iOS 18 한계)
  @MainActor @Test func renderedHeightFollowsTheLineHeight() {
    var bad: [String] = []
    for density in TenseigoDensity.allCases {
      let scale = TenseigoTypeScale.resolve(density)
      let roles = [("display", scale.display), ("title", scale.title), ("headline", scale.headline), ("jaLine", scale.jaLine), ("body", scale.body), ("label", scale.label), ("caption", scale.caption), ("pron", scale.pron)]
      for (name, style) in roles {
        for family in [TenseigoFontFamily.sans, .jp] {
          let m = TenseigoTextMetrics(style, family: family, dynamicTypeSize: .large)
          let pitch = max(m.lineHeight, m.font.lineHeight)
          for (text, lines) in [("가漢あ", 1), ("가漢あ\n가漢あ", 2), ("가漢あ\n가漢あ\n가漢あ", 3)] {
            let h = UIHostingController(rootView: Text(text).tenseigoText(style, family: family).fixedSize()).sizeThatFits(in: CGSize(width: 2000, height: 2000)).height
            let want = m.lineHeight + CGFloat(lines - 1) * pitch
            if abs(h - want) > 1 { bad.append("\(density) \(name) \(family) \(lines)줄: \(h) ≠ \(want)") }
          }
        }
      }
    }
    #expect(bad.isEmpty, "\(bad)")
  }

  /// 큰 글자 설정 — 크기와 행간이 같은 배율로 커져 줄 비율이 유지된다
  @Test func dynamicTypeScalesSizeAndLineHeightTogether() {
    let body = TenseigoTypeScale.resolve(.app).body
    let big = TenseigoTextMetrics(body, family: .sans, dynamicTypeSize: .accessibility3)
    #expect(big.size > body.size * 1.5)
    #expect(abs(big.lineHeight / big.size - body.lineHeight / body.size) < 0.0001)
  }
}

@Suite struct FontWeightOverride {
  /// weight 는 굵기(wght)만 바꾼다 — 크기 · 행간 · 자간은 단계 그대로
  @Test(arguments: [TenseigoFontFamily.sans, .jp])
  func weightChangesOnlyTheWghtAxis(_ family: TenseigoFontFamily) {
    let wght = 0x7767_6874
    let caption = TenseigoTypeScale.resolve(.app).caption
    let plain = TenseigoTextMetrics(caption, family: family, dynamicTypeSize: .large)
    let bold = TenseigoTextMetrics(caption, family: family, dynamicTypeSize: .large, weight: .semibold)
    #expect(bold.size == plain.size && bold.lineHeight == plain.lineHeight && bold.tracking == plain.tracking)
    #expect((CTFontCopyVariation(bold.font as CTFont) as? [Int: Double])?[wght] == 600)
    // 굵기를 덮지 않으면 단계 굵기(400) — 글꼴 기본 축 값과 같으면 변형 목록에서 빠진다
    #expect(((CTFontCopyVariation(plain.font as CTFont) as? [Int: Double])?[wght] ?? 400) == Double(caption.weight.tenseigoValue))
  }
}
