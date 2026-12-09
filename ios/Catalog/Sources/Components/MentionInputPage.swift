import SwiftUI
import TenseigoUI

/// MentionInput — 「@」 로 사람 부르기, 값 토큰 · 알림 받을 사람
struct MentionInputPage: View {
  @State private var markup = "@[하루](u1) 내일 연습 몇 시예요?"

  private let people = [
    TMention.Option(id: "u1", label: "하루", description: "배구부 2학년", keywords: ["haru", "はる"]),
    TMention.Option(id: "u2", label: "사쿠라", description: "배구부 3학년", keywords: ["sakura", "さくら"]),
    TMention.Option(id: "u3", label: "선생님", description: "담임", disabled: true),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "댓글", note: "「@」 를 치면 칸 아래에 사람 목록이 뜹니다. 넣은 멘션 끝에서 지우면 통째로 지워집니다.") {
        TMentionInput("댓글", options: people, value: $markup, placeholder: "댓글을 남겨 주세요")
        TokenLabel(name: "value", value: markup)
        TokenLabel(name: "TMention.ids(in:)", value: TMention.ids(in: markup).joined(separator: ", "))
      }
      CatalogSection(title: "오류 · 비활성", note: "오류는 테두리와 도움말이 오류 색이 됩니다. 꺼진 칸은 흐리게 두고 칠 수 없습니다.") {
        TMentionInput("댓글", options: people, value: .constant(""), placeholder: "댓글을 남겨 주세요", help: "댓글을 입력해 주세요", status: .error)
        TMentionInput("댓글", options: people, value: .constant("@[하루](u1) 확인했어요")).disabled(true)
      }
    }
  }
}
