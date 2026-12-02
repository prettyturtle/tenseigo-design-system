import SwiftUI
import TenseigoUI

/// 아바타 묶음 — sm · md · lg 겹침, 모두 보임 · 「+N」 넘침, 그림 섞기
struct AvatarGroupPage: View {
  @Environment(\.tenseigo) private var ts
  private let cast = ["大地", "桜", "優", "健太", "田中", "Mina"].map { TAvatarGroupMember(name: $0) }

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "크기", note: "sm 은 8, md 는 12, lg 는 16 만큼 겹칩니다. 얼굴 사이는 면 색 고리로 끊습니다.") {
        ForEach(TAvatarGroup.Size.allCases, id: \.self) { s in
          TAvatarGroup(members: cast, size: s)
        }
      }
      CatalogSection(title: "모두 보임 · 넘침", note: "max 는 「+N」 까지 친 칸 수입니다. 넘치면 max-1 명과 「+N」 을 보입니다. 묶음은 그림 하나로 읽히고, 숨긴 사람까지 모두 읽어 줍니다.") {
        TAvatarGroup(members: Array(cast.prefix(3)))
        TAvatarGroup(members: cast, max: 4)
        TAvatarGroup(members: cast, max: 2)
      }
      CatalogSection(title: "이름과 그림", note: "label 은 읽어 주는 이름의 앞부분입니다(기본 「함께하는 사람」).") {
        HStack(spacing: TenseigoSpace.s3) {
          TAvatarGroup(
            members: [
              TAvatarGroupMember(name: "사쿠라", src: SamplePicture.face),
              TAvatarGroupMember(name: "大地"),
              TAvatarGroupMember(name: "Mina Kim", tone: .neutral),
            ],
            label: "출연"
          )
          Text("3과 · 先輩に挨拶").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
        }
      }
    }
  }
}
