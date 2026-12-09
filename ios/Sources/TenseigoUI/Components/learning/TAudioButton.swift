import AVFoundation
import SwiftUI

/// 재생 상태 — stopped 멈춤 · normal 보통 빠르기 · slow 천천히
public enum TAudioButtonPlaying: Sendable, CaseIterable {
  case stopped, normal, slow
}

/// ▶ 재생 + 천천히 + 파형. 천천히 글자는 화면 언어(ko 「천천히」 · ja 「ゆっくり」). 재생 중엔 파형이 움직이고, 천천히일 때는 더 느리게 움직인다(동작 줄이기는 파형 전체가 숨 쉬기만).
/// `src` 를 주면 부품이 AVPlayer 로 직접 재생하고(받는 중이면 기다림 고리, 실패하면 「다시 듣기」 모양), 없으면 `playing` 상태만 그린다 — 재생은 부모가.
/// 소리 세션(AVAudioSession 범주 · 무음 스위치를 따를지)은 앱이 정한다.
/// `src` · `slowSrc` 는 앱 저장소의 주소만 넘긴다 — https 와 기기 안 파일(file)만 재생하고, 그 밖의 주소는 불러오기 실패로 다룬다(「다시 듣기」 모양 · onError).
public struct TAudioButton: View {
  public enum Size: Sendable, CaseIterable {
    case sm, md, lg
  }

  private let src: URL?
  private let slowSrc: URL?
  private let slowRate: Float
  private let external: Binding<TAudioButtonPlaying>?
  private let size: Size
  private let slow: Bool
  private let wave: Bool
  private let bars: Int?
  private let label: String?
  private let loading: Bool
  private let onError: (() -> Void)?
  /// 언어 표시가 붙은 이름 — 일본어 낱말이 든 이름(TWordEntry 의 「낱말 듣기」)을 일본어 음성으로 읽게
  private var spokenLabel: AttributedString?
  @State private var own: TAudioButtonPlaying = .stopped
  @State private var engine = AudioEngine()
  @State private var showLoading = false
  @State private var fails = 0
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  /// `slowSrc` 가 없으면 src 를 `slowRate`(기본 0.7) 배속으로 재생한다. `loading` 은 src 없이 부모가 재생할 때 받는 중. `onError` 는 소리를 불러오지 못했을 때
  public init(src: URL? = nil, slowSrc: URL? = nil, slowRate: Float = 0.7, playing: Binding<TAudioButtonPlaying>? = nil, size: Size = .lg, slow: Bool = true, wave: Bool = true, bars: Int? = nil, label: String? = nil, loading: Bool = false, onError: (() -> Void)? = nil) {
    self.src = src
    self.slowSrc = slowSrc
    self.slowRate = slowRate
    external = playing
    self.size = size
    self.slow = slow
    self.wave = wave
    self.bars = bars
    self.label = label
    self.loading = loading
    self.onError = onError
  }

  private var playing: TAudioButtonPlaying { external?.wrappedValue ?? own }

  private func set(_ p: TAudioButtonPlaying) {
    if p != .stopped { engine.failed = false }
    if let external { external.wrappedValue = p } else { own = p }
  }

  /// 천천히 글자의 언어 — 내장 사전 글자 그대로면 그 사전 언어, 아니면 화면 언어(웹 slowLang)
  nonisolated static func slowLanguage(_ text: String, screen: TenseigoLanguage) -> TenseigoLanguage {
    TenseigoLanguage.allCases.first { TenseigoMessages.builtin($0).learn.audioSlow == text } ?? screen
  }

  /// 천천히 글자 — 그 글자의 언어를 붙여 VoiceOver 가 맞는 음성으로 읽게
  nonisolated static func slowText(_ text: String, language: TenseigoLanguage) -> AttributedString {
    var a = AttributedString(text)
    a.languageIdentifier = language.rawValue
    return a
  }

  /// 이름을 언어 표시가 붙은 글로 — 부품 안에서만
  func spokenLabel(_ name: AttributedString) -> TAudioButton {
    var copy = self
    copy.spokenLabel = name
    return copy
  }

  public var body: some View {
    let l = ts.messages.learn
    let name = spokenLabel ?? AttributedString(label ?? l.listenLine)
    let waiting = playing != .stopped && (loading || engine.buffering)
    let live = playing != .stopped && !waiting
    let failed = engine.failed
    let side = Self.side(size)
    let slowLang = Self.slowLanguage(l.audioSlow, screen: ts.language)
    HStack(spacing: TenseigoSpace.s3) {
      Button { set(playing == .stopped ? .normal : .stopped) } label: {
        ZStack {
          Circle().fill(ts.colors.primary)
          Group {
            if showLoading { TSpinner(size: .sm, tone: .current, decorative: true) }
            else if failed { TIcon(.rotateCcw, size: size == .lg ? .lg : .sm) }
            else { TIcon(live ? .pause : .play, size: size == .lg ? .lg : .sm) }
          }
          .foregroundStyle(ts.colors.onPrimary)
        }
        .frame(width: side, height: side)
        .overlay {
          Circle().stroke(failed ? ts.colors.danger : ts.colors.accent, lineWidth: ChoiceGeometry.ring)
            .padding(-TenseigoSpace.s1)
            .scaleEffect(live || showLoading || failed || ts.reduceMotion ? 1 : AudioRing.hiddenScale)
            .opacity(live || showLoading || failed ? 1 : 0)
            .animation(TenseigoEase.emphasized(TenseigoDuration.slow), value: live || showLoading || failed)
        }
        .contentShape(Circle())
      }
      .buttonStyle(TPressStyle(.icon, shape: Circle()))
      .tenseigoHitArea()
      .tenseigoFocusRing(cornerRadius: side / 2)
      .accessibilityLabel(Text(failed ? Ruby.fill(l.audioFailed, "label", name) : showLoading ? Ruby.fill(l.audioLoading, "label", name) : playing != .stopped ? Ruby.fill(l.audioStop, "label", name) : name))
      .accessibilityAddTraits(playing != .stopped ? [.isToggle, .isSelected] : .isToggle)
      if slow {
        Button { set(playing == .slow ? .stopped : .slow) } label: {
          Text(Self.slowText(l.audioSlow, language: slowLang))
            .tenseigoText(ts.type.label, family: slowLang == .ja ? .jp : .sans)
            .fixedSize()
            .foregroundStyle(playing == .slow ? ts.colors.accentStrong : ts.colors.text)
            .padding(.horizontal, TenseigoSpace.s4)
            .frame(height: TenseigoComponent.AudioButton.slowHeight)
            .background(playing == .slow ? ts.colors.accentSoft : .clear, in: Capsule())
            .overlay { Capsule().strokeBorder(playing == .slow ? ts.colors.accentStrong : ts.colors.borderStrong, lineWidth: 1) }
            .contentShape(Capsule())
        }
        .buttonStyle(TPressStyle(shape: Capsule()))
        .tenseigoHitArea()
        .tenseigoFocusRing(cornerRadius: TenseigoComponent.AudioButton.slowHeight / 2)
        .accessibilityLabel(l.listenSlow)
        .accessibilityAddTraits(playing == .slow ? [.isToggle, .isSelected] : .isToggle)
      }
      if wave {
        AudioWave(count: bars ?? (size == .lg ? 7 : 5), live: live, slow: playing == .slow)
      }
    }
    .opacity(isEnabled ? 1 : TenseigoState.disabled)
    .onChange(of: playing) { _, now in drive(now) }
    // 재생 중에 소리 주소가 바뀌면 새 소리로 다시(웹 effect 의 src 의존)
    .onChange(of: src) { _, _ in if playing != .stopped { drive(playing) } }
    // 금방 시작하는 소리에 기다림 표시가 깜빡이지 않게 fast 만큼 기다렸다 보인다 — 그 사이 waiting 이 바뀌면 취소된다(웹 clearTimeout)
    .task(id: waiting) {
      guard waiting else {
        showLoading = false
        return
      }
      try? await Task.sleep(for: .seconds(TenseigoDuration.fast))
      if !Task.isCancelled { showLoading = true }
    }
    .onChange(of: engine.ended) { _, ended in if ended { set(.stopped) } }
    // 실패 횟수로 본다 — 같은 잘못된 주소를 다시 누르면 failed 가 false → true 로 한 흐름 안에서 돌아와 바뀜이 안 보일 수 있다
    .onChange(of: engine.failures) { _, _ in
      fails += 1
      onError?()
      set(.stopped)
    }
    .onDisappear {
      engine.stop()
      // 부품이 재생하던 소리면 상태도 멈춤으로 — 스크롤로 사라졌다 돌아와도 소리 없이 ⏸ 가 남지 않게
      if src != nil, playing != .stopped { set(.stopped) }
    }
    .tenseigoHaptic(.error, trigger: fails)
  }

  /// 부품이 재생할 때(src)만 — 부모가 재생하면 상태만 그린다
  private func drive(_ p: TAudioButtonPlaying) {
    guard let src else { return }
    switch p {
    case .stopped: engine.stop()
    case .normal: engine.play(src, rate: 1)
    case .slow: engine.play(slowSrc ?? src, rate: slowSrc == nil ? slowRate : 1)
    }
  }

  /// 재생할 수 있는 주소 — https 와 기기 안 파일만(사용자 글에서 온 http · data · 다른 scheme 을 그대로 열지 않게)
  nonisolated static func playable(_ url: URL) -> Bool {
    url.isFileURL || url.scheme?.lowercased() == "https"
  }

  nonisolated static func side(_ s: Size) -> CGFloat {
    switch s {
    case .sm: TenseigoComponent.AudioButton.sizeSm
    case .md: TenseigoComponent.AudioButton.sizeMd
    case .lg: TenseigoComponent.AudioButton.sizeLg
    }
  }
}

enum AudioRing {
  static let hiddenScale: CGFloat = 0.9 // tokens-only: 웹 AudioButton 고리의 숨은 크기(scale-90)
}

/// AVPlayer 하나를 들고 받는 중 · 끝남 · 실패를 알려 준다 — 재생은 누른 때(그림 밖)에만 시작한다
@MainActor @Observable
final class AudioEngine {
  var buffering = false
  var ended = false
  var failed = false
  /// 시도마다 실패하면 하나씩 — 부품은 이 값의 바뀜으로 onError 를 부른다
  private(set) var failures = 0
  @ObservationIgnored private var player: AVPlayer?
  @ObservationIgnored private var observers: [NSObjectProtocol] = []
  @ObservationIgnored private var status: NSKeyValueObservation?
  @ObservationIgnored private var itemStatus: NSKeyValueObservation?

  func play(_ url: URL, rate: Float) {
    stop()
    ended = false
    failed = false
    guard TAudioButton.playable(url) else {
      fail()
      return
    }
    buffering = true
    let item = AVPlayerItem(url: url)
    let p = AVPlayer(playerItem: item)
    player = p
    let center = NotificationCenter.default
    observers.append(center.addObserver(forName: AVPlayerItem.didPlayToEndTimeNotification, object: item, queue: .main) { [weak self] _ in
      MainActor.assumeIsolated { self?.ended = true }
    })
    observers.append(center.addObserver(forName: AVPlayerItem.failedToPlayToEndTimeNotification, object: item, queue: .main) { [weak self] _ in
      MainActor.assumeIsolated { self?.fail(item) }
    })
    status = p.observe(\.timeControlStatus, options: [.new]) { [weak self] player, _ in
      let waiting = player.timeControlStatus == .waitingToPlayAtSpecifiedRate
      Task { @MainActor in self?.buffering = waiting }
    }
    // 처음부터 못 불러오는 소리(404 · 잘못된 주소)는 끝까지 재생 실패 알림이 오지 않는다 — 항목 상태를 따로 본다
    itemStatus = item.observe(\.status, options: [.initial, .new]) { [weak self] item, _ in
      guard item.status == .failed else { return }
      Task { @MainActor in self?.fail(item) }
    }
    p.playImmediately(atRate: rate)
  }

  /// 이번 시도의 실패 — 같은 시도에서 두 길(항목 상태 · 재생 실패 알림)로 와도 한 번만 센다. item 을 주면 지금 소리의 것일 때만
  func fail(_ item: AVPlayerItem? = nil) {
    if let item, player?.currentItem !== item { return }
    guard !failed else { return }
    failed = true
    buffering = false
    failures += 1
  }

  func stop() {
    player?.pause()
    player = nil
    observers.forEach(NotificationCenter.default.removeObserver)
    observers = []
    status = nil
    itemStatus = nil
    buffering = false
  }
}

/// 파형 — 재생 중엔 막대가 차례로 오르내리고(천천히면 두 배 느리게), 멈추면 낮게 쉰다. 동작 줄이기는 막대는 멈추고 전체가 숨 쉰다
private struct AudioWave: View {
  let count: Int
  let live: Bool
  let slow: Bool
  @Environment(\.tenseigo) private var ts

  static let phase: [Double] = [0, 0.33, 0.67, 0.17, 0.5, 0.83, 0.22]
  static let rest: CGFloat = 0.25 // tokens-only: 웹 파형 막대의 쉬는 높이(scaleY 0.25)
  static let still: CGFloat = 0.55 // tokens-only: 웹 동작 줄이기 재생 중 막대 높이
  static let breathe = 0.45 // tokens-only: 웹 동작 줄이기 숨쉬기 투명도

  var body: some View {
    let period = TenseigoDuration.deliberate * (slow ? 2 : 1)
    HStack(spacing: TenseigoSpace.s1) {
      ForEach(0..<count, id: \.self) { i in
        Capsule()
          .fill(live ? ts.colors.accentStrong : ts.colors.borderStrong)
          .frame(width: TenseigoComponent.AudioButton.waveBar, height: TenseigoComponent.AudioButton.waveHeight)
          .modifier(WaveBar(live: live && !ts.reduceMotion, still: live ? Self.still : Self.rest, period: period, delay: Self.phase[i % Self.phase.count] * period))
      }
    }
    .modifier(Breathe(on: live && ts.reduceMotion, period: period))
    .accessibilityHidden(true)
  }
}

private struct WaveBar: ViewModifier {
  let live: Bool
  let still: CGFloat
  let period: Double
  let delay: Double

  func body(content: Content) -> some View {
    if live {
      // 단계마다 delay / 3 쉬고 period / 2 에 움직인다(rest → 1 → mid → rest)
      content.keyframeAnimator(initialValue: AudioWave.rest, repeating: true) { view, h in view.scaleEffect(x: 1, y: h) } keyframes: { _ in
        LinearKeyframe(AudioWave.rest, duration: delay / 3)
        LinearKeyframe(1, duration: period / 2, timingCurve: TenseigoCurve.standard)
        LinearKeyframe(1, duration: delay / 3)
        LinearKeyframe(WaveBar.mid, duration: period / 2, timingCurve: TenseigoCurve.standard)
        LinearKeyframe(WaveBar.mid, duration: delay / 3)
        LinearKeyframe(AudioWave.rest, duration: period / 2, timingCurve: TenseigoCurve.standard)
      }
    } else {
      content.scaleEffect(x: 1, y: still).animation(TenseigoEase.standard(TenseigoDuration.base), value: still)
    }
  }

  static let mid: CGFloat = 0.4 // tokens-only: 웹 파형 키프레임 [0.25, 1, 0.4] 의 끝
}

private struct Breathe: ViewModifier {
  let on: Bool
  let period: Double

  func body(content: Content) -> some View {
    if on {
      content.tenseigoBreathing(floor: AudioWave.breathe, step: period)
    } else {
      content
    }
  }
}
