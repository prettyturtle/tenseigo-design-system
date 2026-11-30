import { Switch } from '@tenseigo/ui/inputs/Switch';
import { List, ListItem } from '@tenseigo/ui/data-display/List';
import { LoadMore, type LoadMoreStatus } from '@tenseigo/ui/data-display/LoadMore';
import contract from '@tenseigo/ui/data-display/LoadMore.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'LoadMore',
  category: 'data-display',
  order: 32,
  description: '긴 목록 끝. 끝이 보이면(auto) 또는 「더 보기」를 누르면(manual) 다음 묶음을 부르고, 불러오는 중 · 실패 · 끝을 같은 자리에서 보여 줍니다.',
  status: 'beta',
};

const words = ['先輩', '購買', '部活', '約束', '図書室', '傘', '放課後', '宿題', '体育館', '屋上', '弁当', '時間割', '委員会', '文化祭', '修学旅行', '卒業', '入学式', '黒板', '廊下', '昼休み'];
const PAGE = 6;

// 문서용 가짜 서버 — 실제 화면은 다음 페이지를 서버에서 받는다
function useFeed(failNext: boolean) {
  const [items, setItems] = useState(words.slice(0, PAGE));
  const [status, setStatus] = useState<LoadMoreStatus>('idle');
  const load = () => {
    setStatus('loading');
    setTimeout(() => {
      if (failNext) return setStatus('error');
      const next = words.slice(0, items.length + PAGE);
      setItems(next);
      setStatus(next.length >= words.length ? 'end' : 'idle');
    }, 900);
  };
  const reset = () => {
    setItems(words.slice(0, PAGE));
    setStatus('idle');
  };
  return { items, status, load, reset };
}

function Demo({ mode }: { mode: 'auto' | 'manual' }) {
  const [fail, setFail] = useState(false);
  const feed = useFeed(fail);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Switch label="다음 묶음을 실패시키기" checked={fail} onCheckedChange={setFail} />
      <div className="h-80 overflow-y-auto rounded-xl bg-bg p-2">
        <List header={`단어장 · ${feed.items.length}개`}>
          {feed.items.map((w, i) => (
            <ListItem key={w} title={w} description={`${i + 1}번째`} />
          ))}
        </List>
        <LoadMore mode={mode} status={feed.status} count={feed.items.length} onLoadMore={feed.load} />
      </div>
    </div>
  );
}

export default function LoadMorePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { LoadMore } from '@tenseigo/ui/data-display/LoadMore';" />

      <Section title="예제">
        <Example
          title="auto — 끝이 보이면 불러오기"
          description="목록을 끝까지 굴려 보세요. 부른 뒤 status 가 loading 으로 바뀌기 전에 다시 보여도 두 번 부르지 않고, 새로 들어온 개수를 조용히 읽어 줍니다. 실패를 켜면 「다시 시도」가 나옵니다."
          code={{
            web: `<List>{items.map(…)}</List>
<LoadMore status={status} count={items.length} onLoadMore={fetchNext} />`,
            swift: `LazyVStack {
  ForEach(items) { … }
  TLoadMore(status: status, count: items.count) { await fetchNext() }
}`,
            kotlin: `LazyColumn {
  items(items) { … }
  item { TLoadMore(status = status, count = items.size, onLoadMore = ::fetchNext) }
}`,
          }}
        >
          <Demo mode="auto" />
        </Example>
        <Example
          title="manual — 「더 보기」 버튼"
          description="목록 아래에 바닥글처럼 꼭 닿아야 하는 것이 있으면 버튼으로 부릅니다. 불러오는 동안 같은 버튼이 로딩으로 바뀌어 너비가 그대로입니다."
          code={{
            web: `<LoadMore mode="manual" status={status} count={items.length} onLoadMore={fetchNext} />`,
            swift: `TLoadMore(mode: .manual, status: status, count: items.count) { await fetchNext() }`,
            kotlin: `TLoadMore(mode = LoadMoreMode.Manual, status = status, count = items.size, onLoadMore = ::fetchNext)`,
          }}
        >
          <Demo mode="manual" />
        </Example>
      </Section>

      <Section title="상태">
        <VariantGrid columns={2}>
          <Variant label="loading" note="auto">
            <LoadMore status="loading" onLoadMore={() => {}} />
          </Variant>
          <Variant label="loading" note="manual">
            <LoadMore mode="manual" status="loading" onLoadMore={() => {}} />
          </Variant>
          <Variant label="error" note="다시 시도">
            <LoadMore status="error" onLoadMore={() => {}} />
          </Variant>
          <Variant label="end" note="더 없음">
            <LoadMore status="end" onLoadMore={() => {}} />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '불러오는 중 · 실패 · 끝 · 「N개를 더 불러왔어요」를 status 로 조용히 읽어 줍니다. 새 항목으로 초점을 옮기지 않아 읽던 자리가 그대로입니다.',
            '실패하면 auto 도 저절로 다시 부르지 않습니다 — 「다시 시도」 버튼으로만 다시 부릅니다.',
            '끝없는 목록은 아래로 닿을 수 없습니다. 목록 아래에 바닥글 · 버튼이 있으면 manual 을 씁니다.',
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
