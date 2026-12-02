import Observation
import SwiftUI

/// 토스트의 행동 버튼 하나(예: 실행 취소). 누르면 실행하고 토스트를 닫는다
public struct TToastAction {
  public let label: String
  let run: () -> Void

  public init(label: String, run: @escaping () -> Void) {
    self.label = label
    self.run = run
  }
}

/// 토스트 한 장의 내용
public struct TToast: Identifiable {
  /// 아이콘 동그라미 색
  public enum Tone: Sendable, CaseIterable {
    case neutral, success, danger
  }

  public let id: String
  public let message: String
  public let tone: Tone
  public let icon: TIcon?
  public let duration: Double
  public let action: TToastAction?
  /// 같은 id 로 다시 띄울 때마다 바뀐다 — 남은 시간을 처음부터 다시 센다
  let version: Int
}

/// 앱의 토스트 목록. `@Environment(\.toast) private var toast` 로 받아 `toast.show("저장했어요")` 처럼 부르면,
/// 앱 루트의 `.tToaster()` 가 화면 아래 가운데에 쌓아 보여 주고 4초 뒤 스스로 닫는다(toast.duration).
/// `.tToaster()` 밖에서 부르면 화면에는 아무것도 뜨지 않고 VoiceOver 알림만 나간다(개발 빌드에서는 멈춰 알린다).
@MainActor @Observable
public final class TToastCenter {
  public private(set) var items: [TToast] = []
  /// 한 번에 보이는 최대 개수 — 넘치면 가장 오래된 것부터 닫는다(.tToaster(max:) 가 정한다)
  var limit = 3
  /// 위험 토스트를 띄운 차례 — 바뀔 때 오류 진동
  private(set) var dangerCount = 0
  private var seq = 0

  nonisolated public init() {}

  /// .tToaster() 밖의 기본값 — 띄워도 보이지 않는다. 읽을 때마다 새로 만들지 않게 하나만 둔다
  nonisolated static let detached = TToastCenter()

  /// 띄우고 id 를 돌려준다. 같은 `id` 로 다시 부르면 새로 쌓지 않고 내용을 바꾼다. `duration: .infinity` 면 직접 닫을 때까지
  @discardableResult
  public func show(_ message: String, tone: TToast.Tone = .neutral, icon: TIcon? = nil, duration: Double = TenseigoComponent.Toast.duration, id: String? = nil, action: TToastAction? = nil) -> String {
    assert(self !== Self.detached, "TenseigoUI: .tToaster() 밖에서 toast.show 를 불렀습니다 — 앱 루트에 .tToaster() 를 겁니다")
    seq += 1
    let key = id ?? "t\(seq)"
    let toast = TToast(id: key, message: message, tone: tone, icon: icon, duration: duration, action: action, version: seq)
    items = Self.inserting(toast, into: items, limit: limit)
    if tone == .danger { dangerCount += 1 }
    AccessibilityNotification.Announcement(TToast.spoken(message, tone: tone)).post()
    return key
  }

  /// 최대 개수를 바꾸면 넘친 오래된 것부터 닫는다
  func trim() {
    if items.count > limit { items = Array(items.suffix(Swift.max(1, limit))) }
  }

  /// id 를 주면 그 토스트를, 없으면 모두 닫는다
  public func dismiss(_ id: String? = nil) {
    items = id.map { id in items.filter { $0.id != id } } ?? []
  }

  /// 같은 id 면 그 자리에서 바꾸고, 아니면 맨 뒤(화면 맨 아래)에 더한 뒤 최대 개수만 남긴다
  nonisolated static func inserting(_ toast: TToast, into items: [TToast], limit: Int) -> [TToast] {
    var next = items
    if let i = next.firstIndex(where: { $0.id == toast.id }) { next[i] = toast } else { next.append(toast) }
    return Array(next.suffix(max(1, limit)))
  }
}

extension EnvironmentValues {
  /// 토스트를 띄우는 곳 — 앱 루트의 `.tToaster()` 가 넣는다. 없으면 띄워도 보이지 않는다
  @Entry public var toast: TToastCenter = .detached
}

extension View {
  /// 앱 루트에 한 번 — 화면 아래 가운데에 토스트를 쌓는다. `offset` 은 아래에서 띄우는 거리(하단 탭바가 있으면 그 높이)
  /// 시트 · 전체 화면 표시는 이 위에 떠서 그 동안의 토스트는 시트 뒤에 가린다.
  // hako-debt: 시트가 떠 있으면 토스트가 그 뒤에 가린다(웹은 맨 위 모달 안으로 옮긴다). 자주 문제되면 별도 UIWindow 오버레이로
  public func tToaster(max: Int = 3, offset: CGFloat = TenseigoSpace.s4) -> some View {
    modifier(Toaster(max: max, offset: offset))
  }
}

private struct Toaster: ViewModifier {
  let max: Int
  let offset: CGFloat
  @State private var center = TToastCenter()
  @Environment(\.tenseigo) private var ts

  func body(content: Content) -> some View {
    let reduce = ts.reduceMotion
    content
      .environment(\.toast, center)
      .overlay(alignment: .bottom) {
        VStack(spacing: TenseigoSpace.s2) {
          ForEach(center.items.suffix(Swift.max(1, max))) { item in
            TimedToast(item: item, center: center)
              .transition(
                reduce
                  ? .opacity.animation(TenseigoEase.standard(TenseigoDuration.base))
                  : .asymmetric(
                    insertion: .modifier(active: ToastPose(y: TenseigoSpace.s6, scale: TToastMotion.enterScale, opacity: 0), identity: ToastPose()),
                    removal: .modifier(active: ToastPose(y: TenseigoSpace.s2, opacity: 0), identity: ToastPose()).animation(TenseigoEase.exit(TenseigoDuration.fast))
                  )
              )
          }
        }
        // 남은 토스트의 자리 이동 · 들어옴은 gentle 스프링(동작 줄이기는 투명도만 바로)
        .animation(reduce ? TenseigoEase.standard(TenseigoDuration.base) : ts.springs.gentle, value: center.items.map(\.id))
        .frame(maxWidth: TenseigoComponent.Toast.maxWidth)
        .padding(.horizontal, TenseigoSpace.s4)
        .padding(.bottom, offset)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(ts.messages.ui.notifications)
        // 화면 읽기의 「되돌리기」 동작(두 손가락 Z)으로 가장 최근 토스트 닫기 — 웹 Esc
        .accessibilityAction(.escape) { if let last = center.items.last { center.dismiss(last.id) } }
      }
      .tenseigoHaptic(.error, trigger: center.dangerCount) { _, new in new > 0 }
      .onChange(of: max, initial: true) { _, new in
        center.limit = new
        center.trim()
      }
  }
}

/// 토스트 안에서 화면 읽기 초점이 머무는 곳 — 문구 · 행동 버튼
enum ToastPart: Hashable {
  case message, action
}

/// 머무는 동안 남은 시간을 재고 끝나면 닫는다 — 보조 기술(VoiceOver · 스위치 제어) 초점이나 하드웨어 키보드 포커스가 토스트(문구 · 버튼)에 있으면 줄이지 않는다(읽을 시간 보장, WCAG 2.2.1).
/// VoiceOver · 스위치 제어가 켜져 있고 행동 버튼이 있으면 저절로 닫지 않는다 — 한 칸씩 옮겨 버튼까지 가기 전에 사라지지 않게
private struct TimedToast: View {
  let item: TToast
  let center: TToastCenter
  @AccessibilityFocusState private var focused: ToastPart?
  @FocusState private var keyFocused: Bool
  @Environment(\.accessibilityVoiceOverEnabled) private var voiceOver
  @Environment(\.accessibilitySwitchControlEnabled) private var switchControl

  var body: some View {
    ToastBody(item: item, focus: $focused, keyFocus: $keyFocused) { center.dismiss(item.id) }
      .task(id: item.version) {
        guard item.duration.isFinite, !TToast.staysOpen(voiceOver: voiceOver, switchControl: switchControl, hasAction: item.action != nil) else { return }
        var left = item.duration
        let tick = TenseigoDuration.instant
        while left > 0 {
          try? await Task.sleep(for: .seconds(tick))
          if Task.isCancelled { return }
          if !TToast.paused(assistiveFocus: focused != nil, keyFocus: keyFocused) { left -= tick }
        }
        center.dismiss(item.id)
      }
  }
}

extension TToast {
  /// 저절로 닫지 않을지 — VoiceOver · 스위치 제어로 행동 버튼까지 가야 하는 토스트
  nonisolated static func staysOpen(voiceOver: Bool, switchControl: Bool = false, hasAction: Bool) -> Bool {
    (voiceOver || switchControl) && hasAction
  }

  /// 남은 시간을 멈출지 — 보조 기술 초점이나 하드웨어 키보드 포커스가 토스트 안에 있을 때
  nonisolated static func paused(assistiveFocus: Bool, keyFocus: Bool) -> Bool {
    assistiveFocus || keyFocus
  }

  /// 읽어 줄 글 — 위험은 하던 말을 끊고 바로(웹 role=alert), 나머지는 하던 말 뒤에 차례대로(polite)
  nonisolated static func spoken(_ message: String, tone: Tone) -> AttributedString {
    var text = AttributedString(message)
    text.accessibilitySpeechAnnouncementPriority = tone == .danger ? .high : .low
    return text
  }
}

/// 토스트 한 장의 모양 — 먹색 알약, 종류 동그라미, 문구, 행동 버튼
struct ToastBody: View {
  let item: TToast
  var focus: AccessibilityFocusState<ToastPart?>.Binding?
  /// 하드웨어 키보드(Tab) 포커스가 행동 버튼에 있는지 — 있는 동안 저절로 닫히지 않는다
  var keyFocus: FocusState<Bool>.Binding?
  let onActionDone: () -> Void
  @Environment(\.tenseigo) private var ts

  /// 종류별 동그라미 색 · 기본 아이콘
  nonisolated static func dot(_ tone: TToast.Tone, in c: TenseigoColors) -> (color: Color, glyph: TIcon.Name) {
    switch tone {
    case .neutral: (c.toastIcon, .info)
    case .success: (c.success, .check)
    case .danger: (c.danger, .circleAlert)
    }
  }

  var body: some View {
    let dot = Self.dot(item.tone, in: ts.colors)
    let shadow = ts.elevation[2]
    HStack(spacing: TenseigoSpace.s2) {
      (item.icon ?? TIcon(dot.glyph)).size(.sm)
        .foregroundStyle(ts.colors.toastBg)
        .frame(width: TenseigoSpace.s6, height: TenseigoSpace.s6)
        .background(dot.color, in: Circle())
      Text(item.message)
        .tenseigoText(ts.type.label, weight: .medium)
        .padding(.vertical, TenseigoSpace.s1)
        .padding(.trailing, item.action == nil ? TenseigoSpace.s2 : 0)
        .modifier(ToastFocus(focus: focus, part: .message))
      if let action = item.action {
        Button {
          action.run()
          onActionDone()
        } label: {
          Text(action.label)
            .tenseigoText(ts.type.caption, weight: .semibold)
            .lineLimit(1)
            .fixedSize()
            .padding(.horizontal, TenseigoSpace.s3)
            .frame(minHeight: TenseigoSpace.s8)
            .contentShape(Capsule())
        }
        .buttonStyle(TPressStyle(shape: Capsule()))
        .tenseigoFocusRing(cornerRadius: TenseigoRadius.full)
        .tenseigoHitArea()
        .padding(.leading, TenseigoSpace.s1)
        .modifier(ToastFocus(focus: focus, part: .action))
        .modifier(ToastKeyFocus(focus: keyFocus))
      }
    }
    .foregroundStyle(ts.colors.toastFg)
    .padding(TenseigoSpace.s2)
    .frame(minHeight: TenseigoSize.touch)
    .background(ts.colors.toastBg, in: RoundedRectangle(cornerRadius: TenseigoRadius.xl))
    .shadow(color: .black.opacity(shadow.opacity), radius: shadow.blur / 2, y: shadow.y)
    .accessibilityElement(children: .contain)
  }
}

/// 화면 읽기 초점을 그 부분에 묶는다 — 묶음(.contain)에 걸면 안쪽 요소의 초점을 알 수 없다
private struct ToastFocus: ViewModifier {
  let focus: AccessibilityFocusState<ToastPart?>.Binding?
  let part: ToastPart

  func body(content: Content) -> some View {
    if let focus { content.accessibilityFocused(focus, equals: part) } else { content }
  }
}

/// 하드웨어 키보드 포커스를 행동 버튼에 묶는다
private struct ToastKeyFocus: ViewModifier {
  let focus: FocusState<Bool>.Binding?

  func body(content: Content) -> some View {
    if let focus { content.focused(focus) } else { content }
  }
}

/// 들어오고 나가는 자리 — 아래로 y 만큼, scale 배, 투명도
private struct ToastPose: ViewModifier {
  var y: CGFloat = 0
  var scale: CGFloat = 1
  var opacity: Double = 1

  func body(content: Content) -> some View {
    content.offset(y: y).scaleEffect(scale).opacity(opacity)
  }
}

/// 토스트 움직임 값 — 웹 Toaster 와 같다(토큰 없음)
enum TToastMotion {
  /// 들어올 때 시작 크기
  static let enterScale: CGFloat = 0.96 // tokens-only: 웹 Toaster 의 등장 크기(토큰 없음)
}
