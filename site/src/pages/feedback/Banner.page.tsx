import { Button } from '@tenseigo/ui/actions/Button';
import { Switch } from '@tenseigo/ui/inputs/Switch';
import { Sheet } from '@tenseigo/ui/overlays/Sheet';
import { WifiOff } from 'lucide-react';
import { Banner } from '@tenseigo/ui/feedback/Banner';
import contract from '@tenseigo/ui/feedback/Banner.contract.json';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { useEffect, useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Banner',
  category: 'feedback',
  order: 3,
  description: '페이지 맨 위에 걸리는 띠 알림. 오프라인, 점검 예정, 계절 이벤트처럼 화면 전체의 지속되는 상태를 말하고, 닫기는 부모가 정합니다.',
  status: 'stable',
};

function PageDemo() {
  const [open, setOpen] = useState(true);
  return (
    <div className="w-full overflow-hidden rounded-lg bg-bg shadow-[inset_0_0_0_1px_var(--color-border)]">
      <Banner
        open={open}
        tone="accent"
        title="봄 이벤트"
        onDismiss={() => setOpen(false)}
        action={
          <Button size="sm" variant="secondary" onClick={() => toast('お花見 장면으로 가요', { id: 'banner-go' })}>
            보러 가기
          </Button>
        }
      >
        4월 20일까지 お花見 장면이 열려요.
      </Banner>
      <div className="flex items-center justify-between gap-3 p-5">
        <div>
          <p className="text-label">오늘의 장면</p>
          <p className="text-caption text-text-muted">放課後の部活 · 듣기 8문항</p>
        </div>
        {!open && (
          <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
            알림 다시 보기
          </Button>
        )}
      </div>
    </div>
  );
}

/** 인터넷 연결 띠 — 실제 연결은 화면이 뜬 뒤에만 읽는다(서버와 첫 화면은 「연결됨」). 예제 버튼은 끊김을 흉내 낸다 */
function OfflineDemo() {
  const [online, setOnline] = useState(true);
  const [back, setBack] = useState(false);
  useEffect(() => {
    const on = () => {
      setOnline(true);
      setBack(true);
    };
    const off = () => {
      setOnline(false);
      setBack(false);
    };
    if (!navigator.onLine) off();
    addEventListener('online', on);
    addEventListener('offline', off);
    return () => {
      removeEventListener('online', on);
      removeEventListener('offline', off);
    };
  }, []);
  return (
    <div className="w-full overflow-hidden rounded-lg bg-bg shadow-[inset_0_0_0_1px_var(--color-border)]">
      <Banner open={!online} tone="danger" icon={WifiOff} title="인터넷 연결이 끊겼어요">
        답은 이 기기에 저장되고, 연결되면 보내요.
      </Banner>
      <Banner open={online && back} tone="success" title="다시 연결됐어요" onDismiss={() => setBack(false)}>
        저장해 둔 답을 보냈어요.
      </Banner>
      <div className="flex items-center justify-between gap-3 p-5">
        <p className="text-caption text-text-muted">예제 버튼으로 끊김과 다시 연결을 흉내 내요.</p>
        <Button size="sm" variant="secondary" onClick={() => (online ? (setOnline(false), setBack(false)) : (setOnline(true), setBack(true)))}>
          {online ? '연결 끊어 보기' : '다시 연결해 보기'}
        </Button>
      </div>
    </div>
  );
}

/** 새 버전 안내 — 배포가 끝나면 열린 화면에 새로고침을 권한다 */
function UpdateDemo() {
  const [open, setOpen] = useState(true);
  return (
    <div className="w-full overflow-hidden rounded-lg bg-bg shadow-[inset_0_0_0_1px_var(--color-border)]">
      <Banner
        open={open}
        tone="info"
        title="새 버전이 나왔어요"
        onDismiss={() => setOpen(false)}
        action={
          <Button size="sm" variant="secondary" onClick={() => setOpen(false)}>
            새로고침
          </Button>
        }
      >
        새로고침하면 바로 쓸 수 있어요.
      </Banner>
      <div className="flex justify-end p-5">
        {!open && (
          <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
            알림 다시 보기
          </Button>
        )}
      </div>
    </div>
  );
}

const COOKIE_KINDS = [
  { id: 'analytics', label: '이용 분석', description: '어떤 화면을 얼마나 보는지 세어 서비스를 고쳐요.' },
  { id: 'marketing', label: '맞춤 광고', description: '다른 사이트에서 Tenseigo 광고를 보여 줘요.' },
] as const;

/** 쿠키 동의 — 띠에서 바로 「모두 허용」, 또는 「설정」 시트에서 종류별로 고른다. 꼭 필요한 쿠키는 끌 수 없다 */
function CookieConsentDemo() {
  const [answered, setAnswered] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  const [picked, setPicked] = useState<Record<string, boolean>>({ analytics: false, marketing: false });
  const save = (all: boolean) => {
    const next = all ? { analytics: true, marketing: true } : picked;
    setPicked(next);
    setSheet(false);
    const on = COOKIE_KINDS.filter((k) => next[k.id]).map((k) => k.label);
    setAnswered(on.length ? `허용했어요: 꼭 필요한 쿠키, ${on.join(', ')}` : '꼭 필요한 쿠키만 허용했어요.');
  };
  return (
    <div className="w-full overflow-hidden rounded-lg bg-bg shadow-[inset_0_0_0_1px_var(--color-border)]">
      <Banner
        open={answered === null}
        tone="info"
        icon={false}
        title="쿠키 사용 안내"
        action={
          <>
            <Button size="sm" variant="ghost" onClick={() => setSheet(true)}>
              설정
            </Button>
            <Button size="sm" onClick={() => save(true)}>
              모두 허용
            </Button>
          </>
        }
      >
        서비스를 고치고 알맞은 소식을 보여 주려고 쿠키를 써요.
      </Banner>
      <div className="flex items-center justify-between gap-3 p-5">
        <p aria-live="polite" className="text-caption text-text-muted">
          {answered ?? '아직 고르지 않았어요.'}
        </p>
        {answered !== null && (
          <Button size="sm" variant="ghost" onClick={() => setAnswered(null)}>
            예제 처음으로
          </Button>
        )}
      </div>
      <Sheet
        open={sheet}
        title="쿠키 설정"
        description="꼭 필요한 쿠키는 로그인과 저장에 쓰여 끌 수 없어요."
        showClose
        onRequestClose={() => setSheet(false)}
        footer={
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="secondary" onClick={() => save(false)}>
              선택한 쿠키만 허용
            </Button>
            <Button onClick={() => save(true)}>모두 허용</Button>
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          <Switch block label="꼭 필요한 쿠키" description="로그인을 유지하고 답을 저장해요." checked disabled />
          {COOKIE_KINDS.map((k) => (
            <Switch key={k.id} block label={k.label} description={k.description} checked={picked[k.id]} onCheckedChange={(v) => setPicked((cur) => ({ ...cur, [k.id]: v }))} />
          ))}
        </div>
      </Sheet>
    </div>
  );
}

export default function BannerPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Banner } from '@tenseigo/ui/feedback/Banner';" />

      <Section
        title="예제"
        description="화면 맨 위에 둡니다. 닫으면 높이를 접어 아래 내용이 한 번에 부드럽게 올라옵니다 (동작 줄이기에서는 투명도만). 잠깐 알리고 사라질 일은 Toast, 카드 안의 지역 알림은 InlineAlert 입니다."
      >
        <Example
          align="stretch"
          code={{
            web: `const [open, setOpen] = useState(true);

<Banner open={open} tone="accent" title="봄 이벤트" onDismiss={() => setOpen(false)}
  action={<Button size="sm" variant="secondary">보러 가기</Button>}>
  4월 20일까지 お花見 장면이 열려요.
</Banner>`,
            swift: `@State private var open = true

TBanner(
  open: open,
  tone: .accent,
  title: "봄 이벤트",
  text: "4월 20일까지 お花見 장면이 열려요.",
  onDismiss: { open = false },
  action: { TButton("보러 가기", variant: .secondary, size: .sm) { } }
)`,
            kotlin: `var open by remember { mutableStateOf(true) }

TBanner(
  open = open,
  tone = TBannerTone.Accent,
  title = "봄 이벤트",
  text = "4월 20일까지 お花見 장면이 열려요.",
  onDismiss = { open = false },
  action = { TButton(text = "보러 가기", variant = TButtonVariant.Secondary, size = TButtonSize.Sm, onPress = { }) },
)`,
          }}
        >
          <PageDemo />
        </Example>
      </Section>

      <Section title="만들어 쓰는 예">
        <Example
          title="인터넷 연결이 끊겼을 때"
          align="stretch"
          description="브라우저의 online · offline 이벤트로 띠를 엽니다. 연결 상태는 화면이 뜬 뒤에만 읽고, 서버와 첫 화면은 「연결됨」으로 그립니다. 끊김은 danger(role=&quot;alert&quot;)라 바로 읽어 주고, 다시 연결되면 success 띠로 바꿉니다."
          code={{
            web: `const [online, setOnline] = useState(true); // 첫 화면은 연결됨
useEffect(() => {
  const on = () => setOnline(true);
  const off = () => setOnline(false);
  if (!navigator.onLine) off();
  addEventListener('online', on);
  addEventListener('offline', off);
  return () => { removeEventListener('online', on); removeEventListener('offline', off); };
}, []);

<Banner open={!online} tone="danger" icon={WifiOff} title="인터넷 연결이 끊겼어요">
  답은 이 기기에 저장되고, 연결되면 보내요.
</Banner>`,
            swift: `// NWPathMonitor 로 연결 상태를 본다
TBanner(open: !network.isConnected, tone: .danger, icon: TIcon.wifiOff,
  title: "인터넷 연결이 끊겼어요", text: "답은 이 기기에 저장되고, 연결되면 보내요.")`,
            kotlin: `// ConnectivityManager.NetworkCallback 으로 연결 상태를 본다
TBanner(open = !connected, tone = TBannerTone.Danger, icon = TIcons.WifiOff,
  title = "인터넷 연결이 끊겼어요", text = "답은 이 기기에 저장되고, 연결되면 보내요.")`,
          }}
        >
          <OfflineDemo />
        </Example>
        <Example
          title="새 버전 안내"
          align="stretch"
          description="배포가 끝난 뒤 열려 있는 화면에 새로고침을 권합니다. 쓰던 글이 날아가지 않게 저절로 새로고침하지 않고, 사람이 「새로고침」을 누를 때만 합니다. 덜 급하면 Toast 로 알려도 됩니다(Toast 페이지)."
          code={{
            web: `<Banner open={updateReady} tone="info" title="새 버전이 나왔어요" onDismiss={() => setUpdateReady(false)}
  action={<Button size="sm" variant="secondary" onClick={() => location.reload()}>새로고침</Button>}>
  새로고침하면 바로 쓸 수 있어요.
</Banner>`,
            swift: `// 앱은 스토어 업데이트 — 새로고침 대신 「업데이트」로 스토어를 연다
TBanner(open: updateReady, tone: .info, title: "새 버전이 나왔어요", text: "업데이트하면 바로 쓸 수 있어요.",
  onDismiss: { updateReady = false },
  action: { TButton("업데이트", variant: .secondary, size: .sm) { openURL(appStoreURL) } })`,
            kotlin: `// 앱은 Play 인앱 업데이트 — 새로고침 대신 「업데이트」
TBanner(open = updateReady, tone = TBannerTone.Info, title = "새 버전이 나왔어요", text = "업데이트하면 바로 쓸 수 있어요.",
  onDismiss = { updateReady = false },
  action = { TButton(text = "업데이트", variant = TButtonVariant.Secondary, size = TButtonSize.Sm, onPress = ::startUpdate) })`,
          }}
        >
          <UpdateDemo />
        </Example>
        <Example
          title="쿠키 동의"
          align="stretch"
          description="처음 온 사람에게 띠로 묻고, 「모두 허용」 또는 「설정」을 고르게 합니다. 「설정」은 Sheet 안에 종류별 Switch 를 두고, 꼭 필요한 쿠키는 켜진 채 끌 수 없게(disabled) 보여 줍니다. 고르기 전에는 이용 분석 · 맞춤 광고 쿠키를 저장하지 않습니다."
          code={{
            web: `<Banner open={!answered} tone="info" icon={false} title="쿠키 사용 안내"
  action={<>
    <Button size="sm" variant="ghost" onClick={() => setSheet(true)}>설정</Button>
    <Button size="sm" onClick={() => save({ analytics: true, marketing: true })}>모두 허용</Button>
  </>}>
  서비스를 고치고 알맞은 소식을 보여 주려고 쿠키를 써요.
</Banner>
<Sheet open={sheet} title="쿠키 설정" showClose onRequestClose={() => setSheet(false)}
  footer={<><Button variant="secondary" onClick={() => save(picked)}>선택한 쿠키만 허용</Button><Button onClick={() => save(all)}>모두 허용</Button></>}>
  <Switch block label="꼭 필요한 쿠키" checked disabled />
  <Switch block label="이용 분석" checked={picked.analytics} onCheckedChange={(v) => pick('analytics', v)} />
  <Switch block label="맞춤 광고" checked={picked.marketing} onCheckedChange={(v) => pick('marketing', v)} />
</Sheet>`,
            swift: `// 앱은 쿠키 대신 추적 동의(ATT)와 분석 수집 설정 — 같은 문구 · 같은 순서의 TSwitch 목록을 설정 화면에 둔다
TSwitch("이용 분석", checked: $analytics, description: "어떤 화면을 얼마나 보는지 세어 서비스를 고쳐요.")`,
            kotlin: `// 앱은 쿠키 대신 분석 수집 설정 — 같은 문구 · 같은 순서의 TSwitch 목록을 설정 화면에 둔다
TSwitch(label = "이용 분석", checked = analytics, onCheckedChange = { analytics = it }, description = "어떤 화면을 얼마나 보는지 세어 서비스를 고쳐요.")`,
          }}
        >
          <CookieConsentDemo />
        </Example>
      </Section>

      <Section title="종류">
        <div className="grid gap-3 overflow-hidden rounded-lg">
          <Banner tone="info" title="새 기능">
            대사를 길게 누르면 단어장에 바로 넣을 수 있어요.
          </Banner>
          <Banner tone="accent" title="여름 축제">
            夏祭り 장면이 열렸어요.
          </Banner>
          <Banner tone="success" title="다시 연결됐어요">
            저장하지 못한 답 3개를 보냈어요.
          </Banner>
          <Banner tone="warning" title="점검 예정">
            11월 8일 새벽 2시부터 30분 동안 음성을 들을 수 없어요.
          </Banner>
          <Banner tone="danger" title="연결이 끊겼어요">
            답은 이 기기에 저장되고, 연결되면 보내요.
          </Banner>
        </div>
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
