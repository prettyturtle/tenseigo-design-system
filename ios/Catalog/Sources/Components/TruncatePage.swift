import SwiftUI
import TenseigoUI

/// 줄 자르기 — 넘침 · 넘치지 않음 · 펼침 제어 · 글 모양 직접
struct TruncatePage: View {
  @Environment(\.tenseigo) private var ts
  @State private var expanded = false

  private let summary = "처음 만난 동아리 선배에게 인사하는 장면입니다. 존댓말과 반말을 언제 바꾸는지, 선배가 먼저 말을 놓으라고 할 때 어떻게 대답하는지 배웁니다. 마지막에는 연락처를 주고받는 표현까지 연습합니다."

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "세 줄 자르기", note: "넘칠 때만 「더 보기」 단추가 생깁니다. 폭이나 글자 크기가 바뀌면 다시 잽니다.") {
        TTruncate(summary, lines: 3)
      }
      CatalogSection(title: "넘치지 않음", note: "다 들어가면 단추가 없습니다.") {
        TTruncate("짧은 소개는 자르지 않아요.", lines: 3)
      }
      CatalogSection(title: "펼침 제어 · 두 줄", note: "펼침을 앱이 들고 있습니다.") {
        TTruncate(summary, lines: 2, expanded: $expanded)
        Text(expanded ? "펼침" : "접힘").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "글 모양 직접", note: "일본어 글처럼 글자를 직접 정하면 그 모양 그대로 자릅니다.") {
        TTruncate(lines: 2) {
          Text("先輩、はじめまして。今日からサークルに入ることになりました。よろしくお願いします。分からないことがあったら、いろいろ教えてください。")
            .tenseigoText(ts.type.jaLine, family: .jp)
            .foregroundStyle(ts.colors.text)
        }
      }
    }
  }
}
