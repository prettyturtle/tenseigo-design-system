import SwiftUI
import TenseigoUI

// 문서 예제를 감쌀 때 쓰는 가짜 자료 — 예제 밖(앱 쪽)에 있는 목록 자료를 ForEach · List 에 넘기려고 둔다.
// 컴파일만 하고 실행하지 않는다(DocSnippetsTests).

/// 아무 멤버나 읽히는 가짜 목록 항목 — post.title(글) · c.unread > 0(수) · p.author.name(이어짐)이 모두 형 검사를 지난다
@dynamicMemberLookup
struct DocItem: Identifiable, Hashable {
  var id: Int { 0 }
  /// 글자 자리에서 먼저 고른다 — Text(p.name) 이 여러 뜻으로 읽히지 않게
  subscript(dynamicMember name: String) -> String { "" }
  /// 이어 읽기(p.author.name)
  subscript(dynamicMember name: String) -> DocItem { self }
  /// 그 밖의 형은 둘레가 정한다
  @_disfavoredOverload subscript<T>(dynamicMember name: String) -> T { fatalError("문서 예제는 실행하지 않는다") }
}

extension Text {
  /// Text(word) — 가짜 항목을 글로
  init(_ item: DocItem) { self.init(verbatim: "") }
}

extension TWordEntry where Badge == EmptyView, Footer == EmptyView {
  /// TWordEntry(word, layout:) — 가짜 항목을 낱말 자료로
  init(_ item: DocItem, layout: TWordEntryLayout = .horizontal) { self.init(TWordData(word: "", meaning: ""), layout: layout) }
}
