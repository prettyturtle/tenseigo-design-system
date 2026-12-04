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
  private let progress: Double?
  private let identity: Identity
  private let quote: Quote
  private let footer: Footer
  private let badge: Badge
  @State private var own: Bool
  @Environment(\.tenseigo) private var ts

  /// `line` 은 `{漢字|かんじ}` 표기 대사(`plain` 이면 글 그대로 — 일반 채팅). `revealed` 를 주면 펼침을 부모가 가진다, `revealable: false` 면 늘 보인다.
  /// `avatarSrc` 는 얼굴 그림 주소(TAvatar 와 같은 규칙 — 없거나 못 받으면 avatarText 한 글자).
  /// `identity` 는 얼굴 · 이름 줄(이어 말하면 .continued). `progress` 는 노래방 강조(말한 비율), `quote` 는 대사 칸 맨 위 자리(답장 인용), `footer` 는 말풍선 아래 줄(보통 TAudioButton), `badge` 는 이름 줄 끝의 작은 표시(예: TBondHearts)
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
    progress: Double? = nil,
    identity: Identity = .show,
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
    self.progress = progress
    self.identity = identity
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
            content
              .opacity(shown ? 1 : 0)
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
        .background(me ? ts.colors.accentSoft : ts.colors.surface, in: shape)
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
      quote
      if plain {
        piece(1) { Text(line).tenseigoText(ts.type.body).foregroundStyle(ts.colors.text).fixedSize(horizontal: false, vertical: true) }
        if let pron { piece(3) { Text(pron).tenseigoText(ts.type.pron).foregroundStyle(ts.colors.pron) } }
      } else if emphasis == .sound, let pron {
        piece(1) { Text(pron).tenseigoText(ts.type.headline, weight: .semibold).foregroundStyle(ts.colors.pron) }
        piece(3) { TRubyText(line, style: ts.type.caption, showReading: false, progress: progress).foregroundStyle(ts.colors.textMuted) }
      } else {
        piece(1) { TRubyText(line, progress: progress).foregroundStyle(ts.colors.text) }
        if let pron { piece(3) { Text(pron).tenseigoText(ts.type.pron).foregroundStyle(ts.colors.pron) } }
      }
      if let meaning {
        piece(5) { Text(meaning).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).padding(.top, TenseigoSpace.s1) }
      }
    }
  }

  /// 펼칠 때 step × stagger 만큼 늦게 아래에서 올라온다(동작 줄이기는 투명도만)
  private func piece(_ step: Int, @ViewBuilder _ v: () -> some View) -> some View {
    v()
      .opacity(shown ? 1 : 0)
      .offset(y: shown || ts.reduceMotion ? 0 : TenseigoSpace.s1 * 1.5)
      .animation(TenseigoEase.standard(TenseigoDuration.slow).delay(TenseigoMotion.stagger * Double(step)), value: shown)
  }

  private var toggle: some View {
    let l = ts.messages.learn
    return Button {
      let next = !shown
      if let external { external.wrappedValue = next } else { own = next }
    } label: {
      // 두 이름을 같은 칸에 겹쳐 두어 바뀌어도 버튼 폭이 그대로다
      ZStack {
        HStack(spacing: TenseigoSpace.s2) { TIcon(.eye, size: .sm); Text(l.reveal) }.opacity(shown ? 0 : 1)
        HStack(spacing: TenseigoSpace.s2) { TIcon(.eyeOff, size: .sm); Text(l.hide) }.opacity(shown ? 1 : 0)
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
  }
}

/// 가린 줄 막대의 폭 — 칸 폭에 대한 비율
enum SpeakerBars {
  static let first: CGFloat = 0.86 // tokens-only: 웹 가린 줄 첫 막대 w-[86%]
  static let second: CGFloat = 0.54 // tokens-only: 웹 가린 줄 둘째 막대 w-[54%]
  static let third: CGFloat = 0.38 // tokens-only: 웹 가린 줄 셋째 막대 w-[38%]
}
