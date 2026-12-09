import CoreGraphics
import ImageIO
import Testing
import UIKit
@testable import TenseigoUI

// 기대값은 웹 ImageCropper · SignaturePad · PhotoAttach 도우미가 같은 입력에서 내는 값이다(Node 에서 돌려 얻음)
@Suite struct ImageCropper {
  typealias C = TImageCropper
  let img = C.Size2(width: 4000, height: 3000)
  let frame = C.Size2(width: 300, height: 300)

  func near(_ a: C.Crop, _ x: Double, _ y: Double, _ zoom: Double, _ r: Int) -> Bool {
    abs(a.x - x) < 1e-9 && abs(a.y - y) < 1e-9 && abs(a.zoom - zoom) < 1e-9 && a.rotation == r
  }

  @Test func scaleCoversTheFrame() {
    let a = C.scale(img, frame, zoom: 1, rotation: 0), b = C.scale(img, frame, zoom: 2, rotation: 90)
    #expect(abs(a.scale - 0.1) < 1e-12 && abs(a.width - 400) < 1e-9 && abs(a.height - 300) < 1e-9)
    #expect(abs(b.scale - 0.2) < 1e-12 && abs(b.width - 600) < 1e-9 && abs(b.height - 800) < 1e-9)
  }

  @Test func clampAndPanLikeTheWeb() {
    #expect(near(C.clamp(.init(x: 0.05, y: 0.5, zoom: 1, rotation: 0), image: img, frame: frame), 0.375, 0.5, 1, 0))
    #expect(near(C.clamp(.init(x: 0.9, y: 0.1, zoom: 5, rotation: 90), image: img, frame: frame), 0.875, 0.16666666666666663, 3, 90))
    #expect(near(C.clamp(.init(x: 0.5, y: 0.5, zoom: 0.5, rotation: 180), image: img, frame: frame), 0.5, 0.5, 1, 180))
    #expect(near(C.pan(.init(x: 0.5, y: 0.5, zoom: 2, rotation: 0), dx: 30, dy: -20, image: img, frame: frame), 0.4625, 0.5333333333333333, 2, 0))
    #expect(near(C.pan(.init(x: 0.5, y: 0.5, zoom: 2, rotation: 90), dx: 30, dy: -20, image: img, frame: frame), 0.525, 0.55, 2, 90))
    #expect(near(C.pan(.init(x: 0.5, y: 0.5, zoom: 1, rotation: 270), dx: 1000, dy: 0, image: img, frame: frame), 0.5, 0.5, 1, 270))
  }

  @Test func rectInSourcePixelsLikeTheWeb() {
    #expect(C.rect(.init(), image: img, aspect: 1) == .init(x: 500, y: 0, width: 3000, height: 3000, rotation: 0))
    #expect(C.rect(.init(x: 0.4, y: 0.6, zoom: 2, rotation: 90), image: img, aspect: 16 / 9) == .init(x: 1178.125, y: 1050, width: 843.75, height: 1500, rotation: 90))
    #expect(C.rect(.init(x: 0.7, y: 0.3, zoom: 1.5, rotation: 270), image: img, aspect: 1) == .init(x: 1800, y: -100, width: 2000, height: 2000, rotation: 270))
  }

  @Test func rotationWrapsIntoRange() {
    #expect(C.Crop(rotation: -90).rotation == 270 && C.Crop(rotation: 360).rotation == 0)
  }
}

@Suite struct SignaturePad {
  @Test func inkAndPointsLikeTheWeb() {
    #expect([0, 0.5, 1, 2].map { TSignaturePad.inkWidth($0) } == [1.5, 2.5, 3.5, 3.5])
    #expect(TSignaturePad.point(CGPoint(x: 100, y: -10), in: CGSize(width: 200, height: 100)) == .init(x: 0.5, y: 0, p: 0.5))
  }

  @Test func emptinessFollowsTheMode() {
    #expect(TSignaturePad.Value().isEmpty)
    #expect(!TSignaturePad.Value(strokes: [[.init(x: 0.1, y: 0.1)]]).isEmpty)
    #expect(TSignaturePad.Value(mode: .type, strokes: [[.init(x: 0.1, y: 0.1)]], typed: "  ").isEmpty)
  }
}

@Suite struct PhotoAttach {
  @Test func takeOnlyTheRoomLeft() {
    let a = TPhotoAttach.takeWithin([1, 2, 3], have: 8, max: 10)
    #expect(a.take == [1, 2] && a.over == 1)
    let b = TPhotoAttach.takeWithin([1], have: 10, max: 10)
    #expect(b.take.isEmpty && b.over == 1)
  }
}

@Suite struct ImageCropperFixes {
  typealias C = TImageCropper
  let frame = C.Size2(width: 300, height: 300)

  /// 끌기 · 확대는 시작 자리 하나를 기준으로 — 확대 먼저, 새 확대로 옮긴다(서로 덮어쓰지 않는다)
  @Test func dragAndZoomShareOneStart() {
    let img = C.Size2(width: 4000, height: 3000)
    let start = C.Crop(x: 0.5, y: 0.5, zoom: 1)
    let both = C.gestured(start, translation: CGSize(width: 30, height: -20), magnification: 2, image: img, frame: frame)
    let byHand = C.pan(C.clamp(C.Crop(x: 0.5, y: 0.5, zoom: 2), image: img, frame: frame), dx: 30, dy: -20, image: img, frame: frame)
    #expect(both == byHand)
    #expect(both.zoom == 2)
    // 손가락이 움직이지 않으면 그대로
    #expect(C.gestured(start, translation: .zero, magnification: 1, image: img, frame: frame) == C.clamp(start, image: img, frame: frame))
  }

  /// 쌓은 돌림 수를 0 · 90 · 180 · 270 으로 — 앱이 바꾼 rotation 과 맞추는 기준
  @Test func turnsWrapIntoRotation() {
    #expect([0, 1, 2, 3, 4, -1, -2, 5].map(C.wrapped) == [0, 90, 180, 270, 0, 270, 180, 90])
  }

  /// 자를 칸은 픽셀 단위 — 배율 3 그림은 포인트의 세 배
  @Test func rectIsInPixelsForScaledImages() throws {
    let format = UIGraphicsImageRendererFormat()
    format.scale = 3
    let image = UIGraphicsImageRenderer(size: CGSize(width: 100, height: 50), format: format).image { ctx in
      UIColor.red.setFill()
      ctx.fill(CGRect(x: 0, y: 0, width: 100, height: 50))
    }
    let src = C.sourceSize(image)
    #expect(src == C.Size2(width: 300, height: 150))
    let rect = C.rect(.init(), image: src, aspect: 1)
    #expect(rect == .init(x: 75, y: 0, width: 150, height: 150, rotation: 0))
    let png = try #require(C.render(image, rect: rect))
    let out = try #require(UIImage(data: png))
    #expect(out.size.width * out.scale == 150 && out.size.height * out.scale == 150)
    // 돌리면 가로 · 세로가 바뀐다
    let wide = C.rect(.init(rotation: 90), image: src, aspect: 2)
    let turnedPNG = try #require(C.render(image, rect: wide))
    let turned = try #require(UIImage(data: turnedPNG))
    #expect(turned.size.width == wide.height.rounded() && turned.size.height == wide.width.rounded())
  }
}

@Suite struct PhotoFileSafety {
  /// 위치 정보가 든 JPEG 를 만든다
  func jpegWithGPS() throws -> Data {
    let image = UIGraphicsImageRenderer(size: CGSize(width: 40, height: 30)).image { ctx in
      UIColor.blue.setFill()
      ctx.fill(CGRect(x: 0, y: 0, width: 40, height: 30))
    }
    let cg = try #require(image.cgImage)
    let out = NSMutableData()
    let dst = try #require(CGImageDestinationCreateWithData(out, "public.jpeg" as CFString, 1, nil))
    let gps: [CFString: Any] = [kCGImagePropertyGPSLatitude: 37.56, kCGImagePropertyGPSLatitudeRef: "N", kCGImagePropertyGPSLongitude: 126.97, kCGImagePropertyGPSLongitudeRef: "E"]
    CGImageDestinationAddImage(dst, cg, [kCGImagePropertyGPSDictionary: gps] as CFDictionary)
    #expect(CGImageDestinationFinalize(dst))
    return out as Data
  }

  /// 고른 사진의 위치 정보를 빼고 넘긴다 — keepsLocation 이면 그대로
  @Test func locationIsStripped() throws {
    let raw = try jpegWithGPS()
    #expect(PhotoFile.hasLocation(raw))
    let ready = try #require(PhotoFile.prepare(raw, keepsLocation: false, thumbnailPixels: 20))
    #expect(!PhotoFile.hasLocation(ready.data))
    let kept = try #require(PhotoFile.prepare(raw, keepsLocation: true, thumbnailPixels: 20))
    #expect(PhotoFile.hasLocation(kept.data))
  }

  /// 칸에는 작은 그림만 — 긴 변이 칸 크기
  @Test func thumbnailIsSmall() throws {
    let ready = try #require(PhotoFile.prepare(try jpegWithGPS(), keepsLocation: false, thumbnailPixels: 20))
    #expect(Swift.max(ready.thumbnail.size.width, ready.thumbnail.size.height) * ready.thumbnail.scale <= 20)
  }

  /// 너무 큰 파일 · 그림 · 그림이 아닌 것은 받지 않는다
  @Test func oversizedOrBrokenFilesAreRejected() {
    #expect(!PhotoFile.accepts(bytes: PhotoFile.maxBytes + 1, pixels: 100))
    #expect(!PhotoFile.accepts(bytes: 10, pixels: PhotoFile.maxPixels + 1))
    #expect(!PhotoFile.accepts(bytes: 10, pixels: nil))
    #expect(PhotoFile.accepts(bytes: 10, pixels: 100))
    #expect(PhotoFile.prepare(Data("not an image".utf8), keepsLocation: false, thumbnailPixels: 20) == nil)
  }
}

@Suite struct SignaturePadStrokes {
  /// 새 끌기의 첫 점은 새 획 — 취소된 끌기의 남은 획에 이어 붙지 않는다
  @Test func newDragStartsANewStroke() {
    let a = TSignaturePad.Point(x: 0.1, y: 0.1), b = TSignaturePad.Point(x: 0.2, y: 0.2), c = TSignaturePad.Point(x: 0.9, y: 0.9)
    #expect(TSignaturePad.extend(nil, with: a, starting: true) == [a])
    #expect(TSignaturePad.extend([a], with: b, starting: false) == [a, b])
    // 앞 끌기가 취소돼 [a, b] 가 남아 있어도 새 끌기는 c 부터
    #expect(TSignaturePad.extend([a, b], with: c, starting: true) == [c])
  }
}

@Suite struct PhotoAttachHelp {
  /// 읽지 못한 사진 · 넘친 사진은 도움말 줄에 알린다 — 없으면 부르는 쪽 도움말
  @Test func helpLineReportsFailuresAndOverflow() {
    let ui = TenseigoMessages.builtin(.ko).ui
    #expect(TPhotoAttach.helpText(help: "도움말", overflow: false, failed: 0, max: 5, ui: ui) == "도움말")
    #expect(TPhotoAttach.helpText(help: "도움말", overflow: false, failed: 2, max: 5, ui: ui) == "사진 2장을 불러오지 못했어요")
    #expect(TPhotoAttach.helpText(help: nil, overflow: true, failed: 1, max: 5, ui: ui) == "사진은 5장까지 올릴 수 있어요 사진 1장을 불러오지 못했어요")
  }
}
