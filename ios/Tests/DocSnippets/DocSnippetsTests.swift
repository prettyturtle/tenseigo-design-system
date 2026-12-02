import Testing

/// 문서 사이트의 SwiftUI 예제가 실제 부품 API 로 컴파일되는지 — 이 타깃이 빌드되면 통과한다(조각은 실행하지 않는다).
/// 조각은 web/ui/scripts/ios-doc-snippets.ts 가 Generated/ 에 감싸 둔다. 건너뛴 조각(// snippet: partial)은 여기서 알린다.
@Suite struct DocSnippetsTests {
  @Test func docSnippetsCompile() {
    print("문서 SwiftUI 예제 \(DocSnippetsManifest.compiled)개를 컴파일했습니다 · 건너뛴 조각 \(DocSnippetsManifest.skipped.count)개(// snippet: partial)")
    for place in DocSnippetsManifest.skipped { print("  건너뜀: \(place)") }
    #expect(DocSnippetsManifest.compiled > 0)
  }
}
