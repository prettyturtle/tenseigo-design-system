import { Button } from '@tenseigo/ui/actions/Button';
import { MentionInput, mentionedIds, type MentionOption } from '@tenseigo/ui/inputs/MentionInput';
import contract from '@tenseigo/ui/inputs/MentionInput.contract.json';
import { useState } from 'react';
import { asset, ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'MentionInput',
  category: 'inputs',
  order: 1.3,
  description: '@멘션 글 칸 — 「@」 를 치면 커서 자리에 사람 목록이 뜹니다. 넣은 멘션은 값에 토큰으로 남고, 입력기 조합 중에는 찾지 않습니다.',
  status: 'beta',
  isNew: true,
};

const PEOPLE: MentionOption[] = [
  { id: 'sakura', label: '사쿠라', description: '소꿉친구', avatar: { name: '사쿠라', src: asset('/characters/sakura.png') }, keywords: ['さくら'] },
  { id: 'kenta', label: '켄타', description: '초등학교 친구', avatar: { name: '켄타', src: asset('/characters/kenta.png') }, keywords: ['けんた'] },
  { id: 'tanaka', label: '다나카 선생님', description: '중학교 담임', avatar: { name: '다나카', src: asset('/characters/tanaka.png') } },
  { id: 'daichi', label: '다이치 선배', description: '야구부', avatar: { name: '다이치', src: asset('/characters/daichi.png') } },
];

function CommentDemo() {
  const [markup, setMarkup] = useState('');
  const [sent, setSent] = useState<string | null>(null);
  const ids = mentionedIds(markup);
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <MentionInput label="댓글" options={PEOPLE} value={markup} onValueChange={setMarkup} placeholder="@ 로 친구를 불러 보세요" help={ids.length ? `알림 받을 사람: ${ids.join(', ')}` : '「@사」 를 치면 사쿠라가 나와요'} />
      <Button className="self-start" disabled={!markup.trim()} onClick={() => (setSent(markup), setMarkup(''))}>
        등록
      </Button>
      {sent && (
        <p className="text-caption break-all text-text-muted">
          저장한 값: <code>{sent}</code>
        </p>
      )}
    </div>
  );
}

export default function MentionInputPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { MentionInput } from '@tenseigo/ui/inputs/MentionInput';" />
      <Section title="예제" description="「@」 뒤에 글자를 치면 이름 · 찾을 말로 좁힙니다(입력기 변환이 끝난 뒤). ↑↓ 로 옮기고 Enter 나 Tab 으로 넣고, Esc 로 닫습니다. 멘션 바로 뒤에서 Backspace 를 누르면 멘션이 통째로 지워집니다. 일본어 · 한국어 입력기로 조합하는 동안에는 찾지 않습니다.">
        <Example
          code={{
            web: `<MentionInput
  label="댓글"
  options={[{ id: 'sakura', label: '사쿠라', avatar: { name: '사쿠라', src }, keywords: ['さくら'] }, …]}
  value={markup}                 // '고마워 @[사쿠라](sakura)!'
  onValueChange={setMarkup}
/>
const notify = mentionedIds(markup)   // ['sakura'] — 서버는 받을 수 있는 사람인지 다시 확인`,
            swift: `TMentionInput("댓글", options: people, value: $markup)   // 같은 토큰 「@[이름](id)」
let notify = TMention.ids(in: markup)`,
            kotlin: `TMentionInput(label = "댓글", options = people, value = markup, onValueChange = { markup = it })
val notify = Mention.ids(markup)`,
          }}
        >
          <CommentDemo />
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={3}>
          <Variant label="default">
            <MentionInput className="w-full" label="메모" options={PEOPLE} placeholder="@ 로 부르기" />
          </Variant>
          <Variant label="filled">
            <MentionInput className="w-full" label="메모" options={PEOPLE} defaultValue="@[켄타](kenta) 내일 같이 가자" />
          </Variant>
          <Variant label="error">
            <MentionInput className="w-full" label="메모" options={PEOPLE} status="error" help="내용을 입력해 주세요" />
          </Variant>
          <Variant label="disabled">
            <MentionInput className="w-full" label="메모" options={PEOPLE} defaultValue="@[켄타](kenta) 고마워" disabled />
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
