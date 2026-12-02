import SwiftUI

/// 어휘 하나 — 목록 줄(TWordEntry)과 낱말 팝오버(TWordPopover)가 같은 자료를 받는다
public struct TWordData: Identifiable, Sendable, Equatable {
  public let id: String
  /// 쓰는 글자 — `{今日|きょう}` 표기
  public let word: String
  /// 뜻(화면 언어)
  public let meaning: String
  /// 품사 글자(명사 · 동사 …) — 부르는 쪽이 화면 언어로
  public let pos: String?
  /// 발음 음성 주소
  public let audioSrc: URL?
  /// 처음 만난 장면 이름
  public let firstScene: String?

  /// `id` 를 주지 않으면 word 가 id 다
  public init(id: String? = nil, word: String, meaning: String, pos: String? = nil, audioSrc: URL? = nil, firstScene: String? = nil) {
    self.id = id ?? word
    self.word = word
    self.meaning = meaning
    self.pos = pos
    self.audioSrc = audioSrc
    self.firstScene = firstScene
  }
}

/// 단어장의 한 줄 — TList 안에 둔다. 앞에 글자(후리가나 + 발음 줄), 가운데 뜻과 처음 만난 장면, 뒤에 품사 태그와 발음 듣기.
/// 줄 자체는 누르지 않는다(안에 듣기 버튼이 있다). `playing` 을 주면 듣기 버튼이 그 상태를 그리고, 재생(AVSpeechSynthesizer 등)은 부르는 쪽이 한다
public struct TWordEntry<Badge: View, Footer: View>: View {
  private let data: TWordData
  private let pron: String?
  private let playing: Binding<TAudioButtonPlaying>?
  private let badge: Badge
  private let footer: Footer
  @Environment(\.tenseigo) private var ts

  /// `badge` 는 뒤 칸 맨 앞 작은 표시(예: 「새 어휘」 TBadge), `footer` 는 장면 아래 덧붙는 줄(팁 · 자라난 말)
  public init(_ data: TWordData, pron: String? = nil, playing: Binding<TAudioButtonPlaying>? = nil, @ViewBuilder badge: () -> Badge = { EmptyView() }, @ViewBuilder footer: () -> Footer = { EmptyView() }) {
    self.data = data
    self.pron = pron
    self.playing = playing
    self.badge = badge()
    self.footer = footer()
  }

  /// 자료를 낱낱이 넘길 때
  public init(word: String, meaning: String, pron: String? = nil, pos: String? = nil, audioSrc: URL? = nil, playing: Binding<TAudioButtonPlaying>? = nil, firstScene: String? = nil, @ViewBuilder badge: () -> Badge = { EmptyView() }, @ViewBuilder footer: () -> Footer = { EmptyView() }) {
    self.init(TWordData(word: word, meaning: meaning, pos: pos, audioSrc: audioSrc, firstScene: firstScene), pron: pron, playing: playing, badge: badge, footer: footer)
  }

  // 빈 칸은 넘기지 않는다 — TListItem 이 빈 설명 · 뒤 칸 몫의 간격을 두지 않게(웹은 있을 때만 넘김)
  private var hasDescription: Bool { data.firstScene != nil || Footer.self != EmptyView.self }
  private var hasTrailing: Bool { Badge.self != EmptyView.self || data.pos != nil || data.audioSrc != nil || playing != nil }

  @ViewBuilder public var body: some View {
    if hasTrailing {
      row {
        HStack(spacing: TenseigoSpace.s3) {
          badge
          if let pos = data.pos { TTag(pos, size: .sm) }
          WordAudio(data: data, playing: playing)
        }
      }
    } else {
      row { EmptyView() }
    }
  }

  @ViewBuilder
  private func row(@ViewBuilder trailing: () -> some View) -> some View {
    let leading = TRubyText(data.word, pron: pron).foregroundStyle(ts.colors.text)
    if hasDescription {
      TListItem(data.meaning) {
        VStack(alignment: .leading, spacing: 0) {
          if let scene = data.firstScene { Text(TenseigoMessages.fill(ts.messages.ui.wordFirstScene, ["scene": scene])) }
          footer
        }
      } leading: {
        leading
      } trailing: {
        trailing()
      }
    } else {
      TListItem(data.meaning, leading: { leading }, trailing: trailing)
    }
  }
}

/// 문장 속 낱말을 누르면 그 자리에 뜻이 열린다(TPopover). 내용은 TWordEntry 와 같은 자료 — 글자 · 품사 · 뜻 · 처음 만난 장면 · 발음 듣기.
/// 낱말은 점선 밑줄이 있는 글자 버튼이라 문장 흐름을 깨지 않는다
public struct TWordPopover<Label: View>: View {
  private let data: TWordData
  private let playing: Binding<TAudioButtonPlaying>?
  private let placement: TPopoverPlacement
  private let align: TPopoverAlign
  private let isPresented: Binding<Bool>?
  private let label: Label?
  @State private var own: Bool
  @Environment(\.tenseigo) private var ts

  /// `isPresented` 를 주면 열림을 부모가 가진다, 아니면 `defaultOpen` 으로 시작한다
  public init(_ data: TWordData, playing: Binding<TAudioButtonPlaying>? = nil, placement: TPopoverPlacement = .bottom, align: TPopoverAlign = .center, isPresented: Binding<Bool>? = nil, defaultOpen: Bool = false) where Label == EmptyView {
    self.init(data, playing, placement, align, isPresented, defaultOpen, nil)
  }

  /// 문장 속 낱말 모양을 직접 그릴 때(활용형 · 조사 붙은 꼴 등) — 기본은 `TRubyText(data.word)`
  public init(_ data: TWordData, playing: Binding<TAudioButtonPlaying>? = nil, placement: TPopoverPlacement = .bottom, align: TPopoverAlign = .center, isPresented: Binding<Bool>? = nil, defaultOpen: Bool = false, @ViewBuilder label: () -> Label) {
    self.init(data, playing, placement, align, isPresented, defaultOpen, label())
  }

  private init(_ data: TWordData, _ playing: Binding<TAudioButtonPlaying>?, _ placement: TPopoverPlacement, _ align: TPopoverAlign, _ isPresented: Binding<Bool>?, _ defaultOpen: Bool, _ label: Label?) {
    self.data = data
    self.playing = playing
    self.placement = placement
    self.align = align
    self.isPresented = isPresented
    self.label = label
    _own = State(initialValue: defaultOpen)
  }

  public var body: some View {
    let t = ts.messages.ui
    let plain = Ruby.plain(data.word)
    // hako-debt: TPopover 의 label 이 String 이라 패널 이름의 일본어를 한국어 음성으로 읽는다. TPopover 가 AttributedString 이름을 받으면 Ruby.spoken 으로
    TPopover(placement: placement, align: align, label: plain, isPresented: isPresented ?? $own) { _ in
      VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
        TRubyText(data.word).foregroundStyle(ts.colors.text)
        HStack(spacing: TenseigoSpace.s2) {
          Text(data.meaning).tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
          if let pos = data.pos { TTag(pos, size: .sm) }
        }
        if let scene = data.firstScene {
          Text(TenseigoMessages.fill(t.wordFirstScene, ["scene": scene])).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
        }
        WordAudio(data: data, playing: playing)
      }
    } trigger: { toggle in
      Button(action: toggle) {
        Group {
          if let label { label } else { TRubyText(data.word) }
        }
          .overlay(alignment: .bottom) {
            Line().stroke(ts.colors.textSubtle, style: StrokeStyle(lineWidth: 1, dash: [TenseigoSpace.s1 / 2]))
              .frame(height: 1)
          }
      }
      .buttonStyle(TPressStyle(shape: RoundedRectangle(cornerRadius: TenseigoRadius.sm)))
      .tenseigoFocusRing(cornerRadius: TenseigoRadius.sm)
      .accessibilityLabel(Text(Ruby.fill(t.wordShow, ja: "word", plain)))
    }
  }
}

private struct Line: Shape {
  func path(in rect: CGRect) -> Path {
    Path { p in
      p.move(to: CGPoint(x: rect.minX, y: rect.midY))
      p.addLine(to: CGPoint(x: rect.maxX, y: rect.midY))
    }
  }
}

/// 발음 듣기 — 음성 주소나 재생 상태 중 하나가 있을 때만
private struct WordAudio: View {
  let data: TWordData
  let playing: Binding<TAudioButtonPlaying>?
  @Environment(\.tenseigo) private var ts

  var body: some View {
    if data.audioSrc != nil || playing != nil {
      TAudioButton(src: data.audioSrc, playing: playing, size: .sm, slow: false, wave: false, label: TenseigoMessages.fill(ts.messages.ui.wordListen, ["word": Ruby.plain(data.word)]))
        .spokenLabel(Ruby.fill(ts.messages.ui.wordListen, ja: "word", Ruby.plain(data.word)))
    }
  }
}
