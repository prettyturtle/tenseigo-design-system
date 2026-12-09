import { Button } from '@tenseigo/ui/actions/Button';
import { AudioClipPlayer, type ClipStatus } from '@tenseigo/ui/backoffice/AudioClipPlayer';
import { DialogueLineEditor, type DialogueLine } from '@tenseigo/ui/backoffice/DialogueLineEditor';
import { StatusBadge } from '@tenseigo/ui/backoffice/StatusBadge';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';
import { clipPeaks, clipUrl, demoAnnotate, sceneLines, speakers } from './demo.ts';

export const meta: PageMeta = {
  title: 'DialogueLineEditor',
  category: 'backoffice',
  order: 10,
  description: '대사 행 — 말하는 사람, 일본어(후리가나·한국어 발음 미리보기가 바로 따라옴), 한국어 뜻, 음성 상태. 행을 고쳐도 아래 행이 들썩이지 않습니다. AudioClipPlayer 와 함께 장면 편집 화면을 이룹니다.',
  status: 'beta',
};

const props: PropRow[] = [
  {
    name: 'index',
    type: 'number',
    required: true,
    description: '몇 번째 대사 (1부터)',
  },
  {
    name: 'line',
    type: '{ id, speaker, ja, ruby?, pron?, ko, kana? }',
    required: true,
    description: 'ruby · pron 은 서버가 미리 계산한 값',
  },
  {
    name: 'speakers',
    type: '{ id, name, group? }[]',
    required: true,
    description: '말하는 사람 목록. group 을 주면 고르기 목록이 묶음 머리글로 나뉜다(예: 이 장면 등장인물 / 다른 인물)',
  },
  {
    name: 'onChange',
    type: '(line) => void',
    required: true,
    description: '바뀐 줄 전체',
  },
  {
    name: 'annotate',
    type: '(ja) => { ruby, pron } | Promise',
    description: '일본어 → 후리가나·발음. 입력기 변환이 끝난 값으로만 부르고, 늦게 온 옛 결과는 버린다',
  },
  {
    name: 'audio',
    type: 'ReactNode',
    description: '음성 칸 (보통 <AudioClipPlayer compact />)',
  },
  { name: 'readOnly', type: 'boolean', default: 'false', description: '고칠 수 없는 행 — 칸이 꺼지고 순서·지우기 버튼이 사라진다. 미리보기는 그대로' },
  { name: 'withReading', type: 'boolean', default: 'false', description: '읽기(히라가나) 칸을 보인다 — 「읽는 법 (히라가나)」 라벨이 눈에 보인다. annotate 가 kana 를 돌려주면 사람이 고치지 않은 읽기 칸만 채운다' },
  { name: 'autoReading', type: 'string', description: '지금 문장의 자동 읽기(알면). 읽기 칸이 이것과 같으면 사람이 고치지 않은 읽기로 보고, 문장을 고치면 새 자동 읽기로 바꾼다 — 다시 열어도 이어진다' },
  { name: 'readingHelp', type: 'ReactNode', description: '읽기 칸 아래 줄 — 자동 읽기와 다른지·되돌리기 단추·확인할 곳' },
  { name: 'readingInvalid', type: 'boolean', default: 'false', description: '읽기가 문장과 맞지 않을 때 읽기 칸을 오류 모양으로' },
  { name: 'readingLabelHelp', type: 'ReactNode', description: '읽는 법 칸 라벨 옆 "?" 도움말 (HelpTip)' },
  { name: 'issues', type: 'string[]', description: '검사에서 걸린 것' },
  {
    name: 'onMoveUp · onMoveDown · onRemove',
    type: '() => void',
    description: '주면 그 버튼이 생긴다',
  },
];

interface Row extends DialogueLine {
  audio: ClipStatus;
  score?: number;
}

const initial: Row[] = sceneLines.map((l, i) => ({
  ...l,
  audio: i === 3 ? 'missing' : 'ready',
  score: [0.96, 0.91, 0.71, undefined][i],
}));

function Editor() {
  const [rows, setRows] = useState(initial);
  const update = (i: number, patch: Partial<Row>) => setRows((rs) => rs.map((r, k) => (k === i ? { ...r, ...patch } : r)));
  const move = (i: number, d: number) =>
    setRows((rs) => {
      const next = [...rs];
      const [r] = next.splice(i, 1);
      next.splice(i + d, 0, r!);
      return next;
    });
  const regenerate = (i: number) => {
    update(i, { audio: 'generating' });
    setTimeout(() => update(i, { audio: 'ready', score: 0.93 }), 1600);
  };
  return (
    <>
      <div className="flex w-full flex-wrap items-center gap-2">
        <span className="font-mono text-caption text-text-subtle">S-1040</span>
        <span lang="ja" className="jp text-headline">
          放課後の部活
        </span>
        <StatusBadge status="review" />
        <span className="flex-1" />
        <Button size="sm" variant="secondary" onClick={() => toast('검수 요청을 보냈어요')}>
          검수 요청
        </Button>
      </div>
      {/* 행 순서 바꾸기·더하기·지우기는 내용을 바꾸는 게 일이라 스모크의 들썩임 검사에서 뺀다 */}
      <div data-smoke-dynamic className="flex w-full flex-col gap-2.5">
        {rows.map((r, i) => (
          <DialogueLineEditor
            key={r.id}
            index={i + 1}
            line={r}
            speakers={speakers}
            annotate={demoAnnotate}
            onChange={(line) => {
              const changed = line.ja !== r.ja;
              update(i, {
                ...line,
                ...(changed && r.audio === 'ready' ? { audio: 'missing' as const, score: undefined } : {}),
              });
            }}
            issues={/[a-zA-Z]/.test(r.ja) ? ['로마자가 섞였어요 — 입력기 변환을 마쳤는지 확인하세요'] : undefined}
            onMoveUp={i > 0 ? () => move(i, -1) : undefined}
            onMoveDown={i < rows.length - 1 ? () => move(i, 1) : undefined}
            onRemove={() => setRows((rs) => rs.filter((x) => x.id !== r.id))}
            audio={
              <AudioClipPlayer
                compact
                className="w-full"
                label={`${i + 1}번 대사 음성`}
                status={r.audio}
                src={r.audio === 'ready' ? clipUrl(i + 10, 2.2) : undefined}
                peaks={clipPeaks(i + 10)}
                duration={2.2}
                score={r.score}
                onRegenerate={() => regenerate(i)}
              />
            }
          />
        ))}
        <div>
          <Button
            size="sm"
            variant="ghost"
            leadingIcon={Plus}
            onClick={() =>
              setRows((rs) => [
                ...rs,
                {
                  id: `n${Date.now()}`,
                  speaker: 'mio',
                  ja: '',
                  ko: '',
                  audio: 'missing',
                },
              ])
            }
          >
            대사 더하기
          </Button>
        </div>
      </div>
    </>
  );
}

/** 처음 읽기는 자동으로 채운 값 — 문장을 고치면 새 읽기로 바뀐다(사람이 읽기를 고치면 그대로 둔다) */
const AUTO_KANA = 'きょうからぶかつけんがくだって。';

function ReadingDemo() {
  const [line, setLine] = useState<DialogueLine>({ id: 'r1', speaker: sceneLines[0]!.speaker, ja: '今日から部活見学だって。', kana: AUTO_KANA, ruby: '{今日|きょう}から{部活|ぶかつ}{見学|けんがく}だって。', pron: '쿄-카라 부카츠켄가쿠닷테.', ko: '오늘부터 동아리 견학이래.' });
  return (
    <div className="flex w-full flex-col gap-3">
      <DialogueLineEditor index={1} line={line} speakers={speakers} onChange={setLine} withReading autoReading={AUTO_KANA} annotate={demoAnnotate} />
      <DialogueLineEditor index={2} line={line} speakers={speakers} onChange={setLine} withReading readOnly />
      <DialogueLineEditor index={3} line={{ ...line, kana: 'ぜんぜんちがう' }} speakers={speakers} onChange={() => {}} withReading readingInvalid readingHelp="읽기가 문장과 맞지 않아요. 가나와 문장부호는 문장과 똑같이 적고, 한자 자리에만 읽기를 넣어 주세요." />
    </div>
  );
}

export default function SceneEditorPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { DialogueLineEditor } from '@tenseigo/ui/backoffice/DialogueLineEditor';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="stretch"
          description="일본어 칸을 고쳐 보세요 (예: 今日も → 明日も). 입력기 변환을 마치면 후리가나와 한국어 발음이 바로 다시 계산되고, 대사가 바뀐 줄의 음성은 「아직 없음」이 됩니다. 이 데모는 작은 사전으로 계산하고, 실제로는 서버가 미리 계산한 값을 annotate 로 넘깁니다."
          code={`<DialogueLineEditor
  index={1}
  line={line}
  speakers={speakers}
  onChange={setLine}
  annotate={(ja) => api.annotate(ja)}   // { ruby: '{今日|きょう}も…', pron: '쿄-모…' }
  audio={<AudioClipPlayer compact label="1번 대사 음성" src={…} score={0.96} onRegenerate={…} />}
  onMoveUp={…} onMoveDown={…} onRemove={…}
/>`}
        >
          <Editor />
        </Example>
        <Example
          align="stretch"
          title="읽기 칸 · 읽기 전용"
          description="withReading 이면 문장 전체 읽기(히라가나) 칸이 「읽는 법 (히라가나)」 라벨과 함께 생기고, annotate 가 kana 를 돌려주면 사람이 아직 고치지 않은 읽기만 채웁니다(autoReading 을 주면 다시 열어도 이어짐). readingHelp 는 칸 아래 줄(자동 읽기와 다른지·되돌리기·확인할 곳), readingInvalid 는 읽기가 문장과 맞지 않을 때. readOnly 는 다른 사람이 편집 중이거나 배포된 판일 때 — 칸이 꺼지고 순서·지우기 버튼이 사라지며 미리보기는 그대로입니다."
          code={`<DialogueLineEditor index={1} line={line} speakers={speakers} onChange={setLine} withReading autoReading={auto?.kana} />
<DialogueLineEditor index={2} line={line} speakers={speakers} onChange={setLine} withReading readOnly />
<DialogueLineEditor index={3} line={line} speakers={speakers} onChange={setLine} withReading readingInvalid readingHelp="읽기가 문장과 맞지 않아요 …" />`}
        >
          <ReadingDemo />
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '행마다 「n번 대사」 묶음 이름이 있고, 칸 이름도 「1번 대사 일본어」처럼 번호를 포함합니다 (라벨은 눈에서만 숨김).',
            '후리가나·발음 계산은 입력기 변환 중에는 하지 않습니다 — 「おt」 같은 중간 글자로 미리보기가 깜빡이지 않습니다.',
            '미리보기 칸은 후리가나가 없는 줄도 있는 줄과 같은 높이라, 계산 결과가 바뀌어도 아래 행이 움직이지 않습니다.',
            '순서 바꾸기는 끌기 대신 위로 · 아래로 버튼입니다 (키보드로 같은 일을 할 수 있게).',
          ]}
        />
      </Section>
    </>
  );
}
