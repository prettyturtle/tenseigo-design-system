import { Button } from '@tenseigo/ui/actions/Button';
import { DeviceFrame } from '@tenseigo/ui/data-display/DeviceFrame';
import { AppScreen } from '@tenseigo/ui/navigation/AppScreen';
import { ScreenStack, type StackScreen } from '@tenseigo/ui/navigation/ScreenStack';
import contract from '@tenseigo/ui/navigation/ScreenStack.contract.json';
import { TopBar } from '@tenseigo/ui/navigation/TopBar';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'ScreenStack',
  category: 'navigation',
  order: 11,
  description: '학습 앱 화면을 쌓아 앞으로 · 뒤로 옮깁니다. 새 화면은 오른쪽에서 밀려오고 이전 화면은 살짝 왼쪽으로, 뒤로는 거꾸로 움직입니다. 돌아오면 스크롤 자리와 입력이 그대로입니다.',
  status: 'beta',
};

// 문서용 작은 시간표 — 실제 화면에서는 학기 시간표의 장면 목록
const SCENES = ['先輩に挨拶', '購買でパン', '図書室で静かに', '部活の見学', '放課後の教室', '雨の帰り道', '文化祭の準備', '期末テスト'];

function Demo() {
  const [path, setPath] = useState<string[]>([]);
  const back = () => setPath((p) => p.slice(0, -1));
  const screens: StackScreen[] = [
    {
      key: 'term',
      node: (
        <AppScreen contentAs="div" top={<TopBar title="1학기 시간표" titleAs="h2" safeArea={false} />}>
          <p className="text-caption text-text-muted">장면을 눌러 보세요. 이 목록을 굴린 자리는 돌아와도 그대로입니다.</p>
          <ul className="mt-3 flex flex-col gap-2">
            {SCENES.map((s, i) => (
              <li key={s}>
                <Button variant="secondary" block onClick={() => setPath([s])}>
                  {i + 1}. <span className="jp">{s}</span>
                </Button>
              </li>
            ))}
          </ul>
        </AppScreen>
      ),
    },
    ...path.map((s, depth) => ({
      key: `${depth}-${s}`,
      node: (
        <AppScreen contentAs="div" top={<TopBar title={s} subtitle={depth === 0 ? '장면 시작' : '장면 결과'} titleAs="h2" safeArea={false} onBack={back} />}>
          <p className="jp text-headline">{s}</p>
          <p className="mt-2 text-body text-text-muted">{depth === 0 ? '앞으로 가면 새 화면이 오른쪽에서 밀려옵니다.' : '뒤로 버튼을 누르면 거꾸로 움직입니다.'}</p>
          {depth === 0 && (
            <Button className="mt-6" block onClick={() => setPath((p) => [...p, s])}>
              다음 화면
            </Button>
          )}
        </AppScreen>
      ),
    })),
  ];
  return (
    <DeviceFrame height={536} scroll="none">
      <ScreenStack className="!h-full" screens={screens} />
    </DeviceFrame>
  );
}

export default function ScreenStackPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { ScreenStack } from '@tenseigo/ui/navigation/ScreenStack';" />

      <Section title="예제">
        <Example
          title="앞으로 · 뒤로"
          description="screens 끝에 화면을 더하면 앞으로, 끝을 빼면 뒤로 갑니다. 아래 화면은 지우지 않고 숨겨 두기만 해서, 돌아오면 굴린 자리와 입력이 남아 있습니다. 동작 줄이기에서는 자리를 옮기지 않고 투명도만 바뀝니다."
          code={{
            web: `const [path, setPath] = useState<string[]>([]);
<ScreenStack
  screens={[
    { key: 'term', node: <Timetable onOpen={(id) => setPath([id])} /> },
    ...path.map((id) => ({ key: id, node: <SceneStart id={id} onBack={() => setPath((p) => p.slice(0, -1))} /> })),
  ]}
/>`,
            swift: `@State private var path: [String] = []

NavigationStack(path: $path) {
  Timetable { id in path.append(id) }
    .navigationDestination(for: String.self) { id in SceneStart(id: id) }
}`,
            kotlin: `val nav = rememberNavController()
NavHost(
  nav, startDestination = "term",
  enterTransition = { slideInHorizontally(tween(400, easing = Emphasized)) { it } },
  exitTransition = { slideOutHorizontally(tween(400, easing = Emphasized)) { -it / 4 } },
  popEnterTransition = { slideInHorizontally(tween(400, easing = Emphasized)) { -it / 4 } },
  popExitTransition = { slideOutHorizontally(tween(400, easing = Emphasized)) { it } },
) {
  composable("term") { Timetable(onOpen = { nav.navigate("scene/$it") }) }
  composable("scene/{id}") { SceneStart(onBack = { nav.popBackStack() }) }
}`,
          }}
        >
          <Demo />
        </Example>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '맨 위 화면만 읽히고 누를 수 있습니다. 아래 화면과 나가는 중인 화면은 inert 라 Tab · 화면 낭독기에서 빠집니다.',
            '앞으로 가면 새 화면에 포커스가 옮겨 가고, 뒤로 오면 그 화면에서 마지막으로 머물던 곳(누른 버튼)으로 포커스가 돌아옵니다.',
            '뒤로 가기는 화면 안 TopBar 의 뒤로 버튼으로 합니다. 왼쪽 가장자리를 밀어 뒤로 가기는 아직 없습니다 — iOS Safari 가 같은 손짓을 브라우저 뒤로 가기로 씁니다.',
          ]}
        />
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/navigation/ScreenStack.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
