import { WheelPicker } from '@tenseigo/ui/inputs/WheelPicker';
import { Select } from '@tenseigo/ui/inputs/Select';
import contract from '@tenseigo/ui/inputs/WheelPicker.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit';

export const meta: PageMeta = {
  title: 'WheelPicker',
  category: 'inputs',
  order: 22,
  description: '바퀴 고르기 — 열마다 위아래로 굴려 가운데 줄을 고릅니다. 손을 떼면 가장 가까운 줄에 맞춰 멈추고, 줄을 누르거나 키보드로도 고릅니다.',
  status: 'beta',
};

const MINUTES = [5, 10, 15, 20, 30, 45, 60].map((n) => ({ value: String(n), label: `${n}분` }));
const DAYS = ['월', '화', '수', '목', '금', '토', '일'].map((d) => ({ value: d, label: `${d}요일` }));
const COUNT = Array.from({ length: 30 }, (_, i) => ({ value: String(i + 1), label: `${i + 1}개` }));

function GoalDemo() {
  const [value, setValue] = useState(['15']);
  return (
    <div className="flex w-full max-w-60 flex-col items-center gap-3">
      <WheelPicker label="하루 학습 목표" columns={[{ id: 'min', label: '학습 시간', options: MINUTES }]} value={value} onValueChange={setValue} />
      <p className="text-label text-text-muted">하루 {value[0]}분 공부해요</p>
    </div>
  );
}

function TwoColumnDemo() {
  const [value, setValue] = useState(['수', '10']);
  return (
    <div className="flex w-full max-w-72 flex-col items-center gap-3">
      <WheelPicker
        label="복습 일정"
        columns={[
          { id: 'day', label: '요일', options: DAYS },
          { id: 'count', label: '단어 수', options: COUNT },
        ]}
        value={value}
        onValueChange={setValue}
      />
      <p className="text-label text-text-muted">
        {value[0]}요일마다 단어 {value[1]}개
      </p>
    </div>
  );
}

const YEARS = Array.from({ length: 81 }, (_, i) => String(2020 - i));
const MONTHS = Array.from({ length: 12 }, (_, i) => String(i + 1));
/** 그 달의 날 수 — 2월 29일은 윤년만 */
const daysIn = (y: string, m: string) => new Date(Number(y), Number(m), 0).getDate();

/** #10 생년월일 — 휴대폰은 바퀴 세 열, 넓은 화면은 Select 셋 (같은 값, CSS 로 하나만 보인다) */
function BirthDemo() {
  const [[y, m, d], setYmd] = useState(['2000', '1', '1']);
  const days = Array.from({ length: daysIn(y, m) }, (_, i) => String(i + 1));
  // 달 · 해를 바꿔 그 날이 없어지면(2월 30일) 그 달 마지막 날로
  const set = (ny: string, nm: string, nd: string) => setYmd([ny, nm, String(Math.min(Number(nd), daysIn(ny, nm)))]);
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <div className="sm:hidden">
        <WheelPicker
          label="생년월일"
          value={[y, m, d]}
          onValueChange={([ny, nm, nd]) => set(ny!, nm!, nd!)}
          columns={[
            { id: 'y', label: '년', options: YEARS.map((v) => ({ value: v, label: `${v}년` })) },
            { id: 'm', label: '월', options: MONTHS.map((v) => ({ value: v, label: `${v}월` })) },
            { id: 'd', label: '일', options: days.map((v) => ({ value: v, label: `${v}일` })) },
          ]}
        />
      </div>
      <div role="group" aria-label="생년월일" className="hidden grid-cols-[3fr_2fr_2fr] gap-2 sm:grid">
        <Select label="년" options={YEARS.map((v) => ({ value: v, label: `${v}년` }))} value={y} onValueChange={(v) => set(v, m, d)} reserveHelp={false} />
        <Select label="월" options={MONTHS.map((v) => ({ value: v, label: `${v}월` }))} value={m} onValueChange={(v) => set(y, v, d)} reserveHelp={false} />
        <Select label="일" options={days.map((v) => ({ value: v, label: `${v}일` }))} value={d} onValueChange={(v) => set(y, m, v)} reserveHelp={false} />
      </div>
      <p aria-live="polite" className="text-caption text-text-muted">
        {y}년 {m}월 {d}일
      </p>
    </div>
  );
}

export default function WheelPickerPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { WheelPicker } from '@tenseigo/ui/inputs/WheelPicker';" />
      <Section title="예제">
        <Example
          title="열 하나"
          code={{
            web: `const [value, setValue] = useState(['15']);
<WheelPicker label="하루 학습 목표" columns={[{ id: 'min', label: '학습 시간', options: MINUTES }]} value={value} onValueChange={setValue} />`,
            swift: `@State private var goal = "15"

TWheelPicker("하루 학습 목표", columns: [.init(id: "min", label: "학습 시간", options: minutes)], value: [$goal])`,
            kotlin: `var value by remember { mutableStateOf(listOf("15")) }

TWheelPicker(label = "하루 학습 목표", columns = listOf(WheelColumn("min", "학습 시간", minutes)), value = value, onValueChange = { value = it })`,
          }}
        >
          <GoalDemo />
        </Example>
        <Example
          title="열 여럿"
          description="가운데 줄 띠는 모든 열에 걸칩니다. 열마다 따로 굴리고, Tab 으로 열 사이를 옮깁니다."
          code={{
            web: `<WheelPicker label="복습 일정" columns={[{ id: 'day', label: '요일', options: DAYS }, { id: 'count', label: '단어 수', options: COUNT }]} value={value} onValueChange={setValue} />`,
            swift: `TWheelPicker("복습 일정", columns: [.init(id: "day", label: "요일", options: days), .init(id: "count", label: "단어 수", options: counts)], value: [$day, $count])`,
            kotlin: `TWheelPicker(label = "복습 일정", columns = listOf(WheelColumn("day", "요일", days), WheelColumn("count", "단어 수", counts)), value = value, onValueChange = { value = it })`,
          }}
        >
          <TwoColumnDemo />
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={3}>
          <Variant label="rows 5 (기본)">
            <WheelPicker label="학습 시간" columns={[{ id: 'm', label: '학습 시간', options: MINUTES }]} defaultValue={['20']} />
          </Variant>
          <Variant label="rows 3" note="좁은 시트 안">
            <WheelPicker label="학습 시간" rows={3} columns={[{ id: 'm', label: '학습 시간', options: MINUTES }]} defaultValue={['20']} />
          </Variant>
          <Variant label="disabled option" note="토요일은 고를 수 없음">
            <WheelPicker label="요일" columns={[{ id: 'd', label: '요일', options: DAYS.map((d) => ({ ...d, disabled: d.value === '토' })) }]} defaultValue={['금']} />
          </Variant>
          <Variant label="disabled">
            <WheelPicker label="학습 시간" disabled columns={[{ id: 'm', label: '학습 시간', options: MINUTES }]} defaultValue={['20']} />
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="만들어 쓰는 예" description="공유 부품만 조합한 화면 조각입니다.">
        <Example
          align="stretch"
          title="생년월일"
          description="휴대폰은 바퀴 세 열(년 · 월 · 일), 넓은 화면은 Select 셋입니다. 같은 값을 쓰고 CSS 로 하나만 보입니다. 달이나 해를 바꿔 그 날이 없어지면(2월 30일) 그 달 마지막 날로 맞춥니다. 해 목록은 고정 범위라 그리는 중에 오늘 날짜를 읽지 않습니다."
          code={{
            web: `<div className="sm:hidden">
  <WheelPicker label="생년월일" value={[y, m, d]} onValueChange={([y, m, d]) => set(y, m, d)}
    columns={[{ id: 'y', label: '년', options: years }, { id: 'm', label: '월', options: months }, { id: 'd', label: '일', options: daysOf(y, m) }]} />
</div>
<div role="group" aria-label="생년월일" className="hidden sm:grid grid-cols-[3fr_2fr_2fr] gap-2">
  <Select label="년" options={years} value={y} onValueChange={(v) => set(v, m, d)} />
  <Select label="월" options={months} value={m} onValueChange={(v) => set(y, v, d)} />
  <Select label="일" options={daysOf(y, m)} value={d} onValueChange={(v) => set(y, m, v)} />
</div>`,
            swift: `// snippet: partial
ViewThatFits(in: .horizontal) {
  HStack { TSelect("년", options: years, value: $y); TSelect("월", options: months, value: $m); TSelect("일", options: daysOf(y, m), value: $d) }
  TWheelPicker("생년월일", columns: [years, months, daysOf(y, m)], value: $ymd)
}
.onChange(of: [y, m]) { d = min(d, daysIn(y, m)) }`,
            kotlin: `BoxWithConstraints {
  if (maxWidth >= TenseigoBreakpoint.sm) Row { TSelect(label = "년", options = years, value = y, onValueChange = { set(it, m, d) }); TSelect(label = "월", …); TSelect(label = "일", …) }
  else TWheelPicker(label = "생년월일", columns = listOf(years, months, daysOf(y, m)), value = listOf(y, m, d), onValueChange = { (y, m, d) -> set(y, m, d) })
}`,
          }}
        >
          <BirthDemo />
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>
      <Section title="접근성 · 키보드">
        <A11yNotes
          items={[
            '열 하나가 스핀 버튼 하나입니다. "학습 시간, 15분, 스핀 버튼" 처럼 고른 줄만 읽고, 줄 하나하나는 읽지 않습니다.',
            '↑ 다음 값 · ↓ 이전 값(스핀 버튼 규칙), PageUp · PageDown 다섯 줄, Home · End 처음 · 끝. 비활성 줄은 건너뜁니다.',
            '손가락으로 굴리는 대신 줄을 눌러도 그 줄로 갑니다. 동작 줄이기에서는 키보드 · 줄 누름이 굴러가지 않고 바로 옮겨 갑니다.',
          ]}
        />
      </Section>
      <Section title="플랫폼 계약">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
