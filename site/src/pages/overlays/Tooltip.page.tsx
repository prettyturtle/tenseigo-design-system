import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { InlineAlert } from '@tenseigo/ui/feedback/InlineAlert';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { Tooltip } from '@tenseigo/ui/overlays/Tooltip';
import contract from '@tenseigo/ui/overlays/Tooltip.contract.json';
import { Captions, Rabbit, Repeat, Snail } from 'lucide-react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { TooltipBubble } from './OverlayMinis.tsx';

export const meta: PageMeta = {
  title: 'Tooltip',
  category: 'overlays',
  order: 5,
  description: '짧은 이름표. 마우스를 올리거나 키보드 포커스로, 터치에서는 길게 눌러 나타납니다. 터치 기기에는 마우스 올림이 없으므로 툴팁만이 정보를 얻는 길이 되면 안 됩니다.',
  status: 'stable',
};

const TOOLS = [
  { label: '다시 듣기', icon: Repeat },
  { label: '천천히 듣기', icon: Snail },
  { label: '빠르게 듣기', icon: Rabbit },
  { label: '글자로 보기', icon: Captions },
];

export default function TooltipPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Tooltip } from '@tenseigo/ui/overlays/Tooltip';" />

      <Section title="예제">
        <Example
          description="마우스를 0.5초 올리거나 Tab 으로 포커스하면 나타납니다. 휴대폰에서는 0.5초 길게 누르면 나타나고, 그 누름은 버튼을 누른 것으로 치지 않습니다. 툴팁 글은 버튼의 읽어 주는 이름과 같습니다."
          code={{
            web: `<Tooltip content="천천히 듣기"
  trigger={(p) => <IconButton {...p} label="천천히 듣기" icon={Snail} />} />`,
            swift: `TIconButton(label: "천천히 듣기", icon: TIcon.snail) { }
  .tTooltip("천천히 듣기")`,
            kotlin: `TTooltip(
  content = "천천히 듣기",
  trigger = { TIconButton(label = "천천히 듣기", icon = TIcons.Snail, onPress = { }) },
)`,
          }}
        >
          {TOOLS.map((t) => (
            <Tooltip key={t.label} content={t.label} trigger={(p) => <IconButton {...p} label={t.label} icon={t.icon} variant="tonal" onClick={() => toast(`${t.label} — 눌렀어요`, { id: 'tooltip-press' })} />} />
          ))}
        </Example>

        <Example
          title="자리"
          description="기본은 위. 위에 자리가 없으면 아래로 뒤집히고, 좌우는 화면 가장자리 안으로 당겨집니다."
          code={{
            web: `<Tooltip placement="bottom" content="아래에 이름표" trigger={(p) => <IconButton {...p} label="아래에 이름표" icon={Snail} />} />`,
            swift: `TIconButton(label: "아래에 이름표", icon: TIcon.snail) { }
  .tTooltip("아래에 이름표", placement: .bottom)`,
            kotlin: `TTooltip(placement = TTooltipPlacement.Bottom, content = "아래에 이름표",
  trigger = { TIconButton(label = "아래에 이름표", icon = TIcons.Snail, onPress = { }) })`,
          }}
        >
          <Tooltip content="위에 이름표 (기본)" trigger={(p) => <IconButton {...p} label="위에 이름표 (기본)" icon={Repeat} variant="outline" onClick={() => toast('위에 이름표 — 눌렀어요', { id: 'tooltip-press' })} />} />
          <Tooltip placement="bottom" content="아래에 이름표" trigger={(p) => <IconButton {...p} label="아래에 이름표" icon={Snail} variant="outline" onClick={() => toast('아래에 이름표 — 눌렀어요', { id: 'tooltip-press' })} />} />
        </Example>
      </Section>

      <Section title="쓰는 법">
        <VariantGrid columns={2}>
          <Variant label="이렇게" note="kind='label' — 아이콘 버튼의 이름을 눈으로">
            <div className="flex flex-col items-center gap-2">
              <TooltipBubble>천천히 듣기</TooltipBubble>
              <Tooltip content="천천히 듣기" trigger={(p) => <IconButton {...p} label="천천히 듣기" icon={Snail} variant="tonal" onClick={() => toast('천천히 듣기 — 눌렀어요', { id: 'tooltip-press' })} />} />
              <span className="mt-1 text-center text-caption text-text-muted">버튼 label 과 같은 글. 읽기 프로그램은 label 을 읽는다.</span>
            </div>
          </Variant>
          <Variant label="이렇게 하지 않기" note="툴팁에만 있는 설명 · 툴팁 안 버튼">
            <div className="flex flex-col items-center gap-2">
              {/* 따라 하면 안 되는 모습의 그림 — 누르거나 포커스할 수 없게 inert */}
              <div inert className="flex flex-col items-center gap-2">
                <TooltipBubble className="text-left">
                  0.75배로 천천히 들어요. 단어 사이도 넓어져요. <span className="underline underline-offset-2">바꾸기</span>
                </TooltipBubble>
                <IconButton label="듣기" icon={Snail} variant="tonal" />
              </div>
              <span className="mt-1 text-center text-caption text-text-muted">휴대폰 사용자는 못 본다. 설명은 화면 글자로, 버튼이 필요하면 Popover.</span>
            </div>
          </Variant>
        </VariantGrid>
        <InlineAlert className="mt-4" title="툴팁은 보조입니다">
          kind="description" 은 이름 외에 덧붙이는 설명을 읽기 프로그램에 이어 주지만, 그 설명도 화면 어딘가에 글자로 있어야 합니다.
        </InlineAlert>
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
