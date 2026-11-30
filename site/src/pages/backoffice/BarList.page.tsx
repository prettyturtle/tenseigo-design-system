import { BarList } from '@tenseigo/ui/backoffice/BarList';
import { List, ListItem } from '@tenseigo/ui/data-display/List';
import { Tag } from '@tenseigo/ui/data-display/Tag';
import { formatNumber } from '@tenseigo/ui/lib/format';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'BarList',
  category: 'backoffice',
  order: 45,
  description: '순위 막대 목록 — 「많이 틀린 단어 Top 10」처럼 이름 · 값 · 값에 비례한 막대를 한 줄씩. 이름에 링크를 걸 수 있습니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'label', type: 'string', required: true, description: '목록 이름 — 읽어 주는 이름' },
  { name: 'items', type: '{ label, value, href?, tone?, lang?, id? }[]', required: true, description: '줄. href 를 주면 이름이 링크(Link)' },
  { name: 'limit', type: 'number', default: '10', description: '보일 줄 수' },
  { name: 'sort', type: 'boolean', default: 'true', description: '큰 값부터 줄 세우기 — 같은 값은 같은 순위(1 · 1 · 3). false 면 받은 차례' },
  { name: 'format', type: '(n) => string', description: '수 글자' },
  { name: 'locale', type: 'string', default: "'ko-KR'", description: 'format 이 없을 때 숫자 언어 (lib/format · 서버에서도 같은 글자)' },
  { name: 'showRank', type: 'boolean', default: 'true', description: '줄 앞 순위 숫자' },
  { name: 'tone', type: "'accent' | 'success' | 'warning' | 'danger' | 'neutral'", default: "'accent'", description: '막대 색 (줄마다 tone 으로 바꿀 수 있다)' },
  { name: 'empty', type: 'ReactNode', description: '줄이 없을 때 보일 글. 없으면 아무것도 그리지 않는다' },
];

// 문서용 작은 샘플 — 실제 화면은 통계 API 의 오답 집계를 넘깁니다
const wrong = [
  { label: '先生', value: 412, href: '#sensei', lang: 'ja' },
  { label: '宿題', value: 388, href: '#shukudai', lang: 'ja' },
  { label: '昨日', value: 301, href: '#kinou', lang: 'ja' },
  { label: '教室', value: 297, href: '#kyoushitsu', lang: 'ja' },
  { label: '図書館', value: 240, href: '#toshokan', lang: 'ja' },
  { label: '友達', value: 240, href: '#tomodachi', lang: 'ja' },
  { label: '自転車', value: 198, href: '#jitensha', lang: 'ja' },
  { label: '病院', value: 160, href: '#byouin', lang: 'ja' },
  { label: '駅', value: 121, href: '#eki', lang: 'ja' },
  { label: '時計', value: 98, href: '#tokei', lang: 'ja' },
  { label: '電話', value: 61, href: '#denwa', lang: 'ja' },
];

// 순위 목록 — change: 지난주보다 오른 계단(+) · 내린 계단(−), null 은 새로 들어옴
const searched: { word: string; ko: string; count: number; change: number | null }[] = [
  { word: '部活', ko: '동아리 활동', count: 1840, change: 2 },
  { word: '先輩', ko: '선배', count: 1612, change: 0 },
  { word: '文化祭', ko: '문화제', count: 1388, change: null },
  { word: '宿題', ko: '숙제', count: 1204, change: -2 },
  { word: '放課後', ko: '방과 후', count: 997, change: -1 },
];

function RankChange({ change }: { change: number | null }) {
  if (change === null)
    return (
      <Tag size="sm" tone="accent">
        NEW
      </Tag>
    );
  if (change === 0) return <span className="text-caption text-text-subtle">—</span>;
  return (
    <>
      <span className="sr-only">{change > 0 ? `${change}계단 오름` : `${-change}계단 내림`}</span>
      <Tag size="sm" tone={change > 0 ? 'success' : 'danger'} icon={change > 0 ? ArrowUp : ArrowDown} aria-hidden>
        {String(Math.abs(change))}
      </Tag>
    </>
  );
}

export default function BarListPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { BarList } from '@tenseigo/ui/backoffice/BarList';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="stretch"
          description="큰 값부터 10줄만 보입니다. 값이 같으면 같은 순위입니다(5 · 5). 이름을 누르면 그 어휘의 상세 화면으로 갑니다."
          code={`<BarList
  label="많이 틀린 단어 Top 10"
  items={[
    { label: '先生', value: 412, href: '/vocab/sensei', lang: 'ja' },
    { label: '宿題', value: 388, href: '/vocab/shukudai', lang: 'ja' },
    …
  ]}
/>`}
        >
          <BarList className="w-full max-w-md" label="많이 틀린 단어 Top 10" items={wrong} />
        </Example>
      </Section>
      <Section title="변형">
        <VariantGrid columns={3}>
          <Variant label="순위 없이 · 받은 차례" note="showRank={false} sort={false}">
            <BarList className="w-full" label="요일별 등교" showRank={false} sort={false} tone="neutral" items={[{ label: '월', value: 3120 }, { label: '화', value: 2980 }, { label: '수', value: 3214 }]} />
          </Variant>
          <Variant label="줄 하나만 다른 색" note="items[].tone">
            <BarList className="w-full" label="음성 생성 실패 이유" items={[{ label: '시간 초과', value: 12 }, { label: '한도 초과', value: 7, tone: 'danger' }, { label: '알 수 없음', value: 2 }]} />
          </Variant>
          <Variant label="빈 목록" note="empty">
            <BarList className="w-full" label="많이 틀린 단어" items={[]} empty="아직 기록이 없어요" />
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="만들어 쓰는 예" description="막대 길이보다 순위의 오르내림이 중요할 때는 BarList 대신 List · ListItem · Tag 를 조합합니다.">
        <Example
          align="stretch"
          title="순위 목록 — 오름 · 내림 · NEW"
          description="앞에 순위, 뒤에 수와 지난주 대비 변화를 둡니다. 오르내림은 화살표 아이콘과 숫자가 함께 있어 색 없이도 읽히고, 읽기 프로그램에는 「2계단 오름」으로 읽어 줍니다. 처음 들어온 항목은 NEW 태그입니다."
          code={`<List variant="plain" header="이번 주 많이 찾은 어휘">
  {rows.map((r, i) => (
    <ListItem
      key={r.word}
      leading={<span className="w-5 text-center font-semibold tabular-nums">{i + 1}</span>}
      title={<span lang="ja" className="jp">{r.word}</span>}
      description={r.ko}
      trailing={<>
        <span className="tabular-nums text-text-muted">{formatNumber(r.count, { locale: 'ko-KR' })}회</span>
        {r.change === null ? <Tag size="sm" tone="accent">NEW</Tag> : <Tag size="sm" tone={r.change > 0 ? 'success' : 'danger'} icon={r.change > 0 ? ArrowUp : ArrowDown}>{String(Math.abs(r.change))}</Tag>}
      </>}
    />
  ))}
</List>`}
        >
          <List variant="plain" header="이번 주 많이 찾은 어휘" className="w-full max-w-md">
            {searched.map((r, i) => (
              <ListItem
                key={r.word}
                leading={<span className="w-5 text-center font-semibold tabular-nums">{i + 1}</span>}
                title={
                  <span lang="ja" className="jp">
                    {r.word}
                  </span>
                }
                description={r.ko}
                trailing={
                  <span className="flex items-center gap-3">
                    <span className="text-text-muted tabular-nums">{`${formatNumber(r.count, { locale: 'ko-KR' })}회`}</span>
                    <span className="flex w-12 justify-end">
                      <RankChange change={r.change} />
                    </span>
                  </span>
                }
              />
            ))}
          </List>
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '순서 있는 목록(ol)이라 「10개 중 1번째」로 읽고, 목록 이름은 label 입니다. 값은 늘 글자로 보이고 막대는 장식입니다.',
            '링크는 공유 Link 그대로라 Tab · Enter 로 갑니다. 링크가 없는 줄은 Tab 자리를 갖지 않습니다.',
            '숫자는 locale 로 정해 그려 서버와 브라우저 글자가 같습니다.',
          ]}
        />
      </Section>
    </>
  );
}
