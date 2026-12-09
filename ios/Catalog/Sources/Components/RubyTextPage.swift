import SwiftUI
import TenseigoUI

/// RubyText — 후리가나 · 발음 줄 · 줄바꿈 · 숨김 · 노래방 강조
struct RubyTextPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var progress = 0.4

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "대사", note: "후리가나는 낱말 단위로 한자 위 가운데에 둡니다. 읽기가 길어도 한자를 벌리지 않습니다. 아래는 한국어 발음 줄입니다.") {
        TRubyText("お{疲|つか}れ{様|さま}です！", pron: "[오츠카레사마데스]")
      }
      CatalogSection(title: "줄바꿈", note: "좁은 칸에서는 줄을 바꿔도 행간이 같습니다.") {
        TRubyText("{私|わたし}は{中学生|ちゅうがくせい}です。{毎日|まいにち}{学校|がっこう}で{日本語|にほんご}を{勉強|べんきょう}しています。")
          .frame(width: TenseigoSpace.s16 * 4, alignment: .leading)
      }
      CatalogSection(title: "작은 글자 · 후리가나 숨김", note: "글자 단계를 바꿀 수 있습니다. showReading: false 면 읽기 자리도 비웁니다.") {
        TRubyText("{今日|きょう}もお{疲|つか}れ。", style: ts.type.body)
        TRubyText("{今日|きょう}もお{疲|つか}れ。", showReading: false)
      }
      CatalogSection(title: "노래방 강조", note: "말한 비율만큼 글자가 강조색으로 바뀝니다.") {
        TRubyText("お{疲|つか}れ{様|さま}です！", progress: progress)
        TSlider("말한 비율", value: $progress, min: 0, max: 1, step: 0.05, hideLabel: true)
      }
    }
  }
}
