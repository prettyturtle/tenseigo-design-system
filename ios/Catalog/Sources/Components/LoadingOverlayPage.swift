import SwiftUI
import TenseigoUI

/// LoadingOverlay — 칸 덮개 · 늦게 보이기 · 화면 덮개
struct LoadingOverlayPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var saving = false
  @State private var fetching = false
  @State private var uploading = false

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "칸 덮개", note: "기다리는 동안 칸을 반투명 막으로 덮고 누를 수 없게 합니다. 막이 뜨면 화면 읽기가 「저장 중」을 알립니다.") {
        sample
          .tLoadingOverlay(saving, label: "저장 중")
        TButton(saving ? "끝내기" : "저장 시작", variant: .secondary, size: .sm) { saving.toggle() }
      }
      CatalogSection(title: "늦게 보이기", note: "0.4초 안에 끝나는 일에는 막이 깜빡이지 않습니다. 그동안에도 누름은 막습니다. 글이 없으면 「불러오는 중」으로 읽습니다.") {
        sample
          .tLoadingOverlay(fetching, delay: .milliseconds(400))
        TButton("불러오기", variant: .secondary, size: .sm) {
          fetching = true
          Task {
            try? await Task.sleep(for: .seconds(2))
            fetching = false
          }
        }
      }
      CatalogSection(title: "화면 덮개", note: "fullScreen 은 안전 영역까지 덮습니다. 앱 맨 위(화면 전체를 감싼 뷰)에 겁니다. 이 예시는 2초 뒤에 끝납니다.") {
        TButton("업로드 시작", variant: .secondary, size: .sm) {
          uploading = true
          Task {
            try? await Task.sleep(for: .seconds(2))
            uploading = false
          }
        }
      }
    }
    .tLoadingOverlay(uploading, label: "업로드 중", fullScreen: true)
  }

  private var sample: some View {
    VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
      Text("프로필").tenseigoText(ts.type.headline).foregroundStyle(ts.colors.text)
      Text("이름과 소개를 고치고 저장해요.").tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted)
      TButton("저장", size: .sm) {}
    }
    .padding(TenseigoSpace.s4)
    .frame(maxWidth: .infinity, alignment: .leading)
    .background(ts.colors.surface, in: RoundedRectangle(cornerRadius: TenseigoRadius.lg))
  }
}
