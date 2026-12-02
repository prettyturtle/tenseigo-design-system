// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/Table.page.tsx:102
struct DocSnippet_Data_Display_Table_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TTable(caption: "동사 활용", columns: [
      TTableColumn("활용형"),
      TTableColumn("사용 대사 수", numeric: true),
    ]) {
      TTableRow(header: "ます형", cells: ["128"])
    }
  }
}
