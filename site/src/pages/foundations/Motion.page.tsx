import { Button } from '@tenseigo/ui/actions/Button';
import { useMotionTokens } from '@tenseigo/ui/lib/motion';
import { useTheme } from '@tenseigo/ui/theme/ThemeProvider';
import { motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { MotionBoard } from '../../home/MotionBoard.tsx';
import { Example, PageHeader, Section, type PageMeta, CodeTabs } from '../../kit';

export const meta: PageMeta = {
  title: 'Motion',
  category: 'foundations',
  order: 6,
  description: '움직임도 토큰입니다 — 시간 다섯, 곡선 넷, 스프링 셋. 누르면 80ms 안에 반응하고, 감정의 순간에만 스프링을, 동작 줄이기에서는 투명도만 씁니다.',
  status: 'stable',
};

const WORDS = ['先輩', '挨拶', '部活', '放課後', '練習'];

/** 목록 등장 — 아래에서 8 올라오며 30ms 간격. 다시 재생은 key 를 바꿔 이전 움직임을 끊고 처음부터 */
function ListEnter() {
  const m = useMotionTokens();
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <ul key={run} className="grid w-full max-w-xs gap-2">
        {WORDS.map((w, i) => (
          <motion.li
            key={w}
            initial={m.reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={m.reduced ? m.fade : { duration: m.duration('base'), ease: m.ease('enter'), delay: i * 0.03 }}
            className="jp rounded-md bg-surface-2 px-4 py-2.5 text-[16px]"
          >
            {w}
          </motion.li>
        ))}
      </ul>
      <Button variant="secondary" size="sm" leadingIcon={RotateCcw} onClick={() => setRun((r) => r + 1)}>
        목록 등장 다시
      </Button>
    </div>
  );
}

/** 정답(도장 bouncy) · 오답(좌우 4 흔들림) — 같은 칸에서 상태만 바꾼다 */
function Feedback() {
  const m = useMotionTokens();
  const [state, setState] = useState<{ kind: 'idle' | 'correct' | 'wrong'; n: number }>({ kind: 'idle', n: 0 });
  const anim =
    state.kind === 'correct'
      ? m.reduced
        ? { opacity: [0.3, 1] }
        : { scale: [1.3, 1], opacity: [0, 1] }
      : state.kind === 'wrong'
        ? m.reduced
          ? { opacity: [0.4, 1] }
          : { x: [0, -4, 4, -4, 4, 0] }
        : {};
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <motion.div
        key={state.n}
        animate={anim}
        transition={state.kind === 'correct' ? m.spring('bouncy') : { duration: m.duration('base') }}
        className={
          'relative grid h-16 w-56 place-items-center rounded-lg text-[17px] font-semibold shadow-[inset_0_0_0_1px_var(--color-border)] transition-colors duration-fast ease-standard ' +
          (state.kind === 'correct' ? 'bg-correct-soft text-text' : state.kind === 'wrong' ? 'bg-wrong-soft text-text' : 'bg-surface')
        }
      >
        <span className="jp">お疲れ様です</span>
      </motion.div>
      <div className="flex gap-2">
        <Button size="sm" onClick={() => setState((s) => ({ kind: 'correct', n: s.n + 1 }))}>
          정답
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setState((s) => ({ kind: 'wrong', n: s.n + 1 }))}>
          오답
        </Button>
      </div>
    </div>
  );
}

export default function MotionPage() {
  const { reducedMotion } = useTheme();
  return (
    <>
      <PageHeader meta={meta} importLine="duration-fast ease-standard · spring-snappy · useMotionTokens().spring('bouncy')" />

      <Section title="시간 · 곡선 · 스프링" description="재생을 누르면 공이 그 토큰으로 움직입니다. 다시 누르면 이전 움직임을 끊고 처음부터 다시 — 반응이 늘 보이게. 스프링 값은 지금 밀도 기준이고, 백오피스에서는 튕김이 없습니다.">
        <MotionBoard />
      </Section>

      <Section title="패턴" description={reducedMotion ? '지금 동작 줄이기가 켜져 있어 이동·확대 없이 투명도로만 움직입니다.' : '위 막대에서 동작 줄이기를 켜면 같은 패턴이 투명도로만 바뀝니다.'}>
        <Example
          title="목록 등장 — base + enter, 30ms 간격"
          code={{
            web: `<motion.li initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
  transition={{ duration: m.duration('base'), ease: m.ease('enter'), delay: i * 0.03 }} />`,
            swift: `// base + enter, 아래에서 8(TenseigoSpace.s2) 올라오며 30ms(TenseigoMotion.stagger) 간격(늦춤은 TenseigoDuration.slow 까지) — 동작 줄이기면 투명도만
ForEach(Array(words.enumerated()), id: \\.offset) { i, word in
  Text(word).tenseigoAppear(index: i)
}

// 넣고 빼는 칸은 같은 움직임의 전환으로 — 움직임은 값을 바꾸는 쪽이 정한다
if shown { Banner().transition(TRiseTransition(reduceMotion: ts.reduceMotion)) }
Button("알림 보기") { withAnimation(TenseigoEase.enter(TenseigoDuration.base)) { shown = true } }`,
            kotlin: `words.forEachIndexed { i, word ->
  val p = remember { Animatable(0f) }
  LaunchedEffect(Unit) { p.animateTo(1f, tween(TenseigoDuration.base, delayMillis = i * 30, easing = TenseigoEase.enter)) }
  Text(word, Modifier.graphicsLayer { alpha = p.value; translationY = (1 - p.value) * 8.dp.toPx() })
}`,
          }}
        >
          <ListEnter />
        </Example>
        <Example
          title="정답 · 오답"
          description="정답은 1.3배에서 bouncy 로 내려앉고, 오답은 좌우로 4 두 번 — 빨간 경고 대신 차분한 색."
          code={{
            web: `// 정답
animate={{ scale: [1.3, 1] }} transition={m.spring('bouncy')}
// 오답
animate={{ x: [0, -4, 4, -4, 4, 0] }} transition={{ duration: m.duration('base') }}`,
            swift: `@Environment(\\.tenseigo) private var ts

// 정답
.scaleEffect(landed ? 1 : 1.3)
.animation(ts.springs.bouncy, value: landed)
// 오답
.keyframeAnimator(initialValue: 0.0, trigger: wrongCount) { content, x in
  content.offset(x: x)
} keyframes: { _ in
  let step = TenseigoDuration.base / 5
  LinearKeyframe(-4, duration: step)
  LinearKeyframe(4, duration: step)
  LinearKeyframe(-4, duration: step)
  LinearKeyframe(4, duration: step)
  LinearKeyframe(0, duration: step)
}`,
            kotlin: `// 정답
scale.snapTo(1.3f)
scale.animateTo(1f, Tenseigo.springs.bouncy.spec())
// 오답
x.animateTo(0f, keyframes {
  durationMillis = TenseigoDuration.base
  -4f at TenseigoDuration.base * 1 / 5
  4f at TenseigoDuration.base * 2 / 5
  -4f at TenseigoDuration.base * 3 / 5
  4f at TenseigoDuration.base * 4 / 5
})`,
          }}
        >
          <Feedback />
        </Example>
      </Section>

      <Section title="원칙">
        <ol className="grid gap-2 text-[15px] leading-[24px] text-text-muted">
          <li><b className="text-text">1. 누르면 바로.</b> 80ms(instant) 안에 무언가 변합니다 — pressable + usePress.</li>
          <li><b className="text-text">2. 들어올 때 감속, 나갈 때 가속.</b> enter · exit 곡선.</li>
          <li><b className="text-text">3. 감정의 순간엔 스프링.</b> 정답 도장, 시트, 하트.</li>
          <li><b className="text-text">4. 한 번에 하나만 주인공.</b> 목록은 30ms 간격으로.</li>
          <li><b className="text-text">5. 동작 줄이기를 존중.</b> 이동·확대 대신 투명도.</li>
          <li><b className="text-text">6. 되풀이하는 움직임은 키프레임으로.</b> SwiftUI 는 keyframeAnimator(repeating: true) 에 같은 곡선의 TenseigoCurve 를 씁니다 — phaseAnimator 는 앱이 뜨는 첫 화면에서 한 단계 뒤 멈춥니다.</li>
        </ol>
      </Section>

      <Section title="쓰는 법">
        <CodeTabs
          items={[
            { id: 'web', label: '웹 (React · Tailwind)', lang: 'tsx', code: `// CSS 로 충분할 때
<div className="transition-colors duration-fast ease-standard" />
<div className="transition-[scale] spring-bouncy" />

// Motion 으로 (밀도 · 동작 줄이기를 알아서 따름)
const m = useMotionTokens();
<motion.div animate={{ scale: 1 }} transition={m.spring('bouncy')} />` },
            { id: 'swift', label: 'SwiftUI', lang: 'swift', code: `@Environment(\\.tenseigo) private var ts

// 짧은 전환 (색 바꾸기)
.animation(TenseigoEase.standard(TenseigoDuration.fast), value: selected)

// 스프링 (밀도를 따름)
.animation(ts.springs.bouncy, value: done)

// 누름 — instant 로 줄고 snappy 로 복귀(관리 화면은 누름 겹, 동작 줄이기는 투명도). 글자색은 Button 바깥에
Button(action: save) { label }
  .buttonStyle(TPressStyle(shape: RoundedRectangle(cornerRadius: TenseigoRadius.md)))
  .foregroundStyle(ts.colors.onPrimary)

// 작은 그림 버튼 — 누르는 영역은 44, 키보드 포커스엔 고리
Button(action: close) { TIcon.x }
  .buttonStyle(TPressStyle(.icon, shape: Circle()))
  .tenseigoHitArea()
  .tenseigoFocusRing(cornerRadius: TenseigoRadius.full)

// 맞힌 수가 늘 때만 성공 진동
ScoreView(count: correctCount)
  .tenseigoHaptic(.success, trigger: correctCount, when: { old, new in new > old })` },
            { id: 'kotlin', label: 'Compose', lang: 'kotlin', code: `// 짧은 전환 (색 바꾸기)
animateColorAsState(target, tween(TenseigoDuration.fast, easing = TenseigoEase.standard))

// 스프링 (밀도를 따름)
animateFloatAsState(target, Tenseigo.springs.bouncy.spec())` },
          ]}
        />
      </Section>
    </>
  );
}
