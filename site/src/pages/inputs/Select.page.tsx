import { Button } from '@tenseigo/ui/actions/Button';
import { DateRangePicker } from '@tenseigo/ui/backoffice/DateRangePicker';
import { NumberStepper } from '@tenseigo/ui/inputs/NumberStepper';
import type { DateRange } from '@tenseigo/ui/lib/dates';
import { formatNumber } from '@tenseigo/ui/lib/format';
import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { ErrorSummary } from '@tenseigo/ui/feedback/ErrorSummary';
import { Combobox } from '@tenseigo/ui/inputs/Combobox';
import { DatePicker } from '@tenseigo/ui/inputs/DatePicker';
import { Select } from '@tenseigo/ui/inputs/Select';
import { Dialog } from '@tenseigo/ui/overlays/Dialog';
import { Menu } from '@tenseigo/ui/overlays/Menu';
import { Sheet } from '@tenseigo/ui/overlays/Sheet';
import contract from '@tenseigo/ui/inputs/Select.contract.json';
import { Ellipsis, GraduationCap } from 'lucide-react';
import { useState } from 'react';
import { asset, ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Select',
  category: 'inputs',
  order: 9,
  description: '고르기 — 입력칸처럼 생긴 버튼을 누르면 목록이 칸 아래에 열립니다. ↑↓ · Enter · Esc, 글자를 치면 그 글자로 바로 갑니다.',
  status: 'stable',
};

const PEOPLE = [
  { value: 'sakura', label: '사쿠라', avatar: { name: '사쿠라', src: asset('/characters/sakura.png') }, description: '소꿉친구 · 유치원부터' },
  { value: 'kenta', label: '켄타', avatar: { name: '켄타', src: asset('/characters/kenta.png') }, description: '초등학교 친구 · 게임을 좋아해요' },
  { value: 'tanaka', label: '다나카 선생님', avatar: { name: '다나카', src: asset('/characters/tanaka.png') }, description: '중학교 담임' },
  { value: 'daichi', label: '다이치 선배', avatar: { name: '다이치', src: asset('/characters/daichi.png') }, description: '야구부 · 중학교 2학년' },
];


const STAGES = [
  { value: 'e6', prefix: '小6', label: '초등 6학년' },
  { value: 'm1', prefix: '中1', label: '중학 1학년' },
  { value: 'm2', prefix: '中2', label: '중학 2학년' },
  { value: 'm3', prefix: '中3', label: '중학 3학년' },
  { value: 'h1', prefix: '高1', label: '고등 1학년' },
  { value: 'h2', prefix: '高2', label: '고등 2학년', disabled: true },
];
const SPEED = [
  { value: 'slow', label: '천천히 (0.8×)' },
  { value: 'normal', label: '보통 (1.0×)' },
  { value: 'fast', label: '빠르게 (1.2×)' },
];

function StageDemo() {
  const [stage, setStage] = useState('');
  return (
    <div className="w-full max-w-sm">
      <Select
        label="학년 단계"
        options={STAGES}
        value={stage}
        onValueChange={setStage}
        placeholder="단계를 선택해 주세요"
        leadingIcon={GraduationCap}
        help={stage ? `${STAGES.find((s) => s.value === stage)?.label} — 언제든 설정에서 바꿀 수 있어요` : '고2 는 아직 열리지 않았어요'}
      />
    </div>
  );
}

/** 대화창·시트 안의 고르기 — 목록·달력·메뉴가 겹침 위에 떠서 보이고 눌린다(공유 부품 회귀 확인용 예시이기도 함) */
function InOverlayDemo() {
  const [host, setHost] = useState<'dialog' | 'sheet' | null>(null);
  const fields = (
    <div className="flex flex-col gap-1">
      <Select label="화면 언어" options={[{ value: 'ko', label: '한국어' }, { value: 'ja', label: '일본어' }]} defaultValue="ja" />
      <Combobox label="학년 단계" options={STAGES} placeholder="검색해서 고르기" />
      <DatePicker label="공개일" />
      <div className="flex items-center justify-between">
        <span className="text-label text-text-muted">더 보기 메뉴</span>
        <Menu label="더 보기" items={[{ value: 'copy', label: '복사' }, { value: 'remove', label: '제거', danger: true }]} onSelect={() => {}} trigger={(p) => <IconButton {...p} label="더 보기" icon={Ellipsis} variant="outline" />} />
      </div>
    </div>
  );
  return (
    <div className="flex gap-2">
      <Button variant="secondary" onClick={() => setHost('dialog')}>
        대화창에서 열기
      </Button>
      <Button variant="secondary" onClick={() => setHost('sheet')}>
        옆 시트에서 열기
      </Button>
      <Dialog open={host === 'dialog'} variant="input" title="계정 추가" onRequestClose={() => setHost(null)} actions={[{ value: 'cancel', label: '닫기', role: 'cancel' }]}>
        {fields}
      </Dialog>
      <Sheet open={host === 'sheet'} side="right" title="장면 정보" onRequestClose={() => setHost(null)}>
        {fields}
      </Sheet>
    </div>
  );
}

/** id 는 오류 요약의 링크가 칸으로 포커스를 옮길 때 쓴다 — 「저장」을 눌러야 요약이 나타난다(나타나면 스스로 포커스를 받는다) */
function IdLangDemo() {
  const [stage, setStage] = useState('');
  const [tried, setTried] = useState(false);
  const missing = tried && !stage;
  return (
    <div className="flex w-full max-w-sm flex-col gap-1">
      <ErrorSummary errors={missing ? [{ id: 'doc-select-stage', message: '학년 단계를 선택해 주세요' }] : []} className="mb-3" />
      <Select id="doc-select-stage" label="학년 단계" options={STAGES} value={stage} onValueChange={setStage} status={missing ? 'error' : 'default'} help={missing ? '학년 단계를 선택해 주세요' : undefined} />
      <Select label="화면 언어" options={[{ value: 'ko', label: '한국어' }, { value: 'ja', label: '日本語', lang: 'ja' }]} defaultValue="ja" />
      <Button className="self-start" onClick={() => setTried(true)}>
        저장
      </Button>
    </div>
  );
}

const SIZES = [
  { value: 's', label: 'S', description: '29,000원' },
  { value: 'm', label: 'M', description: '29,000원' },
  { value: 'l', label: 'L (+2,000원)', description: '31,000원' },
  { value: 'xl', label: 'XL — 품절', disabled: true },
];
const PRICE: Record<string, number> = { s: 29000, m: 29000, l: 31000 };
const won = (n: number) => `${formatNumber(n, { locale: 'ko-KR' })}원`;

/** #39 옵션 고르기 — 고를 때마다 아래에 줄이 쌓이고, 줄마다 수량(NumberStepper · 1 에서 삭제) */
function OptionRowsDemo() {
  const [rows, setRows] = useState<{ value: string; qty: number }[]>([]);
  const add = (v: string) => setRows((r) => (r.some((x) => x.value === v) ? r.map((x) => (x.value === v ? { ...x, qty: x.qty + 1 } : x)) : [...r, { value: v, qty: 1 }]));
  const total = rows.reduce((a, r) => a + PRICE[r.value]! * r.qty, 0);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Select label="사이즈" placeholder="사이즈를 선택해 주세요" options={SIZES} value="" onValueChange={add} reserveHelp={false} />
      {rows.map((r) => {
        const name = SIZES.find((o) => o.value === r.value)!.label;
        return (
          <div key={r.value} className="flex items-center gap-3 rounded-md bg-surface-2 p-3">
            <span className="min-w-0 flex-1 text-label">{name}</span>
            <NumberStepper
              label={`${name} 수량`}
              hideLabel
              reserveHelp={false}
              min={1}
              max={9}
              value={r.qty}
              onValueChange={(q) => setRows((rs) => rs.map((x) => (x.value === r.value ? { ...x, qty: q } : x)))}
              onRemove={() => setRows((rs) => rs.filter((x) => x.value !== r.value))}
            />
            <span className="w-20 text-right text-label font-semibold tabular-nums">{won(PRICE[r.value]! * r.qty)}</span>
          </div>
        );
      })}
      <p aria-live="polite" className="flex justify-between text-body">
        <span>총 금액</span>
        <b className="tabular-nums">{won(total)}</b>
      </p>
    </div>
  );
}

const RECENT = [
  { value: '15m', label: '최근 15분' },
  { value: '1h', label: '최근 1시간' },
  { value: '24h', label: '최근 24시간' },
  { value: '7d', label: '최근 7일' },
  { value: 'custom', label: '직접 지정' },
];

/** #80 최근 N분 — 상대 범위는 Select, 「직접 지정」이면 그 옆에 DateRangePicker (백오피스) */
function RecentRangeDemo() {
  const [preset, setPreset] = useState('1h');
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  return (
    <div className="flex w-full max-w-xl flex-wrap items-start gap-3">
      <Select label="기간" options={RECENT} value={preset} onValueChange={setPreset} reserveHelp={false} className="w-44" />
      {preset === 'custom' && <DateRangePicker label="직접 지정한 기간" value={range} onChange={setRange} />}
    </div>
  );
}

export default function SelectPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Select } from '@tenseigo/ui/inputs/Select';" />
      <Section title="예제">
        <Example
          code={{
            web: `const [stage, setStage] = useState('');
<Select
  label="학년 단계"
  options={[{ value: 'm1', prefix: '中1', label: '중학 1학년' }, …]}
  value={stage}
  onValueChange={setStage}
  placeholder="단계를 선택해 주세요"
/>`,
            swift: `@State private var stage = ""

TSelect(
  "학년 단계",
  options: [TSelectOption(value: "m1", label: "중학 1학년", prefix: "中1"), …],
  value: $stage,
  placeholder: "단계를 선택해 주세요"
)`,
            kotlin: `var stage by remember { mutableStateOf("") }

TSelect(
  label = "학년 단계",
  options = listOf(TSelectOption(value = "m1", label = "중학 1학년", prefix = "中1"), …),
  value = stage,
  onValueChange = { stage = it },
  placeholder = "단계를 선택해 주세요",
)`,
          }}
        >
          <StageDemo />
        </Example>
        <Example
          title="묶음"
          description="group 이 같은 칸끼리 붙여 두면 묶음이 시작하는 칸 위에 작은 머리글이 붙습니다. 머리글은 고를 수 없고 키보드 이동에서도 건너뜁니다. 화면 읽기 프로그램에는 묶음마다 role=group 과 머리글 이름으로 읽힙니다. 예: 장면 편집기의 말하는 사람 — 이 장면 등장인물이 먼저, 다른 인물은 그 뒤."
          code={{
            web: `<Select
  label="말하는 사람"
  options={[
    { value: 'me', label: '하루 (주인공)', group: '이 장면 등장인물' },
    { value: 'sakura', label: '사쿠라', group: '다른 인물' },
  ]}
/>`,
            swift: `TSelect(
  "말하는 사람",
  options: [
    TSelectOption(value: "me", label: "하루 (주인공)", group: "이 장면 등장인물"),
    TSelectOption(value: "sakura", label: "사쿠라", group: "다른 인물"),
  ],
  value: $speaker
)`,
            kotlin: `TSelect(
  label = "말하는 사람",
  options = listOf(
    TSelectOption(value = "me", label = "하루 (주인공)", group = "이 장면 등장인물"),
    TSelectOption(value = "sakura", label = "사쿠라", group = "다른 인물"),
  ),
  value = speaker,
  onValueChange = { speaker = it },
)`,
          }}
        >
          <Select
            className="w-72"
            label="말하는 사람"
            defaultValue="me"
            options={[
              { value: 'me', label: '하루 (주인공)', group: '이 장면 등장인물' },
              { value: 'aoi', label: '아오이', group: '이 장면 등장인물' },
              { value: 'sakura', label: '사쿠라', group: '다른 인물' },
              { value: 'ken', label: '켄', group: '다른 인물' },
            ]}
          />
        </Example>
        <Example
          title="대화창 · 시트 안에서"
          description="목록은 칸 옆에 둔 채 화면 맨 위 층(popover)에 띄웁니다. 그래서 대화창·옆 시트 안에서도 목록이 대화창 위에 보이고 누를 수 있습니다. Esc 는 열린 목록만 닫고 대화창은 그대로 둡니다. Combobox·DatePicker·Menu 도 같습니다."
          code={{
            web: `<Dialog open title="계정 추가" variant="input" onRequestClose={close}>
  <Select label="화면 언어" options={[{ value: 'ko', label: '한국어' }, { value: 'ja', label: '일본어' }]} />
</Dialog>`,
            swift: `// iOS 는 목록이 시스템 메뉴로 열려 시트·대화창 위에 뜹니다 — 따로 할 일 없음
TSelect("화면 언어", options: languages, value: $language)`,
            kotlin: `// Android 는 목록이 팝업 창으로 열려 대화창 위에 뜹니다 — 따로 할 일 없음
TSelect(label = "화면 언어", options = languages, value = language, onValueChange = { language = it })`,
          }}
        >
          <InOverlayDemo />
        </Example>
        <Example
          title="얼굴 · 설명이 있는 칸 · 휴대폰에서는 아래 시트로"
          description="칸마다 avatar(얼굴) · thumbnail(작은 그림) · description(한 줄 설명)을 줄 수 있습니다. 주면 줄이 늘어나고(최소 44), 주지 않으면 지금과 같습니다. presentation=&quot;auto&quot; 면 휴대폰(손가락 화면 · 640 보다 좁은 화면)에서 목록을 아래 시트로 열고, 화면이 뜬 뒤에 정하므로 서버가 그린 첫 화면은 늘 같습니다. 첫 칸이 auto(넓은 화면에서는 칸 아래, 휴대폰에서는 시트)이고, 두 번째 칸은 넓은 화면에서도 보이게 presentation=&quot;sheet&quot; 로 고정했습니다. 그림은 문서 사이트의 인물 그림이고, 실제 화면에서는 인물 데이터에서 받습니다. 열린 채 기기를 돌리거나 창 크기가 바뀌어도 연 모양을 지킵니다."
          code={{
            web: `const people = [
  { value: 'sakura', label: '사쿠라', avatar: { name: '사쿠라', src: sakuraFace }, description: '소꿉친구 · 유치원부터' },
  …
];
<Select label="말 거는 사람" options={people} />
<Select label="말 거는 사람" options={people} presentation="auto" />   // 휴대폰에서는 아래 시트`,
            swift: `TSelect("말 거는 사람", options: people, value: $who)                       // 칸: TSelectOption(avatar:, description:)
TSelect("말 거는 사람", options: people, value: $who, presentation: .auto)   // 휴대폰은 .sheet + List`,
            kotlin: `TSelect(label = "말 거는 사람", options = people, value = who, onValueChange = { who = it })
TSelect(label = "말 거는 사람", options = people, value = who, onValueChange = { who = it }, presentation = TPresentation.Auto)`,
          }}
        >
          <Select className="w-72" label="말 거는 사람" options={PEOPLE} defaultValue="sakura" presentation="auto" />
          <Select className="w-72" label="말 거는 사람 (시트)" options={PEOPLE} presentation="sheet" />
        </Example>
        <Example
          title="칸 id · 다른 말로 쓴 칸 (lang)"
          description="id 를 주면 칸(버튼)에 그대로 붙어 오류 요약(ErrorSummary)의 링크나 바깥 label 이 그 칸으로 포커스를 옮깁니다. 주지 않으면 지금처럼 자동 id 입니다. 칸에 lang 을 주면 목록의 라벨과 고른 값에 lang 속성이 붙어 화면 읽기 프로그램이 그 말로 읽습니다. 「저장」을 눌러 보세요."
          code={{
            web: `<ErrorSummary errors={[{ id: 'stage', message: '학년 단계를 선택해 주세요' }]} />
<Select id="stage" label="학년 단계" options={stages} status="error" help="학년 단계를 선택해 주세요" />
<Select label="화면 언어" options={[{ value: 'ko', label: '한국어' }, { value: 'ja', label: '日本語', lang: 'ja' }]} />`,
            swift: `// snippet: partial
TSelect("학년 단계", options: stages, value: $stage)
  .focused($focus, equals: .stage)   // 오류 요약의 링크는 @FocusState 로 옮긴다
TSelectOption(value: "ja", label: "日本語", lang: "ja")`,
            kotlin: `TSelect(label = "학년 단계", options = stages, value = stage, onValueChange = { stage = it }, modifier = Modifier.focusRequester(stageFocus))
TSelectOption(value = "ja", label = "日本語", lang = "ja")`,
          }}
        >
          <IdLangDemo />
        </Example>
      </Section>
      <Section title="만들어 쓰는 예" description="공유 부품만 조합한 화면 조각입니다.">
        <Example
          align="stretch"
          title="옵션 고르기 — 고른 옵션이 줄로 쌓임"
          description="Select 로 옵션을 고를 때마다 아래에 줄이 생기고, 같은 옵션을 또 고르면 수량이 늘어납니다. 줄마다 NumberStepper(onRemove)라 1개에서 − 자리가 삭제가 됩니다. Select 는 고른 뒤 다시 빈 칸(value=&quot;&quot;)으로 돌아갑니다. 품절은 disabled 보기입니다."
          code={{
            web: `<Select label="사이즈" placeholder="사이즈를 선택해 주세요" options={sizes} value="" onValueChange={addRow} />
{rows.map((r) => (
  <div key={r.value} className="flex items-center gap-3 rounded-md bg-surface-2 p-3">
    <span className="flex-1">{r.name}</span>
    <NumberStepper label={\`\${r.name} 수량\`} hideLabel min={1} value={r.qty} onValueChange={(q) => setQty(r, q)} onRemove={() => removeRow(r)} />
    <span>{won(r.price * r.qty)}</span>
  </div>
))}`,
            swift: `// snippet: partial
TSelect("사이즈", options: sizes, value: .constant(""), placeholder: "사이즈를 선택해 주세요") { addRow($0) }
ForEach($rows) { $r in
  HStack { Text(r.name); Spacer(); TNumberStepper("\\(r.name) 수량", value: $r.qty, min: 1, hideLabel: true, onRemove: { removeRow(r) }); Text(won(r.price * r.qty)) }
    .padding(TenseigoSpace.s3).background(ts.colors.surface2, in: .rect(cornerRadius: TenseigoRadius.md))
}`,
            kotlin: `TSelect(label = "사이즈", options = sizes, value = "", onValueChange = ::addRow, placeholder = "사이즈를 선택해 주세요")
rows.forEach { r ->
  Row(Modifier.background(Tenseigo.colors.surface2, RoundedCornerShape(TenseigoRadius.md)).padding(TenseigoSpace.s3)) {
    Text(r.name, Modifier.weight(1f)); TNumberStepper(label = "\${r.name} 수량", hideLabel = true, value = r.qty, onValueChange = { setQty(r, it) }, min = 1, onRemove = { removeRow(r) }); Text(won(r.price * r.qty))
  }
}`,
          }}
        >
          <OptionRowsDemo />
        </Example>
        <Example
          align="stretch"
          title="최근 N분 · 직접 지정 (백오피스)"
          description="통계 화면의 기간 고르기입니다. 자주 쓰는 상대 범위는 Select 로 고르고, 「직접 지정」을 고르면 옆에 DateRangePicker 가 열립니다. 상대 범위는 조회하는 순간에 시각을 계산합니다 — 그리는 중에 지금 시각을 읽지 않습니다. DateRangePicker 는 백오피스 부품이라, 앱에서는 플랫폼의 기간 고르기를 씁니다."
          code={{
            web: `<Select label="기간" options={[{ value: '15m', label: '최근 15분' }, …, { value: 'custom', label: '직접 지정' }]} value={preset} onValueChange={setPreset} />
{preset === 'custom' && <DateRangePicker label="직접 지정한 기간" value={range} onChange={setRange} />}`,
            swift: `TSelect("기간", options: recentRanges, value: $preset)
if preset == "custom" {
  DatePicker("시작", selection: $start, displayedComponents: .date)
  DatePicker("끝", selection: $end, in: start..., displayedComponents: .date)
}`,
            kotlin: `TSelect(label = "기간", options = recentRanges, value = preset, onValueChange = { preset = it })
if (preset == "custom") DateRangePicker(state = rememberDateRangePickerState())   // Material3`,
          }}
        >
          <RecentRangeDemo />
        </Example>
      </Section>
      <Section title="상태" description="목록은 미리보기 상자·대화창에 잘리지 않도록 화면 맨 위 층에 띄우고, 아래 자리가 모자라면 위로 엽니다.">
        <VariantGrid columns={3}>
          <Variant label="default">
            <Select className="w-full" label="재생 속도" options={SPEED} help="안 골랐을 때" />
          </Variant>
          <Variant label="selected">
            <Select className="w-full" label="재생 속도" options={SPEED} defaultValue="normal" help="고른 값" />
          </Variant>
          <Variant label="focused">
            <Select className="w-full" label="재생 속도" options={SPEED} defaultValue="normal" focusVisual help="포커스 고리" />
          </Variant>
          <Variant label="error">
            <Select className="w-full" label="재생 속도" options={SPEED} status="error" help="하나를 선택해 주세요" />
          </Variant>
          <Variant label="disabled">
            <Select className="w-full" label="재생 속도" options={SPEED} defaultValue="slow" disabled help="Plus 에서 바꿀 수 있어요" />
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
