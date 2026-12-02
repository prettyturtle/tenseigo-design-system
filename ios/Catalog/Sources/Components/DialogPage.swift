import SwiftUI
import TenseigoUI

/// 확인 창 — 여섯 변형
struct DialogPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var open: TDialogVariant?
  @State private var nickname = ""
  @State private var last = ""
  @FocusState private var nicknameFocused: Bool
  @State private var chainAsk = false
  @State private var chainDone = false
  @State private var chainReason = ""

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "변형", note: "모두 같은 열기 · 닫기를 씁니다. 열리면 뒤 화면을 막고, 닫히면 연 버튼으로 돌아옵니다. 위험 · 세로 버튼 · 입력 변형은 바깥을 눌러도 닫히지 않고 살짝 튑니다.") {
        VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
          ForEach(TDialogVariant.allCases, id: \.self) { v in
            TButton(Self.name(v), variant: .secondary) { open = v }
          }
        }
        Text(last.isEmpty ? "아직 닫지 않았습니다." : "닫은 까닭: \(last)").tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
      }
      CatalogSection(title: "연이어 열기", note: "창은 한 번에 하나만 뜹니다. 다음 창은 앞 창이 다 닫힌 뒤(onClosed)에 엽니다. 닫기 요청(onRequestClose)에서 바로 열면 뜨지 않습니다.") {
        TButton("저장하고 알리기", variant: .secondary) { chainAsk = true }
      }
    }
    .tDialog(isPresented: binding(.alert), variant: .alert, title: "오늘 학습을 마쳤어요", description: "내일 같은 시간에 알려 드릴게요.", onRequestClose: close)
    .tDialog(isPresented: binding(.confirm), title: "레슨을 그만둘까요?", description: "지금까지 푼 3문제는 저장돼요.", onRequestClose: close)
    .tDialog(isPresented: binding(.danger), variant: .danger, title: "기록을 지울까요?", description: "지운 기록은 되돌릴 수 없어요.", actions: [
      TDialogAction(value: "cancel", label: "취소", role: .cancel),
      TDialogAction(value: "delete", label: "기록 지우기", role: .destructive),
    ], onRequestClose: close)
    .tDialog(isPresented: binding(.stacked), variant: .stacked, title: "고친 내용을 저장할까요?", actions: [
      TDialogAction(value: "save", label: "저장하고 나가기", role: .confirm),
      TDialogAction(value: "discard", label: "저장 안 하고 나가기"),
      TDialogAction(value: "cancel", label: "취소", role: .cancel),
    ], onRequestClose: close)
    .tDialog(isPresented: binding(.input), variant: .input, title: "닉네임 바꾸기", onSubmit: { close("save") }, onRequestClose: close) {
      // 처음 포커스는 앱이 준다 — 입력칸에 .focused 를 걸고 창이 뜨면 .task 로
      TTextField("닉네임", value: $nickname, reserveHelp: false)
        .focused($nicknameFocused)
        .task { nicknameFocused = true }
    }
    .tDialog(isPresented: $chainAsk, title: "고친 내용을 저장할까요?", onRequestClose: { reason in
      chainReason = reason
      chainAsk = false
    }, onClosed: {
      if chainReason == "confirm" { chainDone = true }
    })
    .tDialog(isPresented: $chainDone, variant: .alert, title: "저장했어요", description: "앞 창이 다 닫힌 뒤에 이 창을 열었습니다.", onRequestClose: { _ in chainDone = false })
    .tDialog(isPresented: binding(.celebration), variant: .celebration, title: "하나마루! 1학기를 마쳤어요", actions: [
      TDialogAction(value: "report", label: "통지표 보기"),
      TDialogAction(value: "next", label: "계속", role: .confirm),
    ], art: AnyView(TIcon(.award, size: .lg).foregroundStyle(ts.colors.accentStrong)), onRequestClose: close)
  }

  private func binding(_ v: TDialogVariant) -> Binding<Bool> {
    Binding(get: { open == v }, set: { if !$0 { open = nil } })
  }

  private func close(_ reason: String) {
    last = reason
    open = nil
  }

  static func name(_ v: TDialogVariant) -> String {
    switch v {
    case .alert: "알림"
    case .confirm: "확인"
    case .danger: "위험"
    case .stacked: "세로 버튼"
    case .input: "입력"
    case .celebration: "축하"
    }
  }
}
