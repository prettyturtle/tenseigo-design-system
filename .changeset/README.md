# Changesets

바뀐 점 하나를 파일 하나로 적어 두는 곳입니다. `pnpm changeset` 을 실행하면 어떤 패키지가 얼마나(patch · minor · major) 바뀌는지 묻고 이 폴더에 파일을 만듭니다.

- 두 패키지(@tenseigo/ui · @tenseigo/design-tokens)는 늘 같은 버전으로 함께 나갑니다(`fixed`).
- 같은 변경을 문서 사이트 변경 기록(`site/src/changelog/entries.ts` 의 「다음 버전」 묶음)에도 한 줄 적습니다. 그쪽이 사람이 읽는 변경 기록과 「이전 버전에서 올리는 법」 입니다.
- 자세한 절차는 저장소 맨 위 `CONTRIBUTING.md` 의 「릴리스」 절을 봅니다.
