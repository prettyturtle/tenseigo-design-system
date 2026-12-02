import SwiftUI

/// 비어 있을 때 — 무엇이 비었는지, 왜 비었는지, 다음에 무엇을 하면 되는지를 한자리에서 말한다(「데이터 없음」 대신 「아직 모은 단어가 없어요」).
/// 동그라미 아이콘(또는 그림) · 제목 · 설명 · 다음 할 일 버튼. 움직임은 없다. 일을 끝낸 뒤의 결과는 TResult 를 쓴다.
public struct TEmptyState: View {
  /// md 는 화면 한가운데, sm 은 카드 · 목록 안의 작은 빈 칸
  public enum Size: Sendable, CaseIterable {
    case md, sm
  }

  /// 아이콘 동그라미 색 — accent 계절색(기본) · success 초록 · danger 빨강 · neutral 무채
  public enum Tone: Sendable, CaseIterable {
    case accent, success, danger, neutral
  }

  private let icon: TIcon?
  private let title: String
  private let description: String?
  private let size: Size
  private let tone: Tone
  private let headingLevel: Int?
  private let art: AnyView?
  private let action: AnyView?
  @Environment(\.tenseigo) private var ts

  /// `headingLevel`(1–4)을 주면 제목이 그 단계의 제목으로 읽힌다. 안 주면 일반 글
  public init(icon: TIcon? = nil, title: String, description: String? = nil, size: Size = .md, tone: Tone = .accent, headingLevel: Int? = nil) {
    self.init(icon: icon, title: title, description: description, size: size, tone: tone, headingLevel: headingLevel, art: nil, action: nil)
  }

  /// `action` 은 다음 할 일 버튼 1~2개(TButton)
  public init(icon: TIcon? = nil, title: String, description: String? = nil, size: Size = .md, tone: Tone = .accent, headingLevel: Int? = nil, @ViewBuilder action: () -> some View) {
    self.init(icon: icon, title: title, description: description, size: size, tone: tone, headingLevel: headingLevel, art: nil, action: AnyView(action()))
  }

  /// 아이콘 대신 그림 자리(도장 · 캐릭터)
  public init(title: String, description: String? = nil, size: Size = .md, headingLevel: Int? = nil, @ViewBuilder art: () -> some View) {
    self.init(icon: nil, title: title, description: description, size: size, tone: .accent, headingLevel: headingLevel, art: AnyView(art()), action: nil)
  }

  public init(title: String, description: String? = nil, size: Size = .md, headingLevel: Int? = nil, @ViewBuilder art: () -> some View, @ViewBuilder action: () -> some View) {
    self.init(icon: nil, title: title, description: description, size: size, tone: .accent, headingLevel: headingLevel, art: AnyView(art()), action: AnyView(action()))
  }

  init(icon: TIcon?, title: String, description: String?, size: Size, tone: Tone, headingLevel: Int?, art: AnyView?, action: AnyView?) {
    self.icon = icon
    self.title = title
    self.description = description
    self.size = size
    self.tone = tone
    self.headingLevel = headingLevel
    self.art = art
    self.action = action
  }

  public var body: some View {
    let sm = size == .sm
    VStack(spacing: sm ? TenseigoSpace.s2 : TenseigoSpace.s3) {
      Group {
        if let art {
          art
        } else if let icon {
          let (bg, fg) = Self.toneColors(tone, ts.colors)
          icon.size(sm ? .md : .lg)
            .foregroundStyle(fg)
            .frame(width: Self.circle(size), height: Self.circle(size))
            .background(bg, in: Circle())
        }
      }
      // 그림은 장식 — 같은 뜻을 제목이 말한다
      .accessibilityHidden(true)
      VStack(spacing: TenseigoSpace.s1) {
        Group {
          if sm { Text(title).tenseigoText(ts.type.label) } else { Text(title).tenseigoText(ts.type.headline) }
        }
        .foregroundStyle(ts.colors.text)
        .modifier(Heading(level: headingLevel))
        if let description {
          Group {
            if sm { Text(description).tenseigoText(ts.type.caption) } else { Text(description).tenseigoText(ts.type.label, weight: .regular) }
          }
          .foregroundStyle(ts.colors.textMuted)
        }
      }
      .multilineTextAlignment(.center)
      .fixedSize(horizontal: false, vertical: true)
      .padding(.top, sm ? TenseigoSpace.s1 : TenseigoSpace.s2)
      if let action {
        // 가운데 정렬, 폭이 모자라면 다음 줄로(웹 flex-wrap justify-center)
        TFlowLayout(spacing: TenseigoSpace.s2, alignment: .center) { action }
          .padding(.top, sm ? TenseigoSpace.s1 : TenseigoSpace.s3)
      }
    }
    .padding(.vertical, sm ? TenseigoSpace.s6 : TenseigoSpace.s10)
    .frame(maxWidth: Self.maxWidth)
    .frame(maxWidth: .infinity)
  }

  /// 폭 최대 — 웹 max-w-sm
  nonisolated static let maxWidth: CGFloat = 384 // tokens-only: 웹 EmptyState 의 max-w-sm(폭 토큰 없음)

  /// 동그라미 한 변 — md 64 · sm 48
  nonisolated static func circle(_ size: Size) -> CGFloat {
    size == .sm ? TenseigoSpace.s12 : TenseigoSpace.s16
  }

  /// 동그라미 바탕 · 아이콘 색
  nonisolated static func toneColors(_ tone: Tone, _ c: TenseigoColors) -> (Color, Color) {
    switch tone {
    case .accent: (c.accentSoft, c.accentStrong)
    case .success: (c.successSoft, c.success)
    case .danger: (c.dangerSoft, c.danger)
    case .neutral: (c.surface2, c.textMuted)
    }
  }

  /// 제목 단계 — 1–4 밖이면 단계 없는 제목
  nonisolated static func headingLevel(_ level: Int) -> AccessibilityHeadingLevel {
    switch level {
    case 1: .h1
    case 2: .h2
    case 3: .h3
    case 4: .h4
    default: .unspecified
    }
  }
}

/// 제목 단계를 주면 제목으로 읽힌다(모양은 그대로)
private struct Heading: ViewModifier {
  let level: Int?

  func body(content: Content) -> some View {
    if let level {
      content.accessibilityAddTraits(.isHeader).accessibilityHeading(TEmptyState.headingLevel(level))
    } else {
      content
    }
  }
}
