import { Button } from '@tenseigo/ui/actions/Button';
import { CommandPalette, useModKey, type Command } from '@tenseigo/ui/backoffice/CommandPalette';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { AudioLines, ChartColumn, ClipboardCheck, Clapperboard, FilePlus2, Search, Send, Settings, Users } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';
import { scenes } from './demo.ts';

export const meta: PageMeta = {
  title: 'CommandPalette',
  category: 'backoffice',
  order: 13,
  description: '빠른 실행 — ⌘K(Ctrl+K)로 열어 흐린 검색으로 화면 이동·장면 열기·작업 실행을 선택합니다. 키보드만으로 끝까지 쓸 수 있습니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'open · onOpenChange', type: 'boolean · (open) => void', required: true, description: '열림은 부모가 가진다' },
  { name: 'commands', type: 'Command[]', required: true, description: '{ id, label, group?, keywords?, hint?, icon?, shortcut?, onSelect }' },
  { name: 'placeholder', type: 'string', default: '화면 언어의 기본 문구', description: '검색칸 안내 글 (한국어 「명령이나 화면 이름을 입력하세요」, 일본어 「コマンドや画面名を入力」)' },
  { name: 'hotkey', type: 'boolean', default: 'true', description: '맥은 ⌘K, 그 밖은 Ctrl+K 로 열고 닫기(맥의 Ctrl+K 는 입력칸의 줄 끝 지우기라 가로채지 않음). 다른 대화상자가 떠 있으면 열지 않는다. 한 화면에 하나만 켠다' },
  { name: 'label', type: 'string', default: "'빠른 실행'", description: '대화상자 이름 (일본어 화면은 「クイック実行」)' },
  { name: 'onQueryChange', type: '(query) => void', description: '검색어가 바뀔 때마다(열 때는 빈 글로) 알린다. 서버에서 찾은 결과를 commands 에 더할 때 쓴다 — 받은 결과도 흐린 검색을 한 번 더 거치므로 맞은 칸을 label 이나 keywords 에 넣는다' },
  { name: 'busy', type: 'boolean', default: 'false', description: '결과를 찾는 중. 맞는 결과가 없을 때 「결과 없음」 대신 「불러오는 중」을 보인다' },
];

/** 서버 찾기 흉내 — 검색어가 오면 잠깐 뒤 장면을 돌려준다 */
function ServerDemo() {
  const [open, setOpen] = useState(false);
  const [found, setFound] = useState<Command[]>([]);
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const onQueryChange = (q: string) => {
    clearTimeout(timer.current);
    const t = q.trim();
    if (!t) return void (setFound([]), setBusy(false));
    setBusy(true);
    timer.current = setTimeout(() => {
      setFound(scenes.filter((s) => `${s.id} ${s.ja} ${s.ko}`.includes(t)).slice(0, 8).map((s) => ({ id: s.id, group: '장면', label: s.ja, hint: s.ko, icon: Clapperboard, keywords: [s.id, s.ko], onSelect: () => toast(`${s.id} 열기`) })));
      setBusy(false);
    }, 400);
  };
  const nav: Command[] = [{ id: 'nav-scenes', group: '이동', label: '장면 목록', icon: Clapperboard, onSelect: () => toast('장면 목록으로 이동') }];
  return (
    <div className="flex justify-center">
      <Button variant="secondary" leadingIcon={Search} onClick={() => setOpen(true)}>
        장면 찾기
      </Button>
      <CommandPalette open={open} onOpenChange={setOpen} commands={[...nav, ...found]} onQueryChange={onQueryChange} busy={busy} hotkey={false} label="찾기" placeholder="장면 제목이나 ID" />
    </div>
  );
}

function Demo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState('—');
  const mod = useModKey();
  const commands = useMemo<Command[]>(() => {
    const go = (label: string) => () => {
      setLast(label);
      toast(`${label}`);
    };
    return [
      { id: 'nav-dash', group: '이동', label: '대시보드', icon: ChartColumn, keywords: ['dashboard', '통계'], onSelect: go('대시보드로 이동') },
      { id: 'nav-scenes', group: '이동', label: '장면 목록', icon: Clapperboard, keywords: ['scenes'], shortcut: ['G', 'S'], onSelect: go('장면 목록으로 이동') },
      { id: 'nav-review', group: '이동', label: '검수 대기열', icon: ClipboardCheck, keywords: ['review', '검수'], hint: '17개', onSelect: go('검수 대기열로 이동') },
      { id: 'nav-users', group: '이동', label: '사용자', icon: Users, keywords: ['users'], onSelect: go('사용자로 이동') },
      { id: 'nav-settings', group: '이동', label: '설정', icon: Settings, keywords: ['settings'], onSelect: go('설정으로 이동') },
      { id: 'act-new', group: '작업', label: '새 장면 만들기', icon: FilePlus2, keywords: ['new', 'create'], shortcut: [mod, 'N'], onSelect: go('새 장면 만들기') },
      { id: 'act-publish', group: '작업', label: '검수 끝난 장면 배포하기', icon: Send, keywords: ['publish', 'deploy'], onSelect: go('배포하기') },
      { id: 'act-audio', group: '작업', label: '실패한 음성 모두 다시 생성', icon: AudioLines, keywords: ['tts', 'qwen', 'regenerate'], hint: '3개', onSelect: go('음성 다시 생성') },
      ...scenes.slice(0, 12).map((s) => ({ id: s.id, group: '장면', label: `${s.id} ${s.ja}`, hint: s.ko, icon: Search, keywords: [s.ko], onSelect: go(`${s.id} 열기`) })),
    ];
  }, [mod]);
  return (
    <div className="flex flex-col items-center gap-3">
      <Button variant="secondary" leadingIcon={Search} onClick={() => setOpen(true)}>
        빠른 실행 열기 <kbd className="ml-1 font-mono text-caption text-text-subtle">{mod} K</kbd>
      </Button>
      <p className="w-72 truncate text-center text-caption text-text-muted">마지막 실행: {last}</p>
      <CommandPalette open={open} onOpenChange={setOpen} commands={commands} />
    </div>
  );
}

export default function CommandPalettePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { CommandPalette } from '@tenseigo/ui/backoffice/CommandPalette';" />
      <AdminNote />
      <Section title="예제">
        <Example
          description="버튼을 누르거나 ⌘K(윈도는 Ctrl+K)를 누르세요. 「장목」, 「배포」, 「放課後」, 「tts」를 입력해 보세요 — 글자가 순서대로만 있으면 찾고, 붙어 있거나 낱말 첫 글자에서 맞을수록 위로 옵니다."
          code={`const [open, setOpen] = useState(false);
<CommandPalette
  open={open}
  onOpenChange={setOpen}
  commands={[
    { id: 'nav-scenes', group: '이동', label: '장면 목록', icon: Clapperboard, keywords: ['scenes'], onSelect: () => navigate('/scenes') },
    { id: 'act-publish', group: '작업', label: '검수 끝난 장면 배포하기', icon: Send, keywords: ['publish'], onSelect: publish },
    …
  ]}
/>`}
        >
          <Demo />
        </Example>
      </Section>
      <Section title="서버에서 찾기">
        <Example
          description="찾을 것이 많으면 onQueryChange 로 검색어를 받아 서버에서 찾고, 받은 결과를 commands 에 더합니다. 찾는 동안 busy 를 켜면 「불러오는 중」이 보입니다. 이 예시는 0.4초 뒤 장면을 돌려줍니다. 「放課後」를 입력해 보세요."
          code={`const [found, setFound] = useState<Command[]>([]);
const [busy, setBusy] = useState(false);
<CommandPalette
  open={open}
  onOpenChange={setOpen}
  commands={[...nav, ...found]}
  busy={busy}
  onQueryChange={(q) => {
    setBusy(true);
    search(q).then((hits) => {
      setFound(hits.map((h) => ({ id: h.id, group: '장면', label: h.title, keywords: [h.id], onSelect: () => router.push(h.href) })));
      setBusy(false);
    });
  }}
/>`}
        >
          <ServerDemo />
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '맥은 ⌘K, 윈도·리눅스는 Ctrl+K 로 열고 닫습니다(맥의 Ctrl+K 는 입력칸의 「줄 끝까지 지우기」라 가로채지 않음). 일본어 입력 변환 중이거나 다른 대화상자가 떠 있으면 열지 않습니다. 열리면 검색칸에 포커스, 닫히면 연 자리로 포커스가 돌아갑니다(누른 버튼에 포커스를 주지 않는 Safari 에서도 그 버튼으로).',
            '검색칸은 combobox, 결과는 listbox 이고 aria-activedescendant 로 선택한 항목을 알립니다. ↑↓ · Home · End 로 선택하고 Enter 로 실행, Esc 나 바깥 누름으로 닫습니다. 검색칸에서 끌어 고르다 바깥에서 손을 떼는 것은 바깥 누름이 아닙니다. 창 안으로 옮겨 온 토스트를 눌러도 닫히지 않습니다.',
            '일본어 입력기 변환 중의 Enter · 화살표는 팔레트가 가로채지 않습니다 (변환 확정용).',
            '네이티브 <dialog> 모달이라 뒤 화면은 inert 이고 포커스가 안에 갇힙니다. 결과 칸은 높이가 고정이라 검색어를 바꿔도 창이 들썩이지 않습니다.',
          ]}
        />
      </Section>
    </>
  );
}
