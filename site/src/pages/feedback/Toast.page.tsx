import { Button } from '@tenseigo/ui/actions/Button';
import { InlineAlert } from '@tenseigo/ui/feedback/InlineAlert';
import { Toast, toast } from '@tenseigo/ui/feedback/Toast';
import contract from '@tenseigo/ui/feedback/Toast.contract.json';
import { RefreshCw, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Toast',
  category: 'feedback',
  order: 1,
  description: '화면 단위(전역) 알림. 어디서든 toast() 를 부르면 화면 아래 가운데에 쌓이고 4초 뒤 스스로 닫힙니다. 실행 취소 같은 행동을 하나 붙일 수 있습니다.',
  status: 'stable',
};

function UndoDemo() {
  const [words, setWords] = useState(['先輩', '放課後', '部活']);
  const remove = (w: string) => {
    const before = words;
    setWords(words.filter((x) => x !== w));
    toast({ message: `「${w}」를 단어장에서 뺐어요`, icon: Trash2, action: { label: '실행 취소', onClick: () => setWords(before) } });
  };
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex min-h-10 flex-wrap justify-center gap-2">
        {words.map((w) => (
          <Button key={w} variant="secondary" size="sm" trailingIcon={Trash2} onClick={() => remove(w)}>
            <span className="jp">{w}</span>
          </Button>
        ))}
        {words.length === 0 && <span className="text-[14px] text-text-subtle">단어장이 비었어요</span>}
      </div>
    </div>
  );
}

export default function ToastPage() {
  const n = useRef(0);
  return (
    <>
      <PageHeader meta={meta} importLine="import { Toaster, toast } from '@tenseigo/ui/feedback/Toast';" />

      <Section
        title="전역과 지역 — 언제 무엇을"
        description="알림은 두 갈래로 나눕니다. 화면 전체에 대해 잠깐 알리는 것은 Toast(전역), 특정 카드·시트·폼 안의 내용에 대해 그 자리에 머무는 것은 InlineAlert(지역)입니다."
      >
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-border bg-surface p-5">
            <p className="text-[15px] font-semibold">Toast · 전역</p>
            <ul className="mt-2 list-disc pl-5 text-[14px] leading-[22px] text-text-muted">
              <li>앱 루트에 &lt;Toaster /&gt; 하나. 화면(viewport) 아래 가운데에 뜹니다.</li>
              <li>어느 부품에서든 toast() 로 부릅니다 — 화면을 옮겨도 남아 있습니다.</li>
              <li>4초 뒤 스스로 닫히고, 여러 개는 쌓입니다(최대 3).</li>
              <li>예: 저장했어요 · 복사했어요 · 단어를 뺐어요 (실행 취소)</li>
            </ul>
          </div>
          <div className="rounded-lg border border-border bg-surface p-5">
            <p className="text-[15px] font-semibold">InlineAlert · 지역</p>
            <ul className="mt-2 list-disc pl-5 text-[14px] leading-[22px] text-text-muted">
              <li>그 내용이 있는 카드·시트·폼 안에 놓입니다.</li>
              <li>스스로 사라지지 않습니다. 닫기는 부모가 정합니다.</li>
              <li>예: 이 장면의 음성이 아직 없어요 · 입력이 잘못됐어요</li>
            </ul>
          </div>
        </div>
      </Section>

      <Section title="예제">
        <Example
          description="여러 번 눌러 보세요. 화면 아래에 쌓이고, 위의 것은 스프링으로 밀려 올라갑니다. 마우스를 올리면 닫힘이 멈춥니다."
          code={{
            web: `toast('저장했어요');
toast.success('오늘 학습을 마쳤어요');
toast.error('연결이 끊겼어요. 다시 시도해 주세요');`,
            swift: `// snippet: partial
@Environment(\\.toast) private var toast

toast.show("저장했어요")
toast.show("오늘 학습을 마쳤어요", tone: .success)
toast.show("연결이 끊겼어요. 다시 시도해 주세요", tone: .danger)`,
            kotlin: `val toast = LocalToast.current

toast.show(message = "저장했어요")
toast.show(message = "오늘 학습을 마쳤어요", tone = TToastTone.Success)
toast.show(message = "연결이 끊겼어요. 다시 시도해 주세요", tone = TToastTone.Danger)`,
          }}
        >
          <Button variant="secondary" onClick={() => toast(`저장했어요${++n.current > 1 ? ` (${n.current})` : ''}`)}>
            기본
          </Button>
          <Button variant="secondary" onClick={() => toast.success('오늘 학습을 마쳤어요')}>
            성공
          </Button>
          <Button variant="secondary" onClick={() => toast.error('연결이 끊겼어요. 다시 시도해 주세요')}>
            오류
          </Button>
        </Example>

        <Example
          title="행동 — 실행 취소"
          description="단어를 누르면 빠지고, 토스트의 실행 취소로 되돌립니다. 행동을 누르면 토스트는 바로 닫힙니다."
          code={{
            web: `toast({
  message: '「先輩」를 단어장에서 뺐어요',
  icon: Trash2,
  action: { label: '실행 취소', onClick: () => setWords(before) },
});`,
            swift: `// snippet: partial
@Environment(\\.toast) private var toast

toast.show(
  "「先輩」를 단어장에서 뺐어요",
  icon: TIcon.trash2,
  action: TToastAction(label: "실행 취소") { words = before }
)`,
            kotlin: `val toast = LocalToast.current

toast.show(
  message = "「先輩」를 단어장에서 뺐어요",
  icon = TIcons.Trash2,
  action = TToastAction(label = "실행 취소", run = { words = before }),
)`,
          }}
        >
          <UndoDemo />
        </Example>

        <Example
          title="앱에 두기"
          code={{
            web: `// main.tsx — 앱 루트에 한 번
<ThemeProvider>
  <App />
  <Toaster />            {/* 하단 탭바가 있으면 <Toaster offset={72} /> */}
</ThemeProvider>`,
            swift: `// snippet: partial
// App.swift — 앱 루트에 한 번
WindowGroup {
  ContentView()
    .tToaster()          // 하단 탭바가 있으면 .tToaster(offset: 72)
    .tenseigo()
}`,
            kotlin: `// MainActivity.kt — 앱 루트에 한 번
setContent {
  TenseigoProvider {
    Box {
      App()
      TToaster()         // 하단 탭바가 있으면 TToaster(offset = 72.dp)
    }
  }
}`,
          }}
          align="start"
        >
          <InlineAlert tone="info" title="Toaster 는 앱에 하나만">
            두 개를 두면 같은 토스트가 두 번 보입니다. 이 문서 사이트도 루트에 하나만 두었습니다.
          </InlineAlert>
        </Example>
      </Section>

      <Section title="만들어 쓰는 예">
        <Example
          title="새 버전 안내"
          description="배포가 끝난 뒤 열려 있는 화면에 알립니다. 사람이 누를 때까지 남도록 duration 을 Infinity 로 두고, 같은 id 로 불러 여러 번 와도 한 장만 보이게 합니다. 쓰던 글이 날아가지 않게 저절로 새로고침하지 않습니다. 계속 보여야 하면 Banner 로 띄웁니다(Banner 페이지)."
          code={{
            web: `toast({
  id: 'update',
  message: '새 버전이 나왔어요',
  icon: RefreshCw,
  duration: Infinity,
  action: { label: '새로고침', onClick: () => location.reload() },
});`,
            swift: `// snippet: partial
// 앱은 스토어 업데이트 — 「업데이트」로 스토어를 연다
toast.show("새 버전이 나왔어요", icon: TIcon.refreshCw, duration: .infinity, id: "update",
  action: TToastAction(label: "업데이트") { openURL(appStoreURL) })`,
            kotlin: `// 앱은 Play 인앱 업데이트 — 「업데이트」
toast.show(message = "새 버전이 나왔어요", icon = TIcons.RefreshCw, duration = Long.MAX_VALUE, id = "update",
  action = TToastAction(label = "업데이트", run = ::startUpdate))`,
          }}
        >
          <Button
            variant="secondary"
            onClick={() =>
              toast({ id: 'update', message: '새 버전이 나왔어요', icon: RefreshCw, duration: Infinity, action: { label: '새로고침', onClick: () => toast('예제라 새로고침하지 않았어요', { id: 'update-done' }) } })
            }
          >
            새 버전 알림 띄우기
          </Button>
        </Example>
      </Section>

      <Section title="모양" description="미리보기용으로 한 장만 그린 모습입니다 (실제로는 toast() 로 띄웁니다).">
        <VariantGrid columns={3}>
          <Variant label="neutral">
            <Toast message="저장했어요" />
          </Variant>
          <Variant label="success">
            <Toast tone="success" message="오늘 학습을 마쳤어요" />
          </Variant>
          <Variant label="danger">
            <Toast tone="danger" message="연결이 끊겼어요" />
          </Variant>
        </VariantGrid>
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
