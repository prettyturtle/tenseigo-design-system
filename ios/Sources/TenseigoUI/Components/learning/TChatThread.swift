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
  /// 아직 확정되지 않은 말 — 글자 줄 없이 말풍선 바탕과 대사 글자만 옅게(TSpeakerBubble faded). 확정할 때 id 를 바꾸지 않는다
  public let pending: TChatPending?
  /// 임시 줄 — 기다리는 동안 맨 끝에 두는 뼈대 말풍선처럼 곧 사라지거나 같은 id 로 풀릴 줄. 새 말 판정(animateNew) · 「새 메시지 보기」의 기준점으로 삼지 않고, 화면 읽기에서 숨긴다
  public let transient: Bool
  /// 이 말만 일반 채팅 글로(true) · 후리가나 대사로(false) — nil 이면 대화의 plain. 한국어 설명과 일본어 대사를 한 대화에 섞을 때
  public let plain: Bool?
  /// 이 말이 plain 일 때 `{漢字|かんじ}` 만 후리가나로 그릴지 — nil 이면 대화의 plainRuby. 학습자가 친 글처럼 { | } 를 글 그대로 둘 말은 false
  public let plainRuby: Bool?
  public let footer: AnyView?

  /// `line` 은 `{漢字|かんじ}` 표기(plain 대화면 글 그대로). `revealable` 은 상대 대사를 가려 둘지(기본: 일반 대화가 아니면 가림, 내 말은 늘 보임).
  /// `avatarSrc` 는 얼굴 그림 주소. `onRetry` 는 status 가 failed 일 때 「다시 시도」. `pending` 은 보내는 중 · 받아 적는 중(status 와 따로 — 글자 줄 없이 옅게만). `footer` 는 말풍선 아래 줄(보통 `AnyView(TAudioButton(src:, size: .sm))` — 다시 듣기)
  public init(id: String, side: Side, name: String? = nil, line: String, pron: String? = nil, meaning: String? = nil, time: String? = nil, avatarText: String? = nil, avatarSrc: String? = nil, tone: TAvatarTone? = nil, revealable: Bool? = nil, status: Status? = nil, onRetry: (() -> Void)? = nil, quote: Quote? = nil, divider: String? = nil, continued: Bool = false, pending: TChatPending? = nil, transient: Bool = false, plain: Bool? = nil, plainRuby: Bool? = nil, footer: AnyView? = nil) {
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
    self.pending = pending
    self.transient = transient
    self.plain = plain
    self.plainRuby = plainRuby
    self.footer = footer
  }
}

/// 확정 전 말 — sending 보내는 중 · listening 음성 입력으로 받아 적는 중. 화면 읽기는 대사 줄의 값으로 「보내는 중」 · 「듣는 중」을 읽는다
public enum TChatPending: Sendable, CaseIterable {
  case sending, listening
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
  private let plainRuby: Bool
  private let otherStyle: TChatOtherStyle
  private let showMeIdentity: Bool
  private let fitMine: Bool
  private let olderStatus: TLoadMore.Status
  private let onLoadOlder: (() -> Void)?
  private let animateNew: Bool
  /// 메시지 칸의 최대 폭 — 굴림 칸은 바깥 폭 그대로(막대는 오른쪽 끝, 양옆 여백에서도 굴러감) 두고 내용만 가운데로. nil 이면 sheet.maxWidth(지금 그대로)
  private let contentMaxWidth: CGFloat?
  private let composer: Composer
  /// 앱이 말 한 줄을 꾸미는 자리(웹 className · data) — 없으면 줄을 감싸지 않는다
  private var rowModifier: ((TChatMessage, AnyView) -> AnyView)?
  @State private var atBottom = true
  @State private var unread = false
  @State private var position = ScrollPosition()
  /// 줄마다의 내용 속 위치 · 보이는 영역 위끝 · 기준 줄 — 굴릴 때마다 적지만 화면을 다시 그리지 않게 관찰하지 않는 상자에 둔다
  @State private var memo = ScrollMemo()
  /// 지금 앞에 붙어 있는 말 수 — 앞쪽 묶음을 읽어 줄 때(「N개를 더 불러왔어요」)
  @State private var olderCount = 0
  /// 이번 차례(상태 · 첫 말이 바뀌기 전)에 앞쪽 묶음을 이미 불렀나 — 위 끝 근처 굴림과 맨 위 줄이 같이 불러도 한 번만
  @State private var olderAsked = false
  /// 지난 차례에 본 말 — 처음 그림 전에는 nil(처음 그린 말은 새 말이 아니다). animateNew 를 나중에 켜도 이미 있던 말이 올라오지 않게 늘 적는다
  @State private var seen: TChatSeen?
  @Environment(\.tenseigo) private var ts

  private static var bottomID: String { "tenseigo-chat-bottom" }

  /// 가운데 열 폭 — 앱이 준 contentMaxWidth, 없으면 sheet.maxWidth
  private var columnWidth: CGFloat { contentMaxWidth ?? TenseigoComponent.Sheet.maxWidth }

  /// `typing` 을 주면 그 사람이 입력 중인 점 세 개가 맨 아래에. `plain` 은 일반 채팅(대사를 풀지 않고 상대 말도 가리지 않는다 — 말마다 TChatMessage.plain 이 이긴다), `plainRuby` 는 plain 인 말 안의 `{漢字|かんじ}` 만 후리가나로. `composer` 는 아래 입력 자리.
  /// `otherStyle: .text` 는 상대 말을 말풍선 없는 글 문단으로(상대가 한 명뿐인 AI 튜터처럼), `showMeIdentity: false` 는 내 이름 · 얼굴을 숨기고, `fitMine` 은 내 말풍선을 글 길이만큼(최대 88%).
  /// `onLoadOlder` 는 위 끝 근처까지 올리면 부른다 — 받은 말은 messages 앞에 붙이고, 더 없으면 빼지 말고 `olderStatus: .end`.
  /// `animateNew` 는 화면이 뜬 뒤 뒤에 붙은 말이 아래에서 올라오며 나타난다(한 번에 여럿이면 차례로). 처음 그린 말 · 앞에 붙인 말은 움직이지 않는다
  public init(messages: [TChatMessage], typing: String? = nil, meName: String? = nil, label: String? = nil, plain: Bool = false, plainRuby: Bool = false, otherStyle: TChatOtherStyle = .bubble, showMeIdentity: Bool = true, fitMine: Bool = false, olderStatus: TLoadMore.Status = .idle, onLoadOlder: (() -> Void)? = nil, animateNew: Bool = false, contentMaxWidth: CGFloat? = nil, @ViewBuilder composer: () -> Composer = { EmptyView() }) {
    self.messages = messages
    self.typing = typing
    self.meName = meName
    self.label = label
    self.plain = plain
    self.plainRuby = plainRuby
    self.otherStyle = otherStyle
    self.showMeIdentity = showMeIdentity
    self.fitMine = fitMine
    self.olderStatus = olderStatus
    self.onLoadOlder = onLoadOlder
    self.animateNew = animateNew
    self.contentMaxWidth = contentMaxWidth
    self.composer = composer()
  }

  /// `rowModifier` 는 말 한 줄(구분선 · 말풍선 · 시각 줄)을 앱이 꾸미는 자리 — 웹의 className · data 대신. 검색으로 찾은 말 칠하기 등.
  /// 줄 높이를 바꾸는 꾸밈(여백 · 테두리)은 그 말이 처음 그려질 때부터 주고, 투명도 · 이동은 쓰지 않는다(옅음 · 보던 자리 지키기와 겹친다)
  public init<Row: View>(messages: [TChatMessage], typing: String? = nil, meName: String? = nil, label: String? = nil, plain: Bool = false, plainRuby: Bool = false, otherStyle: TChatOtherStyle = .bubble, showMeIdentity: Bool = true, fitMine: Bool = false, olderStatus: TLoadMore.Status = .idle, onLoadOlder: (() -> Void)? = nil, animateNew: Bool = false, contentMaxWidth: CGFloat? = nil, @ViewBuilder rowModifier: @escaping (_ message: TChatMessage, _ row: AnyView) -> Row, @ViewBuilder composer: () -> Composer = { EmptyView() }) {
    self.init(messages: messages, typing: typing, meName: meName, label: label, plain: plain, plainRuby: plainRuby, otherStyle: otherStyle, showMeIdentity: showMeIdentity, fitMine: fitMine, olderStatus: olderStatus, onLoadOlder: onLoadOlder, animateNew: animateNew, contentMaxWidth: contentMaxWidth, composer: composer)
    self.rowModifier = { AnyView(rowModifier($0, $1)) }
  }

  public var body: some View {
    let t = ts.messages.ui
    // 렌더 중에 가른다 — 새 말의 첫 그림부터 숨긴 모양이어야 번쩍이지 않는다. seen 이 바뀐 다음 차례에는 비지만 줄의 등장 상태는 남는다
    let fresh = animateNew ? Self.freshIDs(seen: seen?.all, ids: messages.map(\.id), normal: seen?.normal) : []
    ScrollViewReader { proxy in
      ScrollView {
        VStack(spacing: 0) {
          // 지연 목록 밖에 둔다 — 화면 밖에서 미리 불러도 「불러오는 중」 · 늘어난 수를 읽어 준다
          if onLoadOlder != nil, olderStatus != .end {
            TLoadMore(status: olderStatus, count: olderCount, errorLabel: t.chatOlderError) { askOlder() }
          }
          LazyVStack(alignment: .leading, spacing: 0) {
            ForEach(Array(messages.enumerated()), id: \.element.id) { i, m in
              // 앱의 꾸밈은 줄 안쪽에 — 자리 재기가 꾸민 줄 전체(앱이 더한 여백 포함)를 재야 보던 자리를 지킨다
              decoratedRow(m)
                // 뼈대는 기다리는 동안 읽지 않는다(앱의 꾸밈까지) — 기다림은 앱이 typing 이나 자기 상태 글로 알리고, 같은 id 로 풀린 결과는 새 말로 부품이 읽는다(상대 말만)
                .accessibilityHidden(m.transient)
                // 등장의 이동 · 투명도는 자리 재기 안쪽에 — offset 은 배치를 바꾸지 않고, 그 바깥에서 재는 위치(onGeometryChange)는 offset 전 자리라 보던 자리 지키기를 흔들지 않는다
                .modifier(ChatArrival(order: fresh.firstIndex(of: m.id), reduceMotion: ts.reduceMotion))
                // 내용 속 위치는 굴려도 그대로고, 위쪽이 바뀔 때만 움직인다 — 그만큼 되굴려 보던 말을 제자리에(간격을 빼고 재야 첫 줄 간격이 생겨도 같이 밀린다)
                .onGeometryChange(for: CGFloat.self) { $0.frame(in: .named(chatContentSpace)).minY } action: { y in rowMoved(m.id, y, proxy) }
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
        // 넓은 화면(아이패드)에서는 가운데 열(contentMaxWidth, 기본 sheet.maxWidth) — 말풍선이 화면 폭을 따라 끝없이 늘지 않게. 값만 바뀌어 켜고 꺼도 굴림 자리 · 펼침이 그대로
        .frame(maxWidth: columnWidth)
        .frame(maxWidth: .infinity)
        .coordinateSpace(.named(chatContentSpace))
      }
      // 처음에만 맨 아래에서 시작한다 — 내용이 자랄 때의 기준점으로 쓰면 위로 올려 읽던 자리가 밀린다
      .defaultScrollAnchor(.bottom, for: .initialOffset)
      .scrollPosition($position)
      .onScrollGeometryChange(for: TChatScrollSpot.self) { g in
        Self.scrollSpot(contentHeight: g.contentSize.height, offsetY: g.contentOffset.y, insetTop: g.contentInsets.top, container: g.containerSize.height)
      } action: { old, new in
        let step = Self.scrollStep(old: old, new: new, atBottom: atBottom, olderStatus: onLoadOlder == nil ? nil : olderStatus)
        if step.follow {
          proxy.scrollTo(Self.bottomID, anchor: .bottom)
          return
        }
        // 맨 아래에서 벗어났다고 보는 것은 사람이 굴렸을 때만 — iOS 26 은 화면이 밀려 들어오는 동안 굴림 자리를 위끝으로 한 번 되돌려,
        // 그것까지 읽으면 처음부터 맨 아래를 놓치고 키보드 · 새 말을 따라가지 않는다(iOS 26.5 시뮬레이터)
        if let keep = Self.keepsBottom(near: new.near, userScrolling: memo.userScrolling) { atBottom = keep }
        if new.near { unread = false }
        if step.ask { askOlder() }
      }
      // 보이는 영역 위끝(ScrollPosition 의 y 와 같은 기준) — 줄이 움직인 차례가 끝나기 전에는 기준 줄을 바꾸지 않는다(바뀌기 전 자리를 지켜야 하므로)
      .onScrollPhaseChange { _, phase in memo.userScrolling = phase == .interacting || phase == .decelerating }
      .onScrollGeometryChange(for: CGFloat.self) { $0.contentOffset.y + $0.contentInsets.top } action: { _, top in
        memo.viewTop = top
        if !memo.flushQueued, memo.pending == nil { memo.anchor = Self.anchor(rows: memo.rows, viewTop: top) }
      }
      // 임시 줄은 빼고 견준다 — 뼈대 앞에 붙은 말 · 같은 id 로 풀린 결과는 새 말이고, 뼈대가 생기고 사라지는 것은 아니다
      .onChange(of: Self.realTail(messages)) { old, _ in
        let change = Self.newMessages(previous: old, messages: messages)
        // 목록을 통째로 바꿨으면(대화 전환) 앞쪽 수도 처음부터
        if change.replaced { olderCount = 0 }
        if change.prepended > 0 {
          olderCount += change.prepended
          // 늘어난 수는 맨 위 줄(TLoadMore)이 읽는다 — 끝이면 그 줄이 없으니 여기서
          if olderStatus == .end { AccessibilityNotification.Announcement(TenseigoMessages.fill(ts.messages.ui.loadMoreLoaded, ["n": change.prepended])).post() }
        }
        follow(proxy, grew: change.appended)
        // 앞에 붙인 옛 말 · 지운 말 때문에 마지막이 바뀐 것은 새 말이 아니다
        if change.appended, let m = messages.last(where: { !$0.transient }), let text = Self.announcement(m, plain: Self.plainHere(m, plain), ruby: Self.rubyHere(m, plain: plain, plainRuby: plainRuby), text: otherStyle == .text, bubbleOf: ts.messages.learn.bubbleOf, note: Self.pendingNote(m.pending, ts.messages.ui)) {
          AccessibilityNotification.Announcement(text).post()
        }
      }
      // 상태나 첫 말이 바뀌면 다음 차례 — 앱이 loading 으로 바꾼 것은 아직 같은 차례(늦게 온 부름이 두 번째로 통과하지 않게)
      .onChange(of: OlderTurn(status: olderStatus, first: messages.first?.id)) { _, new in if new.status != .loading { olderAsked = false } }
      .onChange(of: typing) { _, _ in follow(proxy, grew: false) }
      // 뼈대만 생기거나 사라져도 맨 아래에 붙어 있으면 따라간다(새 말은 아니다)
      .onChange(of: TChatTail(count: messages.count, first: messages.first?.id, last: messages.last?.id)) { _, _ in follow(proxy, grew: false) }
      // 보통 말 id 는 매 차례 새로 — 누적하면 같은 id 로 풀린 줄을 잘못 센다
      .onChange(of: TChatSeen(messages), initial: true) { _, now in seen = now }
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

  /// 줄의 내용 속 위치가 바뀌었다 — 같은 차례에 바뀐 줄을 모아 한 번에 맞춘다
  private func rowMoved(_ id: String, _ y: CGFloat, _ proxy: ScrollViewProxy) {
    memo.rows[id] = y
    guard !memo.flushQueued else { return }
    memo.flushQueued = true
    Task { @MainActor in
      memo.flushQueued = false
      keepAnchor(proxy)
    }
  }

  /// 바뀌기 전에 적어 둔 기준 줄을 같은 자리(위끝에서의 거리)로 되굴린다.
  /// 화면 한 장보다 큰 묶음이 붙어 기준 줄이 지연 목록에서 빠졌으면 먼저 그 줄로 굴려 그리게 하고, 그려지면 거리를 맞춘다
  private func keepAnchor(_ proxy: ScrollViewProxy) {
    defer { if memo.pending == nil { memo.anchor = Self.anchor(rows: memo.rows, viewTop: memo.viewTop) } }
    // 맨 아래를 따라가는 중이면 아래 붙이기가 맡는다
    guard !atBottom, let a = memo.pending ?? memo.anchor else {
      memo.pending = nil
      return
    }
    guard let y = memo.rows[a.id] else {
      // 지운 말이면 기다릴 줄이 없고(그 아래 줄은 지운 높이만큼 올라온다), 한 번 굴려도 안 그려지면 사용자를 계속 끌어당기지 않게 놓는다 — defer 가 지금 자리로 다시 잡는다
      guard memo.pending == nil, messages.contains(where: { $0.id == a.id }) else {
        memo.pending = nil
        return
      }
      memo.pending = a
      proxy.scrollTo(a.id, anchor: .top)
      return
    }
    memo.pending = nil
    let target = Self.keptY(rowY: y, gap: a.gap)
    guard abs(target - memo.viewTop) >= 0.5 else { return }
    // hako-debt: 관성으로 굴러가는 중에 앞쪽이 붙으면 이 되굴림이 관성을 끊는다(밀리는 것보다 낫다고 봄) — 실기기에서 거슬리면 onScrollPhaseChange 로 굴림이 멈출 때까지 미룬다
    position.scrollTo(y: target)
    memo.viewTop = target
  }

  /// 맨 아래면 바로 따라가고(웹처럼 움직임 없이), 위에서 읽는 중이면 새 말이 늘었을 때만 「새 메시지 보기」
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
  private func decoratedRow(_ m: TChatMessage) -> some View {
    if let rowModifier { rowModifier(m, AnyView(row(m))) } else { row(m) }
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
        .containerRelativeFrame(.horizontal, alignment: me ? .trailing : .leading) { w, _ in Self.bubbleMaxWidth(container: w, column: columnWidth) }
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
    // 대화 안에서는 늘 Bool — false 여야 확정 때 색 전환이 걸린다(nil 이면 움직임 없음)
    let faded = m.pending != nil
    let paragraph = VStack(alignment: .leading, spacing: 0) {
      if let q = m.quote { quote(q, me: false) }
      // 확정 전이면 대사 글자 색만 옅게 — 바탕이 없으니 글자만(TSpeakerBubble faded 와 같은 규칙)
      Group {
        if Self.rubyHere(m, plain: plain, plainRuby: plainRuby), Ruby.hasReading(m.line) {
          PlainRubyText(source: m.line, style: ts.type.body)
        } else if Self.plainHere(m, plain) {
          Text(m.line).tenseigoText(ts.type.body).fixedSize(horizontal: false, vertical: true)
        } else {
          TRubyText(m.line)
        }
      }
      .animation(SpeakerFade.shift(faded)) { $0.foregroundStyle(SpeakerFade.ink(faded: faded, ts.colors)) }
      .modifier(ChatLineState(note: Self.pendingNote(m.pending, ts.messages.ui), busy: m.pending == .listening))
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
      line: m.line, pron: m.pron, meaning: m.meaning, revealable: Self.hides(m, plain: Self.plainHere(m, plain)), plain: Self.plainHere(m, plain), plainRuby: Self.rubyHere(m, plain: plain, plainRuby: plainRuby),
      identity: me && !showMeIdentity ? .hidden : continued ? .continued : .show,
      faded: m.pending != nil
    ) {
      if let q = m.quote { quote(q, me: me) }
    } footer: {
      footer()
    }
    .linePending(Self.pendingNote(m.pending, t), busy: m.pending == .listening)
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
        // 아이콘과 글을 한 요소로 — 따로 두면 접근성 검사가 ✓✓ 그림을 이름 없는 작은 단추로 본다
        .accessibilityElement(children: .combine)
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
  nonisolated static func bubbleMaxWidth(container: CGFloat, column: CGFloat = TenseigoComponent.Sheet.maxWidth) -> CGFloat {
    (Swift.min(container, column) - TenseigoSpace.s4 * 2) * bubbleWidth
  }

  /// 얼굴 색 — 정하지 않으면 상대 accent · 나 neutral(웹 `msg.tone ?? (me ? 'neutral' : 'accent')`)
  nonisolated static func tone(_ m: TChatMessage) -> TAvatarTone {
    m.tone ?? (m.side == .me ? .neutral : .accent)
  }

  /// 이 말이 일반 채팅 글인가 — 말의 plain 이 대화의 plain 을 이긴다
  nonisolated static func plainHere(_ m: TChatMessage, _ plain: Bool) -> Bool { m.plain ?? plain }

  /// 이 말의 글 안 `{漢字|かんじ}` 를 후리가나로 그릴까 — plain 인 말에서만, 말의 plainRuby 가 대화 값을 이긴다
  nonisolated static func rubyHere(_ m: TChatMessage, plain: Bool, plainRuby: Bool) -> Bool { plainHere(m, plain) && (m.plainRuby ?? plainRuby) }

  /// 상대 대사를 가려 둘지 — 내 말은 늘 보이고, 정하지 않으면 일반 대화가 아닐 때 가린다(plain 은 그 말의 값 — plainHere)
  nonisolated static func hides(_ m: TChatMessage, plain: Bool) -> Bool {
    m.side == .me ? false : (m.revealable ?? !plain)
  }

  /// 상대의 새 말을 읽어 줄 글 — 가린 대사는 「누구의 대사」 만(먼저 소리로 듣게), 보이는 대사는 일본어 음성으로(plain 은 언어를 정하지 않음). 내 말은 없음
  /// `text` 는 otherStyle .text — 글 문단은 늘 보이므로 가리지 않는다. `note` 는 확정 전 상태(pendingNote) — 뒤에 붙여 함께 읽는다
  /// `plain` · `ruby` 는 그 말의 값(plainHere · rubyHere) — ruby 면 후리가나 조각의 한자만 일본어 음성으로
  nonisolated static func announcement(_ m: TChatMessage, plain: Bool, ruby: Bool = false, text: Bool = false, bubbleOf: String, note: String? = nil) -> AttributedString? {
    guard m.side == .other else { return nil }
    var out: AttributedString
    if !text, hides(m, plain: plain) {
      out = AttributedString(TenseigoMessages.fill(bubbleOf, ["name": m.name ?? ""]))
    } else {
      if ruby {
        out = Ruby.plainSpoken(m.line)
      } else {
        out = AttributedString(plain ? m.line : Ruby.plain(m.line))
        if !plain { out.languageIdentifier = "ja" }
      }
    }
    if let note { out += AttributedString(", \(note)") }
    return out
  }

  /// 확정 전 말이 읽어 줄 상태 — 옅음만으로는 알 수 없으니 글로. 확정되면(nil) 따로 읽지 않는다
  nonisolated static func pendingNote(_ p: TChatPending?, _ t: TenseigoMessages.UI) -> String? {
    switch p {
    case .sending: t.chatSending
    case .listening: t.chatListening
    case nil: nil
    }
  }

  /// 새로 나타날 말(웹 `freshIds`) — 기준점(지난 차례에 보통 말이던 말 중 지금도 남은 마지막 말)보다 뒤의 처음 보는 말. seen 이 nil 이면 처음 그림이라 없다.
  /// 앞에 붙인 말 · 사이에 끼운 말 · 통째 교체(지난 보통 말이 하나도 안 남음)는 아니고, 보통 말 없이 시작했으면(빈 대화 · 임시 줄만) 처음 온 말부터 새 말이다.
  /// `normal` 은 지난 차례에 임시 줄(transient)이 아니던 id — 안 주면 seen 과 같아 임시 줄 없는 규칙 그대로
  nonisolated static func freshIDs(seen: Set<String>?, ids: [String], normal: Set<String>? = nil) -> [String] {
    guard let seen else { return [] }
    let normal = normal ?? seen
    let anchor = ids.lastIndex(where: normal.contains)
    if anchor == nil, !normal.isEmpty { return [] }
    return ids[(anchor.map { $0 + 1 } ?? 0)...].filter { !seen.contains($0) }
  }

  /// 「새 메시지 보기」 · 새 말 읽기의 판정 — 임시 줄을 뺀 목록으로 견준다(웹 ChatThread 의 listChange(real) 호출).
  /// 뼈대만 생기거나 사라지면 아니고, 뼈대 앞에 붙은 말 · 같은 id 로 그 자리에서 풀린 결과는 새 말이다
  nonisolated static func newMessages(previous: TChatTail, messages: [TChatMessage]) -> (prepended: Int, appended: Bool, replaced: Bool) {
    listChange(previous: previous, ids: messages.filter { !$0.transient }.map(\.id))
  }

  /// 임시 줄을 뺀 목록의 말 수와 첫 · 마지막 말
  nonisolated static func realTail(_ messages: [TChatMessage]) -> TChatTail {
    let real = messages.filter { !$0.transient }
    return TChatTail(count: real.count, first: real.first?.id, last: real.last?.id)
  }

  /// 한 번에 온 말의 n번째가 기다릴 시간 — motion.stagger 간격, 많아도 base 안에 움직이기 시작한다(웹 `staggerDelay`)
  nonisolated static func staggerDelay(order: Int) -> Double {
    Swift.min(Double(order) * TenseigoMotion.stagger, TenseigoDuration.base)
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

  /// 기준 줄 — 보이는 영역 위끝에 걸친 줄(없으면 가장 위 줄)과 위끝에서의 거리. 위쪽에 말이 붙거나 맨 위 줄 높이가 바뀌어도 이 거리를 지키면 보던 말이 제자리다.
  /// 보이는 영역 안의 말풍선이 자라는 것은 위끝 줄을 밀지 않는다. 맨 아래에서의 거리(웹)는 쓰지 않는다 — 지연 목록은 아직 그리지 않은 아래 줄 높이를 어림해 전체 높이가 함께 흔들린다
  nonisolated static func anchor(rows: [String: CGFloat], viewTop: CGFloat) -> TChatAnchor? {
    let pick = rows.filter { $0.value <= viewTop }.max { $0.value < $1.value } ?? rows.min { $0.value < $1.value }
    return pick.map { TChatAnchor(id: $0.key, gap: $0.value - viewTop) }
  }

  /// 기준 줄이 새 자리(내용 속)에 있을 때 보이는 영역 위끝이 가야 할 곳
  nonisolated static func keptY(rowY: CGFloat, gap: CGFloat) -> CGFloat { rowY - gap }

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

  /// 굴림 자리 — containerSize 는 위 막대 · 입력 줄(contentInsets)을 이미 뺀 보이는 칸이고, 보이는 칸 위끝은 contentOffset + 위 inset 이다.
  /// 위 inset 을 빼먹으면 막대가 있는 화면에서 맨 아래인데도 멀다고 본다
  nonisolated static func scrollSpot(contentHeight: CGFloat, offsetY: CGFloat, insetTop: CGFloat, container: CGFloat) -> TChatScrollSpot {
    let top = offsetY + insetTop
    return TChatScrollSpot(
      near: isNearBottom(contentHeight: contentHeight, offset: top, visible: container),
      top: isNearTop(offset: top, visible: container),
      height: contentHeight,
      room: container
    )
  }

  /// 맨 아래 붙음을 어떻게 바꾸나 — 맨 아래면 붙고(true), 사람이 굴려 벗어났을 때만 떨어진다(false). 그 밖(화면 배치 · 프로그램 굴림)은 그대로(nil)
  nonisolated static func keepsBottom(near: Bool, userScrolling: Bool) -> Bool? {
    near ? true : userScrolling ? false : nil
  }

  /// 맨 아래에서 space.12 안이면 붙어 있다고 본다 — 새 말이 오면 따라 내려간다(웹 `isNearBottom`)
  nonisolated static func isNearBottom(contentHeight: CGFloat, offset: CGFloat, visible: CGFloat) -> Bool {
    contentHeight - offset - visible <= TenseigoSpace.s12
  }
}

/// 새 말 등장(animateNew) — 첫 그림부터 숨긴 모양으로 시작해 차례로 아래에서 space.2 올라온다(동작 줄이기는 투명도만, standard).
/// 새 말이 아니면(order nil) 처음부터 보이는 모양이고, 등장 상태는 줄마다 남아 다음 차례에 새 말이 아니게 되어도 이어서 움직인다
private struct ChatArrival: ViewModifier {
  let order: Int?
  let reduceMotion: Bool
  @State private var shown: Bool

  init(order: Int?, reduceMotion: Bool) {
    self.order = order
    self.reduceMotion = reduceMotion
    _shown = State(initialValue: order == nil)
  }

  func body(content: Content) -> some View {
    let state = AppearState.at(shown: shown, reduceMotion: reduceMotion)
    content
      .opacity(state.opacity)
      .offset(y: state.offsetY)
      .onAppear {
        guard !shown else { return }
        let ease = reduceMotion ? TenseigoEase.standard(TenseigoDuration.base) : TenseigoEase.enter(TenseigoDuration.base)
        withAnimation(ease.delay(TChatThread<EmptyView>.staggerDelay(order: order ?? 0))) { shown = true }
      }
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
      // 단계마다 점 순서만큼 쉬고 deliberate 에 움직인다(dim → 1 → dim)
      content.keyframeAnimator(initialValue: TypingDot.dim, repeating: true) { view, o in view.opacity(o) } keyframes: { _ in
        LinearKeyframe(TypingDot.dim, duration: TenseigoDuration.fast * Double(index))
        LinearKeyframe(1, duration: TenseigoDuration.deliberate, timingCurve: TenseigoCurve.standard)
        LinearKeyframe(1, duration: TenseigoDuration.fast * Double(index))
        LinearKeyframe(TypingDot.dim, duration: TenseigoDuration.deliberate, timingCurve: TenseigoCurve.standard)
      }
    }
  }

  static let dim = 0.3 // tokens-only: 웹 입력 중 점의 옅은 투명도
}

/// 굴림 자리 — 맨 아래 · 위 끝 근처인지, 내용 높이, 안쪽 여백(위 막대 · 입력 줄 · 키보드)을 뺀 보이는 칸 높이
struct TChatScrollSpot: Equatable {
  let near: Bool
  let top: Bool
  let height: CGFloat
  let room: CGFloat
}

/// 보던 자리의 기준 줄 — 줄 id 와 보이는 영역 위끝에서 그 줄 위끝까지의 거리
struct TChatAnchor: Equatable {
  let id: String
  let gap: CGFloat
}

/// 줄들의 내용 속 위치를 재는 좌표 이름 — 제네릭 타입 밖에 두어 Sendable 클로저에서 읽어도 격리 경고가 없다
private let chatContentSpace = "tenseigo-chat-content"

/// 굴림 기록 — 관찰하지 않는 상자라 굴릴 때마다 적어도 화면을 다시 그리지 않는다
private final class ScrollMemo {
  var rows: [String: CGFloat] = [:]
  var viewTop: CGFloat = 0
  var anchor: TChatAnchor?
  /// 지연 목록에서 빠져 그 줄로 굴려 둔 기준 줄 — 그려지면 거리를 맞춘다
  var pending: TChatAnchor?
  var flushQueued = false
  /// 사람이 끌거나 끈 뒤 미끄러지는 중 — 맨 아래에서 벗어난 것을 이때만 믿는다
  var userScrolling = false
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

/// 지난 차례에 본 말 — 전부와 그중 보통 말(임시 줄 아님). 같은 id 가 임시 줄에서 보통 말로 풀려도 바뀐다
struct TChatSeen: Equatable {
  let all: Set<String>
  let normal: Set<String>

  init(_ messages: [TChatMessage]) {
    all = Set(messages.map(\.id))
    normal = Set(messages.filter { !$0.transient }.map(\.id))
  }
}

/// 말 수와 첫 · 마지막 말 — 앞에 붙었는지 · 새 말이 붙었는지 · 지워졌는지를 가른다
struct TChatTail: Equatable {
  let count: Int
  let first: String?
  let last: String?
}
