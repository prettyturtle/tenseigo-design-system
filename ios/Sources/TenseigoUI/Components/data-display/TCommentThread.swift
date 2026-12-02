import SwiftUI

/// 댓글 하나 — 답글은 한 단계만(`replies`). `replyCount` 가 받은 답글보다 많으면 「답글 n개 더 보기」. `deleted` 면 자리글만 남긴다
public struct TCommentData: Identifiable, Sendable, Hashable {
  public let id: String
  public let authorName: String
  public let authorAvatar: String?
  public let date: Date
  public let body: String
  public let likes: Int
  public let liked: Bool
  /// 내 댓글 — 메뉴에 「삭제」(아니면 「신고」). 보여 주기만 정한다 — 삭제할 권한은 서버가 요청마다 다시 확인한다
  public let mine: Bool
  public let deleted: Bool
  public let replies: [TCommentData]
  public let replyCount: Int?

  public init(id: String, authorName: String, authorAvatar: String? = nil, date: Date, body: String, likes: Int = 0, liked: Bool = false, mine: Bool = false, deleted: Bool = false, replies: [TCommentData] = [], replyCount: Int? = nil) {
    self.id = id
    self.authorName = authorName
    self.authorAvatar = authorAvatar
    self.date = date
    self.body = body
    self.likes = likes
    self.liked = liked
    self.mine = mine
    self.deleted = deleted
    self.replies = replies
    self.replyCount = replyCount
  }
}

/// 댓글 목록 — 작성자 줄(얼굴 · 이름 · 몇 분 전 · 메뉴) · 본문(3줄로 접고 「더 보기」) · 좋아요 · 「답글」. 답글은 얼굴 칸만큼 들여 한 단계만 쌓는다.
/// 동작 콜백을 준 것만 그린다(좋아요 · 답글 · 더 보기 · 신고 · 삭제 — 삭제 확인 창은 부르는 쪽이). 입력칸은 부품에 없고 `replyComposer` · `composer` 자리에 넣는다
public struct TCommentThread<ReplyComposer: View, Composer: View>: View {
  private let comments: [TCommentData]
  private let label: String?
  private let timeZone: TimeZone
  private let onLike: ((String, Bool) -> Void)?
  private let onReply: ((String) -> Void)?
  private let onMoreReplies: ((String) -> Void)?
  private let onReport: ((String) -> Void)?
  private let onDelete: ((String) -> Void)?
  private let replyTo: String?
  private let replyComposer: ReplyComposer
  private let composer: Composer
  @Environment(\.tenseigo) private var ts

  /// `replyTo` 는 답글을 쓰는 중인 댓글 id — 그 댓글의 답글 아래에 `replyComposer` 를 둔다. `timeZone` 은 날짜 경계(기본 서울)
  public init(
    comments: [TCommentData],
    label: String? = nil,
    timeZone: TimeZone = TRelativeTime.seoul,
    onLike: ((String, Bool) -> Void)? = nil,
    onReply: ((String) -> Void)? = nil,
    onMoreReplies: ((String) -> Void)? = nil,
    onReport: ((String) -> Void)? = nil,
    onDelete: ((String) -> Void)? = nil,
    replyTo: String? = nil,
    @ViewBuilder replyComposer: () -> ReplyComposer,
    @ViewBuilder composer: () -> Composer
  ) {
    self.comments = comments
    self.label = label
    self.timeZone = timeZone
    self.onLike = onLike
    self.onReply = onReply
    self.onMoreReplies = onMoreReplies
    self.onReport = onReport
    self.onDelete = onDelete
    self.replyTo = replyTo
    self.replyComposer = replyComposer()
    self.composer = composer()
  }

  public var body: some View {
    let t = ts.messages.ui
    VStack(alignment: .leading, spacing: TenseigoSpace.s6) {
      LazyVStack(alignment: .leading, spacing: TenseigoSpace.s6) {
        ForEach(comments) { c in
          let more = Self.remainingReplies(c)
          let open = replyTo == c.id
          VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
            item(c, reply: false)
            if !c.replies.isEmpty || (more > 0 && onMoreReplies != nil) || open {
              VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
                if !c.replies.isEmpty {
                  VStack(alignment: .leading, spacing: TenseigoSpace.s4) {
                    ForEach(c.replies) { r in item(r, reply: true) }
                  }
                  .accessibilityElement(children: .contain)
                  .accessibilityLabel(c.deleted ? t.commentDeleted : TenseigoMessages.fill(t.commentRepliesOf, ["name": c.authorName]))
                }
                if more > 0, let onMoreReplies {
                  TButton(TenseigoMessages.fill(t.commentMoreReplies, ["n": more]), variant: .ghost, size: .sm) { onMoreReplies(c.id) }
                }
                if open { replyComposer }
              }
              // 얼굴 칸만큼 들여 본문 시작에 맞춘다
              .padding(.leading, TAvatarSize.md.points + TenseigoSpace.s3)
            }
          }
        }
      }
      .accessibilityElement(children: .contain)
      .accessibilityLabel(label ?? t.commentList)
      composer
    }
  }

  @ViewBuilder private func item(_ c: TCommentData, reply: Bool) -> some View {
    let t = ts.messages.ui
    if c.deleted {
      Text(t.commentDeleted).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textSubtle).padding(.vertical, TenseigoSpace.s1)
    } else {
      HStack(alignment: .top, spacing: TenseigoSpace.s3) {
        TAvatar(name: c.authorName, size: reply ? .sm : .md, src: c.authorAvatar, tone: .neutral, decorative: true)
        VStack(alignment: .leading, spacing: 0) {
          HStack(spacing: TenseigoSpace.s2) {
            Text(c.authorName).tenseigoText(ts.type.label).foregroundStyle(ts.colors.text).lineLimit(1)
            TRelativeTime(date: c.date, timeZone: timeZone)
              .tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textSubtle).fixedSize()
            Spacer(minLength: 0)
            if let entry = menuEntry(c) {
              TMenu(label: t.commentMenu, items: [entry], onSelect: { v in v == "delete" ? onDelete?(c.id) : onReport?(c.id) }) { toggle in
                TIconButton(t.commentMenu, icon: .ellipsisVertical, size: .sm, action: toggle)
              }
            }
          }
          .frame(minHeight: TenseigoComponent.IconButton.sizeSm)
          TTruncate(lines: 3) {
            Text(c.body).tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
          }
          if onLike != nil || c.likes > 0 || (onReply != nil && !reply) {
            HStack(spacing: TenseigoSpace.s1) {
              if let onLike {
                TIconButton(t.commentLike, icon: .heart, size: .sm, pressed: Binding(get: { c.liked }, set: { onLike(c.id, $0) }), fillWhenPressed: true, pop: true)
                  // 힌트는 늦게 · 꺼 두면 안 읽힌다 — 좋아요 수는 값으로
                  .accessibilityValue(c.likes > 0 ? Self.compact(c.likes, ts.language) : "")
              }
              if c.likes > 0 {
                Text(Self.compact(c.likes, ts.language)).monospacedDigit().tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
                  .padding(.trailing, TenseigoSpace.s2)
                  .accessibilityHidden(onLike != nil)
              }
              if let onReply, !reply {
                TButton(t.commentReply, variant: .ghost, size: .sm) { onReply(c.id) }
              }
            }
            .padding(.top, TenseigoSpace.s1)
            // 첫 버튼의 안쪽 여백만큼 당겨 아이콘이 본문 글자와 같은 줄에 선다
            .padding(.leading, -TenseigoSpace.s2)
          }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
      }
      .accessibilityElement(children: .contain)
    }
  }

  private func menuEntry(_ c: TCommentData) -> TMenuEntry? {
    let t = ts.messages.ui
    if c.mine { return onDelete == nil ? nil : .item(value: "delete", label: t.commentDelete, icon: .trash2, danger: true) }
    return onReport == nil ? nil : .item(value: "report", label: t.commentReport, icon: .flag)
  }

  // MARK: - 화면과 테스트가 같이 쓰는 규칙

  /// 아직 불러오지 않은 답글 수
  nonisolated static func remainingReplies(_ c: TCommentData) -> Int {
    Swift.max(0, (c.replyCount ?? c.replies.count) - c.replies.count)
  }

  /// 줄인 숫자 — 1.2천 · 1.2万(화면 언어로, 기기 설정과 상관없이)
  nonisolated static func compact(_ n: Int, _ language: TenseigoLanguage) -> String {
    n.formatted(.number.notation(.compactName).locale(Locale(identifier: language == .ja ? "ja-JP" : "ko-KR")))
  }
}

extension TCommentThread where ReplyComposer == EmptyView, Composer == EmptyView {
  /// 입력 자리 없이 목록만
  public init(
    comments: [TCommentData],
    label: String? = nil,
    timeZone: TimeZone = TRelativeTime.seoul,
    onLike: ((String, Bool) -> Void)? = nil,
    onReply: ((String) -> Void)? = nil,
    onMoreReplies: ((String) -> Void)? = nil,
    onReport: ((String) -> Void)? = nil,
    onDelete: ((String) -> Void)? = nil
  ) {
    self.init(comments: comments, label: label, timeZone: timeZone, onLike: onLike, onReply: onReply, onMoreReplies: onMoreReplies, onReport: onReport, onDelete: onDelete, replyTo: nil, replyComposer: { EmptyView() }, composer: { EmptyView() })
  }
}
