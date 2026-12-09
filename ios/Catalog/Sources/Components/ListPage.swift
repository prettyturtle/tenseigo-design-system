import SwiftUI
import TenseigoUI

/// 목록 — inset · plain, 앞 칸 · 설명 · 뒤 칸 · ›, 긴 값 말줄임, 고른 줄, 따로 눌리는 뒤 칸, 위험 · 비활성
struct ListPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var script = "furi"
  @State private var last = ""
  @State private var notify = true
  @State private var lessonAlert = true

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "설정 목록(inset)", note: "둥근 면 위에 줄을 묶습니다. 줄 사이 선은 글자 시작점부터 긋고, 누르는 동안 바탕만 surface2 로 바뀝니다. 줄 높이 48 은 최소입니다.") {
        TList(header: "학습", footer: "목표는 언제든 바꿀 수 있습니다.") {
          TListItem("학습 목표", leading: { TIcon(.target) }, trailing: { Text("하루 15분") }, chevron: true) { last = "학습 목표" }
          TListItem("알림", description: "매일 저녁 8시", leading: { TIcon(.bell) }, chevron: true) { last = "알림" }
          TListItem("글자 표시", leading: { TIcon(.type) }, trailing: { Text("한자 + 후리가나") }, chevron: true) { last = "글자 표시" }
          TListItem("소리", leading: { TIcon(.volume2) }, trailing: { TTag("ゆっくり", tone: .accent, size: .sm) }, chevron: true) { last = "소리" }
        }
        TList {
          TListItem("로그아웃", leading: { TIcon(.logOut) }, destructive: true) { last = "로그아웃" }
        }
        Text(last.isEmpty ? "아직 누르지 않았습니다." : "누른 줄: \(last)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "긴 값", note: "뒤 칸에 글자로 준 값이 줄에 다 들어가지 않으면 끝을 말줄임표로 자릅니다. 제목은 가장 긴 어절보다 좁아지지 않고(제목 · 값 칸 폭의 절반까지), › 는 늘 다 보입니다. 화면 낭독기는 잘린 값도 처음부터 끝까지 읽습니다. 스위치 같은 부품은 줄이지 않습니다.") {
        TList(header: "프로필") {
          TListItem("소속", trailing: { Text("세이요 고등학교 2학년 3반 배구부 매니저") }, chevron: true) { last = "소속" }
          TListItem("이메일", trailing: { Text("sakura.takahashi.volleyball.manager@example.com") }, chevron: true) { last = "이메일" }
          TListItem("학습 목표", trailing: { Text("하루 15분") }, chevron: true) { last = "학습 목표" }
          TListItem("수업 시작 10분 전에 알림 받기", trailing: { TSwitch("수업 알림", checked: $lessonAlert, hideLabel: true) })
        }
      }
      CatalogSection(title: "고른 줄", note: "목록에서 하나를 고르면 그 줄 바탕이 accentSoft 입니다. 둥근 칸이라 왼쪽 막대는 쓰지 않습니다.") {
        TList(header: "글자 표시") {
          ForEach([("furi", "한자 + 후리가나"), ("kanji", "한자만"), ("kana", "가나만")], id: \.0) { id, label in
            TListItem(label, trailing: {
              TIcon(.check).foregroundStyle(ts.colors.accentStrong).opacity(script == id ? 1 : 0)
            }, selected: script == id) { script = id }
          }
        }
      }
      CatalogSection(title: "따로 눌리는 뒤 칸", note: "줄을 누르면 다른 화면으로 가고, 뒤 칸의 단추는 줄과 따로 눌립니다. 단추를 줄 안에 넣지 않고 옆에 나란히 둡니다.") {
        TList(header: "오늘 모은 단어") {
          ForEach([("先輩", "선배"), ("部活", "동아리 활동")], id: \.0) { word, mean in
            TListItem(word, description: mean, chevron: true, trailingAction: {
              TIconButton("\(word) 발음 듣기", icon: .volume2, size: .sm) { last = "\(word) 듣기" }
            }) { last = word }
          }
        }
      }
      CatalogSection(title: "면 없는 목록(plain)", note: "카드 안이나 화면 가장자리까지 채울 때 씁니다. 설명 칸에 직접 그린 한 줄을 넣을 수 있습니다.") {
        TList(variant: .plain) {
          TListItem("사쿠라", description: { HStack(spacing: TenseigoSpace.s1) { Text("방금 전"); Text("·").accessibilityHidden(true); Text("읽음") } }, leading: { TAvatar(name: "사쿠라", size: .sm, decorative: true) })
          TListItem("다이치 선배", description: "내일 연습 몇 시야?", leading: { TAvatar(name: "大地", size: .sm, decorative: true) }, trailing: { TBadge(count: 2, tone: .danger) })
          TListItem("알림 받기", trailing: { TSwitch("알림 받기", checked: $notify, hideLabel: true) })
        }
      }
      CatalogSection(title: "비활성", note: "누를 수 없고 0.38 만큼 흐립니다.") {
        TList {
          TListItem("이전 글", chevron: true) {}
          TListItem("다음 글이 없어요", chevron: true, disabled: true) {}
        }
      }
    }
  }
}
