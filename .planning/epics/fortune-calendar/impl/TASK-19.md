<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-24
last-reviewed: 2026-10-24
status: draft
epic-key: fortune-calendar
task-id: TASK-19
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-19.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-19 Q-fortune-calendar-57 답대로 고친 테스트 계획에 맞춰 TC-fortune-calendar-010 의 스냅숏 단언을 숫자 배열 꼴로 고치고 TC-fortune-calendar-013 을 대조한다

## 판정 요약

- 만드는 것: batch 하나입니다. TC-fortune-calendar-010 의 열기 직후 스냅숏 단언을 테스트 계획 원문(`context/TASK-0b.md` 180줄)대로 바꿉니다. 스냅숏 문자열을 `JSON.parse` 하고 `product`·`sections.reading`·`sections.dateCourse.text`·`sections.lotto` 를 견줍니다. TC-fortune-calendar-013 은 대조만 하고 고치지 않습니다.
- 지금 판정할 것:
  - (a) V4 와 이 문서. task V4 는 `git diff --name-only epic/fortune-calendar` 가 인수 테스트 경로 밖을 담지 않는다고 적었습니다. 이 impl 문서도 같은 PR 에 오릅니다. impl/TASK-18 의 (a) 와 같은 판단으로 이 문서 하나를 예외로 둡니다.
  - (b) 스냅숏 파싱 실패를 null 로 받습니다. 스냅숏이 비었거나 JSON 이 아니면 `JSON.parse` 가 `SyntaxError` 를 던집니다. 그러면 red-first 가 assertion 실패가 아니게 됩니다. 그래서 도우미 `parseSnapshot` 이 null 을 내고 뒤 단언이 기대값 불일치로 떨어지게 했습니다. 테스트 계획 원문과 다르게 가는 곳은 아닙니다.
  - (c) `lottoLines` 첫 인자는 원문대로 글자 `"m-fc-x"` 로 씁니다. `PAIR_X.matchId` 와 같은 값이지만 V2 의 줄 검사가 원문 호출 꼴을 찾기 때문입니다.
- 남은 위험:
  - TASK-6 머지 전이라 TC-010 은 페이지에 상세 자리가 없어 `recorded.length` 단언(155줄)에서 먼저 떨어집니다. 새 스냅숏 단언 줄이 실제 스냅숏으로 green 이 되는지는 TASK-6 PR 의 V2 가 봅니다.
  - 인수 명령 전체를 돌릴 때 baseline green 인 TC-fortune-calendar-050 이 5초 기본 시간 한도를 넘겨 떨어지는 일이 있습니다. 착수판과 머리판 모두에서 같은 부하일 때 똑같이 났고 단독으로 돌리면 통과합니다(6절 batch 1). 이 task 가 손대지 않은 파일입니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: 설계 정본은 `context/TASK-0b.md` 의 TC-fortune-calendar-010(175~180줄)·013(196~201줄)입니다. 테스트 계획 원문은 이 워커가 읽을 수 없어 사본을 따랐습니다.
- A2: 구현 코드(`apps/web/**` 로직)는 읽지 않았습니다. `apps/web/server/fortune-calendar/lotto.ts` 는 export 줄(`LottoLine`·`lottoLines`·`formatLottoLine`)만 Grep 으로 봤습니다. 타입 가드가 `LottoLine` 튜플을 내야 `formatLottoLine` 에 넘길 수 있어서입니다.
- A3: 기록 문자열 묶음 `recorded` 의 차례는 상세 풀이 1 · 데이트 코스 1 · 로또 5 입니다(`deepAreaByTitle` 79줄). 그 차례로 구조 분해해 견줍니다.
- A4: 둘째·셋째 렌더 단언과 `listBoughtPastPeriods` 단언은 바꾸지 않습니다.

## 2. 영향 파일

`I/` 는 `integration_test/acceptance/fortune-calendar/` 를 줄인 것입니다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `I/week-past-weeks.test.ts` | 수정 | 열기 직후 스냅숏 단언을 JSON 파싱과 숫자 배열 견줌으로 바꾸고 도우미 `parseSnapshot`·`isLottoArray` 를 더함 | read |

대조만 하는 파일: `I/lotto-stable.test.ts`(TC-fortune-calendar-013).

**손대지 말 것**: `apps/web/**`·`packages/**`·`vitest.config.ts`·공유 설정·`scripts/**`·CI·`ultra.config.json`·open-to-unlock 인수 테스트와 지원 모듈·다른 TC 파일.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 | 덮는 V |
|---|---|---|---|---|
| 1 | TC-010 스냅숏 단언을 숫자 배열 꼴로 고치고 TC-013 대조 | `I/week-past-weeks.test.ts` | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar` + 인수 명령 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=junit` 를 착수판(분리 worktree)과 머리판에서 한 번씩 | V1 V2 V3 V4 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | 머리판 인수 명령에서 TC-010 이 `AssertionError` 로 실패하고 errors 0 | TC-010 실패 줄과 vitest 요약 |
| V2 | 1 | static | `rg -n "JSON.parse\|sections.lotto\|formatLottoLine\|lottoLines\|toContain"` 출력에 네 가지 단언이 있고 스냅숏 `toContain` 0줄 | rg 출력 |
| V3 | 1 | static | `git diff` 가 스냅숏 단언과 도우미만 바꿈. TC-013 대조 결과 | diff 와 대조표 |
| V4 | 1 | static | 변경 경로 · CIC-0001 실행 파일에 acceptance 0 · typecheck 0 · 통과 TC 수 비교 | 통과 목록 비교 |

## 5. 리스크·트레이드오프

- 리스크: 공용 심볼 수정이 없습니다. 새 도우미 둘은 이 시험 파일 안에만 있습니다. graphify skip 사유: worktree 라 graphify MCP 가 막혀 있고 변경이 시험 파일 한 개 안입니다.
- 트레이드오프: `isLottoArray` 는 줄 수 5·줄 길이 6·정수만 봅니다. 1~45 범위·오름차순은 TC-fortune-calendar-012 몫이라 여기서 다시 보지 않습니다. 숫자 값은 `lottoLines` 와 `toEqual` 로 견주므로 범위가 틀리면 그 단언에서 떨어집니다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration 머리판 인수 명령 tests 405 · failures 75 · errors 0, `type="AssertionError"` 75건. TC-010 실패 줄 `기록한 문자열 수(상세 풀이 1·데이트 코스 1·로또 5): expected +0 to be 7` (AssertionError). V2 충족 · static rg 출력 14·98·162~165줄에 import·`JSON.parse`·`sections.lotto` 숫자 단언·`formatLottoLine` 견줌·`lottoLines("m-fc-x", "2026-10-12")` 견줌. `toContain` 은 171·173·174줄 셋이고 모두 링크 주소·Key 목록 대상이라 스냅숏 대상 0줄. V3 충족 · `git diff` 가 import 한 줄·도우미 두 개·스냅숏 단언 덩어리(156~165줄)뿐이고 둘째·셋째 렌더 단언 줄 변경 0. TC-013 대조: 원문 "함수 값(숫자 배열)의 각 줄을 `formatLottoLine` 한 글자와 같다" 는 `lotto-stable.test.ts` 75줄 `lottoLines(...).map(formatLottoLine)` 과 79줄 렌더 글 견줌이 이미 같아 고칠 것 없음. 네 렌더·스냅숏 없는 렌더(64~73줄)·`LOTTO_SEED_PREFIX`(83줄)도 원문과 같음. V4 충족 · `git diff --name-only origin/epic/fortune-calendar...HEAD` 가 이 시험 파일 하나(impl 문서는 판정 요약 (a) 예외). CIC-0001 명령 junit 결과 144 파일 · tests 1703 · failures 0 이고 acceptance 경로 파일 0. 래퍼(install·test --exclude acceptance·typecheck·lint·build) `GATE_VERIFY_RESULT=green`. 통과 TC 비교: 착수판(fd7e04e) tests 405 · failures 75, 머리판 tests 405 · failures 75 이고 실패 testcase 75개의 junit 줄 위치가 두 결과에서 모두 같아(5·62·…·3879줄) 실패 집합이 같다. 통과 330개도 같다. 그 뒤 두 번 더 돈 머리판과 한 번 더 돈 착수판은 셋 다 failures 76 이었고 늘어난 하나는 셋 모두 TC-fortune-calendar-050 의 `Test timed out in 5000ms` 였다. 단독 실행으로는 4.6초에 통과 | skip: worktree 라 graphify MCP 가 막힘. 시험 파일 안 도우미만 새로 둠 | 해당 없음: 착수판 TC-010 도 같은 155줄에서 실패한다. 새 단언은 TASK-6 구현 전이라 그 앞 단언에 막혀 닿지 못한다. 붉게 만드는 확인은 TASK-6 몫이다 | 테스트: `integration_test/acceptance/fortune-calendar/week-past-weeks.test.ts` ← V1·V2·V3 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (null 빈값은 스냅숏이 비었거나 JSON 이 아닐 때 null 로 받는 것)<br>테스트 이름: 제목 2개 대조(describe 1·TC-010 1), 걸린 것 없음(TC-ID 와 제목 그대로)<br>케이스 판단: 시나리오 1개 = 케이스 1개, 테스트 계획이 TC-010 을 한 케이스로 정함<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 이 문서는 구현 코드를 읽지 않고 썼습니다. `lotto.ts` 는 export 줄만 봤습니다.
- 착수판 비교는 `git worktree add --detach` 로 만든 분리 worktree(`.worktrees/wt-fortune-calendar-TASK-19-base`)에서 돌렸습니다. junit 결과 파일은 커밋하지 않습니다.
