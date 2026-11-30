import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { NumberStepper } from '../src/inputs/NumberStepper.tsx';
import { RadioGroup } from '../src/inputs/Radio.tsx';
import { Switch } from '../src/inputs/Switch.tsx';
import { TextField } from '../src/inputs/TextField.tsx';
import { Steps } from '../src/navigation/Steps.tsx';

const helpButton = (html: string, name: string) => new RegExp(`<button[^>]*aria-label="${name}"[^>]*aria-haspopup="dialog"|<button[^>]*aria-haspopup="dialog"[^>]*aria-label="${name}"`).test(html);

describe('HelpTip next to labels', () => {
  it('inputs draw a "?" button after the label only when labelHelp is given', () => {
    const plain = renderToStaticMarkup(createElement(TextField, { label: 'TTS용 문장' }));
    const withHelp = renderToStaticMarkup(createElement(TextField, { label: 'TTS용 문장', labelHelp: 'TTS 에만 보내요' }));
    expect(helpButton(plain, 'TTS용 문장 도움말')).toBe(false);
    expect(helpButton(withHelp, 'TTS용 문장 도움말')).toBe(true);
    // 라벨 안에 넣지 않는다 — 라벨을 누르면 칸만 반응하게
    expect(withHelp).not.toMatch(/<label[^>]*>[^<]*<button/);
    expect(helpButton(renderToStaticMarkup(createElement(NumberStepper, { label: '순서', labelHelp: '몇 번째 장면' })), '순서 도움말')).toBe(true);
    expect(helpButton(renderToStaticMarkup(createElement(Switch, { label: '한국어 가능', labelHelp: '기준표' })), '한국어 가능 도움말')).toBe(true);
    expect(helpButton(renderToStaticMarkup(createElement(RadioGroup, { label: '역할', options: [{ value: 'a', label: 'A' }], labelHelp: '화면 권한' })), '역할 도움말')).toBe(true);
  });
  it('a hidden label gets no "?"', () => {
    expect(helpButton(renderToStaticMarkup(createElement(TextField, { label: '찾기', hideLabel: true, labelHelp: 'x' })), '찾기 도움말')).toBe(false);
  });
  it('steps can carry a help "?" for every stage, including the ones still ahead', () => {
    const html = renderToStaticMarkup(createElement(Steps, { current: 0, steps: [{ id: 'a', label: '초안', help: '처음' }, { id: 'b', label: '배포됨', help: '끝' }] }));
    expect(helpButton(html, '초안 단계 도움말')).toBe(true);
    expect(helpButton(html, '배포됨 단계 도움말')).toBe(true);
  });
});
