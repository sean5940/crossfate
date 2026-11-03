<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-13
status: done
epic-key: open-to-unlock
task-id: TASK-5
deps: [TASK-0m, TASK-0b, TASK-1]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-open-to-unlock-010, REQ-open-to-unlock-011, REQ-open-to-unlock-012, REQ-open-to-unlock-013, REQ-open-to-unlock-020, REQ-open-to-unlock-027]
tested-by: [TC-open-to-unlock-018, TC-open-to-unlock-019, TC-open-to-unlock-020, TC-open-to-unlock-021, TC-open-to-unlock-022, TC-open-to-unlock-023, TC-open-to-unlock-035, TC-open-to-unlock-036, TC-open-to-unlock-037, TC-open-to-unlock-038, TC-open-to-unlock-043, TC-open-to-unlock-044, TC-open-to-unlock-054, TC-open-to-unlock-055]
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related:
  - .planning/epics/payment-launch/tasks/TASK-4.md
supersedes: null
superseded-by: null
evidence: verify-open-to-unlock-TASK-5-2538d50a305e
---

# TASK-5: 환불 스크립트의 기간 판정을 결제 확인 KST 날짜 + 8일 00:00 KST 로 바꾸고 결과마다 첫 줄에 실행 시각을 적는다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-open-to-unlock-012·020(환불 기간은 결제 확인 날짜 다음 날을 1일로 센 7일째 날 끝까지, 판정은 문의 접수 시각), REQ-open-to-unlock-013(거절 근거), REQ-open-to-unlock-027(약관 배포 뒤·열어보기 배포 전 문의는 채우기 뒤 새 스크립트로 판정하고 그 실행 시각을 남긴다). ADR-0002 2절 새 판(`refundWindowEndsAt`·`refundWindowLastSecond`, 출력 첫 줄 `실행 시각`, `ranAt`)과 6절. 첫 판 범위(열람 우선 판정, 처리 중 표시, `--inquiry-at` 필수, 종료 코드 0/1/2)는 main 에 있다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자는 열지 않은 결제에 결제 확인 날짜(KST)의 다음 날을 1일로 세어 7일째 날 23:59:59 KST 까지 접수된 문의를 환불하고, 8일째 날 00:00:00 KST 부터 접수된 문의는 "기간 지남" 과 환불 기간 마지막 시각으로 거절된다. 운영자 터미널 시간대와 상관없이 같은 결과다. 모든 결과의 첫 줄 `실행 시각: …` 을 배포 체크리스트의 문의별 실행 시각 칸에 옮겨 적는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/refund/decide-refund.ts`: `refundWindowEndsAt(paymentConfirmedAt)` 를 결제 확인 시각 + 9시간의 UTC 날짜를 KST 날짜로 읽어 그 날짜 + 7일의 15:00:00Z 로 낸다. `Date` 의 지역 시간 메서드(`getDate`·`setHours` 등)와 `TZ` 를 쓰지 않고 UTC 메서드와 고정 +09:00 만 쓴다(ADR-0002 3절 리스크). `refundWindowLastSecond` 는 끝 - 1000ms. `decideRefund` 판정 3 을 `inquiryAt < refundWindowEndsAt(paymentConfirmedAt)`(밀리초) 로 바꾸고 기간 거절에 `windowLastSecond` 를 채운다. 판정 순서(입력 오류 → 열람 → 기간)와 시계를 판정에 쓰지 않는 규칙은 그대로다. TASK-0a 가 남긴 `REFUND_WINDOW_MS` 를 지운다.
  - `apps/web/server/refund/run-refund.ts`: `runRefund` 가 시작할 때 `deps.clock.now()` 를 한 번 읽어 모든 결과의 `ranAt` 에 둔다(TASK-0a 가 칸만 둔 것을 이 규칙으로 채운다). `formatRefundOutcome` 의 첫 줄을 `실행 시각: ` + `formatKst(ranAt)` 로 두고, 기간 거절의 둘째 시각 줄을 `환불 기간 마지막 시각: ` + `formatKst(windowLastSecond)` 로 바꾸며, 끝 JSON 한 줄에 `ranAt` 을 넣는다. "168시간" 을 담은 줄을 내지 않는다.
  - 진입점 `scripts/ops/refund.mjs` 와 JS 판 `scripts/ops/refund-decision.mjs`·`refund-output.mjs`·`refund-run.mjs`·`refund-rules.mjs`(`context/TASK-0a.md` 4.1): 같은 규칙을 JS 로 고치고 대조 테스트(`refund-decision.test.mjs`·`refund-output.test.mjs` 등)가 두 판이 같은 값을 내는지 그대로 견주게 한다. 머리말의 운영 절차에 "약관 운영 배포 뒤 열어보기 단계 운영 배포 전에 접수된 문의는 열어보기 코드가 선 뒤에 이 스크립트로 판정하고 출력 첫 줄의 실행 시각을 체크리스트에 적는다" 를 더한다(ADR-0003 2절 보류 규칙).
  - 기존 `scripts/ops/refund*.test.mjs`·`apps/web/server/refund/__tests__/**` 의 168시간 경계 기대값을 ADR-0002 새 판으로 고친다(테스트 계획 5절).
- 명시적 제외 (non-goals): 저장소 SQL(TASK-1, 바뀌지 않음), 채우기 CLI 의 실행 시각 줄(TASK-6), 배포 체크리스트의 문의 항목(TASK-8), 미열람 비율의 168시간 지표 경계(`UNOPENED_WINDOW_MS`, 다른 지표라 그대로, ADR-0002 2절 끝 줄), 화면 환불 버튼·부분 환불·기간 뒤 예외(PRD 5절), 운영 D1·실제 결제 대행사 호출.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): dry-run 기본(`--execute` 없이는 쓰기와 취소 호출 0), `--orphan` 경로, `--inquiry-at` 없으면 사용법 오류, 처리 중 표시 잡기·풀기, 환불 뒤 재잠금과 재결제 거절(payment-launch TASK-4), 관측이 바뀌지 않은 TC-open-to-unlock-018·020·036·037·038·043.

## 3. 의존성

- 선행 task: TASK-0m, TASK-0b(이번 판 진입 웨이브. 새 TC-open-to-unlock-044·054·055 와 바뀐 TC 가 main 에 있어야 V 를 돌린다, INDEX N절), TASK-1(`PurchaseStore`·메모리 저장소·`Clock`·`formatKst`. 첫 판에서 done)
- 외부 자원·결정: 실제 결제 대행사 취소와 운영 D1 실행은 사람 몫이다(`scripts/ops/refund.mjs` 머리말). 판정 바꾸기는 ADR-0003 2절 배포 순서 5 의 배포에 든다. 그 전 운영 문의는 TASK-8 체크리스트의 보류 규칙을 따른다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-018·022·037 이 통과한다. 기간 거절의 `decision.windowEndsAt` 이 `2026-10-08T15:00:00.000Z`, `decision.windowLastSecond` 가 `2026-10-08T14:59:59.000Z` 이고 대조군 문의 `2026-10-08T23:59:59.999+09:00` 이 `refund` 다. 열람 거절과 기간 거절 모두 `cancel` 0회·`snapshot` 무변경·`exitCodeOf` 2 다.
- [ ] V2 [integration]: 같은 명령에서 TC-open-to-unlock-019·020·021·035 가 통과한다. 결제 확인 14:00 KST 와 23:59:59 KST 두 구매가 7일째 날 23:59:59 KST 문의로 모두 환불되고, `.500` 초 아래 문의도 `refund` 이며, 시계가 기간 끝보다 뒤인 실행도 문의가 안이면 환불된다.
- [ ] V3 [integration]: 같은 명령에서 TC-open-to-unlock-023·055 가 통과한다. 환불·거절·오류 세 갈래 출력의 첫 줄이 `실행 시각: ` + `formatKst(ranAt)` 이고 `ranAt` 이 시계 값이며, 시계만 바꾼 실행은 `ranAt` 만 다르고 `outcome`·`decision` 이 같다. 기간 거절 출력에 `환불 기간 마지막 시각: 2026-10-08T23:59:59+09:00` 이 있고 `168시간` 을 담은 줄이 없으며 마지막 줄이 `JSON.parse` 로 읽힌다.
- [ ] V4 [integration]: 같은 명령에서 TC-open-to-unlock-036·038·043 이 통과한다(관측이 바뀌지 않은 회귀 확인).
- [ ] V5 [integration]: 같은 명령에서 TC-open-to-unlock-044·054 가 통과한다. `TZ` 를 `UTC`·`Asia/Seoul`·`America/Los_Angeles` 로 바꿔도 X 환불·Y 기간 거절과 네 경계 시각의 `refundWindowEndsAt` 이 같고, 채우기 뒤 약관 배포와 열어보기 배포 사이 문의 둘이 `opened`·`decision.openedAt` D 로 거절되며 채우기 전 대조군 `decideRefund` 는 `refund` 다.
- [ ] V6 [integration]: `scripts/ops/refund*.test.mjs` 비인수 테스트가 JS 판과 TS 판이 같은 결제 확인·문의 접수 시각 표(TC-open-to-unlock-021·022·044 의 시각 포함)에 같은 판정·같은 출력 줄을 냄을, `--inquiry-at` 없는 `main` 이 사용법 오류이고 결제 대행사·저장소 호출 0회임을, dry-run 이 쓰기·취소 0회임을, `--orphan` 경로가 이전과 같음을 확인하고 통과한다. 기대값을 바꾼 테스트마다 ADR-0002 의 근거 줄이 PR 본문에 있다.
- [ ] V7 [static]: `rg -n "REFUND_WINDOW_MS|168\s*\*\s*60|168시간" apps/web/server/refund scripts/ops` 출력이 0줄이고, `rg -n "\.(getDate|getHours|getDay|setDate|setHours|getTimezoneOffset)\(|toLocale" apps/web/server/refund scripts/ops/refund*.mjs --glob '!*.test.*'` 출력이 0줄이다(ADR-0002 3절 리스크). 두 출력을 PR 본문에 싣는다.
- [ ] V8 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 결제 확인 시각이 정확히 00:00:00 KST 면 그 날짜가 결제 확인 날짜다(ADR-0002 N절). TC-open-to-unlock-044 의 `2026-10-01T15:00:00Z` 경계가 이것을 본다.
- 문의 접수 시각은 환불했을 때만 `refund_inquiry_at` 으로 남는다. 거절은 기록을 바꾸지 않고 근거는 출력이 맡는다(ADR-0002 2절).
- 취소 성공 뒤 `completeRefund` 가 실패하면 `record_failed` 와 함께 구매 id 와 "취소 요청 성공, 기록 실패" 를 출력한다(ADR-0002 3절 리스크). 이 출력도 첫 줄은 `실행 시각` 이다.
- 2026-10-13 재계획: 이 task 는 첫 판에서 done 이었다(evidence `verify-open-to-unlock-TASK-5-477554f5cc4b`). PRD 의 날 단위 환불 기간(REQ-open-to-unlock-012·020 고침, AC-open-to-unlock-015·016·017·030)과 REQ-open-to-unlock-027(AC-open-to-unlock-037·038), ADR-0002 새 판으로 다시 열었다. 선행에서 TASK-2 를 뺐다. 이번 판 TASK-5 는 `apps/web/server/open-step/**` 를 import 하지 않고 TC-open-to-unlock-020 이 부르는 `openReport` 는 첫 판에서 main 에 있다. 첫 판 blocked 기록(2026-10-12 `regression`)은 그 판 PR 에서 풀렸다.
