# 기여 · 릴리스

작업 규칙(디자인 정본, 토큰만, 하이드레이션 0, 글쓰기 가이드, 변경 기록)은 [`AGENTS.md`](./AGENTS.md) 에 있습니다. 여기는 손으로 따라 하는 절차입니다.

## 개발 환경

- Node 24 · pnpm 12.14.0 (`corepack enable` 이면 `package.json` 의 `packageManager` 를 따릅니다)
- 공개된 지 1주가 안 된 패키지 버전은 설치하지 않습니다(`pnpm-workspace.yaml` 의 `minimumReleaseAge`). 버전은 정확히 고정합니다(`saveExact`).

```sh
pnpm install
pnpm dev      # 토큰·부품을 빌드하고 문서 사이트를 http://localhost:5190 에
pnpm check    # build · typecheck · test · lint 전부 — 커밋 전에
```

문서 사이트는 `@tenseigo/ui` 의 원본(`web/ui/src`)을 바로 읽으므로 부품을 고치면 빌드 없이 바로 보입니다.

## 부품 하나 더하기

1. 부품 `web/ui/src/<분류>/<이름>.tsx` — 부품 하나 = 파일 하나, `export function <이름>`
2. 계약 `web/ui/src/<분류>/<이름>.contract.json` (관리 화면 부품은 생략 가능)
3. 문서 페이지 `site/src/pages/<분류>/<이름>.page.tsx` — 저장하면 사이드바에 저절로 나타납니다
4. changeset 과 변경 기록 한 줄 (아래)

페이지 모양, 계약 필드, 품질 기준, 세 언어(웹 · SwiftUI · Compose) 예제 규칙은 [`site/README.md`](./site/README.md) 에 있습니다.

## 변경을 적는 법

바뀐 것 하나마다 두 곳에 적습니다.

```sh
pnpm changeset   # 패키지와 크기(patch · minor · major)를 고르고 한 줄 설명 — .changeset/*.md 가 생깁니다
```

그리고 `site/src/changelog/entries.ts` 의 맨 위 「다음 버전」 묶음에 한 줄:

```ts
{
  version: NEXT,
  upgrade: ['Select 의 `onChange` 를 `onValueChange` 로 바꿉니다.'], // 쓰는 쪽이 고칠 게 있을 때만
  items: [{ type: 'changed', text: 'Select 의 값 바꿈 콜백 이름을 다른 입력 부품과 맞췄습니다', page: '/inputs/select' }],
},
```

| 크기 | 언제 |
|---|---|
| patch | 고침. 쓰는 쪽은 그냥 올리면 됩니다 |
| minor | 새 부품 · 새 변형 · 새 토큰. 0.x 동안은 쓰는 쪽 코드를 고쳐야 하는 변경도 minor 이고, 이때는 `upgrade` 를 꼭 적습니다 |
| major | 1.0 이후, 쓰는 쪽 코드를 고쳐야 하는 변경 |

PR 검사(`pnpm changelog:check`)가 changeset 은 있는데 「다음 버전」 묶음이 없으면 실패합니다.

## 릴리스

### 평소 (자동)

1. changeset 이 든 PR 을 main 에 합칩니다.
2. `Release` 워크플로가 「chore: 버전 올리기」 PR 을 엽니다 — 버전 번호, 패키지별 `CHANGELOG.md`, 문서 사이트 변경 기록의 「다음 버전」 → `0.x.y (날짜)` 가 들어 있습니다. 이 PR 은 워크플로 토큰으로 만들어져 `CI` 가 붙지 않습니다. 합친 뒤 배포 전에 `build` 단계가 CI 와 같은 검사(`check` · `changelog:check` · `check:pack`)를 다시 돌리므로 깨진 채로 올라가지는 않습니다.
3. 그 PR 을 검토하고 합치면 같은 워크플로가 네 단계로 나갑니다.
   - `build` — 검사하고, npm 에 아직 없는 버전을 묶습니다(읽기 권한만).
   - `publish` — 묶음을 npm 에 올립니다. 의존성을 설치하지 않고 npm CLI 만 돌며, 이 단계만 npm 에 올릴 권한(OIDC)을 가집니다. GitHub environment `npm` 에 묶여 main 에서만 돕니다.
   - `tag` — `@tenseigo/ui@0.x.y` 같은 git 태그와 GitHub 릴리스를 만듭니다. main 에 올라올 때마다 돌며, 앞에서 빠진 태그·릴리스(첫 수동 배포 0.1.0 의 릴리스 포함)를 메웁니다.
4. `Pages` 워크플로가 문서 사이트와 예제 사이트를 다시 올립니다.
5. 예제 사이트(`demo/web`)는 npm 에서 받은 버전에 고정돼 있어 저절로 따라오지 않습니다. 새 버전이 npm 에 보이면 `cd demo/web && pnpm add @tenseigo/ui@<새 버전> @tenseigo/design-tokens@<새 버전>` 으로 올리고, 깨지는 변경이면 「이전 버전에서 올리는 법」대로 예제 코드도 고친 뒤 PR 로 냅니다 — 올리는 법이 실제로 통하는지 확인하는 자리이기도 합니다.

버전 날짜는 버전 PR 을 만든(갱신한) 날입니다. 배포일과 하루 이틀 다를 수 있습니다.

### 처음 한 번 (사람이 직접)

npm 의 트러스티드 퍼블리싱은 이미 있는 패키지에만 설정할 수 있어서, 첫 배포는 내 컴퓨터에서 합니다. **이 순서대로** 합니다 — 저장소를 먼저 올리면 `Release` 워크플로가 아직 npm 에 없는 0.1.0 을 올리려다 실패합니다.

1. npm 계정에 2단계 인증을 켜고, npmjs.com 에서 단체 **tenseigo** 를 만듭니다(무료, 공개 패키지).
2. 첫 배포 — 커밋된 상태에서만 됩니다(태그를 커밋에 붙이므로):
   ```sh
   git log --oneline -1   # 첫 커밋이 있는지
   npm login
   pnpm release:dry       # 묶음 내용 확인
   pnpm release           # @tenseigo/design-tokens@0.1.0 → @tenseigo/ui@0.1.0 순서로 올리고 git 태그를 만든다
   ```
3. npmjs.com 의 두 패키지 **Settings → Trusted Publisher** 에 GitHub Actions 를 등록합니다 — Organization/user `prettyturtle`, Repository `tenseigo-design-system`, Workflow `release.yml`, **Environment `npm`**. 같은 화면에서 「토큰으로 배포 금지(Require two-factor authentication and disallow tokens)」를 켭니다.
   - **Allowed actions 에서 `npm publish`(바로 배포)를 꼭 켭니다.** 2026-09 이후 만든 등록은 기본으로 「대기 배포(npm stage publish)」만 허용해, 켜지 않으면 토큰은 받아도 업로드가 `403 OIDC permission denied for this action` 으로 거절됩니다.
   - 등록 뒤 **2일 안에 첫 배포가 성공**해야 합니다. 지나면 등록이 만료돼 새로 만들어야 합니다.
   - `npm trust github …` 명령은 400 으로 실패할 때가 있어, 웹 화면으로 등록하는 편이 확실합니다.
4. 내 컴퓨터의 npm 로그인을 지웁니다: `npm logout` 하고, npmjs.com **Access Tokens** 에 남은 토큰이 있으면 폐기합니다. 이 뒤로는 손으로 `pnpm release` 를 해도 올라가지 않습니다 — 배포는 워크플로로만 합니다.
5. GitHub 에 `prettyturtle/tenseigo-design-system` **빈** 공개 저장소를 만들고 설정합니다.
   - **Settings → Pages → Source**: 「GitHub Actions」
   - **Settings → Actions → General → Workflow permissions**: 「Allow GitHub Actions to create and approve pull requests」 켜기 (버전 PR 을 열려면 필요)
   - **Settings → Environments → New environment `npm`**: Deployment branches 를 「Selected branches」 → `main` 만. (선택) Required reviewers 에 본인을 넣으면 배포 직전에 한 번 더 누르게 됩니다
   - (권장) **Settings → Rules**: main 에 PR 필수 · 강제 push 금지. `@tenseigo/*` 태그는 수정·삭제만 막습니다 — 「만들기 제한」까지 켜면 `tag` 단계의 태그 push 가 거부됩니다(켜려면 GitHub Actions 를 예외로)
6. 올립니다:
   ```sh
   git remote add origin https://github.com/prettyturtle/tenseigo-design-system.git
   git push -u origin main
   git push origin --tags
   ```
   `CI` · `Pages` 워크플로가 돌고, `Release` 는 0.1.0 이 이미 npm 에 있으니 아무것도 올리지 않습니다. 그 뒤로는 위 「평소」 대로 토큰 없이 나갑니다.

### 배포물이 맞는지

- `web/ui` 빌드(`node scripts/build.ts`)는 부품 파일마다 JS 와 `.d.ts` 를 따로 내고, 원본의 `'use client'` 가 빌드 결과에도 그대로 있는지 검사합니다.
- `pnpm check:pack`(CI 에서도 돎)이 실제 npm 묶음을 임시 폴더에 풀어, 원본의 모든 부품·모듈이 `@tenseigo/ui/<분류>/<이름>` 으로 풀리는지, `.d.ts` · `'use client'` · `@source` · README · LICENSE 가 있는지, 문서 사이트용 원본 조건으로도 원본 파일로 풀리는지 봅니다.
- `web/ui/src/<분류>/` 에 `.tsx` 가 아닌 `.ts` 모듈을 새로 두면 `web/ui/package.json` 의 `exports` 에 그 경로를 따로 적습니다 — `./*` 는 `.tsx` 만 가리킵니다. 빠뜨리면 `check:pack` 이 알려 줍니다.
