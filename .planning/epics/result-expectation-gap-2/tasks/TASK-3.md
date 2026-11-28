<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-28
last-reviewed: 2026-11-29
status: dropped
epic-key: result-expectation-gap-2
task-id: TASK-3
deps: [TASK-0m, TASK-2]
kind: impl
owner_function: qa
risk: low
implements: [REQ-result-expectation-gap-2-001, REQ-result-expectation-gap-2-005]
tested-by: [TC-result-expectation-gap-2-006]
decided-by: [ADR-0054]
input-docs:
  - .planning/epics/result-expectation-gap-2/brief.md
  - .planning/epics/result-expectation-gap-2/context/TASK-3.md
  - .planning/epics/result-expectation-gap-2/context/TASK-4.md
  - .planning/epics/result-expectation-gap-2/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 접힘 밖 덩어리 5개 이하 TC-006 을 순서가 바뀐 epic root 에서 인수 테스트로 쓰고, 앞 에픽 AC 를 근거로 유형 먼저를 단언하던 남은 기존 시험의 순서 몫을 순서 상수로 고친다

## 1. 목적

QA task 다. 일이 둘이다.

- (가) TC-006 을 쓴다. 테스트 계획은 `baseline: green` 이지만 관측 결과 「목록 첫 항목의 `key` 가 `fortune_summary`」 가 TASK-2 의 순서 변경에 기댄다(`context/TASK-3.md` 2절). 그래서 TASK-2 가 머지된 뒤 쓴다. 그때는 작성 직후 green 이다.
- (나) Q-result-expectation-gap-2-01 답으로 고쳐진 ADR-0054 2.6·테스트 계획 5절대로 남은 순서 몫 시험 셋을 고친다(`context/TASK-4.md` 3·4절). TASK-0d 가 옛 규칙으로 「고치지 않음(상류 확인)」 으로 남긴 행이다. TC-epic-20261104-001 은 TASK-4 몫이다(`context/TASK-4.md` 5절).

- 연결되는 brief 능력 (Capability): REQ-result-expectation-gap-2-005, AC-result-expectation-gap-2-006(사본 `context/TASK-3.md` 1·3절). REQ-result-expectation-gap-2-001·AC-result-expectation-gap-2-001 이 앞 에픽 순서 문장을 대신한다는 ADR-0054 2.6(사본 `context/TASK-4.md`).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 언어 판 둘 × 구매 상태 셋 × 문맥 둘의 렌더 열둘에서 결과 본문 안 덩어리가 5개 이하임을 시험이 지킨다. 앞 에픽 순서 시험이 새 순서에서 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - (가) 새 파일 `test/acceptance/result-expectation-gap-2/folded-out-chunks.test.ts`(`// @vitest-environment node`). 셈은 `apps/web/test-support/folded-out-chunks.ts` 를 import 한다. TASK-0d 의 `support/` 는 읽기만 한다.
  - (나) `integration_test/acceptance/result-expectation-gap/page-order.test.ts` 의 TC-result-expectation-gap-001 순서 몫(첫 자식·직계 자식 목록·유형 블록 위치 단언과 그 주석). `integration_test/acceptance/result-expectation-gap/wide-layout.test.ts` 의 TC-result-expectation-gap-036 순서 줄. `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts` 의 TC-epic-20261104-034 는 순서 몫이 page-order 를 다시 돌리는 것이라 그 파일에 순서 단언이 따로 있을 때만 고친다.
  - (나) `test/acceptance/result-expectation-gap-2/legacy-rewrites.md` 의 「고치지 않음(상류 확인)」 세 행을 고친 내용으로 바꾸고 TASK-4 가 고친 TC-epic-20261104-001 행을 더한다.
- 명시적 제외 (non-goals): 앱·패키지 소스와 `apps/web/test-support/`(엔지니어 소유). TASK-0d 가 쓴 이 에픽 시험 파일과 `support/`. `integration_test/acceptance/epic-20261104/task5-result.test.ts`(TASK-4 몫). 화면을 줄이는 변경. 순서 몫 밖의 단언(TC-036 의 배치 판정·틀 Key 줄, page-order 의 처음 펼침 단언 등).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 이 에픽의 다른 인수 시험, TASK-0d 가 이미 고친 기존 시험(`legacy-rewrites.md` 의 고친 행), CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m, TASK-2(결과 본문 순서가 `fortune_summary` 먼저로 바뀐 epic root). TASK-2 는 TASK-4 의 시험 수정이 그 PR 가지에 머지돼야 끝난다.
- 외부 자원·결정: 테스트 계획 TC-006 과 공통 규칙(사본 `context/TASK-3.md`, `context/TASK-0d.md` 1절). ADR-0054 2.6 과 테스트 계획 5절의 새 판(사본 `context/TASK-4.md`).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/result-expectation-gap-2/folded-out-chunks.test.ts` 에서 TC-result-expectation-gap-2-006 이 통과하고 건너뜀이 0 이다(승인된 테스트 계획의 `baseline: green`). 렌더 열둘을 실제로 돌았다(언어 판·구매 상태·문맥별 목록 길이를 PR 본문에 적는다).
- [ ] V2: 거짓 통과 방지 머리 단언 넷(직계 자식 여섯이면 6, 열린 `section_body` 하나만 셈, 결과 본문 밖 요소·`section_toggle`·묶음 소제목 안 셈, `result_body` 0개·2개면 throw)이 그 파일에서 돈다. `countFoldedOutChunks` 를 시험 안에서 다시 짓지 않고 import 한다.
- [ ] V3: 고친 순서 시험이 선다. `corepack pnpm test integration_test/acceptance/result-expectation-gap/page-order.test.ts integration_test/acceptance/result-expectation-gap/wide-layout.test.ts` 에서 TC-result-expectation-gap-001 과 TC-result-expectation-gap-036 이 통과하고 건너뜀이 0 이다. 두 파일 모두 `RESULT_BODY_CHILD_ORDER` import 줄이 있다. 두 파일에서 `grep -n "AC-epic-20261104-001"` 이 낸 줄이 0개다. 남으면 줄마다 순서 몫이 아닌 까닭을 PR 본문에 적는다.
- [ ] V4: `grep -c "고치지 않음(상류 확인)" test/acceptance/result-expectation-gap-2/legacy-rewrites.md` 가 0 이다. 그 표에 page-order TC-result-expectation-gap-001, TC-036 순서 줄, TC-epic-20261104-034, TC-epic-20261104-001(고친 task TASK-4) 행이 있고 근거 칸에 AC-result-expectation-gap-2-001 이 있다. `corepack pnpm test test/acceptance integration_test/acceptance` 의 실패 이름이 모두 `.planning/epics/result-expectation-gap-2/impl/baseline-red.json` 의 `failures` 안에 있다.
- [ ] V5: `git diff --name-only epic/result-expectation-gap-2` 가 2절 파일(`folded-out-chunks.test.ts`·`page-order.test.ts`·`wide-layout.test.ts`·`legacy-rewrites.md`, 고쳤으면 `prior-acceptance.test.ts`)과 이 task 구현 문서뿐이다. CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- 렌더 가운데 6 이상이 나오면 시험을 비틀지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다. 사유에 ADR-0054 상류 확인 요청 「결과 본문 안 덩어리가 여섯」 과 렌더별 목록을 적는다(ADR-0054 2.4).
- 목록 첫 항목이 `fortune_summary` 가 아니면 TASK-2 의 순서 변경이 덜 된 것이다. 시험을 고치지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다.
- (나)의 고치기 규칙: 기대 순서를 시험에 다시 적지 않고 `RESULT_BODY_CHILD_ORDER` 를 import 해 그 렌더에 없는 요소를 걸러 만든다. 주석 근거는 AC-result-expectation-gap-2-001(ADR-0054 2.6)로 적는다. 시험 이름의 TC-ID 앞머리와 글은 바꾸지 않는다. 시험 이름 글이 「유형 먼저」 를 말해도 이름은 그대로 두고 구현 문서 판정 요약에 적는다(ADR-0054 2.6 「시험 이름의 TC-ID 앞머리는 바꾸지 않는다」).
- page-order TC-001 의 「유료 안내 자리가 없으면 운세 요약 다음은 접힌 구획 목록」 처럼 옛 기대를 주석으로 적은 줄도 상수에서 읽게 고친다. 새 순서에서는 그 자리에 `type_block` 이 온다(ADR-0054 2.1).
- 이 task 는 2026-11-29 S4a 재계획에서 (나)를 더했다. 원래 TC-006 한 파일이었다.

### 계획에서 뺌 (2026-11-29 S4a 재계획 반복 2)

- 상태를 `dropped` 로 두었다. 게이트 밖 task 가 여섯이라 lite 묶음 상한 다섯을 넘었다(lite_check `lite_tasks_over`).
- (가)·(나) 모두 TASK-4(QA 시험 수정, TASK-2 PR 가지 위)가 이어받는다. TC-006 의 `authors` 는 TASK-4 로 옮겼다. 한 TC 가 두 task 의 `authors` 에 들지 않게 이 파일에서 그 키를 뺐다(`plan-qa-03`).
- 이 파일의 2·4절은 기록으로 남긴다. 워커가 집지 않는다.
