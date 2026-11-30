'use client';
import { useEffect } from 'react';
import { layers } from '../overlays/floating.ts';

/*
 * 화면에 보이지 않게 읽어 주는 말 한 줄 — 앱 전체가 함께 쓰는 알림 영역(aria-live) 하나로 보낸다.
 * 부품마다 sr-only 영역을 따로 두면 같은 말이 두 번 읽히거나, 막 생긴 영역이라 아예 안 읽힌다.
 *
 * 쓰는 때 (문서 /feedback/announce):
 *  - polite(기본): 정답 · 오답 판정, 도장을 받음, 연속 등교 수가 바뀜, 저장됨처럼 하던 일을 끊지 않아도 되는 소식
 *  - assertive: 지금 하던 일을 멈춰야 하는 소식만 (연결이 끊김, 시간이 다 됨)
 *  - 쓰지 않는 때: 화면에 새로 나타나 포커스가 가는 것(대화상자 · ErrorSummary), 스스로 role=alert 인 InlineAlert
 */

export type Politeness = 'polite' | 'assertive';

export interface AnnounceOptions {
  /** polite(기본) — 읽던 것을 끝낸 뒤 · assertive — 바로 끊고 */
  politeness?: Politeness;
}

/** 영역을 다루는 쪽 — 브라우저는 DOM, 테스트는 가짜 */
export interface AnnouncerHost {
  /** 영역을 준비한다. 지금 막 만들었으면 true (읽기 프로그램이 알아챌 때까지 잠깐 기다려야 한다) */
  prepare(politeness: Politeness): boolean;
  /** 영역에 말 한 줄을 붙이고, 그 줄을 지우는 함수를 돌려준다 */
  append(politeness: Politeness, text: string): () => void;
  schedule(fn: () => void, ms: number): void;
  now(): number;
}

/**
 * ms. 움직임이 아니라 읽기 프로그램의 사정이라 motion 토큰이 아니다.
 * ready: 막 만든 영역을 알아채는 시간 · gap: 말과 말 사이(붙자마자 다음 말이 오면 앞의 말이 잘린다) ·
 * clearAfter: 읽은 줄을 지우기까지 · dedupeWithin: 같은 말을 한 번으로 치는 시간(두 번 도는 효과 · 두 번 누름)
 */
export const ANNOUNCE_TIMING = { ready: 100, gap: 250, clearAfter: 7000, dedupeWithin: 1000 } as const;

export function createAnnouncer(host: AnnouncerHost) {
  const queue: { politeness: Politeness; text: string }[] = [];
  let busy = false;
  let last: { key: string; at: number } | null = null;
  // 영역마다 말을 붙여도 되는 때 — 막 만든 영역은 읽기 프로그램이 알아챌 때까지 기다린다
  const readyAt: Partial<Record<Politeness, number>> = {};
  const prepare = (p: Politeness) => {
    if (host.prepare(p)) readyAt[p] = host.now() + ANNOUNCE_TIMING.ready;
  };

  // 차례가 오면 그때 맨 앞을 꺼낸다 — 그 사이에 온 급한 말이 앞에 끼어들 수 있게
  const tick = () => {
    const head = queue[0];
    if (!head) {
      busy = false;
      return;
    }
    const wait = (readyAt[head.politeness] ?? 0) - host.now();
    if (wait > 0) return host.schedule(tick, wait);
    const item = queue.shift()!;
    const remove = host.append(item.politeness, item.text);
    host.schedule(remove, ANNOUNCE_TIMING.clearAfter);
    host.schedule(tick, ANNOUNCE_TIMING.gap);
  };

  return {
    announce(message: string, { politeness = 'polite' }: AnnounceOptions = {}) {
      const text = message.trim();
      if (!text) return;
      const key = `${politeness}\n${text}`;
      const now = host.now();
      if (last && last.key === key && now - last.at < ANNOUNCE_TIMING.dedupeWithin) return;
      last = { key, at: now };
      const item = { politeness, text };
      const firstPolite = politeness === 'assertive' ? queue.findIndex((q) => q.politeness === 'polite') : -1;
      if (firstPolite < 0) queue.push(item);
      else queue.splice(firstPolite, 0, item);
      prepare(politeness);
      if (busy) return;
      busy = true;
      host.schedule(tick, 0);
    },
    /** 두 영역을 미리 만들어 둔다 — 첫 말이 막 생긴 영역에 떨어져 안 읽히는 일을 줄인다 */
    prepare() {
      prepare('polite');
      prepare('assertive');
    },
  };
}

const ATTR = 'data-tenseigo-announcer';

/** 모달(showModal)이 떠 있으면 그 밖은 inert 라 읽히지 않는다 — 맨 위 모달 안에 영역을 둔다 (Toaster 와 같은 이유) */
function regionRoot(): HTMLElement {
  return layers.topModal() ?? document.body;
}

function region(politeness: Politeness): { el: HTMLElement; fresh: boolean } {
  const root = regionRoot();
  const found = [...root.children].find((c): c is HTMLElement => c.getAttribute(ATTR) === politeness);
  if (found) return { el: found, fresh: false };
  // React 트리 밖에 둔다 — 서버 그림에 없고 화면이 뜬 뒤에만 생기므로 하이드레이션과 상관없다
  const el = document.createElement('div');
  el.setAttribute(ATTR, politeness);
  el.setAttribute('aria-live', politeness);
  el.setAttribute('aria-relevant', 'additions');
  el.className = 'sr-only';
  root.appendChild(el);
  return { el, fresh: true };
}

const domHost: AnnouncerHost = {
  prepare: (p) => region(p).fresh,
  append(p, text) {
    const line = document.createElement('div');
    line.textContent = text;
    region(p).el.appendChild(line);
    return () => line.remove();
  },
  schedule: (fn, ms) => void setTimeout(fn, ms),
  now: () => performance.now(),
};

let shared: ReturnType<typeof createAnnouncer> | null = null;
const announcer = () => (shared ??= createAnnouncer(domHost));

/** 읽어 줄 말 한 줄을 보낸다. 어느 부품 · 이벤트 처리기 · 비동기 작업에서든 부를 수 있고, 서버에서는 아무것도 하지 않는다 */
export function announce(message: string, options?: AnnounceOptions): void {
  if (typeof document === 'undefined') return;
  announcer().announce(message, options);
}

/**
 * 부품에서 쓰는 모양. 화면이 뜨면 영역을 미리 만들어 두고, message 를 주면 그 말이 바뀔 때마다(처음 포함) 읽는다.
 * 돌려준 announce 는 이벤트 처리기에서 부른다.
 */
export function useAnnounce(message?: string, options?: AnnounceOptions): typeof announce {
  const politeness = options?.politeness;
  useEffect(() => {
    announcer().prepare();
  }, []);
  useEffect(() => {
    if (message) announce(message, { politeness });
  }, [message, politeness]);
  return announce;
}
