// web/ui/scripts/ios-stamps.ts 가 web/ui/src/learning/Stamp.tsx · src/stamps/sets.ts 에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 돌리세요.

// 내장 도장 이름 — 자료(Resources/Icons/stamps.json)의 도장 id 를 가리킨다
extension TStampDefinition {
  // 기본 도장 — ○ 정답 · ✓ 오답 · 💮 하나마루
  public static var maru: TStampDefinition { builtin("maru") }
  public static var check: TStampDefinition { builtin("check") }
  public static var hanamaru: TStampDefinition { builtin("hanamaru") }

  // 한자 인(TSealStamp)
  public static var sumi: TStampDefinition { builtin("sumi") }
  public static var ken: TStampDefinition { builtin("ken") }
  public static var hatsu: TStampDefinition { builtin("hatsu") }
  public static var iwai: TStampDefinition { builtin("iwai") }
  public static var kaikin: TStampDefinition { builtin("kaikin") }
  public static var goukaku: TStampDefinition { builtin("goukaku") }
  public static var shu: TStampDefinition { builtin("shu") }

  // 선생님 도장(TSchoolStamp)
  public static var yokudekimashita: TStampDefinition { builtin("yokudekimashita") }
  public static var taihenYokudekimashita: TStampDefinition { builtin("taihen-yokudekimashita") }
  public static var ganbarimashita: TStampDefinition { builtin("ganbarimashita") }
  public static var mousukoshi: TStampDefinition { builtin("mousukoshi") }

  // 계절 도장(TSeasonStamp)
  public static var sakura: TStampDefinition { builtin("season-sakura") }
  public static var hanabi: TStampDefinition { builtin("season-hanabi") }
  public static var momiji: TStampDefinition { builtin("season-momiji") }
  public static var yuki: TStampDefinition { builtin("season-yuki") }

  // 채점 표시(선생님 빨간 펜)
  public static var nijuumaru: TStampDefinition { builtin("nijuumaru") }
  public static var sankaku: TStampDefinition { builtin("sankaku") }
  public static var hoshi: TStampDefinition { builtin("hoshi") }
  public static var oohanamaru: TStampDefinition { builtin("oohanamaru") }
  public static var kurukuru: TStampDefinition { builtin("kurukuru") }
  public static var namisen: TStampDefinition { builtin("namisen") }
  public static var yajirushi: TStampDefinition { builtin("yajirushi") }
  public static var kagikakko: TStampDefinition { builtin("kagikakko") }

  // 라디오 체조 출석(TRadioTaisoCard)
  public static var taiso: TStampDefinition { builtin("taiso") }
  public static var shusseki: TStampDefinition { builtin("shusseki") }

  // 명소(스탬프 랠리)
  public static var fuji: TStampDefinition { builtin("place-fuji") }
  public static var torii: TStampDefinition { builtin("place-torii") }

  // 이름 인감 테두리(TNameSeal)
  public static var nameSealRound: TStampDefinition { builtin("name-seal-round") }
  public static var nameSealSquare: TStampDefinition { builtin("name-seal-square") }
}
