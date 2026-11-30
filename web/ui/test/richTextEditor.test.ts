// RichTextEditor — Markdown 부분 집합 읽기 · 그리기(XSS) · 서식 넣기 · 단축키
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { applyFormat, parseInline, parseMarkdown, renderMarkdown, RichTextEditor, safeHref, shortcutFormat } from '../src/backoffice/RichTextEditor.tsx';
import { linkRel, opensNewWindow, safeHref as libSafeHref } from '../src/lib/url.ts';

const html = (md: string) => renderToStaticMarkup(h('div', null, renderMarkdown(md)));

describe('parseInline', () => {
  it('굵게 · 기울임 · 코드 · 링크', () => {
    expect(parseInline('a **b** *c* _d_ `e` [f](https://x.dev)')).toEqual([
      { type: 'text', text: 'a ' },
      { type: 'strong', children: [{ type: 'text', text: 'b' }] },
      { type: 'text', text: ' ' },
      { type: 'em', children: [{ type: 'text', text: 'c' }] },
      { type: 'text', text: ' ' },
      { type: 'em', children: [{ type: 'text', text: 'd' }] },
      { type: 'text', text: ' ' },
      { type: 'code', text: 'e' },
      { type: 'text', text: ' ' },
      { type: 'link', href: 'https://x.dev', children: [{ type: 'text', text: 'f' }] },
    ]);
  });
  it('짝이 없으면 글자 그대로, \\ 는 표시를 끈다', () => {
    expect(parseInline('**열고 안 닫음')).toEqual([{ type: 'text', text: '**열고 안 닫음' }]);
    expect(parseInline('\\*별\\*')).toEqual([{ type: 'text', text: '*별*' }]);
  });
  it('[ 가 수만 개여도 금방 끝난다 (링크 찾기가 자리마다 끝까지 훑지 않는다)', () => {
    const src = '['.repeat(40000);
    const t0 = performance.now();
    expect(parseInline(src)).toEqual([{ type: 'text', text: src }]);
    // 넉넉하게 2초 — CI 러너는 느리고 다른 검사와 함께 돈다. 자리마다 끝까지 훑는(제곱) 퇴행이면 수십 초라 여전히 잡힌다
    expect(performance.now() - t0).toBeLessThan(2000);
  });
  it('링크는 한 줄 안 여러 개 · 앞뒤 글자와 함께', () => {
    expect(parseInline('[a](https://a.dev) 와 [b](https://b.dev)')).toEqual([
      { type: 'link', href: 'https://a.dev', children: [{ type: 'text', text: 'a' }] },
      { type: 'text', text: ' 와 ' },
      { type: 'link', href: 'https://b.dev', children: [{ type: 'text', text: 'b' }] },
    ]);
  });
  it('코드 안은 꾸미지 않는다', () => expect(parseInline('`**a**`')).toEqual([{ type: 'code', text: '**a**' }]));
});

describe('parseMarkdown — 블록', () => {
  it('제목 · 목록 · 번호 · 인용 · 문단', () => {
    const b = parseMarkdown('# 제목\n\n- 하나\n- 둘\n\n1. 첫째\n2. 둘째\n\n> 인용\n> 둘째 줄\n\n문단 첫 줄\n둘째 줄');
    expect(b.map((x) => x.type)).toEqual(['heading', 'list', 'list', 'quote', 'paragraph']);
    expect(b[1]).toMatchObject({ ordered: false, items: [[{ text: '하나' }], [{ text: '둘' }]] });
    expect(b[2]).toMatchObject({ ordered: true });
    expect((b[3] as { lines: unknown[] }).lines).toHaveLength(2);
    expect((b[4] as { lines: unknown[] }).lines).toHaveLength(2);
  });
  it('빈 글은 블록 없음', () => expect(parseMarkdown('\n\n  \n')).toEqual([]));
});

describe('safeHref — http · https · mailto 만', () => {
  it('허용', () => {
    expect(safeHref('https://tenseigo.dev/a?b=1')).toBe('https://tenseigo.dev/a?b=1');
    expect(safeHref('HTTP://x.dev')).toBe('HTTP://x.dev');
    expect(safeHref('mailto:help@tenseigo.dev')).toBe('mailto:help@tenseigo.dev');
  });
  it('막음', () => {
    for (const u of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', ' javascript:alert(1)', 'data:text/html,<script>', 'vbscript:x', '/relative', '//evil.dev', 'https://', 'java\tscript:alert(1)'])
      expect(safeHref(u), u).toBeNull();
  });
});

describe('lib/url — safeHref 는 lib 에서도 같은 규칙', () => {
  it('RichTextEditor 와 같은 함수', () => {
    expect(libSafeHref).toBe(safeHref);
    expect(libSafeHref('javascript:alert(1)')).toBeNull();
    expect(libSafeHref(' https://x.dev ')).toBe('https://x.dev');
  });
});

describe('lib/url — opensNewWindow', () => {
  it('같은 창이 아니면 새 창 (대소문자 무관)', () => {
    for (const t of [undefined, '', '_self', '_PARENT', '_top']) expect(opensNewWindow(t), String(t)).toBe(false);
    for (const t of ['_blank', '_BLANK', 'preview']) expect(opensNewWindow(t), t).toBe(true);
  });
});

describe('lib/url — linkRel', () => {
  it('같은 창(없음 · _self · _parent · _top)은 준 rel 그대로', () => {
    for (const t of [undefined, '', '_self', '_parent', '_top', '_SELF']) expect(linkRel('nofollow', t), String(t)).toBe('nofollow');
    expect(linkRel(undefined, '_top')).toBeUndefined();
  });
  it('새 창 · 이름 붙인 창은 대소문자와 상관없이 noopener noreferrer 를 더한다', () => {
    for (const t of ['_blank', '_BLANK', 'preview', 'Help']) expect(linkRel('nofollow', t), t).toBe('nofollow noopener noreferrer');
    expect(linkRel(undefined, '_Blank')).toBe('noopener noreferrer');
  });
});

describe('renderMarkdown — XSS', () => {
  it('HTML 태그는 글자로 이스케이프된다', () => {
    const out = html('<script>alert(1)</script> <img src=x onerror=alert(1)>');
    expect(out).not.toContain('<script>');
    expect(out).not.toContain('<img');
    expect(out).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });
  it('javascript: 링크는 링크가 아니라 글자', () => {
    const out = html('[눌러요](javascript:alert(1))');
    expect(out).not.toContain('href');
    expect(out).not.toContain('javascript');
    expect(out).toContain('눌러요');
  });
  it('따옴표로 속성을 끊으려 해도 주소 한 덩어리', () => {
    const out = html('[a](https://x.dev/"onmouseover="alert(1))');
    expect(out).not.toMatch(/\sonmouseover=/);
  });
  it('링크 글자 안의 HTML 도 이스케이프', () => expect(html('[<b>x</b>](https://x.dev)')).toContain('&lt;b&gt;x&lt;/b&gt;'));
  it('바깥 링크는 새 창 + noopener, mailto 는 그대로', () => {
    expect(html('[a](https://x.dev)')).toMatch(/href="https:\/\/x.dev" target="_blank" rel="noopener noreferrer"/);
    expect(html('[메일](mailto:a@b.dev)')).not.toContain('target=');
  });
  it('구조', () => {
    const out = html('# 제목\n- 하나\n\n**굵게** `코드`');
    expect(out).toContain('<h3');
    expect(out).toContain('<ul');
    expect(out).toContain('<strong');
    expect(out).toContain('<code');
  });
  it('미리보기는 Prose 가 꾸민다 — em 은 기울이지 않는다', () => {
    const out = renderToStaticMarkup(h(RichTextEditor, { label: '본문', defaultValue: '*강조*', view: 'split' }));
    expect(out).toContain('[&amp;_em]:not-italic');
    expect(out).toContain('<em>강조</em>');
  });
});

describe('applyFormat — 고른 곳 감싸기 · 벗기기', () => {
  it('굵게 감싸고 다시 누르면 벗긴다', () => {
    const a = applyFormat('안녕 세상', 3, 5, 'bold');
    expect(a).toEqual({ value: '안녕 **세상**', start: 5, end: 7 });
    expect(applyFormat(a.value, a.start, a.end, 'bold')).toEqual({ value: '안녕 세상', start: 3, end: 5 });
  });
  it('빈 곳이면 표시 사이에 커서', () => expect(applyFormat('ab', 1, 1, 'italic')).toEqual({ value: 'a**b', start: 2, end: 2 }));
  it('굵게 안에서 기울임을 눌러도 굵게를 벗기지 않는다', () => {
    expect(applyFormat('**굵게**', 2, 4, 'italic').value).toBe('***굵게***');
  });
  it('코드', () => expect(applyFormat('x', 0, 1, 'code')).toEqual({ value: '`x`', start: 1, end: 2 }));
  it('링크 — 글자를 골랐으면 주소 자리를 고른다', () => {
    const r = applyFormat('공지 보기', 3, 5, 'link');
    expect(r.value).toBe('공지 [보기](https://)');
    expect(r.value.slice(r.start, r.end)).toBe('https://');
    expect(applyFormat('', 0, 0, 'link')).toEqual({ value: '[](https://)', start: 1, end: 1 });
  });
  it('여러 줄 목록 · 번호는 차례로 · 다시 누르면 벗긴다', () => {
    const r = applyFormat('하나\n둘\n셋', 0, 6, 'numbered');
    expect(r.value).toBe('1. 하나\n2. 둘\n3. 셋');
    expect(applyFormat(r.value, r.start, r.end, 'numbered').value).toBe('하나\n둘\n셋');
    expect(applyFormat('하나\n둘', 0, 4, 'bullet').value).toBe('- 하나\n- 둘');
  });
  it('다른 줄 표시는 바꾼다 (목록 → 인용), 커서만 있으면 그 줄만', () => {
    expect(applyFormat('- 하나', 0, 4, 'quote').value).toBe('> 하나');
    const r = applyFormat('첫 줄\n둘째 줄', 6, 6, 'heading');
    expect(r.value).toBe('첫 줄\n## 둘째 줄');
    expect(r.start).toBe(9);
  });
});

describe('shortcutFormat', () => {
  const k = (key: string, o: Partial<{ metaKey: boolean; ctrlKey: boolean; altKey: boolean; shiftKey: boolean }> = {}) => ({ key, metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, ...o });
  it('⌘B · Ctrl+I · ⌘K', () => {
    expect(shortcutFormat(k('b', { metaKey: true }))).toBe('bold');
    expect(shortcutFormat(k('I', { ctrlKey: true }))).toBe('italic');
    expect(shortcutFormat(k('k', { metaKey: true }))).toBe('link');
  });
  it('수정 키 없거나 Shift 가 섞이면 아님', () => {
    expect(shortcutFormat(k('b'))).toBeNull();
    expect(shortcutFormat(k('b', { metaKey: true, shiftKey: true }))).toBeNull();
  });
});

describe('서버 그림', () => {
  it('라벨 · 서식 도구(첫 단추만 Tab) · 탭', () => {
    const out = renderToStaticMarkup(h(RichTextEditor, { label: '공지 본문', defaultValue: '**안녕**' }));
    expect(out).toContain('공지 본문');
    expect(out).toContain('role="toolbar"');
    expect(out).toContain('aria-label="굵게"');
    const toolbar = out.slice(out.indexOf('role="toolbar"'), out.indexOf('role="tablist"'));
    expect(toolbar.match(/tabindex="0"/g)?.length).toBe(1);
    expect(toolbar.match(/tabindex="-1"/g)?.length).toBe(7);
    // 공유 도구 막대(actions/Toolbar)로 그린다 — 키 이동을 따로 두지 않는다
    expect(toolbar).toContain('flex-row flex-wrap items-center');
    expect(out).toContain('role="tablist"');
    expect(out).toContain('aria-keyshortcuts="Meta+B Control+B"');
  });
  it('나란히 보기는 미리보기를 함께 그린다', () => {
    const out = renderToStaticMarkup(h(RichTextEditor, { label: '본문', view: 'split', defaultValue: '**안녕**' }));
    expect(out).toContain('<strong>안녕</strong>');
    expect(out).not.toContain('role="tablist"');
  });
});
