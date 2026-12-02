import SwiftUI
import TenseigoUI

/// Marquee — 낱말 띠 · 후기 띠(느리게 · 뒤쪽으로), 멈춤 버튼, 동작 줄이기면 정지
struct MarqueePage: View {
  @Environment(\.tenseigo) private var ts
  // 띠는 화면 읽기(VoiceOver)가 켜져 있어도 멈춘다 — 설명이 실제 모습과 같게
  @Environment(\.accessibilityVoiceOverEnabled) private var voiceOver
  private let words = ["おはよう", "こんにちは", "ありがとう", "すみません", "よろしく", "おつかれさま"]

  var body: some View {
    CatalogScroll {
      Text(ts.reduceMotion || voiceOver ? "동작 줄이기나 화면 읽기가 켜져 있어 흐르지 않고 한 벌만 놓입니다. 옆으로 굴려 봅니다." : "끝없이 흐르고, 멈춤 버튼으로 멈춥니다. 이음매를 메우는 복사본은 읽지 않습니다.")
        .tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      CatalogSection(title: "낱말 띠", note: "초당 40pt 로 흐릅니다.") {
        TMarquee(label: "오늘 배울 인사") {
          ForEach(words, id: \.self) { word in
            Text(word).tenseigoText(ts.type.label, family: .jp)
              .foregroundStyle(ts.colors.accentStrong)
              .padding(.horizontal, TenseigoSpace.s3)
              .padding(.vertical, TenseigoSpace.s1)
              .background(ts.colors.accentSoft, in: Capsule())
          }
        }
      }
      CatalogSection(title: "후기 띠", note: "느리게(초당 24pt), 뒤쪽으로 흐릅니다.") {
        TMarquee(label: "사용 후기", speed: Self.slow, direction: .end) {
          ForEach(["지은", "민호", "서연"], id: \.self) { name in
            TTestimonial(quote: "한 장면씩 들었더니 일본어가 귀에 들어와요.", name: name, meta: "학습 30일째", avatar: String(name.prefix(1)))
              .frame(width: TenseigoSpace.s16 * 4)
          }
        }
      }
    }
  }

  /// 느린 띠 속도(초당 pt) — 간격 토큰이 아니라 속도 값
  static let slow: CGFloat = 24 // tokens-only: 카탈로그 예시 속도(초당 24pt)
}
