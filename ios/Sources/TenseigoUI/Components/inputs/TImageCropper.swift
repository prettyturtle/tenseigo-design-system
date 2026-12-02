import SwiftUI
import UIKit

/// 그림 자르기 — 틀 안에서 그림을 끌어 옮기고 두 손가락으로 확대한다. 같은 일을 확대 막대 · 돌리기 · 초기화 버튼(과 VoiceOver 조절 · 하드웨어 화살표 키)으로도 한다.
/// 틀 밖으로 빈 곳이 보이지 않게 자리를 가둔다. 그림 파일은 「적용」 을 누를 때만 만든다. 돌리기 · 초기화는 base 로 스르륵(동작 줄이기는 바로).
public struct TImageCropper: View {
  /// 틀 가운데에 오는 원본의 점(0~1) · 확대(틀을 꽉 채운 크기가 1) · 시계 방향 돌리기(0 · 90 · 180 · 270)
  public struct Crop: Equatable, Sendable {
    public var x: Double
    public var y: Double
    public var zoom: Double
    public var rotation: Int

    public init(x: Double = 0.5, y: Double = 0.5, zoom: Double = 1, rotation: Int = 0) {
      self.x = x
      self.y = y
      self.zoom = zoom
      self.rotation = ((rotation % 360) + 360) % 360
    }
  }

  /// 원본 픽셀 기준의 자를 칸(방향을 바로 세운 원본, 돌리기 전 그림에서의 자리) — 서버에서 원본을 다시 자를 때 그대로 쓴다.
  /// 원본 파일을 올릴 때는 위치 정보(GPS)를 먼저 뺀다(TPhotoAttach 가 고른 사진은 이미 빠져 있다)
  public struct Rect: Equatable, Sendable {
    public let x: Double
    public let y: Double
    public let width: Double
    public let height: Double
    public let rotation: Int
  }

  /// 적용 결과 — PNG 그림과 자른 칸
  public struct Result: Sendable {
    public let data: Data
    public let rect: Rect
  }

  public enum Shape: Sendable, CaseIterable {
    case rect, round
  }

  private let image: UIImage
  private let aspect: Double
  private let shape: Shape
  @Binding private var crop: Crop
  private let minZoom: Double
  private let maxZoom: Double
  private let label: String?
  private let applyLabel: String?
  private let onApply: ((Result) -> Void)?
  /// 끌기 · 확대를 시작할 때의 자리 — 두 손가락이 같이 움직여도 둘 다 이것을 기준으로 셈해 서로 덮어쓰지 않는다
  @State private var gestureFrom: Crop?
  /// 그리는 자리 — 초기화 · 돌리기의 움직임은 이것에만 건다(바깥 crop 은 움직임 없이 쓴다)
  @State private var shown: Crop
  /// 돌린 각을 쌓아 둔다 — 270 → 0 으로 갈 때 거꾸로 한 바퀴 돌지 않게
  @State private var turns = 0
  @State private var failed = false
  /// 「적용」 그림을 만드는 중
  @State private var rendering = false
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  /// `aspect` 는 틀 비율(너비 / 높이), `shape: .round` 는 둥근 틀(프로필 사진). `onApply` 를 주면 「적용」 버튼이 생긴다
  public init(image: UIImage, aspect: Double = 1, shape: Shape = .rect, crop: Binding<Crop>, minZoom: Double = 1, maxZoom: Double = 3, label: String? = nil, applyLabel: String? = nil, onApply: ((Result) -> Void)? = nil) {
    self.image = image
    self.aspect = aspect > 0 ? aspect : 1
    self.shape = shape
    _crop = crop
    _shown = State(initialValue: crop.wrappedValue)
    self.minZoom = minZoom
    self.maxZoom = Swift.max(minZoom, maxZoom)
    self.label = label
    self.applyLabel = applyLabel
    self.onApply = onApply
  }

  public var body: some View {
    let t = ts.messages.ui
    VStack(alignment: .leading, spacing: TenseigoSpace.s3) {
      frame
      HStack(spacing: TenseigoSpace.s2) {
        TSlider(t.cropZoom, value: Binding(get: { shown.zoom }, set: { setCrop(Crop(x: crop.x, y: crop.y, zoom: $0, rotation: crop.rotation), animated: false) }), min: minZoom, max: maxZoom, step: 0.1, format: { String(format: "%.1f×", $0) }, hideLabel: true)
        TIconButton(t.cropRotateLeft, icon: .rotateCcw, variant: .ghost) { rotate(-90) }
        TIconButton(t.cropRotateRight, icon: .rotateCw, variant: .ghost) { rotate(90) }
      }
      TFlowLayout(spacing: TenseigoSpace.s2) {
        TButton(t.cropReset, variant: .ghost, size: .sm) {
          turns = 0
          setCrop(Crop(), animated: true)
        }
        if onApply != nil {
          TButton(applyLabel ?? t.cropApply, size: .sm, loading: rendering, action: apply)
        }
      }
      if failed {
        Text(t.cropFailed).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.danger)
      }
    }
    .disabled(!isEnabled)
    // 돌린 각(turns)은 화면 움직임용으로 쌓아 둔다 — 앱이 crop.rotation 을 바꾸면 움직임 없이 맞춘다
    .onAppear { syncTurns() }
    .onChange(of: crop.rotation) { _, _ in syncTurns() }
    // 앱이 crop 을 바꾸면 그림도 따라간다(앱이 건 움직임 그대로)
    .onChange(of: crop) { _, now in if shown != now { shown = now } }
  }

  private func syncTurns() {
    guard Self.wrapped(turns) != crop.rotation else { return }
    var t = Transaction()
    t.disablesAnimations = true
    withTransaction(t) { turns = crop.rotation / 90 }
  }

  /// 쌓은 돌림 수 → 0 · 90 · 180 · 270
  nonisolated static func wrapped(_ turns: Int) -> Int {
    ((turns * 90) % 360 + 360) % 360
  }

  private var frame: some View {
    let t = ts.messages.ui
    return GeometryReader { geo in
      let box = Self.Size2(width: geo.size.width, height: geo.size.height)
      let src = Self.sourceSize(image)
      let d = Self.scale(src, box, zoom: shown.zoom, rotation: shown.rotation)
      let c = Self.toRotated(shown.x, shown.y, shown.rotation)
      Image(uiImage: image)
        .resizable()
        .frame(width: src.width * d.scale, height: src.height * d.scale)
        .rotationEffect(.degrees(Double(turns * 90)))
        .position(x: box.width / 2 + (0.5 - c.x) * d.width, y: box.height / 2 + (0.5 - c.y) * d.height)
        .gesture(
          DragGesture(minimumDistance: 0).simultaneously(with: MagnifyGesture())
            .onChanged { g in
              let from = gestureFrom ?? crop
              gestureFrom = from
              put(Self.gestured(from, translation: g.first?.translation ?? .zero, magnification: Double(g.second?.magnification ?? 1), image: src, frame: box, minZoom: minZoom, maxZoom: maxZoom))
            }
            .onEnded { _ in gestureFrom = nil }
        )
        .swipeBackYield()
        // 키보드 포커스는 화살표 키를 받는 그림에 — 바깥 틀에 걸면 키가 이 손잡이까지 오지 않는다
        .focusable(isEnabled)
        .onKeyPress(keys: [.leftArrow, .rightArrow, .upArrow, .downArrow, "+", "=", "-"]) { press in
          // 화살표는 틀을 그 쪽으로 8 씩(그림은 반대로), + · − 는 0.1 씩 — 웹과 같다
          let step = TenseigoSpace.s2
          switch press.key {
          case .leftArrow: put(Self.pan(crop, dx: step, dy: 0, image: src, frame: box, minZoom: minZoom, maxZoom: maxZoom))
          case .rightArrow: put(Self.pan(crop, dx: -step, dy: 0, image: src, frame: box, minZoom: minZoom, maxZoom: maxZoom))
          case .upArrow: put(Self.pan(crop, dx: 0, dy: step, image: src, frame: box, minZoom: minZoom, maxZoom: maxZoom))
          case .downArrow: put(Self.pan(crop, dx: 0, dy: -step, image: src, frame: box, minZoom: minZoom, maxZoom: maxZoom))
          case "-": put(Self.clamp(Crop(x: crop.x, y: crop.y, zoom: crop.zoom - 0.1, rotation: crop.rotation), image: src, frame: box, minZoom: minZoom, maxZoom: maxZoom))
          default: put(Self.clamp(Crop(x: crop.x, y: crop.y, zoom: crop.zoom + 0.1, rotation: crop.rotation), image: src, frame: box, minZoom: minZoom, maxZoom: maxZoom))
          }
          return .handled
        }
        .accessibilityElement()
        .accessibilityLabel(label ?? t.cropArea)
        .accessibilityValue(String(format: "%.1f×", crop.zoom))
        .accessibilityAdjustableAction { direction in
          guard isEnabled else { return }
          let z = crop.zoom + (direction == .increment ? 0.1 : -0.1)
          put(Self.clamp(Crop(x: crop.x, y: crop.y, zoom: z, rotation: crop.rotation), image: src, frame: box, minZoom: minZoom, maxZoom: maxZoom))
        }
        .accessibilityScrollAction { edge in
          guard isEnabled else { return }
          let step = TenseigoSpace.s8
          let (dx, dy): (CGFloat, CGFloat) =
            switch edge {
            case .leading: (step, 0)
            case .trailing: (-step, 0)
            case .top: (0, step)
            case .bottom: (0, -step)
            }
          put(Self.pan(crop, dx: dx, dy: dy, image: src, frame: box, minZoom: minZoom, maxZoom: maxZoom))
        }
    }
    .aspectRatio(aspect, contentMode: .fit)
    .background(ts.colors.surface2)
    .clipShape(RoundedRectangle(cornerRadius: TenseigoRadius.md))
    .overlay { if shape == .round { RoundMask(scrim: ts.colors.scrim) } }
  }

  private func setCrop(_ next: Crop, animated: Bool) {
    let src = Self.sourceSize(image)
    let box = Self.Size2(width: aspect, height: 1)
    let clamped = Self.clamp(next, image: src, frame: box, minZoom: minZoom, maxZoom: maxZoom)
    put(clamped, animation: animated && !ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.base) : nil)
  }

  /// 바깥 crop 은 움직임 없이 쓰고 그림(shown)만 움직인다 — 앱 쪽에서 crop 을 읽는 글까지 같이 움직이지 않게
  private func put(_ next: Crop, animation: Animation? = nil) {
    withAnimation(animation) { shown = next }
    var t = Transaction()
    t.disablesAnimations = true
    withTransaction(t) {
      crop = next
      // 바인딩이 받아들이지 않은 값이면(상수 바인딩 등) 그림 · 돌린 각도 그대로 둔다
      if crop != next {
        shown = crop
        syncTurns()
      }
    }
  }

  private func rotate(_ by: Int) {
    let animation: Animation? = ts.reduceMotion ? nil : TenseigoEase.standard(TenseigoDuration.base)
    withAnimation(animation) { turns += by / 90 }
    setCrop(Crop(x: crop.x, y: crop.y, zoom: crop.zoom, rotation: crop.rotation + by), animated: true)
  }

  private func apply() {
    guard !rendering else { return }
    let rect = Self.rect(crop, image: Self.sourceSize(image), aspect: aspect)
    let source = image
    rendering = true
    // 큰 사진을 그리는 일은 화면 밖에서 — 누른 동안 화면이 멈추지 않게
    Task {
      let data = await Task.detached(priority: .userInitiated) { Self.render(source, rect: rect) }.value
      rendering = false
      guard let data else {
        failed = true
        return
      }
      failed = false
      onApply?(Result(data: data, rect: rect))
    }
  }

  // MARK: 규칙 — 웹 ImageCropper 와 같다

  struct Size2: Equatable {
    var width: Double
    var height: Double
  }

  nonisolated static func turned(_ r: Int) -> Bool { r == 90 || r == 270 }

  /// 원본의 비율 점 → 돌린 그림의 비율 점
  nonisolated static func toRotated(_ x: Double, _ y: Double, _ r: Int) -> (x: Double, y: Double) {
    switch r {
    case 90: (1 - y, x)
    case 180: (1 - x, 1 - y)
    case 270: (y, 1 - x)
    default: (x, y)
    }
  }

  /// 돌린 그림의 비율 점 → 원본의 비율 점
  nonisolated static func fromRotated(_ x: Double, _ y: Double, _ r: Int) -> (x: Double, y: Double) {
    switch r {
    case 90: (y, 1 - x)
    case 180: (1 - x, 1 - y)
    case 270: (1 - y, x)
    default: (x, y)
    }
  }

  /// 틀 안에 그릴 크기 — 돌린 그림이 틀을 빈틈없이 덮는 배율 × zoom
  nonisolated static func scale(_ image: Size2, _ frame: Size2, zoom: Double, rotation: Int) -> (scale: Double, width: Double, height: Double) {
    let w = turned(rotation) ? image.height : image.width
    let h = turned(rotation) ? image.width : image.height
    guard w > 0, h > 0 else { return (0, 0, 0) }
    let s = Swift.max(frame.width / w, frame.height / h) * zoom
    return (s, w * s, h * s)
  }

  /// 틀 밖으로 빈 곳이 보이지 않게 가운데 점과 확대를 가둔다
  nonisolated static func clamp(_ s: Crop, image: Size2, frame: Size2, minZoom: Double = 1, maxZoom: Double = 3) -> Crop {
    let zoom = Swift.min(maxZoom, Swift.max(minZoom, s.zoom))
    let d = scale(image, frame, zoom: zoom, rotation: s.rotation)
    let c = toRotated(s.x, s.y, s.rotation)
    let hx = d.width > 0 ? Swift.min(0.5, frame.width / (2 * d.width)) : 0.5
    let hy = d.height > 0 ? Swift.min(0.5, frame.height / (2 * d.height)) : 0.5
    let r = fromRotated(Swift.min(1 - hx, Swift.max(hx, c.x)), Swift.min(1 - hy, Swift.max(hy, c.y)), s.rotation)
    return Crop(x: r.x, y: r.y, zoom: zoom, rotation: s.rotation)
  }

  /// 원본 크기(픽셀) — 방향(EXIF)을 바로 세운 크기 × 배율. 자를 칸 · render 가 같은 단위를 쓴다
  nonisolated static func sourceSize(_ image: UIImage) -> Size2 {
    Size2(width: image.size.width * image.scale, height: image.size.height * image.scale)
  }

  /// 끌기 · 확대를 함께 — 시작 자리에서 확대를 먼저 하고, 새 확대로 끈 만큼 옮긴다
  nonisolated static func gestured(_ from: Crop, translation: CGSize, magnification: Double, image: Size2, frame: Size2, minZoom: Double = 1, maxZoom: Double = 3) -> Crop {
    let zoomed = clamp(Crop(x: from.x, y: from.y, zoom: from.zoom * magnification, rotation: from.rotation), image: image, frame: frame, minZoom: minZoom, maxZoom: maxZoom)
    return pan(zoomed, dx: translation.width, dy: translation.height, image: image, frame: frame, minZoom: minZoom, maxZoom: maxZoom)
  }

  /// 화면에서 dx · dy 끈 만큼 옮긴다(그림이 손가락을 따라간다)
  nonisolated static func pan(_ s: Crop, dx: Double, dy: Double, image: Size2, frame: Size2, minZoom: Double = 1, maxZoom: Double = 3) -> Crop {
    let d = scale(image, frame, zoom: s.zoom, rotation: s.rotation)
    guard d.width > 0, d.height > 0 else { return s }
    let c = toRotated(s.x, s.y, s.rotation)
    let p = fromRotated(c.x - dx / d.width, c.y - dy / d.height, s.rotation)
    return clamp(Crop(x: p.x, y: p.y, zoom: s.zoom, rotation: s.rotation), image: image, frame: frame, minZoom: minZoom, maxZoom: maxZoom)
  }

  /// 원본 픽셀 기준의 자를 칸 — 틀 비율만 있으면 화면 크기와 상관없다
  nonisolated static func rect(_ s: Crop, image: Size2, aspect: Double) -> Rect {
    let frame = Size2(width: aspect, height: 1)
    let d = scale(image, frame, zoom: s.zoom, rotation: s.rotation)
    let c = toRotated(s.x, s.y, s.rotation)
    let rw = frame.width / d.scale
    let rh = frame.height / d.scale
    let W = turned(s.rotation) ? image.height : image.width
    let H = turned(s.rotation) ? image.width : image.height
    let left = c.x * W - rw / 2
    let top = c.y * H - rh / 2
    let corners = [(left, top), (left + rw, top), (left, top + rh), (left + rw, top + rh)].map { fromRotated($0.0 / W, $0.1 / H, s.rotation) }
    let xs = corners.map { $0.x * image.width }
    let ys = corners.map { $0.y * image.height }
    let round = { (n: Double) in (n * 1000).rounded() / 1000 }
    return Rect(x: round(xs.min()!), y: round(ys.min()!), width: round(xs.max()! - xs.min()!), height: round(ys.max()! - ys.min()!), rotation: s.rotation)
  }

  /// 자른 칸을 PNG 로(1 픽셀 = 1 단위) — 원본을 한 번만 그리며 칸만큼 잘라 돌린다. 방향(EXIF)은 draw 가 바로 세우고, CIImage 로 된 그림도 그린다
  nonisolated static func render(_ image: UIImage, rect: Rect) -> Data? {
    let src = sourceSize(image)
    guard rect.width >= 1, rect.height >= 1, src.width > 0, src.height > 0 else { return nil }
    let w = rect.width.rounded(), h = rect.height.rounded()
    let size = turned(rect.rotation) ? CGSize(width: h, height: w) : CGSize(width: w, height: h)
    let format = UIGraphicsImageRendererFormat()
    format.scale = 1
    let out = UIGraphicsImageRenderer(size: size, format: format).image { ctx in
      let g = ctx.cgContext
      g.translateBy(x: size.width / 2, y: size.height / 2)
      g.rotate(by: Double(rect.rotation) * .pi / 180)
      // 칸 가운데가 그림판 가운데에 오게 원본 전체를 픽셀 크기로 놓는다 — 칸 밖은 그림판 밖이라 잘린다
      image.draw(in: CGRect(x: -rect.x - w / 2, y: -rect.y - h / 2, width: src.width, height: src.height))
    }
    return out.pngData()
  }
}

/// 둥근 틀 — 원 밖을 막(scrim)으로 덮는다
private struct RoundMask: View {
  let scrim: Color

  var body: some View {
    ZStack {
      scrim
      Circle().aspectRatio(1, contentMode: .fit).blendMode(.destinationOut)
    }
    .compositingGroup()
    .allowsHitTesting(false)
    .accessibilityHidden(true)
  }
}
