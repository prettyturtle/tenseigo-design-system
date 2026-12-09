import SwiftUI
import TenseigoUI

/// NotificationCenter — 종 · 읽지 않은 수, 하나씩 · 모두 읽음, 더 보기, 빈 목록
struct NotificationCenterPage: View {
  @State private var items: [TNotificationItem] = []
  @State private var more = true
  @State private var opened: String?

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "알림", note: "종을 누르면 아래 시트에 알림이 열립니다. 알림을 누르면 읽음으로 바뀌고, 오른쪽 버튼으로 하나씩, 위 버튼으로 모두 읽음 표시합니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          TNotificationCenter(items: items, onSelect: { opened = $0.title }, onMarkRead: markRead, onMarkAllRead: { items = items.map(Self.read) }) {
            if more {
              TButton("더 보기", variant: .ghost, size: .sm) {
                items += Self.older(after: items.count)
                more = false
              }
            }
          }
          if let opened { TokenLabel(name: "onSelect", value: opened) }
        }
      }
      CatalogSection(title: "빈 목록", note: "알림이 없으면 빈 목록 안내가 보입니다.") {
        TNotificationCenter(items: [])
      }
    }
    .onAppear {
      // 온 때는 화면이 뜬 뒤에 정한다 — 그리는 중에 기기 시계를 읽지 않는다
      if items.isEmpty { items = Self.sample(now: .now) }
    }
  }

  private func markRead(_ id: String) {
    items = items.map { $0.id == id ? Self.read($0) : $0 }
  }

  static func read(_ i: TNotificationItem) -> TNotificationItem {
    TNotificationItem(id: i.id, title: i.title, body: i.body, date: i.date, read: true, icon: i.icon)
  }

  static func sample(now: Date) -> [TNotificationItem] {
    [
      TNotificationItem(id: "1", title: "사쿠라가 답을 남겼어요", body: "「おつかれさまでした」 를 쓸 때는 선배에게 써요.", date: now.addingTimeInterval(-3 * 60), icon: TIcon(.messageCircle)),
      TNotificationItem(id: "2", title: "오늘 복습 10개", body: "어제 배운 단어를 다시 만나요.", date: now.addingTimeInterval(-2 * 3600), icon: TIcon(.bookOpen)),
      TNotificationItem(id: "3", title: "하나마루 도장을 받았어요", date: now.addingTimeInterval(-26 * 3600), read: true, icon: TIcon(.stamp)),
    ]
  }

  static func older(after n: Int) -> [TNotificationItem] {
    [TNotificationItem(id: "old\(n)", title: "새 장면이 열렸어요", body: "편의점에서 계산하기", date: Date(timeIntervalSince1970: 1_790_000_000), read: true)]
  }
}
