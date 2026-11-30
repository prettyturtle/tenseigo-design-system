import { Button } from '@tenseigo/ui/actions/Button';
import { LoadingOverlay } from '@tenseigo/ui/feedback/LoadingOverlay';
import contract from '@tenseigo/ui/feedback/LoadingOverlay.contract.json';
import { TextField } from '@tenseigo/ui/inputs/TextField';
import { useEffect, useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'LoadingOverlay',
  category: 'feedback',
  order: 20,
  description: '저장 · 업로드처럼 잠깐 기다리는 동안 칸이나 화면 전체를 반투명 막으로 덮고 기다림 표시를 띄웁니다. 덮은 칸은 누를 수 없고, delay 를 주면 금방 끝나는 일에는 보이지 않습니다.',
  status: 'beta',
};

/** 누르면 ms 동안 기다리는 흉내 */
function useFakeWork(ms: number) {
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!busy) return;
    const id = setTimeout(() => setBusy(false), ms);
    return () => clearTimeout(id);
  }, [busy, ms]);
  return [busy, () => setBusy(true)] as const;
}

function CardDemo() {
  const [busy, start] = useFakeWork(2000);
  return (
    <div className="flex w-full max-w-90 flex-col gap-3">
      <LoadingOverlay loading={busy} label="저장 중" className="rounded-lg">
        <div className="flex flex-col gap-3 rounded-lg bg-surface-raised p-5 shadow-[inset_0_0_0_1px_var(--color-border)]">
          <TextField label="닉네임" defaultValue="다온" />
          <Button onClick={start} loading={busy}>
            저장
          </Button>
        </div>
      </LoadingOverlay>
    </div>
  );
}

function DelayDemo() {
  const [quick, startQuick] = useFakeWork(200);
  const [slow, startSlow] = useFakeWork(1500);
  return (
    <div className="flex w-full max-w-90 flex-col gap-3">
      <LoadingOverlay loading={quick || slow} delay={400} className="rounded-lg">
        <div className="grid h-32 place-items-center rounded-lg bg-surface-raised text-caption text-text-muted shadow-[inset_0_0_0_1px_var(--color-border)]">
          단어장 목록
        </div>
      </LoadingOverlay>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={startQuick}>
          0.2초 걸리는 일
        </Button>
        <Button variant="secondary" size="sm" onClick={startSlow}>
          1.5초 걸리는 일
        </Button>
      </div>
    </div>
  );
}

function FullDemo() {
  const [busy, start] = useFakeWork(1500);
  return (
    <>
      <Button variant="secondary" onClick={start}>
        화면 전체 덮기 (1.5초)
      </Button>
      <LoadingOverlay loading={busy} fullScreen label="업로드 중" />
    </>
  );
}

export default function LoadingOverlayPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { LoadingOverlay } from '@tenseigo/ui/feedback/LoadingOverlay';" />

      <Section title="예제">
        <Example
          title="칸 덮기"
          description="감싼 칸만 덮습니다. 덮은 칸에는 aria-busy 가 걸리고, 막을 누르면 아무 일도 일어나지 않습니다. 모서리는 className 으로 칸과 맞춥니다."
          code={{
            web: `<LoadingOverlay loading={saving} label="저장 중" className="rounded-lg">
  <ProfileForm />
</LoadingOverlay>`,
            swift: `ProfileForm()
  .tLoadingOverlay(saving, label: "저장 중")`,
            kotlin: `TLoadingOverlay(loading = saving, label = "저장 중") {
  ProfileForm()
}`,
          }}
        >
          <CardDemo />
        </Example>

        <Example
          title="늦게 보이기 (delay)"
          description="delay 가 지나도 끝나지 않을 때만 막이 보입니다. 0.2초 걸리는 일은 깜빡이지 않고, 1.5초 걸리는 일은 0.4초 뒤에 나타납니다. 그동안에도 누름은 막습니다."
          code={{
            web: `<LoadingOverlay loading={fetching} delay={400}>
  <WordList />
</LoadingOverlay>`,
            swift: `WordList()
  .tLoadingOverlay(fetching, delay: .milliseconds(400))`,
            kotlin: `TLoadingOverlay(loading = fetching, delayMillis = 400) {
  WordList()
}`,
          }}
        >
          <DelayDemo />
        </Example>

        <Example
          title="화면 전체"
          description="fullScreen 이면 최상위 층에 올라가 화면 전체를 덮습니다. 대화창 · 시트가 열려 있으면 그 창까지 덮어 누름과 Esc 를 막고, 막이 뜬 뒤에 열린 창(저장 실패 알림 등)은 막 위에 뜹니다."
          code={{
            web: `<LoadingOverlay loading={uploading} fullScreen label="업로드 중" />`,
            swift: `RootView()
  .tLoadingOverlay(uploading, label: "업로드 중", fullScreen: true)`,
            kotlin: `TLoadingOverlay(loading = uploading, label = "업로드 중", fullScreen = true) {
  RootScreen()
}`,
          }}
        >
          <FullDemo />
        </Example>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '덮은 칸에 aria-busy 가 걸리고, 막 가운데 기다림 표시는 role="status" 로 이름(label, 없으면 「불러오는 중」)을 읽어 줍니다.',
            'delay 동안에는 기다림 표시를 그리지 않아 읽어 주지도 않습니다.',
            '막는 것은 누름뿐입니다. 키보드로 같은 일을 다시 하지 않게, 그 일을 시작한 버튼에도 loading 을 함께 줍니다.',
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
