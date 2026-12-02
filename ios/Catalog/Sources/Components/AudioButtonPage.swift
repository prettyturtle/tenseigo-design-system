import SwiftUI
import TenseigoUI

/// AudioButton — 부모가 재생하는 상태 그리기 · 크기 · 받는 중 · 실패
struct AudioButtonPage: View {
  @State private var playing: TAudioButtonPlaying = .stopped
  @State private var buffering: TAudioButtonPlaying = .normal

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "재생 상태", note: "누르면 재생 · 멈춤, ゆっくり 는 천천히입니다. 재생 중엔 파형이 움직이고 천천히일 때 더 느립니다. 이 예시는 소리 없이 상태만 그립니다.") {
        TAudioButton(playing: $playing)
      }
      CatalogSection(title: "크기", note: "sm 32 · md 40 · lg 56 입니다.") {
        ForEach(TAudioButton.Size.allCases, id: \.self) { s in TAudioButton(playing: .constant(.stopped), size: s) }
      }
      CatalogSection(title: "받는 중 · 실패", note: "받는 중이면 기다림 고리가 뜨고, 소리를 불러오지 못하면 「다시 듣기」 모양으로 바뀝니다.") {
        TAudioButton(playing: $buffering, size: .md, loading: true)
        TAudioButton(src: URL(string: "https://example.invalid/missing.mp3"), size: .md, slow: false)
      }
    }
  }
}
