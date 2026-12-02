import SwiftUI
import TenseigoUI

/// 도움말 물음표 — 제목 옆 · 패널 제목
struct HelpTipPage: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "제목 옆", note: "보이는 크기는 16 이라 줄 높이를 바꾸지 않고, 누르는 영역은 44 입니다. 열리면 물음표가 강조색이 됩니다.") {
        HStack(spacing: TenseigoSpace.s1) {
          Text("장면 편집기").tenseigoText(ts.type.title).foregroundStyle(ts.colors.text)
          THelpTip(label: "장면 편집기 도움말") {
            Text("장면의 대사와 문제를 고쳐요. 바꾼 내용은 자동으로 저장돼요.")
          }
        }
      }
      CatalogSection(title: "패널 제목", note: "패널 위에 굵은 한 줄을 둘 수 있습니다.") {
        HStack(spacing: TenseigoSpace.s1) {
          Text("순서").tenseigoText(ts.type.label).foregroundStyle(ts.colors.text)
          THelpTip(label: "순서 도움말", title: "순서") {
            Text("목록에서 이 장면이 놓일 자리예요. 예: 3 이면 세 번째.")
          }
        }
      }
    }
  }
}
