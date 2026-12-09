// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/navigation/BackToTop.page.tsx:28
struct DocSnippet_Navigation_BackToTop_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    ScrollViewReader { proxy in
      ScrollView { Color.clear.frame(height: 0).id("top"); <#T##content##EmptyView#> }
        .overlay(alignment: .bottomTrailing) {
          if <#showsBackToTop#> {
            TIconButton(ts.messages.ui.backToTop, icon: .arrowUp, variant: .outline) {
              withAnimation(ts.reduceMotion ? nil : ts.springs.gentle) { proxy.scrollTo("top", anchor: .top) }
            }
            .background(ts.colors.surfaceRaised, in: Circle())
            .shadow(color: .black.opacity(ts.elevation[1].opacity), radius: ts.elevation[1].blur / 2, y: ts.elevation[1].y)
            .padding(TenseigoSpace.s4)
            .transition(TRiseTransition(reduceMotion: ts.reduceMotion))
          }
        }
    }
  }
}
