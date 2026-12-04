import SwiftUI
import TenseigoUI

/// 탭 — underline · soft, 아이콘 · 개수, 채우기, 비활성, 패널 겹침, 고른 패널 높이, 밀어 넘기기
struct TabsPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var tab = "line"
  @State private var record = "summary"
  /// 고른 패널만 그리므로 패널 안 상태(넘긴 장)는 패널 밖에 둔다
  @State private var card = 0
  @State private var swipe = "line"
  @State private var filter = "all"

  private var items: [TTabItem] {
    [
      TTabItem(id: "line", label: "대사", icon: .messageCircle) {
        Text("先輩、おはようございます。 — 선배, 안녕하세요.").tenseigoText(ts.type.body)
      },
      TTabItem(id: "words", label: "단어", icon: .bookOpen, count: 3) {
        VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
          Text("先輩 — 선배").tenseigoText(ts.type.body)
          Text("挨拶 — 인사").tenseigoText(ts.type.body)
          Text("部活 — 동아리 활동").tenseigoText(ts.type.body)
        }
      },
      TTabItem(id: "listen", label: "듣기", icon: .headphones) {
        Text("느리게 · 보통 속도로 들을 수 있어요.").tenseigoText(ts.type.body)
      },
    ]
  }

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "밑줄 탭(underline)", note: "밑줄이 고른 탭으로 미끄러집니다. 패널은 한 칸에 겹쳐 두어 탭을 바꿔도 아래가 들썩이지 않습니다. 글자 굵기를 바꾸지 않아 탭 폭이 그대로입니다.") {
        TTabs(label: "장면 보기", value: $tab, items: items)
      }
      CatalogSection(title: "옅은 알약(soft) · 개수", note: "카드 안처럼 좁은 곳에서 목록을 거를 때 씁니다. 패널 없이 탭 줄만 둘 수 있습니다.") {
        TTabs(variant: .soft, label: "단어 거르기", value: $filter, items: [
          TTabItem(id: "all", label: "전체", count: 128), TTabItem(id: "new", label: "새 단어", count: 12), TTabItem(id: "hard", label: "어려움", count: 7),
        ])
      }
      CatalogSection(title: "채우기 · 비활성", note: "fill 이면 탭이 같은 너비로 줄을 채웁니다. 비활성 탭은 고를 수 없고 흐리게 그립니다.") {
        TTabs(label: "기간", defaultValue: "week", items: [
          TTabItem(id: "day", label: "오늘"), TTabItem(id: "week", label: "이번 주"), TTabItem(id: "month", label: "이번 달", disabled: true),
        ], fill: true)
      }
      CatalogSection(title: "넘치는 탭 줄", note: "탭이 많아 줄을 넘치면 가로로 굴러갑니다.") {
        TTabs(label: "학년", defaultValue: "m1", items: ["유치원", "초1", "초2", "초3", "초4", "초5", "초6", "중1", "중2", "중3"].enumerated().map { i, l in
          TTabItem(id: i == 7 ? "m1" : l, label: l)
        })
      }
      CatalogSection(title: "고른 패널 높이(panelHeight: .selected)", note: "패널 길이 차이가 크면 고른 패널 높이만 차지합니다. 탭을 바꾸면 높이가 스프링으로 따라가고 새 패널이 서서히 나타납니다. 고른 패널 하나만 그리므로 패널 안 상태(넘긴 장)는 밖에 둡니다.") {
        VStack(alignment: .leading, spacing: TenseigoSpace.s4) {
          TTabs(label: "학습 기록", value: $record, items: [
            TTabItem(id: "summary", label: "요약") {
              VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
                ForEach(["이번 주 12일 연속 공부했어요.", "새 단어 48개 · 복습 120개", "가장 많이 틀린 말: 挨拶", "다음 목표: 7일 더 이어 가기", "듣기 정확도 82%"], id: \.self) {
                  Text($0).tenseigoText(ts.type.body)
                }
              }
            },
            TTabItem(id: "lessons", label: "목록", count: 2) {
              VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
                Text("1과 입학식").tenseigoText(ts.type.body)
                Text("2과 동아리").tenseigoText(ts.type.body)
              }
            },
            TTabItem(id: "cards", label: "카드") {
              TCarousel("복습할 단어", index: $card) {
                ForEach(["先輩", "挨拶", "部活"], id: \.self) { Text($0).tenseigoText(ts.type.title) }
              }
            },
          ], panelHeight: .selected)
          Text("탭 아래 내용").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
        }
      }
      CatalogSection(title: "밀어 넘기기(swipeable)", note: "패널을 옆으로 밀면 넘긴 패널의 탭이 골라집니다. 패널 높이는 부르는 쪽이 정합니다.") {
        TTabs(label: "장면 보기", value: $swipe, items: items, swipeable: true)
          .frame(height: TenseigoSpace.s16 * 2)
      }
    }
  }
}
