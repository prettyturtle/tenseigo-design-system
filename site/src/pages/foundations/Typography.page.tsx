import { combos } from '@tenseigo/design-tokens';
import { RubyText } from '@tenseigo/ui/learning/RubyText';
import { cn } from '@tenseigo/ui/lib/cn';
import { Tabs } from '@tenseigo/ui/navigation/Tabs';
import { useTheme } from '@tenseigo/ui/theme/ThemeProvider';
import { useState, type ReactNode } from 'react';
import { Example, PageHeader, Section, type PageMeta, CodeTabs } from '../../kit';

export const meta: PageMeta = {
  title: 'Typography',
  category: 'foundations',
  order: 2,
  description: '글자 크기 토큰과 일본어 위계. 대사(jaLine)가 가장 크고, 후리가나 · 한국어 발음 · 뜻이 그 아래에서 받쳐 줍니다. 화면 종류(밀도)마다 크기가 바뀝니다.',
  status: 'stable',
};

const ROLES: { role: string; cls: string; use: string; sample: ReactNode }[] = [
  { role: 'display', cls: 'text-display', use: '큰 제목, 사이트 첫 화면', sample: '한 번 더, 일본에서' },
  { role: 'title', cls: 'text-title', use: '화면 제목', sample: '선배에게 인사하는 날' },
  { role: 'headline', cls: 'text-headline', use: '섹션 제목, 카드 제목', sample: '1학기 타임라인' },
  { role: 'jaLine', cls: 'text-ja-line', use: '일본어 대사 — 행간이 넓어 후리가나 자리가 있음', sample: <RubyText>{'{今日|きょう}もお{疲|つか}れ{様|さま}。'}</RubyText> },
  { role: 'body', cls: 'text-body', use: '본문', sample: '방과 후 배구부 연습이 끝났어요. 선배가 먼저 말을 걸어요.' },
  { role: 'label', cls: 'text-label', use: '버튼, 칩, 탭', sample: '수업 시작' },
  { role: 'caption', cls: 'text-caption text-text-muted', use: '보조 설명', sample: '듣기 8문항 · 약 6분' },
];

const num = (v: unknown) => parseFloat(String(v));

function Hierarchy() {
  const [show, setShow] = useState('on');
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <Tabs
        variant="soft"
        label="후리가나"
        value={show}
        onChange={setShow}
        items={[
          { id: 'on', label: '후리가나 보기' },
          { id: 'off', label: '숨기기' },
        ]}
      />
      <div className="flex w-full max-w-md flex-col items-start gap-1 rounded-lg bg-bg p-6">
        {/* 읽기를 투명하게만 해서 자리를 지킨다 — 대사가 위아래로 움직이지 않는다 */}
        <p className={cn('text-ja-line [&_[data-furi]]:transition-opacity [&_[data-furi]]:duration-fast', show === 'off' && '[&_[data-furi]]:opacity-0')}>
          <RubyText>{'{先輩|せんぱい}、お{疲|つか}れ{様|さま}です！'}</RubyText>
        </p>
        <span className="pron">[센빠이, 오츠카레사마데스]</span>
        <span className="mt-1 text-body">선배, 수고하셨습니다!</span>
      </div>
      <ol className="grid w-full max-w-md gap-1 text-[13px] text-text-muted">
        <li>1. 대사 — type.jaLine · color.text · font.jp</li>
        <li>2. 후리가나 — 대사의 0.5배(가장 작게 type.ruby.minSize 10) · color.furigana · 한자와 틈 type.ruby.gap(2, 최소 1)</li>
        <li>3. 발음 줄 — type.pron · color.pron</li>
        <li>4. 뜻 — type.body</li>
      </ol>
    </div>
  );
}

export default function TypographyPage() {
  const { theme, season, density } = useTheme();
  const v = combos.find((c) => c.theme === theme && c.season === season && c.density === density)!.values;
  return (
    <>
      <PageHeader meta={meta} importLine="text-display · text-title · text-headline · text-ja-line · text-body · text-label · text-caption · pron · jp" />

      <Section title="글자 크기" description={`지금 밀도: ${density}. 숫자는 크기/행간 · 굵기 (웹 px = iOS pt = Android sp). 위 막대에서 밀도를 바꾸면 값이 바뀝니다.`}>
        <div className="divide-y divide-border rounded-xl border border-border bg-surface px-5">
          {ROLES.map((r) => (
            <div key={r.role} className="grid grid-cols-1 items-baseline gap-x-5 gap-y-1 py-4 sm:grid-cols-[150px_minmax(0,1fr)_100px]">
              <span>
                <span className="block font-mono text-[12px] font-semibold">type.{r.role}</span>
                <span className="block text-[12px] leading-[17px] text-text-subtle">{r.use}</span>
              </span>
              <span className={cn('min-w-0', r.cls)}>{r.sample}</span>
              <span className="font-mono text-[11px] text-text-subtle tabular-nums sm:text-right">
                {num(v[`type.${r.role}.size`])}/{num(v[`type.${r.role}.lineHeight`])} · {String(v[`type.${r.role}.weight`])}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-5 overflow-x-auto rounded-lg border border-border bg-surface">
          <table className="w-full min-w-[480px] border-collapse text-left text-[12px]">
            <thead>
              <tr className="text-text-subtle">
                <th className="px-4 py-2 font-semibold">토큰</th>
                <th className="px-4 py-2 font-semibold">앱</th>
                <th className="px-4 py-2 font-semibold">사이트</th>
                <th className="px-4 py-2 font-semibold">백오피스</th>
              </tr>
            </thead>
            <tbody>
              {ROLES.map(({ role }) => (
                <tr key={role} className="border-t border-border">
                  <td className="px-4 py-2 font-mono">{role}</td>
                  {(['app', 'site', 'admin'] as const).map((d) => {
                    const x = combos.find((c) => c.theme === 'light' && c.season === 'spring' && c.density === d)!.values;
                    return (
                      <td key={d} className={cn('px-4 py-2 font-mono tabular-nums', d === density && 'font-bold text-accent-strong')}>
                        {num(x[`type.${role}.size`])}/{num(x[`type.${role}.lineHeight`])}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="일본어 위계" description="한 화면에서 가장 눈에 띄는 것은 일본어 대사입니다. 후리가나를 숨겨도 자리가 비워질 뿐 대사 위치는 그대로입니다.">
        <Example code={{
            web: `<p className="text-ja-line">
  <RubyText>{'{先輩|せんぱい}、お{疲|つか}れ{様|さま}です！'}</RubyText>
</p>
<span className="pron">[센빠이, 오츠카레사마데스]</span>
<span className="text-body">선배, 수고하셨습니다!</span>`,
            swift: `@Environment(\\.tenseigo) private var ts

VStack(alignment: .leading) {
  TRubyText("{先輩|せんぱい}、お{疲|つか}れ{様|さま}です！", style: ts.type.jaLine)
  Text("[센빠이, 오츠카레사마데스]").tenseigoText(ts.type.pron).foregroundStyle(ts.colors.pron)
  Text("선배, 수고하셨습니다!").tenseigoText(ts.type.body)
}`,
            kotlin: `Column {
  ProvideTextStyle(Tenseigo.type.jaLine) {
    TRubyText(text = "{先輩|せんぱい}、お{疲|つか}れ{様|さま}です！")
  }
  Text("[센빠이, 오츠카레사마데스]", style = Tenseigo.type.pron, color = Tenseigo.colors.pron)
  Text("선배, 수고하셨습니다!", style = Tenseigo.type.body)
}`,
          }}>
          <Hierarchy />
        </Example>
      </Section>

      <Section title="후리가나 규칙" description="RubyText 가 지키는 규칙입니다 (Chromium · WebKit 같은 모양, 스모크 검사로 확인).">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-surface p-5">
            <span className="text-[13px] font-semibold text-success">○ 낱말 단위로 한자 위 가운데</span>
            <p className="mt-3 text-[34px] leading-[64px]">
              <RubyText>{'{今日|きょう}は{雨|あめ}'}</RubyText>
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-5">
            <span className="text-[13px] font-semibold text-danger">✕ 글자마다 띄워 나누기 · 한자 벌리기</span>
            <p className="mt-3 text-[34px] leading-[64px] jp" aria-hidden>
              <span className="inline-flex flex-col items-stretch align-bottom">
                <span className="flex justify-between text-[17px] leading-[20px] text-furigana">
                  <span>き</span>
                  <span>ょ</span>
                  <span>う</span>
                </span>
                <span className="tracking-[0.5em]">今日</span>
              </span>
              は雨
            </p>
          </div>
        </div>
        <ul className="mt-4 grid gap-1.5 text-[14px] leading-[22px] text-text-muted">
          <li>· 읽기는 본문의 0.5배, 한자 윗선과 1 이상 틈 (type.ruby.gap = 2).</li>
          <li>· 읽기는 10(type.ruby.minSize)보다 작아지지 않습니다. 본문이 20보다 작으면 10으로 그립니다. 짝 맞추기 칸에 들어가지 않을 때만 들어갈 만큼 줄입니다.</li>
          <li>· 읽기가 길어도 한자를 벌리지 않고 양옆으로 걸칩니다. 줄 끝에서는 글 상자 안으로 밀어 넣습니다.</li>
          <li>· 큰 글자 설정에서도 본문이 20 이상이면 대사와 후리가나의 비율(0.5)은 그대로입니다. 그보다 작으면 후리가나는 최소 크기(10, 이것도 큰 글자 설정을 따름)로 그립니다.</li>
        </ul>
      </Section>

      <Section title="글꼴과 큰 글자">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-surface p-5">
            <span className="font-mono text-[12px] text-text-subtle">font.sans — 한국어</span>
            <p className="mt-2 text-[28px] font-bold tracking-[-0.02em]">Pretendard 가나다 123</p>
            <span className="mt-4 block font-mono text-[12px] text-text-subtle">font.jp — 일본어</span>
            <p className="jp mt-2 text-[28px] font-medium">Noto Sans JP あア漢</p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-5 text-[14px] leading-[22px] text-text-muted">
            {/* 같은 버튼을 기본 · 큰 글자로 — 글이 커지면 높이가 따라 늘고 잘리지 않는다 (min-h, 고정 높이 아님) */}
            <div aria-hidden className="mb-4 grid grid-cols-2 items-end gap-3">
              {[
                { name: '기본 100%', size: 'text-[15px] leading-[20px]' },
                { name: '큰 글자 135%', size: 'text-[20px] leading-[27px]' },
              ].map((s) => (
                <div key={s.name} className="flex min-w-0 flex-col gap-2 rounded-lg bg-bg p-3">
                  <span className={cn('jp truncate text-text', s.size)}>おはよう</span>
                  <span className={cn('flex min-h-12 items-center justify-center rounded-md bg-primary px-3 py-3.5 text-center font-semibold text-on-primary', s.size)}>수업 시작</span>
                  <span className="font-mono text-[11px] leading-[14px] text-text-subtle">{s.name}</span>
                </div>
              ))}
            </div>
            <p>웹 글자 토큰은 <code className="font-mono text-[13px]">rem</code> 이라 브라우저 글자 크기 설정을 따르고, iOS 는 Dynamic Type, Android 는 fontScale 로 같은 배율이 걸립니다.</p>
            <p className="mt-2">부품은 높이를 고정하지 않고 <code className="font-mono text-[13px]">min-h-*</code> 로 두어 글이 잘리지 않습니다. 가변 글꼴 하나로 400·500·700 을 냅니다.</p>
          </div>
        </div>
      </Section>

      <Section title="쓰는 법">
        <CodeTabs
          items={[
            { id: 'web', label: '웹 (React · Tailwind)', lang: 'tsx', code: `<h1 className="text-title">선배에게 인사하는 날</h1>
<p className="text-ja-line"><RubyText pron="[오하요-]">{'お{早|はよ}う'}</RubyText></p>` },
            { id: 'swift', label: 'SwiftUI', lang: 'swift', code: `@Environment(\\.tenseigo) private var ts

// 크기 · 줄 높이 · 자간을 함께, Dynamic Type 에 맞춰 커진다
Text("선배에게 인사하는 날").tenseigoText(ts.type.title)
TRubyText("お{早|はよ}う", style: ts.type.jaLine, pron: "[오하요-]")` },
            { id: 'kotlin', label: 'Compose', lang: 'kotlin', code: `Text("선배에게 인사하는 날", style = Tenseigo.type.title)
ProvideTextStyle(Tenseigo.type.jaLine) {
  TRubyText(text = "お{早|はよ}う", pron = "[오하요-]")
}` },
          ]}
        />
      </Section>
    </>
  );
}
