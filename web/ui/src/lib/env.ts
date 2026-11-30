// 운영 빌드인지 — 번들러가 process.env.NODE_ENV 를 글자 그대로 바꾸므로 이 식을 구조 분해나 ?. 로 바꾸지 않는다

/** 운영(production)이면 true. process 가 없는 환경(브라우저에 그대로 실린 경우)은 운영으로 본다 */
export function isProduction(): boolean {
  try {
    return process.env.NODE_ENV === 'production';
  } catch {
    return true;
  }
}
