import { Button } from '@tenseigo/ui/actions/Button';
import { Image } from '@tenseigo/ui/data-display/Image';
import { SignaturePad } from '@tenseigo/ui/inputs/SignaturePad';
import contract from '@tenseigo/ui/inputs/SignaturePad.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'SignaturePad',
  category: 'inputs',
  order: 32.5,
  description: '서명 칸 — 손가락 · 펜 · 마우스로 그리고(펜은 힘만큼 굵게), 한 획 되돌리기 · 초기화, 결과는 PNG. 그리기 어려우면 이름을 쳐서 서명합니다.',
  status: 'beta',
  isNew: true,
};

// 저장해 둔 서명 — 획은 칸 폭 · 높이에 대한 비율 점 (p 는 누른 힘)
const SAVED_STROKES = [
  [
    [0.14, 0.6],
    [0.22, 0.36],
    [0.3, 0.62],
    [0.38, 0.4],
    [0.48, 0.6],
    [0.58, 0.42],
    [0.7, 0.58],
    [0.84, 0.46],
  ].map(([x, y]) => ({ x: x!, y: y!, p: 0.5 })),
];

function ConsentDemo() {
  const [png, setPng] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState(false);
  const missing = tried && !png;
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <SignaturePad
        label="보호자 서명"
        onValueChange={(p) => (setPng(p), setDone(false))}
        status={missing ? 'error' : 'default'}
        help={missing ? '서명해 주세요. 그리기 어려우면 「이름 입력」을 눌러 주세요.' : '체험 학습 동의서에 들어가요'}
      />
      <Button className="self-start" onClick={() => (setTried(true), setDone(!!png))}>
        제출
      </Button>
      {done && png && (
        <div className="flex items-center gap-3">
          <span className="shrink-0 text-caption text-text-muted">제출한 서명</span>
          <div className="w-40">
            <Image src={png} alt="제출한 보호자 서명" ratio="3/1" fit="contain" radius="sm" />
          </div>
        </div>
      )}
    </div>
  );
}

export default function SignaturePadPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { SignaturePad } from '@tenseigo/ui/inputs/SignaturePad';" />
      <Section
        title="예제"
        description="꼭 받아야 하는 서명은 「제출」을 눌렀을 때 비어 있으면 status=&quot;error&quot; 와 help 로 알립니다(처음부터 빨갛게 보이지 않게). 결과 PNG 는 밝은 화면 글자색 잉크라 다크 모드에서 서명해도 문서에 그대로 씁니다. 그리기는 포인터로만 하므로 키보드 · 화면 읽기 사용자는 「이름 입력」으로 서명합니다."
      >
        <Example
          code={{
            web: `<SignaturePad
  label="보호자 서명"
  onValueChange={(png) => setSignature(png)}   // 'data:image/png;base64,…' · 비면 null
  status={missing ? 'error' : 'default'}
  help={missing ? '서명해 주세요. 그리기 어려우면 「이름 입력」을 눌러 주세요.' : undefined}
/>`,
            swift: `// snippet: partial
TSignaturePad("보호자 서명", status: missing ? .error : .default, help: help) { png in signature = png }   // 손가락 획을 그려 두고 바뀔 때마다 PNG 로 넘긴다`,
            kotlin: `TSignaturePad(label = "보호자 서명", status = if (missing) FieldStatus.Error else FieldStatus.Default, help = help, onValueChange = { signature = it })`,
          }}
        >
          <ConsentDemo />
        </Example>
      </Section>
      <Section title="저장한 서명 고치기" description="onValueChange 의 둘째 값(방식 · 획 · 이름)을 저장해 두었다가 value 나 defaultValue 로 넘기면 그 서명을 다시 보여 줍니다. 획은 칸에 대한 비율이라 칸 크기가 달라도 같은 서명입니다. 앱은 그은 때의 칸 비율(aspect)도 함께 저장해, 기기를 돌려 칸 폭이 바뀌어도 서명을 늘이지 않고 가운데에 그립니다.">
        <Example
          code={{
            web: `const [sign, setSign] = useState<SignatureValue>(saved)   // { mode, strokes, typed }
<SignaturePad label="서명" value={sign} onValueChange={(png, next) => (setSign(next), setPng(png))} />`,
            swift: `TSignaturePad("서명", value: $sign) { png in signaturePng = png }   // sign: TSignaturePad.Value — 모드 · 획 · 친 이름`,
            kotlin: `TSignaturePad(label = "서명", value = sign, onValueChange = { png, next -> sign = next; signaturePng = png })`,
          }}
        >
          <SignaturePad className="w-full max-w-md" label="서명" defaultValue={{ strokes: SAVED_STROKES }} />
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={2}>
          <Variant label="empty">
            <SignaturePad className="w-full" label="서명" />
          </Variant>
          <Variant label="type" note="이름 입력">
            <SignaturePad className="w-full" label="서명" defaultMode="type" />
          </Variant>
          <Variant label="filled" note="저장한 서명 (defaultValue)">
            <SignaturePad className="w-full" label="서명" defaultValue={{ strokes: SAVED_STROKES }} />
          </Variant>
          <Variant label="error">
            <SignaturePad className="w-full" label="서명" status="error" help="서명해 주세요" />
          </Variant>
          <Variant label="disabled">
            <SignaturePad className="w-full" label="서명" disabled allowTyped={false} />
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
