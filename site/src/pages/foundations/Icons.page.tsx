import { copyText } from '@tenseigo/ui/actions/CopyButton';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { Icon, type LucideIcon } from '@tenseigo/ui/icons/Icon';
import { SegmentedControl } from '@tenseigo/ui/inputs/SegmentedControl';
import { TextField } from '@tenseigo/ui/inputs/TextField';
import {
  ArrowRight, Bell, BookOpen, Bookmark, Check, ChevronLeft, ChevronRight, Flame, Headphones, Heart, Home, Lock, Mic, MoreHorizontal, NotebookPen, Pause, Play, Search, Settings, Share, Snail, Sparkles, Star, User, Volume2, X,
} from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { PageHeader, Section, type PageMeta, CodeTabs } from '../../kit';

export const meta: PageMeta = {
  title: 'Icons',
  category: 'foundations',
  order: 7,
  description: 'lucide 한 벌을 선 굵기 1.75 · 둥근 끝으로 씁니다. 크기는 16 · 20 · 24 세 가지. 아이콘을 누르면 쓰는 코드를 복사합니다.',
  status: 'stable',
};

const CORE: [string, LucideIcon, string][] = [
  ['Home', Home, '홈 탭'], ['BookOpen', BookOpen, '수업 탭'], ['NotebookPen', NotebookPen, '일기 탭'], ['User', User, '나 탭'],
  ['Play', Play, '재생'], ['Pause', Pause, '멈춤'], ['Snail', Snail, '천천히(ゆっくり)'], ['Volume2', Volume2, '소리'], ['Headphones', Headphones, '듣기'], ['Mic', Mic, '말하기'],
  ['Heart', Heart, '좋아요 · 인연'], ['Star', Star, '즐겨찾기'], ['Bookmark', Bookmark, '저장'], ['Flame', Flame, '연속 학습'], ['Sparkles', Sparkles, '새로 · 축하'],
  ['Check', Check, '확인 · 고름'], ['X', X, '닫기 · 지우기'], ['Lock', Lock, '잠김'], ['ChevronLeft', ChevronLeft, '뒤로'], ['ChevronRight', ChevronRight, '다음 화면'],
  ['ArrowRight', ArrowRight, '계속'], ['Search', Search, '찾기'], ['Bell', Bell, '알림'], ['Settings', Settings, '설정'], ['MoreHorizontal', MoreHorizontal, '더 보기'], ['Share', Share, '공유'],
];

const copy = (name: string) => {
  const code = `<Icon icon={${name}} />`;
  void copyText(code).then((ok) => (ok ? toast.success(`${code} 복사했어요`, { id: 'icon-copy' }) : toast(code, { id: 'icon-copy' })));
};

function Tile({ name, icon, note, size }: { name: string; icon: LucideIcon; note?: string; size: IconPx }) {
  return (
    <button
      type="button"
      onClick={() => copy(name)}
      title={name}
      className="pressable flex min-h-24 min-w-0 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-border bg-surface p-3 text-text hover:bg-surface-2 outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus"
    >
      <Icon icon={icon} size={size} />
      <span className="w-full truncate text-center font-mono text-[11px] text-text-muted">{name}</span>
      {note && <span className="w-full truncate text-center text-[11px] text-text-subtle">{note}</span>}
    </button>
  );
}

const LIMIT = 240;
const SIZES = [16, 20, 24] as const;
type IconPx = (typeof SIZES)[number];
const sizeName = (s: IconPx) => (s === 16 ? 'sm' : s === 20 ? 'md' : 'lg');

function AllIcons({ size }: { size: IconPx }) {
  const [all, setAll] = useState<[string, LucideIcon][] | null>(null);
  const [q, setQ] = useState('');
  const query = useDeferredValue(q.trim().toLowerCase());
  useEffect(() => {
    let live = true;
    // 전체 목록은 이 페이지에서만 따로 받는다 (다른 페이지 번들에는 쓰는 아이콘만)
    void import('lucide-react/icons/index').then((mod: unknown) => {
      if (live) setAll(Object.entries(mod as Record<string, LucideIcon>).filter(([n]) => /^[A-Z]/.test(n)));
    });
    return () => {
      live = false;
    };
  }, []);
  const found = useMemo(() => (all ?? []).filter(([n]) => !query || n.toLowerCase().includes(query.replace(/[\s-]/g, ''))), [all, query]);
  return (
    <div>
      <TextField variant="search" label="아이콘 찾기" hideLabel placeholder="영어 이름으로 찾기 (heart, arrow …)" value={q} onValueChange={setQ} reserveHelp={false} className="max-w-sm" />
      <p className="mt-3 text-[13px] text-text-subtle" aria-live="polite">
        {all ? `${found.length}개${found.length > LIMIT ? ` 중 앞 ${LIMIT}개` : ''}` : '불러오는 중…'}
      </p>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">
        {found.slice(0, LIMIT).map(([name, icon]) => (
          <Tile key={name} name={name} icon={icon} size={size} />
        ))}
      </div>
    </div>
  );
}

export default function IconsPage() {
  const [size, setSize] = useState<IconPx>(24);
  return (
    <>
      <PageHeader meta={meta} importLine="import { Icon } from '@tenseigo/ui/icons/Icon';  import { Heart } from 'lucide-react';" />

      <Section title="크기" description="icon.size.sm 16 · md 20 (기본) · lg 24. 선 굵기는 크기와 상관없이 icon.stroke 1.75.">
        <div className="flex flex-wrap items-end gap-8 rounded-xl border border-border bg-surface p-6">
          {SIZES.map((s) => (
            <div key={s} className="flex flex-col items-center gap-2 p-3">
              <span className="flex items-end gap-2">
                <Icon icon={Heart} size={s} />
                <Icon icon={Play} size={s} />
                <Icon icon={Snail} size={s} />
              </span>
              <span className="font-mono text-[12px]">{sizeName(s)} · {s}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <SegmentedControl
            label="아래 갤러리 아이콘 크기"
            value={String(size)}
            onValueChange={(v) => setSize(Number(v) as IconPx)}
            options={SIZES.map((s) => ({ value: String(s), label: `${sizeName(s)} · ${s}` }))}
          />
          <span className="text-[13px] text-text-subtle">고르면 아래 갤러리 크기가 바뀝니다.</span>
        </div>
      </Section>

      <Section title="Tenseigo 에서 쓰는 아이콘" description="같은 뜻에는 늘 같은 아이콘을 씁니다. 누르면 코드를 복사합니다.">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
          {CORE.map(([name, icon, note]) => (
            <Tile key={name} name={name} icon={icon} note={note} size={size} />
          ))}
        </div>
      </Section>

      <Section title="전체 lucide" description="새 아이콘이 필요하면 여기서 고릅니다. lucide 에 없으면 web/ui/src/icons 에 같은 격자(24 · 선 1.75)로 자체 아이콘을 만듭니다.">
        <AllIcons size={size} />
      </Section>

      <Section title="쓰는 법">
        <CodeTabs
          items={[
            { id: 'web', label: '웹 (React · Tailwind)', lang: 'tsx', code: `<Icon icon={Heart} />                 // 장식 (읽지 않음)
<Icon icon={Heart} size={16} label="좋아요" />  // 읽어 주는 그림` },
            { id: 'swift', label: 'SwiftUI', lang: 'swift', code: `// 같은 SVG 원본(lucide-react 1.63.0)에서 만든 자산 — 웹도 같은 판이면 그림이 같다
TIcon.heart                            // 장식 (읽지 않음)
TIcon.heart.size(16).label("좋아요")  // 읽어 주는 그림` },
            { id: 'kotlin', label: 'Compose', lang: 'kotlin', code: `// 같은 SVG 원본(lucide)에서 만든 자산
TIcon(icon = TIcons.Heart)                                  // 장식 (읽지 않음)
TIcon(icon = TIcons.Heart, size = 16.dp, label = "좋아요")  // 읽어 주는 그림` },
          ]}
        />
      </Section>
    </>
  );
}
