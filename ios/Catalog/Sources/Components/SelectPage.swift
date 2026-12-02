import SwiftUI
import TenseigoUI

/// 고르기 — 기본 · 묶음 · 얼굴과 설명 · 시트 · 상태
struct SelectPage: View {
  @State private var stage = ""
  @State private var speaker = "me"
  @State private var who = ""
  @State private var language = "ko"
  @State private var missing = ""
  @State private var saved = "m2"

  private let stages = [
    TSelectOption(value: "m1", label: "중학 1학년", prefix: "中1"),
    TSelectOption(value: "m2", label: "중학 2학년", prefix: "中2"),
    TSelectOption(value: "m3", label: "중학 3학년", prefix: "中3"),
  ]

  private let people = [
    TSelectOption(value: "me", label: "하루 (주인공)", group: "이 장면 등장인물", avatar: "하루", description: "2학년 · 동아리 신입"),
    TSelectOption(value: "dai", label: "다이치", group: "이 장면 등장인물", avatar: "다이치", description: "3학년 선배"),
    TSelectOption(value: "sakura", label: "사쿠라", group: "다른 인물", avatar: "사쿠라", description: "같은 반 친구"),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "기본", note: "입력칸처럼 생긴 버튼을 누르면 목록이 열립니다. 고르면 가볍게 진동합니다.") {
        TSelect("학년 단계", options: stages, value: $stage, placeholder: "단계를 선택해 주세요")
      }
      CatalogSection(title: "묶음 · 얼굴 · 설명", note: "같은 묶음끼리 머리글이 붙고, 얼굴과 한 줄 설명을 둘 수 있습니다.") {
        TSelect("말하는 사람", options: people, value: $speaker, leadingIcon: .user)
      }
      CatalogSection(title: "휴대폰에서는 시트로", note: "presentation 을 auto 로 주면 좁은 화면에서 아래 시트로 엽니다.") {
        TSelect("말 거는 사람", options: people, value: $who, presentation: .auto)
      }
      CatalogSection(title: "일본어 칸", note: "lang 을 주면 그 칸을 그 말로 읽어 줍니다.") {
        TSelect("화면 언어", options: [TSelectOption(value: "ko", label: "한국어", lang: "ko"), TSelectOption(value: "ja", label: "日本語", lang: "ja")], value: $language)
      }
      CatalogSection(title: "상태", note: "오류 · 성공 · 비활성입니다.") {
        TSelect("학년 단계", options: stages, value: $missing, help: missing.isEmpty ? "학년 단계를 골라 주세요." : nil, status: missing.isEmpty ? .error : .default)
        TSelect("학년 단계", options: stages, value: $saved, help: "저장했어요.", status: .success)
        TSelect("학년 단계", options: stages, value: .constant("m1")).disabled(true)
      }
    }
  }
}
