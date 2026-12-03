import SwiftUI
import TenseigoUI

/// 홈 — 인사 · 클래스 피드. 처음엔 뼈대, 당겨서 새로고침, 끝에 닿으면 더 불러오기
struct HomeScreen: View {
  @Environment(DemoStore.self) private var store
  @State private var loading: TLoadMore.Status = .idle

  var body: some View {
    TAppScreen {
      TTopBar(title: "홈", align: .start, leading: { TAvatar(name: store.userName, size: .sm, decorative: true) }, actions: { CartButton() })
    } content: {
      VStack(alignment: .leading, spacing: TenseigoSpace.s6) {
        TScreenTop(upper: "좋은 아침이에요", title: "\(store.userName) 님, 오늘도 한 장면!", lower: "어제 하던 클래스를 이어서 배워 볼까요?", headingLevel: .h2, inset: false)
        VStack(alignment: .leading, spacing: TenseigoSpace.s4) {
          if store.feed.isEmpty {
            ForEach(0..<2, id: \.self) { _ in ClassCardSkeleton() }
          } else {
            ForEach(store.feed) { ClassCard(item: $0) }
            TLoadMore(status: store.feedEnded ? .end : loading, endLabel: "모든 클래스를 다 봤어요") {
              loading = .loading
              await store.loadFeed(reset: false)
              loading = .idle
            }
          }
        }
      }
    }
    .refreshable { await store.loadFeed(reset: true) }
    .task { if store.feed.isEmpty { await store.loadFeed(reset: true) } }
  }
}
