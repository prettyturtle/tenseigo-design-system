import SwiftUI
import TenseigoUI

/// StickerBook — 받음 · 못 받음(실루엣 · 안내) · 계절 스티커 연도 도장 · 새 스티커 점
struct StickerBookPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var picked: String?
  @State private var got = false
  private let art = URL(string: "https://picsum.photos/seed/tenseigo-sticker/200/200")

  private var stickers: [TSticker] {
    [
      TSticker(id: "first-tame", name: "사쿠라와 처음 반말", art: art, earned: true),
      TSticker(id: "tanabata", name: "2027년 칠석", art: art, earned: true, year: 2027, season: .summer, isNew: true),
      TSticker(id: "week-1", name: "첫 주 개근", art: art, earned: got, hint: "7일 연속 등교하면 받아요", isNew: got),
      TSticker(id: "hanami", name: "2027년 꽃구경", art: art, earned: true, year: 2027, season: .spring),
      TSticker(id: "month-1", name: "한 달 개근", art: art, earned: false, hint: "30일 연속 등교하면 받아요"),
    ]
  }

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "스티커 수첩", note: "받은 스티커는 그림과 이름, 못 받은 스티커는 실루엣과 「？？？」 · 안내입니다. 계절 스티커는 모서리에 연도 도장이 붙습니다. 「받기」 를 누르면 실루엣 위로 그림이 나타나고 새 스티커 점이 붙습니다. 좁으면 3열, 넓으면 4 · 5열입니다.") {
        TStickerBook(stickers: stickers) { id in picked = stickers.first { $0.id == id }?.name }
        Text(picked.map { "고른 스티커: \($0)" } ?? "받은 스티커를 눌러 보세요").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
        TButton(got ? "첫 주 개근 스티커 돌려놓기" : "첫 주 개근 스티커 받기", variant: .secondary, size: .sm) { got.toggle() }
      }
    }
  }
}
