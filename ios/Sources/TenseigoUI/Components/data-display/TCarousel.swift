import SwiftUI

/// 옆으로 밀어 넘기는 카드 묶음. 장마다 멈추고, 아래 점이 지금 장을 보여 준다. 포인터(마우스 · 트랙패드)가 있으면 이전 · 다음 단추가 생긴다.
/// 장은 내용 클로저의 뷰 하나하나(`ForEach(scenes) { TCard(…) }`). 지금 장은 `index: $i` 로 제어하거나 `defaultIndex:` 로 묶음이 들고 있는다.
/// 자동 재생은 `autoplay:` 를 줄 때만 — 포인터를 올리거나 키보드 포커스가 장에 있거나 동작 줄이기 · VoiceOver 면 멈추고, 멈춤 단추를 함께 둔다.
public struct TCarousel<Content: View>: View {
  private let label: String
  private let binding: Binding<Int>?
  private let autoplay: Duration?
  private let peek: Bool
  private let controls: Bool
  private let content: Content
  @State private var own: Int
  /// 구르는 칸이 보이는 장 — 밀어 넘기면 바뀐다
  @State private var position: Int?
  @State private var paused = false
  @State private var hovering = false
  @State private var hasPointer = false
  /// 키보드 포커스가 장 묶음에 있는가 — 읽는 중에 장이 넘어가지 않게(웹 focus-within)
  @FocusState private var focused: Bool
  @Environment(\.tenseigo) private var ts
  @Environment(\.accessibilityVoiceOverEnabled) private var voiceOver

  /// 지금 장을 앱이 들고 있는 묶음. `peek` 은 다음 장 가장자리를 보여 넘길 수 있음을 알리고, `controls` 는 포인터가 있을 때 이전 · 다음 단추
  public init(_ label: String, index: Binding<Int>, autoplay: Duration? = nil, peek: Bool = true, controls: Bool = true, @ViewBuilder content: () -> Content) {
    self.label = label
    binding = index
    self.autoplay = autoplay
    self.peek = peek
    self.controls = controls
    self.content = content()
    _own = State(initialValue: index.wrappedValue)
    _position = State(initialValue: index.wrappedValue)
  }

  /// 지금 장을 묶음이 들고 있는 묶음
  public init(_ label: String, defaultIndex: Int = 0, autoplay: Duration? = nil, peek: Bool = true, controls: Bool = true, @ViewBuilder content: () -> Content) {
    self.label = label
    binding = nil
    self.autoplay = autoplay
    self.peek = peek
    self.controls = controls
    self.content = content()
    _own = State(initialValue: defaultIndex)
    _position = State(initialValue: defaultIndex)
  }

  public var body: some View {
    Group(subviews: content) { slides in
      let count = slides.count
      let active = Self.clamp(binding?.wrappedValue ?? own, count: count)
      let ui = ts.messages.ui
      VStack(spacing: TenseigoSpace.s3) {
        ScrollView(.horizontal, showsIndicators: false) {
          HStack(alignment: .top, spacing: TenseigoSpace.s3) {
            ForEach(slides.indices, id: \.self) { i in
              // 가로 스크롤 안에서는 높이를 다 받지 못해 장 안의 글이 한 줄로 잘린다 — 장은 제 높이를 다 쓴다
              slides[i]
                .fixedSize(horizontal: false, vertical: true)
                .containerRelativeFrame(.horizontal) { width, _ in Self.slideWidth(width, peek: peek, count: count) }
                .id(i)
                .accessibilityElement(children: .contain)
                .accessibilityLabel(TenseigoMessages.fill(ui.carouselSlide, ["n": i + 1, "total": count]))
            }
          }
          .scrollTargetLayout()
        }
        .scrollTargetBehavior(.viewAligned)
        .scrollPosition(id: $position, anchor: .leading)
        .clipShape(RoundedRectangle(cornerRadius: TenseigoRadius.lg))
        .focusable()
        .focused($focused)
        .tenseigoFocusRing(cornerRadius: TenseigoRadius.lg)
        .onKeyPress(keys: [.leftArrow, .rightArrow, .home, .end]) { press in
          guard let to = Self.keyTarget(press.key, active: active, count: count) else { return .ignored }
          go(to, count: count)
          return .handled
        }
        .onChange(of: position) { _, new in
          // 밀어 넘겨 멈춘 장을 지금 장으로
          if let new, new != active { set(Self.clamp(new, count: count)) }
        }
        .onChange(of: active) { _, new in
          if position != new { scroll(to: new) }
        }
        if count > 1 {
          HStack(spacing: TenseigoSpace.s2) {
            if Self.canRotate(autoplay, count: count, reduceMotion: ts.reduceMotion) {
              TIconButton(paused ? ui.carouselPlay : ui.carouselPause, icon: paused ? .play : .pause, size: .sm) { paused.toggle() }
            }
            if controls {
              // 자리는 늘 두고 포인터가 생기면 보인다 — 첫 hover 에 점이 옆으로 들썩이지 않게
              TIconButton(ui.carouselPrev, icon: .chevronLeft, size: .sm) { go(active - 1, count: count) }
                .disabled(!hasPointer || active <= 0)
                .opacity(hasPointer ? 1 : 0)
                .accessibilityHidden(!hasPointer)
            }
            // 점은 보여 주기만 한다 — 장 번호는 장마다 「1/5」 로 읽힌다. 크기는 그대로 두고 색만 바꿔 이웃이 밀리지 않게
            HStack(spacing: TenseigoSpace.s2) {
              ForEach(0..<count, id: \.self) { i in
                Circle()
                  .fill(i == active ? ts.colors.text : ts.colors.borderStrong)
                  .frame(width: TenseigoSpace.s2, height: TenseigoSpace.s2)
              }
            }
            .padding(.horizontal, TenseigoSpace.s2)
            .animation(TenseigoEase.standard(TenseigoDuration.fast), value: active)
            .accessibilityHidden(true)
            if controls {
              TIconButton(ui.carouselNext, icon: .chevronRight, size: .sm) { go(active + 1, count: count) }
                .disabled(!hasPointer || active >= count - 1)
                .opacity(hasPointer ? 1 : 0)
                .accessibilityHidden(!hasPointer)
            }
          }
        }
      }
      .accessibilityElement(children: .contain)
      .accessibilityLabel(label)
      .onContinuousHover { phase in
        switch phase {
        case .active:
          hasPointer = true
          hovering = true
        case .ended: hovering = false
        }
      }
      // 렌더 중에 시각을 쓰지 않는다 — 간격만큼 기다렸다 넘기고, 멈출 조건이 바뀌면 기다림을 새로 시작한다
      .task(id: Rotation(active: active, running: Self.rotating(autoplay, count: count, reduceMotion: ts.reduceMotion, paused: paused, hovering: hovering, voiceOver: voiceOver, focused: focused))) {
        guard let autoplay, Self.rotating(autoplay, count: count, reduceMotion: ts.reduceMotion, paused: paused, hovering: hovering, voiceOver: voiceOver, focused: focused) else { return }
        try? await Task.sleep(for: autoplay)
        guard !Task.isCancelled else { return }
        set(Self.nextRotating(active, count: count))
      }
    }
  }

  private struct Rotation: Equatable {
    let active: Int
    let running: Bool
  }

  private func go(_ i: Int, count: Int) {
    set(Self.clamp(i, count: count))
  }

  private func set(_ i: Int) {
    if let binding { binding.wrappedValue = i } else { own = i }
  }

  /// 장 넘김은 부드럽게(ease.standard), 동작 줄이기는 바로
  private func scroll(to i: Int) {
    withAnimation(ts.reduceMotion ? nil : TenseigoEase.standard(TenseigoDuration.base)) { position = i }
  }

  // MARK: - 화면과 테스트가 같이 쓰는 규칙

  /// 장 너비 — peek 이면 다음 장이 보이도록 space.8 을 뺀다(장이 하나면 꽉 채운다)
  nonisolated static func slideWidth(_ container: CGFloat, peek: Bool, count: Int) -> CGFloat {
    peek && count > 1 ? Swift.max(0, container - TenseigoSpace.s8) : container
  }

  nonisolated static func clamp(_ i: Int, count: Int) -> Int {
    Swift.max(0, Swift.min(count - 1, i))
  }

  /// ← → 한 장 · Home · End 처음 · 끝(끝에서 돌지 않는다). 다른 키는 nil
  nonisolated static func keyTarget(_ key: KeyEquivalent, active: Int, count: Int) -> Int? {
    guard count > 0 else { return nil }
    switch key {
    case .leftArrow: return Swift.max(0, active - 1)
    case .rightArrow: return Swift.min(count - 1, active + 1)
    case .home: return 0
    case .end: return count - 1
    default: return nil
    }
  }

  /// 자동 재생을 할 수 있나 — 간격이 있고 장이 둘 이상이고 동작 줄이기가 아닐 때(멈춤 단추도 이때만)
  nonisolated static func canRotate(_ autoplay: Duration?, count: Int, reduceMotion: Bool) -> Bool {
    guard let autoplay else { return false }
    return autoplay > .zero && count > 1 && !reduceMotion
  }

  /// 지금 돌고 있나 — 멈춤 단추 · 포인터 올림 · VoiceOver · 키보드 포커스 중이면 멈춘다
  nonisolated static func rotating(_ autoplay: Duration?, count: Int, reduceMotion: Bool, paused: Bool, hovering: Bool, voiceOver: Bool, focused: Bool = false) -> Bool {
    canRotate(autoplay, count: count, reduceMotion: reduceMotion) && !paused && !hovering && !voiceOver && !focused
  }

  /// 자동 재생의 다음 장 — 마지막 다음은 첫 장
  nonisolated static func nextRotating(_ active: Int, count: Int) -> Int {
    count > 0 ? (active + 1) % count : 0
  }
}
