import { Button } from '@tenseigo/ui/actions/Button';
import { ActionSheet } from '@tenseigo/ui/overlays/ActionSheet';
import type { MenuEntry } from '@tenseigo/ui/overlays/Menu';
import contract from '@tenseigo/ui/overlays/ActionSheet.contract.json';
import { BookmarkPlus, Flag, Share2, Trash2, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'ActionSheet',
  category: 'overlays',
  order: 2.5,
  description: '아래에서 올라오는 행동 목록. 아이콘과 이름(한 줄 설명)을 늘어놓고 맨 아래에 떨어진 「취소」를 둡니다. 되돌리기 어려운 행동은 빨간 글자입니다.',
  status: 'beta',
};

const ACTIONS: MenuEntry[] = [
  { value: 'replay', label: '다시 듣기', icon: Volume2 },
  { value: 'save', label: '단어장에 넣기', icon: BookmarkPlus, description: '복습 목록에서 다시 볼 수 있어요' },
  { value: 'share', label: '공유', icon: Share2 },
  { value: 'report', label: '문제 신고', icon: Flag },
  'separator',
  { value: 'delete', label: '이 기록 삭제', icon: Trash2, danger: true },
];
const LABELS: Record<string, string> = { replay: '다시 듣기', save: '단어장에 넣기', share: '공유', report: '문제 신고', delete: '이 기록 삭제' };

function BasicDemo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState('—');
  return (
    <div className="flex flex-col items-center gap-3">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        학습 기록 메뉴
      </Button>
      <p aria-live="polite" className="text-caption text-text-muted">
        고른 행동: {last}
      </p>
      <ActionSheet
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) setLast((l) => (l === '—' ? '취소' : l));
        }}
        label="학습 기록 메뉴"
        title="お疲れさまです"
        description="오늘 3번째로 들은 대사"
        actions={ACTIONS}
        onSelect={(v) => setLast(LABELS[v] ?? v)}
      />
    </div>
  );
}

const PHOTO_LABELS: Record<string, string> = { album: '앨범에서 선택', camera: '사진 찍기', remove: '사진 삭제' };

function PhoneDemo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState('—');
  return (
    <div className="relative mx-auto h-120 w-full max-w-90 overflow-hidden rounded-xl bg-bg shadow-[inset_0_0_0_1px_var(--color-border)]">
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-caption text-text-muted">휴대폰 틀 안에 띄운 행동 목록 (contained)</p>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          사진 바꾸기
        </Button>
        <p aria-live="polite" className="text-caption text-text-muted">
          고른 행동: {last}
        </p>
      </div>
      <ActionSheet
        contained
        open={open}
        onOpenChange={setOpen}
        label="프로필 사진"
        actions={[
          { value: 'album', label: '앨범에서 선택' },
          { value: 'camera', label: '사진 찍기' },
          'separator',
          { value: 'remove', label: '사진 삭제', danger: true },
        ]}
        onSelect={(v) => setLast(PHOTO_LABELS[v] ?? v)}
      />
    </div>
  );
}

export default function ActionSheetPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { ActionSheet } from '@tenseigo/ui/overlays/ActionSheet';" />

      <Section title="예제">
        <Example
          description="Sheet 위에 Menu 와 같은 줄을 늘어놓습니다. 열리면 첫 행동에 포커스가 가고, ↑ ↓ 로 옮겨 Enter 로 고릅니다. 고르거나 「취소」·바깥 누름·끌어내림·Esc 로 닫히면 포커스는 연 버튼으로 돌아갑니다. 앱은 아이패드처럼 넓은 화면에서 여는 버튼 옆 팝오버로 뜨고 「취소」 줄이 없습니다(바깥을 누르면 취소) — 그래서 앱에서는 여는 버튼에 답니다."
          code={{
            web: `<ActionSheet
  open={open}
  onOpenChange={setOpen}
  label="학습 기록 메뉴"
  title="お疲れさまです"
  actions={[
    { value: 'replay', label: '다시 듣기', icon: Volume2 },
    { value: 'save', label: '단어장에 넣기', icon: BookmarkPlus, description: '복습 목록에서 다시 볼 수 있어요' },
    'separator',
    { value: 'delete', label: '이 기록 삭제', icon: Trash2, danger: true },
  ]}
  onSelect={(value) => …}
/>`,
            swift: `TIconButton("학습 기록 메뉴", icon: .ellipsis) { open = true }
  .tActionSheet(
  isPresented: $open,
  label: "학습 기록 메뉴",
  title: "お疲れさまです",
  actions: [
    .item(value: "replay", label: "다시 듣기", icon: TIcon.volume2),
    .item(value: "save", label: "단어장에 넣기", icon: TIcon.bookmarkPlus, description: "복습 목록에서 다시 볼 수 있어요"),
    .separator,
    .item(value: "delete", label: "이 기록 삭제", icon: TIcon.trash2, danger: true),
  ],
  onSelect: { value in … }
)`,
            kotlin: `TActionSheet(
  open = open,
  onOpenChange = { open = it },
  label = "학습 기록 메뉴",
  title = "お疲れさまです",
  actions = listOf(
    TMenuEntry.Item(value = "replay", label = "다시 듣기", icon = TIcons.Volume2),
    TMenuEntry.Item(value = "save", label = "단어장에 넣기", icon = TIcons.BookmarkPlus, description = "복습 목록에서 다시 볼 수 있어요"),
    TMenuEntry.Separator,
    TMenuEntry.Item(value = "delete", label = "이 기록 삭제", icon = TIcons.Trash2, danger = true),
  ),
  onSelect = { value -> … },
)`,
          }}
        >
          <BasicDemo />
        </Example>

        <Example
          title="틀 안에 띄우기"
          description="contained 는 가장 가까운 relative 부모 안에 띄웁니다 (휴대폰 틀 미리보기). 제목 없이 label 만 주면 시트의 읽어 주는 이름이 됩니다."
          code={{
            web: `<div className="relative …">
  <ActionSheet contained open={open} onOpenChange={setOpen} label="프로필 사진"
    actions={[{ value: 'album', label: '앨범에서 선택' }, { value: 'camera', label: '사진 찍기' }, 'separator',
      { value: 'remove', label: '사진 삭제', danger: true }]}
    onSelect={…} />
</div>`,
            swift: `ZStack { … }
  .tActionSheet(isPresented: $open, contained: true, label: "프로필 사진", actions: photoActions, onSelect: { … })`,
            kotlin: `Box {
  …
  TActionSheet(contained = true, open = open, onOpenChange = { open = it }, label = "프로필 사진", actions = photoActions, onSelect = { … })
}`,
          }}
        >
          <PhoneDemo />
        </Example>
      </Section>

      <Section title="접근성">
        <ul className="list-disc space-y-1 pl-5 text-label text-text-muted">
          <li>시트는 dialog(모달), 행동 목록은 menu 와 menuitem 입니다. Tab 은 목록과 「취소」 사이만 돕니다.</li>
          <li>한 줄 설명은 이름과 따로 읽힙니다 — 이름은 aria-labelledby, 설명은 aria-describedby 입니다.</li>
          <li>위험한 행동은 빨간 글자만으로 알리지 않고 이름에 동작을 씁니다 (「이 기록 삭제」).</li>
          <li>휴대폰에서 Menu 를 presentation=&quot;auto&quot; 로 열면 이 모양이 됩니다.</li>
        </ul>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
