import SwiftUI
import TenseigoUI

/// ChoiceCard — 고르기 · 채점 · 뜻 고르기 · 소리 중심
struct ChoiceCardPage: View {
  @State private var picked: Int?
  @State private var graded = false
  @State private var pickedMeaning = 0
  @State private var speaker: Int?
  private let choices = [("お{疲|つか}れ{様|さま}です！", "[오츠카레사마데스]"), ("ご{苦労|くろう}{様|さま}です。", "[고쿠로-사마데스]"), ("いただきます。", "[이타다키마스]")]
  private let answer = 0

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "고르고 채점", note: "누르면 선택, 「확인」 을 누르면 정답은 ○ 도장, 오답은 두 번 흔들린 뒤 ✓ 가 찍힙니다. 나머지는 흐려집니다.") {
        ForEach(Array(choices.enumerated()), id: \.offset) { i, c in
          TChoiceCard(index: i + 1, text: c.0, pron: c.1, state: state(i)) { picked = i }
        }
        TButton(graded ? "다시" : "확인", variant: .secondary, size: .sm) {
          if graded { picked = nil }
          graded.toggle()
        }
        .disabled(picked == nil && !graded)
      }
      CatalogSection(title: "뜻 고르기", note: "일본어 답이 없으면 뜻이 본문이 됩니다. 누른 칸이 선택으로 바뀝니다.") {
        ForEach(Array(["수고하셨습니다", "잘 먹겠습니다"].enumerated()), id: \.offset) { i, m in
          TChoiceCard(index: i + 1, meaning: m, state: pickedMeaning == i ? .selected : .idle) { pickedMeaning = i }
        }
      }
      CatalogSection(title: "소리 중심", note: "한글 발음이 크게 위, 일본어는 그 아래 작은 글자입니다.") {
        TChoiceCard(index: 1, text: "おはよう", pron: "오하요-", meaning: "안녕", emphasis: .sound)
      }
      CatalogSection(title: "얼굴", note: "누가 한 말인지 고를 때 번호 옆에 작은 얼굴을 붙입니다.") {
        TChoiceCard(index: 1, text: "{先輩|せんぱい}、お{疲|つか}れ{様|さま}です！", state: speaker == 0 ? .selected : .idle, onSelect: { speaker = 0 }, avatar: { TAvatar(name: "사쿠라", size: .sm, initials: "桜", decorative: true) })
        TChoiceCard(index: 2, text: "おう、お{疲|つか}れ。", state: speaker == 1 ? .selected : .idle, onSelect: { speaker = 1 }, avatar: { TAvatar(name: "하루토", size: .sm, initials: "陽", tone: .neutral, decorative: true) })
      }
      CatalogSection(title: "비활성", note: "아직 고를 수 없을 때(소리를 다 듣기 전 등)는 흐리게 두고 누를 수 없습니다.") {
        TChoiceCard(index: 1, text: "いただきます。", pron: "[이타다키마스]")
          .disabled(true)
      }
    }
  }

  private func state(_ i: Int) -> TChoiceCardState {
    guard graded else { return picked == i ? .selected : .idle }
    return i == picked ? (i == answer ? .correct : .wrong) : .dim
  }
}
