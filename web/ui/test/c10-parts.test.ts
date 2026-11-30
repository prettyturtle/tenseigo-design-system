// 새 부품 C10 — 위 진행 막대 · AI 표시 · 오류 모음 · 목차 · 맨 위로 · 화면 언어 · 여러 단계 입력
// 서버 그림(renderToStaticMarkup)이 브라우저에만 있는 값 없이 그려지는지와 순수 계산만 본다 (DOM 없음)
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AiLabel } from '../src/feedback/AiLabel.tsx';
import { ErrorSummary } from '../src/feedback/ErrorSummary.tsx';
import { TopProgress, topProgress, trickle, TRICKLE_CAP } from '../src/feedback/TopProgress.tsx';
import { LanguageSelect, languageOptions } from '../src/inputs/LanguageSelect.tsx';
import { BackToTop, backToTopVisible } from '../src/navigation/BackToTop.tsx';
import { headingsToItems, pickActive, TableOfContents } from '../src/navigation/TableOfContents.tsx';
import { canChangeStep, Wizard } from '../src/navigation/Wizard.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const html = (el: ReactElement) => renderToStaticMarkup(el);
const ja = (el: ReactElement) => renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: el }));
const noop = () => {};

describe('TopProgress', () => {
  it('trickle — 늘 조금씩 오르되 끝(1)에는 닿지 않는다', () => {
    let p = 0;
    const seen: number[] = [];
    for (let i = 0; i < 200; i++) seen.push((p = trickle(p)));
    expect(seen[0]).toBeGreaterThan(0);
    for (let i = 1; i < 50; i++) expect(seen[i]).toBeGreaterThan(seen[i - 1]!);
    expect(Math.max(...seen)).toBeLessThan(TRICKLE_CAP);
    expect(TRICKLE_CAP).toBeLessThan(1);
  });
  it('start · done 은 짝으로 센다 — 겹친 이동이 하나 끝나도 나머지가 남아 있으면 계속', () => {
    expect(topProgress.getSnapshot()).toBe(false);
    topProgress.start();
    topProgress.start();
    topProgress.done();
    expect(topProgress.getSnapshot()).toBe(true);
    topProgress.done();
    expect(topProgress.getSnapshot()).toBe(false);
    topProgress.done();
    topProgress.start();
    expect(topProgress.getSnapshot()).toBe(true);
    topProgress.done();
  });
  it('서버 그림은 읽기 프로그램에서 숨긴 빈 막대', () => {
    for (const out of [html(h(TopProgress)), html(h(TopProgress, { active: true }))]) {
      expect(out).toContain('aria-hidden="true"');
      expect(out).not.toContain('progressbar');
      expect(out).toContain('opacity-0');
    }
  });
});

describe('AiLabel', () => {
  it('기본은 글자 안의 작은 표시 + 도움말', () => {
    const out = html(h(AiLabel));
    expect(out).toContain('AI 생성');
    expect(out).toContain('aria-label="AI 생성 도움말"');
  });
  it('block 은 내용 위의 머리 줄', () => {
    const out = html(h(AiLabel, { variant: 'block' }));
    expect(out).toContain('AI 생성');
    expect(out).toContain('AI가 만든 내용이에요');
  });
  it('일본어 · 넘긴 글자가 이긴다', () => {
    expect(ja(h(AiLabel))).toContain('AI生成');
    expect(html(h(AiLabel, { label: 'AI 번역' }))).toContain('AI 번역');
  });
});

describe('ErrorSummary', () => {
  const errors = [
    { id: 'email', message: '이메일 주소를 입력해 주세요' },
    { id: 'birth', message: '생일을 선택해 주세요' },
  ];
  it('오류가 없으면 아무것도 그리지 않는다', () => expect(html(h(ErrorSummary, { errors: [] }))).toBe(''));
  it('제목 + 칸마다 그 칸으로 가는 링크, 스스로 포커스를 받을 수 있다', () => {
    const out = html(h(ErrorSummary, { errors }));
    expect(out).toContain('2개 항목을 확인해 주세요');
    expect(out).toContain('href="#email"');
    expect(out).toContain('href="#birth"');
    expect(out).toContain('생일을 선택해 주세요');
    expect(out).toContain('tabindex="-1"');
    expect(out).toMatch(/<h2[^>]*>2개 항목을 확인해 주세요<\/h2>/);
  });
  it('일본어', () => expect(ja(h(ErrorSummary, { errors }))).toContain('2件の項目を確認してください'));
});

describe('TableOfContents', () => {
  it('headingsToItems — id 가 있는 제목만, 단계는 태그에서', () => {
    expect(
      headingsToItems([
        { id: 'a', tagName: 'H2', textContent: ' 소개 ' },
        { id: '', tagName: 'H2', textContent: 'id 없음' },
        { id: 'b', tagName: 'H3', textContent: '설치' },
      ]),
    ).toEqual([
      { id: 'a', label: '소개', level: 2 },
      { id: 'b', label: '설치', level: 3 },
    ]);
  });
  it('pickActive — 보이는 제목 중 문서에서 가장 앞의 것, 하나도 안 보이면 직전 그대로', () => {
    const order = ['a', 'b', 'c'];
    expect(pickActive(order, new Set(['c', 'b']), null)).toBe('b');
    expect(pickActive(order, new Set(), 'b')).toBe('b');
    expect(pickActive(order, new Set(), null)).toBe(null);
  });
  it('items 를 주면 서버에서도 링크를 그리고, 지금 위치 표시는 화면이 뜬 뒤에', () => {
    const out = html(h(TableOfContents, { items: [{ id: 'intro', label: '소개' }, { id: 'setup', label: '설치', level: 3 }] }));
    expect(out).toContain('aria-label="목차"');
    expect(out).toContain('href="#intro"');
    expect(out).toContain('href="#setup"');
    expect(out).not.toContain('aria-current');
  });
  it('훑어 모으는 목차는 서버 그림에 없다', () => expect(html(h(TableOfContents, { container: 'doc' }))).toBe(''));
});

describe('BackToTop', () => {
  it('backToTopVisible — 문턱을 넘어야 보인다', () => {
    expect(backToTopVisible(0, 400)).toBe(false);
    expect(backToTopVisible(400, 400)).toBe(false);
    expect(backToTopVisible(401, 400)).toBe(true);
  });
  it('서버 그림은 숨은 버튼 (스크롤 위치는 화면이 뜬 뒤에 본다)', () => {
    const out = html(h(BackToTop));
    expect(out).toContain('aria-label="맨 위로"');
    expect(out).toContain('inert');
    expect(out).toContain('opacity-0');
  });
  it('일본어', () => expect(ja(h(BackToTop))).toContain('aria-label="ページの先頭へ"'));
});

describe('LanguageSelect', () => {
  it('languageOptions — 언어 이름은 그 언어로, 모르는 코드는 넘긴 이름', () => {
    expect(languageOptions(['ko', 'ja', 'en'])).toEqual([
      { locale: 'ko', name: '한국어' },
      { locale: 'ja', name: '日本語' },
      { locale: 'en', name: 'English' },
    ]);
    expect(languageOptions([{ locale: 'zh-TW', name: '繁體中文' }, 'xx'])).toEqual([
      { locale: 'zh-TW', name: '繁體中文' },
      { locale: 'xx', name: 'xx' },
    ]);
  });
  it('compact 는 아이콘 버튼 — 읽어 주는 이름에 지금 언어', () => {
    expect(html(h(LanguageSelect, { value: 'ko', onValueChange: noop }))).toContain('aria-label="화면 언어: 한국어"');
    expect(ja(h(LanguageSelect, { value: 'ja', onValueChange: noop }))).toContain('aria-label="表示言語：日本語"');
  });
  it('field 는 Select 칸 — 라벨과 지금 언어', () => {
    const out = html(h(LanguageSelect, { variant: 'field', value: 'ja', onValueChange: noop }));
    expect(out).toContain('화면 언어');
    expect(out).toContain('日本語');
  });
});

describe('Wizard', () => {
  it('canChangeStep — 앞으로 갈 때만 지금 단계를 검사하고, 막는 조건(guard)은 늘 본다', async () => {
    const no = async () => false;
    const yes = async () => true;
    expect(await canChangeStep({ from: 0, to: 1, validate: no })).toBe(false);
    expect(await canChangeStep({ from: 1, to: 0, validate: no })).toBe(true);
    expect(await canChangeStep({ from: 0, to: 1, validate: yes, guard: () => false })).toBe(false);
    expect(await canChangeStep({ from: 0, to: 1, validate: () => true, guard: yes })).toBe(true);
    expect(await canChangeStep({ from: 0, to: 1 })).toBe(true);
    expect(await canChangeStep({ from: 0, to: 1, validate: async () => Promise.reject(new Error('x')) })).toBe(false);
  });
  const steps = [
    { id: 'name', label: '이름', content: h('p', null, '이름 칸') },
    { id: 'birth', label: '생일', content: h('p', null, '생일 칸') },
  ];
  it('첫 단계 — 지금 단계 제목 · 내용 · 이전(누를 수 없음) · 다음', () => {
    const out = html(h(Wizard, { steps, onFinish: noop }));
    expect(out).toContain('aria-current="step"');
    expect(out).toMatch(/<h2[^>]*tabindex="-1"[^>]*>이름<\/h2>/);
    expect(out).toContain('이름 칸');
    expect(out).not.toContain('생일 칸');
    expect(out).toMatch(/<button[^>]*disabled=""[^>]*>.*이전/);
    expect(out).toContain('다음');
    expect(out).not.toContain('완료');
  });
  it('마지막 단계는 완료 버튼', () => {
    const out = html(h(Wizard, { steps, onFinish: noop, defaultCurrent: 1 }));
    expect(out).toContain('생일 칸');
    expect(out).toContain('완료');
  });
  it('일본어', () => expect(ja(h(Wizard, { steps, onFinish: noop }))).toContain('次へ'));
});
