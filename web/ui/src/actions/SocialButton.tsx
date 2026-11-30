'use client';
import { useId, type ButtonHTMLAttributes, type Ref } from 'react';
import { cn } from '../lib/cn.ts';
import { ButtonShell } from './Button.tsx';

export type SocialProvider = 'kakao' | 'google';
export type SocialButtonSize = 'md' | 'lg';

export interface SocialButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** 어느 회사의 로그인인가 — 색·로고는 그 회사 버튼 지침이 정한 값이라 바꿀 수 없다(모서리는 카카오 지침 12 에 구글도 맞춤) */
  provider: SocialProvider;
  size?: SocialButtonSize;
  /** 부모 너비를 꽉 채운다 */
  block?: boolean;
  /** 로딩 중 — Button 과 같다(같은 껍데기): 누름을 막고 Spinner 를 겹치며 너비는 그대로 */
  loading?: boolean;
  /** 버튼 글 — 카카오는 「카카오 로그인」·「로그인」, 구글은 「Google 계정으로 로그인」·「Google 계정으로 계속」 처럼 지침이 허용한 글만 */
  children: string;
  ref?: Ref<HTMLButtonElement>;
}

const providers: Record<SocialProvider, string> = {
  kakao: 'bg-(--social-button-kakao-bg) text-(--social-button-kakao-fg)',
  google: 'bg-(--social-button-google-bg) text-(--social-button-google-fg) shadow-[inset_0_0_0_1px_var(--social-button-google-border)]',
};

// 구글 최신 지침(영문)의 버튼 글꼴은 Google Sans Medium 이다(한국어판 문서는 옛 Roboto). Google Fonts 의 기존 글꼴 링크로 불러오고, 한글은 앱 글꼴로 넘어간다.
const GOOGLE_FONT = "'Google Sans', var(--font-sans)";

// 모서리는 카카오 지침의 12 (radius.md) — 구글 버튼도 같은 모서리로 맞춰 둘이 같은 무게로 보이게 한다.
const sizes: Record<SocialButtonSize, string> = {
  md: 'min-h-(--button-height-md) px-4 gap-2 text-label font-medium',
  lg: 'min-h-(--button-height-lg) px-6 gap-2 text-body font-medium',
};

/** 카카오 공식 말풍선 심볼 (developers.kakao.com 카카오 로그인 리소스). 모양·비율·색은 바꾸지 않는다. */
function KakaoSymbol() {
  return (
    <svg aria-hidden viewBox="27 16.5 13 15" className="size-(--icon-size-md) shrink-0 fill-(--social-button-kakao-symbol)">
      <path d="m33.501 16.5225c-3.5788 0-6.4785 2.4812-6.4785 5.5416 0 1.9671 1.1994 3.6955 3.0067 4.6782l-.6111 2.469c-.0227.0737-.0049.1527.0438.2071.0356.0386.0842.0596.1312.0596.0406 0 .0811-.014.1151-.0439l2.6258-1.9197c.3777.0579.7667.0895 1.1654.0895 3.5773 0 6.4786-2.4813 6.4786-5.5416s-2.8997-5.5398-6.477-5.5398z" />
    </svg>
  );
}

/** 구글 공식 G 로고 (signin-assets.zip). 크기·색·모양은 바꾸지 않는다 — 색은 모두 토큰 변수다. */
function GoogleG() {
  const id = useId().replace(/:/g, '');
  const blur = (k: number) => `${id}b${k}`;
  const blurs = [
    { k: 0, x: 5.25922, y: 4.90668, w: 29.7381, h: 29.772 },
    { k: 1, x: 12.9977, y: 14.828, w: 14.1038, h: 10.8265 },
    { k: 2, x: 23.9146, y: 13.1219, w: 18.8784, h: 10.1871 },
    { k: 3, x: 15.8659, y: 11.8415, w: 18.8171, h: 8.7561 },
    { k: 4, x: 20.1341, y: 8.54878, w: 18.8171, h: 8.7561 },
    { k: 5, x: 13.9756, y: 14.7683, w: 21.0122, h: 10.2195 },
    { k: 6, x: 19.0404, y: 9.00419, w: 12.2878, h: 10.0309 },
  ];
  const conic = [
    ['red', 0], ['red', 4.14555], ['blue', 39.154], ['blue', 72.0044], ['teal', 96.7463], ['green', 120.897], ['green', 154.722],
    ['lime', 179.136], ['yellow', 203.588], ['yellow-light', 226.915], ['yellow', 251.688], ['orange', 273.129], ['red', 289.305], ['red', 360],
  ]
    .map(([c, a]) => `var(--social-button-google-g-${c}) ${a}deg`)
    .join(',');
  const blob = (k: number) => ({ filter: `url(#${blur(k)})` });
  return (
    <svg aria-hidden viewBox="10 10 20 20" className="size-(--icon-size-md) shrink-0">
      <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="10" y="10" width="20" height="20" style={{ maskType: 'alpha' }}>
        <path
          d="M29.3987 18.1814H19.9849V22.0445H25.3598C25.1286 23.294 24.4294 24.3596 23.3676 25.0712C22.4746 25.6716 21.3266 26.0211 19.9849 26.0211C17.3864 26.0211 15.1823 24.2666 14.3947 21.9004C14.1952 21.2989 14.0853 20.6599 14.0853 19.9983C14.0853 19.3367 14.1952 18.6966 14.3947 18.0962C15.1823 15.7311 17.3864 13.9755 19.9849 13.9755C21.4524 13.9755 22.767 14.4816 23.8039 15.4713L26.6653 12.6057C24.936 10.9908 22.6786 10 19.9849 10C16.0832 10 12.705 12.2414 11.0618 15.5076C10.383 16.8592 10 18.3834 10 19.9994C10 21.6155 10.383 23.1396 11.0618 24.4913C12.705 27.7597 16.0832 30 19.9849 30C22.6797 30 24.9485 29.1137 26.6018 27.5861C28.4887 25.8452 29.5732 23.2702 29.5732 20.2275C29.5732 19.5182 29.5131 18.835 29.3987 18.1825V18.1814Z"
          fill="black"
        />
      </mask>
      <defs>
        <clipPath id={`${id}c`}>
          <path d="M7.25922 19.7927C7.25922 12.6759 13.0209 6.90668 20.1283 6.90668C27.2357 6.90668 32.9973 12.6759 32.9973 19.7927C32.9973 26.9094 27.2357 32.6786 20.1283 32.6786C13.0209 32.6786 7.25921 26.9094 7.25922 19.7927Z" />
        </clipPath>
        {blurs.map(({ k, x, y, w, h }) => (
          <filter key={k} id={blur(k)} x={x} y={y} width={w} height={h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation="1" />
          </filter>
        ))}
      </defs>
      <g mask={`url(#${id}m)`}>
        <g style={blob(0)}>
          <g clipPath={`url(#${id}c)`}>
            <g transform="matrix(0.00804129 -0.00805186 0.00804128 0.00805186 19.6819 19.7927)">
              <foreignObject x="-2105.64" y="-2105.64" width="4211.29" height="4211.29">
                <div style={{ background: `conic-gradient(from 90deg,${conic})`, height: '100%', width: '100%' }} />
              </foreignObject>
            </g>
          </g>
        </g>
        <g style={blob(1)}>
          <ellipse cx="20.0496" cy="20.2413" rx="5.39634" ry="2.83537" transform="rotate(24.4473 20.0496 20.2413)" className="fill-(--social-button-google-g-blue)" />
        </g>
        <g style={blob(2)}>
          <ellipse cx="33.3538" cy="18.2155" rx="7.43918" ry="3.09357" className="fill-(--social-button-google-g-blue)" />
        </g>
        <g style={blob(3)}>
          <ellipse cx="25.2744" cy="16.2195" rx="7.40854" ry="2.37805" className="fill-(--social-button-google-g-red)" />
        </g>
        <g style={blob(4)}>
          <ellipse cx="29.5427" cy="12.9268" rx="7.40854" ry="2.37805" className="fill-(--social-button-google-g-pink)" />
        </g>
        <g style={blob(5)}>
          <ellipse cx="24.4817" cy="19.878" rx="8.5061" ry="3.10976" className="fill-(--social-button-google-g-blue)" />
        </g>
        <g style={blob(6)}>
          <ellipse cx="25.1842" cy="14.0197" rx="4.53882" ry="2.37805" transform="rotate(-28.6599 25.1842 14.0197)" className="fill-(--social-button-google-g-red)" />
        </g>
      </g>
    </svg>
  );
}

/**
 * 카카오·구글 로그인 버튼. 색·로고는 각 회사의 버튼 지침(카카오 디자인 가이드 · Sign in with Google 브랜딩 지침)이
 * 정한 값을 토큰(socialButton.*)으로 두었고, 어두운 화면에서도 그대로다. 모서리는 카카오 지침의 12 에 구글도 맞춘다. 누름·로딩은 Button 과 같다.
 * 안쪽 여백·글자 사이 간격은 Button 의 값이다(구글 웹 버튼은 왼쪽 12 · 로고와 글 10 이지만 가운데 정렬이라 맞추지 않았다).
 */
export function SocialButton({ provider, size = 'lg', children, style, ...rest }: SocialButtonProps) {
  return (
    <ButtonShell
      {...rest}
      data-provider={provider}
      style={provider === 'google' ? { fontFamily: GOOGLE_FONT, ...style } : style}
      look={cn('rounded-md', sizes[size], providers[provider])}
    >
      {provider === 'kakao' ? <KakaoSymbol /> : <GoogleG />}
      {children}
    </ButtonShell>
  );
}
