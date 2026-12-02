import SwiftUI
import TenseigoUI

/// 화면 언어 고르기 — 앱은 부품 대신 시스템 메뉴 · Picker 와 iOS 의 앱별 언어 설정을 쓴다
struct LanguageSelectPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var locale = "ko"

  /// 언어 이름은 그 언어 자신의 말로 — 화면 글을 못 읽는 사람도 자기 언어를 찾게
  private let languages = [("ko", "한국어"), ("ja", "日本語"), ("en", "English")]

  /// 언어를 붙인 이름 — TSelectOption.labelText 와 같은 방식
  static func spoken(_ name: String, _ tag: String) -> AttributedString {
    var text = AttributedString(name)
    text.languageIdentifier = tag
    return text
  }

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "위 막대 — 설정 열기", note: "iOS 는 앱별 언어를 시스템 설정에서 고릅니다. 앱 안에서는 그 설정을 엽니다.") {
        TIconButton("화면 언어: 한국어", icon: .languages, variant: .outline) {
          if let url = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(url) }
        }
      }
      CatalogSection(title: "설정 화면 — 시스템 Picker", note: "앱이 언어를 따로 저장할 때는 시스템 메뉴의 Picker 로 고릅니다. 항목마다 그 언어로 읽어 줍니다.") {
        Menu {
          Picker("화면 언어", selection: $locale) {
            ForEach(languages, id: \.0) { tag, name in
              // 글에 언어를 붙여야 VoiceOver 가 그 언어 목소리로 읽는다(environment locale 은 읽는 언어를 바꾸지 않는다)
              Text(Self.spoken(name, tag)).tag(tag)
            }
          }
        } label: {
          HStack(spacing: TenseigoSpace.s2) {
            TIcon(.languages, size: .md)
            Text(languages.first { $0.0 == locale }?.1 ?? locale).tenseigoText(ts.type.label)
          }
          .foregroundStyle(ts.colors.text)
        }
        .accessibilityLabel("화면 언어")
        .accessibilityValue(Text(Self.spoken(languages.first { $0.0 == locale }?.1 ?? locale, locale)))
      }
    }
  }
}
