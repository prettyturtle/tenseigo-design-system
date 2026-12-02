// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/feedback/Banner.page.tsx:210
struct DocSnippet_Feedback_Banner_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var open = true
  var body: some View {

    TBanner(
      open: open,
      tone: .accent,
      title: "봄 이벤트",
      text: "4월 20일까지 お花見 장면이 열려요.",
      onDismiss: { open = false },
      action: { TButton("보러 가기", variant: .secondary, size: .sm) { } }
    )
  }
}

// site/src/pages/feedback/Banner.page.tsx:255
struct DocSnippet_Feedback_Banner_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // NWPathMonitor 로 연결 상태를 본다
    TBanner(open: !<#network.isConnected#>, tone: .danger, icon: TIcon.wifiOff,
      title: "인터넷 연결이 끊겼어요", text: "답은 이 기기에 저장되고, 연결되면 보내요.")
  }
}

// site/src/pages/feedback/Banner.page.tsx:274
struct DocSnippet_Feedback_Banner_3: View {
  @Environment(\.tenseigo) private var ts
  @Environment(\.openURL) private var openURL
  var body: some View {
    // 앱은 스토어 업데이트 — 새로고침 대신 「업데이트」로 스토어를 연다
    TBanner(open: <#updateReady#>, tone: .info, title: "새 버전이 나왔어요", text: "업데이트하면 바로 쓸 수 있어요.",
      onDismiss: { _ = false },
      action: { TButton("업데이트", variant: .secondary, size: .sm) { openURL(<#appStoreURL#>) } })
  }
}

// site/src/pages/feedback/Banner.page.tsx:304
struct DocSnippet_Feedback_Banner_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 앱은 쿠키 대신 추적 동의(ATT)와 분석 수집 설정 — 같은 문구 · 같은 순서의 TSwitch 목록을 설정 화면에 둔다
    TSwitch("이용 분석", checked: <#$analytics#>, description: "어떤 화면을 얼마나 보는지 세어 서비스를 고쳐요.")
  }
}
