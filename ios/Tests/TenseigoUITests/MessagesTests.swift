import Foundation
import Testing
@testable import TenseigoUI

@Suite struct Messages {
  @Test func bothBuiltinLanguagesLoadWithNoEmptyFields() {
    let ko = TenseigoMessages.builtin(.ko), ja = TenseigoMessages.builtin(.ja)
    #expect(ko.ui.cancel == "취소" && ja.ui.cancel == "キャンセル")
    #expect(Set(ko.status.keys) == Set(ja.status.keys) && !ko.status.isEmpty)
    #expect(Set(ko.stamps.keys) == Set(ja.stamps.keys) && !ko.stamps.isEmpty)
    // 빠진 키는 빈 값으로 읽으므로 — 칸 하나라도 비면 사전이 어긋난 것
    for m in [ko, ja] {
      for (group, fields) in [("ui", Mirror(reflecting: m.ui).children), ("learn", Mirror(reflecting: m.learn).children)] {
        for f in fields {
          let empty = (f.value as? String)?.isEmpty ?? (f.value as? [String])?.isEmpty ?? (f.value as? [String: String])?.isEmpty ?? (f.value as? [String: [String]])?.isEmpty
          #expect(empty == false, "\(group).\(f.label ?? "?") 가 비어 있음")
        }
      }
    }
  }

  @Test func brokenPartsBecomeEmptyWithoutLosingTheRest() throws {
    // 묶음 모양이 틀려도 그 묶음만 빈 값, 칸 모양이 틀려도 그 칸만 빈 값
    let m = try JSONDecoder().decode(TenseigoMessages.self, from: Data(#"{"ui":3,"learn":{},"status":{"draft":"초안"},"stamps":"x"}"#.utf8))
    #expect(m.ui.cancel == "" && m.status == ["draft": "초안"] && m.stamps.isEmpty)
    // 한 언어가 깨져도 다른 언어는 남는다
    let file = try JSONDecoder().decode([String: Lenient<TenseigoMessages>].self, from: Data(#"{"ko":{"status":{"a":"b"}},"ja":[1]}"#.utf8))
    #expect(file["ko"]?.value?.status == ["a": "b"] && file["ja"]?.value == nil)
    #expect(TenseigoMessages.blank.ui.ok == "")
  }

  @Test func environmentFollowsTheLanguage() {
    #expect(TenseigoEnvironment(language: .ja).messages == .builtin(.ja))
    #expect(TenseigoEnvironment().messages == .builtin(.ko))
  }

  /// 웹과 같은 표(web/ui/test/fixtures/text-fill-cases.json)로 — 두 플랫폼이 같은 문장을 만든다
  @Test func fillAndJosaMatchTheWebCases() throws {
    let url = URL(fileURLWithPath: #filePath).deletingLastPathComponent().appendingPathComponent("../../../web/ui/test/fixtures/text-fill-cases.json")
    let data = try #require(try? Data(contentsOf: url), "공유 표를 찾지 못함 — \(url.path)")
    let cases = try #require(try JSONSerialization.jsonObject(with: data) as? [String: [[Any]]])
    func text(_ v: Any) -> String { "\(v)" }
    for c in try #require(cases["fill"]) {
      let vars = try #require(c[1] as? [String: Any]).mapValues { text($0) as any CustomStringConvertible }
      #expect(TenseigoMessages.fill(text(c[0]), vars) == text(c[2]), "fill \(text(c[0]).debugDescription)")
    }
    for c in try #require(cases["josa"]) {
      #expect(TenseigoMessages.josa(text(c[0]), text(c[1]), text(c[2])) == text(c[3]), "josa \(text(c[0]).prefix(20).debugDescription)")
    }
    for c in try #require(cases["fillJosa"]) {
      let vars = try #require(c[1] as? [String: Any]).mapValues(text)
      #expect(TenseigoMessages.fillJosa(text(c[0]), vars) == text(c[2]), "fillJosa \(text(c[0]).debugDescription)")
    }
  }
}
