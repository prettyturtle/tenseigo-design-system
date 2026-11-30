/* 백오피스 문서 페이지가 함께 쓰는 예시 데이터. 이름·숫자는 모두 가상의 예시다. */
import type { AuditEntry } from '@tenseigo/ui/backoffice/AuditLog';
import type { DialogueLine, Speaker } from '@tenseigo/ui/backoffice/DialogueLineEditor';
import type { ContentStatus } from '@tenseigo/ui/backoffice/StatusBadge';

export interface SceneRow {
  id: string;
  ja: string;
  ko: string;
  term: string;
  lines: number;
  /** 음성 인식 확인을 통과한 음성 수 */
  voiced: number;
  status: ContentStatus;
  updated: string;
}

const TITLES: [string, string][] = [
  ['放課後の部活', '방과 후 동아리'],
  ['朝の挨拶', '아침 인사'],
  ['購買でパンを買う', '매점에서 빵 사기'],
  ['図書室で静かに', '도서실에서는 조용히'],
  ['文化祭の準備', '문화제 준비'],
  ['体育祭のリレー', '체육대회 계주'],
  ['雨の日の帰り道', '비 오는 날 하굣길'],
  ['先生に質問する', '선생님께 질문하기'],
  ['お弁当を分ける', '도시락 나눠 먹기'],
  ['席替えの日', '자리 바꾸는 날'],
  ['修学旅行の班決め', '수학여행 조 정하기'],
  ['夏祭りの約束', '여름 축제 약속'],
  ['テスト前の勉強会', '시험 전 공부 모임'],
  ['転校生が来た', '전학생이 왔다'],
  ['屋上で昼ご飯', '옥상에서 점심'],
  ['保健室へ行く', '보건실 가기'],
  ['部活の先輩と話す', '동아리 선배와 이야기'],
  ['日直の仕事', '당번의 하루'],
  ['卒業式のリハーサル', '졸업식 예행연습'],
  ['年末の大掃除', '연말 대청소'],
  ['初詣に行く', '새해 첫 참배'],
  ['バレンタインの相談', '밸런타인 고민 상담'],
  ['進路面談', '진로 상담'],
];
const STATUSES: ContentStatus[] = ['published', 'published', 'review', 'draft', 'published', 'review', 'published', 'failed', 'draft', 'published'];
const TERMS = ['1학기', '1학기', '여름방학', '2학기', '2학기', '3학기'];

export const scenes: SceneRow[] = TITLES.map(([ja, ko], i) => {
  const lines = 8 + ((i * 7) % 11);
  const status = STATUSES[i % STATUSES.length]!;
  return {
    id: `S-${1040 + i}`,
    ja,
    ko,
    term: TERMS[i % TERMS.length]!,
    lines,
    voiced: status === 'published' ? lines : status === 'failed' ? lines - 3 : Math.max(0, lines - ((i * 3) % 5)),
    status,
    updated: `2026-${i < 12 ? '11' : '10'}-${String(i < 12 ? 5 - (i % 5) : 30 - (i % 20)).padStart(2, '0')}`,
  };
});

export const speakers: Speaker[] = [
  { id: 'mio', name: '미오' },
  { id: 'haruto', name: '하루토' },
  { id: 'sato', name: '사토 선생님' },
  { id: 'me', name: '나' },
];

export const sceneLines: DialogueLine[] = [
  { id: 'l1', speaker: 'mio', ja: '今日も部活？', ruby: '{今日|きょう}も{部活|ぶかつ}？', pron: '쿄-모 부카츠?', ko: '오늘도 동아리 해?' },
  { id: 'l2', speaker: 'haruto', ja: 'うん、大会が近いんだ。', ruby: 'うん、{大会|たいかい}が{近|ちか}いんだ。', pron: '웅, 타이카이가 치카인다.', ko: '응, 대회가 얼마 안 남았어.' },
  { id: 'l3', speaker: 'mio', ja: '頑張ってね！応援してる。', ruby: '{頑張|がんば}ってね！{応援|おうえん}してる。', pron: '감밧테네! 오-엔시테루.', ko: '힘내! 응원할게.' },
  { id: 'l4', speaker: 'haruto', ja: 'ありがとう。終わったら一緒に帰ろう。', ruby: 'ありがとう。{終|お}わったら{一緒|いっしょ}に{帰|かえ}ろう。', pron: '아리가토-. 오왓타라 잇쇼니 카에로-.', ko: '고마워. 끝나면 같이 가자.' },
];

/* ───── 후리가나·발음 미리보기 (데모용 작은 사전) — 실제로는 서버가 미리 계산해 annotate 로 넘긴다 ───── */

const DICT: Record<string, string> = {
  今日: 'きょう', 明日: 'あした', 部活: 'ぶかつ', 大会: 'たいかい', 近: 'ちか', 頑張: 'がんば', 応援: 'おうえん', 終: 'お', 一緒: 'いっしょ',
  帰: 'かえ', 先生: 'せんせい', 学校: 'がっこう', 暑: 'あつ', 寒: 'さむ', 雨: 'あめ', 図書室: 'としょしつ', 弁当: 'べんとう', 友達: 'ともだち',
  宿題: 'しゅくだい', 天気: 'てんき', 行: 'い', 食: 'た', 飲: 'の', 見: 'み', 何: 'なに', 私: 'わたし', 好: 'す', 本: 'ほん', 毎日: 'まいにち',
  時間: 'じかん', 見学: 'けんがく', 部室: 'ぶしつ', 先輩: 'せんぱい', 後輩: 'こうはい', 練習: 'れんしゅう', 試合: 'しあい', 勝: 'か', 負: 'ま', 疲: 'つか',
};
const WORDS = Object.keys(DICT).sort((a, b) => b.length - a.length);

const KANA: Record<string, string> = {
  あ: '아', い: '이', う: '우', え: '에', お: '오', か: '카', き: '키', く: '쿠', け: '케', こ: '코', が: '가', ぎ: '기', ぐ: '구', げ: '게', ご: '고',
  さ: '사', し: '시', す: '스', せ: '세', そ: '소', ざ: '자', じ: '지', ず: '즈', ぜ: '제', ぞ: '조', た: '타', ち: '치', つ: '츠', て: '테', と: '토',
  だ: '다', ぢ: '지', づ: '즈', で: '데', ど: '도', な: '나', に: '니', ぬ: '누', ね: '네', の: '노', は: '하', ひ: '히', ふ: '후', へ: '헤', ほ: '호',
  ば: '바', び: '비', ぶ: '부', べ: '베', ぼ: '보', ぱ: '파', ぴ: '피', ぷ: '푸', ぺ: '페', ぽ: '포', ま: '마', み: '미', む: '무', め: '메', も: '모',
  や: '야', ゆ: '유', よ: '요', ら: '라', り: '리', る: '루', れ: '레', ろ: '로', わ: '와', を: '오',
  きゃ: '캬', きゅ: '큐', きょ: '쿄', しゃ: '샤', しゅ: '슈', しょ: '쇼', ちゃ: '챠', ちゅ: '츄', ちょ: '쵸', にゃ: '냐', にゅ: '뉴', にょ: '뇨',
  ひゃ: '햐', ひゅ: '휴', ひょ: '효', みゃ: '먀', みゅ: '뮤', みょ: '묘', りゃ: '랴', りゅ: '류', りょ: '료', ぎゃ: '갸', ぎゅ: '규', ぎょ: '교',
  じゃ: '자', じゅ: '주', じょ: '조', びゃ: '뱌', びゅ: '뷰', びょ: '뵤', ぴゃ: '퍄', ぴゅ: '퓨', ぴょ: '표',
};
const BATCHIM = { n: 4, t: 19 } as const;

const toHira = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const addBatchim = (syl: string, b: number) => {
  const c = syl.charCodeAt(0) - 0xac00;
  return c >= 0 && c < 11172 && c % 28 === 0 ? String.fromCharCode(0xac00 + c + b) + syl.slice(1) : syl;
};

/** 가나 → 한국어 발음 (っ 는 ㅅ 받침, ん 은 ㄴ 받침, 장음은 -) */
export function kanaToHangul(src: string): string {
  const s = toHira(src);
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const two = KANA[s.slice(i, i + 2)];
    if (two) {
      out += two;
      i++;
    } else if (s[i] === 'ん') out = out ? out.slice(0, -1) + addBatchim(out.slice(-1), BATCHIM.n) : 'ㄴ';
    else if (s[i] === 'っ') out = out ? out.slice(0, -1) + addBatchim(out.slice(-1), BATCHIM.t) : '';
    else if (s[i] === 'ー') out += '-';
    else out += KANA[s[i]!] ?? s[i];
  }
  return out;
}

/** 데모용 annotate — 사전에 있는 낱말에 읽기를 달고, 읽기 전체를 한국어 발음으로 옮긴다. 한자가 남지 않으면 문장 전체 읽기(kana)도 */
export function demoAnnotate(ja: string): { ruby: string; pron: string; kana?: string } {
  let ruby = '';
  let reading = '';
  for (let i = 0; i < ja.length; ) {
    const w = WORDS.find((x) => ja.startsWith(x, i));
    if (w) {
      ruby += `{${w}|${DICT[w]}}`;
      reading += DICT[w];
      i += w.length;
    } else {
      ruby += ja[i];
      reading += ja[i];
      i++;
    }
  }
  return { ruby, pron: kanaToHangul(reading), ...(/\p{Script=Han}/u.test(reading) ? {} : { kana: reading }) };
}

/* ───── 음성: 파형 봉우리 + 실제로 들리는 짧은 WAV (데모용 합성음) ───── */

export function clipPeaks(seed: number, n = 96): number[] {
  let x = seed * 9301 + 49297;
  const rnd = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
  const syllables = 6 + (seed % 5);
  return Array.from({ length: n }, (_, i) => {
    const t = (i / n) * syllables;
    const env = Math.sin(Math.PI * (t % 1)) ** 0.6;
    const edge = Math.min(1, i / 6, (n - i) / 6);
    return Math.max(0.06, Math.min(1, env * edge * (0.55 + rnd() * 0.45)));
  });
}

const urls = new Map<string, string>();

/** 파형 모양대로 소리 크기가 오르내리는 합성음 WAV 주소 (같은 seed 는 한 번만 만든다) */
export function clipUrl(seed: number, seconds: number): string {
  const key = `${seed}:${seconds}`;
  const hit = urls.get(key);
  if (hit) return hit;
  const rate = 16000;
  const n = Math.round(rate * seconds);
  const peaks = clipPeaks(seed, 96);
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF');
  v.setUint32(4, 36 + n * 2, true);
  str(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, n * 2, true);
  const f0 = 190 + (seed % 4) * 25;
  for (let i = 0; i < n; i++) {
    const t = i / rate;
    const env = peaks[Math.min(peaks.length - 1, Math.floor((i / n) * peaks.length))]!;
    const f = f0 * (1 + 0.04 * Math.sin(2 * Math.PI * 3 * t));
    const s = Math.sin(2 * Math.PI * f * t) * 0.6 + Math.sin(4 * Math.PI * f * t) * 0.25 + Math.sin(6 * Math.PI * f * t) * 0.1;
    v.setInt16(44 + i * 2, Math.round(s * env * 0.3 * 32767), true);
  }
  const url = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  urls.set(key, url);
  return url;
}

/* ───── 변경 기록 ───── */

export const NOW = '2026-11-05T15:00:00+09:00';

export const auditEntries: AuditEntry[] = [
  { id: 'a1', at: '2026-11-05T14:52:00+09:00', actor: '김지은', kind: 'publish', action: '배포했어요', target: 'S-1040 放課後の部活' },
  { id: 'a2', at: '2026-11-05T14:31:00+09:00', actor: '음성 인식', system: true, kind: 'review', action: '음성 12개를 검사했어요', target: 'S-1040', detail: '11개 통과 · 1개 기준 미달 (대사 3, 유사도 71%)' },
  { id: 'a3', at: '2026-11-05T14:29:00+09:00', actor: 'ElevenLabs', system: true, kind: 'audio', action: '음성을 다시 만들었어요', target: 'S-1040 대사 3', detail: '목소리 미오 · 2.6초' },
  { id: 'a4', at: '2026-11-05T11:05:00+09:00', actor: '박서준', kind: 'edit', action: '대사를 고쳤어요', target: 'S-1040 대사 2', detail: '「大会が近い」→「大会が近いんだ」' },
  { id: 'a5', at: '2026-11-05T09:40:00+09:00', actor: 'ElevenLabs', system: true, kind: 'fail', action: '음성을 만들지 못했어요', target: 'S-1047 대사 5', detail: '시간 초과 — 다시 생성하면 됩니다' },
  { id: 'a6', at: '2026-11-04T18:12:00+09:00', actor: '김지은', kind: 'review', action: '검수를 요청했어요', target: 'S-1042 購買でパンを買う' },
  { id: 'a7', at: '2026-11-04T16:03:00+09:00', actor: '이하늘', kind: 'create', action: '장면을 만들었어요', target: 'S-1062 進路面談' },
  { id: 'a8', at: '2026-11-02T10:20:00+09:00', actor: '박서준', kind: 'delete', action: '문제를 지웠어요', target: 'S-1041 문제 4' },
];

export const olderAudit: AuditEntry[] = [
  { id: 'a9', at: '2026-11-01T17:45:00+09:00', actor: '이하늘', kind: 'edit', action: '한국어 뜻을 고쳤어요', target: 'S-1043 대사 1' },
  { id: 'a10', at: '2026-10-31T13:10:00+09:00', actor: '김지은', kind: 'publish', action: '배포했어요', target: 'S-1044 文化祭の準備' },
];
