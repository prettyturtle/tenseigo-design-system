import { STATUS_LABEL, StatusBadge, type ContentStatus } from '@tenseigo/ui/backoffice/StatusBadge';
import { Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'StatusBadge',
  category: 'backoffice',
  order: 3,
  description: '상태 배지 — 기본 네 상태(초안 · 검수 중 · 배포됨 · 실패), 장면 버전의 단계 여덟 가지(초안 → 편집 중 → 원어민 검수 → 음성 제작 → 배포 대기 → 배포됨 · 이전 버전 · 폐기), 운영 화면의 상태(문의 · 신고 · 구독 · 환불). 같은 폭이라 상태가 바뀌어도 옆 글자와 표의 열이 움직이지 않습니다.',
  status: 'beta',
};

const props: PropRow[] = [
  {
    name: 'status',
    type: "ContentStatus — 'draft' | 'review' | 'published' | 'failed' | 'polishing' | 'native_review' | 'audio' | 'ready' | 'superseded' | 'discarded' | 'off' | OpsStatus",
    required: true,
    description: '기본 넷 + 장면 버전 단계(SCENE_STATUSES) + 비활성(비공개 등, label 로 이름을 바꿔 씀) + 운영 상태(OpsStatus: inquiry_* · report_* · sub_* · refund_*)',
  },
  { name: 'label', type: 'string', description: '기본 이름 대신 쓸 글자 (예: 검수 중 · 2)' },
  { name: 'fit', type: 'boolean', default: 'false', description: '글자 폭에 맞춘다. 기본은 네 상태 같은 폭' },
  { name: 'locale', type: "'ko' | 'ja'", default: "'ko'", description: '상태 이름의 화면 언어 (ja: 下書き · 編集中 · ネイティブレビュー …). 서버에서도 그리므로 문맥이 아니라 속성' },
];

const all: [ContentStatus, string, string][] = [
  ['draft', '초안', 'surface2 · textMuted'],
  ['review', '검수 중', 'warningSoft · warning'],
  ['published', '배포됨', 'successSoft · success'],
  ['failed', '실패', 'dangerSoft · danger'],
];

/** 운영 화면의 상태 — 묶음마다, 칠은 기존 상태의 것을 다시 쓴다 */
const ops: [string, [ContentStatus, string][]][] = [
  ['문의', [['inquiry_open', '= review'], ['inquiry_answered', '= ready'], ['inquiry_closed', '= off']]],
  ['신고', [['report_open', '= review'], ['report_fixed', '= published'], ['report_wontfix', '= off']]],
  ['구독', [['sub_active', '= published'], ['sub_canceling', '= review'], ['sub_paused', '= draft'], ['sub_failed', '= failed'], ['sub_ended', '= off']]],
  ['환불', [['refund_approved', '= ready'], ['refund_processed', '= published']]],
];

const scene: [ContentStatus, string][] = [
  ['draft', 'surface2 · textMuted'],
  ['polishing', '테두리 borderStrong · text'],
  ['native_review', 'warningSoft · warning'],
  ['audio', 'warningSoft · warning'],
  ['ready', 'accentSoft · accentStrong'],
  ['published', 'successSoft · success'],
  ['superseded', '테두리 borderStrong · textSubtle'],
  ['discarded', '테두리 border · textSubtle · 가운데 줄'],
];

export default function StatusBadgePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { StatusBadge } from '@tenseigo/ui/backoffice/StatusBadge';" />
      <AdminNote />
      <Section title="예제">
        <Example code={`<StatusBadge status="draft" />\n<StatusBadge status="review" />\n<StatusBadge status="published" />\n<StatusBadge status="failed" />`}>
          {all.map(([s]) => (
            <StatusBadge key={s} status={s} />
          ))}
        </Example>
        <Example title="글자에 맞춘 폭" description="문장 안에 넣을 때는 fit 으로 글자 폭에 맞춥니다." code={`<p>S-1040 은 지금 <StatusBadge status="review" fit /> 이에요.</p>`}>
          <p className="text-body">
            S-1040 은 지금 <StatusBadge status="review" fit /> 이에요.
          </p>
        </Example>
      </Section>
      <Section title="상태" description="색만으로 구분하지 않도록 점과 이름을 늘 함께 씁니다. 네 쌍 모두 라이트·다크에서 글자 대비 4.5 이상인 토큰 쌍입니다.">
        <VariantGrid columns={4}>
          {all.map(([s, label, note]) => (
            <Variant key={s} label={`${s} · ${label}`} note={note}>
              <StatusBadge status={s} />
            </Variant>
          ))}
        </VariantGrid>
      </Section>
      <Section
        title="장면 버전의 단계"
        description="장면 버전 하나가 지나는 여덟 단계(SCENE_STATUSES 순서). 「원어민 검수」처럼 긴 이름은 기본 폭에서 말줄임이 되므로 표에서는 fit 을 쓰고 열 폭을 맞춥니다. 공개 상태처럼 다른 이름이 필요하면 가까운 색의 상태에 label 을 줍니다(예: ready + 공개 예약, off + 비공개)."
      >
        <VariantGrid columns={4}>
          {scene.map(([s, note]) => (
            <Variant key={s} label={`${s} · ${STATUS_LABEL[s]}`} note={note}>
              <StatusBadge status={s} fit />
            </Variant>
          ))}
        </VariantGrid>
        <Example
          title="공개 상태"
          code={`<StatusBadge status="published" label="공개됨" fit />
<StatusBadge status="ready" label="공개 예약" fit />
<StatusBadge status="off" label="비공개" fit />`}
        >
          <StatusBadge status="published" label="공개됨" fit />
          <StatusBadge status="ready" label="공개 예약" fit />
          <StatusBadge status="off" label="비공개" fit />
        </Example>
      </Section>
      <Section
        title="운영 상태"
        description="문의 · 신고 · 구독 · 환불 화면의 상태입니다. 새 색을 만들지 않고 뜻이 같은 기존 칠을 다시 씁니다 — 손이 필요함은 검수 중(review), 끝까지 감은 배포됨(published), 다음 단계 대기는 배포 대기(ready), 실패는 실패(failed), 끝남은 비활성(off). 이름은 용어집 11장을 따르고, 「답변 대기」처럼 긴 이름은 장면 단계처럼 표에서 fit 을 씁니다."
      >
        <div className="flex flex-col gap-4">
          {ops.map(([group, items]) => (
            <VariantGrid key={group} columns={4}>
              {items.map(([s, note]) => (
                <Variant key={s} label={`${group} · ${s} · ${STATUS_LABEL[s]}`} note={note}>
                  <StatusBadge status={s} fit />
                </Variant>
              ))}
            </VariantGrid>
          ))}
        </div>
        <Example
          title="표의 한 칸"
          code={`<StatusBadge status="inquiry_open" fit />
<StatusBadge status="report_wontfix" fit />
<StatusBadge status="sub_canceling" fit />
<StatusBadge status="refund_processed" fit />`}
        >
          <StatusBadge status="inquiry_open" fit />
          <StatusBadge status="report_wontfix" fit />
          <StatusBadge status="sub_canceling" fit />
          <StatusBadge status="refund_processed" fit />
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes items={['읽기 프로그램은 상태 이름을 그대로 읽습니다 (점은 장식으로 숨김).', '상태 색 쌍은 contrast.json 에서 24 조합 모두 검사합니다 (success · warning · danger on soft).']} />
      </Section>
    </>
  );
}
