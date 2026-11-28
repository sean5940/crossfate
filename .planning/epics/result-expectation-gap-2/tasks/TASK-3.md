<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-28
last-reviewed: 2026-11-28
status: todo
epic-key: result-expectation-gap-2
task-id: TASK-3
deps: [TASK-0m, TASK-2]
kind: impl
owner_function: qa
risk: low
implements: [REQ-result-expectation-gap-2-005]
tested-by: [TC-result-expectation-gap-2-006]
authors: [TC-result-expectation-gap-2-006]
decided-by: [ADR-0054]
input-docs:
  - .planning/epics/result-expectation-gap-2/brief.md
  - .planning/epics/result-expectation-gap-2/context/TASK-3.md
  - .planning/epics/result-expectation-gap-2/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 접힘 밖 덩어리 5개 이하 TC-006 을 순서가 바뀐 epic root 에서 인수 테스트로 쓴다

## 1. 목적

TC-006 은 테스트 계획에서 `baseline: green` 이지만 관측 결과 「목록 첫 항목의 `key` 가 `fortune_summary`」 가 TASK-2 의 순서 변경에 기댄다(`context/TASK-3.md` 2절). 진입 웨이브에서 쓰면 작성 직후 red 라 검증이 멈춘다. 그래서 TASK-2 가 머지된 뒤 이 QA task 가 TC 글 그대로 쓴다. 그때는 작성 직후 green 이다.

- 연결되는 brief 능력 (Capability): REQ-result-expectation-gap-2-005, AC-result-expectation-gap-2-006(사본 `context/TASK-3.md` 1·3절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 언어 판 둘 × 구매 상태 셋 × 문맥 둘의 렌더 열둘에서 결과 본문 안 덩어리가 5개 이하임을 시험이 지킨다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 새 파일 `test/acceptance/result-expectation-gap-2/folded-out-chunks.test.ts`(`// @vitest-environment node`). 셈은 `apps/web/test-support/folded-out-chunks.ts` 를 import 한다. TASK-0d 의 `support/` 는 읽기만 한다.
- 명시적 제외 (non-goals): 앱·패키지 소스와 `apps/web/test-support/`(엔지니어 소유). TASK-0d 가 쓴 다른 시험 파일과 `support/`. 화면을 줄이는 변경.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 이 에픽의 다른 인수 시험, 고친 기존 시험(`legacy-rewrites.md`), CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m, TASK-2(결과 본문 순서가 `fortune_summary` 먼저로 바뀐 epic root).
- 외부 자원·결정: 테스트 계획 TC-006 과 공통 규칙(사본 `context/TASK-3.md`, `context/TASK-0d.md` 1절).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/result-expectation-gap-2/folded-out-chunks.test.ts` 에서 TC-result-expectation-gap-2-006 이 통과하고 건너뜀이 0 이다(승인된 테스트 계획의 `baseline: green`). 렌더 열둘을 실제로 돌았다(언어 판·구매 상태·문맥별 목록 길이를 PR 본문에 적는다).
- [ ] V2: 거짓 통과 방지 머리 단언 넷(직계 자식 여섯이면 6, 열린 `section_body` 하나만 셈, 결과 본문 밖 요소·`section_toggle`·묶음 소제목 안 셈, `result_body` 0개·2개면 throw)이 그 파일에서 돈다. `countFoldedOutChunks` 를 시험 안에서 다시 짓지 않고 import 한다.
- [ ] V3: 바뀐 파일이 `test/acceptance/result-expectation-gap-2/folded-out-chunks.test.ts` 하나다(`git diff --stat epic/result-expectation-gap-2`). CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- 렌더 가운데 6 이상이 나오면 시험을 비틀지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다. 사유에 ADR-0054 상류 확인 요청 「결과 본문 안 덩어리가 여섯」 과 렌더별 목록을 적는다.
- 목록 첫 항목이 `fortune_summary` 가 아니면 TASK-2 의 순서 변경이 덜 된 것이다. 시험을 고치지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다.
