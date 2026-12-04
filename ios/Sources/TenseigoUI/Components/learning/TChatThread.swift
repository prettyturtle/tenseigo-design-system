import SwiftUI

/// 대화의 말 하나. `time` · `divider`(보통 날짜)는 부르는 쪽이 시간대 · 언어를 정해 만든 글이다 — 부품은 시계를 읽지 않는다
public struct TChatMessage: Identifiable {
  /// 내 말의 보냄 상태 — 시각 옆에 보인다
  public enum Status: Sendable, CaseIterable {
    case sending, sent, read, failed
  }

  /// 답장한 말 — 말풍선 맨 위에 그 사람 이름과 글 두 줄까지
  public struct Quote: Sendable, Equatable {
    public let name: String
    public let text: String

    public init(name: String, text: String) {
      self.name = name
      self.text = text
    }
  }

  public let id: String
  public typealias Side = TSpeakerSide

  public let side: Side
  public let name: String?
  public let line: String
  public let pron: String?
  public let meaning: String?
  public let time: String?
  public let avatarText: String?
  public let avatarSrc: String?
  /// 얼굴 색 — 없으면 상대 accent · 나 neutral
  public let tone: TAvatarTone?
  public let revealable: Bool?
  public let status: Status?
  public let onRetry: (() -> Void)?
  public let quote: Quote?
  public let divider: String?
  /// 바로 앞 말과 같은 사람이 이어 말함 — 얼굴 자리는 비워 줄을 맞추고 이름 줄을 그리지 않으며 간격을 좁힌다(맨 앞 말이면 무시)
  public let continued: Bool
  public let footer: AnyView?

  /// `line` 은 `{漢字|かんじ}` 표기(plain 대화면 글 그대로). `revealable` 은 상대 대사를 가려 둘지(기본: 일반 대화가 아니면 가림, 내 말은 늘 보임).
  /// `avatarSrc` 는 얼굴 그림 주소. `onRetry` 는 status 가 failed 일 때 「다시 시도」. `footer` 는 말풍선 아래 줄(보통 `AnyView(TAudioButton(src:, size: .sm))` — 다시 듣기)
  public init(id: String, side: Side, name: String? = nil, line: String, pron: String? = nil, meaning: String? = nil, time: String? = nil, avatarText: String? = nil, avatarSrc: String? = nil, tone: TAvatarTone? = nil, revealable: Bool? = nil, status: Status? = nil, onRetry: (() -> Void)? = nil, quote: Quote? = nil, divider: String? = nil, continued: Bool = false, footer: AnyView? = nil) {
    self.id = id
    self.side = side
    self.name = name
    self.line = line
    self.pron = pron
    self.meaning = meaning
    self.time = time
    self.avatarText = avatarText
    self.avatarSrc = avatarSrc
    self.tone = tone
    self.revealable = revealable
    self.status = status
    self.onRetry = onRetry
    self.quote = quote
    self.divider = divider
    self.continued = continued
    self.footer = footer
  }
}

/// 상대 말 모양 — bubble 말풍선 · 얼굴 · 이름 · text 말풍선 · 얼굴 · 이름 없이 글 문단(늘 보임)
public enum TChatOtherStyle: Sendable, CaseIterable {
  case bubble, text
}

/// AI 회화 연습의 대화 — 상대와 내 말풍선(TSpeakerBubble)이 차례로 쌓인다. 맨 아래에 있으면 새 말을 따라 내려가고,
/// 위로 올려 읽는 중이면 그대로 두고 「새 메시지 보기」 를 띄운다. 상대의 새 말은 화면 읽기가 읽어 준다(가린 대사면 「누구의 대사」 만). 입력 줄은 아래 안전 영역에 붙는다.
/// `onLoadOlder` 를 주면 위 끝 근처에서 앞쪽 묶음을 부르고, 앞에 붙인 말은 보던 자리를 지킨 채 새 말로 읽지 않는다(늘어난 개수만 읽음).
public struct TChatThread<Composer: View>: View {
  private let messages: [TChatMessage]
  private let typing: String?
  private let meName: String?
  private let label: String?
  private let plain: Bool
  private let otherStyle: TChatOtherStyle
  private let showMeIdentity: Bool
  private let fitMine: Bool
  private let olderStatus: TLoadMore.Status
  private let onLoadOlder: (() -> Void)?
  private let composer: Composer
  @State private var atBottom = true
  @State private var unread = false
  @State private var position = ScrollPosition()
  /// 줄마다의 내용 속 위치와 보이는 영역 위끝 — 굴릴 때마다 적지만 화면을 다시 그리지 않게 관찰하지 않는 상자에 둔다
  @State private var memo = ScrollMemo()
  /// 지금 앞에 붙어 있는 말 수 — 앞쪽 묶음을 읽어 줄 때(「N개를 더 불러왔어요」)
  @State private var olderCount = 0
  /// 이번 차례(상태 · 첫 말이 바뀌기 전)에 앞쪽 묶음을 이미 불렀나 — 위 끝 근처 굴림과 맨 위 줄이 같이 불러도 한 번만
  @State private var olderAsked = false
  @Environment(\.tenseigo) private var ts

  private static var bottomID: String { "tenseigo-chat-bottom" }
  private static var contentSpace: String { "tenseigo-chat-content" }

  /// `typing` 을 주면 그 사람이 입력 중인 점 세 개가 맨 아래에. `plain` 은 일반 채팅(대사를 풀지 않고 상대 말도 가리지 않는다). `composer` 는 아래 입력 자리.
  /// `otherStyle: .text` 는 상대 말을 말풍선 없는 글 문단으로(상대가 한 명뿐인 AI 튜터처럼), `showMeIdentity: false` 는 내 이름 · 얼굴을 숨기고, `fitMine` 은 내 말풍선을 글 길이만큼(최대 88%).
  /// `onLoadOlder` 는 위 끝 근처까지 올리면 부른다 — 받은 말은 messages 앞에 붙이고, 더 없으면 빼지 말고 `olderStatus: .end`
  public init(messages: [TChatMessage], typing: String? = nil, meName: String? = nil, label: String? = nil, plain: Bool = false, otherStyle: TChatOtherStyle = .bubble, showMeIdentity: Bool = true, fitMine: Bool = false, olderStatus: TLoadMore.Status = .idle, onLoadOlder: (() -> Void)? = nil, @ViewBuilder composer: () -> Composer = { EmptyView() }) {
    self.messages = messages
    self.typing = typing
    self.meName = meName
    self.label = label
    self.plain = plain
    self.otherStyle = otherStyle
    self.showMeIdentity = showMeIdentity
    self.fitMine = fitMine
    self.olderStatus = olderStatus
    self.onLoadOlder = onLoadOlder
    self.composer = composer()
  }

  public var body: some View {
    let t = ts.messages.ui
    ScrollViewReader { proxy in
      ScrollView {
        VStack(spacing: 0) {
          // 지연 목록 밖에 둔다 — 화면 밖에서 미리 불러도 「불러오는 중」 · 늘어난 수를 읽어 준다
          if onLoadOlder != nil, olderStatus != .end {
            TLoadMore(status: olderStatus, count: olderCount, errorLabel: t.chatOlderError) { askOlder() }
          }
          LazyVStack(alignment: .leading, spacing: 0) {
            ForEach(Array(messages.enumerated()), id: \.element.id) { i, m in
              row(m)
                // 내용 속 위치는 굴려도 그대로고, 위쪽이 바뀔 때만 움직인다 — 그만큼 되굴려 보던 말을 제자리에(간격을 빼고 재야 첫 줄 간격이 생겨도 같이 밀린다)
                .onGeometryChange(for: CGFloat.self) { $0.frame(in: .named(Self.contentSpace)).minY } action: { y in rowMoved(m.id, y) }
                .onDisappear { memo.rows[m.id] = nil }
                .padding(.top, Self.rowGap(index: i, continued: Self.isContinued(m, first: messages.first?.id), divider: m.divider != nil))
            }
            if let typing { typingRow(typing).padding(.top, messages.isEmpty ? 0 : TenseigoSpace.s4) }
            Color.clear.frame(height: 1).padding(.top, messages.isEmpty && typing == nil ? 0 : TenseigoSpace.s4).id(Self.bottomID)
          }
          .accessibilityElement(children: .contain)
          .accessibilityLabel(label ?? t.chatLog)
        }
        .padding(TenseigoSpace.s4)
        // 넓은 화면(아이패드)에서는 가운데 열(sheet.maxWidth) — 말풍선이 화면 폭을 따라 끝없이 늘지 않게
        .frame(maxWidth: TenseigoComponent.Sheet.maxWidth)
        .frame(maxWidth: .infinity)
        .coordinateSpace(.named(Self.contentSpace))
      }
      // 처음에만 맨 아래에서 시작한다 — 내용이 자랄 때의 기준점으로 쓰면 위로 올려 읽던 자리가 밀린다
      .defaultScrollAnchor(.bottom, for: .initialOffset)
      .scrollPosition($position)
      .onScrollGeometryChange(for: TChatScrollSpot.self) { g in
        TChatScrollSpot(
          near: Self.isNearBottom(contentHeight: g.contentSize.height, offset: g.contentOffset.y, visible: g.containerSize.height),
          top: Self.isNearTop(offset: g.contentOffset.y, visible: g.containerSize.height),
          height: g.contentSize.height,
          room: g.containerSize.height - g.contentInsets.top - g.contentInsets.bottom,
          viewTop: g.contentOffset.y + g.contentInsets.top
        )
      } action: { old, new in
        memo.viewTop = new.viewTop
        let step = Self.scrollStep(old: old, new: new, atBottom: atBottom, olderStatus: onLoadOlder == nil ? nil : olderStatus)
        if step.follow {
          proxy.scrollTo(Self.bottomID, anchor: .bottom)
          return
        }
        atBottom = new.near
        if new.near { unread = false }
        if step.ask { askOlder() }
      }
      .onChange(of: TChatTail(count: messages.count, first: messages.first?.id, last: messages.last?.id)) { old, new in
        let change = Self.listChange(previous: old, ids: messages.map(\.id))
        // 목록을 통째로 바꿨으면(대화 전환) 앞쪽 수도 처음부터
        if change.replaced { olderCount = 0 }
        if change.prepended > 0 {
          olderCount += change.prepended
          // 늘어난 수는 맨 위 줄(TLoadMore)이 읽는다 — 끝이면 그 줄이 없으니 여기서
          if olderStatus == .end { AccessibilityNotification.Announcement(TenseigoMessages.fill(ts.messages.ui.loadMoreLoaded, ["n": change.prepended])).post() }
        }
        follow(proxy, grew: change.appended)
        // 앞에 붙인 옛 말 · 지운 말 때문에 마지막이 바뀐 것은 새 말이 아니다
        if change.appended, let m = messages.last, let text = Self.announcement(m, plain: plain, text: otherStyle == .text, bubbleOf: ts.messages.learn.bubbleOf) {
          AccessibilityNotification.Announcement(text).post()
        }
      }
      // 상태나 첫 말이 바뀌면 다음 차례 — 앱이 loading 으로 바꾼 것은 아직 같은 차례(늦게 온 부름이 두 번째로 통과하지 않게)
      .onChange(of: OlderTurn(status: olderStatus, first: messages.first?.id)) { _, new in if new.status != .loading { olderAsked = false } }
      .onChange(of: typing) { _, _ in follow(proxy, grew: false) }
      .overlay(alignment: .bottom) {
        if unread {
          TButton(t.chatJump, variant: .secondary, size: .sm) { jump(proxy) }
            .padding(.bottom, TenseigoSpace.s3)
            .transition(TRiseTransition(reduceMotion: ts.reduceMotion))
        }
      }
    }
    .safeAreaInset(edge: .bottom, spacing: 0) { composer }
  }

  /// 맨 아래면 바로 따라가고(웹처럼 움직임 없이), 위에서 읽는 중이면 새 말이 늘었을 때만 「새 메시지 보기」
  /// 줄의 내용 속 위치가 바뀌었다 — 같은 차례에 바뀐 줄을 모아 한 번에 맞춘다
  private func rowMoved(_ id: String, _ y: CGFloat) {
    if let was = memo.rows[id] {
      if was != y { memo.shifts[id] = y - was }
    } else {
      memo.fresh.insert(id)
    }
    memo.rows[id] = y
    guard !memo.flushQueued else { return }
    memo.flushQueued = true
    Task { @MainActor in
      memo.flushQueued = false
      let shift = Self.anchorShift(rows: memo.rows, shifts: memo.shifts, fresh: memo.fresh, viewTop: memo.viewTop)
      memo.shifts = [:]
      memo.fresh = []
      // 맨 아래를 따라가는 중이면 아래 붙이기가 맡는다
      if shift != 0, !atBottom { position.scrollTo(y: memo.viewTop + shift) }
    }
  }

  private func follow(_ proxy: ScrollViewProxy, grew: Bool) {
    if atBottom {
      proxy.scrollTo(Self.bottomID, anchor: .bottom)
      unread = false
    } else if grew {
      unread = true
    }
  }

  /// 앞쪽 묶음을 부른다 — 이번 차례에 아직 안 불렀거나, 실패한 뒤의 「다시 시도」(앱이 상태를 안 바꿔도 다시 먹게 — TLoadMore 다시 시도도 막지 않는다)
  private func askOlder() {
    guard let onLoadOlder, Self.canAskOlder(asked: olderAsked, status: olderStatus) else { return }
    olderAsked = true
    onLoadOlder()
  }

  private func jump(_ proxy: ScrollViewProxy) {
    withAnimation(ts.reduceMotion ? nil : TenseigoEase.standard(TenseigoDuration.base)) { proxy.scrollTo(Self.bottomID, anchor: .bottom) }
    unread = false
  }

  @ViewBuilder
  private func row(_ m: TChatMessage) -> some View {
    let me = m.side == .me
    let text = !me && otherStyle == .text
    let continued = Self.isContinued(m, first: messages.first?.id)
    // 얼굴 칸이 있는가 — 시각 · 상태 줄을 그만큼 비켜 말풍선 끝에 맞춘다
    let aside = !text && !(me && !showMeIdentity)
    VStack(alignment: me ? .trailing : .leading, spacing: TenseigoSpace.s2) {
      if let d = m.divider { TDivider(label: d) }
      if text {
        textLine(m)
      } else {
        Group {
          // 말풍선은 footer 자리가 비었는지를 타입으로 안다 — 없을 때는 EmptyView 를 넘겨야 빈 아래 줄이 생기지 않는다
          if let f = m.footer { bubble(m, me: me, continued: continued) { f } } else { bubble(m, me: me, continued: continued) { EmptyView() } }
        }
        // fitMine 이면 글 길이만큼, 아니면 꽉 — 어느 쪽이든 최대는 줄 폭의 88%
        .modifier(FitWidth(fits: me && fitMine, alignment: me ? .trailing : .leading))
        // 웹 max-w-[88%] — 줄 폭(안쪽 여백을 뺀)의 88%
        .containerRelativeFrame(.horizontal, alignment: me ? .trailing : .leading) { w, _ in Self.bubbleMaxWidth(container: w) }
      }
      if m.status != nil || m.time != nil {
        statusLine(m, me: me)
          .padding(me ? .trailing : .leading, aside ? TenseigoComponent.SpeakerBubble.avatar + TenseigoSpace.s3 : 0)
      }
    }
    .frame(maxWidth: .infinity, alignment: me ? .trailing : .leading)
  }

  /// 상대 말을 글 문단으로 — 말풍선 · 얼굴 · 이름 없이 늘 보인다(otherStyle .text)
  @ViewBuilder
  private func textLine(_ m: TChatMessage) -> some View {
    let paragraph = VStack(alignment: .leading, spacing: 0) {
      if let q = m.quote { quote(q, me: false) }
      if plain {
        Text(m.line).tenseigoText(ts.type.body).foregroundStyle(ts.colors.text).fixedSize(horizontal: false, vertical: true)
      } else {
        TRubyText(m.line).foregroundStyle(ts.colors.text)
      }
      if let pron = m.pron { Text(pron).tenseigoText(ts.type.pron).foregroundStyle(ts.colors.pron) }
      if let meaning = m.meaning { Text(meaning).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).padding(.top, TenseigoSpace.s1) }
      if let f = m.footer { TFlowLayout(spacing: TenseigoSpace.s2, lineSpacing: TenseigoSpace.s2) { f }.padding(.top, TenseigoSpace.s3) }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    if let name = m.name {
      paragraph.accessibilityElement(children: .contain).accessibilityLabel(TenseigoMessages.fill(ts.messages.learn.bubbleOf, ["name": name]))
    } else {
      paragraph
    }
  }

  private func bubble(_ m: TChatMessage, me: Bool, continued: Bool, @ViewBuilder footer: () -> some View) -> some View {
    let t = ts.messages.ui
    return TSpeakerBubble(
      name: m.name ?? (me ? meName ?? t.chatMe : ""), avatarText: m.avatarText, avatarSrc: m.avatarSrc, tone: Self.tone(m), side: me ? .me : .other,
      line: m.line, pron: m.pron, meaning: m.meaning, revealable: Self.hides(m, plain: plain), plain: plain,
      identity: me && !showMeIdentity ? .hidden : continued ? .continued : .show
    ) {
      if let q = m.quote { quote(q, me: me) }
    } footer: {
      footer()
    }
  }

  private func quote(_ q: TChatMessage.Quote, me: Bool) -> some View {
    let t = ts.messages.ui
    return VStack(alignment: .leading, spacing: 0) {
      Text(q.name).tenseigoText(ts.type.caption, weight: .semibold).lineLimit(1)
      Text(q.text).tenseigoText(ts.type.caption).lineLimit(2)
    }
    .foregroundStyle(ts.colors.textMuted)
    .padding(.horizontal, TenseigoSpace.s3)
    .padding(.vertical, TenseigoSpace.s2)
    .frame(maxWidth: .infinity, alignment: .leading)
    .background(me ? ts.colors.surface : ts.colors.surface2, in: RoundedRectangle(cornerRadius: TenseigoRadius.md))
    .padding(.bottom, TenseigoSpace.s2)
    .accessibilityElement(children: .combine)
    .accessibilityLabel("\(TenseigoMessages.fill(t.chatReplyTo, ["name": q.name])), \(q.text)")
  }

  @ViewBuilder
  private func statusLine(_ m: TChatMessage, me: Bool) -> some View {
    let t = ts.messages.ui
    HStack(spacing: TenseigoSpace.s2) {
      if m.status == .failed, let retry = m.onRetry {
        TButton(t.chatRetry, variant: .ghost, size: .sm, leadingIcon: TIcon(.rotateCw), action: retry)
      }
      if let s = m.status {
        let look = Self.look(s, ts.colors, t)
        HStack(spacing: TenseigoSpace.s1) {
          TIcon(look.icon, size: .sm)
          Text(look.text).tenseigoText(ts.type.caption)
        }
        .foregroundStyle(look.color)
      }
      if let time = m.time { Text(time).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textSubtle) }
    }
  }

  /// 입력 중 — 그 사람 이름이 달린 말풍선에 점 셋(웹과 같다, otherStyle .text 면 점만). 폭은 내용만큼
  @ViewBuilder
  private func typingRow(_ who: String) -> some View {
    Group {
      if otherStyle == .text {
        typingDots
      } else {
        TSpeakerBubble(name: who, line: "", revealable: false) {
        } footer: {
          typingDots
        }
        .fixedSize(horizontal: true, vertical: false)
      }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(TenseigoMessages.fill(ts.messages.ui.chatTyping, ["name": who]))
  }

  private var typingDots: some View {
    HStack(spacing: TenseigoSpace.s1) {
      ForEach(0..<3, id: \.self) { i in
        Circle().fill(ts.colors.textSubtle)
          .frame(width: TenseigoSpace.s2, height: TenseigoSpace.s2)
          .modifier(TypingDot(index: i, reduceMotion: ts.reduceMotion))
      }
    }
    .frame(height: TenseigoSpace.s5)
  }

  nonisolated static func look(_ s: TChatMessage.Status, _ c: TenseigoColors, _ t: TenseigoMessages.UI) -> (icon: TIcon.Name, text: String, color: Color) {
    switch s {
    case .sending: (.clock, t.chatSending, c.textSubtle)
    case .sent: (.check, t.chatSent, c.textSubtle)
    case .read: (.checkCheck, t.chatRead, c.accentStrong)
    case .failed: (.circleAlert, t.chatFailed, c.danger)
    }
  }

  nonisolated static var bubbleWidth: CGFloat { 0.88 } // tokens-only: 웹 말풍선 최대 폭 max-w-[88%]

  /// 말풍선 최대 폭 — 가운데 열(굴림 칸 폭과 sheet.maxWidth 중 작은 쪽)에서 안쪽 여백을 뺀 줄 폭의 88%
  nonisolated static func bubbleMaxWidth(container: CGFloat) -> CGFloat {
    (Swift.min(container, TenseigoComponent.Sheet.maxWidth) - TenseigoSpace.s4 * 2) * bubbleWidth
  }

  /// 얼굴 색 — 정하지 않으면 상대 accent · 나 neutral(웹 `msg.tone ?? (me ? 'neutral' : 'accent')`)
  nonisolated static func tone(_ m: TChatMessage) -> TAvatarTone {
    m.tone ?? (m.side == .me ? .neutral : .accent)
  }

  /// 상대 대사를 가려 둘지 — 내 말은 늘 보이고, 정하지 않으면 일반 대화가 아닐 때 가린다
  nonisolated static func hides(_ m: TChatMessage, plain: Bool) -> Bool {
    m.side == .me ? false : (m.revealable ?? !plain)
  }

  /// 상대의 새 말을 읽어 줄 글 — 가린 대사는 「누구의 대사」 만(먼저 소리로 듣게), 보이는 대사는 일본어 음성으로(plain 은 언어를 정하지 않음). 내 말은 없음
  /// `text` 는 otherStyle .text — 글 문단은 늘 보이므로 가리지 않는다
  nonisolated static func announcement(_ m: TChatMessage, plain: Bool, text: Bool = false, bubbleOf: String) -> AttributedString? {
    guard m.side == .other else { return nil }
    if !text, hides(m, plain: plain) { return AttributedString(TenseigoMessages.fill(bubbleOf, ["name": m.name ?? ""])) }
    var text = AttributedString(plain ? m.line : Ruby.plain(m.line))
    if !plain { text.languageIdentifier = "ja" }
    return text
  }

  /// 위 끝에서 칸 한 장 높이 안인가 — 그렇다면 앞쪽 묶음을 미리 부른다(웹 `isNearTop`)
  nonisolated static func isNearTop(offset: CGFloat, visible: CGFloat) -> Bool {
    offset <= visible
  }

  /// 이어 말하기 — 맨 앞 말은 이어 말할 앞 말이 없다
  nonisolated static func isContinued(_ m: TChatMessage, first: String?) -> Bool {
    m.continued && m.id != first
  }

  /// 말 목록이 어떻게 바뀌었나 — 앞에 붙은 말 수(prepended)는 새 말이 아니다. 새 말(appended)은 늘어났고 마지막 말이 바뀐 것(웹 `listChange`).
  /// replaced 는 지난 첫 말이 사라졌다(목록을 통째로 바꿈)
  nonisolated static func listChange(previous: TChatTail, ids: [String]) -> (prepended: Int, appended: Bool, replaced: Bool) {
    let at = previous.first.flatMap { ids.firstIndex(of: $0) }
    return (at ?? 0, ids.count > previous.count && ids.last != previous.last, previous.first != nil && at == nil)
  }

  /// 보이는 영역 위끝에 걸친 줄(없으면 맨 위 줄)이 내용 속에서 움직인 만큼 — 이만큼 굴리면 그 줄이 화면에서 제자리다.
  /// 위쪽에 말이 붙거나 맨 위 줄 높이가 바뀌면 보이는 줄이 모두 같이 밀리고, 보이는 영역 안의 말풍선이 자란 것은 위끝 줄을 밀지 않는다.
  /// 맨 아래에서의 거리(웹)는 쓰지 않는다 — 지연 목록은 아직 그리지 않은 아래 줄 높이를 어림해 전체 높이가 함께 흔들린다
  nonisolated static func anchorShift(rows: [String: CGFloat], shifts: [String: CGFloat], fresh: Set<String>, viewTop: CGFloat) -> CGFloat {
    // 바뀌기 전 자리로 비교한다 — 이번에 처음 그려진 줄(앞에 막 붙은 말)은 이전 자리가 없어 기준이 될 수 없다
    let before = rows.compactMap { id, y -> (String, CGFloat)? in
      fresh.contains(id) ? nil : (id, y - (shifts[id] ?? 0))
    }
    let anchor = before.filter { $0.1 <= viewTop }.max { $0.1 < $1.1 } ?? before.min { $0.1 < $1.1 }
    guard let anchor else { return 0 }
    return shifts[anchor.0] ?? 0
  }

  /// 말 사이 간격 — 맨 앞은 0, 이어 말하면 space.2(구분선이 끼면 그대로 space.4)
  nonisolated static func rowGap(index: Int, continued: Bool, divider: Bool) -> CGFloat {
    index == 0 ? 0 : continued && !divider ? TenseigoSpace.s2 : TenseigoSpace.s4
  }

  /// 굴림 자리가 바뀔 때 할 일 — follow 맨 아래에 붙어 있는데 내용이 자라거나(받아 쓰는 중) 보이는 칸이 줄면(입력 줄이 자람 · 키보드) 맨 아래로,
  /// ask 위 끝에서 칸 한 장 안이고 앞쪽 묶음이 기다리는 중이면 부른다(실패 뒤에는 「다시 시도」로만). `olderStatus` 가 nil 이면 앞쪽 불러오기가 없다
  nonisolated static func scrollStep(old: TChatScrollSpot, new: TChatScrollSpot, atBottom: Bool, olderStatus: TLoadMore.Status?) -> (follow: Bool, ask: Bool) {
    if atBottom, new.height > old.height || new.room < old.room { return (true, false) }
    return (false, new.top && olderStatus == .idle)
  }

  /// 앞쪽 묶음을 지금 불러도 되나 — 이번 차례에 아직 안 불렀거나, 실패한 뒤의 「다시 시도」(웹 `canAskOlder`)
  nonisolated static func canAskOlder(asked: Bool, status: TLoadMore.Status) -> Bool {
    !asked || status == .error
  }

  /// 맨 아래에서 space.12 안이면 붙어 있다고 본다 — 새 말이 오면 따라 내려간다(웹 `isNearBottom`)
  nonisolated static func isNearBottom(contentHeight: CGFloat, offset: CGFloat, visible: CGFloat) -> Bool {
    contentHeight - offset - visible <= TenseigoSpace.s12
  }
}

/// 입력 중 점 — 차례로 숨 쉬고, 동작 줄이기면 멈춘다
private struct TypingDot: ViewModifier {
  let index: Int
  let reduceMotion: Bool

  func body(content: Content) -> some View {
    if reduceMotion {
      content
    } else {
      content.phaseAnimator([TypingDot.dim, 1]) { view, o in view.opacity(o) } animation: { _ in
        TenseigoEase.standard(TenseigoDuration.deliberate).delay(TenseigoDuration.fast * Double(index))
      }
    }
  }

  static let dim = 0.3 // tokens-only: 웹 입력 중 점의 옅은 투명도
}

/// 굴림 자리 — 맨 아래 · 위 끝 근처인지, 내용 높이, 안쪽 여백(입력 줄 · 키보드)을 뺀 보이는 칸 높이
struct TChatScrollSpot: Equatable {
  let near: Bool
  let top: Bool
  let height: CGFloat
  let room: CGFloat
  /// 보이는 영역 위끝의 내용 속 위치(ScrollPosition 의 y 와 같은 기준)
  var viewTop: CGFloat = 0
}

/// 굴림 기록 — 관찰하지 않는 상자라 굴릴 때마다 적어도 화면을 다시 그리지 않는다
private final class ScrollMemo {
  var rows: [String: CGFloat] = [:]
  var shifts: [String: CGFloat] = [:]
  var fresh: Set<String> = []
  var viewTop: CGFloat = 0
  var flushQueued = false
}

/// 앞쪽 묶음 차례 — 상태나 첫 말이 바뀌면 다시 부를 수 있다
private struct OlderTurn: Equatable {
  let status: TLoadMore.Status
  let first: String?
}

/// fitMine — 말풍선을 글 길이만큼(받은 폭이 최대). 꺼져 있으면 받은 폭을 다 쓴다
private struct FitWidth: ViewModifier {
  let fits: Bool
  let alignment: Alignment

  func body(content: Content) -> some View {
    if fits {
      FitWidthLayout { content }.frame(maxWidth: .infinity, alignment: alignment)
    } else {
      content
    }
  }
}

/// 한 자식을 자기 이상적인 폭과 받은 폭 중 작은 쪽으로 — 긴 글은 받은 폭에서 줄바꿈한다
private struct FitWidthLayout: Layout {
  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    guard let child = subviews.first else { return .zero }
    let ideal = child.sizeThatFits(.unspecified).width
    let width = Swift.min(ideal, proposal.width ?? ideal)
    return child.sizeThatFits(ProposedViewSize(width: width, height: proposal.height))
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    subviews.first?.place(at: bounds.origin, proposal: ProposedViewSize(width: bounds.width, height: bounds.height))
  }
}

/// 말 수와 첫 · 마지막 말 — 앞에 붙었는지 · 새 말이 붙었는지 · 지워졌는지를 가른다
struct TChatTail: Equatable {
  let count: Int
  let first: String?
  let last: String?
}
