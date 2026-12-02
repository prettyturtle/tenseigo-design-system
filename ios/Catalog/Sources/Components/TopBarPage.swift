import SwiftUI
import TenseigoUI

/// 위 막대 — 뒤로 · 제목 · 부제 · 동작, 가운데 · 왼쪽 정렬, 앞 칸, 제목 대신 내용, 스크롤됨(아래 선), 큰 제목(시스템)
struct TopBarPage: View {
  var body: some View {
    TopBarDemo().tToaster()
  }
}

private struct TopBarDemo: View {
  @Environment(\.tenseigo) private var ts
  @Environment(\.toast) private var toast
  @State private var saved = false
  @State private var scrolled = true
  @State private var showLarge = false

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "뒤로 · 제목 · 동작", note: "높이 56 은 최소라 큰 글자에서 함께 높아집니다. 제목은 가운데 정렬이어도 양옆 칸과 겹치지 않고 한 줄 줄임표입니다. 화면 맨 위에 두면 상태 표시줄까지 바탕을 칠합니다.") {
        TTopBar(title: "先輩に挨拶", subtitle: "3과 · 장면 2/4", onBack: { toast.show("시간표로 돌아가요", id: "topbar-back") }, safeArea: false, titleAs: .h2, actions: {
          TIconButton("장면 저장", icon: .bookmark, pressed: $saved, fillWhenPressed: true, pop: true)
          TIconButton("더 보기", icon: .ellipsis) { toast.show("메뉴는 Menu 부품이 엽니다", id: "topbar-more") }
        })
        TTopBar(title: "아주 긴 화면 제목은 양옆 버튼과 겹치지 않고 줄임표로 줄어듭니다", onBack: { say("뒤로 가요") }, safeArea: false, titleAs: .h2, actions: {
          TIconButton("검색", icon: .search) { say("찾기 화면을 열어요") }
        })
      }
      CatalogSection(title: "왼쪽 정렬 · 앞 칸", note: "홈처럼 뒤로가 없는 화면은 앞 칸에 아바타를 두고 제목을 왼쪽에 붙입니다.") {
        TTopBar(title: "오늘의 일과", align: .start, safeArea: false, titleAs: .h2, leading: { TAvatar(name: "사쿠라", size: .sm, decorative: true) }, actions: {
          TIconButton("알림", icon: .bell) { say("알림을 열어요") }
        })
        TTopBar(title: "설정", onBack: { say("뒤로 가요") }, align: .start, safeArea: false, titleAs: .h2)
      }
      CatalogSection(title: "제목 대신 내용", note: "학습 중처럼 제목 자리에 진행 표시를 둡니다. 제목은 보이지 않고 화면 읽기에만 남습니다.") {
        TTopBar(title: "첫 등교 — 문제 풀기", onBack: { say("문제 풀기를 그만둘지 물어요") }, safeArea: false, titleAs: .h2) {
          Text("2 / 6").tenseigoText(ts.type.label).monospacedDigit()
        } actions: {
          TIconButton("설정", icon: .settings) { say("설정을 열어요") }
        }
      }
      CatalogSection(title: "스크롤됨", note: "내용이 막대 밑으로 들어가면 아래 선이 서서히 나타납니다. TAppScreen 의 top 에 두면 화면이 스스로 정합니다.") {
        TTopBar(title: "단어장", scrolled: scrolled, safeArea: false, titleAs: .h2)
        TSwitch("아래 선 보이기", checked: $scrolled)
      }
      CatalogSection(title: "큰 제목", note: "스크롤하면 막대 제목으로 접히는 큰 제목은 시스템 막대(.navigationBarTitleDisplayMode(.large))를 씁니다.") {
        TButton("큰 제목 화면 열기", variant: .secondary, size: .sm) { showLarge = true }
      }
    }
    .sheet(isPresented: $showLarge) {
      NavigationStack {
        List(1...30, id: \.self) { i in TListItem("오늘 배운 말 \(i)") }
          .listStyle(.plain)
          .navigationTitle("오늘 배운 말")
          .navigationBarTitleDisplayMode(.large)
          .toolbar { ToolbarItem(placement: .topBarTrailing) { TButton("닫기", variant: .ghost, size: .sm) { showLarge = false } } }
      }
    }
  }

  /// 갈 곳이 없는 예제 버튼 — 누르면 무엇을 할지 토스트로 알린다(웹 예제와 같은 말)
  private func say(_ message: String) {
    toast.show(message, id: "topbar-variant")
  }
}
