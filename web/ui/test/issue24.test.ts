// 개선 요청 #24 — 한 대화에 한국어 설명 줄과 일본어 대사 줄을 섞는다: 말마다 plain, 글 그대로인 줄 안의 후리가나(plainRuby)
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ChatThread, type ChatMessage } from '../src/learning/ChatThread.tsx';
import { SpeakerBubble } from '../src/learning/SpeakerBubble.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const thread = (p: Record<string, unknown>) => html(h(ChatThread, p as never));
// 말 한 줄(role=group 「{name}의 대사」)만 잘라 본다 — 이름을 말마다 다르게 둔다
const group = (out: string, name: string) => {
  const at = out.indexOf(`aria-label="${name}의 대사"`);
  if (at < 0) return '';
  const next = out.indexOf('의 대사"', at + name.length + 20);
  return out.slice(at, next < 0 ? undefined : next);
};
// 글 그대로인 대사 칸(본문 크기 · 줄바꿈 유지)의 여는 태그와 안쪽
const plainSpan = (s: string) => /<span class="[^"]*text-body whitespace-pre-wrap wrap-break-word[^"]*"[^>]*>/.exec(s);
const count = (s: string, x: string) => s.split(x).length - 1;

const TUTOR = '「{名前|なまえ}」는 이름이에요.\n다음 줄';

describe('ChatThread — 말마다 plain (ChatMessage.plain)', () => {
  it('대화 plain=true · 이 말 plain=false → 이 말만 후리가나로 풀고 「글자로 보기」로 가린다(revealable 기본 true)', () => {
    const messages: ChatMessage[] = [
      { id: '1', side: 'other', name: '튜터', line: '{a|b} 그대로' },
      { id: '2', side: 'other', name: '하루', line: '{名前|なまえ}は？', plain: false },
    ];
    const out = thread({ messages, plain: true });
    const ja = group(out, '하루');
    expect(ja).toContain('text-ja-line');
    expect(ja).toContain('data-furi');
    expect(ja).toContain('글자로 보기');
    const ko = group(out, '튜터');
    expect(ko).toContain('{a|b} 그대로');
    expect(ko).not.toContain('글자로 보기');
  });
  it('대화 plain=false · 이 말 plain=true → 이 말만 글 그대로, 가리지 않는다(revealable 기본 false)', () => {
    const messages: ChatMessage[] = [
      { id: '1', side: 'other', name: '튜터', line: '{a|b} 그대로', plain: true },
      { id: '2', side: 'other', name: '하루', line: '{名前|なまえ}は？' },
    ];
    const out = thread({ messages });
    const ko = group(out, '튜터');
    expect(plainSpan(ko)).not.toBeNull();
    expect(ko).toContain('{a|b} 그대로');
    expect(ko).not.toContain('글자로 보기');
    expect(ko).not.toContain('text-ja-line');
    const ja = group(out, '하루');
    expect(ja).toContain('data-furi');
    expect(ja).toContain('글자로 보기');
  });
  it('이 말에 revealable 을 주면 그 값이 이긴다', () => {
    const out = thread({ messages: [{ id: '1', side: 'other', name: '튜터', line: '안녕', plain: true, revealable: true }] });
    expect(out).toContain('글자로 보기');
  });
  it('otherStyle="text" 글 문단도 말마다 — plain=false 면 일본어 줄, true 면 본문 줄', () => {
    const messages: ChatMessage[] = [
      { id: '1', side: 'other', name: '튜터', line: '{a|b} 그대로', plain: true },
      { id: '2', side: 'other', name: '하루', line: '{名前|なまえ}は？', plain: false },
    ];
    const out = thread({ messages, otherStyle: 'text', plain: true });
    expect(plainSpan(group(out, '튜터'))).not.toBeNull();
    expect(group(out, '튜터')).toContain('{a|b} 그대로');
    expect(group(out, '하루')).toContain('text-ja-line');
    expect(group(out, '하루')).toContain('data-furi');
  });
  it('내 말도 말마다 — 대화 plain 이어도 plain=false 면 후리가나', () => {
    const out = thread({ messages: [{ id: '1', side: 'me', line: '{元気|げんき}です', plain: false }], plain: true, meName: '민지' });
    expect(group(out, '민지')).toContain('data-furi');
    expect(group(out, '민지')).not.toContain('글자로 보기');
  });
});

describe('plainRuby — 글 그대로인 줄 안의 {漢字|かんじ} 만 후리가나', () => {
  const check = (s: string) => {
    const open = plainSpan(s);
    expect(open).not.toBeNull();
    // 바깥 글 칸에는 lang 이 없고, lang="ja" 는 후리가나 조각 하나에만
    expect(open![0]).not.toContain('lang=');
    expect(count(s, 'lang="ja"')).toBe(1);
    expect(s).toMatch(/「<span lang="ja" class="jp"><span class="furi-w"><span data-furi="true" aria-hidden="true" class="furi-r">なまえ<\/span>名前<\/span><\/span>」는 이름이에요\.\n다음 줄/);
    expect(s).not.toContain('{名前|なまえ}');
  };
  it('SpeakerBubble plain + plainRuby', () => check(html(h(SpeakerBubble, { name: '튜터', line: TUTOR, plain: true, plainRuby: true, revealable: false }))));
  it('SpeakerBubble — plain 이 아니면 plainRuby 는 아무 일도 하지 않는다', () => {
    const p = { name: '하루', line: '{名前|なまえ}は？' };
    expect(html(h(SpeakerBubble, { ...p, plainRuby: true }))).toBe(html(h(SpeakerBubble, p)));
  });
  it('SpeakerBubble plainRuby 끔 — { | } 가 글 그대로', () => {
    const out = html(h(SpeakerBubble, { name: '튜터', line: TUTOR, plain: true, plainRuby: false, revealable: false }));
    expect(out).toContain(TUTOR);
    expect(out).not.toContain('data-furi');
  });
  it('ChatThread plainRuby — 말풍선 모양의 plain 줄', () => check(group(thread({ plain: true, plainRuby: true, messages: [{ id: '1', side: 'other', name: '튜터', line: TUTOR }] }), '튜터')));
  it('ChatThread plainRuby — 글 문단(otherStyle="text")의 plain 줄', () =>
    check(group(thread({ plain: true, plainRuby: true, otherStyle: 'text', messages: [{ id: '1', side: 'other', name: '튜터', line: TUTOR }] }), '튜터')));
  it('ChatThread plainRuby — 말마다 plain 으로 켠 줄에도', () => check(group(thread({ plainRuby: true, messages: [{ id: '1', side: 'other', name: '튜터', line: TUTOR, plain: true }] }), '튜터')));
  it('ChatThread plainRuby 끔(기본) — plain 줄의 { | } 는 글 그대로', () => {
    const out = thread({ plain: true, messages: [{ id: '1', side: 'other', name: '튜터', line: TUTOR }] });
    expect(out).toContain(TUTOR);
    expect(out).not.toContain('data-furi');
  });
  it('ChatThread — 이 말의 plainRuby=false 가 대화의 plainRuby 를 이긴다(학습자가 친 { | } 를 글 그대로)', () => {
    const out = thread({ plain: true, plainRuby: true, meName: '민지', messages: [{ id: '1', side: 'me', line: '{a|b} 라고 쳤어', plainRuby: false }] });
    expect(group(out, '민지')).toContain('{a|b} 라고 쳤어');
    expect(group(out, '민지')).not.toContain('data-furi');
  });
  it('ChatThread — 이 말의 plainRuby=true 는 대화 plainRuby 없이도 그 plain 줄에만', () => {
    const messages: ChatMessage[] = [
      { id: '1', side: 'other', name: '튜터', line: TUTOR, plainRuby: true },
      { id: '2', side: 'other', name: '지민', line: '{a|b} 그대로' },
    ];
    const out = thread({ plain: true, messages });
    check(group(out, '튜터'));
    expect(group(out, '지민')).toContain('{a|b} 그대로');
  });
});

describe('rubyInPlain — 표기 경계 (parseRuby 가 바뀌면 여기서 드러난다)', () => {
  const bubble = (line: string, faded?: boolean) => html(h(SpeakerBubble, { name: '튜터', line, plain: true, plainRuby: true, revealable: false, faded }));
  it('닫히지 않은 표기 · 빈 읽기는 글 그대로', () => {
    for (const line of ['{今日|きょう は', '{a|} 라고']) {
      const out = bubble(line);
      expect(out).toContain(line.replace(/\|/g, '|'));
      expect(out).not.toContain('lang="ja"');
    }
  });
  it('붙은 두 조각은 후리가나 두 개', () => {
    const out = bubble('{今日|きょう}{天気|てんき}');
    expect(count(out, 'lang="ja"')).toBe(2);
    expect(out).toContain('きょう');
    expect(out).toContain('てんき');
  });
  it('세로줄이 둘이면 첫 세로줄 뒤가 모두 읽기', () => {
    expect(bubble('{a|b|c}')).toContain('b|c');
  });
  it('faded 와 함께 써도 후리가나 · 바깥 글 그대로', () => {
    const out = bubble('「{名前|なまえ}」라고 말해 봐', true);
    expect(count(out, 'lang="ja"')).toBe(1);
    expect(out).toContain('라고 말해 봐');
  });
});
