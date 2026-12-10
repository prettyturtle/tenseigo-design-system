import CoreText
import OSLog
import SwiftUI
import UIKit

/// 패키지에 든 글꼴(Pretendard · Noto Sans JP 가변). `.tenseigoText(...)` 가 처음 그려질 때 저절로 등록된다.
public enum TenseigoFonts {
  /// 이 앱 프로세스에 글꼴을 등록한다 — UIKit 에서 글꼴 이름으로 직접 쓸 때만 부르면 된다. 여러 번 불러도 한 번만 등록한다.
  public static func register() {
    _ = registration
  }

  /// 패키지 번들 안의 글꼴 폴더(글꼴과 라이선스)
  static var folder: URL? { Bundle.module.url(forResource: "Fonts", withExtension: nil) }

  private static let registration: Void = {
    guard let folder,
      let files = try? FileManager.default.contentsOfDirectory(at: folder, includingPropertiesForKeys: nil)
    else {
      assertionFailure("TenseigoUI: 글꼴 폴더를 찾지 못했습니다")
      return
    }
    for url in files where url.pathExtension == "ttf" {
      var error: Unmanaged<CFError>?
      if CTFontManagerRegisterFontsForURL(url as CFURL, .process, &error) { continue }
      let failure = error?.takeRetainedValue()
      // 같은 파일 경로가 이미 등록돼 있으면 그대로 쓰면 된다. 그 밖의 실패는 시스템 글꼴로 조용히 바뀌므로 알린다
      if let failure, CFErrorGetCode(failure) == CTFontManagerError.alreadyRegistered.rawValue { continue }
      Logger(subsystem: "TenseigoUI", category: "fonts").error("글꼴 등록 실패 \(url.lastPathComponent, privacy: .public): \(failure?.localizedDescription ?? "알 수 없음", privacy: .public)")
      assertionFailure("TenseigoUI: 글꼴 등록 실패 \(url.lastPathComponent)")
    }
  }()
}

/// CSS font-weight 와 같은 100–900 굵기 — 가변 글꼴의 wght 축 값으로 쓴다
extension Font.Weight {
  var tenseigoValue: Int {
    // Tokens.swift 생성기의 굵기 표(100 ultraLight … 900 black)를 거꾸로
    let table: [(Font.Weight, Int)] = [(.ultraLight, 100), (.thin, 200), (.light, 300), (.regular, 400), (.medium, 500), (.semibold, 600), (.bold, 700), (.heavy, 800), (.black, 900)]
    guard let value = table.first(where: { $0.0 == self })?.1 else {
      assertionFailure("TenseigoUI: 굵기 표에 없는 Font.Weight")
      return 400
    }
    return value
  }
}

/// 글자 스타일 하나를 큰 글자 설정까지 반영해 푼 값. 화면 수식어와 테스트가 같은 계산을 쓰게 따로 둔다.
struct TenseigoTextMetrics {
  let font: UIFont
  let size: CGFloat
  let lineHeight: CGFloat
  let tracking: CGFloat

  /// 줄 사이에 더할 간격 — 글꼴 본래 줄 높이를 토큰 행간에 맞춘다.
  /// iOS 18 의 SwiftUI 는 음수 줄 간격을 무시해, 토큰 행간이 글꼴 본래 높이보다 작으면(Noto Sans JP 는 약 1.45배) 둘째 줄부터 본래 높이로 벌어진다
  // hako-debt: 일본어 글꼴의 작은 행간(display · title · headline · label · caption)은 여러 줄에서 웹보다 넓다. iOS 26 의 정확한 줄 높이 API 로 올릴 때 맞춘다
  var lineSpacing: CGFloat { max(0, lineHeight - font.lineHeight) }
  /// 첫 줄 위 · 마지막 줄 아래에 나눠 줄 여백 — 웹 line-height 처럼 한 줄의 상자 높이도 토큰 행간이 되게
  var halfLeading: CGFloat { (lineHeight - font.lineHeight) / 2 }

  private static let wght = 0x7767_6874 // 'wght'

  /// `legibility` 는 시스템 「굵은 글씨」 설정(@Environment(\.legibilityWeight)) — .bold 면 굵기를 올린다
  init(_ style: TenseigoTextStyle, family: TenseigoFontFamily, dynamicTypeSize: DynamicTypeSize, weight: Font.Weight? = nil, legibility: LegibilityWeight? = nil) {
    // 모든 역할을 본문 곡선 하나로 키워 일본어 대사 · 후리가나와 본문의 비율이 그대로 남게 한다
    let size = Self.scaled(style.size, dynamicTypeSize: dynamicTypeSize)
    let scale = size / style.size
    let weight = Self.legibleWeight((weight ?? style.weight).tenseigoValue, bold: legibility == .bold)
    self.size = size
    lineHeight = style.lineHeight * scale
    // 일본어 글은 자간 0 — 웹 .jp 와 같다
    tracking = family == .jp ? 0 : style.trackingEm * size
    font = Self.font(family: family, size: size, weight: weight)
  }

  /// 큰 글자 설정만큼 키운 크기 — 모든 글자 역할과 후리가나 최소 크기가 같은 본문 곡선을 따른다
  static func scaled(_ value: CGFloat, dynamicTypeSize: DynamicTypeSize) -> CGFloat {
    UIFontMetrics(forTextStyle: .body).scaledValue(for: value, compatibleWith: UITraitCollection(preferredContentSizeCategory: UIContentSizeCategory(dynamicTypeSize)))
  }

  /// 「굵은 글씨」 설정이면 굵기를 올린다 — 400 이하 +200(400→600), 그 위 +100(600→700), 900 상한. 꺼져 있으면 그대로
  nonisolated static func legibleWeight(_ weight: Int, bold: Bool) -> Int {
    guard bold else { return weight }
    return min(900, weight + (weight <= 400 ? 200 : 100))
  }

  static func font(family: TenseigoFontFamily, size: CGFloat, weight: Int) -> UIFont {
    // 글꼴을 만드는 곳에서 등록한다 — 등록 전에 만들면 조용히 시스템 글꼴이 된다
    TenseigoFonts.register()
    switch family {
    case .mono:
      return .monospacedSystemFont(ofSize: size, weight: UIFont.Weight(tenseigo: weight))
    case .sans, .jp:
      // 한국어 글꼴엔 한자가, 일본어 글꼴엔 한글이 없다 — 서로를 이어 붙여 섞인 글도 우리 글꼴로 그린다
      let other: TenseigoFontFamily = family == .sans ? .jp : .sans
      let fallback = descriptor(other, weight: weight)
      let main = descriptor(family, weight: weight).addingAttributes([.cascadeList: [fallback]])
      return UIFont(descriptor: main, size: size)
    }
  }

  private static func descriptor(_ family: TenseigoFontFamily, weight: Int) -> UIFontDescriptor {
    UIFontDescriptor(fontAttributes: [
      .family: family.names[0],
      UIFontDescriptor.AttributeName(rawValue: kCTFontVariationAttribute as String): [wght: weight],
    ])
  }
}

extension UIFont.Weight {
  init(tenseigo value: Int) {
    let table: [(Int, UIFont.Weight)] = [(100, .ultraLight), (200, .thin), (300, .light), (400, .regular), (500, .medium), (600, .semibold), (700, .bold), (800, .heavy), (900, .black)]
    self = table.min { abs($0.0 - value) < abs($1.0 - value) }!.1
  }
}

extension View {
  /// 토큰 글자 스타일을 입힌다 — 크기 · 행간 · 자간 · 굵기와 큰 글자 설정까지. `.font(...)` 로는 행간 · 자간이 담기지 않는다.
  /// 글 하나(`Text`)에 건다 — 묶음(VStack)에 걸면 위아래 여백이 묶음에 한 번만 붙어 줄 높이가 토큰보다 작아진다. `TRubyText` 는 style: 인자로 받는다(후리가나 크기를 본문에서 계산하므로).
  /// `family` 는 글꼴 묶음: `.sans`(Pretendard, 한자는 Noto Sans JP 로 이음) · `.jp`(Noto Sans JP, 자간 0) · `.mono`(시스템 고정폭).
  /// `weight` 는 계약이 단계와 다른 굵기를 정한 자리에서만(「type.caption 600」 같은) — 크기 · 행간 · 자간은 단계 그대로다.
  public func tenseigoText(_ style: TenseigoTextStyle, family: TenseigoFontFamily = .sans, weight: Font.Weight? = nil) -> some View {
    modifier(TenseigoTextModifier(style: style, family: family, weight: weight))
  }
}

private struct TenseigoTextModifier: ViewModifier {
  let style: TenseigoTextStyle
  let family: TenseigoFontFamily
  let weight: Font.Weight?
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize
  @Environment(\.legibilityWeight) private var legibility

  func body(content: Content) -> some View {
    let m = TenseigoTextMetrics(style, family: family, dynamicTypeSize: dynamicTypeSize, weight: weight, legibility: legibility)
    content
      .font(Font(m.font as CTFont))
      .tracking(m.tracking)
      .lineSpacing(m.lineSpacing)
      .padding(.vertical, m.halfLeading)
  }
}
