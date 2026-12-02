import { Button } from '@tenseigo/ui/actions/Button';
import { DeviceFrame } from '@tenseigo/ui/data-display/DeviceFrame';
import contract from '@tenseigo/ui/data-display/DeviceFrame.contract.json';
import { SegmentedControl } from '@tenseigo/ui/inputs/SegmentedControl';
import { modeVars } from '@tenseigo/ui/lib/modeVars';
import { AppScreen } from '@tenseigo/ui/navigation/AppScreen';
import { TopBar } from '@tenseigo/ui/navigation/TopBar';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'DeviceFrame',
  category: 'data-display',
  order: 32,
  description: '미리보기 틀 — 휴대폰(태블릿) · 브라우저 창 모양 안에 화면 내용을 넣습니다. 백오피스의 학습 화면 미리보기와 메인 사이트의 앱 화면 소개에 씁니다. 실제 기기 · 상표 그림은 쓰지 않습니다.',
  status: 'beta',
};

/** 문서용 작은 화면 — 실제로는 미리볼 화면 부품을 그대로 넣습니다 */
function SampleScreen() {
  return (
    <div className="flex min-h-full flex-col gap-3 p-4">
      <p className="text-caption font-semibold text-text-muted">오늘 남은 장면 2</p>
      <div className="rounded-lg bg-surface p-4 shadow-1 ring-1 ring-border">
        <p className="jp text-ja-line text-text">はじめまして</p>
        <p className="text-label text-text-muted">처음 뵙겠습니다</p>
      </div>
      <div className="mt-auto">
        <Button variant="primary" block>
          다음
        </Button>
      </div>
    </div>
  );
}

function Composed() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <SegmentedControl
        label="화면 모드"
        options={[
          { value: 'light', label: '밝게' },
          { value: 'dark', label: '어둡게' },
        ]}
        value={theme}
        onValueChange={(v) => setTheme(v as 'light' | 'dark')}
      />
      {/* 모드 · 계절은 틀 밖에서 감싼다 — 틀은 바꾸기 버튼을 갖지 않는다 */}
      <div data-theme={theme} style={modeVars(theme, 'spring')} className="flex w-full justify-center">
        <DeviceFrame>
          <SampleScreen />
        </DeviceFrame>
      </div>
    </div>
  );
}

export default function DeviceFramePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { DeviceFrame } from '@tenseigo/ui/data-display/DeviceFrame';" />
      <Section title="예제">
        <Example
          description="기본은 디자인 기준 폭 390 의 휴대폰입니다. 위 상태 줄 · 아래 홈 표시만큼 화면 안쪽을 비우고(안전 영역 흉내), 안의 내용은 따로 굴러갑니다. 화면 모드 · 계절 바꾸기는 틀 밖에서 부르는 쪽이 modeVars 로 감싸 조합합니다."
          code={{
            web: `<div data-theme={theme} style={modeVars(theme, 'spring')}>
  <DeviceFrame>
    <SceneScreen />
  </DeviceFrame>
</div>`,
            swift: `TDeviceFrame {
  SceneScreen()
    .tenseigo(theme: theme)   // 화면 모드는 안쪽 내용에 건다
}`,
            kotlin: `TenseigoTheme(theme = theme, season = Season.Spring) {
  TDeviceFrame {
    SceneScreen()
  }
}`,
          }}
        >
          <Composed />
        </Example>
        <Example
          align="stretch"
          title="브라우저 창"
          description="device=browser 는 주소 줄이 있는 창입니다. url 은 보이기만 하는 글자이고, 높이는 내용 높이(height 로 고정 가능)입니다. 최대 폭은 화면 너비 토큰(sm 640 · md 768 · lg 1024)이고 칸이 더 좁으면 줄어듭니다."
          code={{
            web: `<DeviceFrame device="browser" url="tenseigo.app/pricing" size="md" height={320}>
  <PricingSection />
</DeviceFrame>`,
            swift: `TDeviceFrame(device: .browser, url: "tenseigo.app/pricing", size: .md, height: 320) {
  PricingSection()
}`,
            kotlin: `TDeviceFrame(device = DeviceKind.Browser, url = "tenseigo.app/pricing", size = DeviceSize.Md, height = 320.dp) {
  PricingSection()
}`,
          }}
        >
          <div className="flex justify-center">
            <DeviceFrame device="browser" url="tenseigo.app/learn" height={320}>
              <SampleScreen />
            </DeviceFrame>
          </div>
        </Example>
        <Example
          title="높이 고정 · 안쪽이 스스로 굴러감"
          description="height 를 주면 기기 비율 대신 그 높이로 섭니다 — 안의 내용이 바뀌어도 틀이 들썩이지 않습니다. 안에 AppScreen · ScreenStack 처럼 스스로 굴러가는 화면을 넣을 때는 scroll='none' 으로 틀의 굴림을 끕니다(굴림 칸이 겹치지 않게)."
          code={{
            web: `<DeviceFrame height={480} scroll="none">
  <AppScreen scroll="self" className="!h-full" top={<TopBar title="단어장" />}>
    <Words />
  </AppScreen>
</DeviceFrame>`,
            swift: `TDeviceFrame(height: 480, scroll: .none) {
  TAppScreen(top: { TTopBar(title: "단어장") }) { Words() }
}`,
            kotlin: `TDeviceFrame(height = 480.dp, scroll = DeviceScroll.None) {
  TAppScreen(topBar = { TTopBar(title = "단어장") }) { Words() }
}`,
          }}
        >
          <DeviceFrame height={480} scroll="none">
            <AppScreen scroll="self" contentAs="div" padded={false} className="!h-full" top={<TopBar title="단어장" titleAs="h2" safeArea={false} />}>
              {[0, 1, 2].map((i) => (
                <SampleScreen key={i} />
              ))}
            </AppScreen>
          </DeviceFrame>
        </Example>
      </Section>
      <Section title="크기">
        <VariantGrid columns={3}>
          <Variant label="sm" note="320 — 가장 좁은 휴대폰">
            <DeviceFrame size="sm">
              <SampleScreen />
            </DeviceFrame>
          </Variant>
          <Variant label="md" note="390 — 디자인 기준 폭">
            <DeviceFrame size="md">
              <SampleScreen />
            </DeviceFrame>
          </Variant>
          <Variant label="safeArea={false}" note="여백 · 장식 없이">
            <DeviceFrame size="sm" safeArea={false}>
              <SampleScreen />
            </DeviceFrame>
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="접근성">
        <A11yNotes
          items={[
            '틀은 이름 「휴대폰 미리보기」 · 「브라우저 미리보기」의 묶음(role=group)입니다. 상태 줄 · 홈 표시 · 주소 줄은 장식이라 읽지 않습니다.',
            '화면은 따로 굴러가는 칸이라 Tab 으로 들어가 화살표 · Page Up/Down 으로 굴립니다.',
            '실제 휴대폰의 안전 영역(env(safe-area-inset-*))은 바꾸지 못합니다. 안에서 여백이 필요하면 --device-safe-top · --device-safe-bottom 을 읽습니다.',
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
