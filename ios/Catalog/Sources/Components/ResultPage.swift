import SwiftUI
import TenseigoUI

/// Result — 다섯 종류, 버튼 둘, 작은 크기, 그림
struct ResultPage: View {
  var body: some View {
    ResultDemo().tToaster()
  }
}

private struct ResultDemo: View {
  @Environment(\.toast) private var toast
  @State private var loading = false

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "끝냄", note: "주요 버튼이 위, 보조 버튼이 아래입니다.") {
        TResult(
          variant: .success,
          title: "오늘 장면을 모두 풀었어요",
          description: "내일 아침 조회에서 오늘 배운 말을 다시 만나요.",
          primary: .init("통지표 보기") { toast.show("통지표로 가요", id: "result-go") },
          secondary: .init("시간표로 돌아가기") { toast.show("시간표로 가요", id: "result-go") }
        )
      }
      CatalogSection(title: "종류", note: "제목을 주지 않으면 종류별 기본 제목과 설명이 나옵니다.") {
        ForEach(TResult.Variant.allCases, id: \.self) { variant in
          TResult(variant: variant, size: .sm)
        }
      }
      CatalogSection(title: "다시 시도", note: "버튼에 기다림 표시를 둘 수 있습니다. 이 예시는 2초 뒤에 끝납니다.") {
        TResult(variant: .error, primary: .init("다시 시도", loading: loading) {
          loading = true
          Task {
            try? await Task.sleep(for: .seconds(2))
            loading = false
          }
        })
      }
      CatalogSection(title: "그림", note: "아이콘 대신 그림을 둘 수 있습니다.") {
        TResult(variant: .emptyDone, art: { TIcon(.partyPopper, size: .lg) }, title: "모두 끝냈어요")
      }
    }
  }
}
