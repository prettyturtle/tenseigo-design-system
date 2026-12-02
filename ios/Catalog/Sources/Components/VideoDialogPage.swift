import SwiftUI
import TenseigoUI

/// VideoDialog — 미리보기를 누르면 창 안에서 영상(저절로 재생 안 함), inline 은 그 자리에서 재생
struct VideoDialogPage: View {
  @Environment(\.tenseigo) private var ts
  // 공개 예제 영상 — 카탈로그에서만 쓰는 주소
  private let video = URL(string: "https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8")!
  private let poster = URL(string: "https://picsum.photos/seed/tenseigo/800/450")!
  // 문서 사이트의 예제 자막 — 자막을 고르는 길을 보이려는 것이라 영상 내용과는 맞지 않는다
  private let captions: [TVideoDialog.Caption] = [
    .init(src: URL(string: "https://prettyturtle.github.io/tenseigo-design-system/video/otsukaresama.ja.vtt")!, srcLang: "ja", label: "日本語", isDefault: true),
    .init(src: URL(string: "https://prettyturtle.github.io/tenseigo-design-system/video/otsukaresama.ko.vtt")!, srcLang: "ko", label: "한국어"),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "창에서 열기", note: "미리보기를 누르면 확인 창 안에서 영상이 열립니다. 저절로 재생하지 않고, 닫으면 영상이 멈춥니다.") {
        TVideoDialog(title: "사쿠라의 한마디", src: video, poster: poster, description: "봄 장면 미리보기")
      }
      CatalogSection(title: "그 자리에서 재생", note: "inline 이면 창을 열지 않고 미리보기 자리가 영상으로 바뀌어 재생합니다(누른 뒤에만).") {
        TVideoDialog(title: "사쿠라의 한마디", src: video, poster: poster, inline: true)
      }
      CatalogSection(title: "자막", note: "자막을 여러 개 넘기면 기본(isDefault) 자막을 영상 아래쪽에 겹쳐 보입니다. 자막 파일은 영상을 열 때 받아 옵니다.") {
        TVideoDialog(title: "사쿠라의 한마디", src: video, poster: poster, captions: captions)
      }
    }
  }
}
