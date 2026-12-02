import SwiftUI
import TenseigoUI

/// SignaturePad — 그리기 · 이름 입력 · 오류 · 비활성
struct SignaturePadPage: View {
  @State private var png: Data?
  @State private var sign = TSignaturePad.Value()
  @State private var tried = false

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "보호자 서명", note: "손가락이나 펜으로 서명합니다. 되돌리기는 한 획, 초기화는 전부 지웁니다. 그리기 어려우면 「이름 입력」 으로 바꿉니다.") {
        TSignaturePad("보호자 서명", status: tried && png == nil ? .error : .default, help: tried && png == nil ? "서명해 주세요" : nil) { png = $0 }
        TButton("제출", variant: .secondary, size: .sm) { tried = true }
        TokenLabel(name: "PNG", value: png.map { "\($0.count) bytes" } ?? "없음")
      }
      CatalogSection(title: "고치기", note: "저장해 둔 서명 상태를 넘기면 그대로 다시 보입니다.") {
        TSignaturePad("서명", value: $sign) { _ in }
      }
      CatalogSection(title: "비활성", note: "그릴 수 없고 버튼도 꺼집니다.") {
        TSignaturePad("서명", allowTyped: false).disabled(true)
      }
    }
  }
}
