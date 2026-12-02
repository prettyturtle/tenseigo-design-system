import SwiftUI

/// 인물 반응 틀 — 넘겨받은 상태별 그림 중 지금 상태의 것을 보이고, 바뀔 때 겹쳐서 스르륵 바꾼다(동작 줄이기면 바로).
/// 소리도 글도 스스로 내지 않는다. 캐릭터 그림은 부르는 쪽이 넘긴다 — 없는 상태면 기본(idle) 그림을 그린다.
public struct TCharacterReaction<Art: View>: View {
  private let state: TCharacterReactionState
  private let label: String?
  private let art: (TCharacterReactionState) -> Art
  @Environment(\.tenseigo) private var ts

  /// `art` 는 상태마다 그림(정사각 틀을 채운다). `label` 이 없으면 꾸밈으로 숨긴다
  public init(state: TCharacterReactionState, label: String? = nil, @ViewBuilder art: @escaping (TCharacterReactionState) -> Art) {
    self.state = state
    self.label = label
    self.art = art
  }

  public var body: some View {
    ZStack {
      art(state)
        .id(state)
        .transition(.opacity)
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    .aspectRatio(1, contentMode: .fit)
    .background(ts.colors.surface2, in: RoundedRectangle(cornerRadius: TenseigoRadius.xl))
    .clipShape(RoundedRectangle(cornerRadius: TenseigoRadius.xl))
    .animation(ts.reduceMotion ? nil : TenseigoEase.standard(TenseigoDuration.base), value: state)
    .modifier(ReactionReading(label: label))
  }
}

/// 인물 반응 — 기본 · 기쁨 · 걱정 · 생각 · 놀람. 틀이 내용 타입마다 달라 반응 값은 밖에 둔다
public enum TCharacterReactionState: Sendable, CaseIterable, Hashable {
  case idle, happy, worried, thinking, surprised
}

private struct ReactionReading: ViewModifier {
  let label: String?

  func body(content: Content) -> some View {
    if let label {
      content.accessibilityElement(children: .ignore).accessibilityLabel(label).accessibilityAddTraits(.isImage)
    } else {
      content.accessibilityHidden(true)
    }
  }
}
