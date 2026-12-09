import { Button } from '@tenseigo/ui/actions/Button';
import { BarList } from '@tenseigo/ui/backoffice/BarList';
import { Icon } from '@tenseigo/ui/icons/Icon';
import { RadioGroup } from '@tenseigo/ui/inputs/Radio';
import contract from '@tenseigo/ui/inputs/Radio.contract.json';
import { modeVars } from '@tenseigo/ui/lib/modeVars';
import { useTheme } from '@tenseigo/ui/theme/ThemeProvider';
import { Package, Truck, Zap } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Radio',
  category: 'inputs',
  order: 3,
  description: '하나만 고르기 (RadioGroup). 화살표 키로 옮기면 바로 골라지고, 켜지면 가운데 점이 snappy 스프링으로 커집니다.',
  status: 'stable',
};

const LEVELS = [
  { value: 'casual', label: '반말', description: '친구 · 후배에게' },
  { value: 'polite', label: '존댓말 (です・ます)', description: '선배 · 처음 만난 사람에게' },
  { value: 'honorific', label: '높임말 (敬語)', description: '선생님 · 손님에게' },
];

function LevelDemo() {
  const [v, setV] = useState('polite');
  return (
    <div className="w-full max-w-sm">
      <RadioGroup label="말투" options={LEVELS} value={v} onValueChange={setV} help={`지금: ${LEVELS.find((l) => l.value === v)?.label}`} />
    </div>
  );
}

const SHIPPING = [
  { value: 'normal', label: '일반 배송', description: '2~3일 걸려요', media: <Icon icon={Truck} size={24} className="text-text-muted" />, trailing: '3,000원' },
  { value: 'dawn', label: '새벽 배송', description: '밤 11시까지 주문하면 내일 아침 7시 전', media: <Icon icon={Zap} size={24} className="text-text-muted" />, trailing: '5,000원' },
  { value: 'pickup', label: '편의점 픽업', description: '가까운 편의점에서 찾아가요', media: <Icon icon={Package} size={24} className="text-text-muted" />, trailing: '무료' },
];

function CardDemo() {
  const [v, setV] = useState('normal');
  return (
    <div className="w-full max-w-md">
      <RadioGroup label="배송 방법" variant="card" options={SHIPPING} value={v} onValueChange={setV} />
    </div>
  );
}

const POLL = [
  { value: 'morning', label: '아침 출근길' },
  { value: 'lunch', label: '점심시간' },
  { value: 'night', label: '자기 전' },
  { value: 'weekend', label: '주말에 몰아서' },
];
const POLL_VOTES: Record<string, number> = { morning: 128, lunch: 64, night: 212, weekend: 41 };

/** #50 투표 — 고르기 전에는 RadioGroup, 낸 뒤에는 BarList 로 결과 */
function PollDemo() {
  const [v, setV] = useState('');
  const [sent, setSent] = useState(false);
  if (sent) {
    const items = POLL.map((o) => ({ label: o.label, value: POLL_VOTES[o.value]! + (o.value === v ? 1 : 0), tone: o.value === v ? ('accent' as const) : ('neutral' as const) }));
    return (
      <div className="flex w-full max-w-sm flex-col gap-3">
        <BarList label="언제 공부하나요? 투표 결과" items={items} sort={false} showRank={false} format={(n) => `${n}표`} />
        <Button variant="ghost" size="sm" className="self-start" onClick={() => setSent(false)}>
          다시 투표
        </Button>
      </div>
    );
  }
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <RadioGroup label="언제 공부하나요?" options={POLL} value={v} onValueChange={setV} />
      <Button className="self-start" disabled={!v} onClick={() => setSent(true)}>
        투표
      </Button>
    </div>
  );
}

/** 테마 미리보기 그림 — 그 칸에만 그 모드의 색 변수를 덮어쓴다 (modeVars) */
function ThemeSwatch({ style }: { style: CSSProperties }) {
  return (
    <span aria-hidden style={style} className="flex h-20 flex-col gap-2 bg-bg p-2">
      <span className="h-2 w-1/2 rounded-full bg-text-muted" />
      <span className="flex flex-1 gap-2 rounded-sm bg-surface p-2">
        <span className="w-1/3 rounded-xs bg-accent-soft" />
        <span className="flex flex-1 flex-col gap-1">
          <span className="h-1 rounded-full bg-border-strong" />
          <span className="h-1 w-2/3 rounded-full bg-border-strong" />
          <span className="mt-auto h-3 w-1/2 self-end rounded-full bg-accent-strong" />
        </span>
      </span>
    </span>
  );
}

/** #95 테마 미리보기 카드 — 선택 카드(가로 격자) + modeVars */
function ThemeDemo() {
  const { season } = useTheme();
  const [v, setV] = useState('system');
  const light = modeVars('light', season);
  const dark = modeVars('dark', season);
  const options = [
    { value: 'light', label: '라이트 모드', media: <ThemeSwatch style={light} /> },
    { value: 'dark', label: '다크 모드', media: <ThemeSwatch style={dark} /> },
    {
      value: 'system',
      label: '기기 설정',
      description: '기기가 정한 대로',
      media: (
        <span className="grid grid-cols-2">
          <ThemeSwatch style={light} />
          <ThemeSwatch style={dark} />
        </span>
      ),
    },
  ];
  return (
    <div className="w-full max-w-xl">
      <RadioGroup label="화면 모드" variant="card" orientation="horizontal" options={options} value={v} onValueChange={setV} />
    </div>
  );
}

export default function RadioPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { RadioGroup } from '@tenseigo/ui/inputs/Radio';" />
      <Section title="예제">
        <Example
          code={{
            web: `<RadioGroup
  label="말투"
  options={[{ value: 'casual', label: '반말', description: '친구 · 후배에게' }, …]}
  value={level}
  onValueChange={setLevel}
/>`,
            swift: `TRadioGroup(
  "말투",
  options: [TRadioOption(value: "casual", label: "반말", description: "친구 · 후배에게"), …],
  value: $level
)`,
            kotlin: `TRadioGroup(
  label = "말투",
  options = listOf(TRadioOption(value = "casual", label = "반말", description = "친구 · 후배에게"), …),
  value = level,
  onValueChange = { level = it },
)`,
          }}
        >
          <LevelDemo />
        </Example>
      </Section>
      <Section title="상태와 방향">
        <VariantGrid columns={3}>
          <Variant label="vertical" note="기본">
            <RadioGroup label="재생 속도" options={[{ value: 's', label: '천천히' }, { value: 'n', label: '보통' }]} defaultValue="n" />
          </Variant>
          <Variant label="horizontal">
            <RadioGroup label="글자" orientation="horizontal" options={[{ value: 'h', label: '히라가나' }, { value: 'k', label: '가타카나' }]} defaultValue="h" />
          </Variant>
          <Variant label="error" note="invalid + help">
            <RadioGroup label="학년" invalid help="하나를 선택해 주세요" options={[{ value: '1', label: '1학년' }, { value: '2', label: '2학년' }]} />
          </Variant>
          <Variant label="disabled option">
            <RadioGroup label="요금제" options={[{ value: 'free', label: '무료' }, { value: 'plus', label: 'Plus (곧 열려요)', disabled: true }]} defaultValue="free" />
          </Variant>
          <Variant label="disabled" note="묶음 전체">
            <RadioGroup label="반" disabled options={[{ value: 'a', label: '1組' }, { value: 'b', label: '3組' }]} defaultValue="b" />
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="선택 카드" description="variant=&quot;card&quot; — 보기마다 카드 전체가 누르는 곳입니다. 라디오 묶음 그대로라 화살표 키로 옮기면 바로 골라집니다. 고른 카드는 옅은 강조 바탕과 강조 테두리로 보이고, 왼쪽 막대는 쓰지 않습니다. 세로는 한 줄에 하나(그림은 원 옆), 가로는 폭에 맞춘 칸 격자(그림은 위)입니다.">
        <Example
          code={{
            web: `<RadioGroup
  label="배송 방법"
  variant="card"
  options={[
    { value: 'normal', label: '일반 배송', description: '2~3일 걸려요', media: <Icon icon={Truck} size={24} />, trailing: '3,000원' },
    …
  ]}
  value={shipping}
  onValueChange={setShipping}
/>`,
            swift: `TRadioGroup(
  "배송 방법",
  variant: .card,
  options: [
    TRadioOption(value: "normal", label: "일반 배송", description: "2~3일 걸려요",
                 media: TIcon(.truck, size: .lg), trailing: Text("3,000원")),
    …
  ],
  value: $shipping
)`,
            kotlin: `TRadioGroup(
  label = "배송 방법",
  variant = RadioVariant.Card,
  options = listOf(
    TRadioOption(value = "normal", label = "일반 배송", description = "2~3일 걸려요",
                 media = { TIcon(TIcons.Truck, size = IconSize.Lg) }, trailing = { Text("3,000원") }),
    …
  ),
  value = shipping,
  onValueChange = { shipping = it },
)`,
          }}
        >
          <CardDemo />
        </Example>
      </Section>
      <Section title="만들어 쓰는 예" description="공유 부품만 조합한 화면 조각입니다. 새 부품을 만들지 않고 이렇게 씁니다.">
        <Example
          title="투표"
          description="고르는 동안은 RadioGroup, 「투표」를 누르면 같은 자리에 BarList 로 결과를 보여 줍니다. 내 표는 강조 색입니다. 여러 개 고르는 투표는 CheckboxGroup 으로 바꿉니다."
          code={{
            web: `{sent ? (
  <BarList label="언제 공부하나요? 투표 결과" items={results} sort={false} showRank={false} format={(n) => \`\${n}표\`} />
) : (
  <>
    <RadioGroup label="언제 공부하나요?" options={choices} value={choice} onValueChange={setChoice} />
    <Button disabled={!choice} onClick={vote}>투표</Button>
  </>
)}`,
            swift: `if sent {
  TBarList("언제 공부하나요? 투표 결과", items: results, sort: false, showRank: false) { "\\($0)표" }
} else {
  TRadioGroup("언제 공부하나요?", options: choices, value: $choice)
  TButton("투표", action: vote).disabled(choice.isEmpty)
}`,
            kotlin: `if (sent) {
  TBarList(label = "언제 공부하나요? 투표 결과", items = results, sort = false, showRank = false, format = { "\${it}표" })
} else {
  TRadioGroup(label = "언제 공부하나요?", options = choices, value = choice, onValueChange = { choice = it })
  TButton("투표", enabled = choice.isNotEmpty(), onClick = ::vote)
}`,
          }}
        >
          <PollDemo />
        </Example>
        <Example
          title="테마 미리보기 카드"
          description="가로 선택 카드의 그림 칸에 그 모드의 화면을 작게 그립니다. 그림 칸에만 modeVars 로 그 모드의 색 변수를 덮어쓰므로, 지금 화면이 어떤 모드든 세 카드가 각자의 색으로 보입니다."
          code={{
            web: `const light = modeVars('light', season);
const dark = modeVars('dark', season);

<RadioGroup
  label="화면 모드"
  variant="card"
  orientation="horizontal"
  options={[
    { value: 'light', label: '라이트 모드', media: <Preview style={light} /> },
    { value: 'dark', label: '다크 모드', media: <Preview style={dark} /> },
    { value: 'system', label: '기기 설정', description: '기기가 정한 대로', media: <><Preview style={light} /><Preview style={dark} /></> },
  ]}
  value={mode}
  onValueChange={setMode}
/>`,
            swift: `TRadioGroup(
  "화면 모드",
  variant: .card,
  orientation: .horizontal,
  options: [
    TRadioOption(value: "light", label: "라이트 모드", media: Preview().tenseigo(theme: .light, season: season)),
    TRadioOption(value: "dark", label: "다크 모드", media: Preview().tenseigo(theme: .dark, season: season)),
    TRadioOption(value: "system", label: "기기 설정", description: "기기가 정한 대로", media: SplitPreview(season)),
  ],
  value: $mode
)`,
            kotlin: `TRadioGroup(
  label = "화면 모드",
  variant = RadioVariant.Card,
  orientation = Orientation.Horizontal,
  options = listOf(
    TRadioOption(value = "light", label = "라이트 모드", media = { TTheme(Theme.Light, season) { Preview() } }),
    TRadioOption(value = "dark", label = "다크 모드", media = { TTheme(Theme.Dark, season) { Preview() } }),
    TRadioOption(value = "system", label = "기기 설정", description = "기기가 정한 대로", media = { SplitPreview(season) }),
  ),
  value = mode,
  onValueChange = { mode = it },
)`,
          }}
        >
          <ThemeDemo />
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
