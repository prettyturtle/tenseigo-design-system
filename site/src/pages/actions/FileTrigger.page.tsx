import { Button } from '@tenseigo/ui/actions/Button';
import { FileTrigger } from '@tenseigo/ui/actions/FileTrigger';
import contract from '@tenseigo/ui/actions/FileTrigger.contract.json';
import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { Camera, Paperclip } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'FileTrigger',
  category: 'actions',
  order: 24,
  description: '파일 고르기 버튼. 눈에 보이는 버튼(Button · IconButton)이 기기의 파일 창을 엽니다. 받을 형식 · 여러 개 · 모바일 카메라를 정할 수 있습니다.',
  status: 'beta',
};

function PickDemo() {
  const [names, setNames] = useState<string[]>([]);
  return (
    <div className="flex flex-col items-center gap-3">
      <FileTrigger accept={['image/*']} multiple onSelect={(files) => setNames(files.map((f) => f.name))}>
        <Button variant="secondary" leadingIcon={Paperclip}>
          사진 선택
        </Button>
      </FileTrigger>
      <p aria-live="polite" className="text-caption text-text-muted">
        {names.length ? names.join(', ') : '선택한 파일이 없어요'}
      </p>
    </div>
  );
}

export default function FileTriggerPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { FileTrigger } from '@tenseigo/ui/actions/FileTrigger';" />
      <Section title="예제">
        <Example
          description="버튼 모양 · 누름 · 포커스는 감싼 버튼 그대로입니다. 끌어다 놓기까지 필요하면 백오피스 FileDropzone 을 씁니다."
          code={{
            web: `<FileTrigger accept={['image/*']} multiple onSelect={(files) => upload(files)}>
  <Button variant="secondary" leadingIcon={Paperclip}>사진 선택</Button>
</FileTrigger>`,
            swift: `TButton("사진 선택", variant: .secondary, leadingIcon: TIcon.paperclip) { picking = true }
  .fileImporter(isPresented: $picking, allowedContentTypes: [.image], allowsMultipleSelection: true) { upload($0) }`,
            kotlin: `val pick = rememberLauncherForActivityResult(GetMultipleContents()) { upload(it) }
TButton(text = "사진 선택", variant = TButtonVariant.Secondary, leadingIcon = TIcons.Paperclip, onPress = { pick.launch("image/*") })`,
          }}
        >
          <PickDemo />
        </Example>
      </Section>
      <Section title="변형">
        <VariantGrid columns={3}>
          <Variant label="Button">
            <FileTrigger accept={['.pdf']} onSelect={() => {}}>
              <Button variant="secondary">파일 선택</Button>
            </FileTrigger>
          </Variant>
          <Variant label="IconButton" note="capture=environment · 모바일은 뒤 카메라">
            <FileTrigger accept={['image/*']} capture="environment" onSelect={() => {}}>
              <IconButton label="사진 찍기" icon={Camera} variant="outline" />
            </FileTrigger>
          </Variant>
          <Variant label="disabled" note="감싼 버튼이 꺼지면 창도 안 열림">
            <FileTrigger onSelect={() => {}}>
              <Button variant="secondary" disabled>
                파일 선택
              </Button>
            </FileTrigger>
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="접근성">
        <A11yNotes
          items={[
            '키보드 · 읽어 주기는 감싼 버튼이 맡습니다. 숨긴 파일 입력은 탭 순서와 읽어 주기에서 빠집니다.',
            '버튼 이름에는 무엇을 고르는지 적습니다(「사진 선택」 · 「사진 찍기」).',
            'accept 는 파일 창의 거르기일 뿐이라 사용자가 「모든 파일」로 바꿀 수 있습니다. 형식 · 크기는 파일을 받는 서버에서 반드시 다시 확인합니다.',
            '같은 파일을 다시 골라도 onSelect 가 불립니다. 단 name 을 주어 폼으로 보낼 때는 고른 파일을 입력에 남겨 두므로, 같은 파일을 다시 고르면 알리지 않습니다.',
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
