import SwiftUI
import TenseigoUI
import UIKit

/// ImageCropper — 둥근 틀 · 넓은 틀, 끌기 · 확대 · 돌리기 · 적용
struct ImageCropperPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var round = TImageCropper.Crop()
  @State private var wide = TImageCropper.Crop()
  @State private var result: TImageCropper.Result?
  @State private var sample: UIImage?

  var body: some View {
    CatalogScroll {
      if let sample {
        CatalogSection(title: "프로필 사진", note: "그림을 끌어 옮기고 두 손가락으로 확대합니다. 확대 막대 · 돌리기 · 초기화 버튼으로도 같은 일을 합니다. 「적용」 을 누를 때 그림을 만듭니다.") {
          TImageCropper(image: sample, aspect: 1, shape: .round, crop: $round) { result = $0 }
          if let r = result?.rect {
            TokenLabel(name: "rect", value: "\(Int(r.x)), \(Int(r.y)) · \(Int(r.width))×\(Int(r.height)) · \(r.rotation)°")
          }
        }
        CatalogSection(title: "넓은 틀", note: "틀 비율 16:9 입니다.") {
          TImageCropper(image: sample, aspect: 16 / 9, crop: $wide)
        }
        CatalogSection(title: "비활성", note: "꺼지면 끌기 · 확대 · 버튼이 모두 멈춥니다.") {
          TImageCropper(image: sample, aspect: 16 / 9, crop: .constant(TImageCropper.Crop(zoom: 1.5))).disabled(true)
        }
      }
    }
    .onAppear { if sample == nil { sample = Self.makeSample(ts) } }
  }

  /// 견본 그림 — 토큰 색 띠와 원(사진을 고르지 않아도 자르기를 해 볼 수 있게)
  static func makeSample(_ ts: TenseigoEnvironment) -> UIImage {
    let size = CGSize(width: TenseigoSpace.s16 * 12, height: TenseigoSpace.s16 * 9)
    let colors = [ts.colors.accentSoft, ts.colors.accent, ts.colors.accentStrong, ts.colors.success]
    return UIGraphicsImageRenderer(size: size).image { ctx in
      for (i, c) in colors.enumerated() {
        UIColor(c).setFill()
        ctx.fill(CGRect(x: 0, y: size.height / CGFloat(colors.count) * CGFloat(i), width: size.width, height: size.height / CGFloat(colors.count)))
      }
      UIColor(ts.colors.surface).setFill()
      ctx.cgContext.fillEllipse(in: CGRect(x: size.width / 3, y: size.height / 4, width: size.width / 3, height: size.width / 3))
    }
  }
}
