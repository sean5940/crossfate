# TASK-0p 컨텍스트: 인수 테스트 원문 (QA)

TASK-0p 는 TASK-0a 와 같은 입력 사본을 쓴다. 중복을 피하려고 같은 디렉토리의 `context/TASK-0a.md` 를 정본으로 가리킨다. 원본과 해시는 그 파일 머리와 같다.

- `epics/epic-20261119/test-plan.md` git_blob 1acadae04198e36cc7771edb47692601450619f5 (2026-11-20 재생산 판. TC-013 에 `baseline: green` 이 붙었다. TC-006·TC-013 둘은 쓰는 시점에 green 이어도 된다)
- `decisions/adr/0047-calm-draw-odds-stage.md` git_blob 3d554eb8ff87f705cc6b1155c3a20dc1e7c5a734
- `epics/epic-20261119/ux/keys.md` git_blob 2efbf48d6da28d457462994f1e854731643ca169

읽는 곳(모두 `.planning/epics/epic-20261119/context/TASK-0a.md`):

- 2절: 테스트 계획 1절 공통 규칙(Key 표기, 시각 대역, 가짜 서버, `feedShake`, `expectedGauge`, 시각 상수)
- 3절: 실행 환경(시험 파일 위치 `test/acceptance/epic-20261119/`, 파일 머리 환경 주석, 코드 앵커)
- 4절과 그 뒤: 자동 TC 원문 001·002·004~017(`TC-013`~`TC-017` 은 같은 파일 뒤쪽에 있다)
- 1절의 시험 진입점(`rollFor`·`randomForRoll`·`stubMatchMedia`) 시그니처: 이 task 가 `apps/web/test-support/omikuji.ts` 에 더한다

스텁(앱 코드)은 TASK-0a 가 이미 머지한 상태에서 시작한다. 스텁 값은 새 표와 달라도 되므로 인수 테스트는 그 스텁에 대해 assertion 으로 실패해야 한다.
