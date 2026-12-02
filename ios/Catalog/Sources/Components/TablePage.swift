import SwiftUI
import TenseigoUI

/// 표 — 제목 · 머리 줄 · 숫자 열 · 줄 머리 · 촘촘함 · 줄무늬 · 넓은 표 가로 밀기
struct TablePage: View {
  @Environment(\.tenseigo) private var ts

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "기본 표", note: "선으로만 나눈 표입니다. 숫자 열은 머리 칸도 함께 오른쪽에 맞추고 자릿수 폭을 맞춥니다. 줄 머리(header)는 굵게 씁니다.") {
        TTable(caption: "동사 활용", columns: [TTableColumn("활용형"), TTableColumn("사용 대사 수", numeric: true)]) {
          TTableRow(header: "ます형", cells: ["128"])
          TTableRow(header: "て형", cells: ["74"])
          TTableRow(header: "た형", cells: ["1,032"])
        }
      }
      CatalogSection(title: "촘촘함 · 줄무늬", note: "compact 는 칸 위아래 여백이 8 입니다. zebra 는 짝수 줄에 bg 바탕을 깝니다.") {
        TTable(caption: "이야기 게시판", density: .compact, zebra: true, columns: [TTableColumn("번호"), TTableColumn("제목"), TTableColumn("조회", numeric: true)]) {
          TTableRow { TTag("공지", tone: .accent, size: .sm); Text("문화제 준비 안내"); Text("2,410") }
          ForEach(1...4, id: \.self) { i in
            TTableRow(cells: ["\(i)", "동아리 모집 \(i)", "\(i * 37)"])
          }
        }
      }
      CatalogSection(title: "넓은 표", note: "놓인 칸보다 넓으면 표 상자 안에서 가로로 밉니다. 글을 자르지 않습니다.") {
        TTable(label: "주별 재방문율", density: .compact, columns: [
          TTableColumn("가입 주"), TTableColumn("가입자", numeric: true), TTableColumn("1주 뒤", numeric: true),
          TTableColumn("2주 뒤", numeric: true), TTableColumn("3주 뒤", numeric: true), TTableColumn("4주 뒤", numeric: true),
        ]) {
          TTableRow(header: "11월 첫째 주", cells: ["1,204", "62%", "48%", "41%", "38%"])
          TTableRow(header: "11월 둘째 주", cells: ["1,388", "59%", "45%", "40%", ""])
        }
      }
      CatalogSection(title: "제목 숨기기", note: "화면에 이미 제목이 있으면 hideCaption 으로 표 제목을 숨깁니다. 읽기 프로그램은 숨긴 제목을 표 이름으로 읽습니다.") {
        Text("이번 주 복습").tenseigoText(ts.type.headline).foregroundStyle(ts.colors.text)
        TTable(caption: "이번 주 복습", hideCaption: true, columns: [TTableColumn("요일"), TTableColumn("문제", numeric: true)]) {
          TTableRow(header: "월", cells: ["12"])
          TTableRow(header: "화", cells: ["8"])
        }
      }
    }
  }
}
