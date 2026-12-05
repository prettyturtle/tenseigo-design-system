import { Resizable } from '@tenseigo/ui/backoffice/Resizable';
import { List, ListItem } from '@tenseigo/ui/data-display/List';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'Resizable',
  category: 'backoffice',
  order: 42,
  description: '끌 수 있는 손잡이로 나눈 패널입니다(목록 | 상세). 패널마다 최소·최대 크기가 있고, 키보드로도 조절하며, 크기를 기억해 둘 수 있습니다. 놓인 칸이 좁으면 위아래로 쌓을 수 있습니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'panels', type: '{ id, content, minSize?, maxSize?, label?, stackedHeight? }[]', required: true, description: '패널 — 크기는 %(기본 최소 10 · 최대 90). stackedHeight 는 위아래로 쌓였을 때의 높이(숫자는 px, 문자열은 CSS 길이)로, 대화처럼 자기 칸 안에서 스크롤해야 하는 패널에 줍니다' },
  { name: 'direction', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: '좌우로 나란히 · 위아래' },
  { name: 'sizes · defaultSizes · onSizesChange', type: 'number[]', description: '패널 크기(%, 합 100). 기본은 똑같이 나눔' },
  { name: 'storageKey', type: 'string', description: '주면 크기를 브라우저에 저장했다가 다음에 연다(화면이 뜬 뒤 적용)' },
  { name: 'handleLabel', type: 'string', default: "'패널 크기 조절'", description: '손잡이의 읽어 주는 이름' },
  {
    name: 'stackBelow',
    type: "'sm' | 'md' | 'lg' | 'xl'",
    description: '좌우 배치에서, 가장 가까운 @container 칸의 폭이 이 breakpoint(640 · 768 · 1024 · 1280)보다 좁으면 위아래로 쌓습니다. AdminShell 안이면 lg 로 메뉴 서랍과 같은 폭에서 바뀝니다. 위에 @container 칸이 없으면 쌓이지 않고, 사이에 다른 @container 칸(FormSection · DataTable 등)이 있으면 그 칸 폭으로 잽니다. 없으면 쌓지 않습니다',
  },
];

const QUEUE = ['입학식 대사 3', '첫 수업 문제 2', '급식 시간 대사 5', '방과 후 배구부 문제 1', '동아리 소개 대사 2', '시험 공부 문제 4', '여름 축제 대사 1', '수학여행 문제 3', '문화제 준비 대사 6', '졸업식 문제 2'];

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

function StackDemo() {
  const [picked, setPicked] = useState(QUEUE[0]!);
  return (
    <div className="@container w-full">
      <Resizable
        stackBelow="sm"
        storageKey="design-resizable-stack-demo"
        defaultSizes={[35, 65]}
        className="h-72 rounded-md border border-border"
        panels={[
          {
            id: 'list',
            label: '검수 대기',
            minSize: 20,
            maxSize: 60,
            content: (
              <List variant="plain">
                {QUEUE.map((s) => (
                  <ListItem key={s} title={s} selected={s === picked} onPress={() => setPicked(s)} />
                ))}
              </List>
            ),
          },
          {
            id: 'detail',
            label: '검수 상세',
            minSize: 30,
            content: (
              <div className="p-4">
                <h3 className="text-headline font-semibold">{picked}</h3>
                <p className="mt-2 text-body text-text-muted">칸이 640 보다 좁으면 목록이 위, 상세가 아래로 쌓입니다. 목록은 화면 높이의 40% 까지만 차지하고 그 안에서 스크롤합니다.</p>
                <p className="mt-2 text-body text-text-muted">상세는 내용 길이대로 이어지고, 손잡이는 숨습니다. 칸이 다시 넓어지면 조절해 둔 크기로 돌아옵니다.</p>
              </div>
            ),
          },
        ]}
      />
    </div>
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
      <Section title="좁은 칸에서 위아래로 (stackBelow)">
        <Example
          align="stretch"
          title="목록 | 상세 — 640 보다 좁으면 쌓기"
          description="폭은 화면이 아니라 가장 가까운 @container 칸으로 잽니다. AdminShell 의 틀이 그런 칸이라, 그 안에서 stackBelow 를 lg 로 두면 메뉴가 서랍으로 바뀌는 폭(1024)에서 함께 쌓입니다. 위에 @container 칸이 없으면 쌓이지 않고, 사이에 다른 @container 칸(FormSection · DataTable 등)이 있으면 그 칸 폭으로 잽니다. 칸 높이에 맞춰 채우거나 안에서 스크롤하는 패널(맨 아래로 스크롤하는 대화 · 보이는 행만 그리는 표 · h-full 로 채우는 내용)에는 stackedHeight 를 줍니다. 쌓였을 때 높이를 묶은 패널은 키보드로도 스크롤하도록 쌓인 동안에만 Tab 으로 갈 수 있습니다. 나란히 놓였을 때는 Tab 이 패널에 멈추지 않고 손잡이로 갑니다."
          code={`<div className="@container">
  <Resizable
    stackBelow="sm"
    storageKey="review-split"
    defaultSizes={[35, 65]}
    className="h-72"
    panels={[
      { id: 'list', label: '검수 대기', minSize: 20, maxSize: 60, content: <ReviewList /> },
      { id: 'detail', label: '검수 상세', minSize: 30, content: <ReviewDetail /> },
    ]}
  />
</div>

// AdminShell 안 · 상세가 대화(ChatThread)면
<Resizable
  stackBelow="lg"
  panels={[
    { id: 'list', label: '대화 기록', content: <ChatList /> },
    { id: 'chat', label: '대화', stackedHeight: '70dvh', content: <ChatThread … /> },
  ]}
/>`}
        >
          <StackDemo />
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
            'stackBelow 로 쌓이면 손잡이는 화면에서 빠져(display: none) Tab 으로 가지 않고 읽어 주지도 않습니다. 쌓인 동안은 크기가 바뀌지 않아 저장한 크기(storageKey)도 그대로입니다. 높이를 묶어 안에서 스크롤하는 패널(첫 패널 · stackedHeight 를 준 패널)은 쌓인 동안에만 Tab 으로 가서 화살표 키로 스크롤합니다. 나란히 놓였을 때는 Tab 이 패널에 멈추지 않습니다. 넓음 · 좁음은 CSS 컨테이너 쿼리로 가르고, 쌓였는지는 화면이 뜬 뒤에 읽어 Tab 멈춤만 맞춥니다 — 서버 첫 화면은 나란히일 때와 같아 하이드레이션 오류가 없습니다.',
          ]}
        />
      </Section>
    </>
  );
}
