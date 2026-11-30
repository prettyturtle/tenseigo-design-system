# 예제 사이트 — demo/web

npm 에 올라간 `@tenseigo/ui` · `@tenseigo/design-tokens` 로 만든 일본어 학습 서비스 소개 사이트입니다(가상의 서비스). 이 저장소의 워크스페이스와 따로 놀아서, 쓰는 사람이 npm 에서 받아 쓰는 모습 그대로입니다.

**보기: https://prettyturtle.github.io/tenseigo-design-system/demo/**

| 주소 | 페이지 | 쓴 부품 |
|---|---|---|
| `/` | 홈 | SiteHeader · Hero · RubyText · FeatureCard · Testimonial · CTABand · Footer |
| `/features` | 기능 | FeatureCard · Switch + RubyText(후리가나 켜고 끄기) |
| `/pricing` | 요금제 | SegmentedControl · PricingCard(`marketing/pricing` 의 요금표) · FAQ |
| `/about` | 소개 | Avatar · Card · Timeline |
| `/contact` | 문의 | TextField · Select · Checkbox · InlineAlert · toast — 검사 후 보낸 척만 합니다 |

## 실행

```sh
cd demo/web
pnpm install
pnpm dev        # http://localhost:5310
pnpm build      # dist/ — 주소마다 index.html 을 둬서 정적 호스팅에서도 깊은 주소가 열린다
```

## 볼 만한 곳

- **설정은 README 그대로** — `src/styles.css` 의 CSS 세 줄, `vite.config.ts` 의 첫 화면 스크립트(`makeThemeInitScript`)와 파비콘(`tenseigoFavicon`), `src/main.tsx` 의 `ThemeProvider defaults={{ density: 'site' }}`.
- **공유 부품의 링크와 라우터 잇기** — SiteHeader · Footer · Button 은 평범한 `<a href>` 를 그립니다. `src/Layout.tsx` 가 같은 사이트 안 링크 누름을 가로채 TanStack Router 로 옮겨, 새로고침 없이 페이지가 바뀝니다. 어떤 라우터를 써도 같은 방법입니다.
- **하위 경로 배포** — `DEMO_BASE=/tenseigo-design-system/demo/` 로 빌드하면 `base` · 라우터 `basepath` · 링크 주소(`src/paths.ts` 의 `href()`)가 함께 바뀝니다.
- **새 버전 따라가기** — 패키지 버전은 정확히 고정합니다. 새 버전이 나오면 `pnpm add @tenseigo/ui@<버전> @tenseigo/design-tokens@<버전>` 으로 올립니다. 이 폴더의 `pnpm-workspace.yaml` 은 `@tenseigo/*` 만 「공개 1주 미만 설치 금지」 규칙에서 뺍니다.
