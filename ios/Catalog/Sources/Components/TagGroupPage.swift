import SwiftUI
import TenseigoUI

/// 태그 묶음 — 한 줄 · 두 줄, 좁은 폭에서 「+N」, 나머지 팝오버, 일본어 태그
struct TagGroupPage: View {
  @Environment(\.tenseigo) private var ts
  private let tags: [TTagItem] = [TTagItem("계절 이벤트", tone: .accent, icon: .sparkles), "문형", "경어", "배구부", "체육대회", "도서실", "매점"]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "한 줄", note: "다 들어가면 모두 보입니다. 넘치면 들어가는 만큼만 두고 나머지는 「+N」 하나로 줄입니다. 「+N」 을 누르면 나머지 태그를 팝오버로 보입니다.") {
        TTagGroup(tags: tags)
        TTagGroup(tags: ["문형", "경어"])
      }
      CatalogSection(title: "두 줄까지", note: "lines 를 주면 그 줄 수까지 보입니다.") {
        TTagGroup(tags: tags, lines: 2, size: .sm, variant: .outline)
          .frame(maxWidth: TenseigoSpace.s16 * 4)
      }
      CatalogSection(title: "좁은 폭", note: "묶음 폭이 바뀌면 다시 셉니다. 묶음보다 넓은 태그 하나는 말줄임으로 자릅니다.") {
        TTagGroup(tags: tags, size: .sm)
          .frame(maxWidth: TenseigoSpace.s16 * 3)
        TTagGroup(tags: ["아주 긴 이름의 태그는 묶음 폭에서 잘립니다", "문형"], size: .sm)
          .frame(maxWidth: TenseigoSpace.s16 * 3)
      }
      CatalogSection(title: "색과 일본어", note: "글자만 준 태그는 묶음의 색을 씁니다. 일본어 태그는 language: .ja 로 일본어 글꼴을 씁니다.") {
        TTagGroup(tags: [TTagItem("先輩に挨拶", language: .ja), TTagItem("部活", language: .ja), "3과", "듣기"], tone: .accent, label: "장면 태그")
      }
      CatalogSection(title: "큰 글자", note: "태그가 커지면 한 줄에 드는 수가 줄고 「+N」 이 늘어납니다.") {
        TTagGroup(tags: tags, lines: 2)
          .dynamicTypeSize(.accessibility1)
      }
    }
  }
}
