// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/overlays/Sheet.page.tsx:289
struct DocSnippet_Overlays_Sheet_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 화면 뷰에 붙이는 수식어
    EmptyView()
    .tSheet(
      isPresented: <#$open#>,
      title: "듣기 설정",
      description: "대사 음성의 빠르기를 고르세요.",
      showClose: true,
      onRequestClose: { reason in _ = false },   // .handle · .drag · .close · .outside · .escape
      footer: { TButton("저장", size: .lg, block: true) { <#save()#> } }
    ) { <#T##…##EmptyView#> }
  }
}

// site/src/pages/overlays/Sheet.page.tsx:325
struct DocSnippet_Overlays_Sheet_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    ZStack { <#T##…##EmptyView#> }
    .tSheet(isPresented: <#$open#>, contained: true, dismissible: false, label: "채점 결과",
      onRequestClose: { _ in _ = false },
      footer: { TButton("계속", size: .lg, block: true) { <#next()#> } }) { <#T##…##EmptyView#> }
  }
}

// site/src/pages/overlays/Sheet.page.tsx:352
struct DocSnippet_Overlays_Sheet_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 앱은 아래 시트만 씁니다 — side=right 는 웹 넓은 화면(백오피스)용
    // iPad 에서 필요하면 .inspector(isPresented: $open) { <#T##…##EmptyView#> }
  }
}

// site/src/pages/overlays/Sheet.page.tsx:366
struct DocSnippet_Overlays_Sheet_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 앱은 아래 시트만 씁니다 — side=left 는 웹 넓은 화면(문서 사이트)용
    // iPad 에서 필요하면 NavigationSplitView 의 사이드바
  }
}

// site/src/pages/overlays/Sheet.page.tsx:388
struct DocSnippet_Overlays_Sheet_5: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    EmptyView()
    .tSheet(isPresented: <#$open#>, title: "오늘 배운 어휘",
      snapPoints: [.half, .full], snapIndex: <#$index#>,   // presentationDetents([.medium, .large], selection:)
      onRequestClose: { _ in _ = false }) { <#T##…##EmptyView#> }
  }
}
