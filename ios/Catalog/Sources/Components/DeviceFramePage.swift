import SwiftUI
import TenseigoUI

/// DeviceFrame — 휴대폰(sm · md) · 실물 모양(realistic) · 브라우저, 안전 영역 흉내, 높이 고정
struct DeviceFramePage: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "휴대폰", note: "실제 기기 · 상표 그림 없이 토큰 면과 선으로만 그립니다. 위 · 아래를 안전 영역만큼 비우고, 화면 안이 굴러갑니다.") {
        TDeviceFrame(size: .sm) { sample }
      }
      CatalogSection(title: "실물 모양", note: "variant 를 realistic 으로 주면 요즘 대표 휴대폰의 비율(화면 402 × 874)을 따라 금속 테 · 옆 버튼 · 화면 위 카메라 자리 · 상태 줄 · 홈 표시를 그립니다. 화면 폭은 size 의 폭(md 390 · sm 320)이고, 칸이 더 좁으면 모든 치수가 같은 비율로 줄어듭니다. 기기 몸체는 밝게 · 어둡게와 상관없이 어둡고, 상태 줄 · 홈 표시는 화면 모드를 따릅니다.") {
        TDeviceFrame(variant: .realistic) { sample }
        TDeviceFrame(variant: .realistic) { sample }
          .tenseigo(theme: .dark)
        HStack(alignment: .top, spacing: TenseigoSpace.s4) {
          TDeviceFrame(variant: .realistic, size: .sm) { sample }
          TDeviceFrame(variant: .realistic, size: .sm) { sample }
            .tenseigo(theme: .dark)
        }
      }
      CatalogSection(title: "실물 모양 · 안전 영역 끔", note: "safeArea 를 끄면 내용이 상태 줄 밑까지 깔립니다.") {
        TDeviceFrame(variant: .realistic, size: .sm, safeArea: false) { sample }
      }
      CatalogSection(title: "브라우저", note: "주소 줄은 장식이라 읽지 않습니다. 높이를 주면 그 안에서 굴러갑니다.") {
        TDeviceFrame(device: .browser, url: "tenseigo.app/pricing", size: .sm, height: TenseigoSpace.s16 * 3) { sample }
      }
      CatalogSection(title: "어두운 화면 미리보기", note: "화면 모드는 틀 바깥에 .tenseigo(theme:) 로 겁니다 — 화면 바탕 · 안전 영역 · 상태 줄 · 홈 표시가 그 모드를 따릅니다.") {
        TDeviceFrame(size: .sm, height: TenseigoSpace.s16 * 4) { sample }
          .tenseigo(theme: .dark)
      }
    }
  }

  private var sample: some View { DeviceFrameSample() }
}

/// 틀 안 화면 — 페이지가 아닌 제 환경의 색을 읽어야 틀 바깥에 건 .tenseigo(theme:) 를 따른다
private struct DeviceFrameSample: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
      Text("단어장").tenseigoText(ts.type.title).foregroundStyle(ts.colors.text)
      ForEach(["先輩", "部活", "放課後", "よろしく", "お疲れさま"], id: \.self) { word in
        Text(word).tenseigoText(ts.type.body, family: .jp).foregroundStyle(ts.colors.text)
          .frame(maxWidth: .infinity, alignment: .leading)
          .padding(TenseigoSpace.s3)
          .background(ts.colors.surface, in: RoundedRectangle(cornerRadius: TenseigoRadius.md))
      }
    }
    .padding(TenseigoSpace.s4)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
    .background(ts.colors.bg)
  }
}
