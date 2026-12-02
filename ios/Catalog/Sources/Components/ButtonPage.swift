import SwiftUI
import TenseigoUI

/// Button — 종류 넷 · 크기 셋 · 아이콘 · 로딩 · 꺼짐 · 너비 채우기 · 시스템 버튼에 입히는 TButtonStyle
struct ButtonPage: View {
  @Environment(\.tenseigo) private var ts
  /// 로딩 중인 버튼 이름 — 누른 버튼만 돈다(웹 예제처럼 1.6초 뒤 멈춤)
  @State private var loading: Set<String> = []
  @State private var following = false

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "종류", note: "주요(먹색) · 보조(테두리) · 투명 · 위험입니다. 누르면 0.97배로 눌렸다가 돌아옵니다. 관리 화면은 확대 대신 색을 덮습니다.") {
        TButton("계속하기") {}
        TButton("나중에", variant: .secondary) {}
        TButton("건너뛰기", variant: .ghost) {}
        TButton("기록 지우기", variant: .danger, leadingIcon: .trash2) {}
      }
      CatalogSection(title: "크기", note: "높이 32 · 40 · 52pt 입니다. 높이는 최소값이라 큰 글자에서 버튼도 커지고 글을 자르지 않습니다. 작아도 누르는 영역은 44pt 입니다.") {
        TFlowLayout {
          TButton("작게", size: .sm) {}
          TButton("보통", size: .md) {}
          TButton("크게", size: .lg, trailingIcon: .arrowRight) {}
        }
      }
      CatalogSection(title: "로딩", note: "눌러 보세요. 라벨은 자리만 지키고 스피너가 겹쳐 너비가 변하지 않습니다. 로딩 중에는 눌러도 아무 일도 하지 않습니다.") {
        TFlowLayout {
          TButton("수업 시작", loading: loading.contains("start"), leadingIcon: .play) { run("start") }
          TButton("저장", variant: .secondary, loading: loading.contains("save")) { run("save") }
          TButton("지우기", variant: .danger, size: .sm, loading: loading.contains("delete")) { run("delete") }
        }
      }
      CatalogSection(title: "꺼짐", note: "투명도 0.38 로 흐리게 하고 누를 수 없습니다.") {
        TFlowLayout {
          TButton("계속하기") {}.disabled(true)
          TButton("나중에", variant: .secondary) {}.disabled(true)
          TButton("건너뛰기", variant: .ghost) {}.disabled(true)
        }
      }
      CatalogSection(title: "너비 채우기", note: "block 은 부모 너비를 꽉 채웁니다.") {
        TButton("이메일로 계속", block: true) {}
        TButton("Apple 로 계속", variant: .secondary, block: true) {}
      }
      CatalogSection(title: "상태가 바뀌는 버튼", note: "팔로우처럼 눌러서 상태가 바뀌면 이름과 종류를 함께 바꾸고, 선택됨으로 알립니다.") {
        TButton(following ? "팔로잉" : "팔로우", variant: following ? .secondary : .primary, leadingIcon: following ? .check : .userPlus) {
          following.toggle()
        }
        .accessibilityAddTraits(following ? .isSelected : [])
      }
      CatalogSection(title: "TButtonStyle", note: "ShareLink 처럼 시스템이 만드는 버튼에도 같은 모양을 입힙니다.") {
        ShareLink(item: URL(string: "https://tenseigo.dev/")!) {
          HStack(spacing: TenseigoSpace.s2) {
            TIcon.share.size(.md)
            Text("공유")
          }
        }
        .buttonStyle(TButtonStyle(.secondary))
      }
    }
  }

  /// 누르면 그 버튼만 잠시 로딩 — 일을 하는 척 기다렸다가 멈춘다
  private func run(_ id: String) {
    loading.insert(id)
    Task {
      try? await Task.sleep(for: .milliseconds(1600)) // tokens-only: 예제의 가짜 작업 시간(웹 예제와 같은 1.6초)
      loading.remove(id)
    }
  }
}
