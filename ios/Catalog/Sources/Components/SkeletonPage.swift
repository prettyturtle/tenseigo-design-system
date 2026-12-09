import SwiftUI
import TenseigoUI

/// Skeleton — 글 줄(글자 크기 다섯) · 여러 줄 · circle · rect · fill, 불러오기 흉내
struct SkeletonPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var loading = true
  private let people = [("大地", "다이치 · 배구부 선배"), ("美咲", "미사키 · 같은 반"), ("健太", "켄타 · 옆자리")]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "불러오기", note: "글 줄은 흉내 낼 글자 크기의 줄 높이를 그대로 써서 내용이 들어와도 목록 높이가 같습니다. 감싸는 영역이 「불러오는 중」을 알립니다.") {
        VStack(spacing: 0) {
          ForEach(people, id: \.0) { ja, ko in
            HStack(spacing: TenseigoSpace.s3) {
              if loading {
                TSkeleton(shape: .circle, width: TenseigoComponent.Avatar.sizeMd)
                VStack(alignment: .leading, spacing: 0) {
                  TSkeleton(type: .label)
                  TSkeleton(type: .caption).containerRelativeFrame(.horizontal, count: 5, span: 2, spacing: 0, alignment: .leading)
                }
              } else {
                // 얼굴은 아바타 부품으로 — 이름은 옆 글이 읽으므로 장식
                TAvatar(name: ja, decorative: true)
                VStack(alignment: .leading, spacing: 0) {
                  Text(ja).tenseigoText(ts.type.label, family: .jp).foregroundStyle(ts.colors.text)
                  Text(ko).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
                }
              }
              Spacer(minLength: 0)
            }
            .padding(.vertical, TenseigoSpace.s3)
          }
        }
        .padding(.horizontal, TenseigoSpace.s4)
        .background(ts.colors.bg, in: RoundedRectangle(cornerRadius: TenseigoRadius.lg))
        .overlay(RoundedRectangle(cornerRadius: TenseigoRadius.lg).strokeBorder(ts.colors.border, lineWidth: 1))
        .accessibilityElement(children: loading ? .ignore : .contain)
        .accessibilityLabel(loading ? ts.messages.ui.loading : "인물 목록")
        TButton(loading ? "불러오는 중" : "다시 불러오기", variant: .secondary, size: .sm, leadingIcon: .rotateCcw) { loading = true }
          .disabled(loading)
      }
      CatalogSection(title: "글자 크기", note: "type 으로 고른 글자 토큰의 줄 높이 안 가운데 60% 높이 막대입니다. 큰 글자 설정에서 함께 커집니다.") {
        ForEach(TSkeleton.TextStyle.allCases, id: \.self) { type in
          VStack(alignment: .leading, spacing: TenseigoSpace.s1) {
            TokenLabel(name: "type: .\(type)")
            TSkeleton(type: type)
          }
        }
      }
      CatalogSection(title: "여러 줄", note: "마지막 줄은 60% 폭입니다.") {
        TSkeleton(lines: 3)
      }
      CatalogSection(title: "circle · rect", note: "circle 은 지름(기본 40), rect 는 width 를 비우면 부모 폭, 높이는 width 또는 40 입니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          TSkeleton(shape: .circle)
          TSkeleton(shape: .circle, width: TenseigoSpace.s12)
          TSkeleton(shape: .rect, width: TenseigoSpace.s16)
        }
        TSkeleton(shape: .rect, height: TenseigoSpace.s16)
      }
      CatalogSection(title: "fill", note: "부모가 크기를 정한 그림 자리를 가득 채웁니다.") {
        TSkeleton(shape: .rect, fill: true)
          .aspectRatio(16 / 9, contentMode: .fit)
      }
    }
    .task(id: loading) {
      guard loading else { return }
      try? await Task.sleep(for: .seconds(1.6))
      loading = false
    }
  }
}
