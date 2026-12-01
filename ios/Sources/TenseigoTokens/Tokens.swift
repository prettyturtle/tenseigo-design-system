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
public struct TenseigoColors {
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

public struct TenseigoTextStyle {
  public let size: CGFloat
  public let lineHeight: CGFloat
  public let weight: Font.Weight
  /// em 단위 자간 (size 를 곱해 kerning 으로 쓴다)
  public let trackingEm: CGFloat
}

public struct TenseigoTypeScale {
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
public struct TenseigoElevation {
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

/// 스프링 정본. 백오피스(admin)는 튕김 없는 짧은 스프링으로 바뀌고 누름 확대도 없다.
public struct TenseigoSprings {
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
