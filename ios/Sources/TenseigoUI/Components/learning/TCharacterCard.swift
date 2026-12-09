import SwiftUI

/// 인물 도감 칸 — 잠긴 인물은 그림의 실루엣과 「？？？」 · 안내, 해금되면 그림 · 이름 · 인연 하트가 나타난다(성공 진동).
/// 실루엣과 그림, 두 이름 칸이 겹쳐 있어 해금해도 칸 크기가 그대로다. 그림은 투명 배경 인물 그림 주소를 앱이 넘긴다.
public struct TCharacterCard: View {
  private let name: String
  private let nameJa: String?
  private let role: String?
  private let image: URL?
  private let unlocked: Bool
  private let hint: String?
  private let bond: Int?
  private let isNew: Bool
  private let selected: Bool?
  private let silhouette: Bool
  private let loading: Bool
  private let action: (() -> Void)?
  @Environment(\.tenseigo) private var ts

  /// `selected` 를 주면 하나를 고르는 도감 목록의 칸(고름 표시와 상태 읽기). `silhouette` 는 풀린 칸을 실루엣 모양으로(자물쇠 · ？？？ 없음),
  /// `loading` 은 그림을 받는 중. 잠긴 칸은 `action` 을 부르지 않는다
  public init(
    name: String,
    nameJa: String? = nil,
    role: String? = nil,
    image: URL?,
    unlocked: Bool,
    hint: String? = nil,
    bond: Int? = nil,
    isNew: Bool = false,
    selected: Bool? = nil,
    silhouette: Bool = false,
    loading: Bool = false,
    action: (() -> Void)? = nil
  ) {
    self.name = name
    self.nameJa = nameJa
    self.role = role
    self.image = image
    self.unlocked = unlocked
    self.hint = hint
    self.bond = bond
    self.isNew = isNew
    self.selected = selected
    self.silhouette = silhouette
    self.loading = loading
    self.action = action
  }

  /// 읽는 이름 — 해금: 「다이치, 배구부 2학년, 인연 3/5, 새로 만난 인물」 · 잠김: 「잠긴 인물, 안내」
  nonisolated static func label(name: String, role: String?, bond: Int?, isNew: Bool, unlocked: Bool, hint: String?, learn: TenseigoMessages.Learn) -> String {
    guard unlocked else { return [learn.lockedPerson, hint].compactMap(\.self).joined(separator: ", ") }
    // 화면의 하트(5개까지)와 같은 수를 읽는다
    let hearts = bond.map { TenseigoMessages.fill(learn.ofMax, ["label": learn.bond, "n": Swift.min(Swift.max($0, 0), 5), "max": 5]) }
    return [name, role, hearts, isNew ? learn.newPerson : nil].compactMap(\.self).joined(separator: ", ")
  }

  public var body: some View {
    let learn = ts.messages.learn
    UnlockTile(
      unlocked: unlocked,
      label: Self.label(name: name, role: role, bond: bond, isNew: isNew, unlocked: unlocked, hint: hint, learn: learn),
      selected: selected,
      tall: false,
      hint: hint,
      action: action
    ) {
      UnlockArt(url: image, revealed: unlocked && !silhouette, loading: loading, fit: .fill)
        .frame(height: TenseigoComponent.CharacterCard.art)
        .frame(maxWidth: .infinity)
        .background(ts.colors.surface2)
        .clipShape(RoundedRectangle(cornerRadius: TenseigoRadius.md))
    } marks: {
      if unlocked && isNew { TBadge(learn.newBadge).padding(TenseigoSpace.s2) }
    } name: {
      VStack(spacing: TenseigoSpace.s1) {
        HStack(spacing: TenseigoSpace.s1) {
          Text(name).tenseigoText(ts.type.label, weight: selected == true ? .semibold : nil)
            .foregroundStyle(selected == true ? ts.colors.accentStrong : ts.colors.text)
          if let nameJa { Text(nameJa).tenseigoText(ts.type.label, family: .jp, weight: .medium).foregroundStyle(ts.colors.textMuted) }
        }
        .lineLimit(1)
        if let role { Text(role).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted).lineLimit(1) }
        if let bond { TBondHearts(value: bond, size: .sm).accessibilityHidden(true) }
      }
    }
  }
}

/// 잠금 칸의 껍데기 — TCharacterCard · TStickerBook 이 함께 쓴다(웹 UnlockTile). 잠기면 자물쇠와 「？？？」 · 안내,
/// 해금되는 순간 성공 진동. 잠김 · 해금 두 이름 칸을 겹쳐 두어 높이가 그대로다
struct UnlockTile<Art: View, Marks: View, Name: View>: View {
  let unlocked: Bool
  let label: String
  let selected: Bool?
  let tall: Bool
  let hint: String?
  let action: (() -> Void)?
  @ViewBuilder let art: Art
  @ViewBuilder let marks: Marks
  @ViewBuilder let name: Name
  @Environment(\.tenseigo) private var ts

  var body: some View {
    let shape = RoundedRectangle(cornerRadius: TenseigoRadius.lg)
    let on = selected == true
    Button { action?() } label: {
      VStack(spacing: TenseigoSpace.s2) {
        art
          .overlay(alignment: .topTrailing) {
            if !unlocked {
              TIcon(.lock, size: .sm).foregroundStyle(ts.colors.textSubtle)
                .frame(width: TenseigoSpace.s6, height: TenseigoSpace.s6)
                .background(ts.colors.surface, in: Circle())
                .padding(TenseigoSpace.s2)
            }
          }
          .overlay(alignment: .topLeading) { marks }
          .accessibilityHidden(true)
        // 이름 칸 — 잠김 · 해금 두 모양을 겹쳐 두어 높이가 그대로다. 안 보이는 쪽은 그리지 않는다(투명한 글은 접근성 검사가 잘린 글로 읽는다)
        ZStack {
          name.modifier(Unrevealed(hidden: !unlocked))
          VStack(spacing: 0) {
            Text(verbatim: "？？？").tenseigoText(ts.type.label).foregroundStyle(ts.colors.textSubtle)
            if let hint { Text(hint).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted) }
          }
          .modifier(Unrevealed(hidden: unlocked))
        }
        .multilineTextAlignment(.center)
        .frame(maxWidth: .infinity)
        .accessibilityHidden(true)
      }
      .padding(TenseigoSpace.s3)
      .padding(.bottom, tall ? TenseigoSpace.s1 : 0)
      .frame(maxWidth: .infinity)
      .background(on ? ts.colors.accentSoft : ts.colors.surface, in: shape)
      .overlay(shape.strokeBorder(on ? ts.colors.accentStrong : ts.colors.border, lineWidth: on ? TUnlockStyle.selectedBorder : 1))
      .contentShape(shape)
    }
    .buttonStyle(TPressStyle(shape: shape))
    // 잠긴 칸은 누를 수 없음으로 읽고 눌림도 없다(웹 aria-disabled + usePress disabled)
    .disabled(!unlocked)
    .tenseigoFocusRing(cornerRadius: TenseigoRadius.lg)
    .accessibilityLabel(label)
    .accessibilityAddTraits(on ? .isSelected : [])
    .tenseigoHaptic(.success, trigger: unlocked) { old, new in !old && new }
  }
}

/// 실루엣 층과 그림 층 — 받기 전엔 숨 쉬는 자리, 실패하면 대체 아이콘. 드러나는 순간 그림이 0.92 → 1 bouncy(동작 줄이기는 투명도만)
struct UnlockArt: View {
  let url: URL?
  let revealed: Bool
  let loading: Bool
  let fit: ContentMode
  @State private var shown: Bool
  @Environment(\.tenseigo) private var ts

  init(url: URL?, revealed: Bool, loading: Bool, fit: ContentMode) {
    self.url = url
    self.revealed = revealed
    self.loading = loading
    self.fit = fit
    _shown = State(initialValue: revealed)
  }

  var body: some View {
    Group {
      if loading {
        TSkeleton(shape: .rect, fill: true)
      } else if let safe = Self.safeURL(url) {
        AsyncImage(url: safe) { phase in
          switch phase {
          case .success(let image):
            ZStack(alignment: .top) {
              // 실루엣 — 같은 그림의 알파로 칠한다
              image.resizable().renderingMode(.template).aspectRatio(contentMode: fit)
                .foregroundStyle(ts.colors.textSubtle)
                .opacity(shown ? 0 : 1)
              image.resizable().aspectRatio(contentMode: fit)
                .opacity(shown ? 1 : 0)
                .scaleEffect(shown || ts.reduceMotion ? 1 : TUnlockStyle.popFrom)
            }
          case .failure:
            TIcon(.imageOff, size: .lg).foregroundStyle(ts.colors.textSubtle)
          default:
            TSkeleton(shape: .rect, fill: true)
          }
        }
      } else {
        // 그림 주소가 없거나 받지 않는 주소면 받는 중이 아니라 대체 그림 — 기다림이 영원히 돌지 않게
        TIcon(.imageOff, size: .lg).foregroundStyle(ts.colors.textSubtle)
      }
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    .clipped()
    .onChange(of: revealed) { _, now in
      withAnimation(now ? (ts.reduceMotion ? TenseigoEase.standard(TenseigoDuration.slow) : ts.springs.bouncy) : nil) { shown = now }
    }
  }
}

extension UnlockArt {
  /// 받을 그림 주소 — TImage 와 같은 규칙(https · data 만). 없거나 그 밖이면 nil
  nonisolated static func safeURL(_ url: URL?) -> URL? {
    url.flatMap { TImageRules.url($0.absoluteString) }
  }
}

/// 잠금 칸 값 — 웹과 같다(토큰 없음)
enum TUnlockStyle {
  static let popFrom: CGFloat = 0.92 // tokens-only: 웹 UnlockTile 해금 시작 크기
  static let selectedBorder: CGFloat = 2 // tokens-only: 웹 CharacterCard 고름 테두리 2px
}
