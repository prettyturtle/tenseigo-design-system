import SwiftUI
import TenseigoUI

/// 댓글 — 좋아요 · 답글 · 더 보기 · 메뉴 · 지운 댓글. 신고 알림을 토스트로 보이려고 이 화면에 .tToaster() 를 건다
struct CommentThreadPage: View {
  var body: some View {
    CommentThreadDemo().tToaster()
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

  /// 「답글 n개 더 보기」로 불러올 답글 — 서버 대신
  static let moreReplies: [TCommentData] = [
    TCommentData(id: "m1", authorName: "미나", date: base, body: "맞아요, 존댓말이 풀리는 순간이 좋았어요."),
    TCommentData(id: "m2", authorName: "켄", date: base, body: "다음 장면도 기대돼요.", likes: 1),
    TCommentData(id: "m3", authorName: "사쿠라", date: base, body: "다들 고마워요 :)"),
  ]
}

private struct CommentThreadDemo: View {
  @Environment(\.toast) private var toast
  @State private var comments = CommentThreadPage.sample
  @State private var replyTo: String?
  @State private var reply = ""
  @State private var draft = ""
  @State private var deleting: String?
  @State private var written = 0

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "댓글 목록", note: "본문은 3줄로 접고 「더 보기」로 펼칩니다. 답글은 한 단계만 들여 쌓고, 남은 답글은 「답글 n개 더 보기」로 불러옵니다. 내 댓글 메뉴에는 삭제, 남의 댓글에는 신고가 있습니다.") {
        TCommentThread(
          comments: comments,
          onLike: { id, liked in like(id, liked) },
          onReply: { id in replyTo = replyTo == id ? nil : id },
          onMoreReplies: { loadReplies($0) },
          onReport: { _ in toast.show("신고를 받았어요. 확인한 뒤 처리할게요.") },
          onDelete: { deleting = $0 },
          replyTo: replyTo,
          replyComposer: { TChatComposer(text: $reply, label: "답글", sendLabel: "등록", lang: .ko) { sendReply($0) } },
          composer: { TChatComposer(text: $draft, label: "댓글", sendLabel: "등록", lang: .ko) { comments.append(mine($0)) } }
        )
      }
    }
    .tDialog(
      isPresented: Binding(get: { deleting != nil }, set: { if !$0 { deleting = nil } }),
      variant: .danger,
      title: "댓글을 삭제할까요?",
      description: "삭제한 댓글은 되돌릴 수 없어요.",
      actions: [
        TDialogAction(value: "cancel", label: "취소", role: .cancel),
        TDialogAction(value: "delete", label: "삭제", role: .destructive),
      ],
      onRequestClose: { reason in
        if reason == "delete", let id = deleting { remove(id) }
        deleting = nil
      }
    )
  }

  private func like(_ id: String, _ liked: Bool) {
    comments = Self.liking(comments, id, liked)
  }

  /// 답글까지 찾아 좋아요를 바꾼다 — 나머지 값(얼굴 · 지움)은 그대로
  private static func liking(_ list: [TCommentData], _ id: String, _ liked: Bool) -> [TCommentData] {
    list.map { c in
      let hit = c.id == id
      return edited(c, likes: hit ? c.likes + (liked ? 1 : -1) : nil, liked: hit ? liked : nil, replies: liking(c.replies, id, liked))
    }
  }

  private func loadReplies(_ id: String) {
    comments = comments.map { c in
      guard c.id == id else { return c }
      let rest = max(0, (c.replyCount ?? c.replies.count) - c.replies.count)
      let loaded = CommentThreadPage.moreReplies.prefix(rest).map { r in
        TCommentData(id: "\(c.id)-\(r.id)", authorName: r.authorName, date: r.date, body: r.body, likes: r.likes)
      }
      return Self.edited(c, replies: c.replies + loaded)
    }
  }

  private func sendReply(_ text: String) {
    guard let parent = replyTo else { return }
    let new = mine(text)
    comments = comments.map { c in
      c.id == parent ? Self.edited(c, replies: c.replies + [new], replyCount: c.replyCount.map { $0 + 1 }) : c
    }
    replyTo = nil
  }

  /// 답글이 달린 댓글은 자리글로 남기고, 아니면 목록에서 뺀다(웹 예제와 같다)
  private func remove(_ id: String) {
    comments = comments.compactMap { c -> TCommentData? in
      if c.id == id { return c.replies.isEmpty ? nil : Self.edited(c, deleted: true) }
      guard c.replies.contains(where: { $0.id == id }) else { return c }
      return Self.edited(c, replies: c.replies.filter { $0.id != id }, replyCount: c.replyCount.map { $0 - 1 })
    }
  }

  /// 내가 새로 쓴 글 — 시각은 누른 때(그리는 중이 아니라 보낼 때 읽는다)
  private func mine(_ text: String) -> TCommentData {
    written += 1
    return TCommentData(id: "n\(written)", authorName: "하루", date: .now, body: text, mine: true)
  }

  /// 값 몇 개만 바꾼 사본 — TCommentData 는 바꿀 수 없는 값이라 새로 만든다
  private static func edited(_ c: TCommentData, likes: Int? = nil, liked: Bool? = nil, deleted: Bool? = nil, replies: [TCommentData]? = nil, replyCount: Int? = nil) -> TCommentData {
    TCommentData(
      id: c.id, authorName: c.authorName, authorAvatar: c.authorAvatar, date: c.date, body: c.body,
      likes: likes ?? c.likes, liked: liked ?? c.liked, mine: c.mine, deleted: deleted ?? c.deleted,
      replies: replies ?? c.replies, replyCount: replyCount ?? c.replyCount
    )
  }
}
