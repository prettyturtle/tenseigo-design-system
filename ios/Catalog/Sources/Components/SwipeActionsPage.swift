import SwiftUI
import TenseigoUI

/// 밀어서 동작 — 시스템 List 의 .swipeActions 에 토큰 색을 입힌 조합. 같은 동작을 길게 누르기 메뉴(.contextMenu)에도 둔다
struct SwipeActionsPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var words = SwipeActionsPage.all
  @State private var pinned: Set<String> = []
  @State private var archived = 0
  @State private var current = "先輩"
  private static let all = [("先輩", "선배"), ("部活", "동아리 활동"), ("挨拶", "인사"), ("宿題", "숙제"), ("文化祭", "문화제")]

  var body: some View {
    List {
      Section {
        ForEach(words, id: \.0) { word, mean in
          // 고른 줄은 TListItem 이 줄 전체(밀면 함께 밀림)에 accentSoft 를 깔고 「선택됨」으로 읽힌다
          TListItem(word, description: mean, leading: { TIcon(pinned.contains(word) ? .pin : .bookOpen) }, selected: word == current) { current = word }
            .swipeActions(edge: .trailing, allowsFullSwipe: true) {
              Button("삭제", systemImage: "trash", role: .destructive) { remove(word) }
                .tint(ts.colors.danger)
              Button("보관", systemImage: "archivebox") { archive(word) }
                .tint(ts.colors.primary)
            }
            .swipeActions(edge: .leading) {
              Button(pinned.contains(word) ? "고정 풀기" : "고정", systemImage: "pin") { togglePin(word) }
                .tint(ts.colors.accentStrong)
            }
            .contextMenu {
              Button("삭제", systemImage: "trash", role: .destructive) { remove(word) }
              Button("보관", systemImage: "archivebox") { archive(word) }
              Button(pinned.contains(word) ? "고정 풀기" : "고정", systemImage: "pin") { togglePin(word) }
            }
        }
      } header: {
        // 보관 수는 꼬리말이 아니라 안내 아래에 — 한 줄짜리 꼬리말 칸은 접근성 검사가 「큰 글자 일부만 지원」으로 잘못 본다(글자는 커진다)
        VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
          Text("줄을 왼쪽으로 밀면 삭제 · 보관, 오른쪽으로 밀면 고정이 드러납니다. 끝까지 밀면 삭제합니다. 같은 동작을 길게 눌러 여는 메뉴와 VoiceOver 동작에도 둡니다. 줄을 누르면 그 줄을 고릅니다 — 고른 바탕이 줄 전체에 깔립니다.")
          Text("보관한 단어 \(archived)개")
          if words.count < Self.all.count {
            TButton("단어 되돌리기", variant: .ghost, size: .sm, leadingIcon: TIcon(.rotateCcw)) {
              words = Self.all
              // 보관한 단어도 목록으로 돌아오므로 보관 수를 비운다
              archived = 0
            }
          }
        }
        .tenseigoText(ts.type.caption)
        .foregroundStyle(ts.colors.textMuted)
        .textCase(nil)
      }
    }
    .listStyle(.plain)
    .scrollContentBackground(.hidden)
    .background(ts.colors.bg)
  }

  private func remove(_ word: String) {
    // 동작 줄이기면 줄이 밀려 올라가는 움직임 없이 바로
    withAnimation(ts.reduceMotion ? nil : ts.springs.snappy) { words.removeAll { $0.0 == word } }
  }

  private func archive(_ word: String) {
    archived += 1
    remove(word)
  }

  private func togglePin(_ word: String) {
    if pinned.contains(word) { pinned.remove(word) } else { pinned.insert(word) }
  }
}
