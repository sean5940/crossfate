<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-29
last-reviewed: 2026-11-29
status: blocked
epic-key: result-expectation-gap-2
task-id: TASK-4
deps: []
kind: scaffold
owner_function: qa
risk: medium
test-fix-for: TASK-2
test-fix-base: feat/result-expectation-gap-2-TASK-2
tested-by: [TC-result-expectation-gap-2-006]
authors: [TC-result-expectation-gap-2-006]
input-docs:
  - .planning/epics/result-expectation-gap-2/brief.md
  - .planning/epics/result-expectation-gap-2/context/TASK-2.md
  - .planning/epics/result-expectation-gap-2/context/TASK-0a.md
  - .planning/epics/result-expectation-gap-2/context/TASK-0d.md
  - .planning/epics/result-expectation-gap-2/impl/TASK-0a.md
  - .planning/epics/result-expectation-gap-2/context/TASK-4.md
  - .planning/epics/result-expectation-gap-2/context/TASK-3.md
related:
  - .planning/epics/result-expectation-gap-2/tasks/TASK-2.md
supersedes: null
superseded-by: null
---

# TASK-4: TASK-2 을 막은 QA 소유 시험을 테스트 계획대로 고친다(시험 수정)

하네스가 TASK-2 엔지니어 워커의 `BLOCK_REASON=needs_test_fix` 를 보고 만든 task 다(scripts/sdlc/test_fix.py). 계획 단계(S4a)가 만든 task 가 아니다.

## 1. 목적

- TASK-2 의 구현은 끝났는데 아래 시험이 낡았거나 테스트 계획과 달라 그 구현 위에서 red 다. 시험을 테스트 계획대로 고쳐 TASK-2 PR 가지 `feat/result-expectation-gap-2-TASK-2` 에 머지한다.
- 머지되면 하네스가 TASK-2 을 in_progress 로 돌리고 고아 복구가 TASK-2 PR 을 다시 검증한다.

## 2. 범위

- 고칠 시험(엔지니어 워커나 검증이 적은 것):
  - `integration_test/acceptance/epic-20261104/task5-result.test.ts` (TC-epic-20261104-001) — 161-170행 문서 순서 목록과 227-233행 조립 덩어리 목록이 type_block 을 운세 요약 앞에 둔 옛 순서(AC-epic-20261104-001)를 단언한다. ADR-0054 2.1 순서대로 type_block 을 유료 안내 자리 뒤로 옮기면 6건 모두 통과(탐침 확인), legacy-rewrites.md 에 없는 시험
- S4a 재계획 반복 2(2026-11-29)가 더한 것. 옛 TASK-3 의 몫이고 TASK-3 은 `dropped` 다. 모두 QA 소유 경로이고 같은 규칙(`context/TASK-4.md` 3·4절)을 따른다.
  - `integration_test/acceptance/result-expectation-gap/page-order.test.ts` (TC-result-expectation-gap-001) — 첫 자식·직계 자식 목록·유형 블록 위치 단언과 그 주석의 순서 몫. 「유료 안내 자리가 없으면 운세 요약 다음은 접힌 구획 목록」 같은 옛 기대 주석도 상수에서 읽게 고친다(새 순서에서는 그 자리에 `type_block` 이 온다, ADR-0054 2.1).
  - `integration_test/acceptance/result-expectation-gap/wide-layout.test.ts` (TC-result-expectation-gap-036) — 순서 줄과 「열람 결과는 한 단」 기대값(`resultBodyLayout('opened')` 를 import 해 낸 값). 배치 판정·틀 Key 줄은 그대로 둔다.
  - `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts` (TC-epic-20261104-034) — 그 파일에 순서 단언이 따로 있을 때만. 순서 몫이 page-order 를 다시 돌리는 것뿐이면 고치지 않는다.
  - 새 파일 `test/acceptance/result-expectation-gap-2/folded-out-chunks.test.ts` (TC-result-expectation-gap-2-006, `// @vitest-environment node`) — TC 원문 그대로 쓴다(`context/TASK-3.md` 1·3·4절). 셈은 `apps/web/test-support/folded-out-chunks.ts` 의 `countFoldedOutChunks` 를 import 한다. TASK-0d 의 `support/` 는 읽기만 한다.
  - `test/acceptance/result-expectation-gap-2/legacy-rewrites.md` — 「고치지 않음(상류 확인)」 세 행을 고친 내용으로 바꾸고 TC-epic-20261104-001 행을 더한다.
- 이 목록과 이 task 자신의 구현 문서(`.planning/epics/result-expectation-gap-2/impl/TASK-4.md`) 밖의 파일은 바꾸지 않는다.
- 명시적 제외: 구현 코드, 테스트 계획 문서, 목록 밖 TC 의 기대값.

## 3. 의존성

- 선행 task: 없음. worktree 는 TASK-2 의 PR #909 가지 `feat/result-expectation-gap-2-TASK-2` 끝(`git fetch origin feat/result-expectation-gap-2-TASK-2` 뒤 `origin/feat/result-expectation-gap-2-TASK-2`)에서 자르고 PR base 도 그 가지다. 이름 바꾸기처럼 epic root 에서는 컴파일되지 않는 시험도 원 task 구현 위에서 고치고 돌리려는 것이다. 이 PR 이 그 가지에 머지되면 TASK-2 PR 이 이 수정을 품고 에픽 브랜치로 간다.

## 4. 검증 기준

- [ ] V1 [static]: 바꾼 시험 줄마다 따르는 테스트 계획 원문(에픽 `brief.md`·`context/` 의 TC 사본) 줄을 구현 문서 6절과 PR 본문 확인 기록에 적는다. 계획 자체를 바꿔야 맞출 수 있으면 고치지 않고 멈춘 이유를 적은 뒤 `BLOCK_REASON=needs_human` 으로 끝낸다.
- [ ] V2 [integration]: 이 task worktree(원 task 가지 위에 고친 시험)에서 게이트 래퍼로 위 시험이 통과하는 것을 확인하고 명령과 결과 줄을 구현 문서 6절에 적는다. 골든은 이 worktree 에서 다시 뽑는다.
- [ ] V3 [static]: PR 변경 파일이 2절 목록과 이 task 구현 문서뿐이다(`git diff --name-only origin/feat/result-expectation-gap-2-TASK-2`). `prior-acceptance.test.ts` 는 고쳤을 때만 든다.
- [ ] V4 [integration]: `corepack pnpm test test/acceptance/result-expectation-gap-2/folded-out-chunks.test.ts` 에서 TC-result-expectation-gap-2-006 이 통과하고 건너뜀이 0 이다(승인된 테스트 계획의 `baseline: green`). 렌더 열둘을 실제로 돌았고 언어 판·구매 상태·문맥별 목록 길이를 구현 문서 6절에 적는다. 거짓 통과 방지 머리 단언 넷(직계 자식 여섯이면 6, 열린 `section_body` 하나만 셈, 결과 본문 밖 요소·`section_toggle`·묶음 소제목 안 셈, `result_body` 0개·2개면 throw)이 그 파일에서 돈다. `countFoldedOutChunks` 를 시험 안에서 다시 짓지 않고 import 한다.
- [ ] V5 [integration]: `corepack pnpm test integration_test/acceptance/result-expectation-gap/page-order.test.ts integration_test/acceptance/result-expectation-gap/wide-layout.test.ts integration_test/acceptance/epic-20261104/task5-result.test.ts` 에서 TC-result-expectation-gap-001·036 과 TC-epic-20261104-001 이 통과하고 건너뜀이 0 이다. 세 파일 모두 `RESULT_BODY_CHILD_ORDER` import 줄이 있다. 세 파일에서 `grep -n "AC-epic-20261104-001"` 이 낸 줄마다 순서 몫이 아닌 까닭을 구현 문서 6절에 적는다(순서 몫 주석이면 남지 않아야 한다).
- [ ] V6 [static]: `grep -c "고치지 않음(상류 확인)" test/acceptance/result-expectation-gap-2/legacy-rewrites.md` 가 0 이다. 그 표에 page-order TC-result-expectation-gap-001, TC-036 순서 줄, TC-epic-20261104-034, TC-epic-20261104-001 행이 있고 근거 칸에 AC-result-expectation-gap-2-001 이 있다. `corepack pnpm test test/acceptance integration_test/acceptance` 의 실패 이름이 모두 `.planning/epics/result-expectation-gap-2/impl/baseline-red.json` 의 `failures` 안에 있다.

## N. Notes

- 원 task: TASK-2. 워커가 적은 멈춘 이유: 구현과 게이트는 green 이고 draft PR #909 를 열었다. 남은 새 red 1건이 QA 소유 인수 시험이라 시험 수정 요청으로 멈춘다
- 이 PR 이 머지돼도 TASK-2 의 V 판정은 그 task 의 다시 돈 검증이 한다. 이 task 는 시험만 고친다.

### blocked 사유 (2026-11-29)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: TC-epic-20261104-001 원문이 유형 먼저 순서를 글로 정했고 ADR-0054 2.6 은 이런 시험을 고치지 말고 상류 확인 요청 「앞 에픽 AC 의 유형 먼저 문장」(INDEX 사람 대기 3, 아직 열림)으로 올리라고 했다. 시험을 고치려면 계획부터 바꿔야 한다 · 세션 d1b2c21b-21b4-4167-afae-50b82ffe713e · 기록: ultra_run_one (2026-11-29)

### S4a 재계획 (2026-11-29)

- 멈춘 까닭이 풀렸다. Q-result-expectation-gap-2-01 에 답이 나서 S3 가 ADR-0054 2.6 과 테스트 계획 5절을 고쳤다. 새 계획은 TC-epic-20261104-001 의 순서 몫 두 목록을 `RESULT_BODY_CHILD_ORDER` import 꼴로 고치라고 이름으로 정한다. 사본은 `context/TASK-4.md` 다. 그 파일이 `context/TASK-0d.md` 4절의 옛 규칙을 대신한다.
- V1 의 「계획 원문 줄」 은 `context/TASK-4.md` 3·4절 인용 줄이다. 계획을 바꿀 일이 아니므로 V1 의 멈춤 조건에 걸리지 않는다.
- 2절 목록은 그대로다. 같은 규칙의 나머지 시험(page-order TC-result-expectation-gap-001, TC-036 순서 줄, TC-034 순서 몫)과 `legacy-rewrites.md` 는 TASK-3 이 TASK-2 머지 뒤 고친다(`context/TASK-4.md` 5절).
- 고친 시험의 주석은 근거를 AC-result-expectation-gap-2-001 로 적고 시험 이름은 바꾸지 않는다. 순서 몫 밖 단언(여덟 요소 개수·`guide_card` 가 `paid_slot` 안·`next_actions`·`delete_result` 가 `result_body` 밖·다른 브라우저 `timing_block` 갈래)은 그대로 둔다.
- 다시 돌리려면 모델이 `sdlc model-task-unblock result-expectation-gap-2 TASK-4 --reason "Q-result-expectation-gap-2-01 선조치 답으로 테스트 계획 5절이 TC-epic-20261104-001 순서 몫 고치기를 정했다"` 를 부른다(INDEX N절 사람 대기 5). 이 계획은 상태 칸을 손으로 바꾸지 않았다.

### S4a 재계획 반복 2 (2026-11-29)

- lite 묶음 상한(게이트 밖 task 다섯)을 지키려고 옛 TASK-3 의 일을 이 task 에 합쳤다. TASK-3 은 `dropped` 다. 위 반복 1 소절의 「TASK-3 이 TASK-2 머지 뒤 고친다」 는 이 소절이 대신한다.
- 합친 까닭: 둘 다 QA 소유 시험을 같은 규칙(순서 상수 import)으로 고치는 일이다. 이 task 의 가지(TASK-2 PR 가지)는 이미 새 순서라 TC-006 의 관측 「목록 첫 항목의 `key` 가 `fortune_summary`」 가 작성 직후 green 이다(`context/TASK-3.md` 2절이 TASK-2 뒤로 미룬 까닭이 여기서 풀린다).
- 고칠 시험 목록(2절)이 늘었지만 모두 QA 소유 경로다. 머지되면 하네스가 바꾼 경로를 TASK-2 쪽 소유로 본다(머지 기록 `files` 포함).
- 목록 첫 항목이 `fortune_summary` 가 아니면 TASK-2 가지의 순서 변경이 덜 된 것이다. 시험을 비틀지 않고 `BLOCK_REASON=needs_human` 으로 멈춘다. 렌더 가운데 덩어리가 6 이상이면 같은 길로 멈추고 사유에 ADR-0054 상류 확인 요청 「결과 본문 안 덩어리가 여섯」 과 렌더별 목록을 적는다(ADR-0054 2.4).
- 시험 이름의 TC-ID 앞머리와 글은 바꾸지 않는다. 이름 글이 「유형 먼저」 를 말해도 그대로 두고 구현 문서 판정 요약에 적는다(ADR-0054 2.6).
