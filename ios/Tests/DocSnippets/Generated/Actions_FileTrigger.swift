// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/actions/FileTrigger.page.tsx:45
struct DocSnippet_Actions_FileTrigger_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TButton("사진 선택", variant: .secondary, leadingIcon: TIcon.paperclip) { _ = true }
      .fileImporter(isPresented: <#$picking#>, allowedContentTypes: [.image], allowsMultipleSelection: true) { (<#upload($0)#>, $0).0 }
  }
}
