import SwiftUI

/// 긴 목록 옆 세로 색인 — 글자(あかさたな… · ㄱㄴㄷ… · A–Z)를 누르거나 막대 위를 끌면 그 구역으로 가고, 끄는 동안 옆에 큰 글자 말풍선이 뜬다.
/// 목록 옆 `.overlay(alignment: .trailing)` 에 두고, `onSelect` 에서 `ScrollViewReader` 의 `scrollTo(key)` 로 옮긴다.
/// 화면 읽기는 글자마다 버튼으로 읽고 두 번 눌러 간다.
public struct TIndexBar: View {
  private let keys: [String]
  private let disabledKeys: Set<String>
  private let current: String?
  private let label: String?
  private let onSelect: (String) -> Void
  /// 끄는 동안 손가락이 있는 글자 — 말풍선 자리
  @State private var dragging: Int?
  /// 마지막으로 고른 글자 — 같은 글자를 지나가는 동안 다시 부르지 않는다
  @State private var last: Int?
  @State private var picks = 0
  @Environment(\.tenseigo) private var ts

  /// `keys` 는 위에서부터 놓을 글자(보이는 글자이자 돌려주는 값), `disabledKeys` 는 항목이 없는 구역 — 흐리게, 끌면 가장 가까운 글자로
  public init(keys: [String], disabledKeys: [String] = [], current: String? = nil, label: String? = nil, onSelect: @escaping (String) -> Void) {
    self.keys = keys
    self.disabledKeys = Set(disabledKeys)
    self.current = current
    self.label = label
    self.onSelect = onSelect
  }

  /// 막대 높이에서 손가락 자리(0~1)에 놓인 글자 번호. 빈 구역이면 가장 가까운 글자(같으면 위쪽), 고를 것이 없으면 nil — 웹 indexBarPick 과 같다
  nonisolated static func pick(ratio: CGFloat, keys: [String], disabled: Set<String>) -> Int? {
    let n = keys.count
    guard n > 0 else { return nil }
    let at = min(n - 1, max(0, Int((ratio * CGFloat(n)).rounded(.down))))
    for d in 0..<n {
      if at - d >= 0, !disabled.contains(keys[at - d]) { return at - d }
      if at + d < n, !disabled.contains(keys[at + d]) { return at + d }
    }
    return nil
  }

  /// 글자 한 칸 16 씩 — 놓인 칸이 이보다 낮으면 그 높이에 맞춰 줄어든다. 위아래 여백(space.1 씩)은 바깥 padding 이 따로 더한다
  nonisolated static func naturalHeight(count: Int) -> CGFloat {
    CGFloat(count) * TenseigoSpace.s4
  }

  public var body: some View {
    GeometryReader { geo in
      VStack(spacing: 0) {
        ForEach(Array(keys.enumerated()), id: \.offset) { i, key in
          keyCell(key, index: i)
        }
      }
      .frame(width: geo.size.width, height: geo.size.height)
      .contentShape(Rectangle())
      .gesture(
        DragGesture(minimumDistance: 0)
          .onChanged { g in
            guard geo.size.height > 0, let i = Self.pick(ratio: g.location.y / geo.size.height, keys: keys, disabled: disabledKeys) else { return }
            dragging = i
            go(i)
          }
          .onEnded { _ in
            dragging = nil
            last = nil
          }
      )
      .swipeBackYield()
      .overlay(alignment: .topLeading) {
        if let i = dragging { bubble(keys[i], centerY: (CGFloat(i) + 0.5) / CGFloat(keys.count) * geo.size.height) }
      }
    }
    // 폭은 누르는 영역 44, 높이는 글자 한 칸 16 씩이고 놓인 칸이 낮으면 글자 칸이 고르게 줄어든다
    .frame(width: TenseigoSize.touch)
    .frame(maxHeight: Self.naturalHeight(count: keys.count))
    .padding(.vertical, TenseigoSpace.s1)
    .tenseigoHaptic(.selection, trigger: picks)
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label ?? ts.messages.ui.indexBarLabel)
  }

  private func keyCell(_ key: String, index: Int) -> some View {
    let off = disabledKeys.contains(key)
    let isCurrent = key == current
    // 칸 전체(폭 44)를 읽기 요소로 — Text 에 frame 만 걸면 읽기 상자가 글자 크기에 머문다
    return ZStack {
      Color.clear
      Text(key)
        .tenseigoText(ts.type.caption, weight: .semibold)
        .minimumScaleFactor(TIndexBarMotion.minScale)
        .lineLimit(1)
        .foregroundStyle(isCurrent ? ts.colors.accentStrong : ts.colors.textMuted)
    }
      .frame(maxWidth: .infinity, maxHeight: .infinity)
      .opacity(off ? TenseigoState.disabled : 1)
      // 손가락은 막대 전체가 받는다 — 화면 읽기에는 글자마다 버튼, 빈 구역은 꺼진 버튼(웹 disabled)
      .accessibilityElement(children: .ignore)
      .accessibilityLabel(key)
      .accessibilityAddTraits(.isButton)
      .accessibilityAddTraits(isCurrent ? .isSelected : [])
      .disabled(off)
      .accessibilityAction {
        guard !off else { return }
        last = nil
        go(index)
      }
  }

  private func bubble(_ key: String, centerY: CGFloat) -> some View {
    let shadow = ts.elevation[1]
    return Text(key)
      .tenseigoText(ts.type.title)
      .foregroundStyle(ts.colors.onAccent)
      .frame(width: TenseigoSpace.s12, height: TenseigoSpace.s12)
      .background(ts.colors.accentStrong, in: Circle())
      .shadow(color: .black.opacity(shadow.opacity), radius: shadow.blur / 2, y: shadow.y)
      // 막대 왼쪽, 지금 글자 높이에 — 보여 주기만 한다
      .offset(x: -(TenseigoSpace.s12 + TenseigoSpace.s2), y: centerY - TenseigoSpace.s12 / 2)
      .allowsHitTesting(false)
      .accessibilityHidden(true)
  }

  private func go(_ i: Int) {
    guard i != last else { return }
    last = i
    picks += 1
    onSelect(keys[i])
  }
}

/// 색인 막대 값
enum TIndexBarMotion {
  /// 놓인 칸이 낮을 때 글자가 줄어드는 하한 — 끝 글자까지 닿게
  static let minScale: CGFloat = 0.5 // tokens-only: 큰 글자에서 글자 칸이 줄어들 때의 하한(웹은 칸이 줄고 글자는 넘침)
}
