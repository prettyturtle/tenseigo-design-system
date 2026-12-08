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
/// 줄 자체는 누르지 않는다(안에 듣기 버튼이 있다). `playing` 을 주면 듣기 버튼이 그 상태를 그리고, 재생(AVSpeechSynthesizer 등)은 부르는 쪽이 한다.
/// `lang` 이 일본어가 아니면(영어 구 · 문장 등) 앞 칸 없이 글 칸에 표시 · 품사, 표현, 뜻, 설명을 쌓고 뒤 칸에는 듣기만 둔다.
/// 일본어도 `layout: .stacked` 면 같은 쌓인 모양 — 후리가나 표현이 글 칸 맨 위에서 칸 폭으로 줄을 바꾼다
public struct TWordEntry<Badge: View, Footer: View>: View {
  private let data: TWordData
  private let pron: String?
  private let lang: String
  private let layout: TWordEntryLayout
  private let playing: Binding<TAudioButtonPlaying>?
  private let badge: Badge
  private let footer: Footer
  @Environment(\.tenseigo) private var ts

  /// `badge` 는 뒤 칸 맨 앞 작은 표시(예: 「새 어휘」 TBadge), `footer` 는 장면 아래 덧붙는 줄(팁 · 자라난 말).
  /// `lang` 은 표현의 언어(BCP 47, 예: "en") — "ja" 로 시작하거나 비면 일본어 모양. footer(예문)의 언어는 부르는 쪽이 단다.
  /// `layout` 은 일본어 표현을 놓는 자리 — 낱말과 문장을 섞은 목록이면 모든 줄에 `.stacked` 를 주어 뜻 칸 시작을 맞춘다. 일본어가 아니면 보지 않는다
  public init(_ data: TWordData, pron: String? = nil, lang: String = "ja", layout: TWordEntryLayout = .horizontal, playing: Binding<TAudioButtonPlaying>? = nil, @ViewBuilder badge: () -> Badge = { EmptyView() }, @ViewBuilder footer: () -> Footer = { EmptyView() }) {
    self.data = data
    self.pron = pron
    self.lang = lang
    self.layout = layout
    self.playing = playing
    self.badge = badge()
    self.footer = footer()
  }

  /// 자료를 낱낱이 넘길 때
  public init(word: String, meaning: String, pron: String? = nil, pos: String? = nil, lang: String = "ja", layout: TWordEntryLayout = .horizontal, audioSrc: URL? = nil, playing: Binding<TAudioButtonPlaying>? = nil, firstScene: String? = nil, @ViewBuilder badge: () -> Badge = { EmptyView() }, @ViewBuilder footer: () -> Footer = { EmptyView() }) {
    self.init(TWordData(word: word, meaning: meaning, pos: pos, audioSrc: audioSrc, firstScene: firstScene), pron: pron, lang: lang, layout: layout, playing: playing, badge: badge, footer: footer)
  }

  // 빈 칸은 넘기지 않는다 — TListItem 이 빈 설명 · 뒤 칸 몫의 간격을 두지 않게(웹은 있을 때만 넘김)
  private var hasDescription: Bool { data.firstScene != nil || Footer.self != EmptyView.self }
  private var hasAudio: Bool { data.audioSrc != nil || playing != nil }
  private var hasTrailing: Bool { Badge.self != EmptyView.self || data.pos != nil || hasAudio }
  private var japanese: Bool { WordEntryRules.isJapanese(lang) }

  @ViewBuilder public var body: some View {
    if WordEntryRules.isStacked(lang: lang, layout: layout) {
      // 쌓인 모양 — 뒤 칸에는 듣기만 남겨 좁은 폰에서도 글 칸 폭을 지킨다
      if hasAudio {
        stacked { WordAudio(data: data, playing: playing, ja: japanese) }
      } else {
        stacked { EmptyView() }
      }
    } else if hasTrailing {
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

  /// 쌓인 줄(일본어가 아닌 표현 · layout stacked) — 앞 칸 없이 제목 칸에 표시 · 품사 / 표현 / 발음 / 뜻을 쌓는다(웹 title)
  @ViewBuilder
  private func stacked(@ViewBuilder trailing: () -> some View) -> some View {
    let title = VStack(alignment: .leading, spacing: 0) {
      // 표시 · 품사 줄은 실제로 그릴 것이 있을 때만 — `if` 로 넘긴 표시는 형만 보면 늘 있는 것처럼 보인다(웹은 값으로 판단)
      Group(subviews: Group {
        badge
        if let pos = data.pos { TTag(pos, size: .sm) }
      }) { marks in
        if !marks.isEmpty {
          TFlowLayout(spacing: TenseigoSpace.s2) { marks }
            .padding(.bottom, TenseigoSpace.s1)
        }
      }
      if japanese {
        // 앞 칸과 달리 칸 폭에서 줄을 바꾸고, 바뀐 줄만큼 세로로 늘어난다
        TRubyText(data.word).foregroundStyle(ts.colors.text)
          .frame(maxWidth: .infinity, alignment: .leading)
          .fixedSize(horizontal: false, vertical: true)
      } else {
        // 후리가나 표기를 읽지 않고 글자 그대로 — 화면 읽기가 표현의 언어로 읽게 언어를 단다
        Text(WordEntryRules.expression(data.word, lang: lang)).tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
      }
      if let pron { Text(pron).tenseigoText(ts.type.pron).foregroundStyle(ts.colors.pron) }
      Text(data.meaning).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted)
    }
    if hasDescription {
      TListItem(data.meaning, description: {
        VStack(alignment: .leading, spacing: 0) {
          if let scene = data.firstScene { Text(TenseigoMessages.fill(ts.messages.ui.wordFirstScene, ["scene": scene])) }
          footer
        }
      }, trailing: trailing)
      .titleContent(title)
    } else {
      TListItem(data.meaning, trailing: trailing).titleContent(title)
    }
  }
}

/// TWordEntry 의 일본어 표현을 놓는 자리 — horizontal 은 앞 칸에 표현 폭 그대로, stacked 는 글 칸 맨 위에 쌓는다
public enum TWordEntryLayout: Sendable, CaseIterable {
  case horizontal, stacked
}

/// 화면과 테스트가 같이 쓰는 규칙
enum WordEntryRules {
  /// 일본어 모양인가 — "ja" 로 시작하는 태그(ja-JP · ja-Latn)와 빈 값(웹 /^ja(-|$)/i). Locale.identifier 꼴(ja_JP)도 일본어로 본다
  nonisolated static func isJapanese(_ lang: String) -> Bool {
    let l = lang.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
    return l.isEmpty || l == "ja" || l.hasPrefix("ja-") || l.hasPrefix("ja_")
  }

  /// 글에 달 언어 — 일본어면 "ja", 아니면 앞뒤 공백을 뗀 값(웹 isJaLang · wordLang.trim())
  nonisolated static func language(_ lang: String) -> String {
    isJapanese(lang) ? "ja" : lang.trimmingCharacters(in: .whitespacesAndNewlines)
  }

  /// 쌓인 모양인가 — 일본어가 아닌 표현은 layout 과 상관없이 늘 쌓는다
  nonisolated static func isStacked(lang: String, layout: TWordEntryLayout) -> Bool {
    !isJapanese(lang) || layout == .stacked
  }

  /// 듣기 버튼 이름의 낱말 — 일본어는 후리가나를 뺀 글자, 아니면 표기를 풀지 않고 그대로
  static func listenWord(_ word: String, ja: Bool) -> String {
    ja ? Ruby.plain(word) : word
  }

  /// 표현 글 — 표기를 풀지 않고, 화면 읽기가 그 언어로 읽게 언어를 단다
  nonisolated static func expression(_ word: String, lang: String) -> AttributedString {
    var out = AttributedString(word)
    out.languageIdentifier = lang
    return out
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
  /// 일본어가 아닌 표현은 표기를 풀지 않고, 이름 전체를 문서 언어로 읽는다(웹과 같다)
  var ja = true
  @Environment(\.tenseigo) private var ts

  var body: some View {
    if data.audioSrc != nil || playing != nil {
      let word = WordEntryRules.listenWord(data.word, ja: ja)
      let button = TAudioButton(src: data.audioSrc, playing: playing, size: .sm, slow: false, wave: false, label: TenseigoMessages.fill(ts.messages.ui.wordListen, ["word": word]))
      if ja {
        button.spokenLabel(Ruby.fill(ts.messages.ui.wordListen, ja: "word", word))
      } else {
        button
      }
    }
  }
}
