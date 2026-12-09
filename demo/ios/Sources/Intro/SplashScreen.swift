import SwiftUI
import TenseigoUI

/// 스플래시 — 로고가 떠오르고 잠깐 머문 뒤 다음 화면으로. 동작 줄이기면 투명도만
struct SplashScreen: View {
  let finish: () -> Void
  @Environment(\.tenseigo) private var ts
  @State private var shown = false

  var body: some View {
    VStack(spacing: TenseigoSpace.s4) {
      // 아래에서 한 칸 떠오른다 — 누름 크기(pressScale) 같은 다른 뜻의 토큰을 빌리지 않고 거리는 간격 토큰으로
      TBrand(size: .md)
        .offset(y: shown || ts.reduceMotion ? 0 : TenseigoSpace.s3)
      Text("한 장면씩, 오늘의 일본어").tenseigoText(ts.type.label).foregroundStyle(ts.colors.textMuted)
    }
    .opacity(shown ? 1 : 0)
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    .background(ts.colors.bg)
    .accessibilityElement(children: .combine)
    .task {
      withAnimation(ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.base) : ts.springs.gentle) { shown = true }
      // 로고를 알아볼 만큼만 머문다 — 실제 앱이면 첫 자료를 불러오는 동안
      try? await Task.sleep(for: .seconds(TenseigoDuration.deliberate * 2))
      finish()
    }
  }
}
