import { SegmentedControl } from '@tenseigo/ui/inputs/SegmentedControl';
import { Switch } from '@tenseigo/ui/inputs/Switch';
import { cn } from '@tenseigo/ui/lib/cn';
import { useTheme, type Density, type Season } from '@tenseigo/ui/theme/ThemeProvider';

const SEASON_LABEL: Record<Season, string> = { spring: '봄', summer: '여름', autumn: '가을', winter: '겨울' };
const DENSITY_LABEL: Record<Density, string> = { app: '앱', site: '사이트', admin: '관리' };

/** 계절·밀도·동작 줄이기 — 사이트 전체(<html>)에 건다 */
export function ModeControls({ layout = 'bar' }: { layout?: 'bar' | 'stack' }) {
  const t = useTheme();
  const stack = layout === 'stack';
  return (
    <div className={cn('flex items-center gap-3', stack && 'flex-col items-stretch gap-4')}>
      <SegmentedControl
        label="계절"
        value={t.season}
        onValueChange={(v) => t.setSeason(v as Season)}
        options={(['spring', 'summer', 'autumn', 'winter'] as const).map((s) => ({ value: s, label: SEASON_LABEL[s] }))}
        className={cn(stack && 'self-start')}
      />
      <SegmentedControl
        label="화면 종류 (밀도)"
        value={t.density}
        onValueChange={(v) => t.setDensity(v as Density)}
        options={(['app', 'site', 'admin'] as const).map((d) => ({ value: d, label: DENSITY_LABEL[d] }))}
        className={cn(stack && 'self-start')}
      />
      <Switch label="동작 줄이기" checked={t.reducedMotion} onCheckedChange={t.setReducedMotion} />
    </div>
  );
}
