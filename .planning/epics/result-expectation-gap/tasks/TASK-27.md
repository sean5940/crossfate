<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-24
last-reviewed: 2026-11-24
status: done
epic-key: result-expectation-gap
task-id: TASK-27
deps: []
kind: scaffold
owner_function: qa
risk: high
test-fix-for: TASK-25
test-fix-base: feat/result-expectation-gap-TASK-25
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-23.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-25.md
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-27-08edc69a455f
---

# TASK-27: TASK-25 을 막은 QA 소유 시험을 테스트 계획대로 고친다(시험 수정)

하네스가 TASK-25 엔지니어 워커의 `BLOCK_REASON=needs_test_fix` 를 보고 만든 task 다(scripts/sdlc/test_fix.py). 계획 단계(S4a)가 만든 task 가 아니다.

## 1. 목적

- TASK-25 의 구현은 끝났는데 아래 시험이 낡았거나 테스트 계획과 달라 그 구현 위에서 red 다. 시험을 테스트 계획대로 고쳐 TASK-25 PR 가지 `feat/result-expectation-gap-TASK-25` 에 머지한다.
- 머지되면 하네스가 TASK-25 을 in_progress 로 돌리고 고아 복구가 TASK-25 PR 을 다시 검증한다.

## 2. 범위

- 고칠 시험(엔지니어 워커나 검증이 적은 것):
  - `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts` (TC-result-expectation-gap-035) — 페이지 끝의 궁합 안내 문단(앞 에픽이 더한 다음 행동 덩어리)이 덩어리 1로 세여 처음 펼친 구획 1과 더해 6 이 된다. 계획 원문은 페이지 끝을 조작만 있는 요소로 보고 세지 않으므로 상한이나 세는 법을 맞춰야 한다
  - `integration_test/acceptance/global-launch/offer-area.test.ts` (TC-global-launch-023) — 유료 안내 자리 요소가 없는 결과가 한 단이 되면서 결과 본문의 data-result-layout 값과 격자 클래스가 나라마다 달라진다. 무료 결과 구획을 견주기 전에 그 속성과 클래스를 빼야 한다
- 이 목록과 이 task 자신의 구현 문서(`.planning/epics/result-expectation-gap/impl/TASK-27.md`) 밖의 파일은 바꾸지 않는다.
- 명시적 제외: 구현 코드, 테스트 계획 문서, 목록 밖 TC 의 기대값.

## 3. 의존성

- 선행 task: 없음. worktree 는 TASK-25 의 PR #826 가지 `feat/result-expectation-gap-TASK-25` 끝(`git fetch origin feat/result-expectation-gap-TASK-25` 뒤 `origin/feat/result-expectation-gap-TASK-25`)에서 자르고 PR base 도 그 가지다. 이름 바꾸기처럼 epic root 에서는 컴파일되지 않는 시험도 원 task 구현 위에서 고치고 돌리려는 것이다. 이 PR 이 그 가지에 머지되면 TASK-25 PR 이 이 수정을 품고 에픽 브랜치로 간다.

## 4. 검증 기준

- [ ] V1 [static]: 바꾼 시험 줄마다 따르는 테스트 계획 원문(에픽 `brief.md`·`context/` 의 TC 사본) 줄을 구현 문서 6절과 PR 본문 확인 기록에 적는다. 계획 자체를 바꿔야 맞출 수 있으면 고치지 않고 멈춘 이유를 적은 뒤 `BLOCK_REASON=needs_human` 으로 끝낸다.
- [ ] V2 [integration]: 이 task worktree(원 task 가지 위에 고친 시험)에서 게이트 래퍼로 위 시험이 통과하는 것을 확인하고 명령과 결과 줄을 구현 문서 6절에 적는다. 골든은 이 worktree 에서 다시 뽑는다.
- [ ] V3 [static]: PR 변경 파일이 2절 목록과 이 task 구현 문서뿐이다.

## N. Notes

- 원 task: TASK-25. 워커가 적은 멈춘 이유: 구현은 끝났고 QA 소유 시험 둘(TC-result-expectation-gap-035 · TC-global-launch-023)만 고치면 되며 무료 기간 기록 본문의 한 단 전환은 ADR-0016 2절과 TC-036 개정이 먼저라 PR #826 에 사람 판단으로 남겼다
- 이 PR 이 머지돼도 TASK-25 의 V 판정은 그 task 의 다시 돈 검증이 한다. 이 task 는 시험만 고친다.

### blocked 사유 (2026-11-25)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: TC-result-expectation-gap-035 는 계획 원문(context/TASK-22.md 2절 기준값 n ≤ 5, context/TASK-23.md 4절 (3))대로 세어도 6(직계 덩어리 4 + 페이지 끝 궁합 안내 문단 1 + ADR-0029 처음 펼친 구획 1)이라 테스트 계획·NFR-result-expectation-gap-04 를 S3 · 세션 924ba6d9-0147-45ea-8b6a-9df3744d310c · 기록: ultra_run_one (2026-11-25)

### 재계획 (2026-11-25, S4a 재진입 Q-result-expectation-gap-39 답 뒤)

- 멈춘 까닭(계획 원문대로 세어도 6)은 테스트 계획 새 판(blob `3b8c5df…`)이 풀었다. 상한 5 는 그대로이고 TC-result-expectation-gap-035 의 세는 법이 바뀌었다. 원문 사본은 `context/TASK-27.md` 3절이고 이 사본이 `context/TASK-22.md` 2절·`context/TASK-23.md` 4절의 TC-035 줄을 이긴다. 4절 V1 의 「테스트 계획 원문」 은 이 사본으로 읽는다.
- `page-chunks.test.ts` 에서 고칠 것(`context/TASK-27.md` 5절): (3) 에 딸린 안내를 빼는 조건 (ㄱ)·(ㄴ) 과 `딸린 안내(세지 않음): <글>` 출력·경우마다 1개 이하 단언, DOM 뿌리 하나를 받아 묶음 수와 뺀 요소 목록을 내는 파일 안 함수 하나, 마크업 대조 넷 (a)~(d), (4) 의 값 단언 걷기(세어 n 에 넣기만 한다). 열네 경우·`MAX_CHUNKS = 5`·(1)·(2) 기대값·`it` 이름과 수는 그대로다.
- 기대 결과: TASK-25 가지 위에서 열네 경우 모두 n ≤ 5 이고 `ko` 사지 않음 창작자 문맥은 n = 5 다. 궁합 버튼 아래 안내의 마크업이 (ㄱ)·(ㄴ) 에 들지 않아 빠지지 않거나 뺀 요소가 한 경우에 둘 이상이면 조건을 넓히지 않고 그 마크업을 PR 본문에 적어 `needs_human` 으로 멈춘다(S3 몫).
- `offer-area.test.ts`(TC-global-launch-023)는 2절 그대로다. 견주기 전에 떼는 것은 `data-result-layout` 속성과 `split` 에서만 더해지는 클래스 토큰뿐이다. `it` 이름과 수, 무료 결과 글 비교는 바꾸지 않는다.
- TC-result-expectation-gap-003 의 처음 접힘 단언(`page-order.test.ts`)은 이 task 범위가 아니다. TASK-28 이 epic root 에서 고친다.
- 재개 조건은 채워졌다. todo 전이는 L0 몫이다.

### 재계획 (2026-11-25, S4a 재진입 Q-result-expectation-gap-40 답으로 PRD 재승인 뒤)

- 테스트 계획이 TC-result-expectation-gap-035 를 다시 썼다(blob `4afad8a…`). 원문 사본은 `context/TASK-27.md` 6절이고 그 절이 같은 파일 3절(Q-39 뒤 판)과 위 재계획 소절의 TC-035 줄을 이긴다. 4절 V1 의 「테스트 계획 원문」 은 6절로 읽는다.
- `page-chunks.test.ts` 에서 위 소절에 더해 바뀌는 것(`context/TASK-27.md` 6.3):
  - 픽스처를 `R_MAIN` 에서 `R_OPEN` 으로 바꾸고 `R_TWO_SECTIONS` 두 경우(사지 않음 × `ko` × 두 문맥)를 더해 열여섯 경우로 돈다. 출생 시각 없음 변형도 `R_OPEN` 바탕이다. `R_OPEN`·`R_TWO_SECTIONS` 는 이 파일 안 도우미로 둔다.
  - (4) 는 걷지 않고 경우마다 정한 값으로 단언한다. `R_OPEN` 열두 경우와 출생 시각 없음 두 경우는 1 이고 그 구획 제목이 그 로캘 `personalityTitle`, `R_TWO_SECTIONS` 두 경우는 0, 2 이상이면 red 다. 렌더의 구획 수를 보고 기대값을 고르는 줄(`sectionCount >= 3 ? 1 : 0`)은 걷는다.
  - (1)·(2)·(3), 딸린 안내 조건과 출력, 마크업 대조 넷, `MAX_CHUNKS = 5`, `it` 이름과 수는 위 소절 그대로다.
- 기대 결과: TASK-25 가지 위에서 열여섯 경우 모두 n ≤ 5 이고 `R_OPEN` 의 `ko` 여섯 경우는 n = 5, `R_TWO_SECTIONS` 두 경우는 n = 4 다. `R_OPEN` 조건을 채우는 결과가 없거나 `R_TWO_SECTIONS` 의 구획 수가 2 가 아니면 조건을 풀지 않고 `needs_human` 으로 멈춘다.
- TC-result-expectation-gap-003·004 는 이 task 범위가 아니다. TASK-29 가 epic root 에서 새 판 글로 다시 쓴다(TASK-28 의 「조건 없이 모두 접힘」 판을 대신한다).
- 이 소절은 계획 글만 맞춘 것이다. 상태 전이는 L0 몫이다.
