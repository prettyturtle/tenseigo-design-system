import SwiftUI
import TenseigoUI

/// 실험 화면 — 부품 페이지가 아니다. 목록 · catalog.json 에 없고(접근성 일괄 검사도 돌지 않는다) 개발 빌드의 `-route lab:<이름>` 으로만 연다. UI 테스트가 부품끼리의 몸짓 겨루기를 실제 화면 모양으로 재는 곳
struct LabScreen: View {
  static let names: Set = ["swipeBack"]
  let name: String

  var body: some View {
    switch name {
    case "swipeBack": SwipeBackLab()
    default: EmptyView()
    }
  }
}

/// 밀어서 뒤로 — 시스템 막대를 숨긴 앱 화면(TAppScreen + 뒤로 버튼이 있는 TTopBar)의 둘째 화면.
/// 빈 곳에서 밀면 돌아가고, 슬라이더 · 플래시카드 · 서명 칸 위에서 밀면 그 부품이 끌기를 가져가야 한다
private struct SwipeBackLab: View {
  @Environment(\.dismiss) private var dismiss
  @Environment(\.tenseigo) private var ts
  @State private var level = 50.0
  @State private var flipped = false
  @State private var answered = 0

  var body: some View {
    TAppScreen(top: { TTopBar(title: "밀어서 뒤로 실험", onBack: { dismiss() }) }) {
      VStack(alignment: .leading, spacing: TenseigoSpace.s6) {
        // 빈 곳 — 여기서 밀면 이전 화면으로
        Color.clear.frame(height: TenseigoSize.touch * 2)
        TSlider("실험 슬라이더", value: $level, format: { "\(Int($0))%" })
        TSignaturePad("실험 서명", allowTyped: false, reserveHelp: false) { _ in }
        TFlashcard(word: "先輩", pron: "せんぱい", meaning: "선배", flipped: $flipped, onAnswer: { _ in flipped = false; answered += 1 })
        // 카드가 밀기를 받았는지 테스트가 읽는 흔적
        Text("답한 카드 \(answered)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
    }
  }
}
