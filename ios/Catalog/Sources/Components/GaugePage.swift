import SwiftUI
import TenseigoUI

/// Gauge — 세 크기, 네 색, 기준 눈금, 범위 글자
struct GaugePage: View {
  @State private var score = 72.0

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "점수", note: "범위 안의 값을 왼쪽에서 오른쪽으로 채웁니다. 80점 기준 눈금을 넘으면 초록입니다. 화면 읽기는 이름과 값을 읽습니다.") {
        TGauge(value: score, in: 0...100, label: "말하기 점수", valueText: "\(Int(score))점", thresholds: [80], tone: score >= 80 ? .success : .accent)
        HStack(spacing: TenseigoSpace.s2) {
          TButton("10점 더", variant: .secondary, size: .sm) { score = min(100, score + 10) }
          TButton("10점 빼기", variant: .ghost, size: .sm) { score = max(0, score - 10) }
        }
      }
      CatalogSection(title: "크기", note: "sm 96 · md 160 · lg 224 폭입니다.") {
        // 세 크기를 한 줄에 두면 폰 폭(96 + 160 + 224)을 넘어 페이지 전체가 옆으로 밀린다 — 줄마다 하나씩
        VStack(alignment: .leading, spacing: TenseigoSpace.s4) {
          ForEach(TGauge.Size.allCases, id: \.self) { size in
            TGauge(value: 64, label: "정확도 \(size)", size: size)
          }
        }
      }
      CatalogSection(title: "색", note: "기본은 강조색, 그 밖은 상태 색입니다. 좋음 · 나쁨은 색만이 아니라 값 글자로도 알립니다.") {
        HStack(spacing: TenseigoSpace.s4) {
          TGauge(value: 40, label: "강조", tone: .accent, size: .sm)
          TGauge(value: 90, label: "좋음", valueText: "90 좋음", tone: .success, size: .sm)
        }
        HStack(spacing: TenseigoSpace.s4) {
          TGauge(value: 60, label: "주의", valueText: "60 주의", tone: .warning, size: .sm)
          TGauge(value: 20, label: "나쁨", valueText: "20 나쁨", tone: .danger, size: .sm)
        }
      }
      CatalogSection(title: "범위 글자", note: "양 끝 아래 글자를 바꾸거나 숨길 수 있습니다. 0 이면 채움이 보이지 않습니다.") {
        HStack(spacing: TenseigoSpace.s4) {
          TGauge(value: 3.2, in: 0...5, label: "저장 공간", valueText: "3.2GB", minLabel: "0GB", maxLabel: "5GB", size: .sm)
          TGauge(value: 0, label: "사용량", showRange: false, size: .sm)
        }
      }
    }
  }
}
