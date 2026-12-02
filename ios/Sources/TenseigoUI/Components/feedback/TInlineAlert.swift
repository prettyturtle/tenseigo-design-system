import SwiftUI

/// 알림 상자(TBanner · TInlineAlert)의 색과 아이콘 — 웹 alertTones 와 같다
enum AlertPalette: Sendable, CaseIterable {
  case info, accent, success, warning, danger

  /// 바탕 · 아이콘(과 info 밖 제목) 색 · 기본 아이콘
  func look(in c: TenseigoColors) -> (box: Color, accent: Color, glyph: TIcon.Name) {
    switch self {
    case .info: (c.surface2, c.accentStrong, .info)
    case .accent: (c.accentSoft, c.accentStrong, .sparkles)
    case .success: (c.successSoft, c.success, .circleCheck)
    case .warning: (c.warningSoft, c.warning, .triangleAlert)
    case .danger: (c.dangerSoft, c.danger, .circleAlert)
    }
  }

  /// 나타날 때의 진동 — 위험은 오류, 성공은 성공, 나머지는 없음
  var haptic: TenseigoHaptic? {
    switch self {
    case .danger: .error
    case .success: .success
    default: nil
    }
  }
}

/// 지역 알림 — 카드 · 시트 · 폼 안에서 그 자리 내용에 대해 말한다. 스스로 사라지지 않고, 닫기는 부모가 정한다.
/// 닫혀 있다가 열리거나 열린 채 `pulseKey` 가 바뀌면 아이콘이 성격대로 한 번 주의를 끌고(위험은 흔들림 · 경고는 기울임 · 성공 · 정보는 튀어오름) 진동한다.
/// `open` 을 바꾸면 상자가 제 곡선(snappy)으로 여닫히고 둘레 내용도 함께 밀린다 — `withAnimation` 으로 감싸지 않아도 된다.
public struct TInlineAlert: View {
  public enum Tone: Sendable, CaseIterable {
    case info, success, warning, danger

    var palette: AlertPalette {
      switch self {
      case .info: .info
      case .success: .success
      case .warning: .warning
      case .danger: .danger
      }
    }
  }

  private let open: Bool?
  private let pulseKey: String?
  private let tone: Tone
  private let title: String?
  private let message: AnyView?
  private let readable: String
  /// 설명이 글 하나면 한 덩어리로 읽는다(안에 링크 같은 누를 것을 넣은 꼴은 따로)
  private let combinesText: Bool
  private let icon: TIcon?
  private let showsIcon: Bool
  private let onDismiss: (() -> Void)?
  private let action: AnyView?
  @State private var inner: Bool
  // 화면에 그리는 열림 — 열림을 따라가되 움직임은 이 값에만 건다(open 을 읽는 앱의 다른 뷰까지 움직이지 않게)
  @State private var shown: Bool
  /// 주의 움직임 차례 — 바뀔 때마다 아이콘이 한 번 움직이고 진동한다
  @State private var cue = 0
  @Environment(\.tenseigo) private var ts
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize

  /// `open` 을 주면 제어 모드(보임은 부모 상태), 없으면 `defaultOpen` 으로 시작해 닫기를 누르면 스스로 접힌다.
  /// `onDismiss` 를 주면 닫기 버튼이 생긴다. `showsIcon: false` 면 아이콘 없이
  public init(
    open: Bool? = nil,
    defaultOpen: Bool = true,
    pulseKey: String? = nil,
    tone: Tone = .info,
    title: String? = nil,
    body: String? = nil,
    icon: TIcon? = nil,
    showsIcon: Bool = true,
    onDismiss: (() -> Void)? = nil
  ) {
    self.init(open: open, defaultOpen: defaultOpen, pulseKey: pulseKey, tone: tone, title: title, body: body, icon: icon, showsIcon: showsIcon, onDismiss: onDismiss, action: nil)
  }

  /// 버튼(들)을 붙인 꼴 — 설명 아래(좁으면 줄을 바꿔) 놓는다
  public init(
    open: Bool? = nil,
    defaultOpen: Bool = true,
    pulseKey: String? = nil,
    tone: Tone = .info,
    title: String? = nil,
    body: String? = nil,
    icon: TIcon? = nil,
    showsIcon: Bool = true,
    onDismiss: (() -> Void)? = nil,
    @ViewBuilder action: () -> some View
  ) {
    self.init(open: open, defaultOpen: defaultOpen, pulseKey: pulseKey, tone: tone, title: title, body: body, icon: icon, showsIcon: showsIcon, onDismiss: onDismiss, action: AnyView(action()))
  }

  private init(open: Bool?, defaultOpen: Bool, pulseKey: String?, tone: Tone, title: String?, body: String?, icon: TIcon?, showsIcon: Bool, onDismiss: (() -> Void)?, action: AnyView?) {
    self.init(open: open, defaultOpen: defaultOpen, pulseKey: pulseKey, tone: tone, title: title, message: body.map { AnyView(BodyText(text: $0)) }, readable: [title, body].compactMap(\.self).joined(separator: ", "), combinesText: true, icon: icon, showsIcon: showsIcon, onDismiss: onDismiss, action: action)
  }

  /// 설명 자리에 글 대신 내용을 넣는 꼴 — TErrorSummary 가 제목 · 링크 목록을 넣는다. `readable` 은 나타날 때 알려 줄 글(비우면 알리지 않는다)
  init(open: Bool?, defaultOpen: Bool, pulseKey: String?, tone: Tone, title: String?, message: AnyView?, readable: String, combinesText: Bool = false, icon: TIcon?, showsIcon: Bool, onDismiss: (() -> Void)?, action: AnyView?) {
    self.open = open
    self.pulseKey = pulseKey
    self.tone = tone
    self.title = title
    self.message = message
    self.readable = readable
    self.combinesText = combinesText
    self.icon = icon
    self.showsIcon = showsIcon
    self.onDismiss = onDismiss
    self.action = action
    _inner = State(initialValue: defaultOpen)
    _shown = State(initialValue: open ?? defaultOpen)
  }

  /// 주의 움직임을 할지 — 닫혀 있다가 열렸거나, 열린 채 pulseKey 가 바뀌었을 때. 처음부터 열려 있던 알림은 조용히
  nonisolated static func shouldCue(wasOpen: Bool, isOpen: Bool, oldPulse: String?, newPulse: String?) -> Bool {
    isOpen && (!wasOpen || oldPulse != newPulse)
  }

  private var isOpen: Bool { open ?? inner }

  public var body: some View {
    let reduce = ts.reduceMotion
    VStack(spacing: 0) {
      if shown {
        box
          .transition(
            reduce
              ? .opacity
              : .asymmetric(
                insertion: .opacity.combined(with: .scale(scale: TAlertMotion.boxFrom, anchor: .top)).animation(ts.springs.bouncy),
                removal: .opacity.animation(TenseigoEase.exit(TenseigoDuration.fast))
              )
          )
      }
    }
    .onChange(of: isOpen) { _, now in
      // 앱이 withAnimation 으로 감싸도 상자와 둘레 내용은 상자의 곡선으로
      withAnimation(reduce ? TenseigoEase.standard(TenseigoDuration.base) : ts.springs.snappy) { shown = now }
    }
    // 그려진 열림을 본다 — 상자가 끼워진 뒤에 차례를 올려야 아이콘 키프레임이 바뀐 trigger 를 받는다
    .onChange(of: CueInput(open: shown, pulse: pulseKey)) { old, new in
      guard Self.shouldCue(wasOpen: old.open, isOpen: new.open, oldPulse: old.pulse, newPulse: new.pulse) else { return }
      cue += 1
      guard !readable.isEmpty else { return }
      var text = AttributedString(readable)
      text.accessibilitySpeechAnnouncementPriority = tone == .danger ? .high : .low
      AccessibilityNotification.Announcement(text).post()
    }
    .sensoryFeedback(trigger: cue) { _, _ in tone.palette.haptic?.feedback }
  }

  private var box: some View {
    let look = tone.palette.look(in: ts.colors)
    let plain = title == nil && action == nil && onDismiss == nil
    return HStack(alignment: .top, spacing: TenseigoSpace.s3) {
      if showsIcon {
        (icon ?? TIcon(look.glyph)).size(.md)
          .foregroundStyle(look.accent)
          .modifier(AlertCue(tone: tone, trigger: cue, reduceMotion: ts.reduceMotion))
          // 설명만 있으면 설명 첫 줄 가운데에 — 칸 높이를 설명 줄 높이로(아이콘이 줄 높이보다 커서 위에 붙이면 처져 보인다)
          .frame(height: plain ? TenseigoTextMetrics(ts.type.caption, family: .sans, dynamicTypeSize: dynamicTypeSize).lineHeight : nil)
      }
      VStack(alignment: .leading, spacing: 0) {
        if let title {
          Text(title).tenseigoText(ts.type.label).foregroundStyle(tone == .info ? ts.colors.text : look.accent)
        }
        if let message {
          message.padding(.top, title == nil ? 0 : TenseigoSpace.s1)
        }
        if let action {
          TFlowLayout(spacing: TenseigoSpace.s2) { action }
            .padding(.top, TenseigoSpace.s3)
        }
      }
      .frame(maxWidth: .infinity, alignment: .leading)
      if let onDismiss {
        TIconButton(ts.messages.ui.dismiss, icon: .x, size: .sm) {
          if open == nil { inner = false }
          onDismiss()
        }
        .padding(.vertical, -TenseigoSpace.s1)
        .padding(.trailing, -TenseigoSpace.s1)
      }
    }
    .foregroundStyle(ts.colors.text)
    .padding(TenseigoSpace.s4)
    .background(look.box, in: RoundedRectangle(cornerRadius: TenseigoRadius.lg))
    // 안에 버튼이 없으면 한 덩어리로 읽고, 있으면 글과 버튼을 따로
    .accessibilityElement(children: combinesText && action == nil && onDismiss == nil ? .combine : .contain)
  }
}

private struct CueInput: Equatable {
  let open: Bool
  let pulse: String?
}

private struct BodyText: View {
  let text: String
  @Environment(\.tenseigo) private var ts

  var body: some View {
    Text(text).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.text)
  }
}

/// 알림 상자 움직임 값 — 웹 InlineAlert 와 같다(토큰 없음)
enum TAlertMotion {
  /// 상자가 튕기며 앉는 시작 크기
  static let boxFrom: CGFloat = 0.94 // tokens-only: 웹 InlineAlert 의 상자 등장 크기(토큰 없음)
}

/// 아이콘 주의 움직임 — 성격별로 한 번(duration.slow). 동작 줄이기면 없음
struct AlertCue: ViewModifier {
  let tone: TInlineAlert.Tone
  let trigger: Int
  let reduceMotion: Bool

  struct Pose {
    var x: CGFloat = 0
    var angle: Double = 0
    var scale: CGFloat = 1
  }

  /// 성격별 키프레임 — 웹 cue 표와 같은 값(x pt · 각도 ° · 배율)
  nonisolated static func frames(_ tone: TInlineAlert.Tone) -> [Pose] {
    switch tone {
    case .danger: [0, -5, 5, -3, 3, 0].map { Pose(x: $0) }
    case .warning: [0, -14, 12, -8, 5, 0].map { Pose(angle: $0) }
    case .success: [0.5, 1.2, 1].map { Pose(scale: $0) }
    case .info: [0.7, 1.1, 1].map { Pose(scale: $0) }
    }
  }

  func body(content: Content) -> some View {
    if reduceMotion {
      content
    } else {
      let frames = Self.frames(tone)
      let step = TenseigoDuration.slow / Double(frames.count - 1)
      content.keyframeAnimator(initialValue: Pose(), trigger: trigger) { view, pose in
        view.offset(x: pose.x).rotationEffect(.degrees(pose.angle)).scaleEffect(pose.scale)
      } keyframes: { _ in
        KeyframeTrack(\.x) { for f in frames.dropFirst() { LinearKeyframe(f.x, duration: step) } }
        KeyframeTrack(\.angle) { for f in frames.dropFirst() { LinearKeyframe(f.angle, duration: step) } }
        KeyframeTrack(\.scale) {
          // 크기는 첫 값에서 바로 시작한다(웹 0.5 → 1.2 → 1)
          MoveKeyframe(frames[0].scale)
          for f in frames.dropFirst() { LinearKeyframe(f.scale, duration: step) }
        }
      }
    }
  }
}
