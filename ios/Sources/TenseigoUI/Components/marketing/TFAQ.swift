import SwiftUI

/// 자주 묻는 질문 한 줄 — 질문(머리)과 답(내용)
public struct TFAQItem: Identifiable, Sendable {
  public let id: String
  public let question: String
  public let answer: String

  public init(id: String, question: String, answer: String) {
    self.id = id
    self.question = question
    self.answer = answer
  }
}

/// 자주 묻는 질문 — 가운데 제목 · 설명 + 여러 개가 함께 열리는 TAccordion + 아래 한 줄. 열린 질문은 부모가 가질 수 있다.
public struct TFAQ: View {
  private let items: [TFAQItem]
  private let title: String?
  private let description: String?
  private let value: Binding<[String]>?
  private let defaultValue: [String]
  private let onValueChange: (([String]) -> Void)?
  private let footer: AnyView?
  @Environment(\.tenseigo) private var ts

  /// 제어 — 열린 질문 id 는 부모의 `value`. `title` 을 비우면 「자주 묻는 질문」
  public init<F: View>(items: [TFAQItem], title: String? = nil, description: String? = nil, value: Binding<[String]>, @ViewBuilder footer: () -> F = { EmptyView() }) {
    self.init(items: items, title: title, description: description, value: value, defaultValue: [], onValueChange: nil, footer: F.self == EmptyView.self ? nil : AnyView(footer()))
  }

  /// 비제어 — 처음 열린 질문은 `defaultValue`, 바뀔 때 `onValueChange`
  public init<F: View>(
    items: [TFAQItem],
    title: String? = nil,
    description: String? = nil,
    defaultValue: [String] = [],
    onValueChange: (([String]) -> Void)? = nil,
    @ViewBuilder footer: () -> F = { EmptyView() }
  ) {
    self.init(items: items, title: title, description: description, value: nil, defaultValue: defaultValue, onValueChange: onValueChange, footer: F.self == EmptyView.self ? nil : AnyView(footer()))
  }

  private init(items: [TFAQItem], title: String?, description: String?, value: Binding<[String]>?, defaultValue: [String], onValueChange: (([String]) -> Void)?, footer: AnyView?) {
    self.items = items
    self.title = title
    self.description = description
    self.value = value
    self.defaultValue = defaultValue
    self.onValueChange = onValueChange
    self.footer = footer
  }

  public var body: some View {
    let heading = title ?? ts.messages.ui.faqTitle
    let rows = items.map { item in
      TAccordionItem(id: item.id, title: item.question) {
        Text(item.answer).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted)
      }
    }
    VStack(spacing: 0) {
      Text(heading).tenseigoText(ts.type.title).foregroundStyle(ts.colors.text)
        .multilineTextAlignment(.center)
        .accessibilityAddTraits(.isHeader)
        .accessibilityHeading(.h2)
      if let description {
        Text(description).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted)
          .multilineTextAlignment(.center)
          .padding(.top, TenseigoSpace.s2)
      }
      Group {
        if let value {
          TAccordion(items: rows, value: value, type: .multiple, headingLevel: .h3)
        } else {
          TAccordion(items: rows, defaultValue: defaultValue, type: .multiple, headingLevel: .h3, onValueChange: onValueChange)
        }
      }
      .padding(.top, TenseigoSpace.s8)
      if let footer {
        // 앱이 넘긴 글이라 글자를 덮어쓰지 않고 기본값만 준다
        footer
          .tenseigoDefaultFont(ts.type.caption)
          .foregroundStyle(ts.colors.textMuted)
          .multilineTextAlignment(.center)
          .padding(.top, TenseigoSpace.s6)
      }
    }
    .frame(maxWidth: TenseigoBreakpoint.md)
    .frame(maxWidth: .infinity)
    .accessibilityElement(children: .contain)
    .accessibilityLabel(heading)
  }
}
