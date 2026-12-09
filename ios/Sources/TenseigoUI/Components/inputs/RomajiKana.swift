import Foundation

/// 로마자 → 가나 — 웹 `lib/romaji.ts` 를 옮긴 것(정본은 웹, web/ui 의 같은 입력과 테스트로 대조한다).
/// 덜 친 글자는 그대로 두어 이어서 칠 수 있다. 헵번식 · 훈령식을 함께 받는다(shi · si, tsu · tu, chi · ti, fu · hu, ji · zi).
/// 웹은 UTF-16 글자 단위로 읽고 여기는 Character(자소 묶음) 단위로 읽는다 — 로마자 · 가나는 둘이 같고, 결합 문자가 섞인 글에서만 자리가 다를 수 있다.
/// TTextField.Romaji(가나 종류 고르기)와 이름이 겹치지 않게 변환기는 RomajiKana 다.
enum RomajiKana {
  static let table: [String: String] = {
    var t: [String: String] = [:]
    let rows: [(String, String)] = [
      ("", "あいうえお"), ("k", "かきくけこ"), ("s", "さしすせそ"), ("t", "たちつてと"), ("n", "なにぬねの"), ("h", "はひふへほ"), ("m", "まみむめも"),
      ("y", "や_ゆ_よ"), ("r", "らりるれろ"), ("w", "わ___を"), ("g", "がぎぐげご"), ("z", "ざじずぜぞ"), ("d", "だぢづでど"), ("b", "ばびぶべぼ"), ("p", "ぱぴぷぺぽ"),
    ]
    let vowels = Array("aiueo")
    for (c, kana) in rows {
      for (i, k) in Array(kana).enumerated() where k != "_" { t[c + String(vowels[i])] = String(k) }
    }
    t.merge(["shi": "し", "chi": "ち", "tsu": "つ", "fu": "ふ", "ji": "じ", "wo": "を", "ye": "いぇ", "nn": "ん", "n'": "ん", "-": "ー", ".": "。", ",": "、", "?": "？", "!": "！", "~": "〜"]) { $1 }
    // 拗音 — きゃ · しゃ · ちゃ …
    let yoon: [(String, String)] = [("ky", "き"), ("gy", "ぎ"), ("sy", "し"), ("sh", "し"), ("zy", "じ"), ("j", "じ"), ("jy", "じ"), ("ty", "ち"), ("ch", "ち"), ("cy", "ち"), ("dy", "ぢ"), ("ny", "に"), ("hy", "ひ"), ("by", "び"), ("py", "ぴ"), ("my", "み"), ("ry", "り")]
    for (c, k) in yoon {
      t[c + "a"] = k + "ゃ"
      t[c + "u"] = k + "ゅ"
      t[c + "o"] = k + "ょ"
    }
    t.merge(["vu": "ゔ", "she": "しぇ", "che": "ちぇ", "je": "じぇ", "fa": "ふぁ", "fi": "ふぃ", "fe": "ふぇ", "fo": "ふぉ", "ti": "ち", "tu": "つ", "si": "し", "zi": "じ", "hu": "ふ", "di": "ぢ", "du": "づ"]) { $1 }
    // 외래어 소리 — パーティー · ディズニー · ウェブ · ヴァイオリン
    t.merge(["thi": "てぃ", "dhi": "でぃ", "thu": "てゅ", "dhu": "でゅ", "twu": "とぅ", "dwu": "どぅ", "tsa": "つぁ", "tsi": "つぃ", "tse": "つぇ", "tso": "つぉ", "wi": "うぃ", "we": "うぇ", "va": "ゔぁ", "vi": "ゔぃ", "ve": "ゔぇ", "vo": "ゔぉ"]) { $1 }
    // 작은 글자 — xa · la · xtsu …
    for (i, v) in vowels.enumerated() {
      let small = String(Array("ぁぃぅぇぉ")[i])
      t["x" + String(v)] = small
      t["l" + String(v)] = small
    }
    t.merge(["xtsu": "っ", "ltsu": "っ", "xtu": "っ", "ltu": "っ", "xya": "ゃ", "xyu": "ゅ", "xyo": "ょ", "lya": "ゃ", "lyu": "ゅ", "lyo": "ょ", "xka": "ゕ", "xke": "ゖ", "lka": "ゕ", "lke": "ゖ", "xwa": "ゎ", "lwa": "ゎ"]) { $1 }
    return t
  }()

  static let longest = table.keys.map(\.count).max() ?? 1
  static let consonants = Set("bcdfghjklmpqrstvwxyz")

  /// 히라가나(ぁ~ゖ · ゝゞ)만 가타카나로. ー · 한자 · 영문은 그대로
  static func toKatakana(_ s: String) -> String {
    String(String.UnicodeScalarView(s.unicodeScalars.map { u in
      (0x3041...0x3096).contains(u.value) || u.value == 0x309D || u.value == 0x309E ? Unicode.Scalar(u.value + 0x60)! : u
    }))
  }

  static func toKana(_ input: String, katakana: Bool = false) -> String {
    let kana = { (k: String) -> String in katakana ? toKatakana(k) : k }
    let original = Array(input)
    // 대문자는 ASCII 만 소문자로 — 다른 글자는 길이가 바뀔 수 있어 원래 글자와 자리가 어긋난다
    let s = original.map { c in c.isASCII && c.isUppercase ? Character(c.lowercased()) : c }
    let at = { (k: Int) -> Character? in k < s.count ? s[k] : nil }
    var out = ""
    var i = 0
    while i < s.count {
      let c = s[i]
      // 같은 자음 두 번(n 빼고) → っ
      if consonants.contains(c), c != "n", at(i + 1) == c {
        out += kana("っ")
        i += 1
        continue
      }
      // 끝의 nn 은 다음 글자를 기다린다(제출할 때 finish 가 마무리)
      if c == "n", at(i + 1) == "n", i + 2 == s.count {
        out += String(original[i..<i + 2])
        i += 2
        continue
      }
      // t 다음 ch → っ(まっちゃ)
      if c == "t", at(i + 1) == "c", at(i + 2) == "h" {
        out += kana("っ")
        i += 1
        continue
      }
      // nn 뒤에 모음 · y 가 오면 앞 n 만 ん(こんにちは)
      if c == "n", at(i + 1) == "n", let next = at(i + 2), "aiueoy".contains(next) {
        out += kana("ん")
        i += 1
        continue
      }
      // n 다음이 모음 · y · n · ' 가 아니면 ん(끝의 n 하나는 아직 모르므로 그대로)
      if c == "n", let next = at(i + 1), !"aiueoy'n".contains(next) {
        out += kana("ん")
        i += 1
        continue
      }
      var hit = false
      for len in stride(from: min(longest, s.count - i), to: 0, by: -1) {
        if let k = table[String(s[i..<i + len])] {
          out += kana(k)
          i += len
          hit = true
          break
        }
      }
      if !hit {
        // 표에 없는 글자(덜 친 자음 · 가나 · 한자)는 원래 글자 그대로
        out.append(original[i])
        i += 1
      }
    }
    return out
  }

  /// 제출할 때 — 기다리던 끝 n · nn 을 ん 으로 마무리
  static func finish(_ s: String, katakana: Bool = false) -> String {
    toKana(s.replacing(#/[nN][nN]?$/#, with: "n'"), katakana: katakana)
  }
}
