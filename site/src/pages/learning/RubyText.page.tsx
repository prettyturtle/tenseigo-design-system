import { Button } from '@tenseigo/ui/actions/Button';
import { Slider } from '@tenseigo/ui/inputs/Slider';
import { RubyText } from '@tenseigo/ui/learning/RubyText';
import contract from '@tenseigo/ui/learning/RubyText.contract.json';
import { Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'RubyText',
  category: 'learning',
  order: 1,
  description: '후리가나가 붙은 일본어. 읽기는 낱말 단위로 한자 위 가운데에 놓이고, 길어도 한자를 벌리지 않으며, 줄 끝에서는 글 상자 안으로 밀려 들어옵니다.',
  status: 'stable',
};

const LONG = '{私|わたし}は{中学生|ちゅうがくせい}です。{先輩|せんぱい}、お{疲|つか}れ{様|さま}です！{放課後|ほうかご}は{部活|ぶかつ}に{行|い}きます。';

function WrapDemo() {
  const [w, setW] = useState(240);
  return (
    <div className="flex w-full flex-col gap-4">
      <Slider label="상자 너비" value={w} onValueChange={setW} min={140} max={520} format={(v) => `${v}px`} className="w-full max-w-xs" />
      <p className="text-ja-line rounded-lg border border-dashed border-border-strong p-3" style={{ width: w, maxWidth: '100%' }} data-testid="ruby-wrap">
        <RubyText>{LONG}</RubyText>
      </p>
    </div>
  );
}

// 시연용 시각표 — 실제로는 음성 파일과 함께 만든 글자별 시작 시각(초)을 넘긴다. お 疲 れ 様 で す ！
const TIMINGS = [0, 0.3, 0.75, 0.95, 1.4, 1.6, 1.85];
const END = 2.2;

function KaraokeDemo() {
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState<number>();
  useEffect(() => {
    if (!playing) return;
    const begin = performance.now();
    let raf = 0;
    const tick = () => {
      const now = (performance.now() - begin) / 1000;
      setTime(now);
      if (now < END) raf = requestAnimationFrame(tick);
      else setPlaying(false);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-ja-line">
        <RubyText timings={TIMINGS} currentTime={time} pron="[오츠카레사마데스]">
          {'お{疲|つか}れ{様|さま}です！'}
        </RubyText>
      </p>
      <Button variant="secondary" size="sm" leadingIcon={Play} disabled={playing} onClick={() => setPlaying(true)}>
        재생
      </Button>
    </div>
  );
}

function ToggleDemo() {
  const [show, setShow] = useState(true);
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-ja-line">
        <RubyText showReading={show}>{'{今日|きょう}もお{疲|つか}れ。'}</RubyText>
      </p>
      <Button variant="secondary" size="sm" aria-pressed={!show} onClick={() => setShow(!show)}>
        후리가나 숨기기
      </Button>
    </div>
  );
}

export default function RubyTextPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { RubyText } from '@tenseigo/ui/learning/RubyText';" />

      <Section title="예제">
        <Example
          code={{
            web: `<p className="text-ja-line">
  <RubyText pron="[오츠카레사마데스]">{'お{疲|つか}れ{様|さま}です！'}</RubyText>
</p>`,
            swift: `TRubyText("お{疲|つか}れ{様|さま}です！", pron: "[오츠카레사마데스]")   // 글자 단계는 style: (기본 ts.type.jaLine)`,
            kotlin: `ProvideTextStyle(Tenseigo.type.jaLine) {
  TRubyText(text = "お{疲|つか}れ{様|さま}です！", pron = "[오츠카레사마데스]")
}`,
          }}
        >
          <p className="text-ja-line">
            <RubyText pron="[오츠카레사마데스]">{'お{疲|つか}れ{様|さま}です！'}</RubyText>
          </p>
        </Example>

        <Example
          title="긴 읽기 — 한자를 벌리지 않는다"
          description="中学生(3글자) 위 ちゅうがくせい(6글자)는 낱말 가운데에 놓이고 양옆 글자 위로 걸칩니다. 네이티브 <ruby> 처럼 한자 사이가 벌어지지 않습니다."
          code={{
            web: `<RubyText>{'{私|わたし}は{中学生|ちゅうがくせい}です。'}</RubyText>`,
            swift: `TRubyText("{私|わたし}は{中学生|ちゅうがくせい}です。")`,
            kotlin: `TRubyText(text = "{私|わたし}は{中学生|ちゅうがくせい}です。")`,
          }}
        >
          <p className="text-ja-line">
            <RubyText>{'{私|わたし}は{中学生|ちゅうがくせい}です。'}</RubyText>
          </p>
        </Example>

        <Example
          title="줄 끝 — 안으로 밀어 넣기"
          description="너비를 줄여 보세요. 줄 맨 앞이나 맨 끝의 읽기가 상자 밖으로 나가면 글 상자 안쪽으로 밀려 들어옵니다 (점선이 글 상자)."
          align="start"
          code={{
            web: `<p className="text-ja-line" style={{ width: 240 }}>
  <RubyText>{'{私|わたし}は{中学生|ちゅうがくせい}です。…'}</RubyText>
</p>`,
            swift: `@Environment(\\.tenseigo) private var ts

TRubyText("{私|わたし}は{中学生|ちゅうがくせい}です。…", style: ts.type.jaLine)
  .frame(width: 240, alignment: .leading)`,
            kotlin: `ProvideTextStyle(Tenseigo.type.jaLine) {
  TRubyText(text = "{私|わたし}は{中学生|ちゅうがくせい}です。…", modifier = Modifier.width(240.dp))
}`,
          }}
        >
          <WrapDemo />
        </Example>

        <Example title="후리가나 숨기기" description="자리도 함께 비웁니다. 학습 단계에 따라 읽기를 거둘 때 씁니다." code={{
            web: `<RubyText showReading={false}>{'{今日|きょう}もお{疲|つか}れ。'}</RubyText>`,
            swift: `TRubyText("{今日|きょう}もお{疲|つか}れ。", showReading: false)`,
            kotlin: `TRubyText(text = "{今日|きょう}もお{疲|つか}れ。", showReading = false)`,
          }}>
          <ToggleDemo />
        </Example>
      </Section>

      <Section title="노래방 강조">
        <Example
          title="말한 글자 강조 — timings · progress"
          description="소리를 재생하는 동안 이미 말한 글자가 강조 색(accentStrong)으로 바뀝니다. 재생 위치는 부모가 넘깁니다 — 글자마다 시작 시각(timings, 초)과 지금 위치(currentTime)를 주거나, 비율(progress 0..1)만 줍니다. 글자 단위는 눈에 보이는 글자라 결합 문자를 쪼개지 않고, 후리가나는 그대로입니다. 안 쓰면 예전 그림과 똑같습니다."
          code={{
            web: `<RubyText timings={[0, 0.3, 0.75, 0.95, 1.4, 1.6, 1.85]} currentTime={audio.currentTime}>
  {'お{疲|つか}れ{様|さま}です！'}
</RubyText>
<RubyText progress={0.5}>{'{今日|きょう}もお{疲|つか}れ。'}</RubyText>`,
            swift: `TRubyText("お{疲|つか}れ{様|さま}です！", timings: [0, 0.3, 0.75, 0.95, 1.4, 1.6, 1.85], currentTime: player.currentTime)
TRubyText("{今日|きょう}もお{疲|つか}れ。", progress: 0.5)`,
            kotlin: `TRubyText(text = "お{疲|つか}れ{様|さま}です！", timings = listOf(0.0, 0.3, 0.75, 0.95, 1.4, 1.6, 1.85), currentTime = player.currentPosition / 1000.0)
TRubyText(text = "{今日|きょう}もお{疲|つか}れ。", progress = 0.5f)`,
          }}
        >
          <KaraokeDemo />
        </Example>
      </Section>

      <Section title="규칙" description="DESIGN.md 3장 '글자' 의 후리가나 규칙을 그대로 구현합니다.">
        <ul className="grid gap-2 text-[14px] leading-[22px] text-text-muted">
          <li>• 읽기는 한자 위에 <b className="text-text">낱말 단위로 가운데 정렬</b>합니다. 글자마다 띄워 나누지 않습니다(「き ょ う」 금지).</li>
          <li>• 읽기가 길어도 <b className="text-text">한자를 벌리지 않고</b> 옆 글자 위로 걸칩니다.</li>
          <li>• 줄 맨 앞·끝에서 읽기가 글 상자를 넘으면 <b className="text-text">안으로 밀어 넣습니다</b>.</li>
          <li>• 읽기와 한자 윗선 사이에 <b className="text-text">1px 이상 틈</b>(type.ruby.gap = 2px)을 둡니다.</li>
          <li>• 크기는 본문의 0.5배(type.ruby.scale), 색은 color.furigana. 대사는 행간이 넓은 type.jaLine(22/38)에 둡니다.</li>
          <li>• 후리가나는 <b className="text-text">10px(type.ruby.minSize)보다 작아지지 않습니다</b>. 본문이 20px 보다 작으면 10px 로 그려 작은 글자 위에서도 읽힙니다. 짝 맞추기(MatchPairs) 칸에 들어가지 않을 때만 들어갈 만큼 줄입니다.</li>
          <li>• 네이티브 &lt;ruby&gt; 는 쓰지 않습니다 — 읽기가 길면 한자를 벌리고, WebKit 은 ruby-align 을 무시합니다. 그래서 Chromium 과 WebKit 이 같은 모양을 냅니다.</li>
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
