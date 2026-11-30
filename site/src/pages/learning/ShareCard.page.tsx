import { ShareCard } from '@tenseigo/ui/learning/ShareCard';
import contract from '@tenseigo/ui/learning/ShareCard.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'ShareCard',
  category: 'learning',
  order: 33,
  description: '축하 카드. 상장 · 졸업장 · 연속 등교 고비를 3:4 틀에 그리고, 버튼을 누를 때만 이미지로 만들어 공유 창이나 내려받기를 엽니다.',
  status: 'beta',
};

function Live() {
  const [last, setLast] = useState('');
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <ShareCard
        variant="certificate"
        titleJa="表彰状"
        recipient="하루"
        body="한 학기 동안 하루도 빠지지 않고 등교했으므로 이 상장을 줍니다."
        date="2027년 3월 20일"
        issuer="하루노 중학교"
        fileName="개근상-하루"
        onExport={(how) => setLast(how === 'share' ? '공유 창을 열었어요' : '내려받았어요')}
      />
      <span className="text-caption text-text-subtle">{last}</span>
    </div>
  );
}

export default function ShareCardPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { ShareCard } from '@tenseigo/ui/learning/ShareCard';" />

      <Section title="예제">
        <Example
          description="버튼을 누르면 화면의 카드를 그대로(지금 모드·계절 색과 글꼴로) 1200×1600 이미지로 만듭니다. 휴대폰처럼 파일 공유가 되면 공유 창, 아니면 내려받기입니다. 날짜는 부모가 언어·시간대를 정해 만든 글자를 넘깁니다 — 실제 앱에서는 학습 기록의 상장(stickers)에서 옵니다."
          code={{
            web: `<ShareCard
  variant="certificate"
  titleJa="表彰状"
  recipient="하루"
  body="한 학기 동안 하루도 빠지지 않고 등교했으므로 이 상장을 줍니다."
  date={formatDate(awardedAt, locale, timeZone)}
  issuer="하루노 중학교"
  onExport={track}
/>`,
            swift: `TShareCard(
  variant: .certificate,
  recipient: "하루",
  titleJa: "表彰状",
  body: "한 학기 동안 하루도 빠지지 않고 등교했으므로 이 상장을 줍니다.",
  date: awardedAt.formatted(date: .long, time: .omitted),
  issuer: "하루노 중학교"
)`,
            kotlin: `TShareCard(
  variant = ShareCardVariant.Certificate,
  recipient = "하루",
  titleJa = "表彰状",
  body = "한 학기 동안 하루도 빠지지 않고 등교했으므로 이 상장을 줍니다.",
  date = formatDate(awardedAt),
  issuer = "하루노 중학교",
)`,
          }}
        >
          <Live />
        </Example>
      </Section>

      <Section title="변형">
        <VariantGrid columns={3}>
          <Variant label="certificate" note="상장 · 秀">
            <ShareCard variant="certificate" titleJa="表彰状" recipient="하루" body="통지표 다섯 칸을 모두 5로 채웠습니다." date="2027년 7월 20일" issuer="하루노 중학교" />
          </Variant>
          <Variant label="diploma" note="졸업장 · 祝">
            <ShareCard variant="diploma" titleJa="卒業証書" recipient="하루" body="중학교 세 해를 모두 마쳤으므로 이를 증명합니다." date="2028년 3월 18일" issuer="하루노 중학교" />
          </Variant>
          <Variant label="streak" note="연속 등교 · 皆勤">
            <ShareCard variant="streak" titleJa="連続登校" days={100} recipient="하루" body="백 일 동안 매일 등교했어요." date="2027년 6월 1일" />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '카드는 그림 하나(img)로, 제목 · 이름 · 본문 · 날짜를 이어서 읽습니다.',
            '버튼은 처음에 「이미지 저장」이고, 화면이 뜬 뒤 파일 공유가 되는 기기면 「이미지 공유」로 바뀝니다. 서버 그림과 첫 화면은 늘 같습니다.',
            '만드는 중 · 저장함 · 공유함 · 실패를 버튼 아래 한 줄로 조용히 읽어 줍니다. 공유 창을 닫으면 아무것도 띄우지 않습니다.',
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
