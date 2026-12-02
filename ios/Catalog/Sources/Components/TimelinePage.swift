import SwiftUI
import TenseigoUI

/// 타임라인 — 시각 있는 세 칸 · 없는 두 칸, 점 색, 아이콘 뜻 읽기
struct TimelinePage: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "배송 기록", note: "시각 · 점 · 내용 세 칸입니다. 시각 글자는 서버가 정한 그대로 씁니다. 점 아이콘이 뜻을 가지면 그 뜻을 읽어 줍니다.") {
        TTimeline(label: "배송 기록", items: [
          TTimelineItem(id: "arrive", time: "14:20", icon: .packageCheck, iconLabel: "배송 완료", tone: .success, title: "배송을 마쳤어요", description: "문 앞에 두었어요"),
          TTimelineItem(id: "out", time: "09:05", icon: .truck, iconLabel: "배송 중", tone: .accent, title: "배송을 시작했어요"),
          TTimelineItem(id: "order", time: "어제", icon: .shoppingBag, iconLabel: "주문", title: "주문했어요"),
        ])
      }
      CatalogSection(title: "시각 없는 기록 · 점 색", note: "시각이 없으면 점 · 내용 두 칸입니다. 점은 neutral · accent · success · warning · danger 다섯 색입니다.") {
        TTimeline(label: "학습 기록", items: [
          TTimelineItem(id: "d4", icon: .stamp, iconLabel: "도장", tone: .accent, title: "하나마루 도장을 받았어요", description: "3일 연속 등교"),
          TTimelineItem(id: "d3", tone: .warning, title: "복습할 단어가 12개 쌓였어요"),
          TTimelineItem(id: "d2", tone: .danger, title: "녹음을 올리지 못했어요"),
          TTimelineItem(id: "d1", title: "처음 등교했어요"),
        ])
      }
    }
  }
}
