import SwiftUI

/// 미리보기 틀 — 휴대폰(lg 는 태블릿) 또는 주소 줄이 있는 브라우저 창 모양 안에 화면 내용을 넣는다. 기본은 토큰 면과 선으로만 그리고,
/// `variant: .realistic` 은 요즘 대표 휴대폰 비율의 실물 모양(금속 테 · 옆 버튼 · 카메라 자리 · 상태 줄 · 홈 표시)이다. 어느 쪽이든 로고 · 상표는 그리지 않는다.
/// 앱 안에서는 쓸 일이 거의 없다(백오피스 미리보기 · 문서용). 화면 모드 · 계절은 틀 바깥에 `.tenseigo(theme:season:)` 로 건다 — 화면 바탕 · 안전 영역 · 상태 줄 · 홈 표시가 틀의 모드를 따른다.
public struct TDeviceFrame<Content: View>: View {
  private let device: TDeviceFrameDevice
  private let variant: TDeviceFrameVariant
  private let url: String?
  private let size: TDeviceFrameSize
  private let safeArea: Bool
  private let height: CGFloat?
  private let scroll: TDeviceFrameScroll
  private let label: String?
  private let content: Content
  @Environment(\.tenseigo) private var ts

  /// phone: 폭 320 · 390 · 768(태블릿), browser: 최대 폭 640 · 768 · 1024 — 칸이 더 좁으면 칸에 맞춰 줄어든다.
  /// `height` 를 주면 기기 비율 대신 그 높이(내용이 바뀌어도 틀이 들썩이지 않는다). `scroll: .none` 이면 화면 안을 굴리지 않고 내용이 스스로 굴린다
  public init(
    device: TDeviceFrameDevice = .phone,
    variant: TDeviceFrameVariant = .default,
    url: String? = nil,
    size: TDeviceFrameSize = .md,
    safeArea: Bool = true,
    height: CGFloat? = nil,
    scroll: TDeviceFrameScroll = .frame,
    label: String? = nil,
    @ViewBuilder content: () -> Content
  ) {
    self.device = device
    self.variant = variant
    self.url = url
    self.size = size
    self.safeArea = safeArea
    self.height = height
    self.scroll = scroll
    self.label = label
    self.content = content()
  }

  public var body: some View {
    let name = label ?? (device == .phone ? ts.messages.ui.devicePhone : ts.messages.ui.deviceBrowser)
    Group {
      switch device {
      case .phone where TDeviceFrameRealistic.applies(device: device, variant: variant, size: size): realistic
      case .phone: phone
      case .browser: browser
      }
    }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(name)
  }

  private var phone: some View {
    let spec = TDeviceFrameSize.phone(size)
    let insets = TDeviceFrameSize.safeInsets(safeArea)
    let shadow = ts.elevation[2]
    let screen = RoundedRectangle(cornerRadius: TenseigoRadius.lg)
    return VStack(spacing: 0) {
      Group {
        if scroll == .frame {
          ScrollView { content.frame(maxWidth: .infinity) }
        } else {
          content.frame(maxWidth: .infinity, maxHeight: .infinity)
        }
      }
      .padding(.top, insets.top)
      .padding(.bottom, insets.bottom)
    }
    .frame(maxWidth: .infinity)
    .frame(height: height)
    .aspectRatio(height == nil ? spec.aspect : nil, contentMode: .fit)
    .background(ts.colors.bg)
    // 상태 줄 · 홈 표시 흉내 — 장식
    .overlay(alignment: .top) {
      Capsule().fill(ts.colors.borderStrong).frame(width: TenseigoSpace.s16, height: TenseigoSpace.s5).padding(.top, TenseigoSpace.s2).accessibilityHidden(true).allowsHitTesting(false)
    }
    .overlay(alignment: .bottom) {
      Capsule().fill(ts.colors.textSubtle).frame(width: TenseigoSpace.s16, height: TenseigoSpace.s1).padding(.bottom, TenseigoSpace.s2).accessibilityHidden(true).allowsHitTesting(false)
    }
    .clipShape(screen)
    .overlay(screen.strokeBorder(ts.colors.border, lineWidth: 1))
    .padding(TenseigoSpace.s2)
    .background(ts.colors.surfaceRaised, in: RoundedRectangle(cornerRadius: TenseigoRadius.xl))
    .overlay(RoundedRectangle(cornerRadius: TenseigoRadius.xl).strokeBorder(ts.colors.borderStrong, lineWidth: 1))
    .shadow(color: .black.opacity(shadow.opacity), radius: shadow.blur / 2, y: shadow.y)
    .frame(maxWidth: spec.width + TenseigoSpace.s4)
  }

  /// 실물 모양 — 받은 폭 ÷ 440 을 1pt 로 두고 모든 치수를 그 비율로 그린다(칸이 좁으면 함께 준다)
  private var realistic: some View {
    let screenWidth = TDeviceFrameSize.phone(size).width
    return RealisticPhoneLayout(maxWidth: TDeviceFrameRealistic.outerWidth(screen: screenWidth), screenHeight: height) {
      GeometryReader { g in
        let p = g.size.width / TDeviceFrameRealistic.outerW
        ZStack(alignment: .topLeading) {
          ForEach(Array(TDeviceFrameRealistic.buttons.enumerated()), id: \.offset) { _, b in
            let w = (TDeviceFrameRealistic.buttonOut + 1) * p
            let span = TDeviceFrameRealistic.buttonSpan(top: b.top, length: b.length, bodyHeight: g.size.height)
            Capsule()
              .fill(LinearGradient(colors: [TenseigoComponent.DeviceFrame.metal, TenseigoComponent.DeviceFrame.metalHighlight, TenseigoComponent.DeviceFrame.metal], startPoint: .leading, endPoint: .trailing))
              .frame(width: w, height: span.height)
              .offset(x: b.left ? 0 : g.size.width - w, y: span.y)
          }
          .accessibilityHidden(true)
          .allowsHitTesting(false)
          realisticBody(p: p, size: CGSize(width: g.size.width - TDeviceFrameRealistic.buttonOut * 2 * p, height: g.size.height))
            .padding(.horizontal, TDeviceFrameRealistic.buttonOut * p)
        }
      }
    }
  }

  private func realisticBody(p: CGFloat, size: CGSize) -> some View {
    let r = TDeviceFrameRealistic.self
    let shadow = ts.elevation[2]
    let metalShape = RoundedRectangle(cornerRadius: (r.screenRadius + r.rim) * p)
    let screen = RoundedRectangle(cornerRadius: r.screenRadius * p)
    let axis = TDeviceFrameRealistic.diagonal135(size)
    return realisticScreen(p: p)
      .clipShape(screen)
      .padding((r.rim - r.metal) * p)
      .background(TenseigoComponent.DeviceFrame.bezel, in: RoundedRectangle(cornerRadius: (r.screenRadius + r.rim - r.metal) * p))
      .padding(r.metal * p)
      // 그림자는 몸체 도형에만 — 굴러가는 화면까지 다시 합성하지 않게
      .background {
        metalShape
          .fill(LinearGradient(colors: [TenseigoComponent.DeviceFrame.metalHighlight, TenseigoComponent.DeviceFrame.metal, TenseigoComponent.DeviceFrame.metalHighlight], startPoint: axis.start, endPoint: axis.end))
          .shadow(color: .black.opacity(shadow.opacity), radius: shadow.blur / 2, y: shadow.y)
      }
      .overlay(metalShape.strokeBorder(TenseigoComponent.DeviceFrame.metalHighlight, lineWidth: 1).accessibilityHidden(true).allowsHitTesting(false))
  }

  /// 화면 — 상태 줄 · 카메라 자리 · 홈 표시는 장식으로 내용 위에 얹고, 글자색은 화면 모드를 따른다
  private func realisticScreen(p: CGFloat) -> some View {
    let r = TDeviceFrameRealistic.self
    let font = Font(TenseigoTextMetrics.font(family: .sans, size: r.statusFont * p, weight: Font.Weight.semibold.tenseigoValue) as CTFont)
    let top = safeArea ? r.statusBar * p : 0
    let bottom = safeArea ? r.homeArea * p : 0
    return Group {
      if scroll == .frame {
        // 여백을 굴림 칸 안쪽에 — 웹처럼 내용이 상태 줄 · 카메라 자리 밑을 지나간다
        ScrollView {
          content.frame(maxWidth: .infinity)
            .padding(.top, top)
            .padding(.bottom, bottom)
        }
        .scrollIndicators(.hidden)
      } else {
        content.frame(maxWidth: .infinity, maxHeight: .infinity)
          .padding(.top, top)
          .padding(.bottom, bottom)
      }
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    .background(ts.colors.bg)
    .overlay(alignment: .top) {
      HStack {
        Text(TDeviceFrameRealistic.time).font(font)
        Spacer(minLength: 0)
        HStack(spacing: r.glyphGap * p) {
          StatusGlyph(icon: .signal, side: r.glyph * p)
          StatusGlyph(icon: .wifi, side: r.glyph * p)
          StatusGlyph(icon: .batteryFull, side: r.battery * p)
        }
      }
      .foregroundStyle(ts.colors.text)
      .padding(.horizontal, r.statusInset * p)
      .frame(height: r.statusBar * p)
      .accessibilityHidden(true)
      .allowsHitTesting(false)
    }
    .overlay(alignment: .top) {
      Capsule().fill(TenseigoComponent.DeviceFrame.bezel)
        .frame(width: r.islandW * p, height: r.islandH * p)
        .padding(.top, r.islandTop * p)
        .accessibilityHidden(true)
        .allowsHitTesting(false)
    }
    .overlay(alignment: .bottom) {
      Capsule().fill(ts.colors.text)
        .frame(width: r.homeW * p, height: r.homeH * p)
        .padding(.bottom, r.homeBottom * p)
        .accessibilityHidden(true)
        .allowsHitTesting(false)
    }
  }

  private var browser: some View {
    let shadow = ts.elevation[1]
    let frame = RoundedRectangle(cornerRadius: TenseigoRadius.lg)
    return VStack(spacing: 0) {
      // 주소 줄 — 장식
      HStack(spacing: TenseigoSpace.s3) {
        HStack(spacing: TenseigoSpace.s1) {
          ForEach(0..<3, id: \.self) { _ in Circle().fill(ts.colors.borderStrong).frame(width: TenseigoSpace.s2, height: TenseigoSpace.s2) }
        }
        Text(url ?? "")
          .tenseigoText(ts.type.caption)
          .foregroundStyle(ts.colors.textMuted)
          .lineLimit(1)
          .padding(.horizontal, TenseigoSpace.s3)
          .padding(.vertical, TenseigoSpace.s1)
          .frame(maxWidth: .infinity, alignment: .leading)
          .background(ts.colors.surface2, in: Capsule())
      }
      .padding(.horizontal, TenseigoSpace.s3)
      .padding(.vertical, TenseigoSpace.s2)
      .overlay(alignment: .bottom) { Rectangle().fill(ts.colors.border).frame(height: 1) }
      .accessibilityHidden(true)
      Group {
        if let height {
          ScrollView([.vertical, .horizontal]) { content }.frame(height: height)
        } else {
          content
        }
      }
      .frame(maxWidth: .infinity, alignment: .topLeading)
      .background(ts.colors.bg)
    }
    .background(ts.colors.surfaceRaised)
    .clipShape(frame)
    .overlay(frame.strokeBorder(ts.colors.borderStrong, lineWidth: 1))
    .shadow(color: .black.opacity(shadow.opacity), radius: shadow.blur / 2, y: shadow.y)
    .frame(maxWidth: TDeviceFrameSize.browserWidth(size))
  }
}

/// 휴대폰 모양 — default 는 토큰 면과 선의 단순한 틀, realistic 은 요즘 대표 휴대폰 비율의 실물 모양(phone sm · md 만, lg · browser 는 기본)
public enum TDeviceFrameVariant: Sendable, CaseIterable {
  case `default`, realistic
}

/// 실물 모양 치수 — 요즘 대표 휴대폰(화면 402 × 874pt)의 pt. 화면 둘레 16 = 금속 테 4 + 검은 테 12, 모서리는 공식 수치가 없어 화면 55
// hako-debt: 치수가 토큰이 아니라 이 표에 있다(웹 DeviceFrame 의 R 과 같은 값). 다른 플랫폼에서도 쓰이면 deviceFrame.* 크기 토큰으로 옮긴다
// hako-debt: 카메라 자리 폭 82pt 는 제조사가 치수를 내지 않아 출시 전 유출값을 쓴다(웹과 같음) — 공식 치수표나 실측으로 확인되면 고친다
enum TDeviceFrameRealistic {
  static let screenW: CGFloat = 402 // tokens-only: 실물 모양 화면 폭 pt(웹 R.screenW)
  static let screenH: CGFloat = 874 // tokens-only: 실물 모양 화면 높이 pt(웹 R.screenH)
  static let rim: CGFloat = 16 // tokens-only: 화면 둘레 pt(웹 R.rim)
  static let metal: CGFloat = 4 // tokens-only: 금속 테 pt(웹 R.metal)
  static let screenRadius: CGFloat = 55 // tokens-only: 화면 모서리 pt(웹 R.screenRadius)
  static let buttonOut: CGFloat = 3 // tokens-only: 옆 버튼이 몸체 밖으로 나온 pt(웹 R.buttonOut)
  static let statusBar: CGFloat = 54 // tokens-only: 상태 줄 높이 pt(웹 R.statusBar)
  static let homeArea: CGFloat = 34 // tokens-only: 홈 표시 자리 pt(웹 R.homeArea)
  static let islandTop: CGFloat = 11 // tokens-only: 카메라 자리 위 pt(웹 R.island.top)
  static let islandW: CGFloat = 82 // tokens-only: 카메라 자리 폭 pt(웹 R.island.w)
  static let islandH: CGFloat = 36 // tokens-only: 카메라 자리 높이 pt(웹 R.island.h)
  static let homeBottom: CGFloat = 8 // tokens-only: 홈 표시 아래 pt(웹 R.home.bottom)
  static let homeW: CGFloat = 134 // tokens-only: 홈 표시 폭 pt(웹 R.home.w)
  static let homeH: CGFloat = 5 // tokens-only: 홈 표시 높이 pt(웹 R.home.h)
  static let statusInset: CGFloat = 34 // tokens-only: 상태 줄 좌우 pt(웹 상태 줄 paddingInline)
  static let statusFont: CGFloat = 17 // tokens-only: 상태 줄 시각 글자 pt(웹 상태 줄 fontSize)
  static let glyph: CGFloat = 18 // tokens-only: 신호 · 와이파이 그림 pt(웹 glyph)
  static let battery: CGFloat = 24 // tokens-only: 배터리 그림 pt(웹 BatteryFull)
  static let glyphGap: CGFloat = 6 // tokens-only: 상태 줄 그림 사이 pt(웹 gap)
  /// 언어와 상관없이 같은 장식 숫자라 문구 사전에 두지 않는다(웹과 같음)
  static let time = "9:41"
  /// 옆 버튼 — 왼쪽 동작 · 소리 크게 · 작게, 오른쪽 전원 · 카메라. 몸체 위에서부터 · 길이(pt)
  static let buttons: [(left: Bool, top: CGFloat, length: CGFloat)] = [
    (true, 150, 52), // tokens-only: 옆 버튼 자리 pt(웹 R.buttons)
    (true, 230, 92), // tokens-only: 옆 버튼 자리 pt(웹 R.buttons)
    (true, 340, 92), // tokens-only: 옆 버튼 자리 pt(웹 R.buttons)
    (false, 250, 132), // tokens-only: 옆 버튼 자리 pt(웹 R.buttons)
    (false, 560, 60), // tokens-only: 옆 버튼 자리 pt(웹 R.buttons)
  ]

  /// 옆 버튼까지 넣은 전체 폭(440) · 몸체 높이(906) — pt 단위
  static var outerW: CGFloat { screenW + rim * 2 + buttonOut * 2 }
  static var bodyH: CGFloat { screenH + rim * 2 }

  /// 실물 모양은 phone sm · md 만 — 태블릿(lg) · 브라우저는 기본 모양으로 그린다
  nonisolated static func applies(device: TDeviceFrameDevice, variant: TDeviceFrameVariant, size: TDeviceFrameSize) -> Bool {
    device == .phone && variant == .realistic && size != .lg
  }

  /// CSS linear-gradient(135deg) 의 시작 · 끝 — 대각선이 아니라 45° 축이라 몸체 비율에서 낸다
  nonisolated static func diagonal135(_ size: CGSize) -> (start: UnitPoint, end: UnitPoint) {
    guard size.width > 0, size.height > 0 else { return (.topLeading, .bottomTrailing) }
    let x = 0.5 - (size.width + size.height) / (4 * size.width)
    let y = 0.5 - (size.width + size.height) / (4 * size.height)
    return (UnitPoint(x: x, y: y), UnitPoint(x: 1 - x, y: 1 - y))
  }

  /// 옆 버튼의 세로 자리 — 몸체 높이의 비율이라 height 로 화면이 짧아져도 몸체 밖으로 나가지 않는다
  nonisolated static func buttonSpan(top: CGFloat, length: CGFloat, bodyHeight: CGFloat) -> (y: CGFloat, height: CGFloat) {
    (bodyHeight * top / bodyH, bodyHeight * length / bodyH)
  }

  /// 화면 폭이 size 의 폭이 되는 전체 폭
  nonisolated static func outerWidth(screen: CGFloat) -> CGFloat { screen * outerW / screenW }

  /// 받은 폭(최대 maxWidth)에서 1pt = 폭 ÷ 440 — 높이는 화면(주면 그 높이, 없으면 874pt) + 위아래 둘레
  nonisolated static func size(proposed: CGFloat?, maxWidth: CGFloat, screenHeight: CGFloat?) -> CGSize {
    let width = Swift.min(proposed ?? maxWidth, maxWidth)
    let p = width / outerW
    return CGSize(width: width, height: (screenHeight ?? screenH * p) + rim * 2 * p)
  }
}

/// 실물 모양의 크기 — 폭이 정해져야 1pt 가 정해지므로 폭에서 높이를 낸다(aspectRatio 로는 height 를 준 경우를 못 맞춘다)
private struct RealisticPhoneLayout: Layout {
  let maxWidth: CGFloat
  let screenHeight: CGFloat?

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    TDeviceFrameRealistic.size(proposed: proposal.width, maxWidth: maxWidth, screenHeight: screenHeight)
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    subviews.first?.place(at: bounds.origin, proposal: ProposedViewSize(bounds.size))
  }
}

/// 상태 줄 그림 — 아이콘은 16 · 20 · 24 만 있어 24 로 그려 비율만큼 줄인다
private struct StatusGlyph: View {
  let icon: TIcon.Name
  let side: CGFloat

  var body: some View {
    TIcon(icon, size: .lg)
      .scaleEffect(side / TenseigoIcon.sizeLg)
      .frame(width: side, height: side)
  }
}

/// 휴대폰(lg 는 태블릿) · 브라우저 창
public enum TDeviceFrameDevice: Sendable, CaseIterable {
  case phone, browser
}

/// phone 320 · 390 · 768, browser 최대 640 · 768 · 1024
public enum TDeviceFrameSize: Sendable, CaseIterable {
  case sm, md, lg

  // hako-debt: 기기 틀 크기 토큰이 없어 웹처럼 DESIGN.md 6장의 점검 폭(320 · 390)과 화면 비율(320 × 568)을 그대로 쓴다. 다른 앱에도 쓰이면 deviceFrame.* 토큰으로
  static let phoneSm: CGFloat = 320 // tokens-only: DESIGN.md 6장 점검 폭(웹 DeviceFrame 과 같음)
  static let phoneMd: CGFloat = 390 // tokens-only: DESIGN.md 6장 디자인 기준 폭(웹 DeviceFrame 과 같음)
  static let phoneAspect: CGFloat = 320.0 / 568 // tokens-only: 점검 화면 비율 320 × 568(웹 DeviceFrame 과 같음)

  /// 휴대폰 화면 폭과 비율 — 태블릿은 화면 너비 토큰 md × lg(768 × 1024)
  nonisolated static func phone(_ size: TDeviceFrameSize) -> (width: CGFloat, aspect: CGFloat) {
    switch size {
    case .sm: (phoneSm, phoneAspect)
    case .md: (phoneMd, phoneAspect)
    case .lg: (TenseigoBreakpoint.md, TenseigoBreakpoint.md / TenseigoBreakpoint.lg)
    }
  }

  nonisolated static func browserWidth(_ size: TDeviceFrameSize) -> CGFloat {
    switch size {
    case .sm: TenseigoBreakpoint.sm
    case .md: TenseigoBreakpoint.md
    case .lg: TenseigoBreakpoint.lg
    }
  }

  /// 안전 영역 흉내 — 위 32 · 아래 24
  nonisolated static func safeInsets(_ on: Bool) -> (top: CGFloat, bottom: CGFloat) {
    on ? (TenseigoSpace.s8, TenseigoSpace.s6) : (0, 0)
  }
}

/// frame: 화면 안쪽이 굴러감 · none: 굴리지 않고 내용이 남은 높이를 다 쓰며 스스로 굴러감
public enum TDeviceFrameScroll: Sendable, CaseIterable {
  case frame, none
}
