import { CommentThread, type CommentData } from '@tenseigo/ui/data-display/CommentThread';
import contract from '@tenseigo/ui/data-display/CommentThread.contract.json';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { ChatComposer } from '@tenseigo/ui/learning/ChatComposer';
import { Dialog } from '@tenseigo/ui/overlays/Dialog';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'CommentThread',
  category: 'data-display',
  order: 25.5,
  description: '댓글 목록입니다. 작성자 줄, 본문, 좋아요, 「답글」이 있고, 답글은 한 단계만 들여 쌓습니다. 남은 답글은 「답글 n개 더 보기」로 불러오고, 지운 댓글은 자리글만 남깁니다. 입력칸은 ChatComposer 를 넣습니다.',
  status: 'beta',
  isNew: true,
};

// 문서 사이트는 브라우저에서만 그린다 — 서버 첫 화면이 없어 여기서 지금 시각을 구해도 어긋나지 않는다
const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString();

const START: CommentData[] = [
  {
    id: 'c1',
    author: { name: '지민' },
    date: ago(42),
    body: '동아리 장면에서 「先輩」를 부르는 말투가 바뀌는 게 정말 좋았어요. 처음에는 さん 을 붙였다가 친해지면 이름만 부르는 흐름이 자연스러워서, 실제로 일본 친구와 이야기할 때도 도움이 될 것 같아요.',
    likes: 12,
    replies: [{ id: 'r1', author: { name: '하루' }, date: ago(30), body: '저도 그 장면 세 번 봤어요!', likes: 2, mine: true }],
    replyCount: 4,
  },
  { id: 'c2', author: { name: '민수' }, date: ago(60 * 26), body: '', deleted: true, replies: [{ id: 'r2', author: { name: '수아' }, date: ago(60 * 25), body: '무슨 말이었는지 궁금하네요.' }] },
  { id: 'c3', author: { name: '하루' }, date: ago(5), body: '오늘 배운 말 복습 끝!', likes: 0, mine: true },
];

const MORE: CommentData[] = [
  { id: 'r3', author: { name: '수아' }, date: ago(20), body: '맞아요, 존댓말이 풀리는 순간이 좋았어요.' },
  { id: 'r4', author: { name: '도윤' }, date: ago(12), body: '다음 장면도 기대돼요.', likes: 1 },
  { id: 'r5', author: { name: '지민' }, date: ago(8), body: '다들 고마워요 :)' },
];

let seq = 0;

function Demo() {
  const [comments, setComments] = useState(START);
  const [replyTo, setReplyTo] = useState<string>();
  const [deleting, setDeleting] = useState<string>();
  const update = (fn: (c: CommentData) => CommentData | null) =>
    setComments((cur) =>
      cur.flatMap((c) => {
        const next = fn(c);
        if (!next) return [];
        return [{ ...next, replies: next.replies?.flatMap((r) => fn(r) ?? []) }];
      }),
    );
  const mine = (body: string): CommentData => ({ id: `n${++seq}`, author: { name: '하루' }, date: new Date().toISOString(), body, mine: true });
  return (
    <div className="w-full max-w-xl">
      <CommentThread
        comments={comments}
        replyTo={replyTo}
        onLike={(id, liked) => update((c) => (c.id === id ? { ...c, liked, likes: (c.likes ?? 0) + (liked ? 1 : -1) } : c))}
        onReply={(id) => setReplyTo((cur) => (cur === id ? undefined : id))}
        onMoreReplies={(id) => update((c) => (c.id === id ? { ...c, replies: [...(c.replies ?? []), ...MORE] } : c))}
        onReport={() => toast('신고를 받았어요. 확인한 뒤 처리할게요.')}
        onDelete={setDeleting}
        replyComposer={
          <ChatComposer
            sticky={false}
            lang="ko"
            label="답글"
            placeholder="답글을 입력해 주세요"
            sendLabel="등록"
            className="rounded-lg border border-border"
            onSend={(text) => {
              update((c) => (c.id === replyTo ? { ...c, replies: [...(c.replies ?? []), mine(text)], replyCount: (c.replyCount ?? c.replies?.length ?? 0) + 1 } : c));
              setReplyTo(undefined);
            }}
          />
        }
        composer={
          <ChatComposer
            sticky={false}
            lang="ko"
            label="댓글"
            placeholder="댓글을 입력해 주세요"
            sendLabel="등록"
            className="rounded-lg border border-border"
            onSend={(text) => setComments((cur) => [...cur, mine(text)])}
          />
        }
      />
      <Dialog
        open={deleting !== undefined}
        variant="danger"
        title="댓글을 삭제할까요?"
        description="삭제한 댓글은 되돌릴 수 없어요."
        actions={[
          { value: 'cancel', label: '취소', role: 'cancel' },
          { value: 'delete', label: '삭제', role: 'destructive' },
        ]}
        onRequestClose={(reason) => {
          // 답글이 달린 댓글은 자리글로 남기고, 아니면 목록에서 뺀다
          if (reason === 'delete') update((c) => (c.id !== deleting ? c : c.replies?.length ? { ...c, deleted: true } : null));
          setDeleting(undefined);
        }}
      />
    </div>
  );
}

export default function CommentThreadPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { CommentThread } from '@tenseigo/ui/data-display/CommentThread';" />

      <Section title="예제">
        <Example
          align="stretch"
          description="좋아요를 눌러 보고, 「답글」을 누르면 그 댓글의 답글 아래에 입력칸이 열립니다. 「답글 3개 더 보기」는 남은 답글을 불러옵니다. 내 댓글의 메뉴는 「삭제」(확인 창은 부르는 쪽이 띄움), 남의 댓글은 「신고」입니다. 답글이 달린 댓글을 지우면 자리글만 남습니다."
          code={{
            web: `<CommentThread
  comments={comments}   // { id, author: { name, avatar? }, date, body, likes?, liked?, mine?, deleted?, replies?, replyCount? }[]
  serverNow={serverNow}
  onLike={(id, liked) => like(id, liked)}
  onReply={(id) => setReplyTo(id)}
  onMoreReplies={(id) => loadReplies(id)}
  onReport={(id) => report(id)}
  onDelete={(id) => setDeleting(id)}
  replyTo={replyTo}
  replyComposer={<ChatComposer lang="ko" label="답글" sendLabel="등록" onSend={sendReply} />}
  composer={<ChatComposer lang="ko" label="댓글" sendLabel="등록" onSend={sendComment} />}
/>`,
            swift: `TCommentThread(
  comments: comments,
  onLike: { id, liked in like(id, liked) },
  onReply: { replyTo = $0 },
  onMoreReplies: { loadReplies($0) },
  onReport: { report($0) },
  onDelete: { deleting = $0 },
  replyTo: replyTo,
  replyComposer: { TChatComposer(text: $reply, label: "답글", sendLabel: "등록", lang: .ko, onSend: sendReply) },
  composer: { TChatComposer(text: $draft, label: "댓글", sendLabel: "등록", lang: .ko, onSend: sendComment) }
)`,
            kotlin: `TCommentThread(
  comments = comments,
  onLike = { id, liked -> like(id, liked) },
  onReply = { replyTo = it },
  onMoreReplies = ::loadReplies,
  onReport = ::report,
  onDelete = { deleting = it },
  replyTo = replyTo,
  replyComposer = { TChatComposer(value = reply, onValueChange = { reply = it }, label = "답글", sendLabel = "등록", lang = TLang.Ko, onSend = ::sendReply) },
  composer = { TChatComposer(value = draft, onValueChange = { draft = it }, label = "댓글", sendLabel = "등록", lang = TLang.Ko, onSend = ::sendComment) },
)`,
          }}
        >
          <Demo />
        </Example>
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
