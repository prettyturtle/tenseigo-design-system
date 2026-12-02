import SwiftUI
import TenseigoUI

/// 미리보기 카드 — iOS 는 마우스 올림이 없어 누르면 같은 카드를 시스템 popover 로 연다(iPad 포인터는 올리면). 시스템 조합에 토큰을 입힌다
struct HoverCardPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var showCard = false
  /// 포인터를 올려 연 카드인가 — 포인터가 나가면 닫는다(눌러 연 카드는 그대로)
  @State private var hoverOpened = false
  @State private var opened = false

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "인물 미리보기", note: "이름을 누르면 미리보기 카드가 뜹니다. 카드 안에 버튼을 둘 수 있습니다. 미리보기일 뿐이라 같은 정보는 「인물 보기」로 가는 화면에도 있어야 합니다. iPad 에서 포인터를 올려도 열립니다.") {
        HStack(spacing: TenseigoSpace.s1) {
          Text("오늘 장면에는").tenseigoText(ts.type.body)
          // hako-debt: TLink 에 누름(action) 형이 없어 ghost 버튼으로 연다 — TLink 가 action 을 받게 되면 문서처럼 TLink 로
          TButton("다이치 선배", variant: .ghost, size: .sm) {
            hoverOpened = false
            showCard = true
          }
            .onHover { inside in
              if inside, !showCard {
                hoverOpened = true
                showCard = true
              } else if !inside, hoverOpened {
                hoverOpened = false
                showCard = false
              }
            }
            .popover(isPresented: $showCard) {
              VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
                HStack(spacing: TenseigoSpace.s3) {
                  TAvatar(name: "大地", size: .md, decorative: true)
                  VStack(alignment: .leading, spacing: 0) {
                    Text("다이치 선배").tenseigoText(ts.type.label, weight: .semibold)
                    Text("배구부 2학년 · 무뚝뚝하지만 다정해요").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
                  }
                }
                TButton("인물 보기", variant: .secondary, size: .sm) {
                  showCard = false
                  opened = true
                }
              }
              .padding(TenseigoSpace.s4)
              .frame(maxWidth: TenseigoComponent.Popover.maxWidth)
              .foregroundStyle(ts.colors.text)
              .presentationCompactAdaptation(.popover)
              .presentationBackground(ts.colors.surfaceRaised)
              .accessibilityElement(children: .contain)
              .accessibilityLabel("다이치 선배 미리보기")
            }
          Text("이 나와요.").tenseigoText(ts.type.body)
        }
        if opened { Text("인물 화면으로 갑니다.").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted) }
      }
    }
  }
}
