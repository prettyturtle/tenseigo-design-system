import SwiftUI
import TenseigoUI

/// 알림 — 읽지 않은 것은 점 아이콘, 누르면 읽음. 밀거나 길게 눌러 삭제 · 읽음으로 표시, 「모두 읽음으로 표시」
struct NotificationsScreen: View {
  @Environment(DemoStore.self) private var store
  @Environment(\.tenseigo) private var ts
  @Environment(\.toast) private var toast

  var body: some View {
    VStack(spacing: 0) {
      TTopBar(title: "알림", align: .start, actions: {
        if store.unread > 0 {
          TButton("모두 읽음으로 표시", variant: .ghost, size: .sm) { for i in store.notices.indices { store.notices[i].read = true } }
        }
      })
      if store.notices.isEmpty {
        TEmptyState(icon: .bell, title: "새 알림이 없어요", description: "복습 시간 · 새 클래스 소식을 여기서 알려 드려요.")
          .frame(maxHeight: .infinity)
      } else {
        // 밀어서 동작은 시스템 List 에 같은 줄(TListItem)을 넣는다 — 줄이 시스템 선 · 바탕을 토큰으로 맞춘다
        List {
          ForEach(store.notices) { n in
            TListItem(n.title, description: n.body, leading: {
              TIcon(n.read ? .bell : .bellDot, size: .md).foregroundStyle(n.read ? ts.colors.textMuted : ts.colors.accentStrong)
            }, trailing: {
              TRelativeTime(date: n.date).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textSubtle)
            }) {
              markRead(n.id, true)
            }
            // 점 아이콘은 모양 · 색뿐이라 읽어 주지 않는다 — 읽지 않음을 값으로 알린다
            .accessibilityValue(n.read ? "" : "읽지 않음")
            .swipeActions(edge: .trailing) { deleteButton(n) }
            .swipeActions(edge: .leading) { readButton(n) }
            // 밀기를 모르는 사람 · 화면 읽기 사용자도 같은 동작을
            .contextMenu {
              readButton(n)
              deleteButton(n)
            }
          }
        }
        .listStyle(.plain)
        .scrollContentBackground(.hidden)
        .background(ts.colors.bg)
      }
    }
    .background(ts.colors.bg)
    .toolbar(.hidden, for: .navigationBar)
  }

  private func deleteButton(_ n: DemoNotice) -> some View {
    Button(role: .destructive) { delete(n) } label: { Label("삭제", systemImage: "trash") }
      .tint(ts.colors.danger)
  }

  private func readButton(_ n: DemoNotice) -> some View {
    Button { markRead(n.id, !n.read) } label: { Label(n.read ? "읽지 않음" : "읽음으로 표시", systemImage: n.read ? "envelope.badge" : "envelope.open") }
      .tint(ts.colors.accentStrong)
  }

  private func markRead(_ id: String, _ read: Bool) {
    if let i = store.notices.firstIndex(where: { $0.id == id }) { store.notices[i].read = read }
  }

  private func delete(_ n: DemoNotice) {
    store.notices.removeAll { $0.id == n.id }
    toast.show("알림을 삭제했어요", action: TToastAction(label: "되돌리기") {
      store.notices.append(n)
      store.notices.sort { $0.date > $1.date }
    })
  }
}
