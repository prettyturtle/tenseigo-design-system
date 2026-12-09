// @멘션 계산 — 값은 「@[이름](id)」 토큰이 든 글(markup), 칸에는 「@이름」 만 보인다. MentionInput 이 쓰고, 서버도 같은 규칙으로 읽는다
// 사람이 친 글은 「\」→「\\」, 「@[」→「@\[」 로 막아 두어 토큰을 흉내 낸 글이 멘션이 되지 않는다. 서버는 mentionedIds 를 받는 사람 권한과 대조해야 한다

/** 보이는 글 안 멘션 하나의 자리 [start, end) — 「@이름」 전체 */
export interface MentionRange {
  start: number;
  end: number;
  id: string;
  label: string;
}

const escapePlain = (s: string) => s.replace(/\\/g, '\\\\').replace(/@\[/g, '@\\[');
// 토큰 모양을 깨는 글자는 이름 · id 에서 뺀다
const clean = (s: string, bad: RegExp) => s.replace(bad, '');

/**
 * markup → 보이는 글 + 멘션 자리. 막아 둔 글자(\x)를 먼저 먹어야 「@\[」 가 토큰으로 읽히지 않는다.
 * 닫는 「]」 · 「)」 자리를 뒤에서 앞으로 한 번 훑어 표로 두고 읽는다 — 정규식으로 찾으면 닫히지 않은 「@[」 가 이어질 때 글 길이의 제곱만큼 느려진다(iOS TMention.parse 와 같은 규칙)
 */
export function parseMentions(markup: string): { text: string; mentions: MentionRange[] } {
  const n = markup.length;
  const nextClose = new Int32Array(n + 2).fill(-1);
  const nextParen = new Int32Array(n + 2).fill(-1);
  for (let k = n - 1; k >= 0; k--) {
    nextClose[k] = markup[k] === ']' ? k : nextClose[k + 1]!;
    nextParen[k] = markup[k] === ')' ? k : nextParen[k + 1]!;
  }
  const parts: string[] = [];
  const mentions: MentionRange[] = [];
  let length = 0;
  let last = 0;
  const push = (s: string) => {
    parts.push(s);
    length += s.length;
  };
  let i = 0;
  while (i < n) {
    const c = markup[i];
    if (c === '\\' && i + 1 < n) {
      push(markup.slice(last, i));
      push(markup[i + 1]!);
      i += 2;
      last = i;
      continue;
    }
    if (c === '@' && markup[i + 1] === '[') {
      const labelEnd = nextClose[i + 2]!;
      const idEnd = labelEnd !== -1 && markup[labelEnd + 1] === '(' ? nextParen[labelEnd + 2]! : -1;
      if (idEnd !== -1) {
        push(markup.slice(last, i));
        const label = markup.slice(i + 2, labelEnd);
        mentions.push({ start: length, end: length + 1 + label.length, id: markup.slice(labelEnd + 2, idEnd), label });
        push(`@${label}`);
        i = idEnd + 1;
        last = i;
        continue;
      }
    }
    i += 1;
  }
  push(markup.slice(last));
  return { text: parts.join(''), mentions };
}

/** 보이는 글 + 멘션 자리 → markup. 자리가 글과 맞지 않는 멘션(「@이름」 이 아님)은 글로 남긴다 */
export function serializeMentions(text: string, mentions: readonly MentionRange[]): string {
  let out = '';
  let last = 0;
  for (const m of [...mentions].sort((a, b) => a.start - b.start)) {
    if (m.start < last || text.slice(m.start, m.end) !== `@${m.label}`) continue;
    out += escapePlain(text.slice(last, m.start)) + `@[${clean(m.label, /[\]]/g)}](${clean(m.id, /[)]/g)})`;
    last = m.end;
  }
  return out + escapePlain(text.slice(last));
}

/**
 * 글이 prev → next 로 바뀌었을 때의 멘션 — 바뀐 곳 앞은 그대로, 뒤는 길이 차만큼 옮기고, 바뀐 곳에 걸친 멘션은 글로 풀린다.
 * caret(바뀐 뒤 커서)을 주면 바뀐 곳을 그 자리로 좁힌다 — 「@@하루」 처럼 같은 글자가 이어지면 앞뒤 비교만으로는 어디가 바뀌었는지 모른다
 */
export function shiftMentions(prev: string, next: string, mentions: readonly MentionRange[], caret?: number): MentionRange[] {
  const delta = next.length - prev.length;
  const maxP = Math.min(prev.length, next.length, caret === undefined ? Infinity : Math.max(0, caret - Math.max(0, delta)));
  let p = 0;
  while (p < maxP && prev[p] === next[p]) p++;
  const maxS = Math.min(prev.length - p, next.length - p, caret === undefined ? Infinity : Math.max(0, next.length - caret));
  let s = 0;
  while (s < maxS && prev[prev.length - 1 - s] === next[next.length - 1 - s]) s++;
  const prevEnd = prev.length - s;
  const out: MentionRange[] = [];
  for (const m of mentions) {
    if (m.end <= p) out.push(m);
    else if (m.start >= prevEnd) out.push({ ...m, start: m.start + delta, end: m.end + delta });
  }
  return out;
}

/** 커서 바로 앞이 「@찾는말」 이면 그 자리 — @ 는 글 처음이거나 빈칸 · 여는 괄호 뒤. 멘션 안이거나 빈칸이 끼면 null */
export function mentionQueryAt(text: string, caret: number, mentions: readonly MentionRange[], max = 30): { start: number; query: string } | null {
  if (mentions.some((m) => caret > m.start && caret <= m.end)) return null;
  for (let i = caret - 1; i >= 0 && caret - i <= max + 1; i--) {
    const c = text[i]!;
    if (/\s/.test(c)) return null;
    if (c === '@') {
      if (i > 0 && !/[\s(（「]/.test(text[i - 1]!)) return null;
      return { start: i, query: text.slice(i + 1, caret) };
    }
  }
  return null;
}

/** 목록을 열지 — Esc 로 닫은 「@」(dismissedAt)는 커서가 그 「@」 를 떠날 때까지 다시 열지 않는다. 떠나면 닫은 자리를 잊는다 */
export function mentionListState(q: { start: number } | null, dismissedAt: number | null): { open: boolean; dismissedAt: number | null } {
  const kept = q && q.start === dismissedAt ? dismissedAt : null;
  return { open: !!q && q.start !== kept, dismissedAt: kept };
}

/** Enter · Tab 으로 넣을 수 있나 — 목록이 열려 있고 가리킨 줄이 있고 꺼지지 않았을 때. 아니면 키는 칸의 것(줄바꿈 · 다음 칸) */
export const canChoose = (open: boolean, options: readonly { disabled?: boolean }[], at: number) => open && !!options[at] && !options[at].disabled;

/** 가리킨 줄을 목록 안으로 — 목록이 (비동기로) 줄어도 없는 줄을 가리키지 않게. 비면 -1 */
export const clampIndex = (i: number, n: number) => (n > 0 ? Math.min(Math.max(i, 0), n - 1) : -1);

/** [start, end) 를 「@이름 」 으로 바꾸고 멘션을 더한다. 새 커서는 빈칸 뒤 */
export function insertMention(text: string, mentions: readonly MentionRange[], start: number, end: number, who: { id: string; label: string }): { text: string; mentions: MentionRange[]; caret: number } {
  const piece = `@${who.label} `;
  const next = text.slice(0, start) + piece + text.slice(end);
  const moved = shiftMentions(text, next, mentions, start + piece.length);
  const added: MentionRange = { start, end: start + 1 + who.label.length, id: who.id, label: who.label };
  return { text: next, mentions: [...moved, added].sort((a, b) => a.start - b.start), caret: start + piece.length };
}

/** 커서가 멘션 바로 뒤면 그 멘션 — Backspace 로 통째로 지운다 */
export const mentionEndingAt = (mentions: readonly MentionRange[], caret: number) => mentions.find((m) => m.end === caret);

/** 멘션된 id (중복 없이, 나온 차례) — 알림 보낼 사람 */
export const mentionedIds = (markup: string) => [...new Set(parseMentions(markup).mentions.map((m) => m.id))];

const MIRROR_PROPS = [
  'boxSizing',
  'width',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'borderTopWidth',
  'borderRightWidth',
  'borderBottomWidth',
  'borderLeftWidth',
  'fontFamily',
  'fontSize',
  'fontWeight',
  'fontStyle',
  'letterSpacing',
  'lineHeight',
  'textTransform',
  'wordSpacing',
  'tabSize',
] as const;

/** 글 칸 안에서 index 글자의 자리(칸 왼쪽 위 기준, 칸 스크롤 반영) — 같은 모양의 숨은 거울 상자에 글을 깔아 잰다 */
export function caretPoint(el: HTMLTextAreaElement, index: number): { left: number; top: number; height: number } {
  const doc = el.ownerDocument;
  const mirror = doc.createElement('div');
  const cs = getComputedStyle(el);
  for (const k of MIRROR_PROPS) mirror.style[k] = cs[k];
  Object.assign(mirror.style, { position: 'absolute', visibility: 'hidden', top: '0', left: '-9999px', whiteSpace: 'pre-wrap', overflowWrap: 'break-word', overflow: 'hidden' });
  mirror.textContent = el.value.slice(0, index);
  const mark = doc.createElement('span');
  mark.textContent = el.value.slice(index) || '.';
  mirror.appendChild(mark);
  doc.body.appendChild(mirror);
  const point = { left: mark.offsetLeft, top: mark.offsetTop - el.scrollTop, height: parseFloat(cs.lineHeight) || mark.offsetHeight };
  mirror.remove();
  return point;
}
