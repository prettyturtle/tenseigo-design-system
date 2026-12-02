import SwiftUI
import TenseigoUI

/// IconButton — 종류 넷 · 크기 셋 · 토글(제어 · 비제어, 속 채움 · 튀기) · 꺼짐 · 내용 직접 그리기
struct IconButtonPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var liked = false
  @State private var vote: Bool?
  @State private var dark = false

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "종류", note: "채움 · 옅은 채움 · 테두리 · 투명입니다. 누르면 0.9배로 눌립니다. 아이콘만 있으므로 읽어 주는 이름을 꼭 줍니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          ForEach(TIconButton.Variant.allCases, id: \.self) { variant in
            VStack(spacing: TenseigoSpace.s2) {
              TIconButton("재생", icon: .play, variant: variant) {}
              TokenLabel(name: ".\(variant)")
            }
          }
        }
      }
      CatalogSection(title: "크기", note: "지름 32 · 40 · 48pt, 아이콘 16 · 20 · 24pt 입니다. 작아도 누르는 영역은 44pt 입니다.") {
        HStack(alignment: .bottom, spacing: TenseigoSpace.s3) {
          ForEach(TIconButton.Size.allCases, id: \.self) { size in
            VStack(spacing: TenseigoSpace.s2) {
              TIconButton("더 보기", icon: .ellipsis, variant: .tonal, size: size) {}
              TokenLabel(name: ".\(size)")
            }
          }
        }
      }
      CatalogSection(title: "토글", note: "켜지면 투명 · 테두리는 옅은 강조 바탕과 강조 글자로 바뀌고, 선택됨으로 알립니다. fillWhenPressed 는 아이콘 속을 채우고, pop 은 켜질 때 0.6배에서 톡 튑니다. 사용자가 눌러 켤 때만 선택 진동이 한 번 울리고, 앱이 값을 바꿀 때는 울리지 않습니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          TIconButton("좋아요", icon: .heart, variant: .tonal, size: .lg, pressed: $liked, fillWhenPressed: true, pop: true)
          TIconButton("단어장에 저장", icon: .bookmark, defaultPressed: true, fillWhenPressed: true, pop: true)
          TIconButton("도움이 됐어요", icon: .thumbsUp, variant: .outline, size: .sm, pressed: Binding(get: { vote == true }, set: { vote = $0 ? true : nil }), fillWhenPressed: true, pop: true)
          TIconButton("도움이 안 됐어요", icon: .thumbsDown, variant: .outline, size: .sm, pressed: Binding(get: { vote == false }, set: { vote = $0 ? false : nil }), fillWhenPressed: true, pop: true)
        }
        Text(liked ? "좋아요를 눌렀습니다" : "좋아요를 누르지 않았습니다").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "꺼짐", note: "투명도 0.38 로 흐리게 하고 누를 수 없습니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          ForEach(TIconButton.Variant.allCases, id: \.self) { variant in
            TIconButton("말하기", icon: .mic, variant: variant) {}.disabled(true)
          }
        }
      }
      CatalogSection(title: "붙인 묶음", note: "TButtonGroup(attached: true) 안에서는 맞닿은 쪽을 펴서 원이 겹치지 않습니다. 도구 묶음은 이름을 붙여 읽어 줍니다.") {
        TButtonGroup(label: "글자 서식", attached: true) {
          TIconButton("굵게", icon: .bold, variant: .outline) {}
          TIconButton("기울임", icon: .italic, variant: .outline) {}
          TIconButton("밑줄", icon: .underline, variant: .outline) {}
        }
      }
      CatalogSection(title: "내용 직접 그리기", note: "아이콘 하나로 안 되는 내용(테마 전환의 해 · 달 겹침)은 content 로 그립니다. 색은 버튼 글자색을 따릅니다.") {
        TIconButton("어둡게 보기", variant: .outline, action: { dark.toggle() }) {
          ZStack {
            TIcon.sun.opacity(dark ? 0 : 1)
            TIcon.moon.opacity(dark ? 1 : 0)
          }
          .animation(TenseigoEase.standard(TenseigoDuration.fast), value: dark)
        }
      }
    }
  }
}
