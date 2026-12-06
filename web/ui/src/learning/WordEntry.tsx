'use client';
import type { ReactNode } from 'react';
import { ListItem } from '../data-display/List.tsx';
import { Tag } from '../data-display/Tag.tsx';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { usePress } from '../lib/usePress.ts';
import type { FloatingAlign, FloatingPlacement } from '../overlays/floating.ts';
import { Popover } from '../overlays/Popover.tsx';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { AudioButton, type AudioPlayback } from './AudioButton.tsx';
import { rubyPlain } from '../lib/ruby.ts';
import { RubyText } from './RubyText.tsx';

/** 어휘 하나 — 목록 줄(WordEntry)과 낱말 팝오버(WordPopover)가 같은 모양을 받는다 */
export interface WordData {
  /** 쓰는 글자 — `{今日|きょう}` 표기 (후리가나가 읽는 법). WordEntry 의 lang 이 일본어가 아니면 표기를 읽지 않고 글자 그대로 */
  word: string;
  /** 한국어 뜻 */
  meaning: string;
  /** 품사 글자 (명사 · 동사 …) — 부르는 쪽이 화면 언어로 넘긴다 */
  pos?: string;
  /** 발음 음성 주소 */
  audioSrc?: string;
  /** 재생 상태 (제어) — 주면 듣기 버튼이 이 값을 그린다. audioSrc 없이 부모가 재생할 때(음성 합성) 함께 준다 */
  playing?: AudioPlayback;
  /** 듣기 버튼을 누를 때. audioSrc 없이 이것만 주면 버튼이 생기고 재생은 부모가 한다 */
  onPlayingChange?: (playing: AudioPlayback) => void;
  /** 처음 만난 장면 이름 */
  firstScene?: string;
}

/** 후리가나를 뺀 글자 — 읽어 주는 이름에 쓴다 */
export const plainWord = rubyPlain;

function WordAudio({ word, audioSrc, playing, onPlayingChange, ja = true }: Pick<WordData, 'word' | 'audioSrc' | 'playing' | 'onPlayingChange'> & { ja?: boolean }) {
  const t = useUiText();
  if (!audioSrc && !onPlayingChange) return null;
  return <AudioButton size="sm" src={audioSrc} playing={playing} onPlayingChange={onPlayingChange} slow={false} wave={false} label={fill(t.wordListen, { word: ja ? plainWord(word) : word })} />;
}

export interface WordEntryProps extends WordData {
  /** 글자 아래 한국어 발음 줄 */
  pron?: string;
  /** 뒤 칸 맨 앞 작은 표시 (예: 「새 어휘」 Badge). lang 이 일본어가 아니면 표현 위 줄(품사와 함께) */
  badge?: ReactNode;
  /** 설명 칸(처음 만난 장면) 아래 덧붙는 줄 — 팁 · 자라난 말. 설명 칸 글자(caption · 흐림)를 물려받고, 줄은 span(block)으로 */
  footer?: ReactNode;
  /**
   * 표현의 언어(BCP 47, 예: en). 기본 ja(빈 값 · ja-JP 등 ja 로 시작하는 태그도) — 후리가나 표기를 읽고 앞 칸에 일본어 줄로 둔다.
   * 일본어가 아니면 word 를 글자 그대로(후리가나 표기를 읽지 않음) 기본 글꼴로 글 칸에 두고, 뜻 · 설명을 그 아래에 쌓는다 — 긴 구 · 문장도 줄바꿈된다.
   * 이때 badge · 품사는 표현 위 한 줄로 옮기고 뒤 칸에는 듣기만 남긴다. 표현 칸에는 lang 이 붙고, 듣기 버튼 이름(「{표현} 듣기」)은 문서 언어로 읽힌다.
   * 띄어쓰기 언어 기준이다 — zh 같은 다른 CJK 는 글꼴 · 줄바꿈 토큰이 아직 없다. footer(예문)의 lang 은 부르는 쪽이 단다
   */
  lang?: string;
  /**
   * 일본어 표현을 놓는 자리. 기본 horizontal — 앞 칸에 표현 폭 그대로.
   * stacked 는 일본어가 아닌 표현과 같은 쌓인 모양으로 — 앞 칸 없이 글 칸 맨 위에 후리가나 표현(칸 폭에서 줄바꿈), 그 아래 뜻 · 설명. badge · 품사는 표현 위 한 줄, 뒤 칸에는 듣기만.
   * 앞 칸 폭이 줄마다 달라 낱말과 문장을 섞은 목록에서 뜻 칸 시작과 줄 선이 어긋날 때, 목록의 모든 줄에 같은 값을 준다. 일본어가 아니면 늘 쌓인 모양이라 보지 않는다
   */
  layout?: 'horizontal' | 'stacked';
  className?: string;
}

/**
 * 단어장의 한 줄 — List 안에 둔다. 앞에 글자(후리가나), 가운데 뜻과 처음 만난 장면, 뒤에 품사 태그와 발음 듣기.
 * 일본어가 아닌 표현(lang)과 layout="stacked" 는 앞 칸 없이 글 칸에 표시(badge · 품사) · 표현 · 뜻 · 설명을 차례로 쌓고, 뒤 칸에는 듣기만 둔다 — 좁은 폰에서도 글 칸 폭을 지킨다.
 * 줄 자체는 누르지 않는다 (안에 듣기 버튼이 있다 — ListItem 규칙).
 */
export function WordEntry({ word, meaning, pos, audioSrc, playing, onPlayingChange, firstScene, pron, badge, footer, lang = 'ja', layout, className }: WordEntryProps) {
  const t = useUiText();
  const scene = firstScene ? fill(t.wordFirstScene, { scene: firstScene }) : undefined;
  const ja = !lang || /^ja(-|$)/i.test(lang);
  const stacked = !ja || layout === 'stacked';
  return (
    <ListItem
      className={className}
      leading={
        !stacked && (
          <RubyText className="text-ja-line text-text" pron={pron}>
            {word}
          </RubyText>
        )
      }
      title={
        !stacked ? (
          meaning
        ) : (
          <>
            {(badge || pos) && (
              <span className="mb-1 flex flex-wrap items-center gap-2">
                {badge}
                {pos && <Tag size="sm">{pos}</Tag>}
              </span>
            )}
            {ja ? (
              <RubyText className="block text-ja-line wrap-break-word">{word}</RubyText>
            ) : (
              <span lang={lang} className="block wrap-break-word">
                {word}
              </span>
            )}
            {pron && <span className="pron">{pron}</span>}
            <span className="block text-text-muted">{meaning}</span>
          </>
        )
      }
      description={
        footer ? (
          <>
            {scene && <span className="block">{scene}</span>}
            {footer}
          </>
        ) : (
          scene
        )
      }
      trailing={
        !stacked ? (
          (badge || pos || audioSrc || onPlayingChange) && (
            <span className="flex items-center gap-3">
              {badge}
              {pos && <Tag size="sm">{pos}</Tag>}
              <WordAudio word={word} audioSrc={audioSrc} playing={playing} onPlayingChange={onPlayingChange} />
            </span>
          )
        ) : (
          (audioSrc || onPlayingChange) && <WordAudio word={word} audioSrc={audioSrc} playing={playing} onPlayingChange={onPlayingChange} ja={ja} />
        )
      }
    />
  );
}

export interface WordPopoverProps extends WordData {
  /** 문장 속에 보일 낱말. 기본은 word 를 후리가나와 함께 */
  children?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: FloatingPlacement;
  align?: FloatingAlign;
  /** 낱말 버튼의 클래스 */
  className?: string;
}

/**
 * 문장 속 낱말을 누르면 그 자리에 뜻이 열린다 (Popover). 내용은 WordEntry 와 같은 자료 — 글자 · 품사 · 뜻 · 처음 만난 장면 · 발음 듣기.
 * 낱말은 점선 밑줄이 있는 글자 버튼이라 문장 흐름을 깨지 않는다.
 */
export function WordPopover({ word, meaning, pos, audioSrc, playing, onPlayingChange, firstScene, children, open, defaultOpen, onOpenChange, placement = 'bottom', align = 'center', className }: WordPopoverProps) {
  const t = useUiText();
  const { pressProps } = usePress<HTMLButtonElement>();
  const plain = plainWord(word);
  return (
    <Popover
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      placement={placement}
      align={align}
      title={<RubyText className="text-ja-line text-text">{word}</RubyText>}
      trigger={(p) => (
        <button
          type="button"
          {...p}
          {...pressProps}
          aria-label={fill(t.wordShow, { word: plain })}
          className={cn(
            'cursor-pointer rounded-sm border-b border-dotted border-text-subtle text-inherit',
            'transition-colors duration-instant ease-standard hover:bg-accent-soft data-pressed:bg-accent-soft aria-expanded:bg-accent-soft',
            'outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
            className,
          )}
        >
          {children ?? <RubyText>{word}</RubyText>}
        </button>
      )}
    >
      <div className="flex flex-col gap-2">
        <p className="flex flex-wrap items-center gap-2">
          <span className="text-body text-text">{meaning}</span>
          {pos && <Tag size="sm">{pos}</Tag>}
        </p>
        {firstScene && <p>{fill(t.wordFirstScene, { scene: firstScene })}</p>}
        <WordAudio word={word} audioSrc={audioSrc} playing={playing} onPlayingChange={onPlayingChange} />
      </div>
    </Popover>
  );
}
