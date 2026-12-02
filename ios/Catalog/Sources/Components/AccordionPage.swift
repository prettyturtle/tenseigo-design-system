import SwiftUI
import TenseigoUI

/// 아코디언 — divided · card · flush, 하나만 · 여럿 열기, 비활성 항목, 펼침 칸만 쓰기
struct AccordionPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var open = ["kana"]
  @State private var stages = ["middle"]
  @State private var more = false

  private var faq: [TAccordionItem] {
    [
      TAccordionItem(id: "kana", title: "가나를 몰라도 시작할 수 있나요?") {
        Text("네. 첫 장면은 모든 대사에 후리가나와 한국어 발음을 함께 보여 줍니다.")
      },
      TAccordionItem(id: "time", title: "하루에 얼마나 공부하면 되나요?") {
        Text("장면 하나는 5분 안팎입니다. 학습 목표에서 하루 분량을 정할 수 있습니다.")
      },
      TAccordionItem(id: "offline", title: "인터넷 없이도 되나요?") {
        Text("받아 둔 장면은 인터넷 없이 볼 수 있습니다.")
      },
      TAccordionItem(id: "paid", title: "유료 장면은 준비 중이에요", disabled: true) {
        Text("다음 학기에 열립니다.")
      },
    ]
  }

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "줄로 나눈 묶음(divided)", note: "하나만 열립니다. 열 때 높이가 gentle 스프링으로 자라고 화살표가 반 바퀴 돕니다. 동작 줄이기면 높이는 바로 바뀌고 내용만 투명도로 나타납니다.") {
        TAccordion(items: faq, value: $open)
        Text("열린 항목: \(open.joined(separator: ", "))").tenseigoText(ts.type.caption, family: .mono).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "항목마다 면(card) · 여럿 열기", note: "type: .multiple 이면 다른 항목을 열어도 열린 것이 닫히지 않습니다. 비활성 항목은 열 수 없고 흐리게 그립니다.") {
        TAccordion(items: faq, defaultValue: ["time"], type: .multiple, variant: .card)
      }
      CatalogSection(title: "면 안에 넣기(flush)", note: "TCard(padding: .none) 안에서 제목은 안쪽 여백 16을 두고, 내용은 여백 없이 목록이 가장자리까지 닿습니다.") {
        TCard(padding: .none) {
          TAccordion(
            items: [
              TAccordionItem(id: "kinder", title: "유치원 · 3") {
                TList(variant: .plain) { TListItem("유치원 1학기", description: "배포 0 / 0 · 비공개") }
              },
              TAccordionItem(id: "middle", title: "중학교 · 6") {
                TList(variant: .plain) {
                  TListItem("중학교 1학기", description: "배포 12 / 12", selected: true) {}
                  TListItem("중학교 2학기", description: "배포 4 / 12") {}
                }
              },
            ],
            value: $stages, type: .multiple, variant: .flush, headingLevel: .h2
          )
        }
      }
      CatalogSection(title: "펼침 칸만 쓰기", note: "여는 단추를 따로 가진 화면은 같은 움직임을 직접 씁니다. 높이는 부모 VStack 이 자랍니다.") {
        VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
          TButton(more ? "접기" : "보기", variant: .ghost, size: .sm) {
            withAnimation(ts.reduceMotion ? nil : ts.springs.gentle) { more.toggle() }
          }
          // 단추 이름은 바로 바꾼다 — 펼침 움직임이 단추 글자 · 폭까지 번지지 않게
          .transaction(value: more) { $0.animation = nil }
          if more {
            Text("이용약관 전문은 설정의 「약관」에서도 볼 수 있습니다.")
              .tenseigoText(ts.type.body)
              .foregroundStyle(ts.colors.textMuted)
              .transition(.opacity.animation(TenseigoEase.standard(TenseigoDuration.base)))
          }
        }
      }
    }
  }
}
