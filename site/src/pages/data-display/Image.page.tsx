import { Image } from '@tenseigo/ui/data-display/Image';
import contract from '@tenseigo/ui/data-display/Image.contract.json';
import { Button } from '@tenseigo/ui/actions/Button';
import { Badge } from '@tenseigo/ui/feedback/Badge';
import { Lightbox, type LightboxImage } from '@tenseigo/ui/overlays/Lightbox';
import { useState } from 'react';
import { asset, ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'Image',
  category: 'data-display',
  order: 20,
  description: '비율이 정해진 그림. 받기 전에도 같은 자리를 잡아 화면이 들썩이지 않고, 받는 동안은 Skeleton, 실패하면 아이콘으로 바뀝니다. 누를 수 있게 하면 크게 보기 버튼이 됩니다.',
  status: 'beta',
};

// 받지 못하는 그림 — 주소가 그림이 아니라 바로 실패한다(없는 주소처럼 네트워크 오류를 남기지 않는다)
const BROKEN = 'data:,';

/** 「다시 받기」로 새 주소를 줘서 받는 동안의 Skeleton 을 다시 본다 */
function ReloadDemo() {
  const [n, setN] = useState(0);
  return (
    <div className="flex w-full max-w-60 flex-col gap-3">
      <Image key={n} src={`${asset('/characters/sakura.png')}?v=${n}`} alt="사쿠라 — 분홍 머리의 소꿉친구" ratio="3/4" />
      <Button variant="secondary" size="sm" onClick={() => setN(n + 1)}>
        다시 받기
      </Button>
    </div>
  );
}

const ALBUM: LightboxImage[] = [
  { src: asset('/characters/sakura.png'), alt: '사쿠라 — 분홍 머리의 소꿉친구', caption: '사쿠라 · 소꿉친구' },
  { src: asset('/characters/kenta.png'), alt: '켄타 — 같은 반 친구', caption: '켄타 · 같은 반' },
  { src: asset('/characters/daichi.png'), alt: '다이치 — 동아리 선배', caption: '다이치 · 선배' },
  { src: asset('/characters/tanaka.png'), alt: '다나카 — 담임 선생님', caption: '다나카 · 담임' },
  { src: asset('/video/otsukaresama-poster.jpg'), alt: '퇴근길에 인사하는 장면', caption: 'お疲れさま 장면' },
];
const SHOWN = 3;

/** 앞 세 장만 보이고 남은 장수는 마지막 칸에 「+N」으로 — 어느 칸을 눌러도 그 사진부터 크게 본다 */
function PhotoGridDemo() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const more = ALBUM.length - SHOWN;
  return (
    <div className="grid w-full max-w-90 grid-cols-3 gap-1.5">
      {ALBUM.slice(0, SHOWN).map((p, i) => {
        const last = i === SHOWN - 1 && more > 0;
        return (
          <Image
            key={p.src}
            src={p.src}
            alt={p.alt}
            ratio="1/1"
            objectPosition="top"
            pressLabel={last ? `사진 ${more}장 더 보기` : undefined}
            onPress={() => {
              setIndex(i);
              setOpen(true);
            }}
            overlay={
              last && (
                <span className="grid size-full place-items-center bg-scrim">
                  <Badge tone="accent" size="md">{`+${more}`}</Badge>
                </span>
              )
            }
          />
        );
      })}
      <Lightbox images={ALBUM} open={open} index={index} onIndexChange={setIndex} onRequestClose={() => setOpen(false)} />
    </div>
  );
}

export default function ImagePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Image } from '@tenseigo/ui/data-display/Image';" />

      <Section title="예제">
        <Example
          title="비율 고정"
          description="ratio 로 자리를 먼저 잡습니다. 받는 동안 Skeleton 이 숨 쉬고, 받으면 투명도로 나타납니다. alt 는 반드시 줍니다(꾸밈 그림이면 빈 글)."
          code={{
            web: `<Image src="/characters/sakura.png" alt="사쿠라 — 분홍 머리의 소꿉친구" ratio="3/4" />`,
            swift: `TImage(src: "/characters/sakura.png", alt: "사쿠라 — 분홍 머리의 소꿉친구", ratio: 3.0 / 4.0)`,
            kotlin: `TImage(src = "/characters/sakura.png", alt = "사쿠라 — 분홍 머리의 소꿉친구", ratio = 3f / 4f)`,
          }}
        >
          <ReloadDemo />
        </Example>

        <Example
          title="불러오지 못했을 때"
          description="그림을 숨기고 가운데 아이콘을 보여 줍니다. 읽어 주는 이름은 「대체 글 (이미지를 불러오지 못했어요)」입니다. fallback 으로 아이콘 대신 다른 내용을 그릴 수도 있습니다."
          code={{
            web: `<Image src={src} alt="교실 배경" ratio="16/9" />
<Image src={src} alt="교실 배경" ratio="16/9" fallback={<span>배경 없음</span>} />`,
            swift: `TImage(src: src, alt: "교실 배경", ratio: 16.0 / 9.0)
TImage(src: src, alt: "교실 배경", ratio: 16.0 / 9.0) { Text("배경 없음") }`,
            kotlin: `TImage(src = src, alt = "교실 배경", ratio = 16f / 9f)
TImage(src = src, alt = "교실 배경", ratio = 16f / 9f, fallback = { Text(text = "배경 없음") })`,
          }}
        >
          <div className="grid w-full max-w-120 grid-cols-2 gap-3">
            <Image src={BROKEN} alt="교실 배경" ratio="16/9" />
            <Image
              src={BROKEN}
              alt="교실 배경"
              ratio="16/9"
              fallback={<span className="text-caption text-text-muted">배경 없음</span>}
            />
          </div>
        </Example>
      </Section>

      <Section title="비율을 모를 때 · 맞출 자리" description="올린 사진처럼 비율을 모르면 ratio 를 'natural' 로 줍니다. 받으면 그림 제 비율로 서고, 최대 크기는 className(max-h-* 등)으로 칸에 줍니다. 받기 전 자리는 1/1 이라 받는 순간 높이가 바뀌므로, 비율을 알면 ratio 를 주는 편이 낫습니다. objectPosition 은 잘리는 그림에서 남길 자리를 정합니다(인물 얼굴은 'top').">
        <Example
          code={{
            web: `<Image src={upload.url} alt={upload.alt} ratio="natural" className="max-h-60" />
<Image src="/characters/sakura.png" alt="사쿠라" ratio="1/1" objectPosition="top" />`,
            swift: `TImage(src: upload.url, alt: upload.alt, ratio: .natural).frame(maxHeight: 240)
TImage(src: "/characters/sakura.png", alt: "사쿠라", ratio: 1, alignment: .top)`,
            kotlin: `TImage(src = upload.url, alt = upload.alt, ratio = TImageRatio.Natural, modifier = Modifier.heightIn(max = 240.dp))
TImage(src = "/characters/sakura.png", alt = "사쿠라", ratio = 1f, alignment = Alignment.TopCenter)`,
          }}
        >
          <div className="flex flex-wrap items-start gap-4">
            <div className="w-60">
              <Image src={asset('/characters/sakura.png')} alt="사쿠라 — 분홍 머리의 소꿉친구" ratio="natural" className="max-h-60" />
            </div>
            <div className="w-30">
              <Image src={asset('/characters/sakura.png')} alt="사쿠라 얼굴" ratio="1/1" objectPosition="top" />
            </div>
          </div>
        </Example>
      </Section>
      <Section title="채우기 · 모서리">
        <VariantGrid columns={4}>
          <Variant label="fit=cover" note="기본 — 칸을 덮고 넘치는 쪽을 자름">
            <div className="w-28">
              <Image src={asset('/characters/kenta.png')} alt="켄타" ratio="1/1" />
            </div>
          </Variant>
          <Variant label="fit=contain" note="다 보이게 — 남는 자리는 부모 바탕">
            <div className="w-28 rounded-md bg-surface-2">
              <Image src={asset('/characters/kenta.png')} alt="켄타" ratio="1/1" fit="contain" />
            </div>
          </Variant>
          <Variant label="radius=full" note="얼굴 사진">
            <div className="w-28">
              <Image src={asset('/characters/daichi.png')} alt="다이치" ratio="1/1" radius="full" />
            </div>
          </Variant>
          <Variant label="radius=none">
            <div className="w-28">
              <Image src={asset('/characters/tanaka.png')} alt="다나카" ratio="1/1" radius="none" />
            </div>
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="만들어 쓰는 예" description="새 부품 없이 Image · Lightbox · Badge 를 조합합니다.">
        <Example
          title="사진 격자 — 「+N」과 크게 보기"
          description="앞 세 장만 보이고, 남은 장수는 마지막 칸에 「+2」로 겹쳐 보입니다(overlay — 그림 칸 안이라 모서리 · 눌림 크기를 함께합니다). 어느 칸을 눌러도 그 사진부터 크게 보고, 옆으로 밀어 나머지 사진까지 넘깁니다. 마지막 칸의 읽어 주는 이름은 「사진 2장 더 보기」입니다."
          code={{
            web: `const SHOWN = 3;
const more = photos.length - SHOWN;

{photos.slice(0, SHOWN).map((p, i) => {
  const last = i === SHOWN - 1 && more > 0;
  return (
    <Image key={p.src} src={p.src} alt={p.alt} ratio="1/1"
      pressLabel={last ? \`사진 \${more}장 더 보기\` : undefined}
      onPress={() => { setIndex(i); setOpen(true); }}
      overlay={last && (
        <span className="grid size-full place-items-center bg-scrim">
          <Badge tone="accent" size="md">{\`+\${more}\`}</Badge>
        </span>
      )} />
  );
})}
<Lightbox images={photos} open={open} index={index} onIndexChange={setIndex} onRequestClose={() => setOpen(false)} />`,
            swift: `@Environment(\\.tenseigo) private var ts
let shown = 3
var more: Int { photos.count - shown }

LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 6), count: shown), spacing: 6) {
  ForEach(0..<min(shown, photos.count), id: \\.self) { i in
    let last = i == shown - 1 && more > 0
    TImage(src: photos[i].src, alt: photos[i].alt, ratio: 1, alignment: .top,
           pressLabel: last ? "사진 \\(more)장 더 보기" : nil,
           overlay: { if last { ZStack { ts.colors.scrim; TBadge("+\\(more)", tone: .accent, size: .md) } } }
    ) { index = i; open = true }
  }
}
.tLightbox(isPresented: $open, images: photos, index: $index)`,
            kotlin: `val shown = 3
val more = photos.size - shown

LazyVerticalGrid(columns = GridCells.Fixed(shown), horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
  itemsIndexed(photos.take(shown)) { i, p ->
    val last = i == shown - 1 && more > 0
    TImage(src = p.src, alt = p.alt, ratio = 1f, alignment = Alignment.TopCenter,
      pressLabel = if (last) "사진 \${more}장 더 보기" else null, onPress = { index = i; open = true },
      overlay = if (last) {
        { Box(Modifier.fillMaxSize().background(Tenseigo.colors.scrim), contentAlignment = Alignment.Center) { TBadge(text = "+\$more", tone = TBadgeTone.Accent, size = TBadgeSize.Md) } }
      } else null)
  }
}
TLightbox(open = open, images = photos, index = index, onIndexChange = { index = it }, onRequestClose = { open = false })`,
          }}
        >
          <PhotoGridDemo />
        </Example>

        <Example
          title="그림 격자 — 칸 최소 폭으로"
          description="Image 는 칸 폭을 채우고 ratio 로 높이를 정하므로 칸 폭이 곧 그림 크기입니다. 화면 너비별 열 개수(md:grid-cols-3 처럼)로 짜면 넓은 화면에서 그림이 지나치게 커집니다. 칸 최소 폭을 정하고 auto-fill 로 채우면 화면이 넓을수록 크기는 그대로 두고 열만 늘어납니다. 카드 안의 그림도 같습니다(Card 문서 「그림 카드 격자」)."
          code={{
            web: `<ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,calc(var(--spacing)*45)),1fr))] gap-4">
  {photos.map((p) => (
    <li key={p.src} className="min-w-0">
      <Image src={p.src} alt={p.alt} ratio="1/1" />
    </li>
  ))}
</ul>`,
            swift: `LazyVGrid(columns: [GridItem(.adaptive(minimum: 180), spacing: TenseigoSpace.s4)], spacing: TenseigoSpace.s4) {
  ForEach(photos) { p in TImage(src: p.src, alt: p.alt, ratio: 1) }
}`,
            kotlin: `LazyVerticalGrid(
  columns = GridCells.Adaptive(minSize = 180.dp),
  horizontalArrangement = Arrangement.spacedBy(TenseigoSpace.s4),
  verticalArrangement = Arrangement.spacedBy(TenseigoSpace.s4),
) {
  items(photos, key = { it.src }) { p -> TImage(src = p.src, alt = p.alt, ratio = 1f) }
}`,
          }}
        >
          <ul className="grid w-full grid-cols-[repeat(auto-fill,minmax(min(100%,calc(var(--spacing)*45)),1fr))] gap-4">
            {[asset('/characters/sakura.png'), asset('/characters/kenta.png'), asset('/characters/daichi.png'), asset('/characters/tanaka.png')].map((src) => (
              <li key={src} className="min-w-0">
                <Image src={src} alt="" ratio="1/1" objectPosition="top" />
              </li>
            ))}
          </ul>
        </Example>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            'alt 는 필수입니다. 내용을 전하는 그림이면 그 내용을, 꾸밈 그림이면 빈 글을 줍니다(빈 글이면 실패 아이콘도 숨깁니다).',
            '받는 동안 칸에 aria-busy 가 걸리고 Skeleton 은 숨깁니다.',
            'onPress 를 주면 버튼이 되고 이름은 기본 「대체 글 크게 보기」입니다. 누르는 모양 · 포커스 고리는 다른 버튼과 같습니다.',
            '서버가 그린 첫 화면은 늘 「받는 중」입니다. 하이드레이션 전에 이미 받았거나 실패한 그림은 화면이 뜬 뒤 그림 상태를 읽어 맞추므로 하이드레이션 경고가 나지 않습니다.',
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
