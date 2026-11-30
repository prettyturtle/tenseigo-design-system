'use client';
import { Upload } from 'lucide-react';
import { useId, useRef, useState, type DragEvent } from 'react';
import { Button } from '../actions/Button.tsx';
import { FileTrigger } from '../actions/FileTrigger.tsx';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { FileList, type FileListProps } from './FileList.tsx';

export interface FileRejection {
  file: File;
  reason: 'type' | 'size' | 'count';
}

export interface FileDropzoneProps {
  /** 받을 형식 — 확장자('.csv') 또는 MIME('audio/*', 'audio/wav') */
  accept?: string[];
  multiple?: boolean;
  /** 파일 하나 최대 크기 (바이트) */
  maxSize?: number;
  /** 형식·크기를 통과한 파일 */
  onFiles: (files: File[]) => void;
  onReject?: (rejections: FileRejection[]) => void;
  title?: string;
  /** 형식·크기 안내. 기본은 accept · maxSize 로 만든다 */
  hint?: string;
  buttonLabel?: string;
  disabled?: boolean;
  /** 주면 놓는 곳 아래에 올린 파일 목록(FileList)을 함께 그린다 — className 은 둘을 감싼 칸에 붙는다 */
  fileList?: FileListProps;
  className?: string;
}

const mb = (n: number) => `${Math.round((n / 1024 / 1024) * 10) / 10}MB`;

export function acceptsFile(file: File, accept: string[] | undefined): boolean {
  if (!accept?.length) return true;
  const name = file.name.toLowerCase();
  return accept.some((a) => {
    const rule = a.trim().toLowerCase();
    if (rule.startsWith('.')) return name.endsWith(rule);
    if (rule.endsWith('/*')) return file.type.startsWith(rule.slice(0, -1));
    return file.type === rule;
  });
}

/**
 * 파일 올리기 — 끌어다 놓거나 버튼으로 고른다 (키보드는 버튼). 끌고 들어오면 테두리 색과 바탕만 바뀌고 크기는 그대로다.
 * 형식·크기에 맞지 않는 파일은 걸러 이유를 아래 줄에 알린다 (그 줄의 자리는 처음부터 잡혀 있다).
 */
export function FileDropzone({ accept, multiple = false, maxSize, onFiles, onReject, title: titleProp, hint, buttonLabel: buttonLabelProp, disabled = false, fileList, className }: FileDropzoneProps) {
  const t = useUiText();
  const title = titleProp ?? t.dropTitle;
  const buttonLabel = buttonLabelProp ?? t.dropButton;
  const depth = useRef(0);
  const [over, setOver] = useState(false);
  const [error, setError] = useState('');
  const hintId = useId();
  const autoHint = [accept?.join(' · '), maxSize ? fill(t.dropMaxSize, { size: mb(maxSize) }) : '', multiple ? t.dropMultiple : ''].filter(Boolean).join(' · ');

  const take = (list: FileList | readonly File[] | null) => {
    if (!list || disabled) return;
    const files = [...list];
    const ok: File[] = [];
    const rejected: FileRejection[] = [];
    files.forEach((f, i) => {
      if (!multiple && i > 0) rejected.push({ file: f, reason: 'count' });
      else if (!acceptsFile(f, accept)) rejected.push({ file: f, reason: 'type' });
      else if (maxSize && f.size > maxSize) rejected.push({ file: f, reason: 'size' });
      else ok.push(f);
    });
    if (ok.length) onFiles(ok);
    if (rejected.length) onReject?.(rejected);
    const r = rejected[0];
    setError(
      !r
        ? ''
        : r.reason === 'type'
          ? fill(t.dropBadType, { name: r.file.name })
          : r.reason === 'size'
            ? fill(t.dropTooBig, { name: r.file.name, size: mb(maxSize ?? 0) })
            : t.dropOne,
    );
  };

  const drag = (e: DragEvent, kind: 'enter' | 'over' | 'leave' | 'drop') => {
    if (!e.dataTransfer.types.includes('Files')) return;
    // 꺼져 있어도 막아 둔다 — 안 막으면 브라우저가 놓은 파일을 열며 화면을 떠난다
    e.preventDefault();
    if (disabled) {
      if (kind === 'over') e.dataTransfer.dropEffect = 'none';
      return;
    }
    if (kind === 'enter') depth.current++;
    if (kind === 'leave') depth.current--;
    if (kind === 'drop') {
      depth.current = 0;
      take(e.dataTransfer.files);
    }
    if (kind === 'over') e.dataTransfer.dropEffect = 'copy';
    setOver(depth.current > 0);
  };

  const zone = (
    <div
      onDragEnter={(e) => drag(e, 'enter')}
      onDragOver={(e) => drag(e, 'over')}
      onDragLeave={(e) => drag(e, 'leave')}
      onDrop={(e) => drag(e, 'drop')}
      data-dragging={over || undefined}
      aria-disabled={disabled || undefined}
      className={cn(
        'flex flex-col items-center gap-2 rounded-md border-2 border-dashed px-6 py-7 text-center transition-colors duration-fast ease-standard',
        over ? 'border-accent bg-accent-soft' : 'border-border-strong bg-surface',
        disabled && 'opacity-50',
        !fileList && className,
      )}
    >
      <span className={cn('grid size-10 place-items-center rounded-full transition-colors duration-fast ease-standard', over ? 'bg-surface text-accent-strong' : 'bg-surface-2 text-text-muted')}>
        <Icon icon={Upload} />
      </span>
      <p className="text-label">{over ? t.dropRelease : title}</p>
      <p id={hintId} className="text-caption text-text-muted">
        {hint ?? autoHint}
      </p>
      <FileTrigger accept={accept} multiple={multiple} onSelect={take}>
        <Button size="sm" variant="secondary" disabled={disabled} aria-describedby={hintId} className="mt-1">
          {buttonLabel}
        </Button>
      </FileTrigger>
      <p role="status" className="h-4 max-w-full truncate text-caption text-danger">
        {error}
      </p>
    </div>
  );

  if (!fileList) return zone;
  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {zone}
      <FileList {...fileList} />
    </div>
  );
}
