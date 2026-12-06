import SwiftUI
import TenseigoUI

/// IndexBar — 누르기 · 끌기(말풍선) · 지금 구역 · 빈 구역
struct IndexBarPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var current = "あ"
  private let kana = ["あ", "か", "さ", "た", "な", "は", "ま", "や", "ら", "わ"]
  private let empty = ["や"]

  var body: some View {
    VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
      Text("글자를 누르거나 막대 위를 끌면 그 구역으로 갑니다. 끄는 동안 옆에 큰 글자가 뜨고, 글자가 바뀔 때 선택 진동이 울립니다. 빈 구역(や)은 흐리게 두고 건너뜁니다.")
        .tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
        // 아래 목록이 남은 높이를 다 가져가도 큰 글자에서 설명이 눌려 잘리지 않게
        .fixedSize(horizontal: false, vertical: true)
        .padding(.horizontal, TenseigoSpace.s4)
      ScrollViewReader { proxy in
        List {
          ForEach(kana.filter { !empty.contains($0) }, id: \.self) { key in
            Section {
              ForEach(1...4, id: \.self) { i in
                Text("\(key) 로 시작하는 단어 \(i)").tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
              }
            } header: {
              Text(key).tenseigoText(ts.type.label, family: .jp).foregroundStyle(ts.colors.textMuted)
            }
            .id(key)
          }
        }
        .listStyle(.plain)
        .overlay(alignment: .trailing) {
          TIndexBar(keys: kana, disabledKeys: empty, current: current) { key in
            proxy.scrollTo(key, anchor: .top)
            current = key
          }
        }
      }
    }
  }
}
