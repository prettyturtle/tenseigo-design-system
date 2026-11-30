import { ImageCropper, type CropRect } from '@tenseigo/ui/inputs/ImageCropper';
import contract from '@tenseigo/ui/inputs/ImageCropper.contract.json';
import { useEffect, useState } from 'react';
import { asset, ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'ImageCropper',
  category: 'inputs',
  order: 32,
  description: '그림 자르기 — 정해진 비율의 틀 안에서 끌어 옮기고, 두 손가락 · 휠 · Slider 로 확대하고, 90° 씩 돌립니다. 결과는 원본 픽셀 칸이고, 그림 파일은 「적용」을 누를 때만 만듭니다.',
  status: 'beta',
};

function WithResult() {
  const [rect, setRect] = useState<CropRect | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => () => (url ? URL.revokeObjectURL(url) : undefined), [url]);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ImageCropper
        src={asset('/characters/sakura.png')}
        alt="사쿠라"
        shape="round"
        onCropChange={setRect}
        onApply={({ blob }) => setUrl(URL.createObjectURL(blob))}
        output={{ type: 'image/webp', quality: 0.9, maxWidth: 256 }}
      />
      <p className="font-mono text-caption text-text-muted">{rect ? `x ${Math.round(rect.x)} · y ${Math.round(rect.y)} · ${Math.round(rect.width)}×${Math.round(rect.height)} · ${rect.rotation}°` : '그림을 불러오는 중'}</p>
      {url && <img src={url} alt="자른 결과" className="size-16 rounded-full ring-1 ring-border" />}
    </div>
  );
}

export default function ImageCropperPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { ImageCropper } from '@tenseigo/ui/inputs/ImageCropper';" />
      <Section title="예제">
        <Example
          description="프로필 사진처럼 동그란 틀. 끌어 옮기고(한 손가락 · 마우스), 두 손가락 · 휠 · Slider 로 확대합니다. 아래 글은 onCropChange 가 주는 원본 픽셀 칸이고, 「적용」을 누를 때만 자른 그림 파일(Blob)을 만듭니다. 그림은 이 저장소의 인물 그림이고, 실제로는 사용자가 FileTrigger 로 고른 파일의 주소를 넘깁니다."
          code={{
            web: `<ImageCropper
  src={fileUrl}
  alt="프로필 사진"
  shape="round"
  onCropChange={setRect}
  onApply={({ blob, rect }) => upload(blob, rect)}
  output={{ type: 'image/webp', quality: 0.9, maxWidth: 256 }}
/>`,
            swift: `TImageCropper(image: picked, aspect: 1, shape: .round, crop: $crop) { result in
  upload(result.data, result.rect)
}`,
            kotlin: `TImageCropper(
  image = picked,
  aspect = 1f,
  shape = CropShape.Round,
  crop = crop,
  onCropChange = { crop = it },
  onApply = { result -> upload(result.bytes, result.rect) },
)`,
          }}
        >
          <WithResult />
        </Example>
        <Example
          title="가로로 긴 틀 (공지 이미지)"
          description="aspect 는 너비 / 높이입니다. 틀 밖으로 빈 곳이 보이지 않게 옮기기와 확대가 갇힙니다. 돌리면 원본에서의 칸도 함께 바뀝니다."
          code={{
            web: `<ImageCropper src={fileUrl} alt="공지 이미지" aspect={16 / 9} onCropChange={setRect} />`,
            swift: `TImageCropper(image: picked, aspect: 16 / 9, crop: $crop)`,
            kotlin: `TImageCropper(image = picked, aspect = 16f / 9f, crop = crop, onCropChange = { crop = it })`,
          }}
        >
          <ImageCropper className="w-full max-w-md" src={asset('/characters/daichi.png')} alt="다이치" aspect={16 / 9} />
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={3}>
          <Variant label="loading" note="그림을 받는 동안 Skeleton">
            <ImageCropper className="w-full" src={asset('/characters/kenta.png?slow')} alt="켄타" />
          </Variant>
          <Variant label="error" note="그림을 불러오지 못함">
            <ImageCropper className="w-full" src={asset('/characters/missing.png')} alt="없는 그림" onApply={() => {}} />
          </Variant>
          <Variant label="disabled">
            <ImageCropper className="w-full" src={asset('/characters/tanaka.png')} alt="다나카" disabled />
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="접근성">
        <A11yNotes
          items={[
            '틀은 이름 「자를 영역」의 묶음(role=group)이고 포커스를 받습니다. 화살표로 틀을 그 쪽으로 8 씩(Shift 는 32) 옮기고, + · − 로 확대 · 축소합니다. 안내 문장을 aria-describedby 로 읽습니다.',
            '끌기 · 두 손가락만이 유일한 길이 아닙니다 — 확대 Slider, 돌리기 · 초기화 버튼, 키보드로 같은 일을 합니다.',
            '그림 파일은 「적용」을 누를 때만 만듭니다. 다른 도메인 그림은 그 서버가 허락하고 crossOrigin 을 줄 때만 만들 수 있고, 안 되면 onApplyError 를 부릅니다.',
            '서버 첫 그림은 CSS 로 틀을 채우고, 틀 · 그림 크기는 화면이 뜬 뒤에 잽니다 — 하이드레이션 오류가 나지 않습니다.',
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
