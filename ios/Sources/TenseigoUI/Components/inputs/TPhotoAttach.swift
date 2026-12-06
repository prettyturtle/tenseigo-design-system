import ImageIO
import PhotosUI
import SwiftUI
import UniformTypeIdentifiers

/// 사진 첨부 칸 — 맨 앞 「사진 추가」 칸(시스템 사진 고르기)과 사진 격자. 사진마다 빼기(×), 첫 사진은 「대표」, 아래에 n/최대.
/// 순서는 사진을 끌어 다른 칸에 놓거나, VoiceOver 로 사진에서 위 · 아래로 쓸어 앞뒤로 옮긴다. 최대를 넘겨 고르면 남은 자리만큼만 받고 알린다.
/// 사진 권한 · 설명 문구(Info.plist)는 앱이 정한다 — 시스템 사진 고르기는 권한 없이도 고른 사진만 넘겨준다.
/// 고른 사진의 위치 정보(GPS)는 빼고 넘긴다(`keepsLocation: true` 면 그대로) — 사진 파일에는 찍은 곳이 들어 있어 그대로 올리면 집 주소가 드러난다.
/// 칸에는 원본 대신 칸 크기만 한 작은 그림을 그리고, 아주 큰 파일 · 그림은 받지 않는다.
public struct TPhotoAttach: View {
  /// 사진 하나 — `data` 는 이번에 고른 파일(올릴 때 쓴다, 위치 정보는 빠져 있다), 이미 올린 사진은 없다. `alt` 가 없으면 「사진 n」 으로 읽는다
  public struct Item: Identifiable, Sendable {
    public let id: String
    public let image: Image
    public let alt: String?
    public let data: Data?

    public init(id: String, image: Image, alt: String? = nil, data: Data? = nil) {
      self.id = id
      self.image = image
      self.alt = alt
      self.data = data
    }
  }

  @Binding private var items: [Item]
  private let label: String
  private let max: Int
  private let cover: Bool
  private let help: String?
  private let reserveHelp: Bool
  private let status: TFieldStatus
  private let hideLabel: Bool
  private let keepsLocation: Bool
  @State private var picked: [PhotosPickerItem] = []
  @State private var overflow = false
  @State private var adds = 0
  /// 고른 사진을 읽는 중 — 그동안 또 고르지 못하게 한다(합칠 때 최대를 넘지 않게)
  @State private var loading = false
  /// 이번에 읽지 못한 사진 수
  @State private var failed = 0
  @Environment(\.displayScale) private var displayScale
  @Environment(\.tenseigo) private var ts
  @Environment(\.isEnabled) private var isEnabled

  /// `max` 는 최대 장수(기본 10), `cover` 는 첫 사진에 「대표」 표시(기본 true). `keepsLocation` 은 위치 정보를 남길 때만(지도에 올리는 사진 등)
  public init(_ label: String, value: Binding<[Item]>, max: Int = 10, cover: Bool = true, help: String? = nil, reserveHelp: Bool = true, status: TFieldStatus = .default, hideLabel: Bool = false, keepsLocation: Bool = false) {
    _items = value
    self.label = label
    self.max = Swift.max(1, max)
    self.cover = cover
    self.help = help
    self.reserveHelp = reserveHelp
    self.status = status
    self.hideLabel = hideLabel
    self.keepsLocation = keepsLocation
  }

  public var body: some View {
    let t = ts.messages.ui
    let room = Swift.max(0, max - items.count)
    let side = TenseigoSize.touch * 2
    TFieldFrame(label, hideLabel: hideLabel, status: status, result: nil, help: Self.helpText(help: help, overflow: overflow, failed: failed, max: max, ui: t), aside: "\(items.count)/\(max)", reserveHelp: reserveHelp, disabled: !isEnabled, describesItself: false, content:
      LazyVGrid(columns: [GridItem(.adaptive(minimum: side), spacing: TenseigoSpace.s2)], alignment: .leading, spacing: TenseigoSpace.s2) {
        PhotosPicker(selection: $picked, maxSelectionCount: Swift.max(1, room), matching: .images) {
          AddTile(text: t.photoAdd, side: side)
        }
        .buttonStyle(TPressStyle(shape: RoundedRectangle(cornerRadius: TenseigoRadius.md)))
        .disabled(room == 0 || loading)
        .opacity(room == 0 ? TenseigoState.disabled : 1)
        .accessibilityLabel(t.photoAdd)
        ForEach(Array(items.enumerated()), id: \.element.id) { i, item in
          tile(item, index: i, side: side)
        }
      }
    )
    .onChange(of: picked) { _, now in
      guard !now.isEmpty else { return }
      Task { await load(now) }
    }
    .tenseigoHaptic(.selection, trigger: adds)
  }

  private func tile(_ item: Item, index i: Int, side: CGFloat) -> some View {
    let t = ts.messages.ui
    let name = item.alt ?? TenseigoMessages.fill(t.photoName, ["n": i + 1])
    let isCover = cover && i == 0
    // 사진(+ 대표 표시)만 한 요소로 — 위 · 아래 쓸기가 순서 바꾸기다. 빼기 버튼은 그 옆 형제 요소
    let photo = item.image
      .resizable()
      .scaledToFill()
      .frame(maxWidth: .infinity)
      .frame(height: side)
      .clipShape(RoundedRectangle(cornerRadius: TenseigoRadius.md))
      .overlay(alignment: .bottomLeading) {
        if isCover {
          TBadge(t.photoCover, tone: .accent).padding(TenseigoSpace.s1)
        }
      }
      .accessibilityElement(children: .ignore)
      .accessibilityLabel(isCover ? "\(name), \(t.photoCover)" : name)
      .accessibilityAddTraits(.isImage)
      .accessibilityHint(TenseigoMessages.fill(t.sortHandle, ["label": name]))
      .accessibilityAdjustableAction { direction in
        let to = direction == .increment ? i + 1 : i - 1
        guard isEnabled, items.indices.contains(to) else { return }
        items = Self.move(items, id: item.id, to: to)
        AccessibilityNotification.Announcement(TenseigoMessages.fill(t.sortDropped, ["from": i + 1, "to": to + 1])).post()
      }
    return photo
      .overlay(alignment: .topTrailing) {
        TIconButton(TenseigoMessages.fill(t.removeItemOf, ["label": name]), icon: .x, variant: .filled, size: .sm) { remove(item.id) }
          .padding(TenseigoSpace.s1)
          .disabled(!isEnabled)
      }
      .draggable(item.id)
      .dropDestination(for: String.self) { ids, _ in
        guard isEnabled, let id = ids.first else { return false }
        items = Self.move(items, id: id, to: i)
        return true
      }
      .accessibilityElement(children: .contain)
  }

  private func remove(_ id: String) {
    items.removeAll { $0.id == id }
    overflow = false
    failed = 0
  }

  /// 고른 사진을 읽어 남은 자리만큼 더한다 — 넘치면 알린다
  private func load(_ selection: [PhotosPickerItem]) async {
    loading = true
    defer { loading = false }
    let (take, over) = Self.takeWithin(selection, have: items.count, max: max)
    // 칸 크기 × 화면 배율 — 칸에 그릴 작은 그림의 긴 변
    let thumbPixels = TenseigoSize.touch * 2 * displayScale
    var added: [Item] = []
    var lost = 0
    for p in take {
      guard let raw = try? await p.loadTransferable(type: Data.self),
        let ready = PhotoFile.prepare(raw, keepsLocation: keepsLocation, thumbnailPixels: thumbPixels)
      else {
        lost += 1
        continue
      }
      added.append(Item(id: p.itemIdentifier ?? UUID().uuidString, image: Image(uiImage: ready.thumbnail), data: ready.data))
    }
    picked = []
    // 읽는 동안 바깥에서 사진이 늘었을 수 있다 — 합치기 직전에 남은 자리를 다시 잰다
    let (fit, late) = Self.takeWithin(added, have: items.count, max: max)
    if !fit.isEmpty {
      items += fit
      adds += 1
    }
    failed = lost
    overflow = over + late > 0
    // 넘친 것 · 읽지 못한 것을 조용히 버리지 않고 도움말 줄과 같은 글로 알린다
    if overflow || lost > 0 {
      AccessibilityNotification.Announcement(Self.helpText(help: nil, overflow: overflow, failed: lost, max: max, ui: ts.messages.ui) ?? "").post()
    }
  }

  /// 도움말 줄 — 넘침 · 읽지 못한 사진이 있으면 그 안내(둘 다면 이어서), 없으면 부르는 쪽 도움말
  nonisolated static func helpText(help: String?, overflow: Bool, failed: Int, max: Int, ui: TenseigoMessages.UI) -> String? {
    let notes = [overflow ? TenseigoMessages.fill(ui.photoMax, ["max": max]) : nil, failed > 0 ? TenseigoMessages.fill(ui.photoFailed, ["n": failed]) : nil].compactMap(\.self)
    return notes.isEmpty ? help : notes.joined(separator: " ")
  }

  /// 더 받을 수 있는 만큼만 — 넘친 수도 돌려준다(웹 `takeWithin`)
  nonisolated static func takeWithin<T>(_ files: [T], have: Int, max: Int) -> (take: [T], over: Int) {
    let room = Swift.max(0, max - have)
    return (Array(files.prefix(room)), Swift.max(0, files.count - room))
  }

  /// id 인 사진을 to 자리로
  nonisolated static func move(_ items: [Item], id: String, to: Int) -> [Item] {
    guard let from = items.firstIndex(where: { $0.id == id }), from != to else { return items }
    var out = items
    let it = out.remove(at: from)
    out.insert(it, at: Swift.min(Swift.max(0, to), out.count))
    return out
  }
}

/// 고른 사진 파일 다루기 — 받을지 정하고, 위치 정보를 빼고, 칸에 그릴 작은 그림을 만든다
enum PhotoFile {
  /// 받을 파일 크기 상한
  static let maxBytes = 50 * 1024 * 1024 // tokens-only: 사진 파일 크기 상한(50MB)
  /// 받을 그림 크기 상한(가로 × 세로 화소) — 풀어 놓으면 메모리를 다 쓰는 그림을 막는다
  static let maxPixels = 100_000_000 // tokens-only: 사진 화소 수 상한(1억 — 폰 카메라 최대보다 넉넉히)

  struct Ready {
    let data: Data
    let thumbnail: UIImage
  }

  /// 받을 수 있으면 올릴 파일(위치 정보를 뺀) · 작은 그림, 아니면 nil(그림이 아님 · 너무 큼)
  static func prepare(_ raw: Data, keepsLocation: Bool, thumbnailPixels: CGFloat) -> Ready? {
    guard accepts(bytes: raw.count, pixels: pixelCount(raw)) else { return nil }
    guard let data = keepsLocation ? raw : withoutLocation(raw), let thumb = thumbnail(data, maxPixel: thumbnailPixels) else { return nil }
    return Ready(data: data, thumbnail: thumb)
  }

  static func accepts(bytes: Int, pixels: Int?) -> Bool {
    guard bytes <= maxBytes, let pixels else { return false }
    return pixels <= maxPixels
  }

  /// 그림의 화소 수(파일 머리만 읽는다 — 그림을 풀지 않는다). 그림이 아니면 nil
  static func pixelCount(_ data: Data) -> Int? {
    guard let src = CGImageSourceCreateWithData(data as CFData, nil),
      let props = CGImageSourceCopyPropertiesAtIndex(src, 0, nil) as? [CFString: Any],
      let w = props[kCGImagePropertyPixelWidth] as? Int, let h = props[kCGImagePropertyPixelHeight] as? Int
    else { return nil }
    return w * h
  }

  /// 위치 정보(GPS)를 뺀 같은 파일 — 다시 압축하지 않고 메타데이터만 고친다. 그렇게 못 하는 형식은 GPS 없이 다시 쓴다
  static func withoutLocation(_ data: Data) -> Data? {
    guard let src = CGImageSourceCreateWithData(data as CFData, nil), let type = CGImageSourceGetType(src) else { return nil }
    let out = NSMutableData()
    if let dst = CGImageDestinationCreateWithData(out, type, 1, nil) {
      let options = [kCGImageMetadataShouldExcludeGPS: true] as CFDictionary
      var error: Unmanaged<CFError>?
      if CGImageDestinationCopyImageSource(dst, src, options, &error) { return out as Data }
    }
    let again = NSMutableData()
    guard let dst = CGImageDestinationCreateWithData(again, type, 1, nil) else { return nil }
    CGImageDestinationAddImageFromSource(dst, src, 0, [kCGImagePropertyGPSDictionary: kCFNull] as CFDictionary)
    return CGImageDestinationFinalize(dst) ? again as Data : nil
  }

  /// 긴 변이 maxPixel 인 작은 그림 — 방향(EXIF)을 바로 세워 만든다. 원본 해상도를 풀지 않는다
  static func thumbnail(_ data: Data, maxPixel: CGFloat) -> UIImage? {
    guard let src = CGImageSourceCreateWithData(data as CFData, nil) else { return nil }
    let options: [CFString: Any] = [
      kCGImageSourceCreateThumbnailFromImageAlways: true,
      kCGImageSourceCreateThumbnailWithTransform: true,
      kCGImageSourceThumbnailMaxPixelSize: Swift.max(1, maxPixel),
    ]
    guard let cg = CGImageSourceCreateThumbnailAtIndex(src, 0, options as CFDictionary) else { return nil }
    return UIImage(cgImage: cg)
  }

  /// 파일에 위치 정보가 들었는가(테스트용)
  static func hasLocation(_ data: Data) -> Bool {
    guard let src = CGImageSourceCreateWithData(data as CFData, nil), let props = CGImageSourceCopyPropertiesAtIndex(src, 0, nil) as? [CFString: Any] else { return false }
    return props[kCGImagePropertyGPSDictionary] != nil
  }
}

/// 「사진 추가」 칸 — 점선 테두리 · 아이콘 · 글
private struct AddTile: View {
  let text: String
  let side: CGFloat
  @Environment(\.tenseigo) private var ts

  var body: some View {
    VStack(spacing: TenseigoSpace.s1) {
      TIcon(.imagePlus, size: .lg)
      Text(text).tenseigoText(ts.type.caption).multilineTextAlignment(.center)
    }
    .padding(TenseigoSpace.s2)
    .foregroundStyle(ts.colors.textMuted)
    .frame(maxWidth: .infinity)
    // 높이 88 은 최소 — 큰 글자에서 글이 줄을 바꾸면 칸이 자라 잘리지 않는다
    .frame(minHeight: side)
    .background(ts.colors.surface2, in: RoundedRectangle(cornerRadius: TenseigoRadius.md))
    .overlay { RoundedRectangle(cornerRadius: TenseigoRadius.md).strokeBorder(ts.colors.borderStrong, style: StrokeStyle(lineWidth: 1, dash: [TenseigoSpace.s1])) }
    .contentShape(RoundedRectangle(cornerRadius: TenseigoRadius.md))
  }
}
