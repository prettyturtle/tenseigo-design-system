import SwiftUI
import Testing
@testable import TenseigoUI

@Suite struct StampTests {
  @Test func builtinStampsLoadFromTheSharedPaths() {
    #expect(TStampDefinition.maru.strokes.count == 1 && TStampDefinition.maru.tilt == -8 && TStampDefinition.maru.tone == .correct)
    #expect(TStampDefinition.check.tone == .wrong)
    // 하나마루는 가는 붓 두 획, 꽃잎은 소용돌이 뒤에
    #expect(TStampDefinition.hanamaru.strokes.map(\.fine) == [true, true] && TStampDefinition.hanamaru.strokes[1].delay == 480)
    #expect(TStampDefinition.mousukoshi.tone == .wrong && TStampDefinition.sakura.tone == .spring)
    // 물결 밑줄은 가로로 긴 상자
    #expect(TStampDefinition.namisen.viewBox == CGRect(x: 0, y: 38, width: 100, height: 24))
  }

  @Test func everyBuiltinPathParsesAndFitsTheTimeBudget() {
    for (id, s) in StampLibrary.all {
      #expect(!s.strokes.isEmpty, "\(id)")
      for k in s.strokes { #expect(TStampRules.parse(k.d) != nil, "\(id)") }
      // 학교 도장처럼 획이 많아도 2.2초 안
      #expect(s.duration <= 2.2 + 0.001, "\(id)")
    }
    // 자료의 도장 수는 생성된 이름 파일의 이름 수와 같다 — 도장을 더할 때 손으로 고칠 수가 없게
    let names = URL(fileURLWithPath: #filePath).deletingLastPathComponent().appendingPathComponent("../../../Sources/TenseigoUI/Components/learning/TStampDefinition+Builtin.swift")
    let source = (try? String(contentsOf: names, encoding: .utf8)) ?? ""
    #expect(StampLibrary.all.count == source.matches(of: #/builtin\("/#).count)
  }

  @Test func stampLookAndWidth() {
    #expect(TStampRules.look(stamped: false, reduceMotion: false) == .init(scale: 1.3, opacity: 0))
    #expect(TStampRules.look(stamped: false, reduceMotion: true) == .init(scale: 1, opacity: 0))
    #expect(TStampRules.look(stamped: true, reduceMotion: false) == .init(scale: 1, opacity: 1))
    let fine = TStampRules.lineWidth(TStampDefinition.Stroke(d: "M0 0", fine: true))
    let regular = TStampRules.lineWidth(TStampDefinition.Stroke(d: "M0 0"))
    #expect(Double(fine) == TenseigoComponent.Stamp.strokeFine && Double(regular) == TenseigoComponent.Stamp.stroke)
    #expect(TStampRules.lineWidth(TStampDefinition.Stroke(d: "M0 0", width: 4.4, fine: true)) == 4.4)
    // 빈칸 · 쉼표 섞인 명령을 읽고, 모르는 글자 · 모자란 좌표는 거른다(문법 전체는 SVGPathTests)
    #expect(TStampRules.parse("M10 20 L30,40 Q1 2 3 4 C1 2 3 4 5 6Z") != nil)
    #expect(TStampRules.parse("M10 20 X1 2") == nil && TStampRules.parse("M10") == nil)
  }

  @Test func tonesMapToTokens() {
    let c = TenseigoColors.resolve(.light, .summer, .app)
    #expect(TStampTone.allCases.map { TStampRules.color($0, colors: c) } == [c.stampCorrect, c.stampWrong, c.accentStrong, c.text, c.seasonSpring, c.seasonSummer, c.seasonAutumn, c.seasonWinter])
  }

  @Test func labelsComeFromTheDictionary() {
    let stamps = TenseigoMessages.builtin(.ko).stamps
    #expect(stamps["season-sakura"] == "봄 · 벚꽃" && stamps["sumi"] == "済 · 완료")
    #expect(TSealStamp.Kind.allCases.map(\.definition.id) == ["sumi", "ken", "hatsu", "iwai", "kaikin", "goukaku", "shu"])
    #expect(TSchoolStamp.Kind.allCases.map(\.definition.id) == ["yokudekimashita", "taihen-yokudekimashita", "ganbarimashita", "mousukoshi"])
    #expect(TSeasonStamp.Kind.allCases.map(\.definition.id) == ["season-sakura", "season-hanabi", "season-momiji", "season-yuki"])
  }
}

@Suite struct NameSealTests {
  @Test func layoutMatchesTheWeb() {
    #expect(TNameSealRules.layout("") == [])
    #expect(TNameSealRules.layout("桜") == [.init(character: "桜", x: 50, y: 50, size: 52)])
    #expect(TNameSealRules.layout("さくら").map(\.y) == [26, 50, 74] && TNameSealRules.layout("さくら")[0].size == 24)
    #expect(TNameSealRules.layout("山田").map(\.y) == [33, 67])
    // 4자는 오른쪽 줄부터 2×2, 공백은 뺀다
    #expect(TNameSealRules.layout("山田 太郎").map { "\($0.character)\(Int($0.x)),\(Int($0.y))" } == ["山65,35", "田65,65", "太35,35", "郎35,65"])
    #expect(TNameSealRules.layout("ABCDEF").count == 4)
  }

  @Test func readsTheName() {
    let learn = TenseigoMessages.builtin(.ko).learn
    #expect(TenseigoMessages.fill(learn.sealOf, ["name": "さくら"]) == "さくら 도장" && learn.sealDefault == "이름 도장")
  }
}

@Suite struct StampTiming {
  /// 오답 표시(✓)만 오류 진동, 나머지는 성공 — もうすこし 는 wrong 색이어도 성공(색이 아니라 도장으로 가른다)
  @Test func hapticFollowsTheStampNotTheTone() {
    #expect(TStampRules.haptic(for: .check) == .error)
    #expect(TStampRules.haptic(for: .maru) == .success)
    #expect(TStampRules.haptic(for: .mousukoshi) == .success)
  }

  /// 획 시간은 ms(웹 · 계약과 같다) — 기본 560, 정의 전체 시간은 초로
  @Test func strokeTimesAreMilliseconds() {
    #expect(TStampDefinition.Stroke(d: "M0 0 L1 1").duration == 560)
    let s = TStampDefinition(id: "t", label: "t", strokes: [.init(d: "M0 0 L1 1", duration: 400, delay: 300)])
    #expect(abs(s.duration - 0.7) < 1e-9)
  }

  /// 가로로 긴 상자(물결 밑줄 y 38 · 높이 24)는 상자 위쪽이 0 이 되게 옮겨 그린다
  @Test func pathMovesIntoTheViewBox() {
    let r = TStampRules.path("M0 38 L100 62", box: TStampDefinition.namisen.viewBox, scale: 1).boundingRect
    #expect(r == CGRect(x: 0, y: 0, width: 100, height: 24))
  }

  /// 읽은 path 는 기억해 두고 다시 읽지 않는다 — 같은 글이면 같은 모양
  @Test func parsedPathsAreCached() {
    let d = "M1 2 L3 4"
    #expect(TStampRules.parsed(d)?.boundingRect == TStampRules.parse(d)?.boundingRect)
    #expect(TStampRules.pathCache.object(forKey: d as NSString) != nil)
  }
}

@Suite struct StampDefinitionSanitize {
  /// 숫자가 아닌 값 · 0 너비 상자는 기본값으로 — 그리기 셈(scale = size / 너비)이 nan 이 되지 않게
  @Test func badNumbersFallBackToDefaults() {
    let s = TStampDefinition(
      id: "bad", label: "bad",
      strokes: [.init(d: "M0 0 L1 1", width: .nan, duration: .infinity, delay: -.infinity), .init(d: "M0 0", width: 0, duration: -5, delay: .nan)],
      tilt: .nan, viewBox: CGRect(x: 0, y: 0, width: 0, height: 24)
    )
    #expect(s.tilt == 0)
    #expect(s.viewBox == TStampDefinition.canvas)
    #expect(s.strokes.map(\.width) == [nil, nil])
    #expect(s.strokes.map(\.duration) == [TStampDefinition.defaultDuration, TStampDefinition.defaultDuration])
    #expect(s.strokes.map(\.delay) == [0, 0])
    #expect(s.duration.isFinite)
  }

  @Test func infiniteBoxFallsBack() {
    let s = TStampDefinition(id: "b", label: "b", strokes: [], viewBox: CGRect(x: CGFloat.infinity, y: 0, width: 100, height: 100))
    #expect(s.viewBox == TStampDefinition.canvas)
    // CGRect.width 는 음수를 뒤집어 돌려주지만 음수 너비 상자도 거른다
    #expect(TStampDefinition(id: "n", label: "n", strokes: [], viewBox: CGRect(x: 0, y: 0, width: -10, height: 100)).viewBox == TStampDefinition.canvas)
    // 도장을 찍는 지연도 — nan · inf 를 Task.sleep 에 넘기면 앱이 멈춘다
    #expect([Double.nan, .infinity, -.infinity, -1, 0.3].map(TStampRules.safeDelay) == [0, 0, 0, 0, 0.3])
    // 멀쩡한 값은 그대로
    let ok = TStampDefinition(id: "ok", label: "ok", strokes: [.init(d: "M0 0", width: 4.4, duration: 300, delay: 120)], tilt: -8, viewBox: CGRect(x: 0, y: 38, width: 100, height: 24))
    #expect(ok.tilt == -8 && ok.viewBox.height == 24 && ok.strokes[0].width == 4.4 && ok.strokes[0].duration == 300 && ok.strokes[0].delay == 120)
  }
}
