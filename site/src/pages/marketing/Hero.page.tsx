import { Button } from '@tenseigo/ui/actions/Button';
import { hanamaru, maru, Stamp } from '@tenseigo/ui/learning/Stamp';
import { Hero } from '@tenseigo/ui/marketing/Hero';
import contract from '@tenseigo/ui/marketing/Hero.contract.json';
import { useTheme } from '@tenseigo/ui/theme/ThemeProvider';
import { Play } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Hero',
  category: 'marketing',
  order: 1,
  description: '메인 사이트 첫 화면 — 계절 알약 · 큰 제목 · 설명 · 버튼 · 믿음 줄과 그림 자리. 넓으면 두 칸, 좁으면 위아래로 쌓이고, 화면이 아니라 자기 폭을 기준으로 나눕니다.',
  status: 'beta',
};

const EYEBROW = { spring: '봄 · 入学と花見', summer: '여름 · 夏祭りと夏休み', autumn: '가을 · 紅葉と運動会', winter: '겨울 · お正月と雪' } as const;

/** 그림 자리 예시 — 앱 화면 조각 두 장 (도장 포함) */
function Visual() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <div className="rounded-xl bg-surface p-5 shadow-3">
        <span className="text-caption text-text-subtle">中学1年 · 4月 · 듣고 대답하기</span>
        <p className="jp mt-2 text-ja-line text-text">一緒に帰ろう！</p>
        <span className="pron">[잇쇼니 카에로-]</span>
        <div className="mt-4 flex items-center gap-3 rounded-lg bg-correct-soft px-4 py-3">
          <span className="jp flex-1 text-body text-text">うん、帰ろう！</span>
          <Stamp stamp={maru} size={36} delay={500} />
        </div>
      </div>
      <div className="flex items-center gap-4 justify-self-end rounded-xl bg-surface p-4 shadow-3">
        <Stamp stamp={hanamaru} size={64} delay={800} />
        <span>
          <b className="block text-label text-text">하나마루</b>
          <span className="text-caption text-text-muted">8문항 모두 정답</span>
        </span>
      </div>
    </div>
  );
}

/** 그림이 떠오르고 도장이 찍히는 것은 한 번뿐이라, 지나간 뒤에도 다시 볼 수 있게 key 를 바꿔 처음부터 */
function HeroDemo() {
  const { season } = useTheme();
  const [round, setRound] = useState(0);
  return (
    <>
      <Hero
        key={round}
        headingLevel={2}
        eyebrow={EYEBROW[season]}
        title={
          <>
            일본에서,
            <br />
            <em>한 번 더</em> 자라기.
          </>
        }
        description="아기의 첫 말부터 첫 출근 인사까지. 일본에서 다시 태어나, 듣고 대답하며 자라는 두 번째 인생으로 일본어를 배워요."
        actions={
          <>
            <Button size="lg">무료로 다시 태어나기</Button>
            <Button size="lg" variant="secondary" leadingIcon={Play}>
              1분 미리 듣기
            </Button>
          </>
        }
        trust={['카드 등록 없이 시작', 'iOS · Android · 웹']}
        visual={<Visual />}
      />
      <div className="flex justify-center pb-6">
        <Button size="sm" variant="secondary" onClick={() => setRound((n) => n + 1)}>
          다시 보기
        </Button>
      </div>
    </>
  );
}

export default function HeroPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Hero } from '@tenseigo/ui/marketing/Hero';" />

      <Section title="예제" description="위 막대에서 계절을 바꾸면 알약 글과 강조 색, 옅은 빛(color.wash)이 따라 바뀝니다. 제목 · 설명 · 버튼은 처음부터 보이고, 알약 · 믿음 줄 · 그림은 화면에 들어오면 떠오릅니다 (motion.stagger). 「다시 보기」를 누르면 처음부터 다시 봅니다.">
        <Example
          align="stretch"
          className="[&>div>div:first-child]:p-0"
          code={{
            web: `<Hero
  eyebrow="봄 · 入学と花見"
  title={<>일본에서,<br /><em>한 번 더</em> 자라기.</>}
  description="아기의 첫 말부터 첫 출근 인사까지 …"
  actions={<><Button size="lg">무료로 다시 태어나기</Button><Button size="lg" variant="secondary" leadingIcon={Play}>1분 미리 듣기</Button></>}
  trust={['카드 등록 없이 시작', 'iOS · Android · 웹']}
  visual={<AppPreview />}
/>`,
            swift: `@Environment(\\.tenseigo) private var ts

THero(
  eyebrow: "봄 · 入学と花見",
  title: { Text("일본에서,\\n") + Text("한 번 더").foregroundStyle(ts.colors.accentStrong) + Text(" 자라기.") },
  description: "아기의 첫 말부터 첫 출근 인사까지 …",
  actions: {
    TButton("무료로 다시 태어나기", size: .lg) { start() }
    TButton("1분 미리 듣기", variant: .secondary, size: .lg, leadingIcon: TIcon.play) { preview() }
  },
  trust: ["카드 등록 없이 시작", "iOS · Android · 웹"],
  visual: { AppPreview() }
)`,
            kotlin: `THero(
  eyebrow = "봄 · 入学と花見",
  title = {
    Text(buildAnnotatedString {
      append("일본에서,\\n")
      withStyle(SpanStyle(color = Tenseigo.colors.accentStrong)) { append("한 번 더") }
      append(" 자라기.")
    })
  },
  description = "아기의 첫 말부터 첫 출근 인사까지 …",
  actions = {
    TButton(text = "무료로 다시 태어나기", size = TButtonSize.Lg, onPress = { start() })
    TButton(text = "1분 미리 듣기", variant = TButtonVariant.Secondary, size = TButtonSize.Lg, leadingIcon = TIcons.Play, onPress = { preview() })
  },
  trust = listOf("카드 등록 없이 시작", "iOS · Android · 웹"),
  visual = { AppPreview() },
)`,
          }}
        >
          <HeroDemo />
        </Example>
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
