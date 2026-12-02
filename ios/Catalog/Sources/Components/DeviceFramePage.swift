import SwiftUI
import TenseigoUI

/// DeviceFrame — 휴대폰(sm · md) · 브라우저, 안전 영역 흉내, 높이 고정
struct DeviceFramePage: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "휴대폰", note: "실제 기기 · 상표 그림 없이 토큰 면과 선으로만 그립니다. 위 · 아래를 안전 영역만큼 비우고, 화면 안이 굴러갑니다.") {
        TDeviceFrame(size: .sm) { sample }
      }
      CatalogSection(title: "브라우저", note: "주소 줄은 장식이라 읽지 않습니다. 높이를 주면 그 안에서 굴러갑니다.") {
        TDeviceFrame(device: .browser, url: "tenseigo.app/pricing", size: .sm, height: TenseigoSpace.s16 * 3) { sample }
      }
      CatalogSection(title: "어두운 화면 미리보기", note: "화면 모드는 안쪽 내용에 .tenseigo(theme:) 로 겁니다.") {
        TDeviceFrame(size: .sm, height: TenseigoSpace.s16 * 4) { sample.tenseigo(theme: .dark) }
      }
    }
  }

  private var sample: some View {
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
