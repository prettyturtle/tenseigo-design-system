// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/AvatarGroup.page.tsx:26
struct DocSnippet_Data_Display_AvatarGroup_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TAvatarGroup(members: [TAvatarGroupMember(name: "大地"), TAvatarGroupMember(name: "桜"), TAvatarGroupMember(name: "優"), <#…#>], max: 4, label: "출연")
  }
}
