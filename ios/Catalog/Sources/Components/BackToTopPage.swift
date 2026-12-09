import SwiftUI
import TenseigoUI

/// BackToTop — 앱은 부품 없이 ScrollViewReader + TIconButton 으로. 화면 하나만큼 내려가면 오른쪽 아래에 떠오른다
struct BackToTopPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var shows = false

  var body: some View {
    ScrollViewReader { proxy in
      ScrollView {
        VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
          Text("앱은 지금 탭을 한 번 더 누르면 맨 위로 가는 것이 기본이라, 이 버튼은 긴 목록 화면에만 둡니다. 화면 하나만큼 내려가면 아래에서 8pt 올라오며 나타나고, 누르면 맨 위로 부드럽게 올라갑니다(동작 줄이기에서는 바로).")
            .tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
            .id("top")
          ForEach(1...40, id: \.self) { i in
            Text("줄 \(i)").tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
              .frame(maxWidth: .infinity, alignment: .leading)
              .padding(TenseigoSpace.s3)
              .background(ts.colors.surface, in: RoundedRectangle(cornerRadius: TenseigoRadius.md))
          }
        }
        .padding(TenseigoSpace.s4)
        .catalogColumn()
      }
      .onScrollGeometryChange(for: Bool.self) { $0.contentOffset.y > $0.containerSize.height } action: { _, past in
        withAnimation(ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.base) : past ? TenseigoEase.enter(TenseigoDuration.base) : TenseigoEase.exit(TenseigoDuration.base)) { shows = past }
      }
      .overlay(alignment: .bottomTrailing) {
        if shows {
          let shadow = ts.elevation[1]
          TIconButton(ts.messages.ui.backToTop, icon: .arrowUp, variant: .outline) {
            withAnimation(ts.reduceMotion ? nil : ts.springs.gentle) { proxy.scrollTo("top", anchor: .top) }
          }
          .background(ts.colors.surfaceRaised, in: Circle())
          .shadow(color: .black.opacity(shadow.opacity), radius: shadow.blur / 2, y: shadow.y)
          .padding(TenseigoSpace.s4)
          .transition(TRiseTransition(reduceMotion: ts.reduceMotion))
        }
      }
    }
  }
}
