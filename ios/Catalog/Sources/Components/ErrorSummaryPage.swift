import SwiftUI
import TenseigoUI

/// ErrorSummary — 비운 채 저장하면 오류 모음이 나타나고, 항목을 누르면 그 칸으로 초점이 간다
struct ErrorSummaryPage: View {
  private enum Field: Hashable, Sendable { case name, email }

  @Environment(\.tenseigo) private var ts
  @State private var name = ""
  @State private var email = ""
  @State private var errors: [TErrorSummary<Field>.Item] = []
  @State private var tries = 0
  @FocusState private var focused: Field?

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "폼 위 오류 모음", note: "비운 채 저장을 누르면 위에 오류 모음이 나타나 화면 읽기 초점을 받습니다. 항목을 누르면 그 칸으로 초점이 갑니다. 다시 눌러도 초점을 다시 받고 한 번 더 흔들립니다.") {
        TErrorSummary(errors: errors, focusKey: String(tries)) { field in focused = field }
        field("이름", text: $name, field: .name)
        field("이메일", text: $email, field: .email)
        TButton("저장") {
          var next: [TErrorSummary<Field>.Item] = []
          if name.isEmpty { next.append(.init(id: .name, message: "이름을 입력해 주세요")) }
          if !email.contains("@") { next.append(.init(id: .email, message: "이메일 주소를 확인해 주세요")) }
          withAnimation(ts.springs.snappy) { errors = next }
          tries += 1
        }
      }
    }
  }

  // 입력칸은 TTextField — 초점은 바깥에서 .focused 로 걸어 오류 모음 항목이 그 칸으로 옮긴다
  private func field(_ label: String, text: Binding<String>, field: Field) -> some View {
    TTextField(label, value: text, reserveHelp: false, status: errors.contains { $0.id == field } ? .error : .default)
      .focused($focused, equals: field)
  }
}
