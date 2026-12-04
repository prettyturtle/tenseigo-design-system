'use client';
import { motion } from 'motion/react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState, type HTMLAttributes } from 'react';
import { Spinner } from '../feedback/Spinner.tsx';
import { Icon, type IconSize } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { usePress } from '../lib/usePress.ts';
import { useLearnText, useUiLocaleTag } from '../theme/UiTextProvider.tsx';
import { builtinLocale, fill, LEARN_TEXT, type UiLocale } from '../lib/uiText.ts';

/** 재생 상태 — false 는 멈춤, normal 은 보통 빠르기, slow 는 천천히 */
export type AudioPlayback = false | 'normal' | 'slow';
export type AudioButtonSize = 'sm' | 'md' | 'lg';

export interface AudioButtonProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onPlay'> {
  /** 음성 파일 주소. 주면 부품이 직접 재생하고, 없으면 playing 만 그린다 (재생은 부모가) */
  src?: string;
  /** 천천히 버전 파일. 없으면 src 를 slowRate 로 재생한다 */
  slowSrc?: string;
  /** slowSrc 가 없을 때 천천히 재생 배속. 기본 0.7 */
  slowRate?: number;
  /** 재생 상태 (제어) */
  playing?: AudioPlayback;
  onPlayingChange?: (playing: AudioPlayback) => void;
  size?: AudioButtonSize;
  /** 천천히 버튼을 보인다 (글자는 화면 언어 — ko 「천천히」 · ja 「ゆっくり」) */
  slow?: boolean;
  /** 파형을 보인다 */
  wave?: boolean;
  /** 파형 막대 수. 기본 lg 7 · 그 외 5 */
  bars?: number;
  /** 재생 버튼 이름. 기본 "대사 듣기" */
  label?: string;
  disabled?: boolean;
  /** 소리를 받는 중 (src 없이 부모가 재생할 때). src 를 주면 부품이 스스로 판단한다 */
  loading?: boolean;
  /** 소리를 불러오지 못했을 때. 버튼은 '다시 듣기' 모양으로 바뀐다 */
  onError?: () => void;
}

const box: Record<AudioButtonSize, { size: string; icon: IconSize; ring: string }> = {
  sm: { size: 'size-(--audio-button-size-sm)', icon: 'sm', ring: '-inset-1' },
  md: { size: 'size-(--audio-button-size-md)', icon: 'sm', ring: '-inset-1' },
  lg: { size: 'size-(--audio-button-size-lg)', icon: 'lg', ring: '-inset-1' },
};

/** 천천히 글자의 언어 — 내장 사전 글자 그대로면 그 사전 언어, 앱이 넘긴 글자면 화면 언어 태그 (사전 없는 en-US 의 바탕 「천천히」는 ko) */
const slowLang = (text: string, tag: string): string => (Object.keys(LEARN_TEXT) as UiLocale[]).find((l) => LEARN_TEXT[l].audioSlow === text) ?? tag;

// 막대마다 시작 위상을 어긋나게 해 물결처럼 보이게 한다 (시안 C 와 같은 순서)
const PHASE = [0, 0.33, 0.67, 0.17, 0.5, 0.83, 0.22];

/**
 * ▶ 재생 + 천천히 + 파형. 재생 중엔 파형이 움직이고, 천천히일 때는 더 느리게 움직인다.
 * 상태는 playing 하나다. src 를 주면 웹에서는 <audio> 로, iOS 는 AVPlayer, Android 는 ExoPlayer 로 같은 상태를 따라 재생한다.
 */
export function AudioButton({
  src,
  slowSrc,
  slowRate = 0.7,
  playing: controlled,
  onPlayingChange,
  size = 'lg',
  slow = true,
  wave = true,
  bars,
  label: labelProp,
  disabled,
  loading: loadingProp = false,
  onError,
  className,
  ...rest
}: AudioButtonProps) {
  const L = useLearnText();
  const lang = slowLang(L.audioSlow, useUiLocaleTag());
  const label = labelProp ?? L.listenLine;
  const [own, setOwn] = useState<AudioPlayback>(false);
  const playing = controlled ?? own;
  const m = useMotionTokens();
  const audio = useRef<HTMLAudioElement | null>(null);
  const loadedFile = useRef<string | null>(null);
  const play = usePress<HTMLButtonElement>({ disabled });
  const slowPress = usePress<HTMLButtonElement>({ disabled });

  // buffering: 누른 뒤 실제 소리가 나기 전까지(또는 중간에 끊겨 다시 받는 동안). failed: 불러오지 못함 → 다음 누름이 다시 시도
  const [buffering, setBuffering] = useState(false);
  const [failed, setFailed] = useState(false);
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  const set = (next: AudioPlayback) => {
    if (next) setFailed(false);
    if (controlled === undefined) setOwn(next);
    onPlayingChange?.(next);
  };
  const setRef = useRef(set);
  setRef.current = set;

  // src 가 있으면 재생 상태를 실제 소리에 맞춘다. 끝나면 멈춤으로 돌아간다.
  useEffect(() => {
    if (!src) return;
    if (!playing) {
      audio.current?.pause();
      setBuffering(false);
      return;
    }
    const file = playing === 'slow' && slowSrc ? slowSrc : src;
    const a = audio.current ?? new Audio();
    audio.current = a;
    // 실패한 뒤 다시 누르면 같은 파일이라도 src 를 다시 줘야 load() 가 돈다
    if (a.error || loadedFile.current !== file) {
      a.src = file;
      loadedFile.current = file;
    }
    a.currentTime = 0;
    a.playbackRate = playing === 'slow' && !slowSrc ? slowRate : 1;
    const fail = () => {
      setBuffering(false);
      setFailed(true);
      haptic('error');
      onErrorRef.current?.();
      setRef.current(false);
    };
    setBuffering(true);
    a.onplaying = () => setBuffering(false);
    a.onwaiting = () => setBuffering(true);
    a.onerror = fail;
    a.onended = () => setRef.current(false);
    a.play().catch((e: unknown) => {
      // 다른 재생으로 바뀌며 중단된 것(AbortError)은 실패가 아니다
      if (!(e instanceof DOMException && e.name === 'AbortError')) fail();
    });
    return () => {
      a.pause();
      a.onplaying = a.onwaiting = a.onerror = null;
    };
  }, [playing, src, slowSrc, slowRate]);
  useEffect(() => () => audio.current?.pause(), []);

  // 캐시된 소리는 바로 나므로, 150ms 넘게 걸릴 때만 기다림 표시를 띄워 깜빡임을 막는다
  const waiting = !!playing && (loadingProp || buffering);
  const [showLoading, setShowLoading] = useState(false);
  useEffect(() => {
    if (!waiting) {
      setShowLoading(false);
      return;
    }
    const id = setTimeout(() => setShowLoading(true), m.duration('fast') * 1000);
    return () => clearTimeout(id);
  }, [waiting, m]);
  // 재생 모양(⏸·고리·파형)은 실제로 소리가 날 때만. 누르자마자 ⏸ 를 보였다가 스피너로 바뀌면 '재생 → 로딩' 으로 뒤집혀 헷갈린다.
  // 순서: 누름 → (0.15초 안에 소리가 나면) 바로 ⏸ / (아니면) ▶ 그대로 → 스피너 → ⏸
  const live = !!playing && !waiting;

  const s = box[size];
  const n = bars ?? (size === 'lg' ? 7 : 5);
  const period = m.duration('deliberate') * (playing === 'slow' ? 2 : 1);

  return (
    <div className={cn('inline-flex items-center gap-3', className)} {...rest}>
      <button
        type="button"
        aria-label={failed ? fill(L.audioFailed, { label }) : showLoading ? fill(L.audioLoading, { label }) : playing ? fill(L.audioStop, { label }) : label}
        aria-pressed={!!playing}
        aria-busy={showLoading || undefined}
        disabled={disabled}
        onClick={() => set(playing ? false : 'normal')}
        {...play.pressProps}
        className={cn(
          'hit-area pressable disabled-state relative grid shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-on-primary select-none [--press-scale:var(--motion-press-scale-icon)]',
          'outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
          s.size,
        )}
      >
        <span
          aria-hidden
          className={cn(
            'pointer-events-none absolute rounded-full border-2 transition-[opacity,scale,border-color] duration-slow ease-emphasized',
            s.ring,
            failed ? 'border-danger' : 'border-accent',
            live || showLoading || failed ? 'scale-100 opacity-100' : 'scale-90 opacity-0 reduced:scale-100',
          )}
        />
        {showLoading ? (
          <Spinner size="sm" tone="current" decorative />
        ) : failed ? (
          <Icon icon={RotateCcw} size={s.icon} />
        ) : (
          <Icon icon={live ? Pause : Play} size={s.icon} fill="currentColor" className="[stroke-width:0]" />
        )}
      </button>
      {slow && (
        <button
          type="button"
          lang={lang}
          aria-label={L.listenSlow}
          aria-pressed={playing === 'slow'}
          disabled={disabled}
          onClick={() => set(playing === 'slow' ? false : 'slow')}
          {...slowPress.pressProps}
          className={cn(
            'hit-area pressable disabled-state inline-flex h-(--audio-button-slow-height) shrink-0 cursor-pointer items-center rounded-full px-4 text-label whitespace-nowrap select-none',
            'outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
            playing === 'slow'
              ? 'bg-accent-soft text-accent-strong shadow-[inset_0_0_0_1px_var(--color-accent-strong)]'
              : 'text-text shadow-[inset_0_0_0_1px_var(--color-border-strong)]',
            builtinLocale(lang) === 'ja' && 'jp',
          )}
        >
          {L.audioSlow}
        </button>
      )}
      {wave && (
        <motion.span
          aria-hidden
          className="inline-flex h-(--audio-button-wave-height) items-center gap-1"
          // 동작 줄이기: 막대는 멈추고 파형 전체가 숨쉬듯 투명도만 바뀐다
          animate={live && m.reduced ? { opacity: [1, 0.45] } : { opacity: 1 }}
          transition={live && m.reduced ? { duration: period, repeat: Infinity, repeatType: 'reverse' } : m.fade}
        >
          {Array.from({ length: n }, (_, i) => (
            <motion.i
              key={`${i}-${live && playing}`}
              className={cn(
                'block h-full w-(--audio-button-wave-bar) origin-center rounded-full transition-colors duration-base ease-standard',
                live ? 'bg-accent-strong' : 'bg-border-strong',
              )}
              initial={{ scaleY: 0.25 }}
              animate={live && !m.reduced ? { scaleY: [0.25, 1, 0.4] } : { scaleY: live ? 0.55 : 0.25 }}
              transition={
                live && !m.reduced
                  ? { duration: period, ease: m.ease('standard'), repeat: Infinity, repeatType: 'reverse', delay: PHASE[i % PHASE.length]! * period }
                  : { duration: m.duration('base') }
              }
            />
          ))}
        </motion.span>
      )}
    </div>
  );
}
