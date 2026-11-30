import { SegmentedControl } from '@tenseigo/ui/inputs/SegmentedControl';
import { SeasonParticles, type ParticleDensity } from '@tenseigo/ui/feedback/SeasonParticles';
import contract from '@tenseigo/ui/feedback/SeasonParticles.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'SeasonParticles',
  category: 'feedback',
  order: 40,
  description: '칸 위에 계절 조각(봄 꽃잎 · 여름 반딧불 · 가을 단풍 · 겨울 눈)을 계속 내리는 장식 층. 읽어 주지 않고 누름을 가로막지 않으며, 동작 줄이기에서는 그리지 않습니다.',
  status: 'beta',
};

type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';

function Demo() {
  const [season, setSeason] = useState<SeasonId>('spring');
  const [density, setDensity] = useState<ParticleDensity>('normal');
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <SegmentedControl
          label="계절"
          value={season}
          onValueChange={(v) => setSeason(v as SeasonId)}
          options={[
            { value: 'spring', label: '봄' },
            { value: 'summer', label: '여름' },
            { value: 'autumn', label: '가을' },
            { value: 'winter', label: '겨울' },
          ]}
        />
        <SegmentedControl
          label="빽빽함"
          value={density}
          onValueChange={(v) => setDensity(v as ParticleDensity)}
          options={[
            { value: 'sparse', label: '드물게' },
            { value: 'normal', label: '보통' },
            { value: 'dense', label: '빽빽하게' },
          ]}
        />
      </div>
      <div className="relative grid h-64 place-items-center overflow-hidden rounded-xl bg-wash">
        <SeasonParticles season={season} density={density} />
        <p className="relative text-title text-text">오늘도 한 장면</p>
      </div>
    </div>
  );
}

export default function SeasonParticlesPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { SeasonParticles, type ParticleDensity } from '@tenseigo/ui/feedback/SeasonParticles';" />

      <Section title="예제">
        <Example
          align="stretch"
          title="첫 화면 배경"
          description="부모(position: relative)를 가득 덮습니다. 계절을 주지 않으면 지금 모드의 계절을 따르고, 색은 그 모드의 강조색입니다. 축하 창(Dialog celebration)의 조각과 같은 그림입니다."
          code={{
            web: `<section className="relative overflow-hidden">
  <SeasonParticles density="normal" />
  <Hero … />
</section>`,
            swift: `ZStack {
  Hero(…)
  TSeasonParticles(density: .normal).allowsHitTesting(false)
}`,
            kotlin: `Box {
  Hero(…)
  TSeasonParticles(density = TParticleDensity.Normal, modifier = Modifier.matchParentSize())
}`,
          }}
        >
          <Demo />
        </Example>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '장식이라 aria-hidden 이고 pointer-events: none 이라 아래 버튼 · 링크를 가로막지 않습니다.',
            '동작 줄이기에서는 아무것도 그리지 않습니다. 서버 그림에도 없고, 화면이 뜬 뒤에 시작합니다.',
            '칸이 화면 밖으로 나가면 그리기를 멈춥니다.',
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
