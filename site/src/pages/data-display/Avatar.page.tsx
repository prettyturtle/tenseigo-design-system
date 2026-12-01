import { Button } from '@tenseigo/ui/actions/Button';
import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { Link } from '@tenseigo/ui/actions/Link';
import { Avatar } from '@tenseigo/ui/data-display/Avatar';
import contract from '@tenseigo/ui/data-display/Avatar.contract.json';
import { Tag } from '@tenseigo/ui/data-display/Tag';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { copyText } from '@tenseigo/ui/lib/clipboard';
import { formatNumber } from '@tenseigo/ui/lib/format';
import { Menu } from '@tenseigo/ui/overlays/Menu';
import { Check, Ellipsis, Flag, Link2, UserPlus } from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { CharacterFace } from './CharacterFace.tsx';
import { DemoAgo } from './DemoAgo.tsx';

export const meta: PageMeta = {
  title: 'Avatar',
  category: 'data-display',
  order: 1,
  description: '인물 얼굴. 캐릭터 그림 칸을 받고, 없거나 못 불러오면 이름의 머리글자(한자·가나·한글은 한 글자, 로마자는 두 글자)를 보입니다.',
  status: 'stable',
};

// 문서 안 예시 링크 — 다른 화면으로 가는 대신 알림만 띄운다
const goProfile = (e: MouseEvent) => {
  e.preventDefault();
  toast('다이치 선배 프로필로', { id: 'avatar' });
};

/** 작성자 줄 — 얼굴 · 이름(프로필 링크) · 쓴 때 */
function AuthorLine() {
  return (
    <span className="flex min-w-0 items-center gap-2 text-caption text-text-muted">
      <Avatar name="다이치 선배" size="sm" image={<CharacterFace />} decorative />
      <Link href="/profile/daichi" variant="subtle" onClick={goProfile} className="font-semibold text-text">
        다이치 선배
      </Link>
      <span aria-hidden>·</span>
      <DemoAgo ms={12 * 60_000} />
    </span>
  );
}

const short = (n: number) => formatNumber(n, { locale: 'ko-KR', notation: 'compact' });

/** 프로필 머리 — 큰 얼굴 · 이름 · 소개 · 수 · 팔로우 */
function ProfileHeader() {
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(false);
  const followers = 12_480 + (following ? 1 : 0);
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex items-center gap-4">
        <Avatar name="다이치 선배" size="xl" image={<CharacterFace />} decorative />
        <div className="min-w-0 flex-1">
          <h3 className="text-title">다이치 선배</h3>
          <p className="mt-1 text-body text-text-muted">배구부 2학년. 3과부터 함께해요.</p>
          <p className="mt-2 text-label text-text-muted tabular-nums">
            글 <b className="text-text">24</b> · 팔로워 <b className="text-text">{short(followers)}</b> · 팔로잉 <b className="text-text">180</b>
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <Button
          block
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
        <Menu
          label="프로필 더 보기"
          items={[
            { value: 'link', label: '프로필 링크 복사', icon: Link2 },
            { value: 'report', label: '신고', icon: Flag, danger: true },
          ]}
          onSelect={async (v) => {
            if (v !== 'link') return toast('신고 화면으로', { id: 'avatar' });
            const ok = await copyText('https://tenseigo.app/profile/daichi');
            toast(ok ? '프로필 링크를 복사했어요' : '복사하지 못했어요. 다시 시도해 주세요', { id: 'avatar' });
          }}
          trigger={(p) => <IconButton {...p} label="프로필 더 보기" icon={Ellipsis} variant="outline" />}
        />
      </div>
    </div>
  );
}

/** 글 머리 — 분류 · 제목 · 요약 · 작성자 줄 · 읽는 시간 */
function ArticleHeader() {
  return (
    <header className="flex w-full max-w-xl flex-col items-start gap-3">
      <Tag tone="accent" size="sm">
        공부 방법
      </Tag>
      <h3 className="text-title">존댓말은 언제부터 쓸까요</h3>
      <p className="text-body text-text-muted">선배에게 처음 인사할 때 쓰는 말과 친구끼리 쓰는 말을 나눠 봐요.</p>
      <span className="flex flex-wrap items-center gap-2 text-caption text-text-muted">
        <AuthorLine />
        <span aria-hidden>·</span>
        <span>읽는 데 4분</span>
      </span>
    </header>
  );
}

export default function AvatarPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Avatar } from '@tenseigo/ui/data-display/Avatar';" />

      <Section title="예제">
        <Example
          title="그림 칸과 머리글자"
          description="image 칸에 캐릭터 얼굴(앱에서는 3D 얼굴)을 넣고, 없으면 name 에서 머리글자를 뽑습니다. src 를 못 불러와도 머리글자로 돌아갑니다."
          code={{
            web: `<Avatar name="다이치 선배" image={<CharacterFace />} />
<Avatar name="大地" />
<Avatar name="사쿠라" />
<Avatar name="Mina Kim" tone="neutral" />
<Avatar name="깨진 그림" src="data:," />`,
            swift: `TAvatar(name: "다이치 선배", image: { CharacterFace() })
TAvatar(name: "大地")
TAvatar(name: "사쿠라")
TAvatar(name: "Mina Kim", tone: .neutral)
TAvatar(name: "깨진 그림", src: "data:,")`,
            kotlin: `TAvatar(name = "다이치 선배", image = { CharacterFace() })
TAvatar(name = "大地")
TAvatar(name = "사쿠라")
TAvatar(name = "Mina Kim", tone = TAvatarTone.Neutral)
TAvatar(name = "깨진 그림", src = "data:,")`,
          }}
        >
          <Avatar name="다이치 선배" image={<CharacterFace />} />
          <Avatar name="大地" />
          <Avatar name="사쿠라" />
          <Avatar name="Mina Kim" tone="neutral" />
          <Avatar name="깨진 그림" src="data:," />
        </Example>
        <Example
          align="start"
          title="이름 옆에 둘 때 — decorative"
          description="이름이 글자로 바로 옆에 있으면 같은 이름을 두 번 읽지 않도록 decorative 로 숨깁니다."
          code={{
            web: `<Avatar name="다이치" size="sm" decorative /> 다이치 선배 · 배구부 2학년`,
            swift: `HStack {
  TAvatar(name: "다이치", size: .sm, decorative: true)
  Text("다이치 선배 · 배구부 2학년")
}`,
            kotlin: `Row(verticalAlignment = Alignment.CenterVertically) {
  TAvatar(name = "다이치", size = TAvatarSize.Sm, decorative = true)
  Text("다이치 선배 · 배구부 2학년")
}`,
          }}
        >
          <span className="flex items-center gap-2 text-[15px]">
            <Avatar name="大" size="sm" decorative />
            <b>다이치 선배</b> <span className="text-text-muted">· 배구부 2학년</span>
          </span>
        </Example>
      </Section>

      <Section title="변형과 상태" description="크기 28 · 44 · 64 · 96. 머리글자 크기는 원에 맞춘 비율이라 원 밖으로 넘치지 않습니다.">
        <VariantGrid columns={4}>
          {(['sm', 'md', 'lg', 'xl'] as const).map((s) => (
            <Variant key={s} label={s} note={`avatar.size.${s}`}>
              <Avatar name="桜" size={s} />
              <Avatar name="桜" size={s} image={<CharacterFace hair="fill-accent-strong" />} />
            </Variant>
          ))}
          <Variant label="tone=accent" note="accentSoft · accentStrong (계절)">
            <Avatar name="春" />
          </Variant>
          <Variant label="tone=neutral" note="surface2 · text">
            <Avatar name="Yuki" tone="neutral" />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="만들어 쓰는 예" description="새 부품 없이 Avatar 에 Link · RelativeTime · Button · Menu · Tag 를 조합합니다. 이름이 글자로 옆에 있으니 Avatar 는 모두 decorative 입니다.">
        <Example
          align="start"
          title="작성자 줄"
          description="얼굴 · 이름 · 쓴 때를 한 줄에 둡니다. 이름은 프로필로 가는 링크(subtle)이고, 쓴 때는 RelativeTime 이라 마우스를 올리면 정확한 날짜와 시각이 보입니다."
          code={{
            web: `<span className="flex items-center gap-2 text-caption text-text-muted">
  <Avatar name={author.name} size="sm" src={author.face} decorative />
  <Link href={author.profileUrl} variant="subtle" className="font-semibold text-text">{author.name}</Link>
  <span aria-hidden>·</span>
  <RelativeTime date={post.createdAt} serverNow={serverNow} />
</span>`,
            swift: `HStack(spacing: 8) {
  TAvatar(name: author.name, size: .sm, src: author.face, decorative: true)
  TLink(author.name, variant: .subtle) { openProfile(author) }.fontWeight(.semibold)
  Text("·").accessibilityHidden(true)
  TRelativeTime(date: post.createdAt)
}
.tenseigoText(ts.type.caption)`,
            kotlin: `Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
  TAvatar(name = author.name, size = TAvatarSize.Sm, src = author.face, decorative = true)
  TLink(text = author.name, variant = TLinkVariant.Subtle, style = Tenseigo.type.caption.copy(fontWeight = FontWeight.SemiBold), onPress = { openProfile(author) })
  Text(text = "·", modifier = Modifier.clearAndSetSemantics { })
  TRelativeTime(date = post.createdAt)
}`,
          }}
        >
          <AuthorLine />
        </Example>

        <Example
          align="start"
          title="프로필 머리"
          description="큰 얼굴(xl) 옆에 이름 · 소개 · 수를 두고, 아래에 팔로우와 「프로필 더 보기」를 둡니다. 큰 수는 formatNumber 의 notation: 'compact' 로 줄여 씁니다(12,480 → 1.2만). 팔로우는 Button 페이지의 팔로우 버튼과 같습니다."
          code={{
            web: `<div className="flex items-center gap-4">
  <Avatar name={user.name} size="xl" src={user.face} decorative />
  <div className="min-w-0 flex-1">
    <h2 className="text-title">{user.name}</h2>
    <p className="text-body text-text-muted">{user.bio}</p>
    <p className="text-label text-text-muted">글 <b>24</b> · 팔로워 <b>{formatNumber(user.followers, { locale, notation: 'compact' })}</b> · 팔로잉 <b>180</b></p>
  </div>
</div>
<div className="flex gap-2">
  <Button block variant={following ? 'secondary' : 'primary'} aria-pressed={following} loading={loading}
    leadingIcon={following ? Check : UserPlus} onClick={toggleFollow}>{following ? '팔로잉' : '팔로우'}</Button>
  <Menu label="프로필 더 보기" items={more} onSelect={onMore}
    trigger={(p) => <IconButton {...p} label="프로필 더 보기" icon={Ellipsis} variant="outline" />} />
</div>`,
            swift: `VStack(alignment: .leading, spacing: 16) {
  HStack(spacing: 16) {
    TAvatar(name: user.name, size: .xl, src: user.face, decorative: true)
    VStack(alignment: .leading, spacing: 4) {
      Text(user.name).tenseigoText(ts.type.title).accessibilityAddTraits(.isHeader)
      Text(user.bio).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted)
      Text("글 **24** · 팔로워 **\\(user.followers.formatted(.number.notation(.compactName)))** · 팔로잉 **180**")
        .tenseigoText(ts.type.label).foregroundStyle(ts.colors.textMuted)
    }
  }
  HStack(spacing: 8) {
    TButton(following ? "팔로잉" : "팔로우", variant: following ? .secondary : .primary, loading: loading,
      leadingIcon: following ? TIcon.check : TIcon.userPlus, block: true) { toggleFollow() }
    TMenu(label: "프로필 더 보기", items: more, onSelect: { onMore($0) },
      trigger: { toggle in TIconButton("프로필 더 보기", icon: TIcon.ellipsis, variant: .outline) { toggle() } })
  }
}`,
            kotlin: `Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
  Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
    TAvatar(name = user.name, size = TAvatarSize.Xl, src = user.face, decorative = true)
    Column(Modifier.weight(1f)) {
      Text(text = user.name, style = Tenseigo.type.title, modifier = Modifier.semantics { heading() })
      Text(text = user.bio, style = Tenseigo.type.body, color = Tenseigo.colors.textMuted)
      Text(text = "글 24 · 팔로워 \${compact(user.followers)} · 팔로잉 180", style = Tenseigo.type.label, color = Tenseigo.colors.textMuted)
    }
  }
  Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
    TButton(text = if (following) "팔로잉" else "팔로우", variant = if (following) TButtonVariant.Secondary else TButtonVariant.Primary,
      loading = loading, leadingIcon = if (following) TIcons.Check else TIcons.UserPlus, block = true,
      modifier = Modifier.weight(1f).semantics { selected = following }, onPress = { toggleFollow() })
    TMenu(label = "프로필 더 보기", items = more, onSelect = { onMore(it) },
      trigger = { toggle -> TIconButton(label = "프로필 더 보기", icon = TIcons.Ellipsis, variant = TIconButtonVariant.Outline, onPress = toggle) })
  }
}`,
          }}
        >
          <ProfileHeader />
        </Example>

        <Example
          align="start"
          title="글 머리"
          description="긴 글 맨 위에 분류(Tag) · 제목 · 요약 · 작성자 줄 · 읽는 시간을 둡니다. 제목은 그 화면의 문서 구조에 맞는 제목 요소(h1 · h2)로 그립니다."
          code={{
            web: `<header className="flex flex-col items-start gap-3">
  <Tag tone="accent" size="sm">{post.category}</Tag>
  <h1 className="text-title">{post.title}</h1>
  <p className="text-body text-text-muted">{post.summary}</p>
  <span className="flex flex-wrap items-center gap-2 text-caption text-text-muted">
    <AuthorLine author={post.author} createdAt={post.createdAt} />
    <span aria-hidden>·</span>
    <span>읽는 데 {post.readMinutes}분</span>
  </span>
</header>`,
            swift: `VStack(alignment: .leading, spacing: 12) {
  TTag(post.category, tone: .accent, size: .sm)
  Text(post.title).tenseigoText(ts.type.title).accessibilityAddTraits(.isHeader)
  Text(post.summary).tenseigoText(ts.type.body).foregroundStyle(ts.colors.textMuted)
  HStack(spacing: 8) {
    AuthorLine(author: post.author, createdAt: post.createdAt)
    Text("·").accessibilityHidden(true)
    Text("읽는 데 \\(post.readMinutes)분")
  }
  .tenseigoText(ts.type.caption)
}`,
            kotlin: `Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
  TTag(text = post.category, tone = TTagTone.Accent, size = TTagSize.Sm)
  Text(text = post.title, style = Tenseigo.type.title, modifier = Modifier.semantics { heading() })
  Text(text = post.summary, style = Tenseigo.type.body, color = Tenseigo.colors.textMuted)
  FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
    AuthorLine(author = post.author, createdAt = post.createdAt)
    Text(text = "·", modifier = Modifier.clearAndSetSemantics { })
    Text(text = "읽는 데 \${post.readMinutes}분", style = Tenseigo.type.caption)
  }
}`,
          }}
        >
          <ArticleHeader />
        </Example>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/data-display/Avatar.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
