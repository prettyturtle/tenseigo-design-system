import SwiftUI
import TenseigoUI

/// PhotoAttach — 시스템 사진 고르기 · 대표 · 빼기 · 순서 · 최대
struct PhotoAttachPage: View {
  @State private var photos: [TPhotoAttach.Item] = []
  @State private var few: [TPhotoAttach.Item] = []
  @State private var receipts: [TPhotoAttach.Item] = []

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "리뷰 사진", note: "「사진 추가」 로 시스템 사진 고르기를 엽니다. 첫 사진은 대표입니다. 사진을 끌어 순서를 바꾸고, ×로 뺍니다. 고른 사진의 위치 정보는 빼고 넘깁니다(keepsLocation: true 면 그대로).") {
        TPhotoAttach("리뷰 사진", value: $photos, max: 5)
      }
      CatalogSection(title: "최대 두 장", note: "남은 자리보다 많이 고르면 남은 만큼만 받고 안내합니다.") {
        TPhotoAttach("프로필 사진", value: $few, max: 2, cover: false, help: "얼굴이 잘 보이는 사진이면 좋아요")
      }
      CatalogSection(title: "오류 · 비활성", note: "꼭 올려야 하면 도움말이 오류 색이 됩니다. 꺼지면 사진을 고르거나 뺄 수 없습니다.") {
        TPhotoAttach("영수증 사진", value: $receipts, max: 3, help: receipts.isEmpty ? "영수증 사진을 한 장 이상 올려 주세요" : nil, status: receipts.isEmpty ? .error : .default)
        TPhotoAttach("영수증 사진", value: .constant([]), max: 3).disabled(true)
      }
    }
  }
}
