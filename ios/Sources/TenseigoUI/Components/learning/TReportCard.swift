import SwiftUI

/// 통지표 5단계 성적 — 줄마다 과목 · 다섯 칸 막대 · 성적 이름. 칸은 왼쪽부터 차례로 차오르고(slow · emphasized, 칸 · 줄마다 순서대로),
/// `replay` 를 바꾸면 즉시 비운 뒤 다시 채운다. `onGradeChange` 를 주면 칸을 눌러 · 끌어 성적을 바꾸는 조절 막대가 된다(선택 진동).
public struct TReportCard: View {
  /// 과목 한 줄 — 과목(일본어) · 한국어 이름 · 성적 1–5
  public struct Row: Sendable, Equatable {
    public var subject: String
    public var label: String
    public var grade: Int

    public init(subject: String, label: String, grade: Int) {
      self.subject = subject
      self.label = label
      self.grade = grade
    }
  }

  /// 성적 이름 — 일본 통지표의 말(학습 자료라 화면 언어와 상관없다)
  nonisolated static let gradeWords = [1: "がんばろう", 2: "もうすこし", 3: "ふつう", 4: "よい", 5: "たいへんよい"]

  private let rows: [Row]
  private let legend: Bool
  private let onGradeChange: ((Int, Int) -> Void)?
  private let replay: Int
  private let animate: Bool
  @Environment(\.tenseigo) private var ts

  public init(rows: [Row], legend: Bool = true, onGradeChange: ((_ row: Int, _ grade: Int) -> Void)? = nil, replay: Int = 0, animate: Bool = true) {
    self.rows = rows
    self.legend = legend
    self.onGradeChange = onGradeChange
    self.replay = replay
    self.animate = animate
  }

  nonisolated static func clamp(_ g: Int) -> Int { max(1, min(5, g)) }

  /// ← → 키가 고를 성적 — 1~5 안에서 한 단계씩, 끝이면 nil(그대로)
  nonisolated static func keyGrade(_ key: KeyEquivalent, grade: Int) -> Int? {
    let next = key == .leftArrow ? grade - 1 : key == .rightArrow ? grade + 1 : grade
    return clamp(next) == grade ? nil : clamp(next)
  }

  /// 칸 모서리 — 웹 rounded-[2px](radius.sm 의 1/4 — 이만한 모서리 토큰이 없다)
  nonisolated static let segmentRadius: CGFloat = TenseigoRadius.sm / 4 // tokens-only: 웹 성적 칸의 2px 모서리(작은 모서리 토큰 없음)

  /// 막대 폭 안 손가락 자리(0~1)에서 가장 가까운 칸 — 웹 ceil(비율 × 5)
  nonisolated static func grade(at ratio: CGFloat) -> Int {
    clamp(Int((ratio * 5).rounded(.up)))
  }

  /// 칸이 차오르기 시작할 때까지 — 칸마다 fast/2, 줄마다 fast
  nonisolated static func delay(segment k: Int, row: Int) -> Double {
    let step = TenseigoDuration.fast / 2
    return Double(k) * step + Double(row) * step * 2
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      ForEach(Array(rows.enumerated()), id: \.offset) { i, row in
        RowView(row: row, index: i, fresh: animate, onGradeChange: onGradeChange)
      }
      .id(replay)
      if legend {
        HStack {
          Text("1 \(Self.gradeWords[1]!)")
          Spacer()
          Text("3 \(Self.gradeWords[3]!)")
          Spacer()
          Text("5 \(Self.gradeWords[5]!)")
        }
        .tenseigoText(ts.type.caption, family: .jp)
        .foregroundStyle(ts.colors.textSubtle)
        .padding(.top, TenseigoSpace.s2)
        .overlay(alignment: .top) { Rectangle().fill(ts.colors.border).frame(height: 1) }
        .padding(.top, TenseigoSpace.s2)
        .accessibilityHidden(true)
      }
    }
  }
}

private struct RowView: View {
  let row: TReportCard.Row
  let index: Int
  let fresh: Bool
  let onGradeChange: ((Int, Int) -> Void)?
  /// 처음 채움 — 움직임 없이(animate: false) 시작하면 이미 채운 채로
  @State private var shown: Bool
  @Environment(\.tenseigo) private var ts

  init(row: TReportCard.Row, index: Int, fresh: Bool, onGradeChange: ((Int, Int) -> Void)?) {
    self.row = row
    self.index = index
    self.fresh = fresh
    self.onGradeChange = onGradeChange
    _shown = State(initialValue: !fresh)
  }

  var body: some View {
    HStack(spacing: TenseigoSpace.s3) {
      VStack(alignment: .leading, spacing: 0) {
        Text(row.subject).tenseigoText(ts.type.label, family: .jp, weight: .medium).foregroundStyle(ts.colors.text)
        Text(row.label).tenseigoText(ts.type.caption, weight: .medium).foregroundStyle(ts.colors.textSubtle)
      }
      .frame(width: TenseigoSpace.s12 + TenseigoSpace.s2, alignment: .leading)
      track
      // 다섯 이름을 같은 칸에 겹쳐 두어 성적이 바뀌어도 폭이 그대로
      ZStack(alignment: .trailing) {
        ForEach(1...5, id: \.self) { g in
          HStack(alignment: .firstTextBaseline, spacing: TenseigoSpace.s1) {
            Text(String(g)).tenseigoText(ts.type.body, weight: .bold).foregroundStyle(ts.colors.text)
            Text(TReportCard.gradeWords[g]!).tenseigoText(ts.type.caption, family: .jp).foregroundStyle(ts.colors.textMuted)
          }
          .opacity(g == TReportCard.clamp(row.grade) ? 1 : 0)
        }
      }
      .fixedSize()
      .accessibilityHidden(true)
    }
    .onAppear { shown = true }
  }

  private var track: some View {
    let grade = TReportCard.clamp(row.grade)
    let learn = ts.messages.learn
    return GeometryReader { g in
      HStack(spacing: TenseigoSpace.s1) {
        ForEach(1...5, id: \.self) { k in
          let on = shown && k <= grade
          RoundedRectangle(cornerRadius: TReportCard.segmentRadius)
            .fill(ts.colors.surface2)
            .overlay(alignment: .leading) {
              RoundedRectangle(cornerRadius: TReportCard.segmentRadius).fill(ts.colors.accent)
                .scaleEffect(x: ts.reduceMotion || on ? 1 : 0, y: 1, anchor: .leading)
                .opacity(ts.reduceMotion && !on ? 0 : 1)
                // 처음 채울 때만 칸 · 줄마다 순서대로, 성적을 바꿀 때는 바로
                .animation(fill.delay(TReportCard.delay(segment: k - 1, row: index)), value: shown)
                .animation(fill, value: grade)
            }
            .clipShape(RoundedRectangle(cornerRadius: TReportCard.segmentRadius))
            .frame(height: TenseigoComponent.ReportCard.segHeight)
        }
      }
      .frame(maxHeight: .infinity)
      .contentShape(Rectangle())
      .gesture(onGradeChange == nil ? nil : DragGesture(minimumDistance: 0).onChanged { v in
        set(TReportCard.grade(at: v.location.x / max(1, g.size.width)))
      })
      .swipeBackYield(onGradeChange != nil)
    }
    .frame(height: TenseigoSize.touch)
    // 바꿀 수 있으면 키보드로도 — 포커스를 받고 ← → 로 한 단계씩(웹과 같다)
    .focusable(onGradeChange != nil)
    .onKeyPress(keys: [.leftArrow, .rightArrow]) { press in
      guard onGradeChange != nil, let next = TReportCard.keyGrade(press.key, grade: grade) else { return .ignored }
      set(next)
      return .handled
    }
    .tenseigoFocusRing(cornerRadius: TenseigoRadius.sm)
    .tenseigoHaptic(.selection, trigger: row.grade) { _, _ in onGradeChange != nil }
    .accessibilityElement(children: .ignore)
    .modifier(GradeReading(row: row, editable: onGradeChange != nil, learn: learn, set: set))
  }

  private var fill: Animation {
    ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.base) : TenseigoEase.emphasized(TenseigoDuration.slow)
  }

  private func set(_ g: Int) {
    guard g != row.grade else { return }
    onGradeChange?(index, g)
  }
}

/// 읽기 전용이면 그림(「듣기 5단계 중 4」), 바꿀 수 있으면 조절 막대(위아래 쓸기로 한 단계씩)
private struct GradeReading: ViewModifier {
  let row: TReportCard.Row
  let editable: Bool
  let learn: TenseigoMessages.Learn
  let set: (Int) -> Void

  func body(content: Content) -> some View {
    let grade = TReportCard.clamp(row.grade)
    if editable {
      content
        .accessibilityLabel(TenseigoMessages.fill(learn.gradeSlider, ["label": row.label]))
        .accessibilityValue("\(grade) \(TReportCard.gradeWords[grade]!)")
        .accessibilityAdjustableAction { d in
          switch d {
          case .increment: set(TReportCard.clamp(grade + 1))
          case .decrement: set(TReportCard.clamp(grade - 1))
          @unknown default: break
          }
        }
    } else {
      content
        .accessibilityLabel(TenseigoMessages.fill(learn.gradeOf, ["label": row.label, "grade": grade]))
        .accessibilityAddTraits(.isImage)
    }
  }
}
