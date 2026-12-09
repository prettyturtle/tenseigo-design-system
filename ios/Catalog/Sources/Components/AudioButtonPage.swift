import SwiftUI
import TenseigoUI

/// AudioButton — 파일 재생 · 부모가 재생 · 크기 · 받는 중 · 실패
struct AudioButtonPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var file: TAudioButtonPlaying = .stopped
  @State private var speech = CatalogSpeech()
  @State private var slowNet: TAudioButtonPlaying = .stopped
  @State private var fetching = false

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "파일 재생", note: "src 를 주면 부품이 직접 재생합니다. お疲れ様です。를 들려주고, ゆっくり 는 같은 파일을 0.7배로 재생합니다. 끝나면 멈춤으로 돌아옵니다.") {
        TAudioButton(src: CatalogAudio.otsukaresama, playing: $file)
        Text(verbatim: "playing = .\(file)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "부모가 재생", note: "src 를 주지 않으면 부품은 playing 만 그립니다. 이 예시는 기기 음성 합성으로 읽고, 실제 앱은 음성 파일을 씁니다. 재생 중엔 파형이 움직이고 천천히일 때 더 느립니다.") {
        TAudioButton(playing: speech.binding("{一緒|いっしょ}に{帰|かえ}ろう！"), size: .md)
      }
      CatalogSection(title: "크기", note: "sm 32 · md 40 · lg 56 입니다.") {
        ForEach(TAudioButton.Size.allCases, id: \.self) { s in TAudioButton(src: CatalogAudio.otsukaresama, size: s) }
      }
      CatalogSection(title: "받는 중 · 실패", note: "누른 뒤 소리가 늦게 오면 기다림 고리가 뜨고, 소리를 불러오지 못하면 「다시 듣기」 모양으로 바뀝니다. 왼쪽은 받는 척 기다렸다 재생하고, 오른쪽은 일부러 없는 파일을 가리킵니다.") {
        HStack(spacing: TenseigoSpace.s6) {
          TAudioButton(playing: $slowNet, size: .md, slow: false, label: "느린 연결에서 듣기", loading: fetching)
          TAudioButton(src: URL(string: "https://example.invalid/missing.mp3"), size: .md, slow: false, label: "없는 파일 듣기")
        }
        // 시연 — 소리를 받는 척 기다렸다 재생하고, 조금 뒤 끝난다(웹 예제와 같은 흐름). 기다리는 중에 다시 누르면 취소
        .task(id: slowNet) {
          guard slowNet != .stopped else {
            fetching = false
            return
          }
          fetching = true
          try? await Task.sleep(for: .seconds(1.2))
          guard !Task.isCancelled else { return }
          fetching = false
          try? await Task.sleep(for: .seconds(2))
          guard !Task.isCancelled else { return }
          slowNet = .stopped
        }
      }
    }
    .onDisappear { speech.stop() }
  }
}
