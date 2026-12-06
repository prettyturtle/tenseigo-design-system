import SwiftUI
import TenseigoUI

/// 온보딩 — 넘기는 3장. 아래 점이 지금 장을 보이고, 「다음」 · 마지막 장의 「시작하기」, 언제든 「건너뛰기」
struct OnboardingScreen: View {
  let finish: () -> Void
  @Environment(\.tenseigo) private var ts
  @State private var page = 0

  private struct Page {
    let stamp: TStampDefinition
    let title: String
    let body: String
  }

  private let pages = [
    Page(stamp: .sakura, title: "한 장면씩 배워요", body: "편의점 · 동아리 · 병원처럼 실제로 마주칠 장면에서 쓰는 말을 익혀요."),
    Page(stamp: .maru, title: "말하면 바로 채점해요", body: "따라 말하면 발음과 억양을 들어 보고 동그라미로 알려 줘요."),
    Page(stamp: .hanamaru, title: "매일 조금씩, 꾸준히", body: "하루 10분이면 충분해요. 이어서 배운 날에는 도장을 모아요."),
  ]

  var body: some View {
    VStack(spacing: TenseigoSpace.s6) {
      HStack {
        Spacer()
        TButton("건너뛰기", variant: .ghost, size: .sm, action: finish)
      }
      TCarousel("소개", index: $page, peek: false, controls: false) {
        ForEach(Array(pages.enumerated()), id: \.offset) { i, p in
          VStack(spacing: TenseigoSpace.s6) {
            // 장에 들어올 때마다 다시 찍는다. 크기는 도장 기본값 — 간격 토큰을 곱해 크기로 쓰지 않는다
            TStamp(stamp: p.stamp, animate: page == i, decorative: true)
              .id("\(i)-\(page == i)")
            VStack(spacing: TenseigoSpace.s2) {
              Text(p.title).tenseigoText(ts.type.title).foregroundStyle(ts.colors.text).accessibilityAddTraits(.isHeader)
              Text(p.body).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted)
            }
            .multilineTextAlignment(.center)
          }
          .frame(maxWidth: .infinity)
          .padding(.vertical, TenseigoSpace.s8)
        }
      }
      Spacer(minLength: 0)
      TButton(page == pages.count - 1 ? "시작하기" : "다음", size: .lg, block: true) {
        if page < pages.count - 1 { page += 1 } else { finish() }
      }
    }
    .padding(.horizontal, TenseigoSpace.s5)
    .padding(.bottom, TenseigoSpace.s4)
    .background(ts.colors.bg)
  }
}
