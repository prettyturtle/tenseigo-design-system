import SwiftUI
import TenseigoUI

/// 상세 정보 목록 — 가로 · 위아래, 1~3칸, 빈 값, 값 옆 동작, 촘촘함
struct DescriptionListPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var copied = false

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "이름표를 옆에(horizontal)", note: "이름표는 칸의 1/3 입니다. 짝 하나의 칸이 320 보다 좁으면 이름표가 값 위로 올라갑니다. 빈 값은 「—」 로 보이고 「없음」 으로 읽습니다.") {
        TDescriptionList(items: [
          TDescriptionItem("제목", value: "첫 등교"),
          TDescriptionItem("학기", value: "중1 1학기"),
          TDescriptionItem("장면 ID", value: "scene-0312") { TIconButton("장면 ID 복사", icon: TIcon(copied ? .check : .copy), size: .sm) { copied = true } },
          TDescriptionItem("메모", value: nil),
        ])
      }
      CatalogSection(title: "이름표를 위에(stacked) · 여러 칸", note: "놓인 칸이 576 이상이면 2칸, 768 이상이면 3칸까지 늘어납니다. full 짝은 줄 전체를 씁니다.") {
        TDescriptionList(layout: .stacked, columns: 3, items: [
          TDescriptionItem("가입일", value: "2026-11-02"), TDescriptionItem("요금제", value: "Plus"), TDescriptionItem("연속 등교", value: "12일"),
          TDescriptionItem("자기소개", value: "배구부 1학년입니다. 일본 드라마로 일본어를 시작했어요.", full: true),
        ])
      }
      CatalogSection(title: "촘촘함(compact)", note: "백오피스처럼 글자 label, 줄 사이 선 없이 씁니다. 이름표 칸 폭을 정할 수 있습니다.") {
        TDescriptionList(density: .compact, labelWidth: TenseigoSpace.s1 * 22, items: [
          TDescriptionItem("대사", value: "行ってきます"),
          TDescriptionItem("정답 읽는 법", value: "いってきます", description: "히라가나로 적어요"),
          TDescriptionItem("음성 인식 결과", value: nil),
        ])
      }
    }
  }
}
