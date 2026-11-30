import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '@tenseigo/ui/data-display/Table';
import type { ComponentContract } from '@tenseigo/ui/lib/contract';
import type { ReactNode } from 'react';
import { PlatformNote } from './PlatformNote.tsx';

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <h3 className="mb-2 text-[12px] font-semibold tracking-[0.02em] text-text-subtle">{title}</h3>
      {children}
    </div>
  );
}

const list = 'divide-y divide-border rounded-lg border border-border bg-surface text-[13px] leading-[20px]';
const chip = 'rounded-md bg-surface-2 px-2 py-1 font-mono text-[11.5px] text-text';

const GESTURE: Record<string, string> = { tap: '누르기', longPress: '길게 누르기', drag: '끌기', swipe: '밀기', pinch: '집기' };

/**
 * 플랫폼 계약 (web/ui/src/<분류>/<이름>.contract.json) 을 그대로 보여 준다.
 * 웹 구현이 아니라 이 계약이 iOS·Android 의 기준이다 (DESIGN.md 5장, 스키마는 web/ui/contract.schema.json).
 */
export function ContractPanel({ contract: c }: { contract: ComponentContract }) {
  return (
    <div className="grid gap-6">
      <p className="text-[14px] leading-[22px] text-text-muted">{c.summary}</p>
      <div className="grid gap-6 md:grid-cols-2">
        <Block title="부분 (anatomy)">
          <ul className={list}>
            {c.anatomy.map((p) => (
              <li key={p.name} className="flex gap-3 px-4 py-2">
                <code className="w-28 shrink-0 font-mono text-[12px] font-semibold">{p.name}</code>
                <span className="min-w-0 wrap-break-word text-text-muted">{p.description}</span>
              </li>
            ))}
          </ul>
        </Block>
        <Block title="상태 (states)">
          <ul className={list}>
            {c.states.map((s) => (
              <li key={`${s.id}-${s.name}`} className="flex gap-3 px-4 py-2">
                <span className="w-28 shrink-0">
                  <span className="block font-semibold">{s.name}</span>
                  <code className="font-mono text-[11px] text-text-subtle">{s.id}</code>
                </span>
                <span className="min-w-0 wrap-break-word text-text-muted">
                  {s.description}
                  {s.tokens && <span className="mt-0.5 block font-mono text-[11px] wrap-anywhere text-text-subtle">{s.tokens.join(' · ')}</span>}
                </span>
              </li>
            ))}
          </ul>
        </Block>
      </div>

      {!!(c.variants?.length || c.sizes?.length) && (
        <div className="grid gap-6 md:grid-cols-2">
          {c.variants && c.variants.length > 0 && (
            <Block title="변형 (variants)">
              <ul className={list}>
                {c.variants.map((v) => (
                  <li key={v.name} className="px-4 py-2">
                    <code className="font-mono text-[12px] font-semibold">{v.name}</code>{' '}
                    <span className="text-text-muted">{v.values.join(' · ')}</span>
                    {v.description && <span className="block text-text-subtle">{v.description}</span>}
                  </li>
                ))}
              </ul>
            </Block>
          )}
          {c.sizes && c.sizes.length > 0 && (
            <Block title="크기 (pt = 웹 px = Android dp, 큰 글자에서는 최소값)">
              <div className="flex flex-wrap gap-2">
                {c.sizes.map((s) => (
                  <span key={s.name} className="rounded-md border border-border bg-surface px-3 py-1.5 text-[13px]">
                    <b className="font-mono">{s.name}</b> <span className="text-text-muted">{s.height}</span>
                    {s.description && <span className="text-text-subtle"> · {s.description}</span>}
                  </span>
                ))}
              </div>
            </Block>
          )}
        </div>
      )}

      {c.motion.length > 0 && (
        <Block title="움직임 (motion)">
          <Table label="움직임" density="compact" className="[&_table]:min-w-[560px]">
            <TableHead>
              <TableRow>
                <TableHeaderCell>언제</TableHeaderCell>
                <TableHeaderCell>어떻게 · 토큰</TableHeaderCell>
                <TableHeaderCell>동작 줄이기</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {c.motion.map((m) => (
                <TableRow key={m.trigger}>
                  <TableCell className="text-label font-semibold whitespace-nowrap">{m.trigger}</TableCell>
                  <TableCell className="text-label font-normal">
                    <span className="text-text-muted">{m.pattern}</span>
                    <span className="mt-0.5 block font-mono text-caption wrap-anywhere text-text-subtle">{m.tokens.join(' · ')}</span>
                  </TableCell>
                  <TableCell className="text-label font-normal">
                    <span className="text-text-muted">{m.reduced}</span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Block>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Block title="접근성 (a11y)">
          <ul className={list}>
            <li className="px-4 py-2">
              <b>역할</b> <span className="text-text-muted">{c.a11y.role}</span>
            </li>
            <li className="px-4 py-2">
              <b>읽는 이름</b> <span className="text-text-muted">{c.a11y.label}</span>
            </li>
            {c.a11y.keyboard.map((k) => (
              <li key={k} className="px-4 py-2 text-text-muted">
                키보드·스위치: {k}
              </li>
            ))}
            {c.a11y.minTouch > 0 && <li className="px-4 py-2 text-text-muted">터치 영역 최소 {c.a11y.minTouch}×{c.a11y.minTouch}pt</li>}
            <li className="px-4 py-2">
              <b>큰 글자</b> <span className="text-text-muted">{c.a11y.largeText}</span>
            </li>
            {c.a11y.notes?.map((n) => (
              <li key={n} className="px-4 py-2 text-text-muted">
                {n}
              </li>
            ))}
          </ul>
        </Block>
        <div className="grid content-start gap-6">
          <Block title="쓰는 토큰">
            <div className="flex flex-wrap gap-1.5">
              {c.tokens.map((t) => (
                <code key={t} className={chip}>
                  {t}
                </code>
              ))}
            </div>
          </Block>
          <Block title="진동 (haptics)">
            {c.haptics.length ? (
              <ul className="grid gap-1 text-[13px] text-text-muted">
                {c.haptics.map((h) => (
                  <li key={h.trigger}>
                    {h.trigger} → <code className={chip}>{h.token}</code>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13px] text-text-subtle">없음</p>
            )}
          </Block>
          {c.gestures && c.gestures.length > 0 && (
            <Block title="손짓 (터치 우선 · 대체 수단)">
              <ul className="grid gap-1 text-[13px] text-text-muted">
                {c.gestures.map((g) => (
                  <li key={g.gesture + g.action}>
                    <b className="text-text">{GESTURE[g.gesture] ?? g.gesture}</b> {g.action} — 대체: {g.alternative}
                  </li>
                ))}
              </ul>
            </Block>
          )}
        </div>
      </div>

      <Block title="플랫폼 구현 (platform)">
        <PlatformNote web={c.platform.web} swiftui={c.platform.swiftui} compose={c.platform.compose} />
        {c.platform.notes && (
          <ul className="mt-3 grid gap-1 text-[13px] leading-[20px] text-text-muted">
            {c.platform.notes.map((n) => (
              <li key={n}>• {n}</li>
            ))}
          </ul>
        )}
      </Block>
    </div>
  );
}
