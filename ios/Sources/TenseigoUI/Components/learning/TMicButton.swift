import SwiftUI

/// 말하기 녹음 버튼 — 누르고 있는 동안 듣고 떼면 멈춘다(길게 누르기). 길게 누르기가 어려우면 짧게 눌러 켜고 다시 눌러 끈다(대체 동작 — VoiceOver 두 번 탭도 같다).
/// 듣는 동안 고리가 소리 크기(level)에 맞춰 커지고, 동작 줄이기에서는 크기 대신 안쪽 accent 면의 투명도가 바뀐다. 녹음 · 인식은 앱이 `listening` 을 보고 한다.
/// 마이크 · 음성 인식 권한 설명 문구(NSMicrophoneUsageDescription · NSSpeechRecognitionUsageDescription)는 앱 몫이다.
public struct TMicButton: View {
  /// 지름 40 · 56 · 72 — lg 는 화면 가운데 한 개(기본), md 는 화면 아래 줄, sm 은 카드 · 목록 안
  public enum Size: Sendable, CaseIterable { case sm, md, lg }

  @Binding private var listening: Bool
  private let level: Double
  private let size: Size
  private let hint: String?
  private let listeningHint: String?
  private let label: String?
  @State private var pressedAt: Date?
  @State private var startedByPress = false
  @State private var starts = 0
  /// 손가락이 닿아 있는 동안 — 제스처가 취소되면(전화 · 제어 센터 · 스크롤이 가져감) onEnded 없이 false 로 돌아온다
  @GestureState private var holding = false
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  /// `level` 은 지금 소리 크기 0–1(부모가 마이크에서 읽어 넘긴다). `size` 를 바꾸면 고리 자리 · 아이콘 · 안내 간격이 함께 바뀐다(sm 도 누르는 영역은 44).
  /// `hint` · `listeningHint` 는 버튼 아래 안내(기본 「누르고 말하기」 · 「듣는 중」)
  public init(listening: Binding<Bool>, level: Double = 0, size: Size = .lg, hint: String? = nil, listeningHint: String? = nil, label: String? = nil) {
    _listening = listening
    self.level = level
    self.size = size
    self.hint = hint
    self.listeningHint = listeningHint
    self.label = label
  }

  public var body: some View {
    let l = ts.messages.learn
    let ring = Self.ring(listening: listening, level: level, reduceMotion: ts.reduceMotion)
    let m = Self.metrics(size)
    VStack(spacing: m.gap) {
      ZStack {
        Circle().fill(listening ? ts.colors.accentStrong : ts.colors.primary)
        // 동작 줄이기: 크기 대신 안쪽 accent 면이 소리 크기를 따른다
        Circle().fill(ts.colors.accent)
          .padding(-TenseigoSpace.s1)
          .opacity(ring.fill)
        ZStack {
          // 듣는 중은 ■ — 웹 Square fill=currentColor 와 같은 경로로 속을 채운다
          if listening {
            IconFillShape(name: .square).fill(.foreground)
              .frame(width: m.icon.points, height: m.icon.points)
          }
          TIcon(listening ? .square : .mic, size: m.icon)
        }
        .foregroundStyle(listening ? ts.colors.onAccent : ts.colors.onPrimary)
      }
      .frame(width: m.diameter, height: m.diameter)
      .overlay {
        Circle().stroke(ts.colors.accent, lineWidth: ChoiceGeometry.ring)
          .padding(-TenseigoSpace.s1)
          .scaleEffect(ring.scale)
          .opacity(ring.opacity)
          .animation(ts.springs.snappy, value: ring)
      }
      .animation(TenseigoEase.standard(TenseigoDuration.fast), value: listening)
      // sm 은 원보다 넓은 44 칸이 누르는 영역 — 고리 자리는 그 칸 바깥으로 남은 만큼만 둬 전체 크기가 웹과 같다
      .frame(width: m.hit, height: m.hit)
      .contentShape(Circle())
      .gesture(press)
      // 누른 채 옆으로 움직여도 화면이 닫히지 않게
      .swipeBackYield()
      .padding(m.room)
      .accessibilityElement()
      .accessibilityLabel(label ?? l.micLabel)
      .accessibilityAddTraits(listening ? [.isButton, .isToggle, .isSelected] : [.isButton, .isToggle])
      .accessibilityAction {
        // 손가락 제스처처럼 꺼진 버튼은 화면 읽기 동작도 받지 않는다
        guard isEnabled else { return }
        listening.toggle()
      }
      // 두 문구를 같은 칸에 겹쳐 두어 켜고 꺼도 폭 · 높이가 그대로다(긴 쪽이 높이)
      ZStack {
        Text(hint ?? l.micHint)
          .tenseigoText(ts.type.caption)
          .foregroundStyle(ts.colors.textMuted)
          .opacity(listening ? 0 : 1)
        Text(listeningHint ?? l.micListening)
          .tenseigoText(ts.type.caption, weight: .semibold)
          .foregroundStyle(ts.colors.accentStrong)
          .opacity(listening ? 1 : 0)
      }
      .accessibilityHidden(true)
    }
    .opacity(isEnabled ? 1 : TenseigoState.disabled)
    .tenseigoHaptic(.selection, trigger: starts)
    .onChange(of: listening) { old, now in if now && !old { starts += 1 } }
    // 떼기와 취소 모두 여기서 끝낸다(웹 pointerup · pointercancel)
    .onChange(of: holding) { _, now in if !now { release() } }
  }

  /// 누른 순간 켜고, 길게(duration.slow 이상) 눌렀으면 떼는 순간 끈다. 짧게 눌렀으면 켠 채로 둔다. 켜진 채로 누르면 끈다
  private var press: some Gesture {
    DragGesture(minimumDistance: 0)
      .updating($holding) { _, state, _ in state = true }
      .onChanged { _ in
        guard isEnabled, pressedAt == nil else { return }
        pressedAt = .now
        startedByPress = !listening
        if !listening { listening = true }
      }
  }

  private func release() {
    guard let pressedAt else { return }
    if Self.stopsOnRelease(startedByPress: startedByPress, held: Date.now.timeIntervalSince(pressedAt)) { listening = false }
    self.pressedAt = nil
  }

  struct Metrics: Equatable {
    var diameter: CGFloat
    /// 누르는 칸 — 원이 44 보다 작으면 44
    var hit: CGFloat
    /// 누르는 칸 바깥의 고리 자리 — 전체는 지름 + 2 × ringRoom
    var room: CGFloat
    var icon: TIcon.Size
    /// 원(고리 자리 포함)과 아래 안내 사이
    var gap: CGFloat
  }

  /// 크기 한 표 — 지름 · 고리 자리 · 아이콘 · 안내 간격을 함께 고른다(웹 MicButton 의 box 표)
  nonisolated static func metrics(_ size: Size) -> Metrics {
    let c = TenseigoComponent.MicButton.self
    let (d, ring, icon, gap): (CGFloat, CGFloat, TIcon.Size, CGFloat) = switch size {
    case .sm: (c.sizeSm, c.ringRoomSm, .sm, TenseigoSpace.s2)
    case .md: (c.sizeMd, c.ringRoomMd, .md, TenseigoSpace.s2)
    case .lg: (c.size, c.ringRoom, .lg, TenseigoSpace.s3)
    }
    let hit = Swift.max(d, TenseigoSize.touch)
    return Metrics(diameter: d, hit: hit, room: ring - (hit - d) / 2, icon: icon, gap: gap)
  }

  /// 떼는 순간 끌지 — 켜진 채로 눌렀거나 길게 눌렀으면 끈다(웹과 같다)
  nonisolated static func stopsOnRelease(startedByPress: Bool, held: Double) -> Bool {
    !startedByPress || held >= TenseigoDuration.slow
  }

  struct Ring: Equatable {
    var scale: CGFloat
    var opacity: Double
    /// 안쪽 accent 면의 투명도 — 동작 줄이기에서만
    var fill: Double = 0
  }

  /// 고리 — 1배(조용) ~ ringScale 배(가장 큼). 동작 줄이기는 크기 그대로 두고 안쪽 면 투명도가 소리 크기를 따른다(웹 0.15 + 0.45·level)
  nonisolated static func ring(listening: Bool, level: Double, reduceMotion: Bool) -> Ring {
    let v = Swift.max(0, Swift.min(1, level))
    guard listening else { return Ring(scale: reduceMotion ? 1 : hiddenScale, opacity: 0) }
    if reduceMotion { return Ring(scale: 1, opacity: 1, fill: fillBase + fillRange * v) }
    return Ring(scale: 1 + (TenseigoComponent.MicButton.ringScale - 1) * v, opacity: 1)
  }

  nonisolated static let hiddenScale: CGFloat = 0.9 // tokens-only: 웹 MicButton 고리의 꺼진 크기(scale 0.9)
  nonisolated static let fillBase = 0.15 // tokens-only: 웹 동작 줄이기 안쪽 면의 조용할 때 투명도
  nonisolated static let fillRange = 0.45 // tokens-only: 웹 동작 줄이기 안쪽 면이 소리 크기로 더하는 투명도
}
