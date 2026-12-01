import { contrast, type Season, type Theme } from '@tenseigo/design-tokens';
import { Button } from '@tenseigo/ui/actions/Button';
import { CalendarHeatmap } from '@tenseigo/ui/data-display/CalendarHeatmap';
import { Tag } from '@tenseigo/ui/data-display/Tag';
import { cn } from '@tenseigo/ui/lib/cn';
import { TabBar } from '@tenseigo/ui/navigation/TabBar';
import { useTheme } from '@tenseigo/ui/theme/ThemeProvider';
import { BookOpen, Home, NotebookPen, User } from 'lucide-react';
import type { ReactNode } from 'react';
import { PageHeader, Section, type PageMeta, CodeTabs } from '../../kit';
import { modeVars, SEASON_INFO } from './modeVars.ts';

export const meta: PageMeta = {
  title: 'Seasons',
  category: 'foundations',
  order: 8,
  description: '네 계절 포인트 세트. 계절은 accent 계열(accent · accentStrong · accentSoft · wash)만 바꾸고, 나머지 색과 크기·움직임은 그대로입니다. 3–5월 봄, 6–8월 여름, 9–11월 가을, 12–2월 겨울.',
  status: 'stable',
};

const KEYS = [
  ['accent', 'bg-accent'],
  ['accentStrong', 'bg-accent-strong'],
  ['accentSoft', 'bg-accent-soft'],
  ['wash', 'bg-wash'],
] as const;

const TABS = [
  { id: 'home', label: '홈', icon: Home },
  { id: 'lesson', label: '수업', icon: BookOpen },
  { id: 'diary', label: '일기', icon: NotebookPen },
  { id: 'me', label: '나', icon: User },
];

const DATA = Array.from({ length: 56 }, (_, i) => ({
  date: new Date(Date.UTC(2026, 10, 5) - i * 86_400_000).toISOString().slice(0, 10),
  value: [0, 8, 20, 40, 0, 12, 35][(i * 5) % 7]!,
}));

const ratio = (theme: Theme, season: Season, fg: string, bg: string) =>
  contrast.find((r) => r.theme === theme && r.season === season && r.density === 'app' && r.fg === fg && r.bg === bg)?.ratio.toFixed(1) ?? '—';

/** 한 계절 × 한 밝기 — 이 칸에만 그 모드의 색 변수를 덮어써서, 부품이 그대로 그 계절 색을 낸다 */
function Panel({ theme, season }: { theme: Theme; season: Season }) {
  return (
    <div style={modeVars(theme, season)} className="flex min-w-0 flex-col gap-3 rounded-lg bg-bg p-3 text-text shadow-[inset_0_0_0_1px_var(--color-border)]">
      <div className="flex gap-1.5">
        {KEYS.map(([k, cls]) => (
          <span key={k} title={k} className={cn('h-8 flex-1 rounded-md shadow-[inset_0_0_0_1px_var(--color-border)]', cls)} />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex h-8 items-center rounded-full bg-accent-strong px-3 text-[13px] font-semibold text-on-accent">수업 시작</span>
        <Tag tone="accent" size="sm">
          계절 이벤트
        </Tag>
      </div>
      <p className="text-[13px] leading-[19px]">
        오늘의 장면 <b className="text-accent-strong">先輩に挨拶</b>
      </p>
      <div className="overflow-hidden rounded-md shadow-[inset_0_0_0_1px_var(--color-border)]">
        <TabBar items={TABS} defaultValue="lesson" safeArea={false} label={`${season} ${theme} 탭 예시`} />
      </div>
      <CalendarHeatmap layout="weeks" weeks={8} data={DATA} today="2026-11-05" legend={false} label={`${season} ${theme} 기록 예시`} />
      <span className="font-mono text-[10.5px] leading-[15px] text-text-subtle">
        strong/면 {ratio(theme, season, 'color.accentStrong', 'color.surface')} · on/strong {ratio(theme, season, 'color.onAccent', 'color.accentStrong')} · accent/바탕{' '}
        {ratio(theme, season, 'color.accent', 'color.bg')}
      </span>
    </div>
  );
}

/** 같은 부품을 네 계절로 한 줄씩 — 지금 밝기 그대로, 줄마다 그 계절 색 변수만 덮어쓴다. 그림이라 포커스·읽기에서 뺀다 */
function SeasonStrip({ theme, children }: { theme: Theme; children: ReactNode }) {
  return (
    <div inert aria-hidden className="mt-4 grid gap-1.5">
      {SEASON_INFO.map((s) => (
        <div key={s.id} style={modeVars(theme, s.id)} className="flex h-11 min-w-0 items-center gap-2 overflow-hidden rounded-md bg-bg px-2.5 text-text">
          <span className="w-7 shrink-0 text-[12px] text-text-subtle">{s.ko}</span>
          {children}
        </div>
      ))}
    </div>
  );
}

export default function SeasonsPage() {
  const t = useTheme();
  return (
    <>
      <PageHeader meta={meta} importLine="<html data-season=&quot;spring | summer | autumn | winter&quot;> — ThemeProvider 의 setSeason()" />

      <Section title="네 계절 · 라이트와 다크" description="같은 부품(버튼, 태그, 탭 막대, 학습 기록)을 계절마다 나란히 놓았습니다. 숫자는 대비 — accentStrong/면은 글자 4.5, accent/바탕은 그래픽 3 이상.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {SEASON_INFO.map((s) => (
            <div key={s.id} className="flex min-w-0 flex-col gap-2">
              <button
                type="button"
                aria-pressed={t.season === s.id}
                onClick={() => t.setSeason(s.id)}
                className={cn(
                  'pressable flex cursor-pointer items-baseline gap-1.5 rounded-md px-2 py-1 text-left outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
                  t.season === s.id ? 'bg-accent-soft text-accent-strong' : 'hover:bg-surface-2',
                )}
              >
                <span className="text-[16px] font-bold">{s.ko}</span>
                <span className="jp text-[14px] text-text-subtle">{s.ja}</span>
                <span className="ml-auto text-[12px] text-text-subtle">{t.season === s.id ? '지금 계절' : s.months}</span>
              </button>
              <Panel theme="light" season={s.id} />
              <Panel theme="dark" season={s.id} />
            </div>
          ))}
        </div>
        <p className="mt-3 text-[13px] text-text-subtle">계절 이름을 누르면 사이트 전체가 그 계절로 바뀝니다.</p>
      </Section>

      <Section title="계절이 바꾸는 것 · 안 바꾸는 것">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-surface p-5 text-[14px] leading-[22px]">
            <h3 className="text-[15px] font-bold">바뀜</h3>
            <p className="mt-1 text-text-muted">color.accent · accentStrong · accentSoft · wash (그리고 그것을 가리키는 focus). 포인트 버튼, 고른 탭, 학습 기록 색, 포커스 고리가 계절을 따릅니다.</p>
            <SeasonStrip theme={t.theme}>
              <Tag tone="accent" size="sm">
                계절 이벤트
              </Tag>
              <b className="truncate text-[13px] text-accent-strong">先輩に挨拶</b>
              <span className="ml-auto size-5 shrink-0 rounded-full bg-surface shadow-[0_0_0_2px_var(--color-focus)]" />
            </SeasonStrip>
          </div>
          <div className="rounded-xl border border-border bg-surface p-5 text-[14px] leading-[22px]">
            <h3 className="text-[15px] font-bold">그대로</h3>
            <p className="mt-1 text-text-muted">바탕·면·글자·정답·오답·상태 색, 크기, 모서리, 움직임. 주요 버튼(primary)은 늘 먹색이고, 백오피스(admin)는 계절과 상관없이 파랑 하나입니다.</p>
            <SeasonStrip theme={t.theme}>
              <Button size="sm">수업 시작</Button>
              <Tag tone="success" size="sm">
                정답
              </Tag>
              <span className="truncate text-[13px] text-text-muted">본문 글자</span>
            </SeasonStrip>
          </div>
        </div>
      </Section>

      <Section title="쓰는 법">
        <CodeTabs
          items={[
            { id: 'web', label: '웹 (React · Tailwind)', lang: 'tsx', code: `const { season, setSeason } = useTheme();   // 기본은 달로 정함 (seasonOf(new Date()))
setSeason('autumn');` },
            { id: 'swift', label: 'SwiftUI', lang: 'swift', code: `// 루트에서 계절을 내려 주면 ts.colors.accent 가 그 계절 색이 된다
ContentView()
  .tenseigo(theme: .light, season: .autumn, density: .app)` },
            { id: 'kotlin', label: 'Compose', lang: 'kotlin', code: `// 루트에서 계절을 내려 주면 Tenseigo.colors.accent 가 그 계절 색이 된다
TenseigoProvider(theme = TenseigoTheme.Light, season = TenseigoSeason.Autumn, density = TenseigoDensity.App) {
  App()
}` },
          ]}
        />
      </Section>

      <Section
        title="정하지 않은 값은 기기를 따릅니다"
        description="앱(SwiftUI, 그리고 같은 모양의 Compose 목표 API)은 정하지 않은 값을 계속 기기에서 읽습니다 — 밝기는 기기의 다크 모드, 계절은 오늘이 속한 달, 동작 줄이기와 언어(한국어 · 일본어)는 기기 설정이고 화면 종류는 앱(app)입니다. 사용자가 앱 안에서 직접 고른 값만 저장해 넘기고, 동작 줄이기를 false 로 고정하지 않습니다. 안쪽에서 다시 정하면 그 영역만 바뀌고 정하지 않은 값은 바깥 것을 이어받습니다. 웹은 밝기 · 계절을 처음 방문 때 정해 기억하고, 동작 줄이기는 사용자가 고르기 전까지 기기를 따릅니다."
      >
        <CodeTabs
          items={[
            { id: 'web', label: '웹 (React · Tailwind)', lang: 'tsx', code: `// 밝기 · 계절은 처음 방문 때 기기의 다크 모드 · 오늘 달로 정하고 그 뒤로 기억한다
// persist={false} 면 기억하지 않아 새로 열 때마다 다시 정한다(예전에 저장된 값이 있으면 그 값)
// defaults 는 저장값 · 첫 화면 스크립트 값이 없을 때 기기 설정보다 먼저 쓴다
<ThemeProvider defaults={{ density: 'app' }}>
  <App />
</ThemeProvider>` },
            { id: 'swift', label: 'SwiftUI', lang: 'swift', code: `@main struct LearnApp: App {
  // 사용자가 고른 밝기만 저장 — nil 이면 기기의 다크 모드를 따른다
  @AppStorage("tenseigo.theme") private var theme: TenseigoTheme?

  var body: some Scene {
    WindowGroup {
      ContentView().tenseigo(theme: theme, density: .app)
    }
  }
}

// 화면 안에서는 ts 하나로 — 이 영역만 가을로 보이려면 .tenseigo(season: .autumn)
@Environment(\\.tenseigo) private var ts
Text("오늘의 단어").tenseigoText(ts.type.title).foregroundStyle(ts.colors.text)` },
            { id: 'kotlin', label: 'Compose', lang: 'kotlin', code: `// 사용자가 고른 밝기만 저장 — null 이면 기기의 다크 모드를 따른다
val theme by settings.theme.collectAsState(initial = null)
TenseigoProvider(theme = theme, density = TenseigoDensity.App) {
  App()
}

// 화면 안에서는 Tenseigo 하나로
Text("오늘의 단어", style = Tenseigo.type.title, color = Tenseigo.colors.text)` },
          ]}
        />
      </Section>
    </>
  );
}
