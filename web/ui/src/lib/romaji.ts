// 로마자 → 가나 — 일본어 입력기가 없는 사람도 가나로 답할 수 있게. 덜 친 글자는 그대로 두어 이어서 칠 수 있다.
// 헵번식·훈령식을 함께 받는다(shi·si, tsu·tu, chi·ti, fu·hu, ji·zi). 학습 앱 직접 쓰기와 TextField variant="ja" 의 romaji 가 같이 쓴다
const TABLE: Record<string, string> = {};
const rows: [string, string][] = [
  ['', 'あいうえお'], ['k', 'かきくけこ'], ['s', 'さしすせそ'], ['t', 'たちつてと'], ['n', 'なにぬねの'], ['h', 'はひふへほ'], ['m', 'まみむめも'],
  ['y', 'や_ゆ_よ'], ['r', 'らりるれろ'], ['w', 'わ___を'], ['g', 'がぎぐげご'], ['z', 'ざじずぜぞ'], ['d', 'だぢづでど'], ['b', 'ばびぶべぼ'], ['p', 'ぱぴぷぺぽ'],
];
for (const [c, kana] of rows) [...'aiueo'].forEach((v, i) => kana[i] !== '_' && (TABLE[c + v] = kana[i]!));
Object.assign(TABLE, { shi: 'し', chi: 'ち', tsu: 'つ', fu: 'ふ', ji: 'じ', wo: 'を', ye: 'いぇ', nn: 'ん', "n'": 'ん', '-': 'ー', '.': '。', ',': '、', '?': '？', '!': '！', '~': '〜' });
// 拗音 — きゃ · しゃ · ちゃ …
const YOON: [string, string][] = [['ky', 'き'], ['gy', 'ぎ'], ['sy', 'し'], ['sh', 'し'], ['zy', 'じ'], ['j', 'じ'], ['jy', 'じ'], ['ty', 'ち'], ['ch', 'ち'], ['cy', 'ち'], ['dy', 'ぢ'], ['ny', 'に'], ['hy', 'ひ'], ['by', 'び'], ['py', 'ぴ'], ['my', 'み'], ['ry', 'り']];
for (const [c, k] of YOON) Object.assign(TABLE, { [`${c}a`]: `${k}ゃ`, [`${c}u`]: `${k}ゅ`, [`${c}o`]: `${k}ょ` });
Object.assign(TABLE, { vu: 'ゔ', she: 'しぇ', che: 'ちぇ', je: 'じぇ', fa: 'ふぁ', fi: 'ふぃ', fe: 'ふぇ', fo: 'ふぉ', ti: 'ち', tu: 'つ', si: 'し', zi: 'じ', hu: 'ふ', di: 'ぢ', du: 'づ' });
// 외래어 소리 — パーティー · ディズニー · ウェブ · ヴァイオリン (가타카나 낱말에 자주 나온다)
Object.assign(TABLE, { thi: 'てぃ', dhi: 'でぃ', thu: 'てゅ', dhu: 'でゅ', twu: 'とぅ', dwu: 'どぅ', tsa: 'つぁ', tsi: 'つぃ', tse: 'つぇ', tso: 'つぉ', wi: 'うぃ', we: 'うぇ', va: 'ゔぁ', vi: 'ゔぃ', ve: 'ゔぇ', vo: 'ゔぉ' });
// 작은 글자 — xa · la · xtsu …
[...'aiueo'].forEach((v, i) => (TABLE[`x${v}`] = TABLE[`l${v}`] = 'ぁぃぅぇぉ'[i]!));
Object.assign(TABLE, { xtsu: 'っ', ltsu: 'っ', xtu: 'っ', ltu: 'っ', xya: 'ゃ', xyu: 'ゅ', xyo: 'ょ', lya: 'ゃ', lyu: 'ゅ', lyo: 'ょ', xka: 'ゕ', xke: 'ゖ', lka: 'ゕ', lke: 'ゖ', xwa: 'ゎ', lwa: 'ゎ' });
const LONGEST = Math.max(...Object.keys(TABLE).map((k) => k.length));
const CONSONANT = /^[bcdfghjklmpqrstvwxyz]$/;

export interface RomajiOptions {
  /** 로마자에서 바꾼 글자를 가타카나로 (이미 친 히라가나는 그대로) */
  katakana?: boolean;
}

/** 히라가나(ぁ~ゖ · ゝゞ)만 가타카나로. ー · 한자 · 영문은 그대로 */
export const toKatakana = (s: string) => s.replace(/[ぁ-ゖゝゞ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
/** 가타카나 → 히라가나 (ァ–ヶ 만. ヽヾ · ー 는 그대로) */
export const toHiragana = (s: string) => s.replace(/[ァ-ヶ]/g, (k) => String.fromCharCode(k.charCodeAt(0) - 0x60));

export function romajiToKana(input: string, opts: RomajiOptions = {}): string {
  const kana = opts.katakana ? toKatakana : (k: string) => k;
  // 대문자는 ASCII 만 소문자로 — toLowerCase 는 İ 처럼 길이가 바뀌는 글자가 있어 원래 글자와 자리가 어긋난다
  const s = input.replace(/[A-Z]/g, (c) => c.toLowerCase());
  let out = '';
  let i = 0;
  while (i < s.length) {
    const c = s[i]!;
    // 같은 자음 두 번(n 빼고) → っ
    if (CONSONANT.test(c) && c !== 'n' && s[i + 1] === c) {
      out += kana('っ');
      i++;
      continue;
    }
    // 끝의 nn 은 다음 글자를 기다린다 — 한 글자씩 칠 때 「konn」 다음에 a 가 오면 こんな 여야 하므로(제출할 때 finishRomaji 가 마무리)
    if (c === 'n' && s[i + 1] === 'n' && i + 2 === s.length) {
      out += input.slice(i, i + 2);
      i += 2;
      continue;
    }
    // t 다음 ch → っ(まっちゃ)
    if (c === 't' && s[i + 1] === 'c' && s[i + 2] === 'h') {
      out += kana('っ');
      i++;
      continue;
    }
    // nn 뒤에 모음·y 가 오면 앞 n 만 ん(こんにちは), 아니면 nn 이 ん
    if (c === 'n' && s[i + 1] === 'n' && /[aiueoy]/.test(s[i + 2] ?? '')) {
      out += kana('ん');
      i++;
      continue;
    }
    // n 다음이 모음·y·n·' 가 아니면 ん (끝의 n 하나는 아직 모르므로 그대로)
    if (c === 'n' && i + 1 < s.length && !/[aiueoy'n]/.test(s[i + 1]!)) {
      out += kana('ん');
      i++;
      continue;
    }
    let hit = false;
    for (let len = Math.min(LONGEST, s.length - i); len > 0; len--) {
      const k = TABLE[s.slice(i, i + len)];
      if (k) {
        out += kana(k);
        i += len;
        hit = true;
        break;
      }
    }
    if (!hit) {
      // 표에 없는 글자(덜 친 자음·가나·한자)는 원래 글자 그대로
      out += input[i];
      i++;
    }
  }
  return out;
}
/** 제출할 때 — 기다리던 끝 n · nn 을 ん 으로 마무리 */
export const finishRomaji = (s: string, opts?: RomajiOptions) => romajiToKana(s.replace(/nn?$/i, "n'"), opts);
/** 일본어 입력기 조합 중인가 — 아직 확정되지 않은 꼬리(value 에서 settled 뒤)에 ASCII 밖 글자가 있을 때만(영문 키보드의 낱말 조합은 막지 않는다) */
export const isComposingJa = (value: string, settled: string) => value !== settled && /[^\x00-\x7f]/.test(value.startsWith(settled) ? value.slice(settled.length) : value);
