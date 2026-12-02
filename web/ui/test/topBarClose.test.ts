// TopBar 닫기(X) 버튼 — 아래에서 올라온 화면은 onClose, onBack 과 함께 주면 onBack 이 이긴다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TopBar } from '../src/navigation/TopBar.tsx';

const html = (props: Parameters<typeof TopBar>[0]) => renderToStaticMarkup(h(TopBar, props));
const noop = () => {};

describe('TopBar onClose', () => {
  it('닫기 버튼 이름은 기본 「닫기」, closeLabel 로 바꾼다', () => {
    const out = html({ title: '오늘 배운 말', onClose: noop });
    expect(out).toContain('aria-label="닫기"');
    expect(out).toContain('lucide-x');
    expect(out).not.toContain('lucide-chevron-left');
    expect(html({ title: '오늘 배운 말', onClose: noop, closeLabel: '창 닫기' })).toContain('aria-label="창 닫기"');
  });

  it('onBack 과 함께 주면 뒤로 버튼만', () => {
    const out = html({ title: '오늘 배운 말', onBack: noop, onClose: noop });
    expect(out).toContain('aria-label="뒤로"');
    expect(out).not.toContain('aria-label="닫기"');
    expect(out).not.toContain('lucide-x');
  });

  it('왼쪽 정렬 제목은 닫기 버튼 뒤에 여백을 더하지 않는다(뒤로와 같다) — 앞 칸이 비면 더한다', () => {
    const titleBox = (out: string) => out.match(/<div class="min-w-0 py-1 [^"]*">/)?.[0] ?? '';
    expect(titleBox(html({ title: '설정', align: 'start', onClose: noop }))).not.toContain('pl-2');
    expect(titleBox(html({ title: '설정', align: 'start', onBack: noop }))).not.toContain('pl-2');
    expect(titleBox(html({ title: '설정', align: 'start' }))).toContain('pl-2');
  });
});
