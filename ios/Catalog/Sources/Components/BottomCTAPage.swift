import SwiftUI
import TenseigoUI

/// BottomCTA — 하나 · 나란히 · 위아래 · 안내 줄 · 로딩 · md(탭 위) · static. 맨 아래 칸은 실제로 화면 아래에 붙인 모습
struct BottomCTAPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var saving = false

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "화면 아래에 붙이기", note: "이 페이지 아래에 붙은 칸이 실제 모습입니다. 화면의 safeAreaInset(edge: .bottom) 에 두면 홈 표시줄만큼 띄우고, 위쪽을 바탕색으로 서서히 덮어 지나가는 내용이 잘려 보이지 않습니다.") {
        ForEach(1...6, id: \.self) { i in
          Text("내용 \(i)").tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(TenseigoSpace.s4)
            .background(ts.colors.surface2, in: RoundedRectangle(cornerRadius: TenseigoRadius.md))
        }
      }
      CatalogSection(title: "나란히 · 안내 줄", note: "가로는 보조 왼쪽 · 주요 오른쪽입니다. 폭이 모자라면 주요가 위로 갑니다.") {
        sample(TBottomCTA(position: .static, helper: "목표는 설정에서 언제든 바꿀 수 있어요", primary: .init("시작하기") {}, secondary: .init("나중에") {}))
      }
      CatalogSection(title: "위아래", note: "선택지가 셋에 가까울 때 위아래로 쌓고, 주요가 위입니다.") {
        sample(TBottomCTA(layout: .column, position: .static, primary: .init("저장하고 나가기") {}, secondary: .init("저장 안 하고 나가기", variant: .ghost) {}))
      }
      CatalogSection(title: "로딩 · 꺼짐", note: "「저장」을 눌러 보세요. 버튼 상태는 각 버튼이 냅니다 — 저장하는 동안 주요는 스피너, 보조는 꺼짐입니다.") {
        sample(TBottomCTA(position: .static, primary: .init("저장", loading: saving) { save() }, secondary: .init("취소", disabled: saving) {}))
      }
      CatalogSection(title: "탭 막대 위(md)", note: "자리가 좁은 탭 막대 위에서는 md 버튼과 아래 안내 줄을 쓰고, 아래 여백을 12pt 로 줄입니다.") {
        sample(TBottomCTA(position: .static, size: .md, helper: "오늘 학습은 3분 남았어요", helperPlacement: .below, aboveTabs: true, primary: .init("이어서 하기") {}))
      }
    }
    .safeAreaInset(edge: .bottom) {
      TBottomCTA(primary: .init("다음") {})
    }
  }

  /// 저장하는 척 잠시 로딩했다가 멈춘다(Button 페이지와 같은 1.6초)
  private func save() {
    saving = true
    Task {
      try? await Task.sleep(for: .milliseconds(1600)) // tokens-only: 예제의 가짜 작업 시간(Button 페이지와 같은 1.6초)
      saving = false
    }
  }

  private func sample(_ cta: TBottomCTA) -> some View {
    cta.background(ts.colors.bg, in: RoundedRectangle(cornerRadius: TenseigoRadius.lg))
      .overlay(RoundedRectangle(cornerRadius: TenseigoRadius.lg).strokeBorder(ts.colors.border, lineWidth: 1))
  }
}
