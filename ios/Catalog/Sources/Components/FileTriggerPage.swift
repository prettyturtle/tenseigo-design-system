import SwiftUI
import TenseigoUI
import UniformTypeIdentifiers

/// FileTrigger — SwiftUI 는 시스템 파일 창(.fileImporter)을 TButton 으로 연다. 부품 타입이 따로 없다
struct FileTriggerPage: View {
  @State private var picking = false
  @State private var pickingPDF = false
  @State private var picked: [String] = []
  @State private var failed = false

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "사진 여러 장", note: "버튼이 시스템 파일 창을 엽니다. 받을 형식은 창의 거르기일 뿐이라 받은 뒤에도 확인합니다.") {
        TButton("사진 선택", variant: .secondary, leadingIcon: TIcon.paperclip) { picking = true }
          .fileImporter(isPresented: $picking, allowedContentTypes: [.image], allowsMultipleSelection: true) { show($0) }
      }
      CatalogSection(title: "문서 한 개", note: "하나만 고를 때입니다.") {
        TButton("PDF 선택", variant: .secondary, leadingIcon: TIcon(.fileText)) { pickingPDF = true }
          .fileImporter(isPresented: $pickingPDF, allowedContentTypes: [.pdf]) { result in show(result.map { [$0] }) }
      }
      CatalogSection(title: "고른 파일", note: "고르지 않고 닫으면 아무것도 바뀌지 않습니다.") {
        if picked.isEmpty {
          TokenLabel(name: "파일", value: failed ? "파일을 열지 못했어요" : "없음")
        } else {
          ForEach(picked, id: \.self) { TokenLabel(name: $0) }
        }
      }
    }
  }

  private func show(_ result: Result<[URL], any Error>) {
    switch result {
    case .success(let urls):
      failed = false
      if !urls.isEmpty { picked = urls.map(\.lastPathComponent) }
    case .failure:
      failed = true
    }
  }
}
