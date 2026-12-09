import SwiftUI

/// 다시 볼래요 · 알아요
public enum TFlashcardAnswer: Sendable, CaseIterable {
  case again, known
}

/// 단어 카드. 누르면 뒤집혀 뜻과 예문이 나오고(동작 줄이기는 돌리지 않고 투명도로), 오른쪽으로 밀면 「알아요」, 왼쪽으로 밀면 「다시 볼래요」.
/// 밀기는 터치 지름길일 뿐이고 아래 세 버튼(다시 · 뒤집기 · 알아요)과 화면 읽기 동작이 같은 일을 한다. 두 면을 같은 칸에 겹쳐 높이가 그대로다.
/// `word` 가 바뀌면 앞 카드는 답한 쪽으로 날아가고 새 카드가 들어온다
public struct TFlashcard<Audio: View>: View {
  private let word: String
  private let pron: String?
  private let meaning: String
  private let example: String?
  private let exampleMeaning: String?
  @Binding private var flipped: Bool
  private let onAnswer: ((TFlashcardAnswer) -> Void)?
  private let swipeHint: Bool
  private let audio: Audio
  @State private var leaving: TFlashcardAnswer = .known
  @State private var drag: CGFloat = 0
  /// 방금 밀었다 — 짧게 밀고 카드 위에서 떼도 뒤집지 않게(웹 dragged ref)
  @State private var dragged = false
  /// 미는 중 — 제스처가 취소되면(전화 · 제어 센터 · 스크롤이 가져감) onEnded 없이 false 로 돌아온다
  @GestureState private var swiping = false
  @State private var knowns = 0
  @State private var agains = 0
  @Environment(\.tenseigo) private var ts

  /// `word` · `example` 은 `{先輩|せんぱい}` 표기. `onAnswer` 를 주면 밀기와 「다시 볼래요」 · 「알아요」 버튼이 생긴다. `audio` 는 앞면 오른쪽 위 칸(보통 TAudioButton(size: .sm)).
  /// `swipeHint` 는 카드 아래에 밀기 방향 안내(← 다시 · 알아요 →)를 늘 보인다 — onAnswer 가 있고 동작 줄이기가 아닐 때만
  public init(word: String, pron: String? = nil, meaning: String, example: String? = nil, exampleMeaning: String? = nil, flipped: Binding<Bool>, onAnswer: ((TFlashcardAnswer) -> Void)? = nil, swipeHint: Bool = false, @ViewBuilder audio: () -> Audio = { EmptyView() }) {
    self.word = word
    self.pron = pron
    self.meaning = meaning
    self.example = example
    self.exampleMeaning = exampleMeaning
    _flipped = flipped
    self.onAnswer = onAnswer
    self.swipeHint = swipeHint
    self.audio = audio()
  }

  public var body: some View {
    let l = ts.messages.learn
    VStack(spacing: TenseigoSpace.s4) {
      ZStack {
        card
          .id(word)
          .transition(leave)
      }
      .animation(ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.base) : ts.springs.gentle, value: word)
      if TFlashcardRules.showsSwipeHint(swipeHint, answers: onAnswer != nil, reduceMotion: ts.reduceMotion) { directionHint }
      TFlowLayout(spacing: TenseigoSpace.s2, lineSpacing: TenseigoSpace.s2) {
        if onAnswer != nil {
          TButton(l.cardAgain, variant: .secondary, leadingIcon: TIcon(.rotateCcw)) { answer(.again) }
        }
        TButton(l.cardFlip, variant: .ghost, leadingIcon: TIcon(.refreshCw)) { flipped.toggle() }
          .accessibilityAddTraits(flipped ? .isSelected : [])
        if onAnswer != nil {
          TButton(l.cardKnown, leadingIcon: TIcon(.check)) { answer(.known) }
        }
      }
      .frame(maxWidth: .infinity)
    }
    // 떼기와 취소 모두 여기서 제자리로 — 취소 뒤에도 카드가 기운 채 남거나 누름이 막히지 않게
    .onChange(of: swiping) { _, now in
      guard !now else { return }
      withAnimation(ts.springs.gentle) { drag = 0 }
      // 같은 손 떼기로 오는 버튼 누름이 지나간 뒤에 푼다
      Task { @MainActor in dragged = false }
    }
    .tenseigoHaptic(.success, trigger: knowns)
    .tenseigoHaptic(.selection, trigger: agains)
  }

  /// 밀기 방향 안내 — 장식(아래 버튼이 같은 일을 알린다). 밀기 판정이 물리적 좌우라 오른쪽→왼쪽 화면에서도 순서를 뒤집지 않는다
  private var directionHint: some View {
    let l = ts.messages.learn
    return HStack(spacing: TenseigoSpace.s4) {
      HStack(spacing: TenseigoSpace.s1) { TIcon(.arrowLeft, size: .sm); Text(l.cardAgainHint) }
      Spacer(minLength: 0)
      HStack(spacing: TenseigoSpace.s1) { Text(l.cardKnown); TIcon(.arrowRight, size: .sm) }
    }
    .tenseigoText(ts.type.caption)
    .foregroundStyle(ts.colors.textMuted)
    .environment(\.layoutDirection, .leftToRight)
    .accessibilityHidden(true)
  }

  private var leave: AnyTransition {
    if ts.reduceMotion { return .opacity }
    let out: AnyTransition = .move(edge: leaving == .known ? .trailing : .leading).combined(with: .opacity)
    return .asymmetric(insertion: .opacity.combined(with: .scale(scale: TFlashcardRules.enterScale)), removal: out)
  }

  private var card: some View {
    let l = ts.messages.learn
    let swipe = onAnswer != nil && !ts.reduceMotion
    return Button {
      if dragged { return }
      flipped.toggle()
    } label: {
      ZStack {
        face(back: false) { front }
        face(back: true) { back }
      }
      .modifier(FlipAngle(angle: flipped && !ts.reduceMotion ? 180 : 0))
      .animation(ts.springs.gentle, value: flipped)
    }
    .buttonStyle(TPressStyle(shape: RoundedRectangle(cornerRadius: TenseigoRadius.xl)))
    .tenseigoFocusRing(cornerRadius: TenseigoRadius.xl)
    .overlay(alignment: .topTrailing) { if !flipped { audio.padding(TenseigoSpace.s3) } }
    .overlay(alignment: .topLeading) { if swipe { hint(l.cardKnown, ts.colors.accentStrong, ts.colors.onAccent).opacity(TFlashcardRules.hint(drag)) } }
    .overlay(alignment: .topTrailing) { if swipe { hint(l.cardAgainHint, ts.colors.wrong, ts.colors.onWrong).opacity(TFlashcardRules.hint(-drag)) } }
    .offset(x: drag)
    .rotationEffect(.degrees(TFlashcardRules.tilt(drag)))
    .simultaneousGesture(swipe ? swipeGesture : nil)
    .swipeBackYield(swipe)
    // 답할 곳이 없으면 동작 메뉴에도 두지 않는다
    .accessibilityActions {
      if onAnswer != nil {
        Button(l.cardKnown) { answer(.known) }
        Button(l.cardAgain) { answer(.again) }
      }
    }
  }

  private var swipeGesture: some Gesture {
    DragGesture(minimumDistance: TenseigoSpace.s2)
      .updating($swiping) { _, state, _ in state = true }
      .onChanged { v in
        dragged = true
        drag = v.translation.width
      }
      .onEnded { v in
        if let a = TFlashcardRules.decide(offset: v.translation.width, predicted: v.predictedEndTranslation.width) {
          answer(a)
        }
      }
  }

  private func hint(_ text: String, _ fill: Color, _ ink: Color) -> some View {
    Text(text).tenseigoText(ts.type.label)
      .foregroundStyle(ink)
      .padding(.horizontal, TenseigoSpace.s3)
      .padding(.vertical, TenseigoSpace.s1)
      .background(fill, in: Capsule())
      .padding(TenseigoSpace.s4)
      .allowsHitTesting(false)
      .accessibilityHidden(true)
  }

  /// 날아갈 쪽을 먼저 그린 뒤에 부모에게 알린다 — 같은 업데이트에서 word 가 바뀌면 떠나는 카드가 바로 앞 답의 방향을 쓴다
  private func answer(_ a: TFlashcardAnswer) {
    leaving = a
    if a == .known { knowns += 1 } else { agains += 1 }
    Task { @MainActor in onAnswer?(a) }
  }

  private func face(back: Bool, @ViewBuilder _ content: () -> some View) -> some View {
    let shape = RoundedRectangle(cornerRadius: TenseigoRadius.xl)
    let e = ts.elevation[1]
    let hidden = back != flipped
    return VStack(spacing: TenseigoSpace.s2) { content() }
      .multilineTextAlignment(.center)
      .foregroundStyle(ts.colors.text)
      .padding(.horizontal, TenseigoSpace.s6)
      .padding(.vertical, TenseigoSpace.s8)
      .frame(maxWidth: .infinity, minHeight: TenseigoComponent.Flashcard.minHeight)
      // 그림자는 바탕에만 — 내용 글자에 번지지 않게
      .background { shape.fill(back ? ts.colors.surfaceRaised : ts.colors.surface).shadow(color: .black.opacity(e.opacity), radius: e.blur / 2, y: e.y) }
      .overlay { shape.strokeBorder(ts.colors.border, lineWidth: 1) }
      .modifier(FlipFace(back: back, reduceMotion: ts.reduceMotion, hidden: hidden))
      .accessibilityHidden(hidden)
  }

  private var front: some View {
    VStack(spacing: TenseigoSpace.s2) {
      TRubyText(word, style: ts.type.display)
      if let pron { Text(pron).tenseigoText(ts.type.pron).foregroundStyle(ts.colors.pron) }
      Text(ts.messages.learn.cardTapHint).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textSubtle)
        .padding(.top, TenseigoSpace.s2)
    }
  }

  private var back: some View {
    VStack(spacing: TenseigoSpace.s2) {
      Text(meaning).tenseigoText(ts.type.title)
      if let example { TRubyText(example).padding(.top, TenseigoSpace.s1) }
      if let exampleMeaning { Text(exampleMeaning).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted) }
    }
  }
}

/// 카드 전체의 돌림각 — 각을 따라 두 면이 자기 차례에만 보인다
private struct FlipAngle: ViewModifier, @MainActor Animatable {
  var angle: Double
  var animatableData: Double {
    get { angle }
    set { angle = newValue }
  }

  func body(content: Content) -> some View {
    content.environment(\.flipAngle, angle)
  }
}

private struct FlipFace: ViewModifier {
  let back: Bool
  let reduceMotion: Bool
  let hidden: Bool
  @Environment(\.flipAngle) private var angle

  func body(content: Content) -> some View {
    if reduceMotion {
      // 동작 줄이기: 돌리지 않고 보이는 면만 투명도로 바꾼다
      content.opacity(hidden ? 0 : 1).animation(TenseigoEase.standard(TenseigoDuration.base), value: hidden)
    } else {
      let shown = back ? angle >= 90 : angle < 90
      content
        .rotation3DEffect(.degrees(back ? angle - 180 : angle), axis: (x: 0, y: 1, z: 0), perspective: TFlashcardRules.perspective)
        .opacity(shown ? 1 : 0)
    }
  }
}

private extension EnvironmentValues {
  @Entry var flipAngle: Double = 0
}

/// 카드의 규칙 — 웹 Flashcard 와 같은 값
enum TFlashcardRules {
  /// 방향 안내를 보일까 — 켰고, 답할 수 있고(밀기가 있고), 동작 줄이기가 아닐 때만(웹 `swipeHint && onAnswer && !reduced`)
  nonisolated static func showsSwipeHint(_ on: Bool, answers: Bool, reduceMotion: Bool) -> Bool { on && answers && !reduceMotion }

  static let enterScale: CGFloat = 0.96 // tokens-only: 웹 새 카드가 들어올 때 크기
  static let perspective: CGFloat = 0.5 // tokens-only: 웹 perspective-distant 에 가까운 원근(SwiftUI 기본 1 은 너무 가깝다)

  static let swipeDistance: CGFloat = 96 // tokens-only: 웹 밀어서 답하기 거리(offset 96)
  static let tiltSpan: CGFloat = 200 // tokens-only: 웹 이만큼 밀면 기울기가 끝까지(±200)
  static let hintStart: CGFloat = 24 // tokens-only: 웹 힌트 글자가 나타나기 시작하는 거리
  static let hintSpan: CGFloat = 96 // tokens-only: 웹 힌트 글자가 다 보일 때까지 더 미는 거리(24 → 120)

  /// 밀어서 답하기 — 96pt 넘게 밀었거나 빠르게 튕겨 멀리 갈 때(웹 offset 96 · velocity 600)
  nonisolated static func decide(offset: CGFloat, predicted: CGFloat) -> TFlashcardAnswer? {
    let far = swipeDistance
    guard abs(offset) > far || abs(predicted) > far * 3 else { return nil }
    return (abs(offset) > far ? offset : predicted) > 0 ? .known : .again
  }

  /// 민 만큼 기울기 — ±200pt 에서 ±10°
  nonisolated static func tilt(_ x: CGFloat) -> Double {
    Double(Swift.max(-1, Swift.min(1, x / tiltSpan))) * 10 // tokens-only: 웹 ±10° 기울기
  }

  /// 힌트 글자 투명도 — 24pt 에서 0, 120pt 에서 1
  nonisolated static func hint(_ x: CGFloat) -> Double {
    Double(Swift.max(0, Swift.min(1, (x - hintStart) / hintSpan)))
  }
}
