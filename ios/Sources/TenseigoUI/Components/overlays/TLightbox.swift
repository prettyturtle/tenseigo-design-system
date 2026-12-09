import SwiftUI

/// TLightbox 의 그림 하나 — `alt` 는 비우지 않는다(크게 보는 그림은 꾸밈이 아니다)
public struct TLightboxImage: Hashable, Sendable {
  public let src: String
  public let alt: String
  public let caption: String?

  public init(src: String, alt: String, caption: String? = nil) {
    self.src = src
    self.alt = alt
    self.caption = caption
  }
}

/// TLightbox 를 닫아 달라는 까닭 — 닫기 버튼 · 읽기 프로그램의 닫기 몸짓(Esc) · 아래로 밀기
public enum TLightboxCloseReason: Sendable, CaseIterable {
  case close, escape, swipe
}

extension View {
  /// 그림을 눌러 화면 가득 크게 보는 창. 화면 전체를 덮어 뒤 화면이 막히고, 닫기 버튼 · 읽기 프로그램의 닫기 몸짓 · 아래로 밀기로 닫는다.
  /// 여러 장이면 이전 · 다음 버튼 · ←→ 키 · 옆으로 밀기로 넘기고(끝에서는 처음으로), 넘길 때마다 「5개 중 2번째 이미지」와 대체 글을 읽어 준다.
  /// 바탕이 투명도로, 그림이 0.96 배에서 gentle 스프링으로 나타난다(동작 줄이기면 투명도만, 끌리지 않는다). `index` 를 주면 지금 그림을 부르는 쪽이 가진다.
  /// 닫기 요청은 `onRequestClose` 로 알리고 `isPresented` 를 스스로 내린다.
  public func tLightbox(
    isPresented: Binding<Bool>,
    images: [TLightboxImage],
    index: Binding<Int>? = nil,
    label: String? = nil,
    onRequestClose: ((TLightboxCloseReason) -> Void)? = nil
  ) -> some View {
    modifier(LightboxModifier(isPresented: isPresented, images: images, index: index, label: label, onRequestClose: onRequestClose))
  }
}

private struct LightboxModifier: ViewModifier {
  @Binding var isPresented: Bool
  let images: [TLightboxImage]
  let index: Binding<Int>?
  let label: String?
  let onRequestClose: ((TLightboxCloseReason) -> Void)?
  /// 시스템 덮개의 밀어 올리기 움직임을 끄고 창이 스스로 나타나게 — 덮개는 움직임 없이 띄운다
  @State private var covered = false
  @State private var own = 0

  func body(content: Content) -> some View {
    content
      .onChange(of: isPresented, initial: true) { _, now in
        guard now != covered, !images.isEmpty || !now else { return }
        if now { own = index?.wrappedValue ?? own }
        var t = Transaction()
        t.disablesAnimations = true
        withTransaction(t) { covered = now }
      }
      .fullScreenCover(isPresented: $covered) {
        LightboxSurface(
          images: images,
          index: index ?? $own,
          label: label,
          close: { reason in
            onRequestClose?(reason)
            isPresented = false
          }
        )
        .presentationBackground(.clear)
      }
  }
}

private struct LightboxSurface: View {
  let images: [TLightboxImage]
  @Binding var index: Int
  let label: String?
  let close: (TLightboxCloseReason) -> Void
  @State private var shown = false
  @State private var closing = false
  @State private var drag: CGSize = .zero
  /// 넘기는 중이면 그 넘김이 닿을 그림 — 끝나기 전 다시 넘기면 아직 안 바뀐 index 로 계산해 넘김이 사라지고 drag 가 튄다
  @State private var landing: Int?
  /// 넘기는 중에 들어온 마지막 넘기기(목표 · 방향) — 지금 그림이 빠져나가면 중간 그림 없이 이 그림이 들어온다
  @State private var pending: (to: Int, forward: Bool)?
  @State private var stage: CGSize = .zero
  @Environment(\.tenseigo) private var ts

  private var current: Int { TLightboxRules.clamped(index, count: images.count) }

  var body: some View {
    if images.isEmpty {
      // 열린 채 그림이 모두 빠지면 빈 화면을 두고 닫는다 — 없는 그림을 그리려다 앱이 죽지 않게
      ts.colors.bg.ignoresSafeArea()
        .onAppear { close(.close) }
    } else {
      viewer
    }
  }

  @ViewBuilder private var viewer: some View {
    let ui = ts.messages.ui
    let many = images.count > 1
    let image = images[current]
    let look = TLightboxRules.look(shown: shown, closing: closing, reduceMotion: ts.reduceMotion)
    ZStack {
      ts.colors.bg.ignoresSafeArea().opacity(look.backdrop)
      VStack(spacing: 0) {
        HStack(spacing: TenseigoSpace.s2) {
          if many {
            Text(TenseigoMessages.fill(ui.lightboxCount, ["n": current + 1, "total": images.count]))
              .tenseigoText(ts.type.label)
              .monospacedDigit()
              .foregroundStyle(ts.colors.textMuted)
              .padding(.leading, TenseigoSpace.s3)
              .accessibilityHidden(true)
          }
          Spacer(minLength: 0)
          TIconButton(ui.close, icon: TIcon(.x)) { dismiss(.close) }
        }
        .padding(TenseigoSpace.s2)
        TImage(src: image.src, alt: image.alt, fill: true, fit: .contain, radius: .none)
          .id(image.src)
          .padding(.horizontal, TenseigoSpace.s4)
          .offset(drag)
          .scaleEffect(look.scale)
          .onGeometryChange(for: CGSize.self) { $0.size } action: { stage = $0 }
          .gesture(dragGesture(many: many), isEnabled: !ts.reduceMotion)
        if many || image.caption != nil {
          HStack(spacing: TenseigoSpace.s2) {
            if many { TIconButton(ui.lightboxPrev, icon: TIcon(.chevronLeft), size: .lg) { go(current - 1) } }
            Text(image.caption ?? "")
              .tenseigoText(ts.type.caption)
              .foregroundStyle(ts.colors.textMuted)
              .multilineTextAlignment(.center)
              .frame(maxWidth: .infinity)
            if many { TIconButton(ui.lightboxNext, icon: TIcon(.chevronRight), size: .lg) { go(current + 1) } }
          }
          .padding(TenseigoSpace.s2)
        }
      }
      .opacity(look.content)
    }
    .foregroundStyle(ts.colors.text)
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label ?? ui.lightboxLabel)
    .accessibilityAddTraits(.isModal)
    .accessibilityAction(.escape) { dismiss(.escape) }
    // 하드웨어 키 — .onKeyPress 는 포커스가 있어야 받으므로 보이지 않는 단추에 단축키로 단다
    .background {
      ZStack {
        EscapeKey { dismiss(.escape) }
        ShortcutKey(key: .leftArrow) { go(current - 1) }
        ShortcutKey(key: .rightArrow) { go(current + 1) }
      }
    }
    .onAppear {
      withAnimation(ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.base) : ts.springs.gentle) { shown = true }
    }
    .onChange(of: current) { _, now in
      AccessibilityNotification.Announcement(TLightboxRules.announcement(index: now, images: images, template: ui.lightboxPosition)).post()
    }
    .onChange(of: images.isEmpty) { _, empty in if empty { close(.close) } }
  }

  private func dragGesture(many: Bool) -> some Gesture {
    DragGesture()
      .onChanged { v in
        // 한 방향으로 잠근다 — 세로가 크면 아래로만(닫기), 가로면 여러 장일 때만(넘기기)
        guard landing == nil, !closing else { return }
        drag = TLightboxRules.follow(translation: v.translation, many: many)
      }
      .onEnded { v in
        guard landing == nil, !closing else { return }
        let intent = TLightboxRules.swipeIntent(
          dx: v.translation.width, dy: v.translation.height,
          vx: v.velocity.width, vy: v.velocity.height,
          width: stage.width, height: stage.height
        )
        switch intent {
        case .close:
          // 놓은 자리에서 아래로 마저 내려가며 사라진다 — 가운데로 되돌아왔다가 닫히면 끌던 손과 반대로 움직인다
          // 닫기 문턱(closeRatio)만큼 더 내려가며 사라진다
          withAnimation(TenseigoEase.exit(TenseigoDuration.fast)) { drag = CGSize(width: 0, height: drag.height + stage.height * TLightboxRules.closeRatio) }
          dismiss(.swipe)
        case .next where many: slide(to: current + 1, forward: true)
        case .prev where many: slide(to: current - 1, forward: false)
        default: withAnimation(ts.springs.snappy) { drag = .zero }
        }
      }
  }

  private func go(_ to: Int) {
    guard images.count > 1 else { return }
    // 넘기는 중이면 그 넘김이 닿을 그림에서 센다 — 빠르게 두 번 누르면 두 장
    let base = pending?.to ?? landing ?? current
    slide(to: base + (to - current), forward: to > current)
  }

  /// 넘기기 — 지금 그림이 미는 쪽으로 빠져나가고, 다음 그림이 반대쪽에서 들어온다(웹 Lightbox 처럼). 동작 줄이기면 바로 바꾼다
  private func slide(to: Int, forward: Bool) {
    let next = TLightboxRules.wrapped(to, count: images.count)
    guard !ts.reduceMotion, stage.width > 0 else {
      drag = .zero
      index = next
      return
    }
    // 넘기는 중이면 버리지 않고 마지막 목표만 담아 둔다
    guard landing == nil else {
      pending = (next, forward)
      return
    }
    landing = next
    let out = forward ? -stage.width : stage.width
    withAnimation(TenseigoEase.exit(TenseigoDuration.fast)) { drag = CGSize(width: out, height: 0) } completion: {
      let land = pending ?? (to: next, forward: forward)
      landing = nil
      pending = nil
      // 닫히는 중이면 그림을 바꾸지 않는다 — 사라지는 그림이 다른 장으로 바뀌어 보이지 않게
      guard !closing else { return }
      var still = Transaction()
      still.disablesAnimations = true
      withTransaction(still) {
        index = land.to
        drag = CGSize(width: land.forward ? stage.width : -stage.width, height: 0)
      }
      withAnimation(ts.springs.snappy) { drag = .zero }
    }
  }

  private func dismiss(_ reason: TLightboxCloseReason) {
    guard !closing else { return }
    closing = true
    withAnimation(TenseigoEase.exit(TenseigoDuration.fast)) { shown = false } completion: {
      close(reason)
    }
  }
}

/// 화면과 테스트가 같이 쓰는 규칙
enum TLightboxRules {
  /// 손을 뗀 순간 이만큼 넘게 끌었거나(그림 칸 대비) 빠르게 튕겼으면 — 웹 swipeIntent 와 같은 문턱
  static let closeRatio: CGFloat = 0.25 // tokens-only: 웹 Lightbox 의 닫기 끌기 비율(토큰 없음)
  static let pageRatio: CGFloat = 0.2 // tokens-only: 웹 Lightbox 의 넘기기 끌기 비율(토큰 없음)
  static let flickVelocity: CGFloat = 600 // tokens-only: 웹 Lightbox · Sheet 의 튕김 속도(pt/s, 토큰 없음)
  /// 열림 시작 크기 · 닫힘 끝 크기
  static let enterScale: CGFloat = 0.96 // tokens-only: 웹 Lightbox 의 열림 시작 크기
  static let exitScale: CGFloat = 0.97 // tokens-only: 웹 Lightbox 의 닫힘 크기

  enum Intent: Equatable {
    case prev, next, close
  }

  /// 끌기를 놓은 순간의 뜻. 세로가 더 크면 아래로만 닫기, 가로가 더 크면 왼쪽 = 다음 · 오른쪽 = 이전(웹과 같다)
  static func swipeIntent(dx: CGFloat, dy: CGFloat, vx: CGFloat, vy: CGFloat, width: CGFloat, height: CGFloat) -> Intent? {
    if abs(dy) > abs(dx) { return dy > 0 && (dy > height * closeRatio || vy > flickVelocity) ? .close : nil }
    if dx < 0 && (-dx > width * pageRatio || vx < -flickVelocity) { return .next }
    if dx > 0 && (dx > width * pageRatio || vx > flickVelocity) { return .prev }
    return nil
  }

  /// 끄는 동안 그림이 따라오는 자리 — 세로는 아래로만, 가로는 여러 장일 때만
  static func follow(translation t: CGSize, many: Bool) -> CGSize {
    if abs(t.height) > abs(t.width) { return CGSize(width: 0, height: max(0, t.height)) }
    return many ? CGSize(width: t.width, height: 0) : .zero
  }

  /// 끝에서는 처음으로 돈다
  static func wrapped(_ index: Int, count: Int) -> Int {
    guard count > 0 else { return 0 }
    return ((index % count) + count) % count
  }

  static func clamped(_ index: Int, count: Int) -> Int {
    min(max(0, index), max(0, count - 1))
  }

  /// 「5개 중 2번째 이미지 사쿠라」 — 한 장이면 대체 글만
  static func announcement(index: Int, images: [TLightboxImage], template: String) -> String {
    guard images.indices.contains(index) else { return "" }
    let position = images.count > 1 ? TenseigoMessages.fill(template, ["n": index + 1, "total": images.count]) : ""
    return [position, images[index].alt].filter { !$0.isEmpty }.joined(separator: " ")
  }

  struct Look: Equatable {
    var backdrop: Double
    var content: Double
    var scale: CGFloat
  }

  /// 열림 · 닫힘 모양 — 바탕과 내용은 투명도, 그림은 0.96 배에서 열리고 0.97 배로 닫힌다. 동작 줄이기면 크기는 그대로
  static func look(shown: Bool, closing: Bool, reduceMotion: Bool) -> Look {
    if shown { return Look(backdrop: 1, content: 1, scale: 1) }
    return Look(backdrop: 0, content: 0, scale: reduceMotion ? 1 : closing ? exitScale : enterScale)
  }
}

/// 보이지 않는 단추에 단 하드웨어 키(수식 키 없이) — 포커스가 어디 있든 받는다
private struct ShortcutKey: View {
  let key: KeyEquivalent
  let action: () -> Void

  var body: some View {
    Button(action: action) { Color.clear }
      .keyboardShortcut(key, modifiers: [])
      .opacity(0)
      .allowsHitTesting(false)
      .accessibilityHidden(true)
  }
}
