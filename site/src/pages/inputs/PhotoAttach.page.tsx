import { PhotoAttach, type PhotoItem } from '@tenseigo/ui/inputs/PhotoAttach';
import contract from '@tenseigo/ui/inputs/PhotoAttach.contract.json';
import { useState } from 'react';
import { asset, ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'PhotoAttach',
  category: 'inputs',
  order: 32.6,
  description: '사진 첨부 칸 — 「사진 추가」 칸과 사진 격자. 사진마다 빼기 · 순서 손잡이, 첫 사진은 「대표」, 아래에 n/최대. 순서는 끌거나 키보드로 바꿉니다.',
  status: 'beta',
  isNew: true,
};

const SAMPLE: PhotoItem[] = [
  { id: 'sakura', src: asset('/characters/sakura.png'), alt: '사쿠라' },
  { id: 'kenta', src: asset('/characters/kenta.png'), alt: '켄타' },
  { id: 'tanaka', src: asset('/characters/tanaka.png'), alt: '다나카 선생님' },
];

function ReviewPhotosDemo() {
  const [items, setItems] = useState<PhotoItem[]>(SAMPLE);
  return (
    <div className="w-full max-w-md">
      <PhotoAttach label="리뷰 사진" value={items} onValueChange={setItems} max={5} help={`대표: ${items[0]?.alt ?? items[0]?.file?.name ?? '없음'}`} />
    </div>
  );
}

export default function PhotoAttachPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { PhotoAttach } from '@tenseigo/ui/inputs/PhotoAttach';" />
      <Section
        title="예제"
        description="「사진 추가」로 여러 장을 고를 수 있고, 남은 자리보다 많이 고르면 남은 만큼만 받습니다. 순서는 손잡이(왼쪽 위)를 끌거나, 손잡이에서 Space 로 들고 화살표로 옮긴 뒤 Space 로 놓습니다(Esc 취소) — SortableList 와 같은 안내를 읽어 줍니다. 첫 사진이 대표입니다."
      >
        <Example
          code={{
            web: `<PhotoAttach label="리뷰 사진" value={photos} onValueChange={setPhotos} max={5} />
// 새로 고른 사진은 { id, src: 'blob:…', file } — 올릴 때 file 을 보낸다
// 값에서 빠진 사진의 blob: 주소는 부품이 놓아준다. 화면을 떠나며 photos 를 버릴 때는 남은 blob: 주소를 URL.revokeObjectURL 로 놓아준다`,
            swift: `TPhotoAttach("리뷰 사진", value: $photos, max: 5)   // PhotosPicker + LazyVGrid`,
            kotlin: `TPhotoAttach(label = "리뷰 사진", value = photos, onValueChange = { photos = it }, max = 5)`,
          }}
        >
          <ReviewPhotosDemo />
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={2}>
          <Variant label="empty">
            <PhotoAttach className="w-full" label="사진" />
          </Variant>
          <Variant label="full" note="max=3">
            <PhotoAttach className="w-full" label="사진" defaultValue={SAMPLE} max={3} />
          </Variant>
          <Variant label="error">
            <PhotoAttach className="w-full" label="사진" status="error" help="사진을 1장 이상 올려 주세요" />
          </Variant>
          <Variant label="disabled">
            <PhotoAttach className="w-full" label="사진" defaultValue={SAMPLE.slice(0, 1)} disabled />
          </Variant>
        </VariantGrid>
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
