import { RichTextEditor } from '@tenseigo/ui/backoffice/RichTextEditor';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'RichTextEditor',
  category: 'backoffice',
  order: 43,
  description: '가벼운 서식 편집기입니다. 글 칸에 Markdown 일부(굵게·기울임·제목·목록·링크·코드·인용)를 쓰고, 서식 단추와 단축키로 넣고, 미리보기로 확인합니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'label', type: 'string', required: true, description: '라벨' },
  { name: 'value · defaultValue · onValueChange', type: 'string', description: 'Markdown 글' },
  { name: 'view', type: "'tabs' | 'split'", default: "'tabs'", description: '편집 · 미리보기를 탭으로 바꿔 보기 · 나란히' },
  { name: 'rows', type: 'number', default: '8', description: '글 칸 처음 줄 수 (아래 모서리로 늘릴 수 있음)' },
  { name: 'placeholder · help · status', type: 'string · ReactNode · FieldStatus', description: 'TextField 와 같음' },
  { name: 'hideLabel · disabled · name · id', type: '…', description: 'TextField 와 같음' },
];

const SAMPLE = `## 11월 점검 안내

**11월 30일 새벽 2시~4시**에 점검이 있어요.

- 그동안 학습 앱에 *로그인할 수 없어요*
- 진행 중인 장면은 그대로 남아요

자세한 내용은 [공지 페이지](https://tenseigo.dev/notice)에서 확인해 주세요.

> 문의: \`help@tenseigo.dev\``;

function Demo({ view }: { view: 'tabs' | 'split' }) {
  const [value, setValue] = useState(SAMPLE);
  return <RichTextEditor label="공지 본문" view={view} value={value} onValueChange={setValue} help="굵게 ⌘B · 기울임 ⌘I · 링크 ⌘K" />;
}

export default function RichTextEditorPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { RichTextEditor } from '@tenseigo/ui/backoffice/RichTextEditor';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="stretch"
          description="글을 고르고 서식 단추를 누르거나 ⌘B · ⌘I · ⌘K 를 눌러 보세요. 같은 단추를 다시 누르면 서식이 벗겨집니다. 「미리보기」 탭에서 결과를 봅니다."
          code={`const [body, setBody] = useState('');

<RichTextEditor label="공지 본문" value={body} onValueChange={setBody} />`}
        >
          <Demo view="tabs" />
        </Example>
        <Example align="stretch" title="나란히 (split)" description="칸이 넓으면 편집과 미리보기가 좌우로, 좁으면 위아래로 놓입니다." code={`<RichTextEditor view="split" label="공지 본문" value={body} onValueChange={setBody} />`}>
          {/* 나란히 보기는 서식 단추를 누르면 미리보기 글이 바뀌는 것이 일이다 — 스모크의 들썩임 검사에서 뺀다 */}
          <div data-smoke-dynamic className="w-full">
            <Demo view="split" />
          </div>
        </Example>
      </Section>
      <Section title="상태">
        <Example align="stretch" title="오류 · 비활성" code={`<RichTextEditor label="공지 본문" status="error" help="본문을 입력해 주세요" />
<RichTextEditor label="공지 본문" disabled defaultValue="…" />`}>
          <RichTextEditor label="공지 본문" status="error" help="본문을 입력해 주세요" rows={3} />
          <RichTextEditor label="공지 본문" disabled defaultValue="배포된 공지는 **수정할 수 없어요**." rows={3} />
        </Example>
      </Section>
      <Section title="쓸 수 있는 서식">
        <Example
          align="stretch"
          code={`**굵게**  *기울임*  \`코드\`  [링크 글자](https://…)
# 제목 · ## 작은 제목 · ### 더 작은 제목
- 글머리 목록     1. 번호 목록     > 인용`}
        >
          <p className="text-body text-text-muted">표 · 그림 · HTML 은 쓸 수 없습니다. 링크는 http · https · mailto 주소만 링크가 되고, 그 밖의 주소(javascript: 등)는 글자로 남습니다.</p>
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '서식 단추 줄은 WAI-ARIA 도구 모음(role="toolbar")입니다. Tab 으로는 한 번만 들어오고, 안에서는 ←→ · Home · End 로 옮깁니다.',
            '단축키 ⌘B · ⌘I · ⌘K(Windows 는 Ctrl)는 단추의 aria-keyshortcuts 로도 알려 줍니다. 서식을 넣어도 브라우저 되돌리기(⌘Z)가 이어집니다.',
            '미리보기는 HTML 을 끼워 넣지 않고 React 로 그립니다. 글에 <script> 같은 태그가 있어도 글자로만 보입니다.',
            '미리보기 탭에서도 글 칸은 숨겨 둘 뿐 남아 있어, 라벨과 되돌리기 기록이 그대로입니다.',
          ]}
        />
      </Section>
    </>
  );
}
