import SwiftUI
import TenseigoUI

/// Link — 문장 속(inline) · 혼자 서는(standalone) · subtle · 바깥 사이트 · 사용자가 넣은 주소
struct LinkPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var opened: URL?

  var body: some View {
    CatalogScroll {
      Text(opened.map { "연 주소: \($0.absoluteString)" } ?? "링크를 누르면 연 주소를 여기에 보입니다. 이 카탈로그는 주소를 실제로 열지 않습니다.")
        .tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      CatalogSection(title: "문장 속", note: "색만이 아니라 밑줄로도 링크임을 알립니다. Text 안에 끼우면 .tenseigo() 의 강조색을 저절로 따릅니다. 문장과 함께 줄바꿈합니다.") {
        Text("처음이라면 \(TLink("학습 안내", href: "#guide"))를 먼저 읽어 보세요. 틀린 문제는 \(TLink("복습 노트", href: "#review"))에 모여요.")
          .tenseigoText(ts.type.body)
          .foregroundStyle(ts.colors.text)
        TLink("개인정보 처리방침", href: "#privacy").tenseigoText(ts.type.body)
      }
      CatalogSection(title: "혼자 서는 링크", note: "› 가 붙고 버튼처럼 0.97배로 눌립니다. 누르는 영역은 44pt 입니다.") {
        TLink("단어장 전체 보기", href: "#all", variant: .standalone)
        TLink("NHK 뉴스 웹 이지", href: "https://www3.nhk.or.jp/news/easy/", variant: .standalone, external: true)
      }
      CatalogSection(title: "subtle", note: "약관 줄처럼 링크만 모인 곳에서 흐린 글자로 둡니다. 밑줄 · › 없이 누르는 높이 44pt 를 지키고, 글자 크기는 둘레를 따릅니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          TLink("이용약관", href: "/terms", variant: .subtle).tenseigoText(ts.type.caption)
          TLink("개인정보 처리방침", href: "/privacy", variant: .subtle).tenseigoText(ts.type.caption)
        }
      }
      CatalogSection(title: "바깥 사이트", note: "↗ 를 붙이고 「새 창」을 함께 읽습니다. 문장에 끼운 링크의 ↗ 는 VoiceOver 가 화살표 기호로 읽으므로, 새 창임을 알려야 하면 문장 글에 적거나 혼자 서는 링크로 씁니다.") {
        TLink("도움말 센터", href: "https://example.com/", external: true).tenseigoText(ts.type.body)
        Text("자세한 내용은 \(TLink("도움말 센터", href: "https://example.com/", external: true))에 있어요.")
          .tenseigoText(ts.type.body)
          .foregroundStyle(ts.colors.text)
      }
      CatalogSection(title: "사용자가 넣은 주소", note: "TLink.safeURL 로 걸러 http · https · mailto 만 링크로 만들고, 나머지는 글자로만 둡니다. 주소로 읽히지 않는 href 도 링크 모양 없이 글자만 그립니다.") {
        ForEach(["https://example.com/", "javascript:alert(1)"], id: \.self) { raw in
          if let url = TLink.safeURL(raw) {
            TLink(raw, href: url, external: true).tenseigoText(ts.type.body)
          } else {
            Text(raw).tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
          }
        }
        TLink("주소가 없는 링크", href: "").tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
      }
    }
    .environment(\.openURL, OpenURLAction { url in
      opened = url
      return .handled
    })
  }
}
