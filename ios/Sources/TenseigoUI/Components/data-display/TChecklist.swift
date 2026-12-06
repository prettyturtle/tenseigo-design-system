import SwiftUI

/// TChecklist 의 줄 하나 — `href` 를 주면 줄 끝에 링크(글자 기본 「바로 가기」).
/// URL 로 주는 `href` 는 앱이 정한 믿을 수 있는 주소만 — 사용자 · 서버가 준 글은 `untrustedHref:` 로 넘겨 http · https · mailto 만 남긴다
public struct TChecklistItem: Identifiable, Sendable {
  public let id: String
  public let label: String
  public let description: String?
  public let done: Bool
  public let href: URL?
  public let linkLabel: String?
  public let disabled: Bool

  public init(id: String, label: String, description: String? = nil, done: Bool = false, href: URL? = nil, linkLabel: String? = nil, disabled: Bool = false) {
    self.id = id
    self.label = label
    self.description = description
    self.done = done
    self.href = href
    self.linkLabel = linkLabel
    self.disabled = disabled
  }

  /// 글로 받은 주소(사용자 · 서버) — TLink.safeURL 로 걸러 http · https · mailto 만 링크로, 나머지는 링크 없이
  public init(id: String, label: String, description: String? = nil, done: Bool = false, untrustedHref: String, linkLabel: String? = nil, disabled: Bool = false) {
    self.init(id: id, label: label, description: description, done: done, href: TLink.safeURL(untrustedHref), linkLabel: linkLabel, disabled: disabled)
  }
}

/// 끝냄 상태가 있는 할 일 목록(오늘의 할 일 · 배포 전 확인). 뒤 클로저(`onItemChange`)를 주면 줄마다 체크 상자, 없으면 시스템이 정한 ✓ · ○ 표시만.
/// 번호 목록 · 설명 · 줄 끝 링크 · 「3/5」 진행 요약을 고를 수 있다. 끝낸 줄을 지우거나 순서를 바꾸지 않는다 — 글자만 옅어져 목록이 들썩이지 않는다.
public struct TChecklist: View {
  private let title: String?
  private let ordered: Bool
  private let showProgress: Bool
  private let items: [TChecklistItem]
  private let onItemChange: ((String, Bool) -> Void)?
  @Environment(\.tenseigo) private var ts
  @Environment(\.legibilityWeight) private var legibility

  /// 읽기 전용 — ✓ · ○ 표시만
  public init(title: String? = nil, ordered: Bool = false, showProgress: Bool = false, items: [TChecklistItem]) {
    self.title = title
    self.ordered = ordered
    self.showProgress = showProgress
    self.items = items
    onItemChange = nil
  }

  /// 체크 상자 — 누르면 (id, 끝냄) 으로 부른다. 상태는 부르는 쪽이 items 로 돌려준다
  public init(title: String? = nil, ordered: Bool = false, showProgress: Bool = false, items: [TChecklistItem], onItemChange: @escaping (String, Bool) -> Void) {
    self.title = title
    self.ordered = ordered
    self.showProgress = showProgress
    self.items = items
    self.onItemChange = onItemChange
  }

  public var body: some View {
    let ui = ts.messages.ui
    let p = TChecklistRules.progress(items)
    let name = title ?? ui.checklistLabel
    VStack(alignment: .leading, spacing: TenseigoSpace.s2) {
      if title != nil || showProgress {
        HStack(alignment: .firstTextBaseline, spacing: TenseigoSpace.s3) {
          if let title {
            Text(title).tenseigoText(ts.type.headline).foregroundStyle(ts.colors.text).accessibilityAddTraits(.isHeader)
          }
          Spacer(minLength: 0)
          if showProgress {
            Text(TenseigoMessages.fill(ui.checklistProgress, ["done": p.done, "total": p.total]))
              .tenseigoText(ts.type.label, weight: .semibold)
              .monospacedDigit()
              .foregroundStyle(ts.colors.textMuted)
              .accessibilityHidden(true)
          }
        }
        if showProgress {
          TProgress(size: .sm, label: name, value: Double(p.done), max: Double(max(p.total, 1)),
                    valueText: TenseigoMessages.fill(ui.checklistProgressOf, ["done": p.done, "total": p.total]))
        }
      }
      VStack(alignment: .leading, spacing: 0) {
        ForEach(Array(items.enumerated()), id: \.element.id) { i, item in row(item, index: i) }
      }
      .accessibilityElement(children: .contain)
      .accessibilityLabel(name)
    }
  }

  @ViewBuilder private func row(_ item: TChecklistItem, index: Int) -> some View {
    if let onItemChange {
      HStack(alignment: .top, spacing: TenseigoSpace.s3) {
        // 끝낸 줄은 글자만 옅게(보기 모드와 같다) — 지우거나 옮기지 않아 목록이 들썩이지 않는다
        CheckboxControl(
          label: Text(item.label).foregroundStyle(item.done ? ts.colors.textMuted : ts.colors.text),
          description: item.description,
          checked: Binding(get: { item.done }, set: { onItemChange(item.id, $0) })
        )
        .disabled(item.disabled)
        .frame(maxWidth: .infinity, alignment: .leading)
        link(item).padding(.vertical, TenseigoSpace.s2)
      }
    } else {
      HStack(alignment: .top, spacing: TenseigoSpace.s3) {
        marker(item, index: index)
          // 표시는 글자 첫 줄 가운데에
          .padding(.top, (ts.type.body.lineHeight - TenseigoIcon.sizeMd) / 2)
          .accessibilityHidden(true)
        VStack(alignment: .leading, spacing: 0) {
          Text(item.label).tenseigoText(ts.type.body).foregroundStyle(item.done ? ts.colors.textMuted : ts.colors.text)
          if let description = item.description {
            Text(description).tenseigoText(ts.type.caption).foregroundStyle(ts.colors.textMuted)
          }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
        .accessibilityLabel(TChecklistRules.accessibilityText(item, messages: ts.messages.ui))
        link(item)
      }
      .padding(.vertical, TenseigoSpace.s2)
      .frame(minHeight: TenseigoSize.touch, alignment: .top)
    }
  }

  @ViewBuilder private func marker(_ item: TChecklistItem, index: Int) -> some View {
    if item.done {
      TIcon(.circleCheck, size: .md).foregroundStyle(ts.colors.success)
    } else {
      TIcon(.circle, size: .md).foregroundStyle(ts.colors.textSubtle)
        .overlay {
          if ordered {
            // 번호는 고정 크기 동그라미 그림의 일부라 글 요소가 아니라 그림으로 그린다 — 큰 글자 설정에 커지지 않고, 줄 이름은 옆 글이 읽는다
            let m = TenseigoTextMetrics(ts.type.caption, family: .sans, dynamicTypeSize: .large, weight: .semibold, legibility: legibility)
            let number = Text(String(index + 1)).font(Font(m.font as CTFont)).tracking(m.tracking).monospacedDigit().foregroundStyle(ts.colors.textMuted)
            Canvas { context, canvas in
              context.draw(number, at: CGPoint(x: canvas.width / 2, y: canvas.height / 2))
            }
          }
        }
    }
  }

  @ViewBuilder private func link(_ item: TChecklistItem) -> some View {
    if let href = item.href {
      // 링크 글이 여러 줄에 같으면(「바로 가기」) 그 줄 이름을 함께 읽는다
      TLink(item.linkLabel ?? ts.messages.ui.checklistLink, href: href, variant: .standalone)
        .accessibilityHint(item.label)
    }
  }
}

/// 화면과 테스트가 같이 쓰는 규칙
enum TChecklistRules {
  static func progress(_ items: [TChecklistItem]) -> (done: Int, total: Int) {
    (items.filter(\.done).count, items.count)
  }

  /// 읽기 전용 줄 — 「이름 (끝냄)」 · 「이름 (아직 안 함)」 + 설명
  static func accessibilityText(_ item: TChecklistItem, messages ui: TenseigoMessages.UI) -> String {
    let head = item.label + (item.done ? ui.checklistDone : ui.checklistTodo)
    return [head, item.description].compactMap(\.self).joined(separator: ", ")
  }
}
