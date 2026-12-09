// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/feedback/InlineAlert.page.tsx:84
struct DocSnippet_Feedback_InlineAlert_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TInlineAlert(tone: .info, title: "오늘은 듣기만", body: "이 장면은 말하기 문제가 없어요.")
    TInlineAlert(tone: .success, title: "저장됨", body: "마지막 저장 3분 전")
    TInlineAlert(tone: .warning, title: "음성이 아직 없어요", body: "대사 2줄의 음성이 만들어지지 않았어요.")
    TInlineAlert(tone: .danger, title: "배포할 수 없어요", body: "정답 위치가 한쪽에 몰려 있어요 (4문항 중 4개가 1번).")
  }
}

// site/src/pages/feedback/InlineAlert.page.tsx:116
struct DocSnippet_Feedback_InlineAlert_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TInlineAlert(tone: .info, body: "원래 값을 볼 때마다 누가, 언제, 왜 봤는지 조회 기록이 남아요.")
    TInlineAlert(tone: .warning, body: "대사 2줄의 음성이 아직 없어요. 음성 제작으로 넘기기 전에 만들어 두면 검수자가 소리를 들으며 확인할 수 있어요.")
  }
}

// site/src/pages/feedback/InlineAlert.page.tsx:137
struct DocSnippet_Feedback_InlineAlert_3: View {
  @Environment(\.tenseigo) private var ts
  @State private var tries = 0
  var body: some View {

    TInlineAlert(open: <#failed#>, pulseKey: String(tries), tone: .danger, title: "배포할 수 없어요",
                 body: "정답 위치가 한쪽에 몰려 있어요.")
    TButton("검사") { <#runCheck()#>; tries += 1 }
  }
}

// site/src/pages/feedback/InlineAlert.page.tsx:162
struct DocSnippet_Feedback_InlineAlert_4: View {
  @Environment(\.tenseigo) private var ts
  @State private var open = true
  var body: some View {

    TInlineAlert(open: open, tone: .warning, title: "음성이 아직 없어요",
                 body: "대사 2줄의 음성이 만들어지지 않았어요.",
                 onDismiss: { open = false },
                 action: { TButton("다시 생성", variant: .secondary, size: .sm) { } })
  }
}
