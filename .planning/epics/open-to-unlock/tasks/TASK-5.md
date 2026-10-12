<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-12
status: todo
epic-key: open-to-unlock
task-id: TASK-5
deps: [TASK-0m, TASK-1, TASK-2]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-open-to-unlock-010, REQ-open-to-unlock-011, REQ-open-to-unlock-012, REQ-open-to-unlock-013, REQ-open-to-unlock-020]
tested-by: [TC-open-to-unlock-018, TC-open-to-unlock-019, TC-open-to-unlock-020, TC-open-to-unlock-021, TC-open-to-unlock-022, TC-open-to-unlock-023, TC-open-to-unlock-035, TC-open-to-unlock-036, TC-open-to-unlock-037, TC-open-to-unlock-038, TC-open-to-unlock-043]
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related:
  - .planning/epics/payment-launch/tasks/TASK-4.md
supersedes: null
superseded-by: null
---

# TASK-5: 환불 스크립트가 문의 접수 시각을 필수로 받아 열람 우선·168시간 경계로 판정하고 처리 중 표시로 열어보기와 가른다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-open-to-unlock-010~013·020. ADR-0002 2절 판정·실행·출력·종료 코드. payment-launch TASK-4 환불 스크립트(PR #8, 머지됨)의 판정 바꾸기(ADR-0003 2절 겹침 정리).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자는 문의 접수 시각을 `--inquiry-at` 으로 넣어 환불 스크립트를 돌린다. 열람한 결제는 문의 앞뒤와 상관없이 거절되고, 열지 않은 결제는 문의가 결제 확인 뒤 168시간(정각 포함) 이내면 전액 취소된다. 결제 확인 전·환불됨·없는 구매는 취소 요청 없이 입력 오류로 끝난다. 거절이면 사유와 근거 시각이 출력되고 구매 기록은 바뀌지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/refund/decide-refund.ts`·`run-refund.ts`·`payment-canceller.ts`(ADR-0002 6절). `getPaymentCanceller` 는 기존 포트원 취소 호출(`scripts/ops/refund-adapters.mjs`·`apps/web/lib/payment/portoneClient.ts` 의 모양)에 붙인다.
  - 진입점 `scripts/ops/refund.mjs`(TASK-0a 대응표): `--inquiry-at` 을 필수로 더하고 `parseInquiryAt` 으로 읽는다. 판정·실행은 `runRefund`, 출력은 `formatRefundOutcome`, 종료 코드는 `exitCodeOf` 를 따른다. 기존 인자(`--reason`·`--local|--remote`·`--env`·`--execute`·`--orphan`)와 dry-run 기본은 유지하고, 기존 종료 코드 3·4 와 ADR 의 0/1/2 대응은 TASK-0a 대응표대로 한다.
  - 기존 `scripts/ops/refund*.test.mjs` 의 기대값을 ADR-0002 에 맞춰 고친다. 열람·기간과 상관없는 부분(결제 대행사 호출 꼴, 입력 결제 아이디 검증)은 그대로 통과해야 한다(테스트 계획 5절).
- 명시적 제외 (non-goals): 화면 환불 버튼, 부분 환불, 168시간 뒤 예외(PRD 5절), 취소 웹훅(payment-launch TASK-7), 운영 D1·실제 포트원 호출.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): dry-run 기본(`--execute` 없이는 쓰기와 취소 호출 0), `--orphan` 경로, 환불 뒤 재잠금과 재결제 거절(payment-launch TASK-4 V2·V5), `markPurchaseRefunded` 를 쓰는 취소 웹훅.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`claimRefund`·`completeRefund`·`releaseRefundClaim`·메모리 저장소·`Clock`·`parseIsoWithOffset`·`formatKst`), TASK-2(TC-open-to-unlock-020 이 취소 실패 뒤 `openReport` 로 열어보기가 막히지 않음을 본다)
- 외부 자원·결정: 실제 포트원 취소와 운영 D1 실행은 사람 몫이다(`scripts/ops/refund.mjs` 머리말 "에이전트는 사용자 승인 없이 --remote --execute 를 돌리지 않는다"). 새 스크립트는 `opened_at`·`refund_claimed_at`·`refund_inquiry_at` 을 읽고 쓰므로 운영 D1 에 마이그레이션 0005 가 적용되기 전(ADR-0003 2절 배포 순서 1 앞)에는 `--remote` 로 쓸 수 없다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-018·022·037 이 통과한다. 열람 거절(문의 앞 열람·문의 뒤 열람)과 기간 거절(168시간 1초)이 `rejected` 와 맞는 `decision.reason`, `cancel` 0회, 실행 전후 `snapshot` 의 모든 칸 같음, `exitCodeOf` 2 다.
- [ ] V2 [integration]: 같은 명령에서 TC-open-to-unlock-019·020·021·035 가 통과한다. 167시간 59분·정각 168시간·문의 167시간에 실행 200시간이 `refunded`·`cancel` 1회·전액이고 `refundedAt` 이 시계 값·`refundInquiryAt` 이 문의 시각이며, 취소 실패면 `cancel_failed`·종료 코드 1·처리 중 표시 해제 뒤 `openReport` 가 열린다. `REFUND_WINDOW_MS` 가 604800000 이다.
- [ ] V3 [integration]: 같은 명령에서 TC-open-to-unlock-023 이 통과한다. 두 거절 출력에 사유와 `+09:00` 근거 시각 줄이 있고 마지막 줄이 `JSON.parse` 로 읽힌다.
- [ ] V4 [integration]: 같은 명령에서 TC-open-to-unlock-036·038·043 이 통과한다. 오프셋 없는 문의 시각이 `inquiry_without_offset`, 결제 확인 앞·시계 뒤가 `inquiry_before_confirmation`·`inquiry_in_future`·종료 코드 1·쓰기 0이고, 판정과 처리 중 표시 사이에 열람이 끼면 `opened` 거절에 `refundClaimedAt` null 이며, 결제 확인 전·환불됨·없는 구매가 `not_confirmed`·`already_refunded`·`not_found`·종료 코드 1·`cancel` 0회·기록 그대로다.
- [ ] V5 [integration]: `scripts/ops/refund*.test.mjs` 비인수 테스트가 `--inquiry-at` 없이 부른 `main` 이 사용법 오류 종료 코드와 사용법 줄을 내고 결제 대행사·저장소 호출이 0회임을, dry-run 이 쓰기·취소 0회임을, `--orphan` 경로가 이전과 같음을 확인하고 통과한다. 기대값을 바꾼 테스트마다 ADR-0002 의 근거 줄이 PR 본문에 있다.
- [ ] V6 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 문의 접수 시각은 환불했을 때만 `refund_inquiry_at` 으로 남는다. 거절은 기록을 바꾸지 않고 근거는 출력이 맡는다(ADR-0002 2절).
- 취소 성공 뒤 `completeRefund` 가 실패하면 `record_failed` 와 함께 구매 id 와 "취소 요청 성공, 기록 실패" 를 출력한다(ADR-0002 3절 리스크).
- 스크립트 머리말의 운영 절차(요청 접수 → dry-run → 실행 → 확인)에 문의 접수 시각을 `--inquiry-at` 으로 넣는 단계를 더한다.
- 2026-10-12 재계획: 테스트 계획 새 판의 TC-open-to-unlock-043(환불 전제 밖 구매)을 `tested-by` 와 V4 에 더했다. ADR-0002 새 판의 `claimRefund` 조건 `settled = 1` 과 `completeRefund` 조건은 TASK-1 이 SQL 로 낸다.
