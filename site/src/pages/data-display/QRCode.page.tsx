import { Link } from '@tenseigo/ui/actions/Link';
import { QRCode } from '@tenseigo/ui/data-display/QRCode';
import contract from '@tenseigo/ui/data-display/QRCode.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'QRCode',
  category: 'data-display',
  order: 41,
  description: '주소나 글을 담은 QR 코드 그림. 둘레에 규격의 빈 칸 4칸을 두고, 어두운 화면에서도 밝은 바탕에 검은 칸으로 그립니다. 계산만 하는 부품이라 서버 그림과 같습니다.',
  status: 'beta',
};

const URL_SAMPLE = 'https://tenseigo.app/download';

export default function QRCodePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { QRCode } from '@tenseigo/ui/data-display/QRCode';" />

      <Section title="예제">
        <Example
          title="앱 내려받기 — 주소도 함께"
          description="QR 만으로는 화면 읽기 프로그램 사용자가 주소를 알 수 없습니다. 옆에 링크를 같이 두고, label 로 무엇으로 가는 코드인지 알려 줍니다."
          code={{
            web: `<QRCode value="${URL_SAMPLE}" label="Tenseigo 앱 내려받기 QR 코드" />
<Link href="${URL_SAMPLE}">tenseigo.app/download</Link>`,
            swift: `TQRCode(value: "${URL_SAMPLE}", label: "Tenseigo 앱 내려받기 QR 코드")
Link("tenseigo.app/download", destination: URL(string: "${URL_SAMPLE}")!)`,
            kotlin: `TQRCode(value = "${URL_SAMPLE}", label = "Tenseigo 앱 내려받기 QR 코드")
TLink(text = "tenseigo.app/download", href = "${URL_SAMPLE}")`,
          }}
        >
          <div className="flex flex-col items-center gap-3">
            <QRCode value={URL_SAMPLE} label="Tenseigo 앱 내려받기 QR 코드" />
            <Link href={URL_SAMPLE}>tenseigo.app/download</Link>
          </div>
        </Example>
      </Section>

      <Section title="오류 정정 수준 · 크기">
        <VariantGrid columns={4}>
          <Variant label="L" note="칸이 가장 적다">
            <QRCode value={URL_SAMPLE} level="L" size={112} />
          </Variant>
          <Variant label="M" note="기본">
            <QRCode value={URL_SAMPLE} level="M" size={112} />
          </Variant>
          <Variant label="H" note="가운데를 가려도 읽힌다">
            <QRCode value={URL_SAMPLE} level="H" size={112} />
          </Variant>
          <Variant label="한글 · 가나" note="UTF-8">
            <QRCode value="일본어로 인사하기 — こんにちは" size={112} />
          </Variant>
          <Variant label="tooLong" note="담을 수 없는 길이 — 그림 대신 안내">
            <QRCode value={'a'.repeat(3000)} size={112} />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            'role="img" 와 label(기본 「QR 코드」)로 읽힙니다. 담긴 주소는 그림만으로 전해지지 않으니 링크나 글로 같이 보여 주세요.',
            '어두운 화면에서도 밝은 바탕에 검은 칸입니다. 색을 뒤집은 QR 은 못 읽는 스캐너가 있습니다.',
            '칸 하나가 3px 보다 작으면 화면에서 잘 읽히지 않습니다. 주소가 길수록 size 를 키우세요.',
            '담을 수 있는 길이는 UTF-8 로 L 2953 · M 2331 · Q 1663 · H 1273 바이트입니다(한글 · 가나는 한 글자 3바이트). 넘으면 같은 크기의 칸에 「QR 코드를 만들지 못했어요」 안내를 보이고 그렇게 읽어 줍니다.',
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
