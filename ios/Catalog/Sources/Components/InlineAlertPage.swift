import SwiftUI
import TenseigoUI

/// InlineAlert — 종류 넷 · 설명만 · 닫기 + 버튼 · 다시 알리기(pulseKey) · 아이콘 숨김
struct InlineAlertPage: View {
  var body: some View {
    InlineAlertDemo().tToaster()
  }
}

private struct InlineAlertDemo: View {
  @Environment(\.tenseigo) private var ts
  @Environment(\.toast) private var toast
  @State private var open = true
  @State private var failed = false
  @State private var tries = 0

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "종류", note: "정보 · 성공 · 경고 · 위험입니다. 스스로 사라지지 않습니다.") {
        TInlineAlert(tone: .info, title: "오늘은 듣기만", body: "이 장면은 말하기 문제가 없어요.")
        TInlineAlert(tone: .success, title: "저장됨", body: "마지막 저장 3분 전")
        TInlineAlert(tone: .warning, title: "음성이 아직 없어요", body: "대사 2줄의 음성이 만들어지지 않았어요.")
        TInlineAlert(tone: .danger, title: "배포할 수 없어요", body: "정답 위치가 한쪽에 몰려 있어요 (4문항 중 4개가 1번).")
      }
      CatalogSection(title: "설명만", note: "제목 없이 설명만 있으면 아이콘을 설명 첫 줄 가운데에 맞춥니다.") {
        TInlineAlert(tone: .info, body: "원래 값을 볼 때마다 누가, 언제, 왜 봤는지 조회 기록이 남아요.")
        TInlineAlert(tone: .warning, body: "대사 2줄의 음성이 아직 없어요. 음성 제작으로 넘기기 전에 만들어 두면 검수자가 소리를 들으며 확인할 수 있어요.")
        TInlineAlert(tone: .info, body: "아이콘을 숨긴 알림입니다.", showsIcon: false)
      }
      CatalogSection(title: "다시 알리기", note: "닫혀 있다가 열리거나, 열린 채 다시 검사해도 오류면 아이콘이 한 번 흔들리고 진동합니다. 처음부터 열려 있던 알림은 조용합니다.") {
        TInlineAlert(open: failed, pulseKey: String(tries), tone: .danger, title: "배포할 수 없어요", body: "정답 위치가 한쪽에 몰려 있어요.")
        HStack(spacing: TenseigoSpace.s2) {
          TButton("검사", variant: .secondary, size: .sm) {
            failed = true
            tries += 1
          }
          TButton("고침", variant: .ghost, size: .sm) { failed = false }
        }
      }
      CatalogSection(title: "닫기 · 버튼", note: "onDismiss 를 주면 닫기 버튼이 생깁니다. 닫으면 접히며 사라집니다.") {
        TInlineAlert(open: open, tone: .warning, title: "음성이 아직 없어요", body: "대사 2줄의 음성이 만들어지지 않았어요.", onDismiss: { open = false }) {
          TButton("다시 생성", variant: .secondary, size: .sm) { toast.show("음성을 다시 만들어요", id: "inline-alert-regen") }
        }
        if !open { TButton("다시 열기", variant: .ghost, size: .sm) { open = true } }
      }
    }
  }
}
