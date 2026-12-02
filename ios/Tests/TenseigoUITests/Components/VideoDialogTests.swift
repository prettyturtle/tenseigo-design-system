import Foundation
import Testing
@testable import TenseigoUI

@Suite struct VideoDialogTests {
  @Test func readsWebVTTCues() {
    let vtt = """
      WEBVTT

      NOTE 메모는 버린다

      1
      00:00:01.000 --> 00:00:03.500 align:center
      <v 사쿠라>こんにちは</v>

      00:04.000 --> 00:06.000
      よろしくね
      두 번째 줄
      """
    let cues = TVideoDialog.parseVTT(vtt)
    #expect(cues == [
      VideoCue(start: 1, end: 3.5, text: "こんにちは"),
      VideoCue(start: 4, end: 6, text: "よろしくね\n두 번째 줄"),
    ])
    #expect(TVideoDialog.seconds("01:02:03.5") == 3723.5)
    #expect(TVideoDialog.seconds("x") == nil)
  }

  @Test func defaultTrackWinsElseFirst() {
    let a = TVideoDialog.Caption(src: URL(string: "https://a/ko.vtt")!, srcLang: "ko", label: "한국어")
    let b = TVideoDialog.Caption(src: URL(string: "https://a/ja.vtt")!, srcLang: "ja", label: "日本語", isDefault: true)
    #expect(TVideoDialog.track([a, b]) == b)
    #expect(TVideoDialog.track([a]) == a)
    #expect(TVideoDialog.track([]) == nil)
  }
}

@Suite struct VideoDialogSafety {
  /// 영상은 https · 앱 안 파일만, 자막은 https 만
  @Test func onlyAllowedSchemes() {
    #expect(TVideoDialog.playable(URL(string: "https://cdn.tenseigo.app/a.mp4")!))
    #expect(TVideoDialog.playable(URL(fileURLWithPath: "/tmp/a.mp4")))
    #expect(!TVideoDialog.playable(URL(string: "http://cdn.example/a.mp4")!))
    #expect(!TVideoDialog.playable(URL(string: "myapp://video")!))
    #expect(TVideoDialog.allowsCaption(URL(string: "https://cdn.tenseigo.app/ja.vtt")!))
    #expect(!TVideoDialog.allowsCaption(URL(fileURLWithPath: "/etc/passwd")))
    #expect(!TVideoDialog.allowsCaption(URL(string: "http://cdn.example/ja.vtt")!))
  }

  /// 자막은 볼 때부터 받는다 — 창을 열었거나 inline 재생을 눌렀을 때
  @Test func captionsLoadOnlyWhileWatching() {
    #expect(!TVideoDialog.watching(open: false, inline: false, playing: false))
    #expect(TVideoDialog.watching(open: true, inline: false, playing: false))
    #expect(!TVideoDialog.watching(open: false, inline: false, playing: true))
    #expect(TVideoDialog.watching(open: false, inline: true, playing: true))
  }
}
