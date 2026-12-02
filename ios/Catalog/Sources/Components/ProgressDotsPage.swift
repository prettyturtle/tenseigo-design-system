import SwiftUI
import TenseigoUI

/// ProgressDots — 남음 · 지금(차오름) · 정답 · 부분 정답 · 오답 · 채점 안 함, 다음 문제로
struct ProgressDotsPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var results: [TProgressDots.Result] = []
  private let cycle: [TProgressDots.Result] = [.correct, .wrong, .partial, .correct, .neutral, .correct]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "문제 진행", note: "첫 시도 정답은 채운 점, 오답은 ✓ 점, 부분 정답은 △ 점, 채점하지 않은 문제는 속이 빈 점입니다. 지금 문제는 알약으로 늘어나 차오르고, 전체 폭은 늘 같습니다.") {
        TProgressDots(total: 6, current: results.count, results: results)
        HStack(spacing: TenseigoSpace.s2) {
          TButton("다음 문제", variant: .secondary, size: .sm) { if results.count < 6 { results.append(cycle[results.count]) } }
          TButton("처음부터", variant: .ghost, size: .sm) { results = [] }
        }
      }
      CatalogSection(title: "다 끝남", note: "current 가 total 이면 알약 없이 결과 점만 남습니다.") {
        TProgressDots(total: 6, current: 6, results: cycle)
      }
    }
  }
}
