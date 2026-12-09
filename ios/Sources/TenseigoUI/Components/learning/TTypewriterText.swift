import SwiftUI

/// 비주얼 노벨처럼 한 글자씩 나타나는 대사 — 후리가나 낱말은 통째로 한 칸. 숨긴 글자도 자리를 잡아 두어 줄바꿈 · 높이가 처음부터 끝까지 같다.
/// 누르면 끝까지, 동작 줄이기면 바로 전부. 화면 읽기는 처음부터 전부를 한 번 읽는다(한 글자씩 알리지 않는다). 시각은 TimelineView 가 넘긴다.
public struct TTypewriterText: View {
  /// 기본 속도(초당 칸) — 한 칸에 motion.duration.instant
  public nonisolated static var defaultSpeed: Double { 1 / TenseigoDuration.instant }

  private let segments: [Ruby.Segment]
  private let lang: TenseigoLanguage
  private let style: TenseigoTextStyle?
  private let speed: Double
  private let animate: Bool
  private let finished: Bool
  private let showReading: Bool
  private let onDone: (() -> Void)?
  @State private var start: Date?
  @State private var doneFor: String?
  @Environment(\.tenseigo) private var ts

  /// `source` 는 `{漢字|かんじ}` 표기. `lang` 은 글의 언어(일본어 대사 · 한국어 해설 — `.ko` 면 `{}` 표기를 풀지 않고 글 그대로), `speed` 는 초당 칸 수,
  /// `finished` 를 주면 바로 끝까지(부모의 「다음」 버튼이 첫 누름에 대사를 다 보이게 할 때). `onDone` 은 다 보였을 때 한 번(글이 바뀌면 다시 한 번)
  public init(_ source: String, lang: TenseigoLanguage = .ja, style: TenseigoTextStyle? = nil, speed: Double = TTypewriterText.defaultSpeed, animate: Bool = true, finished: Bool = false, showReading: Bool = true, onDone: (() -> Void)? = nil) {
    segments = lang == .ja ? Ruby.parse(source) : [Ruby.Segment(text: source)]
    self.lang = lang
    self.style = style
    self.speed = speed > 0 ? speed : TTypewriterText.defaultSpeed
    self.animate = animate
    self.finished = finished
    self.showReading = showReading
    self.onDone = onDone
  }

  private var key: String { segments.map { s in s.reading.map { "{\(s.text)|\($0)}" } ?? s.text }.joined() }
  private var total: Int { Ruby.units(segments) }
  private var running: Bool { animate && !ts.reduceMotion && !finished && doneFor != key && start != nil }

  public var body: some View {
    let resolved = style ?? (lang == .ja ? ts.type.jaLine : ts.type.body)
    let family: TenseigoFontFamily = lang == .ja ? .jp : .sans
    Group {
      if running, let start {
        // 칸은 1/speed 초마다 하나씩 늘 뿐이라 그보다 자주 다시 짜지 않는다
        TimelineView(.animation(minimumInterval: 1 / speed)) { context in
          let n = Self.shown(since: start, now: context.date, speed: speed)
          RubyLine(segments: segments, style: resolved, family: family, showReading: showReading, spoken: nil, revealed: n)
            .onChange(of: n >= total, initial: true) { _, over in if over { finish() } }
        }
      } else {
        // 시작 전(첫 그림)에는 비워 둔다 — 전부가 한 번 번쩍이지 않게
        let waiting = animate && !ts.reduceMotion && !finished && doneFor != key && total > 0
        RubyLine(segments: segments, style: resolved, family: family, showReading: showReading, spoken: nil, revealed: waiting ? 0 : nil)
      }
    }
    .contentShape(Rectangle())
    // 쓰는 중에만 누름을 받는다 — 다 쓴 뒤의 누름은 부모(「눌러서 다음」)에게 간다
    .gesture(running ? TapGesture().onEnded { finish() } : nil)
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(lang == .ja ? Text(TRubyText.japanese(segments.map(\.text).joined())) : Text(segments.map(\.text).joined()))
    .accessibilityAction { if running { finish() } }
    // 화면이 뜬 뒤(또는 글이 바뀔 때) 시작 시각을 정한다 — 그리는 중에는 시계를 읽지 않는다
    .onAppear { begin() }
    .onChange(of: key) { begin() }
    .onChange(of: finished) { _, now in if now { finish() } }
  }

  private func begin() {
    guard doneFor != key else { return }
    if !animate || ts.reduceMotion || finished || total == 0 {
      finish()
    } else {
      start = .now
    }
  }

  private func finish() {
    guard doneFor != key else { return }
    doneFor = key
    onDone?()
  }

  /// 시작에서 지난 시간만큼 보일 칸 수
  nonisolated static func shown(since start: Date, now: Date, speed: Double) -> Int {
    Swift.max(0, Int((now.timeIntervalSince(start) * speed).rounded(.down)))
  }
}
