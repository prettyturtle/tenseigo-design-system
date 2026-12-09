import SwiftUI
import TenseigoUI

/// 카드 — 네 가지 면, 머리 · 그림 · 본문 · 아래 칸, 누르는 · 고르는 · 링크 카드, 나눈 카드, 여백, 비활성
struct CardPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var goal = "15"
  @State private var opened = 0

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "면 종류", note: "outline 은 선, elevated 는 그림자(elevation.2), filled 는 surface2, accent 는 accentSoft 바탕입니다.") {
        LazyVGrid(columns: [GridItem(.flexible(), spacing: TenseigoSpace.s3), GridItem(.flexible())], spacing: TenseigoSpace.s3) {
          ForEach(TCardVariant.allCases, id: \.self) { v in
            TCard(variant: v, padding: .sm, title: "통지표", description: String(describing: v))
          }
        }
      }
      CatalogSection(title: "모든 칸", note: "위 그림은 가장자리까지 찹니다. 머리 줄은 앞 칸 · 제목 · 설명 · 뒤 칸이고, 그 아래 본문과 아래 칸이 옵니다. 높이는 내용을 따라 늘어납니다.") {
        TCard(
          variant: .elevated,
          media: { TImage(src: SamplePicture.spring, alt: "", ratio: 16.0 / 9.0, radius: .none) },
          leading: { TAvatar(name: "大", size: .sm, decorative: true) },
          title: "先輩に挨拶",
          description: "선배에게 인사하기 · 3과",
          trailing: { TTag("오늘", tone: .accent, size: .sm) },
          footer: { Text("듣기 8문항 · 약 6분") }
        ) {
          opened += 1
        } content: {
          Text("장면을 듣고 선배에게 알맞은 인사말을 고릅니다.").tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
        }
        Text(opened == 0 ? "아직 열지 않았습니다." : "\(opened)번 열었습니다.").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "고르는 카드", note: "고르면 안쪽 2 고리(accentStrong)가 나타나고 크기는 그대로입니다. 누를 때 선택 진동이 울립니다.") {
        HStack(spacing: TenseigoSpace.s3) {
          TCard(title: "가볍게", description: "하루 5분", selected: goal == "5") { goal = "5" }
          TCard(title: "꾸준히", description: "하루 15분", selected: goal == "15") { goal = "15" }
        }
      }
      CatalogSection(title: "링크 카드", note: "href 를 주면 바깥 주소를 브라우저로 엽니다. 「새 창」을 함께 읽어 줍니다.") {
        TCard(
          padding: .sm,
          leading: { TIcon(.bookOpen).foregroundStyle(ts.colors.accentStrong) },
          title: "글쓰기 가이드",
          description: "화면 글을 쓰는 규칙",
          href: URL(string: "https://example.com")!
        )
      }
      CatalogSection(title: "나눈 카드", note: "divided 는 머리 줄을 선으로 나누고 본문을 가장자리까지 채웁니다. 백오피스의 표 · 목록 카드에 씁니다.") {
        TCard(
          divided: true,
          title: "11월 26일 주문",
          description: "A-20261126-03",
          titleAs: .h2,
          trailing: { TTag("배송 중", tone: .accent, size: .sm) },
          footer: { Text("합계 32,000원") }
        ) {
          VStack(spacing: 0) {
            ForEach(["교복 셔츠 · 1개", "체육복 · 2개"], id: \.self) { row in
              Text(row).tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, TenseigoSpace.s4)
                .padding(.vertical, TenseigoSpace.s3)
            }
          }
        }
      }
      CatalogSection(title: "안 여백", note: "sm 16 · md 20(기본) · lg 24 입니다. none 은 머리 · 본문 여백을 안에서 직접 둡니다.") {
        ForEach(TCardPadding.allCases, id: \.self) { p in
          TCard(variant: .filled, padding: p, title: String(describing: p))
        }
      }
      CatalogSection(title: "비활성", note: "누를 수 없고 0.38 만큼 흐립니다.") {
        TCard(title: "준비 중이에요", description: "다음 학기에 열립니다") {}
          .disabled(true)
      }
    }
  }
}
