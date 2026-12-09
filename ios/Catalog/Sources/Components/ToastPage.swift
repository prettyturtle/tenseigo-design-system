import SwiftUI
import TenseigoUI

/// Toast — 종류 셋 · 쌓임 · 행동(실행 취소) · 오래 머묾(같은 id). 이 페이지는 자기 화면에 .tToaster() 를 걸어 보여 준다
struct ToastPage: View {
  var body: some View {
    ToastDemo().tToaster()
  }
}

private struct ToastDemo: View {
  @Environment(\.tenseigo) private var ts
  @Environment(\.toast) private var toast
  @State private var saved = 0
  @State private var words = ["先輩", "部活", "放課後"]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "종류", note: "여러 번 눌러 보세요. 화면 아래에 쌓이고(최대 3장), 위의 것은 스프링으로 밀려 올라갑니다. 4초 뒤 스스로 닫히고, 화면 읽기 초점이 토스트에 있으면 닫힘을 멈춥니다. 위험은 하던 말을 끊고 바로 읽고 오류 진동이 울립니다.") {
        HStack(spacing: TenseigoSpace.s2) {
          TButton("기본", variant: .secondary) {
            saved += 1
            toast.show(saved > 1 ? "저장했어요 (\(saved))" : "저장했어요")
          }
          TButton("성공", variant: .secondary) { toast.show("오늘 학습을 마쳤어요", tone: .success) }
          TButton("오류", variant: .secondary) { toast.show("연결이 끊겼어요. 다시 시도해 주세요", tone: .danger) }
        }
      }
      CatalogSection(title: "행동 — 실행 취소", note: "단어를 누르면 빠지고, 토스트의 실행 취소로 되돌립니다. 행동을 누르면 토스트는 바로 닫힙니다.") {
        HStack(spacing: TenseigoSpace.s2) {
          ForEach(words, id: \.self) { word in
            TButton(word, variant: .secondary, size: .sm, trailingIcon: .x) {
              let before = words
              words.removeAll { $0 == word }
              toast.show("「\(word)」를 단어장에서 뺐어요", icon: .trash2, action: TToastAction(label: "실행 취소") { words = before })
            }
          }
          if words.isEmpty {
            TButton("다시 채우기", variant: .ghost, size: .sm) { words = ["先輩", "部活", "放課後"] }
          }
        }
      }
      CatalogSection(title: "오래 머묾", note: "duration 을 .infinity 로 두면 사람이 닫을 때까지 남습니다. 같은 id 로 여러 번 불러도 한 장만 보입니다.") {
        HStack(spacing: TenseigoSpace.s2) {
          TButton("새 버전 안내", variant: .secondary) {
            toast.show("새 버전이 나왔어요", icon: .refreshCw, duration: .infinity, id: "update", action: TToastAction(label: "업데이트") {
              toast.show("예제라 업데이트하지 않았어요", id: "update-done")
            })
          }
          TButton("모두 닫기", variant: .ghost) { toast.dismiss() }
        }
      }
    }
  }
}
