import { ContentDiff, type SceneLine } from '@tenseigo/ui/backoffice/ContentDiff';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'ContentDiff',
  category: 'backoffice',
  order: 11,
  description: '장면이나 여러 줄 글의 두 버전을 나란히 비교 — 같은 줄끼리 높이를 맞추고, 바뀐 줄은 양쪽을 칠하고 바뀐 글자만 진하게 표시합니다.',
  status: 'beta',
};

const v2: SceneLine[] = [
  { speaker: '미오', ja: '今日も部活？', ko: '오늘도 동아리 해?' },
  { speaker: '하루토', ja: 'うん、大会が近い。', ko: '응, 대회가 가까워.' },
  { speaker: '미오', ja: '頑張ってね！', ko: '힘내!' },
  { speaker: '하루토', ja: 'ありがとう。', ko: '고마워.' },
  { speaker: '미오', ja: 'じゃあ、また明日。', ko: '그럼 내일 봐.' },
];
const v3: SceneLine[] = [
  { speaker: '미오', ja: '今日も部活？', ko: '오늘도 동아리 해?' },
  { speaker: '하루토', ja: 'うん、大会が近いんだ。', ko: '응, 대회가 얼마 안 남았어.' },
  { speaker: '미오', ja: '頑張ってね！応援してる。', ko: '힘내! 응원할게.' },
  { speaker: '하루토', ja: 'ありがとう。', ko: '고마워.' },
  { speaker: '하루토', ja: '終わったら一緒に帰ろう。', ko: '끝나면 같이 가자.' },
];

const guideV1 = `알림 설정

매일 오전 9시에 복습 알림을 보냅니다.
주말에는 알림을 보내지 않습니다.
알림을 끄려면 고객센터에 문의해 주세요.`;
const guideV2 = `알림 설정

매일 오전 8시에 복습 알림을 보냅니다.
방해 금지 시간(밤 10시부터 아침 7시까지)에는 알림을 보내지 않고, 그동안 쌓인 알림은 아침에 한 번에 모아서 보냅니다.

알림은 「설정 > 알림」에서 언제든 끌 수 있습니다.`;

const props: PropRow[] = [
  { name: 'before', type: '{ label, meta?, lines: { speaker, ja, ko }[] | string[] }', required: true, description: '이전 버전 (왼쪽). lines 에 문자열을 주면 한 줄씩 글로 비교합니다 — 빈 문자열은 빈 줄, 글 하나는 text.split(/\\r?\\n/) 로 나눕니다. before 와 after 는 둘 다 장면이거나 둘 다 글이어야 합니다' },
  { name: 'after', type: '{ label, meta?, lines }', required: true, description: '새 버전 (오른쪽)' },
];

export default function ContentDiffPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { ContentDiff } from '@tenseigo/ui/backoffice/ContentDiff';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="stretch"
          description="v2(배포됨)와 v3(검수 중)을 비교합니다. 줄 맞춤은 최장 공통 부분(LCS), 한 줄 안에서는 앞뒤 공통 부분을 뗀 가운데를 바뀐 글자로 표시합니다."
          code={`<ContentDiff
  before={{ label: 'v2 · 배포됨', meta: '10월 28일', lines: v2 }}
  after={{ label: 'v3 · 검수 중', meta: '11월 5일 박서준', lines: v3 }}
/>`}
        >
          <ContentDiff before={{ label: 'v2 · 배포됨', meta: '10월 28일', lines: v2 }} after={{ label: 'v3 · 검수 중', meta: '11월 5일 박서준', lines: v3 }} />
        </Example>
        <Example
          align="stretch"
          title="줄을 더하고 뺀 경우"
          code={`<ContentDiff before={{ label: 'v1', lines: v1 }} after={{ label: 'v2', lines: v2 }} />`}
        >
          <ContentDiff before={{ label: 'v1', lines: [v2[0]!, { speaker: '나', ja: 'えっと…', ko: '음…' }, v2[2]!] }} after={{ label: 'v2', lines: [v2[0]!, v2[2]!, v2[3]!] }} />
        </Example>
        <Example
          align="stretch"
          title="여러 줄 글"
          description="설정 안내처럼 인물이 말하는 대사가 아닌 글은 lines 에 문자열을 한 줄씩 넣습니다. 인물 · 일본어 · 한국어 칸 없이 글만 보이고, 줄 맞춤과 바뀐 글자 표시는 장면과 같습니다. 빈 줄도 한 줄로 세고, 긴 줄은 칸 안에서 접힙니다. 글 하나는 split(/\r?\n/) 로 나눠야 Windows 줄바꿈(CRLF)이 섞여도 줄 끝에 보이지 않는 글자가 남지 않습니다. 수백 줄까지의 글을 비교하는 데 맞춰져 있습니다."
          code={`const before = guideV1.split(/\\r?\\n/);
const after = guideV2.split(/\\r?\\n/);

<ContentDiff
  before={{ label: 'v1 · 배포됨', meta: '11월 2일', lines: before }}
  after={{ label: 'v2 · 검수 중', meta: '11월 20일 김지은', lines: after }}
/>`}
        >
          <ContentDiff before={{ label: 'v1 · 배포됨', meta: '11월 2일', lines: guideV1.split(/\r?\n/) }} after={{ label: 'v2 · 검수 중', meta: '11월 20일 김지은', lines: guideV2.split(/\r?\n/) }} />
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '색만이 아니라 −/+ 기호와 지운 글자의 취소선으로도 바뀐 곳을 알립니다. 바뀐 줄은 「바뀐 줄 · 더한 줄 · 뺀 줄」 이름으로 읽힙니다.',
            '표 역할(role="table")이라 읽기 프로그램에서 왼쪽 · 오른쪽 버전을 칸 단위로 오갈 수 있습니다.',
            '칠한 색은 dangerSoft · successSoft 바탕 위 기본 글자로 대비 4.5 이상입니다.',
          ]}
        />
      </Section>
    </>
  );
}
