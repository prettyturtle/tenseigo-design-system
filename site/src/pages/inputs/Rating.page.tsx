import { Rating } from '@tenseigo/ui/inputs/Rating';
import { BarList } from '@tenseigo/ui/backoffice/BarList';
import { Avatar } from '@tenseigo/ui/data-display/Avatar';
import { RelativeTime } from '@tenseigo/ui/data-display/RelativeTime';
import { Truncate } from '@tenseigo/ui/data-display/Truncate';
import { Chip } from '@tenseigo/ui/inputs/Chip';
import { formatNumber } from '@tenseigo/ui/lib/format';
import { ThumbsUp } from 'lucide-react';
import contract from '@tenseigo/ui/inputs/Rating.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit';

export const meta: PageMeta = {
  title: 'Rating',
  category: 'inputs',
  order: 24,
  description: '별점 — 1 ~ 5 개 중 고르거나(라디오 묶음), 평균 평가처럼 보여 주기만(반 별까지) 합니다.',
  status: 'beta',
};

function ReviewDemo() {
  const [stars, setStars] = useState(0);
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-2">
      <Rating label="장면 평가" value={stars} onValueChange={setStars} />
      <p className="w-full text-center text-label text-text-muted">{stars ? `${stars}점을 줬어요` : '이 장면은 어땠나요?'}</p>
    </div>
  );
}

const DIST = [
  { label: '5점', value: 214 },
  { label: '4점', value: 61 },
  { label: '3점', value: 12 },
  { label: '2점', value: 4 },
  { label: '1점', value: 3 },
];
const REVIEW_TOTAL = DIST.reduce((a, b) => a + b.value, 0);
const REVIEW_AVG = DIST.reduce((a, b, i) => a + b.value * (5 - i), 0) / REVIEW_TOTAL;

/** #22 리뷰 요약 — 평균(읽기 전용 Rating, 반 별) + 점수별 분포(BarList) */
function ReviewSummaryDemo() {
  return (
    <div className="grid w-full max-w-lg items-center gap-6 sm:grid-cols-[auto_1fr]">
      <div className="flex flex-col items-center gap-1">
        <span className="text-display font-bold tabular-nums">{formatNumber(REVIEW_AVG, { locale: 'ko-KR', maximumFractionDigits: 1 })}</span>
        <Rating label="평균 별점" readOnly value={REVIEW_AVG} size="sm" />
        <span className="text-caption text-text-muted">리뷰 {formatNumber(REVIEW_TOTAL, { locale: 'ko-KR' })}개</span>
      </div>
      <BarList label="점수별 리뷰 수" items={DIST} sort={false} showRank={false} format={(n) => `${n}개`} />
    </div>
  );
}

/** #22 리뷰 한 건 — 작성자 줄(Avatar · 이름 · RelativeTime) + 읽기 전용 Rating + 접는 본문(Truncate) + 「도움돼요」(Chip 토글 + 수) */
function ReviewItemDemo() {
  const [helpful, setHelpful] = useState(false);
  return (
    <article className="flex w-full max-w-lg flex-col gap-2">
      <div className="flex items-center gap-2">
        <Avatar name="하루" size="sm" decorative />
        <span className="text-label font-semibold">하루</span>
        <RelativeTime date="2026-11-20T09:30:00+09:00" className="text-caption text-text-muted" />
      </div>
      <Rating label="이 리뷰의 별점" readOnly value={4} size="sm" />
      <Truncate lines={2}>
        편의점에서 쓰는 말이 바로 나와서 좋았어요. 「温めますか」를 처음 들었을 때 당황했는데, 장면으로 몇 번 연습하니까 이제는 자연스럽게 대답해요. 다만 말이 빠른 장면은 속도를 조금 늦출 수 있으면 좋겠어요.
      </Truncate>
      <Chip size="sm" icon={ThumbsUp} selected={helpful} onSelectedChange={setHelpful} count={12 + (helpful ? 1 : 0)} className="self-start">
        도움돼요
      </Chip>
    </article>
  );
}

export default function RatingPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Rating } from '@tenseigo/ui/inputs/Rating';" />
      <Section title="예제">
        <Example
          title="고르기"
          code={{
            web: `const [stars, setStars] = useState(0);
<Rating label="장면 평가" value={stars} onValueChange={setStars} />`,
            swift: `@State private var stars = 0

TRating("장면 평가", value: $stars)`,
            kotlin: `var stars by remember { mutableIntStateOf(0) }

TRating(label = "장면 평가", value = stars, onValueChange = { stars = it })`,
          }}
        >
          <ReviewDemo />
        </Example>
        <Example
          title="보여 주기 (읽기 전용)"
          description="소수는 가까운 0.5 로 맞춰 반 별까지 그립니다. 읽기 프로그램은 그림 하나로 읽습니다."
          code={{
            web: `<Rating label="평균 평가" value={4.3} readOnly size="sm" />`,
            swift: `TRating("평균 평가", value: 4.3, readOnly: true, size: .sm)`,
            kotlin: `TRating(label = "평균 평가", value = 4.3f, readOnly = true, size = RatingSize.Sm)`,
          }}
        >
          <div className="flex items-center gap-2">
            <Rating label="평균 평가" value={4.3} readOnly size="sm" />
            <span className="text-caption text-text-muted tabular-nums">4.3</span>
          </div>
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={3}>
          <Variant label="md (기본)">
            <Rating label="평가" defaultValue={3} />
          </Variant>
          <Variant label="sm" note="누름 칸은 그대로 44">
            <Rating label="평가" defaultValue={3} size="sm" />
          </Variant>
          <Variant label="readOnly · 반 별">
            <Rating label="평균 평가" value={3.5} readOnly />
          </Variant>
          <Variant label="readOnly sm">
            <Rating label="평균 평가" value={2.5} readOnly size="sm" />
          </Variant>
          <Variant label="disabled">
            <Rating label="평가" defaultValue={4} disabled />
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="만들어 쓰는 예" description="공유 부품만 조합한 화면 조각입니다.">
        <Example
          title="리뷰 요약"
          description="평균은 읽기 전용 Rating(반 별까지)과 큰 숫자, 점수별 분포는 BarList 로 둡니다. 막대는 순위가 아니라 5점부터 차례대로라 sort · showRank 를 끕니다."
          code={{
            web: `<span className="text-display">{formatNumber(avg, { locale, maximumFractionDigits: 1 })}</span>
<Rating label="평균 별점" readOnly value={avg} size="sm" />
<BarList label="점수별 리뷰 수" items={dist} sort={false} showRank={false} format={(n) => \`\${n}개\`} />`,
            swift: `Text(avg, format: .number.precision(.fractionLength(0...1))).tenseigoText(ts.type.display)
TRating("평균 별점", value: .constant(avg), readOnly: true, size: .sm)
TBarList("점수별 리뷰 수", items: dist, sort: false, showRank: false) { "\\($0)개" }`,
            kotlin: `Text(formatNumber(avg, maximumFractionDigits = 1), style = Tenseigo.type.display)
TRating(label = "평균 별점", value = avg, readOnly = true, size = RatingSize.Sm)
TBarList(label = "점수별 리뷰 수", items = dist, sort = false, showRank = false, format = { "\${it}개" })`,
          }}
        >
          <ReviewSummaryDemo />
        </Example>
        <Example
          title="리뷰 한 건"
          description="작성자 줄(Avatar · 이름 · RelativeTime), 별점, 두 줄로 접은 본문(Truncate — 「더 보기」), 「도움돼요」는 수가 붙은 Chip 토글입니다. 사진 줄이 있으면 Image 를 본문 아래에 둡니다."
          code={{
            web: `<Avatar name={author} size="sm" decorative /> <span>{author}</span> <RelativeTime date={review.createdAt} />
<Rating label="이 리뷰의 별점" readOnly value={review.score} size="sm" />
<Truncate lines={2}>{review.body}</Truncate>
<Chip size="sm" icon={ThumbsUp} selected={helpful} onSelectedChange={setHelpful} count={review.helpful}>도움돼요</Chip>`,
            swift: `HStack { TAvatar(author, size: .sm, decorative: true); Text(author).bold(); TRelativeTime(review.createdAt) }
TRating("이 리뷰의 별점", value: .constant(review.score), readOnly: true, size: .sm)
TTruncate(lines: 2) { Text(review.body) }
TChip("도움돼요", icon: .thumbsUp, size: .sm, selected: $helpful, count: review.helpful)`,
            kotlin: `Row { TAvatar(name = author, size = AvatarSize.Sm, decorative = true); Text(author); TRelativeTime(review.createdAt) }
TRating(label = "이 리뷰의 별점", value = review.score, readOnly = true, size = RatingSize.Sm)
TTruncate(lines = 2) { Text(review.body) }
TChip("도움돼요", icon = TIcons.ThumbsUp, size = ChipSize.Sm, selected = helpful, onSelectedChange = { helpful = it }, count = review.helpful)`,
          }}
        >
          <ReviewItemDemo />
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>
      <Section title="접근성 · 키보드">
        <A11yNotes
          items={[
            '라디오 묶음입니다. Tab 은 고른 별 하나(안 골랐으면 첫 별)로 들어오고, → ↑ 하나 올림 · ← ↓ 하나 내림, Home · End 1점 · 만점. 옮기면 바로 골라집니다.',
            '별마다 "3점" 으로 읽고, 읽기 전용은 "평균 평가 — 5점 만점에 3.5점" 처럼 그림 하나로 읽습니다.',
            '색만으로 나누지 않습니다 — 빈 별은 선, 채운 별은 면입니다.',
          ]}
        />
      </Section>
      <Section title="플랫폼 계약">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
