import { InlineEdit } from '@tenseigo/ui/inputs/InlineEdit';
import contract from '@tenseigo/ui/inputs/InlineEdit.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'InlineEdit',
  category: 'inputs',
  order: 21,
  description: '제자리 편집 — 평소에는 글자로 보이고, 누르거나 Enter 를 치면 같은 자리 같은 크기의 입력칸이 됩니다. Enter · 칸 밖으로 나가면 저장, Esc 는 취소입니다.',
  status: 'beta',
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function TitleDemo() {
  const [title, setTitle] = useState('봄 소풍 — 벚꽃 아래에서');
  return (
    <div className="w-full max-w-md text-title font-bold">
      <InlineEdit
        label="장면 제목"
        value={title}
        onValueChange={setTitle}
        onSave={async () => {
          await wait(800);
        }}
      />
    </div>
  );
}

export default function InlineEditPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { InlineEdit } from '@tenseigo/ui/inputs/InlineEdit';" />
      <Section title="예제">
        <Example
          description="장면 편집기의 제목. 글자 크기는 감싼 요소를 따르고, 읽기와 편집이 같은 크기라 바꿔도 화면이 들썩이지 않습니다. onSave 가 기다림(Promise)을 돌려주면 끝날 때까지 「저장 중」 을 보입니다."
          code={{
            web: `<InlineEdit
  label="장면 제목"
  value={title}
  onValueChange={setTitle}
  onSave={(next) => api.renameScene(id, next)}
/>`,
            swift: `TInlineEdit("장면 제목", text: $title) { next in
  try await api.renameScene(id, next)
}`,
            kotlin: `TInlineEdit(
  label = "장면 제목",
  value = title,
  onValueChange = { title = it },
  onSave = { next -> api.renameScene(id, next) },
)`,
          }}
        >
          <TitleDemo />
        </Example>
        <Example
          title="저장 실패"
          description="저장이 실패하면 원래 값으로 돌아가고 도움말 줄에 오류 문구가 보입니다. 오류 원문은 보이지 않습니다. 다시 편집을 시작하면 문구가 사라집니다."
          code={{
            web: `<InlineEdit label="메모" defaultValue="첫 등장" onSave={() => Promise.reject(new Error('offline'))} />`,
            swift: `TInlineEdit("메모", text: $memo) { _ in throw SaveError.offline }`,
            kotlin: `TInlineEdit(label = "메모", value = memo, onValueChange = { memo = it }, onSave = { throw IOException() })`,
          }}
        >
          <div className="w-full max-w-sm">
            <InlineEdit label="메모" defaultValue="첫 등장" onSave={() => wait(600).then(() => Promise.reject(new Error('offline')))} />
          </div>
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={3}>
          <Variant label="default">
            <InlineEdit className="w-full" label="이름" defaultValue="하루" />
          </Variant>
          <Variant label="empty">
            <InlineEdit className="w-full" label="메모" />
          </Variant>
          <Variant label="editing">
            <InlineEdit className="w-full" label="이름" defaultValue="하루" defaultEditing focusVisual />
          </Variant>
          <Variant label="showLabel">
            <InlineEdit className="w-full" label="닉네임" showLabel defaultValue="さくら" />
          </Variant>
          <Variant label="disabled">
            <InlineEdit className="w-full" label="이름" defaultValue="하루" disabled />
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="접근성">
        <ul className="list-disc space-y-1 pl-5 text-label text-text-muted">
          <li>읽기 모드는 버튼이고 「라벨 수정」 으로 읽히며, 지금 값은 설명으로 이어 읽힙니다.</li>
          <li>Enter · Space 로 편집을 시작하면 글자 전체가 선택됩니다. Enter 로 저장, Esc 로 취소하면 포커스가 버튼으로 돌아옵니다.</li>
          <li>입력기 변환 중 Enter 는 저장이 아닙니다. 저장 중에는 입력칸을 고칠 수 없고 「저장 중」 이 읽힙니다.</li>
          <li>실패 문구는 도움말 줄(aria-live)로 알립니다. 아래가 밀리지 않게 하려면 reserveHelp 로 자리를 잡아 둡니다.</li>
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
