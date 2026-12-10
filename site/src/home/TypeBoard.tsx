import { combos } from '@tenseigo/design-tokens';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '@tenseigo/ui/data-display/Table';
import { RubyText } from '@tenseigo/ui/learning/RubyText';
import { cn } from '@tenseigo/ui/lib/cn';
import { useTheme } from '@tenseigo/ui/theme/ThemeProvider';
import type { ReactNode } from 'react';
import { Panel } from './Panel.tsx';

const ROWS: { role: string; cls: string; sample: ReactNode }[] = [
  { role: 'display', cls: 'text-display', sample: '한 번 더, 일본에서' },
  { role: 'title', cls: 'text-title', sample: '선배에게 인사하는 날' },
  { role: 'headline', cls: 'text-headline', sample: '1학기 타임라인' },
  { role: 'jaLine', cls: 'text-ja-line', sample: <RubyText>{'{今日|きょう}もお{疲|つか}れ。'}</RubyText> },
  { role: 'body', cls: 'text-body', sample: '방과 후 배구부 연습이 끝났어요. 선배가 먼저 말을 걸어요.' },
  { role: 'label', cls: 'text-label', sample: '수업 시작' },
  { role: 'caption', cls: 'text-caption text-text-muted', sample: '듣기 8문항 · 약 6분' },
];

export function TypeBoard() {
  const { density, theme, season } = useTheme();
  const v = combos.find((c) => c.theme === theme && c.season === season && c.density === density)!.values;
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <Panel title="글자 크기" meta={`${density} 밀도 · Pretendard · Noto Sans JP`}>
        <div className="divide-y divide-border">
          {ROWS.map((r) => (
            <div key={r.role} className="grid grid-cols-1 items-baseline gap-x-5 gap-y-1 py-3.5 first:pt-0 sm:grid-cols-[120px_minmax(0,1fr)_92px]">
              <span className="font-mono text-[12px] text-text-subtle">type.{r.role}</span>
              <span className={cn('min-w-0', r.cls)}>{r.sample}</span>
              <span className="font-mono text-[11px] text-text-subtle sm:text-right">
                {parseFloat(String(v[`type.${r.role}.size`]))}/{parseFloat(String(v[`type.${r.role}.lineHeight`]))} · {String(v[`type.${r.role}.weight`])}
              </span>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="일본어 위계" meta="jaLine › ruby › pron › 뜻">
        <div className="flex flex-col items-start gap-1 rounded-lg bg-bg p-6">
          <p className="text-[44px] leading-[76px] font-medium">
            <RubyText>{'お{疲|つか}れ{様|さま}です！'}</RubyText>
          </p>
          <span className="pron">[오츠카레사마데스]</span>
          <span className="text-body">수고하셨습니다</span>
        </div>
        <ul className="mt-4 grid gap-1.5 font-mono text-[11.5px] text-text-subtle">
          <li>type.ruby.scale 0.5 · 최소 크기 type.ruby.minSize 10px · color.furigana · 틈 type.ruby.gap 2px</li>
          <li>type.pron 13/18 · color.pron</li>
          <li>후리가나는 낱말 단위 가운데, 한자를 벌리지 않음</li>
        </ul>
        <Table label="밀도별 글자 크기" density="compact" className="mt-4">
          <TableHead>
            <TableRow>
              <TableHeaderCell>토큰</TableHeaderCell>
              <TableHeaderCell>앱</TableHeaderCell>
              <TableHeaderCell>사이트</TableHeaderCell>
              <TableHeaderCell>백오피스</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {['display', 'title', 'headline', 'jaLine', 'body', 'label', 'caption'].map((role) => (
              <TableRow key={role}>
                <TableCell className="font-mono text-caption">{role}</TableCell>
                {(['app', 'site', 'admin'] as const).map((d) => {
                  const x = combos.find((c) => c.theme === 'light' && c.season === 'spring' && c.density === d)!.values;
                  return (
                    <TableCell key={d} className={cn('font-mono text-caption', d === density && 'font-bold')}>
                      <span className={cn(d === density && 'text-accent-strong')}>
                        {parseFloat(String(x[`type.${role}.size`]))}/{parseFloat(String(x[`type.${role}.lineHeight`]))}
                      </span>
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>
    </div>
  );
}
