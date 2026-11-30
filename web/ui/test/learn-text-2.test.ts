// 2차 리뷰 m1·nit — KanaCard 는 채점 결과가 늘 읽히고 가나는 lang=ja, 읽기 전용 모양. 남은 학습 부품 문구도 화면 언어로
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BondHearts } from '../src/learning/BondHearts.tsx';
import { CharacterCard } from '../src/learning/CharacterCard.tsx';
import { KanaCard } from '../src/learning/KanaCard.tsx';
import { ReportCard } from '../src/learning/ReportCard.tsx';
import { maru, Stamp } from '../src/learning/Stamp.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const html = (n: ReactNode) => renderToStaticMarkup(n as never);
const ja = (n: ReturnType<typeof h>) => html(h(UiTextProvider, { locale: 'ja', children: n }));
const text = (s: string) => s.replace(/<[^>]+>/g, '');

describe('KanaCard', () => {
  it('label 을 넘겨도 채점 결과는 이름 끝에 붙는다', () => {
    expect(text(html(h(KanaCard, { kana: 'か', label: '카드 1', state: 'correct' })))).toContain('카드 1, か, 정답');
  });
  it('가나는 lang=ja 로 읽는다', () => {
    expect(html(h(KanaCard, { kana: 'か', index: 1 }))).toMatch(/<span lang="ja" class="sr-only">か<\/span>/);
  });
  it('readonly 는 누를 수 없는 그림(role=img)', () => {
    const out = html(h(KanaCard, { kana: 'いぬ', readonly: true }));
    expect(out).toContain('role="img"');
    expect(out).not.toContain('<button');
  });
});

describe('남은 학습 부품 문구', () => {
  it('일본어 화면이면 일본어로', () => {
    expect(ja(h(BondHearts, { value: 2 }))).toContain('絆 2/5');
    expect(ja(h(CharacterCard, { name: 'x', image: 'a.png', unlocked: false }))).toContain('ロック中の人物');
    expect(ja(h(ReportCard, { rows: [{ subject: '聞く', label: '聞く', grade: 3 }] }))).toContain('聞く 5段階中 3');
    expect(ja(h(Stamp, { stamp: maru, animate: false }))).toContain('aria-label="正解"');
  });
});
