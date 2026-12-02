import SwiftUI
import TenseigoUI

/// 시트 — 기본 · 멈춤 높이 · 닫지 않는 시트(부모 틀 안) · 입력칸이 있는 시트(카탈로그 전용 — 바깥 누름 키보드 내림 확인)
struct SheetPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var settings = false
  @State private var vocab = false
  @State private var snap = 0
  @State private var result = false
  @State private var speed = 1.0
  @State private var opinionSheet = false
  @State private var opinion = ""

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "기본", note: "아래에서 올라옵니다. 손잡이를 끌어내리거나 눌러서 닫습니다. 내용이 길면 내용 칸만 구르고 아래 버튼은 남습니다.") {
        TButton("듣기 설정 열기", variant: .secondary) { settings = true }
      }
      CatalogSection(title: "멈춤 높이", note: "절반 · 가득 두 높이에만 멈춥니다. 높이가 둘 이상이면 닫기 단추가 생깁니다.") {
        TButton("오늘 배운 어휘", variant: .secondary) { vocab = true }
      }
      CatalogSection(title: "입력칸이 있는 시트", note: "입력 중 시트의 빈 곳을 누르면 키보드가 내려갑니다.") {
        TButton("의견 남기기", variant: .secondary) { opinionSheet = true }
      }
      CatalogSection(title: "부모 틀 안 · 닫지 않는 시트", note: "휴대폰 틀 미리보기처럼 이 칸 안에 띄웁니다. 손잡이가 없고, 바깥을 누르면 위로 살짝 튑니다. 아래 버튼으로만 닫힙니다.") {
        ZStack {
          RoundedRectangle(cornerRadius: TenseigoRadius.xl).fill(ts.colors.surface2)
          TButton("채점하기") { result = true }
        }
        .frame(height: TenseigoSpace.s16 * 5)
        .tSheet(isPresented: $result, contained: true, dismissible: false, label: "채점 결과", footer: {
          TButton("계속", size: .lg, block: true) { result = false }
        }) {
          Text("정답이에요! お疲れさまです는 일을 마친 사람에게 하는 인사예요.").tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
        }
      }
    }
    .tSheet(isPresented: $settings, title: "듣기 설정", description: "대사 음성의 빠르기를 고르세요.", showClose: true, footer: {
      TButton("저장", size: .lg, block: true) { settings = false }
    }) {
      TSlider("재생 속도", value: $speed, min: 0.6, max: 1.4, step: 0.1)
    }
    .tSheet(isPresented: $opinionSheet, title: "의견", description: "이 장면에서 어려웠던 점을 남겨 주세요.", showClose: true, footer: {
      TButton("저장", size: .lg, block: true) { opinionSheet = false }
    }) {
      TTextField("의견", value: $opinion, placeholder: "어려웠던 대사나 표현")
    }
    .tSheet(isPresented: $vocab, title: "오늘 배운 어휘", snapPoints: [.half, .full], snapIndex: $snap) {
      VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
        ForEach(["先輩 — 선배", "後輩 — 후배", "お疲れさまです — 수고하셨습니다", "よろしくお願いします — 잘 부탁드립니다", "失礼します — 실례하겠습니다"], id: \.self) { w in
          Text(w).tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
        }
      }
    }
  }
}
