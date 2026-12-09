import SwiftUI

/// 카카오 · 구글 로그인 버튼. 색 · 로고는 각 회사 버튼 지침의 값(TenseigoComponent.SocialButton)이라 바꿀 수 없고 어두운 화면에서도 그대로다.
/// 모서리는 카카오 지침의 12(radius.md)에 구글도 맞춘다. 누름 · 로딩 · 꺼짐(`.disabled`)은 TButton 과 같다.
/// 글은 회사 지침이 허용한 문구만 넘긴다(카카오 「카카오 로그인」 · 「로그인」, 구글 「Google 계정으로 로그인」 · 「Google 계정으로 계속」).
/// 주의: 구글 G 로고는 공식 자산이 저장소에 들어오기 전까지 그리지 않는다(글만) — 구글 버튼 지침은 로고를 요구하므로 출시 화면에 쓰기 전에 확인한다.
public struct TSocialButton: View {
  public enum Provider: Sendable, CaseIterable {
    case kakao, google
  }

  /// 높이 40 · 52(최소값)
  public enum Size: Sendable, CaseIterable {
    case md, lg
  }

  private let title: String
  private let provider: Provider
  private let size: Size
  private let loading: Bool
  private let block: Bool
  private let action: () -> Void

  public init(_ title: String, provider: Provider, size: Size = .lg, loading: Bool = false, block: Bool = false, action: @escaping () -> Void) {
    self.title = title
    self.provider = provider
    self.size = size
    self.loading = loading
    self.block = block
    self.action = action
  }

  /// 회사 지침의 바탕 · 글자 · 안쪽 선 — 모드와 상관없는 고정 값
  nonisolated static func colors(_ provider: Provider) -> (bg: Color, fg: Color, border: Color?) {
    switch provider {
    case .kakao: (TenseigoComponent.SocialButton.kakaoBg, TenseigoComponent.SocialButton.kakaoFg, nil)
    case .google: (TenseigoComponent.SocialButton.googleBg, TenseigoComponent.SocialButton.googleFg, TenseigoComponent.SocialButton.googleBorder)
    }
  }

  /// 높이 · 여백은 TButton 의 md · lg, 모서리는 늘 radius.md, 글자는 500
  nonisolated static func metrics(_ size: Size, type: TenseigoTypeScale) -> TButton.Metrics {
    switch size {
    case .md: TButton.Metrics(height: TenseigoComponent.Button.heightMd, paddingX: TenseigoSpace.s4, radius: TenseigoRadius.md, text: type.label, weight: .medium)
    case .lg: TButton.Metrics(height: TenseigoComponent.Button.heightLg, paddingX: TenseigoSpace.s6, radius: TenseigoRadius.md, text: type.body, weight: .medium)
    }
  }

  public var body: some View {
    Button(action: action) {
      HStack(spacing: TenseigoSpace.s2) {
        logo
        Text(title)
      }
    }
    .buttonStyle(SocialStyle(provider: provider, size: size, loading: loading, block: block))
  }

  @ViewBuilder private var logo: some View {
    switch provider {
    case .kakao:
      KakaoSymbol()
        .fill(TenseigoComponent.SocialButton.kakaoSymbol)
        .frame(width: TenseigoIcon.sizeMd, height: TenseigoIcon.sizeMd)
        .accessibilityHidden(true)
    case .google:
      // hako-debt: 구글 G 공식 그림(signin-assets 의 PNG · PDF)이 저장소에 없어 로고 없이 글만 그린다. 공식 자산을 Resources 에 넣으면 Image 로 그 자리에
      EmptyView()
    }
  }
}

private struct SocialStyle: PrimitiveButtonStyle {
  let provider: TSocialButton.Provider
  let size: TSocialButton.Size
  let loading: Bool
  let block: Bool

  func makeBody(configuration: Configuration) -> some View {
    let (provider, size) = (provider, size)
    return ButtonShell(configuration: configuration, loading: loading, block: block) { ts in
      let c = TSocialButton.colors(provider)
      return ButtonLook(bg: c.bg, fg: c.fg, border: c.border, metrics: TSocialButton.metrics(size, type: ts.type))
    }
  }
}

/// 카카오 공식 말풍선 심볼(developers.kakao.com 카카오 로그인 리소스) — 웹 SocialButton 의 SVG 경로를 13 × 15 상자 기준 절대 좌표로 옮겼다. 모양 · 비율은 바꾸지 않는다
struct KakaoSymbol: Shape {
  nonisolated static let box = CGSize(
    width: 13, // tokens-only: 카카오 공식 심볼 SVG 좌표 상자의 너비(브랜드 그림 원본)
    height: 15 // tokens-only: 카카오 공식 심볼 SVG 좌표 상자의 높이(브랜드 그림 원본)
  )

  nonisolated func path(in rect: CGRect) -> Path {
    var p = Path()
    p.move(to: CGPoint(x: 6.501, y: 0.0225))
    p.addCurve(to: CGPoint(x: 0.0225, y: 5.5641), control1: CGPoint(x: 2.9222, y: 0.0225), control2: CGPoint(x: 0.0225, y: 2.5037))
    p.addCurve(to: CGPoint(x: 3.0292, y: 10.2423), control1: CGPoint(x: 0.0225, y: 7.5312), control2: CGPoint(x: 1.2219, y: 9.2596))
    p.addLine(to: CGPoint(x: 2.4181, y: 12.7113))
    p.addCurve(to: CGPoint(x: 2.4619, y: 12.9184), control1: CGPoint(x: 2.3954, y: 12.785), control2: CGPoint(x: 2.4132, y: 12.864))
    p.addCurve(to: CGPoint(x: 2.5931, y: 12.978), control1: CGPoint(x: 2.4975, y: 12.957), control2: CGPoint(x: 2.5461, y: 12.978))
    p.addCurve(to: CGPoint(x: 2.7082, y: 12.9341), control1: CGPoint(x: 2.6337, y: 12.978), control2: CGPoint(x: 2.6742, y: 12.964))
    p.addLine(to: CGPoint(x: 5.334, y: 11.0144))
    p.addCurve(to: CGPoint(x: 6.4994, y: 11.1039), control1: CGPoint(x: 5.7117, y: 11.0723), control2: CGPoint(x: 6.1007, y: 11.1039))
    p.addCurve(to: CGPoint(x: 12.978, y: 5.5623), control1: CGPoint(x: 10.0767, y: 11.1039), control2: CGPoint(x: 12.978, y: 8.6226))
    p.addCurve(to: CGPoint(x: 6.501, y: 0.0225), control1: CGPoint(x: 12.978, y: 2.502), control2: CGPoint(x: 10.0783, y: 0.0225))
    p.closeSubpath()
    // 웹 SVG 처럼 비율을 지켜 상자 가운데에 맞춘다(preserveAspectRatio meet)
    let scale = min(rect.width / Self.box.width, rect.height / Self.box.height)
    let dx = rect.minX + (rect.width - Self.box.width * scale) / 2
    let dy = rect.minY + (rect.height - Self.box.height * scale) / 2
    return p.applying(CGAffineTransform(a: scale, b: 0, c: 0, d: scale, tx: dx, ty: dy))
  }
}
