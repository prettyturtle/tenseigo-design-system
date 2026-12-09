import SwiftUI
import TenseigoUI

/// Badge — 색 여섯 · 크기 sm · md · 아이콘 · 숫자(99+) · 점 · 숫자 바뀜
struct BadgePage: View {
  var body: some View {
    BadgeDemo().tToaster()
  }
}

private struct BadgeDemo: View {
  @Environment(\.toast) private var toast
  @Environment(\.tenseigo) private var ts
  @State private var unread = 3

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "숫자 바뀜", note: "숫자가 바뀌면 1.25배에서 톡 튀어 내려앉습니다. 확대는 레이아웃 밖이라 옆이 움직이지 않습니다. 숫자는 아이콘 버튼의 읽어 주는 이름에도 넣습니다.") {
        HStack(spacing: TenseigoSpace.s4) {
          TIconButton("알림, 읽지 않음 \(unread)개", icon: .bell, variant: .outline, size: .lg) { toast.show("알림 목록을 열어요", id: "bell") }
            .overlay(alignment: .topTrailing) {
              if unread > 0 { TBadge(count: unread, tone: .danger).allowsHitTesting(false) }
            }
          TButton("알림 +1", variant: .secondary, size: .sm) { unread += 1 }
          TButton("모두 읽음", variant: .ghost, size: .sm) { unread = 0 }
            .disabled(unread == 0)
        }
      }
      CatalogSection(title: "색", note: "accent · danger 는 진한 칠, 나머지는 옅은 바탕에 진한 글자입니다.") {
        HStack(spacing: TenseigoSpace.s2) {
          TBadge("오늘")
          TBadge("계절 이벤트", tone: .soft)
          TBadge("배구부", tone: .neutral)
        }
        HStack(spacing: TenseigoSpace.s2) {
          TBadge("완료", tone: .success)
          TBadge("음성 없음", tone: .warning)
          TBadge("새로", tone: .danger)
        }
      }
      CatalogSection(title: "크기 · 아이콘", note: "sm 20 · md 24pt 입니다. 높이는 최소값이라 큰 글자에서 함께 커집니다.") {
        HStack(spacing: TenseigoSpace.s2) {
          TBadge("5일", tone: .soft, icon: .flame)
          TBadge("5일", tone: .soft, size: .md, icon: .flame)
        }
      }
      CatalogSection(title: "숫자", note: "max(기본 99)를 넘으면 99+ 로 줄입니다. label 을 주면 숫자 대신 그 이름을 읽습니다.") {
        HStack(spacing: TenseigoSpace.s2) {
          TBadge(count: 3, tone: .danger, label: "읽지 않음 3개")
          TBadge(count: 42, label: "42개")
          TBadge(count: 120, tone: .neutral, label: "99개 넘음")
          TBadge(count: 7, tone: .danger, size: .md)
        }
      }
      CatalogSection(title: "점", note: "글자 없는 8pt 점입니다. label 이 없으면 읽지 않습니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          TBadge.dot(tone: .danger, label: "새 소식")
          TBadge.dot(label: "새 소식")
          TBadge.dot(tone: .success)
        }
      }
    }
  }
}
