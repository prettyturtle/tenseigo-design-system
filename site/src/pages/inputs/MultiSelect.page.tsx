import { MultiSelect } from '@tenseigo/ui/inputs/MultiSelect';
import contract from '@tenseigo/ui/inputs/MultiSelect.contract.json';
import { Filter } from 'lucide-react';
import { useState } from 'react';
import { asset, ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'MultiSelect',
  category: 'inputs',
  order: 9.5,
  description: '여러 개 고르기 — Select 와 같은 칸을 누르면 목록이 열리고, 고를 때마다 ✓ 가 켜지고 꺼집니다. 고른 것은 칸 안에 지울 수 있는 태그로, 많으면 "N개 선택됨" 으로 보입니다.',
  status: 'beta',
};

const PEOPLE = [
  { value: 'sakura', label: '사쿠라', avatar: { name: '사쿠라', src: asset('/characters/sakura.png') }, description: '소꿉친구 · 유치원부터' },
  { value: 'kenta', label: '켄타', avatar: { name: '켄타', src: asset('/characters/kenta.png') }, description: '초등학교 친구 · 게임을 좋아해요' },
  { value: 'tanaka', label: '다나카 선생님', avatar: { name: '다나카', src: asset('/characters/tanaka.png') }, description: '중학교 담임' },
  { value: 'daichi', label: '다이치 선배', avatar: { name: '다이치', src: asset('/characters/daichi.png') }, description: '야구부 · 중학교 2학년' },
];


const STATUS = [
  { value: 'draft', label: '초안' },
  { value: 'review', label: '검수 중' },
  { value: 'polishing', label: '편집 중' },
  { value: 'audio', label: '음성 제작' },
  { value: 'ready', label: '배포 대기' },
  { value: 'published', label: '배포됨' },
];
const SPEAKERS = [
  { value: 'haru', label: '하루', group: '이 장면 등장인물' },
  { value: 'aoi', label: '아오이', group: '이 장면 등장인물' },
  { value: 'sakura', label: '사쿠라', keywords: ['さくら'], group: '다른 인물' },
  { value: 'ken', label: '켄', keywords: ['けん'], group: '다른 인물' },
  { value: 'mio', label: '미오', keywords: ['みお'], group: '다른 인물' },
];

function FilterDemo() {
  const [v, setV] = useState<string[]>(['review']);
  return (
    <div className="w-full max-w-sm">
      <MultiSelect label="상태" options={STATUS} value={v} onValueChange={setV} leadingIcon={Filter} help={v.length ? undefined : '상태를 고르지 않으면 모두 보여요'} />
    </div>
  );
}

export default function MultiSelectPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { MultiSelect } from '@tenseigo/ui/inputs/MultiSelect';" />
      <Section title="예제">
        <Example
          description="백오피스 목록의 상태 필터. 목록은 고르는 동안 열려 있고, 칸 안 태그의 × 로 바로 뺄 수 있습니다. 둘을 넘게 고르면 태그 대신 「N개 선택됨」 으로 줄입니다(maxTags)."
          code={{
            web: `const [status, setStatus] = useState<string[]>(['review']);
<MultiSelect label="상태" options={STATUS} value={status} onValueChange={setStatus} leadingIcon={Filter} />`,
            swift: `@State private var status: [String] = ["review"]   // 고른 순서대로

TMultiSelect("상태", options: statusOptions, selection: $status, leadingIcon: .filter)`,
            kotlin: `var status by remember { mutableStateOf(setOf("review")) }

TMultiSelect(label = "상태", options = statusOptions, value = status, onValueChange = { status = it }, leadingIcon = TIcons.Filter)`,
          }}
        >
          <FilterDemo />
        </Example>
        <Example
          title="찾아 고르기 · 최대 개수"
          description="searchable 이면 글자를 쳐서 목록을 좁힙니다(Combobox 와 같이 입력기 변환이 끝난 뒤에 좁힘). 글자 칸이 비었을 때 Backspace 는 마지막으로 고른 것을 뺍니다. max 에 닿으면 나머지 칸은 고를 수 없고 도움말 줄에 알립니다."
          code={{
            web: `<MultiSelect label="말하는 사람" options={SPEAKERS} searchable max={3} placeholder="이름으로 검색" />`,
            swift: `TMultiSelect("말하는 사람", options: speakers, selection: $speakers, searchable: true, max: 3, placeholder: "이름으로 검색")`,
            kotlin: `TMultiSelect(label = "말하는 사람", options = speakers, value = picked, onValueChange = { picked = it }, searchable = true, max = 3, placeholder = "이름으로 검색")`,
          }}
        >
          <MultiSelect className="w-80" label="말하는 사람" options={SPEAKERS} defaultValue={['haru']} searchable max={3} placeholder="이름으로 검색" />
        </Example>
        <Example
          title="얼굴 · 설명이 있는 칸 · 휴대폰에서는 아래 시트로"
          description="avatar · thumbnail · description 은 Select 와 같습니다. presentation=&quot;auto&quot; 면 휴대폰에서 아래 시트로 열고, 고르는 동안 열려 있다가 닫기(×) · 바깥 누름 · Esc 로 닫습니다. 이 예제는 넓은 화면에서도 보이게 presentation=&quot;sheet&quot; 로 고정했습니다. 열린 채 기기를 돌리거나 창 크기가 바뀌어도 연 모양을 지킵니다."
          code={{
            web: `<MultiSelect label="함께 등장하는 인물" options={people} presentation="auto" />`,
            swift: `TMultiSelect("함께 등장하는 인물", options: people, selection: $cast, presentation: .auto)`,
            kotlin: `TMultiSelect(label = "함께 등장하는 인물", options = people, value = cast, onValueChange = { cast = it }, presentation = TPresentation.Auto)`,
          }}
        >
          <MultiSelect className="w-80" label="함께 등장하는 인물" options={PEOPLE} defaultValue={['sakura']} presentation="sheet" />
        </Example>
        <Example
          title="모두 보이기 · 여러 줄 (wrapTags)"
          description="wrapTags 면 고른 것을 「N개 선택됨」 으로 줄이지 않고 모두 태그로 보이며, 칸이 여러 줄로 자랍니다(TagInput 과 같은 칸). 찾기 칸은 태그 뒤 남은 자리에 섭니다. 목록이 길어 열어서는 무엇을 골랐는지 찾기 어려운 곳(장면의 사용 어휘 · 등장인물)과, 바꿀 수 없을 때(disabled)도 붙은 것을 보여야 하는 곳에 씁니다."
          code={{
            web: `<MultiSelect label="사용 어휘" options={words} searchable wrapTags max={20} />`,
            swift: `TMultiSelect("사용 어휘", options: words, selection: $words, searchable: true, max: 20, wrapTags: true)`,
            kotlin: `TMultiSelect(label = "사용 어휘", options = words, value = picked, onValueChange = { picked = it }, searchable = true, max = 20, wrapTags = true)`,
          }}
        >
          <div className="flex w-full flex-col gap-4 sm:flex-row">
            <MultiSelect className="w-full sm:w-80" label="말하는 사람" options={SPEAKERS} defaultValue={['haru', 'aoi', 'sakura', 'ken', 'mio']} searchable wrapTags placeholder="이름으로 검색" />
            <MultiSelect className="w-full sm:w-80" label="상태 (바꿀 수 없음)" options={STATUS} defaultValue={['draft', 'review', 'polishing', 'ready']} wrapTags disabled />
          </div>
        </Example>
        <Example
          title="태그 색 (tagTone) · 칸 id · 칸의 lang"
          description="tagTone 으로 고른 것 태그의 색을 Tag 의 tone 중에서 고릅니다(기본 neutral). id 는 칸(버튼, 찾기를 켜면 찾기 칸)에 붙어 오류 요약의 링크가 이 칸으로 포커스를 옮깁니다. 칸에 lang 을 주면 목록의 라벨에 lang 속성이 붙습니다."
          code={{
            web: `<MultiSelect
  id="speakers"
  label="말하는 사람"
  options={[{ value: 'sakura', label: 'さくら', lang: 'ja' }, …]}
  tagTone="accent"
/>`,
            swift: `TMultiSelect("말하는 사람", options: speakers, selection: $picked, tagTone: .accent)`,
            kotlin: `TMultiSelect(label = "말하는 사람", options = speakers, value = picked, onValueChange = { picked = it }, tagTone = TTagTone.Accent)`,
          }}
        >
          <MultiSelect
            className="w-80"
            id="doc-multiselect-speakers"
            label="말하는 사람"
            tagTone="accent"
            defaultValue={['sakura']}
            options={[
              { value: 'sakura', label: 'さくら', lang: 'ja' },
              { value: 'daichi', label: 'だいち', lang: 'ja' },
              { value: 'yuna', label: 'ゆな', lang: 'ja' },
            ]}
          />
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={3}>
          <Variant label="default">
            <MultiSelect className="w-full" label="상태" options={STATUS} help="안 골랐을 때" />
          </Variant>
          <Variant label="filled">
            <MultiSelect className="w-full" label="상태" options={STATUS} defaultValue={['draft', 'ready']} help="태그 둘" />
          </Variant>
          <Variant label="summary">
            <MultiSelect className="w-full" label="상태" options={STATUS} defaultValue={['draft', 'review', 'ready']} help="maxTags 를 넘으면" />
          </Variant>
          <Variant label="focused">
            <MultiSelect className="w-full" label="상태" options={STATUS} defaultValue={['draft']} focusVisual help="포커스 고리" />
          </Variant>
          <Variant label="error">
            <MultiSelect className="w-full" label="상태" options={STATUS} status="error" help="하나 이상 선택해 주세요" />
          </Variant>
          <Variant label="disabled">
            <MultiSelect className="w-full" label="상태" options={STATUS} defaultValue={['published']} disabled help="바꿀 수 없어요" />
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="접근성">
        <ul className="list-disc space-y-1 pl-5 text-label text-text-muted">
          <li>칸은 combobox, 목록은 aria-multiselectable 인 listbox 입니다. 포커스는 칸에 남고 목록 칸은 aria-activedescendant 로 가리킵니다.</li>
          <li>Enter(찾기가 아니면 Space 도)로 고르고 빼며, 목록은 닫히지 않습니다. Esc 로 닫고 Tab 으로 다음 칸에 갑니다.</li>
          <li>칸은 「라벨 + N개 선택됨」 으로 읽히고, 태그의 × 는 「이름 지우기」 로 읽힙니다. 태그를 지우면 포커스는 칸으로 돌아옵니다.</li>
          <li>태그를 줄일지는 개수(maxTags)로 정합니다 — 첫 화면을 서버와 같게 그리려고 너비를 재지 않습니다.</li>
        </ul>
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
