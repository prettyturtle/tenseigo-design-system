import SwiftUI

/// 비율이 정해진 그림. 받기 전에도 같은 자리를 잡아 화면이 들썩이지 않고, 받으면 투명도로 나타나며, 실패하면 아이콘(또는 넘긴 내용)으로 바뀐다.
/// 액션을 주면 누를 수 있는 그림(크게 보기 등)이 된다. `alt` 는 반드시 준다 — 꾸밈 그림이면 빈 글("")로 읽기에서 뺀다.
/// `src` 는 https · data 주소만 받는다(그 밖은 실패로). 사용자가 넣은 바깥 주소를 그대로 쓰면 그 서버가 보는 사람의 접속을 알게 된다 — 우리 저장소로 옮겨 받은 주소를 넘긴다.
// hako-debt: AsyncImage 는 받은 그림을 원래 크기로 풀어 메모리에 둔다 — 아주 큰 그림이 문제되면 다운샘플(ImageIO 썸네일)로 직접 받는다
public struct TImage<Overlay: View, Fallback: View>: View {
  private let src: String
  private let alt: String
  private let ratio: TImageRatio
  private let fill: Bool
  private let fit: TImageFit
  private let alignment: Alignment
  private let radius: TImageRadius
  private let fallbackIcon: TIcon
  private let pressLabel: String?
  private let onStatusChange: ((TImageStatus) -> Void)?
  private let action: (() -> Void)?
  private let overlay: Overlay
  private let fallback: Fallback
  /// 받기가 취소되면(빠른 스크롤로 화면 밖에 나갔다 돌아옴) 늘려 AsyncImage 를 새로 만든다
  @State private var retry = 0
  @Environment(\.tenseigo) private var ts

  /// 보이기만 하는 그림. 뒤 클로저는 실패했을 때 아이콘 대신 그릴 내용
  // 실패 내용은 기본값 없이 받는다 — Swift 6 의 뒤 클로저는 앞의 기본값 있는 클로저 칸(onStatusChange · overlay)부터 채우므로, 뒤에 꼭 받을 칸이 있어야 건너뛴다
  public init(
    src: String,
    alt: String,
    ratio: TImageRatio = 1,
    fill: Bool = false,
    fit: TImageFit = .cover,
    alignment: Alignment = .center,
    radius: TImageRadius = .md,
    fallbackIcon: TIcon = TIcon(.imageOff, size: .lg),
    onStatusChange: ((TImageStatus) -> Void)? = nil,
    @ViewBuilder overlay: () -> Overlay = { EmptyView() },
    @ViewBuilder fallback: () -> Fallback
  ) {
    self.init(src, alt, ratio, fill, fit, alignment, radius, fallbackIcon, nil, onStatusChange, nil, overlay(), fallback())
  }

  /// 보이기만 하는 그림 — 실패하면 `fallbackIcon`(기본 깨진 그림)
  // 뒤 클로저가 뷰면 실패 내용을 받는 init 이 이기게 — 이 init 은 뒤 클로저를 overlay 칸으로 읽을 수 있다
  @_disfavoredOverload
  public init(
    src: String,
    alt: String,
    ratio: TImageRatio = 1,
    fill: Bool = false,
    fit: TImageFit = .cover,
    alignment: Alignment = .center,
    radius: TImageRadius = .md,
    fallbackIcon: TIcon = TIcon(.imageOff, size: .lg),
    onStatusChange: ((TImageStatus) -> Void)? = nil,
    @ViewBuilder overlay: () -> Overlay = { EmptyView() }
  ) where Fallback == EmptyView {
    self.init(src, alt, ratio, fill, fit, alignment, radius, fallbackIcon, nil, onStatusChange, nil, overlay(), EmptyView())
  }

  /// 누를 수 있는 그림(버튼). `pressLabel` 을 비우면 「{alt} 크게 보기」(화면 언어 문구)
  // 뒤 클로저 하나가 뷰를 돌려주면 실패 내용으로 읽히게 — Void 클로저는 뷰가 될 수 없어 이쪽으로 온다
  @_disfavoredOverload
  public init(
    src: String,
    alt: String,
    ratio: TImageRatio = 1,
    fill: Bool = false,
    fit: TImageFit = .cover,
    alignment: Alignment = .center,
    radius: TImageRadius = .md,
    fallbackIcon: TIcon = TIcon(.imageOff, size: .lg),
    pressLabel: String? = nil,
    onStatusChange: ((TImageStatus) -> Void)? = nil,
    @ViewBuilder overlay: () -> Overlay = { EmptyView() },
    action: @escaping () -> Void,
    @ViewBuilder fallback: () -> Fallback = { EmptyView() }
  ) {
    self.init(src, alt, ratio, fill, fit, alignment, radius, fallbackIcon, pressLabel, onStatusChange, action, overlay(), fallback())
  }

  private init(
    _ src: String, _ alt: String, _ ratio: TImageRatio, _ fill: Bool, _ fit: TImageFit, _ alignment: Alignment, _ radius: TImageRadius, _ fallbackIcon: TIcon,
    _ pressLabel: String?, _ onStatusChange: ((TImageStatus) -> Void)?, _ action: (() -> Void)?, _ overlay: Overlay, _ fallback: Fallback
  ) {
    self.src = src
    self.alt = alt
    self.ratio = ratio
    self.fill = fill
    self.fit = fit
    self.alignment = alignment
    self.radius = radius
    self.fallbackIcon = fallbackIcon
    self.pressLabel = pressLabel
    self.onStatusChange = onStatusChange
    self.action = action
    self.overlay = overlay
    self.fallback = fallback
  }

  public var body: some View {
    if let action {
      Button(action: action) { frame }
        .buttonStyle(TPressStyle(shape: shape))
        .tenseigoHitArea()
        .tenseigoFocusRing(cornerRadius: radius.points)
        .accessibilityLabel(pressLabel ?? TenseigoMessages.fill(ts.messages.ui.imageOpen, ["alt": alt]))
    } else {
      frame
    }
  }

  private var shape: RoundedRectangle { RoundedRectangle(cornerRadius: radius.points) }

  /// 버튼으로 그리는가 — 뒤 클로저가 액션 · 실패 내용 중 어느 쪽으로 읽혔는지 테스트가 본다
  var isPressable: Bool { action != nil }

  /// 주소가 바뀌면 AsyncImage 가 「받는 중」부터 다시 시작한다
  private var frame: some View {
    Group {
      if let url = TImageRules.url(src) {
        AsyncImage(url: url, transaction: Transaction(animation: TenseigoEase.standard(TenseigoDuration.base))) { phase in
          if TImageRules.isCancelled(phase) {
            // 취소는 실패가 아니다 — 받는 중으로 보이다가 다시 보이면 새로 받는다
            box(.loading, image: nil).onAppear { retry += 1 }
          } else {
            box(TImageRules.status(phase), image: phase.image)
          }
        }
        .id(retry)
      } else {
        box(.error, image: nil)
      }
    }
  }

  private func box(_ status: TImageStatus, image: Image?) -> some View {
    let natural = !fill && ratio == .natural && status == .loaded
    return Group {
      if natural, let image {
        // 제 비율로 선다 — 부르는 쪽이 준 최대 크기 안에서
        image.resizable().aspectRatio(contentMode: .fit)
          .transition(.opacity)
      } else {
        sizedBase
          .overlay(alignment: alignment) {
            if let image {
              picture(image).transition(.opacity)
            }
          }
          .overlay { placeholder(status) }
      }
    }
    .background(status == .loaded ? Color.clear : ts.colors.surface2)
    .overlay { overlay.allowsHitTesting(false).accessibilityHidden(true) }
    .clipShape(shape)
    .contentShape(shape)
    .modifier(ImageAccessibility(label: TImageRules.accessibilityLabel(status: status, alt: alt, failedTemplate: ts.messages.ui.imageFailed)))
    .onChange(of: status, initial: true) { _, new in onStatusChange?(new) }
  }

  /// 자리를 잡는 빈 칸 — 비율 또는 부모 칸 가득
  @ViewBuilder private var sizedBase: some View {
    if fill {
      Color.clear.frame(maxWidth: .infinity, maxHeight: .infinity)
    } else {
      Color.clear.aspectRatio(TImageRules.aspect(ratio), contentMode: .fit)
    }
  }

  @ViewBuilder private func picture(_ image: Image) -> some View {
    switch fit {
    case .cover: image.resizable().scaledToFill()
    case .contain: image.resizable().scaledToFit()
    }
  }

  @ViewBuilder private func placeholder(_ status: TImageStatus) -> some View {
    switch status {
    case .loading:
      TSkeleton(shape: .rect, fill: true)
    case .error:
      Group {
        if Fallback.self == EmptyView.self {
          fallbackIcon.size(.lg)
        } else {
          fallback
        }
      }
      .foregroundStyle(ts.colors.textSubtle)
      .padding(TenseigoSpace.s2)
    case .loaded:
      EmptyView()
    }
  }
}

/// 가로/세로 비율 — `16.0 / 9.0` · `1` 처럼 숫자로, 비율을 모르면 `.natural`(받으면 제 비율로 서고 최대 크기는 부르는 쪽이 준다)
public enum TImageRatio: Equatable, Sendable, ExpressibleByFloatLiteral, ExpressibleByIntegerLiteral {
  case fixed(Double)
  case natural

  public init(floatLiteral value: Double) { self = .fixed(value) }
  public init(integerLiteral value: Int) { self = .fixed(Double(value)) }

  /// `ratio: 16.0 / 9.0` 를 그대로 쓰게
  public static func / (a: TImageRatio, b: TImageRatio) -> TImageRatio {
    guard case .fixed(let x) = a, case .fixed(let y) = b, y != 0 else { return .natural }
    return .fixed(x / y)
  }
}

/// 칸을 덮기(잘림) · 다 보이기(남는 자리)
public enum TImageFit: Sendable, CaseIterable {
  case cover, contain
}

/// 모서리 — none 0 · sm 8 · md 12 · lg 16 · xl 24 · full 원
public enum TImageRadius: Sendable, CaseIterable {
  case none, sm, md, lg, xl, full

  public var points: CGFloat {
    switch self {
    case .none: 0
    case .sm: TenseigoRadius.sm
    case .md: TenseigoRadius.md
    case .lg: TenseigoRadius.lg
    case .xl: TenseigoRadius.xl
    case .full: TenseigoRadius.full
    }
  }
}

/// 그림 상태 — 받는 중 · 받음 · 실패
public enum TImageStatus: Sendable, CaseIterable {
  case loading, loaded, error
}

private struct ImageAccessibility: ViewModifier {
  let label: String?

  func body(content: Content) -> some View {
    if let label {
      content.accessibilityElement(children: .ignore).accessibilityLabel(label).accessibilityAddTraits(.isImage)
    } else {
      content.accessibilityHidden(true)
    }
  }
}

/// 화면과 테스트가 같이 쓰는 규칙
enum TImageRules {
  /// https · data 주소만 — 빈 주소 · 주소가 아닌 글 · 그 밖의 주소(http · file 등)는 바로 실패로(웹 <img src=""> 처럼)
  static func url(_ src: String) -> URL? {
    guard let url = URL(string: src), let scheme = url.scheme?.lowercased(), scheme == "https" || scheme == "data" else { return nil }
    return url
  }

  static func status(_ phase: AsyncImagePhase) -> TImageStatus {
    switch phase {
    case .success: .loaded
    case .failure: isCancelled(phase) ? .loading : .error
    default: .loading
    }
  }

  /// 받기가 취소된 실패인가 — 빠른 스크롤에서 화면 밖으로 나가면 AsyncImage 가 이 실패에 머문다
  static func isCancelled(_ phase: AsyncImagePhase) -> Bool {
    guard case .failure(let error) = phase else { return false }
    return (error as? URLError)?.code == .cancelled
  }

  /// 받기 전 자리 — 비율을 모르면 1/1
  static func aspect(_ ratio: TImageRatio) -> CGFloat {
    if case .fixed(let r) = ratio, r > 0 { return r }
    return 1
  }

  /// 읽어 주는 이름 — 대체 글, 실패하면 「{alt} (이미지를 불러오지 못했어요)」. 대체 글이 비면 nil(꾸밈 그림 — 읽지 않음)
  static func accessibilityLabel(status: TImageStatus, alt: String, failedTemplate: String) -> String? {
    guard !alt.isEmpty else { return nil }
    return status == .error ? TenseigoMessages.fill(failedTemplate, ["alt": alt]) : alt
  }
}
