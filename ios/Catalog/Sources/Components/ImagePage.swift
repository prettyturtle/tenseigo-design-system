import SwiftUI
import TenseigoUI

/// 그림 — 비율 · 맞춤 · 모서리, 받는 중 · 받음 · 실패, 누를 수 있는 그림과 덮개
struct ImagePage: View {
  @Environment(\.tenseigo) private var ts
  @State private var opened = 0
  @State private var attempt = 0
  @State private var status: TImageStatus = .loading

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "비율", note: "받기 전에도 같은 자리를 잡아 화면이 들썩이지 않습니다. 16:9 · 1:1 · 3:4 입니다.") {
        HStack(alignment: .top, spacing: TenseigoSpace.s3) {
          TImage(src: SamplePicture.spring, alt: "봄 교정 풍경", ratio: 16.0 / 9.0)
          TImage(src: SamplePicture.summer, alt: "여름 바다", ratio: 1)
          TImage(src: SamplePicture.autumn, alt: "가을 단풍", ratio: 3.0 / 4.0)
        }
      }
      CatalogSection(title: "맞춤", note: "cover 는 칸을 덮고 넘치는 곳을 자릅니다. contain 은 그림이 다 보이고 남는 자리는 바탕이 보입니다. alignment 로 잘릴 때 남길 쪽을 정합니다.") {
        HStack(alignment: .top, spacing: TenseigoSpace.s3) {
          TImage(src: SamplePicture.tall, alt: "세로로 긴 그림 덮기", ratio: 1, fit: .cover)
          TImage(src: SamplePicture.tall, alt: "세로로 긴 그림 다 보이기", ratio: 1, fit: .contain)
          TImage(src: SamplePicture.tall, alt: "세로로 긴 그림 위쪽 맞춤", ratio: 1, alignment: .top)
        }
      }
      CatalogSection(title: "모서리", note: "none · sm · md(기본) · lg · xl · full 입니다.") {
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: TenseigoSpace.s3), count: 3), spacing: TenseigoSpace.s3) {
          ForEach(TImageRadius.allCases, id: \.self) { r in
            VStack(spacing: TenseigoSpace.s1) {
              TImage(src: SamplePicture.winter, alt: "", radius: r)
              Text(String(describing: r)).tenseigoText(ts.type.caption, family: .mono).foregroundStyle(ts.colors.textMuted)
            }
          }
        }
      }
      CatalogSection(title: "받는 중", note: "받는 동안은 같은 자리에서 Skeleton 이 숨 쉽니다. 이 예시는 응답하지 않는 주소라 한참 뒤 실패로 바뀝니다.") {
        HStack(alignment: .top, spacing: TenseigoSpace.s3) {
          TImage(src: SamplePicture.neverLoads, alt: "받는 중인 그림", ratio: 16.0 / 9.0, onStatusChange: { status = $0 })
            .id(attempt)
          VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
            Text("상태: \(String(describing: status))").tenseigoText(ts.type.caption, family: .mono).foregroundStyle(ts.colors.textMuted)
            TChip("다시 받기", icon: .refreshCw, size: .sm, toggle: false) { attempt += 1 }
          }
        }
      }
      CatalogSection(title: "실패", note: "그림을 숨기고 가운데에 깨진 그림 아이콘을 보입니다. 읽어 주는 이름은 「대체 글 (이미지를 불러오지 못했어요)」입니다. 아이콘 대신 다른 내용을 그릴 수도 있습니다.") {
        HStack(alignment: .top, spacing: TenseigoSpace.s3) {
          TImage(src: "", alt: "교실 배경", ratio: 16.0 / 9.0)
          TImage(src: "", alt: "교실 배경", ratio: 16.0 / 9.0) {
            Text("배경 없음").tenseigoText(ts.type.caption)
          }
        }
      }
      CatalogSection(title: "누를 수 있는 그림", note: "누르면 0.97배로 눌렸다 돌아옵니다. 읽어 주는 이름은 「대체 글 크게 보기」입니다. 덮개(overlay)는 보이기만 하고 누름은 그림이 받습니다.") {
        HStack(alignment: .top, spacing: TenseigoSpace.s2) {
          TImage(src: SamplePicture.spring, alt: "교정 사진 1") { opened = 1 }
          TImage(src: SamplePicture.summer, alt: "교정 사진 2") { opened = 2 }
          TImage(
            src: SamplePicture.autumn, alt: "교정 사진 3", pressLabel: "사진 3장 더 보기",
            overlay: {
              ZStack {
                ts.colors.scrim
                TBadge("+3", tone: .accent, size: .md)
              }
            }
          ) { opened = 3 }
        }
        Text(opened == 0 ? "아직 열지 않았습니다." : "\(opened)번 그림을 열었습니다.").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "제 비율 · 칸 채우기", note: "ratio: .natural 은 받으면 그림 제 비율로 서고, 최대 크기는 부르는 쪽이 줍니다. fill 은 비율 대신 부모 칸을 가득 채웁니다.") {
        HStack(alignment: .top, spacing: TenseigoSpace.s3) {
          TImage(src: SamplePicture.tall, alt: "제 비율 그림", ratio: .natural)
            .frame(maxHeight: TenseigoSpace.s16 * 2)
          TImage(src: SamplePicture.spring, alt: "칸을 채운 그림", fill: true)
            .frame(height: TenseigoSpace.s16 * 2)
        }
      }
    }
  }
}

/// 카탈로그 예시 그림 — 앱 안에서 토큰 색으로 그려 data: 주소로 넘긴다(바깥 서버에 접속을 알리지 않게)
@MainActor
enum SamplePicture {
  private static let c = TenseigoColors.resolve(.light, .spring, .app)

  static let spring = make([c.seasonSpring, c.accentSoft], icon: .flower2)
  static let summer = make([c.seasonSummer, c.surface2], icon: .sun)
  static let autumn = make([c.seasonAutumn, c.warningSoft], icon: .leaf)
  static let winter = make([c.seasonWinter, c.surface2], icon: .snowflake)
  static let tall = make([c.seasonSpring, c.seasonWinter], icon: .user, tall: true)
  /// 얼굴 사진 자리
  static let face = make([c.accentSoft, c.seasonSpring], icon: .userRound)
  /// 응답하지 않는 문서용 주소(RFC 5737 TEST-NET-1) — 받는 중을 오래 보이게
  static let neverLoads = "https://192.0.2.1/photo.png"

  private static func make(_ colors: [Color], icon: TIcon.Name, tall: Bool = false) -> String {
    let side = TenseigoSpace.s16 * 3
    let picture = ZStack {
      LinearGradient(colors: colors, startPoint: .topLeading, endPoint: .bottomTrailing)
      TIcon(icon, size: .lg).foregroundStyle(c.text).scaleEffect(TenseigoSpace.s4 / TenseigoSpace.s2)
    }
    .frame(width: side, height: tall ? side * 2 : side)
    let renderer = ImageRenderer(content: picture)
    renderer.scale = 2
    guard let data = renderer.uiImage?.pngData() else { return "" }
    return "data:image/png;base64," + data.base64EncodedString()
  }
}
