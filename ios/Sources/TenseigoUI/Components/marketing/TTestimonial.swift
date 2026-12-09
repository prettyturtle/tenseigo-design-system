import SwiftUI

/// 사용 후기 카드 — 인용 · 사람(한 글자 얼굴 · 이름 · 한 줄) · 귀퉁이 장식 도장. 움직임 없음.
/// 도장은 장식이라 읽지 않는다. 읽기는 인용 + 이름.
public struct TTestimonial: View {
  private let quote: String
  private let name: String
  private let meta: String?
  private let avatar: String?
  private let stamp: TStampDefinition?
  @Environment(\.tenseigo) private var ts

  /// `stamp` 는 오른쪽 위 장식 도장(다 찍힌 모양)
  public init(quote: String, name: String, meta: String? = nil, avatar: String? = nil, stamp: TStampDefinition? = nil) {
    self.quote = quote
    self.name = name
    self.meta = meta
    self.avatar = avatar
    self.stamp = stamp
  }

  public var body: some View {
    let shape = RoundedRectangle(cornerRadius: TenseigoRadius.xl)
    VStack(alignment: .leading, spacing: 0) {
      Text("“\(quote)”").tenseigoText(ts.type.body).foregroundStyle(ts.colors.text)
        .padding(.trailing, stamp == nil ? 0 : TenseigoSpace.s12)
      Spacer(minLength: TenseigoSpace.s6)
      HStack(spacing: TenseigoSpace.s3) {
        if let avatar { TAvatar(name: name, initials: avatar, decorative: true) }
        VStack(alignment: .leading, spacing: 0) {
          Text(name).tenseigoText(ts.type.label).foregroundStyle(ts.colors.text)
          if let meta { Text(meta).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted) }
        }
      }
    }
    .padding(TenseigoSpace.s6)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    .background(ts.colors.surface, in: shape)
    .overlay(shape.strokeBorder(ts.colors.border, lineWidth: 1))
    .overlay(alignment: .topTrailing) {
      if let stamp {
        // 웹 Stamp size 52
        TStamp(stamp: stamp, size: TenseigoSpace.s12 + TenseigoSpace.s1, animate: false, decorative: true).padding(TenseigoSpace.s4)
      }
    }
    .accessibilityElement(children: .combine)
  }
}
