import { Button } from '@tenseigo/ui/actions/Button';
import { DeviceFrame } from '@tenseigo/ui/data-display/DeviceFrame';
import { Link } from '@tenseigo/ui/actions/Link';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { maru, Stamp } from '@tenseigo/ui/learning/Stamp';
import { ScreenTop } from '@tenseigo/ui/navigation/ScreenTop';
import contract from '@tenseigo/ui/navigation/ScreenTop.contract.json';
import { TopBar } from '@tenseigo/ui/navigation/TopBar';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'ScreenTop',
  category: 'navigation',
  order: 9,
  description: '화면 내용 맨 위의 큰 제목 칸. 위 부제 · 큰 제목 · 아래 부제, 오른쪽 그림, 아래 버튼 하나를 둡니다. 위 막대 바로 아래에 놓고 내용과 같이 흘러갑니다.',
  status: 'beta',
};

export default function ScreenTopPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { ScreenTop } from '@tenseigo/ui/navigation/ScreenTop';" />

      <Section title="예제">
        <Example
          description="TopBar 아래 첫 칸. 제목이 화면의 첫 제목이라 h1 이 기본이고, 문서 안 예시처럼 이미 h1 이 있으면 headingLevel 로 낮춥니다."
          code={{
            web: `<TopBar title="" onBack={goBack} />
<ScreenTop
  upperSubtitle="11월 27일 금요일"
  title="오늘의 일과"
  lowerSubtitle="새 장면 2개가 열렸어요. 아침 조회부터 시작해요."
  art={<Stamp stamp={maru} size={64} decorative />}
  bottom={<Button size="sm" variant="secondary">일과 목표 바꾸기</Button>}
/>`,
            swift: `TScreenTop(
  upper: "11월 27일 금요일",
  title: "오늘의 일과",
  lower: "새 장면 2개가 열렸어요. 아침 조회부터 시작해요.",
  art: { TStamp(stamp: .maru, size: 64) },
  bottom: { TButton("일과 목표 바꾸기", variant: .secondary, size: .sm) { } }
)`,
            kotlin: `TScreenTop(
  upper = "11월 27일 금요일",
  title = "오늘의 일과",
  lower = "새 장면 2개가 열렸어요. 아침 조회부터 시작해요.",
  art = { TStamp(Stamps.Maru, size = 64.dp) },
  bottom = { TButton("일과 목표 바꾸기", size = ButtonSize.Sm, variant = ButtonVariant.Secondary, onPress = { }) },
)`,
          }}
        >
          <DeviceFrame height={416} scroll="none">
            <TopBar title="" titleAs="span" safeArea={false} onBack={() => toast('홈으로 돌아가요', { id: 'screentop-back' })} />
            <ScreenTop
              headingLevel={2}
              upperSubtitle="11월 27일 금요일"
              title="오늘의 일과"
              lowerSubtitle="새 장면 2개가 열렸어요. 아침 조회부터 시작해요."
              art={<Stamp stamp={maru} size={64} decorative />}
              bottom={
                <Button size="sm" variant="secondary" onClick={() => toast('일과 목표를 바꿔요', { id: 'screentop-goal' })}>
                  일과 목표 바꾸기
                </Button>
              }
            />
          </DeviceFrame>
        </Example>
      </Section>

      <Section title="조합" description="안 준 칸은 그리지 않습니다. 이미 가장자리 여백이 있는 칸 안이면 inset={false}.">
        <VariantGrid columns={2}>
          <Variant label="제목만">
            <ScreenTop headingLevel={3} title="단어장" className="w-full" />
          </Variant>
          <Variant label="아래 부제 + 링크">
            <ScreenTop
              headingLevel={3}
              title="이용권"
              lowerSubtitle="Plus 로 모든 학기를 볼 수 있어요."
              bottom={
                <Link
                  href="#screentop-plans"
                  variant="standalone"
                  onClick={(e) => {
                    e.preventDefault();
                    toast('요금제 화면으로 가요', { id: 'screentop-plans' });
                  }}
                >
                  요금제 보기
                </Link>
              }
              className="w-full"
            />
          </Variant>
          <Variant label="긴 제목 · 그림" note="좁은 폭에서 글이 줄을 바꾸고 그림은 그대로">
            <ScreenTop
              headingLevel={3}
              upperSubtitle="중학교 1학년 1학기"
              title="先輩にあいさつ — 처음 만난 선배에게 인사하기"
              art={<Stamp stamp={maru} size={64} decorative />}
              className="w-full"
            />
          </Variant>
          <Variant label="inset={false}">
            <ScreenTop headingLevel={3} inset={false} upperSubtitle="설정" title="알림" lowerSubtitle="인물 연락을 받을 시간을 정해요." className="w-full" />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '제목은 진짜 제목 요소(h1~h3)입니다. TopBar 가 이미 h1 이면 headingLevel={2}.',
            '읽는 순서는 보이는 순서와 같습니다 — 위 부제 → 제목 → 아래 부제 → 그림 → 버튼.',
            '그림이 뜻을 가지면 넘기는 쪽이 대체 글(alt · label)을 줍니다. 장식이면 숨깁니다.',
            '큰 글자 설정에서 글은 줄을 바꿔 높이가 늘고, 그림은 크기 그대로 오른쪽에 남습니다.',
          ]}
        />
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
