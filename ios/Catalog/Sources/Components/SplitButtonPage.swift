import SwiftUI
import TenseigoUI

/// SplitButton — 주요 · 보조 · 위험, 크기, 로딩 · 비활성
struct SplitButtonPage: View {
  @State private var last = "없음"
  @State private var saving = false

  private var items: [TMenuEntry] {
    [
      .item(value: "draft", label: "임시 저장", icon: TIcon(.fileText)),
      .item(value: "copy", label: "사본으로 저장", icon: TIcon(.copy)),
      .separator,
      .item(value: "discard", label: "저장하지 않고 닫기", danger: true),
    ]
  }

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "기본", note: "주요 버튼은 바로 저장하고, 화살표를 누르면 다른 저장 방법이 열립니다. 채운 버튼은 1pt 틈으로 나눕니다.") {
        TSplitButton("저장", menuLabel: "저장 방법", items: items, onSelect: { last = $0 }, action: { last = "save" })
        TokenLabel(name: "마지막 동작", value: last)
      }
      CatalogSection(title: "종류", note: "보조 버튼은 테두리를 한 줄로 겹칩니다. 투명 버튼은 바탕 없이 글자만 둡니다.") {
        TSplitButton("보내기", variant: .secondary, menuLabel: "보내기 방법", items: items, onSelect: { last = $0 }, action: { last = "send" })
        TSplitButton("삭제", variant: .danger, menuLabel: "삭제 방법", items: items, onSelect: { last = $0 }, action: { last = "delete" })
        TSplitButton("공유", variant: .ghost, menuLabel: "공유 방법", items: items, onSelect: { last = $0 }, action: { last = "share" })
        TokenLabel(name: "마지막 동작", value: last)
      }
      CatalogSection(title: "크기", note: "sm · md · lg 입니다.") {
        ForEach(TButton.Size.allCases, id: \.self) { size in
          TSplitButton("저장", size: size, menuLabel: "저장 방법", items: items, onSelect: { last = $0 }, action: { last = "save (\(size))" })
        }
        TokenLabel(name: "마지막 동작", value: last)
      }
      CatalogSection(title: "로딩 · 비활성", note: "첫 버튼을 눌러 보세요. 로딩 중에는 주요 버튼에 기다림 표시가 뜨고 화살표는 메뉴를 열지 않습니다. 이 예시는 2초 뒤에 끝납니다. 둘째는 화살표만 막고(menuDisabled), 셋째는 둘 다 막습니다.") {
        TSplitButton("저장", loading: saving, menuLabel: "저장 방법", items: items, onSelect: { last = $0 }, action: {
          saving = true
          Task {
            try? await Task.sleep(for: .seconds(2))
            saving = false
          }
        })
        TSplitButton("저장", menuLabel: "저장 방법", menuDisabled: true, items: items, onSelect: { _ in }, action: { last = "save (menuDisabled)" })
        TSplitButton("저장", menuLabel: "저장 방법", items: items, onSelect: { _ in }, action: {}).disabled(true)
        TokenLabel(name: "마지막 동작", value: last)
      }
    }
  }
}
