import { Image } from '@tenseigo/ui/data-display/Image';
import { Lightbox, type LightboxImage } from '@tenseigo/ui/overlays/Lightbox';
import contract from '@tenseigo/ui/overlays/Lightbox.contract.json';
import { useState } from 'react';
import { asset, ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'Lightbox',
  category: 'overlays',
  order: 21,
  description: '그림을 눌러 화면 가득 크게 보는 창. 닫기 버튼 · Esc · 아래로 밀기로 닫고, 여러 장이면 이전 · 다음 버튼이나 옆으로 밀어 넘깁니다. 집어서 확대는 아직 없습니다.',
  status: 'beta',
};

const PHOTOS: LightboxImage[] = [
  { src: asset('/characters/sakura.png'), alt: '사쿠라 — 분홍 머리의 소꿉친구', caption: '사쿠라 · 소꿉친구' },
  { src: asset('/characters/kenta.png'), alt: '켄타 — 같은 반 친구', caption: '켄타 · 같은 반' },
  { src: asset('/characters/daichi.png'), alt: '다이치 — 동아리 선배', caption: '다이치 · 선배' },
  { src: asset('/characters/tanaka.png'), alt: '다나카 — 담임 선생님', caption: '다나카 · 담임' },
];

function GalleryDemo() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  return (
    <div className="grid w-full max-w-120 grid-cols-4 gap-2">
      {PHOTOS.map((p, i) => (
        <Image
          key={p.src}
          src={p.src}
          alt={p.alt}
          ratio="3/4"
          onPress={() => {
            setIndex(i);
            setOpen(true);
          }}
        />
      ))}
      <Lightbox images={PHOTOS} open={open} index={index} onIndexChange={setIndex} onRequestClose={() => setOpen(false)} />
    </div>
  );
}

function SingleDemo() {
  const [open, setOpen] = useState(false);
  const photo = PHOTOS[1]!;
  return (
    <div className="w-40">
      <Image src={photo.src} alt={photo.alt} ratio="3/4" radius="lg" onPress={() => setOpen(true)} />
      <Lightbox images={[photo]} open={open} onRequestClose={() => setOpen(false)} />
    </div>
  );
}

export default function LightboxPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Lightbox } from '@tenseigo/ui/overlays/Lightbox';" />

      <Section title="예제">
        <Example
          title="여러 장 — 눌러서 크게"
          description="Image 에 onPress 를 주면 누를 수 있는 그림이 됩니다. 누른 순서를 index 로 넘겨 엽니다. 끝에서 다음을 누르면 처음으로 돌아갑니다."
          code={{
            web: `{photos.map((p, i) => (
  <Image key={p.src} src={p.src} alt={p.alt} ratio="3/4" onPress={() => { setIndex(i); setOpen(true); }} />
))}
<Lightbox images={photos} open={open} index={index} onIndexChange={setIndex} onRequestClose={() => setOpen(false)} />`,
            swift: `ForEach(photos.indices, id: \\.self) { i in
  TImage(src: photos[i].src, alt: photos[i].alt, ratio: 3.0 / 4.0) { index = i; open = true }
}
.tLightbox(isPresented: $open, images: photos, index: $index)`,
            kotlin: `photos.forEachIndexed { i, p ->
  TImage(src = p.src, alt = p.alt, ratio = 3f / 4f, onPress = { index = i; open = true })
}
TLightbox(open = open, images = photos, index = index, onIndexChange = { index = it }, onRequestClose = { open = false })`,
          }}
        >
          <GalleryDemo />
        </Example>

        <Example
          title="한 장"
          description="한 장이면 순서 · 이전 · 다음이 없습니다."
          code={{
            web: `<Image src={src} alt={alt} ratio="3/4" radius="lg" onPress={() => setOpen(true)} />
<Lightbox images={[{ src, alt }]} open={open} onRequestClose={() => setOpen(false)} />`,
            swift: `TImage(src: src, alt: alt, ratio: 3.0 / 4.0, radius: .lg) { open = true }
  .tLightbox(isPresented: $open, images: [.init(src: src, alt: alt)])`,
            kotlin: `TImage(src = src, alt = alt, ratio = 3f / 4f, radius = TImageRadius.Lg, onPress = { open = true })
TLightbox(open = open, images = listOf(TLightboxImage(src, alt)), onRequestClose = { open = false })`,
          }}
        >
          <SingleDemo />
        </Example>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            'Dialog 와 같은 모달 창입니다. 열리면 닫기 버튼으로 포커스가 가고, 뒤 화면은 막히며 구르지 않습니다. 닫히면 누른 그림으로 포커스가 돌아갑니다.',
            'Esc(뒤로 가기)로 닫고, ←→ 키로 이전 · 다음 그림으로 넘깁니다. Tab 은 창 안을 돕니다.',
            '넘길 때마다 「4개 중 2번째 이미지」와 대체 글을 조용히 읽어 줍니다.',
            '아래로 밀기 · 옆으로 밀기에는 닫기 · 이전 · 다음 버튼이 늘 함께 있습니다. 동작 줄이기에서는 그림이 끌리지 않고 버튼과 키만 씁니다.',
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
