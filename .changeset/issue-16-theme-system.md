---
'@tenseigo/ui': minor
---

ThemeProvider 에 밝기를 기기에 맡기는 「시스템 설정」(themeMode: 'system')을 더했습니다. useTheme 의 themeMode · setThemeMode 로 고르고, 기기의 다크 모드가 바뀌면 화면도 바로 따라 바뀝니다. theme 은 그대로 지금 보이는 'light' · 'dark' 입니다.

- 사용자가 직접 고른 밝기(테마 버튼 · setTheme · setThemeMode)는 저장값과 쿠키에 themeMode 를 함께 적습니다. 고르기 전의 자동 저장은 예전 형식(`{ theme, season, density }`) 그대로입니다.
- `defaults={{ themeMode: 'system' }}` 를 주면 직접 고른 적 없는 사용자는 기기를 따라갑니다. themeMode 가 없는 예전 저장값(0.5.0 이하가 처음 본 밝기를 자동으로 적은 것)도 고르지 않은 것으로 봅니다. 그래서 0.5.0 이하에서 테마 버튼으로 직접 다크 모드를 고른 사용자는 한 번 다시 골라야 합니다. defaults 를 주지 않으면 예전처럼 저장된 밝기를 씁니다.
- 첫 화면 스크립트(makeThemeInitScript)에 `themeMode: 'system'` 을 줘 ThemeProvider defaults 와 같은 규칙으로 그립니다. parseThemeCookie 는 themeMode('system' · 'light' · 'dark')를 읽습니다.
- 첫 화면 스크립트의 글자가 바뀌었습니다. 해시로 인라인 스크립트를 허용하는 CSP(`script-src 'sha256-…'`)를 쓰면 해시를 다시 계산해 넣습니다.
- 저장할 때 저장값 안의 모르는 키를 지우지 않습니다. 같은 주소에서 0.5.0 이하를 쓰는 다른 앱이 같은 저장 키에 다시 적으면 themeMode 가 지워집니다.
