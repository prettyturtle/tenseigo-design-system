import AVFoundation
import SwiftUI
import TenseigoUI

/// 카탈로그 시연용 소리 — 음성 파일이 없는 대사를 기기 음성 합성(ja-JP)으로 읽는다. 웹 문서의 speech.ts 와 같은 역할이고, 부품 계약은 src 다.
/// 한 번에 하나만 읽는다 — 다른 줄을 누르면 앞 줄은 멈춤으로 돌아간다(웹 단어장 예제의 speech.stateOf)
@MainActor @Observable
final class CatalogSpeech {
  private(set) var key: String?
  private(set) var playing: TAudioButtonPlaying = .stopped
  private let synth = AVSpeechSynthesizer()
  @ObservationIgnored private var watch: Task<Void, Never>?

  /// 그 줄의 듣기 버튼에 줄 상태 — 누르면 읽고, 다 읽으면 멈춤으로 돌아온다. `key` 를 비우면 글이 key 다
  func binding(_ text: String, key: String? = nil, voice: String = "ja-JP") -> Binding<TAudioButtonPlaying> {
    let k = key ?? text
    return Binding(get: { self.key == k ? self.playing : .stopped }, set: { self.play(text, $0, key: k, voice: voice) })
  }

  /// `text` 는 `{漢字|かんじ}` 표기여도 된다 — 후리가나를 빼고 읽는다. `voice` 는 읽을 목소리의 언어(일본어가 아닌 표현이면 en-US 등)
  func play(_ text: String, _ p: TAudioButtonPlaying = .normal, key: String? = nil, voice: String = "ja-JP") {
    stop()
    guard p != .stopped else { return }
    self.key = key ?? text
    playing = p
    let u = AVSpeechUtterance(string: text.replacing(#/\{([^|}]*)\|[^}]*\}/#, with: { $0.1 }))
    u.voice = AVSpeechSynthesisVoice(language: voice)
    u.rate = AVSpeechUtteranceDefaultSpeechRate * (p == .slow ? Self.slowRate : Self.normalRate)
    synth.speak(u)
    // 끝 알림 대신 읽는 중인지 살핀다 — 음성이 없는 기기는 글 길이만큼 기다렸다 멈춤으로(웹 speech.ts 의 fallback)
    let fallback = (p == .slow ? Self.slowFallback : Self.normalFallback) + Double(text.count) * Self.perChar
    watch = Task { [weak self] in
      var waited = 0.0
      var spoke = false
      while !Task.isCancelled, let self {
        if self.synth.isSpeaking { spoke = true } else if spoke || waited >= fallback { break }
        try? await Task.sleep(for: .seconds(TenseigoDuration.fast))
        waited += TenseigoDuration.fast
      }
      guard !Task.isCancelled, let self else { return }
      self.key = nil
      self.playing = .stopped
    }
  }

  /// 페이지를 떠날 때 — 소리와 상태를 함께 멈춘다
  func stop() {
    watch?.cancel()
    watch = nil
    synth.stopSpeaking(at: .immediate)
    key = nil
    playing = .stopped
  }

  private static let normalRate: Float = 0.95 // tokens-only: 웹 speech.ts 보통 빠르기(rate 0.95)
  private static let slowRate: Float = 0.6 // tokens-only: 웹 speech.ts ゆっくり 빠르기(rate 0.6)
  private static let normalFallback: Double = 2.2 // tokens-only: 웹 speech.ts 음성이 없을 때 기다리는 기본 초
  private static let slowFallback: Double = 3.6 // tokens-only: 웹 speech.ts ゆっくり 일 때 기다리는 기본 초
  private static let perChar: Double = 0.06 // tokens-only: 웹 speech.ts 글자마다 더 기다리는 초
}

/// 카탈로그에 실은 견본 소리 — 「お疲れ様です」(웹 문서 site/public/audio 와 같은 파일)
enum CatalogAudio {
  static let otsukaresama = Bundle.main.url(forResource: "otsukaresama", withExtension: "mp3")
}
