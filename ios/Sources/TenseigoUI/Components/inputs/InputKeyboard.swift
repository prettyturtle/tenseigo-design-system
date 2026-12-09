import SwiftUI
#if os(iOS)
import UIKit
#endif

// 입력 부품이 같이 쓰는 키보드 도구 — 입력기 조합 지켜보기 · 칸 아래 목록을 키보드 위로 보이기 · 목록 화살표 키.

extension View {
  /// 이 부품의 글 칸을 probe 에 잇는다 — 편집을 시작한 칸이 내 칸(`focused()`)일 때만 붙잡고, 입력기 조합이 끝나면 `ended` 를 부른다
  func watchesComposition(_ probe: EditProbe, focused: @escaping () -> Bool, ended: @escaping () -> Void = {}) -> some View {
    modifier(CompositionWatch(probe: probe, focused: focused, ended: ended))
  }

  /// 칸 아래 목록 — 나타나거나 길이가 바뀌면 둘러싼 스크롤을 굴려 키보드에 가리지 않게 한다
  func revealsAboveKeyboard() -> some View {
    #if os(iOS)
    background { ScrollReveal().accessibilityHidden(true) }
    #else
    self
    #endif
  }

  /// 화면 키보드 윗변(화면 좌표, 키보드가 없으면 nil)을 알린다
  func onKeyboardTop(_ action: @escaping (CGFloat?) -> Void) -> some View {
    #if os(iOS)
    self
      .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillChangeFrameNotification)) { note in
        guard let frame = note.userInfo?[UIResponder.keyboardFrameEndUserInfoKey] as? CGRect else { return }
        action(KeyboardSpace.top(keyboard: frame, screenHeight: (note.object as? UIScreen)?.bounds.height))
      }
      .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillHideNotification)) { _ in action(nil) }
    #else
    self
    #endif
  }
}

/// 칸 아래 목록을 어디에 열지 — 화면과 테스트가 같이 쓴다
enum KeyboardSpace {
  /// 키보드 윗변 — 화면 아래로 내려간 키보드(높이 0 · 화면 밖)면 nil
  nonisolated static func top(keyboard: CGRect, screenHeight: CGFloat?) -> CGFloat? {
    guard keyboard.height > 0 else { return nil }
    if let screenHeight, keyboard.minY >= screenHeight { return nil }
    return keyboard.minY
  }

  /// 목록을 칸 위로 열까 — 칸 아래에서 키보드까지 자리가 목록보다 작고, 칸 위 자리가 더 넓을 때
  nonisolated static func opensUp(fieldTop: CGFloat, fieldBottom: CGFloat, keyboardTop: CGFloat?, listHeight: CGFloat) -> Bool {
    guard let keyboardTop else { return false }
    let below = keyboardTop - fieldBottom
    return below < listHeight && fieldTop > below
  }
}

/// 글 바뀜 판정
enum TextEdits {
  /// 줄바꿈 하나만 끼워 넣은 바뀜인가(여러 줄 칸의 Return) — 붙여넣기 · 여러 글자 바뀜은 아니다
  nonisolated static func insertedNewline(old: String, now: String) -> Bool {
    let a = Array(old), b = Array(now)
    guard b.count == a.count + 1 else { return false }
    let i = zip(a, b).prefix { $0 == $1 }.count
    return b[i] == "\n" && Array(b[(i + 1)...]) == Array(a[i...])
  }

  /// 글자 수 상한 — 입력기 조합이 끝난 글에만 건다(조합 중에 자르면 조합이 깨진다)
  nonisolated static func limited(_ s: String, max: Int?) -> String {
    guard let max, s.count > max else { return s }
    return String(s.prefix(Swift.max(0, max)))
  }
}

/// 목록 위아래 화살표(하드웨어 키보드) — 웹 rovingIndex(세로)와 같다. 꺼진 줄은 건너뛰고 끝에서 처음으로 돈다
enum ListKeys {
  /// 다음 활성 줄 — 처음 누르면(active nil) 아래는 첫 줄, 위는 끝 줄. 고를 줄이 없으면 nil
  nonisolated static func step(active: Int?, down: Bool, enabled: [Bool]) -> Int? {
    guard enabled.contains(true) else { return nil }
    let n = enabled.count
    var i = active ?? (down ? -1 : n)
    for _ in 0..<n {
      i = ((down ? i + 1 : i - 1) % n + n) % n
      if enabled[i] { return i }
    }
    return nil
  }
}

/// 편집을 시작한 UIKit 칸을 붙잡아 조합 상태를 본다 — SwiftUI 칸은 입력기 조합을 알려 주지 않는다
private struct CompositionWatch: ViewModifier {
  let probe: EditProbe
  let focused: () -> Bool
  let ended: () -> Void

  func body(content: Content) -> some View {
    #if os(iOS)
    content
      .onReceive(NotificationCenter.default.publisher(for: UITextField.textDidBeginEditingNotification)) { capture($0) }
      .onReceive(NotificationCenter.default.publisher(for: UITextView.textDidBeginEditingNotification)) { capture($0) }
      .onReceive(NotificationCenter.default.publisher(for: UITextField.textDidChangeNotification)) { changed($0) }
      .onReceive(NotificationCenter.default.publisher(for: UITextView.textDidChangeNotification)) { changed($0) }
    #else
    content
    #endif
  }

  #if os(iOS)
  private func capture(_ note: Notification) {
    guard let f = note.object as? (UIView & UITextInput) else { return }
    // 포커스가 이 부품에 온 다음 차례에 본다 — 화면의 다른 칸을 붙잡지 않게
    DispatchQueue.main.async {
      guard focused(), f.isFirstResponder else { return }
      probe.field = f
      probe.wasComposing = f.markedTextRange != nil
    }
  }

  private func changed(_ note: Notification) {
    guard let f = probe.field, let object = note.object as? UIView, object === f else { return }
    let now = f.markedTextRange != nil
    defer { probe.wasComposing = now }
    if probe.wasComposing && !now { DispatchQueue.main.async { ended() } }
  }
  #endif
}

#if os(iOS)
/// 목록 뒤에 깔려, 나타나거나 크기가 바뀌면 둘러싼 스크롤을 굴려 목록 전체가 보이게 한다(키보드가 줄인 보이는 자리 안으로)
// hako-debt: 실기기로 확인하지 못했다 — SwiftUI 스크롤의 키보드 여백(adjustedContentInset)을 scrollRectToVisible 이 따르는지. 안 따르면 키보드 윗변을 재서 직접 굴린다
private struct ScrollReveal: UIViewRepresentable {
  @Environment(\.tenseigo) private var ts

  func makeUIView(context: Context) -> RevealView {
    let v = RevealView()
    v.isUserInteractionEnabled = false
    v.isAccessibilityElement = false
    return v
  }

  func updateUIView(_ view: RevealView, context: Context) { view.animated = !ts.reduceMotion }

  final class RevealView: UIView {
    var animated = true
    private var shown: CGSize = .zero

    override func layoutSubviews() {
      super.layoutSubviews()
      guard window != nil, bounds.size != shown, bounds.height > 0 else { return }
      shown = bounds.size
      // 레이아웃이 끝난 다음 차례에 — 스크롤의 내용 크기가 목록을 담은 뒤
      DispatchQueue.main.async { [weak self] in self?.reveal() }
    }

    private func reveal() {
      var v = superview
      while let current = v, !(current is UIScrollView) { v = current.superview }
      guard let scroll = v as? UIScrollView else { return }
      scroll.scrollRectToVisible(convert(bounds, to: scroll).insetBy(dx: 0, dy: -TenseigoSpace.s2), animated: animated)
    }
  }
}
#endif
