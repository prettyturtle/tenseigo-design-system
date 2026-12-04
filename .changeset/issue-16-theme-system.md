---
'@tenseigo/ui': minor
---

ThemeProvider 에 밝기를 기기에 맡기는 「시스템 설정」(themeMode: 'system')을 더했습니다. useTheme 의 themeMode · setThemeMode 로 고르고, 기기의 다크 모드가 바뀌면 화면도 바로 따라 바뀝니다. 첫 화면 스크립트(makeThemeInitScript)는 저장된 themeMode 가 'system' 이면 지금 기기 밝기로 그리고, parseThemeCookie 는 themeMode 를 읽습니다. defaults={{ themeMode: 'system' }} 를 주면 사용자가 고르기 전까지 기기를 따라가고, 주지 않으면 예전처럼 처음 연 순간의 밝기를 기억합니다. theme 은 그대로 지금 보이는 'light' · 'dark' 입니다.
