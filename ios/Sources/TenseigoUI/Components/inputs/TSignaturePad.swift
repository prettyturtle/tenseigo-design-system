import SwiftUI

/// 서명 칸 — 손가락 · 펜으로 그린다. 한 획 되돌리기 · 초기화, 바뀔 때마다 PNG 를 넘긴다.
/// 그리기 어려우면 「이름 입력」 으로 바꿔 이름을 치면 같은 칸에 이름이 쓰이고 그것이 서명 그림이 된다 — VoiceOver · 키보드로도 끝까지 할 수 있다.
/// 내보내는 PNG 잉크는 화면 모드와 상관없이 밝은 화면의 글자색이라 다크 모드에서 서명해도 문서에 그대로 쓴다.
public struct TSignaturePad: View {
  public enum Mode: Sendable, Hashable, CaseIterable {
    case draw, type
  }

  /// 획의 한 점 — x · y 는 칸 폭 · 높이에 대한 비율(0~1)이라 칸 크기가 바뀌어도 같은 서명이다. p 는 누른 힘(0~1, 모르면 0.5)
  public struct Point: Equatable, Sendable {
    public var x: Double
    public var y: Double
    public var p: Double

    public init(x: Double, y: Double, p: Double = 0.5) {
      self.x = x
      self.y = y
      self.p = p
    }
  }

  /// 서명 상태 — 다시 넘기면 그 서명을 다시 보여 준다(고치기 화면)
  public struct Value: Equatable, Sendable {
    public var mode: Mode
    public var strokes: [[Point]]
    public var typed: String

    public init(mode: Mode = .draw, strokes: [[Point]] = [], typed: String = "") {
      self.mode = mode
      self.strokes = strokes
      self.typed = typed
    }

    public var isEmpty: Bool { mode == .draw ? strokes.isEmpty : typed.trimmingCharacters(in: .whitespaces).isEmpty }
  }

  private let label: String
  private let external: Binding<Value>?
  private let allowTyped: Bool
  private let status: TFieldStatus
  private let help: String?
  private let reserveHelp: Bool
  private let hideLabel: Bool
  private let onChange: ((Data?) -> Void)?
  @State private var own: Value
  @State private var live: [Point]?
  @State private var clears = 0
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  /// `onChange` 는 서명이 바뀔 때(획을 다 그었을 때 · 되돌리기 · 초기화 · 이름 입력) 투명 바탕 PNG(칸의 2배 크기) — 비었으면 nil
  public init(_ label: String, value: Binding<Value>? = nil, allowTyped: Bool = true, defaultMode: Mode = .draw, status: TFieldStatus = .default, help: String? = nil, reserveHelp: Bool = true, hideLabel: Bool = false, onChange: ((Data?) -> Void)? = nil) {
    self.label = label
    external = value
    _own = State(initialValue: Value(mode: defaultMode))
    self.allowTyped = allowTyped
    self.status = status
    self.help = help
    self.reserveHelp = reserveHelp
    self.hideLabel = hideLabel
    self.onChange = onChange
  }

  private var value: Value { external?.wrappedValue ?? own }

  public var body: some View {
    let t = ts.messages.ui
    TFieldFrame(label, hideLabel: hideLabel, status: status, result: nil, help: help, aside: nil, reserveHelp: reserveHelp, disabled: !isEnabled, describesItself: false, content:
      VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
        if allowTyped {
          TSegmentedControl(t.signatureModeLabel, options: [TSegmentOption(value: Mode.draw, label: t.signatureModeDraw), TSegmentOption(value: Mode.type, label: t.signatureModeType)], value: Binding(get: { value.mode }, set: { m in
            var v = value
            v.mode = m
            commit(v)
          }))
          .fixedSize()
        }
        if value.mode == .type {
          TTextField(t.signatureTypedLabel, value: Binding(get: { value.typed }, set: { s in
            var v = value
            v.typed = s
            commit(v)
          }), reserveHelp: false, contentType: .name)
        }
        pad
        HStack(spacing: TenseigoSpace.s2) {
          if value.mode == .draw {
            TButton(t.signatureUndo, variant: .ghost, size: .sm, leadingIcon: TIcon(.undo2)) {
              var v = value
              guard v.strokes.popLast() != nil else { return }
              commit(v)
            }
            .disabled(value.strokes.isEmpty)
          }
          TButton(t.signatureClear, variant: .ghost, size: .sm, leadingIcon: TIcon(.rotateCcw), action: clear)
            .disabled(value.isEmpty)
        }
      }
    )
    .tenseigoHaptic(.selection, trigger: clears)
  }

  private var pad: some View {
    let t = ts.messages.ui
    let height = TenseigoSize.touch * 4
    return ZStack {
      // 서명 줄 — 어디에 쓰면 되는지 보이는 꾸밈
      GeometryReader { geo in
        Path { p in
          p.move(to: CGPoint(x: TenseigoSpace.s6, y: geo.size.height * 0.75))
          p.addLine(to: CGPoint(x: geo.size.width - TenseigoSpace.s6, y: geo.size.height * 0.75))
        }
        .stroke(ts.colors.borderStrong, style: StrokeStyle(lineWidth: 1, dash: [TenseigoSpace.s1]))
      }
      if value.isEmpty && live == nil {
        Text(t.signaturePlaceholder).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textSubtle)
      }
      SignatureInk(value: value, live: live, ink: ts.colors.text)
    }
    .frame(height: height)
    .frame(maxWidth: .infinity)
    .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { padWidth = $0 }
    .modifier(FieldBox(status: status, autoHeight: true))
    .contentShape(Rectangle())
    .gesture(value.mode == .draw && isEnabled ? draw : nil)
    .swipeBackYield(value.mode == .draw && isEnabled)
    .accessibilityElement(children: .ignore)
    .accessibilityAddTraits(.isImage)
    .accessibilityLabel(TenseigoMessages.fill(t.signatureCanvas, ["label": label]))
    .accessibilityValue(value.isEmpty ? t.signaturePlaceholder : t.signatureDone)
  }

  private var draw: some Gesture {
    DragGesture(minimumDistance: 0, coordinateSpace: .local)
      .onChanged { g in
        let size = CGSize(width: Swift.max(1, padWidth), height: TenseigoSize.touch * 4)
        live = Self.extend(live, with: Self.point(g.location, in: size), starting: g.translation == .zero)
      }
      .onEnded { _ in
        guard let stroke = live else { return }
        live = nil
        var v = value
        let first = v.strokes.isEmpty
        v.strokes.append(stroke)
        commit(v)
        if first { AccessibilityNotification.Announcement(ts.messages.ui.signatureDone).post() }
      }
  }

  @State private var padWidth: CGFloat = 1

  /// 그리는 중인 획에 점을 더한다 — 새 끌기의 첫 점이면 새 획으로(취소된 끌기는 onEnded 가 오지 않아 남은 획에 이어 붙지 않게)
  nonisolated static func extend(_ live: [Point]?, with point: Point, starting: Bool) -> [Point] {
    starting ? [point] : (live ?? []) + [point]
  }

  private func clear() {
    clears += 1
    live = nil
    var v = value
    if v.mode == .type { v.typed = "" } else { v.strokes = [] }
    commit(v)
    AccessibilityNotification.Announcement(ts.messages.ui.signatureCleared).post()
  }

  private func commit(_ v: Value) {
    if let external { external.wrappedValue = v } else { own = v }
    onChange?(export(v))
  }

  /// 밝은 화면 글자색 잉크로 칸의 2배 크기 PNG — 비었으면 nil
  private func export(_ v: Value) -> Data? {
    guard !v.isEmpty else { return nil }
    let ink = TenseigoColors.resolve(.light, ts.season, ts.density).text
    let renderer = ImageRenderer(content: SignatureInk(value: v, live: nil, ink: ink).frame(width: padWidth, height: TenseigoSize.touch * 4))
    renderer.scale = 2
    return renderer.uiImage?.pngData()
  }

  /// 칸 안 비율 점 — 칸 밖으로 나가도 0~1 로 가둔다(웹 `toSignaturePoint`)
  nonisolated static func point(_ location: CGPoint, in size: CGSize, pressure: Double = 0.5) -> Point {
    let clamp = { (v: Double) in Swift.min(1, Swift.max(0, v)) }
    return Point(x: clamp(location.x / size.width), y: clamp(location.y / size.height), p: pressure)
  }

  /// 누른 힘에 따른 선 굵기 — 힘을 모르면 0.5 로 와서 기본 굵기(웹 `inkWidth`). 기본 2.5 는 펜 굵기라 화면 토큰이 아니다
  nonisolated static func inkWidth(_ p: Double, base: Double = 2.5) -> Double {
    base * (0.6 + 0.8 * Swift.min(1, Swift.max(0, p)))
  }
}

/// 서명 그림 — 그은 획(가운데점을 잇는 곡선) 또는 이름 입력. 화면과 내보내기가 같은 그림을 쓴다
private struct SignatureInk: View {
  let value: TSignaturePad.Value
  let live: [TSignaturePad.Point]?
  let ink: Color
  @Environment(\.tenseigo) private var ts

  var body: some View {
    GeometryReader { geo in
      if value.mode == .type {
        Text(value.typed)
          .italic()
          .tenseigoText(ts.type.title)
          .foregroundStyle(ink)
          .minimumScaleFactor(0.3)
          .lineLimit(1)
          .frame(width: geo.size.width * 0.9)
          .position(x: geo.size.width / 2, y: geo.size.height / 2)
      } else {
        Canvas { g, size in
          for s in value.strokes + (live.map { [$0] } ?? []) {
            draw(s, size: size, in: g)
          }
        }
      }
    }
    .allowsHitTesting(false)
    .accessibilityHidden(true)
  }

  private func draw(_ s: [TSignaturePad.Point], size: CGSize, in g: GraphicsContext) {
    guard let first = s.first else { return }
    let at = { (p: TSignaturePad.Point) in CGPoint(x: p.x * size.width, y: p.y * size.height) }
    if s.count == 1 {
      let r = TSignaturePad.inkWidth(first.p) / 2
      g.fill(Path(ellipseIn: CGRect(x: at(first).x - r, y: at(first).y - r, width: r * 2, height: r * 2)), with: .color(ink))
      return
    }
    for i in 1..<s.count {
      let a = s[i - 1], b = s[i]
      let prev = i >= 2 ? s[i - 2] : a
      var path = Path()
      path.move(to: CGPoint(x: (prev.x + a.x) / 2 * size.width, y: (prev.y + a.y) / 2 * size.height))
      path.addQuadCurve(to: CGPoint(x: (a.x + b.x) / 2 * size.width, y: (a.y + b.y) / 2 * size.height), control: at(a))
      g.stroke(path, with: .color(ink), style: StrokeStyle(lineWidth: TSignaturePad.inkWidth((a.p + b.p) / 2), lineCap: .round, lineJoin: .round))
    }
  }
}
