# TASK-1 구현 문서: 앞 증분 인수 시험을 지금 동작에 맞춘다 (QA)

- 에픽: epic-20261119-i3
- 역할: qa
- cut base: `origin/epic/epic-20261119-i3` (fccc0623)
- 결과: 시험 수정 0건. 다섯 갈래 밖 실패 하나를 발견 목록에 올리고 사람 판단을 기다린다.

## 판정 요약

- 지금 판정할 것: `test/acceptance/epic-20261119/tc-001-calm-source.test.ts` 의 단언 (3)·(5)를 어떻게 닫을지. 앱이 라우트 틀에 `data-calm="true"` 를 달고 `globals.css` 에 calm 반경 8px 토큰을 둘지, 테스트 계획을 고쳐 두 단언을 뺄지 사람이 정한다.
- 이 task 가 고친 시험: 없다. 기준 실행에서 다섯 갈래(Key 이름·응답 뒤 이동·흉 본편 길·소진 남은 횟수·확률표)로 풀 실패가 하나도 없었다.
- 미결 사안: 1건(아래 발견 목록).

## 1. 기준 실행

명령: `corepack pnpm test test/acceptance/epic-20261119-i3 -t "TC-epic-20261119-i3-00[12]"` (cut base 그대로, 2026-11-27)

| TC | 결과 | 내용 |
|---|---|---|
| TC-epic-20261119-i3-001 (must 넷) | green | `omikuji-draw-i2`~`-i5` 에 실패·로딩 실패·건너뜀·todo 0 |
| TC-epic-20261119-i3-002 (should 넷) | red | `test/acceptance/epic-20261119` `{"total":16,"passed":15,"failed":1,"skipped":0,"todo":0,"failedFiles":0}` |

TC-002 의 `failedNames` 는 하나다.

- `epic-20261119 차분한 뽑기 소스 TC-epic-20261119-001 세 화면 소스에 고정 폭과 색 리터럴이 없고 세 라우트 틀에 data-calm 표시와 calm 반경 토큰이 있다`

나머지 should 디렉터리 셋(`test/acceptance/omikuji-draw`·`test/acceptance/epic-20261119-i2`·`integration_test/acceptance/omikuji-draw`)은 실패 0 이었다.

## 2. 실패 시험 분해

단독 실행 `corepack pnpm test test/acceptance/epic-20261119/tc-001-calm-source.test.ts` 의 실패 단언은 셋이다.

| 단언 | 실패 내용 | 다섯 갈래 | 닫는 쪽 |
|---|---|---|---|
| (3) 세 라우트 모두 `data-calm="true"` 1번 이상 | 세 라우트 모두 0번 | 밖 | 정해지지 않음 |
| (4) `rounded-full` 0번 | 컴포넌트 파일 세 곳에 남음 | 밖 | TASK-2 (ADR-0052 2.5 가 컨트롤을 `rounded-[8px]` 로 바꾼다) |
| (5) 테마 파일 rounded 아래 calm 토큰 8px | `apps/web/app/globals.css` 에 해당 줄 없음 | 밖 | 정해지지 않음 |

- (4)는 앱이 승인된 동작(ADR-0052 2.5)과 아직 달라서 나는 실패다. ADR-0052 2.1 「앱이 승인된 동작과 달라서 실패하는 시험은 앱을 구현 task 가 고친다」 에 따라 시험을 고치지 않는다. TASK-2 가 머지되면 풀린다.
- (3)·(5)는 다섯 갈래 어디에도 들지 않는다. `context/TASK-2.md` 2.5 는 반경을 `rounded-[8px]` 임의값 낱말로 적는다고만 하고 테마 토큰이나 라우트 `data-calm` 표시는 말하지 않는다. TASK-2 범위에도 두 파일 변경이 없다. 그래서 TASK-2 가 머지돼도 (3)·(5)는 red 로 남고 TC-002 도 red 로 남는다(추정, TASK-2 명세 기준).

## 3. 범위 지킴

- 시험 파일·지원 파일을 바꾸지 않았다. `skip`·`todo` 를 더하지 않았다.
- QA 규칙대로 앱 구현 코드를 읽지 않았다. 판단 근거는 시험 출력과 `context/`·`tasks/` 명세뿐이다.

## 6. 자가검증 기록

| batch | 테스트 | 명령 | 결과 |
|---|---|---|---|
| - | 없음(시험 수정 없음) | `corepack pnpm test test/acceptance/epic-20261119-i3 -t "TC-epic-20261119-i3-00[12]"` | TC-001 green, TC-002 red(위 1절) |
| - | 없음 | `corepack pnpm test test/acceptance/epic-20261119/tc-001-calm-source.test.ts` | red, 단언 (3)(4)(5) 실패(위 2절) |

- 결정 기록: TC-epic-20261119-001 은 다섯 갈래 밖 단언으로 실패한다. task 2절 「다섯 갈래로 고칠 수 없는 시험은 고치지 않고 발견 목록에 적고 `needs_human` 으로 멈춘다」 를 따랐다.

## 발견 목록

1. `test/acceptance/epic-20261119/tc-001-calm-source.test.ts` `TC-epic-20261119-001` — 단언 (3) 라우트 `data-calm="true"` 와 (5) `globals.css` calm 반경 8px 토큰이 다섯 갈래 밖이다. 이번 에픽 설계(ADR-0052 2.5)와 TASK-2 범위가 둘을 만들지 않는다. 사람이 고를 길: (가) 엔지니어 task 를 더해 라우트 셋에 `data-calm="true"` 를 달고 `@theme` 에 calm 반경 토큰을 둔다 (나) 테스트 계획을 고쳐 두 단언을 뺀다. 어느 쪽이든 AC-002(should, 실패 0)는 그 전까지 지킬 수 없다.
