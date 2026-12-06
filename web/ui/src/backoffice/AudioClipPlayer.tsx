'use client';
import { CircleAlert, CircleCheck, Pause, Play, RefreshCw, Sparkles } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Button } from '../actions/Button.tsx';
import { IconButton } from '../actions/IconButton.tsx';
import { Icon } from '../icons/Icon.tsx';
import { resample } from '../lib/chart.ts';
import { cn } from '../lib/cn.ts';
import { diffText } from '../lib/diff.ts';
import { formatNumber } from '../lib/format.ts';
import { fill } from '../lib/uiText.ts';
import { useUiLocaleTag, useUiText } from '../theme/UiTextProvider.tsx';

/** 음성 상태 — 준비됨 · 생성 중 · 실패 · 아직 없음 */
export type ClipStatus = 'ready' | 'generating' | 'failed' | 'missing';

export interface AudioClipPlayerProps {
  /** 읽어 주는 이름 (예: 대사 3 음성) */
  label: string;
  src?: string;
  /** 0–1 파형 봉우리. 길이는 아무래도 좋다 (막대 수에 맞춰 줄인다) */
  peaks?: number[];
  /** 길이(초) — 파일을 읽기 전에도 시간을 보여 준다 */
  duration?: number;
  status?: ClipStatus;
  /** 받아쓰기 일치 점수 0–1 */
  score?: number;
  /** 통과 기준. 기본 0.85 */
  threshold?: number;
  /** 대본 (일본어) */
  expected?: string;
  /** 받아쓰기가 들은 말 — 대본과 다른 글자를 표시한다 */
  transcript?: string;
  /** 목소리 이름 (예: ElevenLabs · 미오) */
  voice?: string;
  /** 실패 이유 */
  error?: string;
  onRegenerate?: () => void;
  /** 한 줄짜리 — 대사 행 편집기 안에 넣을 때 */
  compact?: boolean;
  /**
   * 음성 인식 검수(유사도 배지 · 들린 말)를 보인다. 기본 true.
   * false 면 재생만 하는 플레이어 — score · threshold · expected · transcript 를 줘도 그리지 않고, 검수 줄에서는 목소리 · 다시 생성만 남는다
   */
  review?: boolean;
  /** 재생 속도 고르기 (예: [0.75, 1, 1.25, 1.5]) — 누를 때마다 다음 속도로 넘어간다. 없으면 버튼이 없다 */
  rates?: number[];
  /** 처음 속도. 기본: rates 에 1 이 있으면 1, 없으면 첫 값 */
  defaultRate?: number;
  onRateChange?: (rate: number) => void;
  className?: string;
}

/** 통과 여부 — 기준과 같으면 통과 */
export const passes = (score: number, threshold = 0.85) => score >= threshold;

export const clock = (s: number) => {
  // 0.1초로 먼저 반올림한 뒤 분·초로 나눈다 — 59.96초가 「0:60.0」 으로 나오지 않게
  const tenths = Math.round(Math.max(0, s) * 10);
  return `${Math.floor(tenths / 600)}:${((tenths % 600) / 10).toFixed(1).padStart(4, '0')}`;
};

/**
 * 생성된 대사 음성 한 토막 — 파형(누르거나 ←→ 로 옮기기), 재생, 받아쓰기 검수 점수(review 로 끔), 다시 생성.
 * 진행 표시는 SVG 안에서만 바뀌고 시간 칸은 폭이 고정이라 재생 중에 주변이 움직이지 않는다.
 */
export function AudioClipPlayer({
  label,
  src,
  peaks = [],
  duration: durationProp = 0,
  status = 'ready',
  score,
  threshold = 0.85,
  expected,
  transcript,
  voice,
  error,
  onRegenerate,
  compact = false,
  review = true,
  rates,
  defaultRate,
  onRateChange,
  className,
}: AudioClipPlayerProps) {
  const t = useUiText();
  const locale = useUiLocaleTag();
  const [rate, setRate] = useState(() => defaultRate ?? (rates?.includes(1) ? 1 : (rates?.[0] ?? 1)));
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const clipId = useId();
  const duration = loaded || durationProp;
  const ready = status === 'ready' && !!src;
  const bars = resample(peaks, compact ? 28 : 64);
  const W = bars.length * 4;
  const progress = duration ? Math.min(1, time / duration) : 0;
  const pass = score !== undefined ? passes(score, threshold) : undefined;

  // 재생 중에는 프레임마다 시간을 읽는다 (timeupdate 는 4Hz 라 막대가 뚝뚝 끊긴다)
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      if (audio.current) setTime(audio.current.currentTime);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  useEffect(() => {
    setPlaying(false);
    setTime(0);
    setLoaded(0);
  }, [src, status]);

  // 새 파일을 읽으면 속도가 1 로 돌아가므로 다시 건다
  useEffect(() => {
    if (audio.current && rates) audio.current.playbackRate = rate;
  }, [rate, rates, src, status]);

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (playing) {
      a.pause();
      return;
    }
    if (a.ended || a.currentTime >= (a.duration || Infinity)) a.currentTime = 0;
    a.play().catch(() => setPlaying(false));
  };
  const seek = (t: number) => {
    const a = audio.current;
    const next = Math.min(Math.max(0, t), duration);
    if (a) a.currentTime = next;
    setTime(next);
  };
  const onWaveKey = (e: KeyboardEvent) => {
    const step = { ArrowRight: 0.5, ArrowLeft: -0.5, ArrowUp: 0.5, ArrowDown: -0.5 }[e.key];
    if (step !== undefined) seek(time + step);
    else if (e.key === 'Home') seek(0);
    else if (e.key === 'End') seek(duration);
    else if (e.key === ' ' || e.key === 'Enter') toggle();
    else return;
    e.preventDefault();
  };
  const onWavePointer = (e: PointerEvent<HTMLDivElement>) => {
    if (!ready || (e.type === 'pointermove' && e.buttons !== 1)) return;
    const r = e.currentTarget.getBoundingClientRect();
    seek(((e.clientX - r.left) / r.width) * duration);
  };

  const wave = (
    <div
      role={ready ? 'slider' : undefined}
      tabIndex={ready ? 0 : undefined}
      aria-label={ready ? fill(t.clipSeek, { label }) : undefined}
      aria-valuemin={ready ? 0 : undefined}
      aria-valuemax={ready ? Number(duration.toFixed(1)) : undefined}
      aria-valuenow={ready ? Number(time.toFixed(1)) : undefined}
      aria-valuetext={ready ? `${clock(time)} / ${clock(duration)}` : undefined}
      onKeyDown={ready ? onWaveKey : undefined}
      onPointerDown={onWavePointer}
      onPointerMove={onWavePointer}
      className={cn('relative', !review && !compact ? 'min-w-24' : 'min-w-0', 'flex-1 touch-none rounded-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus', compact ? 'h-7' : 'h-10', ready && 'cursor-pointer')}
    >
      {status === 'ready' && (
        <svg viewBox={`0 0 ${W} 40`} preserveAspectRatio="none" className="block size-full" aria-hidden>
          <defs>
            <clipPath id={clipId}>
              <rect x={0} y={0} width={W * progress} height={40} />
            </clipPath>
          </defs>
          {[false, true].map((played) => (
            <g key={String(played)} clipPath={played ? `url(#${clipId})` : undefined} className={played ? 'fill-accent' : 'fill-border-strong'}>
              {bars.map((p, i) => {
                const h = Math.max(3, p * 36);
                return <rect key={i} x={i * 4 + 0.75} y={20 - h / 2} width={2.5} height={h} rx={1.25} />;
              })}
            </g>
          ))}
        </svg>
      )}
      {status === 'generating' && (
        <div className="flex size-full items-center gap-0.5 overflow-hidden" aria-hidden>
          {bars.map((p, i) => (
            <span key={i} className="w-0.5 flex-1 animate-pulse rounded-full bg-surface-2 reduced:animate-none" style={{ height: `${Math.max(10, p * 90)}%`, animationDelay: `${(i % 8) * 90}ms` }} />
          ))}
        </div>
      )}
      {/* 검수 칸이 없으면 「생성 중…」 글이 보일 자리가 없어 화면 읽기로만 읽을 수 있게 둔다 */}
      {!review && status === 'generating' && <span className="sr-only">{t.clipGenerating}</span>}
      {(status === 'failed' || status === 'missing') && (
        <div className={cn('flex size-full items-center gap-1.5 rounded-sm px-2 text-caption', status === 'failed' ? 'bg-danger-soft text-danger' : 'bg-surface-2 text-text-muted')}>
          <Icon icon={status === 'failed' ? CircleAlert : Sparkles} size="sm" className="shrink-0" />
          <span className="truncate">{status === 'failed' ? (error ?? t.clipFailed) : t.clipMissing}</span>
        </div>
      )}
    </div>
  );

  const badge =
    review &&
    (score !== undefined && status === 'ready' ? (
      <span
        title={fill(t.clipScoreTitle, { n: Math.round(threshold * 100) })}
        className={cn(
          'inline-flex h-6 w-23 shrink-0 items-center gap-1 rounded-sm px-1.5 text-caption font-semibold tabular-nums',
          pass ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger',
        )}
      >
        <Icon icon={pass ? CircleCheck : CircleAlert} size="sm" className="shrink-0" />
        <span className="sr-only">{`${pass ? t.clipPass : t.clipBelow}, `}</span>
        {fill(t.clipMatch, { n: Math.floor(score * 100 + 1e-9) })}
      </span>
    ) : (
      <span className="w-23 shrink-0 text-caption text-text-subtle">{status === 'generating' ? t.clipGenerating : t.clipNoScore}</span>
    ));

  const regen = onRegenerate && (
    compact ? (
      <IconButton
        label={status === 'missing' ? t.clipGenerate : t.clipRegenerate}
        icon={status === 'missing' ? Sparkles : RefreshCw}
        size="sm"
        disabled={status === 'generating'}
        onClick={onRegenerate}
        className={cn(status === 'generating' && '[&_svg]:animate-spin reduced:[&_svg]:animate-none')}
      />
    ) : (
      <Button size="sm" variant={status === 'missing' ? 'primary' : 'secondary'} leadingIcon={status === 'missing' ? Sparkles : RefreshCw} loading={status === 'generating'} onClick={onRegenerate}>
        {status === 'missing' ? t.clipGenerate : t.clipRegenerate}
      </Button>
    )
  );

  const play = (
    <IconButton
      label={fill(playing ? t.clipPause : t.clipPlay, { label })}
      icon={playing ? Pause : Play}
      variant="tonal"
      size={compact ? 'sm' : 'md'}
      disabled={!ready}
      onClick={toggle}
    />
  );

  const rateLabel = (r: number) => fill(t.clipRateValue, { n: formatNumber(r, { locale, maximumFractionDigits: 2 }) });
  const rateButton = rates && rates.length > 0 && (
    <Button
      size="sm"
      variant="ghost"
      disabled={!ready}
      onClick={() => {
        const next = rates[(rates.indexOf(rate) + 1) % rates.length]!;
        setRate(next);
        onRateChange?.(next);
      }}
      className="shrink-0 tabular-nums"
    >
      <span className="sr-only">{`${t.clipRate}, `}</span>
      {/* 가장 넓은 속도 글자의 자리를 잡아 두어 눌러도 폭이 그대로다 */}
      <span className="inline-grid">
        {rates.map((r) => (
          <span key={r} aria-hidden={r !== rate || undefined} className={cn('[grid-area:1/1]', r !== rate && 'invisible')}>
            {rateLabel(r)}
          </span>
        ))}
      </span>
    </Button>
  );

  const media = src && status === 'ready' && (
    <audio
      ref={audio}
      src={src}
      preload="metadata"
      onLoadedMetadata={(e) => {
        if (Number.isFinite(e.currentTarget.duration)) setLoaded(e.currentTarget.duration);
        if (rates) e.currentTarget.playbackRate = rate;
      }}
      onPlay={() => setPlaying(true)}
      onPause={() => {
        setPlaying(false);
        if (audio.current) setTime(audio.current.currentTime);
      }}
      onEnded={() => {
        setPlaying(false);
        setTime(duration);
      }}
    />
  );

  if (compact)
    return (
      <div role="group" aria-label={label} className={cn('flex min-w-0 items-center gap-2', className)}>
        {play}
        {wave}
        {rateButton}
        {badge}
        {regen}
        {media}
      </div>
    );

  const [, heard] = review && expected !== undefined && transcript !== undefined ? diffText(expected, transcript) : [undefined, undefined];
  return (
    <div role="group" aria-label={label} className={cn('flex min-w-0 flex-col gap-2.5 rounded-md bg-surface p-3 shadow-[inset_0_0_0_1px_var(--color-border)]', className)}>
      {/* 재생만 할 때는 파형에 최소 폭을 두어, 좁은 칸(320 등)에서 파형이 0 으로 줄기 전에 속도 버튼이 다음 줄 오른쪽으로 내려간다. 검수 모양은 그림을 바꾸지 않으려고 그대로 둔다 */}
      <div className={review ? 'flex min-w-0 items-center gap-3' : 'flex min-w-0 flex-wrap items-center justify-end gap-3 gap-y-2'}>
        {play}
        {wave}
        <span className="w-21 shrink-0 text-right text-caption text-text-muted tabular-nums">
          {status === 'ready' ? `${clock(time)} / ${clock(duration)}` : '— / —'}
        </span>
        {rateButton}
      </div>
      {review ? (
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
          {badge}
          {/* 줄을 바꾸는 글이라 좁아지면 글자마다 꺾이지 않게 최소 폭을 두고, 모자라면 한 줄 전체를 내린다 */}
          <span className="flex min-w-60 flex-1 items-baseline gap-1.5 text-caption">
            <span className="shrink-0 text-text-subtle">{t.clipHeard}</span>
            {/* 들린 말은 정답과 견줘 읽어야 하므로 자르지 않고 줄을 바꾼다 */}
            <span lang="ja" className="jp min-w-0 flex-1 break-words text-text">
              {status !== 'ready' || !transcript
                ? '—'
                : heard
                  ? heard.map((p, i) =>
                      p.changed ? (
                        <mark key={i} className="bg-danger-soft px-0.5 text-danger">
                          {p.text}
                        </mark>
                      ) : (
                        p.text
                      ),
                    )
                  : transcript}
            </span>
          </span>
          {voice && (
            <span className="truncate text-caption text-text-subtle" title={voice} data-truncate="">
              {voice}
            </span>
          )}
          {regen}
        </div>
      ) : (
        // 재생만 할 때는 목소리 · 다시 생성이 있을 때만 줄을 둔다 — 빈 줄이 남으면 검수를 안 한 것처럼 보인다
        (voice || regen) && (
          <div className="flex min-w-0 items-center justify-end gap-3">
            {voice && (
              <span className="min-w-0 flex-1 truncate text-caption text-text-subtle" title={voice} data-truncate="">
                {voice}
              </span>
            )}
            {regen}
          </div>
        )
      )}
      {media}
    </div>
  );
}
