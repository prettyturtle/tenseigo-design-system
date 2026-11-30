import { Button } from '@tenseigo/ui/actions/Button';
import { NumberStepper } from '@tenseigo/ui/inputs/NumberStepper';
import contract from '@tenseigo/ui/inputs/NumberStepper.contract.json';
import { useEffect, useRef, useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'NumberStepper',
  category: 'inputs',
  order: 12,
  description: '수 고르기 (− 값 +). 폭이 고정이라 9 → 10 처럼 자릿수가 바뀌어도 옆이 밀리지 않습니다. 끝에 닿으면 그쪽 버튼이 꺼집니다.',
  status: 'stable',
};

function GoalDemo() {
  const [n, setN] = useState(9);
  return (
    <div className="flex items-start gap-4">
      <NumberStepper label="하루 새 단어" value={n} onValueChange={setN} min={1} max={30} unit="개" help={n >= 20 ? '많아요! 복습도 챙겨요' : '1–30개'} />
      <NumberStepper label="재생 속도" defaultValue={1} min={0.6} max={1.4} step={0.1} unit="×" />
    </div>
  );
}

/** 장바구니 줄 — 1 에서 − 자리가 삭제 단추, 바꿀 때마다 잠깐 저장 중 */
function CartDemo() {
  const [n, setN] = useState(2);
  const [saving, setSaving] = useState(false);
  const [removed, setRemoved] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const save = (v: number) => {
    setN(v);
    setSaving(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSaving(false), 600);
  };
  if (removed)
    return (
      <div className="flex items-center gap-3">
        <span className="text-body text-text-muted">말차 라테를 장바구니에서 제거했어요</span>
        <Button size="sm" variant="secondary" onClick={() => (setRemoved(false), setN(1))}>
          되돌리기
        </Button>
      </div>
    );
  return <NumberStepper label="말차 라테 수량" value={n} onValueChange={save} min={1} max={10} loading={saving} onRemove={() => setRemoved(true)} help="1개일 때 − 자리가 삭제로 바뀌어요" />;
}

export default function NumberStepperPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { NumberStepper } from '@tenseigo/ui/inputs/NumberStepper';" />
      <Section title="예제">
        <Example
          code={{
            web: `<NumberStepper label="하루 새 단어" value={n} onValueChange={setN} min={1} max={30} unit="개" />`,
            swift: `TNumberStepper("하루 새 단어", value: $n, min: 1, max: 30, unit: "개")`,
            kotlin: `TNumberStepper(label = "하루 새 단어", value = n, onValueChange = { n = it }, min = 1, max = 30, unit = "개")`,
          }}
        >
          <GoalDemo />
        </Example>
      </Section>
      <Section title="삭제 · 저장 중" description="onRemove 를 주면 가장 작을 때 − 자리에 삭제 단추가 옵니다(장바구니 줄). 키보드는 값에서 Delete 입니다. loading 은 바꾼 수를 저장하는 동안 값 자리에 기다림 표시를 두고 단추를 잠급니다 — 폭은 그대로입니다.">
        <Example
          code={{
            web: `<NumberStepper
  label="말차 라테 수량"
  value={qty}
  onValueChange={save}
  min={1}
  max={10}
  loading={saving}
  onRemove={() => removeLine(id)}
/>`,
            swift: `TNumberStepper("말차 라테 수량", value: $qty, min: 1, max: 10, loading: saving, onRemove: { removeLine(id) })`,
            kotlin: `TNumberStepper(label = "말차 라테 수량", value = qty, onValueChange = ::save, min = 1, max = 10, loading = saving, onRemove = { removeLine(id) })`,
          }}
        >
          <CartDemo />
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={4}>
          <Variant label="default">
            <NumberStepper label="반복" defaultValue={3} />
          </Variant>
          <Variant label="atLimit" note="최소에 닿음">
            <NumberStepper label="반복" defaultValue={0} />
          </Variant>
          <Variant label="error">
            <NumberStepper label="반복" defaultValue={12} status="error" help="10번까지예요" />
          </Variant>
          <Variant label="disabled">
            <NumberStepper label="반복" defaultValue={3} disabled />
          </Variant>
          <Variant label="removable" note="onRemove + 최소">
            <NumberStepper label="수량" defaultValue={1} min={1} onRemove={() => {}} />
          </Variant>
          <Variant label="loading">
            <NumberStepper label="수량" defaultValue={2} min={1} loading />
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
