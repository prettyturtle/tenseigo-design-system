import { TextField } from '@tenseigo/ui/inputs/TextField';
import { NameSeal } from '@tenseigo/ui/stamps/NameSeal';
import contract from '@tenseigo/ui/stamps/NameSeal.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { Choice, ReplayButton, useReplay } from './StampKit.tsx';

export const meta: PageMeta = {
  title: 'NameSeal',
  category: 'stamps',
  order: 3,
  description: '이름 인감 — 사용자가 준 이름(1–4자)을 붉은 테두리 안에 새깁니다. 테두리는 손으로 그은 공용 path, 이름은 font.jp 굵은 글자로 얹어 잉크가 배듯 나타납니다.',
  status: 'beta',
};

function LiveDemo() {
  const [name, setName] = useState('さくら');
  const [shape, setShape] = useState<'round' | 'square'>('round');
  const [round, replay] = useReplay();
  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="grid size-40 place-items-center rounded-lg bg-bg">
        <NameSeal key={`${round}-${shape}`} name={name} shape={shape} size={120} />
      </div>
      <div className="flex w-full max-w-md flex-wrap items-end justify-center gap-3">
        <TextField label="새길 이름 (4자까지)" variant="ja" value={name} onValueChange={setName} reserveHelp={false} className="min-w-40 flex-1" />
        <Choice
          label="테두리"
          value={shape}
          options={[
            { value: 'round', label: '원' },
            { value: 'square', label: '네모' },
          ]}
          onChange={setShape}
        />
        <ReplayButton onClick={replay} />
      </div>
    </div>
  );
}

export default function NameSealPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { NameSeal } from '@tenseigo/ui/stamps/NameSeal';" />

      <Section title="예제">
        <Example
          description="이름을 바꾸면 도장 안 글자가 바로 바뀝니다 (다시 찍지 않음). 공백은 빼고 4자까지 — 1자 가운데, 2·3자 세로 한 줄, 4자는 오른쪽 줄부터 2×2. 한글 이름도 됩니다."
          code={{
            web: `<NameSeal name="さくら" />
<NameSeal name="山田太郎" shape="square" size={120} />

// 다시 찍기: key 를 바꾼다
<NameSeal key={round} name={name} />`,
            swift: `TNameSeal(name: "さくら")
TNameSeal(name: "山田太郎", shape: .square, size: 120)

// 다시 찍기: id 를 바꾼다
TNameSeal(name: name).id(round)`,
            kotlin: `TNameSeal(name = "さくら")
TNameSeal(name = "山田太郎", shape = TNameSealShape.Square, size = 120.dp)

// 다시 찍기: key 를 바꾼다
key(round) { TNameSeal(name = name) }`,
          }}
        >
          <LiveDemo />
        </Example>
      </Section>

      <Section title="글자 수에 따른 배치">
        <VariantGrid columns={4}>
          <Variant label="1자" note="가운데 크게">
            <NameSeal name="桜" animate={false} />
          </Variant>
          <Variant label="2자" note="세로 한 줄">
            <NameSeal name="山田" animate={false} />
          </Variant>
          <Variant label="3자" note="세로 한 줄">
            <NameSeal name="김민준" animate={false} />
          </Variant>
          <Variant label="4자 · square" note="오른쪽 줄부터 2×2">
            <NameSeal name="山田太郎" shape="square" animate={false} />
          </Variant>
        </VariantGrid>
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
