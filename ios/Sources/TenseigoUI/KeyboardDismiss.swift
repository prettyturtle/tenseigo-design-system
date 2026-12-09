import SwiftUI
#if os(iOS)
import UIKit
#endif

// 입력 중 바깥을 누르면 초점을 빼고 키보드를 내린다(iOS 앱 관례). 맨 바깥 `.tenseigo(...)` 가 창에 누름 인식기 하나를 단다.
// 입력칸 · 「키보드 유지 구역」(`.tenseigoKeepsKeyboard()`) 안을 누르면 그대로 둔다 — 보기 단추 · 지우기 · 제안 목록처럼 누른 뒤에도 계속 쳐야 하는 곳.

extension View {
  /// 이 영역을 눌러도 키보드를 내리지 않는다 — 입력 중에 눌러도 계속 쳐야 하는 단추 · 제안 목록 · 입력칸 둘레에 단다.
  /// `active` 가 false 이거나 꺼진(`.disabled`) 영역이면 유지 구역이 아니다 — 읽기 전용 칸처럼 칠 수 없는 때는 false 를 넘긴다.
  /// `.tenseigo(...)` 의 「바깥 누르면 키보드 내림」이 꺼져 있거나 iOS 가 아니면 아무 일도 하지 않는다
  public func tenseigoKeepsKeyboard(_ active: Bool = true) -> some View {
    #if os(iOS)
    background { KeepsKeyboardMarker(active: active).accessibilityHidden(true) }
    #else
    self
    #endif
  }
}

/// 바깥 누름 판정 — 화면과 테스트가 같이 쓴다
enum KeyboardDismissRules {
  /// 입력 중(첫 응답자가 글 칸)이고, 누른 곳이 글 칸도 유지 구역도 아닐 때만 내린다
  nonisolated static func dismisses(editing: Bool, onTextInput: Bool, inKeepZone: Bool) -> Bool {
    editing && !onTextInput && !inKeepZone
  }

  /// 켜짐 여부 — 자기 인자, 없으면 바깥 `.tenseigo` 의 값, 그것도 없으면 켜짐
  nonisolated static func resolved(own: Bool?, outer: Bool?) -> Bool {
    own ?? outer ?? true
  }

  /// 같은 화면 겹인가 — 둘 중 하나가 다른 하나의 부모 사슬에 있다(시트처럼 띄운 화면은 부모가 아니라 다른 겹)
  nonisolated static func sameLayer<T: AnyObject>(_ a: T, _ b: T, parent: (T) -> T?) -> Bool {
    isAncestor(a, of: b, parent: parent) || isAncestor(b, of: a, parent: parent)
  }

  /// 앱이 띄운 겹인가 — 부모 사슬 꼭대기가 창의 맨 아래 화면이거나 그 위로 띄운 화면 사슬에 있다(편집 메뉴 같은 시스템 겹은 아니다)
  nonisolated static func inAppLayers<T: AnyObject>(_ node: T, root: T, parent: (T) -> T?, presented: (T) -> T?) -> Bool {
    var top = node
    while let p = parent(top) { top = p }
    var layer: T? = root
    while let l = layer {
      if l === top { return true }
      layer = presented(l)
    }
    return false
  }

  private nonisolated static func isAncestor<T: AnyObject>(_ a: T, of b: T, parent: (T) -> T?) -> Bool {
    var n: T? = b
    while let c = n {
      if c === a { return true }
      n = parent(c)
    }
    return false
  }
}

#if os(iOS)
/// 맨 바깥 `.tenseigo(...)` 의 배경에 깔려 창에 인식기를 단다(창마다 하나)
struct KeyboardDismissInstaller: UIViewRepresentable {
  let enabled: Bool

  func makeUIView(context: Context) -> InstallerView {
    let v = InstallerView()
    v.isUserInteractionEnabled = false
    v.isAccessibilityElement = false
    v.enabled = enabled
    return v
  }

  func updateUIView(_ view: InstallerView, context: Context) { view.enabled = enabled }

  func sizeThatFits(_ proposal: ProposedViewSize, uiView: InstallerView, context: Context) -> CGSize? { .zero }

  final class InstallerView: UIView {
    var enabled = true { didSet { apply() } }
    private var tap: KeyboardDismissTap?

    override func didMoveToWindow() {
      super.didMoveToWindow()
      if window == nil, tap?.owner === self { tap?.owner = nil }
      tap = window.map { KeyboardDismissTap.attach(to: $0) }
      apply()
    }

    /// 켜고 끄는 건 창의 주인 설치 뷰만 — 환경이 이어지지 않는 화면(UIKit 으로 띄운 호스팅 화면 등)의 .tenseigo 도 자기가 맨 바깥이라 여기므로.
    /// 주인이 없거나 다른 창으로 갔으면 넘겨받는다
    private func apply() {
      guard let tap, let window else { return }
      if tap.owner == nil || tap.owner?.window !== window { tap.owner = self }
      guard tap.owner === self else { return }
      tap.recognizer.isEnabled = enabled
    }
  }
}

/// 창의 누름 인식기 — 다른 몸짓과 함께 인식되고 터치를 막거나 늦추지 않는다(누른 단추는 그대로 눌린다)
@MainActor
final class KeyboardDismissTap: NSObject, UIGestureRecognizerDelegate {
  let recognizer = UITapGestureRecognizer()
  /// 켜고 끄는 설치 뷰 — 창의 첫 설치 뷰, 사라지면 다음에 단 쪽
  weak var owner: UIView?
  private weak var window: UIWindow?
  /// 편집 중인 글 칸 — 시작 · 끝 알림으로 들고 있어 누를 때마다 창을 훑지 않는다
  private weak var editing: UIView?
  private static var key: UInt8 = 0

  static func attach(to window: UIWindow) -> KeyboardDismissTap {
    if let tap = objc_getAssociatedObject(window, &key) as? KeyboardDismissTap { return tap }
    let tap = KeyboardDismissTap()
    tap.window = window
    tap.recognizer.addTarget(tap, action: #selector(fire(_:)))
    tap.recognizer.cancelsTouchesInView = false
    tap.recognizer.delaysTouchesBegan = false
    tap.recognizer.delaysTouchesEnded = false
    tap.recognizer.delegate = tap
    window.addGestureRecognizer(tap.recognizer)
    let center = NotificationCenter.default
    center.addObserver(tap, selector: #selector(began(_:)), name: UITextField.textDidBeginEditingNotification, object: nil)
    center.addObserver(tap, selector: #selector(began(_:)), name: UITextView.textDidBeginEditingNotification, object: nil)
    center.addObserver(tap, selector: #selector(ended(_:)), name: UITextField.textDidEndEditingNotification, object: nil)
    center.addObserver(tap, selector: #selector(ended(_:)), name: UITextView.textDidEndEditingNotification, object: nil)
    objc_setAssociatedObject(window, &key, tap, .OBJC_ASSOCIATION_RETAIN_NONATOMIC)
    return tap
  }

  @objc private func began(_ note: Notification) {
    guard let field = note.object as? UIView, field.window === window else { return }
    editing = field
  }

  @objc private func ended(_ note: Notification) {
    if let field = note.object as? UIView, field === editing { editing = nil }
  }

  @objc private func fire(_ r: UITapGestureRecognizer) {
    guard r.state == .ended, let field = editing else { return }
    // 누른 단추가 초점을 다른 칸으로 옮기면(오류 요약 · 「다음」) 옮겨 간 칸의 키보드까지 내리지 않게 — 누를 때의 칸이 아직 첫 응답자일 때만.
    // 두 박자 뒤 — SwiftUI 가 @FocusState 를 첫 응답자에 반영하는 것도 한 박자 미뤄진다(EditProbe.restoreCaret 과 같다)
    DispatchQueue.main.async { [weak self, weak field] in
      DispatchQueue.main.async {
        guard let self, let field, field.isFirstResponder else { return }
        self.window?.endEditing(true)
      }
    }
  }

  func gestureRecognizer(_ g: UIGestureRecognizer, shouldRecognizeSimultaneouslyWith other: UIGestureRecognizer) -> Bool { true }

  func gestureRecognizer(_ g: UIGestureRecognizer, shouldReceive touch: UITouch) -> Bool {
    // 편집 중이 아니면 뷰 사슬을 훑기 전에 끝낸다
    guard let window, let field = editing, field.isFirstResponder, field.window === window else { return false }
    // 편집 메뉴(붙여넣기 · 복사) 같은 시스템 겹을 누른 건 바깥이 아니다
    guard let touched = Self.controller(of: touch.view), let root = window.rootViewController,
          KeyboardDismissRules.inAppLayers(touched, root: root, parent: { $0.parent }, presented: { $0.presentedViewController })
    else { return false }
    return KeyboardDismissRules.dismisses(
      editing: true,
      onTextInput: Self.isTextInput(touch.view),
      inKeepZone: KeepsKeyboardMarker.contains(touch, in: window, touched: touched)
    )
  }

  /// 뷰가 속한 가장 가까운 화면 컨트롤러 — 응답자 사슬을 따라 올라간다
  static func controller(of view: UIView?) -> UIViewController? {
    var r: UIResponder? = view
    while let current = r {
      if let vc = current as? UIViewController { return vc }
      r = current.next
    }
    return nil
  }

  /// 누른 곳이 글 칸(또는 그 안의 조각)인가
  private static func isTextInput(_ view: UIView?) -> Bool {
    var v = view
    while let current = v {
      if current is UITextField || current is UITextView { return true }
      v = current.superview
    }
    return false
  }
}

/// 키보드 유지 구역 표시 — 누름을 받지 않는 빈 뷰. 창의 인식기가 약한 목록에서 자리를 본다
struct KeepsKeyboardMarker: UIViewRepresentable {
  let active: Bool

  final class MarkerView: UIView {
    var active = true
  }

  @MainActor private static let markers = NSHashTable<MarkerView>.weakObjects()

  func makeUIView(context: Context) -> MarkerView {
    let v = MarkerView()
    v.isUserInteractionEnabled = false
    v.isAccessibilityElement = false
    v.backgroundColor = .clear
    Self.markers.add(v)
    return v
  }

  func updateUIView(_ view: MarkerView, context: Context) {
    view.active = active && context.environment.isEnabled
  }

  static func dismantleUIView(_ view: MarkerView, coordinator: ()) {
    markers.remove(view)
  }

  /// 누른 곳이 같은 창 · 같은 화면 겹의 켜진 유지 구역 안인가 — 구역은 누르는 영역 규칙(size.touch)만큼 넓혀 본다(관리 밀도 36 칸의 눈 단추 띠)
  @MainActor static func contains(_ touch: UITouch, in window: UIWindow, touched: UIViewController) -> Bool {
    markers.allObjects.contains { m in
      guard m.active, m.window === window, !m.isHidden,
            HitAreaShape.touchRect(m.bounds).contains(touch.location(in: m)),
            let own = KeyboardDismissTap.controller(of: m)
      else { return false }
      // 시트 아래 화면의 구역이 시트 위 누름을 막지 않게 — 화면 컨트롤러가 같은 겹일 때만 센다
      // hako-debt: 같은 hosting 안 겹침 순서는 모름 — 대화상자 위 오판정이 보고되면 SwiftUI 쪽 판정으로
      return KeyboardDismissRules.sameLayer(own, touched, parent: { $0.parent })
    }
  }
}
#endif
