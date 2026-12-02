import SwiftUI

/// 겹친 얼굴 하나에 들어갈 사람
public struct TAvatarGroupMember: Hashable, Sendable {
  public let name: String
  public let src: String?
  public let tone: TAvatarTone

  public init(name: String, src: String? = nil, tone: TAvatarTone = .accent) {
    self.name = name
    self.src = src
    self.tone = tone
  }
}

/// 겹쳐 놓은 얼굴들(장면 출연진, 함께 공부하는 친구). 얼굴 사이를 면 색 고리로 끊고, `max` 를 넘으면 「+N」 하나로 줄인다.
/// 묶음 전체가 그림 하나로 읽힌다 — 「함께하는 사람 5명: 다이치, 사쿠라, …」
public struct TAvatarGroup: View {
  /// 얼굴 크기 — sm 28(겹침 8) · md 44(겹침 12) · lg 64(겹침 16)
  public enum Size: Sendable, CaseIterable {
    case sm, md, lg
  }

  private let members: [TAvatarGroupMember]
  private let max: Int
  private let size: Size
  private let label: String?
  @Environment(\.tenseigo) private var ts

  /// `max` 는 「+N」 까지 친 보일 칸 수. `label` 은 읽어 주는 이름 앞부분(비우면 「함께하는 사람」)
  public init(members: [TAvatarGroupMember], max: Int = 4, size: Size = .md, label: String? = nil) {
    self.members = members
    self.max = max
    self.size = size
    self.label = label
  }

  public var body: some View {
    let split = Self.split(count: members.count, max: max)
    let avatarSize = Self.avatarSize(size)
    HStack(spacing: -Self.overlap(size)) {
      ForEach(Array(members.prefix(split.shown).enumerated()), id: \.offset) { _, m in
        ringed(TAvatar(name: m.name, size: avatarSize, src: m.src, tone: m.tone, decorative: true))
      }
      if split.more > 0 {
        let more = "+\(split.more)"
        ringed(TAvatar(name: more, size: avatarSize, initials: more, tone: .neutral, decorative: true).monospacedDigit())
      }
    }
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(Self.accessibilityText(template: ts.messages.ui.peopleOf, label: label ?? ts.messages.ui.people, names: members.map(\.name)))
    .accessibilityAddTraits(.isImage)
  }

  /// 겹친 경계 — 면 색 원을 얼굴보다 2 크게 뒤에 깔아, 뒤에 오는 얼굴이 앞 얼굴을 끊어 보이게(웹 ring-2 ring-surface)
  private func ringed(_ avatar: some View) -> some View {
    avatar.background {
      Circle().fill(ts.colors.surface).padding(-Self.ringWidth)
    }
  }

  // MARK: - 화면과 테스트가 같이 쓰는 규칙

  /// 웹 ring-2 — 고리 굵기 토큰이 없다
  nonisolated static let ringWidth: CGFloat = 2 // tokens-only: 웹 ring-2 와 같은 고리 굵기(테두리 굵기 토큰 없음)

  /// 보일 얼굴 수와 「+N」 의 N. max 는 1 이상으로 본다
  nonisolated static func split(count: Int, max: Int) -> (shown: Int, more: Int) {
    let cap = Swift.max(1, max)
    let shown = count > cap ? cap - 1 : count
    return (shown, count - shown)
  }

  nonisolated static func overlap(_ size: Size) -> CGFloat {
    switch size {
    case .sm: TenseigoSpace.s2
    case .md: TenseigoSpace.s3
    case .lg: TenseigoSpace.s4
    }
  }

  nonisolated static func avatarSize(_ size: Size) -> TAvatarSize {
    switch size {
    case .sm: .sm
    case .md: .md
    case .lg: .lg
    }
  }

  /// 읽어 주는 이름 — 「함께하는 사람 5명: 다이치, 사쿠라, …」. 숨긴 사람까지 모두 읽는다
  nonisolated static func accessibilityText(template: String, label: String, names: [String]) -> String {
    TenseigoMessages.fill(template, ["label": label, "n": names.count, "names": names.joined(separator: ", ")])
  }
}
