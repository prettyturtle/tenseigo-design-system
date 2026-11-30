import { DescriptionList } from '@tenseigo/ui/data-display/DescriptionList';

export interface PlatformNoteProps {
  swiftui: string;
  compose: string;
  web?: string;
}

/** SwiftUI · Compose (· 웹) 에서 같은 부품을 어떻게 만드는지 한 줄씩 */
export function PlatformNote({ swiftui, compose, web }: PlatformNoteProps) {
  const rows = [['웹', web], ['SwiftUI', swiftui], ['Compose', compose]].filter((r): r is [string, string] => !!r[1]);
  return (
    <DescriptionList
      density="compact"
      labelWidth={120}
      items={rows.map(([label, value]) => ({ label, value: <span className="font-normal">{value}</span> }))}
      className="rounded-lg border border-border bg-surface px-4 py-2"
    />
  );
}
