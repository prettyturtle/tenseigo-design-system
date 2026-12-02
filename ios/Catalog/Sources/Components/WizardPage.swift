import SwiftUI
import TenseigoUI

/// 단계 입력 흐름 — 단계 표시 + 제목 · 내용 + 이전 · 다음(완료), 검사 실패, 끝낸 단계로 돌아가기
struct WizardPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var current = 0
  @State private var minutes = 15
  @State private var agreed = false
  @State private var finished = false

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "이전 · 다음(inline)", note: "다음은 그 단계의 검사를 통과해야 넘어갑니다. 「약관」 단계는 동의해야 넘어갑니다. 단계가 바뀌면 VoiceOver 초점이 새 단계 제목으로 가고 「3단계 중 2단계」처럼 읽어 줍니다. 검사하는 동안 다음 버튼이 기다림 표시입니다.") {
        if finished {
          Text("가입을 마쳤습니다.").tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
          TButton("처음부터", variant: .secondary, size: .sm) {
            finished = false
            current = 0
            agreed = false
          }
        } else {
          TWizard(
            steps: [
              TWizardStep(id: "goal", label: "하루 목표", description: "\(minutes)분") {
                TSegmentedControl("하루 목표", options: [5, 15, 30].map { TSegmentOption(value: $0, label: "\($0)분") }, value: $minutes)
              },
              TWizardStep(id: "terms", label: "약관", validate: {
                try? await Task.sleep(for: .seconds(TenseigoDuration.slow))
                return agreed
              }) {
                TSwitch("이용약관에 동의합니다", checked: $agreed, description: agreed ? nil : "동의해야 다음으로 넘어갑니다.")
              },
              TWizardStep(id: "check", label: "확인") {
                Text("하루 \(minutes)분으로 시작합니다.").tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted)
              },
            ],
            current: $current,
            onFinish: {
              try? await Task.sleep(for: .seconds(TenseigoDuration.slow))
              finished = true
            }
          )
        }
      }
      CatalogSection(title: "아래 버튼(bottom)", note: "앱 화면에서는 이전 · 다음을 화면 아래 칸(TBottomCTA)에 붙입니다. 마법사를 화면 몸체에 두면 내용은 위에서부터, 버튼은 아래에 붙습니다. 완료를 누르면 화면을 닫고 돌아옵니다.") {
        NavigationLink {
          BottomWizardScreen()
        } label: {
          TListItem("화면으로 열기", description: "actions: .bottom", chevron: true)
        }
        .buttonStyle(.plain)
      }
    }
  }
}

/// actions: .bottom — 화면 몸체 전체를 마법사가 쓴다
private struct BottomWizardScreen: View {
  @Environment(\.tenseigo) private var ts
  @Environment(\.dismiss) private var dismiss
  @State private var current = 0
  @State private var name = ""

  var body: some View {
    TWizard(
      steps: [
        TWizardStep(id: "name", label: "이름", validate: { !name.isEmpty }) {
          TTextField("이름", value: $name, help: "다음으로 넘어가려면 이름을 넣어 주세요.")
        },
        TWizardStep(id: "check", label: "확인") {
          Text(name.isEmpty ? "이름이 없습니다." : "\(name) 님으로 시작합니다.").tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted)
        },
      ],
      current: $current,
      actions: .bottom,
      onFinish: { dismiss() }
    )
    .padding(.horizontal, TenseigoSpace.s5)
    .padding(.top, TenseigoSpace.s4)
    .background(ts.colors.bg)
    .navigationTitle("아래 버튼")
  }
}
