import SwiftUI
import TenseigoUI

/// 화면 쌓기 — 시스템 NavigationStack. 앞으로 · 뒤로 · 가장자리 밀어 뒤로 가기를 시스템이 하고, 돌아오면 스크롤 자리와 입력이 그대로다
struct ScreenStackPage: View {
  var body: some View {
    CatalogScroll {
      CatalogSection(title: "앞으로 · 뒤로", note: "줄을 누르면 새 화면이 오른쪽에서 밀려오고, 뒤로 버튼이나 화면 왼쪽 가장자리를 밀면 돌아옵니다. 앱에서는 NavigationStack(path:) 의 경로 배열로 화면을 쌓습니다.") {
        TList(header: "1학기 시간표") {
          ForEach(["아침 조회", "국어", "점심시간", "부활동"], id: \.self) { scene in
            NavigationLink {
              SceneScreen(title: scene)
            } label: {
              TListItem(scene, description: "장면 보기", chevron: true)
            }
            .buttonStyle(.plain)
          }
        }
      }
    }
  }
}

private struct SceneScreen: View {
  let title: String
  @State private var done = false

  var body: some View {
    CatalogScroll {
      TScreenTop(upper: "장면", title: title, lower: "스위치를 켜고 한 단계 더 들어갔다 돌아와 보세요. 쌓인 화면은 바꾼 값과 스크롤 자리가 그대로입니다.", headingLevel: .h2, inset: false)
      TSwitch("다 봤어요", checked: $done)
      TList {
        NavigationLink {
          LineScreen(scene: title)
        } label: {
          TListItem("대사 보기", description: "한 단계 더 들어가기", chevron: true)
        }
        .buttonStyle(.plain)
      }
    }
    .navigationTitle(title)
  }
}

private struct LineScreen: View {
  let scene: String

  var body: some View {
    CatalogScroll {
      TScreenTop(upper: scene, title: "대사", lower: "뒤로 가면 앞 화면의 스위치가 켠 그대로 남아 있습니다.", headingLevel: .h2, inset: false)
    }
    .navigationTitle("대사")
  }
}
