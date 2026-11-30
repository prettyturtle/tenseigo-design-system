import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { Avatar } from '@tenseigo/ui/data-display/Avatar';
import { Card } from '@tenseigo/ui/data-display/Card';
import { ContextMenu } from '@tenseigo/ui/overlays/ContextMenu';
import { Menu, type MenuEntry } from '@tenseigo/ui/overlays/Menu';
import contract from '@tenseigo/ui/overlays/ContextMenu.contract.json';
import { BookmarkPlus, Ellipsis, Flag, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'ContextMenu',
  category: 'overlays',
  order: 4.5,
  description: '오른쪽 클릭·길게 누르기·Shift+F10 으로 그 자리에 여는 Menu 입니다. 지름길일 뿐이라 같은 행동을 늘 보이는 「더 보기」 버튼으로도 할 수 있어야 합니다.',
  status: 'beta',
};

const ITEMS: MenuEntry[] = [
  { value: 'replay', label: '다시 듣기', icon: Volume2 },
  { value: 'save', label: '단어장에 넣기', icon: BookmarkPlus },
  'separator',
  { value: 'report', label: '문제 신고', icon: Flag },
];
const LABELS: Record<string, string> = { replay: '다시 듣기', save: '단어장에 넣기', report: '문제 신고' };
const LINES = [
  { id: 'a', who: '다이치 선배', ja: 'お疲れさまです', ko: '수고하셨습니다' },
  { id: 'b', who: '다나카 선생님', ja: 'また明日', ko: '내일 또 봐요' },
];

function LinesDemo() {
  const [last, setLast] = useState('—');
  return (
    <div className="flex w-full max-w-100 flex-col gap-3">
      {LINES.map((line) => (
        <ContextMenu key={line.id} label={`${line.who} 대사 메뉴`} items={ITEMS} onSelect={(v) => setLast(`${line.ja} — ${LABELS[v]}`)}>
          {(p) => (
            // 대상은 포커스를 받아야 Shift+F10 으로도 열린다
            <div {...p} tabIndex={0} className="rounded-lg outline-offset-2 select-none focus-visible:outline-2 focus-visible:outline-focus">
              <Card
                leading={<Avatar name={line.who} size="sm" decorative />}
                title={line.ja}
                description={`${line.who} · ${line.ko}`}
                trailing={
                  // 같은 행동을 늘 보이는 버튼으로도 — 오른쪽 클릭·길게 누르기는 알아채기 어렵다
                  <Menu label={`${line.who} 대사 메뉴`} items={ITEMS} onSelect={(v) => setLast(`${line.ja} — ${LABELS[v]}`)} trigger={(t) => <IconButton {...t} label="더 보기" icon={Ellipsis} size="sm" />} />
                }
              />
            </div>
          )}
        </ContextMenu>
      ))}
      <p aria-live="polite" className="text-center text-caption text-text-muted">
        고른 항목: {last}
      </p>
    </div>
  );
}

export default function ContextMenuPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { ContextMenu } from '@tenseigo/ui/overlays/ContextMenu';" />

      <Section title="예제">
        <Example
          description="카드를 오른쪽 클릭하거나, 터치에서는 0.5초 길게 누르거나, 카드에 포커스를 두고 Shift+F10(메뉴 키)을 누르면 그 자리에 메뉴가 열립니다. 항목·키보드는 Menu 와 같고, 고르거나 Esc 로 닫으면 포커스는 카드로 돌아갑니다. 같은 행동은 오른쪽 「더 보기」 버튼으로도 합니다."
          code={{
            web: `<ContextMenu label="대사 메뉴" items={items} onSelect={(value) => …}>
  {(p) => (
    <div {...p} tabIndex={0}>
      <Card title="お疲れさまです" description="다이치 선배 · 수고하셨습니다"
        trailing={<Menu label="대사 메뉴" items={items} onSelect={…}
          trigger={(t) => <IconButton {...t} label="더 보기" icon={Ellipsis} size="sm" />} />} />
    </div>
  )}
</ContextMenu>`,
            swift: `TCard(title: "お疲れさまです", description: "다이치 선배 · 수고하셨습니다") {
  TMenu(label: "대사 메뉴", items: items, onSelect: { … }) { toggle in TIconButton(label: "더 보기", icon: TIcon.ellipsis, size: .sm) { toggle() } }
}
.tContextMenu(label: "대사 메뉴", items: items, onSelect: { value in … })   // 길게 누르기 · iPad 오른쪽 클릭`,
            kotlin: `TContextMenu(label = "대사 메뉴", items = items, onSelect = { value -> … }) {
  TCard(title = "お疲れさまです", description = "다이치 선배 · 수고하셨습니다",
    trailing = { TMenu(label = "대사 메뉴", items = items, onSelect = { … },
      trigger = { toggle -> TIconButton(label = "더 보기", icon = TIcons.Ellipsis, size = TIconButtonSize.Sm, onPress = toggle) }) })
}`,
          }}
        >
          <LinesDemo />
        </Example>
      </Section>

      <Section title="접근성">
        <ul className="list-disc space-y-1 pl-5 text-label text-text-muted">
          <li>대상에는 aria-keyshortcuts=&quot;Shift+F10&quot; 이 붙습니다. 대상이 포커스를 받아야(tabIndex 0 이나 버튼·링크) 키보드로 열 수 있습니다.</li>
          <li>메뉴는 Menu 와 같은 menu · menuitem 이고, ↑ ↓ · Home · End · Enter 로 다룹니다. Esc · Tab 으로 닫으면 대상으로 포커스가 돌아갑니다.</li>
          <li>길게 눌러 연 손가락을 뗄 때의 누름은 대상을 누른 것으로 치지 않습니다.</li>
          <li>이 메뉴에만 있는 행동을 만들지 않습니다 — 같은 행동을 늘 보이는 버튼(Menu)으로도 엽니다.</li>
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
