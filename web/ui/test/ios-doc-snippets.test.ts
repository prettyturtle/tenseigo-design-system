import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { boundNames, collectSnippets, FREE_NAMES, generateDocSnippets, OUT_DIR, placeholderize, PARTIAL, wrap } from '../scripts/ios-doc-snippets.ts';

// 문서 사이트의 SwiftUI 예제를 감싼 파일(ios/Tests/DocSnippets/Generated)이 지금 예제와 같아야 DocSnippetsTests 의 컴파일 검사가 뜻이 있다
const repo = new URL('../../../', import.meta.url);

describe('문서 SwiftUI 예제 컴파일 검사(ios-doc-snippets)', () => {
  const g = generateDocSnippets();

  it('커밋된 Generated 가 지금 문서 예제로 다시 만든 결과와 같다 — 다르면 pnpm --filter @tenseigo/ui ios-doc-snippets', () => {
    const committed = readdirSync(new URL(`${OUT_DIR}/`, repo)).map((f) => `${OUT_DIR}/${f}`).sort();
    expect(committed).toEqual(Object.keys(g.files).sort());
    for (const [path, text] of Object.entries(g.files)) expect(readFileSync(new URL(path, repo), 'utf8') === text, path).toBe(true);
  });

  it('건너뛰는 조각은 예제 안의 // snippet: partial 로만 — 수를 알린다', () => {
    const all = collectSnippets();
    expect(g.compiled + g.skipped.length).toBe(all.length);
    expect(g.skipped.length).toBe(all.filter((s) => PARTIAL.test(s.code)).length);
    console.info(`문서 SwiftUI 예제 ${g.compiled}개 감쌈 · 건너뜀 ${g.skipped.length}개`);
    const { pending } = JSON.parse(readFileSync(new URL(FREE_NAMES, repo), 'utf8')) as { pending: string[] };
    if (pending.length) console.info(`아직 패키지에 없는 부품 · 도구라 자리표시로 둔 이름: ${pending.join(', ')}`);
  });

  it('앱 쪽 이름은 자리표시로 — 인자 이름 · 조각이 묶은 이름 · 글 · 주석은 그대로', () => {
    const free = new Set(['post', 'open', 'remove', 'items', 'SceneArt', '$open', 'error']);
    expect(placeholderize('TCard(title: post.title) { open(post) }', free)).toBe('TCard(title: <#post.title#>) { <#open(post)#> }');
    // title: 의 title 은 인자 이름, 글 속 post 와 주석은 그대로
    expect(placeholderize('Text("post") // open(post)', free)).toBe('Text("post") // open(post)');
    // 조각이 묶은 이름(클로저 인자)은 그대로
    expect(placeholderize('ForEach(items) { post in Text(post.title) }', free)).toBe('ForEach(<#T##items##[DocItem]#>) { post in Text(post.title) }');
    // 대입 받는 자리는 버리는 자리로
    expect(placeholderize('TButton("x") { open = true }', free)).toBe('TButton("x") { _ = true }');
    // 클로저 인자를 쓰는 식은 인자를 남긴다
    expect(placeholderize('onSelect: { remove($0) }', free)).toBe('onSelect: { (<#remove($0)#>, $0).0 }');
    // 앱 쪽 뷰는 EmptyView, 말줄임만 있는 칸도 뷰 자리
    expect(placeholderize('media: { SceneArt() }', free)).toBe('media: { <#T##SceneArt()##EmptyView#> }');
    expect(placeholderize('List { … }', free)).toBe('List { <#T##…##EmptyView#> }');
    // 바인딩은 그대로 자리표시(둘레가 Binding 형을 정한다), 없음과 견주면 String?
    expect(placeholderize('.tLightbox(isPresented: $open, images: [])', free)).toBe('.tLightbox(isPresented: <#$open#>, images: [])');
    expect(placeholderize('status: error == nil ? .default : .error', free)).toBe('status: <#T##error##String?#> == nil ? .default : .error');
    expect(boundNames('ForEach(xs) { a, b in }; let c = 1; for d in e {}')).toEqual(new Set(['a', 'b', 'c', 'd']));
  });

  it('감싸기 — 멤버 · 파일 맨 위 · body 로 나누고 환경 값 ts 를 넣는다', () => {
    const w = wrap({ file: 'x', line: 1, code: '@State private var on = false\nTSwitch("알림", checked: $on)\n  .padding(TenseigoSpace.s2)' }, 'DocSnippet_X_1', new Set());
    expect(w.text).toContain('struct DocSnippet_X_1: View {\n  @Environment(\\.tenseigo) private var ts\n  @State private var on = false\n  var body: some View {\n    TSwitch("알림", checked: $on)\n      .padding(TenseigoSpace.s2)');
    // 수식어로 시작하는 조각은 받을 뷰를 둔다
    expect(wrap({ file: 'x', line: 1, code: '.safeAreaInset(edge: .bottom) { Text("x") }' }, 'D', new Set()).text).toContain('EmptyView()\n    .safeAreaInset');
  });
});
