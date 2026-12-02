import SwiftUI
import TenseigoUI

/// JsonViewer — 펼침 깊이 · 값 종류별 색 · 경로 · 복사 · 큰 배열 더 보기
struct JsonViewerPage: View {
  private let scene: TJsonViewer.Value = [
    "id": "sc-2026-0412",
    "title": "첫 인사",
    "level": 3,
    "published": false,
    "voice": nil,
    "lines": [
      ["speaker": "先輩", "ja": "よろしくね", "ko": "잘 부탁해"],
      ["speaker": "me", "ja": "よろしくお願いします", "ko": "잘 부탁드립니다"],
    ],
    "html": "<b>글자 그대로</b>",
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "장면 원본", note: "줄을 누르면 묶음을 펼치고 접습니다. 고른 줄의 경로와 값을 위에서 복사합니다. 값 안의 HTML 은 글자 그대로 보입니다.") {
        TJsonViewer("장면 원본", value: scene, expandDepth: 2)
      }
      CatalogSection(title: "큰 배열", note: "묶음마다 처음 몇 칸만 그리고 「N개 더 보기」로 이어 봅니다.") {
        TJsonViewer("어휘 목록", value: ["words": .array((1...120).map { .string("단어 \($0)") })], expandDepth: 2, pageSize: 50)
      }
      CatalogSection(title: "모두 닫음 · 복사 없음", note: "expandDepth 0 이면 맨 위 묶음도 닫힌 채 시작합니다.") {
        TJsonViewer("응답", value: scene, expandDepth: 0, copyable: false)
      }
    }
  }
}
