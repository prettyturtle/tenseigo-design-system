'use client';
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { BottomCTA } from '../actions/BottomCTA.tsx';
import { Button } from '../actions/Button.tsx';
import { announce } from '../lib/announce.ts';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { useControllable } from '../lib/useControllable.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { Steps, type StepItem } from './Steps.tsx';

type Check = () => boolean | Promise<boolean>;

export interface WizardStep extends StepItem {
  /** 이 단계의 내용 (입력칸들) */
  content: ReactNode;
  /** 「다음」 · 「완료」 전에 부르는 검사 — false 면 넘어가지 않는다. 비동기 가능. 내용 안에서는 useWizardValidation 도 된다 */
  validate?: Check;
}

/** 단계를 옮겨도 되는가 — 앞으로 갈 때만 지금 단계를 검사하고, guard 는 방향과 상관없이 늘 본다. 검사가 실패(throw)해도 막는다 */
export async function canChangeStep({ from, to, validate, guard }: { from: number; to: number; validate?: Check; guard?: (from: number, to: number) => boolean | Promise<boolean> }): Promise<boolean> {
  try {
    if (to > from && validate && !(await validate())) return false;
    if (guard && !(await guard(from, to))) return false;
    return true;
  } catch {
    return false;
  }
}

const WizardContext = createContext<((check: Check | null) => void) | null>(null);

/**
 * 단계 내용 안에서 그 단계의 검사를 건다 — 폼 상태를 내용이 가지고 있을 때. 「다음」을 누르면 step.validate 와 함께 불린다.
 * 검사 안에서 칸에 오류를 표시하고 false 를 돌려준다.
 */
export function useWizardValidation(check: Check) {
  const register = useContext(WizardContext);
  useEffect(() => {
    if (!register) return;
    register(check);
    return () => register(null);
  }, [register, check]);
}

export interface WizardProps {
  steps: WizardStep[];
  /** 지금 단계 (0부터) — 주면 제어 */
  current?: number;
  defaultCurrent?: number;
  onCurrentChange?: (index: number) => void;
  /** 마지막 단계에서 「완료」 — 검사를 통과하면 부른다. 비동기면 끝날 때까지 버튼이 기다림 표시 */
  onFinish: () => void | Promise<void>;
  /** 단계를 옮기기 직전에 부른다 (앞뒤 모두) — false 면 막는다. 예: 저장하지 않은 내용 확인 */
  guard?: (from: number, to: number) => boolean | Promise<boolean>;
  /** inline: 내용 아래 버튼 줄 · bottom: 모바일 화면 아래에 붙는 BottomCTA */
  actions?: 'inline' | 'bottom';
  /** 단계 제목의 단계 (기본 2) */
  headingLevel?: 2 | 3;
  backLabel?: string;
  nextLabel?: string;
  finishLabel?: string;
  /** 진행 단계의 읽어 주는 이름 (기본 「진행 단계」) */
  label?: string;
  className?: string;
}

/**
 * 여러 단계로 나눈 입력 흐름 — Steps + 지금 단계 내용 + 이전 · 다음(마지막은 완료).
 * 「다음」은 그 단계의 검사(비동기 가능)를 통과해야 넘어가고, 단계가 바뀌면 포커스가 새 단계 제목으로 가며 「3단계 중 2단계」를 읽어 준다.
 * 끝낸 단계는 Steps 의 표시를 눌러 돌아갈 수 있다.
 */
export function Wizard({
  steps,
  current: currentProp,
  defaultCurrent = 0,
  onCurrentChange,
  onFinish,
  guard,
  actions = 'inline',
  headingLevel = 2,
  backLabel,
  nextLabel,
  finishLabel,
  label,
  className,
}: WizardProps) {
  const t = useUiText();
  const [current, setCurrent] = useControllable(currentProp, defaultCurrent, onCurrentChange);
  const index = Math.min(Math.max(0, current), steps.length - 1);
  const step = steps[index]!;
  const last = index === steps.length - 1;
  const [busy, setBusy] = useState(false);
  const running = useRef(false);
  const registered = useRef<Check | null>(null);
  const register = useCallback((check: Check | null) => void (registered.current = check), []);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headId = useId();
  const Heading = headingLevel === 3 ? 'h3' : 'h2';

  // 첫 그림에서는 포커스를 빼앗지 않는다 — 사용자가 단계를 옮긴 뒤에만
  const shownIndex = useRef(index);
  useEffect(() => {
    if (shownIndex.current === index) return;
    shownIndex.current = index;
    headingRef.current?.focus();
    announce(fill(t.wizardProgress, { n: index + 1, total: steps.length, label: step.label }));
  }, [index, steps.length, step.label, t.wizardProgress]);

  const validate: Check = async () => (!step.validate || (await step.validate())) && (!registered.current || (await registered.current()));

  const run = async (to: number | 'finish') => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    try {
      if (to === 'finish') {
        if (await canChangeStep({ from: index, to: index + 1, validate })) await onFinish();
      } else if (await canChangeStep({ from: index, to, validate, guard })) {
        setCurrent(to);
      }
    } finally {
      running.current = false;
      setBusy(false);
    }
  };

  const back = { label: backLabel ?? t.wizardBack, onClick: () => run(index - 1), disabled: index === 0 || busy };
  const next = { label: last ? (finishLabel ?? t.wizardFinish) : (nextLabel ?? t.wizardNext), onClick: () => run(last ? 'finish' : index + 1), loading: busy };

  return (
    <div className={cn('flex min-w-0 flex-col gap-6', className)}>
      <Steps steps={steps.map(({ id, label: l, description, help }) => ({ id, label: l, description, help }))} current={index} label={label} onStepPress={(i) => run(i)} />
      {/* bottom: 내용이 짧아도 버튼 칸이 화면 아래에 오게 내용이 남은 높이를 채운다 */}
      <section aria-labelledby={headId} className={cn('flex min-w-0 flex-col gap-4', actions === 'bottom' && 'flex-1')}>
        <Heading ref={headingRef} id={headId} tabIndex={-1} className="text-headline text-text outline-none">
          {step.label}
        </Heading>
        {/* key: 단계마다 내용을 새로 띄워 그 단계의 useWizardValidation 만 걸린다 */}
        <WizardContext value={register}>
          <div key={step.id} className="min-w-0">
            {step.content}
          </div>
        </WizardContext>
      </section>
      {actions === 'bottom' ? (
        <BottomCTA primary={next} secondary={index > 0 ? back : undefined} />
      ) : (
        <div className="flex flex-wrap justify-between gap-2">
          <Button variant="secondary" disabled={back.disabled} onClick={back.onClick}>
            {back.label}
          </Button>
          <Button loading={next.loading} onClick={next.onClick}>
            {next.label}
          </Button>
        </div>
      )}
    </div>
  );
}
