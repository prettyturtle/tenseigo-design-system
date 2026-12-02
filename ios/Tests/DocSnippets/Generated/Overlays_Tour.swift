// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/overlays/Tour.page.tsx:86
extension TTourTarget { static let listen = TTourTarget("listen"); static let words = TTourTarget("words") }
struct DocSnippet_Overlays_Tour_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {

    <#T##SceneScreen()##EmptyView#>   // 대상: TIconButton(…).tourAnchor(.listen)
      .tTour(isPresented: <#$open#>, step: <#$step#>, steps: [
        .init(target: .listen, title: "대사 듣기", body: "누르면 지금 대사를 다시 들려줘요."),
        .init(target: .words, title: "단어장", body: "모르는 말을 모아 두는 곳이에요."),
        .init(title: "준비 끝", body: "이제 첫 장면을 시작해 볼까요?"),
      ]) { reason in _ = false }
  }
}
