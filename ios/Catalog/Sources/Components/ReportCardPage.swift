import SwiftUI
import TenseigoUI

/// ReportCard — 차례로 채우기 · 다시 채우기 · 성적 바꾸기
struct ReportCardPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var round = 0
  @State private var rows = [
    TReportCard.Row(subject: "聞く", label: "듣기", grade: 4),
    TReportCard.Row(subject: "話す", label: "말하기", grade: 3),
    TReportCard.Row(subject: "読む", label: "읽기", grade: 5),
    TReportCard.Row(subject: "書く", label: "쓰기", grade: 2),
  ]

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "통지표", note: "칸이 왼쪽부터, 줄은 위에서부터 차례로 차오릅니다. 다시 채우기를 누르면 즉시 비우고 처음부터 채웁니다.") {
        TReportCard(rows: rows, replay: round)
        TButton("다시 채우기", variant: .secondary, size: .sm) { round += 1 }
      }
      CatalogSection(title: "성적 바꾸기", note: "칸을 누르거나 끌어 성적을 바꿉니다. 화면 읽기에서는 위아래로 쓸어 한 단계씩 바꿉니다.") {
        TReportCard(rows: rows, legend: false, onGradeChange: { row, grade in rows[row].grade = grade })
      }
    }
  }
}
