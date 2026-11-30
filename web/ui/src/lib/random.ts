// 씨앗 난수 — 서버와 브라우저의 첫 그림이 같도록 Math.random 대신 쓴다

/** 씨앗이 같으면 같은 수열 (mulberry32). 글자 씨앗은 FNV-1a 로 수로 바꾼다 */
export function rng(seed: string | number): () => number {
  let a = typeof seed === 'number' ? seed : [...seed].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619), 2166136261);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 씨앗이 같으면 늘 같은 순서로 섞는다 (Fisher–Yates). 원본은 그대로 */
export function shuffleBySeed<T>(items: readonly T[], seed: number): T[] {
  // 씨앗을 먼저 32비트 부호 없는 정수로 — 음수 소수 · Infinity 씨앗에서도 MatchPairs 의 예전 순서와 같다
  const rand = rng(seed >>> 0);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
