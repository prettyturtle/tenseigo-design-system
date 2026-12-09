import SwiftUI
import UIKit
import UniformTypeIdentifiers

/// 누르면 글을 클립보드에 넣고 잠깐(1.4초) 체크 + 「복사됨」으로 바뀌는 버튼. 결과는 화면 읽기 프로그램에 알리고, 짧은 진동(selection)이 한 번 울린다.
/// 기본은 아이콘 버튼(TIconButton) 모양, `appearance: .button` 이면 글자 버튼(TButton) 모양. 이름은 복사한 뒤에도 그대로다.
public struct TCopyButton: View {
  /// 글자 버튼 모양 — 아이콘 모양이 기본이라 이것만 고른다
  public enum Appearance: Sendable {
    case button
  }

  private enum Look {
    case icon(TIconButton.Variant, TIconButton.Size)
    case button(TButton.Variant, TButton.Size)
  }

  private let text: String
  /// 누를 때 복사할 글을 만든다 — 큰 JSON 처럼 만들기 비싼 글을 그릴 때마다 만들지 않게(부품 안에서만)
  var makeText: (() -> String)?
  private let label: String?
  private let copiedLabel: String?
  private let look: Look
  private let sensitive: Bool
  private let onCopy: ((String) -> Void)?
  /// 마지막으로 복사한 차례 — 바뀔 때마다 1.4초를 다시 센다
  @State private var copies = 0
  @State private var copied = false
  @Environment(\.tenseigo) private var ts

  /// 아이콘 버튼 모양. `label` 은 읽어 주는 이름(기본 「복사」), `copiedLabel` 은 복사한 뒤 읽어 주는 글(기본 「복사됨」).
  /// `sensitive` 는 인증 코드 · 계좌처럼 남으면 안 되는 글 — 이 기기에만 두고(다른 기기로 넘기지 않음) 2분 뒤 클립보드에서 지운다
  public init(text: String, label: String? = nil, copiedLabel: String? = nil, variant: TIconButton.Variant = .ghost, size: TIconButton.Size = .md, sensitive: Bool = false, onCopy: ((String) -> Void)? = nil) {
    self.text = text
    self.label = label
    self.copiedLabel = copiedLabel
    look = .icon(variant, size)
    self.sensitive = sensitive
    self.onCopy = onCopy
  }

  /// 글자 버튼 모양 — 「복사」 와 「복사됨」을 겹쳐 두어 바뀌어도 폭이 그대로다
  public init(text: String, label: String? = nil, copiedLabel: String? = nil, appearance: Appearance, variant: TButton.Variant = .secondary, size: TButton.Size = .md, sensitive: Bool = false, onCopy: ((String) -> Void)? = nil) {
    self.text = text
    self.label = label
    self.copiedLabel = copiedLabel
    look = .button(variant, size)
    self.sensitive = sensitive
    self.onCopy = onCopy
  }

  /// 민감한 글이 클립보드에 머무는 시간
  nonisolated static let sensitiveLifetime: TimeInterval = 120 // tokens-only: 민감한 글을 클립보드에서 지우는 시간(2분)

  /// 클립보드 옵션 — 민감한 글이면 이 기기에만 · 2분 뒤 만료, 아니면 nil(시스템 기본)
  nonisolated static func pasteboardOptions(sensitive: Bool, now: Date) -> [UIPasteboard.OptionsKey: Any]? {
    guard sensitive else { return nil }
    return [.localOnly: true, .expirationDate: now.addingTimeInterval(sensitiveLifetime)]
  }

  /// 「복사됨」이 머무는 시간 — 1.5초 안팎의 토큰이 없어 Spinner 숨쉬기 한 번과 같은 deliberate × 2(웹과 같다)
  nonisolated static var resetDelay: Double { TenseigoDuration.deliberate * 2 }

  /// 아이콘 모양의 체크를 초록으로 칠할지 — 채운 바탕(filled · tonal) 위에서는 대비가 모자라 글자색 그대로
  nonisolated static func tintsCheck(_ variant: TIconButton.Variant) -> Bool {
    variant == .ghost || variant == .outline
  }

  public var body: some View {
    let name = label ?? ts.messages.ui.copyLabel
    let done = copiedLabel ?? ts.messages.ui.copyDone
    content(name: name, done: done)
      .tenseigoHaptic(.selection, trigger: copies) { _, new in new > 0 }
      .task(id: copies) {
        guard copies > 0 else { return }
        try? await Task.sleep(for: .seconds(Self.resetDelay))
        guard !Task.isCancelled else { return }
        copied = false
      }
  }

  @ViewBuilder private func content(name: String, done: String) -> some View {
    switch look {
    case .icon(let variant, let size):
      TIconButton(name, variant: variant, size: size, action: { copy(done) }) {
        TIcon(copied ? .check : .copy, size: TIconButton.metrics(size).icon)
          .foregroundStyle(copied && Self.tintsCheck(variant) ? AnyShapeStyle(ts.colors.success) : AnyShapeStyle(.foreground))
      }
    case .button(let variant, let size):
      Button { copy(done) } label: {
        HStack(spacing: TenseigoSpace.s2) {
          TIcon(copied ? .check : .copy, size: TButton.iconSize(size))
          // 두 글을 숨겨 깔아 폭을 잡고 보이는 글은 하나만 — 투명한 글을 두면 그려지지 않은 글이 잘린 글로 검사된다
          ZStack {
            Text(name).hidden()
            Text(done).hidden()
            Text(copied ? done : name)
          }
        }
      }
      .buttonStyle(TButtonStyle(variant, size: size))
      // 이름은 그대로 — 결과는 알림으로 읽는다
      .accessibilityLabel(name)
    }
  }

  private func copy(_ done: String) {
    let text = makeText?() ?? text
    if let options = Self.pasteboardOptions(sensitive: sensitive, now: Date()) {
      UIPasteboard.general.setItems([[UTType.utf8PlainText.identifier: text]], options: options)
    } else {
      UIPasteboard.general.string = text
    }
    copied = true
    copies += 1
    AccessibilityNotification.Announcement(done).post()
    onCopy?(text)
  }
}
