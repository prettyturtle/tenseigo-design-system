import { IndexBar } from '@tenseigo/ui/navigation/IndexBar';
import { DeviceFrame } from '@tenseigo/ui/data-display/DeviceFrame';
import contract from '@tenseigo/ui/navigation/IndexBar.contract.json';
import { useRef, useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'IndexBar',
  category: 'navigation',
  order: 9,
  description: '긴 목록 옆 세로 색인. 글자를 누르거나 막대 위를 끌면 그 구역으로 가고, 끄는 동안 옆에 큰 글자 말풍선이 뜹니다. 글자는 부르는 쪽이 줍니다.',
  status: 'beta',
};

// 문서용 작은 단어장 — 실제 화면에서는 학습자의 단어 목록(오늘 배운 말)을 읽는 법 첫 글자로 묶어 넘긴다
const KANA = ['あ', 'か', 'さ', 'た', 'な', 'は', 'ま', 'や', 'ら', 'わ'];
const WORDS: Record<string, string[]> = {
  あ: ['挨拶', '朝', '雨'],
  か: ['学校', '傘', '教室', '口'],
  さ: ['先生', '先輩', '宿題'],
  た: ['食べる', '机', '友達'],
  な: ['夏', '名前'],
  は: ['花', '春', '昼休み'],
  ま: ['窓', '水', '昔'],
  ら: ['来週', '理科'],
  わ: ['忘れ物', '私'],
};
const EMPTY = KANA.filter((k) => !WORDS[k]);

function WordList() {
  const scroller = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState('あ');
  const jump = (key: string) => {
    const root = scroller.current;
    const head = root?.querySelector<HTMLElement>(`[data-section="${key}"]`);
    if (root && head) root.scrollTo({ top: head.offsetTop });
    setCurrent(key);
  };
  // 지금 구역 = 맨 위를 지난 마지막 구역 (머리는 sticky 라 offsetTop 이 움직이므로 구역 자체를 잰다)
  const track = () => {
    const root = scroller.current;
    if (!root) return;
    const heads = [...root.querySelectorAll<HTMLElement>('[data-section]')];
    const passed = heads.filter((h) => h.offsetTop <= root.scrollTop + 1).at(-1);
    if (passed?.dataset.section) setCurrent(passed.dataset.section);
  };
  return (
    <DeviceFrame height={496} scroll="none">
      <div className="relative flex min-h-0 flex-1">
        <div ref={scroller} onScroll={track} className="relative min-h-0 flex-1 overflow-y-auto">
          {KANA.filter((k) => WORDS[k]).map((k) => (
            <section key={k} data-section={k}>
              <h3 className="jp sticky top-0 bg-bg px-5 py-1 text-caption font-semibold text-text-muted">
                {k}
              </h3>
              <ul>
                {WORDS[k]!.map((w) => (
                  <li key={w} className="jp border-b border-border px-5 py-3 text-body">
                    {w}
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <div className="h-80" aria-hidden="true" />
        </div>
        <div className="absolute inset-y-0 right-0 flex items-center">
          <IndexBar keys={KANA} disabledKeys={EMPTY} current={current} onSelect={jump} className="jp" />
        </div>
      </div>
    </DeviceFrame>
  );
}

export default function IndexBarPage() {
  const [hangul, setHangul] = useState<string>();
  const [latin, setLatin] = useState<string>();
  return (
    <>
      <PageHeader meta={meta} importLine="import { IndexBar } from '@tenseigo/ui/navigation/IndexBar';" />

      <Section title="예제">
        <Example
          title="단어장 — 가나 색인"
          description="글자를 누르거나 막대 위를 위아래로 끌어 보세요. 끄는 동안 막대 왼쪽에 지금 글자가 크게 뜹니다. 단어가 없는 구역(や)은 흐리고, 끌면 가장 가까운 글자로 갑니다. 목록을 굴리면 지금 구역의 글자가 진해집니다."
          code={{
            web: `const [current, setCurrent] = useState('あ');
<IndexBar
  keys={['あ', 'か', 'さ', 'た', 'な', 'は', 'ま', 'や', 'ら', 'わ']}
  disabledKeys={['や']}
  current={current}
  onSelect={(key) => {
    list.current?.querySelector(\`[data-section="\${key}"]\`)?.scrollIntoView();
    setCurrent(key);
  }}
/>`,
            swift: `// snippet: partial
ScrollViewReader { proxy in
  List { ForEach(sections) { s in Section(s.key) { … }.id(s.key) } }
    .overlay(alignment: .trailing) {
      TIndexBar(keys: kana, disabledKeys: ["や"], current: current) { key in
        proxy.scrollTo(key, anchor: .top)
        current = key
      }
    }
}`,
            kotlin: `val listState = rememberLazyListState()
Box {
  LazyColumn(state = listState) { … }
  TIndexBar(
    keys = kana, disabledKeys = listOf("や"), current = current,
    onSelect = { key -> scope.launch { listState.scrollToItem(firstIndexOf(key)) }; current = key },
    modifier = Modifier.align(Alignment.CenterEnd),
  )
}`,
          }}
        >
          <WordList />
        </Example>
      </Section>

      <Section title="변형과 상태" description="글자는 부르는 쪽이 줍니다 — 가나 · 한글 자음 · 알파벳 무엇이든 됩니다. 놓인 칸이 낮으면 글자 칸이 고르게 줄어들어 끝 글자까지 닿습니다.">
        <VariantGrid columns={3}>
          <Variant label="한글 자음" note="ㄱ–ㅎ 14자">
            <div className="flex h-80 items-center">
              <IndexBar keys={['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ']} current={hangul} onSelect={setHangul} />
            </div>
          </Variant>
          <Variant label="알파벳 — 낮은 칸" note="A–Z 26자, 높이가 모자라면 줄어듦">
            <div className="flex h-80 items-center">
              <IndexBar keys={Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i))} current={latin} onSelect={setLatin} />
            </div>
          </Variant>
          <Variant label="빈 구역" note="disabledKeys — 흐리게, 건너뜀">
            <div className="flex h-80 items-center">
              <IndexBar className="jp" keys={KANA} disabledKeys={['な', 'や', 'わ']} current="か" onSelect={() => {}} />
            </div>
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '세로 도구 막대(APG Toolbar)입니다. Tab 으로 한 번에 들어오고, ↑↓ · Home · End 로 글자 사이를 옮긴 뒤 Enter · Space 로 그 구역으로 갑니다. ↑↓ 만으로는 목록이 움직이지 않아, 지나가는 구역마다 목록이 뛰지 않습니다.',
            '슬라이더(adjustable)로 만들지 않은 까닭: 웹에서는 iOS VoiceOver 의 위아래 쓸기가 키 입력으로 오지 않습니다. 글자마다 버튼이라 화면 낭독기가 하나씩 읽고 두 번 눌러 갑니다.',
            '글자 한 칸은 44 보다 낮습니다(26자를 568 높이에 넣어야 해서). 대신 막대 전체가 끌기 대상이고 폭은 44 입니다. 말풍선은 보이기만 하고 읽지 않습니다 — 결과는 옮겨 간 목록입니다.',
          ]}
        />
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/navigation/IndexBar.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
