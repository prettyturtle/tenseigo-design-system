'use client';
import { Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Image } from '../data-display/Image.tsx';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { Dialog } from '../overlays/Dialog.tsx';
import { useUiText } from '../theme/UiTextProvider.tsx';

/** 자막 한 벌 — WebVTT 파일 */
export interface VideoCaptions {
  src: string;
  /** 자막 언어 (BCP-47, 예: ko · ja) */
  srcLang: string;
  /** 자막 고르기 메뉴에 보이는 이름 (예: 한국어) */
  label: string;
  /** 처음부터 켠다 */
  default?: boolean;
}

export interface VideoDialogProps {
  /** 영상 제목 — 창 제목이고, 미리보기 버튼 이름(「{제목} 영상 재생」)에도 쓴다 */
  title: string;
  /** 영상 파일 주소 */
  src: string;
  /** 미리보기 그림 — 버튼과 영상의 첫 그림 */
  poster: string;
  /** 자막 — 말이 있는 영상이면 꼭 준다 */
  captions?: VideoCaptions[];
  /** 창 제목 아래 한 줄 */
  description?: string;
  /** 미리보기 비율 */
  ratio?: number | string;
  /** 미리보기 버튼 이름. 기본 「{제목} 영상 재생」 */
  playLabel?: string;
  onOpenChange?: (open: boolean) => void;
  /** 창을 열지 않고 그 자리에서 재생 — 미리보기를 누르면 같은 자리가 영상으로 바뀌어 바로 재생한다 */
  inline?: boolean;
  className?: string;
}

/**
 * 미리보기 그림 + 재생 표시를 누르면 확인 창(Dialog) 안에서 영상을 연다. 저절로 재생하지 않는다 — 소리가 갑자기 나지 않게.
 * 창을 닫으면 영상이 멈추고, 포커스는 미리보기 버튼으로 돌아간다(Dialog 가 맡는다).
 */
export function VideoDialog({ title, src, poster, captions, description, ratio = '16/9', playLabel, onOpenChange, inline = false, className }: VideoDialogProps) {
  const t = useUiText();
  const [open, setOpen] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const change = (next: boolean) => {
    if (!next) video.current?.pause();
    setOpen(next);
    onOpenChange?.(next);
  };

  // 제자리 재생 — 누른 바로 뒤라 소리 나는 재생도 브라우저가 허락한다. 포커스는 영상으로 옮겨 Space 로 멈출 수 있게
  useEffect(() => {
    if (!inline || !open) return;
    video.current?.focus();
    video.current?.play().catch(() => {});
  }, [inline, open]);

  const tracks = captions?.map((c) => <track key={c.src} kind="captions" src={c.src} srcLang={c.srcLang} label={c.label} default={c.default} />);

  // 제자리 재생이면 창은 열리지 않는다 — open 은 이 갈래에서만 true
  if (inline && open)
    return (
      <span className={cn('relative block', className)}>
        <video ref={video} aria-label={title} controls playsInline poster={poster} style={{ aspectRatio: String(ratio) }} className="block w-full rounded-lg bg-surface-2 outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus">
          <source src={src} />
          {tracks}
        </video>
      </span>
    );

  return (
    <>
      <span className={cn('relative block', className)}>
        <Image src={poster} alt="" ratio={ratio} radius="lg" onPress={() => change(true)} pressLabel={playLabel ?? fill(t.videoPlay, { title })} />
        {/* 재생 표시는 보이기만 한다 — 누르는 것은 그림 버튼 전체 */}
        <span aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
          <span className="grid size-16 place-items-center rounded-full bg-surface-raised text-text shadow-2">
            <Icon icon={Play} size="lg" fill="currentColor" />
          </span>
        </span>
      </span>
      {/* hako-debt: Dialog 폭(dialog.width 340)에 맞춰 영상이 작다, 넓은 화면에서 크게 볼 일이 생기면 Dialog 에 미디어 폭 변형을 더한다 */}
      <Dialog
        open={open}
        variant="alert"
        title={title}
        description={description}
        actions={[{ value: 'close', label: t.close, role: 'confirm' }]}
        onRequestClose={() => change(false)}
      >
        {/* 처음 포커스는 영상 — 스페이스로 바로 재생한다 */}
        <video ref={video} data-autofocus controls playsInline preload="metadata" poster={poster} style={{ aspectRatio: String(ratio) }} className="block w-full rounded-md bg-surface-2">
          <source src={src} />
          {tracks}
        </video>
      </Dialog>
    </>
  );
}
