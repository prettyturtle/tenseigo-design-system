import SwiftUI
import TenseigoUI

/// CheckboxGroup — 최대 개수, 촘촘한 간격, 가로, 카드(세로 · 가로), 오류 · 비활성
struct CheckboxGroupPage: View {
  @State private var skills = ["listen"]
  @State private var checked: [String] = []
  @State private var days = ["mon"]
  @State private var extras = ["wrap"]
  @State private var themes: [String] = []
  @State private var required: [String] = []
  @State private var hidden: [String] = []
  @State private var products: [String] = []

  private let skillOptions = [
    TCheckboxOption(value: "listen", label: "듣기", description: "대사를 듣고 고르기"),
    TCheckboxOption(value: "speak", label: "말하기", description: "따라 말하고 발음 확인"),
    TCheckboxOption(value: "read", label: "읽기"),
    TCheckboxOption(value: "write", label: "쓰기", disabled: true),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "최대 개수", note: "두 개를 고르면 나머지가 꺼지고 안내가 보입니다.") {
        TCheckboxGroup("오늘 연습할 것", options: skillOptions, value: $skills, max: 2)
      }
      CatalogSection(title: "최소 개수 · 오류", note: "한 번 고른 뒤 모자라면 오류로 알립니다.") {
        TCheckboxGroup("받을 알림", options: [.init(value: "lesson", label: "새 레슨"), .init(value: "streak", label: "연속 학습")], value: $required, min: 1)
      }
      CatalogSection(title: "촘촘한 간격", note: "spacing: .sm 은 줄 사이를 space.1 만큼 띄웁니다.") {
        TCheckboxGroup("검수 기준", options: [.init(value: "a", label: "철자"), .init(value: "b", label: "띄어쓰기"), .init(value: "c", label: "존댓말")], value: $checked, spacing: .sm)
      }
      CatalogSection(title: "가로", note: "한 줄에 들어가지 않으면 다음 줄로 넘어갑니다.") {
        TCheckboxGroup("공부하는 요일", orientation: .horizontal, options: [.init(value: "mon", label: "월"), .init(value: "wed", label: "수"), .init(value: "fri", label: "금")], value: $days)
      }
      CatalogSection(title: "카드", note: "보기마다 카드 전체가 누르는 곳입니다. 그림은 상자 옆, 가격은 오른쪽 끝에 둡니다.") {
        TCheckboxGroup(
          "추가 구성",
          variant: .card,
          options: [
            TCheckboxOption(value: "wrap", label: "선물 포장", description: "받는 분께 가격이 보이지 않아요", media: TIcon(.gift, size: .lg), trailing: Text("+2,000원")),
            TCheckboxOption(value: "card", label: "메시지 카드", media: TIcon(.mail, size: .lg), trailing: Text("+500원")),
          ],
          value: $extras
        )
      }
      CatalogSection(title: "카드 · 가로", note: "가로 카드는 폭에 맞춰 칸으로 나누고 그림을 위에 둡니다.") {
        TCheckboxGroup(
          "관심 주제",
          variant: .card,
          orientation: .horizontal,
          options: [
            TCheckboxOption(value: "food", label: "음식", media: TIcon(.utensils, size: .lg)),
            TCheckboxOption(value: "travel", label: "여행", media: TIcon(.plane, size: .lg)),
            TCheckboxOption(value: "music", label: "음악", media: TIcon(.headphones, size: .lg)),
          ],
          value: $themes
        )
      }
      CatalogSection(title: "카드 · 오류 · 비활성", note: "꼭 골라야 하는 카드 묶음은 테두리와 안내가 오류 색이 됩니다. 꺼진 카드는 흐리게 두고 누를 수 없습니다. 오른쪽 가격도 함께 읽습니다.") {
        TCheckboxGroup(
          "추가 상품",
          variant: .card,
          options: [
            TCheckboxOption(value: "wrap", label: "선물 포장", trailing: Text("2,000원")),
            TCheckboxOption(value: "card", label: "손 편지", description: "지금은 고를 수 없어요", disabled: true, trailing: Text("1,000원")),
          ],
          value: $products,
          invalid: products.isEmpty,
          help: products.isEmpty ? "하나 이상 선택해 주세요" : nil
        )
      }
      CatalogSection(title: "이름 숨기기", note: "화면에 이미 제목이 있으면 묶음 이름을 숨깁니다. 읽기 프로그램은 숨긴 이름도 읽습니다.") {
        TCheckboxGroup("검수 기준", options: [.init(value: "a", label: "철자"), .init(value: "b", label: "띄어쓰기")], value: $hidden, hideLabel: true)
      }
      CatalogSection(title: "비활성", note: "묶음 전체를 끌 수 있습니다.") {
        TCheckboxGroup("오늘 연습할 것", options: skillOptions, value: .constant(["listen"]), disabled: true)
      }
    }
  }
}
