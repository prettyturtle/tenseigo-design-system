// Wave 4 v-inputs 새 부품 — TreeSelect · MentionInput · SignaturePad · PhotoAttach (순수 계산 + 서버 그림)
import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { canChoose, clampIndex, insertMention, mentionEndingAt, mentionedIds, mentionListState, mentionQueryAt, parseMentions, serializeMentions, shiftMentions } from '../src/inputs/mention.ts';
import { MentionInput } from '../src/inputs/MentionInput.tsx';
import { droppedUrls, nearestTile, PhotoAttach, takeWithin } from '../src/inputs/PhotoAttach.tsx';
import { endStroke, inkWidth, SignaturePad, toSignaturePoint } from '../src/inputs/SignaturePad.tsx';
import { branchIds, filterTree, findTreeNode, toggleTreeSelect, TreeSelect, treeSelectSummary } from '../src/inputs/TreeSelect.tsx';
import { UI_TEXT } from '../src/lib/uiText.ts';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const NODES = [
  { id: 'dev', label: '개발', children: [{ id: 'fe', label: '프런트엔드' }, { id: 'be', label: '백엔드' }] },
  { id: 'ops', label: '운영', children: [{ id: 'cs', label: '고객 지원', children: [{ id: 'cs-ko', label: '한국어 상담' }] }] },
  { id: 'hr', label: '인사' },
];

describe('TreeSelect 계산', () => {
  it('findTreeNode — 깊은 마디도', () => expect(findTreeNode(NODES, 'cs-ko')?.label).toBe('한국어 상담'));
  it('filterTree — 맞는 자손의 길만 남긴다', () => {
    const f = filterTree(NODES, '상담');
    expect(f.map((n) => n.id)).toEqual(['ops']);
    expect(f[0]!.children![0]!.children!.map((n) => n.id)).toEqual(['cs-ko']);
  });
  it('filterTree — 이름이 맞는 마디는 아래를 통째로', () => expect(filterTree(NODES, '개발')[0]!.children).toHaveLength(2));
  it('filterTree — 빈 말이면 그대로', () => expect(filterTree(NODES, ' ')).toBe(NODES));
  it('branchIds — 자식이 있는 마디', () => expect(branchIds(NODES)).toEqual(['dev', 'ops', 'cs']));
  it('toggleTreeSelect — 찾는 중 부모 줄을 누르면 보이는 잎만 켠다 (체크 상자 · Space 와 같게)', () => {
    const shown = filterTree(NODES, '프런트');
    expect(toggleTreeSelect(shown, 'dev', [])).toEqual(['fe']);
    expect(toggleTreeSelect(shown, 'dev', ['fe'])).toEqual([]);
    expect(toggleTreeSelect(NODES, 'dev', [])).toEqual(['fe', 'be']);
    expect(toggleTreeSelect(shown, 'hr', [])).toBeNull();
    expect(toggleTreeSelect(shown, null, [])).toBeNull();
  });
  it('treeSelectSummary — 「첫 이름 외 n개」', () => {
    const tpl = UI_TEXT.ko.treeSelectSummary;
    expect(treeSelectSummary([], tpl)).toBe('');
    expect(treeSelectSummary(['프런트엔드'], tpl)).toBe('프런트엔드');
    expect(treeSelectSummary(['프런트엔드', '백엔드', '인사'], tpl)).toBe('프런트엔드 외 2개');
  });
});

describe('TreeSelect 서버 그림', () => {
  it('하나 — 고른 이름 · 숨은 칸', () => {
    const out = html(createElement(TreeSelect, { label: '부서', nodes: NODES, defaultValue: 'be', name: 'team' }));
    expect(out).toContain('백엔드');
    expect(out).toContain('aria-haspopup="dialog"');
    expect(out).toMatch(/<input type="hidden" name="team" value="be"\/>/);
    // 겹침은 서버 그림에 없다
    expect(out).not.toContain('role="tree"');
  });
  it('여럿 — 요약 · id 마다 숨은 칸', () => {
    const out = html(createElement(TreeSelect, { label: '부서', nodes: NODES, multiple: true, defaultValue: ['fe', 'hr'], name: 'teams' }));
    expect(out).toContain('프런트엔드 외 1개');
    expect(out.match(/name="teams"/g)).toHaveLength(2);
  });
  it('빈 값은 자리 글자', () => expect(html(createElement(TreeSelect, { label: '부서', nodes: NODES }))).toContain(UI_TEXT.ko.select));
});

describe('mention — 토큰 ↔ 보이는 글', () => {
  const markup = '안녕 @[하루](u1) 그리고 @[아오이](u2)!';
  it('parse — 보이는 글과 자리', () => {
    const { text, mentions } = parseMentions(markup);
    expect(text).toBe('안녕 @하루 그리고 @아오이!');
    expect(mentions).toEqual([
      { start: 3, end: 6, id: 'u1', label: '하루' },
      { start: 11, end: 15, id: 'u2', label: '아오이' },
    ]);
  });
  it('serialize 는 parse 를 되돌린다', () => {
    const { text, mentions } = parseMentions(markup);
    expect(serializeMentions(text, mentions)).toBe(markup);
  });
  it('mentionedIds — 중복 없이 나온 차례', () => expect(mentionedIds('@[하루](u1) @[켄](u3) @[하루](u1)')).toEqual(['u1', 'u3']));
  it('shiftMentions — 앞에 치면 뒤 멘션이 옮겨 가고, 멘션 안을 고치면 글로 풀린다', () => {
    const { text, mentions } = parseMentions(markup);
    expect(shiftMentions(text, `네! ${text}`, mentions).map((m) => m.start)).toEqual([6, 14]);
    const broken = text.slice(0, 5) + text.slice(6); // 「하루」 의 루를 지움
    expect(shiftMentions(text, broken, mentions).map((m) => m.id)).toEqual(['u2']);
  });
  it('shiftMentions — 멘션 바로 뒤에 치면 그대로', () => {
    const { text, mentions } = parseMentions('@[하루](u1)');
    expect(shiftMentions(text, `${text}님`, mentions)).toEqual(mentions);
  });
  it('mentionQueryAt — 「@찾는말」', () => {
    expect(mentionQueryAt('안녕 @하', 5, [])).toEqual({ start: 3, query: '하' });
    expect(mentionQueryAt('@', 1, [])).toEqual({ start: 0, query: '' });
    expect(mentionQueryAt('mail@x', 6, [])).toBeNull();
    expect(mentionQueryAt('@하 루', 4, [])).toBeNull();
    const { text, mentions } = parseMentions('@[하루](u1)');
    expect(mentionQueryAt(text, 3, mentions)).toBeNull();
  });
  it('insertMention — 「@이름 」 으로 바꾸고 커서는 빈칸 뒤', () => {
    const r = insertMention('안녕 @하 ㅎ', [], 3, 5, { id: 'u1', label: '하루' });
    expect(r.text).toBe('안녕 @하루  ㅎ');
    expect(r.caret).toBe(7);
    expect(serializeMentions(r.text, r.mentions)).toBe('안녕 @[하루](u1)  ㅎ');
  });
  it('mentionEndingAt — Backspace 로 통째로 지울 멘션', () => {
    const { mentions } = parseMentions('@[하루](u1) 안녕');
    expect(mentionEndingAt(mentions, 3)?.id).toBe('u1');
    expect(mentionEndingAt(mentions, 4)).toBeUndefined();
  });
  it('토큰을 깨는 글자는 이름 · id 에서 뺀다', () => expect(serializeMentions('@a]b', [{ start: 0, end: 4, id: 'x)y', label: 'a]b' }])).toBe('@[ab](xy)'));
  it('사람이 친 토큰 모양 글은 멘션이 되지 않는다 — 막아 저장하고 그대로 되읽는다', () => {
    const forged = ['see @[관리자](admin)', '\\@[관리자](admin)', '@\\[관리자](admin)', '@\\\\[관리자](admin)\\'];
    for (const text of forged) {
      const markup = serializeMentions(text, []);
      expect(parseMentions(markup)).toEqual({ text, mentions: [] });
      expect(mentionedIds(markup)).toEqual([]);
    }
    expect(serializeMentions('see @[관리자](admin)', [])).toBe('see @\\[관리자](admin)');
  });
  it('진짜 멘션 옆의 흉내 토큰 · 빗금도 되읽기가 같다', () => {
    const text = 'a\\@하루 @[관리자](admin)';
    const mentions = [{ start: 2, end: 5, id: 'u1', label: '하루' }];
    const markup = serializeMentions(text, mentions);
    expect(markup).toBe('a\\\\@[하루](u1) @\\[관리자](admin)');
    expect(parseMentions(markup)).toEqual({ text, mentions });
    expect(mentionedIds(markup)).toEqual(['u1']);
  });
  it('shiftMentions(caret) — 멘션 바로 앞에 「@」 를 치거나 지워도 멘션이 남는다', () => {
    const bob = [{ start: 3, end: 7, id: 'b', label: 'Bob' }];
    expect(shiftMentions('hi @Bob', 'hi @@Bob', bob, 4)).toEqual([{ ...bob[0], start: 4, end: 8 }]);
    expect(shiftMentions('hi @Bob', 'hi @Bob!', bob, 8)).toEqual(bob);
    expect(shiftMentions('hi @Bob', 'hi @Bb', bob, 5)).toEqual([]);
    const x = [{ start: 2, end: 6, id: 'b', label: 'Bob' }];
    expect(shiftMentions('x@@Bob', 'x@Bob', x, 1)).toEqual([{ ...x[0], start: 1, end: 5 }]);
    expect(shiftMentions('xy@Bob', 'x@Bob', x, 1)).toEqual([{ ...x[0], start: 1, end: 5 }]);
  });
});

describe('MentionInput 목록 상태 (계산)', () => {
  it('Esc 로 닫은 「@」 는 같은 「@」 에서 더 쳐도 다시 열리지 않고, 다른 「@」 로 가면 열린다', () => {
    // Esc — 3번 자리 「@」 를 닫힌 자리로
    const dismissedAt = 3;
    const typed = mentionListState(mentionQueryAt('hi @사쿠', 7, []), dismissedAt);
    expect(typed).toEqual({ open: false, dismissedAt: 3 });
    const elsewhere = mentionListState(mentionQueryAt('hi @사쿠 @', 9, []), dismissedAt);
    expect(elsewhere).toEqual({ open: true, dismissedAt: null });
    expect(mentionListState(null, dismissedAt)).toEqual({ open: false, dismissedAt: null });
  });
  it('canChoose — 열려 있고 가리킨 줄이 있고 꺼지지 않았을 때만 Enter · Tab 을 받는다', () => {
    const opts = [{ disabled: false }, { disabled: true }];
    expect(canChoose(true, opts, 0)).toBe(true);
    expect(canChoose(true, opts, 1)).toBe(false);
    expect(canChoose(true, opts, -1)).toBe(false);
    expect(canChoose(true, [], 0)).toBe(false);
    expect(canChoose(false, opts, 0)).toBe(false);
  });
  it('clampIndex — 목록이 줄면 가리킨 줄을 마지막 줄로, 비면 -1', () => {
    expect(clampIndex(3, 5)).toBe(3);
    expect(clampIndex(3, 1)).toBe(0);
    expect(clampIndex(2, 0)).toBe(-1);
    expect(clampIndex(-1, 4)).toBe(0);
  });
});

describe('MentionInput 서버 그림', () => {
  it('보이는 글은 「@이름」, 폼에는 토큰째', () => {
    const out = html(createElement(MentionInput, { label: '댓글', options: [], defaultValue: '@[하루](u1) 고마워', name: 'body' }));
    expect(out).toMatch(/<textarea[^>]*>@하루 고마워<\/textarea>/);
    expect(out).toContain('name="body" value="@[하루](u1) 고마워"');
    expect(out).toContain('aria-autocomplete="list"');
  });
});

describe('SignaturePad', () => {
  it('toSignaturePoint — 칸 안 비율, 밖은 가둔다', () => {
    const r = { left: 10, top: 20, width: 200, height: 100 };
    expect(toSignaturePoint(110, 70, r, 0.5)).toEqual({ x: 0.5, y: 0.5, p: 0.5 });
    expect(toSignaturePoint(0, 500, r, 1)).toEqual({ x: 0, y: 1, p: 1 });
  });
  it('endStroke — 손을 떼면 획을 더하고, 시스템이 끊으면(pointercancel) 버린다', () => {
    const done = [[{ x: 0.1, y: 0.1, p: 0.5 }]];
    const live = [{ x: 0.2, y: 0.2, p: 0.5 }, { x: 0.3, y: 0.3, p: 0.5 }];
    expect(endStroke(done, live, 'up')).toEqual([...done, live]);
    expect(endStroke(done, live, 'cancel')).toBeNull();
    expect(endStroke(done, null, 'up')).toBeNull();
  });
  it('inkWidth — 힘 0.5 는 기본 굵기, 0~1 사이로 가둔다', () => {
    expect(inkWidth(0.5, 2)).toBe(2);
    expect(inkWidth(-1, 2)).toBeCloseTo(1.2);
    expect(inkWidth(5, 2)).toBeCloseTo(2.8);
  });
  it('서버 그림 — 캔버스 이름 · 빈 칸 안내 · 방식 고르기 · 버튼은 꺼짐', () => {
    const out = html(createElement(SignaturePad, { label: '서명', name: 'sign' }));
    expect(out).toContain('role="img"');
    expect(out).toContain('aria-label="서명 — 손가락이나 펜으로 서명해 주세요"');
    expect(out).toContain('여기에 서명해 주세요');
    expect(out).toContain('role="radiogroup"');
    expect(out.match(/<button[^>]*disabled=""[^>]*>/g)?.length).toBe(2);
    expect(out).toContain('name="sign" value=""');
  });
  it('defaultValue — 저장해 둔 서명(획)을 보여 주고 되돌리기 · 초기화가 켜진다', () => {
    const out = html(createElement(SignaturePad, { label: '서명', defaultValue: { strokes: [[{ x: 0.1, y: 0.5, p: 0.5 }, { x: 0.9, y: 0.5, p: 0.5 }]] } }));
    expect(out).not.toContain('여기에 서명해 주세요');
    expect(out.match(/<button[^>]*disabled=""[^>]*>/g)).toBeNull();
  });
  it('value — 이름 입력 서명을 그대로 보여 준다', () => {
    const out = html(createElement(SignaturePad, { label: '서명', value: { mode: 'type', strokes: [], typed: '김하루' } }));
    expect(out).toContain('value="김하루"');
    expect(out).not.toContain('여기에 서명해 주세요');
  });
  it('allowTyped=false 면 방식 고르기가 없다', () => expect(html(createElement(SignaturePad, { label: '서명', allowTyped: false }))).not.toContain('role="radiogroup"'));
});

describe('PhotoAttach', () => {
  it('nearestTile — 가장 가까운 칸', () => {
    const c = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 0, y: 100 },
    ];
    expect(nearestTile(c, 90, 10)).toBe(1);
    expect(nearestTile(c, 10, 80)).toBe(2);
  });
  it('droppedUrls — 값에 남은 주소는 놓지 않고, 빠진 것만 (부모가 들고 있는 동안 미리보기가 깨지지 않게)', () => {
    const made = ['blob:a', 'blob:b'];
    expect(droppedUrls(made, [{ id: '1', src: 'blob:a' }, { id: '2', src: 'blob:b' }])).toEqual([]);
    expect(droppedUrls(made, [{ id: '2', src: 'blob:b' }])).toEqual(['blob:a']);
    expect(droppedUrls(made, [{ id: '1', src: 'https://cdn/a.png' }])).toEqual(['blob:a', 'blob:b']);
  });
  it('hideLabel — 라벨을 눈에서만 숨긴다', () => expect(html(createElement(PhotoAttach, { label: '상품 사진', hideLabel: true }))).toMatch(/class="[^"]*sr-only[^"]*"[^>]*>상품 사진</));
  it('takeWithin — 남은 자리만큼', () => {
    expect(takeWithin([1, 2, 3], 8, 10)).toEqual({ take: [1, 2], over: 1 });
    expect(takeWithin([1], 10, 10)).toEqual({ take: [], over: 1 });
  });
  const items = [
    { id: 'a', src: '/a.png', alt: '앞모습' },
    { id: 'b', src: '/b.png' },
  ];
  it('서버 그림 — 대표 · n/max · 빼기 · 순서 손잡이', () => {
    const out = html(createElement(PhotoAttach, { label: '상품 사진', defaultValue: items, max: 5 }));
    expect(out).toContain('2/5');
    expect(out.match(/>대표</g)).toHaveLength(1);
    expect(out).toContain('aria-label="앞모습 제거"');
    expect(out).toContain('aria-label="사진 2 제거"');
    expect(out).toContain('aria-label="앞모습 순서 변경"');
    expect(out).toContain('사진 추가');
  });
  it('가득 차면 추가 칸이 꺼진다', () => {
    const out = html(createElement(PhotoAttach, { label: '사진', defaultValue: items, max: 2 }));
    expect(/<button[^>]*disabled=""[^>]*>[\s\S]*?사진 추가/.test(out)).toBe(true);
  });
});

describe('mention — 긴 글에서도 한 번 훑기(iOS TMention.parse 와 같은 규칙)', () => {
  it('닫는 괄호 없는 「@[」 가 16만 자 이어져도 빠르게 글로 남긴다', () => {
    const evil = '@['.repeat(80_000);
    const t0 = performance.now();
    const { text, mentions } = parseMentions(evil);
    expect(performance.now() - t0).toBeLessThan(200);
    expect(text).toBe(evil);
    expect(mentions).toEqual([]);
  });
  it('막은 글자 · 정상 토큰 · 끝의 「\\」 는 그대로', () => {
    expect(parseMentions('a\\@[b](c) @[하루](u1)\\')).toEqual({ text: 'a@[b](c) @하루\\', mentions: [{ start: 9, end: 12, id: 'u1', label: '하루' }] });
    expect(parseMentions('@[이름]( 없음')).toEqual({ text: '@[이름]( 없음', mentions: [] });
    expect(parseMentions('@[이름\n둘](u\n2)').mentions).toEqual([{ start: 0, end: 5, id: 'u\n2', label: '이름\n둘' }]);
  });
});
