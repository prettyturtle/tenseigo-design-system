import SwiftUI
import TenseigoUI

/// CharacterReaction — 상태별 그림을 겹쳐 바꾸기(동작 줄이기면 바로)
struct CharacterReactionPage: View {
  @Environment(\.tenseigo) private var ts
  @State private var state: TCharacterReactionState = .idle

  var body: some View {
    CatalogScroll {
      CatalogSection(title: "반응 틀", note: "넘겨받은 상태별 그림 중 지금 상태의 것을 보이고, 바뀔 때 겹쳐서 스르륵 바꿉니다. 캐릭터 그림은 앱이 넘깁니다 — 이 카탈로그는 아이콘으로 흉내 냅니다.") {
        TCharacterReaction(state: state, label: "하루, \(name(state))") { s in
          icon(s).size(.lg).foregroundStyle(ts.colors.accentStrong).scaleEffect(TenseigoSpace.s3 / TenseigoSpace.s1)
        }
        .frame(width: TenseigoSpace.s16 * 2)
        HStack(spacing: TenseigoSpace.s2) {
          ForEach(TCharacterReactionState.allCases, id: \.self) { s in
            TButton(name(s), variant: s == state ? .primary : .secondary, size: .sm) { state = s }
          }
        }
      }
    }
  }

  private func icon(_ s: TCharacterReactionState) -> TIcon {
    switch s {
    case .idle: .smile
    case .happy: .laugh
    case .worried: .frown
    case .thinking: .meh
    case .surprised: .annoyed
    }
  }

  private func name(_ s: TCharacterReactionState) -> String {
    switch s {
    case .idle: "기본"
    case .happy: "기쁨"
    case .worried: "걱정"
    case .thinking: "생각"
    case .surprised: "놀람"
    }
  }
}
