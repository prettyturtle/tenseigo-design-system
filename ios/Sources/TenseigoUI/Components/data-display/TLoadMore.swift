import SwiftUI

/// 긴 목록 끝 — 끝이 보이면(auto) 또는 「더 보기」를 누르면(manual) 다음 묶음을 부른다. 불러오는 중 · 실패(다시 시도) · 끝(「모두 봤어요」)을 같은 자리에서 보이고,
/// 새로 들어온 개수와 상태는 VoiceOver 로 조용히 읽어 준다(초점은 옮기지 않는다). `LazyVStack` · `List` 의 마지막 줄로 둔다.
/// 목록 아래에 꼭 닿아야 하는 것(바닥글 등)이 있으면 manual 을 쓴다 — 끝없는 목록은 아래로 닿을 수 없다.
public struct TLoadMore: View {
  /// idle 다음 묶음을 기다림 · loading 불러오는 중 · error 실패 · end 더 없음
  public enum Status: Sendable, CaseIterable {
    case idle, loading, error, end
  }

  /// auto 끝이 보이면 부름(끝없는 목록) · manual 「더 보기」 버튼
  public enum Mode: Sendable, CaseIterable {
    case auto, manual
  }

  private let mode: Mode
  private let status: Status
  private let count: Int?
  private let moreLabel: String?
  private let errorLabel: String?
  private let retryLabel: String?
  private let endLabel: String?
  private let onLoadMore: @MainActor () async -> Void
  /// 끝 줄이 화면에 있는가 · 이번 차례(status · count 가 바뀌기 전)에 이미 불렀는가
  @State private var visible = false
  @State private var requested = false
  @Environment(\.tenseigo) private var ts

  /// 부른 뒤 부르는 쪽이 status 를 loading 으로 바꾼다 — 그 전에 다시 보여도 두 번 부르지 않는다. 글자를 비우면 화면 언어 문구
  public init(
    mode: Mode = .auto,
    status: Status,
    count: Int? = nil,
    moreLabel: String? = nil,
    errorLabel: String? = nil,
    retryLabel: String? = nil,
    endLabel: String? = nil,
    onLoadMore: @escaping @MainActor () async -> Void
  ) {
    self.mode = mode
    self.status = status
    self.count = count
    self.moreLabel = moreLabel
    self.errorLabel = errorLabel
    self.retryLabel = retryLabel
    self.endLabel = endLabel
    self.onLoadMore = onLoadMore
  }

  public var body: some View {
    let ui = ts.messages.ui
    VStack(spacing: TenseigoSpace.s3) {
      if mode == .auto && status != .end {
        // 끝을 지켜보는 보이지 않는 줄
        // onAppear 는 게으른 목록이 미리 만들어 둔 줄(화면 밖)에서도 불려 밀려난 끝을 보이는 것으로 오판한다 — 실제로 스크롤 화면에 보이는지로 본다
        Color.clear.frame(height: 1)
          .onScrollVisibilityChange { shown in
            visible = shown
            if shown { tryLoad() }
          }
          .accessibilityHidden(true)
      }
      switch status {
      case .loading where mode == .auto:
        HStack(spacing: TenseigoSpace.s2) {
          TSpinner(size: .sm, tone: .muted, decorative: true)
          statusText(ui.loading)
        }
      case .error:
        statusText(errorLabel ?? ui.loadMoreError)
        // 다시 시도는 누를 때마다 부른다(웹 retry 와 같다) — 앱이 상태를 바꾸기 전에 다시 눌러도 먹게
        TButton(retryLabel ?? ui.loadMoreRetry, variant: .secondary, size: .sm, leadingIcon: TIcon(.rotateCw)) { call() }
      case .end:
        statusText(endLabel ?? ui.loadMoreEnd)
      default:
        EmptyView()
      }
      if mode == .manual && (status == .idle || status == .loading) {
        TButton(moreLabel ?? ui.more, variant: .secondary, loading: status == .loading, trailingIcon: TIcon(.chevronDown)) {
          guard !requested else { return }
          call()
        }
      }
    }
    .frame(maxWidth: .infinity)
    .padding(.vertical, TenseigoSpace.s4)
    .onChange(of: status) { _, new in
      nextTurn()
      if let text = Self.announcement(status: new, added: 0, messages: ui, errorLabel: errorLabel, endLabel: endLabel) { announce(text) }
    }
    .onChange(of: count) { old, new in
      nextTurn()
      if let text = Self.countAnnouncement(status: status, added: Self.addedCount(previous: old, next: new ?? 0), messages: ui) { announce(text) }
    }
  }

  private func statusText(_ text: String) -> some View {
    Text(text)
      .tenseigoText(ts.type.caption)
      .foregroundStyle(ts.colors.textMuted)
      .multilineTextAlignment(.center)
  }

  private func call() {
    requested = true
    Task { await onLoadMore() }
  }

  private func tryLoad() {
    guard Self.shouldLoad(mode: mode, status: status, visible: visible, requested: requested) else { return }
    call()
  }

  /// 상태나 개수가 바뀌면 다음 차례 — 끝이 아직 보이면(첫 묶음이 화면을 못 채움) 한 번 더 부른다.
  /// 새 묶음이 그려져 끝 줄이 밀려나는 것(onDisappear)을 기다린 뒤에 본다 — 아까 잰 보임으로 부르면 끝에 한 번 닿을 때 두 묶음을 부른다
  private func nextTurn() {
    requested = false
    Task { @MainActor in
      await Task.yield()
      tryLoad()
    }
  }

  private func announce(_ text: String) {
    AccessibilityNotification.Announcement(text).post()
  }

  // MARK: - 화면과 테스트가 같이 쓰는 규칙

  /// 지금 불러야 하나 — auto 이고, 기다리는 중이고, 끝이 보이고, 이번 차례에 아직 부르지 않았을 때만(웹 `shouldLoadMore` 와 같다)
  nonisolated static func shouldLoad(mode: Mode, status: Status, visible: Bool, requested: Bool) -> Bool {
    mode == .auto && status == .idle && visible && !requested
  }

  /// 새로 들어온 항목 수. 처음 · 줄어듦(새로고침으로 목록을 다시 받음)은 0(웹 `addedCount` 와 같다)
  nonisolated static func addedCount(previous: Int?, next: Int) -> Int {
    guard let previous else { return 0 }
    return max(0, next - previous)
  }

  /// 개수가 바뀔 때 읽어 줄 말 — 기다림일 때만 새로 들어온 개수를. 상태 글(불러오는 중 · 끝)은 상태가 바뀔 때 이미 읽었으므로 다시 읽지 않는다
  nonisolated static func countAnnouncement(status: Status, added: Int, messages ui: TenseigoMessages.UI) -> String? {
    status == .idle ? announcement(status: .idle, added: added, messages: ui, errorLabel: nil, endLabel: nil) : nil
  }

  /// 조용히 읽어 줄 말 — 웹 role=status 칸에 나오는 글과 같다. 기다림에서는 새로 들어온 개수만
  nonisolated static func announcement(status: Status, added: Int, messages ui: TenseigoMessages.UI, errorLabel: String?, endLabel: String?) -> String? {
    switch status {
    case .loading: ui.loading
    case .error: errorLabel ?? ui.loadMoreError
    case .end: endLabel ?? ui.loadMoreEnd
    case .idle: added > 0 ? TenseigoMessages.fill(ui.loadMoreLoaded, ["n": added]) : nil
    }
  }
}
