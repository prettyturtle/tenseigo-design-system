import { Button } from '@tenseigo/ui/actions/Button';
import { DescriptionList } from '@tenseigo/ui/data-display/DescriptionList';
import { Kbd } from '@tenseigo/ui/data-display/Kbd';
import { Dialog } from '@tenseigo/ui/overlays/Dialog';
import { Keyboard } from 'lucide-react';
import { useState } from 'react';
import contract from '@tenseigo/ui/data-display/Kbd.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Kbd',
  category: 'data-display',
  order: 8,
  description: '키보드 단축키 표시 (⌘ K). 하드웨어 키보드가 있는 화면에서만 보이고, 같은 일을 하는 버튼이 늘 함께 있습니다.',
  status: 'stable',
};

const SHORTCUTS: [string, string[], string][] = [
  ['빠른 실행', ['⌘', 'K'], 'Command K'],
  ['검색으로', ['/'], '슬래시'],
  ['다시 듣기', ['Space'], 'Space'],
  ['천천히 듣기', ['⇧', 'Space'], 'Shift Space'],
  ['답 고르기', ['1', '–', '4'], '1에서 4'],
];

// 단축키 모음 — 묶음마다 DescriptionList, 값 칸에 Kbd
const SHEET: { title: string; items: [string, string[], string][] }[] = [
  {
    title: '듣기',
    items: [
      ['다시 듣기', ['Space'], 'Space'],
      ['천천히 듣기', ['⇧', 'Space'], 'Shift Space'],
    ],
  },
  {
    title: '답하기',
    items: [
      ['답 고르기', ['1', '–', '4'], '1에서 4'],
      ['정답 확인', ['Enter'], 'Enter'],
    ],
  },
  {
    title: '이동',
    items: [
      ['빠른 실행', ['⌘', 'K'], 'Command K'],
      ['단축키 모음', ['?'], '물음표'],
    ],
  },
];

function ShortcutSheet() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" leadingIcon={Keyboard} onClick={() => setOpen(true)}>
        단축키 보기
      </Button>
      <Dialog open={open} onRequestClose={() => setOpen(false)} title="단축키" actions={[{ value: 'close', label: '닫기', role: 'cancel' }]}>
        <div className="flex flex-col gap-4">
          {SHEET.map((group) => (
            <section key={group.title} aria-label={group.title}>
              <h3 className="mb-1 text-caption font-semibold text-text-muted">{group.title}</h3>
              <DescriptionList density="compact" items={group.items.map(([what, keys, label]) => ({ label: what, value: <Kbd keys={keys} label={label} /> }))} />
            </section>
          ))}
        </div>
      </Dialog>
    </>
  );
}

export default function KbdPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Kbd } from '@tenseigo/ui/data-display/Kbd';" />

      <Section title="예제">
        <Example
          align="stretch"
          title="단축키 목록"
          description="기호만 있는 키 묶음은 label 로 읽는 이름을 줍니다 (⌘ → Command)."
          code={{
            web: `<Kbd keys={['⌘', 'K']} label="Command K" />`,
            swift: `TKbd(keys: ["⌘", "K"], label: "Command K")`,
            kotlin: `TKbd(keys = listOf("⌘", "K"), label = "Command K")`,
          }}
        >
          <dl className="mx-auto grid w-full max-w-sm grid-cols-[1fr_auto] gap-x-6 gap-y-3 text-[15px]">
            {SHORTCUTS.map(([what, keys, label]) => (
              <div key={what} className="contents">
                <dt className="text-text-muted">{what}</dt>
                <dd className="text-right">
                  <Kbd keys={keys} label={label} />
                </dd>
              </div>
            ))}
          </dl>
        </Example>
      </Section>

      <Section title="변형과 상태">
        <VariantGrid columns={2}>
          <Variant label="md" note="높이 24">
            <Kbd keys={['⌘', 'K']} label="Command K" />
          </Variant>
          <Variant label="sm" note="높이 20 — 입력칸 안 힌트">
            <span className="inline-flex h-9 items-center gap-2 rounded-full bg-surface-2 px-3 text-[14px] text-text-muted">
              장면 검색 <Kbd size="sm" keys="/" label="슬래시" />
            </span>
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="만들어 쓰는 예" description="새 부품 없이 Dialog 안에 DescriptionList 와 Kbd 를 조합합니다.">
        <Example
          title="단축키 모음"
          description="묶음마다 제목과 DescriptionList 를 두고 값 칸에 Kbd 를 넣습니다. 웹 화면은 보통 「?」 키로도 열고(입력칸에 글을 쓰는 중이면 열지 않음), 닫으면 포커스가 연 버튼으로 돌아갑니다. 앱은 하드웨어 키보드를 붙였을 때만 이 목록을 보입니다."
          code={{
            web: `<Button variant="secondary" leadingIcon={Keyboard} onClick={() => setOpen(true)}>단축키 보기</Button>
<Dialog open={open} onRequestClose={() => setOpen(false)} title="단축키" actions={[{ value: 'close', label: '닫기', role: 'cancel' }]}>
  {groups.map((g) => (
    <section key={g.title} aria-label={g.title}>
      <h3 className="mb-1 text-caption font-semibold text-text-muted">{g.title}</h3>
      <DescriptionList density="compact" items={g.items.map((s) => ({ label: s.what, value: <Kbd keys={s.keys} label={s.label} /> }))} />
    </section>
  ))}
</Dialog>`,
            swift: `// snippet: partial
@State private var open = false

TButton("단축키 보기", variant: .secondary, leadingIcon: TIcon.keyboard) { open = true }
  .tDialog(
    isPresented: $open,
    title: "단축키",
    actions: [TDialogAction(value: "close", label: "닫기", role: .cancel)],
    onRequestClose: { _ in open = false }
  ) {
    ForEach(groups) { g in
      Section(g.title) {
        TDescriptionList(density: .compact, items: g.items.map { s in .init(s.what, value: nil) { TKbd(keys: s.keys, label: s.label) } })
      }
    }
  }`,
            kotlin: `var open by remember { mutableStateOf(false) }

TButton(text = "단축키 보기", variant = TButtonVariant.Secondary, leadingIcon = TIcons.Keyboard, onPress = { open = true })
TDialog(
  open = open,
  title = "단축키",
  actions = listOf(TDialogAction(value = "close", label = "닫기", role = TDialogActionRole.Cancel)),
  onRequestClose = { open = false },
) {
  groups.forEach { g ->
    Text(g.title, style = Tenseigo.type.caption, color = Tenseigo.colors.textMuted)
    TDescriptionList(density = TDescriptionDensity.Compact, items = g.items.map { s -> DescriptionItem(s.what, value = { TKbd(keys = s.keys, label = s.label) }) })
  }
}`,
          }}
        >
          <ShortcutSheet />
        </Example>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/data-display/Kbd.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
