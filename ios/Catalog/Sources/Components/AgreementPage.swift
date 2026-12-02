import SwiftUI
import TenseigoUI

/// Agreement — 시트로 보기 · 제자리 펼침 · 문구 바꾸기 · 비활성 · 부르는 쪽 동작 · 오류. 가입 · 약관 페이지로 옮김은 웹 예제처럼 토스트로 알린다
struct AgreementPage: View {
  var body: some View {
    AgreementDemo().tToaster()
  }
}

private struct AgreementDemo: View {
  @Environment(\.toast) private var toast
  @State private var agreed: [String] = []
  @State private var tried = false
  @State private var inline: [String] = []
  @State private var linked: [String] = []

  private let items = [
    TAgreementItem(id: "terms", label: "이용약관", required: true) { Text("제1조 목적 — 이 약관은 서비스 이용 조건을 정합니다.") },
    TAgreementItem(id: "privacy", label: "개인정보 처리방침", required: true) { Text("수집하는 항목: 이메일, 학습 기록") },
    TAgreementItem(id: "ads", label: "광고 수신", description: "새 레슨 · 할인 소식을 보내 드려요"),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "전체 동의 · 시트", note: "「보기」는 내용을 아래 시트로 엽니다. 필수 동의가 빠진 채 가입을 누르면 빠진 항목만 오류 색이 됩니다.") {
        TAgreement(items: items, value: $agreed, invalid: tried && !TAgreement.allRequiredAgreed(items, agreed))
        TButton("동의하고 가입하기", block: true) {
          tried = true
          if TAgreement.allRequiredAgreed(items, agreed) { toast.show("가입했어요", tone: .success) }
        }
      }
      CatalogSection(title: "제자리 펼침", note: "expand: .inline 이면 항목 바로 아래에 펼치고 「보기」가 「접기」로 바뀝니다.") {
        TAgreement(
          items: [TAgreementItem(id: "age", label: "만 14세 이상이에요", required: true, viewable: false)] + items,
          value: $inline,
          expand: .inline
        )
      }
      CatalogSection(title: "문구 바꾸기 · 비활성", note: "전체 동의 문구와 설명을 바꿀 수 있습니다. 끄면 동의 상자만 꺼지고 「보기」는 그대로 열립니다.") {
        TAgreement(
          items: items,
          value: .constant(["terms"]),
          allLabel: "모두 동의합니다",
          allDescription: "선택 항목을 포함해 모든 약관에 동의해요",
          disabled: true
        )
      }
      CatalogSection(title: "약관 페이지로", note: "내용이 없는 항목의 「보기」는 부르는 쪽 동작을 부릅니다.") {
        TAgreement(items: [TAgreementItem(id: "terms", label: "이용약관", required: true), TAgreementItem(id: "privacy", label: "개인정보 처리방침", required: true)], value: $linked, onView: { toast.show("\($0) 페이지로 옮겨요") })
      }
    }
  }
}
