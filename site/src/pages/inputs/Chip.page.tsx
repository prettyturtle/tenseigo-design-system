import { Chip } from '@tenseigo/ui/inputs/Chip';
import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { Popover } from '@tenseigo/ui/overlays/Popover';
import { SmilePlus } from 'lucide-react';
import contract from '@tenseigo/ui/inputs/Chip.contract.json';
import { Headphones } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Chip',
  category: 'inputs',
  order: 13,
  description: '선택 칩과 필터 칩. 골라도 바깥 너비가 그대로라 줄지어 놓인 이웃 칩이 밀리지 않습니다.',
  status: 'stable',
};

const FILTERS = [
  { id: 'all', label: '전체', count: 48 },
  { id: 'pub', label: '게시됨', count: 31 },
  { id: 'rev', label: '검수중', count: 9 },
  { id: 'draft', label: '초안', count: 8 },
];

const REPLIES = ['はい、そうです', 'まだです', 'もう一度お願いします'];

function ActionDemo() {
  const [last, setLast] = useState('—');
  return (
    <div className="flex flex-col items-center gap-3">
      <div role="group" aria-label="답변 예시" className="flex flex-wrap justify-center gap-2">
        {REPLIES.map((r) => (
          <Chip key={r} toggle={false} lang="ja" onClick={() => setLast(r)}>
            {r}
          </Chip>
        ))}
      </div>
      <p aria-live="polite" className="text-caption text-text-muted">
        보낸 말: <span lang="ja">{last}</span>
      </p>
    </div>
  );
}

function FilterDemo() {
  const [f, setF] = useState('all');
  return (
    <div role="group" aria-label="상태 필터" className="flex flex-wrap justify-center gap-2">
      {FILTERS.map((x) => (
        <Chip key={x.id} variant="filter" count={x.count} selected={f === x.id} onSelectedChange={() => setF(x.id)}>
          {x.label}
        </Chip>
      ))}
    </div>
  );
}

const EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🎉'];

/** #49 이모지 반응 — 반응마다 수가 붙은 Chip 토글, 새 반응은 Popover 에서 고른다 */
function ReactionsDemo() {
  const [counts, setCounts] = useState<Record<string, number>>({ '👍': 12, '😂': 3 });
  const [mine, setMine] = useState<string[]>([]);
  const toggle = (e: string, on: boolean) => {
    setMine((m) => (on ? [...m, e] : m.filter((x) => x !== e)));
    setCounts((c) => {
      const n = (c[e] ?? 0) + (on ? 1 : -1);
      const next = { ...c, [e]: n };
      if (n <= 0) delete next[e];
      return next;
    });
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      {Object.entries(counts).map(([e, n]) => (
        <Chip key={e} size="sm" selected={mine.includes(e)} onSelectedChange={(on) => toggle(e, on)} count={n} aria-label={`${e} 반응 ${n}개`}>
          {e}
        </Chip>
      ))}
      <Popover
        label="반응 추가"
        trigger={(p) => <IconButton {...p} label="반응 추가" icon={SmilePlus} size="sm" variant="ghost" />}
      >
        {(close) => (
          <div className="flex gap-1">
            {EMOJIS.map((e) => (
              <IconButton
                key={e}
                label={`${e} 반응`}
                variant="ghost"
                onClick={() => {
                  if (!mine.includes(e)) toggle(e, true);
                  close();
                }}
              >
                <span aria-hidden className="text-title">
                  {e}
                </span>
              </IconButton>
            ))}
          </div>
        )}
      </Popover>
    </div>
  );
}

export default function ChipPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Chip } from '@tenseigo/ui/inputs/Chip';" />
      <Section title="예제">
        <Example
          title="선택 칩 — 여러 개 고르기"
          code={{
            web: `<div role="group" aria-label="관심 주제">
  <Chip defaultSelected>부활동</Chip>
  <Chip>존댓말</Chip>
  <Chip icon={Headphones}>듣기</Chip>
  <Chip><span className="jp">花見</span></Chip>
</div>`,
            swift: `HStack {
  TChip("부활동", defaultSelected: true)
  TChip("존댓말")
  TChip("듣기", icon: TIcon.headphones)
  TChip("花見")
}
.accessibilityElement(children: .contain)
.accessibilityLabel("관심 주제")`,
            kotlin: `Row(Modifier.semantics { contentDescription = "관심 주제" }) {
  TChip(text = "부활동", defaultSelected = true)
  TChip(text = "존댓말")
  TChip(text = "듣기", icon = TIcons.Headphones)
  TChip(text = "花見")
}`,
          }}
        >
          <div role="group" aria-label="관심 주제" className="flex flex-wrap justify-center gap-2">
            <Chip defaultSelected>부활동</Chip>
            <Chip>존댓말</Chip>
            <Chip>반말</Chip>
            <Chip icon={Headphones}>듣기</Chip>
            <Chip>
              <span className="jp">花見</span>
            </Chip>
          </div>
        </Example>
        <Example
          title="필터 칩 — 하나 고르기"
          code={{
            web: `<Chip variant="filter" count={31} selected={f === 'pub'} onSelectedChange={() => setF('pub')}>게시됨</Chip>`,
            swift: `TChip("게시됨", variant: .filter, selected: Binding(get: { f == "pub" }, set: { _ in f = "pub" }), count: 31)`,
            kotlin: `TChip(text = "게시됨", variant = TChipVariant.Filter, selected = f == "pub", onSelectedChange = { f = "pub" }, count = 31)`,
          }}
        >
          <FilterDemo />
        </Example>
        <Example
          title='작은 칩 — size="sm"'
          description="높이 28 · 글자 caption 입니다. 표 위 필터 막대(FilterBar)처럼 촘촘한 곳에 씁니다. 체크 자리와 글자 옮김은 같은 여백 셈을 따라가서 골라도 너비가 그대로입니다. 개수는 자리 구분을 넣은 글자로 넘겨도 됩니다."
          code={{
            web: `<Chip variant="filter" size="sm" count={formatNumber(1234, { locale: 'ko-KR' })} selected>전체</Chip>`,
            swift: `TChip("전체", variant: .filter, size: .sm, selected: .constant(true), count: "1,234")`,
            kotlin: `TChip(text = "전체", variant = TChipVariant.Filter, size = TChipSize.Sm, selected = true, count = "1,234")`,
          }}
        >
          <div role="group" aria-label="상태 필터" className="flex flex-wrap justify-center gap-1.5">
            <Chip variant="filter" size="sm" count="1,234" defaultSelected>
              전체
            </Chip>
            <Chip variant="filter" size="sm" count={31}>
              게시됨
            </Chip>
            <Chip size="sm" defaultSelected>
              존댓말
            </Chip>
            <Chip size="sm">반말</Chip>
          </div>
        </Example>
        <Example
          title="행동 칩 — 누르면 바로 일하는 칩"
          description="toggle={false} 를 주면 고름 상태가 없는 평범한 버튼이 됩니다. 답변 예시처럼 누르면 바로 보내는 칩에 씁니다. aria-pressed 를 달지 않고 체크도 그리지 않으며, 모양·크기는 선택 칩과 같습니다. 넘기지 않으면 지금과 같습니다."
          code={{
            web: `<div role="group" aria-label="답변 예시">
  {replies.map((r) => (
    <Chip key={r} toggle={false} lang="ja" onClick={() => send(r)}>{r}</Chip>
  ))}
</div>`,
            swift: `HStack {
  ForEach(replies, id: \\.self) { r in
    TChip(r, toggle: false) { send(r) }   // accessibilityAddTraits(.isButton) — isSelected 없음
  }
}
.accessibilityLabel("답변 예시")`,
            kotlin: `Row(Modifier.semantics { contentDescription = "답변 예시" }) {
  replies.forEach { r -> TChip(text = r, toggle = false, onClick = { send(r) }) }   // Role.Button — selected 없음
}`,
          }}
        >
          <ActionDemo />
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={4}>
          <Variant label="choice" note="기본 · 고름">
            <Chip>존댓말</Chip>
            <Chip defaultSelected>존댓말</Chip>
          </Variant>
          <Variant label="choice + icon" note="고르면 아이콘이 체크로">
            <Chip icon={Headphones}>듣기</Chip>
            <Chip icon={Headphones} defaultSelected>
              듣기
            </Chip>
          </Variant>
          <Variant label="filter" note="채움 반전 + 개수">
            <Chip variant="filter" count={9}>
              검수중
            </Chip>
            <Chip variant="filter" count={9} defaultSelected>
              검수중
            </Chip>
          </Variant>
          <Variant label="size sm" note="28 · caption">
            <Chip variant="filter" size="sm" count={9}>
              검수중
            </Chip>
            <Chip variant="filter" size="sm" count={9} defaultSelected>
              검수중
            </Chip>
          </Variant>
          <Variant label="disabled">
            <Chip disabled>반말</Chip>
            <Chip disabled defaultSelected>
              반말
            </Chip>
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="만들어 쓰는 예" description="공유 부품만 조합한 화면 조각입니다.">
        <Example
          title="이모지 반응"
          description="반응마다 수가 붙은 Chip 토글입니다. 내가 누른 반응은 고른 칩 칠이고, 다시 누르면 뺍니다. 새 반응은 「반응 추가」 Popover 에서 고릅니다. 칩의 읽어 주는 이름은 「👍 반응 12개」처럼 수까지 담습니다."
          code={{
            web: `{reactions.map((r) => (
  <Chip key={r.emoji} size="sm" selected={r.mine} onSelectedChange={(on) => react(r.emoji, on)} count={r.count} aria-label={\`\${r.emoji} 반응 \${r.count}개\`}>
    {r.emoji}
  </Chip>
))}
<Popover label="반응 추가" trigger={(p) => <IconButton {...p} label="반응 추가" icon={SmilePlus} size="sm" variant="ghost" />}>
  {(close) => EMOJIS.map((e) => <IconButton label={\`\${e} 반응\`} onClick={() => (react(e, true), close())}>{e}</IconButton>)}
</Popover>`,
            swift: `ForEach(reactions) { r in
  TChip(r.emoji, size: .sm, selected: binding(r), count: r.count).accessibilityLabel("\\(r.emoji) 반응 \\(r.count)개")
}
TIconButton("반응 추가", icon: .smilePlus, variant: .ghost, size: .sm) { showPicker = true }
  .popover(isPresented: $showPicker) { HStack { ForEach(emojis) { e in TIconButton("\\(e) 반응", size: .sm) { react(e) } content: { Text(e) } } } }`,
            kotlin: `reactions.forEach { r ->
  TChip(r.emoji, size = ChipSize.Sm, selected = r.mine, onSelectedChange = { react(r.emoji, it) }, count = r.count,
        modifier = Modifier.semantics { contentDescription = "\${r.emoji} 반응 \${r.count}개" })
}
TPopover(trigger = { TIconButton(label = "반응 추가", icon = TIcons.SmilePlus, size = IconButtonSize.Sm, variant = IconButtonVariant.Ghost, onClick = it) }) { close ->
  Row { emojis.forEach { e -> TIconButton(label = "\$e 반응", onClick = { react(e, true); close() }) { Text(e) } } }
}`,
          }}
        >
          <ReactionsDemo />
        </Example>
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
