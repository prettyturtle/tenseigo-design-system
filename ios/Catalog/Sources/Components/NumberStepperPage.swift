import SwiftUI
import TenseigoUI

/// NumberStepper — 범위 · 단위, 장바구니 줄(삭제 · 저장 중), 비활성
struct NumberStepperPage: View {
  @State private var n = 10
  @State private var qty = 1
  @State private var saving = false
  @State private var removed = false
  @State private var speed = 1.0

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "범위 · 단위", note: "폭이 고정이라 9 → 10 처럼 자릿수가 바뀌어도 옆이 밀리지 않습니다. 끝에 닿으면 그쪽 버튼이 꺼집니다.") {
        TNumberStepper("하루 새 단어", value: $n, min: 1, max: 30, unit: "개", help: "처음엔 10개를 권해요")
      }
      CatalogSection(title: "장바구니 줄", note: "가장 작을 때 − 자리에 삭제 버튼이 옵니다. 저장하는 동안은 값 자리에 기다림 표시가 뜹니다.") {
        if removed {
          TButton("다시 담기", variant: .secondary, size: .sm) {
            removed = false
            qty = 1
          }
        } else {
          TNumberStepper("말차 라테 수량", value: $qty, min: 1, max: 10, loading: saving, onRemove: { removed = true })
          TButton(saving ? "저장 끝" : "저장 중으로", variant: .ghost, size: .sm) { saving.toggle() }
        }
      }
      CatalogSection(title: "소수 걸음", note: "걸음이 0.25 면 소수 둘째 자리까지 보입니다.") {
        TNumberStepper("재생 속도", value: $speed, min: 0.5, max: 2, step: 0.25, unit: "×")
      }
      CatalogSection(title: "비활성", note: "버튼과 값이 모두 흐려집니다.") {
        TNumberStepper("하루 새 단어", value: .constant(10), unit: "개").disabled(true)
      }
    }
  }
}
