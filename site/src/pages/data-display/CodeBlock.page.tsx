import { Button } from '@tenseigo/ui/actions/Button';
import { CodeBlock, type CodeLineLevel } from '@tenseigo/ui/data-display/CodeBlock';
import { Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import contract from '@tenseigo/ui/data-display/CodeBlock.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { highlight } from '../../kit/highlight.ts';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'CodeBlock',
  category: 'data-display',
  order: 40,
  description: '코드 조각 — 문법 색 · 언어 표시 · 복사 버튼, 원하면 줄 번호와 줄 바꿈 버튼. 이 문서 사이트의 코드 칸도 이 부품입니다.',
  status: 'beta',
};

const SAMPLE = `import { Button } from '@tenseigo/ui/actions/Button';

export function Start() {
  return <Button onClick={() => start('ohayou')}>장면 시작하기 — 아침 인사를 일본어로 해 보기</Button>;
}`;

// 기록 보기 예제 — 정해 둔 줄을 차례로 붙인다 (렌더 중 시각 · 난수를 쓰지 않는다)
const LOG = [
  'INFO  음성 생성 요청 — 장면 m1-01 대사 12개',
  'DEBUG TTS 업체 응답 대기 3건',
  'INFO  대사 1 음성 생성 완료 (1.8초)',
  'INFO  대사 2 음성 생성 완료 (2.1초)',
  'WARN  대사 3 음성 인식 유사도 71% — 기준 85% 미달',
  'INFO  대사 4 음성 생성 완료 (1.6초)',
  'ERROR 대사 5 음성 생성 실패 — 시간 초과',
  'INFO  대사 5 다시 생성 요청',
  'INFO  대사 5 음성 생성 완료 (2.4초)',
  'DEBUG 남은 대사 7개',
];
const levelOf = (line: string): CodeLineLevel => (line.includes('ERROR') ? 'error' : line.includes('WARN') ? 'warning' : line.includes('DEBUG') ? 'debug' : 'info');
const stamp = (i: number) => `10:${String(20 + Math.floor(i / 6)).padStart(2, '0')}:${String((i * 10) % 60).padStart(2, '0')}`;

function LogDemo() {
  const [n, setN] = useState(14);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setN((k) => k + 1), 800);
    return () => clearInterval(id);
  }, [running]);
  const code = Array.from({ length: n }, (_, i) => `${stamp(i)} ${LOG[i % LOG.length]}`).join('\n');
  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <div>
        <Button size="sm" variant="secondary" leadingIcon={running ? Pause : Play} onClick={() => setRunning(!running)}>
          {running ? '새 줄 멈춤' : '새 줄 받기'}
        </Button>
      </div>
      <CodeBlock code={code} lineNumbers follow lineLevel={levelOf} classNames={{ box: 'max-h-60' }} />
    </div>
  );
}

export default function CodeBlockPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { CodeBlock } from '@tenseigo/ui/data-display/CodeBlock';" />

      <Section title="예제">
        <Example
          align="stretch"
          title="문법 색"
          description="색칠 엔진은 부품에 들어 있지 않습니다. 이 사이트는 shiki 를 highlight 로 넘기고, 서버에서 칠한 줄이 있으면 tokens 로 넘겨 첫 그림부터 색을 냅니다. 색이 늦게 와도 줄 수와 폭이 같아 자리가 움직이지 않습니다."
          code={{
            web: `import { highlight } from './highlight'; // shiki 등 — (code, lang) => 줄마다 조각

<CodeBlock code={source} lang="tsx" highlight={highlight} />`,
            swift: `TCodeBlock(code: source, lang: "tsx", tokens: serverTokens)`,
            kotlin: `TCodeBlock(code = source, lang = "tsx", tokens = serverTokens)`,
          }}
        >
          <div className="w-full min-w-0">
            <CodeBlock code={SAMPLE} lang="tsx" highlight={highlight} />
          </div>
        </Example>

        <Example
          align="stretch"
          title="줄 번호 · 줄 바꿈 버튼"
          description="줄 번호는 읽어 주지 않고 끌어 골라도 복사되지 않습니다. 줄 바꿈 버튼을 누르면 긴 줄이 칸 너비에서 바뀝니다."
          code={{
            web: `<CodeBlock code={source} lang="tsx" highlight={highlight} lineNumbers wrapToggle />`,
            swift: `TCodeBlock(code: source, lang: "tsx", lineNumbers: true, wrapToggle: true)`,
            kotlin: `TCodeBlock(code = source, lang = "tsx", lineNumbers = true, wrapToggle = true)`,
          }}
        >
          {/* 줄 바꿈 버튼은 누르면 긴 줄이 다시 흐르는 게 일이라 스모크의 들썩임 검사에서 뺀다 */}
          <div data-smoke-dynamic className="w-full min-w-0">
            <CodeBlock code={SAMPLE} lang="tsx" highlight={highlight} lineNumbers wrapToggle />
          </div>
        </Example>

        <Example
          align="stretch"
          title="색 없이"
          description="엔진을 넘기지 않으면 글자색 하나로 그립니다. 언어를 주면 오른쪽 위에 표시만 됩니다."
          code={{
            web: `<CodeBlock code="pnpm --filter @tenseigo/web dev" lang="sh" />`,
            swift: `TCodeBlock(code: "pnpm --filter @tenseigo/web dev", lang: "sh")`,
            kotlin: `TCodeBlock(code = "pnpm --filter @tenseigo/web dev", lang = "sh")`,
          }}
        >
          <div className="w-full min-w-0">
            <CodeBlock code="pnpm --filter @tenseigo/web dev" lang="sh" />
          </div>
        </Example>

        <Example
          align="stretch"
          title="기록 보기 — 새 줄 따라가기 · 줄 수준"
          description="follow 를 주면 새 줄이 붙을 때 맨 아래로 따라갑니다. 위로 굴려 읽는 중이면 멈추고, 다시 맨 아래로 내리면 이어서 따라갑니다. lineLevel 은 줄마다 수준을 돌려주어 오류 줄은 dangerSoft, 주의 줄은 warningSoft 바탕, 디버그 줄은 흐린 글자로 그립니다. 줄 글에도 수준이 적혀 있어 색만으로 알리지 않습니다."
          code={{
            web: `<CodeBlock
  code={log}
  lineNumbers
  follow
  lineLevel={(line) => (line.includes('ERROR') ? 'error' : line.includes('WARN') ? 'warning' : line.includes('DEBUG') ? 'debug' : 'info')}
  classNames={{ box: 'max-h-60' }}
/>`,
            swift: `TCodeBlock(code: log, lineNumbers: true, follow: true, lineLevel: { line, _ in
  line.contains("ERROR") ? .error : line.contains("WARN") ? .warning : line.contains("DEBUG") ? .debug : .info
})
.frame(maxHeight: 240)`,
            kotlin: `TCodeBlock(
  code = log,
  lineNumbers = true,
  follow = true,
  lineLevel = { line, _ -> when { "ERROR" in line -> TCodeLineLevel.Error; "WARN" in line -> TCodeLineLevel.Warning; "DEBUG" in line -> TCodeLineLevel.Debug; else -> TCodeLineLevel.Info } },
  modifier = Modifier.heightIn(max = 240.dp),
)`,
          }}
        >
          {/* 「새 줄 받기」를 누르면 줄이 늘어나는 게 일이라 스모크의 들썩임 검사에서 뺀다 */}
          <div data-smoke-dynamic className="w-full min-w-0">
            <LogDemo />
          </div>
        </Example>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '복사 버튼은 CopyButton 그대로입니다. 이름은 「코드 복사」, 결과는 보이지 않는 알림 칸이 읽어 줍니다.',
            '줄 바꿈 버튼은 켜고 끄는 버튼(aria-pressed)이라 켜짐 상태를 함께 읽어 줍니다.',
            '줄 번호는 aria-hidden 이고 선택되지 않아, 화면 읽기 프로그램과 복사한 코드에 섞이지 않습니다.',
            'follow 를 주면 코드 칸이 Tab 멈춤이 되어 ↑↓ · PageUp · PageDown 으로 굴리고 End 로 맨 아래(다시 따라가기)로 갑니다. 새 줄을 소리 내 읽어 주지는 않습니다 — 기록이 빠르게 쌓이면 다른 안내를 덮기 때문입니다.',
            '색은 밝은 · 어두운 화면마다 대비가 맞는 두 벌을 엔진이 줍니다(.code-hl CSS 가 고릅니다).',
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
