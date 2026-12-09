import SwiftUI
import TenseigoUI

/// 홈 — 인사 · 클래스 피드. 처음엔 뼈대, 당겨서 새로고침, 끝에 닿으면 더 불러오기.
/// 실패도 보인다 — 처음 당겨서 새로고침하면 실패 화면(다시 시도), 두 번째 더 불러오기는 끝 줄의 「다시 시도」(DemoStore.simulatedFailure)
struct HomeScreen: View {
  @Environment(DemoStore.self) private var store
  @State private var more: TLoadMore.Status = .idle
  /// 첫 쪽을 불러오지 못했다 — 피드 자리에 실패 화면
  @State private var failed = false

  var body: some View {
    TAppScreen {
      TTopBar(title: "홈", align: .start, leading: { TAvatar(name: store.userName, size: .sm, decorative: true) }, actions: { CartButton() })
    } content: {
      VStack(alignment: .leading, spacing: TenseigoSpace.s6) {
        TScreenTop(upper: "반가워요", title: "\(store.userName) 님, 오늘도 한 장면!", lower: "어제 하던 클래스를 이어서 배워 볼까요?", headingLevel: .h2, inset: false)
        VStack(alignment: .leading, spacing: TenseigoSpace.s4) {
          if store.feed.isEmpty {
            if failed {
              TResult(variant: .error, title: "클래스를 불러오지 못했어요", description: "잠시 뒤 다시 시도해 주세요.", primary: .init("다시 시도") { Task { await load(.first) } })
            } else {
              ForEach(0..<2, id: \.self) { _ in ClassCardSkeleton() }
            }
          } else {
            ForEach(store.feed) { ClassCard(item: $0) }
            TLoadMore(status: store.feedEnded ? .end : more, count: store.feed.count, endLabel: "모든 클래스를 다 봤어요") {
              more = .loading
              more = await store.loadFeed(.more) ? .idle : .error
            }
          }
        }
      }
    }
    .refreshable { await load(.refresh) }
    .task { if store.feed.isEmpty && !failed { await load(.first) } }
  }

  private func load(_ request: DemoStore.FeedRequest) async {
    failed = false
    more = .idle
    failed = !(await store.loadFeed(request))
  }
}
