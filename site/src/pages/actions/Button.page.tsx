import { Button } from '@tenseigo/ui/actions/Button';
import contract from '@tenseigo/ui/actions/Button.contract.json';
import { CopyButton } from '@tenseigo/ui/actions/CopyButton';
import { Link } from '@tenseigo/ui/actions/Link';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { ArrowRight, Check, Play, Share2, Trash2, UserPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Button',
  category: 'actions',
  order: 1,
  description: '글자 버튼. 주요·보조·투명·위험 네 종류와 세 크기. 로딩 중에도 너비가 그대로라 옆 요소가 밀리지 않습니다.',
  status: 'stable',
};

function LoadingDemo() {
  const [loading, setLoading] = useState(false);
  return (
    <Button
      loading={loading}
      leadingIcon={Play}
      onClick={() => {
        setLoading(true);
        setTimeout(() => {
          setLoading(false);
          toast.success('수업을 시작했어요');
        }, 1600);
      }}
    >
      수업 시작
    </Button>
  );
}

const SHARE = { title: '先輩に挨拶 — 선배에게 인사하기', url: 'https://tenseigo.app/scenes/senpai-aisatsu' };

/** 기기 공유 창이 있으면 그것부터 — 있는지는 화면이 뜬 뒤에 본다(첫 그림은 서버와 같게) */
function ShareRow() {
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare(typeof navigator.share === 'function'), []);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {canShare && (
        <Button leadingIcon={Share2} onClick={() => navigator.share(SHARE).catch(() => {})}>
          공유
        </Button>
      )}
      <CopyButton appearance="button" text={SHARE.url} label="링크 복사" />
      <Link href={`https://x.com/intent/post?url=${encodeURIComponent(SHARE.url)}`} variant="standalone" external>
        X에 공유
      </Link>
    </div>
  );
}

/** 팔로우 — 누르면 요청하는 동안 로딩, 끝나면 「팔로잉」(보조 모양)으로 바뀐다 */
function FollowDemo() {
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(false);
  return (
    <Button
      variant={following ? 'secondary' : 'primary'}
      aria-pressed={following}
      loading={loading}
      leadingIcon={following ? Check : UserPlus}
      onClick={() => {
        setLoading(true);
        setTimeout(() => {
          setLoading(false);
          setFollowing((f) => !f);
        }, 800);
      }}
    >
      {following ? '팔로잉' : '팔로우'}
    </Button>
  );
}

export default function ButtonPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Button } from '@tenseigo/ui/actions/Button';" />

      <Section title="예제">
        <Example
          code={{
            web: `<Button>계속하기</Button>
<Button variant="secondary">나중에</Button>
<Button variant="ghost">건너뛰기</Button>
<Button variant="danger" leadingIcon={Trash2}>기록 지우기</Button>`,
            swift: `TButton("계속하기") { next() }
TButton("나중에", variant: .secondary) { later() }
TButton("건너뛰기", variant: .ghost) { skip() }
TButton("기록 지우기", variant: .danger, leadingIcon: TIcon.trash2) { confirmDelete() }`,
            kotlin: `TButton(text = "계속하기", onPress = { next() })
TButton(text = "나중에", variant = TButtonVariant.Secondary, onPress = { later() })
TButton(text = "건너뛰기", variant = TButtonVariant.Ghost, onPress = { skip() })
TButton(text = "기록 지우기", variant = TButtonVariant.Danger, leadingIcon = TIcons.Trash2, onPress = { confirmDelete() })`,
          }}
        >
          <Button>계속하기</Button>
          <Button variant="secondary">나중에</Button>
          <Button variant="ghost">건너뛰기</Button>
          <Button variant="danger" leadingIcon={Trash2}>
            기록 지우기
          </Button>
        </Example>

        <Example
          title="로딩 — 너비 고정"
          description="누르면 1.6초 동안 로딩 상태가 됩니다. 라벨은 자리만 지키고 스피너가 겹치므로 버튼 너비도, 옆 버튼 위치도 그대로입니다."
          code={{
            web: `const [loading, setLoading] = useState(false);
<Button loading={loading} leadingIcon={Play} onClick={start}>수업 시작</Button>`,
            swift: `@State private var loading = false

TButton("수업 시작", loading: loading, leadingIcon: TIcon.play) { start() }`,
            kotlin: `var loading by remember { mutableStateOf(false) }

TButton(text = "수업 시작", loading = loading, leadingIcon = TIcons.Play, onPress = { start() })`,
          }}
        >
          <LoadingDemo />
          <Button variant="secondary">옆 버튼</Button>
        </Example>

        <Example title="크기" code={{
            web: `<Button size="sm">작게</Button>\n<Button size="md">보통</Button>\n<Button size="lg" trailingIcon={ArrowRight}>크게</Button>`,
            swift: `TButton("작게", size: .sm) { }\nTButton("보통", size: .md) { }\nTButton("크게", size: .lg, trailingIcon: TIcon.arrowRight) { }`,
            kotlin: `TButton(text = "작게", size = TButtonSize.Sm, onPress = { })\nTButton(text = "보통", size = TButtonSize.Md, onPress = { })\nTButton(text = "크게", size = TButtonSize.Lg, trailingIcon = TIcons.ArrowRight, onPress = { })`,
          }}>
          <Button size="sm">작게 · 32</Button>
          <Button size="md">보통 · 40</Button>
          <Button size="lg" trailingIcon={ArrowRight}>
            크게 · 52
          </Button>
        </Example>
      </Section>

      <Section title="변형과 상태" description="모든 종류가 기본 · 비활성 · 로딩 상태를 같은 크기로 가집니다. 키보드로 Tab 하면 포커스 고리가 보입니다.">
        <VariantGrid columns={4}>
          {(['primary', 'secondary', 'ghost', 'danger'] as const).map((v) => (
            <Variant key={v} label={v} note={`button.${v}.*`}>
              <div className="flex flex-col items-center gap-2.5">
                <Button variant={v}>기본</Button>
                <Button variant={v} disabled>
                  비활성
                </Button>
                <Button variant={v} loading>
                  로딩 중
                </Button>
              </div>
            </Variant>
          ))}
          <Variant label="링크 버튼" note="href — 같은 모양의 <a>. Enter 로 눌리고(Space 는 스크롤), ref 는 <a>. 웹 전용, 앱은 onPress 로 이동">
            <div className="flex flex-col items-center gap-2.5">
              <Button href="#">다른 화면으로</Button>
              <Button href="#" variant="secondary" disabled>
                비활성 링크
              </Button>
            </div>
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="만들어 쓰는 예" description="새 부품 없이 Button 에 CopyButton · Link 를 조합합니다.">
        <Example
          title="공유 줄"
          description="기기에 공유 창이 있으면(휴대폰 · 일부 브라우저) 「공유」를 맨 앞에 두고, 없으면 그 버튼을 빼고 「링크 복사」부터 보입니다. 공유 창이 있는지는 화면이 뜬 뒤에 확인해 첫 화면은 서버와 같습니다. 다른 서비스로 보내는 링크는 새 창으로 엽니다. 카카오톡 공유는 카카오 SDK 를 붙인 앱에서 같은 줄에 버튼을 더합니다."
          code={{
            web: `const [canShare, setCanShare] = useState(false);
useEffect(() => setCanShare(typeof navigator.share === 'function'), []);

{canShare && <Button leadingIcon={Share2} onClick={() => navigator.share({ title, url }).catch(() => {})}>공유</Button>}
<CopyButton appearance="button" text={url} label="링크 복사" />
<Link href={\`https://x.com/intent/post?url=\${encodeURIComponent(url)}\`} variant="standalone" external>X에 공유</Link>`,
            swift: `// snippet: partial
HStack {
  ShareLink(item: url, subject: Text(title)) { Label("공유", systemImage: "square.and.arrow.up") }
    .buttonStyle(TButtonStyle(.primary))
  TCopyButton(text: url.absoluteString, label: "링크 복사", appearance: .button)
}`,
            kotlin: `Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
  TButton(text = "공유", leadingIcon = TIcons.Share2, onPress = {
    context.startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).apply { type = "text/plain"; putExtra(Intent.EXTRA_TEXT, url) }, null))
  })
  TCopyButton(text = url, label = "링크 복사", appearance = TCopyButtonAppearance.Button)
}`,
          }}
        >
          <ShareRow />
        </Example>

        <Example
          title="팔로우 버튼"
          description="켜고 끄는 버튼이라 aria-pressed 를 줍니다. 누르면 요청하는 동안 로딩이고(너비 그대로), 끝나면 「팔로잉」 보조 모양으로 바뀝니다. 두 글자 수가 같아 바뀌어도 버튼 폭이 거의 그대로입니다."
          code={{
            web: `const [following, setFollowing] = useState(false);
<Button variant={following ? 'secondary' : 'primary'} aria-pressed={following} loading={loading}
  leadingIcon={following ? Check : UserPlus} onClick={toggleFollow}>
  {following ? '팔로잉' : '팔로우'}
</Button>`,
            swift: `TButton(following ? "팔로잉" : "팔로우",
  variant: following ? .secondary : .primary,
  loading: loading,
  leadingIcon: following ? TIcon.check : TIcon.userPlus) { toggleFollow() }
  .accessibilityAddTraits(following ? .isSelected : [])`,
            kotlin: `TButton(
  text = if (following) "팔로잉" else "팔로우",
  variant = if (following) TButtonVariant.Secondary else TButtonVariant.Primary,
  loading = loading,
  leadingIcon = if (following) TIcons.Check else TIcons.UserPlus,
  modifier = Modifier.semantics { selected = following },
  onPress = { toggleFollow() },
)`,
          }}
        >
          <FollowDemo />
        </Example>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section
        title="플랫폼 계약"
        description="웹 구현이 아니라 이 계약이 기준입니다. iOS·Android 는 같은 계약을 보고 만듭니다 (web/ui/src/actions/Button.contract.json)."
      >
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
