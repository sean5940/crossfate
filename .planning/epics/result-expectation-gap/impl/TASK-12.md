<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-02
last-reviewed: 2026-11-02
status: draft
epic-key: result-expectation-gap
task-id: TASK-12
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/tasks/TASK-12.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-6.md
supersedes: null
superseded-by: null
---

# Impl: TASK-12 TC-result-expectation-gap-020·022 를 테스트 결제 기준값 999 판 글로 다시 쓴다

## 판정 요약

- 고치는 것: `integration_test/acceptance/result-expectation-gap/ops-conversion.test.ts`(TC-020)와 `ops-conversion-before.test.ts`(TC-022) 두 파일. 테스트 두 파일이라 batch 하나로 한다.
- 픽스처 도우미 `ops-conversion-rows.ts` 는 이미 결제 확인 luck-deep 행 금액을 `LUCK_DEEP_AMOUNT` 로, c05 를 100 으로 넣는다. task 범위의 "결제 확인 luck-deep 행의 `amount` 를 `LUCK_DEEP_AMOUNT` 로 둔다"는 지금 상태 그대로 만족하므로 도우미는 고치지 않는다(V1 이 두 테스트 파일 밖의 경로를 막는다).
- 선행 단언은 "`TEST_PAYMENT_MAX_AMOUNT.KRW` 가 999" 와 "`LUCK_DEEP_AMOUNT` 가 그 값보다 크다" 두 줄로 쓴다. 두 번째 줄의 비교값은 `noUncheckedIndexedAccess` 때문에 `TEST_PAYMENT_MAX_AMOUNT.KRW ?? 999` 로 둔다.
- 지금 판정할 것: 없음. task 범위 글자대로 갔다.
- 남은 위험: 없음. TC-019·021 의 `it` 블록은 글자를 바꾸지 않았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | | |

## 1. 가정·전제

- A1: `TEST_PAYMENT_MAX_AMOUNT` 와 `isTestPayment` 는 ADR-0018 시그니처 절(`context/TASK-0a.md`)대로 `@/server/metrics/test-payment` 에서 export 된다. epic root 의 스텁은 `{ KRW: 1000 }` 이고 `isTestPayment` 는 늘 거짓이다.
- A2: TC 별 테스트 수는 1 그대로다(`it` 하나).

## 2. 영향 파일

| 파일 | 바꾸는 것 |
|---|---|
| `integration_test/acceptance/result-expectation-gap/ops-conversion.test.ts` | TC-020 선행 단언 999 판, `isTestPayment` 경계 넷(999·1000·실판매가 KRW, 100 USD), 머리 주석 |
| `integration_test/acceptance/result-expectation-gap/ops-conversion-before.test.ts` | TC-022 선행 단언 999 판, 머리 주석 |
| `.planning/epics/result-expectation-gap/impl/TASK-12.md` | 이 문서 |

## 3. Commit 로드맵

- batch 1: TC-020·022 다시 쓰기와 이 구현 문서. 커밋 하나.

## 4. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | `git diff --name-only origin/epic/result-expectation-gap...HEAD`, TC-019·021 `it` 블록 diff 없음 |
| V2 | `corepack pnpm test test/acceptance integration_test/acceptance` 에서 TC-020·022 실행 1·skip 0, 실패가 기준값 assertion |
| V3 | 두 파일 단일 grep(`TC-…-02[02]`, `999`, `1001|toBeGreaterThan\(1000\)`, `\.skip|\.todo|\.only`) |
| V4 | 게이트 래퍼 |

## 5. 리스크·트레이드오프

- TASK-6 이 기준값을 999 로 바꾸면 두 TC 의 선행 단언이 풀리고 뒤 단언(전환 대조 수·`isTestPayment` 경계)이 구현을 판정한다.

## 6. 자가검증 기록

| batch | 테스트 | 결과 |
|---|---|---|
| 1 | `integration_test/acceptance/result-expectation-gap/ops-conversion.test.ts` 의 `TC-result-expectation-gap-020 전환 대조 쿼리가 결제 확인된 luck-deep 구매만 센다` | red(assertion). `테스트 결제 기준값(원화): expected 1000 to be 999` |
| 1 | `integration_test/acceptance/result-expectation-gap/ops-conversion-before.test.ts` 의 `TC-result-expectation-gap-022 화면 변경 배포 전 기간도 이 에픽 기록 없이 같은 수를 낸다` | red(assertion). `테스트 결제 기준값(원화): expected 1000 to be 999` |

## N. Notes

- TASK-0b 는 done 이라 다시 열지 않았다. PR #283(TASK-6) 브랜치의 테스트 변경은 가져오지 않았다.
- 변경이 두 파일 몇 줄이라 impl-plan·impl-worker subagent 를 띄우지 않고 워커 세션이 직접 썼다.
