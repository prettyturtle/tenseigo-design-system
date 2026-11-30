'use client';
import { Link } from '../actions/Link.tsx';
import { cn } from '../lib/cn.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { Brand } from './Brand.tsx';

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

/** 전자상거래법이 정한 사업자 정보 — 값은 등록한 그대로 넘긴다 */
export interface FooterBusiness {
  /** 상호 */
  name: string;
  /** 대표자 이름 */
  ceo: string;
  /** 사업자등록번호 (000-00-00000) */
  registrationNumber: string;
  /** 통신판매업 신고번호 */
  mailOrderNumber: string;
  address: string;
  /** 고객센터 전화번호 */
  phone: string;
  email?: string;
  /** 호스팅 서비스 제공자 상호 */
  hosting?: string;
  /** 「사업자 정보 확인」 링크 — 공정거래위원회 사업자 정보 공개 페이지 */
  verifyHref?: string;
}

export interface FooterProps {
  brand?: string;
  /** 로고 칸 한 글자 */
  mark?: string;
  tagline?: string;
  columns: FooterColumn[];
  /** 맨 아래 줄 링크 (약관 · 개인정보) */
  legal?: FooterLink[];
  /** 저작권 줄의 연도 — 부르는 쪽이 넘긴다 (렌더 중 시계를 읽지 않아 서버·브라우저 첫 화면이 같다) */
  year: number;
  /** 저작권 줄 전체를 바꿀 때. 없으면 `© {year} Tenseigo · 転生語` */
  copyright?: string;
  /** 사업자 정보 — 주면 저작권 줄 위에 작은 글로. 없으면 지금 그대로 */
  business?: FooterBusiness;
  className?: string;
}

/** 바닥 링크 — Link subtle (흐린 글자 · 누를 수 있는 높이 44). 아래 약관 줄은 한 단계 작은 글자 */
function FooterAnchor({ link, small }: { link: FooterLink; small?: boolean }) {
  return (
    <Link href={link.href} variant="subtle" className={small ? 'text-caption' : 'text-body'}>
      {link.label}
    </Link>
  );
}

function BusinessInfo({ b }: { b: FooterBusiness }) {
  const t = useUiText();
  const rows: [string, string | undefined][] = [
    [t.bizName, b.name],
    [t.bizCeo, b.ceo],
    [t.bizNumber, b.registrationNumber],
    [t.bizMailOrder, b.mailOrderNumber],
    [t.bizAddress, b.address],
    [t.bizPhone, b.phone],
    [t.bizEmail, b.email],
    [t.bizHosting, b.hosting],
  ];
  return (
    <section aria-label={t.bizLabel} className="mt-8 border-t border-border pt-6">
      <dl className="flex flex-wrap gap-x-4 gap-y-1 text-caption text-text-subtle">
        {rows
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="flex min-w-0 gap-1">
              <dt>{k}</dt>
              <dd className="min-w-0 wrap-break-word text-text-muted">{v}</dd>
            </div>
          ))}
      </dl>
      {b.verifyHref && (
        <div className="-ml-1 mt-1">
          <FooterAnchor link={{ label: t.bizVerify, href: b.verifyHref }} small />
        </div>
      )}
    </section>
  );
}

/** 사이트 바닥 — 브랜드 · 링크 묶음 · 약관 줄. 링크마다 누를 수 있는 높이 44 */
export function Footer({ brand = 'Tenseigo', mark = '転', tagline, columns, legal = [], year, copyright = `© ${year} Tenseigo · 転生語`, business, className }: FooterProps) {
  return (
    <footer className={cn('@container w-full border-t border-border bg-bg px-6 py-10 @3xl:px-12', className)}>
      <div className="grid gap-8 @2xl:grid-cols-4">
        <div className="min-w-0">
          <Brand brand={brand} mark={mark} />
          {tagline && <p className="mt-3 text-caption text-text-muted">{tagline}</p>}
        </div>
        {columns.map((c) => (
          <nav key={c.title} aria-label={c.title} className="min-w-0">
            <h2 className="text-caption font-semibold text-text-subtle">{c.title}</h2>
            <ul className="mt-2 -ml-1">
              {c.links.map((l) => (
                <li key={l.label}>
                  <FooterAnchor link={l} />
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      {business && <BusinessInfo b={business} />}
      <div
        className={
          business
            ? 'mt-4 flex flex-col gap-2 @2xl:flex-row @2xl:items-center @2xl:justify-between'
            : 'mt-8 flex flex-col gap-2 border-t border-border pt-6 @2xl:flex-row @2xl:items-center @2xl:justify-between'
        }
      >
        <span className="text-caption text-text-subtle">{copyright}</span>
        {legal.length > 0 && (
          <ul className="-ml-1 flex flex-wrap gap-x-3">
            {legal.map((l) => (
              <li key={l.label}>
                <FooterAnchor link={l} small />
              </li>
            ))}
          </ul>
        )}
      </div>
    </footer>
  );
}
