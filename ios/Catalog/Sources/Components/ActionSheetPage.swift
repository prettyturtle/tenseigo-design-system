import SwiftUI
import TenseigoUI

/// 행동 시트 — 아이콘 · 설명 · 위험 · 부모 틀 안
struct ActionSheetPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var open = false
  @State private var photo = false
  @State private var last = ""

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "행동 목록", note: "메뉴와 같은 줄을 늘어놓고 맨 아래에 떨어진 「취소」를 둡니다. 고르면 닫힙니다. 되돌리기 어려운 행동은 빨간 글자이고 이름에도 동작을 씁니다. 아이패드에서는 버튼 옆 팝오버로 뜨고 「취소」 줄이 없습니다.") {
        TButton("학습 기록 메뉴", variant: .secondary) { open = true }
          // 넓은 화면에서는 이 버튼에 붙는 팝오버로 뜬다
          .tActionSheet(isPresented: $open, label: "학습 기록 메뉴", title: "お疲れさまです", actions: [
            .item(value: "replay", label: "다시 듣기", icon: .volume2),
            .item(value: "save", label: "단어장에 넣기", icon: .bookmarkPlus, description: "복습 목록에서 다시 볼 수 있어요"),
            .item(value: "share", label: "공유", icon: .share2, disabled: true),
            .separator,
            .item(value: "delete", label: "이 기록 삭제", icon: .trash2, danger: true),
          ]) { last = $0 }
        Text(last.isEmpty ? "아직 고르지 않았습니다." : "고른 행동: \(last)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "부모 틀 안", note: "휴대폰 틀 미리보기처럼 이 칸 안에 띄웁니다.") {
        ZStack {
          RoundedRectangle(cornerRadius: TenseigoRadius.xl).fill(ts.colors.surface2)
          TButton("프로필 사진", variant: .secondary) { photo = true }
        }
        .frame(height: TenseigoSpace.s16 * 5)
        .tActionSheet(isPresented: $photo, contained: true, label: "프로필 사진", actions: [
          .item(value: "camera", label: "사진 찍기", icon: .camera),
          .item(value: "library", label: "앨범에서 고르기", icon: .images),
          .separator,
          .item(value: "remove", label: "사진 지우기", icon: .trash2, danger: true),
        ]) { last = $0 }
      }
    }
  }
}
