import { TagInput } from '@tenseigo/ui/inputs/TagInput';
import contract from '@tenseigo/ui/inputs/TagInput.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'TagInput',
  category: 'inputs',
  order: 20,
  description: '태그 입력 — 글자를 치고 Enter 나 쉼표를 누르면 지울 수 있는 태그가 됩니다. 겹치는 태그는 더하지 않고, 쉼표로 이은 글을 붙여넣으면 나눠 넣습니다.',
  status: 'beta',
};

const SUGGEST = ['봄', '여름', '가을', '겨울', '방학', '동아리', '배구부', '문화제', '수학여행'];

function TagsDemo() {
  const [tags, setTags] = useState(['배구부', '봄']);
  return (
    <div className="w-full max-w-md">
      <TagInput label="장면 태그" value={tags} onValueChange={setTags} help="빈 칸에서 Backspace 를 누르면 마지막 태그를 지워요" />
    </div>
  );
}

export default function TagInputPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { TagInput } from '@tenseigo/ui/inputs/TagInput';" />
      <Section title="예제">
        <Example
          description="Enter · 쉼표로 넣고, 빈 칸에서 Backspace 로 마지막 태그를 지웁니다. 「봄, 여름, 가을」 처럼 쉼표로 이은 글을 붙여넣으면 셋으로 나눠 넣습니다. 일본어 입력기 변환 중 Enter 는 넣기가 아닙니다. 앱에서는 칸을 떠날 때 친 글을 태그로 넣고, onNext 를 주면 빈 칸에서 Return 으로 다음 칸에 갑니다."
          code={{
            web: `const [tags, setTags] = useState(['배구부', '봄']);
<TagInput label="장면 태그" value={tags} onValueChange={setTags} />`,
            swift: `@State private var tags = ["배구부", "봄"]

TTagInput("장면 태그", tags: $tags)`,
            kotlin: `var tags by remember { mutableStateOf(listOf("배구부", "봄")) }

TTagInput(label = "장면 태그", value = tags, onValueChange = { tags = it })`,
          }}
        >
          <TagsDemo />
        </Example>
        <Example
          title="추천 · 최대 개수"
          description="suggestions 를 주면 글자를 칠 때 맞는 추천이 열리고 ↑↓ · Enter 로 넣습니다. 이미 넣은 태그는 추천에서 빠집니다. max 에 닿으면 더 넣지 않고 도움말 줄에 알립니다."
          code={{
            web: `<TagInput label="계절 이벤트" suggestions={['봄', '여름', '가을', '겨울', …]} max={4} />`,
            swift: `TTagInput("계절 이벤트", tags: $events, suggestions: ["봄", "여름", "가을", "겨울"], max: 4)`,
            kotlin: `TTagInput(label = "계절 이벤트", value = events, onValueChange = { events = it }, suggestions = listOf("봄", "여름", "가을", "겨울"), max = 4)`,
          }}
        >
          <TagInput className="w-full max-w-md" label="계절 이벤트" suggestions={SUGGEST} defaultValue={['봄']} max={4} />
        </Example>
      </Section>
      <Section title="상태" description="태그가 한 줄을 넘으면 상자가 아래로 자랍니다. 높이는 입력칸 높이부터 시작합니다.">
        <VariantGrid columns={3}>
          <Variant label="default">
            <TagInput className="w-full" label="태그" help="태그가 없을 때" />
          </Variant>
          <Variant label="filled">
            <TagInput className="w-full" label="태그" defaultValue={['문형', '배구부', '방과 후', '선배']} help="여러 줄로 자람" />
          </Variant>
          <Variant label="focused">
            <TagInput className="w-full" label="태그" defaultValue={['문형']} focusVisual help="포커스 고리" />
          </Variant>
          <Variant label="error">
            <TagInput className="w-full" label="태그" status="error" help="태그를 하나 이상 추가해 주세요" />
          </Variant>
          <Variant label="disabled">
            <TagInput className="w-full" label="태그" defaultValue={['배포됨']} disabled help="바꿀 수 없어요" />
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="접근성">
        <ul className="list-disc space-y-1 pl-5 text-label text-text-muted">
          <li>글자 칸은 라벨로 읽히고, 태그 목록도 같은 라벨로 묶여 읽힙니다. 태그의 × 는 「이름 지우기」 로 읽히며 Tab 으로 닿습니다.</li>
          <li>추천이 있으면 글자 칸이 combobox 가 되고 추천 칸은 aria-activedescendant 로 가리킵니다.</li>
          <li>글자 칸이 비었을 때 Enter 는 폼 제출로 넘깁니다. 입력기 변환 중 Enter 는 넣기가 아닙니다.</li>
          <li>칸을 떠나면 치던 글자도 태그가 됩니다. 태그를 지우면 포커스는 글자 칸으로 돌아옵니다.</li>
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
