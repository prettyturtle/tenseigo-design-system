'use client';
import { File, FileArchive, FileAudio, FileCode, FileImage, FileSpreadsheet, FileText, FileVideo, X } from 'lucide-react';
import { useId } from 'react';
import { Button } from '../actions/Button.tsx';
import { IconButton } from '../actions/IconButton.tsx';
import { Progress } from '../feedback/Progress.tsx';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { formatBytes, formatPercent } from '../lib/format.ts';
import { fill } from '../lib/uiText.ts';
import { useUiLocaleTag, useUiText } from '../theme/UiTextProvider.tsx';

export type FileListStatus = 'uploading' | 'done' | 'error' | 'removed';
export type FileKind = 'image' | 'audio' | 'video' | 'sheet' | 'archive' | 'code' | 'text' | 'other';

export interface FileListItem {
  id: string;
  name: string;
  /** 바이트 */
  size?: number;
  /** MIME (File.type). 없으면 이름의 확장자로 아이콘을 고른다 */
  type?: string;
  status: FileListStatus;
  /** 업로드 진행 0–1 (uploading 일 때). 없으면 얼마나 남았는지 모르는 막대 */
  progress?: number;
  /** error 일 때 보일 문구 — 없으면 기본 문구 */
  error?: string;
}

export interface FileListProps {
  files: FileListItem[];
  /** 목록의 읽어 주는 이름 (기본 '올린 파일') */
  label?: string;
  /** × — 업로드 중이면 업로드 취소, 아니면 목록에서 제거 */
  onRemove?: (id: string) => void;
  /** error 행의 「다시 시도」 */
  onRetry?: (id: string) => void;
  /** removed 행의 「되돌리기」 */
  onRestore?: (id: string) => void;
  className?: string;
}

const EXT: [FileKind, RegExp][] = [
  ['image', /\.(png|jpe?g|gif|webp|avif|svg|heic)$/],
  ['audio', /\.(wav|mp3|m4a|aac|ogg|flac)$/],
  ['video', /\.(mp4|mov|webm|mkv)$/],
  ['sheet', /\.(csv|tsv|xlsx?|ods|numbers)$/],
  ['archive', /\.(zip|gz|tgz|7z|rar|tar)$/],
  ['code', /\.(json|ya?ml|xml|riv|js|ts|html?)$/],
  ['text', /\.(txt|md|pdf|docx?|rtf)$/],
];

/** 아이콘을 고를 파일 종류 — MIME 의 앞부분(image · audio · video)을 먼저 보고, 없으면 확장자로 */
export function fileKind(name: string, type?: string): FileKind {
  const major = type?.split('/')[0];
  if (major === 'image' || major === 'audio' || major === 'video') return major;
  const lower = name.toLowerCase();
  return EXT.find(([, re]) => re.test(lower))?.[0] ?? 'other';
}

const ICON: Record<FileKind, LucideIcon> = { image: FileImage, audio: FileAudio, video: FileVideo, sheet: FileSpreadsheet, archive: FileArchive, code: FileCode, text: FileText, other: File };

/**
 * 올린 파일 목록 — 행마다 종류 아이콘 · 이름 · 크기 · 상태(업로드 중 · 업로드됨 · 실패 · 제거됨)와 단추.
 * 행 높이는 상태와 상관없이 같다 — 진행 막대는 행 아래 가장자리에 겹쳐 그린다. FileDropzone 의 fileList 로 함께 쓸 수 있다.
 */
export function FileList({ files, label, onRemove, onRetry, onRestore, className }: FileListProps) {
  const t = useUiText();
  const locale = useUiLocaleTag();
  return (
    <ul aria-label={label ?? t.fileListLabel} className={cn('flex flex-col gap-2', className)}>
      {files.map((f) => (
        <FileRow key={f.id} file={f} locale={locale} onRemove={onRemove} onRetry={onRetry} onRestore={onRestore} />
      ))}
    </ul>
  );
}

function FileRow({ file: f, locale, onRemove, onRetry, onRestore }: { file: FileListItem; locale: string } & Pick<FileListProps, 'onRemove' | 'onRetry' | 'onRestore'>) {
  const t = useUiText();
  const nameId = useId();
  const removed = f.status === 'removed';
  const known = f.progress !== undefined;
  const percent = formatPercent(Math.min(1, Math.max(0, f.progress ?? 0)), { locale });
  const status =
    f.status === 'uploading' ? (known ? fill(t.fileUploading, { percent }) : fill(t.fileUploading, { percent: '' }).trim())
    : f.status === 'done' ? t.fileDone
    : f.status === 'error' ? (f.error ?? t.fileFailed)
    : t.fileRemoved;
  const size = f.size !== undefined ? formatBytes(f.size, { locale }) : null;

  return (
    <li
      data-status={f.status}
      className={cn(
        'relative flex min-h-12 items-center gap-3 overflow-hidden rounded-sm bg-surface py-2 pr-2 pl-3',
        f.status === 'error' ? 'shadow-[inset_0_0_0_1px_var(--color-danger)]' : 'shadow-[inset_0_0_0_1px_var(--color-border)]',
      )}
    >
      <Icon icon={ICON[fileKind(f.name, f.type)]} size="md" className={cn('shrink-0', f.status === 'error' ? 'text-danger' : 'text-text-muted', removed && 'opacity-(--state-disabled)')} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span id={nameId} className={cn('truncate text-body', removed ? 'text-text-muted line-through' : 'text-text')}>
          {f.name}
        </span>
        <span className={cn('truncate text-caption tabular-nums', f.status === 'error' ? 'text-danger' : 'text-text-subtle')}>
          {size && <span>{size} · </span>}
          {status}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {f.status === 'error' && onRetry && (
          <Button size="sm" variant="ghost" aria-describedby={nameId} onClick={() => onRetry(f.id)}>
            {t.fileRetry}
          </Button>
        )}
        {removed && onRestore && (
          <Button size="sm" variant="ghost" aria-describedby={nameId} onClick={() => onRestore(f.id)}>
            {t.fileRestore}
          </Button>
        )}
        {!removed && onRemove && <IconButton size="sm" icon={X} label={fill(f.status === 'uploading' ? t.fileCancel : t.fileRemove, { name: f.name })} onClick={() => onRemove(f.id)} />}
      </div>
      {f.status === 'uploading' && (
        // 행 아래 가장자리에 겹친다 — 상태가 바뀌어도 행 높이가 그대로다
        <div className="absolute inset-x-0 bottom-0">
          <Progress size="sm" label={fill(t.fileProgress, { name: f.name })} value={Math.round((f.progress ?? 0) * 100)} max={100} indeterminate={!known} valueText={known ? percent : undefined} />
        </div>
      )}
    </li>
  );
}
