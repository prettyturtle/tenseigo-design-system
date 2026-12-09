import SwiftUI

/// 말한 사람 쪽 — other 상대(왼쪽) · me 나(오른쪽). 부품의 제네릭과 떼어 두어야 빈 quote · footer 기본값을 추론할 수 있다
public enum TSpeakerSide: Sendable, CaseIterable {
  case other, me
}

/// ja = 일본어 대사가 크게(기본) · sound = 한글 발음이 크게 위, 일본어는 그 아래 작은 글자(소리 중심 단계 — DESIGN.md 1장 예외)
public enum TSpeakerEmphasis: Sendable, CaseIterable {
  case ja, sound
}

/// 얼굴 · 이름 줄 — show 그림(기본) · continued 같은 사람이 이어 말함(얼굴 자리는 빈 칸으로 줄 맞춤, 이름 줄 · 꼬리 없음) · hidden 얼굴 · 이름 줄 없음.
/// 읽어 주는 이름 「{name}의 대사」는 늘 그대로다
public enum TSpeakerIdentity: Sendable, CaseIterable {
  case show, continued, hidden
}

/// 인물 얼굴 + 말풍선. 기본은 글자를 가리고 「글자로 보기」 로 연다 — 가린 줄과 펼친 대사를 같은 칸에 겹쳐 두어 열고 닫아도 말풍선 높이가 그대로다.
/// 펼칠 때 대사 → 발음 → 뜻 순서로 조금씩 늦게 올라온다(동작 줄이기는 투명도만). side: .me 는 좌우를 뒤집고 바탕이 accentSoft(대화의 내 말).
/// faded 는 확정 전(보내는 중 · 받아 적는 중) — 말풍선 바탕과 대사 글자 색만 옅게, 그 밖의 글자는 제 색 그대로
public struct TSpeakerBubble<Quote: View, Footer: View, Badge: View>: View {
  public typealias Side = TSpeakerSide
  public typealias Emphasis = TSpeakerEmphasis
  public typealias Identity = TSpeakerIdentity

  private let name: String
  private let role: String?
  private let avatarText: String?
  private let avatarSrc: String?
  private let tone: TAvatarTone
  private let side: Side
  private let emphasis: Emphasis
  private let line: String
  private let pron: String?
  private let meaning: String?
  private let external: Binding<Bool>?
  private let revealable: Bool
  private let plain: Bool
  private let plainRuby: Bool
  private let progress: Double?
  private let identity: Identity
  private let faded: Bool?
  private let quote: Quote
  private let footer: Footer
  private let badge: Badge
  /// ChatThread 가 단 대사 줄 상태(「보내는 중」 · 「듣는 중」 · 받아 적는 중) — nil 이면 대화 밖이라 줄을 건드리지 않는다. 부품 밖에는 열지 않는다(faded 는 보이는 표시일 뿐)
  private var chatLine: ChatLineState?
  @State private var own: Bool
  @Environment(\.tenseigo) private var ts

  /// `line` 은 `{漢字|かんじ}` 표기 대사(`plain` 이면 글 그대로 — 일반 채팅, 여기에 `plainRuby` 면 글 안의 `{漢字|かんじ}` 만 후리가나로). `revealed` 를 주면 펼침을 부모가 가진다, `revealable: false` 면 늘 보인다.
  /// `avatarSrc` 는 얼굴 그림 주소(TAvatar 와 같은 규칙 — 없거나 못 받으면 avatarText 한 글자).
  /// `identity` 는 얼굴 · 이름 줄(이어 말하면 .continued). `faded` 는 확정 전 옅게(false 면 옅지 않되 true → false 에 색이 스르륵 돌아온다, nil 이면 지금 그대로). `progress` 는 노래방 강조(말한 비율), `quote` 는 대사 칸 맨 위 자리(답장 인용), `footer` 는 말풍선 아래 줄(보통 TAudioButton), `badge` 는 이름 줄 끝의 작은 표시(예: TBondHearts)
  public init(
    name: String,
    role: String? = nil,
    avatarText: String? = nil,
    avatarSrc: String? = nil,
    tone: TAvatarTone = .accent,
    side: Side = .other,
    emphasis: Emphasis = .ja,
    line: String,
    pron: String? = nil,
    meaning: String? = nil,
    revealed: Binding<Bool>? = nil,
    defaultRevealed: Bool = false,
    revealable: Bool = true,
    plain: Bool = false,
    plainRuby: Bool = false,
    progress: Double? = nil,
    identity: Identity = .show,
    faded: Bool? = nil,
    @ViewBuilder quote: () -> Quote = { EmptyView() },
    @ViewBuilder footer: () -> Footer = { EmptyView() },
    @ViewBuilder badge: () -> Badge = { EmptyView() }
  ) {
    self.name = name
    self.role = role
    self.avatarText = avatarText
    self.avatarSrc = avatarSrc
    self.tone = tone
    self.side = side
    self.emphasis = emphasis
    self.line = line
    self.pron = pron
    self.meaning = meaning
    external = revealed
    _own = State(initialValue: defaultRevealed)
    self.revealable = revealable
    self.plain = plain
    self.plainRuby = plainRuby
    self.progress = progress
    self.identity = identity
    self.faded = faded
    self.quote = quote()
    self.footer = footer()
    self.badge = badge()
  }

  private var shown: Bool { !revealable || (external?.wrappedValue ?? own) }
  private var me: Bool { side == .me }
  private var hasFooter: Bool { Footer.self != EmptyView.self }

  public var body: some View {
    let l = ts.messages.learn
    let r = TenseigoComponent.SpeakerBubble.radius, tail = TenseigoComponent.SpeakerBubble.tailRadius
    // 꼬리(작은 모서리)는 얼굴 쪽 위 — 이어 말한 말풍선은 앞 말풍선에 붙어 있으니 꼬리 없이
    let corner = identity == .continued ? r : tail
    let shape = UnevenRoundedRectangle(cornerRadii: RectangleCornerRadii(topLeading: me ? r : corner, bottomLeading: r, bottomTrailing: r, topTrailing: me ? corner : r))
    HStack(alignment: .top, spacing: TenseigoSpace.s3) {
      if !me { face }
      VStack(alignment: me ? .trailing : .leading, spacing: TenseigoSpace.s2) {
        if identity == .show {
          HStack(spacing: TenseigoSpace.s2) {
            HStack(spacing: 0) {
              Text(name).tenseigoText(ts.type.caption, weight: .semibold)
              if let role { Text(" · \(role)").tenseigoText(ts.type.caption) }
            }
            .foregroundStyle(ts.colors.textMuted)
            .lineLimit(1)
            badge
          }
        }
        VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
          ZStack(alignment: .topLeading) {
            if revealable {
              // 투명도 바로 위에 건다 — 막대 안쪽에 걸면 투명도가 움직이지 않아 글자와 막대가 겹쳐 보인다
              placeholder.opacity(shown ? 0 : 1)
                .animation(TenseigoEase.standard(TenseigoDuration.base), value: shown)
            }
            // 가린 동안은 조각마다 자리만 잡고 그리지 않는다(piece) — 투명한 글은 접근성 검사가 대비 1:1 · 잘린 글로 읽는다
            content
              .accessibilityHidden(!shown)
          }
          if hasFooter || revealable {
            // 한 줄에 안 들어가면(큰 글자 · 큰 소리 버튼) 「글자로 보기」 가 다음 줄 오른쪽으로 내려간다(웹 flex-wrap)
            ViewThatFits(in: .horizontal) {
              HStack(spacing: TenseigoSpace.s2) {
                footer
                Spacer(minLength: 0)
                if revealable { toggle }
              }
              VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
                footer
                if revealable { toggle.frame(maxWidth: .infinity, alignment: .trailing) }
              }
            }
          }
        }
        .padding(TenseigoSpace.s4)
        .frame(maxWidth: .infinity, alignment: .leading)
        // 색 바뀜은 바탕에만 건다 — 같은 차례에 바뀐 글 · 배치까지 따라 움직이지 않게
        .background { shape.animation(SpeakerFade.shift(faded)) { $0.foregroundStyle(SpeakerFade.fill(side: side, faded: faded, ts.colors)) } }
        .overlay { shape.strokeBorder(ts.colors.border, lineWidth: 1) }
      }
      if me { face }
    }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(TenseigoMessages.fill(l.bubbleOf, ["name": name]))
  }

  @ViewBuilder
  private var face: some View {
    let side = TenseigoComponent.SpeakerBubble.avatar
    switch identity {
    case .show:
      TAvatar(name: name, size: .md, src: avatarSrc, initials: avatarText ?? String(name.prefix(1)), tone: tone, decorative: true)
        .frame(width: side, height: side)
    case .continued:
      // 앞 말풍선과 줄을 맞추는 빈 얼굴 자리
      Color.clear.frame(width: side, height: side).accessibilityHidden(true)
    case .hidden:
      EmptyView()
    }
  }

  /// 가린 줄 — 막대 셋
  private var placeholder: some View {
    VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
      GeometryReader { geo in
        VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
          Capsule().fill(ts.colors.surface2).frame(width: geo.size.width * SpeakerBars.first, height: TenseigoSpace.s4)
          Capsule().fill(ts.colors.surface2).frame(width: geo.size.width * SpeakerBars.second, height: TenseigoSpace.s3)
          Capsule().fill(ts.colors.surface2).frame(width: geo.size.width * SpeakerBars.third, height: TenseigoSpace.s3)
        }
      }
    }
    // 막대 셋(16 · 12 · 12)과 사이 틈 둘(12) — 가린 줄의 높이
    .frame(height: TenseigoSpace.s16)
    .padding(.top, TenseigoSpace.s3)
    .accessibilityHidden(true)
  }

  @ViewBuilder
  private var content: some View {
    VStack(alignment: .leading, spacing: 0) {
      quote.modifier(Unrevealed(hidden: !shown))
      if plain {
        piece(1) {
          if plainRuby, Ruby.hasReading(line) {
            lineInk(PlainRubyText(source: line, style: ts.type.body))
          } else {
            lineInk(Text(line).tenseigoText(ts.type.body).fixedSize(horizontal: false, vertical: true))
          }
        }
        if let pron { piece(3) { Text(pron).tenseigoText(ts.type.pron).foregroundStyle(ts.colors.pron) } }
      } else if emphasis == .sound, let pron {
        piece(1) { Text(pron).tenseigoText(ts.type.headline, weight: .semibold).foregroundStyle(ts.colors.pron) }
        // 큰 발음 줄 아래 작은 대사는 옅게 하지 않는다(웹과 같음)
        piece(3) { lineState(TRubyText(line, style: ts.type.caption, showReading: false, progress: progress).foregroundStyle(ts.colors.textMuted)) }
      } else {
        piece(1) { lineInk(TRubyText(line, progress: progress)) }
        if let pron { piece(3) { Text(pron).tenseigoText(ts.type.pron).foregroundStyle(ts.colors.pron) } }
      }
      if let meaning {
        piece(5) { Text(meaning).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).padding(.top, TenseigoSpace.s1) }
      }
    }
  }

  /// 대사 글자 — faded 면 색만 옅게(후리가나 · 노래방 강조는 제 색). 움직임은 색에만 건다(같은 차례에 바뀐 글 · 크기는 따라 움직이지 않게)
  private func lineInk(_ v: some View) -> some View {
    lineState(v.animation(SpeakerFade.shift(faded)) { $0.foregroundStyle(SpeakerFade.ink(faded: faded, ts.colors)) })
  }

  @ViewBuilder
  private func lineState(_ v: some View) -> some View {
    if let chatLine { v.modifier(chatLine) } else { v }
  }

  /// ChatThread 가 다는 대사 줄 상태 — `note` 는 읽어 줄 글(확정 전이 아니면 nil), `busy` 는 받아 적는 중
  func linePending(_ note: String?, busy: Bool) -> Self {
    var copy = self
    copy.chatLine = ChatLineState(note: note, busy: busy)
    return copy
  }

  /// 펼칠 때 step × stagger 만큼 늦게 아래에서 올라온다(동작 줄이기는 투명도만). 가린 동안은 같은 조각을 자리만 잡아 두고 그리지 않는다
  private func piece(_ step: Int, @ViewBuilder _ v: () -> some View) -> some View {
    let view = v()
    let open = shown
    let rise = TenseigoEase.standard(TenseigoDuration.slow).delay(TenseigoMotion.stagger * Double(step))
    return ZStack(alignment: .topLeading) {
      if open {
        view.transition(.opacity.combined(with: .offset(y: ts.reduceMotion ? 0 : TenseigoSpace.s1 * 1.5)))
      } else {
        view.hidden()
      }
    }
    // 움직임은 펼칠 때만 — 닫을 때는 전처럼 바로 사라진다
    .transaction(value: open) { t in if open { t.animation = rise } }
  }

  private var toggle: some View {
    let l = ts.messages.learn
    return Button {
      let next = !shown
      if let external { external.wrappedValue = next } else { own = next }
    } label: {
      // 두 이름을 숨겨 깔아 버튼 폭을 잡고 보이는 이름은 하나만 — 투명한 글을 두면 그려지지 않은 글이 잘린 글로 검사된다
      ZStack {
        toggleLabel(.eye, l.reveal).hidden()
        toggleLabel(.eyeOff, l.hide).hidden()
        if shown { toggleLabel(.eyeOff, l.hide) } else { toggleLabel(.eye, l.reveal) }
      }
      .tenseigoText(ts.type.caption, weight: .semibold)
      .foregroundStyle(ts.colors.accentStrong)
      .padding(.horizontal, TenseigoSpace.s2)
      .padding(.vertical, TenseigoSpace.s1)
      .contentShape(Rectangle())
    }
    .buttonStyle(TPressStyle(shape: RoundedRectangle(cornerRadius: TenseigoRadius.sm)))
    .tenseigoHitArea()
    .tenseigoFocusRing(cornerRadius: TenseigoRadius.sm)
    .accessibilityLabel(shown ? l.hide : l.reveal)
    // 가린 대사는 읽지 않으니 확정 전 상태는 이 버튼이 읽는다
    .accessibilityValue(shown ? "" : chatLine?.note ?? "")
  }

  private func toggleLabel(_ icon: TIcon.Name, _ text: String) -> some View {
    HStack(spacing: TenseigoSpace.s2) { TIcon(icon, size: .sm); Text(text) }
  }
}

/// 확정 전 색 — 투명도로 묶어 옅게 하지 않고 바탕 · 대사 글자 색만 state.pending 비율로 바탕에 섞는다(웹 color-mix(… pending, transparent)).
/// 묶어 옅게 하면 제 색을 가진 이름 · 후리가나 · 발음 · 뜻까지 옅어져 대비가 4.5:1 밑으로 떨어진다
enum SpeakerFade {
  /// 색 바뀜 — 움직임이 아니라 동작 줄이기에서도 같다(state.dimmed 와 같은 base · standard). faded 를 안 주면 지금처럼 움직임 없음(테마 전환 포함)
  static func shift(_ faded: Bool?) -> Animation? {
    faded == nil ? nil : TenseigoEase.standard(TenseigoDuration.base)
  }

  nonisolated static func fill(side: TSpeakerSide, faded: Bool?, _ c: TenseigoColors) -> Color {
    let base = side == .me ? c.accentSoft : c.surface
    return faded == true ? base.opacity(TenseigoState.pending) : base
  }

  nonisolated static func ink(faded: Bool?, _ c: TenseigoColors) -> Color {
    faded == true ? c.text.opacity(TenseigoState.pending) : c.text
  }
}

/// 확정 전 말의 대사 줄(ChatThread pending) — 상태가 있으면 줄을 한 요소로 합쳐 값으로 읽는다. 후리가나 대사는 바깥이 묶음(contain)이라 값을 거기 달면 읽지 않는다.
/// 상태 유무는 구조가 아닌 값으로만 바꾼다 — 구조가 바뀌면 줄이 새로 만들어져 확정 때 색 전환이 끊긴다. 상태가 없으면 이름 없는 묶음이라 읽는 차례가 그대로다
struct ChatLineState: ViewModifier {
  let note: String?
  let busy: Bool

  func body(content: Content) -> some View {
    content
      .accessibilityElement(children: note == nil ? .contain : .combine)
      .accessibilityValue(note ?? "")
      .accessibilityAddTraits(busy ? .updatesFrequently : [])
  }
}

/// 가린 줄 막대의 폭 — 칸 폭에 대한 비율
enum SpeakerBars {
  static let first: CGFloat = 0.86 // tokens-only: 웹 가린 줄 첫 막대 w-[86%]
  static let second: CGFloat = 0.54 // tokens-only: 웹 가린 줄 둘째 막대 w-[54%]
  static let third: CGFloat = 0.38 // tokens-only: 웹 가린 줄 셋째 막대 w-[38%]
}
