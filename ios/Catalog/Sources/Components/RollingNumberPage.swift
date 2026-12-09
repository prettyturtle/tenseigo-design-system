import SwiftUI
import TenseigoUI

/// RollingNumber — SwiftUI 는 시스템 숫자 전환(.contentTransition(.numericText))에 토큰 움직임을 건다. 부품 타입이 따로 없다
struct RollingNumberPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var xp = 1270
  @State private var earned = 0

  /// 성적 숫자 패턴 — deliberate + standard. 동작 줄이기면 바로 바뀐다
  private var rolling: Animation? { ts.reduceMotion ? nil : TenseigoEase.standard(TenseigoDuration.deliberate) }

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "값이 바뀔 때", note: "바뀐 자리만 새 숫자까지 굴러갑니다. 고정 폭 숫자라 옆 글자가 밀리지 않습니다. 화면 읽기는 마지막 값 하나만 읽습니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          Text(xp, format: .number)
            .monospacedDigit()
            .contentTransition(.numericText(value: Double(xp)))
            .tenseigoText(ts.type.title)
            .foregroundStyle(ts.colors.text)
          TIconButton("경험치 25 더하기", icon: .plus, variant: .tonal) {
            withAnimation(rolling) { xp += 25 }
          }
        }
      }
      CatalogSection(title: "처음 뜰 때 0 에서", note: "화면이 뜬 뒤 0 에서 마지막 값까지 굴러갑니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          Text(earned, format: .number)
            .monospacedDigit()
            .contentTransition(.numericText(value: Double(earned)))
            .tenseigoText(ts.type.display)
            .foregroundStyle(ts.colors.text)
          TIconButton("다시 보기", icon: .rotateCcw, variant: .ghost) {
            earned = 0
            // 같은 순간에 0 → 120 을 쓰면 한 번의 갱신으로 합쳐져 값이 그대로(120)라 구르지 않는다 — 0 을 그린 다음 차례에 올린다
            DispatchQueue.main.async { withAnimation(rolling) { earned = 120 } }
          }
        }
        .onAppear { withAnimation(rolling) { earned = 120 } }
      }
      CatalogSection(title: "소수 · 묶음", note: "소수 자리 수와 세 자리 묶음은 숫자 서식으로 정합니다.") {
        Text(Double(xp) / 10, format: .number.precision(.fractionLength(1)))
          .monospacedDigit()
          .contentTransition(.numericText(value: Double(xp)))
          .tenseigoText(ts.type.headline)
          .foregroundStyle(ts.colors.text)
          // 숫자만 덩그러니 있으면 무엇의 값인지 들리지 않는다 — 쓰는 앱에서도 숫자에는 이름을 붙여 읽힌다
          .accessibilityLabel("평균 점수")
          .accessibilityValue(Text(Double(xp) / 10, format: .number.precision(.fractionLength(1))))
        Text(xp * 1000, format: .number.grouping(.never))
          .monospacedDigit()
          .contentTransition(.numericText(value: Double(xp)))
          .tenseigoText(ts.type.headline)
          .foregroundStyle(ts.colors.text)
      }
    }
  }
}
