// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/foundations/Motion.page.tsx:101
struct DocSnippet_Foundations_Motion_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // base + enter, 아래에서 8(TenseigoSpace.s2) 올라오며 30ms(TenseigoMotion.stagger) 간격(늦춤은 TenseigoDuration.slow 까지) — 동작 줄이기면 투명도만
    ForEach(Array(<#T##words.enumerated()##EnumeratedSequence<[DocItem]>#>), id: \.offset) { i, word in
      Text(word).tenseigoAppear(index: i)
    }

    // 넣고 빼는 칸은 같은 움직임의 전환으로 — 움직임은 값을 바꾸는 쪽이 정한다
    if <#shown#> { <#T##Banner().transition(TRiseTransition(reduceMotion: ts.reduceMotion))##EmptyView#> }
    Button("알림 보기") { withAnimation(TenseigoEase.enter(TenseigoDuration.base)) { _ = true } }
  }
}

// site/src/pages/foundations/Motion.page.tsx:126
struct DocSnippet_Foundations_Motion_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {

    // 정답
    EmptyView()
    .scaleEffect(<#landed#> ? 1 : 1.3)
    .animation(ts.springs.bouncy, value: <#T##landed##Int#>)
    // 오답
    .keyframeAnimator(initialValue: 0.0, trigger: <#T##wrongCount##Int#>) { content, x in
      content.offset(x: x)
    } keyframes: { _ in
      let step = TenseigoDuration.base / 5
      LinearKeyframe(-4, duration: step)
      LinearKeyframe(4, duration: step)
      LinearKeyframe(-4, duration: step)
      LinearKeyframe(4, duration: step)
      LinearKeyframe(0, duration: step)
    }
  }
}

// site/src/pages/foundations/Motion.page.tsx:179
struct DocSnippet_Foundations_Motion_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {

    // 짧은 전환 (색 바꾸기)
    EmptyView()
    .animation(TenseigoEase.standard(TenseigoDuration.fast), value: <#T##selected##Int#>)

    // 스프링 (밀도를 따름)
    .animation(ts.springs.bouncy, value: <#T##done##Int#>)

    // 누름 — instant 로 줄고 snappy 로 복귀(관리 화면은 누름 겹, 동작 줄이기는 투명도). 글자색은 Button 바깥에
    Button(action: <#save#>) { <#T##label##EmptyView#> }
      .buttonStyle(TPressStyle(shape: RoundedRectangle(cornerRadius: TenseigoRadius.md)))
      .foregroundStyle(ts.colors.onPrimary)

    // 작은 그림 버튼 — 누르는 영역은 44, 키보드 포커스엔 고리
    Button(action: <#close#>) { TIcon.x }
      .buttonStyle(TPressStyle(.icon, shape: Circle()))
      .tenseigoHitArea()
      .tenseigoFocusRing(cornerRadius: TenseigoRadius.full)

    // 맞힌 수가 늘 때만 성공 진동
    <#T##ScoreView(count: correctCount)##EmptyView#>
      .tenseigoHaptic(.success, trigger: <#T##correctCount##Int#>, when: { old, new in new > old })
  }
}
