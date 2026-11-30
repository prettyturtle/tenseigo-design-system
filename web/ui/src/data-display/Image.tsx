'use client';
import { ImageOff } from 'lucide-react';
import { useEffect, useRef, useState, type ImgHTMLAttributes, type ReactNode, type Ref } from 'react';
import { Skeleton } from '../feedback/Skeleton.tsx';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { fill as fillText } from '../lib/uiText.ts';
import { usePress } from '../lib/usePress.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export type ImageFit = 'cover' | 'contain';
export type ImageRadius = 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
export type ImageStatus = 'loading' | 'loaded' | 'error';

/** 이미 끝난 <img> 의 상태 — 하이드레이션 전에 받아 버린(또는 깨진) 그림은 load·error 이벤트를 다시 내지 않는다 */
export function imageState(img: { complete: boolean; naturalWidth: number }): ImageStatus {
  if (!img.complete) return 'loading';
  return img.naturalWidth > 0 ? 'loaded' : 'error';
}

export interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'alt' | 'src' | 'children' | 'className' | 'style'> {
  src: string;
  /** 대체 글 — 반드시 준다. 꾸밈 그림이면 빈 글('') */
  alt: string;
  /**
   * 가로/세로 비율 ('16/9' 처럼 쓰거나 1.5 같은 숫자). 받기 전에도 자리를 잡아 화면이 들썩이지 않는다.
   * 'natural' 은 비율을 모를 때 — 받으면 그림 제 비율로 서고, 최대 크기는 className(max-h-80 등)으로 준다. 받기 전 자리는 1/1 이라 받는 순간 높이가 바뀐다
   */
  ratio?: number | string;
  /** 그림을 칸 안 어디에 맞출지 (CSS object-position — 'top' · 'center 30%'). 인물 얼굴이 잘리지 않게 할 때 */
  objectPosition?: string;
  /** 비율 대신 부모 칸을 가득 채운다 (부모가 크기를 정한 자리 — Lightbox 등) */
  fill?: boolean;
  fit?: ImageFit;
  radius?: ImageRadius;
  /** 불러오지 못했을 때 가운데 아이콘 (기본: 깨진 그림) */
  fallbackIcon?: LucideIcon;
  /** 아이콘 대신 그릴 내용 */
  fallback?: ReactNode;
  /** 주면 누를 수 있는 그림(버튼)이 된다 — 크게 보기(Lightbox) 등 */
  onPress?: () => void;
  /** 누를 수 있을 때 읽어 주는 이름. 기본 「{alt} 크게 보기」 */
  pressLabel?: string;
  /** 그림 위에 겹치는 칸 (「+N」 덮개 · 재생 표시) — 그림 칸 안에 꽉 차게 놓여 모서리 · 눌림 크기를 함께하고, 누름은 그림이 받는다. 보이기만 하므로 읽을 말은 alt · pressLabel 에 */
  overlay?: ReactNode;
  onStatusChange?: (status: ImageStatus) => void;
  className?: string;
  ref?: Ref<HTMLImageElement>;
}

const radii: Record<ImageRadius, string> = { none: 'rounded-none', sm: 'rounded-sm', md: 'rounded-md', lg: 'rounded-lg', xl: 'rounded-xl', full: 'rounded-full' };

/**
 * 비율이 정해진 그림. 받는 동안은 같은 자리에 Skeleton 이 숨 쉬고, 받으면 투명도로 나타나며, 실패하면 아이콘(또는 넘긴 내용)으로 바뀐다.
 * 서버와 첫 그림은 늘 「불러오는 중」이고, 하이드레이션 전에 이미 끝난 그림은 화면이 뜬 뒤 <img> 를 읽어 맞춘다.
 */
export function Image({
  src,
  alt,
  ratio = '1/1',
  fill = false,
  fit = 'cover',
  objectPosition,
  radius = 'md',
  fallbackIcon = ImageOff,
  fallback,
  onPress,
  pressLabel,
  overlay,
  onStatusChange,
  className,
  ref,
  onLoad,
  onError,
  decoding = 'async',
  ...rest
}: ImageProps) {
  const t = useUiText();
  const own = useRef<HTMLImageElement | null>(null);
  const [state, setState] = useState<{ src: string; status: ImageStatus }>({ src, status: 'loading' });
  // 주소가 바뀌면 다시 「불러오는 중」부터 (그리는 중에 맞춘다 — 한 번 깜빡이지 않게)
  const status = state.src === src ? state.status : 'loading';
  if (state.src !== src) setState({ src, status: 'loading' });

  const notify = useRef(onStatusChange);
  notify.current = onStatusChange;
  const set = (next: ImageStatus) => {
    setState((s) => (s.src === src && s.status === next ? s : { src, status: next }));
    notify.current?.(next);
  };

  useEffect(() => {
    const img = own.current;
    if (!img) return;
    const now = imageState(img);
    if (now !== 'loading') set(now);
    // 주소마다 한 번 — 이벤트를 놓친 그림만 맞춘다
  }, [src]);

  const { pressProps } = usePress<HTMLButtonElement>({ disabled: !onPress });
  const failed = status === 'error';
  // 바탕은 받기 전·실패했을 때만 — 다 받은 contain 그림의 남는 자리는 부모 바탕이 보인다
  // 비율을 모르는 그림은 다 받은 뒤에야 제 크기로 선다 — 그 전에는 1/1 자리
  const natural = !fill && ratio === 'natural' && status === 'loaded';
  const box = cn(
    natural ? 'relative inline-block max-w-full overflow-hidden align-top' : 'relative block overflow-hidden',
    status !== 'loaded' && 'bg-surface-2',
    fill ? 'size-full' : !natural && 'w-full',
    radii[radius],
    className,
  );
  const style = fill || natural ? undefined : { aspectRatio: ratio === 'natural' ? '1/1' : String(ratio) };

  const inner = (
    <>
      {status === 'loading' && (
        <span className="absolute inset-0">
          <Skeleton shape="rect" fill />
        </span>
      )}
      {failed && (
        <span
          role={alt ? 'img' : undefined}
          aria-label={alt ? fillText(t.imageFailed, { alt }) : undefined}
          aria-hidden={alt ? undefined : true}
          className="absolute inset-0 grid place-items-center p-2 text-center text-text-subtle"
        >
          {/* 넘긴 내용은 이름이 위 aria-label 이므로 보이기만 한다 */}
          {fallback ? <span aria-hidden>{fallback}</span> : <Icon icon={fallbackIcon} size="lg" />}
        </span>
      )}
      <img
        ref={(el) => {
          own.current = el;
          if (typeof ref === 'function') ref(el);
          else if (ref) ref.current = el;
        }}
        src={src}
        alt={alt}
        decoding={decoding}
        {...rest}
        onLoad={(e) => {
          set('loaded');
          onLoad?.(e);
        }}
        onError={(e) => {
          set('error');
          onError?.(e);
        }}
        style={objectPosition ? { objectPosition } : undefined}
        className={cn(
          // 제 비율로 설 때는 칸에 준 최대 높이를 물려받는다
          natural ? 'block h-auto max-h-[inherit] w-auto max-w-full' : 'absolute inset-0 size-full',
          'transition-opacity duration-base ease-standard',
          fit === 'cover' ? 'object-cover' : 'object-contain',
          status === 'loaded' ? 'opacity-100' : 'opacity-0',
          failed && 'hidden',
        )}
      />
      {overlay && (
        <span aria-hidden className="pointer-events-none absolute inset-0">
          {overlay}
        </span>
      )}
    </>
  );

  if (onPress) {
    return (
      <button
        type="button"
        aria-label={pressLabel ?? fillText(t.imageOpen, { alt })}
        aria-busy={status === 'loading' || undefined}
        {...pressProps}
        onClick={onPress}
        className={cn(box, 'pressable cursor-zoom-in outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus')}
        style={style}
      >
        {inner}
      </button>
    );
  }
  return (
    <span aria-busy={status === 'loading' || undefined} className={box} style={style}>
      {inner}
    </span>
  );
}
