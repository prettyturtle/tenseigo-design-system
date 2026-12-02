import SwiftUI
import TenseigoUI

/// 당겨서 새로고침 — 시스템 .refreshable 에 같은 일을 하는 「새로고침」 버튼(위 막대)을 함께 둔 조합
struct PullToRefreshPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var round = 0
  @State private var refreshing = false

  var body: some View {
    List {
      Section {
        ForEach(0..<6, id: \.self) { i in
          TListItem("새 글 \(round * 6 + i + 1)", description: "새로고침 \(round)번째에 받은 글", leading: { TIcon(.fileText) })
        }
      } header: {
        Text("목록 맨 위에서 끌어 내리면 새로고침합니다. 끝날 때까지 시스템 기다림 표시가 머뭅니다. 끌기가 유일한 길이 되지 않게 위 막대의 「새로고침」 버튼이 같은 일을 합니다.")
          .tenseigoText(ts.type.caption)
          .foregroundStyle(ts.colors.textMuted)
          .textCase(nil)
      }
    }
    .listStyle(.plain)
    .scrollContentBackground(.hidden)
    .background(ts.colors.bg)
    .tint(ts.colors.accentStrong)
    .refreshable { await refresh() }
    .toolbar {
      ToolbarItem(placement: .topBarTrailing) {
        // 제목 막대는 시스템이 글자 크기를 묶고 유리 바탕을 깐다 — 글자 버튼은 큰 글자 · 대비가 막대에 묶이므로 아이콘 버튼(이름은 읽어 준다)
        TIconButton("새로고침", icon: .rotateCw) { Task { await refresh() } }
          .disabled(refreshing)
      }
    }
  }

  private func refresh() async {
    guard !refreshing else { return }
    refreshing = true
    AccessibilityNotification.Announcement(ts.messages.ui.pullRefreshing).post()
    try? await Task.sleep(for: .seconds(TenseigoDuration.deliberate * 2))
    round += 1
    refreshing = false
  }
}
