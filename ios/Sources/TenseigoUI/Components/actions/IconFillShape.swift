import SwiftUI

/// 아이콘 경로의 속 — TIcon 과 같은 lucide 경로(24 격자)를 크기에 맞춰 늘여 채운다. TIconButton 의 켜짐 채움 · TStreakCounter 의 불꽃이 함께 쓴다
struct IconFillShape: Shape {
  let name: TIcon.Name

  nonisolated func path(in rect: CGRect) -> Path {
    TIconGlyph.of(name).stroke.applying(CGAffineTransform(scaleX: rect.width / 24, y: rect.height / 24))
  }
}
