/** 문서용 캐릭터 얼굴 그림 (Avatar 의 image 칸 예시). 실제 앱은 3D 캐릭터 엔진의 얼굴이 이 자리에 들어간다. */
export function CharacterFace({ hair = 'fill-text' }: { hair?: string }) {
  return (
    <svg viewBox="0 0 100 100" className="size-full" aria-hidden>
      <rect width="100" height="100" className="fill-wash" />
      <circle cx="50" cy="58" r="30" className="fill-surface" />
      <path d="M18 56 C18 26 82 26 82 56 C74 40 60 36 50 44 C40 36 26 40 18 56 Z" className={hair} />
      <circle cx="40" cy="62" r="3.2" className="fill-text" />
      <circle cx="60" cy="62" r="3.2" className="fill-text" />
      <path d="M44 74 Q50 79 56 74" className="fill-none stroke-text" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="33" cy="70" r="4" className="fill-accent opacity-40" />
      <circle cx="67" cy="70" r="4" className="fill-accent opacity-40" />
    </svg>
  );
}
