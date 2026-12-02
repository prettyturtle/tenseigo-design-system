import SwiftUI
import TenseigoUI

/// 더 불러오기 — auto(끝이 보이면) · manual(「더 보기」 버튼), 불러오는 중 · 실패 · 끝
struct LoadMorePage: View {
  @Environment(\.tenseigo) private var ts
  @State private var manualItems = 3
  @State private var manualStatus: TLoadMore.Status = .idle
  @State private var autoItems = 6
  @State private var autoStatus: TLoadMore.Status = .idle
  @State private var failedOnce = false

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "상태", note: "같은 자리에서 불러오는 중 · 실패 · 끝을 보입니다. 상태와 새로 들어온 개수는 VoiceOver 로 조용히 읽어 줍니다.") {
        VStack(spacing: 0) {
          TLoadMore(status: .loading) {}
          TLoadMore(mode: .manual, status: .loading) {}
          TLoadMore(status: .error) {}
          TLoadMore(status: .end) {}
        }
      }
      CatalogSection(title: "manual — 「더 보기」 버튼", note: "목록 아래에 꼭 닿아야 하는 것이 있으면 버튼으로 부릅니다. 불러오는 동안 같은 버튼이 로딩으로 바뀌어 너비가 그대로입니다.") {
        TList(variant: .plain) {
          ForEach(0..<manualItems, id: \.self) { i in TListItem("공지 \(i + 1)", description: "학교 소식") }
        }
        TLoadMore(mode: .manual, status: manualStatus, count: manualItems) {
          manualStatus = .loading
          try? await Task.sleep(for: .seconds(TenseigoDuration.deliberate))
          manualItems += 3
          manualStatus = manualItems >= 9 ? .end : .idle
        }
      }
      CatalogSection(title: "auto — 끝이 보이면", note: "목록 끝이 화면에 들어오면 다음 묶음을 부릅니다. 이 예시는 두 번째에 한 번 실패하고, 실패한 뒤에는 저절로 다시 부르지 않아 「다시 시도」를 눌러야 합니다. 30개를 받으면 끝입니다.") {
        LazyVStack(spacing: 0) {
          ForEach(0..<autoItems, id: \.self) { i in
            TListItem("단어 \(i + 1)", description: "자동으로 불러온 줄")
          }
          TLoadMore(status: autoStatus, count: autoItems) {
            autoStatus = .loading
            try? await Task.sleep(for: .seconds(TenseigoDuration.deliberate))
            if autoItems >= 12 && !failedOnce {
              failedOnce = true
              autoStatus = .error
              return
            }
            autoItems += 6
            autoStatus = autoItems >= 30 ? .end : .idle
          }
        }
      }
    }
  }
}
