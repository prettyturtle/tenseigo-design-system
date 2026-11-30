'use client';
import { motion } from 'motion/react';
import { useEffect, useState, type HTMLAttributes, type ReactNode } from 'react';
import { RollingNumber } from '../data-display/RollingNumber.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { hanamaru, Stamp, type StampDefinition } from './Stamp.tsx';
import { useLearnText } from '../theme/UiTextProvider.tsx';
import { fill } from '../lib/uiText.ts';
import { announce, useAnnounce } from '../lib/announce.ts';

export interface LevelUpProps extends HTMLAttributes<HTMLDivElement> {
  /** 새 레벨 */
  level: number;
  /** 이전 레벨 — 여기서부터 세어 올라간다. 기본 level - 1 */
  from?: number;
  /** 큰 제목. 기본 "레벨 업!" */
  title?: string;
  /** 일본어 한 줄 (예: レベルアップ！) */
  ja?: string;
  /** 무엇이 열렸는지 한 줄 */
  subtitle?: string;
  /** 아래 버튼 칸 (예: <Button>계속</Button>) */
  action?: ReactNode;
  /** 바뀔 때마다 축하를 처음부터 다시 (key 대신) */
  replay?: number;
}

// 하나마루의 꽃잎 고리만 — 가운데 소용돌이 자리에 레벨 숫자가 들어간다
const petals: StampDefinition = { ...hanamaru, id: 'levelUp', label: '레벨 업', strokes: [{ ...hanamaru.strokes[1]!, delay: 0 }] };

// 조각 14개 — 각도·거리·색을 미리 정해 두어 매번 같은 모양으로 한 번 흩날린다 (네이티브는 Canvas 로 같은 값)
const BITS = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2 + (i % 2 ? 0.18 : -0.12);
  const r = 78 + ((i * 37) % 5) * 9;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.8, rotate: (i % 3 ? 1 : -1) * (90 + i * 23), tone: ['bg-accent', 'bg-accent-strong', 'bg-correct'][i % 3]! };
});

function Celebration({ level, from, title, ja, subtitle, action }: Omit<LevelUpProps, 'replay'>) {
  const m = useMotionTokens();
  const start = from ?? level - 1;
  const [rolled, setRolled] = useState(m.reduced);
  const stampAt = m.duration('base');
  const burstAt = stampAt + m.duration('slow');

  useEffect(() => {
    if (m.reduced) {
      setRolled(true);
      return;
    }
    // 조각이 흩날리는 순간 숫자 띠가 이전 레벨에서 새 레벨로 굴러간다 (RollingNumber 의 성적 숫자 패턴 — deliberate + standard).
    // from 은 화면이 뜨자마자 굴러 burstAt 전에 끝나 버려 값을 바꾸는 쪽으로 미룬다
    const t = setTimeout(() => {
      setRolled(true);
      haptic('success');
    }, burstAt * 1000);
    return () => clearTimeout(t);
  }, [m, burstAt]);

  return (
    <>
      <div className="relative grid size-(--level-up-badge) place-items-center">
        {!m.reduced &&
          BITS.map((b, i) => (
            <motion.span
              key={i}
              aria-hidden
              className={cn('absolute top-1/2 left-1/2 h-3 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full', b.tone)}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.4, rotate: 0 }}
              animate={{ x: b.x, y: [0, b.y, b.y + 24], opacity: [0, 1, 0], scale: 1, rotate: b.rotate }}
              transition={{ duration: m.duration('deliberate') * 1.6, ease: m.ease('enter'), delay: burstAt + i * (m.duration('instant') / 8) }}
            />
          ))}
        <Stamp stamp={petals} decorative className="absolute inset-0 size-full" delay={stampAt * 1000} />
        <motion.span
          className="relative font-sans text-display text-text tabular-nums"
          initial={m.reduced ? { opacity: 0 } : { opacity: 0, scale: 1.3 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={m.reduced ? m.fade : { ...m.spring('bouncy'), delay: burstAt }}
        >
          <RollingNumber value={rolled ? level : start} grouping={false} />
        </motion.span>
      </div>
      <div className="relative flex flex-col items-center gap-1">
        {ja && (
          <span lang="ja" className="jp text-headline">
            {ja}
          </span>
        )}
        <span className="text-title">{title}</span>
        {subtitle && <span className="text-body text-text-muted">{subtitle}</span>}
      </div>
      {action && <div className="relative mt-1 flex w-full flex-wrap justify-center gap-2">{action}</div>}
    </>
  );
}

/**
 * 레벨 업 축하 순간. 하나마루 도장이 찍히고, 숫자가 이전 레벨에서 새 레벨로 세어 올라가며, 작은 조각이 한 번 흩날린다 (반복하지 않음).
 * 축하 Dialog·레벨 화면 안에 놓는 내용 부품이다. 동작 줄이기에서는 조각 없이 다 그려진 모양이 투명도로만 나타난다.
 */
export function LevelUp({ level, from, title: titleProp, ja, subtitle, action, replay = 0, className, ...rest }: LevelUpProps) {
  const L = useLearnText();
  const title = titleProp ?? L.levelUp;
  // 앱 공용 알림 영역으로 읽는다 — 부품 안 live 영역은 이미 채워진 채 뜨면 읽히지 않고, 다시 보기(replay)에도 다시 읽지 않았다
  const reached = fill(L.levelReached, { n: level, subtitle: subtitle ?? '' });
  useAnnounce();
  useEffect(() => announce(reached), [reached, replay]);
  return (
    <div
      role="group"
      aria-label={fill(L.levelOf, { title, n: level })}
      className={cn(
        'relative flex min-w-0 flex-col items-center gap-4 overflow-hidden rounded-xl bg-linear-to-b from-wash to-surface px-6 pt-8 pb-6 text-center',
        'shadow-[inset_0_0_0_1px_var(--color-border)]',
        className,
      )}
      {...rest}
    >
      <Celebration key={replay} level={level} from={from} title={title} ja={ja} subtitle={subtitle} action={action} />
    </div>
  );
}
