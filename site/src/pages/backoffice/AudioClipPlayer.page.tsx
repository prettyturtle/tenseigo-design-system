import { AudioClipPlayer, type ClipStatus } from '@tenseigo/ui/backoffice/AudioClipPlayer';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';
import { clipPeaks, clipUrl } from './demo.ts';

export const meta: PageMeta = {
  title: 'AudioClipPlayer',
  category: 'backoffice',
  order: 9,
  description: '대사 음성 한 토막 — 파형, 재생, 음성 인식 유사도(기준 통과/미달), 다시 생성. 재생 중에도 주변이 움직이지 않습니다. TTS·음성 인식 업체와 상관없이 같은 모양입니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'label', type: 'string', required: true, description: '읽어 주는 이름 (대사 3 음성)' },
  { name: 'src', type: 'string', description: '음성 주소' },
  { name: 'peaks', type: 'number[]', description: '0–1 파형 봉우리 (서버가 미리 계산). 막대 수에 맞춰 줄인다' },
  { name: 'duration', type: 'number', description: '길이(초) — 파일을 읽기 전에도 시간을 보인다' },
  { name: 'status', type: "'ready' | 'generating' | 'failed' | 'missing'", default: "'ready'", description: '음성 생성 상태' },
  { name: 'score', type: 'number', description: '음성 인식 유사도 0–1. 기준(threshold)을 1 로 두면 정답과 똑같아야 통과' },
  { name: 'threshold', type: 'number', default: '0.85', description: '통과 기준 (같으면 통과)' },
  { name: 'expected · transcript', type: 'string', description: '대본과 음성 인식이 들은 말 — 다른 글자를 표시' },
  { name: 'voice', type: 'string', description: '목소리 이름' },
  { name: 'error', type: 'string', description: '실패 이유' },
  { name: 'onRegenerate', type: '() => void', description: '다시 생성 (없으면 버튼 없음)' },
  { name: 'compact', type: 'boolean', default: 'false', description: '한 줄짜리 — 대사 행 편집기 안' },
  { name: 'review', type: 'boolean', default: 'true', description: '유사도 배지와 「들린 말」 줄을 보인다. false 면 재생만 — score · expected · transcript 를 줘도 그리지 않고, 목소리 · 다시 생성은 주면 그대로' },
  { name: 'rates', type: 'number[]', description: '재생 속도 버튼 (예: [0.75, 1, 1.25, 1.5]) — 누를 때마다 다음 속도. 없으면 버튼이 없다' },
  { name: 'defaultRate · onRateChange', type: 'number · (rate) => void', description: '처음 속도(기본: rates 에 1 이 있으면 1) · 바뀐 속도를 받아 사용자 설정에 저장' },
];

function RegenDemo() {
  const [status, setStatus] = useState<ClipStatus>('ready');
  const [version, setVersion] = useState(0);
  const pass = version > 0;
  return (
    <AudioClipPlayer
      className="w-full"
      label="대사 3 음성"
      src={clipUrl(3 + version, 2.6)}
      peaks={clipPeaks(3 + version)}
      duration={2.6}
      status={status}
      score={pass ? 0.94 : 0.71}
      expected="頑張ってね！応援してる。"
      transcript={pass ? '頑張ってね！応援してる。' : '頑張ってね！おうえんしてる。'}
      voice="ElevenLabs · 미오"
      onRegenerate={() => {
        setStatus('generating');
        setTimeout(() => {
          setVersion((v) => v + 1);
          setStatus('ready');
        }, 1800);
      }}
    />
  );
}

export default function AudioClipPlayerPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { AudioClipPlayer } from '@tenseigo/ui/backoffice/AudioClipPlayer';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="stretch"
          description="재생해 보고, 파형을 눌러 위치를 옮겨 보세요. 이 음성은 음성 인식 유사도가 기준(85%)에 못 미칩니다 — 「들린 말」에서 대본과 다른 글자가 칠해져 있습니다. 「다시 생성」을 누르면 새 음성이 통과합니다."
          code={`<AudioClipPlayer
  label="대사 3 음성"
  src={clip.url}
  peaks={clip.peaks}
  duration={2.6}
  score={0.71}
  expected="頑張ってね！応援してる。"
  transcript="頑張ってね！おうえんしてる。"
  voice="ElevenLabs · 미오"
  onRegenerate={regenerate}
/>`}
        >
          <RegenDemo />
        </Example>
        <Example
          align="stretch"
          title="한 줄 (compact)"
          description="대사 행 편집기 안에 넣는 모양입니다. 다시 생성은 아이콘 버튼이 됩니다."
          code={`<AudioClipPlayer compact label="대사 1 음성" src={…} peaks={…} score={0.96} onRegenerate={…} />`}
        >
          <AudioClipPlayer compact label="대사 1 음성" src={clipUrl(1, 1.8)} peaks={clipPeaks(1)} duration={1.8} score={0.96} onRegenerate={() => {}} className="w-full max-w-md" />
        </Example>
        <Example
          align="stretch"
          title="재생 속도"
          description="rates 를 주면 시간 옆에 속도 버튼이 생깁니다. 누를 때마다 다음 속도로 넘어가고, 버튼은 가장 넓은 속도 글자의 폭을 잡아 두어 눌러도 옆이 움직이지 않습니다. 원어민 검수처럼 천천히 다시 들을 때 씁니다."
          code={`<AudioClipPlayer label="대사 5 음성" src={…} peaks={…} duration={2} rates={[0.75, 1, 1.25, 1.5]} onRateChange={saveRate} />
<AudioClipPlayer compact label="대사 6 음성" src={…} peaks={…} duration={2.2} rates={[0.75, 1, 1.5]} />`}
        >
          <AudioClipPlayer label="대사 5 음성" src={clipUrl(5, 2)} peaks={clipPeaks(5)} duration={2} score={0.93} expected="今日も部活？" transcript="今日も部活？" rates={[0.75, 1, 1.25, 1.5]} />
          <AudioClipPlayer compact label="대사 6 음성" src={clipUrl(6, 2.2)} peaks={clipPeaks(6)} duration={2.2} rates={[0.75, 1, 1.5]} className="w-full max-w-md" />
        </Example>
        <Example
          align="stretch"
          title="재생만 (review={false})"
          description="음성 생성 기록처럼 들어 보기만 하는 화면에서 씁니다. 유사도 배지와 「들린 말」 줄이 빠집니다. 목소리 이름과 다시 생성 버튼은 주면 그대로 보이고, 둘 다 없으면 아래 줄이 없습니다. 칸이 좁으면 속도 버튼이 다음 줄 오른쪽으로 내려갑니다."
          code={`<AudioClipPlayer review={false} label="요청 12 음성" src={clip.url} peaks={clip.peaks} duration={2.4} rates={[0.75, 1, 1.25, 1.5]} />
<AudioClipPlayer review={false} label="요청 13 음성" src={…} peaks={…} duration={1.8} voice="ElevenLabs · 미오" rates={[0.75, 1, 1.25, 1.5]} />
<AudioClipPlayer review={false} compact label="요청 14 음성" src={…} peaks={…} duration={2.2} rates={[0.75, 1, 1.5]} />`}
        >
          <div data-smoke-plain-player className="flex w-full flex-col gap-3">
            <AudioClipPlayer review={false} className="w-full" label="요청 12 음성" src={clipUrl(12, 2.4)} peaks={clipPeaks(12)} duration={2.4} rates={[0.75, 1, 1.25, 1.5]} />
            <AudioClipPlayer review={false} className="w-full" label="요청 13 음성" src={clipUrl(13, 1.8)} peaks={clipPeaks(13)} duration={1.8} voice="ElevenLabs · 미오" rates={[0.75, 1, 1.25, 1.5]} />
            <AudioClipPlayer review={false} compact className="w-full max-w-md" label="요청 14 음성" src={clipUrl(14, 2.2)} peaks={clipPeaks(14)} duration={2.2} rates={[0.75, 1, 1.5]} />
          </div>
        </Example>
      </Section>
      <Section title="상태" description="상태마다 파형 칸의 높이는 같습니다. 생성 중이면 재생이 꺼지고 다시 생성 버튼이 폭을 지킨 채 로딩이 됩니다.">
        <VariantGrid columns={2}>
          <Variant label="ready · 통과" note="score ≥ threshold → success">
            <AudioClipPlayer className="w-full" label="통과한 음성" src={clipUrl(5, 2)} peaks={clipPeaks(5)} duration={2} score={0.93} expected="今日も部活？" transcript="今日も部活？" />
          </Variant>
          <Variant label="ready · 미달" note="score < threshold → danger">
            <AudioClipPlayer className="w-full" label="미달 음성" src={clipUrl(6, 2.2)} peaks={clipPeaks(6)} duration={2.2} score={0.62} expected="大会が近いんだ。" transcript="大会が地下いんだ。" />
          </Variant>
          <Variant label="generating" note="생성 중">
            <AudioClipPlayer className="w-full" label="생성 중 음성" peaks={clipPeaks(7)} status="generating" />
          </Variant>
          <Variant label="failed" note="실패 이유">
            <AudioClipPlayer className="w-full" label="실패한 음성" status="failed" error="시간 초과 — 다시 생성해 주세요" />
          </Variant>
          <Variant label="missing" note="아직 없음">
            <AudioClipPlayer className="w-full" label="없는 음성" status="missing" />
          </Variant>
          <Variant label="compact · 미달" note="한 줄">
            <AudioClipPlayer compact className="w-full" label="한 줄 미달 음성" src={clipUrl(8, 2)} peaks={clipPeaks(8)} duration={2} score={0.7} />
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '재생 버튼 이름이 「재생 · 일시정지」로 바뀝니다. 파형은 slider 라 Tab 으로 들어와 ←→ 0.5초, Home · End, Space · Enter 로 재생합니다.',
            '점수 배지는 색과 함께 아이콘·「인식 통과/미달」 글자를 읽어 줍니다. 기준값은 배지 설명(title)에 있습니다.',
            'review={false} 면 점수 · 기준 · 들린 말을 읽어 주지 않습니다. 생성 중에는 보이는 글 없이 「생성 중…」만 읽어 줍니다.',
            '재생 속도 버튼은 「재생 속도, 1.25배」로 읽습니다. 속도는 파일을 바꿔도(다시 생성) 그대로 유지합니다.',
            '진행 표시는 SVG 잘라내기로만 바뀌고 시간 칸은 폭이 고정이라 재생 중에 레이아웃이 움직이지 않습니다.',
          ]}
        />
      </Section>
    </>
  );
}
