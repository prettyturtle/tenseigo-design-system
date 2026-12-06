'use client';
import { Eye, EyeOff } from 'lucide-react';
import { useId, useState, type HTMLAttributes, type ReactNode } from 'react';
import { Avatar } from '../data-display/Avatar.tsx';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { usePress } from '../lib/usePress.ts';
import { RubyText, rubyInPlain } from './RubyText.tsx';
import { useLearnText } from '../theme/UiTextProvider.tsx';
import { fill } from '../lib/uiText.ts';

export type SpeakerTone = 'accent' | 'neutral';

export interface SpeakerBubbleProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** 말하는 사람 이름 (예: 다나카 선생님) */
  name: string;
  /** 이름 옆 관계·역할 (예: 담임) */
  role?: string;
  /** 얼굴 칸 — Avatar 나 그림(3D 얼굴도 그림으로). 없으면 avatarText 한 글자 */
  avatar?: ReactNode;
  /** 얼굴 칸에 그릴 한 글자 (예: 田) */
  avatarText?: string;
  /** 얼굴 칸 색 — 학생·친구는 accent, 어른은 neutral */
  tone?: SpeakerTone;
  /** 대사. `{漢字|かんじ}` 표기 */
  line: string;
  /** 한국어 발음 줄 */
  pron?: string;
  /** 한국어 뜻 */
  meaning?: string;
  /** 글자가 보이는지 (제어). 기본은 가려 두고 "글자로 보기" 로 연다 */
  revealed?: boolean;
  defaultRevealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
  /** false 면 "글자로 보기" 버튼을 숨긴다 (늘 보이는 대사) */
  revealable?: boolean;
  /** ja = 일본어 대사가 크게(기본) · sound = 한글 발음이 크게 위, 일본어는 그 아래 작은 글자(아기 단계 — 소리 먼저, DESIGN.md 1장 예외) */
  emphasis?: 'ja' | 'sound';
  /** true 면 대사를 `{漢字|かんじ}` 표기로 풀지 않고 글 그대로 그린다 (일반 채팅 — 한국어 글 · 줄바꿈 유지). emphasis 는 무시 */
  plain?: boolean;
  /** plain 일 때만 — 글 그대로인 대사 안의 `{漢字|かんじ}` 만 후리가나로 그린다(나머지 글 · 줄바꿈 · 본문 크기 그대로, lang="ja" 는 그 조각에만). 한국어 설명에 일본어 낱말을 섞을 때 (기본 false) */
  plainRuby?: boolean;
  /** 대사 칸 맨 위 자리 — 답장 인용처럼 부르는 쪽이 만든 모양을 넣는다 */
  quote?: ReactNode;
  /** 노래방 강조 — 말한 비율 0..1 을 대사(RubyText progress)에 넘긴다. 부모가 소리 재생 위치로 준다. 안 주면 강조 없음 */
  progress?: number;
  /** 이름 줄 끝에 붙는 작은 표시 (예: BondHearts size="sm") */
  badge?: ReactNode;
  /** 말풍선 아래 줄 왼쪽 — 보통 AudioButton */
  footer?: ReactNode;
  /** other = 상대(기본, 얼굴 왼쪽) · me = 나(좌우를 뒤집어 얼굴 오른쪽, 바탕 accentSoft) — ChatThread 의 내 말 */
  side?: 'other' | 'me';
  /** 얼굴 · 이름 줄 — show 그림(기본) · continued 같은 사람이 이어 말함(얼굴 자리는 빈 칸으로 줄을 맞추고 이름 줄 · 꼬리 없음) · hidden 얼굴 · 이름 줄 없음. 읽어 주는 이름은 늘 그대로 */
  identity?: 'show' | 'continued' | 'hidden';
  /** 확정 전(보내는 중 · 받아 적는 중) — 말풍선 바탕과 대사 글자만 state.pending 만큼 옅게. 얼굴 · 이름 · 후리가나 · 발음 · 뜻 · footer 는 그대로. false 면 옅지 않되 색 전환을 걸어 두어 true → false 에 스르륵 또렷해진다 */
  faded?: boolean;
}

// 펼칠 때 대사 → 발음 → 뜻 순서로 stagger 간격을 두고 올라온다
const enter = (step: number) => ({ transitionDelay: `calc(var(--motion-stagger) * ${step})` });

// 확정 전 — 투명도가 아니라 색을 state.pending 비율로 섞는다. 투명도면 제 색을 가진 후리가나 · 뜻까지 옅어져 대비가 4.5 밑으로 떨어진다
const fadedFace = { me: 'bg-[color-mix(in_srgb,var(--color-accent-soft)_calc(var(--state-pending)*100%),transparent)]', other: 'bg-[color-mix(in_srgb,var(--color-surface)_calc(var(--state-pending)*100%),transparent)]' };
const fadedInk = 'text-[color-mix(in_srgb,var(--color-text)_calc(var(--state-pending)*100%),transparent)]';
// 색 바뀜은 움직임이 아니라 동작 줄이기에서도 그대로 (state.dimmed 와 같은 base · standard)
const colorShift = 'transition-colors duration-base ease-standard';

/**
 * 인물 얼굴 + 말풍선. 기본은 글자를 가리고 "글자로 보기" 로 연다.
 * 가린 줄과 펼친 대사를 같은 칸에 겹쳐 두므로 열고 닫아도 말풍선 높이가 그대로다 (SwiftUI ZStack · Compose Box).
 */
export function SpeakerBubble({
  name,
  role,
  avatar,
  avatarText,
  tone = 'accent',
  line,
  pron,
  meaning,
  revealed: controlled,
  defaultRevealed = false,
  onRevealedChange,
  revealable = true,
  emphasis = 'ja',
  plain = false,
  plainRuby = false,
  quote,
  progress,
  badge,
  footer,
  side = 'other',
  identity = 'show',
  faded,
  className,
  ...rest
}: SpeakerBubbleProps) {
  const L = useLearnText();
  const [own, setOwn] = useState(defaultRevealed);
  const shown = !revealable || (controlled ?? own);
  const contentId = useId();
  const me = side === 'me';
  const { pressProps } = usePress<HTMLButtonElement>();
  const toggle = () => {
    if (controlled === undefined) setOwn(!shown);
    onRevealedChange?.(!shown);
  };

  const piece = cn(
    'block transition-[opacity,translate] duration-slow ease-standard',
    shown ? 'translate-y-0 opacity-100' : 'translate-y-1.5 opacity-0 reduced:translate-y-0',
  );
  // 대사 글자 — faded 를 주었을 때만 감싼다(안 주면 DOM 이 예전 그대로). piece 의 전환(투명도 · 이동)과 섞이지 않게 안쪽 칸에 색을 건다
  const ink = (content: ReactNode) => (faded === undefined ? content : <span className={cn(faded && fadedInk, colorShift)}>{content}</span>);

  return (
    <div role="group" aria-label={fill(L.bubbleOf, { name })} className={cn('flex min-w-0 items-start gap-3', me && 'flex-row-reverse', className)} {...rest}>
      {/* 크기는 말풍선 얼굴 토큰, 글자 굵기는 예전 한 글자 얼굴(headline) 그대로 */}
      {identity === 'show' && (
        <Avatar name={name} image={avatar} initials={avatarText ?? name.slice(0, 1)} tone={tone} decorative className="size-(--speaker-bubble-avatar)! font-semibold!" />
      )}
      {identity === 'continued' && <span aria-hidden className="size-(--speaker-bubble-avatar) shrink-0" />}
      <div className="min-w-0 flex-1">
        {identity === 'show' && (
          <div className={cn('mb-2 flex min-h-5 items-center gap-2 text-caption font-semibold text-text-muted', me && 'justify-end')}>
            <span className="min-w-0 truncate">
              {name}
              {role && <span className="font-normal"> · {role}</span>}
            </span>
            {badge}
          </div>
        )}
        <div
          className={cn(
            'grid grid-cols-[minmax(0,1fr)]',
            faded ? fadedFace[side] : me ? 'bg-accent-soft' : 'bg-surface',
            faded !== undefined && colorShift,
            'px-4 py-4 shadow-[inset_0_0_0_1px_var(--color-border)]',
            // 꼬리(작은 모서리)는 얼굴 쪽 위 — 이어 말한 말풍선은 앞 말풍선에 붙어 있으니 꼬리 없이
            'rounded-(--speaker-bubble-radius)',
            identity !== 'continued' && (me ? 'rounded-tr-(--speaker-bubble-tail-radius)' : 'rounded-tl-(--speaker-bubble-tail-radius)'),
          )}
        >
          {revealable && (
            <div
              aria-hidden
              className={cn('flex flex-col gap-3 pt-3 transition-opacity duration-base ease-standard [grid-area:1/1]', shown && 'opacity-0')}
            >
              <i className="block h-4 w-[86%] rounded-full bg-surface-2" />
              <i className="block h-3 w-[54%] rounded-full bg-surface-2" />
              <i className="block h-3 w-[38%] rounded-full bg-surface-2" />
            </div>
          )}
          <div
            id={contentId}
            // 닫을 때는 사라지는 움직임이 끝난 뒤에 화면 읽기에서도 숨긴다
            className={cn(
              'min-w-0 [grid-area:1/1] transition-[visibility] duration-0',
              shown ? 'visible delay-0' : 'invisible delay-(--motion-duration-slow)',
            )}
          >
            {quote}
            {plain ? (
              <>
                <span className={cn(piece, 'text-body whitespace-pre-wrap wrap-break-word')} style={enter(1)}>
                  {ink(plainRuby ? rubyInPlain(line) : line)}
                </span>
                {pron && (
                  <span className={cn(piece, 'pron')} style={enter(3)}>
                    {pron}
                  </span>
                )}
              </>
            ) : emphasis === 'sound' && pron ? (
              <>
                <span className={cn(piece, 'text-headline font-semibold text-pron')} style={enter(1)}>
                  {pron}
                </span>
                <span className={cn(piece, 'text-caption text-text-muted')} style={enter(3)}>
                  <RubyText showReading={false} progress={progress}>
                    {line}
                  </RubyText>
                </span>
              </>
            ) : (
              <>
                <span className={cn(piece, 'text-ja-line')} style={enter(1)}>
                  {ink(<RubyText progress={progress}>{line}</RubyText>)}
                </span>
                {pron && (
                  <span className={cn(piece, 'pron')} style={enter(3)}>
                    {pron}
                  </span>
                )}
              </>
            )}
            {meaning && (
              <span className={cn(piece, 'mt-1 text-caption text-text-muted')} style={enter(5)}>
                {meaning}
              </span>
            )}
          </div>
          {(footer || revealable) && (
            // 좁은 화면·큰 소리 단추(아기 단계)에서 한 줄에 안 들어가면 「글자로 보기」가 다음 줄 오른쪽으로 내려간다(말풍선 밖으로 넘치지 않게)
            <div className="mt-3 flex min-w-0 flex-wrap items-center gap-2 [grid-area:2/1]">
              {footer}
              {revealable && (
                <button
                  type="button"
                  aria-expanded={shown}
                  aria-controls={contentId}
                  onClick={toggle}
                  {...pressProps}
                  className={cn(
                    'hit-area pressable ml-auto inline-grid shrink-0 cursor-pointer rounded-sm px-2 py-1 text-caption font-semibold whitespace-nowrap text-accent-strong select-none',
                    'outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
                  )}
                >
                  {/* 두 이름을 같은 칸에 겹쳐 두어 바뀌어도 버튼 폭이 그대로다 */}
                  <span className={cn('inline-flex items-center gap-2 [grid-area:1/1]', shown && 'invisible')}>
                    <Icon icon={Eye} size="sm" />
                    {L.reveal}
                  </span>
                  <span className={cn('inline-flex items-center gap-2 [grid-area:1/1]', !shown && 'invisible')}>
                    <Icon icon={EyeOff} size="sm" />
                    {L.hide}
                  </span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
