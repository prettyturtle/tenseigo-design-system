import SwiftUI
import TenseigoUI

/// 기초 페이지 — 토큰을 지금 고른 모드(밝기 · 계절 · 화면 종류)로 그려 보인다. 값은 모두 Tokens.swift 에서 읽는다
struct FoundationPage: View {
  let foundation: FoundationTopic

  var body: some View {
    Group {
      switch foundation {
      case .color: ColorPage()
      case .typography: TypographyPage()
      case .spacing: SpacingPage()
      case .radius: RadiusPage()
      case .elevation: ElevationPage()
      case .motion: MotionPage()
      case .icons: IconsPage()
      case .seasons: SeasonsPage()
      }
    }
    .navigationTitle(foundation.title)
  }
}

// MARK: - 공통 틀 (부품 페이지도 같이 쓴다)

/// 한 페이지 — 세로로 쌓은 칸들
struct CatalogScroll<Content: View>: View {
  @ViewBuilder let content: Content
  var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: TenseigoSpace.s6) { content }
        .padding(TenseigoSpace.s4)
        .frame(maxWidth: .infinity, alignment: .leading)
        .catalogColumn()
    }
    // UI 테스트가 칸 가장자리를 잰다(아이패드 나눈 화면에서는 창 가장자리와 다르다)
    .accessibilityIdentifier("catalog.scroll")
  }
}

/// 넓은 폭(아이패드 · 맥의 오른쪽 칸)에서 본문을 읽기 좋은 폭(breakpoint.md)의 가운데 열에 가둔다 — 문서 사이트 본문 열(mx-auto max-w)과 같은 자리.
/// 좁은 폭은 그대로. 스크롤 뷰 안 내용에 건다(스크롤 뷰 자체에 걸면 열 밖에서 굴러가지 않는다)
struct CatalogColumn: ViewModifier {
  @Environment(\.horizontalSizeClass) private var sizeClass

  func body(content: Content) -> some View {
    // 분기 대신 값만 바꾼다 — 크기 등급이 바뀌어도 내용의 정체성(상태)이 그대로
    let regular = sizeClass == .regular
    content
      .frame(maxWidth: regular ? TenseigoBreakpoint.md : nil, alignment: .leading)
      .frame(maxWidth: regular ? .infinity : nil)
  }
}

extension View {
  func catalogColumn() -> some View { modifier(CatalogColumn()) }
}

/// 제목 · 설명이 붙은 칸
struct CatalogSection<Content: View>: View {
  @Environment(\.tenseigo) private var ts
  let title: String
  var note: String?
  @ViewBuilder let content: Content

  var body: some View {
    VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
      Text(title).tenseigoText(ts.type.headline).foregroundStyle(ts.colors.text)
        .accessibilityAddTraits(.isHeader)
      if let note { Text(note).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted) }
      content
    }
  }
}

/// 토큰 이름 · 값 한 줄
struct TokenLabel: View {
  @Environment(\.tenseigo) private var ts
  let name: String
  var value: String?

  var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      Text(name).tenseigoText(ts.type.label, family: .mono).foregroundStyle(ts.colors.text)
      if let value { Text(value).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted) }
    }
    // 코드 이름(ts.springs.bouncy)을 그대로 읽으면 마침표를 글자로 읽는다 — 낱말로 읽히게
    .accessibilityElement(children: .ignore)
    .accessibilityLabel([name.replacingOccurrences(of: ".", with: " "), value].compactMap(\.self).joined(separator: ", "))
    // 묶으면 일반 요소가 되어 누르는 것처럼 검사된다 — 글이라고 밝힌다
    .accessibilityAddTraits(.isStaticText)
  }
}

/// 숫자를 토큰 정밀도 그대로 — 소수 셋째 자리까지(자간 -0.015 같은 값), 끝의 0 과 자릿수 쉼표 없이, 언어 설정과 상관없이 같은 모양
func tokenNumber(_ v: Double) -> String {
  v.formatted(.number.precision(.fractionLength(0...3)).grouping(.never).locale(Locale(identifier: "en_US_POSIX")))
}

/// 구조체의 칸을 선언 순서 그대로 — 토큰이 늘면 페이지도 따라 는다
func tokenFields<T>(_ value: Any, as _: T.Type) -> [(name: String, value: T)] {
  Mirror(reflecting: value).children.compactMap { c in
    guard let name = c.label, let v = c.value as? T else { return nil }
    return (name, v)
  }
}

extension TenseigoSeason {
  /// 화면에 쓰는 계절 이름 — 모드 막대 · 기초 페이지가 같이 쓴다
  var title: String {
    switch self {
    case .spring: "봄"
    case .summer: "여름"
    case .autumn: "가을"
    case .winter: "겨울"
    }
  }
}

// MARK: - 색

struct ColorPage: View {
  @Environment(\.tenseigo) private var ts
  @Environment(\.dynamicTypeSize) private var typeSize

  var body: some View {
    // 네 계절을 한 번씩만 풀고, 계절마다 값이 다른 칸만 표에 — 화면 종류에 따라 바뀌는 칸이 달라도(관리 화면은 selection 만) 표가 맞는다
    let bySeason = TenseigoSeason.allCases.map { tokenFields(TenseigoColors.resolve(ts.theme, $0, ts.density), as: Color.self) }
    let rows = bySeason[0].indices.filter { i in Set(bySeason.map { $0[i].value }).count > 1 }
    CatalogScroll {
      CatalogSection(title: "계절별", note: "계절마다 값이 다른 색만 모았습니다. 지금 밝기 · 화면 종류로 그립니다. 관리 화면은 선택 색만 계절을 따릅니다.") {
        ScrollView(.horizontal, showsIndicators: false) {
          Grid(alignment: .leading, horizontalSpacing: TenseigoSpace.s2, verticalSpacing: TenseigoSpace.s2) {
            GridRow {
              Color.clear.gridCellUnsizedAxes([.horizontal, .vertical])
              ForEach(TenseigoSeason.allCases, id: \.self) { s in
                Text(s.title).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
              }
            }
            ForEach(rows, id: \.self) { i in
              GridRow {
                Text(bySeason[0][i].name).tenseigoText(ts.type.caption, family: .mono).foregroundStyle(ts.colors.text)
                  .fixedSize()
                ForEach(Array(TenseigoSeason.allCases.enumerated()), id: \.offset) { n, s in
                  Swatch(color: bySeason[n][i].value, label: "\(s.title) \(bySeason[n][i].name)")
                }
              }
            }
          }
        }
      }
      CatalogSection(title: "모든 색", note: "지금 고른 밝기 · 계절 · 화면 종류의 값입니다. 화면 코드는 ts.colors.<이름> 으로 읽습니다.") {
        // 큰 글자에서는 한 줄에 하나 — 이름이 낱자로 끊기지 않게. 128 은 칸 최소 너비(눈금 s16 의 두 배)
        let columns = typeSize.isAccessibilitySize ? [GridItem(.flexible(), alignment: .leading)] : [GridItem(.adaptive(minimum: TenseigoSpace.s16 * 2), spacing: TenseigoSpace.s3, alignment: .leading)]
        LazyVGrid(columns: columns, alignment: .leading, spacing: TenseigoSpace.s3) {
          ForEach(tokenFields(ts.colors, as: Color.self), id: \.name) { f in
            // 칸 위에 이름 — 긴 이름(surfaceRaised)이 칸 옆에서 잘리지 않게
            VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
              Swatch(color: f.value)
              TokenLabel(name: f.name)
            }
          }
        }
      }
    }
  }
}

struct Swatch: View {
  @Environment(\.tenseigo) private var ts
  let color: Color
  var label: String?

  var body: some View {
    let shape = RoundedRectangle(cornerRadius: TenseigoRadius.sm)
    shape.fill(color)
      .overlay(shape.strokeBorder(ts.colors.border))
      .frame(width: TenseigoSize.touch, height: TenseigoSize.touch)
      // 도형은 그대로는 접근성 요소가 아니다 — 이름이 있으면 그림으로 읽히게
      .accessibilityElement()
      .accessibilityAddTraits(.isImage)
      .accessibilityLabel(label ?? "")
      .accessibilityHidden(label == nil)
  }
}

// MARK: - 글자

struct TypographyPage: View {
  @Environment(\.tenseigo) private var ts
  /// 일본어 예문을 보일 단계 — 이름이 바뀌면 페이지가 알린다
  private static let jaLine = "jaLine"

  var body: some View {
    let styles = tokenFields(ts.type, as: TenseigoTextStyle.self)
    CatalogScroll {
      CatalogSection(title: "글자 크기", note: "지금 화면 종류의 단계입니다. 큰 글자 설정을 켜면 크기와 행간이 같은 배율로 커집니다. 화면 코드는 .tenseigoText(ts.type.<이름>) 으로 씁니다.") {
        ForEach(styles, id: \.name) { f in
          let ja = f.name == Self.jaLine
          VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
            TokenLabel(name: f.name, value: "\(tokenNumber(f.value.size)) / \(tokenNumber(f.value.lineHeight)) · 자간 \(tokenNumber(f.value.trackingEm))em")
            Text(ja ? "今日はいい天気ですね。" : "다람쥐 헌 쳇바퀴 今日 Aa 123")
              .tenseigoText(f.value, family: ja ? .jp : .sans)
              .foregroundStyle(ts.colors.text)
          }
        }
        if !styles.contains(where: { $0.name == Self.jaLine }) {
          Text("jaLine 단계를 찾지 못했습니다 — 일본어 예문 단계 이름을 고치세요.").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.danger)
        }
      }
      CatalogSection(title: "후리가나", note: "한자 위 읽기는 본문이 \(tokenNumber(ts.type.rubyMinSize / ts.type.rubyScale)) 이상이면 본문의 \(tokenNumber(ts.type.rubyScale))배, 그보다 작으면 최소 크기 \(tokenNumber(ts.type.rubyMinSize))로 그리고, 한자와 \(tokenNumber(ts.type.rubyGap))pt 띄웁니다. 학습 화면 규칙입니다.") {
        TokenLabel(name: "rubyScale · rubyMinSize · rubyGap · rubyTop", value: "\(tokenNumber(ts.type.rubyScale)) · \(tokenNumber(ts.type.rubyMinSize)) · \(tokenNumber(ts.type.rubyGap)) · \(tokenNumber(ts.type.rubyTop))")
      }
      CatalogSection(title: "글꼴", note: "한국어와 영문은 Pretendard, 일본어는 Noto Sans JP, 코드는 고정폭 글꼴입니다.") {
        Text("가나다 ABC 123").tenseigoText(ts.type.body, family: .sans).foregroundStyle(ts.colors.text)
        Text("あいう 漢字 ABC").tenseigoText(ts.type.body, family: .jp).foregroundStyle(ts.colors.text)
        Text("let x = 42").tenseigoText(ts.type.body, family: .mono).foregroundStyle(ts.colors.text)
      }
    }
  }
}

// MARK: - 간격 · 모서리 · 그림자

struct SpacingPage: View {
  @Environment(\.tenseigo) private var ts
  private let steps: [(String, CGFloat)] = [
    ("s1", TenseigoSpace.s1), ("s2", TenseigoSpace.s2), ("s3", TenseigoSpace.s3), ("s4", TenseigoSpace.s4), ("s5", TenseigoSpace.s5),
    ("s6", TenseigoSpace.s6), ("s8", TenseigoSpace.s8), ("s10", TenseigoSpace.s10), ("s12", TenseigoSpace.s12), ("s16", TenseigoSpace.s16),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "간격", note: "4 의 배수 눈금입니다. 눈금 밖의 값은 쓰지 않습니다. 화면 코드는 TenseigoSpace.<이름> 으로 씁니다.") {
        // 이름 칸이 가장 긴 이름에 맞춰 넓어지게 — 큰 글자에서도 끊기지 않는다
        Grid(alignment: .leading, horizontalSpacing: TenseigoSpace.s3, verticalSpacing: TenseigoSpace.s2) {
          ForEach(steps, id: \.0) { name, value in
            GridRow {
              TokenLabel(name: name, value: "\(tokenNumber(value))pt").fixedSize()
              RoundedRectangle(cornerRadius: TenseigoRadius.sm).fill(ts.colors.accent)
                .frame(width: value, height: TenseigoSpace.s4)
                .accessibilityHidden(true)
            }
          }
        }
      }
    }
  }
}

struct RadiusPage: View {
  @Environment(\.tenseigo) private var ts
  private let steps: [(String, CGFloat)] = [("sm", TenseigoRadius.sm), ("md", TenseigoRadius.md), ("lg", TenseigoRadius.lg), ("xl", TenseigoRadius.xl), ("full", TenseigoRadius.full)]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "모서리", note: "화면 코드는 TenseigoRadius.<이름> 으로 씁니다. full 은 알약 · 원 모양입니다.") {
        // 96 은 칸 최소 너비(눈금 s16 의 1.5배) — 보기 칸 64 와 이름이 한 칸에 들어가게
        LazyVGrid(columns: [GridItem(.adaptive(minimum: TenseigoSpace.s16 * 1.5), spacing: TenseigoSpace.s4)], spacing: TenseigoSpace.s4) {
          ForEach(steps, id: \.0) { name, value in
            VStack(spacing: TenseigoSpace.s2) {
              RoundedRectangle(cornerRadius: value).fill(ts.colors.surface)
                .overlay(RoundedRectangle(cornerRadius: value).strokeBorder(ts.colors.borderStrong))
                .frame(width: TenseigoSpace.s16, height: TenseigoSpace.s16)
              TokenLabel(name: name, value: "\(tokenNumber(value))pt")
            }
            .accessibilityElement(children: .combine)
          }
        }
      }
    }
  }
}

struct ElevationPage: View {
  @Environment(\.tenseigo) private var ts
  /// 단계마다 쓰는 곳 — 문서 사이트 그림자 페이지와 같다
  private static let uses = ["살짝 뜬 것 — 세그먼트 손잡이, 눌리는 카드 올림", "떠 있는 카드, 팝오버, 메뉴", "토스트, 시트, 대화 상자"]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "그림자", note: "0 단계는 그림자 없이 선만, 1 · 2 · 3 단계는 그림자입니다. 어둡게에서는 더 진합니다. 화면 코드는 shadow-1 을 ts.elevation[0] 으로, shadow-3 을 ts.elevation[2] 로 읽습니다.") {
        card(name: "shadow-0", use: "바탕에 붙은 면 — 카드, 목록. 그림자 없이 선만", value: nil, elevation: nil)
        ForEach(Array(ts.elevation.enumerated()), id: \.offset) { i, e in
          card(name: "shadow-\(i + 1)", use: i < Self.uses.count ? Self.uses[i] : "", value: "y \(tokenNumber(e.y)) · 흐림 \(tokenNumber(e.blur)) · 투명도 \(tokenNumber(e.opacity))", elevation: e)
        }
      }
    }
  }

  /// 이름표가 카드 크기를 정한다 — 큰 글자에서도 카드 밖으로 넘치지 않게
  private func card(name: String, use: String, value: String?, elevation e: TenseigoElevation?) -> some View {
    VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
      TokenLabel(name: name, value: value)
      Text(use).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
    }
    .padding(TenseigoSpace.s4)
    .frame(maxWidth: .infinity, minHeight: TenseigoSpace.s16, alignment: .leading)
    .background {
      let shape = RoundedRectangle(cornerRadius: TenseigoRadius.lg)
      if let e {
        shape.fill(ts.colors.surfaceRaised).shadow(color: .black.opacity(e.opacity), radius: e.blur / 2, y: e.y)
      } else {
        shape.fill(ts.colors.surface).overlay(shape.strokeBorder(ts.colors.border))
      }
    }
    .padding(.bottom, TenseigoSpace.s4)
    .accessibilityElement(children: .combine)
  }
}

// MARK: - 움직임

struct MotionPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var moved = false
  private let durations: [(String, Double)] = [
    ("instant", TenseigoDuration.instant), ("fast", TenseigoDuration.fast), ("base", TenseigoDuration.base), ("slow", TenseigoDuration.slow), ("deliberate", TenseigoDuration.deliberate),
  ]

  var body: some View {
    let springs: [(String, Animation)] = [("ts.springs.snappy", ts.springs.snappy), ("ts.springs.gentle", ts.springs.gentle), ("ts.springs.bouncy", ts.springs.bouncy)]
    let curves: [(String, Animation)] = [
      ("TenseigoEase.standard", TenseigoEase.standard(TenseigoDuration.slow)), ("TenseigoEase.enter", TenseigoEase.enter(TenseigoDuration.slow)),
      ("TenseigoEase.exit", TenseigoEase.exit(TenseigoDuration.slow)), ("TenseigoEase.emphasized", TenseigoEase.emphasized(TenseigoDuration.slow)),
    ]
    CatalogScroll {
      Text(ts.reduceMotion ? "동작 줄이기가 켜져 있어 공이 움직임 없이 바로 자리를 옮깁니다. 부품은 이때 이동 · 확대 대신 투명도만 바꿉니다." : "누르면 같은 거리를 각 토큰으로 움직입니다. 관리 화면의 스프링은 튕김이 없습니다.")
        .tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      TButton(moved ? "되돌리기" : "움직이기", size: .sm) { moved.toggle() }
      CatalogSection(title: "스프링", note: "감정의 순간(도장 · 정답)에만 튕김을 씁니다.") {
        ForEach(springs, id: \.0) { name, animation in ball(name, animation) }
      }
      CatalogSection(title: "곡선", note: "slow(\(tokenNumber(TenseigoDuration.slow * 1000))ms)로 견줍니다. 들어올 때 enter, 나갈 때 exit, 그 밖은 standard 입니다.") {
        ForEach(curves, id: \.0) { name, animation in ball(name, animation) }
      }
      CatalogSection(title: "시간", note: "곡선과 함께 TenseigoEase.standard(TenseigoDuration.base) 처럼 씁니다.") {
        ForEach(durations, id: \.0) { name, value in
          TokenLabel(name: name, value: "\(tokenNumber(value * 1000))ms")
        }
      }
    }
  }

  private func ball(_ name: String, _ animation: Animation) -> some View {
    VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
      TokenLabel(name: name)
      Circle().fill(ts.colors.accent)
        .frame(width: TenseigoSpace.s6, height: TenseigoSpace.s6)
        .frame(maxWidth: .infinity, alignment: moved ? .trailing : .leading)
        .animation(ts.reduceMotion ? nil : animation, value: moved)
        .accessibilityHidden(true)
    }
  }
}

// MARK: - 아이콘

struct IconsPage: View {
  @Environment(\.tenseigo) private var ts
  @Environment(\.dynamicTypeSize) private var typeSize
  @State private var query = ""

  var body: some View {
    let names = query.isEmpty ? TIcon.Name.allCases : TIcon.Name.allCases.filter { $0.rawValue.localizedCaseInsensitiveContains(query) }
    ScrollView {
      VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
        Text("lucide 아이콘 \(TIcon.Name.allCases.count, format: .number.grouping(.never))개입니다. 크기는 sm \(tokenNumber(TenseigoIcon.sizeSm)), md \(tokenNumber(TenseigoIcon.sizeMd)), lg \(tokenNumber(TenseigoIcon.sizeLg)), 선 굵기는 \(tokenNumber(TenseigoIcon.stroke))입니다. 화면 코드는 TIcon(.<이름>) 으로 씁니다.")
          .tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
        // 80 은 칸 최소 너비(눈금 s16 의 1.25배) — 이름 한 줄이 들어가게
        // 조금 큰 글자(xLarge)부터 한 줄에 하나(아이콘 · 이름 나란히) — 좁은 칸에서 긴 이름이 낱자로 끊기지 않게
        let list = typeSize >= .xLarge
        let columns = list ? [GridItem(.flexible(), alignment: .leading)] : [GridItem(.adaptive(minimum: TenseigoSpace.s16 * 1.25), spacing: TenseigoSpace.s2)]
        LazyVGrid(columns: columns, spacing: TenseigoSpace.s3) {
          ForEach(names, id: \.self) { name in
            let cell = list ? AnyLayout(HStackLayout(spacing: TenseigoSpace.s3)) : AnyLayout(VStackLayout(spacing: TenseigoSpace.s1))
            cell {
              TIcon(name, size: .lg).foregroundStyle(ts.colors.text)
              Text(name.rawValue).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
                .multilineTextAlignment(list ? .leading : .center)
                .fixedSize(horizontal: false, vertical: true)
            }
            // 칸 하나가 이름 붙은 그림 하나 — 이름 글을 따로 읽지 않는다
            .accessibilityElement(children: .ignore)
            .accessibilityAddTraits(.isImage)
            .accessibilityLabel(name.rawValue)
          }
        }
        if names.isEmpty {
          Text("‘\(query)’ 아이콘이 없습니다. 다른 영문 이름으로 찾아 보세요.").tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted)
        }
      }
      .padding(TenseigoSpace.s4)
    }
    // 찾기 칸을 제목 아래에 — 아래에 떠 있으면 목록을 가려 그 밑 글의 대비가 깨진다
    .searchable(text: $query, placement: .navigationBarDrawer(displayMode: .always), prompt: "아이콘 이름(영문)")
  }
}

// MARK: - 계절

struct SeasonsPage: View {
  @Environment(\.tenseigo) private var ts

  private static func months(_ s: TenseigoSeason) -> String {
    switch s {
    case .spring: "3–5월"
    case .summer: "6–8월"
    case .autumn: "9–11월"
    case .winter: "12–2월"
    }
  }

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "계절", note: "계절은 오늘이 속한 달로 정해집니다. 포인트 색 · 선택 · 옅은 바탕 · 포커스 고리가 계절 색으로 바뀝니다. 관리 화면은 선택 색만 계절을 따릅니다. 위 막대에서 다른 계절을 골라 볼 수 있습니다.") {
        ForEach(TenseigoSeason.allCases, id: \.self) { s in
          let c = TenseigoColors.resolve(ts.theme, s, ts.density)
          HStack(spacing: TenseigoSpace.s3) {
            Swatch(color: c.accent)
            Swatch(color: c.wash)
            // 이름과 달을 한 글로 — 한 글자 요소(봄)는 대비 검사가 잘못 재기도 한다
            Text("\(s.title) · \(Self.months(s))").tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
            Spacer(minLength: TenseigoSpace.s2)
            if s == ts.season {
              // 작은 글이라 진한 포인트 색 위에 — 봄 accent 위 caption 은 대비가 모자라다
              Text("지금").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.onAccent)
                .padding(.horizontal, TenseigoSpace.s2)
                .background(ts.colors.accentStrong, in: Capsule())
            }
          }
          .padding(TenseigoSpace.s3)
          .background(s == ts.season ? ts.colors.selection : ts.colors.surface, in: RoundedRectangle(cornerRadius: TenseigoRadius.md))
        }
      }
    }
  }
}
