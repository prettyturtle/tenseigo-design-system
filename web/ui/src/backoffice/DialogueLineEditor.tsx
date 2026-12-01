'use client';
import { ArrowDown, ArrowUp, CircleAlert, Trash2 } from 'lucide-react';
import { useRef, type ReactNode } from 'react';
import { IconButton } from '../actions/IconButton.tsx';
import { Icon } from '../icons/Icon.tsx';
import { Select } from '../inputs/Select.tsx';
import { TextField } from '../inputs/TextField.tsx';
import { RubyText } from '../learning/RubyText.tsx';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

/** 장면 대사 한 줄. ruby · pron 은 서버가 미리 계산해 둔 값이다 */
export interface DialogueLine {
  id: string;
  /** 말하는 사람 id */
  speaker: string;
  ja: string;
  /** 후리가나 표기 `{今日|きょう}は…` */
  ruby?: string;
  /** 한국어 발음 줄 */
  pron?: string;
  ko: string;
  /** 문장 전체의 히라가나 읽기 — withReading 일 때 칸이 생긴다 */
  kana?: string;
}

export interface Speaker {
  id: string;
  name: string;
  /** 고르기 목록의 묶음 (예: 이 장면 등장인물 / 다른 인물) */
  group?: string;
}

export interface Annotation {
  ruby: string;
  pron: string;
  /** 읽기 제안 — 사람이 아직 고치지 않은 읽기 칸만 이것으로 채운다 */
  kana?: string;
}

export interface DialogueLineEditorProps {
  /** 몇 번째 대사 (1부터) — 읽어 주는 이름에 쓴다 */
  index: number;
  line: DialogueLine;
  speakers: Speaker[];
  onChange: (line: DialogueLine) => void;
  /**
   * 일본어 → 후리가나·발음. 입력기 변환이 끝난 값으로만 부른다 (보통 서버 API).
   * 늦게 온 옛 결과는 버린다.
   */
  annotate?: (ja: string) => Annotation | Promise<Annotation>;
  /** 음성 칸 (보통 <AudioClipPlayer compact />) */
  audio?: ReactNode;
  /** 읽기(히라가나) 칸을 보인다 — 장면 형식은 문장 전체 읽기를 함께 저장한다 */
  withReading?: boolean;
  /**
   * 지금 일본어 문장의 자동 읽기(알면). 읽기 칸이 이것과 같으면 "사람이 고치지 않은 읽기"로 보고,
   * 문장을 고친 뒤 annotate 가 새 kana 를 주면 바꿔 넣는다 — 다시 열어도(새로 고침) 이어진다
   */
  autoReading?: string;
  /** 읽기 칸 아래 줄 — 자동 읽기와 다른지·되돌리기·확인할 곳 */
  readingHelp?: ReactNode;
  /** 읽기가 문장과 맞지 않을 때 읽기 칸을 오류 모양으로 */
  readingInvalid?: boolean;
  /** 읽는 법 칸 라벨 옆 "?" 도움말 (HelpTip) */
  readingLabelHelp?: ReactNode;
  /** 고칠 수 없는 행 (다른 사람이 편집 중·배포된 판) — 칸이 꺼지고 순서·지우기 버튼이 사라진다. 미리보기는 그대로 */
  readOnly?: boolean;
  /** 검사에서 걸린 것 (예: 로마자가 섞였어요) */
  issues?: string[];
  /** 둘 중 하나라도 주면 위로·아래로 버튼이 생기고, 없는 쪽은 꺼진다 (맨 위·맨 아래 행) */
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onRemove?: () => void;
  className?: string;
}

/**
 * 장면 편집 화면(문서 /backoffice/scene-editor)의 대사 행 — 말하는 사람, 일본어(후리가나·한국어 발음 미리보기가 바로 따라옴), 한국어 뜻, 음성 상태.
 * 미리보기 칸은 후리가나가 없는 줄도 있는 줄과 같은 높이라 행을 고쳐도 아래 행이 들썩이지 않는다.
 * 넓으면 한 줄로 펼치고, 좁으면(칸 폭 기준) 위아래로 쌓는다.
 */
export function DialogueLineEditor({ index, line, speakers, onChange, annotate, audio, withReading = false, autoReading, readingHelp, readingInvalid, readingLabelHelp, readOnly = false, issues, onMoveUp, onMoveDown, onRemove, className }: DialogueLineEditorProps) {
  const seq = useRef(0);
  const latest = useRef(line);
  latest.current = line;
  // 마지막으로 제안한 읽기 — 읽기 칸이 비었거나 그대로면 새 제안으로 바꾸고, 사람이 고쳤으면 두다
  const suggested = useRef<string | undefined>(undefined);
  if (autoReading !== undefined && line.kana === autoReading) suggested.current = autoReading;

  const settle = async (ja: string) => {
    if (!annotate) return;
    const mine = ++seq.current;
    let a: Awaited<ReturnType<typeof annotate>> | undefined;
    try {
      a = await annotate(ja);
    } catch {
      a = undefined;
    }
    if (mine !== seq.current) return;
    const cur = latest.current;
    // 기다리는 사이 글자가 또 바뀌었으면(조합 중 포함) 낡은 응답으로 덮지 않는다
    if (cur.ja !== ja) return;
    if (!a) {
      onChange({ ...cur, ruby: undefined, pron: undefined });
      return;
    }
    const takeKana = withReading && a.kana !== undefined && (!cur.kana || cur.kana === suggested.current);
    if (takeKana) suggested.current = a.kana;
    onChange({ ...cur, ruby: a.ruby, pron: a.pron, ...(takeKana ? { kana: a.kana } : {}) });
  };

  const t = useUiText();
  const name = fill(t.lineName, { n: index });
  const movable = !readOnly && !!(onMoveUp || onMoveDown);
  return (
    <div role="group" aria-label={name} className={cn('@container w-full rounded-md bg-surface p-3 shadow-[inset_0_0_0_1px_var(--color-border)]', className)}>
      <div className="grid grid-cols-[1.5rem_minmax(0,1fr)_6.5rem] gap-x-2 gap-y-2.5 @3xl:grid-cols-[1.5rem_8.5rem_minmax(0,1.25fr)_minmax(0,1fr)_6.5rem]">
        <span aria-hidden className="col-start-1 row-span-5 row-start-1 pt-2 text-right text-caption font-semibold text-text-subtle tabular-nums @3xl:row-span-2">
          {index}
        </span>
        <div className="col-start-2 row-start-1 min-w-0">
          <Select
            label={fill(t.lineSpeaker, { name })}
            hideLabel
            reserveHelp={false}
            options={speakers.map((s) => ({ value: s.id, label: s.name, group: s.group }))}
            value={line.speaker}
            disabled={readOnly}
            onValueChange={(speaker) => onChange({ ...latest.current, speaker })}
          />
        </div>
        <div className="col-span-2 col-start-2 row-start-2 min-w-0 @3xl:col-span-1 @3xl:col-start-3 @3xl:row-start-1">
          <TextField
            label={fill(t.lineJa, { name })}
            hideLabel
            reserveHelp={false}
            variant="ja"
            value={line.ja}
            disabled={readOnly}
            placeholder="日本語の台詞"
            onValueChange={(ja) => onChange({ ...latest.current, ja })}
            onSettle={settle}
          />
        </div>
        <div className="col-span-2 col-start-2 row-start-3 min-w-0 @3xl:col-span-1 @3xl:col-start-4 @3xl:row-start-1">
          <TextField label={fill(t.lineKo, { name })} hideLabel reserveHelp={false} value={line.ko} disabled={readOnly} placeholder={t.lineKoPlaceholder} onValueChange={(ko) => onChange({ ...latest.current, ko })} />
        </div>
        <div className="col-start-3 row-start-1 flex items-center justify-end gap-0.5 @3xl:col-start-5">
          {/* 맨 위·맨 아래 행도 버튼 자리는 두고 끈다 — 행이 늘거나 줄 때 옆 버튼이 옮겨 다니지 않게 */}
          {movable && <IconButton label={fill(t.lineUp, { name })} icon={ArrowUp} size="sm" disabled={!onMoveUp} onClick={onMoveUp} />}
          {movable && <IconButton label={fill(t.lineDown, { name })} icon={ArrowDown} size="sm" disabled={!onMoveDown} onClick={onMoveDown} />}
          {onRemove && !readOnly && <IconButton label={fill(t.lineRemove, { name })} icon={Trash2} size="sm" onClick={onRemove} className="hover:text-danger" />}
        </div>
        <div
          aria-label={fill(t.linePreview, { name })}
          role="note"
          className="col-span-2 col-start-2 row-start-4 min-h-12 min-w-0 rounded-sm bg-bg px-2.5 py-1 @3xl:col-start-2 @3xl:row-start-2"
        >
          <p className="text-ja-line">
            {/* 폭 0 짜리 후리가나 받침 — 읽기가 하나도 없는 줄도 있는 줄과 같은 높이가 된다 */}
            <span aria-hidden className="furi-w w-0 overflow-hidden">
              <span className="furi-r">{'\u200b'}</span>
              {'\u200b'}
            </span>
            <RubyText>{line.ruby ?? line.ja}</RubyText>
          </p>
          <span className="pron -mt-0.5 truncate">{line.pron || '\u00a0'}</span>
        </div>
        <div className="col-span-2 col-start-2 row-start-5 flex min-w-0 items-center @3xl:col-start-4 @3xl:row-start-2">{audio}</div>
        {withReading && (
          <div className="col-span-2 col-start-2 row-start-6 min-w-0 @3xl:col-span-3 @3xl:col-start-2 @3xl:row-start-3">
            {/* 라벨을 눈에 보이게 — 세 번째 칸이 무엇인지 알 수 있게. 몇 번째 대사인지는 행(group) 이름이 알려 준다 */}
            <TextField
              label={t.lineReading}
              reserveHelp={false}
              variant="ja"
              value={line.kana ?? ''}
              disabled={readOnly}
              placeholder="ひらがなの読み"
              help={readingHelp}
              labelHelp={readingLabelHelp}
              status={readingInvalid ? 'error' : 'default'}
              onValueChange={(kana) => onChange({ ...latest.current, kana })}
            />
          </div>
        )}
      </div>
      {issues && issues.length > 0 && (
        <ul className="mt-2 ml-8 flex flex-col gap-0.5">
          {issues.map((m) => (
            <li key={m} className="flex items-center gap-1.5 text-caption text-danger">
              <Icon icon={CircleAlert} size="sm" className="shrink-0" />
              {m}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
