<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-25
last-reviewed: 2026-11-25
status: draft
epic-key: result-expectation-gap
task-id: TASK-28
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-28.md
  - .planning/epics/result-expectation-gap/context/TASK-28.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-28 TC-result-expectation-gap-003 의 처음 접힘 단언을 조건 없는 모두 접힘으로 되돌린다

## 판정 요약

- 만드는 것: `page-order.test.ts` 의 TC-003 `it` 블록에서 처음 펼침 허용 줄을 걷고 모든 구획이 접혀 있다는 단언을 조건 없이 둔다. 끝 상태는 assertion red 다. 구현 코드는 바꾸지 않는다.
- 지금 판정할 것:
  - task V3 의 `CR 대기` 0줄 조건을 파일 전체로는 채우지 못했다. TC-001 `it` 블록에 `CR 대기` 주석 4줄(133·144·163·170행)이 남는다. task 2절 제외 범위와 V1(hunk 가 모두 TC-003 블록 안)이 TC-001 블록을 건드리지 않게 정해 그쪽을 따랐다. TC-003 블록 안의 `CR 대기` 는 0줄이다.
  - 앞 에픽 시험 묶음 `TC-epic-20261104-034`(`prior-acceptance.test.ts`)는 base 부터 실패다. 실패 목록 수가 2건에서 3건으로 늘었다. 통과·실패 판정은 base 와 같다. 이 TC 는 TC-003 이 red 인 동안 green 이 될 수 없다.
- 남은 위험: TC-003 은 상류 확인 요청(처음 화면에서 성격 설명 구획을 펼친 채로 둘 것인가)의 답이 나기 전까지 red 다. 이 PR 이 머지되면 인수 시험 실행의 실패 수가 15건에서 16건으로 는다. 게이트 배정 검사(`verify_gate_mapping.py`)는 task 파일의 V 줄을 읽지 못해 `skipped`(형식 밖)였다. 판정하지 않은 것이라 4절이 V1~V5 를 모두 받고 게이트 값이 `static`·`integration` 뿐인지 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| V3 의 `CR 대기` 0줄이 파일 전체인지 TC-003 블록인지 | 구현 계획 담당 | TC-001 블록의 `CR 대기` 주석을 걷는 task 를 따로 두거나 V3 문구를 TC-003 블록으로 좁힌다 |

## 1. 가정·전제

- A1: 작은 변경 예외를 썼다. 바꿀 파일이 시험 파일 하나이고 batch 가 하나라 subagent 없이 이 세션이 직접 고쳤다.
- A2: V1 과 V3 이 부딪히는 곳에서는 task 2절 범위·제외와 V1 을 따른다. TC-001 `it` 블록은 한 글자도 바꾸지 않는다.
- A3: 경우별 수 단언 둘은 `expect.soft` 로 둔다. 같은 경우의 요소별 단언이 이어서 돌아 실패 메시지에 펼친 구획 이름이 함께 실린다. 요소별 단언은 원래대로 `expect` 다.
- A4: QA 역할 규칙대로 구현 코드(`apps/web/**`·`packages/**`)는 읽지 않았다. 판정 근거는 테스트 계획 사본(`context/TASK-28.md`)과 시험 실행 결과다.
- A5: 인수 시험 리포트는 저장소 밖(`/tmp/reg-task28-*.json`)에 받았고 커밋하지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/result-expectation-gap/page-order.test.ts` | 수정 | TC-003 `it` 블록의 처음 펼침 허용 줄을 걷고 모두 접힘을 조건 없이 단언한다 | read |
| `.planning/epics/result-expectation-gap/impl/TASK-28.md` | 신규 | 이 task 의 구현 문서 | read |

**손대지 말 것**: `apps/web/**`·`packages/**`, 같은 파일의 TC-001 `it` 블록, TC-003 `it` 의 다른 단언(입력 꼴·묶음 차례·기대 구획 목록·빈 구획 변형), `page-chunks.test.ts`, epic-20261104 시험과 그 골든, `it` 이름과 수.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | TC-003 처음 접힘 단언을 조건 없는 모두 접힘으로 되돌림 | `integration_test/acceptance/result-expectation-gap/page-order.test.ts`, `.planning/epics/result-expectation-gap/impl/TASK-28.md` | 그 파일 단독 실행에서 TC-003 이 assertion 으로 실패하고 TC-001 이 통과한다. 인수 시험 전체 실행의 나머지 목록이 base 와 같다 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 의 경로와 hunk 머리를 본다 | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `integration_test/acceptance/result-expectation-gap/page-order.test.ts` 와 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-28.md` 밖의 경로를 담지 않는다. 같은 diff 의 hunk 가 모두 TC-003 `it` 블록 안이고 `it(` 이름 문자열이 바뀐 줄이 0이다(hunk 머리 목록을 PR 본문에 싣는다). |
| V2 | 1 | integration | `corepack pnpm test integration_test/acceptance/result-expectation-gap/page-order.test.ts` 를 JSON 리포트로 받아 TC-003 의 상태와 실패 메시지 첫 줄, TC-001 의 상태를 본다 | `corepack pnpm test integration_test/acceptance/result-expectation-gap/page-order.test.ts` 에서 TC-result-expectation-gap-003 이 컴파일되고(import 오류·타입 오류 0) 실행 1·skip 0 이며 assertion 으로 실패한다. 실패 메시지 첫 줄이 처음 펼침 단언(성격 설명 토글의 `aria-expanded` 나 `hidden` 없는 `02.section_body` 수 기대 0)이다. 그 줄을 PR 본문에 싣는다. 같은 실행의 TC-result-expectation-gap-001 결과가 base(epic root)와 같다. |
| V3 | 1 | static | 시험 파일에서 네 낱말과 `.skip`·`.todo`·`.only` 와 TC-003 `it(` 줄을 찾는다 | `rg -n "CR 대기\|expectedOpenIds\|isOpenAt\|처음 펼친 구획 비율" integration_test/acceptance/result-expectation-gap/page-order.test.ts` 가 0줄이고 `rg -n "\.skip\|\.todo\|\.only" integration_test/acceptance/result-expectation-gap/page-order.test.ts` 가 0줄이다. `rg -c "it\(\"TC-result-expectation-gap-003" integration_test/acceptance/result-expectation-gap/page-order.test.ts` 가 1이다. 출력을 PR 본문에 싣는다. |
| V4 | 1 | integration | `corepack pnpm test test/acceptance integration_test/acceptance` 를 고치기 전과 뒤에 JSON 리포트로 받아 실패 시험 이름을 견준다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)의 TC-003 을 뺀 통과·실패 시험 목록이 base(epic root)와 같다. `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts` 의 결과가 base 와 같다는 줄을 따로 적는다. 두 목록을 PR 본문에 싣는다. |
| V5 | 1 | static | 게이트 래퍼(`gate_verify.sh --base origin/epic/result-expectation-gap`)를 돌린다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

## 5. 리스크·트레이드오프

- 리스크: TC-003 이 red 로 남아 `TC-epic-20261104-034`(앞 에픽 인수 시험 실패 0)가 green 이 될 길이 하나 더 막힌다. 그 TC 는 base 부터 다른 실패 2건으로 red 다.
- 대응: 시험을 풀지 않는다. 테스트 계획이 정한 대로 AC-result-expectation-gap-003 과 코드의 차이를 드러낸 채 둔다. 푸는 길은 상류 확인 요청의 답(AC 의 CR 승인 또는 코드를 접히게 맞춤)이다.
- 리스크: 수 단언을 `expect.soft` 로 두어 첫 경우의 요소별 단언까지 실패 메시지에 실린다. 나머지 세 경우는 첫 경우의 `expect` 실패 뒤라 돌지 않는다.
- 대응: 네 경우 모두 같은 까닭으로 실패하는지는 임시 탐침으로 확인하고 6절에 적었다.
- graphify skip 사유: 시험 파일 안의 단언만 바꿨고 내보내는 심볼을 바꾸지 않았다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static: 바뀐 경로는 시험 파일과 이 문서 둘. hunk 머리 `@@ -239,18 +239,11 @@ describe("접힘 처음 상태", () => {` 와 `@@ -263,26 +256,30 @@ describe("접힘 처음 상태", () => {` 둘 다 TC-003 블록 안. `it(` 이름이 바뀐 줄 0<br>V2 충족 · integration: 실행 2·skip 0. TC-003 failed, 실패 메시지 첫 줄 `AssertionError: ko 창작자 의 hidden 없는 02.section_body 수: expected 1 to be +0`. 이어서 `ko 창작자 의 aria-expanded="true" 인 02.section_toggle 수: expected 1 to be +0`, `ko 창작자 성격 설명 토글 aria-expanded: expected 'true' to be 'false'`. 수집·import 오류 0. TC-001 passed(base 도 passed)<br>V3 일부 충족 · static: `expectedOpenIds`·`isOpenAt`·`처음 펼친 구획 비율` 0줄, `.skip`·`.todo`·`.only` 0줄, TC-003 `it(` 1줄. `CR 대기` 는 TC-003 블록 0줄이고 TC-001 블록에 4줄(133·144·163·170행) 남음(판정 요약)<br>V4 충족 · integration: base 1864건 중 통과 1849·실패 15·skip 0. 고친 뒤 1864건 중 통과 1848·실패 16·skip 0. 실패 목록은 base 15건에 TC-003 하나가 더해진 것과 같다. `prior-acceptance.test.ts` 는 base 와 고친 뒤 모두 failed(`TC-epic-20261104-034`)이고 실패 목록 수만 2건에서 3건으로 늘었다<br>V5 일부 충족 · static: 게이트 래퍼 green(설치·관련 단위 시험·타입 검사·린트). 전체 단위 시험과 빌드는 아래 「게이트 래퍼」 줄 | skip — 시험 파일 안 단언만 바꿈 | 구현 코드를 바꾸지 않아 해당 없음. 대신 고치기 전 판에서 TC-003 passed, 고친 판에서 failed 를 같은 명령으로 확인 | 테스트: integration_test/acceptance/result-expectation-gap/page-order.test.ts ← V2 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음(이름을 바꾸지 않았다)<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |

- 게이트 래퍼(V5): `gate_verify.sh --base origin/epic/result-expectation-gap` 가 `GATE_VERIFY_RESULT=green checks=4` 였다. task 모드라 설치·관련 단위 시험(`vitest run --changed`, acceptance 제외)·타입 검사·린트 넷을 돌았다. 전체 단위 시험과 빌드는 래퍼가 빼고 에픽 머지 PR 의 필수 CI 가 돈다. 그래서 V5 의 다섯 명령 가운데 전체 단위 시험과 빌드는 이 PR 에서 직접 확인하지 않았다. 바뀐 파일이 인수 시험 하나와 문서 하나라 두 명령의 입력은 base 와 같다.
- 멈춤 조건 확인(task 3절): 고친 뒤 TC-003 은 red 라 「green 이면 멈춤」 은 해당하지 않는다. red 의 까닭이 처음 펼침 하나인지는 두 가지로 확인했다.
  - 고치기 전 판의 단언(구획이 3개 이상이면 성격 설명 하나만 펼침)이 base 에서 통과했다. 고친 것은 그 허용 줄뿐이다.
  - 임시 탐침: 요소별 단언 셋을 잠깐 `expect.soft` 로 바꿔 돌렸다. 네 경우(`ko 창작자`·`ko 다른 브라우저(가)`·`en 창작자`·`en 다른 브라우저(가)`) 모두 `hidden` 없는 본문 1개, `aria-expanded="true"` 토글 1개였고 펼친 구획은 `personality_features` 하나였다. 실패 40건이 모두 그 구획의 토글·본문·문장 단언이고 다른 종류의 실패는 없었다. 탐침은 되돌렸고 커밋하지 않았다.
- `TC-epic-20261104-034` 의 실패 목록 원소 이름은 리포트에 실리지 않아(`expected [ …(3) ] to deeply equal []`) 직접 확인하지 못했다. 전체 실행에서 앞 에픽 소속 실패가 이 에픽의 TC-035·TC-036·TC-003 셋뿐이라 그 셋으로 본다.
- 인수 시험 리포트: `/tmp/reg-task28-base-acc.json`(고치기 전), `/tmp/reg-task28-head-acc.json`(고친 뒤), `/tmp/reg-task28-head-page-order.json`(고친 파일 단독). 저장소 밖이라 커밋하지 않았다.

## N. Notes

- base 에서 이미 실패하던 15건(고친 뒤에도 그대로): `TC-epic-20261104-034`, `TC-epic-20261115-i2-002`·`003`·`004`·`007`, `TC-epic-20261116-i2-005`·`008`, `TC-result-expectation-gap-035`·`036`, `TC-epic-20261119-001`·`002`·`014`·`015`·`016`·`017`. 첫 실패 줄은 `TC-epic-20261104-034` 의 목록 수(2 → 3)를 빼고 base 와 같다.
