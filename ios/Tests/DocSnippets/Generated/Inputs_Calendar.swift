// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/Calendar.page.tsx:86
struct DocSnippet_Inputs_Calendar_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var date = "2026-11-18"
  var body: some View {

    TCalendar("학습 일정", value: $date, marked: <#studied#>, today: <#today#>, onMonthChange: <#loadMonth#>)
  }
}

// site/src/pages/inputs/Calendar.page.tsx:122
struct DocSnippet_Inputs_Calendar_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 앱 화면에는 기간 달력이 없습니다 — range · compact 는 웹 백오피스(DateRangePicker)용
    // 필요해지면 같은 칠: 시작 · 끝은 accentStrong 동그라미, 사이는 accentSoft 띠
  }
}
