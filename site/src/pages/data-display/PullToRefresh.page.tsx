import { List, ListItem } from '@tenseigo/ui/data-display/List';
import { PullToRefresh } from '@tenseigo/ui/data-display/PullToRefresh';
import contract from '@tenseigo/ui/data-display/PullToRefresh.contract.json';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'PullToRefresh',
  category: 'data-display',
  order: 31,
  description: '당겨서 새로고침. 목록 맨 위에서 끌어 내렸다 놓으면 새로고침하고, 끝날 때까지 기다림 표시를 둡니다. 같은 일을 하는 「새로고침」 버튼이 함께 있습니다.',
  status: 'beta',
};

const scenes = ['先輩にあいさつ', '購買でパンを買う', '部活の見学', '帰り道の約束', '図書室で静かに', '雨の日の傘'];

function Demo({ refreshButton }: { refreshButton?: 'auto' | 'always' }) {
  const [round, setRound] = useState(1);
  // 문서용 — 실제 화면은 서버에서 목록을 다시 받는다
  const refresh = () =>
    new Promise<void>((done) =>
      setTimeout(() => {
        setRound((r) => r + 1);
        toast('목록을 새로고침했어요', { id: 'ptr-done' });
        done();
      }, 1200),
    );
  return (
    <PullToRefresh onRefresh={refresh} refreshButton={refreshButton} className="h-80 w-full max-w-sm overflow-y-auto overscroll-y-contain rounded-xl bg-bg p-2">
      <List header={`오늘 복습할 장면 · ${round}번째`}>
        {scenes.map((s, i) => (
          <ListItem key={s} title={scenes[(i + round - 1) % scenes.length]!} description={`${i + 1}과`} />
        ))}
      </List>
    </PullToRefresh>
  );
}

export default function PullToRefreshPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { PullToRefresh } from '@tenseigo/ui/data-display/PullToRefresh';" />

      <Section title="예제">
        <Example
          description="휴대폰(또는 개발자 도구의 터치 흉내)에서 목록 맨 위를 끌어 내렸다 놓아 보세요. 마우스 기기에서는 오른쪽 위 「새로고침」 버튼이 같은 일을 합니다."
          code={{
            web: `<PullToRefresh onRefresh={() => refetch()} className="h-dvh overflow-y-auto">
  <List header="오늘 복습할 장면">…</List>
</PullToRefresh>`,
            swift: `List { … }
  .refreshable { await refetch() }
  .toolbar { TIconButton(label: "새로고침", icon: TIcon.rotateCw) { Task { await refetch() } } }`,
            kotlin: `PullToRefreshBox(isRefreshing = refreshing, onRefresh = { refetch() }) {
  LazyColumn { … }
}`,
          }}
        >
          <Demo />
        </Example>
        <Example
          title="버튼을 늘 보이게"
          description="refreshButton='always' — 손가락 기기에서도 버튼이 보입니다. 화면에 따로 새로고침 버튼이 있을 때만 'none' 으로 끕니다."
          code={{
            web: `<PullToRefresh refreshButton="always" onRefresh={refetch}>…</PullToRefresh>`,
            swift: `List { … }
  .refreshable { await refetch() }
  .toolbar { TButton("새로고침", variant: .ghost, size: .sm, leadingIcon: TIcon.rotateCw) { Task { await refetch() } } }`,
            kotlin: `PullToRefreshBox(isRefreshing = refreshing, onRefresh = { refetch() }) { LazyColumn { … } }
// 같은 화면 위 막대에
TButton("새로고침", variant = ButtonVariant.Ghost, size = ButtonSize.Sm, leadingIcon = TIcons.RotateCw, onPress = { refetch() })`,
          }}
        >
          <Demo refreshButton="always" />
        </Example>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '끌기가 유일한 길이 아닙니다 — 「새로고침」 버튼이 같은 일을 합니다. 기본(auto)은 마우스 기기에서 보이고, 손가락 기기에서는 키보드 · 스위치 제어로 포커스가 올 때 나타납니다.',
            '새로고침하는 동안 감싼 칸에 aria-busy 를 걸고 「새로고침 중」을 조용히 읽어 줍니다.',
            '손가락 끌기만 받습니다. 마우스 끌기는 글 고르기라 건드리지 않고, 가로로 먼저 밀거나 글을 고른 상태이거나 안쪽 목록이 내려가 있으면 시작하지 않습니다.',
            '동작 줄이기에서는 내용이 내려가지 않고 표시만 투명도로 나타납니다.',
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
