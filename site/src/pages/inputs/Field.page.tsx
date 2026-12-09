import { Chip } from '@tenseigo/ui/inputs/Chip';
import { Select } from '@tenseigo/ui/inputs/Select';
import { FieldFrame, type FieldStatus } from '@tenseigo/ui/inputs/TextField';
import { useId, useState, type ReactNode } from 'react';
import { Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'Field',
  category: 'inputs',
  order: 0.5,
  description: '라벨 + 내용 + 도움말 줄 (FieldFrame). TextField · Select · DatePicker 가 쓰는 같은 틀이고, 칩 줄이나 칸 여러 개를 한 질문으로 묶을 때 앱에서 직접 씁니다.',
  status: 'beta',
};

const TOPICS = ['인사', '학교', '동아리', '편의점'];

/** 문서용 — useId 로 라벨 · 도움말 id 를 만들어 FieldFrame 에 넘긴다 */
function Frame(props: { label: string; help?: ReactNode; status?: FieldStatus; aside?: ReactNode; reserveHelp?: boolean; labelHelp?: ReactNode; disabled?: boolean; children: (ids: { labelId: string; helpId: string }) => ReactNode }) {
  const id = useId();
  const ids = { labelId: `${id}-label`, helpId: `${id}-help` };
  const { children, ...rest } = props;
  return (
    <FieldFrame {...rest} {...ids} group className="w-full">
      {children(ids)}
    </FieldFrame>
  );
}

function TopicsDemo() {
  const [picked, setPicked] = useState<string[]>([]);
  const error = picked.length === 0;
  return (
    <div className="w-full max-w-sm">
      <Frame label="관심 주제" status={error ? 'error' : 'default'} help={error ? '하나 이상 선택해 주세요' : '고른 주제의 장면이 먼저 나와요'} aside={`${picked.length}/${TOPICS.length}`}>
        {() => (
          <div className="flex flex-wrap gap-2">
            {TOPICS.map((t) => (
              <Chip key={t} selected={picked.includes(t)} onSelectedChange={(on) => setPicked(on ? [...picked, t] : picked.filter((x) => x !== t))}>
                {t}
              </Chip>
            ))}
          </div>
        )}
      </Frame>
    </div>
  );
}

function BirthDemo() {
  const [y, setY] = useState('');
  const [m, setM] = useState('');
  return (
    <div className="w-full max-w-sm">
      <Frame label="생년월" help="나이에 맞는 장면을 고르는 데만 써요">
        {() => (
          <div className="grid grid-cols-2 gap-2">
            <Select label="년" hideLabel value={y} onValueChange={setY} placeholder="년" options={['2010', '2009', '2008'].map((v) => ({ value: v, label: `${v}년` }))} reserveHelp={false} />
            <Select label="월" hideLabel value={m} onValueChange={setM} placeholder="월" options={['1', '2', '3'].map((v) => ({ value: v, label: `${v}월` }))} reserveHelp={false} />
          </div>
        )}
      </Frame>
    </div>
  );
}

// FieldFrame 은 계약이 없는 웹 틀이라 속성 표를 여기서 적는다
const PROPS = [
  { name: 'label', type: 'string', required: true, description: '라벨 (묶음이면 묶음 이름)' },
  { name: 'labelId', type: 'string', required: true, description: '라벨 요소 id — group 이면 묶음 이름으로 이어진다' },
  { name: 'helpId', type: 'string', required: true, description: '도움말 줄 id — 안의 칸 aria-describedby 로 잇는다 (group 이면 묶음에 저절로)' },
  { name: 'htmlFor', type: 'string', description: '라벨이 가리킬 입력 칸 id. 없으면 라벨은 span 이 된다' },
  { name: 'group', type: 'boolean', default: 'false', description: '칸 여러 개를 한 질문으로 묶어 읽게 한다 (role=group + 라벨 · 도움말 연결)' },
  { name: 'help', type: 'slot(text)', description: '도움말 · 오류 문구. status 에 따라 색과 아이콘(✕ · ✓)이 붙는다' },
  { name: 'status', type: "'default' | 'error' | 'success'", default: "'default'", description: '도움말 줄의 색' },
  { name: 'aside', type: 'slot(text)', description: '도움말 줄 오른쪽 (글자 수 · 고른 수)' },
  { name: 'reserveHelp', type: 'boolean', default: 'true', description: '도움말 줄(두 줄 높이)을 늘 잡아 둔다 — false 면 문구가 없을 때 자리를 비운다 (촘촘한 곳)' },
  { name: 'labelHelp', type: 'slot', description: '라벨 옆 "?" 도움말 (HelpTip) — 특징적인 칸에만' },
  { name: 'hideLabel', type: 'boolean', default: 'false', description: '라벨을 눈에서만 숨긴다' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '라벨 · 도움말을 흐리게' },
];

export default function FieldPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { FieldFrame } from '@tenseigo/ui/inputs/TextField';" />
      <Section
        title="언제 쓰나"
        description="TextField · Select · DatePicker · NumberStepper 는 이 틀을 이미 품고 있으니 그대로 씁니다. 칩 줄 · 칸 여러 개처럼 입력 부품 하나로 끝나지 않는 질문에 라벨 · 도움말 줄을 붙일 때만 FieldFrame 을 직접 씁니다. 라벨과 <p> 를 손으로 그리지 않습니다."
      >
        <Example
          description="고르지 않으면 도움말 줄이 오류(✕ + danger)로 바뀝니다. 도움말 줄은 두 줄 높이를 미리 잡아 두어 문구가 바뀌어도 아래가 들썩이지 않습니다."
          code={{
            web: `const id = useId();
<FieldFrame
  label="관심 주제"
  labelId={\`\${id}-label\`}
  helpId={\`\${id}-help\`}
  group
  status={picked.length ? 'default' : 'error'}
  help={picked.length ? '고른 주제의 장면이 먼저 나와요' : '하나 이상 선택해 주세요'}
  aside={\`\${picked.length}/4\`}
>
  <div className="flex flex-wrap gap-2">{topics.map((t) => <Chip key={t} …>{t}</Chip>)}</div>
</FieldFrame>`,
            swift: `TFieldFrame(
  "관심 주제",
  status: picked.isEmpty ? .error : .default,
  help: picked.isEmpty ? "하나 이상 선택해 주세요" : "고른 주제의 장면이 먼저 나와요",
  aside: "\\(picked.count)/4"
) {
  TFlowLayout { ForEach(topics, id: \\.self) { TChip($0, selected: …) } }
}`,
            kotlin: `TFieldFrame(
  label = "관심 주제",
  status = if (picked.isEmpty()) TFieldStatus.Error else TFieldStatus.Default,
  help = if (picked.isEmpty()) "하나 이상 선택해 주세요" else "고른 주제의 장면이 먼저 나와요",
  aside = "\${picked.size}/4",
) {
  FlowRow(horizontalArrangement = Arrangement.spacedBy(TenseigoSpace.s2)) { topics.forEach { TChip(text = it, selected = …) } }
}`,
          }}
        >
          <TopicsDemo />
        </Example>
        <Example
          title="칸 여러 개를 한 질문으로 (group)"
          description="안의 Select 는 라벨을 숨기고(hideLabel) 도움말 자리도 비웁니다(reserveHelp=false). 묶음 라벨 · 도움말은 FieldFrame 이 한 번만 그립니다."
          code={{
            web: `<FieldFrame label="생년월" labelId={…} helpId={…} group help="나이에 맞는 장면을 고르는 데만 써요">
  <div className="grid grid-cols-2 gap-2">
    <Select label="년" hideLabel reserveHelp={false} … />
    <Select label="월" hideLabel reserveHelp={false} … />
  </div>
</FieldFrame>`,
            swift: `// snippet: partial
TFieldFrame("생년월", help: "나이에 맞는 장면을 고르는 데만 써요") {
  HStack { TSelect("년", hideLabel: true, …) ; TSelect("월", hideLabel: true, …) }
}`,
            kotlin: `TFieldFrame(label = "생년월", help = "나이에 맞는 장면을 고르는 데만 써요") {
  Row { TSelect(label = "년", hideLabel = true, …) ; TSelect(label = "월", hideLabel = true, …) }
}`,
          }}
        >
          <BirthDemo />
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={3}>
          <Variant label="success">
            <Frame label="닉네임 확인" status="success" help="쓸 수 있는 닉네임이에요">
              {() => <Chip selected>사쿠라</Chip>}
            </Frame>
          </Variant>
          <Variant label="reserveHelp=false" note="문구가 없으면 자리를 비움">
            <Frame label="글자" reserveHelp={false}>
              {() => (
                <div className="flex gap-2">
                  <Chip>히라가나</Chip>
                  <Chip>가타카나</Chip>
                </div>
              )}
            </Frame>
          </Variant>
          <Variant label="labelHelp" note='라벨 옆 "?"'>
            <Frame label="말투" labelHelp="장면의 대사가 이 말투로 나와요. 예: 반말 → 行く">
              {() => (
                <div className="flex gap-2">
                  <Chip>반말</Chip>
                  <Chip>존댓말</Chip>
                </div>
              )}
            </Frame>
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="접근성">
        <A11yNotes
          items={[
            'group 이면 바깥 상자가 role="group" 이 되고 라벨(labelId)이 묶음 이름, 도움말 줄(helpId)이 묶음 설명으로 이어집니다.',
            '칸 하나에 쓸 때는 htmlFor 로 라벨을 그 칸에 잇고, 그 칸의 aria-describedby 에 helpId 를 넣습니다.',
            '도움말 줄은 aria-live="polite" 라 오류 문구가 생기면 읽어 줍니다. reserveHelp=false 여도 줄은 남겨 두고 화면에서만 숨깁니다.',
          ]}
        />
      </Section>
      <Section title="속성">
        <PropsTable props={PROPS} />
      </Section>
    </>
  );
}
