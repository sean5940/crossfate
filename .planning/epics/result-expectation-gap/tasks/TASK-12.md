<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-02
last-reviewed: 2026-11-02
status: done
epic-key: result-expectation-gap
task-id: TASK-12
deps: [TASK-0m]
kind: scaffold
owner_function: qa
risk: low
authors: [TC-result-expectation-gap-020, TC-result-expectation-gap-022]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-6.md
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-12-a31b1e78fb36
---

# TASK-12: TC-result-expectation-gap-020·022 를 테스트 결제 기준값 999 판 글로 다시 쓴다

## 1. 목적

- 연결되는 brief 능력 (Capability): 2026-11-02 Q-result-expectation-gap-29 답(「기준 999원으로 내림」) 뒤 S3 재진입 판 테스트 계획의 TC-result-expectation-gap-020·022(`context/TASK-0b.md` 2절 사본, 원문 N절 11)와 ADR-0018 2절 테스트 결제(`context/TASK-0a.md` 2.3). AC-result-expectation-gap-017·019 의 인수 테스트다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 전환 대조 task(TASK-6)가 실판매가 1000원인 구매를 실구매로, 999원 이하 원화 구매를 테스트 결제로 가리는지를 두 TC 로 판정할 수 있다. 첫 판 TC 는 "실판매가는 1000 초과" 전제와 `isTestPayment({ amount: 1000 })` 참을 단언해 999 기준으로는 통과할 수 없었다(TASK-6 2026-11-02 `spec_gap`).

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - TASK-0b 가 TC-020·022 를 둔 테스트 파일 둘. TASK-0b 구현 문서 기준 `integration_test/acceptance/result-expectation-gap/ops-conversion.test.ts`(TC-020)와 `ops-conversion-before.test.ts`(TC-022)이고, 실제 경로는 `rg -l "TC-result-expectation-gap-02[02]" integration_test/acceptance` 로 찾는다. 머리 `// @vitest-environment node` 는 그대로다.
  - TC-020: 선행 단언을 "`TEST_PAYMENT_MAX_AMOUNT.KRW` 가 999 이고 `LUCK_DEEP_AMOUNT` 가 그 값보다 크다" 로 바꾼다. `LUCK_DEEP_AMOUNT` 는 지금처럼 기존 가격(`products("ko")["luck-deep"].price`, TASK-0b 구현 문서)에서 읽는다. 따로 적지 않은 결제 확인 luck-deep 행의 `amount` 를 `LUCK_DEEP_AMOUNT` 로 둔다. c05 테스트 결제는 `amount` 100 그대로다. `isTestPayment` 경계를 `{ 999, KRW }`·`{ 1000, KRW }`·`{ LUCK_DEEP_AMOUNT, KRW }`·`{ 100, USD }` 넷으로 바꾸고 기대를 차례로 true·false·false·false 로 둔다. 기대 수(10·2·20%·`orphanPaid` 0)와 나머지 단언은 그대로다.
  - TC-022: TC-020 과 같은 선행 단언을 먼저 하고, 옮긴 픽스처의 금액을 TC-020 과 같게 둔다. 기대 수와 나머지 단언(`result_reactions` 없음, `CONVERSION_READ_COLUMNS` 칸, 대조)은 그대로다.
  - TC 마다 지금처럼 `it` 하나로 둔다. 진입 웨이브에서 얼린 TC 별 테스트 수를 바꾸지 않는다.
- 명시적 제외 (non-goals): `apps/web/**`·`packages/**`·CI·`vitest.config.ts`·공유 설정 파일, 다른 TC(TC-019·021 은 같은 파일에 있어도 글자를 바꾸지 않는다), 지원 모듈(`support/**`, TASK-0d 소유. 모자라면 PR 본문에 적는다), 운영 스크립트 구현(TASK-6). 가격이나 기준값을 테스트 안에서 바꿔 끼우기.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 같은 파일의 TC-019·021, 이 에픽의 다른 인수 TC 와 앞 에픽 인수 TC 의 결과, 기존 운영 스크립트 시험.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 없음. Q-result-expectation-gap-29 답이 기준값을 정했다. PR #283(TASK-6) 브랜치의 테스트 변경을 가져오지 않는다.

## 4. 검증 기준

- [ ] V1 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 TC-020·022 가 든 테스트 파일과 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-12.md` 밖의 경로를 담지 않고, 세션이 Product 저장소에 쓴 파일이 0개다. 같은 diff 에서 TC-019·021 의 `it` 블록 줄이 바뀌지 않았다는 확인을 PR 본문에 적는다.
- [ ] V2 [integration] red-first: base 의 epic root 는 TASK-6 이 머지되지 않아 `test-payment.ts` 가 TASK-0a 스텁(`{ KRW: 1000 }`, `isTestPayment` 늘 false)이다. `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-020·022 가 각각 실행 1·skip 0 이고 실패 사유가 assertion 실패(기준값 999 단언 불일치)다. 모듈 import 오류·`ENOENT`·SQL 오류로 끝나면 assertion 실패가 아니다. TC-019·021 과 다른 TC 의 결과는 base 와 같다. vitest 요약과 TC 별 실패 메시지 첫 줄이 PR 본문에 있다.
- [ ] V3 [static]: 두 테스트 파일에서 `rg -n "TC-result-expectation-gap-02[02]"` 가 `it`/`test` 이름 앞머리 한 곳씩을 내고, `rg -n "999"` 가 두 파일 모두에서 기준값 단언 줄을 낸다. `rg -n "1001|toBeGreaterThan\(1000\)"` 결과가 0줄이고 `rg -n "\.skip|\.todo|\.only"` 결과가 0줄이다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이고(CIC-0001 명령), 두 번째 명령의 실행 파일 목록(`--reporter=verbose`)에 `acceptance` 가 든 경로가 0개다.

## N. Notes

- TASK-0b 는 done 이라 다시 열지 않는다. 이 task 는 TASK-10(TC-029)과 같은 꼴로 얼린 TC 의 글만 승인된 새 판에 맞춘다.
- 승인된 테스트 계획에 `baseline: green` 이 없다. 이 PR 에서 TC-020·022 가 green 이면(TASK-6 구현이 먼저 epic root 에 들어간 경우) task 글로 풀지 않고 PR 본문에 적어 멈춘다(`plan-qa-04`).
- TASK-6 은 이 task 뒤에 두 TC 로 검증한다(TASK-6 deps).
