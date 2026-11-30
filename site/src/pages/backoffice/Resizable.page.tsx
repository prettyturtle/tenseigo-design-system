import { Resizable } from '@tenseigo/ui/backoffice/Resizable';
import { List, ListItem } from '@tenseigo/ui/data-display/List';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'Resizable',
  category: 'backoffice',
  order: 42,
  description: '끌 수 있는 손잡이로 나눈 패널입니다(목록 | 상세). 패널마다 최소·최대 크기가 있고, 키보드로도 조절하며, 크기를 기억해 둘 수 있습니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'panels', type: '{ id, content, minSize?, maxSize?, label? }[]', required: true, description: '패널 — 크기는 %(기본 최소 10 · 최대 90)' },
  { name: 'direction', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: '좌우로 나란히 · 위아래' },
  { name: 'sizes · defaultSizes · onSizesChange', type: 'number[]', description: '패널 크기(%, 합 100). 기본은 똑같이 나눔' },
  { name: 'storageKey', type: 'string', description: '주면 크기를 브라우저에 저장했다가 다음에 연다(화면이 뜬 뒤 적용)' },
  { name: 'handleLabel', type: 'string', default: "'패널 크기 조절'", description: '손잡이의 읽어 주는 이름' },
];

const SCENES = ['입학식', '첫 수업', '급식 시간', '방과 후 배구부'];

function Demo() {
  const [picked, setPicked] = useState(SCENES[0]!);
  return (
    <Resizable
      storageKey="design-resizable-demo"
      defaultSizes={[35, 65]}
      className="h-72 w-full rounded-md border border-border"
      panels={[
        {
          id: 'list',
          label: '장면 목록',
          minSize: 20,
          maxSize: 60,
          content: (
            <List variant="plain">
              {SCENES.map((s) => (
                <ListItem key={s} title={s} selected={s === picked} onPress={() => setPicked(s)} />
              ))}
            </List>
          ),
        },
        {
          id: 'detail',
          label: '장면 상세',
          minSize: 30,
          content: (
            <div className="p-4">
              <h3 className="text-headline font-semibold">{picked}</h3>
              <p className="mt-2 text-body text-text-muted">손잡이를 끌거나, 손잡이에 Tab 한 뒤 ←→ 로 크기를 바꿔 보세요. Enter 는 목록을 접고 다시 폅니다.</p>
            </div>
          ),
        },
      ]}
    />
  );
}

export default function ResizablePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Resizable } from '@tenseigo/ui/backoffice/Resizable';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="stretch"
          description="목록은 20~60%, 상세는 30% 아래로 줄지 않습니다. 새로 고침해도 크기가 남습니다(storageKey)."
          code={`<Resizable
  storageKey="scenes-split"
  defaultSizes={[35, 65]}
  className="h-full"
  panels={[
    { id: 'list', label: '장면 목록', minSize: 20, maxSize: 60, content: <SceneList /> },
    { id: 'detail', label: '장면 상세', minSize: 30, content: <SceneDetail /> },
  ]}
/>`}
        >
          <Demo />
        </Example>
      </Section>
      <Section title="방향">
        <Example
          align="stretch"
          title="위아래 (vertical) · 세 패널"
          code={`<Resizable direction="vertical" panels={[{ id: 'a', content: … }, { id: 'b', content: … }, { id: 'c', content: … }]} />`}
        >
          <Resizable
            direction="vertical"
            className="h-80 w-full rounded-md border border-border"
            panels={['대사', '문제', '검사 결과'].map((t) => ({ id: t, label: t, minSize: 15, content: <p className="p-4 text-body">{t}</p> }))}
          />
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '손잡이는 WAI-ARIA 창 나누기(role="separator")입니다. 값(aria-valuenow)은 앞 패널 크기(%), 최소 · 최대는 그 패널의 minSize · maxSize 입니다.',
            '←→(위아래 배치는 ↑↓)로 2%, Shift 와 함께 10% 씩 바꾸고, Home · End 는 최소 · 최대까지, Enter 는 앞 패널을 접었다가 원래 크기로 폅니다.',
            '저장한 크기는 화면이 뜬 뒤에만 읽습니다 — 서버와 첫 화면은 defaultSizes 로 같아 하이드레이션 오류가 없습니다. 저장소를 막은 브라우저에서도 조절은 됩니다.',
            '손잡이 선은 1px 이지만 누르는 폭은 8px 입니다. 올리면 진해지고, 끄는 동안은 강조색입니다.',
          ]}
        />
      </Section>
    </>
  );
}
