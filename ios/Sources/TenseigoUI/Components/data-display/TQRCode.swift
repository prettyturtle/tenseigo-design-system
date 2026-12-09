import CoreImage
import SwiftUI

/// 주소 · 글을 담은 QR 코드 그림. 둘레에 규격의 빈 칸 4칸을 두고, 칸은 글자색 · 바탕은 surface 로 칠한다 —
/// 어두운 화면에서도 밝은 모드 값(색을 뒤집은 QR 은 못 읽는 스캐너가 있다). 화면 읽기 사용자를 위해 같은 주소를 글이나 링크로 옆에 함께 둔다.
public struct TQRCode: View {
  /// 오류 정정 수준 — 높을수록 더러워져도 읽히지만 칸이 촘촘하다
  public enum Level: String, Sendable, CaseIterable {
    case L, M, Q, H

    /// UTF-8 로 담을 수 있는 최대 바이트(웹 QR_MAX_BYTES)
    var maxBytes: Int {
      switch self {
      case .L: 2953
      case .M: 2331
      case .Q: 1663
      case .H: 1273
      }
    }
  }

  /// 규격의 둘레 빈 칸 수
  nonisolated static let quietZone = 4
  /// 웹 QRCode 의 기본 한 변 — 칸 하나가 3pt 이상이어야 화면에서 잘 읽힌다
  nonisolated public static let defaultSize: CGFloat = 160 // tokens-only: 웹 QRCode 의 기본 크기(QR 크기 토큰 없음)

  private let value: String
  private let label: String?
  private let level: Level
  private let size: CGFloat
  @Environment(\.tenseigo) private var ts

  public init(value: String, label: String? = nil, level: Level = .M, size: CGFloat = TQRCode.defaultSize) {
    self.value = value
    self.label = label
    self.level = level
    self.size = size
  }

  /// 이 수준에 담을 수 있는 길이인지 — 그리기 전에 바이트 수로 거른다
  nonisolated static func fits(_ value: String, level: Level) -> Bool {
    value.utf8.count <= level.maxBytes
  }

  /// 그리기 판 — 만들기 비싸 하나를 같이 쓴다(CIContext 는 여러 곳에서 같이 써도 된다)
  nonisolated static let context = CIContext(options: [.workingColorSpace: NSNull()])

  /// 만든 표를 값 · 수준으로 기억한다 — 다시 그릴 때마다 생성기를 돌리지 않게(가장 오래 안 쓴 것부터 버린다)
  nonisolated(unsafe) static let cache: NSCache<NSString, MatrixBox> = {
    let c = NSCache<NSString, MatrixBox>()
    c.countLimit = 32 // tokens-only: 기억할 QR 표 수
    return c
  }()

  final class MatrixBox {
    let rows: [[Bool]]?
    init(_ rows: [[Bool]]?) { self.rows = rows }
  }

  /// 칸 표(true = 검은 칸, 둘레 빈 칸 없음). 담을 수 없으면 nil — 같은 값이면 늘 같은 표
  nonisolated static func matrix(_ value: String, level: Level) -> [[Bool]]? {
    let key = "\(level.rawValue)|\(value)" as NSString
    if let hit = cache.object(forKey: key) { return hit.rows }
    let rows = makeMatrix(value, level: level)
    cache.setObject(MatrixBox(rows), forKey: key)
    return rows
  }

  /// 한 줄의 바이트 수 — 폭을 4 의 배수로 올린 값
  nonisolated static func rowStride(_ width: Int) -> Int { (width + 3) / 4 * 4 }

  nonisolated static func makeMatrix(_ value: String, level: Level) -> [[Bool]]? {
    guard fits(value, level: level), let filter = CIFilter(name: "CIQRCodeGenerator") else { return nil }
    filter.setValue(Data(value.utf8), forKey: "inputMessage")
    filter.setValue(level.rawValue, forKey: "inputCorrectionLevel")
    guard let image = filter.outputImage else { return nil }
    let width = Int(image.extent.width)
    let height = Int(image.extent.height)
    // 줄 바이트 수는 4 의 배수여야 한다 — 아니면 iOS 18 은 그리지 않고 넘어가 판 전체가 검은 칸이 된다
    let stride = rowStride(width)
    var pixels = [UInt8](repeating: 0, count: stride * height)
    pixels.withUnsafeMutableBytes { buffer in
      context.render(image, toBitmap: buffer.baseAddress!, rowBytes: stride, bounds: image.extent, format: .L8, colorSpace: nil)
    }
    // 생성기가 붙인 가장자리 빈 줄을 걷어 낸다 — 기호의 첫 · 끝 줄에는 늘 검은 칸(찾기 무늬)이 있다
    var rows = (0..<height).map { y in (0..<width).map { x in pixels[y * stride + x] < 128 } }
    while let first = rows.first, !first.contains(true) { rows.removeFirst() }
    while let last = rows.last, !last.contains(true) { rows.removeLast() }
    guard !rows.isEmpty else { return nil }
    let left = rows.map { $0.firstIndex(of: true) ?? Int.max }.min()!
    let right = rows.map { $0.lastIndex(of: true) ?? -1 }.max()!
    return rows.map { Array($0[left...right]) }
  }

  public var body: some View {
    let ui = ts.messages.ui
    if let modules = Self.matrix(value, level: level) {
      // 어두운 화면에서도 밝은 모드 값 — 웹 modeVars('light', 'spring') 와 같다
      let paper = TenseigoColors.resolve(.light, .spring, ts.density)
      Canvas { context, canvasSize in
        let count = CGFloat(modules.count + Self.quietZone * 2)
        let cell = canvasSize.width / count
        context.fill(Path(CGRect(origin: .zero, size: canvasSize)), with: .color(paper.surface))
        var ink = Path()
        for (y, row) in modules.enumerated() {
          for (x, dark) in row.enumerated() where dark {
            ink.addRect(CGRect(x: CGFloat(x + Self.quietZone) * cell, y: CGFloat(y + Self.quietZone) * cell, width: cell, height: cell))
          }
        }
        context.fill(ink, with: .color(paper.text))
      }
      .frame(width: size, height: size)
      .clipShape(RoundedRectangle(cornerRadius: TenseigoRadius.md))
      .accessibilityElement()
      .accessibilityLabel(label ?? ui.qrCode)
      .accessibilityAddTraits(.isImage)
    } else {
      Text(ui.qrTooLong)
        .tenseigoText(ts.type.caption)
        .foregroundStyle(ts.colors.textMuted)
        .multilineTextAlignment(.center)
        .padding(TenseigoSpace.s3)
        // 기본 크기에선 그림과 같은 칸 — 큰 글자로 안내가 넘치면 칸이 아래로 늘어난다(안내를 자르지 않게)
        .frame(width: size)
        .frame(minHeight: size)
        .background(ts.colors.surface2, in: RoundedRectangle(cornerRadius: TenseigoRadius.md))
        .accessibilityElement(children: .ignore)
        .accessibilityLabel([label ?? ui.qrCode, ui.qrTooLong].joined(separator: ", "))
    }
  }
}
