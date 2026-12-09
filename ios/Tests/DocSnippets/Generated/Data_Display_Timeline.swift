// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/Timeline.page.tsx:47
struct DocSnippet_Data_Display_Timeline_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTimeline(label: "배송 기록", items: [
      TTimelineItem(id: "arrive", time: "14:20", icon: TIcon.packageCheck, iconLabel: "배송 완료", tone: .success,
                    title: "배송을 마쳤어요", description: "문 앞에 두었어요"),
      TTimelineItem(id: "out", time: "09:05", icon: TIcon.truck, iconLabel: "배송 중", tone: .accent, title: "배송을 시작했어요"),
      TTimelineItem(id: "order", time: "어제", icon: TIcon.shoppingBag, iconLabel: "주문", title: "주문했어요"),
    ])
  }
}

// site/src/pages/data-display/Timeline.page.tsx:73
struct DocSnippet_Data_Display_Timeline_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTimeline(label: "학습 기록", items: [
      TTimelineItem(id: "d3", icon: TIcon.stamp, iconLabel: "도장", tone: .accent, title: "하나마루 도장을 받았어요", description: "3일 연속 등교"),
      TTimelineItem(id: "d2", icon: TIcon.bookOpen, iconLabel: "장면", title: "「방과 후 동아리」 장면을 마쳤어요"),
      TTimelineItem(id: "d1", title: "처음 등교했어요"),
    ])
  }
}
