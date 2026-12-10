// @tenseigo/design-tokens 가 tokens/*.json 에서 만든 파일입니다. 손으로 고치지 말고 원본을 고친 뒤 다시 빌드하세요.
import SwiftUI

public enum TenseigoTheme: String, CaseIterable, Sendable { case light, dark }
public enum TenseigoSeason: String, CaseIterable, Sendable { case spring, summer, autumn, winter }
public enum TenseigoDensity: String, CaseIterable, Sendable { case app, site, admin }

extension Color {
  init(tenseigoHex hex: UInt32, opacity: Double = 1) {
    self.init(.sRGB, red: Double((hex >> 16) & 0xFF) / 255, green: Double((hex >> 8) & 0xFF) / 255, blue: Double(hex & 0xFF) / 255, opacity: opacity)
  }
}

/// 의미 층 색. 화면 코드는 `TenseigoColors.resolve(theme, season, density).textMuted` 처럼 쓴다.
public struct TenseigoColors: Sendable {
  public let bg: Color
  public let surface: Color
  public let surfaceRaised: Color
  public let surface2: Color
  public let text: Color
  public let textMuted: Color
  public let textSubtle: Color
  public let primary: Color
  public let onPrimary: Color
  public let accent: Color
  public let accentStrong: Color
  public let accentSoft: Color
  public let selection: Color
  public let wash: Color
  public let onAccent: Color
  public let correct: Color
  public let correctSoft: Color
  public let onCorrect: Color
  public let wrong: Color
  public let wrongSoft: Color
  public let onWrong: Color
  public let border: Color
  public let borderStrong: Color
  public let borderInput: Color
  public let knob: Color
  public let danger: Color
  public let dangerSoft: Color
  public let onDanger: Color
  public let success: Color
  public let successSoft: Color
  public let warning: Color
  public let warningSoft: Color
  public let focus: Color
  public let furigana: Color
  public let pron: Color
  public let scrim: Color
  public let seasonSpring: Color
  public let seasonSummer: Color
  public let seasonAutumn: Color
  public let seasonWinter: Color

  public static func resolve(_ theme: TenseigoTheme, _ season: TenseigoSeason, _ density: TenseigoDensity) -> TenseigoColors {
    switch (theme, season, density) {
    case (.light, .spring, .app):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0xF5F5F7),
        surface: Color(tenseigoHex: 0xFFFFFF),
        surfaceRaised: Color(tenseigoHex: 0xFFFFFF),
        surface2: Color(tenseigoHex: 0xEFEFF2),
        text: Color(tenseigoHex: 0x111113),
        textMuted: Color(tenseigoHex: 0x55555D),
        textSubtle: Color(tenseigoHex: 0x6A6A72),
        primary: Color(tenseigoHex: 0x111113),
        onPrimary: Color(tenseigoHex: 0xFFFFFF),
        accent: Color(tenseigoHex: 0xD95C88),
        accentStrong: Color(tenseigoHex: 0xB3365F),
        accentSoft: Color(tenseigoHex: 0xFDE7EE),
        selection: Color(tenseigoHex: 0xFDE7EE),
        wash: Color(tenseigoHex: 0xFBE1EB),
        onAccent: Color(tenseigoHex: 0xFFFFFF),
        correct: Color(tenseigoHex: 0xD23F27),
        correctSoft: Color(tenseigoHex: 0xFDEEEA),
        onCorrect: Color(tenseigoHex: 0xFFFFFF),
        wrong: Color(tenseigoHex: 0x5B6478),
        wrongSoft: Color(tenseigoHex: 0xEEF0F4),
        onWrong: Color(tenseigoHex: 0xFFFFFF),
        border: Color(tenseigoHex: 0xE4E4E9),
        borderStrong: Color(tenseigoHex: 0xD1D1D8),
        borderInput: Color(tenseigoHex: 0x87878E),
        knob: Color(tenseigoHex: 0xFFFFFF),
        danger: Color(tenseigoHex: 0xC8203F),
        dangerSoft: Color(tenseigoHex: 0xF9E9EC),
        onDanger: Color(tenseigoHex: 0xFFFFFF),
        success: Color(tenseigoHex: 0x177A41),
        successSoft: Color(tenseigoHex: 0xE5F4EB),
        warning: Color(tenseigoHex: 0x8C5300),
        warningSoft: Color(tenseigoHex: 0xFBF0DD),
        focus: Color(tenseigoHex: 0xB3365F),
        furigana: Color(tenseigoHex: 0x55555D),
        pron: Color(tenseigoHex: 0x55555D),
        scrim: Color(tenseigoHex: 0x111113, opacity: 0.22),
        seasonSpring: Color(tenseigoHex: 0xB3365F),
        seasonSummer: Color(tenseigoHex: 0x0A7393),
        seasonAutumn: Color(tenseigoHex: 0x9E520E),
        seasonWinter: Color(tenseigoHex: 0x3B45B0)
      )
    case (.light, .spring, .site):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0xF5F5F7),
        surface: Color(tenseigoHex: 0xFFFFFF),
        surfaceRaised: Color(tenseigoHex: 0xFFFFFF),
        surface2: Color(tenseigoHex: 0xEFEFF2),
        text: Color(tenseigoHex: 0x111113),
        textMuted: Color(tenseigoHex: 0x55555D),
        textSubtle: Color(tenseigoHex: 0x6A6A72),
        primary: Color(tenseigoHex: 0x111113),
        onPrimary: Color(tenseigoHex: 0xFFFFFF),
        accent: Color(tenseigoHex: 0xD95C88),
        accentStrong: Color(tenseigoHex: 0xB3365F),
        accentSoft: Color(tenseigoHex: 0xFDE7EE),
        selection: Color(tenseigoHex: 0xFDE7EE),
        wash: Color(tenseigoHex: 0xFBE1EB),
        onAccent: Color(tenseigoHex: 0xFFFFFF),
        correct: Color(tenseigoHex: 0xD23F27),
        correctSoft: Color(tenseigoHex: 0xFDEEEA),
        onCorrect: Color(tenseigoHex: 0xFFFFFF),
        wrong: Color(tenseigoHex: 0x5B6478),
        wrongSoft: Color(tenseigoHex: 0xEEF0F4),
        onWrong: Color(tenseigoHex: 0xFFFFFF),
        border: Color(tenseigoHex: 0xE4E4E9),
        borderStrong: Color(tenseigoHex: 0xD1D1D8),
        borderInput: Color(tenseigoHex: 0x87878E),
        knob: Color(tenseigoHex: 0xFFFFFF),
        danger: Color(tenseigoHex: 0xC8203F),
        dangerSoft: Color(tenseigoHex: 0xF9E9EC),
        onDanger: Color(tenseigoHex: 0xFFFFFF),
        success: Color(tenseigoHex: 0x177A41),
        successSoft: Color(tenseigoHex: 0xE5F4EB),
        warning: Color(tenseigoHex: 0x8C5300),
        warningSoft: Color(tenseigoHex: 0xFBF0DD),
        focus: Color(tenseigoHex: 0xB3365F),
        furigana: Color(tenseigoHex: 0x55555D),
        pron: Color(tenseigoHex: 0x55555D),
        scrim: Color(tenseigoHex: 0x111113, opacity: 0.22),
        seasonSpring: Color(tenseigoHex: 0xB3365F),
        seasonSummer: Color(tenseigoHex: 0x0A7393),
        seasonAutumn: Color(tenseigoHex: 0x9E520E),
        seasonWinter: Color(tenseigoHex: 0x3B45B0)
      )
    case (.light, .spring, .admin):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0xF5F5F7),
        surface: Color(tenseigoHex: 0xFFFFFF),
        surfaceRaised: Color(tenseigoHex: 0xFFFFFF),
        surface2: Color(tenseigoHex: 0xEFEFF2),
        text: Color(tenseigoHex: 0x111113),
        textMuted: Color(tenseigoHex: 0x55555D),
        textSubtle: Color(tenseigoHex: 0x6A6A72),
        primary: Color(tenseigoHex: 0x111113),
        onPrimary: Color(tenseigoHex: 0xFFFFFF),
        accent: Color(tenseigoHex: 0x2E5BDB),
        accentStrong: Color(tenseigoHex: 0x2E5BDB),
        accentSoft: Color(tenseigoHex: 0xE8EEFC),
        selection: Color(tenseigoHex: 0xFDE7EE),
        wash: Color(tenseigoHex: 0xE8EEFC),
        onAccent: Color(tenseigoHex: 0xFFFFFF),
        correct: Color(tenseigoHex: 0xD23F27),
        correctSoft: Color(tenseigoHex: 0xFDEEEA),
        onCorrect: Color(tenseigoHex: 0xFFFFFF),
        wrong: Color(tenseigoHex: 0x5B6478),
        wrongSoft: Color(tenseigoHex: 0xEEF0F4),
        onWrong: Color(tenseigoHex: 0xFFFFFF),
        border: Color(tenseigoHex: 0xE4E4E9),
        borderStrong: Color(tenseigoHex: 0xD1D1D8),
        borderInput: Color(tenseigoHex: 0x87878E),
        knob: Color(tenseigoHex: 0xFFFFFF),
        danger: Color(tenseigoHex: 0xC8203F),
        dangerSoft: Color(tenseigoHex: 0xF9E9EC),
        onDanger: Color(tenseigoHex: 0xFFFFFF),
        success: Color(tenseigoHex: 0x177A41),
        successSoft: Color(tenseigoHex: 0xE5F4EB),
        warning: Color(tenseigoHex: 0x8C5300),
        warningSoft: Color(tenseigoHex: 0xFBF0DD),
        focus: Color(tenseigoHex: 0x2E5BDB),
        furigana: Color(tenseigoHex: 0x55555D),
        pron: Color(tenseigoHex: 0x55555D),
        scrim: Color(tenseigoHex: 0x111113, opacity: 0.22),
        seasonSpring: Color(tenseigoHex: 0xB3365F),
        seasonSummer: Color(tenseigoHex: 0x0A7393),
        seasonAutumn: Color(tenseigoHex: 0x9E520E),
        seasonWinter: Color(tenseigoHex: 0x3B45B0)
      )
    case (.light, .summer, .app):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0xF5F5F7),
        surface: Color(tenseigoHex: 0xFFFFFF),
        surfaceRaised: Color(tenseigoHex: 0xFFFFFF),
        surface2: Color(tenseigoHex: 0xEFEFF2),
        text: Color(tenseigoHex: 0x111113),
        textMuted: Color(tenseigoHex: 0x55555D),
        textSubtle: Color(tenseigoHex: 0x6A6A72),
        primary: Color(tenseigoHex: 0x111113),
        onPrimary: Color(tenseigoHex: 0xFFFFFF),
        accent: Color(tenseigoHex: 0x1693BA),
        accentStrong: Color(tenseigoHex: 0x0A7393),
        accentSoft: Color(tenseigoHex: 0xDDF2F9),
        selection: Color(tenseigoHex: 0xDDF2F9),
        wash: Color(tenseigoHex: 0xD6EFF8),
        onAccent: Color(tenseigoHex: 0xFFFFFF),
        correct: Color(tenseigoHex: 0xD23F27),
        correctSoft: Color(tenseigoHex: 0xFDEEEA),
        onCorrect: Color(tenseigoHex: 0xFFFFFF),
        wrong: Color(tenseigoHex: 0x5B6478),
        wrongSoft: Color(tenseigoHex: 0xEEF0F4),
        onWrong: Color(tenseigoHex: 0xFFFFFF),
        border: Color(tenseigoHex: 0xE4E4E9),
        borderStrong: Color(tenseigoHex: 0xD1D1D8),
        borderInput: Color(tenseigoHex: 0x87878E),
        knob: Color(tenseigoHex: 0xFFFFFF),
        danger: Color(tenseigoHex: 0xC8203F),
        dangerSoft: Color(tenseigoHex: 0xF9E9EC),
        onDanger: Color(tenseigoHex: 0xFFFFFF),
        success: Color(tenseigoHex: 0x177A41),
        successSoft: Color(tenseigoHex: 0xE5F4EB),
        warning: Color(tenseigoHex: 0x8C5300),
        warningSoft: Color(tenseigoHex: 0xFBF0DD),
        focus: Color(tenseigoHex: 0x0A7393),
        furigana: Color(tenseigoHex: 0x55555D),
        pron: Color(tenseigoHex: 0x55555D),
        scrim: Color(tenseigoHex: 0x111113, opacity: 0.22),
        seasonSpring: Color(tenseigoHex: 0xB3365F),
        seasonSummer: Color(tenseigoHex: 0x0A7393),
        seasonAutumn: Color(tenseigoHex: 0x9E520E),
        seasonWinter: Color(tenseigoHex: 0x3B45B0)
      )
    case (.light, .summer, .site):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0xF5F5F7),
        surface: Color(tenseigoHex: 0xFFFFFF),
        surfaceRaised: Color(tenseigoHex: 0xFFFFFF),
        surface2: Color(tenseigoHex: 0xEFEFF2),
        text: Color(tenseigoHex: 0x111113),
        textMuted: Color(tenseigoHex: 0x55555D),
        textSubtle: Color(tenseigoHex: 0x6A6A72),
        primary: Color(tenseigoHex: 0x111113),
        onPrimary: Color(tenseigoHex: 0xFFFFFF),
        accent: Color(tenseigoHex: 0x1693BA),
        accentStrong: Color(tenseigoHex: 0x0A7393),
        accentSoft: Color(tenseigoHex: 0xDDF2F9),
        selection: Color(tenseigoHex: 0xDDF2F9),
        wash: Color(tenseigoHex: 0xD6EFF8),
        onAccent: Color(tenseigoHex: 0xFFFFFF),
        correct: Color(tenseigoHex: 0xD23F27),
        correctSoft: Color(tenseigoHex: 0xFDEEEA),
        onCorrect: Color(tenseigoHex: 0xFFFFFF),
        wrong: Color(tenseigoHex: 0x5B6478),
        wrongSoft: Color(tenseigoHex: 0xEEF0F4),
        onWrong: Color(tenseigoHex: 0xFFFFFF),
        border: Color(tenseigoHex: 0xE4E4E9),
        borderStrong: Color(tenseigoHex: 0xD1D1D8),
        borderInput: Color(tenseigoHex: 0x87878E),
        knob: Color(tenseigoHex: 0xFFFFFF),
        danger: Color(tenseigoHex: 0xC8203F),
        dangerSoft: Color(tenseigoHex: 0xF9E9EC),
        onDanger: Color(tenseigoHex: 0xFFFFFF),
        success: Color(tenseigoHex: 0x177A41),
        successSoft: Color(tenseigoHex: 0xE5F4EB),
        warning: Color(tenseigoHex: 0x8C5300),
        warningSoft: Color(tenseigoHex: 0xFBF0DD),
        focus: Color(tenseigoHex: 0x0A7393),
        furigana: Color(tenseigoHex: 0x55555D),
        pron: Color(tenseigoHex: 0x55555D),
        scrim: Color(tenseigoHex: 0x111113, opacity: 0.22),
        seasonSpring: Color(tenseigoHex: 0xB3365F),
        seasonSummer: Color(tenseigoHex: 0x0A7393),
        seasonAutumn: Color(tenseigoHex: 0x9E520E),
        seasonWinter: Color(tenseigoHex: 0x3B45B0)
      )
    case (.light, .summer, .admin):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0xF5F5F7),
        surface: Color(tenseigoHex: 0xFFFFFF),
        surfaceRaised: Color(tenseigoHex: 0xFFFFFF),
        surface2: Color(tenseigoHex: 0xEFEFF2),
        text: Color(tenseigoHex: 0x111113),
        textMuted: Color(tenseigoHex: 0x55555D),
        textSubtle: Color(tenseigoHex: 0x6A6A72),
        primary: Color(tenseigoHex: 0x111113),
        onPrimary: Color(tenseigoHex: 0xFFFFFF),
        accent: Color(tenseigoHex: 0x2E5BDB),
        accentStrong: Color(tenseigoHex: 0x2E5BDB),
        accentSoft: Color(tenseigoHex: 0xE8EEFC),
        selection: Color(tenseigoHex: 0xDDF2F9),
        wash: Color(tenseigoHex: 0xE8EEFC),
        onAccent: Color(tenseigoHex: 0xFFFFFF),
        correct: Color(tenseigoHex: 0xD23F27),
        correctSoft: Color(tenseigoHex: 0xFDEEEA),
        onCorrect: Color(tenseigoHex: 0xFFFFFF),
        wrong: Color(tenseigoHex: 0x5B6478),
        wrongSoft: Color(tenseigoHex: 0xEEF0F4),
        onWrong: Color(tenseigoHex: 0xFFFFFF),
        border: Color(tenseigoHex: 0xE4E4E9),
        borderStrong: Color(tenseigoHex: 0xD1D1D8),
        borderInput: Color(tenseigoHex: 0x87878E),
        knob: Color(tenseigoHex: 0xFFFFFF),
        danger: Color(tenseigoHex: 0xC8203F),
        dangerSoft: Color(tenseigoHex: 0xF9E9EC),
        onDanger: Color(tenseigoHex: 0xFFFFFF),
        success: Color(tenseigoHex: 0x177A41),
        successSoft: Color(tenseigoHex: 0xE5F4EB),
        warning: Color(tenseigoHex: 0x8C5300),
        warningSoft: Color(tenseigoHex: 0xFBF0DD),
        focus: Color(tenseigoHex: 0x2E5BDB),
        furigana: Color(tenseigoHex: 0x55555D),
        pron: Color(tenseigoHex: 0x55555D),
        scrim: Color(tenseigoHex: 0x111113, opacity: 0.22),
        seasonSpring: Color(tenseigoHex: 0xB3365F),
        seasonSummer: Color(tenseigoHex: 0x0A7393),
        seasonAutumn: Color(tenseigoHex: 0x9E520E),
        seasonWinter: Color(tenseigoHex: 0x3B45B0)
      )
    case (.light, .autumn, .app):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0xF5F5F7),
        surface: Color(tenseigoHex: 0xFFFFFF),
        surfaceRaised: Color(tenseigoHex: 0xFFFFFF),
        surface2: Color(tenseigoHex: 0xEFEFF2),
        text: Color(tenseigoHex: 0x111113),
        textMuted: Color(tenseigoHex: 0x55555D),
        textSubtle: Color(tenseigoHex: 0x6A6A72),
        primary: Color(tenseigoHex: 0x111113),
        onPrimary: Color(tenseigoHex: 0xFFFFFF),
        accent: Color(tenseigoHex: 0xCB7015),
        accentStrong: Color(tenseigoHex: 0x9E520E),
        accentSoft: Color(tenseigoHex: 0xFCEBD7),
        selection: Color(tenseigoHex: 0xFCEBD7),
        wash: Color(tenseigoHex: 0xFAE4CB),
        onAccent: Color(tenseigoHex: 0xFFFFFF),
        correct: Color(tenseigoHex: 0xD23F27),
        correctSoft: Color(tenseigoHex: 0xFDEEEA),
        onCorrect: Color(tenseigoHex: 0xFFFFFF),
        wrong: Color(tenseigoHex: 0x5B6478),
        wrongSoft: Color(tenseigoHex: 0xEEF0F4),
        onWrong: Color(tenseigoHex: 0xFFFFFF),
        border: Color(tenseigoHex: 0xE4E4E9),
        borderStrong: Color(tenseigoHex: 0xD1D1D8),
        borderInput: Color(tenseigoHex: 0x87878E),
        knob: Color(tenseigoHex: 0xFFFFFF),
        danger: Color(tenseigoHex: 0xC8203F),
        dangerSoft: Color(tenseigoHex: 0xF9E9EC),
        onDanger: Color(tenseigoHex: 0xFFFFFF),
        success: Color(tenseigoHex: 0x177A41),
        successSoft: Color(tenseigoHex: 0xE5F4EB),
        warning: Color(tenseigoHex: 0x8C5300),
        warningSoft: Color(tenseigoHex: 0xFBF0DD),
        focus: Color(tenseigoHex: 0x9E520E),
        furigana: Color(tenseigoHex: 0x55555D),
        pron: Color(tenseigoHex: 0x55555D),
        scrim: Color(tenseigoHex: 0x111113, opacity: 0.22),
        seasonSpring: Color(tenseigoHex: 0xB3365F),
        seasonSummer: Color(tenseigoHex: 0x0A7393),
        seasonAutumn: Color(tenseigoHex: 0x9E520E),
        seasonWinter: Color(tenseigoHex: 0x3B45B0)
      )
    case (.light, .autumn, .site):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0xF5F5F7),
        surface: Color(tenseigoHex: 0xFFFFFF),
        surfaceRaised: Color(tenseigoHex: 0xFFFFFF),
        surface2: Color(tenseigoHex: 0xEFEFF2),
        text: Color(tenseigoHex: 0x111113),
        textMuted: Color(tenseigoHex: 0x55555D),
        textSubtle: Color(tenseigoHex: 0x6A6A72),
        primary: Color(tenseigoHex: 0x111113),
        onPrimary: Color(tenseigoHex: 0xFFFFFF),
        accent: Color(tenseigoHex: 0xCB7015),
        accentStrong: Color(tenseigoHex: 0x9E520E),
        accentSoft: Color(tenseigoHex: 0xFCEBD7),
        selection: Color(tenseigoHex: 0xFCEBD7),
        wash: Color(tenseigoHex: 0xFAE4CB),
        onAccent: Color(tenseigoHex: 0xFFFFFF),
        correct: Color(tenseigoHex: 0xD23F27),
        correctSoft: Color(tenseigoHex: 0xFDEEEA),
        onCorrect: Color(tenseigoHex: 0xFFFFFF),
        wrong: Color(tenseigoHex: 0x5B6478),
        wrongSoft: Color(tenseigoHex: 0xEEF0F4),
        onWrong: Color(tenseigoHex: 0xFFFFFF),
        border: Color(tenseigoHex: 0xE4E4E9),
        borderStrong: Color(tenseigoHex: 0xD1D1D8),
        borderInput: Color(tenseigoHex: 0x87878E),
        knob: Color(tenseigoHex: 0xFFFFFF),
        danger: Color(tenseigoHex: 0xC8203F),
        dangerSoft: Color(tenseigoHex: 0xF9E9EC),
        onDanger: Color(tenseigoHex: 0xFFFFFF),
        success: Color(tenseigoHex: 0x177A41),
        successSoft: Color(tenseigoHex: 0xE5F4EB),
        warning: Color(tenseigoHex: 0x8C5300),
        warningSoft: Color(tenseigoHex: 0xFBF0DD),
        focus: Color(tenseigoHex: 0x9E520E),
        furigana: Color(tenseigoHex: 0x55555D),
        pron: Color(tenseigoHex: 0x55555D),
        scrim: Color(tenseigoHex: 0x111113, opacity: 0.22),
        seasonSpring: Color(tenseigoHex: 0xB3365F),
        seasonSummer: Color(tenseigoHex: 0x0A7393),
        seasonAutumn: Color(tenseigoHex: 0x9E520E),
        seasonWinter: Color(tenseigoHex: 0x3B45B0)
      )
    case (.light, .autumn, .admin):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0xF5F5F7),
        surface: Color(tenseigoHex: 0xFFFFFF),
        surfaceRaised: Color(tenseigoHex: 0xFFFFFF),
        surface2: Color(tenseigoHex: 0xEFEFF2),
        text: Color(tenseigoHex: 0x111113),
        textMuted: Color(tenseigoHex: 0x55555D),
        textSubtle: Color(tenseigoHex: 0x6A6A72),
        primary: Color(tenseigoHex: 0x111113),
        onPrimary: Color(tenseigoHex: 0xFFFFFF),
        accent: Color(tenseigoHex: 0x2E5BDB),
        accentStrong: Color(tenseigoHex: 0x2E5BDB),
        accentSoft: Color(tenseigoHex: 0xE8EEFC),
        selection: Color(tenseigoHex: 0xFCEBD7),
        wash: Color(tenseigoHex: 0xE8EEFC),
        onAccent: Color(tenseigoHex: 0xFFFFFF),
        correct: Color(tenseigoHex: 0xD23F27),
        correctSoft: Color(tenseigoHex: 0xFDEEEA),
        onCorrect: Color(tenseigoHex: 0xFFFFFF),
        wrong: Color(tenseigoHex: 0x5B6478),
        wrongSoft: Color(tenseigoHex: 0xEEF0F4),
        onWrong: Color(tenseigoHex: 0xFFFFFF),
        border: Color(tenseigoHex: 0xE4E4E9),
        borderStrong: Color(tenseigoHex: 0xD1D1D8),
        borderInput: Color(tenseigoHex: 0x87878E),
        knob: Color(tenseigoHex: 0xFFFFFF),
        danger: Color(tenseigoHex: 0xC8203F),
        dangerSoft: Color(tenseigoHex: 0xF9E9EC),
        onDanger: Color(tenseigoHex: 0xFFFFFF),
        success: Color(tenseigoHex: 0x177A41),
        successSoft: Color(tenseigoHex: 0xE5F4EB),
        warning: Color(tenseigoHex: 0x8C5300),
        warningSoft: Color(tenseigoHex: 0xFBF0DD),
        focus: Color(tenseigoHex: 0x2E5BDB),
        furigana: Color(tenseigoHex: 0x55555D),
        pron: Color(tenseigoHex: 0x55555D),
        scrim: Color(tenseigoHex: 0x111113, opacity: 0.22),
        seasonSpring: Color(tenseigoHex: 0xB3365F),
        seasonSummer: Color(tenseigoHex: 0x0A7393),
        seasonAutumn: Color(tenseigoHex: 0x9E520E),
        seasonWinter: Color(tenseigoHex: 0x3B45B0)
      )
    case (.light, .winter, .app):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0xF5F5F7),
        surface: Color(tenseigoHex: 0xFFFFFF),
        surfaceRaised: Color(tenseigoHex: 0xFFFFFF),
        surface2: Color(tenseigoHex: 0xEFEFF2),
        text: Color(tenseigoHex: 0x111113),
        textMuted: Color(tenseigoHex: 0x55555D),
        textSubtle: Color(tenseigoHex: 0x6A6A72),
        primary: Color(tenseigoHex: 0x111113),
        onPrimary: Color(tenseigoHex: 0xFFFFFF),
        accent: Color(tenseigoHex: 0x4F5BD5),
        accentStrong: Color(tenseigoHex: 0x3B45B0),
        accentSoft: Color(tenseigoHex: 0xE4E6FA),
        selection: Color(tenseigoHex: 0xE4E6FA),
        wash: Color(tenseigoHex: 0xDFE2FA),
        onAccent: Color(tenseigoHex: 0xFFFFFF),
        correct: Color(tenseigoHex: 0xD23F27),
        correctSoft: Color(tenseigoHex: 0xFDEEEA),
        onCorrect: Color(tenseigoHex: 0xFFFFFF),
        wrong: Color(tenseigoHex: 0x5B6478),
        wrongSoft: Color(tenseigoHex: 0xEEF0F4),
        onWrong: Color(tenseigoHex: 0xFFFFFF),
        border: Color(tenseigoHex: 0xE4E4E9),
        borderStrong: Color(tenseigoHex: 0xD1D1D8),
        borderInput: Color(tenseigoHex: 0x87878E),
        knob: Color(tenseigoHex: 0xFFFFFF),
        danger: Color(tenseigoHex: 0xC8203F),
        dangerSoft: Color(tenseigoHex: 0xF9E9EC),
        onDanger: Color(tenseigoHex: 0xFFFFFF),
        success: Color(tenseigoHex: 0x177A41),
        successSoft: Color(tenseigoHex: 0xE5F4EB),
        warning: Color(tenseigoHex: 0x8C5300),
        warningSoft: Color(tenseigoHex: 0xFBF0DD),
        focus: Color(tenseigoHex: 0x3B45B0),
        furigana: Color(tenseigoHex: 0x55555D),
        pron: Color(tenseigoHex: 0x55555D),
        scrim: Color(tenseigoHex: 0x111113, opacity: 0.22),
        seasonSpring: Color(tenseigoHex: 0xB3365F),
        seasonSummer: Color(tenseigoHex: 0x0A7393),
        seasonAutumn: Color(tenseigoHex: 0x9E520E),
        seasonWinter: Color(tenseigoHex: 0x3B45B0)
      )
    case (.light, .winter, .site):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0xF5F5F7),
        surface: Color(tenseigoHex: 0xFFFFFF),
        surfaceRaised: Color(tenseigoHex: 0xFFFFFF),
        surface2: Color(tenseigoHex: 0xEFEFF2),
        text: Color(tenseigoHex: 0x111113),
        textMuted: Color(tenseigoHex: 0x55555D),
        textSubtle: Color(tenseigoHex: 0x6A6A72),
        primary: Color(tenseigoHex: 0x111113),
        onPrimary: Color(tenseigoHex: 0xFFFFFF),
        accent: Color(tenseigoHex: 0x4F5BD5),
        accentStrong: Color(tenseigoHex: 0x3B45B0),
        accentSoft: Color(tenseigoHex: 0xE4E6FA),
        selection: Color(tenseigoHex: 0xE4E6FA),
        wash: Color(tenseigoHex: 0xDFE2FA),
        onAccent: Color(tenseigoHex: 0xFFFFFF),
        correct: Color(tenseigoHex: 0xD23F27),
        correctSoft: Color(tenseigoHex: 0xFDEEEA),
        onCorrect: Color(tenseigoHex: 0xFFFFFF),
        wrong: Color(tenseigoHex: 0x5B6478),
        wrongSoft: Color(tenseigoHex: 0xEEF0F4),
        onWrong: Color(tenseigoHex: 0xFFFFFF),
        border: Color(tenseigoHex: 0xE4E4E9),
        borderStrong: Color(tenseigoHex: 0xD1D1D8),
        borderInput: Color(tenseigoHex: 0x87878E),
        knob: Color(tenseigoHex: 0xFFFFFF),
        danger: Color(tenseigoHex: 0xC8203F),
        dangerSoft: Color(tenseigoHex: 0xF9E9EC),
        onDanger: Color(tenseigoHex: 0xFFFFFF),
        success: Color(tenseigoHex: 0x177A41),
        successSoft: Color(tenseigoHex: 0xE5F4EB),
        warning: Color(tenseigoHex: 0x8C5300),
        warningSoft: Color(tenseigoHex: 0xFBF0DD),
        focus: Color(tenseigoHex: 0x3B45B0),
        furigana: Color(tenseigoHex: 0x55555D),
        pron: Color(tenseigoHex: 0x55555D),
        scrim: Color(tenseigoHex: 0x111113, opacity: 0.22),
        seasonSpring: Color(tenseigoHex: 0xB3365F),
        seasonSummer: Color(tenseigoHex: 0x0A7393),
        seasonAutumn: Color(tenseigoHex: 0x9E520E),
        seasonWinter: Color(tenseigoHex: 0x3B45B0)
      )
    case (.light, .winter, .admin):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0xF5F5F7),
        surface: Color(tenseigoHex: 0xFFFFFF),
        surfaceRaised: Color(tenseigoHex: 0xFFFFFF),
        surface2: Color(tenseigoHex: 0xEFEFF2),
        text: Color(tenseigoHex: 0x111113),
        textMuted: Color(tenseigoHex: 0x55555D),
        textSubtle: Color(tenseigoHex: 0x6A6A72),
        primary: Color(tenseigoHex: 0x111113),
        onPrimary: Color(tenseigoHex: 0xFFFFFF),
        accent: Color(tenseigoHex: 0x2E5BDB),
        accentStrong: Color(tenseigoHex: 0x2E5BDB),
        accentSoft: Color(tenseigoHex: 0xE8EEFC),
        selection: Color(tenseigoHex: 0xE4E6FA),
        wash: Color(tenseigoHex: 0xE8EEFC),
        onAccent: Color(tenseigoHex: 0xFFFFFF),
        correct: Color(tenseigoHex: 0xD23F27),
        correctSoft: Color(tenseigoHex: 0xFDEEEA),
        onCorrect: Color(tenseigoHex: 0xFFFFFF),
        wrong: Color(tenseigoHex: 0x5B6478),
        wrongSoft: Color(tenseigoHex: 0xEEF0F4),
        onWrong: Color(tenseigoHex: 0xFFFFFF),
        border: Color(tenseigoHex: 0xE4E4E9),
        borderStrong: Color(tenseigoHex: 0xD1D1D8),
        borderInput: Color(tenseigoHex: 0x87878E),
        knob: Color(tenseigoHex: 0xFFFFFF),
        danger: Color(tenseigoHex: 0xC8203F),
        dangerSoft: Color(tenseigoHex: 0xF9E9EC),
        onDanger: Color(tenseigoHex: 0xFFFFFF),
        success: Color(tenseigoHex: 0x177A41),
        successSoft: Color(tenseigoHex: 0xE5F4EB),
        warning: Color(tenseigoHex: 0x8C5300),
        warningSoft: Color(tenseigoHex: 0xFBF0DD),
        focus: Color(tenseigoHex: 0x2E5BDB),
        furigana: Color(tenseigoHex: 0x55555D),
        pron: Color(tenseigoHex: 0x55555D),
        scrim: Color(tenseigoHex: 0x111113, opacity: 0.22),
        seasonSpring: Color(tenseigoHex: 0xB3365F),
        seasonSummer: Color(tenseigoHex: 0x0A7393),
        seasonAutumn: Color(tenseigoHex: 0x9E520E),
        seasonWinter: Color(tenseigoHex: 0x3B45B0)
      )
    case (.dark, .spring, .app):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0x0A0A0B),
        surface: Color(tenseigoHex: 0x141416),
        surfaceRaised: Color(tenseigoHex: 0x1E1E21),
        surface2: Color(tenseigoHex: 0x232327),
        text: Color(tenseigoHex: 0xF3F3F5),
        textMuted: Color(tenseigoHex: 0xA3A3AC),
        textSubtle: Color(tenseigoHex: 0x8C8C95),
        primary: Color(tenseigoHex: 0xF3F3F5),
        onPrimary: Color(tenseigoHex: 0x111113),
        accent: Color(tenseigoHex: 0xF28DB0),
        accentStrong: Color(tenseigoHex: 0xF7A9C4),
        accentSoft: Color(tenseigoHex: 0x3A1724),
        selection: Color(tenseigoHex: 0xB3365F),
        wash: Color(tenseigoHex: 0x2B1019),
        onAccent: Color(tenseigoHex: 0x111113),
        correct: Color(tenseigoHex: 0xFF7A63),
        correctSoft: Color(tenseigoHex: 0x3A1A14),
        onCorrect: Color(tenseigoHex: 0x111113),
        wrong: Color(tenseigoHex: 0xA3ABBD),
        wrongSoft: Color(tenseigoHex: 0x1F232C),
        onWrong: Color(tenseigoHex: 0x111113),
        border: Color(tenseigoHex: 0x26262B),
        borderStrong: Color(tenseigoHex: 0x3A3A41),
        borderInput: Color(tenseigoHex: 0x6F6F76),
        knob: Color(tenseigoHex: 0x111113),
        danger: Color(tenseigoHex: 0xFF6B85),
        dangerSoft: Color(tenseigoHex: 0x352026),
        onDanger: Color(tenseigoHex: 0x111113),
        success: Color(tenseigoHex: 0x5BD08F),
        successSoft: Color(tenseigoHex: 0x14301F),
        warning: Color(tenseigoHex: 0xF2B85C),
        warningSoft: Color(tenseigoHex: 0x33260D),
        focus: Color(tenseigoHex: 0xF7A9C4),
        furigana: Color(tenseigoHex: 0xA3A3AC),
        pron: Color(tenseigoHex: 0xA3A3AC),
        scrim: Color(tenseigoHex: 0x000000, opacity: 0.5),
        seasonSpring: Color(tenseigoHex: 0xF7A9C4),
        seasonSummer: Color(tenseigoHex: 0x8AD8EF),
        seasonAutumn: Color(tenseigoHex: 0xF4BF85),
        seasonWinter: Color(tenseigoHex: 0xAEB4F6)
      )
    case (.dark, .spring, .site):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0x0A0A0B),
        surface: Color(tenseigoHex: 0x141416),
        surfaceRaised: Color(tenseigoHex: 0x1E1E21),
        surface2: Color(tenseigoHex: 0x232327),
        text: Color(tenseigoHex: 0xF3F3F5),
        textMuted: Color(tenseigoHex: 0xA3A3AC),
        textSubtle: Color(tenseigoHex: 0x8C8C95),
        primary: Color(tenseigoHex: 0xF3F3F5),
        onPrimary: Color(tenseigoHex: 0x111113),
        accent: Color(tenseigoHex: 0xF28DB0),
        accentStrong: Color(tenseigoHex: 0xF7A9C4),
        accentSoft: Color(tenseigoHex: 0x3A1724),
        selection: Color(tenseigoHex: 0xB3365F),
        wash: Color(tenseigoHex: 0x2B1019),
        onAccent: Color(tenseigoHex: 0x111113),
        correct: Color(tenseigoHex: 0xFF7A63),
        correctSoft: Color(tenseigoHex: 0x3A1A14),
        onCorrect: Color(tenseigoHex: 0x111113),
        wrong: Color(tenseigoHex: 0xA3ABBD),
        wrongSoft: Color(tenseigoHex: 0x1F232C),
        onWrong: Color(tenseigoHex: 0x111113),
        border: Color(tenseigoHex: 0x26262B),
        borderStrong: Color(tenseigoHex: 0x3A3A41),
        borderInput: Color(tenseigoHex: 0x6F6F76),
        knob: Color(tenseigoHex: 0x111113),
        danger: Color(tenseigoHex: 0xFF6B85),
        dangerSoft: Color(tenseigoHex: 0x352026),
        onDanger: Color(tenseigoHex: 0x111113),
        success: Color(tenseigoHex: 0x5BD08F),
        successSoft: Color(tenseigoHex: 0x14301F),
        warning: Color(tenseigoHex: 0xF2B85C),
        warningSoft: Color(tenseigoHex: 0x33260D),
        focus: Color(tenseigoHex: 0xF7A9C4),
        furigana: Color(tenseigoHex: 0xA3A3AC),
        pron: Color(tenseigoHex: 0xA3A3AC),
        scrim: Color(tenseigoHex: 0x000000, opacity: 0.5),
        seasonSpring: Color(tenseigoHex: 0xF7A9C4),
        seasonSummer: Color(tenseigoHex: 0x8AD8EF),
        seasonAutumn: Color(tenseigoHex: 0xF4BF85),
        seasonWinter: Color(tenseigoHex: 0xAEB4F6)
      )
    case (.dark, .spring, .admin):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0x0A0A0B),
        surface: Color(tenseigoHex: 0x141416),
        surfaceRaised: Color(tenseigoHex: 0x1E1E21),
        surface2: Color(tenseigoHex: 0x232327),
        text: Color(tenseigoHex: 0xF3F3F5),
        textMuted: Color(tenseigoHex: 0xA3A3AC),
        textSubtle: Color(tenseigoHex: 0x8C8C95),
        primary: Color(tenseigoHex: 0xF3F3F5),
        onPrimary: Color(tenseigoHex: 0x111113),
        accent: Color(tenseigoHex: 0x7C9BFF),
        accentStrong: Color(tenseigoHex: 0x9DB4FF),
        accentSoft: Color(tenseigoHex: 0x1A2547),
        selection: Color(tenseigoHex: 0xB3365F),
        wash: Color(tenseigoHex: 0x1A2547),
        onAccent: Color(tenseigoHex: 0x0A0A0B),
        correct: Color(tenseigoHex: 0xFF7A63),
        correctSoft: Color(tenseigoHex: 0x3A1A14),
        onCorrect: Color(tenseigoHex: 0x111113),
        wrong: Color(tenseigoHex: 0xA3ABBD),
        wrongSoft: Color(tenseigoHex: 0x1F232C),
        onWrong: Color(tenseigoHex: 0x111113),
        border: Color(tenseigoHex: 0x26262B),
        borderStrong: Color(tenseigoHex: 0x3A3A41),
        borderInput: Color(tenseigoHex: 0x6F6F76),
        knob: Color(tenseigoHex: 0x111113),
        danger: Color(tenseigoHex: 0xFF6B85),
        dangerSoft: Color(tenseigoHex: 0x352026),
        onDanger: Color(tenseigoHex: 0x111113),
        success: Color(tenseigoHex: 0x5BD08F),
        successSoft: Color(tenseigoHex: 0x14301F),
        warning: Color(tenseigoHex: 0xF2B85C),
        warningSoft: Color(tenseigoHex: 0x33260D),
        focus: Color(tenseigoHex: 0x9DB4FF),
        furigana: Color(tenseigoHex: 0xA3A3AC),
        pron: Color(tenseigoHex: 0xA3A3AC),
        scrim: Color(tenseigoHex: 0x000000, opacity: 0.5),
        seasonSpring: Color(tenseigoHex: 0xF7A9C4),
        seasonSummer: Color(tenseigoHex: 0x8AD8EF),
        seasonAutumn: Color(tenseigoHex: 0xF4BF85),
        seasonWinter: Color(tenseigoHex: 0xAEB4F6)
      )
    case (.dark, .summer, .app):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0x0A0A0B),
        surface: Color(tenseigoHex: 0x141416),
        surfaceRaised: Color(tenseigoHex: 0x1E1E21),
        surface2: Color(tenseigoHex: 0x232327),
        text: Color(tenseigoHex: 0xF3F3F5),
        textMuted: Color(tenseigoHex: 0xA3A3AC),
        textSubtle: Color(tenseigoHex: 0x8C8C95),
        primary: Color(tenseigoHex: 0xF3F3F5),
        onPrimary: Color(tenseigoHex: 0x111113),
        accent: Color(tenseigoHex: 0x4FC3E6),
        accentStrong: Color(tenseigoHex: 0x8AD8EF),
        accentSoft: Color(tenseigoHex: 0x0D2C36),
        selection: Color(tenseigoHex: 0x0A7393),
        wash: Color(tenseigoHex: 0x0A2129),
        onAccent: Color(tenseigoHex: 0x111113),
        correct: Color(tenseigoHex: 0xFF7A63),
        correctSoft: Color(tenseigoHex: 0x3A1A14),
        onCorrect: Color(tenseigoHex: 0x111113),
        wrong: Color(tenseigoHex: 0xA3ABBD),
        wrongSoft: Color(tenseigoHex: 0x1F232C),
        onWrong: Color(tenseigoHex: 0x111113),
        border: Color(tenseigoHex: 0x26262B),
        borderStrong: Color(tenseigoHex: 0x3A3A41),
        borderInput: Color(tenseigoHex: 0x6F6F76),
        knob: Color(tenseigoHex: 0x111113),
        danger: Color(tenseigoHex: 0xFF6B85),
        dangerSoft: Color(tenseigoHex: 0x352026),
        onDanger: Color(tenseigoHex: 0x111113),
        success: Color(tenseigoHex: 0x5BD08F),
        successSoft: Color(tenseigoHex: 0x14301F),
        warning: Color(tenseigoHex: 0xF2B85C),
        warningSoft: Color(tenseigoHex: 0x33260D),
        focus: Color(tenseigoHex: 0x8AD8EF),
        furigana: Color(tenseigoHex: 0xA3A3AC),
        pron: Color(tenseigoHex: 0xA3A3AC),
        scrim: Color(tenseigoHex: 0x000000, opacity: 0.5),
        seasonSpring: Color(tenseigoHex: 0xF7A9C4),
        seasonSummer: Color(tenseigoHex: 0x8AD8EF),
        seasonAutumn: Color(tenseigoHex: 0xF4BF85),
        seasonWinter: Color(tenseigoHex: 0xAEB4F6)
      )
    case (.dark, .summer, .site):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0x0A0A0B),
        surface: Color(tenseigoHex: 0x141416),
        surfaceRaised: Color(tenseigoHex: 0x1E1E21),
        surface2: Color(tenseigoHex: 0x232327),
        text: Color(tenseigoHex: 0xF3F3F5),
        textMuted: Color(tenseigoHex: 0xA3A3AC),
        textSubtle: Color(tenseigoHex: 0x8C8C95),
        primary: Color(tenseigoHex: 0xF3F3F5),
        onPrimary: Color(tenseigoHex: 0x111113),
        accent: Color(tenseigoHex: 0x4FC3E6),
        accentStrong: Color(tenseigoHex: 0x8AD8EF),
        accentSoft: Color(tenseigoHex: 0x0D2C36),
        selection: Color(tenseigoHex: 0x0A7393),
        wash: Color(tenseigoHex: 0x0A2129),
        onAccent: Color(tenseigoHex: 0x111113),
        correct: Color(tenseigoHex: 0xFF7A63),
        correctSoft: Color(tenseigoHex: 0x3A1A14),
        onCorrect: Color(tenseigoHex: 0x111113),
        wrong: Color(tenseigoHex: 0xA3ABBD),
        wrongSoft: Color(tenseigoHex: 0x1F232C),
        onWrong: Color(tenseigoHex: 0x111113),
        border: Color(tenseigoHex: 0x26262B),
        borderStrong: Color(tenseigoHex: 0x3A3A41),
        borderInput: Color(tenseigoHex: 0x6F6F76),
        knob: Color(tenseigoHex: 0x111113),
        danger: Color(tenseigoHex: 0xFF6B85),
        dangerSoft: Color(tenseigoHex: 0x352026),
        onDanger: Color(tenseigoHex: 0x111113),
        success: Color(tenseigoHex: 0x5BD08F),
        successSoft: Color(tenseigoHex: 0x14301F),
        warning: Color(tenseigoHex: 0xF2B85C),
        warningSoft: Color(tenseigoHex: 0x33260D),
        focus: Color(tenseigoHex: 0x8AD8EF),
        furigana: Color(tenseigoHex: 0xA3A3AC),
        pron: Color(tenseigoHex: 0xA3A3AC),
        scrim: Color(tenseigoHex: 0x000000, opacity: 0.5),
        seasonSpring: Color(tenseigoHex: 0xF7A9C4),
        seasonSummer: Color(tenseigoHex: 0x8AD8EF),
        seasonAutumn: Color(tenseigoHex: 0xF4BF85),
        seasonWinter: Color(tenseigoHex: 0xAEB4F6)
      )
    case (.dark, .summer, .admin):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0x0A0A0B),
        surface: Color(tenseigoHex: 0x141416),
        surfaceRaised: Color(tenseigoHex: 0x1E1E21),
        surface2: Color(tenseigoHex: 0x232327),
        text: Color(tenseigoHex: 0xF3F3F5),
        textMuted: Color(tenseigoHex: 0xA3A3AC),
        textSubtle: Color(tenseigoHex: 0x8C8C95),
        primary: Color(tenseigoHex: 0xF3F3F5),
        onPrimary: Color(tenseigoHex: 0x111113),
        accent: Color(tenseigoHex: 0x7C9BFF),
        accentStrong: Color(tenseigoHex: 0x9DB4FF),
        accentSoft: Color(tenseigoHex: 0x1A2547),
        selection: Color(tenseigoHex: 0x0A7393),
        wash: Color(tenseigoHex: 0x1A2547),
        onAccent: Color(tenseigoHex: 0x0A0A0B),
        correct: Color(tenseigoHex: 0xFF7A63),
        correctSoft: Color(tenseigoHex: 0x3A1A14),
        onCorrect: Color(tenseigoHex: 0x111113),
        wrong: Color(tenseigoHex: 0xA3ABBD),
        wrongSoft: Color(tenseigoHex: 0x1F232C),
        onWrong: Color(tenseigoHex: 0x111113),
        border: Color(tenseigoHex: 0x26262B),
        borderStrong: Color(tenseigoHex: 0x3A3A41),
        borderInput: Color(tenseigoHex: 0x6F6F76),
        knob: Color(tenseigoHex: 0x111113),
        danger: Color(tenseigoHex: 0xFF6B85),
        dangerSoft: Color(tenseigoHex: 0x352026),
        onDanger: Color(tenseigoHex: 0x111113),
        success: Color(tenseigoHex: 0x5BD08F),
        successSoft: Color(tenseigoHex: 0x14301F),
        warning: Color(tenseigoHex: 0xF2B85C),
        warningSoft: Color(tenseigoHex: 0x33260D),
        focus: Color(tenseigoHex: 0x9DB4FF),
        furigana: Color(tenseigoHex: 0xA3A3AC),
        pron: Color(tenseigoHex: 0xA3A3AC),
        scrim: Color(tenseigoHex: 0x000000, opacity: 0.5),
        seasonSpring: Color(tenseigoHex: 0xF7A9C4),
        seasonSummer: Color(tenseigoHex: 0x8AD8EF),
        seasonAutumn: Color(tenseigoHex: 0xF4BF85),
        seasonWinter: Color(tenseigoHex: 0xAEB4F6)
      )
    case (.dark, .autumn, .app):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0x0A0A0B),
        surface: Color(tenseigoHex: 0x141416),
        surfaceRaised: Color(tenseigoHex: 0x1E1E21),
        surface2: Color(tenseigoHex: 0x232327),
        text: Color(tenseigoHex: 0xF3F3F5),
        textMuted: Color(tenseigoHex: 0xA3A3AC),
        textSubtle: Color(tenseigoHex: 0x8C8C95),
        primary: Color(tenseigoHex: 0xF3F3F5),
        onPrimary: Color(tenseigoHex: 0x111113),
        accent: Color(tenseigoHex: 0xEDA155),
        accentStrong: Color(tenseigoHex: 0xF4BF85),
        accentSoft: Color(tenseigoHex: 0x34230F),
        selection: Color(tenseigoHex: 0x9E520E),
        wash: Color(tenseigoHex: 0x27190A),
        onAccent: Color(tenseigoHex: 0x111113),
        correct: Color(tenseigoHex: 0xFF7A63),
        correctSoft: Color(tenseigoHex: 0x3A1A14),
        onCorrect: Color(tenseigoHex: 0x111113),
        wrong: Color(tenseigoHex: 0xA3ABBD),
        wrongSoft: Color(tenseigoHex: 0x1F232C),
        onWrong: Color(tenseigoHex: 0x111113),
        border: Color(tenseigoHex: 0x26262B),
        borderStrong: Color(tenseigoHex: 0x3A3A41),
        borderInput: Color(tenseigoHex: 0x6F6F76),
        knob: Color(tenseigoHex: 0x111113),
        danger: Color(tenseigoHex: 0xFF6B85),
        dangerSoft: Color(tenseigoHex: 0x352026),
        onDanger: Color(tenseigoHex: 0x111113),
        success: Color(tenseigoHex: 0x5BD08F),
        successSoft: Color(tenseigoHex: 0x14301F),
        warning: Color(tenseigoHex: 0xF2B85C),
        warningSoft: Color(tenseigoHex: 0x33260D),
        focus: Color(tenseigoHex: 0xF4BF85),
        furigana: Color(tenseigoHex: 0xA3A3AC),
        pron: Color(tenseigoHex: 0xA3A3AC),
        scrim: Color(tenseigoHex: 0x000000, opacity: 0.5),
        seasonSpring: Color(tenseigoHex: 0xF7A9C4),
        seasonSummer: Color(tenseigoHex: 0x8AD8EF),
        seasonAutumn: Color(tenseigoHex: 0xF4BF85),
        seasonWinter: Color(tenseigoHex: 0xAEB4F6)
      )
    case (.dark, .autumn, .site):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0x0A0A0B),
        surface: Color(tenseigoHex: 0x141416),
        surfaceRaised: Color(tenseigoHex: 0x1E1E21),
        surface2: Color(tenseigoHex: 0x232327),
        text: Color(tenseigoHex: 0xF3F3F5),
        textMuted: Color(tenseigoHex: 0xA3A3AC),
        textSubtle: Color(tenseigoHex: 0x8C8C95),
        primary: Color(tenseigoHex: 0xF3F3F5),
        onPrimary: Color(tenseigoHex: 0x111113),
        accent: Color(tenseigoHex: 0xEDA155),
        accentStrong: Color(tenseigoHex: 0xF4BF85),
        accentSoft: Color(tenseigoHex: 0x34230F),
        selection: Color(tenseigoHex: 0x9E520E),
        wash: Color(tenseigoHex: 0x27190A),
        onAccent: Color(tenseigoHex: 0x111113),
        correct: Color(tenseigoHex: 0xFF7A63),
        correctSoft: Color(tenseigoHex: 0x3A1A14),
        onCorrect: Color(tenseigoHex: 0x111113),
        wrong: Color(tenseigoHex: 0xA3ABBD),
        wrongSoft: Color(tenseigoHex: 0x1F232C),
        onWrong: Color(tenseigoHex: 0x111113),
        border: Color(tenseigoHex: 0x26262B),
        borderStrong: Color(tenseigoHex: 0x3A3A41),
        borderInput: Color(tenseigoHex: 0x6F6F76),
        knob: Color(tenseigoHex: 0x111113),
        danger: Color(tenseigoHex: 0xFF6B85),
        dangerSoft: Color(tenseigoHex: 0x352026),
        onDanger: Color(tenseigoHex: 0x111113),
        success: Color(tenseigoHex: 0x5BD08F),
        successSoft: Color(tenseigoHex: 0x14301F),
        warning: Color(tenseigoHex: 0xF2B85C),
        warningSoft: Color(tenseigoHex: 0x33260D),
        focus: Color(tenseigoHex: 0xF4BF85),
        furigana: Color(tenseigoHex: 0xA3A3AC),
        pron: Color(tenseigoHex: 0xA3A3AC),
        scrim: Color(tenseigoHex: 0x000000, opacity: 0.5),
        seasonSpring: Color(tenseigoHex: 0xF7A9C4),
        seasonSummer: Color(tenseigoHex: 0x8AD8EF),
        seasonAutumn: Color(tenseigoHex: 0xF4BF85),
        seasonWinter: Color(tenseigoHex: 0xAEB4F6)
      )
    case (.dark, .autumn, .admin):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0x0A0A0B),
        surface: Color(tenseigoHex: 0x141416),
        surfaceRaised: Color(tenseigoHex: 0x1E1E21),
        surface2: Color(tenseigoHex: 0x232327),
        text: Color(tenseigoHex: 0xF3F3F5),
        textMuted: Color(tenseigoHex: 0xA3A3AC),
        textSubtle: Color(tenseigoHex: 0x8C8C95),
        primary: Color(tenseigoHex: 0xF3F3F5),
        onPrimary: Color(tenseigoHex: 0x111113),
        accent: Color(tenseigoHex: 0x7C9BFF),
        accentStrong: Color(tenseigoHex: 0x9DB4FF),
        accentSoft: Color(tenseigoHex: 0x1A2547),
        selection: Color(tenseigoHex: 0x9E520E),
        wash: Color(tenseigoHex: 0x1A2547),
        onAccent: Color(tenseigoHex: 0x0A0A0B),
        correct: Color(tenseigoHex: 0xFF7A63),
        correctSoft: Color(tenseigoHex: 0x3A1A14),
        onCorrect: Color(tenseigoHex: 0x111113),
        wrong: Color(tenseigoHex: 0xA3ABBD),
        wrongSoft: Color(tenseigoHex: 0x1F232C),
        onWrong: Color(tenseigoHex: 0x111113),
        border: Color(tenseigoHex: 0x26262B),
        borderStrong: Color(tenseigoHex: 0x3A3A41),
        borderInput: Color(tenseigoHex: 0x6F6F76),
        knob: Color(tenseigoHex: 0x111113),
        danger: Color(tenseigoHex: 0xFF6B85),
        dangerSoft: Color(tenseigoHex: 0x352026),
        onDanger: Color(tenseigoHex: 0x111113),
        success: Color(tenseigoHex: 0x5BD08F),
        successSoft: Color(tenseigoHex: 0x14301F),
        warning: Color(tenseigoHex: 0xF2B85C),
        warningSoft: Color(tenseigoHex: 0x33260D),
        focus: Color(tenseigoHex: 0x9DB4FF),
        furigana: Color(tenseigoHex: 0xA3A3AC),
        pron: Color(tenseigoHex: 0xA3A3AC),
        scrim: Color(tenseigoHex: 0x000000, opacity: 0.5),
        seasonSpring: Color(tenseigoHex: 0xF7A9C4),
        seasonSummer: Color(tenseigoHex: 0x8AD8EF),
        seasonAutumn: Color(tenseigoHex: 0xF4BF85),
        seasonWinter: Color(tenseigoHex: 0xAEB4F6)
      )
    case (.dark, .winter, .app):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0x0A0A0B),
        surface: Color(tenseigoHex: 0x141416),
        surfaceRaised: Color(tenseigoHex: 0x1E1E21),
        surface2: Color(tenseigoHex: 0x232327),
        text: Color(tenseigoHex: 0xF3F3F5),
        textMuted: Color(tenseigoHex: 0xA3A3AC),
        textSubtle: Color(tenseigoHex: 0x8C8C95),
        primary: Color(tenseigoHex: 0xF3F3F5),
        onPrimary: Color(tenseigoHex: 0x111113),
        accent: Color(tenseigoHex: 0x8C95F0),
        accentStrong: Color(tenseigoHex: 0xAEB4F6),
        accentSoft: Color(tenseigoHex: 0x1C1F47),
        selection: Color(tenseigoHex: 0x3B45B0),
        wash: Color(tenseigoHex: 0x151735),
        onAccent: Color(tenseigoHex: 0x111113),
        correct: Color(tenseigoHex: 0xFF7A63),
        correctSoft: Color(tenseigoHex: 0x3A1A14),
        onCorrect: Color(tenseigoHex: 0x111113),
        wrong: Color(tenseigoHex: 0xA3ABBD),
        wrongSoft: Color(tenseigoHex: 0x1F232C),
        onWrong: Color(tenseigoHex: 0x111113),
        border: Color(tenseigoHex: 0x26262B),
        borderStrong: Color(tenseigoHex: 0x3A3A41),
        borderInput: Color(tenseigoHex: 0x6F6F76),
        knob: Color(tenseigoHex: 0x111113),
        danger: Color(tenseigoHex: 0xFF6B85),
        dangerSoft: Color(tenseigoHex: 0x352026),
        onDanger: Color(tenseigoHex: 0x111113),
        success: Color(tenseigoHex: 0x5BD08F),
        successSoft: Color(tenseigoHex: 0x14301F),
        warning: Color(tenseigoHex: 0xF2B85C),
        warningSoft: Color(tenseigoHex: 0x33260D),
        focus: Color(tenseigoHex: 0xAEB4F6),
        furigana: Color(tenseigoHex: 0xA3A3AC),
        pron: Color(tenseigoHex: 0xA3A3AC),
        scrim: Color(tenseigoHex: 0x000000, opacity: 0.5),
        seasonSpring: Color(tenseigoHex: 0xF7A9C4),
        seasonSummer: Color(tenseigoHex: 0x8AD8EF),
        seasonAutumn: Color(tenseigoHex: 0xF4BF85),
        seasonWinter: Color(tenseigoHex: 0xAEB4F6)
      )
    case (.dark, .winter, .site):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0x0A0A0B),
        surface: Color(tenseigoHex: 0x141416),
        surfaceRaised: Color(tenseigoHex: 0x1E1E21),
        surface2: Color(tenseigoHex: 0x232327),
        text: Color(tenseigoHex: 0xF3F3F5),
        textMuted: Color(tenseigoHex: 0xA3A3AC),
        textSubtle: Color(tenseigoHex: 0x8C8C95),
        primary: Color(tenseigoHex: 0xF3F3F5),
        onPrimary: Color(tenseigoHex: 0x111113),
        accent: Color(tenseigoHex: 0x8C95F0),
        accentStrong: Color(tenseigoHex: 0xAEB4F6),
        accentSoft: Color(tenseigoHex: 0x1C1F47),
        selection: Color(tenseigoHex: 0x3B45B0),
        wash: Color(tenseigoHex: 0x151735),
        onAccent: Color(tenseigoHex: 0x111113),
        correct: Color(tenseigoHex: 0xFF7A63),
        correctSoft: Color(tenseigoHex: 0x3A1A14),
        onCorrect: Color(tenseigoHex: 0x111113),
        wrong: Color(tenseigoHex: 0xA3ABBD),
        wrongSoft: Color(tenseigoHex: 0x1F232C),
        onWrong: Color(tenseigoHex: 0x111113),
        border: Color(tenseigoHex: 0x26262B),
        borderStrong: Color(tenseigoHex: 0x3A3A41),
        borderInput: Color(tenseigoHex: 0x6F6F76),
        knob: Color(tenseigoHex: 0x111113),
        danger: Color(tenseigoHex: 0xFF6B85),
        dangerSoft: Color(tenseigoHex: 0x352026),
        onDanger: Color(tenseigoHex: 0x111113),
        success: Color(tenseigoHex: 0x5BD08F),
        successSoft: Color(tenseigoHex: 0x14301F),
        warning: Color(tenseigoHex: 0xF2B85C),
        warningSoft: Color(tenseigoHex: 0x33260D),
        focus: Color(tenseigoHex: 0xAEB4F6),
        furigana: Color(tenseigoHex: 0xA3A3AC),
        pron: Color(tenseigoHex: 0xA3A3AC),
        scrim: Color(tenseigoHex: 0x000000, opacity: 0.5),
        seasonSpring: Color(tenseigoHex: 0xF7A9C4),
        seasonSummer: Color(tenseigoHex: 0x8AD8EF),
        seasonAutumn: Color(tenseigoHex: 0xF4BF85),
        seasonWinter: Color(tenseigoHex: 0xAEB4F6)
      )
    case (.dark, .winter, .admin):
      return TenseigoColors(
        bg: Color(tenseigoHex: 0x0A0A0B),
        surface: Color(tenseigoHex: 0x141416),
        surfaceRaised: Color(tenseigoHex: 0x1E1E21),
        surface2: Color(tenseigoHex: 0x232327),
        text: Color(tenseigoHex: 0xF3F3F5),
        textMuted: Color(tenseigoHex: 0xA3A3AC),
        textSubtle: Color(tenseigoHex: 0x8C8C95),
        primary: Color(tenseigoHex: 0xF3F3F5),
        onPrimary: Color(tenseigoHex: 0x111113),
        accent: Color(tenseigoHex: 0x7C9BFF),
        accentStrong: Color(tenseigoHex: 0x9DB4FF),
        accentSoft: Color(tenseigoHex: 0x1A2547),
        selection: Color(tenseigoHex: 0x3B45B0),
        wash: Color(tenseigoHex: 0x1A2547),
        onAccent: Color(tenseigoHex: 0x0A0A0B),
        correct: Color(tenseigoHex: 0xFF7A63),
        correctSoft: Color(tenseigoHex: 0x3A1A14),
        onCorrect: Color(tenseigoHex: 0x111113),
        wrong: Color(tenseigoHex: 0xA3ABBD),
        wrongSoft: Color(tenseigoHex: 0x1F232C),
        onWrong: Color(tenseigoHex: 0x111113),
        border: Color(tenseigoHex: 0x26262B),
        borderStrong: Color(tenseigoHex: 0x3A3A41),
        borderInput: Color(tenseigoHex: 0x6F6F76),
        knob: Color(tenseigoHex: 0x111113),
        danger: Color(tenseigoHex: 0xFF6B85),
        dangerSoft: Color(tenseigoHex: 0x352026),
        onDanger: Color(tenseigoHex: 0x111113),
        success: Color(tenseigoHex: 0x5BD08F),
        successSoft: Color(tenseigoHex: 0x14301F),
        warning: Color(tenseigoHex: 0xF2B85C),
        warningSoft: Color(tenseigoHex: 0x33260D),
        focus: Color(tenseigoHex: 0x9DB4FF),
        furigana: Color(tenseigoHex: 0xA3A3AC),
        pron: Color(tenseigoHex: 0xA3A3AC),
        scrim: Color(tenseigoHex: 0x000000, opacity: 0.5),
        seasonSpring: Color(tenseigoHex: 0xF7A9C4),
        seasonSummer: Color(tenseigoHex: 0x8AD8EF),
        seasonAutumn: Color(tenseigoHex: 0xF4BF85),
        seasonWinter: Color(tenseigoHex: 0xAEB4F6)
      )
    }
  }
}

public struct TenseigoTextStyle: Sendable {
  public let size: CGFloat
  public let lineHeight: CGFloat
  public let weight: Font.Weight
  /// em 단위 자간 (size 를 곱해 tracking 으로 쓴다 — CSS letter-spacing 과 같다)
  public let trackingEm: CGFloat
}

public struct TenseigoTypeScale: Sendable {
  public let display: TenseigoTextStyle
  public let title: TenseigoTextStyle
  public let headline: TenseigoTextStyle
  public let jaLine: TenseigoTextStyle
  public let body: TenseigoTextStyle
  public let label: TenseigoTextStyle
  public let caption: TenseigoTextStyle
  public let pron: TenseigoTextStyle
  /// 후리가나 = 본문의 이 배율
  public let rubyScale: CGFloat
  /// 후리가나 최소 크기 — 후리가나 크기 = max(rubyMinSize, 본문 × rubyScale). Dynamic Type 배율은 쓰는 쪽에서 UIFontMetrics.scaledValue(for:) 로
  public let rubyMinSize: CGFloat
  /// 후리가나와 한자 사이 틈
  public let rubyGap: CGFloat
  /// 후리가나 줄의 위 여백
  public let rubyTop: CGFloat
  public let rubyWeight: Font.Weight
  /// em 단위 후리가나 자간
  public let rubyTrackingEm: CGFloat
  /// 입력칸 높이
  public let control: CGFloat

  public static func resolve(_ density: TenseigoDensity) -> TenseigoTypeScale {
    switch density {
    case .app:
      return TenseigoTypeScale(
        display: TenseigoTextStyle(size: 34, lineHeight: 42, weight: .bold, trackingEm: -0.03),
        title: TenseigoTextStyle(size: 26, lineHeight: 34, weight: .bold, trackingEm: -0.025),
        headline: TenseigoTextStyle(size: 20, lineHeight: 28, weight: .semibold, trackingEm: -0.015),
        jaLine: TenseigoTextStyle(size: 22, lineHeight: 38, weight: .medium, trackingEm: 0),
        body: TenseigoTextStyle(size: 17, lineHeight: 26, weight: .regular, trackingEm: -0.01),
        label: TenseigoTextStyle(size: 15, lineHeight: 20, weight: .semibold, trackingEm: -0.01),
        caption: TenseigoTextStyle(size: 13, lineHeight: 18, weight: .regular, trackingEm: 0),
        pron: TenseigoTextStyle(size: 13, lineHeight: 18, weight: .regular, trackingEm: 0.01),
        rubyScale: 0.5,
        rubyMinSize: 10,
        rubyGap: 2,
        rubyTop: 2.5,
        rubyWeight: .medium,
        rubyTrackingEm: 0.02,
        control: 48
      )
    case .site:
      return TenseigoTypeScale(
        display: TenseigoTextStyle(size: 56, lineHeight: 64, weight: .bold, trackingEm: -0.035),
        title: TenseigoTextStyle(size: 36, lineHeight: 44, weight: .bold, trackingEm: -0.025),
        headline: TenseigoTextStyle(size: 24, lineHeight: 32, weight: .semibold, trackingEm: -0.015),
        jaLine: TenseigoTextStyle(size: 22, lineHeight: 38, weight: .medium, trackingEm: 0),
        body: TenseigoTextStyle(size: 18, lineHeight: 28, weight: .regular, trackingEm: -0.01),
        label: TenseigoTextStyle(size: 15, lineHeight: 20, weight: .semibold, trackingEm: -0.01),
        caption: TenseigoTextStyle(size: 13, lineHeight: 18, weight: .regular, trackingEm: 0),
        pron: TenseigoTextStyle(size: 13, lineHeight: 18, weight: .regular, trackingEm: 0.01),
        rubyScale: 0.5,
        rubyMinSize: 10,
        rubyGap: 2,
        rubyTop: 2.5,
        rubyWeight: .medium,
        rubyTrackingEm: 0.02,
        control: 48
      )
    case .admin:
      return TenseigoTypeScale(
        display: TenseigoTextStyle(size: 26, lineHeight: 34, weight: .bold, trackingEm: -0.03),
        title: TenseigoTextStyle(size: 22, lineHeight: 30, weight: .bold, trackingEm: -0.025),
        headline: TenseigoTextStyle(size: 17, lineHeight: 24, weight: .semibold, trackingEm: -0.015),
        jaLine: TenseigoTextStyle(size: 16, lineHeight: 28, weight: .medium, trackingEm: 0),
        body: TenseigoTextStyle(size: 14, lineHeight: 20, weight: .regular, trackingEm: -0.01),
        label: TenseigoTextStyle(size: 13, lineHeight: 18, weight: .semibold, trackingEm: -0.01),
        caption: TenseigoTextStyle(size: 12, lineHeight: 16, weight: .regular, trackingEm: 0),
        pron: TenseigoTextStyle(size: 12, lineHeight: 16, weight: .regular, trackingEm: 0.01),
        rubyScale: 0.5,
        rubyMinSize: 10,
        rubyGap: 2,
        rubyTop: 2.5,
        rubyWeight: .medium,
        rubyTrackingEm: 0.02,
        control: 36
      )
    }
  }
}

public enum TenseigoSpace {
  public static var s1: CGFloat { 4 }
  public static var s2: CGFloat { 8 }
  public static var s3: CGFloat { 12 }
  public static var s4: CGFloat { 16 }
  public static var s5: CGFloat { 20 }
  public static var s6: CGFloat { 24 }
  public static var s8: CGFloat { 32 }
  public static var s10: CGFloat { 40 }
  public static var s12: CGFloat { 48 }
  public static var s16: CGFloat { 64 }
}

public enum TenseigoRadius {
  public static var sm: CGFloat { 8 }
  public static var md: CGFloat { 12 }
  public static var lg: CGFloat { 16 }
  public static var xl: CGFloat { 24 }
  public static var full: CGFloat { 999 }
}

/// 그림자는 y · blur · 투명도 세 값만 쓴다.
public struct TenseigoElevation: Sendable {
  public let y: CGFloat
  public let blur: CGFloat
  public let opacity: Double

  public static func levels(_ theme: TenseigoTheme) -> [TenseigoElevation] {
    switch theme {
    case .light: return [TenseigoElevation(y: 1, blur: 3, opacity: 0.06), TenseigoElevation(y: 6, blur: 16, opacity: 0.08), TenseigoElevation(y: 16, blur: 40, opacity: 0.14)]
    case .dark: return [TenseigoElevation(y: 1, blur: 3, opacity: 0.4), TenseigoElevation(y: 6, blur: 16, opacity: 0.45), TenseigoElevation(y: 16, blur: 40, opacity: 0.55)]
    }
  }
}

public enum TenseigoDuration {
  public static var instant: Double { 0.08 }
  public static var fast: Double { 0.15 }
  public static var base: Double { 0.24 }
  public static var slow: Double { 0.4 }
  public static var deliberate: Double { 0.7 }
}

public enum TenseigoEase {
  public static func standard(_ duration: Double) -> Animation { .timingCurve(0.2, 0, 0, 1, duration: duration) }
  public static func enter(_ duration: Double) -> Animation { .timingCurve(0, 0, 0, 1, duration: duration) }
  public static func exit(_ duration: Double) -> Animation { .timingCurve(0.3, 0, 1, 1, duration: duration) }
  public static func emphasized(_ duration: Double) -> Animation { .timingCurve(0.05, 0.7, 0.1, 1, duration: duration) }
}

/// 같은 곡선을 키프레임(keyframeAnimator)에 쓰는 꼴 — 되풀이하는 움직임은 키프레임으로 건다
public enum TenseigoCurve {
  public static let standard = UnitCurve.bezier(startControlPoint: UnitPoint(x: 0.2, y: 0), endControlPoint: UnitPoint(x: 0, y: 1))
  public static let enter = UnitCurve.bezier(startControlPoint: UnitPoint(x: 0, y: 0), endControlPoint: UnitPoint(x: 0, y: 1))
  public static let exit = UnitCurve.bezier(startControlPoint: UnitPoint(x: 0.3, y: 0), endControlPoint: UnitPoint(x: 1, y: 1))
  public static let emphasized = UnitCurve.bezier(startControlPoint: UnitPoint(x: 0.05, y: 0.7), endControlPoint: UnitPoint(x: 0.1, y: 1))
}

/// 스프링 정본. 백오피스(admin)는 튕김 없는 짧은 스프링으로 바뀌고 누름 확대도 없다.
public struct TenseigoSprings: Sendable {
  public let snappy: Animation
  public let gentle: Animation
  public let bouncy: Animation
  public let pressScale: CGFloat

  public static func resolve(_ density: TenseigoDensity) -> TenseigoSprings {
    switch density {
    case .app:
      return TenseigoSprings(snappy: .spring(response: 0.3, dampingFraction: 0.85), gentle: .spring(response: 0.5, dampingFraction: 1), bouncy: .spring(response: 0.45, dampingFraction: 0.6), pressScale: 0.97)
    case .site:
      return TenseigoSprings(snappy: .spring(response: 0.3, dampingFraction: 0.85), gentle: .spring(response: 0.5, dampingFraction: 1), bouncy: .spring(response: 0.45, dampingFraction: 0.6), pressScale: 0.97)
    case .admin:
      return TenseigoSprings(snappy: .spring(response: 0.2, dampingFraction: 1), gentle: .spring(response: 0.24, dampingFraction: 1), bouncy: .spring(response: 0.2, dampingFraction: 1), pressScale: 1)
    }
  }
}

public enum TenseigoSize {
  /// 최소 터치 영역
  public static var touch: CGFloat { 44 }
}

public enum TenseigoState {
  /// 마우스 올림 (웹 장식, 기능 없음)
  public static var hover: Double { 0.08 }
  /// 누름 (백오피스처럼 확대가 없을 때) · 옅은 채움 바탕
  public static var pressed: Double { 0.12 }
  /// 비활성 부품 투명도
  public static var disabled: Double { 0.38 }
  /// 말하지 않는 사람 흐리게 — 학습 화면 무대에서 다른 인물이 말하는 동안 그 밖의 인물을 이 비율만큼 어둡게(밝기 1 − 0.22). 밝은 화면 scrim(alpha.scrimLight)과 같은 비율
  public static var dimmed: Double { 0.22 }
  /// 확정 전 비율 — 보내는 중 · 받아 적는 중인 채팅 말풍선의 바탕과 대사 글자(color.text)만 이 비율로 바탕색에 섞는다(묶음 전체 투명도가 아님). 후리가나 · 발음 · 뜻 · 이름은 제 색 그대로. 옅은 바탕 위에서 대사 5.5:1 · 그대로인 글자 4.7:1 이상(가장 빠듯한 모드). disabled(0.38)는 글을 읽을 수 없어 따로 둔다
  public static var pending: Double { 0.65 }
}

public enum TenseigoIcon {
  /// 선 굵기
  public static var stroke: Double { 1.75 }
  public static var sizeSm: CGFloat { 16 }
  public static var sizeMd: CGFloat { 20 }
  public static var sizeLg: CGFloat { 24 }
}

public enum TenseigoBreakpoint {
  public static var sm: CGFloat { 640 }
  public static var md: CGFloat { 768 }
  public static var lg: CGFloat { 1024 }
  public static var xl: CGFloat { 1280 }
}

public enum TenseigoContainer {
  /// MatchPairs 에서 다섯 글자 낱말(type.jaLine 5em)이 한 줄에 들어가는 가장 좁은 폭 = 2 × (5 × type.jaLine.size 22 + choice.keySize 28 + space.1 4) + space.3 12. 이보다 좁으면 낱말을 type.body 로 한 단계 줄인다
  public static var matchPairs: CGFloat { 296 }
}

public enum TenseigoMotion {
  /// 아이콘 버튼 누름
  public static func pressScaleIcon(_ density: TenseigoDensity) -> Double {
    switch density {
    case .app: 0.9
    case .site: 0.9
    case .admin: 1
    }
  }
  /// 동작 줄이기에서 누름 — 크기 대신 투명도
  public static var pressOpacityReduced: Double { 0.72 }
  /// 목록 등장 간격
  public static var stagger: Double { 0.03 }
}

/// 글꼴 묶음. names 는 글꼴 이름 목록(앞에서부터 있는 것을 쓴다) — 웹 CSS 와 같은 목록, 앱에 등록하는 일은 글꼴 부품이 맡는다.
public enum TenseigoFontFamily: String, CaseIterable, Sendable {
  case sans, jp, mono

  public var names: [String] {
    switch self {
    case .sans: return ["Pretendard Variable", "Pretendard", "-apple-system", "BlinkMacSystemFont", "Apple SD Gothic Neo", "Noto Sans KR", "system-ui", "sans-serif"]
    case .jp: return ["Noto Sans JP", "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "sans-serif"]
    case .mono: return ["ui-monospace", "SF Mono", "SFMono-Regular", "Menlo", "Consolas", "monospace"]
    }
  }
}

/// 진동 종류. iosAPI 는 쓸 UIKit 피드백(진동 부품이 이 이름으로 고른다).
public enum TenseigoHaptic: String, CaseIterable, Sendable {
  case selection, success, error

  public var iosAPI: String {
    switch self {
    case .selection: "UISelectionFeedbackGenerator"
    case .success: "UINotificationFeedbackGenerator.success"
    case .error: "UINotificationFeedbackGenerator.error"
    }
  }
}

/// 부품 토큰 — 부품 이름별로 묶는다(예: TenseigoComponent.Button.heightMd).
public enum TenseigoComponent {
  public enum Button {
    public static var heightSm: CGFloat { 32 }
    public static var heightMd: CGFloat { 40 }
    public static var heightLg: CGFloat { 52 }
  }

  public enum SocialButton {
    /// 카카오 로그인 버튼 지침(developers.kakao.com 디자인 가이드) — 컨테이너
    public static var kakaoBg: Color { Color(tenseigoHex: 0xFEE500) }
    /// 말풍선 심볼
    public static var kakaoSymbol: Color { Color(tenseigoHex: 0x000000) }
    /// 레이블 — 검정 85%
    public static var kakaoFg: Color { Color(tenseigoHex: 0x000000, opacity: 0.85) }
    /// Sign in with Google 브랜딩 지침 Light 테마 — 채움
    public static var googleBg: Color { Color(tenseigoHex: 0xFFFFFF) }
    /// 안쪽 1px 선
    public static var googleBorder: Color { Color(tenseigoHex: 0x747775) }
    /// 글자
    public static var googleFg: Color { Color(tenseigoHex: 0x1F1F1F) }
    public static var googleGRed: Color { Color(tenseigoHex: 0xFF4641) }
    public static var googleGBlue: Color { Color(tenseigoHex: 0x3186FF) }
    public static var googleGTeal: Color { Color(tenseigoHex: 0x00A5B7) }
    public static var googleGGreen: Color { Color(tenseigoHex: 0x0EBC5F) }
    public static var googleGLime: Color { Color(tenseigoHex: 0x6CC400) }
    public static var googleGYellow: Color { Color(tenseigoHex: 0xFFCC00) }
    public static var googleGYellowLight: Color { Color(tenseigoHex: 0xFFD314) }
    public static var googleGOrange: Color { Color(tenseigoHex: 0xFF6A2B) }
    public static var googleGPink: Color { Color(tenseigoHex: 0xFF5B8B) }
  }

  public enum DeviceFrame {
    /// 금속 테 · 옆 버튼의 어두운 면
    public static var metal: Color { Color(tenseigoHex: 0x1E1E21) }
    /// 금속 테 · 옆 버튼에 빛이 닿는 면, 테 안쪽 선
    public static var metalHighlight: Color { Color(tenseigoHex: 0x55555D) }
    /// 화면 둘레 검은 테와 화면 위 카메라 자리
    public static var bezel: Color { Color(tenseigoHex: 0x0A0A0B) }
  }

  public enum IconButton {
    public static var sizeSm: CGFloat { 32 }
    public static var sizeMd: CGFloat { 40 }
    public static var sizeLg: CGFloat { 48 }
  }

  public enum Toast {
    /// 자동 닫힘까지
    public static var duration: Double { 4 }
    /// 한 줄로 읽히는 최대 폭
    public static var maxWidth: CGFloat { 520 }
  }

  public enum Stamp {
    /// 100×100 viewBox 기준 선 굵기
    public static var stroke: Double { 7 }
    /// 하나마루처럼 선이 많은 도장
    public static var strokeFine: Double { 4.2 }
  }

  public enum TextField {
    /// 앱·사이트 48 · 백오피스 36 (밀도)
    public static func height(_ density: TenseigoDensity) -> CGFloat {
      switch density {
      case .app: 48
      case .site: 48
      case .admin: 36
      }
    }
    public static func paddingX(_ density: TenseigoDensity) -> CGFloat {
      switch density {
      case .app: 14
      case .site: 14
      case .admin: 10
      }
    }
    /// 도움말 두 줄 자리 — 문구가 바뀌어도 아래가 들썩이지 않게
    public static var helpMinHeight: CGFloat { 36 }
    /// 일본어 답 입력 글자
    public static var jaSize: CGFloat { 22 }
    /// 뒤 액세서리(지우기·보기·마이크) 보이는 크기 — 터치 영역은 44
    public static var accessorySize: CGFloat { 32 }
    /// 여러 줄 입력 최대 줄 수
    public static var areaMaxRows: Double { 5 }
    public static var areaLineHeight: CGFloat { 24 }
  }

  public enum Otp {
    public static var cellWidth: CGFloat { 48 }
    public static var gap: CGFloat { 8 }
    public static var fontSize: CGFloat { 22 }
  }

  public enum Chip {
    public static var height: CGFloat { 34 }
    /// 선택돼도 바깥 폭이 그대로: 21+21 = 8+14(체크)+6+14
    public static var paddingX: CGFloat { 21 }
    public static var check: CGFloat { 14 }
  }

  public enum Switch {
    public static var width: CGFloat { 51 }
    public static var height: CGFloat { 31 }
    public static var thumb: CGFloat { 27 }
    /// 누르는 동안 손잡이가 옆으로 늘어난다
    public static var thumbPressed: CGFloat { 32 }
  }

  public enum Slider {
    public static var trackHeight: CGFloat { 6 }
    public static var thumb: CGFloat { 24 }
    public static var thumbPressedScale: Double { 1.15 }
  }

  public enum Segmented {
    public static var heightMd: CGFloat { 30 }
    public static var heightLg: CGFloat { 36 }
    public static var padding: CGFloat { 3 }
  }

  public enum Checkbox {
    public static var size: CGFloat { 22 }
    public static var radius: CGFloat { 6 }
  }

  public enum Radio {
    public static var size: CGFloat { 22 }
  }

  public enum Stepper {
    /// 값이 9→10 처럼 바뀌어도 폭 고정
    public static var width: CGFloat { 128 }
  }

  public enum Choice {
    public static var minHeight: CGFloat { 76 }
    public static var keySize: CGFloat { 28 }
    public static var markSize: CGFloat { 60 }
    /// 흐림 상태 투명도
    public static var dimOpacity: Double { 0.5 }
  }

  public enum WordTile {
    public static var minHeight: CGFloat { 52 }
    /// 아래 두께
    public static var depth: CGFloat { 2 }
    /// 작은 조각(size sm) 최소 높이 — 누를 수 있는 영역 44
    public static var smMinHeight: CGFloat { 44 }
    /// 작은 조각 위아래 여백 — 후리가나 섞인 조각이 가장 큰 본문(site 밀도 18/28)에서도 44 안에 들어 첫 조각을 놓을 때 답 줄이 자라지 않게
    public static var smPaddingY: CGFloat { 2 }
  }

  public enum AnswerLine {
    public static var minHeight: CGFloat { 72 }
    /// 작은 조각(size sm)의 답 줄 — 조각 한 줄(44) + 위아래 여백(8 + 12)
    public static var smMinHeight: CGFloat { 64 }
  }

  public enum AudioButton {
    public static var sizeSm: CGFloat { 32 }
    public static var sizeMd: CGFloat { 40 }
    public static var sizeLg: CGFloat { 56 }
    public static var slowHeight: CGFloat { 36 }
    public static var waveHeight: CGFloat { 28 }
    public static var waveBar: CGFloat { 3 }
  }

  public enum SpeakerBubble {
    public static var avatar: CGFloat { 44 }
    public static var radius: CGFloat { 20 }
    public static var tailRadius: CGFloat { 6 }
  }

  public enum ProgressDots {
    public static var size: CGFloat { 10 }
    public static var current: CGFloat { 28 }
  }

  public enum MicButton {
    /// 기본(lg) 지름
    public static var size: CGFloat { 72 }
    /// md 지름 — 화면 아래 줄
    public static var sizeMd: CGFloat { 56 }
    /// sm 지름 — 카드 · 목록 안. 누를 수 있는 영역은 size.touch(44)
    public static var sizeSm: CGFloat { 40 }
    /// 소리 최대일 때 고리 배율
    public static var ringScale: Double { 1.5 }
    /// 버튼 둘레에 늘 비워 두는 자리 — 고리가 가장 커져도(ringScale) 위아래 글자·이웃을 덮지 않게. (size + 8) × (ringScale − 1) / 2
    public static var ringRoom: CGFloat { 20 }
    /// md 의 ringRoom — (sizeMd + 8) × (ringScale − 1) / 2
    public static var ringRoomMd: CGFloat { 16 }
    /// sm 의 ringRoom — (sizeSm + 8) × (ringScale − 1) / 2
    public static var ringRoomSm: CGFloat { 12 }
  }

  public enum TimelineSlot {
    public static var node: CGFloat { 18 }
    public static var dateWidth: CGFloat { 44 }
  }

  public enum ReportCard {
    public static var segHeight: CGFloat { 10 }
  }

  public enum BondHearts {
    public static var sizeSm: CGFloat { 16 }
    public static var sizeMd: CGFloat { 24 }
  }

  public enum FeedbackSheet {
    /// 시트 머리의 도장 원
    public static var badge: CGFloat { 52 }
  }

  public enum CharacterCard {
    public static var art: CGFloat { 96 }
  }

  public enum Flashcard {
    public static var minHeight: CGFloat { 240 }
  }

  public enum LevelUp {
    public static var badge: CGFloat { 112 }
  }

  public enum Dialog {
    /// 다이얼로그 카드 폭. 좁은 화면에선 100% − space.4×2
    public static var width: CGFloat { 340 }
    /// 축하 변형 — 그림 칸이 있는 카드
    public static var widthWide: CGFloat { 360 }
  }

  public enum Sheet {
    /// 넓은 화면에서 아래 시트 최대 폭, 가운데 정렬
    public static var maxWidth: CGFloat { 560 }
  }

  public enum Popover {
    /// Popover · Menu 패널 최대 폭
    public static var maxWidth: CGFloat { 320 }
  }

  public enum Tooltip {
    public static var maxWidth: CGFloat { 240 }
    /// 마우스 올림 후 나타나기까지
    public static var delay: Double { 0.5 }
    /// 터치 길게 누르기 판정
    public static var longPress: Double { 0.5 }
  }

  public enum TopBar {
    public static var height: CGFloat { 56 }
  }

  public enum TabBar {
    public static var height: CGFloat { 64 }
    public static var indicatorWidth: CGFloat { 56 }
    public static var indicatorHeight: CGFloat { 32 }
    /// 숫자 배지 최소 지름
    public static var badge: CGFloat { 18 }
    public static var dot: CGFloat { 10 }
    /// 가운데 강조 탭(prominent)의 원 지름 — 아래 끝을 알약 자리 아래 끝에 맞춰 막대 위로 솟는다
    public static var centerSize: CGFloat { 56 }
    /// 가운데 강조 원 둘레의 막대 면 색 고리 두께 — 막대 위 선이 원 앞에서 끊겨 보인다
    public static var centerRing: CGFloat { 4 }
  }

  public enum Tabs {
    public static var height: CGFloat { 44 }
    public static var softHeight: CGFloat { 36 }
    /// 밑줄 굵기
    public static var indicator: CGFloat { 2 }
  }

  public enum Sidebar {
    public static var width: CGFloat { 240 }
    public static var collapsedWidth: CGFloat { 64 }
    public static var itemHeight: CGFloat { 44 }
  }

  public enum Steps {
    public static var marker: CGFloat { 32 }
    public static var line: CGFloat { 2 }
  }

  public enum Pagination {
    public static var item: CGFloat { 40 }
  }

  public enum Avatar {
    public static var sizeSm: CGFloat { 28 }
    public static var sizeMd: CGFloat { 44 }
    public static var sizeLg: CGFloat { 64 }
    public static var sizeXl: CGFloat { 96 }
  }

  public enum Brand {
    public static var markSm: CGFloat { 24 }
    public static var markMd: CGFloat { 28 }
    public static var dot: CGFloat { 14 }
    /// 점이 칸 밖으로 나가는 거리 (오른쪽 · 아래)
    public static var dotOffset: CGFloat { -6 }
  }

  public enum Accordion {
    public static var minHeight: CGFloat { 56 }
  }

  public enum List {
    public static var minHeight: CGFloat { 48 }
  }

  public enum Heatmap {
    /// 주 요약 칸
    public static var cell: CGFloat { 12 }
    /// 달력 날짜 칸 최소
    public static var dayMin: CGFloat { 40 }
  }
}

/// 부품 색 — 의미 색의 별칭이라 밝기 · 계절을 그대로 따른다.
extension TenseigoColors {
  public var buttonPrimaryBg: Color { primary }
  public var buttonPrimaryFg: Color { onPrimary }
  public var buttonSecondaryBg: Color { surface }
  public var buttonSecondaryFg: Color { text }
  public var buttonSecondaryBorder: Color { borderStrong }
  public var buttonGhostFg: Color { text }
  public var buttonDangerBg: Color { danger }
  public var buttonDangerFg: Color { onDanger }
  public var toastBg: Color { primary }
  public var toastFg: Color { onPrimary }
  public var toastIcon: Color { accent }
  public var stampCorrect: Color { correct }
  public var stampWrong: Color { wrong }
}
