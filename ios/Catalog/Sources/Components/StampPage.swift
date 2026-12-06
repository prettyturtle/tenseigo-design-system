import SwiftUI
import TenseigoUI

/// 도장(공용 렌더러) — 기본 세 도장, 색, 크기, 기울기, 움직임 없이
struct StampPage: View {
  @Environment(\.tenseigo) private var ts
  @Environment(\.dynamicTypeSize) private var dynamicTypeSize
  @State private var round = 0

  private let basics: [(TStampDefinition, String)] = [(.maru, "○ 정답"), (.check, "✓ 오답"), (.hanamaru, "💮 하나마루")]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "기본 도장", note: "1.3배에서 내려앉으며 붓 획이 정해진 순서대로 그어집니다. 찍히는 순간 정답 도장은 성공 진동, 오답 표시는 오류 진동이 울립니다. 동작 줄이기면 다 그려진 모양이 투명도로만 나타납니다.") {
        HStack(alignment: .top, spacing: TenseigoSpace.s6) {
          ForEach(Array(basics.enumerated()), id: \.offset) { i, b in
            VStack(spacing: TenseigoSpace.s2) {
              TStamp(stamp: b.0, delay: Double(i) * TenseigoDuration.slow * 1000)
              Text(b.1).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).accessibilityHidden(true)
            }
          }
        }
        .id(round)
        TButton("다시 찍기", variant: .secondary, size: .sm, leadingIcon: TIcon(.rotateCcw)) { round += 1 }
      }
      CatalogSection(title: "색", note: "정답 · 틀림 · 강조 · 글자색과 계절 넷입니다. 정하지 않으면 도장 정의의 색을 씁니다.") {
        // 아주 큰 글자에서는 두 줄로 — 좁은 칸에서 이름이 잘리지 않게
        // 지연 격자가 아니라 줄마다 HStack — 큰 글자에서 화면 밖으로 밀린 칸이 지워지면 접근성 검사가 「큰 글자 일부 미지원」으로 읽는다
        let tones = TStampTone.allCases
        let perRow = dynamicTypeSize.isAccessibilitySize ? 2 : 4
        VStack(spacing: TenseigoSpace.s4) {
          ForEach(Array(stride(from: 0, to: tones.count, by: perRow)), id: \.self) { row in
            HStack(spacing: TenseigoSpace.s3) {
              ForEach(tones[row..<min(row + perRow, tones.count)], id: \.self) { tone in
                VStack(spacing: TenseigoSpace.s1) {
                  TStamp(stamp: .maru, size: TenseigoSpace.s12, tone: tone, animate: false)
                  Text(tone.rawValue).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).accessibilityHidden(true)
                }
                .frame(maxWidth: .infinity)
              }
            }
          }
        }
      }
      CatalogSection(title: "크기 · 기울기", note: "크기는 정사각형 한 변입니다. 기울기를 주면 손으로 찍은 듯 비스듬해집니다.") {
        HStack(alignment: .bottom, spacing: TenseigoSpace.s4) {
          TStamp(stamp: .hanamaru, size: TenseigoSpace.s10, animate: false)
          TStamp(stamp: .hanamaru, size: TenseigoSpace.s16, animate: false)
          TStamp(stamp: .hanamaru, animate: false, tilt: -12) // tokens-only: 손 도장 기울기 예시(웹 예제와 같은 각도)
        }
      }
      CatalogSection(title: "장식으로", note: "글 옆에 붙는 장식이면 읽지 않게 decorative 를 켭니다.") {
        HStack(spacing: TenseigoSpace.s2) {
          Text("오늘 숙제 끝").tenseigoText(ts.type.body)
          TStamp(stamp: .check, size: TenseigoSpace.s6, animate: false, decorative: true)
        }
        .accessibilityElement(children: .combine)
      }
    }
  }
}
