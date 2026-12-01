import OSLog
import SwiftUI
import Synchronization

/// 선 아이콘 한 벌(lucide — 이 저장소가 생성에 쓴 lucide-react 판, Resources/Icons/lucide.json 의 source). 크기는 icon.size(sm 16 · md 20 · lg 24), 선 굵기는 icon.stroke 토큰을 따르고,
/// 색은 둘레의 foregroundStyle 을 따른다. `TIcon.heart` 는 장식(읽지 않음), `.label("좋아요")` 를 주면 읽어 주는 그림이 된다.
/// View 라 멤버가 메인 액터에 묶이지만, 값으로 다루는 멤버는 nonisolated — 메뉴 · 탭 항목 같은 데이터(static let)에 넣을 수 있게.
public struct TIcon: View, Hashable, Sendable {
  nonisolated public let name: Name
  nonisolated private let iconSize: Size
  nonisolated private let accessibilityText: String?

  nonisolated public init(_ name: Name, size: Size = .md, label: String? = nil) {
    self.name = name
    iconSize = size
    accessibilityText = label
  }

  /// icon.size 토큰 — 웹 Icon 처럼 16 · 20 · 24 숫자로도 받는다(그 밖의 크기는 없다)
  public enum Size: Hashable, Sendable, ExpressibleByIntegerLiteral {
    case sm, md, lg

    public init(integerLiteral value: Int) {
      switch value {
      case 16: self = .sm
      case 24: self = .lg
      default:
        // hako-debt: 16 · 20 · 24 밖의 숫자는 개발 빌드에서만 멈추고 배포 빌드는 md 로 — 웹(타입으로 막음)처럼 컴파일에서 막을 수 없다. 잦으면 리터럴을 없애고 .sm · .md · .lg 만
        assert(value == 20, "TIcon 크기는 16 · 20 · 24 만 있습니다")
        self = .md
      }
    }

    public var points: CGFloat {
      switch self {
      case .sm: TenseigoIcon.sizeSm
      case .md: TenseigoIcon.sizeMd
      case .lg: TenseigoIcon.sizeLg
      }
    }
  }

  nonisolated public func size(_ size: Size) -> TIcon {
    TIcon(name, size: size, label: accessibilityText)
  }

  /// 읽어 주는 그림으로 — 주지 않으면 장식으로 숨긴다
  nonisolated public func label(_ text: String) -> TIcon {
    TIcon(name, size: iconSize, label: text)
  }

  public var body: some View {
    let side = iconSize.points
    let glyph = TIconGlyph.of(name)
    // lucide 는 24 격자에 그린 경로 — 크기에 맞춰 늘이고, 선 굵기도 같은 비율로(웹의 SVG 속성 stroke-width 와 같다)
    let scale = CGAffineTransform(scaleX: side / 24, y: side / 24)
    let picture = ZStack {
      glyph.stroke.applying(scale)
        .stroke(style: StrokeStyle(lineWidth: TenseigoIcon.stroke * side / 24, lineCap: .round, lineJoin: .round))
      glyph.fill.applying(scale).fill()
    }
    .frame(width: side, height: side)
    if let accessibilityText {
      picture.accessibilityElement().accessibilityLabel(accessibilityText).accessibilityAddTraits(.isImage)
    } else {
      picture.accessibilityHidden(true)
    }
  }
}

/// 아이콘 하나의 경로 — 선으로 그릴 것 전부와, 그중 칠도 하는 것(점 같은 작은 원)
struct TIconGlyph: Sendable {
  let stroke: Path
  let fill: Path

  /// 쓰는 아이콘만 처음 그릴 때 풀어 둔다 — 1900여 개를 한꺼번에 풀면 첫 화면이 늦다
  static func of(_ name: TIcon.Name) -> TIconGlyph {
    if let hit = cache.withLock({ $0[name.rawValue] }) { return hit }
    let glyph: TIconGlyph
    if let paths = raw[name.rawValue], paths.count == 2, let stroke = parse(paths[0]), let fill = parse(paths[1]) {
      glyph = TIconGlyph(stroke: stroke, fill: fill)
    } else {
      // 배포 빌드에서는 빈 칸으로 그린다 — 흔적은 남기고, 실패도 캐시해 다시 그릴 때마다 되풀이하지 않는다
      log.fault("아이콘 경로를 풀지 못했습니다 — \(name.rawValue, privacy: .public)")
      assertionFailure("TenseigoUI: 아이콘 경로를 풀지 못했습니다 — \(name.rawValue)")
      glyph = TIconGlyph(stroke: Path(), fill: Path())
    }
    cache.withLock { $0[name.rawValue] = glyph }
    return glyph
  }

  private static let cache = Mutex<[String: TIconGlyph]>([:])
  private static let log = Logger(subsystem: "TenseigoUI", category: "icons")

  /// 묶음에 든 lucide.json(이름 → [선 경로, 칠 경로] 글)을 처음 쓸 때 한 번 읽는다
  // hako-debt: 첫 아이콘을 그릴 때 578KB 를 메인 스레드에서 한 번 디코드한다(M 계열 맥 5–7ms). 오래된 기기에서 첫 화면이 끊기면 아이콘별 파일로 나누거나 미리 읽는다
  static let raw: [String: [String]] = {
    guard let url = Bundle.module.url(forResource: "lucide", withExtension: "json", subdirectory: "Icons"),
      let data = try? Data(contentsOf: url),
      let file = try? JSONDecoder().decode(File.self, from: data)
    else {
      log.fault("아이콘 자료(lucide.json)를 읽지 못했습니다")
      assertionFailure("TenseigoUI: 아이콘 자료(lucide.json)를 읽지 못했습니다")
      return [:]
    }
    return file.icons
  }()

  private struct File: Decodable {
    let icons: [String: [String]]
  }

  /// 생성기가 남긴 절대 좌표 M · L · C · Q · Z 만 읽는다(호 · 짧은 곡선 · H · V 는 생성기가 미리 바꿨다). 모르는 글자면 nil
  static func parse(_ d: String) -> Path? {
    var path = Path()
    var scanner = Substring(d)[...]
    func number() -> CGFloat? {
      scanner = scanner.drop { $0 == " " || $0 == "," }
      let digits = scanner.prefix { $0.isNumber || $0 == "." || $0 == "-" || $0 == "e" || $0 == "+" }
      guard !digits.isEmpty, let value = Double(digits) else { return nil }
      scanner = scanner.dropFirst(digits.count)
      return CGFloat(value)
    }
    func points(_ n: Int) -> [CGPoint]? {
      var out: [CGPoint] = []
      for _ in 0..<n {
        guard let x = number(), let y = number() else { return nil }
        out.append(CGPoint(x: x, y: y))
      }
      return out
    }
    while let command = scanner.first {
      scanner = scanner.dropFirst()
      switch command {
      case "M": guard let p = points(1) else { return nil }; path.move(to: p[0])
      case "L": guard let p = points(1) else { return nil }; path.addLine(to: p[0])
      case "C": guard let p = points(3) else { return nil }; path.addCurve(to: p[2], control1: p[0], control2: p[1])
      case "Q": guard let p = points(2) else { return nil }; path.addQuadCurve(to: p[1], control: p[0])
      case "Z": path.closeSubpath()
      default: return nil
      }
    }
    return path
  }
}
