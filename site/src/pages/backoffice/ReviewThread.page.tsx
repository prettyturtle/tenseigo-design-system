import { ActorChip, ReviewThread, type ReviewComment } from '@tenseigo/ui/backoffice/ReviewThread';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { UiTextProvider } from '@tenseigo/ui/theme/UiTextProvider';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';
import { NOW } from './demo.ts';

export const meta: PageMeta = {
  title: 'ReviewThread',
  category: 'backoffice',
  order: 14.5,
  description: '칸(대사 · 문제)에 붙은 의견 묶음 — 누가 · 언제 · 의견, 수정 제안은 지금 문장과 나란히 비교합니다. 받아들이기 · 거절 · 해결 · 답글, 해결한 묶음은 한 줄로 접힙니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'location', type: 'string', description: '의견이 붙은 칸 이름 (대사 3 · 여자 주인공일 때) — 묶음의 읽어 주는 이름' },
  { name: 'comments', type: 'ReviewComment[]', required: true, description: '{ id, author: { name, kind?: person | agent | system, src? }, at, body?, suggestion?: { current, proposed, speaker? }, resolution?: accepted | rejected } — 오래된 것부터, 첫 의견 뒤는 답글' },
  { name: 'resolved', type: 'boolean', default: 'false', description: '해결한 묶음 — 한 줄로 접힌다' },
  { name: 'expanded · onExpandedChange', type: 'boolean · (v) => void', description: '해결한 묶음을 펼쳤는지 (주면 제어)' },
  { name: 'onAccept · onReject', type: '(comment) => void', description: '수정 제안 받아들이기 · 거절' },
  { name: 'canAccept · acceptHint', type: 'boolean · string', default: 'true · —', description: '받아들일 수 없으면 버튼이 꺼지고 이유 한 줄이 옆에 (예: 편집 중일 때 받아들일 수 있어요)' },
  { name: 'busy', type: 'string | null', description: '받아들이기 · 거절이 진행 중인 의견 id — 그 버튼에 로딩, 나머지는 막는다' },
  { name: 'onResolve · onReopen', type: '() => void', description: '해결 · 다시 열기' },
  { name: 'onReply', type: '(body) => void | Promise', description: '주면 「답글 추가」. Promise 면 끝날 때까지 로딩, 실패하면 쓴 글을 남긴다' },
  { name: 'serverNow · timeZone', type: 'string · string', description: 'RelativeTime 그대로' },
];

const chipProps: PropRow[] = [
  { name: 'author', type: 'ReviewAuthor', required: true, description: '{ name, kind?: person | agent | system, src? } — 의견의 author 와 같은 모양' },
  { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl'", default: "'sm'", description: '얼굴 크기 (Avatar size)' },
  { name: 'showName', type: 'boolean', default: 'true', description: 'false 면 얼굴만 — 옆에 이름을 따로 쓸 때 (의견 묶음 안)' },
];

const seed: ReviewComment[] = [
  {
    id: 'c1',
    author: { name: '佐藤 花子' },
    at: '2026-11-05T13:40:00+09:00',
    body: '友だち同士なので、もう少しくだけた言い方が自然です。',
    suggestion: { speaker: '하루', current: 'よろしくお願いいたします。', proposed: 'よろしくね。' },
  },
  { id: 'c2', author: { name: '정리', kind: 'agent' }, at: '2026-11-05T14:05:00+09:00', body: '같은 장면 다른 대사도 반말이라 맞춰 두는 게 좋아요.' },
];

function Demo() {
  const [comments, setComments] = useState(seed);
  const [resolved, setResolved] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const decide = (c: ReviewComment, resolution: 'accepted' | 'rejected') => {
    setBusy(c.id);
    setTimeout(() => {
      setComments((all) => all.map((x) => (x.id === c.id ? { ...x, resolution } : x)));
      setBusy(null);
      toast.success(resolution === 'accepted' ? '수정 제안을 본문에 넣었어요' : '수정 제안을 거절했어요', { id: 'rt' });
    }, 600);
  };
  return (
    <ReviewThread
      className="w-full max-w-2xl"
      location="대사 3 · 하루"
      comments={comments}
      resolved={resolved}
      busy={busy}
      serverNow={NOW}
      onAccept={(c) => decide(c, 'accepted')}
      onReject={(c) => decide(c, 'rejected')}
      onResolve={() => setResolved(true)}
      onReopen={() => setResolved(false)}
      onReply={(body) =>
        new Promise<void>((done) =>
          setTimeout(() => {
            setComments((all) => [...all, { id: `r${all.length}`, author: { name: '김지은' }, at: NOW, body }]);
            done();
          }, 500),
        )
      }
    />
  );
}

export default function ReviewThreadPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { ActorChip, ReviewThread } from '@tenseigo/ui/backoffice/ReviewThread';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="start"
          description="원어민 검수자의 수정 제안, 에이전트의 답글. 받아들이기 · 거절 · 해결 · 답글을 눌러 보세요. 해결하면 한 줄로 접히고 「펼치기」로 다시 봅니다."
          code={`<ReviewThread
  location="대사 3 · 하루"
  comments={[
    { id: 'c1', author: { name: '佐藤 花子' }, at: '…', body: '…',
      suggestion: { speaker: '하루', current: 'よろしくお願いいたします。', proposed: 'よろしくね。' } },
    { id: 'c2', author: { name: '정리', kind: 'agent' }, at: '…', body: '…' },
  ]}
  canAccept={editable}
  acceptHint="편집 중일 때 받아들일 수 있어요"
  onAccept={accept}
  onReject={reject}
  onResolve={resolve}
  onReply={reply}
/>`}
        >
          <Demo />
        </Example>
        <Example
          align="start"
          title="받아들일 수 없을 때 · 일본어 화면"
          description="검수 중인 장면처럼 지금 받아들일 수 없으면 버튼이 꺼지고 이유가 옆에 보입니다. 검수자 화면(UiTextProvider locale=ja)에서는 기본 문구가 일본어입니다."
          code={`<UiTextProvider locale="ja">
  <ReviewThread location="セリフ3" comments={comments} canAccept={false} acceptHint="…" onAccept={accept} onReject={reject} />
</UiTextProvider>`}
        >
          <div className="flex w-full max-w-2xl flex-col gap-4">
            <ReviewThread location="대사 3 · 하루" comments={seed.slice(0, 1)} serverNow={NOW} canAccept={false} acceptHint="편집 중일 때 받아들일 수 있어요" onAccept={() => {}} onReject={() => {}} />
            <UiTextProvider locale="ja">
              <ReviewThread location="セリフ3 · ハル" comments={seed.slice(0, 1)} serverNow={NOW} onAccept={() => {}} onReject={() => {}} onResolve={() => {}} onReply={() => {}} />
            </UiTextProvider>
          </div>
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="ActorChip — 누가" description="의견 묶음의 얼굴을 따로 꺼낸 것입니다. 표 · 변경 기록 · 홈 목록에서 「누가 했는지」를 같은 모양으로 보입니다.">
        <Example
          description="사람은 얼굴(그림이 없으면 머리글자), 에이전트는 로봇에 계절 색, 자동 작업은 반짝이. 에이전트 이름 앞의 「에이전트 · 」는 화면 언어 사전을 따릅니다."
          code={`<ActorChip author={{ name: '김지은' }} />
<ActorChip author={{ name: '정리', kind: 'agent' }} />
<ActorChip author={{ name: '음성 인식', kind: 'system' }} size="md" />
<ActorChip author={{ name: '김지은' }} showName={false} />`}
        >
          <div className="flex flex-wrap items-center gap-4">
            <ActorChip author={{ name: '김지은' }} />
            <ActorChip author={{ name: '정리', kind: 'agent' }} />
            <ActorChip author={{ name: '음성 인식', kind: 'system' }} size="md" />
            <ActorChip author={{ name: '김지은' }} showName={false} />
          </div>
        </Example>
        <PropsTable props={chipProps} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '묶음은 「대사 3 의견」 이라는 이름의 article, 의견은 순서 목록(ol)입니다. 시각은 <time> 이고 전체 날짜·시각을 title 로도 줍니다.',
            '사람은 얼굴(머리글자), 에이전트는 로봇, 자동 작업은 반짝이 아이콘에 「자동」 표시 — 이름은 늘 글로 함께 씁니다.',
            '수정 제안 비교는 ContentDiff 라 바뀐 글자를 색과 함께 −/+ · 취소선으로도 알립니다. 일본어 문장은 lang="ja" 입니다.',
            '「펼치기 / 접기」는 aria-expanded 로 접힘 상태를 알리고, 받아들일 수 없는 이유는 꺼진 버튼의 설명(aria-describedby)입니다.',
          ]}
        />
      </Section>
    </>
  );
}
