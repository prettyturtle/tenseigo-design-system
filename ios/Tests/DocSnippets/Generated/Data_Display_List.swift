// web/ui/scripts/ios-doc-snippets.ts 가 site/src 의 SwiftUI 예제에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.
// swiftlint:disable all
import SwiftUI
import TenseigoUI

// site/src/pages/data-display/List.page.tsx:202
struct DocSnippet_Data_Display_List_1: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TList(header: "학습") {
      TListItem("학습 목표", leading: { TIcon.target }, trailing: { Text("하루 15분") }, chevron: true) { <#T##…##EmptyView#> }
      TListItem("알림", description: "매일 저녁 8시", leading: { TIcon.bell }, chevron: true) { <#T##…##EmptyView#> }
    }
    TList {
      TListItem("로그아웃", leading: { TIcon.logOut }, destructive: true) { <#T##…##EmptyView#> }
    }
  }
}

// site/src/pages/data-display/List.page.tsx:239
struct DocSnippet_Data_Display_List_2: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TList(header: "프로필") {
      // 글자 값은 한 줄로, 넘치면 끝을 말줄임 — 제목은 가장 긴 어절(제목 · 값 칸 폭의 절반까지) 아래로 줄지 않는다
      TListItem("소속", trailing: { Text(<#T##profile.team##String#>) }, chevron: true) { <#T##…##EmptyView#> }
      TListItem("이메일", trailing: { Text(<#T##profile.email##String#>) }, chevron: true) { <#T##…##EmptyView#> }
      TListItem("수업 시작 10분 전에 알림 받기", trailing: { TSwitch("수업 알림", checked: <#$notify#>, hideLabel: true) })
    }
  }
}

// site/src/pages/data-display/List.page.tsx:266
struct DocSnippet_Data_Display_List_3: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {

    TListItem("한자 + 후리가나", trailing: {
      TIcon.check.foregroundStyle(ts.colors.accentStrong).opacity(<#v#> == "furi" ? 1 : 0)
    }, selected: <#v#> == "furi") { _ = "furi" }
  }
}

// site/src/pages/data-display/List.page.tsx:287
struct DocSnippet_Data_Display_List_4: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TListItem("先輩", description: "선배", chevron: true, trailingAction: {
      TIconButton("先輩 발음 듣기", icon: .volume2, size: .sm) { <#play()#> }
    }) { <#openWord()#> }
  }
}

// site/src/pages/data-display/List.page.tsx:364
struct DocSnippet_Data_Display_List_5: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    // 밀어서 동작은 시스템 List 안에서만 — 같은 TListItem 줄을 넣는다
    List {
      ForEach(<#T##chats##[DocItem]#>) { c in
        TListItem(c.name,
          description: c.last,
          leading: { TAvatar(name: c.name, src: c.face, decorative: true).tIndicator(hidden: !c.online, tone: .success, placement: .bottomEnd, label: "접속 중") },
          trailing: {
            VStack(alignment: .trailing, spacing: 4) {
              TRelativeTime(date: c.lastAt)
              if c.unread > 0 { TBadge(count: c.unread, tone: .danger, label: "읽지 않은 메시지 \(c.unread)개") }
            }
          }) { <#open(c)#> }
          .lineLimit(1)
          .swipeActions(edge: .trailing, allowsFullSwipe: true) { Button("삭제", systemImage: "trash", role: .destructive) { <#remove(c)#> } }
          .swipeActions(edge: .leading) { Button("읽음으로 표시", systemImage: "envelope.open") { <#markRead(c)#> }.tint(ts.colors.accentStrong) }
          .contextMenu { Button("읽음으로 표시") { <#markRead(c)#> }; Button("삭제", role: .destructive) { <#remove(c)#> } }
      }
    }
    .listStyle(.plain)
  }
}

// site/src/pages/data-display/List.page.tsx:476
struct DocSnippet_Data_Display_List_7: View {
  @Environment(\.tenseigo) private var ts
  var body: some View {
    TList {
      ForEach(<#T##items##[DocItem]#>) { i in
        TListItem(i.name,
          description: { TPrice(amount: i.price, original: i.original, size: .sm)
            TNumberStepper("\(i.name) 수량", value: <#qty(i)#>, min: 1, max: 10, hideLabel: true, onRemove: { <#remove(i)#> }) },
          leading: { TCheckbox("\(i.name) 선택", checked: <#binding(i)#>); TImage(src: i.image, alt: "", ratio: 1).frame(width: 56) },
          trailingAction: { TIconButton("\(i.name) 삭제", icon: .x, size: .sm) { <#remove(i)#> } })
      }
    }
    TDescriptionList(density: .compact, items: [.init("상품 금액", value: <#won(listPrice)#>), .init("할인 금액", value: <#won(discount)#>)])
    Divider()
    HStack { Text("결제 금액"); Spacer(); TPrice(amount: <#total#>) }
  }
}
