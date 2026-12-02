import SwiftUI
import TenseigoUI

/// 할 일 목록 — 체크 상자 · 읽기 전용 ✓ ○, 번호, 설명, 줄 끝 링크, 진행 요약
struct ChecklistPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var done: Set<String> = ["listen"]

  private var today: [TChecklistItem] {
    [
      TChecklistItem(id: "listen", label: "오늘의 장면 듣기", done: done.contains("listen")),
      TChecklistItem(id: "words", label: "새 단어 12개 외우기", description: "복습 카드로", done: done.contains("words")),
      TChecklistItem(id: "speak", label: "따라 말하기 녹음", done: done.contains("speak")),
      TChecklistItem(id: "locked", label: "선생님 피드백 보기", description: "녹음을 올리면 열려요", disabled: true),
    ]
  }

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "체크 상자", note: "사용자가 고르는 목록입니다. 끝낸 줄을 지우거나 순서를 바꾸지 않습니다. 제목 옆 「1/4」 와 진행 막대가 따라갑니다.") {
        TChecklist(title: "오늘의 할 일", showProgress: true, items: today) { id, on in
          if on { done.insert(id) } else { done.remove(id) }
        }
      }
      CatalogSection(title: "읽기 전용 · 번호", note: "시스템이 정한 상태는 ✓ · ○ 표시만 합니다. 번호 목록이면 끝내지 않은 줄은 ○ 안에 번호를 씁니다. 줄 끝 링크는 그 줄 이름을 함께 읽습니다.") {
        TChecklist(title: "배포 전 확인", ordered: true, showProgress: true, items: [
          TChecklistItem(id: "checks", label: "검사 통과", done: true),
          TChecklistItem(id: "voice", label: "모든 대사 음성 통과", description: "12개 중 11개 통과", href: URL(string: "https://example.com"), linkLabel: "음성 화면으로"),
          TChecklistItem(id: "release", label: "공개일 확인"),
        ])
      }
    }
  }
}
