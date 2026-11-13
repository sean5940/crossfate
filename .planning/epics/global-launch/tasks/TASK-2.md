<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-29
last-reviewed: 2026-10-29
status: done
epic-key: global-launch
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-global-launch-009]
tested-by: [TC-global-launch-018]
decided-by: [ADR-0013]
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-global-launch-TASK-2-0671c908fa6c
---

# TASK-2: 구매 기록에 통화·결제 채널·결제 미확인 칸 넷을 이관으로 더하고 세 저장소에 결제 시작·엑심베이 결제 확인·결제 미확인 기록 메서드와 채널별 세기를 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0013 2절 「이관」·「구매 기록 칸」·「세기」·「두 저장소 구현」과 6절 `purchase-store.ts`·이관 파일·`count-by-channel.ts`(원문 `context/TASK-0a.md` 3절). REQ-global-launch-009.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결제 시작(TASK-3)이 `createPending` 으로 채널·통화·최소 단위 금액을 남기고, 결제 확인(TASK-4)이 `markSettled`·`markSettleFailed` 조건부 갱신 한 문장을 쓰며, 운영자가 엑심베이 결제 확인 건수를 국내와 따로 센다. 옛 행은 `'KRW'`·`'domestic'`·null·null 로 읽힌다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/migrations/0007_purchase_currency_channel.sql`: `alter table purchases add column` 넷(6절 그대로). 번호는 그때 마지막 이관 다음이다. S4a 가 본 마지막은 `0005_open_step_columns.sql` 이었지만(`context/TASK-0a.md` 4절) main 을 합친 뒤에는 fortune-calendar 의 `0006_fortune_calendar.sql` 이 있고 운영 D1 에도 적용됐다. 그래서 이 에픽 이관은 `0007` 이다. 0006 은 `purchases` 를 다시 만들어 `period_key`·`viewer_result_id` 를 더한 표라 새 칸 넷은 그 표 위에 `add column` 으로 더한다. 0006 파일은 고치지 않는다.
  - `apps/web/server/purchases/purchase-store.ts`: `SettleFailure`·`NewPendingPurchase`·`MarkSettledResult`·`MarkSettleFailedResult`, `PurchaseRecord` 새 칸 넷, 인터페이스 메서드 셋, `GLOBAL_LAUNCH_PURCHASE_COLUMNS`.
  - 세 구현 `d1-purchase-store.ts`·`file-purchase-store.ts`·`memory-purchase-store.ts`: 새 메서드와 새 칸 읽기. D1 은 2절의 갱신 문장 한 번(`… and <결제 키 칸> = ? and settled = 0 and pay_channel = 'eximbay'`)과 갱신 행이 없을 때 같은 `id` 다시 읽어 이유 가르기. 파일 구현은 판정·쓰기를 `await` 없이 한 번에 하고 칸이 없는 옛 행에 같은 기본값을 쓴다. 메모리 구현에 `all()`(만든 순서).
  - `apps/web/server/purchases/count-by-channel.ts`: `countConfirmedByChannel` 의 2절 SQL 한 문장과 `amountMajor`(`formatMajorAmount` 는 TASK-3 의 `channel.ts` 다. 이 task 는 같은 결과를 내는 몸체를 `channel.ts` 에 먼저 채워도 되고 TASK-3 이 그 몸체를 그대로 쓴다).
  - `PurchaseRecord.amount` 의 뜻이 "통화 최소 단위" 로 넓어진 것을 주석에 적는다. `amount` 를 원으로 읽는 기존 코드(TASK-0a 대응표 목록)는 `currency` 를 함께 보게 고친다.
- 명시적 제외 (non-goals): 결제 시작·결제 확인 경로(TASK-3·4), 운영 스크립트 진입점 `count-purchases-by-channel`(TASK-5), 운영 D1 에 이관 적용(ADR-0015 2절 1, 사람 몫), 구매 기록에 접속 나라 칸(PRD 5절).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 이관 0001~0005 와 그 시험(`purchase-schema.test.ts`), 국내 결제 확인·열어보기·환불·보관 기간 정리의 저장소 경로, 파일 저장소의 옛 행 읽기, open-to-unlock 인수 테스트의 `sqliteD1()` 이관 적용.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 결제 키 칸 이름(ADR-0013 N절 `<결제 키 칸>`)은 TASK-0a 대응표 값을 쓴다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-018"` 이 통과한다(엑심베이 2건 USD·199·`'1.99'`, 결제 확인 전 엑심베이 제외, 국내 4건에 이관 전 행 포함, 칸 넷 존재).
- [ ] V2 [static]: 세 저장소 각각에 대해 `markSettled` 가 결제 키가 다른 행에 `payment_mismatch`, 이미 결제 확인된 행에 `already_settled`, 국내 행에 `wrong_channel`, 없는 id 에 `not_found` 를 내고 행을 바꾸지 않으며, `markSettleFailed` 가 `settled`·`paid_at` 을 바꾸지 않는 단위 테스트가 `apps/web/server/purchases/__tests__/` 에 있고 CIC-0001 의 테스트 명령에서 통과한다(테스트 이름과 통과 수를 PR 본문에 적는다).
- [ ] V3 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다. 기존 `purchase-schema.test.ts`·`d1-purchase-store.test.ts`·`file-purchase-store.test.ts` 가 고침 없이 통과한다(diff 에 그 파일이 없거나 새 테스트 블록만 더해졌다).
- [ ] V4 [integration·widget]: CIC-0002 명령에서 base 에서 통과하던 테스트가 이 PR 에서 하나도 실패하지 않는다.

## N. Notes

- 이관 하나에 칸 넷이다(ADR-0015 2절 1). 운영 적용 순서와 체크리스트 기록은 TASK-11 이 적는다.

### blocked 사유 (2026-10-29)

멈춘 이유: 이 task 의 TC 실행 수가 진입 웨이브에서 얼린 TC 별 테스트 수(잠금 기록 tc_counts)와 다르거나 skip 이 있거나 red 다 (`tc_mismatch`)
재개 조건: TC 이름 앞머리·skip·실패를 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #224 · head c17bb4d · tests: {"assigned": ["TC-global-launch-018"], "counts": {"TC-global-launch-018": {"run": 1, "skipped": 0}}, "expected": {"TC-global-launch-018": 1}, "load_errors": [], "mismatch": [], "mode": "tc", "red": ["TC-global-launch-018"], "signed": []} · 검증: sdlc_task_verify (2026-10-29)

### blocked 사유 (2026-10-29)

멈춘 이유: 독립 검토의 차단 finding 이 반증에서 살아남았다 (`review_block`)
재개 조건: 원장 task_verify_blocked 행과 판정 캐시의 차단을 고친 커밋을 올린 뒤 todo 로 되돌린다
근거: PR #224 · head f2d6d77 · review: {"cached": false, "fallback": "same_runtime", "independence": "process-only", "manifest_sha": "e2d83877c2411871189a4d4f603c177a834e46ec74408b73289fa5528f88bd9f", "ok": false, "producer": "claude", "producer_source": "actual", "reason": "review_block", "risk": "high", "runtime": "claude", "slots": ["review/build/s1"], "survivors": [], "verdict": "impossible"} · 검증: sdlc_task_verify (2026-10-29)
