// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/inputs/DatePicker.page.tsx:91
struct DocSnippet_Inputs_DatePicker_1: View {
  @Environment(\.tenseigo) private var ts
  @State private var date = ""
  var body: some View {

    TDatePicker("생일", value: $date, min: "2005-01-01", max: "2020-12-31")
  }
}

// site/src/pages/inputs/DatePicker.page.tsx:125
struct DocSnippet_Inputs_DatePicker_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TDatePicker("정산 월", granularity: .month, value: <#$month#>, max: "2026-12")
    TDatePicker("주간 보고", granularity: .week, value: <#$week#>)
    TDatePicker("졸업 연도", granularity: .year, value: <#$year#>, min: "1990", max: "2030")
  }
}

// site/src/pages/inputs/DatePicker.page.tsx:145
struct DocSnippet_Inputs_DatePicker_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    ViewThatFits {
      HStack(spacing: TenseigoSpace.s3) { <#T##datePicker##EmptyView#>; <#T##timePicker##EmptyView#> }
      VStack { <#T##datePicker##EmptyView#>; <#T##timePicker##EmptyView#> }
    }
    // datePicker = TDatePicker("예약 날짜", value: $day) · timePicker = TTimePicker("예약 시각", value: $time, minuteStep: 10)
  }
}
