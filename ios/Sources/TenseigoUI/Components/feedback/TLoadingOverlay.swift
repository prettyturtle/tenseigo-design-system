import SwiftUI

extension View {
  /// 저장 · 업로드처럼 잠깐 기다리는 동안 이 칸(또는 화면)을 반투명 막으로 덮고 가운데 기다림 표시를 띄운다.
  /// 켜지는 순간부터 덮은 칸을 누를 수 없고 읽기 프로그램에서도 가린다. 막이 보이면 `label`(없으면 화면 언어의 「불러오는 중」)을 알리고 읽기 초점을 기다림 표시로 옮기며, 걷힐 때 「완료했어요」를 알린다.
  /// `delay` 가 지나도 끝나지 않을 때만 막을 보인다(금방 끝나는 일에 깜빡이지 않게 — 그동안에도 누름은 막는다).
  /// `fullScreen` 은 안전 영역까지 덮는다 — 앱 맨 위 화면(또는 시트 · 전체 화면 창의 내용)에 건다.
  public func tLoadingOverlay(_ loading: Bool, label: String? = nil, delay: Duration = .zero, fullScreen: Bool = false) -> some View {
    modifier(LoadingOverlayModifier(loading: loading, label: label, delay: delay, fullScreen: fullScreen))
  }
}

struct LoadingOverlayModifier: ViewModifier {
  let loading: Bool
  let label: String?
  let delay: Duration
  let fullScreen: Bool
  @State private var shown: Bool
  @AccessibilityFocusState private var spinnerFocused: Bool
  @Environment(\.tenseigo) private var ts

  init(loading: Bool, label: String?, delay: Duration, fullScreen: Bool) {
    self.loading = loading
    self.label = label
    self.delay = delay
    self.fullScreen = fullScreen
    _shown = State(initialValue: Self.showsAtOnce(loading: loading, delay: delay))
  }

  /// 기다림이 시작될 때 막을 바로 보이는가 — delay 가 없을 때만
  nonisolated static func showsAtOnce(loading: Bool, delay: Duration) -> Bool {
    loading && delay <= .zero
  }

  /// 기다림이 끝났다고 알릴지 — 막이 보였던 기다림만(금방 끝나 막이 안 보였으면 시작도 알리지 않았다)
  nonisolated static func announcesDone(wasShown: Bool, loading: Bool) -> Bool {
    wasShown && !loading
  }

  func body(content: Content) -> some View {
    content
      // 누름을 막는 것은 loading 이 켜진 순간부터, 보이는 막은 shown 부터. 읽기 프로그램은 막이 보이는 동안 덮은 칸을 읽지 못하고, 그 전(delay)에는 읽되 누르지 못한다
      .allowsHitTesting(!loading)
      .accessibilityHidden(shown)
      .accessibilityRespondsToUserInteraction(!loading)
      .overlay {
        ZStack {
          // 막이 보이기 전(delay)에도 누름이 아래 화면으로 지나가지 않게 빈 칸이 받는다
          if loading { Color.clear.contentShape(Rectangle()).onTapGesture {} }
          if shown {
            veil
              .transition(.asymmetric(
                insertion: .opacity.animation(TenseigoEase.standard(TenseigoDuration.base)),
                removal: .opacity.animation(TenseigoEase.exit(TenseigoDuration.fast))
              ))
          }
        }
        .ignoresSafeArea(edges: fullScreen ? .all : [])
      }
      .task(id: loading) {
        guard loading else {
          shown = false
          return
        }
        if delay > .zero {
          do { try await Task.sleep(for: delay) } catch { return }
        }
        shown = true
      }
      // 처음부터 로딩이면 shown 이 바뀌지 않는다 — 나타날 때도. 초점을 옮기면 스피너 이름을 읽으므로 따로 알리지 않는다(두 번 읽힘)
      .onChange(of: shown, initial: true) { _, now in
        guard now else { return }
        // hako-debt: 끝나면 스피너가 사라져 읽기 초점이 화면 처음으로 튄다 — 보고되면 덮었던 칸의 첫 요소로 돌려준다
        spinnerFocused = true
      }
      .onChange(of: loading) { _, now in
        if Self.announcesDone(wasShown: shown, loading: now) { AccessibilityNotification.Announcement(ts.messages.ui.loadingDone).post() }
      }
  }

  private var veil: some View {
    ZStack {
      TenseigoScrim().accessibilityHidden(true)
      HStack(spacing: TenseigoSpace.s3) {
        TSpinner(size: .md, label: label ?? ts.messages.ui.loading)
          .accessibilityFocused($spinnerFocused)
        if let label {
          Text(label).tenseigoText(ts.type.label).foregroundStyle(ts.colors.text)
            .accessibilityHidden(true)
        }
      }
      .padding(.horizontal, TenseigoSpace.s4)
      .padding(.vertical, TenseigoSpace.s3)
      .background(ts.colors.surfaceRaised, in: RoundedRectangle(cornerRadius: TenseigoRadius.lg))
      .overlay { RoundedRectangle(cornerRadius: TenseigoRadius.lg).strokeBorder(ts.colors.border, lineWidth: 1) }
      .shadow(color: .black.opacity(ts.elevation[1].opacity), radius: ts.elevation[1].blur / 2, y: ts.elevation[1].y)
      .padding(TenseigoSpace.s4)
    }
  }
}
