import SwiftUI

/// 바퀴 고르기 — 열마다 위아래로 굴려 가운데 줄을 고른다(휴대폰 시계 앱의 바퀴, 시스템 바퀴 Picker). 손을 떼면 가장 가까운 줄에 맞춰 멈춘다.
/// 고를 수 없는 줄을 고르면 가까운 고를 수 있는 줄로 되돌린다. 열 하나가 조절 가능한 요소 하나로 읽힌다.
public struct TWheelPicker: View {
  /// 줄 하나
  public struct Option: Hashable, Sendable {
    public let value: String
    public let label: String
    public let disabled: Bool

    public init(value: String, label: String, disabled: Bool = false) {
      self.value = value
      self.label = label
      self.disabled = disabled
    }
  }

  /// 열 하나 — `label` 은 읽어 주는 열 이름(시 · 분)
  public struct Column: Identifiable, Sendable {
    public let id: String
    public let label: String
    public let options: [Option]

    public init(id: String, label: String, options: [Option]) {
      self.id = id
      self.label = label
      self.options = options
    }
  }

  private let label: String
  private let columns: [Column]
  private let value: Binding<[String]>
  private let rows: Int
  @Environment(\.tenseigo) private var ts

  /// `value` 는 열마다 고른 값(columns 와 같은 순서). `rows` 는 보이는 줄 수(3 · 5, 가운데가 고른 줄)
  public init(_ label: String, columns: [Column], value: Binding<[String]>, rows: Int = 5) {
    self.label = label
    self.columns = columns
    self.value = value
    self.rows = rows == 3 ? 3 : 5
  }

  /// 열마다 따로 가진 값을 그대로 묶는다
  public init(_ label: String, columns: [Column], value: [Binding<String>], rows: Int = 5) {
    self.init(label, columns: columns, value: Binding(get: { value.map(\.wrappedValue) }, set: { new in
      for (b, v) in zip(value, new) where b.wrappedValue != v { b.wrappedValue = v }
    }), rows: rows)
  }

  public var body: some View {
    HStack(spacing: TenseigoSpace.s1) {
      ForEach(Array(columns.enumerated()), id: \.element.id) { ci, column in
        Picker(column.label, selection: selection(ci, column)) {
          ForEach(column.options, id: \.value) { o in
            Text(o.label)
              .monospacedDigit()
              .tenseigoText(ts.type.label)
              .foregroundStyle(o.disabled ? ts.colors.textSubtle : ts.colors.text)
              .opacity(o.disabled ? TenseigoState.disabled : 1)
              .tag(o.value)
          }
        }
        .pickerStyle(.wheel)
        .frame(minWidth: TenseigoSpace.s16)
        .frame(height: TenseigoSize.touch * CGFloat(rows))
        .clipped()
        // 잘라 낸 바깥까지 손가락을 받으면 옆 열을 굴릴 때 이 열이 같이 구른다 — 누르는 곳도 보이는 칸으로
        .contentShape(Rectangle())
      }
    }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label)
  }

  /// 열 ci 의 고른 값 — 값이 없거나 모르는 값이면 첫 고를 수 있는 줄. 고를 수 없는 줄로 굴리면 가까운 고를 수 있는 줄로
  private func selection(_ ci: Int, _ column: Column) -> Binding<String> {
    Binding(
      get: { Self.shown(value.wrappedValue, ci, column) },
      set: { picked in
        let at = column.options.firstIndex { $0.value == picked } ?? 0
        let was = column.options.firstIndex { $0.value == Self.shown(value.wrappedValue, ci, column) } ?? 0
        let ok = Self.step(column.options, at, at >= was ? 1 : -1)
        var next = columns.enumerated().map { k, col in Self.shown(value.wrappedValue, k, col) }
        next[ci] = column.options.indices.contains(ok) ? column.options[ok].value : picked
        value.wrappedValue = next
      }
    )
  }

  nonisolated static func shown(_ values: [String], _ ci: Int, _ column: Column) -> String {
    if values.indices.contains(ci), column.options.contains(where: { $0.value == values[ci] }) { return values[ci] }
    let first = step(column.options, 0, 1)
    return column.options.indices.contains(first) ? column.options[first].value : ""
  }

  /// index 가 고를 수 없는 줄이면 dir 쪽으로 가장 가까운 고를 수 있는 줄, 그쪽에 없으면 반대쪽. 모두 막혔으면 그대로 — 웹 `wheelStep`
  nonisolated static func step(_ options: [Option], _ index: Int, _ dir: Int) -> Int {
    guard options.indices.contains(index) else { return index }
    if !options[index].disabled { return index }
    for d in [dir, -dir] {
      var i = index + d
      while options.indices.contains(i) {
        if !options[i].disabled { return i }
        i += d
      }
    }
    return index
  }
}
