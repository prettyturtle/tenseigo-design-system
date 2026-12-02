import SwiftUI

/// 미리보기 틀 — 휴대폰(lg 는 태블릿) 또는 주소 줄이 있는 브라우저 창 모양 안에 화면 내용을 넣는다. 실제 기기 · 상표 그림 없이 토큰 면과 선으로만 그린다.
/// 앱 안에서는 쓸 일이 거의 없다(백오피스 미리보기 · 문서용). 화면 모드 · 계절은 안쪽 내용에 `.tenseigo(theme:season:)` 로 건다.
public struct TDeviceFrame<Content: View>: View {
  private let device: TDeviceFrameDevice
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
    url: String? = nil,
    size: TDeviceFrameSize = .md,
    safeArea: Bool = true,
    height: CGFloat? = nil,
    scroll: TDeviceFrameScroll = .frame,
    label: String? = nil,
    @ViewBuilder content: () -> Content
  ) {
    self.device = device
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
      Capsule().fill(ts.colors.borderStrong).frame(width: TenseigoSpace.s16, height: TenseigoSpace.s5).padding(.top, TenseigoSpace.s2).accessibilityHidden(true)
    }
    .overlay(alignment: .bottom) {
      Capsule().fill(ts.colors.textSubtle).frame(width: TenseigoSpace.s16, height: TenseigoSpace.s1).padding(.bottom, TenseigoSpace.s2).accessibilityHidden(true)
    }
    .clipShape(screen)
    .overlay(screen.strokeBorder(ts.colors.border, lineWidth: 1))
    .padding(TenseigoSpace.s2)
    .background(ts.colors.surfaceRaised, in: RoundedRectangle(cornerRadius: TenseigoRadius.xl))
    .overlay(RoundedRectangle(cornerRadius: TenseigoRadius.xl).strokeBorder(ts.colors.borderStrong, lineWidth: 1))
    .shadow(color: .black.opacity(shadow.opacity), radius: shadow.blur / 2, y: shadow.y)
    .frame(maxWidth: spec.width + TenseigoSpace.s4)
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
