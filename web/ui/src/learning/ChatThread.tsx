'use client';
import { ArrowDown, Check, CheckCheck, CircleAlert, Clock, RotateCw } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '../actions/Button.tsx';
import { Divider } from '../data-display/Divider.tsx';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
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
  className?: string;
}

/** 맨 아래에서 이만큼 안이면 붙어 있다고 본다 (space.12) */
const STICK = 48;

/** 맨 아래 근처인가 — 그렇다면 새 메시지가 오면 따라 내려간다 */
export function isNearBottom(el: { scrollTop: number; scrollHeight: number; clientHeight: number }, threshold = STICK): boolean {
  return el.scrollHeight - el.scrollTop - el.clientHeight <= threshold;
}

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

function StatusLine({ msg, me }: { msg: ChatMessage; me: boolean }) {
  const t = useUiText();
  const s = msg.status!;
  const look = {
    sending: { icon: Clock, text: t.chatSending, tone: 'text-text-subtle' },
    sent: { icon: Check, text: t.chatSent, tone: 'text-text-subtle' },
    read: { icon: CheckCheck, text: t.chatRead, tone: 'text-accent-strong' },
    failed: { icon: CircleAlert, text: t.chatFailed, tone: 'text-danger' },
  }[s];
  return (
    <div className={cn('flex flex-wrap items-center gap-x-2 text-caption', beside(me), me && 'justify-end')}>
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

/**
 * AI 회화 연습의 대화 — 상대와 내 말풍선(SpeakerBubble)이 차례로 쌓인다. 맨 아래에 있으면 새 메시지를 따라 내려가고,
 * 위로 올려 읽는 중이면 그대로 두고 「새 메시지 보기」를 띄운다. 대화는 role="log" 라 새 말을 화면 읽기가 읽어 준다.
 */
export function ChatThread({ messages, typing, meName, label, composer, plain = false, className }: ChatThreadProps) {
  const t = useUiText();
  const m = useMotionTokens();
  const scroller = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  // 부품이 굴리는 중 — 부드럽게 내려가는 동안의 스크롤을 사용자가 올린 것으로 읽지 않는다
  const following = useRef(false);
  const count = useRef(0);
  const [unread, setUnread] = useState(false);
  const last = messages.at(-1)?.id;

  const toBottom = (smooth: boolean) => {
    const el = scroller.current;
    if (!el) return;
    following.current = smooth;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
    stick.current = true;
    setUnread(false);
  };

  useLayoutEffect(() => {
    const grew = messages.length > count.current;
    count.current = messages.length;
    if (stick.current) toBottom(false);
    else if (grew) setUnread(true);
  }, [messages.length, last, typing]);

  // 같은 말풍선이 받아 쓰는 중에 길어져도(스트리밍) 맨 아래에 붙어 있으면 따라 내려간다
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = log.current;
    if (!el) return;
    const ro = new ResizeObserver(() => stick.current && toBottom(false));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const near = isNearBottom(el);
    if (following.current) {
      if (near) following.current = false;
      return;
    }
    stick.current = near;
    if (near) setUnread(false);
  };
  const userScroll = () => {
    following.current = false;
  };

  return (
    <div className={cn('flex min-h-0 min-w-0 flex-col', className)}>
      <div className="relative min-h-0 flex-1">
        <div ref={scroller} onScroll={onScroll} onWheel={userScroll} onTouchStart={userScroll} className="h-full overflow-y-auto overscroll-contain px-4 py-4">
          <div ref={log} role="log" aria-live="polite" aria-label={label ?? t.chatLog} className="flex min-w-0 flex-col gap-4">
            {messages.map((msg) => {
              const me = msg.side === 'me';
              const bubble = (
                <SpeakerBubble
                  name={msg.name ?? (me ? (meName ?? t.chatMe) : '')}
                  avatar={msg.avatar}
                  avatarText={msg.avatarText}
                  tone={msg.tone ?? (me ? 'neutral' : 'accent')}
                  line={msg.line}
                  pron={msg.pron}
                  meaning={msg.meaning}
                  revealable={me ? false : (msg.revealable ?? !plain)}
                  plain={plain || undefined}
                  quote={msg.quote && <Quote quote={msg.quote} me={me} />}
                  footer={msg.footer}
                  side={msg.side}
                  className="w-full max-w-[88%]"
                />
              );
              const meta = msg.status ? <StatusLine msg={msg} me={me} /> : msg.time && <span className={cn('text-caption text-text-subtle', beside(me))}>{msg.time}</span>;
              const cls = cn('flex min-w-0 flex-col gap-1', me ? 'items-end' : 'items-start');
              // 구분선이 없을 때 자식 차례를 예전 그대로 둔다 — 빈 자리 하나만 끼어도 서버 그림의 id 가 바뀐다
              return msg.divider ? (
                <div key={msg.id} className={cls}>
                  <Divider label={msg.divider} className="mb-3 self-stretch" />
                  {bubble}
                  {meta}
                </div>
              ) : (
                <div key={msg.id} className={cls}>
                  {bubble}
                  {meta}
                </div>
              );
            })}
          </div>
          {typing && (
            <div className="mt-4">
              <div aria-hidden>
                <SpeakerBubble name={typing} line="" revealable={false} className="w-fit max-w-[88%]" footer={<TypingDots />} />
              </div>
              <span role="status" className="sr-only">
                {fill(t.chatTyping, { name: typing })}
              </span>
            </div>
          )}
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
