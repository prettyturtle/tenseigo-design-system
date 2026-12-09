import SwiftUI
import TenseigoUI

/// EmptyState — 버튼, 네 색, 작은 크기, 그림
struct EmptyStatePage: View {
  var body: some View {
    EmptyStateDemo().tToaster()
  }
}

private struct EmptyStateDemo: View {
  @Environment(\.toast) private var toast
  var body: some View {
    CatalogScroll {
      CatalogSection(title: "기본", note: "무엇이 비었는지와 다음 할 일을 함께 말합니다.") {
        TEmptyState(
          icon: TIcon.bookOpen,
          title: "아직 모은 단어가 없어요",
          description: "대사에서 모르는 단어를 누르면 여기에 모여요.",
          action: { TButton("오늘 장면 보러 가기") { toast.show("오늘 장면으로 가요", id: "empty-go") } }
        )
      }
      CatalogSection(title: "색", note: "동그라미 바탕과 아이콘 색만 바뀝니다. 제목 단계를 주면 제목으로 읽습니다.") {
        TEmptyState(icon: TIcon.sparkles, title: "새 소식이 없어요", tone: .accent)
        TEmptyState(icon: TIcon.circleCheck, title: "오늘 복습을 모두 끝냈어요", tone: .success, headingLevel: 2)
        TEmptyState(icon: TIcon.circleAlert, title: "목록을 불러오지 못했어요", tone: .danger)
        TEmptyState(icon: TIcon.lock, title: "이 노트는 볼 수 없어요", tone: .neutral)
      }
      CatalogSection(title: "작은 크기", note: "카드 · 목록 안의 작은 빈 칸입니다.") {
        TEmptyState(icon: TIcon.lock, title: "이 노트는 볼 수 없어요", description: "노트를 만든 사람에게 공유를 요청해 주세요.", size: .sm, tone: .neutral)
      }
      CatalogSection(title: "그림", note: "아이콘 대신 그림을 둘 수 있습니다.") {
        TEmptyState(title: "아직 받은 도장이 없어요", description: "수업을 끝내면 도장을 받아요.", art: {
          TIcon(.stamp, size: .lg)
        })
      }
    }
  }
}
