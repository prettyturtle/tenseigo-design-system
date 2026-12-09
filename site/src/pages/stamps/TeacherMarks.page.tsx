import { Button } from '@tenseigo/ui/actions/Button';
import { RubyText } from '@tenseigo/ui/learning/RubyText';
import { check, maru, Stamp, type StampDefinition } from '@tenseigo/ui/learning/Stamp';
import { teacherMarks } from '@tenseigo/ui/stamps/TeacherMarks';
import contract from '@tenseigo/ui/stamps/TeacherMarks.contract.json';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { Choice, ReplayButton, StampTile, useReplay } from './StampKit.tsx';

export const meta: PageMeta = {
  title: 'TeacherMarks',
  category: 'stamps',
  order: 0.5,
  description: '채점 표시 (선생님 빨간 펜) — ◎ 아주 잘함 · △ 부분 정답 · ☆ 별 · 큰 하나마루 · くるくる · 물결 밑줄 · 화살표 · 「」. 기본 ○ ✓ 💮 와 같은 굵기·색으로, 테두리 없이 펜 한두 획에 그어집니다.',
  status: 'beta',
};

const MARKS = Object.values(teacherMarks);
const MARK_SIZES = [
  { value: 32, label: '32' },
  { value: 64, label: '64' },
  { value: 120, label: '120' },
];

function Gallery() {
  const [round, replay] = useReplay();
  const [size, setSize] = useState(64);
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Choice label="표시 크기" value={size} options={MARK_SIZES} onChange={setSize} />
        <span className="flex-1" />
        <ReplayButton onClick={replay} label="모두 다시 긋기" />
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {MARKS.map((s, i) => (
          <StampTile key={s.id} stamp={s} size={size} round={round} delay={i * 140} />
        ))}
      </div>
    </>
  );
}

const ROWS: { q: string; a: string; good?: string; rest?: string; stamp: StampDefinition; result: string }[] = [
  { q: '정말 고마워요 (정중하게)', a: '', good: '{本当|ほんとう}に', rest: 'ありがとうございます。', stamp: maru, result: '정답' },
  { q: '학교에 갔어요', a: '{学校|がっこう}へ{行|い}きます。', stamp: teacherMarks.sankaku, result: '부분 정답' },
  { q: '어제 비가 왔어요', a: 'きのう{雨|あめ}が{降|ふ}ります。', stamp: check, result: '오답' },
];

/** 쪽지 시험 한 장 — 줄마다 ○ △ ✓, 잘한 표현 아래 물결, 위에 ◎, 옆 점수 카드에 큰 하나마루 */
function AnswerSheet() {
  const [round, setRound] = useState(0);
  const mark = (s: StampDefinition, size: number, delay: number, className?: string) => (
    <Stamp key={`${s.id}-${round}`} stamp={s} size={size} delay={delay} decorative className={className} />
  );
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="grid w-full max-w-2xl gap-3 sm:grid-cols-3">
        <div className="relative rounded-lg border border-border bg-bg p-5 sm:col-span-2">
          <p className="text-caption text-text-subtle">
            <span className="jp">しょうテスト</span> · 쪽지 시험 3 · 아주 잘함
          </p>
          {/* ◎ 은 종이 위에 겹친다 — 찍혀도 글줄이 움직이지 않는다 */}
          <span className="absolute top-3 right-3 size-12">{mark(teacherMarks.nijuumaru, 48, 1100)}</span>
          <ol className="mt-3 grid gap-4">
            {ROWS.map((r, i) => (
              <li key={r.q} className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center" role="img" aria-label={r.result}>
                  {mark(r.stamp, 40, i * 260)}
                </span>
                <span className="min-w-0">
                  <span className="block text-caption text-text-muted">{r.q}</span>
                  <span className="jp block text-ja-line text-text">
                    {r.good ? (
                      <>
                        <span className="relative inline-block">
                          <RubyText>{r.good}</RubyText>
                          <span className="pointer-events-none absolute inset-x-0 -bottom-3 h-5">{mark(teacherMarks.namisen, 96, 820, 'size-full')}</span>
                        </span>
                        <RubyText>{r.rest}</RubyText>
                      </>
                    ) : (
                      <RubyText>{r.a}</RubyText>
                    )}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="flex flex-col items-center justify-center gap-1 rounded-lg border border-border bg-bg p-5">
          <span className="grid size-24 place-items-center">{mark(teacherMarks.oohanamaru, 96, 1400)}</span>
          <span className="jp text-label text-text">
            <RubyText>{'{満点|まんてん}'}</RubyText>
          </span>
          <span className="text-caption text-text-muted tabular-nums">받아쓰기 10 / 10</span>
        </div>
      </div>
      <Button variant="secondary" size="sm" leadingIcon={RotateCcw} onClick={() => setRound((n) => n + 1)}>
        다시 채점하기
      </Button>
    </div>
  );
}

export default function TeacherMarksPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { teacherMarks } from '@tenseigo/ui/stamps/TeacherMarks';" />

      <Section title="예제">
        <Example
          align="stretch"
          description="칸을 누르면 그 표시만, 버튼은 모두 다시 긋습니다. 동작 줄이기를 켜면 다 그려진 모양이 페이드로만 나타납니다."
          code={{
            web: `<TeacherMarks kind="nijuumaru" />    // ◎ 아주 잘함
<TeacherMarks kind="sankaku" />      // △ 부분 정답
<TeacherMarks kind="hoshi" />        // ☆ 별
<TeacherMarks kind="oohanamaru" />   // 큰 하나마루 — 만점
<TeacherMarks kind="kurukuru" size={32} />   // 잘한 줄 옆 くるくる
<TeacherMarks kind="yajirushi" />    // 여기 다시 보기
<TeacherMarks kind="kagikakko" />    // 「」 강조

// 정의만 꺼내 learning/Stamp 에 넘겨도 같다
<Stamp stamp={teacherMarks.nijuumaru} />`,
            swift: `TStamp(stamp: .nijuumaru)    // ◎ 아주 잘함
TStamp(stamp: .sankaku)      // △ 부분 정답
TStamp(stamp: .hoshi)        // ☆ 별
TStamp(stamp: .oohanamaru)   // 큰 하나마루 — 만점
TStamp(stamp: .kurukuru, size: 32)   // 잘한 줄 옆 くるくる
TStamp(stamp: .yajirushi)    // 여기 다시 보기
TStamp(stamp: .kagikakko)    // 「」 강조`,
            kotlin: `TStamp(stamp = TStamps.Nijuumaru)    // ◎ 아주 잘함
TStamp(stamp = TStamps.Sankaku)      // △ 부분 정답
TStamp(stamp = TStamps.Hoshi)        // ☆ 별
TStamp(stamp = TStamps.Oohanamaru)   // 큰 하나마루 — 만점
TStamp(stamp = TStamps.Kurukuru, size = 32.dp)   // 잘한 줄 옆 くるくる
TStamp(stamp = TStamps.Yajirushi)    // 여기 다시 보기
TStamp(stamp = TStamps.Kagikakko)    // 「」 강조`,
          }}
        >
          <Gallery />
        </Example>

        <Example
          title="실제로 쓰는 모습"
          description="쪽지 시험 한 장 — 줄마다 ○ △ ✓ 이 그어지고, 잘한 표현 아래 물결 밑줄, 위에 ◎, 옆 점수 카드에 큰 하나마루가 찍힙니다. 표시는 크기를 정한 자리나 글 위에 겹쳐 그려져 다시 채점해도 글줄이 움직이지 않습니다."
          code={{
            web: `<li className="flex items-start gap-3">
  <span className="grid size-10 place-items-center" role="img" aria-label="정답">
    <Stamp key={round} stamp={maru} size={40} decorative />
  </span>
  <span className="jp text-ja-line">
    <span className="relative inline-block">
      <RubyText>{本当|ほんとう}に</RubyText>
      {/* 물결 밑줄 — 글 폭 × 낮은 상자에 맞춰 그린다 (viewBox 100:24 가 상자 안에서 가운데) */}
      <span className="absolute inset-x-0 -bottom-3 h-5">
        <TeacherMarks key={round} kind="namisen" size={96} delay={820} className="size-full" decorative />
      </span>
    </span>
    <RubyText>ありがとうございます。</RubyText>
  </span>
</li>
<TeacherMarks key={round} kind="oohanamaru" size={96} delay={1400} />   // 만점 카드`,
            swift: `HStack(alignment: .top, spacing: TenseigoSpace.s3) {
  TStamp(stamp: .maru, size: 40, decorative: true)
    .frame(width: 40, height: 40)
    .accessibilityLabel("정답")
    .id(round)
  HStack(spacing: 0) {
    TRubyText("{本当|ほんとう}に")
      .overlay(alignment: .bottom) {
        // 물결 밑줄 — 글 폭 × 낮은 상자에 맞춰 그린다
        GeometryReader { g in   // 낮은 상자 안에 비율대로(웹 viewBox 와 같다)
          TStamp(stamp: .namisen, size: min(g.size.width, g.size.height * 100 / 24), delay: 820, decorative: true)
            .frame(width: g.size.width, height: g.size.height)
        }
        .frame(height: 20)
        .offset(y: TenseigoSpace.s2)
      }
    TRubyText("ありがとうございます。")
  }
  .tenseigoText(ts.type.jaLine, family: .jp)
}
TStamp(stamp: .oohanamaru, size: 96, delay: 1400).id(round)   // 만점 카드`,
            kotlin: `Row(horizontalArrangement = Arrangement.spacedBy(TenseigoSpace.s3)) {
  key(round) {
    TStamp(stamp = TStamps.Maru, size = 40.dp, decorative = true,
      modifier = Modifier.size(40.dp).semantics { contentDescription = "정답" })
  }
  Row {
    Box {
      TRubyText(text = "{本当|ほんとう}に", style = Tenseigo.type.jaLine)
      // 물결 밑줄 — 글 폭 × 낮은 상자에 맞춰 그린다
      key(round) {
        TStamp(stamp = TStamps.Namisen, delay = 820, decorative = true,
          modifier = Modifier.matchParentSize().wrapContentHeight(Alignment.Bottom).offset(y = TenseigoSpace.s2))
      }
    }
    TRubyText(text = "ありがとうございます。", style = Tenseigo.type.jaLine)
  }
}
key(round) { TStamp(stamp = TStamps.Oohanamaru, size = 96.dp, delay = 1400) }   // 만점 카드`,
          }}
        >
          <AnswerSheet />
        </Example>
      </Section>

      <Section title="크기" description="32 · 64 · 120 — 줄 옆 작은 표시부터 점수 카드까지. 굵기는 size 에 비례합니다 (stamp.stroke · 하나마루 계열과 물결은 stamp.strokeFine).">
        <VariantGrid columns={2}>
          {MARKS.map((s) => (
            <Variant key={s.id} label={s.id} note={s.label}>
              {[32, 64, 120].map((z) => (
                <Stamp key={z} stamp={s} size={z} animate={false} />
              ))}
            </Variant>
          ))}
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
