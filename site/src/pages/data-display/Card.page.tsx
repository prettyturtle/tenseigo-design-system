import { Button } from '@tenseigo/ui/actions/Button';
import { CopyButton } from '@tenseigo/ui/actions/CopyButton';
import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { Link } from '@tenseigo/ui/actions/Link';
import { Avatar } from '@tenseigo/ui/data-display/Avatar';
import { Card } from '@tenseigo/ui/data-display/Card';
import contract from '@tenseigo/ui/data-display/Card.contract.json';
import { Image } from '@tenseigo/ui/data-display/Image';
import { List, ListItem } from '@tenseigo/ui/data-display/List';
import { Price } from '@tenseigo/ui/data-display/Price';
import { Tag } from '@tenseigo/ui/data-display/Tag';
import { Truncate } from '@tenseigo/ui/data-display/Truncate';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { Icon, type LucideIcon } from '@tenseigo/ui/icons/Icon';
import { copyText } from '@tenseigo/ui/lib/clipboard';
import { weekdayOf } from '@tenseigo/ui/lib/dates';
import { formatMoney, formatNumber } from '@tenseigo/ui/lib/format';
import { safeHref } from '@tenseigo/ui/lib/url';
import { Menu } from '@tenseigo/ui/overlays/Menu';
import { useUiText } from '@tenseigo/ui/theme/UiTextProvider';
import { CloudSun, Ellipsis, EyeOff, Hand, Hash, Heart, Link2, MapPin, MessageCircle, Plane, School, ShoppingBag, Users, Utensils } from 'lucide-react';
import { useId, useState, type MouseEvent } from 'react';
import { asset, ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { CharacterFace } from './CharacterFace.tsx';
import { DemoAgo } from './DemoAgo.tsx';

export const meta: PageMeta = {
  title: 'Card',
  category: 'data-display',
  order: 3,
  description: '내용을 한 덩어리로 묶는 면. 카드 전체를 하나의 버튼·링크로 만들 수 있고, 고른 카드는 안쪽 고리라 크기가 그대로입니다.',
  status: 'stable',
};

const GOALS = [
  { id: '5', title: '가볍게', description: '하루 5분 · 장면 하나' },
  { id: '15', title: '꾸준히', description: '하루 15분 · 장면 셋' },
  { id: '30', title: '열심히', description: '하루 30분 · 장면 여섯' },
];

function GoalPicker() {
  const [goal, setGoal] = useState('15');
  return (
    <div className="grid w-full gap-3 sm:grid-cols-3">
      {GOALS.map((g) => (
        <Card key={g.id} title={g.title} description={g.description} selected={goal === g.id} onPress={() => setGoal(g.id)} padding="sm" />
      ))}
    </div>
  );
}

// 문서 안 예시 링크 — 다른 화면으로 가는 대신 알림만 띄운다
const stay = (what: string) => (e: MouseEvent) => {
  e.preventDefault();
  toast(what, { id: 'card' });
};
const won = (n: number) => formatMoney(n, { locale: 'ko-KR', currency: 'KRW', display: 'suffix' });

/** 게시글 카드 — 머리는 작성자, 본문은 3줄까지, 아래 칸에 쓴 때 · 좋아요 · 댓글 */
function PostCardDemo() {
  const id = useId();
  const [liked, setLiked] = useState(false);
  const likes = 27 + (liked ? 1 : 0);
  return (
    <Card
      className="mx-auto max-w-md"
      leading={<Avatar name="다이치 선배" size="sm" image={<CharacterFace />} decorative />}
      title="다이치 선배"
      description="배구부 2학년"
      trailing={
        <Menu
          label="글 더 보기"
          items={[
            { value: 'link', label: '링크 복사', icon: Link2 },
            { value: 'hide', label: '이 글 숨기기', icon: EyeOff },
          ]}
          onSelect={async (v) => {
            if (v !== 'link') return toast('이 글을 숨겼어요', { id: 'card' });
            const ok = await copyText('https://tenseigo.app/posts/0412');
            toast(ok ? '링크를 복사했어요' : '복사하지 못했어요. 다시 시도해 주세요', { id: 'card' });
          }}
          trigger={(p) => <IconButton {...p} label="글 더 보기" icon={Ellipsis} size="sm" />}
        />
      }
      footer={
        <span className="flex items-center justify-between gap-2">
          <DemoAgo ms={2 * 3600_000} />
          <span className="flex items-center gap-1">
            <IconButton label="좋아요" icon={Heart} size="sm" pressed={liked} onPressedChange={setLiked} fillWhenPressed pop aria-describedby={`${id}-likes`} />
            <span id={`${id}-likes`} className="min-w-6 tabular-nums">
              {formatNumber(likes, { locale: 'ko-KR', notation: 'compact' })}
            </span>
            <Button variant="ghost" size="sm" leadingIcon={MessageCircle} onClick={() => toast('댓글 4개를 열어요', { id: 'card' })}>
              댓글 4
            </Button>
          </span>
        </span>
      }
    >
      <Truncate lines={3}>
        오늘 연습 끝나고 처음으로 후배가 먼저 「お疲れさまです」 하고 인사해 줬어요. 선배한테 하는 인사라 존댓말인데, 친구끼리는 「お疲れ」만 해도 돼요. 내일은 아침 조회 전에 「おはようございます」로 인사하는 법을 같이 연습해 봐요. 처음엔 어색해도 세 번만 해 보면 입에 붙어요.
      </Truncate>
      <Image src={asset('/video/otsukaresama-poster.jpg')} alt="퇴근길에 인사하는 장면" ratio="16/9" />
    </Card>
  );
}

const ARTICLES = [
  { id: 'keigo', title: '존댓말은 언제부터 쓸까요', summary: '선배에게 처음 인사할 때 쓰는 말과 친구끼리 쓰는 말을 나눠 봐요.', src: asset('/characters/daichi.png'), alt: '다이치 선배', ago: 3 * 86400_000 },
  { id: 'aisatsu', title: '하루 인사 다섯 가지', summary: '아침부터 저녁까지, 학교에서 가장 많이 듣는 인사를 모았어요.', src: asset('/characters/sakura.png'), alt: '사쿠라', ago: 26 * 3600_000 },
];

/** 글 카드 — 카드 전체가 글로 가는 링크. 링크 안에는 다른 버튼을 두지 않는다 */
function ArticleCards() {
  return (
    <div className="grid w-full gap-3 sm:grid-cols-2">
      {ARTICLES.map((a) => (
        <Card
          key={a.id}
          href={`/posts/${a.id}`}
          onPress={stay(`「${a.title}」 글로`)}
          media={<Image src={a.src} alt="" ratio="16/9" objectPosition="top" radius="none" />}
          title={a.title}
          description={a.summary}
          footer={
            <span className="flex items-center gap-2">
              다이치 선배
              <span aria-hidden>·</span>
              <DemoAgo ms={a.ago} />
            </span>
          }
        />
      ))}
    </div>
  );
}

const CATEGORIES: { id: string; label: string; icon: LucideIcon }[] = [
  { id: 'greet', label: '인사', icon: Hand },
  { id: 'school', label: '학교', icon: School },
  { id: 'food', label: '음식', icon: Utensils },
  { id: 'travel', label: '여행', icon: Plane },
  { id: 'shop', label: '쇼핑', icon: ShoppingBag },
  { id: 'weather', label: '날씨', icon: CloudSun },
  { id: 'number', label: '숫자', icon: Hash },
  { id: 'family', label: '가족', icon: Users },
];

/** 분류 아이콘 격자 — 칸 하나가 눌리는 카드 */
function CategoryGrid() {
  return (
    <div className="mx-auto grid w-full max-w-md grid-cols-4 gap-2">
      {CATEGORIES.map((c) => (
        <Card key={c.id} variant="filled" padding="sm" onPress={() => toast(`「${c.label}」 장면 목록으로`, { id: 'card' })}>
          <span className="flex flex-col items-center gap-2">
            <Icon icon={c.icon} size="lg" className="text-accent-strong" />
            <span className="text-label">{c.label}</span>
          </span>
        </Card>
      ))}
    </div>
  );
}

const ORDER = [
  { id: 'cards', name: '단어 카드 세트 N5', qty: 1, price: 12_900, src: asset('/characters/kenta.png') },
  { id: 'stand', name: '사쿠라 아크릴 스탠드', qty: 1, price: 15_000, src: asset('/characters/sakura.png') },
];

/** 주문 내역 카드 — 머리 줄에 날짜 · 번호 · 상태, 안에 상품 줄, 아래에 합계와 동작 */
function OrderCard() {
  const total = ORDER.reduce((sum, o) => sum + o.price * o.qty, 0);
  return (
    <Card
      divided
      titleAs="h3"
      title="11월 26일 주문"
      description="20261126-0412"
      trailing={
        <Tag size="sm" tone="accent">
          배송 중
        </Tag>
      }
      footer={
        <span className="flex flex-wrap items-center justify-between gap-2">
          <span>
            합계 <b className="text-label text-text tabular-nums">{won(total)}</b>
          </span>
          <span className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => toast('배송 조회 화면으로', { id: 'card' })}>
              배송 조회
            </Button>
            <Button size="sm" variant="ghost" onClick={() => toast('주문 상세 화면으로', { id: 'card' })}>
              주문 상세
            </Button>
          </span>
        </span>
      }
      className="mx-auto max-w-md"
    >
      <List variant="plain">
        {ORDER.map((o) => (
          <ListItem
            key={o.id}
            leading={
              <span className="block w-14">
                <Image src={o.src} alt="" ratio="1/1" objectPosition="top" />
              </span>
            }
            title={o.name}
            description={`${o.qty}개 · ${won(o.price)}`}
          />
        ))}
      </List>
    </Card>
  );
}

// 글쓴이가 넣은 주소 — 그대로 href 에 넣지 않고 safeHref 로 거른다
const SHARED_URL = 'https://tenseigo.app/scenes/otsukaresama';

/** 링크 미리보기 — 글 속 주소를 카드로. 카드 전체가 바깥 링크(새 창) */
function LinkPreview() {
  return (
    <Card
      href={safeHref(SHARED_URL) ?? undefined}
      target="_blank"
      onPress={stay('새 창으로 링크를 열어요')}
      media={<Image src={asset('/video/otsukaresama-poster.jpg')} alt="" ratio="40/21" radius="none" />}
      title="お疲れさま — 하루를 마치는 인사"
      description="선배와 친구에게 쓰는 말이 어떻게 다른지 장면으로 들어 봐요."
      footer={
        <span className="flex items-center gap-1">
          <Icon icon={Link2} size={16} />
          tenseigo.app
        </span>
      }
      padding="sm"
      className="mx-auto max-w-sm"
    />
  );
}

const PLACE = { name: '코엑스 B홀', address: '서울 강남구 영동대로 513', query: '코엑스' };

/** 지도 위치 카드 — 장소 · 주소 · 주소 복사 · 길 찾기(지도 앱이나 지도 사이트로) */
function MapCard() {
  return (
    <Card
      leading={<Icon icon={MapPin} className="text-accent-strong" />}
      title={PLACE.name}
      description={PLACE.address}
      className="mx-auto max-w-sm"
    >
      <span className="flex flex-wrap items-center gap-3">
        <CopyButton appearance="button" text={PLACE.address} label="주소 복사" />
        <Link href={`https://map.kakao.com/link/search/${encodeURIComponent(PLACE.query)}`} variant="standalone" external>
          길 찾기
        </Link>
      </span>
    </Card>
  );
}

const EVENTS = [
  { id: 'winter', day: '2026-12-06', title: '겨울 일본어 모임', where: '오후 2시 · 온라인' },
  { id: 'year-end', day: '2026-12-27', title: '연말 말하기 대회', where: '오전 10시 · 코엑스 B홀' },
];

/** 날짜 블록 카드 — 앞 칸에 월 · 일을 크게. 읽을 때는 「12월 6일」 한 덩어리로 */
function DateCards() {
  const t = useUiText();
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-2">
      {EVENTS.map((e) => {
        const [, m, d] = e.day.split('-').map(Number);
        const week = t.weekdays[weekdayOf(e.day)];
        return (
          <Card
            key={e.id}
            padding="sm"
            onPress={() => toast(`「${e.title}」 안내로`, { id: 'card' })}
            leading={
              <span className="flex size-12 flex-col items-center justify-center rounded-md bg-accent-soft text-accent-strong">
                <span aria-hidden className="text-caption">{`${m}월`}</span>
                <span aria-hidden className="text-headline tabular-nums">
                  {d}
                </span>
                <span className="sr-only">{`${m}월 ${d}일`}</span>
              </span>
            }
            title={e.title}
            description={`${week}요일 ${e.where}`}
          />
        );
      })}
    </div>
  );
}

// 상품 예 — 직업 팩 · 꾸미기 (Tenseigo 의 단건 상품). 이름 · 값은 예제
const PRODUCTS = [
  { id: 'dev', name: '직업 팩 · 개발자', src: asset('/characters/kenta.png'), amount: 23900, original: 29900 },
  { id: 'yukata', name: '꾸미기 · 사쿠라 유카타', src: asset('/characters/sakura.png'), amount: 4900 },
  { id: 'cheer', name: '꾸미기 · 다이치 응원단 옷', src: asset('/characters/daichi.png'), amount: 1900, from: true },
];

/** 상품 카드 — 카드 전체가 상세로 가는 링크이고, 찜 버튼은 카드 밖 형제로 그림 위에 겹친다(링크 안에 버튼을 넣지 않는다) */
function ProductCards() {
  const [wish, setWish] = useState<Record<string, boolean>>({});
  return (
    <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-3">
      {PRODUCTS.map((p) => (
        <div key={p.id} className="relative min-w-0">
          <Card href="#" padding="sm" media={<Image src={p.src} alt="" ratio="1/1" objectPosition="top" />} title={p.name}>
            <Price size="sm" amount={p.amount} original={p.original} from={p.from} />
          </Card>
          <IconButton
            label={`${p.name} 찜하기`}
            icon={Heart}
            size="sm"
            variant="tonal"
            fillWhenPressed
            pop
            pressed={!!wish[p.id]}
            onPressedChange={(v) => setWish((cur) => ({ ...cur, [p.id]: v }))}
            className="absolute top-2 right-2"
          />
        </div>
      ))}
    </div>
  );
}

const GRID_CHARACTERS = [
  { id: 'sakura', name: '사쿠라', src: asset('/characters/sakura.png') },
  { id: 'kenta', name: '켄타', src: asset('/characters/kenta.png') },
  { id: 'daichi', name: '다이치', src: asset('/characters/daichi.png') },
  { id: 'tanaka', name: '다나카', src: asset('/characters/tanaka.png') },
];

/** 그림 카드 격자 — 칸 최소 폭 + auto-fill 이라 화면이 넓어져도 카드(= 그림) 크기는 그대로고 열만 늘어난다 */
function PhotoCardGrid() {
  return (
    <ul className="grid w-full grid-cols-[repeat(auto-fill,minmax(min(100%,calc(var(--spacing)*45)),1fr))] gap-4">
      {GRID_CHARACTERS.map((c) => (
        <li key={c.id} className="min-w-0">
          <Card href="#" padding="sm" media={<Image src={c.src} alt="" ratio="1/1" objectPosition="top" />} title={c.name} />
        </li>
      ))}
    </ul>
  );
}

export default function CardPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Card } from '@tenseigo/ui/data-display/Card';" />

      <Section title="예제">
        <Example
          align="stretch"
          title="오늘의 장면 — 눌리는 카드"
          description="카드 전체가 하나의 버튼입니다. 누르면 0.97배로 눌렸다 snappy 로 돌아옵니다. 그림 칸은 가장자리까지 꽉 찹니다."
          code={{
            web: `<Card
  variant="elevated"
  media={<SceneArt />}
  leading={<Avatar name="大" size="sm" decorative />}
  title="先輩に挨拶"
  description="선배에게 인사하기 · 3과"
  trailing={<Tag tone="accent" size="sm">오늘</Tag>}
  footer="듣기 8문항 · 약 6분"
  onPress={openScene}
/>`,
            swift: `TCard(
  variant: .elevated,
  media: { SceneArt() },
  leading: { TAvatar(name: "大", size: .sm, decorative: true) },
  title: "先輩に挨拶",
  description: "선배에게 인사하기 · 3과",
  trailing: { TTag("오늘", tone: .accent, size: .sm) },
  footer: { Text("듣기 8문항 · 약 6분") }
) { openScene() }`,
            kotlin: `TCard(
  variant = TCardVariant.Elevated,
  media = { SceneArt() },
  leading = { TAvatar(name = "大", size = TAvatarSize.Sm, decorative = true) },
  title = "先輩に挨拶",
  description = "선배에게 인사하기 · 3과",
  trailing = { TTag(text = "오늘", tone = TTagTone.Accent, size = TTagSize.Sm) },
  footer = { Text("듣기 8문항 · 약 6분") },
  onPress = { openScene() },
)`,
          }}
        >
          <div className="mx-auto w-full max-w-sm">
            <Card
              variant="elevated"
              media={
                <div className="grid h-32 place-items-center bg-wash">
                  <span className="jp text-[44px] font-bold text-accent-strong">挨拶</span>
                </div>
              }
              leading={<Avatar name="大" size="sm" decorative />}
              title="先輩に挨拶"
              description="선배에게 인사하기 · 3과"
              trailing={<Tag tone="accent" size="sm">오늘</Tag>}
              footer="듣기 8문항 · 약 6분"
              onPress={() => toast('장면을 열어요', { id: 'card' })}
            />
          </div>
        </Example>
        <Example
          align="stretch"
          title="고르는 카드"
          description="selected 는 굵은 테두리를 더하지 않고 안쪽 2 고리로 그려 카드 크기와 옆 카드 위치가 그대로입니다."
          code={{
            web: `<Card title="꾸준히" description="하루 15분" selected={goal === '15'} onPress={() => setGoal('15')} />`,
            swift: `TCard(title: "꾸준히", description: "하루 15분", selected: goal == "15") { goal = "15" }`,
            kotlin: `TCard(title = "꾸준히", description = "하루 15분", selected = goal == "15", onPress = { goal = "15" })`,
          }}
        >
          <GoalPicker />
        </Example>
      </Section>

      <Section title="변형과 상태">
        <VariantGrid columns={4}>
          {(['outline', 'elevated', 'filled', 'accent'] as const).map((v) => (
            <Variant key={v} label={v} note={{ outline: 'border 선', elevated: 'elevation.2', filled: 'surface2', accent: 'accentSoft' }[v]}>
              <Card variant={v} title="통지표" description="1学期 · 中間" padding="sm" className="w-full" />
            </Variant>
          ))}
          <Variant label="비활성" note="disabled · 0.38">
            <Card title="잠긴 장면" description="4월 20일에 열려요" onPress={() => {}} disabled padding="sm" />
          </Variant>
          <Variant label="본문 + 아래 칸" note="children · footer">
            <Card padding="sm" title="일기" footer="11월 5일">
              <p className="text-[15px] leading-[24px] text-text-muted">오늘은 배구부 연습이 끝나고 선배에게 처음으로 인사했다.</p>
            </Card>
          </Variant>
          <Variant label="가장자리까지" note="padding=none — 여백 없이 내용만">
            <Card padding="none" className="w-full">
              <div className="px-4 py-3 text-label text-text-muted">동아리 견학 · 2</div>
            </Card>
          </Variant>
          <Variant label="나뉜 머리 줄" note="divided — 머리 줄(leading·title·trailing)을 선으로 나누고 내용은 가장자리까지. 백오피스 표·목록 카드">
            <Card divided title="검사에 걸린 장면" description="걸리면 다음 단계로 못 가요" titleAs="h3" className="w-full">
              <div className="px-4 py-3 text-label text-text-muted">동아리 견학 · 2</div>
            </Card>
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="만들어 쓰는 예" description="새 부품 없이 Card 의 칸(media · leading · trailing · footer · 본문)에 다른 공유 부품을 넣어 만듭니다. 카드 전체가 눌리는(onPress · href) 카드 안에는 다른 버튼을 두지 않습니다 — 버튼이 필요하면 눌리지 않는 카드로 둡니다.">
        <Example
          align="stretch"
          title="게시글 카드"
          description="머리는 작성자(Avatar · 이름 · 소개)와 「글 더 보기」 메뉴, 본문은 Truncate 로 3줄까지 보이고 「더 보기」로 펼칩니다. 아래 칸에 쓴 때(RelativeTime) · 좋아요 · 댓글을 둡니다. 안에 버튼이 여럿이라 카드 자체는 눌리지 않습니다."
          code={{
            web: `<Card
  leading={<Avatar name={author.name} size="sm" src={author.face} decorative />}
  title={author.name}
  description={author.bio}
  trailing={<Menu label="글 더 보기" items={more} onSelect={onMore}
    trigger={(p) => <IconButton {...p} label="글 더 보기" icon={Ellipsis} size="sm" />} />}
  footer={<>
    <RelativeTime date={post.createdAt} serverNow={serverNow} />
    <IconButton label="좋아요" icon={Heart} size="sm" pressed={liked} onPressedChange={setLiked}
      fillWhenPressed pop aria-describedby="likes" />
    <span id="likes">{formatNumber(likes, { locale, notation: 'compact' })}</span>
    <Button variant="ghost" size="sm" leadingIcon={MessageCircle} onClick={openComments}>댓글 {post.comments}</Button>
  </>}
>
  <Truncate lines={3}>{post.body}</Truncate>
  <Image src={post.photo} alt={post.photoAlt} ratio="16/9" />
</Card>`,
            swift: `TCard(
  leading: { TAvatar(name: author.name, size: .sm, src: author.face, decorative: true) },
  title: author.name,
  description: author.bio,
  trailing: { TMenu(label: "글 더 보기", items: more, onSelect: { onMore($0) },
    trigger: { toggle in TIconButton("글 더 보기", icon: TIcon.ellipsis, size: .sm) { toggle() } }) },
  footer: {
    HStack {
      TRelativeTime(date: post.createdAt)
      Spacer()
      TIconButton("좋아요", icon: TIcon.heart, size: .sm, pressed: $liked, fillWhenPressed: true, pop: true)
        .accessibilityValue(likes.formatted(.number.notation(.compactName)))
      Text(likes.formatted(.number.notation(.compactName))).accessibilityHidden(true)
      TButton("댓글 \\(post.comments)", variant: .ghost, size: .sm, leadingIcon: TIcon.messageCircle) { openComments() }
    }
  }
) {
  TTruncate(post.body, lines: 3)
  TImage(src: post.photo, alt: post.photoAlt, ratio: 16.0 / 9.0)
}`,
            kotlin: `TCard(
  leading = { TAvatar(name = author.name, size = TAvatarSize.Sm, src = author.face, decorative = true) },
  title = author.name,
  description = author.bio,
  trailing = { TMenu(label = "글 더 보기", items = more, onSelect = { onMore(it) },
    trigger = { toggle -> TIconButton(label = "글 더 보기", icon = TIcons.Ellipsis, size = TIconButtonSize.Sm, onPress = toggle) }) },
  footer = {
    Row(verticalAlignment = Alignment.CenterVertically) {
      TRelativeTime(date = post.createdAt)
      Spacer(Modifier.weight(1f))
      TIconButton(label = "좋아요", icon = TIcons.Heart, size = TIconButtonSize.Sm, pressed = liked, onPressedChange = { liked = it },
        fillWhenPressed = true, pop = true, modifier = Modifier.semantics { stateDescription = compact(likes) })
      Text(text = compact(likes), modifier = Modifier.clearAndSetSemantics { })
      TButton(text = "댓글 \${post.comments}", variant = TButtonVariant.Ghost, size = TButtonSize.Sm, leadingIcon = TIcons.MessageCircle, onPress = { openComments() })
    }
  },
) {
  TTruncate(text = post.body, lines = 3)
  TImage(src = post.photo, alt = post.photoAlt, ratio = 16f / 9f)
}`,
          }}
        >
          <PostCardDemo />
        </Example>

        <Example
          align="stretch"
          title="글 카드"
          description="카드 전체가 글로 가는 링크(href)입니다. 위 그림은 media 칸에 가장자리까지 채우고, 아래 칸에 작성자와 쓴 때를 둡니다. 그림은 제목이 설명하므로 대체 글을 비웁니다."
          code={{
            web: `<Card
  href={\`/posts/\${post.id}\`}
  media={<Image src={post.cover} alt="" ratio="16/9" radius="none" />}
  title={post.title}
  description={post.summary}
  footer={<>{post.author.name} <span aria-hidden>·</span> <RelativeTime date={post.createdAt} serverNow={serverNow} /></>}
/>`,
            swift: `TCard(
  media: { TImage(src: post.cover, alt: "", ratio: 16.0 / 9.0, radius: .none) },
  title: post.title,
  description: post.summary,
  footer: { HStack { Text(post.author.name); Text("·").accessibilityHidden(true); TRelativeTime(date: post.createdAt) } }
) { open(post) }`,
            kotlin: `TCard(
  media = { TImage(src = post.cover, alt = "", ratio = 16f / 9f, radius = TImageRadius.None) },
  title = post.title,
  description = post.summary,
  footer = { Row { Text(post.author.name); Text(text = " · ", modifier = Modifier.clearAndSetSemantics { }); TRelativeTime(date = post.createdAt) } },
  onPress = { open(post) },
)`,
          }}
        >
          <ArticleCards />
        </Example>

        <Example
          align="stretch"
          title="분류 아이콘 격자"
          description="칸 하나가 눌리는 카드(filled · padding sm)이고, 안에 아이콘과 이름을 세로로 둡니다. 읽어 주는 이름은 칸 안의 글자(「음식」)입니다. 휴대폰에서도 네 칸씩 둡니다."
          code={{
            web: `<div className="grid grid-cols-4 gap-2">
  {categories.map((c) => (
    <Card key={c.id} variant="filled" padding="sm" onPress={() => open(c)}>
      <span className="flex flex-col items-center gap-2">
        <Icon icon={c.icon} size="lg" className="text-accent-strong" />
        <span className="text-label">{c.label}</span>
      </span>
    </Card>
  ))}
</div>`,
            swift: `// snippet: partial
@Environment(\\.tenseigo) private var ts

LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: 4), spacing: 8) {
  ForEach(categories) { c in
    TCard(variant: .filled, padding: .sm) { open(c) } content: {
      VStack(spacing: 8) {
        c.icon.font(.system(size: 24)).foregroundStyle(ts.colors.accentStrong)
        Text(c.label).tenseigoText(ts.type.label)
      }
      .frame(maxWidth: .infinity)
    }
  }
}`,
            kotlin: `LazyVerticalGrid(columns = GridCells.Fixed(4), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
  items(categories, key = { it.id }) { c ->
    TCard(variant = TCardVariant.Filled, padding = CardPadding.Sm, onPress = { open(c) }) {
      Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
        TIcon(icon = c.icon, size = TIconSize.Lg, color = Tenseigo.colors.accentStrong)
        Text(text = c.label, style = Tenseigo.type.label)
      }
    }
  }
}`,
          }}
        >
          <CategoryGrid />
        </Example>

        <Example
          align="stretch"
          title="주문 내역 카드"
          description="나뉜 머리 줄(divided)에 주문 날짜 · 주문 번호 · 상태(Tag)를 두고, 안에는 상품 줄(List plain), 아래 칸에 합계와 「배송 조회」 · 「주문 상세」를 둡니다. 금액은 formatMoney 의 display: 'suffix' 로 「12,900원」처럼 씁니다."
          code={{
            web: `<Card divided titleAs="h3" title="11월 26일 주문" description={order.number}
  trailing={<Tag size="sm" tone="accent">배송 중</Tag>}
  footer={<>
    합계 <b>{formatMoney(order.total, { locale: 'ko-KR', currency: 'KRW', display: 'suffix' })}</b>
    <Button size="sm" variant="secondary" onClick={track}>배송 조회</Button>
    <Button size="sm" variant="ghost" onClick={openDetail}>주문 상세</Button>
  </>}>
  <List variant="plain">
    {order.items.map((o) => (
      <ListItem key={o.id} leading={<span className="block w-14"><Image src={o.photo} alt="" ratio="1/1" /></span>}
        title={o.name} description={\`\${o.qty}개 · \${formatMoney(o.price, { locale: 'ko-KR', currency: 'KRW', display: 'suffix' })}\`} />
    ))}
  </List>
</Card>`,
            swift: `// snippet: partial
TCard(divided: true, title: "11월 26일 주문", description: order.number,
  trailing: { TTag("배송 중", tone: .accent, size: .sm) },
  footer: {
    HStack {
      Text("합계 ") + Text(order.total, format: .currency(code: "KRW").locale(Locale(identifier: "ko_KR"))).bold()
      Spacer()
      TButton("배송 조회", variant: .secondary, size: .sm) { track() }
      TButton("주문 상세", variant: .ghost, size: .sm) { openDetail() }
    }
  }) {
  TList(variant: .plain) {
    ForEach(order.items) { o in
      TListItem(o.name, description: "\\(o.qty)개 · \\(o.price.formatted(.currency(code: "KRW")))",
        leading: { TImage(src: o.photo, alt: "", ratio: 1).frame(width: 56) })
    }
  }
}`,
            kotlin: `TCard(divided = true, title = "11월 26일 주문", description = order.number,
  trailing = { TTag(text = "배송 중", tone = TTagTone.Accent, size = TTagSize.Sm) },
  footer = {
    Row(verticalAlignment = Alignment.CenterVertically) {
      Text(text = "합계 \${won(order.total)}", fontWeight = FontWeight.Bold)
      Spacer(Modifier.weight(1f))
      TButton(text = "배송 조회", variant = TButtonVariant.Secondary, size = TButtonSize.Sm, onPress = { track() })
      TButton(text = "주문 상세", variant = TButtonVariant.Ghost, size = TButtonSize.Sm, onPress = { openDetail() })
    }
  }) {
  TList(variant = TListVariant.Plain) {
    order.items.forEach { o ->
      TListItem(title = o.name, description = "\${o.qty}개 · \${won(o.price)}",
        leading = { TImage(src = o.photo, alt = "", ratio = 1f, modifier = Modifier.width(56.dp)) })
    }
  }
}`,
          }}
        >
          <OrderCard />
        </Example>

        <Example
          align="stretch"
          title="링크 미리보기"
          description="글이나 대화 속 주소를 카드로 보입니다. 카드 전체가 링크(href)이고, 바깥 주소라 새 창(target='_blank')으로 엽니다 — rel 에는 noopener noreferrer 가 늘 붙고, 「새 창」을 함께 읽어 줍니다. 사용자가 넣은 주소는 safeHref 로 걸러 http · https · mailto 만 링크로 엽니다(javascript: 같은 주소는 링크가 되지 않음). media 에 그 주소의 대표 그림, 아래 칸에 도메인을 둡니다. 그림은 제목이 설명하므로 대체 글을 비웁니다."
          code={{
            web: `import { safeHref } from '@tenseigo/ui/lib/url';

<Card href={safeHref(link.url) ?? undefined} target="_blank" padding="sm"
  media={<Image src={link.image} alt="" ratio="40/21" radius="none" />}
  title={link.title}
  description={link.description}
  footer={<><Icon icon={Link2} size={16} />{link.domain}</>} />`,
            swift: `TCard(padding: .sm,
  media: { TImage(src: link.image, alt: "", ratio: 40.0 / 21.0, radius: .none) },
  title: link.title,
  description: link.description,
  footer: { Label(link.domain, systemImage: "link") }
) { openURL(link.url) }`,
            kotlin: `TCard(padding = CardPadding.Sm,
  media = { TImage(src = link.image, alt = "", ratio = 40f / 21f, radius = TImageRadius.None) },
  title = link.title,
  description = link.description,
  footer = { Row { TIcon(icon = TIcons.Link2, size = 16); Text(link.domain) } },
  onPress = { uriHandler.openUri(link.url) },
)`,
          }}
        >
          <LinkPreview />
        </Example>

        <Example
          align="stretch"
          title="지도 위치 카드"
          description="장소 이름과 주소 아래에 「주소 복사」(CopyButton)와 「길 찾기」(지도 사이트로 가는 새 창 링크)를 둡니다. 지도 그림이 필요하면 지도 업체의 정적 지도 그림을 media 칸에 넣습니다. 안에 버튼이 있어 카드 자체는 눌리지 않습니다."
          code={{
            web: `<Card leading={<Icon icon={MapPin} className="text-accent-strong" />} title={place.name} description={place.address}>
  <CopyButton appearance="button" text={place.address} label="주소 복사" />
  <Link href={\`https://map.kakao.com/link/search/\${encodeURIComponent(place.query)}\`} variant="standalone" external>길 찾기</Link>
</Card>`,
            swift: `TCard(leading: { TIcon.mapPin.foregroundStyle(ts.colors.accentStrong) }, title: place.name, description: place.address) {
  HStack(spacing: 12) {
    TCopyButton(text: place.address, label: "주소 복사", appearance: .button)
    TLink("길 찾기", href: place.mapURL, variant: .standalone, external: true)   // 지도 앱이 있으면 앱으로 열린다
  }
}`,
            kotlin: `TCard(leading = { TIcon(icon = TIcons.MapPin, color = Tenseigo.colors.accentStrong) }, title = place.name, description = place.address) {
  Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
    TCopyButton(text = place.address, label = "주소 복사", appearance = TCopyButtonAppearance.Button)
    TLink(text = "길 찾기", href = place.mapUrl, variant = TLinkVariant.Standalone, external = true)   // 지도 앱이 있으면 앱으로 열린다
  }
}`,
          }}
        >
          <MapCard />
        </Example>

        <Example
          align="stretch"
          title="날짜 블록 카드"
          description="앞 칸(leading)에 월과 일을 크게 둔 일정 카드입니다. 보이는 「12월」 「6」은 읽지 않고 「12월 6일」 한 덩어리로 읽어 줍니다. 요일은 사전(weekdays)에서 꺼내고, 날짜는 시각 없이 「2026-12-06」 글자로 받아 시간대에 따라 하루가 밀리지 않습니다."
          code={{
            web: `const t = useUiText();
const [, m, d] = event.day.split('-').map(Number);

<Card padding="sm" onPress={() => open(event)} title={event.title}
  description={\`\${t.weekdays[weekdayOf(event.day)]}요일 \${event.where}\`}
  leading={
    <span className="flex size-12 flex-col items-center justify-center rounded-md bg-accent-soft text-accent-strong">
      <span aria-hidden className="text-caption">{m}월</span>
      <span aria-hidden className="text-headline tabular-nums">{d}</span>
      <span className="sr-only">{m}월 {d}일</span>
    </span>
  } />`,
            swift: `@Environment(\\.tenseigo) private var ts

TCard(padding: .sm,
  leading: {
    VStack(spacing: 0) {
      Text(event.date, format: .dateTime.month(.defaultDigits)).tenseigoText(ts.type.caption)
      Text(event.date, format: .dateTime.day()).tenseigoText(ts.type.headline).monospacedDigit()
    }
    .frame(width: 48, height: 48)
    .background(ts.colors.accentSoft, in: RoundedRectangle(cornerRadius: TenseigoRadius.md))
    .foregroundStyle(ts.colors.accentStrong)
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(Text(event.date, format: .dateTime.month().day()))
  },
  title: event.title,
  description: event.where
) { open(event) }`,
            kotlin: `TCard(padding = CardPadding.Sm,
  leading = {
    Column(
      Modifier.size(48.dp).background(Tenseigo.colors.accentSoft, RoundedCornerShape(TenseigoRadius.md))
        .clearAndSetSemantics { contentDescription = "\${event.month}월 \${event.day}일" },
      horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center,
    ) {
      Text(text = "\${event.month}월", style = Tenseigo.type.caption, color = Tenseigo.colors.accentStrong)
      Text(text = "\${event.day}", style = Tenseigo.type.headline, color = Tenseigo.colors.accentStrong)
    }
  },
  title = event.title,
  description = event.where,
  onPress = { open(event) },
)`,
          }}
        >
          <DateCards />
        </Example>
        <Example
          align="stretch"
          title="상품 카드"
          description="카드 전체가 상세로 가는 링크(href)이고, 그림은 Image 1:1, 값은 Price size=&quot;sm&quot; 입니다. 찜 버튼은 링크 안에 넣지 않고 카드 밖 형제로 두어 그림 오른쪽 위에 겹칩니다 — 버튼 이름에 상품 이름을 넣어 여러 장 사이에서 구별되게 합니다."
          code={{
            web: `<div className="relative">
  <Card href={\`/shop/\${p.id}\`} padding="sm" media={<Image src={p.image} alt="" ratio="1/1" />} title={p.name}>
    <Price size="sm" amount={p.price} original={p.original} />
  </Card>
  <IconButton label={\`\${p.name} 찜하기\`} icon={Heart} size="sm" variant="tonal" fillWhenPressed pop
    pressed={wished} onPressedChange={setWished} className="absolute top-2 right-2" />
</div>`,
            swift: `ZStack(alignment: .topTrailing) {
  TCard(padding: .sm, media: { TImage(src: p.image, alt: "", ratio: 1) }, title: p.name) { open(p) } content: {
    TPrice(amount: p.price, original: p.original, size: .sm)
  }
  TIconButton("\\(p.name) 찜하기", icon: .heart, variant: .tonal, size: .sm, pressed: $wished, fillWhenPressed: true, pop: true)
    .padding(TenseigoSpace.s2)
}`,
            kotlin: `Box {
  TCard(padding = CardPadding.Sm, media = { TImage(src = p.image, alt = "", ratio = 1f) }, title = p.name, onPress = { open(p) }) {
    TPrice(amount = p.price, original = p.original, size = TPriceSize.Sm)
  }
  TIconButton(label = "\${p.name} 찜하기", icon = TIcons.Heart, size = TIconButtonSize.Sm, variant = TIconButtonVariant.Tonal,
    pressed = wished, onPressedChange = { wished = it }, fillWhenPressed = true, pop = true,
    modifier = Modifier.align(Alignment.TopEnd).padding(TenseigoSpace.s2))
}`,
          }}
        >
          <ProductCards />
        </Example>
        <Example
          align="stretch"
          title="그림 카드 격자 — 칸 최소 폭으로"
          description="media 칸은 카드 폭을 채우고 Image 는 ratio 로 높이를 정하므로, 카드 폭이 곧 그림 크기입니다. 화면 너비별 열 개수(md:grid-cols-3 처럼)로 짜면 넓은 화면에서 그림이 지나치게 커집니다. 칸 최소 폭을 정하고 auto-fill 로 채우면 화면이 넓을수록 크기는 그대로 두고 열만 늘어납니다. 칸 최소 폭은 쓰는 앱이 그림에 맞게 정합니다(아래는 180 — 간격 단위 4 의 45칸이라 `calc(var(--spacing)*45)` 로 씁니다). 칸은 목록(ul · li)으로 둡니다."
          code={{
            web: `<ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,calc(var(--spacing)*45)),1fr))] gap-4">
  {items.map((p) => (
    <li key={p.id} className="min-w-0">
      <Card href={\`/shop/\${p.id}\`} padding="sm" media={<Image src={p.image} alt="" ratio="1/1" />} title={p.name} />
    </li>
  ))}
</ul>`,
            swift: `LazyVGrid(columns: [GridItem(.adaptive(minimum: 180), spacing: TenseigoSpace.s4)], spacing: TenseigoSpace.s4) {
  ForEach(items) { p in
    TCard(padding: .sm, media: { TImage(src: p.image, alt: "", ratio: 1) }, title: p.name) { open(p) }
  }
}`,
            kotlin: `LazyVerticalGrid(
  columns = GridCells.Adaptive(minSize = 180.dp),
  horizontalArrangement = Arrangement.spacedBy(TenseigoSpace.s4),
  verticalArrangement = Arrangement.spacedBy(TenseigoSpace.s4),
) {
  items(items, key = { it.id }) { p ->
    TCard(padding = CardPadding.Sm, media = { TImage(src = p.image, alt = "", ratio = 1f) }, title = p.name, onPress = { open(p) })
  }
}`,
          }}
        >
          <PhotoCardGrid />
        </Example>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/data-display/Card.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
