import { Icon } from '@tenseigo/ui/icons/Icon';
import { CheckboxGroup } from '@tenseigo/ui/inputs/CheckboxGroup';
import { Gift, Mail, ShieldCheck } from 'lucide-react';
import contract from '@tenseigo/ui/inputs/CheckboxGroup.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'CheckboxGroup',
  category: 'inputs',
  order: 2.5,
  description: '여러 개 고르기. 질문 하나 아래 체크 상자 여러 개를 두고 고른 값들을 보기 순서대로 돌려줍니다. 최소·최대 개수를 정할 수 있습니다.',
  status: 'beta',
};

const SKILLS = [
  { value: 'listen', label: '듣기', description: '대사를 듣고 고르기' },
  { value: 'speak', label: '말하기', description: '따라 말하기 · 녹음' },
  { value: 'read', label: '읽기', description: '가나를 보고 소리 고르기' },
  { value: 'write', label: '쓰기', description: '직접 써서 답하기' },
];

function SkillsDemo() {
  const [v, setV] = useState<string[]>(['listen']);
  return (
    <div className="w-full max-w-sm">
      <CheckboxGroup label="오늘 연습할 것" options={SKILLS} value={v} onValueChange={setV} max={2} />
    </div>
  );
}

const EXTRAS = [
  { value: 'wrap', label: '선물 포장', description: '받는 분께 가격이 보이지 않아요', media: <Icon icon={Gift} size={24} className="text-text-muted" />, trailing: '+2,000원' },
  { value: 'card', label: '손글씨 카드', media: <Icon icon={Mail} size={24} className="text-text-muted" />, trailing: '+1,000원' },
  { value: 'care', label: '파손 보장', description: '배송 중 깨지면 새로 보내 드려요', media: <Icon icon={ShieldCheck} size={24} className="text-text-muted" />, trailing: '+500원' },
];

function CardDemo() {
  const [v, setV] = useState<string[]>(['wrap']);
  return (
    <div className="w-full max-w-md">
      <CheckboxGroup label="추가 구성" variant="card" options={EXTRAS} value={v} onValueChange={setV} />
    </div>
  );
}

export default function CheckboxGroupPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { CheckboxGroup } from '@tenseigo/ui/inputs/CheckboxGroup';" />
      <Section title="예제">
        <Example
          description="두 개까지 고를 수 있습니다. 두 개를 고르면 나머지 상자가 꺼지고 아래에 안내가 나옵니다. 약관 동의처럼 「전체 동의」가 필요하면 Agreement 를 씁니다."
          code={{
            web: `<CheckboxGroup
  label="오늘 연습할 것"
  options={[{ value: 'listen', label: '듣기', description: '대사를 듣고 고르기' }, …]}
  value={skills}
  onValueChange={setSkills}
  max={2}
/>`,
            swift: `TCheckboxGroup(
  "오늘 연습할 것",
  options: [TCheckboxOption(value: "listen", label: "듣기", description: "대사를 듣고 고르기"), …],
  value: $skills,
  max: 2
)`,
            kotlin: `TCheckboxGroup(
  label = "오늘 연습할 것",
  options = listOf(TCheckboxOption(value = "listen", label = "듣기", description = "대사를 듣고 고르기"), …),
  value = skills,
  onValueChange = { skills = it },
  max = 2,
)`,
          }}
        >
          <SkillsDemo />
        </Example>
        <Example
          title="촘촘한 목록 (gap)"
          description="gap=&quot;sm&quot; 은 줄 사이를 space.1 만큼, gap=&quot;md&quot; 는 space.2 만큼 띄웁니다. 주지 않으면 지금처럼 띄우지 않습니다(줄마다 누르는 높이가 이미 있습니다). 백오피스의 검수 기준처럼 설명이 붙은 줄이 이어질 때 sm 을 씁니다."
          code={{
            web: `<CheckboxGroup label="검수 기준" hideLabel gap="sm" options={criteria} />`,
            swift: `TCheckboxGroup("검수 기준", options: criteria, value: $checked, spacing: .sm)`,
            kotlin: `TCheckboxGroup(label = "검수 기준", options = criteria, value = checked, onValueChange = { checked = it }, gap = TGap.Sm)`,
          }}
        >
          <div className="w-full max-w-sm">
            <CheckboxGroup
              label="검수 기준"
              gap="sm"
              options={[
                { value: 'natural', label: '자연스러운 일본어', description: '원어민이 실제로 쓰는 말인지' },
                { value: 'level', label: '학기 수준', description: '그 학기에 배운 말로 되어 있는지' },
                { value: 'meaning', label: '한국어 뜻', description: '뜻 풀이가 대사와 맞는지' },
              ]}
            />
          </div>
        </Example>
      </Section>
      <Section title="상태와 방향" description="min 은 한 번 고른 뒤에 모자라면 오류로 알립니다. 처음부터 빨갛게 보이지 않도록, 제출할 때 비어 있으면 invalid 와 help 를 넘깁니다.">
        <VariantGrid columns={3}>
          <Variant label="vertical" note="기본">
            <CheckboxGroup label="알림 받을 때" options={[{ value: 'm', label: '아침' }, { value: 'l', label: '점심' }, { value: 'e', label: '저녁' }]} defaultValue={['e']} />
          </Variant>
          <Variant label="horizontal">
            <CheckboxGroup label="글자" orientation="horizontal" options={[{ value: 'h', label: '히라가나' }, { value: 'k', label: '가타카나' }, { value: 'j', label: '한자' }]} defaultValue={['h', 'k']} />
          </Variant>
          <Variant label="max 에 닿음" note="max=2">
            <CheckboxGroup label="연습할 것" max={2} options={SKILLS.slice(0, 3)} defaultValue={['listen', 'read']} />
          </Variant>
          <Variant label="min" note="min=2 · 하나를 끄면 오류">
            <CheckboxGroup label="연습할 것" min={2} options={SKILLS.slice(0, 3)} defaultValue={['listen', 'speak']} />
          </Variant>
          <Variant label="error" note="invalid + help">
            <CheckboxGroup label="관심 분야" invalid help="하나 이상 선택해 주세요" options={[{ value: 'a', label: '애니메이션' }, { value: 'd', label: '드라마' }]} />
          </Variant>
          <Variant label="disabled" note="묶음 전체">
            <CheckboxGroup label="반" disabled options={[{ value: 'a', label: '1組' }, { value: 'b', label: '3組' }]} defaultValue={['b']} />
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="선택 카드" description="variant=&quot;card&quot; — 보기마다 카드 전체가 누르는 곳입니다. 체크 상자 묶음 그대로라 Tab 으로 옮기고 Space 로 켭니다. 고른 카드는 옅은 강조 바탕과 강조 테두리로 보입니다. min · max 도 그대로 씁니다.">
        <Example
          code={{
            web: `<CheckboxGroup
  label="추가 구성"
  variant="card"
  options={[
    { value: 'wrap', label: '선물 포장', description: '받는 분께 가격이 보이지 않아요', media: <Icon icon={Gift} size={24} />, trailing: '+2,000원' },
    …
  ]}
  value={extras}
  onValueChange={setExtras}
/>`,
            swift: `TCheckboxGroup(
  "추가 구성",
  variant: .card,
  options: [
    TCheckboxOption(value: "wrap", label: "선물 포장", description: "받는 분께 가격이 보이지 않아요",
                    media: TIcon(.gift, size: .lg), trailing: Text("+2,000원")),
    …
  ],
  value: $extras
)`,
            kotlin: `TCheckboxGroup(
  label = "추가 구성",
  variant = CheckboxVariant.Card,
  options = listOf(
    TCheckboxOption(value = "wrap", label = "선물 포장", description = "받는 분께 가격이 보이지 않아요",
                    media = { TIcon(TIcons.Gift, size = IconSize.Lg) }, trailing = { Text("+2,000원") }),
    …
  ),
  value = extras,
  onValueChange = { extras = it },
)`,
          }}
        >
          <CardDemo />
        </Example>
      </Section>
      <Section title="접근성">
        <A11yNotes
          items={[
            '묶음은 fieldset 이고 질문(legend)이 묶음 이름입니다. 상자마다 라벨을 읽고, 도움말·오류는 묶음 설명으로 읽습니다.',
            '최대에 닿아 꺼진 상자는 이유(「최대 2개까지 선택할 수 있어요」)를 같은 안내 줄에서 읽어 줍니다. 안내 줄은 비어 있어도 남겨 두어 나중에 생긴 오류도 읽어 줍니다.',
            'Tab 으로 상자마다 옮기고 Space 로 켜고 끕니다. 줄 전체가 누르는 곳이고 높이는 44 이상입니다.',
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
