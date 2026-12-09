import { Card } from '@tenseigo/ui/data-display/Card';
import { Carousel } from '@tenseigo/ui/data-display/Carousel';
import contract from '@tenseigo/ui/data-display/Carousel.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Carousel',
  category: 'data-display',
  order: 24,
  description: '옆으로 밀어 넘기는 카드 묶음. 장마다 멈추고 아래 점이 지금 장을 보여 줍니다. 마우스가 있는 기기에는 이전 · 다음 단추가 있고, 자동 재생은 기본으로 없습니다.',
  status: 'beta',
};

const SCENES = [
  { title: '첫 등교', description: '중1 1학기 · 3번째 장면' },
  { title: '동아리 고르기', description: '중1 1학기 · 4번째 장면' },
  { title: '도서관에서', description: '중1 1학기 · 5번째 장면' },
  { title: '체육 대회', description: '중1 1학기 · 6번째 장면' },
  { title: '여름 방학 전날', description: '중1 1학기 · 7번째 장면' },
];

const slides = SCENES.map((s) => <Card key={s.title} variant="filled" title={s.title} description={s.description} className="h-full" />);

function Controlled() {
  const [i, setI] = useState(0);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Carousel label="이번 주 장면" slides={slides} index={i} onIndexChange={setI} />
      <p className="text-caption text-text-muted">지금 장: {i + 1}</p>
    </div>
  );
}

export default function CarouselPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Carousel } from '@tenseigo/ui/data-display/Carousel';" />

      <Section title="예제">
        <Example
          title="이번 주 장면"
          description="손가락으로 밀면 장마다 멈춥니다. 다음 장 가장자리가 살짝 보여 넘길 수 있음을 알립니다(peek). 지금 장은 스크롤 자리로 정해져 onIndexChange 로 알려 줍니다."
          code={{
            web: `<Carousel label="이번 주 장면" slides={scenes.map((s) => <Card variant="filled" title={s.title} description={s.description} />)} index={i} onIndexChange={setI} />`,
            swift: `TCarousel("이번 주 장면", index: $i) { ForEach(scenes) { s in TCard(variant: .filled, title: s.title, description: s.description) } }`,
            kotlin: `TCarousel(label = "이번 주 장면", count = scenes.size, index = i, onIndexChange = { i = it }) { page -> TCard(title = scenes[page].title, description = scenes[page].description, variant = CardVariant.Filled) }`,
          }}
        >
          <Controlled />
        </Example>
        <Example
          title="자동 재생"
          description="autoplay 를 주면 그 간격으로 넘기고, 마지막 다음은 첫 장입니다. 마우스를 올리거나 안에 포커스가 있거나 동작 줄이기면 멈추고, 멈춤 단추를 함께 둡니다. 꼭 필요할 때만 씁니다."
          code={{
            web: `<Carousel label="소식" slides={news} autoplay={5000} peek={false} />`,
            swift: `TCarousel("소식", autoplay: .seconds(5), peek: false) { … }`,
            kotlin: `TCarousel(label = "소식", count = news.size, autoplayMillis = 5000, peek = false) { … }`,
          }}
        >
          <div className="w-full max-w-md">
            <Carousel label="소식" slides={slides.slice(0, 3)} autoplay={5000} peek={false} />
          </div>
        </Example>
      </Section>

      <Section title="접근성">
        <ul className="list-disc space-y-1 pl-5 text-[15px] leading-[24px] text-text-muted">
          <li>묶음은 「캐러셀」, 장마다 「슬라이드, 1/5」 처럼 읽힙니다.</li>
          <li>구르는 칸에 포커스를 두고 ← → 로 넘기고, Home · End 로 처음 · 끝 장에 갑니다.</li>
          <li>점은 보여 주기만 합니다. 넘기기는 밀기 · 단추 · 키보드로 합니다.</li>
          <li>자동 재생은 기본으로 끕니다. 켜면 멈춤 단추가 생기고, 동작 줄이기에서는 아예 넘기지 않습니다.</li>
        </ul>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/data-display/Carousel.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
