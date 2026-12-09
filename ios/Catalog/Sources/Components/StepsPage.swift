import SwiftUI
import TenseigoUI

/// 단계 — 가로 · 세로, 끝냄 · 지금 · 남음, 끝낸 단계로 돌아가기, 도움말, 체크 톡 · 선 차오름
struct StepsPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var current = 1

  private let steps = [
    TStep(id: "goal", label: "목표", description: "하루 15분"),
    TStep(id: "level", label: "수준", help: "가나를 얼마나 아는지 묻습니다. 나중에 설정에서 바꿀 수 있습니다."),
    TStep(id: "voice", label: "목소리"),
    TStep(id: "done", label: "시작"),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "가로", note: "끝낸 단계는 체크가 톡 튀어 나오고 단계 사이 선이 차오릅니다. 동작 줄이기면 체크는 투명도로, 선은 바로 찹니다. 단계가 앞으로 가면 성공 진동이 울립니다. 끝낸 단계를 누르면 돌아갑니다.") {
        TSteps(steps: steps, current: current, onStepPress: { current = $0 })
        HStack(spacing: TenseigoSpace.s2) {
          TButton("이전", variant: .secondary, size: .sm) { current = max(0, current - 1) }
            .disabled(current == 0)
          TButton("다음", size: .sm) { current = min(steps.count, current + 1) }
            .disabled(current == steps.count)
        }
      }
      CatalogSection(title: "세로", note: "가로 4단계 이상이 좁으면 세로로 씁니다. 설명이 길면 줄을 바꿉니다.") {
        TSteps(
          steps: [
            TStep(id: "paid", label: "결제 완료", description: "11월 26일 오후 2시"),
            TStep(id: "ready", label: "상품 준비", description: "11월 27일 오전 9시"),
            TStep(id: "ship", label: "배송 중", description: "도착 예정 11월 28일"),
            TStep(id: "done", label: "배송 완료"),
          ],
          current: 2,
          orientation: .vertical,
          label: "배송 단계"
        )
      }
    }
  }
}
