import { Button } from '@tenseigo/ui/actions/Button';
import { DeviceFrame } from '@tenseigo/ui/data-display/DeviceFrame';
import contract from '@tenseigo/ui/data-display/DeviceFrame.contract.json';
import { SegmentedControl } from '@tenseigo/ui/inputs/SegmentedControl';
import { modeVars } from '@tenseigo/ui/lib/modeVars';
import { AppScreen } from '@tenseigo/ui/navigation/AppScreen';
import { TopBar } from '@tenseigo/ui/navigation/TopBar';
import { useState, type ReactNode } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'DeviceFrame',
  category: 'data-display',
  order: 32,
  description: '미리보기 틀 — 휴대폰(태블릿) · 브라우저 창 모양 안에 화면 내용을 넣습니다. 백오피스의 학습 화면 미리보기와 메인 사이트의 앱 화면 소개에 씁니다. 기본 모양은 토큰 면과 선으로만 그리고, 실물 모양(variant="realistic")은 요즘 대표 휴대폰의 비율을 따릅니다. 어느 쪽이든 로고 · 상표는 그리지 않습니다.',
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

/** 화면 모드 바꾸기 + 그 모드로 감싼 칸 — 모드 · 계절은 틀 밖에서 감싼다(틀은 바꾸기 버튼을 갖지 않는다) */
function Themed({ className, children }: { className: string; children: ReactNode }) {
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
      <div data-theme={theme} style={modeVars(theme, 'spring')} className={className}>
        {children}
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
          description="기본 모양은 토큰 면과 선으로만 그린 가벼운 틀로, 화면 내용을 확인하는 미리보기(백오피스의 학습 화면 미리보기)에 씁니다. 디자인 기준 폭 390 의 휴대폰입니다. 위 상태 줄 · 아래 홈 표시만큼 화면 안쪽을 비우고(안전 영역 흉내), 안의 내용은 따로 굴러갑니다. 화면 모드 · 계절 바꾸기는 틀 밖에서 부르는 쪽이 modeVars 로 감싸 조합합니다."
          code={{
            web: `<div data-theme={theme} style={modeVars(theme, 'spring')}>
  <DeviceFrame>
    <SceneScreen />
  </DeviceFrame>
</div>`,
            swift: `TDeviceFrame {
  SceneScreen()
}
.tenseigo(theme: theme)   // 화면 모드는 틀 바깥에 — 화면 바탕 · 안전 영역도 이 모드를 따른다`,
            kotlin: `TenseigoTheme(theme = theme, season = Season.Spring) {
  TDeviceFrame {
    SceneScreen()
  }
}`,
          }}
        >
          <Themed className="flex w-full justify-center">
            <DeviceFrame>
              <SampleScreen />
            </DeviceFrame>
          </Themed>
        </Example>
        <Example
          title="실물 모양"
          description="실물 모양은 앱을 소개하는 화면(메인 사이트 첫 화면 · 앱 소개)에, 기본 모양은 화면 내용을 확인하는 미리보기(백오피스의 학습 화면 미리보기)에 씁니다. variant='realistic' 은 요즘 대표 휴대폰의 비율(화면 402 × 874)을 따라 금속 테 · 옆 버튼 · 화면 위 카메라 자리 · 상태 줄 · 홈 표시를 그립니다. 화면 폭은 size 의 폭(md 390 · sm 320)이고, 칸이 더 좁으면 모든 치수가 같은 비율로 줄어듭니다. 기기 몸체는 밝게 · 어둡게와 상관없이 어둡고, 상태 줄 · 홈 표시는 화면 내용의 모드를 따릅니다. safeArea 를 끄면 내용이 상태 줄 밑까지 깔립니다. 태블릿(lg)에는 실물 모양이 없어 기본 모양으로 그립니다."
          code={{
            web: `<div data-theme={theme} style={modeVars(theme, 'spring')}>
  <DeviceFrame variant="realistic">
    <SceneScreen />
  </DeviceFrame>
  <DeviceFrame variant="realistic" size="sm">
    <SceneScreen />
  </DeviceFrame>
</div>`,
            swift: `HStack(alignment: .top) {
  TDeviceFrame(variant: .realistic) { SceneScreen() }
  TDeviceFrame(variant: .realistic, size: .sm) { SceneScreen() }
}
.tenseigo(theme: theme)   // 몸체는 모드와 상관없이 어둡고, 상태 줄 · 홈 표시는 이 모드를 따른다`,
            kotlin: `TenseigoTheme(theme = theme, season = Season.Spring) {
  Row {
    TDeviceFrame(variant = DeviceVariant.Realistic) { SceneScreen() }
    TDeviceFrame(variant = DeviceVariant.Realistic, size = DeviceSize.Sm) { SceneScreen() }
  }
}`,
          }}
        >
          {/* md · sm 을 나란히 — 좁은 칸에서는 아래로 넘어간다 */}
          <Themed className="flex w-full flex-wrap items-start justify-center gap-6">
            <DeviceFrame variant="realistic">
              <SampleScreen />
            </DeviceFrame>
            <DeviceFrame variant="realistic" size="sm">
              <SampleScreen />
            </DeviceFrame>
          </Themed>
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
          <Variant label="realistic" note="실물 모양 — 상태 줄 아래부터 내용">
            <DeviceFrame variant="realistic" size="sm">
              <SampleScreen />
            </DeviceFrame>
          </Variant>
          <Variant label='realistic · safeArea={false}' note="내용이 상태 줄 밑까지">
            <DeviceFrame variant="realistic" size="sm" safeArea={false}>
              <SampleScreen />
            </DeviceFrame>
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="접근성">
        <A11yNotes
          items={[
            '틀은 이름 「휴대폰 미리보기」 · 「브라우저 미리보기」의 묶음(role=group)입니다. 상태 줄 · 홈 표시 · 주소 줄은 장식이라 읽지 않습니다. 실물 모양의 금속 테 · 옆 버튼 · 카메라 자리와 상태 줄의 시각 · 신호 표시도 장식이라 읽지 않습니다.',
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
