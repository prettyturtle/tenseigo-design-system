import SwiftUI
import TenseigoUI

/// 메뉴 — 행동 · 하나 고르기 · 켜고 끄기 · 설명
struct MenuPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var last = ""
  @State private var sort = "new"
  @State private var reading = true
  @State private var meaning = false
  @State private var jaOnly = false
  @State private var shared = ""

  private var sorts: [TMenuEntry] {
    [.item(value: "new", label: "최신순"), .item(value: "old", label: "오래된순"), .item(value: "name", label: "이름순")]
  }

  private var sortLabel: String {
    ["new": "최신순", "old": "오래된순", "name": "이름순"][sort] ?? sort
  }

  private var shownLabels: String {
    let on = [(reading, "읽는 법"), (meaning, "뜻"), (jaOnly, "日本語だけ")].filter { $0.0 }.map { $0.1 }
    return on.isEmpty ? "없음" : on.joined(separator: " · ")
  }

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "행동", note: "고르면 닫히고 가볍게 진동합니다. 위험 항목은 빨간 글자이고, 이름에도 동작을 씁니다.") {
        TMenu(
          label: "더 보기",
          items: [
            .item(value: "replay", label: "다시 듣기", icon: .volume2),
            .item(value: "save", label: "단어장에 넣기", icon: .bookmarkPlus),
            .item(value: "share", label: "공유", icon: .share2, disabled: true),
            .separator,
            .item(value: "delete", label: "이 기록 지우기", icon: .trash2, danger: true),
          ],
          onSelect: { last = $0 },
          trigger: { toggle in TIconButton("더 보기", icon: .ellipsis, action: toggle) }
        )
        Text(last.isEmpty ? "아직 고르지 않았습니다." : "고른 항목: \(last)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "하나 고르기", note: "selectedValue 를 주면 고른 항목에 체크가 붙습니다.") {
        TMenu(label: "정렬", items: sorts, selectedValue: sort, onSelect: { sort = $0 }) { toggle in
          TButton("정렬", variant: .secondary, leadingIcon: .arrowDownUp, action: toggle)
        }
        Text("지금 정렬: \(sortLabel)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "켜고 끄기", note: "눌러도 메뉴가 닫히지 않습니다. 일본어 항목은 일본어로 읽어 줍니다.") {
        TMenu(label: "보기", items: [
          .toggle(value: "reading", label: "읽는 법", isOn: $reading),
          .toggle(value: "meaning", label: "뜻", isOn: $meaning),
          .separator,
          .toggle(value: "jaOnly", label: "日本語だけ", lang: "ja", isOn: $jaOnly),
        ]) { toggle in
          TButton("보기", variant: .secondary, leadingIcon: .eye, action: toggle)
        }
        Text("켜짐: \(shownLabels)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "한 줄 설명 · 휴대폰에서는 시트로", note: "항목 이름 아래에 한 줄 설명을 둡니다. presentation 을 auto 로 주면 휴대폰처럼 좁은 화면에서는 아래 시트로 엽니다.") {
        TMenu(label: "공유", presentation: .auto, items: [
          .item(value: "link", label: "링크 복사", icon: .link2, description: "받은 사람은 앱에서 이 장면을 열어요"),
          .item(value: "image", label: "그림으로 저장", icon: .imageDown, description: "대사와 인물을 한 장에 담아요"),
        ], onSelect: { shared = $0 }) { toggle in
          TButton("공유", variant: .secondary, leadingIcon: .share2, action: toggle)
        }
        Text(shared.isEmpty ? "아직 고르지 않았습니다." : "고른 항목: \(shared)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
    }
  }
}
