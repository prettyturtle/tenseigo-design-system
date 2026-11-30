// 보강 V3 — 가린 표시(maskEmail · maskPhone · maskName)
import { describe, expect, it } from 'vitest';
import { maskEmail, maskName, maskPhone } from '../src/lib/format.ts';

describe('maskEmail — 앞 두 글자만 남기고 도메인은 숨긴다 (서버의 가린 이메일과 같은 꼴)', () => {
  it('기본', () => {
    expect(maskEmail('minji.kim@example.test')).toBe('mi***@…');
    expect(maskEmail('abcd@example.test')).toBe('ab***@…');
  });
  it('앞부분이 세 글자 이하면 전부 가린다', () => {
    expect(maskEmail('yu@example.test')).toBe('***@…');
    expect(maskEmail('abc@example.test')).toBe('***@…');
  });
  it('domain: true 면 도메인을 보인다', () => {
    expect(maskEmail('minji.kim@example.test', { domain: true })).toBe('mi***@example.test');
  });
  it('@ 가 없거나 비면', () => {
    expect(maskEmail('')).toBe('');
    expect(maskEmail('minji')).toBe('mi***');
  });
});

describe('maskPhone — 숫자 차례로 가린다 (묶음 자리에 기대지 않는다)', () => {
  it('휴대폰(01x, 10–11자리) — 앞 3 · 뒤 4 자리만 남긴다', () => {
    expect(maskPhone('010-1234-5678')).toBe('010-****-5678');
    expect(maskPhone('01012345678')).toBe('010****5678');
    expect(maskPhone('011-123-4567')).toBe('011-***-4567');
    // 묶음을 달리 끊어도 같은 숫자가 가려진다
    expect(maskPhone('010 1234 56 78')).toBe('010 **** 56 78');
  });
  it('그 밖의 번호 — 뒤 4 자리만 남긴다', () => {
    expect(maskPhone('02-123-4567')).toBe('**-***-4567');
    expect(maskPhone('0212345678')).toBe('******5678');
    expect(maskPhone('+81 90-1234-5678')).toBe('+** **-****-5678');
  });
  it('8자리보다 짧으면 모두 가린다', () => {
    expect(maskPhone('12345')).toBe('*****');
    expect(maskPhone('1234567')).toBe('*******');
    expect(maskPhone('')).toBe('');
  });
  it('전각 · 다른 문자의 숫자도 가린다 (ASCII 와 같은 자리)', () => {
    expect(maskPhone('０１０-１２３４-５６７８')).toBe('０１０-****-５６７８');
    expect(maskPhone('０２-１２３-４５６７')).toBe('**-***-４５６７');
    expect(maskPhone('٠١٢٣٤٥٦')).toBe('*******');
    expect(maskPhone('010-1234-5678 내선 １２')).toBe('010-****-5678 내선 **');
  });
  it('아래 · 위 첨자 · 동그라미 숫자도 숫자로 센다', () => {
    expect(maskPhone('₀₁₀-₁₂₃₄-₅₆₇₈')).toBe('₀₁₀-****-₅₆₇₈');
    expect(maskPhone('①②③④⑤')).toBe('*****');
  });
  it('내선은 첫 표시(내선 · 内線 · ext · x · #)부터 끝까지 숫자를 모두 가린다', () => {
    expect(maskPhone('010-1234-5678 ext 1 2')).toBe('010-****-5678 ext * *');
    expect(maskPhone('010-1234-5678 x12 ext3')).toBe('010-****-5678 x** ext*');
    expect(maskPhone('02-1234-5678 #1 #2')).toBe('**-****-5678 #* #*');
  });
  it('내선은 본 번호와 따로 — 본 번호 규칙대로 가리고 내선 숫자는 모두 가린다', () => {
    expect(maskPhone('010-1234-5678 내선 12')).toBe('010-****-5678 내선 **');
    expect(maskPhone('02-123-4567 ext. 305')).toBe('**-***-4567 ext. ***');
  });
});

describe('maskName — 첫 글자와 끝 글자 사이를 가린다', () => {
  const ko = { locale: 'ko-KR' };
  it('한국 이름', () => {
    expect(maskName('홍길동', ko)).toBe('홍*동');
    expect(maskName('남궁민수', ko)).toBe('남**수');
    expect(maskName('홍길', ko)).toBe('홍*');
    expect(maskName('홍', ko)).toBe('*');
    expect(maskName('', ko)).toBe('');
  });
  it('띄어 쓴 이름은 빈칸을 남긴다', () => {
    expect(maskName('John Smith', { locale: 'en-US' })).toBe('J*** ****h');
    expect(maskName('山田 太郎', { locale: 'ja-JP' })).toBe('山* *郎');
  });
  it('합친 글자를 쪼개지 않는다', () => {
    expect(maskName('がけい', { locale: 'ja-JP' })).toBe('が*い');
  });
});

// ── 새 변형 — 계산 도우미와 서버 그림 ──
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AudioClipPlayer } from '../src/backoffice/AudioClipPlayer.tsx';
import { BarChart } from '../src/backoffice/BarChart.tsx';
import { DataTable, windowRange } from '../src/backoffice/DataTable.tsx';
import { LineChart } from '../src/backoffice/LineChart.tsx';
import { ScheduleTimeline, shiftRange } from '../src/backoffice/ScheduleTimeline.tsx';
import { CodeBlock } from '../src/data-display/CodeBlock.tsx';
import { Progress } from '../src/feedback/Progress.tsx';
import { stackValues } from '../src/lib/chart.ts';

const html = (node: unknown) => renderToStaticMarkup(node as never);

describe('stackValues — 계열마다 그 계열까지의 합', () => {
  it('빈 칸은 0', () => {
    expect(stackValues([[1, 2], [3], [1, 1]], 2)).toEqual([
      [1, 2],
      [4, 2],
      [5, 3],
    ]);
    expect(stackValues([], 3)).toEqual([]);
  });
});

describe('BarChart 여러 계열 · 선 · 범례', () => {
  const labels = ['월', '화'];
  const series = [
    { name: '완료', values: [3, 5] },
    { name: '중단', values: [1, 2], tone: 'neutral' as const },
  ];
  it('숨은 표에 계열마다 열이 생긴다 (선 계열 포함)', () => {
    const out = html(h(BarChart, { label: '요일별', labels, series, layout: 'stacked', lines: [{ name: '지난주', values: [4, 4], dashed: true }] }));
    expect(out).toContain('<thead><tr><th scope="col">항목</th><th scope="col">완료</th><th scope="col">중단</th><th scope="col">지난주</th></tr></thead>');
    expect(out).toContain('<tr><th scope="row">화</th><td>5</td><td>2</td><td>4</td></tr>');
  });
  it('여러 계열은 보이기만 하는 범례, legend 면 계열마다 켜고 끄는 칩', () => {
    expect(html(h(BarChart, { label: '요일별', labels, series }))).toMatch(/<ul class="mb-2[^"]*" aria-hidden="true">/);
    const on = html(h(BarChart, { label: '요일별', labels, series, legend: true }));
    expect(on).toContain('role="group" aria-label="요일별 범례"');
    expect(on.match(/aria-pressed="true"/g)).toHaveLength(2);
  });
});

describe('LineChart legend · dashed', () => {
  it('계열이 하나여도 legend 면 칩이 생기고, 켠 계열이 하나뿐이면 끌 수 없다', () => {
    const out = html(h(LineChart, { label: '추세', labels: ['1', '2'], series: [{ name: '활성', values: [1, 2] }], legend: true }));
    expect(out).toContain('aria-pressed="true"');
    expect(out).toMatch(/<button[^>]*disabled=""[^>]*aria-pressed="true"|<button[^>]*aria-pressed="true"[^>]*disabled=""/);
  });
  it('점선 계열은 범례에 점선으로', () => {
    const out = html(h(LineChart, { label: '추세', labels: ['1', '2'], series: [{ name: '이번 주', values: [1, 2] }, { name: '지난주', values: [2, 1], dashed: true }] }));
    expect(out).toContain('stroke-dasharray="4 3"');
  });
});

describe('DataTable virtualize — 보이는 행만', () => {
  it('windowRange', () => {
    expect(windowRange(0, 200, 40, 1000)).toEqual({ start: 0, end: 11 });
    expect(windowRange(4000, 200, 40, 1000)).toEqual({ start: 94, end: 111 });
    expect(windowRange(39_990, 200, 40, 1000)).toEqual({ start: 993, end: 1000 });
    expect(windowRange(0, 200, 40, 0)).toEqual({ start: 0, end: 0 });
  });
  type Row = { id: string; name: string };
  const rows: Row[] = Array.from({ length: 1000 }, (_, i) => ({ id: `r${i}`, name: `행 ${i}` }));
  const base = { label: '큰 표', columns: [{ key: 'name', header: '이름' }], rows, rowId: (r: Row) => r.id, onRowActivate: () => {} };
  it('높이를 숫자로 주면 첫 화면의 행만 그리고 전체 행 수를 알린다', () => {
    const out = html(h(DataTable<Row>, { ...base, height: 240, virtualize: true }));
    expect(out.match(/data-row="true"/g)).toHaveLength(12);
    expect(out).toContain('aria-rowcount="1001"');
    expect(out).toContain('aria-rowindex="2"');
    expect(out).toContain(`height:${(1000 - 12) * 40}px`);
  });
  it('높이가 없으면 virtualize 를 무시한다 (쪽 나누기 그대로)', () => {
    expect(html(h(DataTable<Row>, { ...base, virtualize: true }))).toBe(html(h(DataTable<Row>, base)));
  });
});

describe('ScheduleTimeline progress · onItemChange', () => {
  it('shiftRange — 길이를 지켜 옮기고 벽에서 멈춘다 · 끝일은 시작을 넘지 않는다', () => {
    const r = { start: '2027-03-10', end: '2027-03-12' };
    expect(shiftRange(r, 'move', 3, '2027-03-01', '2027-03-31')).toEqual({ start: '2027-03-13', end: '2027-03-15' });
    expect(shiftRange(r, 'move', -20, '2027-03-01', '2027-03-31')).toEqual({ start: '2027-03-01', end: '2027-03-03' });
    expect(shiftRange(r, 'move', 30, '2027-03-01', '2027-03-31')).toEqual({ start: '2027-03-29', end: '2027-03-31' });
    expect(shiftRange(r, 'end', -5, '2027-03-01', '2027-03-31')).toEqual({ start: '2027-03-10', end: '2027-03-10' });
    expect(shiftRange(r, 'start', 1, '2027-03-01', '2027-03-31')).toEqual({ start: '2027-03-11', end: '2027-03-12' });
  });
  const items = [{ id: 'a', label: '봄 장면', start: '2027-03-02', end: '2027-03-20', progress: 0.4 }];
  it('진행은 막대 아래 줄과 읽어 주는 이름', () => {
    const out = html(h(ScheduleTimeline, { label: '일정', items, today: '2027-03-12' }));
    expect(out).toContain('aria-label="봄 장면, 2027년 3월 2일 ~ 2027년 3월 20일, 진행 40%"');
    expect(out).toMatch(/data-progress="true" class="[^"]*bg-accent" style="width:40%"/);
  });
  it('onItemChange 면 키보드 안내와 양 끝 손잡이', () => {
    const out = html(h(ScheduleTimeline, { label: '일정', items, today: '2027-03-12', onItemChange: () => {} }));
    expect(out).toContain('Space 로 들고 좌우 화살표로 옮겨요');
    expect(out).toContain('aria-describedby=');
    expect(out).toContain('data-edge="start"');
    expect(out).toContain('data-edge="end"');
  });
});

describe('AudioClipPlayer rates', () => {
  it('속도 버튼 — 이름과 지금 속도, 다른 속도는 자리만 잡는다', () => {
    const out = html(h(AudioClipPlayer, { label: '대사 3 음성', src: '/a.mp3', duration: 3, rates: [0.75, 1, 1.5] }));
    expect(out).toContain('<span class="sr-only">재생 속도, </span>');
    expect(out).toMatch(/<span class="\[grid-area:1\/1\]">1배<\/span>/);
    expect(out).toMatch(/aria-hidden="true" class="\[grid-area:1\/1\] invisible">0\.75배/);
  });
});

describe('CodeBlock follow · lineLevel', () => {
  const code = 'INFO 시작\nWARN 느림\nERROR 실패\nDEBUG 값';
  const level = (line: string) => (line.startsWith('ERROR') ? 'error' : line.startsWith('WARN') ? 'warning' : line.startsWith('DEBUG') ? 'debug' : 'info') as 'error';
  it('줄마다 수준 칠', () => {
    const out = html(h(CodeBlock, { code, lineLevel: level }));
    expect(out).toContain('class="flex min-h-lh bg-danger-soft"');
    expect(out).toContain('class="flex min-h-lh bg-warning-soft"');
    expect(out).toContain('class="flex min-h-lh text-text-subtle"');
    expect(out).toContain('class="flex min-h-lh"');
  });
  it('follow 면 키보드로 굴릴 수 있다', () => {
    expect(html(h(CodeBlock, { code, follow: true }))).toMatch(/<pre tabindex="0"/);
  });
});

describe('Progress thresholds — Gauge 와 같은 이름', () => {
  it('막대 · 고리에 기준 눈금, 범위 밖과 모름은 그리지 않는다', () => {
    const bar = html(h(Progress, { label: '목표', value: 50, thresholds: [80, 120] }));
    expect(bar.match(/data-threshold/g)).toHaveLength(1);
    expect(bar).toContain('left:80%');
    expect(html(h(Progress, { label: '목표', value: 50, variant: 'ring', thresholds: [80] })).match(/data-threshold/g)).toHaveLength(1);
    expect(html(h(Progress, { label: '목표', indeterminate: true, thresholds: [80] }))).not.toContain('data-threshold');
  });
});
