/** SwiftUI (response, dampingFraction) 스프링을 다른 플랫폼 값으로 바꾼다. 질량 1 기준. */
export interface SpringSpec {
  response: number;
  dampingFraction: number;
}

export interface DerivedSpring extends SpringSpec {
  /** Compose `spring(stiffness = …)`, Motion `stiffness` — (2π / response)² */
  stiffness: number;
  /** Motion `damping` — 2 × dampingFraction × √stiffness */
  damping: number;
  mass: 1;
  /** CSS `linear()` 곡선과 그 곡선이 1 에 머무르기 시작하는 시간 */
  css: { easing: string; durationMs: number };
}

/** 위치 x(t) (0 → 1) — 정지 상태에서 출발한 감쇠 진동 */
export function springPosition({ response, dampingFraction: z }: SpringSpec): (t: number) => number {
  const w = (2 * Math.PI) / response;
  if (z < 1) {
    const wd = w * Math.sqrt(1 - z * z);
    return (t) => 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
  }
  return (t) => 1 - Math.exp(-w * t) * (1 + w * t);
}

/** 시안 C 의 springLinear 와 같은 방법: 0.2% 안에 들어오는 시간을 길이로, 그 구간을 균등 표본으로 linear() 를 만든다. */
export function springToLinear(spec: SpringSpec): { easing: string; durationMs: number } {
  const f = springPosition(spec);
  let T = 0;
  for (let t = 3; t > 0; t -= 0.002) {
    if (Math.abs(f(t) - 1) > 0.002) {
      T = t;
      break;
    }
  }
  T = Math.ceil(T * 100) / 100;
  const n = spec.dampingFraction < 0.7 ? 40 : 24;
  const pts: number[] = [];
  for (let i = 0; i <= n; i++) pts.push(i === n ? 1 : +f((T * i) / n).toFixed(3));
  return { easing: `linear(${pts.join(', ')})`, durationMs: Math.round(T * 1000) };
}

export function deriveSpring(spec: SpringSpec): DerivedSpring {
  const stiffness = Math.round(((2 * Math.PI) / spec.response) ** 2);
  const damping = +(2 * spec.dampingFraction * Math.sqrt(stiffness)).toFixed(1);
  return { ...spec, stiffness, damping, mass: 1, css: springToLinear(spec) };
}
