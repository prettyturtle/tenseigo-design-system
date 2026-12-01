import Foundation
import OSLog

/// 부품의 기본 문구 — 화면 언어(ko · ja)마다. 웹 `UI_MESSAGES`(web/ui/src/lib/uiText.ts)에서 만든 같은 사전이라 두 플랫폼 문구가 같다.
/// 화면에서는 `ts.messages.ui.cancel` 처럼 읽는다(언어는 `.tenseigo(language:)` · 기기 언어). 부품에 문구를 넘기면 그것이 이긴다.
/// 같음(==)은 같은 사전에서 나온 묶음인지를 본다 — 내장 사전은 언어마다 하나라 그것으로 충분하다(같은 JSON 을 따로 읽은 둘은 다르다).
// hako-debt: 웹 UiTextProvider 의 messages(몇 개만 바꾸기 · 새 언어)가 SwiftUI 에는 없다 — 열 때는 .tenseigo(messages:) 로 덮고, TenseigoEnvironment.== 에 문구도 넣는다
public struct TenseigoMessages: Sendable, Equatable, Decodable {
  public let ui: UI
  public let learn: Learn
  /// 콘텐츠 상태 코드(draft · native_review …) → 이름
  public let status: [String: String]
  /// 도장 id(hanamaru · taihen-yokudekimashita …) → 이름
  public let stamps: [String: String]

  public init(from decoder: any Decoder) throws {
    let c = try decoder.container(keyedBy: TextKey.self)
    // 묶음 모양이 틀려도(예: "ui": 3) 이 언어 전체를 버리지 않고 그 묶음만 빈 값으로
    ui = c.read(UI.self, "ui", or: Self.blankUI)
    learn = c.read(Learn.self, "learn", or: Self.blankLearn)
    status = c.read([String: String].self, "status", or: [:])
    stamps = c.read([String: String].self, "stamps", or: [:])
  }

  /// 내장 사전 — 읽을 때 빈 자리는 이미 다른 언어나 빈 문구로 채워 두어 늘 있다
  public static func builtin(_ language: TenseigoLanguage) -> TenseigoMessages {
    all[language] ?? blank
  }

  /// 언어마다 따로 읽는다 — 한 언어가 깨져도 다른 언어는 살린다. 빈 자리는 처음 한 번만 채우고 한 번만 알린다
  /// (배포 빌드는 로그만 남기고 그린다. 개발 빌드는 깨진 사전을 바로 알도록 멈춘다)
  static let all: [TenseigoLanguage: TenseigoMessages] = {
    var loaded: [TenseigoLanguage: TenseigoMessages] = [:]
    if let url = Bundle.module.url(forResource: "ui-text", withExtension: "json", subdirectory: "Text") {
      do {
        let file = try JSONDecoder().decode([String: Lenient<TenseigoMessages>].self, from: Data(contentsOf: url))
        for lang in TenseigoLanguage.allCases { loaded[lang] = file[lang.rawValue]?.value }
      } catch {
        log.fault("ui-text.json 을 읽지 못했습니다 — \(String(describing: error), privacy: .public)")
      }
    } else {
      log.fault("ui-text.json 이 묶음에 없습니다")
    }
    let missing = TenseigoLanguage.allCases.filter { loaded[$0] == nil }
    if !missing.isEmpty {
      log.fault("기본 문구가 없는 언어 \(missing.map(\.rawValue).joined(separator: ","), privacy: .public) — 다른 언어 · 빈 문구로 그립니다")
      assertionFailure("TenseigoUI: 기본 문구 사전(ui-text.json)을 다 읽지 못했습니다")
      let fallback = TenseigoLanguage.allCases.lazy.compactMap { loaded[$0] }.first ?? blank
      for lang in missing { loaded[lang] = fallback }
    }
    return loaded
  }()

  /// 모든 칸이 빈 사전 — 묶음이 깨졌을 때만 쓴다(빈 JSON 은 늘 읽힌다: 칸마다 빈 값으로 읽기 때문)
  static let blank: TenseigoMessages = try! JSONDecoder().decode(TenseigoMessages.self, from: Data("{}".utf8))
  private static let blankUI: UI = try! JSONDecoder().decode(UI.self, from: Data("{}".utf8))
  private static let blankLearn: Learn = try! JSONDecoder().decode(Learn.self, from: Data("{}".utf8))

  static let log = Logger(subsystem: "TenseigoUI", category: "text")

  /// `{name}` 자리 채우기 — 웹 `fill` 과 같은 규칙(이름은 영숫자 · 밑줄, 모르는 자리는 그대로). 숫자는 Int 나 글로 넘긴다(3.0 은 "3.0")
  public static func fill(_ template: String, _ values: [String: any CustomStringConvertible]) -> String {
    // 글자 묶음이 아니라 유니코드 단위로 맞춘다 — } 뒤에 결합 문자가 붙어도 웹(JS 정규식)처럼 자리를 찾게
    template.replacing(#/\{([A-Za-z0-9_]+)\}/#.matchingSemantics(.unicodeScalar)) { m in values[String(m.1)].map { $0.description } ?? String(m.0) }
  }

  /// 「{name:이/가}」처럼 조사 표시가 붙은 자리를 값 + 받침에 맞는 조사로 채운다(웹 `fillJosa` 와 같다). 표시 없는 자리는 값만
  public static func fillJosa(_ template: String, _ values: [String: String]) -> String {
    template.replacing(#/\{([A-Za-z0-9_]+)(?::([^/{}]+)/([^/{}]+))?\}/#.matchingSemantics(.unicodeScalar)) { m in
      guard let v = values[String(m.1)] else { return String(m.0) }
      guard let a = m.2, let b = m.3 else { return v }
      return v + josa(v, String(a), String(b))
    }
  }

  /// word 뒤에 붙일 조사 — 받침 뒤 꼴(이 · 을 · 은 · 과 · 으로)과 받침 없을 때 꼴(가 · 를 · 는 · 와 · 로). 끝소리를 모르면 둘 다 적는다(웹 `josa` 와 같다)
  public static func josa(_ word: String, _ withFinal: String, _ without: String) -> String {
    let roLike = withFinal == "으" + without
    guard let fin = finalSound(word) else { return roLike ? "(으)\(without)" : "\(withFinal)(\(without))" }
    if fin == .none || (roLike && fin == .rieul) { return without }
    return withFinal
  }

  enum Final { case none, rieul, other }

  /// 끝에서 건너뛸 글자 — 닫는 따옴표 · 괄호와 JS \s 의 공백(웹 josa 의 TRAILING 과 같은 집합)
  static let trailing: Set<Unicode.Scalar> = {
    var s = Set("」』\"'’”)]）".unicodeScalars)
    for v: UInt32 in [0x09, 0x0A, 0x0B, 0x0C, 0x0D, 0x20, 0xA0, 0x1680, 0x2028, 0x2029, 0x202F, 0x205F, 0x3000, 0xFEFF] { s.insert(Unicode.Scalar(v)!) }
    for v: UInt32 in 0x2000...0x200A { s.insert(Unicode.Scalar(v)!) }
    return s
  }()

  /// 끝소리 — 닫는 따옴표 · 괄호 · 공백을 건너뛰고 본다. 한글 · 숫자 · 대문자 약어만 알고 나머지는 nil.
  /// 정규식(…+$)은 긴 공백에서 길이의 제곱으로 느려지므로(앱이 넘기는 값이 들어온다) 끝에서부터 걷는다
  static func finalSound(_ word: String) -> Final? {
    var scalars = word.unicodeScalars[...]
    while let last = scalars.last, trailing.contains(last) { scalars = scalars.dropLast() }
    let trimmed = String(String.UnicodeScalarView(scalars))
    guard let ch = scalars.last else { return nil }
    let code = ch.value
    if (0xAC00...0xD7A3).contains(code) {
      let j = (code - 0xAC00) % 28
      return j == 0 ? Final.none : j == 8 ? .rieul : .other
    }
    // 영 일 이 삼 사 오 육 칠 팔 구 — 10 · 100 도 끝자리 0 처럼(십 · 백)
    if ch.isASCII, let d = Int(String(ch)) {
      return [Final.other, .rieul, .none, .other, .none, .none, .other, .rieul, .rieul, .none][d]
    }
    // 대문자로만 끝나는 낱말(API · SNS)만 약어 — 엘(L) · 엠(M) · 엔(N)만 받침
    if ("A"..."Z").contains(ch), trimmed.contains(#/(?:^|[^A-Za-z])[A-Z]+$/#) {
      return ch == "L" ? .rieul : (ch == "M" || ch == "N") ? .other : Final.none
    }
    return nil
  }
}

/// 사전 키 — 생성된 묶음이 이름으로 칸을 읽는다
struct TextKey: CodingKey {
  let stringValue: String
  var intValue: Int? { nil }
  init(_ key: String) { stringValue = key }
  init?(stringValue: String) { self.stringValue = stringValue }
  init?(intValue: Int) { nil }
}

extension KeyedDecodingContainer where Key == TextKey {
  /// 없거나 모양이 다르면 빈 값 — 사전이 어긋나도 앱이 멈추지 않게(어긋남은 web/ui 테스트가 CI 에서 잡는다). 처음 읽을 때 한 번 알린다
  func read<T: Decodable>(_: T.Type, _ key: String, or empty: @autoclosure () -> T) -> T {
    do {
      if let value = try decodeIfPresent(T.self, forKey: TextKey(key)) { return value }
      TenseigoMessages.log.error("기본 문구에 \(key, privacy: .public) 가 없어 빈 값으로 둡니다")
    } catch {
      TenseigoMessages.log.error("기본 문구 \(key, privacy: .public) 의 모양이 달라 빈 값으로 둡니다")
    }
    return empty()
  }
}

/// 깨진 값은 nil 로 — 한 언어가 깨져도 사전 전체를 버리지 않게
struct Lenient<T: Decodable>: Decodable {
  let value: T?
  init(from decoder: any Decoder) throws { value = try? T(from: decoder) }
}
