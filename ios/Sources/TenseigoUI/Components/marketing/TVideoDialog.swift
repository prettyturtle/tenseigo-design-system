import AVKit
import Observation
import SwiftUI
import os

/// 미리보기 그림 + 재생 표시를 누르면 확인 창(TDialog) 안에서 영상을 연다. 저절로 재생하지 않고, 닫으면 영상이 멈춘다.
/// `inline` 이면 창을 열지 않고 그 자리에서 영상으로 바뀌어 재생한다(누른 뒤에만). 자막(WebVTT)은 기본 트랙을 영상 위에 겹쳐 보인다.
/// 영상 · 자막 주소는 앱 저장소에 옮겨 둔 주소만 넘긴다 — 영상은 https · 앱 안 파일(file)만 재생하고, 자막은 https 만 · 1MB 까지 · 볼 때(창을 열거나 재생할 때)부터 받는다.
public struct TVideoDialog: View {
  /// 자막 트랙 — WebVTT 주소 · 언어 · 이름. `isDefault` 인 트랙(없으면 첫 트랙)을 보인다
  public struct Caption: Sendable, Equatable {
    public let src: URL
    public let srcLang: String
    public let label: String
    public let isDefault: Bool

    public init(src: URL, srcLang: String, label: String, isDefault: Bool = false) {
      self.src = src
      self.srcLang = srcLang
      self.label = label
      self.isDefault = isDefault
    }
  }

  private let title: String
  private let src: URL
  private let poster: URL
  private let captions: [Caption]
  private let description: String?
  private let ratio: CGFloat
  private let playLabel: String?
  private let inline: Bool
  private let onOpenChange: ((Bool) -> Void)?
  private let onError: (() -> Void)?
  @State private var open = false
  @State private var playing = false
  @State private var player = VideoBox()
  @AccessibilityFocusState private var videoFocused: Bool
  @Environment(\.tenseigo) private var ts

  /// `ratio` 는 미리보기 · 영상 비율(가로 ÷ 세로), `playLabel` 을 비우면 「{제목} 영상 재생」.
  /// `onError` 는 영상 주소를 받지 않을 때(https · file 이 아님) — 창은 빈 영상 칸으로 열리니 앱이 안내를 띄운다
  public init(
    title: String,
    src: URL,
    poster: URL,
    captions: [Caption] = [],
    description: String? = nil,
    ratio: CGFloat = 16.0 / 9,
    playLabel: String? = nil,
    inline: Bool = false,
    onOpenChange: ((Bool) -> Void)? = nil,
    onError: (() -> Void)? = nil
  ) {
    self.title = title
    self.src = src
    self.poster = poster
    self.captions = captions
    self.description = description
    self.ratio = ratio
    self.playLabel = playLabel
    self.inline = inline
    self.onOpenChange = onOpenChange
    self.onError = onError
  }

  private nonisolated static let log = Logger(subsystem: "TenseigoUI", category: "video")

  /// 자막 파일 크기 상한
  nonisolated static let captionLimit = 1024 * 1024 // tokens-only: 자막 파일 상한(1MB)

  /// 영상을 보는 중인가 — 창이 열렸거나, inline 으로 재생을 눌렀을 때
  nonisolated static func watching(open: Bool, inline: Bool, playing: Bool) -> Bool {
    open || (inline && playing)
  }

  /// 재생할 수 있는 영상 주소 — https · 앱 안 파일만
  nonisolated static func playable(_ url: URL) -> Bool {
    let scheme = url.scheme?.lowercased()
    return scheme == "https" || scheme == "file"
  }

  /// 받을 수 있는 자막 주소 — https 만
  nonisolated static func allowsCaption(_ url: URL) -> Bool {
    url.scheme?.lowercased() == "https"
  }

  /// 상한까지만 받는다 — 넘으면 버린다(nil)
  nonisolated static func download(_ url: URL, limit: Int) async -> Data? {
    guard let (bytes, _) = try? await URLSession.shared.bytes(from: url) else { return nil }
    var data = Data()
    do {
      for try await b in bytes {
        data.append(b)
        if data.count > limit { return nil }
      }
    } catch { return nil }
    return data
  }

  /// 보일 자막 트랙 — 기본으로 표시한 것, 없으면 첫 트랙
  nonisolated static func track(_ captions: [Caption]) -> Caption? {
    captions.first(where: \.isDefault) ?? captions.first
  }

  public var body: some View {
    let ui = ts.messages.ui
    Group {
      if inline && playing {
        video.clipShape(RoundedRectangle(cornerRadius: TenseigoRadius.lg))
      } else {
        TImage(src: poster.absoluteString, alt: title, ratio: .fixed(Double(ratio)), radius: .lg, pressLabel: playLabel ?? TenseigoMessages.fill(ui.videoPlay, ["title": title])) {
          if inline {
            playing = true
            player.play(src)
            // 웹 inline 도 열림으로 알린다
            onOpenChange?(true)
          } else {
            open = true
          }
        }
        .overlay { playMark }
      }
    }
    .tDialog(
      isPresented: $open,
      variant: .alert,
      title: title,
      description: description,
      // 웹과 같은 주 버튼 모양 — 값과 상관없이 닫힌다
      actions: [TDialogAction(value: "close", label: ui.close, role: .confirm)],
      onRequestClose: { _ in open = false }
    ) {
      video.clipShape(RoundedRectangle(cornerRadius: TenseigoRadius.md))
    }
    .onChange(of: open) { _, now in
      // 창을 열면 영상을 준비만 하고(재생은 사람이 누를 때), 닫으면 멈춘다
      if now { player.load(src) } else { player.pause() }
      onOpenChange?(now)
    }
    .onChange(of: playing) { _, now in
      // 웹 inline 의 video.focus() — 바뀐 자리의 영상으로 읽기 프로그램을 옮긴다
      if now { videoFocused = true }
    }
    .onDisappear { player.pause() }
    .onChange(of: player.rejections) { _, _ in onError?() }
    // 자막은 볼 때부터 — 화면에 놓이기만 해도 받지 않게
    .task(id: CaptionLoad(src: Self.track(captions)?.src, active: Self.watching(open: open, inline: inline, playing: playing))) {
      guard Self.watching(open: open, inline: inline, playing: playing), let track = Self.track(captions) else { return }
      // 창을 닫았다 열어도 같은 트랙은 다시 받지 않는다
      guard player.cuesSrc != track.src else { return }
      // 자막 없이 재생되면 말이 있는 영상은 접근성 결함이다 — 조용히 넘기지 않고 남긴다
      guard Self.allowsCaption(track.src) else {
        Self.log.error("자막 주소를 받지 않음(https 만) \(track.src.absoluteString, privacy: .public)")
        return
      }
      guard let data = await Self.download(track.src, limit: Self.captionLimit) else {
        if !Task.isCancelled { Self.log.error("자막을 받지 못함(실패 또는 1MB 넘음) \(track.src.absoluteString, privacy: .public)") }
        return
      }
      player.cues = TVideoDialog.parseVTT(String(decoding: data, as: UTF8.self))
      player.cuesSrc = track.src
    }
  }

  private var playMark: some View {
    let shadow = ts.elevation[1]
    return TIcon(.play, size: .lg)
      .foregroundStyle(ts.colors.text)
      .frame(width: TenseigoSpace.s16, height: TenseigoSpace.s16)
      .background(ts.colors.surfaceRaised, in: Circle())
      .shadow(color: .black.opacity(shadow.opacity), radius: shadow.blur / 2, y: shadow.y)
      .allowsHitTesting(false)
      .accessibilityHidden(true)
  }

  private var video: some View {
    VideoPlayer(player: player.player) {
      // 기본 자막 — 영상 아래쪽 가운데
      if let cue = player.cue {
        VStack {
          Spacer()
          Text(cue)
            .tenseigoText(ts.type.label)
            // 글자색 · 바탕색을 뒤집어 어떤 장면 위에서도 대비가 맞게
            .foregroundStyle(ts.colors.bg)
            .multilineTextAlignment(.center)
            .padding(.horizontal, TenseigoSpace.s2)
            .background(ts.colors.text, in: RoundedRectangle(cornerRadius: TenseigoRadius.sm))
            .padding(.bottom, TenseigoSpace.s10)
        }
        .allowsHitTesting(false)
      }
    }
    .aspectRatio(ratio, contentMode: .fit)
    .background(ts.colors.surface2)
    .accessibilityLabel(title)
    .accessibilityFocused($videoFocused)
  }

  /// WebVTT 자막 읽기 — 시작 · 끝(초)과 글. 머리 · 메모 · 꾸밈 태그는 버린다
  nonisolated static func parseVTT(_ text: String) -> [VideoCue] {
    var cues: [VideoCue] = []
    let blocks = text.replacingOccurrences(of: "\r\n", with: "\n").components(separatedBy: "\n\n")
    for block in blocks {
      let lines = block.split(separator: "\n", omittingEmptySubsequences: true).map(String.init)
      guard let timing = lines.firstIndex(where: { $0.contains("-->") }) else { continue }
      let parts = lines[timing].components(separatedBy: "-->")
      guard parts.count == 2, let start = seconds(parts[0]), let end = seconds(parts[1].split(separator: " ").first.map(String.init) ?? parts[1]) else { continue }
      let body = lines[(timing + 1)...].joined(separator: "\n").replacing(#/<[^>]+>/#, with: "")
      if !body.isEmpty { cues.append(VideoCue(start: start, end: end, text: body)) }
    }
    return cues
  }

  /// "01:02.500" · "00:01:02.500" → 62.5
  nonisolated static func seconds(_ s: String) -> Double? {
    let fields = s.trimmingCharacters(in: .whitespaces).split(separator: ":").map { Double($0) }
    guard !fields.isEmpty, fields.allSatisfy({ $0 != nil }) else { return nil }
    return fields.compactMap(\.self).reduce(0) { $0 * 60 + $1 }
  }
}

/// 자막 한 조각
struct VideoCue: Equatable, Sendable {
  let start: Double
  let end: Double
  let text: String
}

/// 재생기와 지금 자막 — 영상이 쓰일 때만 만든다
@MainActor @Observable
final class VideoBox {
  private(set) var player: AVPlayer?
  var cues: [VideoCue] = []
  /// cues 를 받아 온 자막 주소
  @ObservationIgnored var cuesSrc: URL?
  /// 받지 않는 영상 주소를 넘겨받은 횟수 — 부품은 이 값의 바뀜으로 onError 를 부른다
  private(set) var rejections = 0
  private(set) var time: Double = 0
  @ObservationIgnored private var observer: Any?
  @ObservationIgnored private var loaded: URL?

  var cue: String? { cues.first { time >= $0.start && time < $0.end }?.text }

  func load(_ url: URL) {
    guard loaded != url else { return }
    // 받지 않는 주소(http · 앱 전용 주소 등)는 재생기를 만들지 않고 알린다 — 조용히 빈 칸만 보이지 않게
    guard TVideoDialog.playable(url) else {
      VideoBox.log.error("영상 주소를 받지 않음(https · file 만) \(url.absoluteString, privacy: .public)")
      rejections += 1
      return
    }
    loaded = url
    // 앞 재생기의 시간 관찰자를 풀고 바꾼다 — 그대로 두면 옛 재생기가 계속 불린다
    if let observer { self.player?.removeTimeObserver(observer) }
    let player = AVPlayer(url: url)
    observer = player.addPeriodicTimeObserver(forInterval: CMTime(seconds: TenseigoDuration.base, preferredTimescale: 600), queue: .main) { [weak self] t in
      MainActor.assumeIsolated { self?.time = t.seconds }
    }
    self.player = player
  }

  func play(_ url: URL) {
    load(url)
    player?.play()
  }

  func pause() { player?.pause() }

  private static let log = Logger(subsystem: "TenseigoUI", category: "video")
}

/// 자막을 다시 받을 때 — 트랙이 바뀌거나 보기 시작했을 때
private struct CaptionLoad: Equatable {
  let src: URL?
  let active: Bool
}
