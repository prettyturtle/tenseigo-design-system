import { SplitButton } from '@tenseigo/ui/actions/SplitButton';
import contract from '@tenseigo/ui/actions/SplitButton.contract.json';
import type { MenuEntry } from '@tenseigo/ui/overlays/Menu';
import { Copy, FileClock, Send } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'SplitButton',
  category: 'actions',
  order: 21,
  description: '주요 버튼과 붙은 화살표 버튼(「저장 ▾」). 주요 버튼은 늘 하는 일을 바로 하고, 화살표를 누르면 다른 동작 메뉴가 열립니다. 종류와 크기는 Button 과 같습니다.',
  status: 'beta',
};

const ITEMS: MenuEntry[] = [
  { value: 'draft', label: '초안으로 저장', icon: FileClock },
  { value: 'copy', label: '복사본으로 저장', icon: Copy },
  'separator',
  { value: 'review', label: '저장하고 원어민 검수 요청', icon: Send },
];
const LABELS: Record<string, string> = { save: '저장', draft: '초안으로 저장', copy: '복사본으로 저장', review: '저장하고 원어민 검수 요청' };

function SaveDemo() {
  const [last, setLast] = useState('—');
  return (
    <div className="flex flex-col items-center gap-3">
      <SplitButton menuLabel="저장 방법" items={ITEMS} onSelect={(v) => setLast(LABELS[v] ?? v)} onClick={() => setLast(LABELS.save!)}>
        저장
      </SplitButton>
      <p aria-live="polite" className="text-caption text-text-muted">
        누른 동작: {last}
      </p>
    </div>
  );
}

export default function SplitButtonPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { SplitButton } from '@tenseigo/ui/actions/SplitButton';" />

      <Section title="예제">
        <Example
          description="주요 버튼은 바로 저장하고, 화살표는 다른 저장 방법을 엽니다. 화살표만 있는 버튼이라 menuLabel 로 읽어 주는 이름을 줍니다(기본 「더 보기」)."
          code={{
            web: `<SplitButton menuLabel="저장 방법" items={items} onSelect={saveAs} onClick={save}>
  저장
</SplitButton>`,
            swift: `TSplitButton("저장", menuLabel: "저장 방법", items: items, onSelect: saveAs, action: save)`,
            kotlin: `TSplitButton(text = "저장", menuLabel = "저장 방법", items = items, onSelect = saveAs, onPress = save)`,
          }}
        >
          <SaveDemo />
        </Example>
      </Section>

      <Section title="종류 · 크기 · 상태">
        <VariantGrid columns={3}>
          <Variant label="primary" note="기본 — 1pt 틈으로 나눔">
            <SplitButton items={ITEMS} onSelect={() => {}}>
              저장
            </SplitButton>
          </Variant>
          <Variant label="secondary" note="테두리를 한 줄로 겹침">
            <SplitButton variant="secondary" items={ITEMS} onSelect={() => {}}>
              저장
            </SplitButton>
          </Variant>
          <Variant label="danger">
            <SplitButton variant="danger" items={[{ value: 'all', label: '모두 삭제', danger: true }]} onSelect={() => {}}>
              삭제
            </SplitButton>
          </Variant>
          <Variant label="sm · lg">
            <SplitButton size="sm" items={ITEMS} onSelect={() => {}}>
              저장
            </SplitButton>
            <SplitButton size="lg" items={ITEMS} onSelect={() => {}}>
              저장
            </SplitButton>
          </Variant>
          <Variant label="loading" note="화살표도 막힘">
            <SplitButton loading items={ITEMS} onSelect={() => {}}>
              저장
            </SplitButton>
          </Variant>
          <Variant label="disabled">
            <SplitButton disabled items={ITEMS} onSelect={() => {}}>
              저장
            </SplitButton>
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '두 버튼은 한 묶음(role=group)이고 Tab 으로 주요 → 화살표 순서로 옮겨 갑니다.',
            '화살표 버튼은 aria-haspopup="menu" · aria-expanded 를 갖고, 메뉴 안에서는 ↑↓ · Home · End 로 옮기고 Enter 로 고르며 Esc 로 닫습니다(Menu 와 같음). 고르면 포커스가 화살표로 돌아옵니다.',
            '화살표만 있는 버튼이라 menuLabel 을 「저장 방법」처럼 구체적으로 주는 것을 권합니다.',
          ]}
        />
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
