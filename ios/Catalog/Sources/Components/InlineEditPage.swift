import SwiftUI
import TenseigoUI

/// InlineEdit — 저장 성공 · 실패 · 밖에서 열고 닫기 · 라벨 보임 · 비활성
struct InlineEditPage: View {
  @State private var title = "편의점에서 계산하기"
  @State private var memo = "다음 주에 다시 볼 것"
  @State private var name = ""
  @State private var scene = "역에서 길 묻기"
  @State private var editing = false
  @State private var last = "없음"
  @State private var chat = "도쿄 여행 준비"
  @State private var renaming = false
  @Environment(\.tenseigo) private var ts

  struct Offline: Error {}

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "저장", note: "누르면 같은 자리에서 입력칸이 됩니다. 완료를 누르거나 칸 밖을 누르면 저장하고, 저장하는 동안 기다림 표시가 뜹니다.") {
        TInlineEdit("장면 제목", text: $title) { _ in try await Task.sleep(for: .seconds(1)) }
      }
      CatalogSection(title: "저장 실패", note: "실패하면 원래 값으로 돌아가고 오류 문구와 오류 진동이 납니다.") {
        TInlineEdit("메모", text: $memo) { _ in
          try await Task.sleep(for: .milliseconds(600))
          throw Offline()
        }
      }
      CatalogSection(title: "밖에서 열고 닫기", note: "「수정」으로 열면 칸에 포커스가 가고 글자 전체가 선택됩니다. 「닫기」는 저장하지 않고 닫으며 알리지 않습니다. 끝나면 이유(저장 · 취소 · 칸 밖)를 알려 줍니다.") {
        TInlineEdit("장면 이름", text: $scene, isEditing: $editing) { _ in
          try await Task.sleep(for: .seconds(1))
        } onEditingChange: { on, reason in
          last = "\(on ? "열림" : "닫힘") · \(reason)"
        }
        HStack(spacing: TenseigoSpace.s2) {
          TButton("수정", variant: .secondary) { editing = true }
          // 키보드 유지 구역 — 아니면 누를 때 키보드가 먼저 내려가며 blur 저장이 된다
          TButton("닫기", variant: .secondary) { editing = false }.tenseigoKeepsKeyboard()
        }
        Text("마지막 알림: \(last)").tenseigoText(ts.type.caption, family: .mono).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "메뉴에서 이름 수정", note: "「더 보기」의 「이름 수정」으로 그 줄이 입력칸이 됩니다. 휴대폰에서는 메뉴가 시트로 열리고, 시트가 내려가는 동안에도 편집이 닫히지 않습니다.") {
        Group {
          if renaming {
            TInlineEdit("대화 이름", text: $chat, isEditing: $renaming) { _ in
              try await Task.sleep(for: .seconds(1))
            }
          } else {
            TListItem(chat, trailingAction: {
              TMenu(label: "더 보기", presentation: .auto, items: [.item(value: "rename", label: "이름 수정", icon: TIcon.pencil)],
                onSelect: { _ in renaming = true },
                trigger: { toggle in TIconButton("\(chat) 더 보기", icon: TIcon.ellipsis) { toggle() } })
            })
          }
        }
      }
      CatalogSection(title: "라벨 보임 · 빈 값 · 비활성", note: "라벨을 눈에도 보일 수 있습니다. 값이 비면 안내 글이 보입니다.") {
        TInlineEdit("별명", text: $name, showLabel: true, maxLength: 12)
        TInlineEdit("장면 번호", text: .constant("S-0042")).disabled(true)
      }
    }
  }
}
