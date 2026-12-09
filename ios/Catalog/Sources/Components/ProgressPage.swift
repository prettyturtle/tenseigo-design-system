import SwiftUI
import TenseigoUI

/// Progress — 막대 · 고리, 세 크기, 모름, 기준 눈금
struct ProgressPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var done = 3.0

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "막대", note: "채워질 때 부드럽게 따라갑니다. 다 차면 성공 진동이 한 번 울립니다.") {
        TProgress(label: "수업 진행", value: done, max: 8, showLabel: true)
        HStack(spacing: TenseigoSpace.s2) {
          TButton("한 단계 더", variant: .secondary, size: .sm) { done = min(8, done + 1) }
          TButton("처음부터", variant: .ghost, size: .sm) { done = 0 }
        }
      }
      CatalogSection(title: "막대 크기", note: "sm 4 · md 8 · lg 12 두께입니다.") {
        ForEach(TProgress.Size.allCases, id: \.self) { size in
          TProgress(size: size, label: "수업 진행 \(size)", value: 5, max: 8)
        }
      }
      CatalogSection(title: "고리", note: "12시에서 시계 방향으로 채웁니다. sm 은 글자가 없습니다.") {
        HStack(spacing: TenseigoSpace.s6) {
          ForEach(TProgress.Size.allCases, id: \.self) { size in
            TProgress(variant: .ring, size: size, label: "오늘 목표 \(size)", value: done, max: 8)
          }
          TProgress(variant: .ring, size: .lg, label: "오늘 목표", value: done, max: 8) {
            Text("\(Int(done)) / 8").monospacedDigit().tenseigoText(ts.type.label).foregroundStyle(ts.colors.text)
          }
        }
      }
      CatalogSection(title: "모름", note: "얼마나 남았는지 모를 때입니다. 막대는 조각이 흐르고 고리는 호가 돕니다. 동작 줄이기에서는 투명도만 숨 쉽니다.") {
        TProgress(label: "불러오는 중", indeterminate: true)
        HStack(spacing: TenseigoSpace.s6) {
          ForEach(TProgress.Size.allCases, id: \.self) { size in
            TProgress(variant: .ring, size: size, label: "불러오는 중", indeterminate: true)
          }
        }
      }
      CatalogSection(title: "기준 눈금", note: "목표 같은 기준을 길 위에 표시합니다. 눈금은 읽지 않으므로 뜻은 값 글자에도 적습니다.") {
        TProgress(label: "이번 주 수업", value: 4, max: 7, thresholds: [5], valueText: "4 / 7, 목표 5", showLabel: true)
        TProgress(variant: .ring, size: .lg, label: "오늘 목표", value: 3, max: 8, thresholds: [6], valueText: "3 / 8, 목표 6")
      }
    }
  }
}
