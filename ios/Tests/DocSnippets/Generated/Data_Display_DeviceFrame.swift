// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/DeviceFrame.page.tsx:72
struct DocSnippet_Data_Display_DeviceFrame_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TDeviceFrame {
      <#T##SceneScreen()##EmptyView#>
    }
    .tenseigo(theme: <#theme#>)   // 화면 모드는 틀 바깥에 — 화면 바탕 · 안전 영역도 이 모드를 따른다
  }
}

// site/src/pages/data-display/DeviceFrame.page.tsx:101
struct DocSnippet_Data_Display_DeviceFrame_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    HStack(alignment: .top) {
      TDeviceFrame(variant: .realistic) { <#T##SceneScreen()##EmptyView#> }
      TDeviceFrame(variant: .realistic, size: .sm) { <#T##SceneScreen()##EmptyView#> }
    }
    .tenseigo(theme: <#theme#>)   // 몸체는 모드와 상관없이 어둡고, 상태 줄 · 홈 표시는 이 모드를 따른다
  }
}

// site/src/pages/data-display/DeviceFrame.page.tsx:132
struct DocSnippet_Data_Display_DeviceFrame_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TDeviceFrame(device: .browser, url: "tenseigo.app/pricing", size: .md, height: 320) {
      <#T##PricingSection()##EmptyView#>
    }
  }
}

// site/src/pages/data-display/DeviceFrame.page.tsx:155
struct DocSnippet_Data_Display_DeviceFrame_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TDeviceFrame(height: 480, scroll: .none) {
      TAppScreen(top: { TTopBar(title: "단어장") }) { <#T##Words()##EmptyView#> }
    }
  }
}
