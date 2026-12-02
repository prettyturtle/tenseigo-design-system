import SwiftUI
import TenseigoUI

/// 강조 — 검색어 · 낱말 여럿 · 직접 정한 자리 · 네 가지 색
struct HighlightPage: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "검색어", note: "글자 그대로 찾습니다. 라틴 글자는 대소문자를 가리지 않습니다.") {
        THighlight("今日は学校に行きます。学校は近いです。", query: "学校")
          .tenseigoText(ts.type.jaLine, family: .jp).foregroundStyle(ts.colors.text)
        THighlight("Tokyo 와 TOKYO 는 같은 낱말로 찾습니다.", query: "tokyo")
          .tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
      }
      CatalogSection(title: "낱말 여럿 · 직접 정한 자리", note: "위치는 코드 포인트 단위라 그림 글자 하나가 한 칸입니다. 겹치거나 맞닿은 자리는 하나로 칠합니다.") {
        THighlight("🍣を食べに行きます。", query: ["食べ", "行き"], tone: .correct)
          .tenseigoText(ts.type.jaLine, family: .jp).foregroundStyle(ts.colors.text)
        THighlight("🍣を食べに行きます。", ranges: [0..<1])
          .tenseigoText(ts.type.jaLine, family: .jp).foregroundStyle(ts.colors.text)
      }
      CatalogSection(title: "색", note: "찾은 낱말 · 맞힌 낱말 · 틀린 낱말 · 확인할 곳. 색만으로 뜻을 전하지 않도록 채점 표시와 함께 씁니다.") {
        ForEach(Array(THighlight.Tone.allCases.enumerated()), id: \.offset) { _, tone in
          THighlight("선배에게 인사합니다.", query: "인사", tone: tone)
            .tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
        }
      }
      CatalogSection(title: "줄바꿈", note: "줄이 바뀌면 칠도 줄마다 이어집니다.") {
        THighlight("처음 만난 동아리 선배에게 존댓말로 인사하고 자기소개를 하는 장면입니다.", query: "존댓말로 인사하고 자기소개를")
          .tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
          .frame(maxWidth: TenseigoSpace.s16 * 3, alignment: .leading)
      }
    }
  }
}
