import { Image } from '@tenseigo/ui/data-display/Image';
import { VideoDialog } from '@tenseigo/ui/marketing/VideoDialog';
import { useState } from 'react';
import contract from '@tenseigo/ui/marketing/VideoDialog.contract.json';
import { asset, ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'VideoDialog',
  category: 'marketing',
  order: 15,
  description: '미리보기 그림을 누르면 확인 창 안에서 영상을 엽니다. 저절로 재생하지 않고, 닫으면 영상이 멈추며 포커스는 미리보기로 돌아갑니다. 예제 영상은 이 저장소의 인물 그림과 음성으로 만든 3초짜리 견본입니다.',
  status: 'beta',
};

const CAPTIONS = [
  { src: asset('/video/otsukaresama.ja.vtt'), srcLang: 'ja', label: '日本語', default: true },
  { src: asset('/video/otsukaresama.ko.vtt'), srcLang: 'ko', label: '한국어' },
];

/** 눌러야 불러오는 외부 콘텐츠 — 누르기 전에는 외부 주소에 아무것도 요청하지 않는다 */
function ClickToLoad() {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="w-full max-w-120">
      {loaded ? (
        // 예제는 이 저장소의 견본 영상 — 실제로는 영상 서비스의 퍼가기 주소(youtube-nocookie.com/embed/… 등)
        <iframe
          title="사쿠라의 한마디"
          src={asset('/video/otsukaresama.webm')}
          allow="autoplay; fullscreen; picture-in-picture"
          className="block aspect-video w-full rounded-lg border-0 bg-surface-2"
        />
      ) : (
        <div className="flex flex-col gap-2">
          <Image src={asset('/video/otsukaresama-poster.jpg')} alt="" ratio="16/9" radius="lg" onPress={() => setLoaded(true)} pressLabel="사쿠라의 한마디 영상 불러오기" />
          <p className="text-caption text-text-muted">누르면 외부 영상 서비스의 영상을 불러와요. 그 서비스의 쿠키가 저장될 수 있어요.</p>
        </div>
      )}
    </div>
  );
}

export default function VideoDialogPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { VideoDialog } from '@tenseigo/ui/marketing/VideoDialog';" />

      <Section title="예제">
        <Example
          title="소개 영상"
          description="실제 화면에서는 소개 영상 · 미리보기 그림 · 자막 파일(WebVTT)을 넘깁니다. 말이 있는 영상이면 자막을 꼭 넣습니다."
          code={{
            web: `<VideoDialog
  title="사쿠라의 한마디"
  description="수업이 끝나면 사쿠라가 인사를 건네요."
  src="/video/otsukaresama.webm"
  poster="/video/otsukaresama-poster.jpg"
  captions={[
    { src: '/video/otsukaresama.ja.vtt', srcLang: 'ja', label: '日本語', default: true },
    { src: '/video/otsukaresama.ko.vtt', srcLang: 'ko', label: '한국어' },
  ]}
/>`,
            swift: `TVideoDialog(title: "사쿠라의 한마디", src: videoURL, poster: posterURL,
  captions: [.init(src: jaVTT, srcLang: "ja", label: "日本語", isDefault: true)])`,
            kotlin: `TVideoDialog(title = "사쿠라의 한마디", src = videoUri, poster = posterUri,
  captions = listOf(TVideoCaptions(src = jaVtt, srcLang = "ja", label = "日本語", default = true)))`,
          }}
        >
          <div className="w-full max-w-120">
            <VideoDialog
              title="사쿠라의 한마디"
              description="수업이 끝나면 사쿠라가 인사를 건네요."
              src={asset('/video/otsukaresama.webm')}
              poster={asset('/video/otsukaresama-poster.jpg')}
              captions={CAPTIONS}
            />
          </div>
        </Example>
      </Section>

      <Section title="제자리 재생 (inline)">
        <Example
          description="inline 이면 창을 열지 않습니다. 미리보기를 누르면 같은 자리가 영상으로 바뀌어 바로 재생하고, 포커스가 영상으로 가 Space 로 멈출 수 있습니다. 누르기 전에는 재생하지 않습니다."
          code={{
            web: `<VideoDialog inline title="사쿠라의 한마디" src="/video/otsukaresama.webm" poster="/video/otsukaresama-poster.jpg" captions={captions} />`,
            swift: `TVideoDialog(title: "사쿠라의 한마디", src: videoURL, poster: posterURL, captions: captions, inline: true)`,
            kotlin: `TVideoDialog(title = "사쿠라의 한마디", src = videoUri, poster = posterUri, captions = captions, inline = true)`,
          }}
        >
          <div className="w-full max-w-120">
            <VideoDialog inline title="사쿠라의 한마디" src={asset('/video/otsukaresama.webm')} poster={asset('/video/otsukaresama-poster.jpg')} captions={CAPTIONS} />
          </div>
        </Example>
      </Section>

      <Section title="만들어 쓰는 예">
        <Example
          title="눌러야 불러오는 외부 콘텐츠"
          description="유튜브 · 지도처럼 다른 회사의 화면을 넣을 때는 처음에 미리보기 그림만 둡니다. 누른 뒤에야 iframe 을 넣어, 보지 않는 사람에게는 외부 요청과 쿠키가 생기지 않습니다. 미리보기는 Image(onPress)이고 버튼 이름에 무엇을 불러오는지 적습니다."
          code={{
            web: `const [loaded, setLoaded] = useState(false);

loaded ? (
  <iframe title="사쿠라의 한마디" src="https://www.youtube-nocookie.com/embed/{영상 ID}?autoplay=1"
    allow="autoplay; fullscreen; picture-in-picture" className="aspect-video w-full rounded-lg" />
) : (
  <>
    <Image src={poster} alt="" ratio="16/9" radius="lg" onPress={() => setLoaded(true)} pressLabel="사쿠라의 한마디 영상 불러오기" />
    <p className="text-caption text-text-muted">누르면 외부 영상 서비스의 영상을 불러와요. 그 서비스의 쿠키가 저장될 수 있어요.</p>
  </>
)`,
            swift: `// 앱은 누른 뒤에 WKWebView 를 만든다 — 그 전에는 미리보기 그림만
if loaded { EmbedWebView(url: embedURL).aspectRatio(16/9, contentMode: .fit) }
else { TImage(src: poster, alt: "", ratio: 16.0 / 9.0, radius: .lg, pressLabel: "사쿠라의 한마디 영상 불러오기") { loaded = true } }`,
            kotlin: `// 앱은 누른 뒤에 WebView 를 만든다 — 그 전에는 미리보기 그림만
if (loaded) AndroidView(factory = { WebView(it).apply { loadUrl(embedUrl) } }, Modifier.aspectRatio(16f / 9f))
else TImage(url = poster, ratio = 16f / 9f, radius = TImageRadius.Lg, pressLabel = "사쿠라의 한마디 영상 불러오기", onPress = { loaded = true })`,
          }}
        >
          <ClickToLoad />
        </Example>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '미리보기는 버튼 하나이고 이름은 「{제목} 영상 재생」입니다. 가운데 재생 표시는 장식입니다.',
            '창이 열리면 영상에 포커스가 가 Space 로 바로 재생합니다. 저절로 재생하지 않아 소리가 갑자기 나지 않습니다.',
            'Esc · 「닫기」 · 바깥 누름으로 닫으면 영상이 멈추고 포커스는 미리보기 버튼으로 돌아갑니다.',
            '자막(kind="captions")을 넘기면 영상의 기본 조작 막대에서 켜고 끌 수 있습니다.',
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
