import { Button } from '@tenseigo/ui/actions/Button';
import { InlineAlert } from '@tenseigo/ui/feedback/InlineAlert';
import { announce, type Politeness } from '@tenseigo/ui/lib/announce';
import { useState } from 'react';
import { Example, PageHeader, Section, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'announce',
  category: 'feedback',
  order: 10,
  description: '화면에 보이지 않게 읽어 주는 말 한 줄. 앱 전체가 함께 쓰는 알림 영역 하나로 보내고, 같은 말이 잇달아 오면 한 번만, 여러 말은 차례대로 읽힙니다.',
  status: 'beta',
};

const SAMPLES: { label: string; message: string; politeness?: Politeness }[] = [
  { label: '정답', message: '정답이에요' },
  { label: '오답', message: '아쉬워요. 바른 답은 「せんせい」예요' },
  { label: '도장', message: '하나마루 도장을 받았어요' },
  { label: '연속 등교', message: '연속 등교 4일' },
  { label: '연결 끊김', message: '연결이 끊겼어요. 다시 연결하는 중이에요', politeness: 'assertive' },
];

function Demo() {
  const [log, setLog] = useState<string[]>([]);
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex flex-wrap justify-center gap-2">
        {SAMPLES.map((s) => (
          <Button
            key={s.label}
            variant={s.politeness ? 'danger' : 'secondary'}
            size="sm"
            onClick={() => {
              announce(s.message, { politeness: s.politeness });
              setLog((l) => [`${s.politeness ?? 'polite'} · ${s.message}`, ...l].slice(0, 4));
            }}
          >
            {s.label}
          </Button>
        ))}
      </div>
      {/* 눈으로 보는 사람을 위한 기록 — 실제 화면에는 없다 */}
      <ul className="flex min-h-24 w-full max-w-md flex-col gap-1 rounded-md bg-surface-2 p-3 text-caption text-text-muted">
        {log.length === 0 ? <li>읽기 프로그램을 켜고 눌러 보세요. 보낸 말이 여기에 적힙니다.</li> : log.map((l, i) => <li key={`${i}-${l}`}>{l}</li>)}
      </ul>
    </div>
  );
}

export default function AnnouncePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { announce, useAnnounce } from '@tenseigo/ui/lib/announce';" />

      <Section title="언제 쓰나" description="화면에 무언가 바뀌었는데 포커스는 그대로일 때, 그 바뀐 것을 말로 알려 줍니다.">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-border bg-surface p-5">
            <p className="text-label font-semibold">polite (기본) — 읽던 것을 끝낸 뒤</p>
            <ul className="mt-2 list-disc pl-5 text-caption text-text-muted">
              <li>정답 · 오답 판정 (도장 · 흔들림은 눈으로만 보이므로)</li>
              <li>도장을 받음 · 레벨 업 · 인연 하트가 늘어남</li>
              <li>연속 등교 수가 바뀜</li>
              <li>저장됨 · 복사됨처럼 하던 일을 끊지 않아도 되는 소식</li>
            </ul>
          </div>
          <div className="rounded-lg border border-border bg-surface p-5">
            <p className="text-label font-semibold">assertive — 바로 끊고</p>
            <ul className="mt-2 list-disc pl-5 text-caption text-text-muted">
              <li>지금 하던 일을 멈춰야 하는 소식만 (연결이 끊김 · 시간이 다 됨)</li>
              <li>많이 쓰면 읽던 문장이 계속 끊깁니다</li>
            </ul>
          </div>
        </div>
        <InlineAlert tone="info" title="쓰지 않는 때" className="mt-3">
          포커스가 새로 나타난 것으로 가면(대화상자 · ErrorSummary · Wizard 의 새 단계 제목) 그것이 읽히므로 따로 보내지 않습니다. 스스로 role=alert 인 InlineAlert(위험), Toast 의 알림 영역도 이미 읽힙니다.
        </InlineAlert>
      </Section>

      <Section title="예제">
        <Example
          description="눌러 보세요. 같은 버튼을 빠르게 두 번 누르면 한 번만 읽고, 다른 말은 차례대로 읽습니다. 연결 끊김(assertive)은 기다리는 차분한 말보다 먼저 읽습니다."
          code={{
            web: `import { announce, useAnnounce } from '@tenseigo/ui/lib/announce';

// 이벤트 처리기 · 비동기 작업에서
announce('정답이에요');
announce('연결이 끊겼어요. 다시 연결하는 중이에요', { politeness: 'assertive' });

// 부품 안에서 — 값이 바뀔 때마다(처음 포함) 읽고, 화면이 뜨면 영역을 미리 만들어 둔다
function StreakLine({ days }: { days: number }) {
  useAnnounce(\`연속 등교 \${days}일\`);
  return <StreakCounter days={days} />;
}`,
            swift: `// snippet: partial
// iOS 17+ — 시스템 알림 하나로 보낸다 (polite 에 해당)
AccessibilityNotification.Announcement("정답이에요").post()

// 급한 말 — 읽던 것을 끊는다
var urgent = AttributedString("연결이 끊겼어요. 다시 연결하는 중이에요")
urgent.accessibilitySpeechAnnouncementPriority = .high
AccessibilityNotification.Announcement(urgent).post()`,
            kotlin: `// 바뀌는 글자 자체를 알림 영역으로 — Compose 의 liveRegion
Text(
  text = "연속 등교 \${days}일",
  modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },
)

// 급한 말
Text(
  text = "연결이 끊겼어요. 다시 연결하는 중이에요",
  modifier = Modifier.semantics { liveRegion = LiveRegionMode.Assertive },
)`,
          }}
        >
          <Demo />
        </Example>
      </Section>

      <Section title="동작">
        <A11yNotes
          items={[
            '영역은 앱에 둘(polite · assertive)뿐입니다. 처음 쓸 때 브라우저에서만 문서 끝에 만들어 React 트리 밖에 두므로, 서버 그림에는 없고 하이드레이션과 상관없습니다. 서버에서 부르면 아무것도 하지 않습니다.',
            '막 생긴 영역에 넣은 말은 읽히지 않습니다. 그래서 만든 뒤 잠깐(0.1초) 기다렸다 붙이고, useAnnounce 는 부품이 뜨자마자 영역을 미리 만들어 둡니다.',
            '같은 말(같은 세기)이 1초 안에 다시 오면 한 번만 읽습니다 — 두 번 도는 효과 · 두 번 누름을 걸러 냅니다. 1초가 지나면 같은 말도 다시 읽습니다.',
            '여러 말은 0.25초 간격으로 차례대로 붙입니다. assertive 는 기다리는 polite 보다 앞에 끼어듭니다. 붙인 줄은 7초 뒤 지웁니다.',
            '모달(Dialog · Sheet)이 떠 있으면 그 밖은 inert 라 읽히지 않으므로, 맨 위 모달 안에 영역을 둡니다 (Toaster 와 같은 이유).',
            'LevelUp 이 이것으로 레벨을 읽어 줍니다. 새로 만드는 부품은 sr-only live 영역을 따로 두지 말고 이것을 씁니다.',
          ]}
        />
      </Section>
    </>
  );
}
