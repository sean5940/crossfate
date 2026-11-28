<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-29
last-reviewed: 2026-11-29
status: draft
epic-key: result-expectation-gap-2
task-id: TASK-4
input-docs:
  - .planning/epics/result-expectation-gap-2/brief.md
  - .planning/epics/result-expectation-gap-2/tasks/TASK-4.md
  - .planning/epics/result-expectation-gap-2/context/TASK-4.md
  - .planning/epics/result-expectation-gap-2/context/TASK-3.md
related:
  - .planning/epics/result-expectation-gap-2/tasks/TASK-2.md
supersedes: null
superseded-by: null
---

# Impl: TASK-4 TASK-2 을 막은 QA 소유 시험을 테스트 계획대로 고친다(시험 수정)

## 판정 요약

- 만드는 것: 순서를 단언하던 앞 에픽 인수 시험 셋(TC-epic-20261104-001, TC-result-expectation-gap-001, TC-result-expectation-gap-036 순서 줄)의 순서 몫을 `RESULT_BODY_CHILD_ORDER` import 꼴로 고치고 TC-result-expectation-gap-2-006 을 새로 쓴다. `legacy-rewrites.md` 의 상류 확인 행을 고친 내용으로 바꾼다.
- 지금 판정할 것: 없음. 재계획 판(`context/TASK-4.md` 3·4절)이 고칠 시험을 이름으로 정했고 그대로 따랐다.
- 남은 위험: 이 답은 사람 답 없이 300초 뒤 고른 선조치다(ADR-0054 2.6 끝 줄). 사람이 CR 쪽을 고르면 시험 코드는 그대로고 앞 에픽 PRD 문장만 바뀐다.
- 재계획 판이라 브랜치는 `feat/result-expectation-gap-2-TASK-4-r3` 다. 로컬에 남은 `-TASK-4`·`-r2` 는 TASK-2 head(4a458772)와 같아 커밋이 없었다.
- 시험 이름은 바꾸지 않았다. TC-epic-20261104-001 이름의 「새 순서」 와 TC-036 이름은 그대로 두었다(task Notes 반복 2, ADR-0054 2.6).
- `prior-acceptance.test.ts`(TC-epic-20261104-034)는 파일 안에 순서 단언이 없어 고치지 않았다. 그 TC 의 순서 몫은 page-order 를 자식 실행으로 다시 돌리는 것뿐이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 커밋 1(시험 고치기와 TC-006) | V1 충족 · static(아래 계획 원문 대조표)<br>V2 충족 · integration(게이트 래퍼 green, 아래 명령)<br>V3 충족 · static(`git diff --name-only origin/feat/result-expectation-gap-2-TASK-2` 다섯 파일 + 이 문서)<br>V4 충족 · integration(TC-006 1건 통과, 건너뜀 0, 렌더 12)<br>V5 충족 · integration(3파일 9건 통과, 건너뜀 0)<br>V6 충족 · static·integration(아래 baseline 대조) | `rebuild.py --if-stale` 커밋 뒤 실행 | 시험 수정 task 라 red-first 를 걸지 않는다(worker_prompt.qa 「시험 수정 task」). TC-006 은 계획의 `baseline: green` 이다 | 테스트: `test/acceptance/result-expectation-gap-2/folded-out-chunks.test.ts`, `integration_test/acceptance/epic-20261104/task5-result.test.ts`, `integration_test/acceptance/result-expectation-gap/page-order.test.ts`, `integration_test/acceptance/result-expectation-gap/wide-layout.test.ts`<br>테스트 이름: `TC-result-expectation-gap-2-006 사지 않음·산 뒤 열기 전·연 뒤 결과를 언어 판과 문맥마다 처음 렌더하면 접힘 밖에 보이는 본문 덩어리가 5개 이하다`, `TC-epic-20261104-001 사지 않은 결과 화면의 덩어리가 새 순서이고 다른 브라우저에서도 순서가 같다`, `TC-result-expectation-gap-001 결과 본문 첫 덩어리가 운세 요약이고 유형 이름·성격 설명은 유료 안내 자리 뒤에 온다`, `TC-result-expectation-gap-036 폭 1024 이상 배치 판정은 구매 상태 하나에서 정해지고 결과 본문의 직계 자식 수·순서는 단 수와 상관없이 같다`<br>케이스 판단: TC-006 머리 단언 넷(여섯 자식 6, 열린 구획 본문 하나만, 결과 본문 밖·구획 제목·묶음 소제목 안 셈, result_body 0개·2개 throw)과 렌더 열둘. 기존 셋은 순서 몫만 바꿨다<br>주석 문체: 고친 주석은 근거를 AC-result-expectation-gap-2-001·ADR-0054 2.6 으로 적었다 |

### V1 바꾼 시험 줄과 따른 계획 원문

| 바꾼 곳 | 따른 계획 원문(`context/TASK-4.md`) |
|---|---|
| `task5-result.test.ts` 문서 순서 목록(옛 161-170행): 결과 본문 몫을 `RESULT_BODY_CHILD_ORDER` 차례로 만든다 | 3절 「TC-epic-20261104-001 …: 문서 순서 목록(161-170행 근처)과 조립 덩어리 목록(227-233행 근처) 두 곳을 `RESULT_BODY_CHILD_ORDER` 를 import 해 만든 목록으로 바꾼다」 |
| `task5-result.test.ts` 조립 덩어리 목록(옛 227-233행): 있는지는 모델로 보고 차례는 상수에서 읽는다 | 같은 줄. 4절 「여덟 요소 개수, … `timing_block` 갈래는 그대로 둔다」 를 지켰다 |
| `page-order.test.ts` 첫 자식·직계 자식 목록·운세 요약 다음 형제·유형 블록 위치, 「CR 대기」 주석 셋 | 3절 「같은 AC 를 근거로 든 나머지 순서 단언(… `page-order.test.ts` 의 TC-result-expectation-gap-001 …)도 같은 규칙으로 순서 몫만 고친다」, 5절 「그 렌더에 없는 요소(…)는 상수 목록에서 걸러 낸다」 |
| `wide-layout.test.ts` 머리 주석, 첫 요소 자식, 운세 요약·유료 안내 자리의 앞 형제 | 4절 「TC-result-expectation-gap-036 의 순서 줄. 같은 TC 의 「열람 결과는 한 단」 기대값은 `resultBodyLayout('opened')` 를 import 해 낸 값(`split`)으로 고친다」. 한 단 기대값은 TASK-0d 가 이미 `resultBodyLayout` 에서 읽게 고쳐 두어 바꿀 줄이 없었다 |
| 새 파일 `folded-out-chunks.test.ts` | `context/TASK-3.md` 1절 TC-006 원문, 3절 ADR-0054 2.4, 4절 파일 자리 |
| `legacy-rewrites.md` 세 행 바꿈, TC-epic-20261104-001 행 더함, 판정 규칙 새 판 문단 | 5절 「`legacy-rewrites.md` 의 「고치지 않음(상류 확인)」 행도 고친 내용으로 바꾼다」 |

### V2·V4·V5 명령과 결과

- `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/result-expectation-gap-2-TASK-2` → `GATE_VERIFY_RESULT=green checks=5 sha=0913f75d`(리뷰 반영 커밋 뒤).
- `python3 ~/.ai-config/scripts/sdlc/tc_preview.py --epic result-expectation-gap-2 --task TASK-4 --base origin/feat/result-expectation-gap-2-TASK-2 --planning-root <에픽 worktree>/.planning/epics` → `TC_PREVIEW=green tcs=1`. 이 가지(TASK-2 PR 가지)에는 TASK-4 task 파일이 없어 `--planning-root` 로 에픽 worktree 의 것을 읽혔다.
- 리뷰 반영 커밋 뒤 네 파일을 함께 다시 돌려 10 passed 다(task5-result 6, page-order 2, wide-layout 1, folded-out-chunks 1).
- `corepack pnpm test test/acceptance/result-expectation-gap-2/folded-out-chunks.test.ts` → 1 passed, 건너뜀 0.
- TC-006 렌더별 목록(P1, `ko` 판매 켬, `en` 지금 판):
  - 사지 않음 `ko` 창작자·다른 브라우저: 5개(fortune_summary, paid_slot, type_block, 열린 section_body, reaction_list 또는 timing_block).
  - 사지 않음 `en` 창작자·다른 브라우저: 4개(유료 안내 자리 없음).
  - 산 뒤 열기 전·연 뒤 `ko`·`en` 창작자·다른 브라우저: 모두 5개.
  - 렌더 12개 모두 첫 항목이 `ux.result_expectation_gap.01.fortune_summary` 다. 6 이상인 렌더는 없다.
- `corepack pnpm test integration_test/acceptance/result-expectation-gap/page-order.test.ts integration_test/acceptance/result-expectation-gap/wide-layout.test.ts integration_test/acceptance/epic-20261104/task5-result.test.ts` → 3 files, 9 passed, 건너뜀 0.
- 세 파일 모두 `RESULT_BODY_CHILD_ORDER` 를 import 한다(page-order·wide-layout 은 머리 import, task5-result 는 원래 있던 140행 동적 import).
- 세 파일에서 `grep -n "AC-epic-20261104-001"` 결과는 0줄이다. 남은 줄이 없어 까닭을 적을 줄도 없다.

### V3 변경 파일

- `integration_test/acceptance/epic-20261104/task5-result.test.ts`
- `integration_test/acceptance/result-expectation-gap/page-order.test.ts`
- `integration_test/acceptance/result-expectation-gap/wide-layout.test.ts`
- `test/acceptance/result-expectation-gap-2/folded-out-chunks.test.ts`(새 파일)
- `test/acceptance/result-expectation-gap-2/legacy-rewrites.md`
- `.planning/epics/result-expectation-gap-2/impl/TASK-4.md`(이 문서)

### V6 baseline 대조

- `grep -c "고치지 않음(상류 확인)" test/acceptance/result-expectation-gap-2/legacy-rewrites.md` → 0.
- `corepack pnpm exec vitest run test/acceptance integration_test/acceptance --reporter=json` → 2020건 가운데 실패 25, 건너뜀 0.
- 실패 25 가운데 24건은 `impl/baseline-red.json` 의 `failures` 24건과 TC 이름이 하나씩 맞는다.
- 나머지 1건은 `integration_test/acceptance/result-expectation-gap-2/fortune-top.test.ts` 의 TC-result-expectation-gap-2-009(브라우저로 위쪽 끝을 재는 시험)다.
  - 그 파일만 단독으로 다시 돌리면 1 passed 다(8.8초). 전체 병렬 실행 부하에서 난 간헐 실패로 본다.
  - 그 파일은 이 PR 이 바꾼 파일을 import 하지 않는다. 이 PR 은 시험 파일과 문서만 바꿨다.

### 리뷰 반영(커밋 2)

- `task5-result.test.ts` 의 결과 본문 몫 목록이 상수의 모르는 칸을 모두 반응 묶음 자리로 보내던 것을 고쳤다. 반응 묶음·시기 특징 덩어리 Key 만 그 자리로 보내고 모르는 칸은 그 Key 를 화면에서 하나 찾는 칸으로 둔다. 지금 상수 다섯 칸에서는 동작이 같다.

## N. Notes

- 재계획 판(-r3)이다. 앞선 판 브랜치 `feat/result-expectation-gap-2-TASK-4`·`-r2` 는 원격에 없고 PR 도 없었다.
- 구현 코드는 읽지 않았다. 상수 값과 Key 는 `context/TASK-0a.md`·`context/TASK-2.md` 의 시그니처 사본과 시험 실행 결과로만 봤다.
