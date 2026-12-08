'use client';
import { motion as motionTokens } from '@tenseigo/design-tokens';
import { ArrowDown, Check, CheckCheck, CircleAlert, Clock, RotateCw } from 'lucide-react';
import { motion } from 'motion/react';
import { createElement, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '../actions/Button.tsx';
import { Divider } from '../data-display/Divider.tsx';
import { addedCount, LoadMore, type LoadMoreStatus } from '../data-display/LoadMore.tsx';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { fill } from '../lib/uiText.ts';
import { useLearnText, useUiText } from '../theme/UiTextProvider.tsx';
import { RubyText, rubyInPlain } from './RubyText.tsx';
import { SpeakerBubble, type SpeakerTone } from './SpeakerBubble.tsx';

export interface ChatMessage {
  id: string;
  /** other = 상대(AI 인물) · me = 학습자 */
  side: 'other' | 'me';
  /** 말한 사람 이름. me 는 비우면 「나」 */
  name?: string;
  /** 대사. `{漢字|かんじ}` 표기 */
  line: string;
  pron?: string;
  meaning?: string;
  /** 보낸 시각 글자 — 부르는 쪽이 정해진 시간대·언어로 만들어 넘긴다 (그릴 때 시계를 읽지 않는다) */
  time?: string;
  avatar?: ReactNode;
  avatarText?: string;
  tone?: SpeakerTone;
  /** 상대 대사를 「글자로 보기」로 가려 둘지 (기본 true). 내 말은 늘 보인다 */
  revealable?: boolean;
  /** 말풍선 아래 줄 — 보통 AudioButton */
  footer?: ReactNode;
  /** 내 말의 보냄 상태 — 시각 옆에 보인다. 없으면 시각만 */
  status?: ChatMessageStatus;
  /** status="failed" 일 때 「다시 시도」를 누르면. 없으면 버튼 없이 문구만 */
  onRetry?: () => void;
  /** 답장한 말 — 말풍선 안 맨 위에 그 사람 이름과 글 두 줄까지 */
  quote?: { name: string; text: string };
  /** 이 말 앞에 그리는 구분선 글 — 보통 날짜(부르는 쪽이 시간대 · 언어를 정해 만든다) */
  divider?: string;
  /** 바로 앞 말과 같은 사람이 이어 말함 — 얼굴 · 이름 줄을 다시 그리지 않고(얼굴 자리는 비워 줄을 맞춘다) 간격을 좁힌다 */
  continued?: boolean;
  /** 아직 확정되지 않은 말 — 글자 줄 없이 말풍선만 옅게(state.pending). sending 보내는 중 · listening 음성 입력으로 받아 적는 중. 화면 읽기는 숨은 글자로 그 상태를 읽는다 */
  pending?: 'sending' | 'listening';
  /** 말 한 줄(말풍선 · 시각 줄을 품은 요소)에 붙는 class — 앱이 부품 안쪽 구조에 기대지 않고 줄을 꾸밀 자리 */
  className?: string;
  /** 말 한 줄 요소에 붙는 data 속성 — `{ fresh: '1' }` → `data-fresh="1"`. 키는 소문자 · 숫자 · 하이픈, 값이 undefined 면 붙이지 않는다 */
  data?: Readonly<Record<string, string | undefined>>;
  /** 임시 줄 — 기다리는 동안 맨 끝에 두는 뼈대 말풍선처럼 곧 사라질 줄. 새 말 판정(animateNew) · 「새 메시지 보기」의 기준점으로 삼지 않아 그 앞에 붙는 말도 새 말로 본다. 줄에 aria-busy 가 붙는다 */
  transient?: boolean;
  /** 이 말만 일반 채팅 글로(true) · 후리가나 대사로(false). 안 주면 대화의 plain 을 따른다 — 한국어 설명과 일본어 대사를 한 대화에 섞을 때 */
  plain?: boolean;
  /** 이 말이 plain 일 때 `{漢字|かんじ}` 만 후리가나로 그릴지. 안 주면 대화의 plainRuby 를 따른다 — 학습자가 친 글처럼 { | } 를 글 그대로 둘 말은 false */
  plainRuby?: boolean;
}

export type ChatMessageStatus = 'sending' | 'sent' | 'read' | 'failed';

export interface ChatThreadProps {
  messages: ChatMessage[];
  /** 주면 그 사람이 입력 중인 점 세 개가 맨 아래에 */
  typing?: string;
  /** 내 말풍선 이름 (기본 「나」) */
  meName?: string;
  /** 대화 기록의 읽어 주는 이름 (기본 「대화」) */
  label?: string;
  /** 아래 입력 자리 (입력칸 · 마이크) — 부품에 들어 있지 않다 */
  composer?: ReactNode;
  /** 일반 채팅 — 대사를 `{漢字|かんじ}` 로 풀지 않고 글 그대로 그리며, 상대 말도 가리지 않는다(revealable 기본 false) */
  plain?: boolean;
  /** plain 인 말(말마다 plain 으로 켠 말 포함) 안의 `{漢字|かんじ}` 만 후리가나로 — 나머지 글 · 줄바꿈 · 본문 크기는 그대로 (기본 false) */
  plainRuby?: boolean;
  /** 상대 말 모양 — bubble 말풍선 · 얼굴 · 이름(기본) · text 말풍선 · 얼굴 · 이름 없이 글 문단(늘 보임). 상대가 한 명뿐인 AI 튜터처럼 이름이 위 막대에 있을 때 */
  otherStyle?: 'bubble' | 'text';
  /** false 면 내 말풍선의 이름 · 얼굴을 그리지 않는다 (기본 true) */
  showMeIdentity?: boolean;
  /** true 면 내 말풍선 폭을 글 길이만큼 (최대 폭은 그대로 88%) */
  fitMine?: boolean;
  /** 위 끝 근처까지 올리면 앞쪽 묶음을 부른다. 받은 말은 messages 앞에 붙인다 — 보던 자리를 지키고 「새 메시지 보기」를 띄우지 않는다. 더 없으면 빼지 말고 olderStatus="end" */
  onLoadOlder?: () => void;
  /** 앞쪽 묶음 상태 — idle 기다림(기본) · loading 불러오는 중 · error 실패(다시 시도) · end 더 없음. LoadMore 와 같다 */
  olderStatus?: LoadMoreStatus;
  /** 화면이 뜬 뒤 뒤에 붙은 말이 아래에서 올라오며 나타난다(한 번에 여럿이면 차례로). 처음 그림 · 앞에 붙인 말은 움직이지 않는다 (기본 false) */
  animateNew?: boolean;
  /** 바깥 상자(굴림 칸 포함)의 class */
  className?: string;
  /**
   * 메시지 칸의 class — 주면 굴림 칸 안 내용(앞쪽 불러오기 · 말 · 입력 중)을 가운데 칸(mx-auto w-full)이 감싸고 이 class 가 붙는다. 보통 토큰 폭 `max-w-(--sheet-max-width)`.
   * 굴림 칸은 바깥 상자 폭 그대로라 스크롤 막대는 오른쪽 끝, 양옆 여백에서도 굴러간다. 안 주면 지금 그대로.
   * 폭(max-w-*)만 준다 — position · transform · overflow · 위아래 여백은 앞쪽 불러오기의 자리 보정과 맨 아래 따라가기를 흔든다.
   * 처음부터 같은 class 를 준다 — max-w 는 좁은 화면에서 아무 일도 안 하니 화면 폭에 따라 넣었다 뺄 필요가 없다(빼도 감싸는 칸은 남는다)
   */
  contentClassName?: string;
}

/** 맨 아래에서 이만큼 안이면 붙어 있다고 본다 (space.12) */
const STICK = 48;

/** 맨 아래 근처인가 — 그렇다면 새 메시지가 오면 따라 내려간다 */
export function isNearBottom(el: { scrollTop: number; scrollHeight: number; clientHeight: number }, threshold = STICK): boolean {
  return el.scrollHeight - el.scrollTop - el.clientHeight <= threshold;
}

/** 위 끝에서 칸 한 장 높이 안인가 — 그렇다면 앞쪽 묶음을 미리 부른다 */
export function isNearTop(el: { scrollTop: number; clientHeight: number }): boolean {
  return el.scrollTop <= el.clientHeight;
}

/** 말 목록이 어떻게 바뀌었나 — 앞에 붙인 말(prepended)은 새 말이 아니다. 새 말(appended)은 늘어났고 마지막 말이 바뀐 것 */
export function listChange(prev: { first?: string; last?: string; length: number }, next: readonly { id: string }[]): { prepended: boolean; appended: boolean } {
  return {
    prepended: prev.first !== undefined && next.findIndex((x) => x.id === prev.first) > 0,
    appended: next.length > prev.length && next.at(-1)?.id !== prev.last,
  };
}

/** log 가 어디서 시작하나 — 그 말이 그대로 있으면 유지, 지워졌으면 지난 log 말 중 남은 첫 말, 하나도 없으면(목록을 통째로 바꿈) 맨 앞 */
export function nextLiveFrom(liveFrom: string | undefined, prevLogIds: readonly string[], messages: readonly { id: string }[]): string | undefined {
  if (messages.some((x) => x.id === liveFrom)) return liveFrom;
  const was = new Set(prevLogIds);
  return messages.find((x) => was.has(x.id))?.id ?? messages[0]?.id;
}

/** 앞쪽 묶음을 지금 불러도 되나 — 이번 차례에 아직 안 불렀거나, 실패한 뒤의 「다시 시도」(앱이 loading 으로 안 바꿔도 다시 먹게) */
export function canAskOlder(asked: boolean, status: LoadMoreStatus | undefined): boolean {
  return !asked || status === 'error';
}

/**
 * 새로 나타날 말 — 기준점(지난 그림에서 보통 말이던 말 중 지금도 남은 마지막 말)보다 뒤에 있는 처음 보는 말. known 이 null 이면 처음 그림(서버 그림을 이어받음)이라 없다.
 * 앞에 붙인 말 · 사이에 끼운 말은 아니다. 지난 그림의 보통 말이 하나도 안 남았으면(목록을 통째로 바꿈) 없고, 보통 말 없이 시작했으면(빈 대화 · 임시 줄만) 처음 온 말부터 새 말이다.
 * knownNormal 은 지난 그림에서 임시 줄(transient)이 아니던 id — 매 그림 새로 만든다(누적하면 같은 id 로 풀린 줄을 잘못 센다). 안 주면 known 과 같아 0.3.0 규칙 그대로다
 */
export function freshIds(known: ReadonlySet<string> | null, next: readonly { id: string }[], knownNormal: ReadonlySet<string> | null = known): string[] {
  if (!known) return [];
  const normal = knownNormal ?? known;
  let anchor = -1;
  next.forEach((x, i) => {
    if (normal.has(x.id)) anchor = i;
  });
  if (anchor < 0 && normal.size > 0) return [];
  return next
    .slice(anchor + 1)
    .filter((x) => !known.has(x.id))
    .map((x) => x.id);
}

/** 한 번에 온 말의 n번째가 기다릴 시간(ms) — motion.stagger 간격, 많아도 마지막 말이 첫 말의 등장(base)이 끝날 때까지는 움직이기 시작한다 */
export function staggerDelay(order: number): number {
  return Math.min(order * motionTokens.stagger, motionTokens.duration.base);
}

/** 앱이 준 data 를 줄 요소의 data- 속성으로 — 속성 이름이 될 수 없는 키(대문자 · 빈칸 등)는 버린다(브라우저가 속성을 못 붙여 오류가 난다) */
export function rowDataAttrs(data: Readonly<Record<string, string | undefined>> | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(data ?? {})) if (v !== undefined && /^[a-z][a-z0-9-]*$/.test(k)) out[`data-${k}`] = v;
  return out;
}

/** 목록 등장 — 아래에서 8px (DESIGN.md 4장) */
const RISE = 8;

function TypingDots() {
  const m = useMotionTokens();
  return (
    <span aria-hidden className="flex h-5 items-center gap-1">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="size-2 rounded-full bg-text-subtle"
          // 동작 줄이기면 움직이지 않는 점 세 개
          animate={m.reduced ? undefined : { opacity: [0.3, 1, 0.3] }}
          transition={m.reduced ? undefined : { duration: m.duration('deliberate') * 2, ease: m.ease('standard'), repeat: Infinity, delay: i * m.duration('fast') }}
        />
      ))}
    </span>
  );
}

/** 말풍선 아래 줄은 얼굴 칸만큼 비켜 말풍선 끝에 맞춘다 */
const beside = (me: boolean) => (me ? 'mr-[calc(var(--speaker-bubble-avatar)+var(--spacing)*3)]' : 'ml-[calc(var(--speaker-bubble-avatar)+var(--spacing)*3)]');

/** 답장 인용 — 말풍선 바탕과 다른 한 단계 바탕 위에 이름 · 글 두 줄 */
function Quote({ quote, me }: { quote: NonNullable<ChatMessage['quote']>; me: boolean }) {
  const t = useUiText();
  return (
    <span className={cn('mb-2 block min-w-0 rounded-md px-3 py-2 text-caption', me ? 'bg-surface' : 'bg-surface-2')}>
      <span className="sr-only">{fill(t.chatReplyTo, { name: quote.name })}</span>
      <span aria-hidden className="block truncate font-semibold text-text-muted">
        {quote.name}
      </span>
      <span className="line-clamp-2 text-text-muted">{quote.text}</span>
    </span>
  );
}

function StatusLine({ msg, me, aside }: { msg: ChatMessage; me: boolean; aside: boolean }) {
  const t = useUiText();
  const s = msg.status!;
  const look = {
    sending: { icon: Clock, text: t.chatSending, tone: 'text-text-subtle' },
    sent: { icon: Check, text: t.chatSent, tone: 'text-text-subtle' },
    read: { icon: CheckCheck, text: t.chatRead, tone: 'text-accent-strong' },
    failed: { icon: CircleAlert, text: t.chatFailed, tone: 'text-danger' },
  }[s];
  return (
    <div className={cn('flex flex-wrap items-center gap-x-2 text-caption', aside && beside(me), me && 'justify-end')}>
      {s === 'failed' && msg.onRetry && (
        <Button size="sm" variant="ghost" leadingIcon={RotateCw} onClick={msg.onRetry}>
          {t.chatRetry}
        </Button>
      )}
      <span className={cn('inline-flex items-center gap-1', look.tone)}>
        <Icon icon={look.icon} size="sm" />
        {look.text}
      </span>
      {msg.time && <span className="text-text-subtle">{msg.time}</span>}
    </div>
  );
}

/** 상대 말을 글 문단으로 — 말풍선 · 얼굴 · 이름 없이 늘 보인다 (otherStyle="text") */
function TextLine({ msg, plain, plainRuby, faded }: { msg: ChatMessage; plain: boolean; plainRuby: boolean; faded?: boolean }) {
  const L = useLearnText();
  // 확정 전이면 대사 글자만 옅게 — SpeakerBubble faded 와 같은 규칙(바탕이 없으니 글자만). 안 주면 DOM 이 예전 그대로
  const ink = (content: ReactNode) =>
    faded === undefined ? content : <span className={cn(faded && 'text-[color-mix(in_srgb,var(--color-text)_calc(var(--state-pending)*100%),transparent)]', 'transition-colors duration-base ease-standard')}>{content}</span>;
  return (
    <div role={msg.name ? 'group' : undefined} aria-label={msg.name ? fill(L.bubbleOf, { name: msg.name }) : undefined} className="w-full min-w-0">
      {msg.quote && <Quote quote={msg.quote} me={false} />}
      {plain ? (
        <span className="block text-body whitespace-pre-wrap wrap-break-word">{ink(plainRuby ? rubyInPlain(msg.line) : msg.line)}</span>
      ) : (
        <span className="block text-ja-line">{ink(<RubyText>{msg.line}</RubyText>)}</span>
      )}
      {msg.pron && <span className="pron block">{msg.pron}</span>}
      {msg.meaning && <span className="mt-1 block text-caption text-text-muted">{msg.meaning}</span>}
      {msg.footer && <div className="mt-3 flex min-w-0 flex-wrap items-center gap-2">{msg.footer}</div>}
    </div>
  );
}

/**
 * AI 회화 연습의 대화 — 상대와 내 말풍선(SpeakerBubble)이 차례로 쌓인다. 맨 아래에 있으면 새 메시지를 따라 내려가고,
 * 위로 올려 읽는 중이면 그대로 두고 「새 메시지 보기」를 띄운다. 대화는 role="log" 라 새 말을 화면 읽기가 읽어 준다.
 * onLoadOlder 를 주면 위 끝 근처에서 앞쪽 묶음을 부르고, 앞에 붙인 말은 보던 자리를 지킨 채 log 밖에 둔다(옛 말을 줄줄이 읽지 않게).
 */
export function ChatThread({
  messages,
  typing,
  meName,
  label,
  composer,
  plain = false,
  plainRuby = false,
  otherStyle = 'bubble',
  showMeIdentity = true,
  fitMine = false,
  onLoadOlder,
  olderStatus,
  animateNew = false,
  className,
  contentClassName,
}: ChatThreadProps) {
  const t = useUiText();
  const m = useMotionTokens();
  const scroller = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  // 부품이 굴리는 중 — 부드럽게 내려가는 동안의 스크롤을 사용자가 올린 것으로 읽지 않는다
  const following = useRef(false);
  const seen = useRef<{ first?: string; last?: string; length: number }>({ length: 0 });
  // 맨 아래에서 지금 보는 자리까지의 거리 — 앞에 말이 붙어도 이 거리를 지키면 보던 말이 제자리에 있다
  const fromBottom = useRef(0);
  const [unread, setUnread] = useState(false);
  const first = messages[0]?.id;
  const last = messages.at(-1)?.id;
  const textOther = otherStyle === 'text';

  // onLoadOlder 를 한 번 받으면 구조를 고정한다 — 넣었다 빼도 log 가 새로 만들어지지 않게(끝나면 빼지 말고 olderStatus="end")
  const [withOlder, setWithOlder] = useState(onLoadOlder !== undefined);
  if (!withOlder && onLoadOlder) setWithOlder(true);
  // 메시지 칸도 한 번 받으면 감싸는 칸을 계속 둔다 — 넣었다 빼도 log 가 새로 만들어지지 않게
  const [wrapped, setWrapped] = useState(!!contentClassName);
  if (!wrapped && contentClassName) setWrapped(true);
  // 처음 그린 첫 말부터가 log — 나중에 앞에 붙인 말은 log 밖에 둔다
  const [liveFrom, setLiveFrom] = useState(first);
  // 지난 그림의 log 말들 — liveFrom 말이 지워졌을 때 이어 받을 말을 고른다
  const logIds = useRef<string[]>([]);
  const live = nextLiveFrom(liveFrom, logIds.current, messages);
  if (live !== liveFrom) setLiveFrom(live);
  const split = withOlder ? Math.max(0, messages.findIndex((x) => x.id === live)) : 0;
  useLayoutEffect(() => {
    logIds.current = messages.slice(split).map((x) => x.id);
  });

  const remember = () => {
    const el = scroller.current;
    if (el) fromBottom.current = el.scrollHeight - el.scrollTop;
  };
  // 보이는 영역보다 완전히 위에서 높이가 바뀌었으면(앞쪽 말 그림이 늦게 뜸 · 「불러오는 중」 줄) 보던 말을 제자리로 되돌리고, 아니면 지금 자리를 다시 잰다
  const keepOrRemember = (aboveOnly: boolean) => {
    const el = scroller.current;
    if (el && aboveOnly) el.scrollTop = el.scrollHeight - fromBottom.current;
    remember();
  };

  const toBottom = (smooth: boolean) => {
    const el = scroller.current;
    if (!el) return;
    following.current = smooth;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
    stick.current = true;
    setUnread(false);
  };

  // 임시 줄은 빼고 견준다 — 맨 끝 뼈대 앞에 붙은 말 · 그 자리에서 풀린 결과도 「새 메시지 보기」 대상이고, 뼈대가 생기고 사라지는 것은 새 말이 아니다
  const real = messages.filter((x) => !x.transient);
  const realFirst = real[0]?.id;
  const realLast = real.at(-1)?.id;
  useLayoutEffect(() => {
    const change = listChange(seen.current, real);
    seen.current = { first: real[0]?.id, last: real.at(-1)?.id, length: real.length };
    const el = scroller.current;
    if (stick.current) toBottom(false);
    else {
      if (change.prepended && el) el.scrollTop = el.scrollHeight - fromBottom.current;
      if (change.appended) setUnread(true);
    }
    remember();
    // 앞 넷은 뼈대가 생길 때도 맨 아래를 따라가게, 뒤 셋은 같은 id 로 그 자리에서 풀릴 때(길이 · 끝 id 가 그대로)도 판정이 돌게
  }, [messages.length, first, last, typing, real.length, realFirst, realLast]);

  // 같은 말풍선이 받아 쓰는 중에 길어지거나(스트리밍) 굴림 칸이 줄어도(아래 입력 줄이 자람) 맨 아래에 붙어 있으면 따라 내려간다
  const log = useRef<HTMLDivElement>(null);
  const olderList = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = log.current;
    const box = scroller.current;
    if (!el || !box) return;
    const ro = new ResizeObserver((entries) => {
      if (stick.current) return toBottom(false);
      const ol = olderList.current;
      // 앞쪽 말 칸만 바뀌었고 그 칸이 통째로 보이는 영역 위에 있을 때만 되돌린다 — 아래도 같이 바뀌었으면 거리 기준이 틀어진다
      keepOrRemember(!!ol && entries.every((e) => e.target === ol) && ol.getBoundingClientRect().bottom <= box.getBoundingClientRect().top);
    });
    ro.observe(el);
    ro.observe(box);
    if (olderList.current) ro.observe(olderList.current);
    return () => ro.disconnect();
  }, [withOlder, wrapped]);

  const older = withOlder ? (onLoadOlder ? (olderStatus ?? 'idle') : 'end') : undefined;
  // 맨 위 「불러오는 중」 줄이 생기거나 없어질 때 — 그 줄이 보이는 영역 위면 보던 자리를 지키고, 보이면(맨 위를 보는 중) 지금 자리를 기준으로
  useLayoutEffect(() => {
    const el = scroller.current;
    const ol = olderList.current;
    if (!el || !ol || stick.current) return remember();
    // 굴림 칸이 relative 라 offsetTop 은 칸 안 위치 — 앞쪽 말 칸 위(=「불러오는 중」 줄)가 다 굴러 올라가 있는가
    keepOrRemember(ol.offsetTop <= el.scrollTop);
  }, [older]);
  // end 면 LoadMore 를 그리지 않으니, 마지막 묶음과 end 가 함께 와도 늘어난 수는 여기서 읽어 준다
  const [olderAdded, setOlderAdded] = useState(0);
  const prevSplit = useRef(split);
  useEffect(() => {
    const n = addedCount(prevSplit.current, split);
    prevSplit.current = split;
    if (n > 0) setOlderAdded(n);
  }, [split]);
  useEffect(() => {
    if (older === 'loading') setOlderAdded(0);
  }, [older]);
  // 위 끝 근처 스크롤과 LoadMore 의 감시 줄이 같은 차례에 둘 다 불러도 한 번만 — 상태나 첫 말이 바뀌면 다음 차례
  const olderAsked = useRef(false);
  useEffect(() => {
    olderAsked.current = false;
  }, [olderStatus, first]);
  const askOlder = () => {
    if (!canAskOlder(olderAsked.current, olderStatus) || !onLoadOlder) return;
    olderAsked.current = true;
    onLoadOlder();
  };

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    remember();
    const near = isNearBottom(el);
    if (following.current) {
      if (near) following.current = false;
      return;
    }
    stick.current = near;
    if (near) setUnread(false);
    // 실패한 뒤에는 저절로 다시 부르지 않는다 — 「다시 시도」로만
    if (older === 'idle' && isNearTop(el)) askOlder();
  };
  const userScroll = () => {
    following.current = false;
  };

  // 새 말 등장 — 「새로 붙었나」는 화면이 뜬 뒤(effect)에만 판정한다. 서버 그림 · 첫 그림은 그대로다.
  // transform · opacity 만 바꿔 줄 높이가 그대로라 맨 아래 따라가기 · 앞쪽 불러오기의 자리 보정과 부딪치지 않는다
  const known = useRef<ReadonlySet<string> | null>(null);
  // 옅었던 적이 있는 말 — effect 에서만 채우니 서버 그림 · 첫 그림에는 늘 비어 있다
  const wasPending = useRef(new Set<string>());
  // 지난 그림에서 보통 말(임시 줄 아님)이던 id — 새 말 판정의 기준점 후보
  const knownNormal = useRef<ReadonlySet<string>>(new Set());
  useLayoutEffect(() => {
    for (const x of messages) if (x.pending) wasPending.current.add(x.id);
    const fresh = freshIds(known.current, messages, knownNormal.current);
    known.current = new Set(messages.map((x) => x.id));
    knownNormal.current = new Set(messages.filter((x) => !x.transient).map((x) => x.id));
    if (!animateNew) return;
    fresh.forEach((id, order) => {
      const i = messages.findIndex((x) => x.id === id);
      const el = (i < split ? olderList.current?.children[i] : log.current?.children[i - split]) as HTMLElement | undefined;
      // animate 가 없는 환경(jsdom 등)에서는 움직임 없이 그냥 보인다
      if (typeof el?.animate !== 'function') return;
      // 브라우저 animate 를 쓴다 — Motion 은 끝난 값(translateY(0px))을 인라인으로 남겨 줄 안 fixed 요소의 기준이 바뀐다.
      // fill backwards 라 그리기 전부터 기다리는 동안까지 첫 모양이고, 끝나면 아무것도 남지 않는다. 동작 줄이기는 이동 없이 투명도만 (DESIGN.md 4장 원칙 5)
      const easing = getComputedStyle(el).getPropertyValue(m.reduced ? '--motion-ease-standard' : '--motion-ease-enter').trim() || undefined;
      el.animate(m.reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateY(${RISE}px)` }, { opacity: 1, transform: 'none' }], {
        duration: motionTokens.duration.base,
        easing,
        delay: staggerDelay(order),
        fill: 'backwards',
      });
    });
  }, [messages]);

  const renderMessage = (msg: ChatMessage) => {
    const me = msg.side === 'me';
    // 맨 앞 말은 이어 말할 앞 말이 없다
    const continued = msg.continued && msg.id !== first;
    const text = !me && textOther;
    // 얼굴 칸이 있는가 — 시각 · 상태 줄을 그만큼 비켜 말풍선 끝에 맞춘다
    const aside = !text && !(me && !showMeIdentity);
    // 확정 전 말은 말풍선 바탕과 대사 글자만 옅게 — 한 번이라도 옅었던 말은 false 를 넘겨 또렷해질 때 색이 스르륵 바뀌게
    const faded = msg.pending ? true : wasPending.current.has(msg.id) ? false : undefined;
    const plainHere = msg.plain ?? plain;
    const rubyHere = plainHere && (msg.plainRuby ?? plainRuby);
    const bubble = text ? (
      <TextLine msg={msg} plain={plainHere} plainRuby={rubyHere} faded={faded} />
    ) : (
      <SpeakerBubble
        name={msg.name ?? (me ? (meName ?? t.chatMe) : '')}
        avatar={msg.avatar}
        avatarText={msg.avatarText}
        tone={msg.tone ?? (me ? 'neutral' : 'accent')}
        line={msg.line}
        pron={msg.pron}
        meaning={msg.meaning}
        revealable={me ? false : (msg.revealable ?? !plainHere)}
        plain={plainHere || undefined}
        plainRuby={rubyHere || undefined}
        quote={msg.quote && <Quote quote={msg.quote} me={me} />}
        footer={msg.footer}
        side={msg.side}
        identity={me && !showMeIdentity ? 'hidden' : continued ? 'continued' : undefined}
        faded={faded}
        className={cn(me && fitMine ? 'w-fit' : 'w-full', 'max-w-[88%]')}
      />
    );
    const meta = msg.status ? (
      <StatusLine msg={msg} me={me} aside={aside} />
    ) : (
      msg.time && <span className={cn('text-caption text-text-subtle', aside && beside(me))}>{msg.time}</span>
    );
    // 이어 말하면 간격을 반으로 (gap-4 → 2) — 구분선이 끼면 그대로
    const cls = cn('flex min-w-0 flex-col gap-1', me ? 'items-end' : 'items-start', continued && !msg.divider && '-mt-2', msg.className);
    // 옅음만으로는 상태를 알 수 없으니 화면 읽기에는 숨은 글자로
    const note = msg.pending && <span className="sr-only">{msg.pending === 'listening' ? t.chatListening : t.chatSending}</span>;
    // 구분선 · 숨은 글자가 없을 때 자식 차례를 예전 그대로 둔다 — 빈 자리 하나만 끼어도 서버 그림의 id 가 바뀐다
    return createElement(
      'div',
      // 받아 적는 동안 · 임시 줄은 바쁨 — 글이 늘 때마다(뼈대가 차는 동안) 다시 읽지 않는다. data 는 data- 속성만 만들어 이 값을 덮지 못한다
      { key: msg.id, className: cls, ...rowDataAttrs(msg.data), 'aria-busy': msg.pending === 'listening' || msg.transient || undefined },
      ...(msg.divider ? [<Divider label={msg.divider} className="mb-3 self-stretch" />] : []),
      bubble,
      meta,
      ...(note ? [note] : []),
    );
  };

  const logView = (
    <div ref={log} role="log" aria-live="polite" aria-label={label ?? t.chatLog} className="flex min-w-0 flex-col gap-4">
      {messages.slice(split).map(renderMessage)}
    </div>
  );

  const content = (
    <>
      {/* onLoadOlder 가 없으면 자식 차례를 예전 그대로 둔다(서버 그림의 id 가 바뀌지 않게) */}
      {older ? (
        <>
          {/* 늘 그려 둔다 — end 가 되며 새로 생긴 칸은 읽어 주지 않는 화면 읽기가 있다. 글은 end 일 때만(그 전엔 LoadMore 가 읽는다) */}
          <p role="status" className="sr-only">
            {older === 'end' && olderAdded > 0 && fill(t.loadMoreLoaded, { n: olderAdded })}
          </p>
          {older !== 'end' && <LoadMore status={older} onLoadMore={askOlder} count={split} errorLabel={t.chatOlderError} />}
          <div ref={olderList} className={cn('flex min-w-0 flex-col gap-4', split > 0 && 'mb-4')}>
            {messages.slice(0, split).map(renderMessage)}
          </div>
          {logView}
        </>
      ) : (
        logView
      )}
      {typing && (
        <div className="mt-4">
          <div aria-hidden>
            {textOther ? <TypingDots /> : <SpeakerBubble name={typing} line="" revealable={false} className="w-fit max-w-[88%]" footer={<TypingDots />} />}
          </div>
          <span role="status" className="sr-only">
            {fill(t.chatTyping, { name: typing })}
          </span>
        </div>
      )}
    </>
  );

  return (
    <div className={cn('flex min-h-0 min-w-0 flex-col', className)}>
      <div className="relative min-h-0 flex-1">
        {/* relative — 안쪽 화면 읽기 전용(sr-only · absolute) 요소의 기준점이 이 칸이 되어 칸 밖으로 새지 않는다.
            메시지 칸이 있으면 스크롤 막대 자리를 양쪽에 같게 두어 칸 가운데가 「새 메시지 보기」 · 바깥 입력 줄의 가운데와 맞는다 */}
        <div
          ref={scroller}
          onScroll={onScroll}
          onWheel={userScroll}
          onTouchStart={userScroll}
          className={cn('relative h-full overflow-y-auto overscroll-contain px-4 py-4', contentClassName && '[scrollbar-gutter:stable_both-edges]')}
        >
          {/* 메시지 칸은 position 을 두지 않는다 — 앞쪽 말 칸의 offsetTop · sr-only 의 기준이 그대로 굴림 칸이다 */}
          {wrapped ? <div className={cn('mx-auto w-full', contentClassName)}>{content}</div> : content}
        </div>
        {unread && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
            <Button size="sm" variant="secondary" leadingIcon={ArrowDown} className="pointer-events-auto shadow-2" onClick={() => toBottom(!m.reduced)}>
              {t.chatJump}
            </Button>
          </div>
        )}
      </div>
      {composer && <div className="shrink-0">{composer}</div>}
    </div>
  );
}
