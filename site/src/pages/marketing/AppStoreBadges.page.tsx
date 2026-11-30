import { Link } from '@tenseigo/ui/actions/Link';
import { AppStoreBadges } from '@tenseigo/ui/marketing/AppStoreBadges';
import contract from '@tenseigo/ui/marketing/AppStoreBadges.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'AppStoreBadges',
  category: 'marketing',
  order: 12,
  description: 'App Store · Google Play 배지 링크. 배지 그림은 각 회사에서 받은 공식 파일을 넘기고, 부품은 같은 높이 · 사이 빈 곳 · 화면 언어에 맞는 그림과 대체 글을 지킵니다. 이 페이지의 배지는 자리 표시용 그림입니다.',
  status: 'beta',
};

// 자리 표시용 그림 — 실제 화면에는 Apple · Google 마케팅 페이지에서 받은 공식 배지 파일을 넣는다(이 저장소에 담지 않는다)
const placeholder = (text: string, width: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="40" viewBox="0 0 ${width} 40"><rect x=".5" y=".5" width="${width - 1}" height="39" rx="6" fill="none" stroke="gray" stroke-dasharray="4 3"/><text x="${width / 2}" y="24" font-size="11" text-anchor="middle" fill="gray" font-family="sans-serif">${text}</text></svg>`,
  )}`;

const BADGES = [
  { store: 'appStore' as const, href: 'https://apps.apple.com/', src: { ko: placeholder('App Store 배지 (ko)', 120), ja: placeholder('App Store バッジ (ja)', 120) } },
  { store: 'googlePlay' as const, href: 'https://play.google.com/', src: { ko: placeholder('Google Play 배지 (ko)', 135), ja: placeholder('Google Play バッジ (ja)', 135) } },
];

export default function AppStoreBadgesPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { AppStoreBadges } from '@tenseigo/ui/marketing/AppStoreBadges';" />

      <Section title="예제">
        <Example
          title="언어별 배지"
          description="src 를 언어별로 주면 화면 언어(UiTextProvider)에 맞는 배지를 고릅니다. 대체 글은 그림 속 글과 같게 — 기본은 「App Store에서 다운로드」 · 「Google Play에서 다운로드」입니다."
          code={{
            web: `import appStoreKo from './badges/app-store-ko.svg'; // Apple 마케팅 페이지에서 받은 파일
import appStoreJa from './badges/app-store-ja.svg';
import playKo from './badges/google-play-ko.svg';    // Google Play 배지 페이지에서 받은 파일
import playJa from './badges/google-play-ja.svg';

<AppStoreBadges
  badges={[
    { store: 'appStore', href: APP_STORE_URL, src: { ko: appStoreKo, ja: appStoreJa } },
    { store: 'googlePlay', href: PLAY_URL, src: { ko: playKo, ja: playJa } },
  ]}
/>`,
            swift: `// 앱 안에서는 스토어 배지를 쓰지 않는다 — 메인 사이트(웹)용
// 앱에서 다른 앱을 권할 때는 SKOverlay · SKStoreProductViewController`,
            kotlin: `// 앱 안에서는 스토어 배지를 쓰지 않는다 — 메인 사이트(웹)용
// 앱에서 다른 앱을 권할 때는 Play 스토어 주소를 Intent 로 연다`,
          }}
        >
          <AppStoreBadges badges={BADGES} />
        </Example>

        <Example
          title="큰 배지"
          description="size 를 lg 로 주면 높이 48 입니다. 두 배지는 늘 같은 높이이고 사이 빈 곳은 높이의 1/4 이상입니다."
          code={{
            web: `<AppStoreBadges size="lg" badges={badges} />`,
            swift: `// 앱 안에서는 쓰지 않는다`,
            kotlin: `// 앱 안에서는 쓰지 않는다`,
          }}
        >
          <AppStoreBadges size="lg" badges={BADGES} />
        </Example>
      </Section>

      <Section title="배지 지침">
        <A11yNotes
          items={[
            <>
              Apple — <Link href="https://developer.apple.com/app-store/marketing/guidelines/" external>App Store 마케팅 지침</Link>에서 언어별 공식 배지를 받습니다.
            </>,
            <>
              Google — <Link href="https://partnermarketinghub.withgoogle.com/brands/google-play/visual-identity/badge-guidelines/" external>Google Play 배지 지침</Link>에서 언어별 공식 배지를 받습니다.
            </>,
            '배지 그림의 색 · 모서리 · 글자를 바꾸거나 그림자를 넣지 않습니다. 이 부품은 높이만 정하고 그림 비율은 그대로 둡니다.',
            '화면 언어와 같은 언어의 배지를 씁니다. 언어별 파일이 없으면 영어(en) 배지를 씁니다.',
          ]}
        />
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '배지마다 링크 하나이고, 링크 이름은 그림의 대체 글입니다. 묶음은 「앱 다운로드」 목록으로 읽힙니다.',
            '높이 40 배지도 누르는 영역은 44 이상입니다(hit-area).',
          ]}
        />
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
