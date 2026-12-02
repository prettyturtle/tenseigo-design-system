// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/CommentThread.page.tsx:133
struct DocSnippet_Data_Display_CommentThread_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TCommentThread(
      comments: <#comments#>,
      onLike: { id, liked in <#like(id, liked)#> },
      onReply: { _ = $0 },
      onMoreReplies: { (<#loadReplies($0)#>, $0).0 },
      onReport: { (<#report($0)#>, $0).0 },
      onDelete: { _ = $0 },
      replyTo: <#replyTo#>,
      replyComposer: { TChatComposer(text: <#$reply#>, label: "답글", sendLabel: "등록", lang: .ko, onSend: <#sendReply#>) },
      composer: { TChatComposer(text: <#$draft#>, label: "댓글", sendLabel: "등록", lang: .ko, onSend: <#sendComment#>) }
    )
  }
}
