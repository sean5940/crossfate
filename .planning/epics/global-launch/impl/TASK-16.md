---
doc-type: impl
epic-key: global-launch
task-id: TASK-16
created: 2026-11-06
status: done
---

# TASK-16 구현 문서: start-checkout 인수 시험의 판매 스위치 칸 이름을 테스트 계획대로 고친다

## 판정 요약

- 지금 판정할 것: 없음. 단언 값은 그대로 두고 `saleContextFor` 에 넘기는 칸 이름만 `globalLaunch` 에서 `salesOpen` 으로 바꿨다.
- 미결 사안: 없음.

## 1. 배경

- TASK-0f 가 ADR-0012 6절대로 `saleContextFor` 입력의 판매 스위치 칸을 `globalLaunch` 에서 `salesOpen` 으로 바꿨다.
- `integration_test/acceptance/global-launch/start-checkout.test.ts` 는 옛 이름 `globalLaunch: true` 를 넘겨 판매 스위치가 빠진 판(닫힌 판)으로 판정됐다. 그래서 TC-global-launch-020·033 이 TASK-0f 가지 위에서 red 였다.
- 테스트 계획은 이미 새 이름을 쓴다. 시험만 낡았다.

## 2. 영향 파일

| 파일 | 바꾼 것 |
|---|---|
| `integration_test/acceptance/global-launch/start-checkout.test.ts` | `saleContextFor({ … globalLaunch: true … })` 세 곳을 `salesOpen: true` 로 |

- 37행 `vi.mock("@/i18n/config", … globalLaunchOnConfig …)` 는 영어판 스위치 모듈 대체라 그대로 둔다(계획 1절: 영어판 스위치는 `globalLaunch` 칸 그대로).

## 3. 범위 밖

- 같은 이름 바꾸기가 걸린 `checkout-price.test.ts`·`eximbay-settle.test.ts` 는 이 task 2절 목록에 없어 바꾸지 않았다. 그 두 파일이 red 면 원 task 의 다시 돈 검증이 따로 잡는다.

## 6. 자가검증 기록

### 계획 원문 대조(V1)

| 바꾼 줄 | TC | 따른 계획 원문(`context/TASK-0e.md`, 테스트 계획 git_blob `9f5bd88`) |
|---|---|---|
| 116행 `saleContextFor({ country, locale, salesOpen: true })` | TC-global-launch-020 | 8행 1절 공통 규칙: "판매 스위치는 시험 진입점(…)과 `startCheckoutForTest`·`saleContextFor` 의 `salesOpen` 인자로 정한다(ADR-0012·0014 6절. 기본 true 는 엑심베이 결제를 연 판…)" |
| 156행 `saleContextFor({ country, locale, salesOpen: true, overseasSales: true })` | TC-global-launch-033 | 12행 N절: "시험 진입점의 `globalLaunch?` 칸이 `salesOpen?` 으로 바뀐 것을 1절 공통 규칙과 TC-global-launch-009·015·032·033·040, 5절에 옮겼다" |
| 189행 `saleContextFor({ country: "US", locale: "en", salesOpen: true, overseasSales: false })` | TC-global-launch-033 | 93행: "`saleContextFor({ country, locale, salesOpen })`. `EntryRequestInput.globalLaunch?` 는 그대로다. ADR-0012·0014 6절" |

- 단언 값은 바꾸지 않았다. 계획 자체를 바꿀 일은 없었다.

### batch 1

| 항목 | 내용 |
|---|---|
| 테스트 | `integration_test/acceptance/global-launch/start-checkout.test.ts` (TC-global-launch-020, TC-global-launch-033) |
| 고친 시험만(V2) | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/global-launch-TASK-0f --only integration_test/acceptance/global-launch/start-checkout.test.ts` → `GATE_PARTIAL_RESULT=green checks=1 sha=4f6b4989 files=1` |
| 전체 게이트 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/global-launch-TASK-0f` → `GATE_VERIFY_RESULT=green checks=5 sha=4f6b4989` |
| 골든 | 이 시험에는 골든(스냅숏) 단언이 없어 다시 뽑을 것이 없다 |
| 변경 파일(V3) | 위 시험 한 파일과 이 구현 문서 |
