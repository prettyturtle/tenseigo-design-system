import { Button } from '@tenseigo/ui/actions/Button';
import { TypewriterText } from '@tenseigo/ui/learning/TypewriterText';
import contract from '@tenseigo/ui/learning/TypewriterText.contract.json';
import { useState } from 'react';
import { A11yNotes } from '../backoffice/AdminKit.tsx';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'TypewriterText',
  category: 'learning',
  order: 33,
  description: '비주얼 노벨처럼 한 글자씩 나타나는 대사입니다. 후리가나가 붙은 낱말은 통째로 나타나고, 누르면 끝까지 보입니다. 화면 읽기는 처음부터 전부를 한 번 읽습니다.',
  status: 'beta',
};

// 미리보기용 짧은 대사 — 실제 대사는 쓰는 앱의 장면 자료에서 온다
const LINES = ['{今日|きょう}から{高校生|こうこうせい}だね。', 'クラス、{一緒|いっしょ}だといいな！', '{先|さき}に{行|い}ってるよ。'];

function Dialogue() {
  const [i, setI] = useState(0);
  const [done, setDone] = useState(false);
  const [finished, setFinished] = useState(false);
  const next = () => {
    // 첫 누름은 끝까지, 다 보였으면 다음 대사로
    if (!done) return setFinished(true);
    setI((n) => (n + 1) % LINES.length);
    setDone(false);
    setFinished(false);
  };
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-lg border border-border bg-surface p-5">
      <span className="text-caption font-semibold text-text-muted">하루</span>
      <p className="min-h-19 text-ja-line">
        <TypewriterText key={i} finished={finished} onDone={() => setDone(true)}>
          {LINES[i]}
        </TypewriterText>
      </p>
      <div className="flex justify-end">
        <Button size="sm" variant="secondary" onClick={next}>
          다음
        </Button>
      </div>
    </div>
  );
}

/** 페이지가 열릴 때 한 번 쓰고 끝나 버리므로, 내려와서 보려면 다시 쓰게 한다 */
function KoreanNarration() {
  const [round, setRound] = useState(0);
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3">
      <p className="min-h-7 text-body text-text-muted">
        <TypewriterText key={round} lang="ko" speed={20}>
          다음 날 아침, 교문 앞.
        </TypewriterText>
      </p>
      <Button size="sm" variant="secondary" onClick={() => setRound((n) => n + 1)}>
        다시 쓰기
      </Button>
    </div>
  );
}

export default function TypewriterTextPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { TypewriterText } from '@tenseigo/ui/learning/TypewriterText';" />

      <Section title="예제">
        <Example
          title="대사 넘기기"
          description="대사를 누르거나, 포커스를 두고 Enter · Space 를 누르면 끝까지 보입니다. 아래 「다음」 은 첫 누름에 finished 로 끝까지 보이게 하고, 다 보인 뒤(onDone)에 누르면 다음 대사로 넘어갑니다. 같은 글을 처음부터 다시 쓰려면 key 를 바꿉니다."
          code={{
            web: `<p className="text-ja-line">
  <TypewriterText key={lineId} finished={skip} onDone={() => setDone(true)}>
    {'{今日|きょう}から{高校生|こうこうせい}だね。'}
  </TypewriterText>
</p>`,
            swift: `TTypewriterText("{今日|きょう}から{高校生|こうこうせい}だね。", finished: skip) { done = true }
  .id(lineId)
  .tenseigoText(ts.type.jaLine, family: .jp)`,
            kotlin: `key(lineId) {
  TTypewriterText(
    text = "{今日|きょう}から{高校生|こうこうせい}だね。",
    finished = skip,
    onDone = { done = true },
  )
}`,
          }}
        >
          <Dialogue />
        </Example>
        <Example
          title="한국어 해설"
          description="lang 을 ko 로 주면 글자 나누기와 읽기 언어가 한국어가 됩니다. 속도는 speed(초당 칸 수)로 바꿉니다."
          code={{
            web: `<TypewriterText lang="ko" speed={20}>다음 날 아침, 교문 앞.</TypewriterText>`,
            swift: `TTypewriterText("다음 날 아침, 교문 앞.", lang: .ko, speed: 20)`,
            kotlin: `TTypewriterText(text = "다음 날 아침, 교문 앞.", lang = TypewriterLang.Ko, speed = 20f)`,
          }}
        >
          <KoreanNarration />
        </Example>
      </Section>

      <Section title="변형과 상태" description="숨긴 글자도 자리를 잡아 두어, 쓰는 동안 줄바꿈과 높이가 바뀌지 않습니다.">
        <VariantGrid columns={2}>
          <Variant label="animate={false}" note="처음부터 전부 · 포커스를 받지 않음">
            <span className="text-ja-line">
              <TypewriterText animate={false}>{LINES[1]}</TypewriterText>
            </span>
          </Variant>
          <Variant label="showReading={false}" note="후리가나 없이">
            <span className="text-ja-line">
              <TypewriterText showReading={false}>{LINES[0]}</TypewriterText>
            </span>
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '화면 읽기는 처음부터 대사 전체를 한 번 읽습니다. 나타나는 글자는 화면 읽기에서 숨겨, 한 글자씩 알리지 않습니다.',
            '동작 줄이기를 켜면 움직이지 않고 바로 전부 보이며, onDone 도 바로 불립니다.',
            '서버가 그린 첫 화면은 대사 전체이고, 화면이 뜬 뒤에만 지우고 다시 씁니다. 그래서 하이드레이션 차이가 없습니다.',
            '끝까지 보이게 한 누름은 부모의 「다음」 으로 번지지 않습니다.',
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
