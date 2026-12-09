import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// SwiftUI 진행표(ios/PROGRESS.md)가 실제와 맞는지 — 계약마다 한 줄, 「있음」은 「Swift」 칸의 이름이 패키지에 정말 있을 때만,
// 「해당 없음」은 계약이 그렇게 말할 때만, 합계도 표와 같게. 부품을 만들고 표를 안 고치거나, 표만 바꾸면 여기서 걸린다
const repo = new URL('../../../', import.meta.url);
const STATUS = ['있음', '아직', '해당 없음'] as const;
// 계약의 SwiftUI 칸이 앱에서 쓰지 않는다고 말하는 꼴(「해당 없음 — …」 · 「앱에는 없음」 · 「앱에서는 쓰지 않음」 · 「앱 안에서는 쓰지 않는다」)
const CONTRACT_NA = /^(?:해당 없음|앱(?:에는|에서는| 안에서는)[^.,(]*?(?:없|쓰지 않))/;

const walk = (dir: string, ext: string): string[] =>
  readdirSync(new URL(dir, repo), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`, ext) : e.name.endsWith(ext) ? [`${dir}/${e.name}`] : []));
const read = (f: string) => readFileSync(new URL(f, repo), 'utf8');

interface Row {
  name: string;
  category: string;
  step: string;
  status: string;
  swift: string;
  note: string;
}

describe('SwiftUI 진행표(ios/PROGRESS.md)', () => {
  const doc = read('ios/PROGRESS.md');
  // 칸마다 줄을 넘지 않게 — 끝 | 가 빠진 줄이 다음 줄을 삼켜 비고로 들어가지 않게
  const rows: Row[] = [...doc.matchAll(/^\| ([A-Z]\w*) \| ([\w-]+) \| ([^\s|]+) \| ([^|\n]+?) \| ([^|\n]+?) \| ([^|\n]*?) ?\|$/gm)].map((m) => ({
    name: m[1]!,
    category: m[2]!,
    step: m[3]!,
    status: m[4]!.trim(),
    swift: m[5]!.trim(),
    note: m[6]!.trim(),
  }));
  const contractFiles = walk('web/ui/src', '.contract.json');
  const contracts = new Map(
    contractFiles.map((f) => {
      const [category, file] = f.split('/').slice(-2) as [string, string];
      return [file.replace('.contract.json', ''), { category, swiftui: String(JSON.parse(read(f)).platform?.swiftui ?? '') }] as const;
    }),
  );
  // 패키지에 선언된 이름 — 줄 머리의 public 선언만(주석 속 글은 세지 않는다). 부품 · 스타일 T… 와 수식어 t…
  const swift = walk('ios/Sources/TenseigoUI', '.swift').map(read).join('\n');
  const declared = new Set([
    ...[...swift.matchAll(/^\s*(?:@\w+\s+)*public (?:struct|enum|(?:final )?class) (T[A-Z]\w*)\b/gm)].map((m) => m[1]!),
    ...[...swift.matchAll(/^\s*(?:@\w+\s+)*(?:nonisolated )?public func (t[A-Z]\w*)\b/gm)].map((m) => `.${m[1]!}`),
  ]);
  const steps = new Set([...(doc.split('\n단계: ')[1] ?? '').matchAll(/\b([DFG]\d+) /g)].map((m) => m[1]!));
  const docsSwift = walk('site/src/pages', '.page.tsx').map(read).join('\n');

  it('계약마다 한 줄 — 빠짐 · 겹침 · 없는 부품 · 형식이 틀린 줄 없이, 분류도 같게', () => {
    expect(contracts.size, '파일 이름이 같은 계약이 둘').toBe(contractFiles.length);
    const tableLines = doc.split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| 부품 |'));
    expect(rows.length, '형식이 틀린 줄이 있다').toBe(tableLines.length);
    const names = rows.map((r) => r.name);
    expect(names.filter((n, i) => names.indexOf(n) !== i), '겹친 줄').toEqual([]);
    expect([...names].sort()).toEqual([...contracts.keys()].sort());
    for (const r of rows) expect(r.category, r.name).toBe(contracts.get(r.name)!.category);
  });

  it('상태 · 단계 · Swift · 비고가 맞다', () => {
    expect(steps.size).toBeGreaterThan(30);
    for (const r of rows) {
      expect(STATUS, r.name).toContain(r.status);
      if (r.status === '해당 없음') {
        expect([r.step, r.swift], r.name).toEqual(['—', '—']);
        expect(r.note.length, `${r.name} — 해당 없음은 이유를 비고에`).toBeGreaterThan(3);
      } else {
        expect(steps.has(r.step), `${r.name} 의 단계 ${r.step} 가 범례에 없음`).toBe(true);
        expect(r.swift, r.name).toMatch(/^(?:T[A-Z]\w*|\.t[A-Z]\w*|\(시스템\) .+)$/);
      }
    }
  });

  it('「해당 없음」은 계약의 SwiftUI 칸이 앱에서 쓰지 않는다고 할 때만, 그렇게 말하면 「해당 없음」', () => {
    for (const r of rows) expect(r.status === '해당 없음', `${r.name}: 계약 「${contracts.get(r.name)!.swiftui.slice(0, 30)}…」`).toBe(CONTRACT_NA.test(contracts.get(r.name)!.swiftui));
  });

  it('「Swift」 칸의 이름은 문서 사이트 SwiftUI 예제에 있다', () => {
    for (const r of rows.filter((x) => /^\.?[Tt][A-Z]/.test(x.swift))) {
      const pattern = new RegExp(`${r.swift.replace('.', '\\.')}\\b`);
      expect(pattern.test(docsSwift), `${r.name} → ${r.swift} 를 쓰는 예제가 없음`).toBe(true);
    }
  });

  it('「있음」은 「Swift」 칸의 이름이 패키지에 있을 때만, 패키지에 생기면 「있음」', () => {
    for (const r of rows) {
      if (r.swift.startsWith('(시스템)') || r.status === '해당 없음') continue;
      expect(r.status === '있음', `${r.name}: ${r.swift} 가 패키지에 ${declared.has(r.swift) ? '있으니 「있음」으로' : '없으니 「있음」이 아님'}`).toBe(declared.has(r.swift));
    }
  });

  it('합계 줄이 표와 같다', () => {
    const count = (s: string) => rows.filter((r) => r.status === s).length;
    expect(doc).toContain(`합계: 있음 ${count('있음')} · 아직 ${count('아직')} · 해당 없음 ${count('해당 없음')} (모두 ${rows.length})`);
  });
});
