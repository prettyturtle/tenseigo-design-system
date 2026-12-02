import SwiftUI
import TenseigoUI

/// 댓글 — 좋아요 · 답글 · 더 보기 · 메뉴 · 지운 댓글
struct CommentThreadPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var comments = CommentThreadPage.sample
  @State private var replyTo: String?
  @State private var reply = ""
  @State private var draft = ""
  @State private var last = ""

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "댓글 목록", note: "본문은 3줄로 접고 「더 보기」로 펼칩니다. 답글은 한 단계만 들여 쌓고, 남은 답글은 「답글 n개 더 보기」로 불러옵니다. 내 댓글 메뉴에는 삭제, 남의 댓글에는 신고가 있습니다.") {
        TCommentThread(
          comments: comments,
          onLike: { id, liked in like(id, liked) },
          onReply: { replyTo = $0 },
          onMoreReplies: { last = "더 보기: \($0)" },
          onReport: { last = "신고: \($0)" },
          onDelete: { last = "삭제: \($0)" },
          replyTo: replyTo,
          replyComposer: { TChatComposer(text: $reply, label: "답글", sendLabel: "등록", lang: .ko) { _ in replyTo = nil } },
          composer: { TChatComposer(text: $draft, label: "댓글", sendLabel: "등록", lang: .ko) { _ in } }
        )
        if !last.isEmpty { Text(last).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted) }
      }
    }
  }

  private func like(_ id: String, _ liked: Bool) {
    comments = Self.liking(comments, id, liked)
  }

  /// 답글까지 찾아 좋아요를 바꾼다 — 나머지 값(얼굴 · 지움)은 그대로
  private static func liking(_ list: [TCommentData], _ id: String, _ liked: Bool) -> [TCommentData] {
    list.map { c in
      let hit = c.id == id
      return TCommentData(id: c.id, authorName: c.authorName, authorAvatar: c.authorAvatar, date: c.date, body: c.body, likes: hit ? c.likes + (liked ? 1 : -1) : c.likes, liked: hit ? liked : c.liked, mine: c.mine, deleted: c.deleted, replies: liking(c.replies, id, liked), replyCount: c.replyCount)
    }
  }

  /// 시각은 고정한 날짜 — 카탈로그 화면이 날마다 달라지지 않게(상대 시각 글자만 바뀐다)
  static let base = Date(timeIntervalSince1970: 1_795_000_000)

  static let sample: [TCommentData] = [
    TCommentData(id: "c1", authorName: "사쿠라", date: base, body: "先輩 를 「선배」로만 외웠는데, 동아리에서 한 학년 위면 다 先輩 라고 부르는 거군요. 학교마다 다른가요?\n부활동 장면이 제일 재밌었어요!", likes: 1234, liked: true, replies: [
      TCommentData(id: "c1r1", authorName: "다이치", date: base, body: "학교마다 조금씩 달라요. 같은 학년이면 이름 뒤에 くん · さん 을 붙여요.", likes: 3),
      TCommentData(id: "c1r2", authorName: "하루", date: base, body: "고마워요!", mine: true),
    ], replyCount: 5),
    TCommentData(id: "c2", authorName: "켄", date: base, body: "", deleted: true, replies: [
      TCommentData(id: "c2r1", authorName: "사쿠라", date: base, body: "무슨 말씀이었는지 궁금해요."),
    ]),
    TCommentData(id: "c3", authorName: "하루", date: base, body: "오늘 장면 녹음 다시 들어 보세요.", mine: true),
  ]
}
