import SwiftUI

/// 로고 칸(시안 C) — primary 바탕의 둥근 칸에 굵은 글자 한 자, 오른쪽 아래 모서리로 계절 포인트 색 점이 비어져 나와 칸에 잘린다.
/// 모양은 이 디자인 시스템을 쓰는 모든 앱이 같고 한 글자(`mark`)만 앱마다 다르다. 꾸밈이라 읽지 않는다.
public struct TBrandMark: View {
  private let mark: String
  private let size: TBrand.Size
  @Environment(\.tenseigo) private var ts

  public init(mark: String = TBrand.defaultMark, size: TBrand.Size = .md) {
    self.mark = mark
    self.size = size
  }

  public var body: some View {
    let side = TBrand.markSide(size)
    Text(mark)
      // 로고 칸 글자는 일본어 글꼴 — 가나 · 한자 · 영문 대문자는 이 글꼴이 그린다(DESIGN.md 3장 「로고 표식」)
      .tenseigoText(size == .sm ? ts.type.caption : ts.type.label, family: .jp, weight: .bold)
      .foregroundStyle(ts.colors.onPrimary)
      .frame(width: side, height: side)
      .background(ts.colors.primary)
      .overlay(alignment: .bottomTrailing) {
        Circle().fill(ts.colors.accent)
          .frame(width: TenseigoComponent.Brand.dot, height: TenseigoComponent.Brand.dot)
          .offset(x: -TenseigoComponent.Brand.dotOffset, y: -TenseigoComponent.Brand.dotOffset)
      }
      .clipShape(RoundedRectangle(cornerRadius: TenseigoRadius.sm))
      .accessibilityHidden(true)
  }
}

/// 로고 칸 + 이름 한 덩어리 — 앱 · 백오피스 머리(sm), 사이트 · 문서 사이트 머리 · 바닥(md)이 모두 이것을 그린다.
/// 누르면 홈으로 가게 하려면 부르는 쪽이 링크로 감싼다(링크 이름은 링크가 정한다).
public struct TBrand: View {
  /// md: 로고 칸 28 · 이름 headline · sm: 로고 칸 24 · 이름 body 굵게
  public enum Size: Sendable, CaseIterable {
    case sm, md
  }

  /// 이름 글자 — 보임 · 숨김(읽기만) · 좁은 칸에서만 숨김
  public enum Wordmark: Sendable, CaseIterable {
    case visible, hidden, responsive
  }

  /// 이 디자인 시스템 앱의 이름 · 로고 칸 한 글자 — 다른 앱은 자기 것을 넘긴다
  nonisolated public static let defaultBrand = "Tenseigo"
  nonisolated public static let defaultMark = "転"

  private let brand: String
  private let mark: String
  private let size: Size
  private let wordmark: Wordmark
  private let suffix: String?
  @Environment(\.tenseigo) private var ts

  public init(brand: String = TBrand.defaultBrand, mark: String = TBrand.defaultMark, size: Size = .md, wordmark: Wordmark = .visible, suffix: String? = nil) {
    self.brand = brand
    self.mark = mark
    self.size = size
    self.wordmark = wordmark
    self.suffix = suffix
  }

  /// 로고 칸 한 변 — brand.mark.sm · md
  nonisolated static func markSide(_ size: Size) -> CGFloat {
    size == .sm ? TenseigoComponent.Brand.markSm : TenseigoComponent.Brand.markMd
  }

  public var body: some View {
    // 이름 · 뒤 글은 줄 수를 정하지 않는다 — 큰 글자에서 말줄임 대신 줄이 늘어난다(계약 largeText, 웹도 줄바꿈)
    let name = Text(brand)
      .tenseigoText(size == .sm ? ts.type.body : ts.type.headline, weight: size == .sm ? .bold : nil)
      .foregroundStyle(ts.colors.text)
    let full = HStack(spacing: TenseigoSpace.s2) {
      TBrandMark(mark: mark, size: size)
      if wordmark != .hidden { name }
      if let suffix {
        Text(suffix).tenseigoText(ts.type.caption, weight: .medium).foregroundStyle(ts.colors.textMuted)
      }
    }
    Group {
      if wordmark == .responsive {
        // 좁은 칸에서는 로고 칸만 — 이름은 감싼 링크가 읽어 준다
        ViewThatFits(in: .horizontal) {
          full
          TBrandMark(mark: mark, size: size)
        }
      } else {
        full
      }
    }
    .accessibilityElement(children: .ignore)
    .accessibilityLabel([brand, suffix].compactMap(\.self).joined(separator: " "))
  }
}
