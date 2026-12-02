// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/overlays/Dialog.page.tsx:168
struct DocSnippet_Overlays_Dialog_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    EmptyView()
    .tDialog(
      isPresented: <#$open#>,
      variant: .danger,
      title: "기록을 지울까요?",
      description: "지운 기록은 되돌릴 수 없어요.",
      actions: [
        TDialogAction(value: "cancel", label: "취소", role: .cancel),
        TDialogAction(value: "delete", label: "지우기", role: .destructive),
      ],
      onRequestClose: { r in
        if r == "delete" { <#removeAll()#> }
        _ = false
      }
    )
  }
}

// site/src/pages/overlays/Dialog.page.tsx:252
struct DocSnippet_Overlays_Dialog_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    EmptyView()
    .tDialog(
      isPresented: <#$open#>,
      variant: .input,
      title: "닉네임 바꾸기",
      onSubmit: { <#save()#> },
      onRequestClose: { _ in _ = false }
    ) {
      TTextField(
        "닉네임",
        value: <#$draft#>,
        help: <#error#>,
        status: <#T##error##String?#> == nil ? .default : .error
      )
    }
  }
}

// site/src/pages/overlays/Dialog.page.tsx:446
struct DocSnippet_Overlays_Dialog_5: View {
  @Environment(\.tenseigo) private var ts
  @State private var open = false
  var body: some View {

    TButton("수업 그만두기") { open = true }
      .tDialog(
        isPresented: <#$open#>,
        title: "오늘 수업을 여기서 멈출까요?",
        description: "지금까지 푼 3문제는 저장돼요.",
        actions: [
          TDialogAction(value: "keep", label: "계속하기", role: .cancel),
          TDialogAction(value: "stop", label: "멈추기", role: .confirm),
        ],
        onRequestClose: { reason in open = false }
      )
  }
}

// site/src/pages/overlays/Dialog.page.tsx:499
struct DocSnippet_Overlays_Dialog_6: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 앱은 쿠키 대신 UserDefaults 에 「숨긴 날짜(한국 시간 yyyy-MM-dd)」를 남긴다
    EmptyView()
    .tDialog(isPresented: <#$open#>, title: "겨울 장면이 열렸어요", description: "12월 한 달 동안 눈 오는 날의 장면 3개를 배울 수 있어요.",
      actions: [TDialogAction(value: "today", label: "오늘 하루 보지 않기"), TDialogAction(value: "close", label: "닫기", role: .confirm)],
      onRequestClose: { reason in
        if reason == "today" { _ = <#todayKst()#> }
        _ = false
      })
  }
}

// site/src/pages/overlays/Dialog.page.tsx:533
struct DocSnippet_Overlays_Dialog_7: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    EmptyView()
    .tDialog(isPresented: <#$warning#>, title: "곧 자동으로 로그아웃돼요",
      actions: [TDialogAction(value: "logout", label: "로그아웃", role: .cancel), TDialogAction(value: "stay", label: "로그인 유지", role: .confirm)],
      onRequestClose: { reason in reason == "logout" ? <#logout()#> : <#extendSession()#> }) {
      HStack { TCountdown(target: <#deadline#>, label: "로그아웃까지 남은 시간", onComplete: <#logout#>); Text("뒤에 로그아웃돼요.") }
    }
  }
}
