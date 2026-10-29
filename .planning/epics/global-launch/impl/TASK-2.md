<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: active
epic-key: global-launch
task-id: TASK-2
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 구매 기록에 통화·결제 채널·결제 미확인 칸 넷을 이관으로 더하고 세 저장소에 결제 시작·엑심베이 결제 확인·결제 미확인 기록 메서드와 채널별 세기를 둔다

## 판정 요약

- 만드는 것: 이관 `0006_purchase_currency_channel.sql`(칸 넷) · `PurchaseRecord` 새 칸 넷 필수화 · 세 저장소(D1·파일·메모리)의 `createPending`·`markSettled`·`markSettleFailed` 몸체와 새 칸 읽기 · `countConfirmedByChannel` 몸체 · `formatMajorAmount` 몸체 · 환불 출력 줄의 통화 분기. 9 batch.
- 지금 판정할 것:
  1. `createPending` 이 같은 (상품 · 대상)에 결제 확인 전 행이 이미 있으면 새 행을 만들지 않고 그 행을 덮어쓴다. id 는 유지하고 결제 키·채널·통화·금액을 바꾼다. 이미 결제 확인된 행이면 던진다. ADR-0013 6절 원문은 "settled = 0 행 하나. 실패하면 throw" 까지다. `purchases` 에 `unique (product_id, target_id)` 가 있어서 결제창을 닫고 다시 누르는 흐름(UX-global-launch-04 error: 결제 버튼을 누르면 결제창을 다시 연다)이 insert 만으로는 두 번째에 던진다. 기존 `lib/db/d1.ts recordPurchase` 의 upsert 와 같은 모양이다. 원문에 없는 보강이라 승인이 필요하다.
  2. `markSettled`·`markSettleFailed` 가 갱신 행이 없을 때 이유를 가르는 순서는 `not_found` → `wrong_channel` → `payment_mismatch` → `already_settled` 로 둔다. ADR-0013 은 네 이유만 적고 겹칠 때 순서를 적지 않았다. 국내 행은 결제 키가 같아도 `wrong_channel` 이다. 결제 확인된 엑심베이 행에 다른 결제 키가 오면 `already_settled` 가 아니라 `payment_mismatch` 로 답해 남의 결제 확인 여부를 흘리지 않는다.
  3. `PurchaseRecord` 새 칸 넷을 선택에서 필수로 조인다. ADR-0013 6절 원문이고 TASK-0a 스텁 주석이 이 task 몫이라 적었다. 그래서 레코드 리터럴을 만드는 시험 도우미 3곳(`run-refund.test.ts`·`decide-refund.test.ts`·`purchase-rules.test.ts` 의 `purchase()`)과 공용 `store-fixtures.ts` 에 기본값 넷을 더한다. V3 이 못 건드리게 한 세 파일은 아니다.
  4. "amount 를 원으로 읽던 코드" 범위를 좁힌다. `PurchaseRecord.amount` 를 `원` 문자열로 만드는 곳은 `run-refund.ts` 의 환불 줄 하나뿐이다. TASK-0a 대응표 사본에는 이 목록이 비어 있다. 이 task 는 그 줄이 통화를 보게 하고 `formatRefundAmount` 몸체를 채운다. `decideRefund` 의 `currency` 전달 · `PaymentCanceller` 통화 대조 · 끝 JSON 의 `currency` 칸은 넣지 않는다. 기존 시험(`decide-refund.test.ts` 의 `toEqual` · `run-refund-output.test.ts` 의 JSON 정확 비교)이 지금 모양을 고정해서 V4 를 깨기 때문이다. 이 부분은 환불 USD 인수 테스트(`refund-usd.test.ts`)를 맡은 task 로 넘긴다.
  5. `countConfirmedByChannel` 은 ADR 문장에 `refunded_at` 한 칸을 더 읽는다. 문장은 여전히 하나다. 환불 건수를 따로 내라는 ADR 요구 때문이다. 정렬은 오프셋이 섞인 `paid_at` 에 안전하도록 `julianday(paid_at)` 로 한다.
  6. 기존 `sqliteD1UpTo.test.ts` 의 첫 시험은 "모두 적용한 DB" 와 4번까지 적용한 DB 를 견줘 0005 칸 셋만 차이로 기대한다. 0006 이 생기면 깨지므로 견주는 쪽을 `sqliteD1UpTo(5)` 로 바꾼다. V3 보호 대상 세 파일이 아니고 V4 를 지키려는 최소 수정이다.
- 남은 위험: 운영 D1 에 0006 을 적용하기 전에 이 코드를 배포하면 구매 기록 읽기가 `no such column` 으로 던진다(AGENTS.md 배포 절 순서. 체크리스트 기록은 TASK-11). 환불 쪽 통화 전달은 위 4번대로 일부만 한다. 파일 저장소 옛 행 기본값은 시험이 지킨다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 결제 키 칸은 `payment_id` 다(이관 `0002_purchase_payment.sql`. `PurchaseRecord.paymentKey` 는 `coalesce(payment_id, '')` 로 읽는다). ADR-0013 의 `<결제 키 칸>` 은 이 칸이고 갱신 조건은 `payment_id = ?`.
- A2: 다음 이관 번호는 `0006` 이다(`apps/web/migrations` 의 마지막이 `0005_open_step_columns.sql` 임을 확인했다). 파일 이름은 인수 테스트 도우미 `support/migration.ts` 의 정규식 `^(\d+)_purchase_currency_channel\.sql$` 와 같아야 한다. 이 에픽 이관은 파일 하나다.
- A3: 칸 넷은 ADR-0013 2절 그대로다. `currency text not null default 'KRW'` · `pay_channel text not null default 'domestic'` · `settle_failure text` · `settle_checked_at text`. 이관을 먼저 적용하고 코드를 나중에 배포한다.
- A4: 금액은 통화 최소 단위 정수다(USD 199 는 1.99달러. KRW 는 원). 포트원 단위 변환(`toPortOneAmount`·`fromPortOneAmount`)은 TASK-3 몫이라 건드리지 않는다. 이 task 는 `formatMajorAmount` 만 채운다(task 2절이 허용).
- A5: D1 SQL 은 `?NNN` 자리표시이고 `createD1PurchaseStore` 한 곳에만 둔다(`purchase-store.ts` 머리 규칙). 갱신 문장에 `returning` 을 써 결과를 한 번에 받는다(`markOpened` 와 같은 방식. 시험 대역 `numberedD1` 이 `?NNN` 을 풀어 준다). 시각은 `toISOString()` 이고 시각 비교와 정렬은 `julianday` 로 한다.
- A6: 파일 저장소는 칸이 없는 옛 행을 `'KRW'`·`'domestic'`·null·null 로 읽는다. 판정과 쓰기는 `await` 없이 동기 `node:fs` 로 한 번에 한다(기존 구현 방식). 키는 `${productId}:${targetId}` 다.
- A7: 새 id 는 전역 `crypto.randomUUID()` 로 만든다. `node:crypto` 는 쓰지 않는다(AGENTS.md Worker 규칙).
- A8: UI task 도 결함 수정 task 도 아니다. 컨테이너 대안 절차와 근본 원인 표는 해당 없다.
- A9: `PurchaseStore` 기존 메서드의 시그니처와 동작은 바뀌지 않는다. 국내 결제 확인 · 열어보기 · 환불 경로의 저장소 호출은 그대로다. 읽기 select 에 칸 넷이 더해질 뿐이다. 국내 결제 기록(`lib/db/d1.ts recordPurchase`)은 새 칸을 모르고 기본값으로 저장된다.

## 2. 영향 파일

실재를 Read 나 `ls` 로 확인했다. 신규 파일은 그 디렉터리의 실재만 확인했다(`apps/web/server/payment/__tests__/` 는 새로 만든다).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/migrations/0006_purchase_currency_channel.sql` | 신규 | `alter table purchases add column` 넷 | read |
| `apps/web/lib/__tests__/sqliteD1UpTo.test.ts` | 수정 | 첫 시험이 견주는 쪽을 `sqliteD1UpTo(5)` 로 바꿔 0006 이후에도 통과(판정 6) | read |
| `apps/web/server/purchases/__tests__/purchase-currency-channel-schema.test.ts` | 신규 | 0006 칸 형식과 옛 행 기본값 시험 | read |
| `apps/web/server/purchases/purchase-rules.ts` | 수정 | 쓰기 실패 이유를 세 저장소가 같게 가르는 순수 함수 `explainSettleMiss` 추가 | qmd, read |
| `apps/web/server/purchases/__tests__/settle-miss.test.ts` | 신규 | 판정 순서 시험 | read |
| `apps/web/server/purchases/d1-purchase-store.ts` | 수정 | 읽기에 칸 넷 · `createPending`·`markSettled`·`markSettleFailed` 몸체(지금 `not implemented` 스텁) | qmd, read |
| `apps/web/server/purchases/file-purchase-store.ts` | 수정 | 읽기 기본값 · 같은 세 메서드 몸체(스텁) | qmd, read |
| `apps/web/server/purchases/memory-purchase-store.ts` | 수정 | 같은 세 메서드 몸체(스텁). `all()` 은 이미 있다 | qmd, read |
| `apps/web/server/purchases/purchase-store.ts` | 수정 | 새 칸 넷 필수화 · `amount` 뜻 주석("통화 최소 단위"). 타입 · 결과 유니온 · `GLOBAL_LAUNCH_PURCHASE_COLUMNS` 는 TASK-0a 가 이미 뒀다 | qmd, read |
| `apps/web/server/purchases/__tests__/support/store-fixtures.ts` | 수정 | `purchaseRecord()` 기본값에 `currency:'KRW'`·`payChannel:'domestic'`·`settleFailure:null`·`settleCheckedAt:null` | read |
| `apps/web/server/refund/__tests__/run-refund.test.ts` | 수정 | `purchase()` 도우미에 기본값 넷(필수화 뒤 컴파일 유지) | read |
| `apps/web/server/refund/__tests__/decide-refund.test.ts` | 수정 | 같은 이유 | read |
| `apps/web/server/purchases/__tests__/purchase-rules.test.ts` | 수정 | 같은 이유 | read |
| `apps/web/server/purchases/__tests__/support/settle-cases.ts` | 신규 | 세 저장소가 같은 기대값으로 도는 `createPending`·`markSettled`·`markSettleFailed` 공유 사례 | read |
| `apps/web/server/purchases/__tests__/memory-settle.test.ts` | 신규 | V2 메모리 저장소 | read |
| `apps/web/server/purchases/__tests__/d1-settle.test.ts` | 신규 | V2 D1 저장소 | read |
| `apps/web/server/purchases/__tests__/file-settle.test.ts` | 신규 | V2 파일 저장소 | read |
| `apps/web/server/purchases/__tests__/purchase-new-columns.test.ts` | 신규 | 옛 행과 새 행 읽기(D1·파일) | read |
| `apps/web/server/purchases/count-by-channel.ts` | 수정 | 지금 스텁(항상 0건). SQL 한 문장과 `amountMajor` | qmd, read |
| `apps/web/server/purchases/__tests__/count-by-channel.test.ts` | 신규 | 환불 건수와 정렬 단위 시험 | read |
| `apps/web/server/payment/channel.ts` | 수정 | `formatMajorAmount` 몸체(스텁이 빈 문자열 반환). 나머지 둘은 TASK-3 몫이라 그대로 | read |
| `apps/web/server/payment/__tests__/channel.test.ts` | 신규 | `formatMajorAmount` 단위 변환 시험 | read |
| `apps/web/server/refund/run-refund.ts` | 수정 | 환불 결과에 `currency` · 환불 줄을 `formatRefundAmount` 로 · `formatRefundAmount` 몸체(스텁) | qmd, read |
| `apps/web/server/refund/__tests__/format-refund-amount.test.ts` | 신규 | `formatRefundAmount` 와 환불 줄 시험 | read |

**손대지 말 것**: 기존 이관 `0001`~`0005`. 기존 `purchase-schema.test.ts`·`d1-purchase-store.test.ts`·`file-purchase-store.test.ts`(새 블록도 더하지 않고 새 시험은 별도 파일로 둔다). 국내 결제 확인과 웹훅 경로(`apps/web/lib/payment/*`) · `lib/db/d1.ts recordPurchase` · `lib/db/types.ts`. `decide-refund.ts` 본문 · `payment-canceller.ts`(판정 4). `toPortOneAmount`·`fromPortOneAmount`. 인수 테스트 `integration_test/acceptance/global-launch/` 와 그 `support/`(TASK-0b 산출). `eximbay-fixtures.ts`(이미 실제 값을 낸다).

## 3. Commit 로드맵

각 batch 는 끝났을 때 `corepack pnpm typecheck` 와 그 batch 시험이 green 이어야 한다. 순서는 번호 그대로다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 이관 0006: 칸 넷 추가 | `apps/web/migrations/0006_purchase_currency_channel.sql` · `apps/web/lib/__tests__/sqliteD1UpTo.test.ts` · `apps/web/server/purchases/__tests__/purchase-currency-channel-schema.test.ts` | 새 시험: 0006 적용 뒤 칸 넷이 text 이고 `currency`·`pay_channel` 은 not null 에 기본값 `'KRW'`·`'domestic'` 이며 나머지 둘은 null 허용이다. 0005 까지 적용해 옛 행을 넣고 0006 을 적용하면 옛 행이 `KRW`·`domestic`·null·null 로 읽히고 기존 칸 값은 그대로다(null 빈값 계열). `sqliteD1UpTo.test.ts` 와 기존 `purchase-schema.test.ts` 통과 |
| 2 | 쓰기 실패 이유 판정 | `apps/web/server/purchases/purchase-rules.ts` · `apps/web/server/purchases/__tests__/settle-miss.test.ts` | 판정 순서 시험: `not_found` → `wrong_channel` → `payment_mismatch` → `already_settled`. 이유가 겹치는 조합 포함. 쓸 수 있는 상태면 null. 결함 종류 "판정 순서" |
| 3 | 읽기: D1·파일이 새 칸 넷을 읽는다 | `apps/web/server/purchases/d1-purchase-store.ts` · `apps/web/server/purchases/file-purchase-store.ts` · `apps/web/server/purchases/__tests__/support/store-fixtures.ts` · `apps/web/server/purchases/__tests__/purchase-new-columns.test.ts` | 새 시험: D1·파일 각각 옛 행(칸 없음)은 `'KRW'`·`'domestic'`·null·null 이고 새 값 행은 그대로 읽힌다(`settleCheckedAt` 은 `Date`). 기존 `d1-purchase-store.test.ts`·`file-purchase-store.test.ts` 가 `purchaseRecord()` 기본값 보강만으로 고침 없이 통과. 이 batch 에서 타입은 아직 선택 칸이라 컴파일이 깨지지 않는다 |
| 4 | `PurchaseRecord` 새 칸 필수화 | `apps/web/server/purchases/purchase-store.ts` · `apps/web/server/refund/__tests__/run-refund.test.ts` · `apps/web/server/refund/__tests__/decide-refund.test.ts` · `apps/web/server/purchases/__tests__/purchase-rules.test.ts` | `corepack pnpm typecheck` 통과(레코드 리터럴 전부 칸 넷 보유). 세 시험과 전체 vitest 가 변함없이 통과. 시험 도우미에는 기본값 한 줄씩만 더한다 |
| 5 | 메모리 저장소 쓰기 + 공유 사례 | `apps/web/server/purchases/memory-purchase-store.ts` · `apps/web/server/purchases/__tests__/support/settle-cases.ts` · `apps/web/server/purchases/__tests__/memory-settle.test.ts` | V2 사례: `markSettled` 네 실패 이유 각각의 반환값과 행 불변. 성공하면 `paymentConfirmedAt` 기록과 `settleFailure` null 복귀. `markSettleFailed` 는 `settleFailure`·`settleCheckedAt` 만 쓰고 `paymentConfirmedAt` 을 안 바꾼다. `createPending` 신규 · 재시도 덮어쓰기 · 결제 확인된 행에서 throw. 메모리로 먼저 사례를 확정한다 |
| 6 | D1 저장소 쓰기 | `apps/web/server/purchases/d1-purchase-store.ts` · `apps/web/server/purchases/__tests__/d1-settle.test.ts` | 같은 `registerSettleCases` 를 `numberedD1` + `createD1PurchaseStore` 로 돌린다. 추가 단언: 같은 id 에 서로 다른 결제 키 두 번이 오면 맞는 쪽만 `settled` 가 되고 국내 행은 갱신 조건 `pay_channel = 'eximbay'` 로 안 바뀐다 |
| 7 | 파일 저장소 쓰기 | `apps/web/server/purchases/file-purchase-store.ts` · `apps/web/server/purchases/__tests__/file-settle.test.ts` | 같은 공유 사례를 임시 폴더의 파일 저장소로 돌린다. 추가 단언: 칸이 없는 옛 국내 행에 `markSettled` 하면 `wrong_channel` 이고 파일 내용이 안 바뀐다. 모르는 칸(`readings` 등)은 쓰기 뒤에도 남는다 |
| 8 | 채널별 세기와 금액 변환 | `apps/web/server/payment/channel.ts` · `apps/web/server/payment/__tests__/channel.test.ts` · `apps/web/server/purchases/count-by-channel.ts` · `apps/web/server/purchases/__tests__/count-by-channel.test.ts` | 새 시험: `formatMajorAmount('USD', 199)` 는 `'1.99'` · `5` 는 `'0.05'` · `0` 은 `'0.00'` · `100` 은 `'1.00'` · `('KRW', 1000)` 은 `'1000'` · 음수와 비정수는 throw(경계값 · 단위 변환). `count-by-channel.test.ts`: 환불된 구매도 센다 · `refunded` 건수 · 결제 확인 전 제외. 인수 테스트 TC-global-launch-018 통과 |
| 9 | 환불 줄이 통화를 본다 | `apps/web/server/refund/run-refund.ts` · `apps/web/server/refund/__tests__/format-refund-amount.test.ts` | 새 시험: `formatRefundAmount(1000, 'KRW')` 는 `'1000원'` · `(199, 'USD')` 는 `'US$1.99'`. `formatRefundOutcome` 의 환불 줄이 currency 없는 결과나 KRW 결과에서 이 task 전과 글자까지 같고 USD 결과는 `환불: 전액 US$1.99 취소 요청함`. 기존 `run-refund-output.test.ts`·`run-refund.test.ts` 고침 없이 통과(JSON 줄은 손대지 않는다) |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 6, 8 | integration | `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-018"`. 이관 전 스키마에 국내 행 1건 → 0006 적용 → 엑심베이 2건을 `createPending`+`markSettled` 로 만들고 결제 확인 전 1건과 국내 3건을 더한다. 엑심베이 건수 2 · 둘 다 `{currency:'USD', amount:199, amountMajor:'1.99'}` · 결제 확인 전 제외 · 국내 건수 4(이관 전 행 `legacy` 포함 · 통화 `KRW`) · 칸 넷이 `GLOBAL_LAUNCH_PURCHASE_COLUMNS` 와 일치 | `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-018"` 이 통과한다(엑심베이 2건 USD·199·`'1.99'`, 결제 확인 전 엑심베이 제외, 국내 4건에 이관 전 행 포함, 칸 넷 존재). |
| V2 | 5, 6, 7 | unit | `apps/web/server/purchases/__tests__/{memory,d1,file}-settle.test.ts` 가 각각 `registerSettleCases` 를 돈다. `markSettled` 의 네 실패 이유마다 반환값과 행 불변(`findById` 전후 동일). `markSettleFailed` 가 `paymentConfirmedAt` 불변으로 `settleFailure`·`settleCheckedAt` 만 쓴다. 성공한 `markSettled` 가 `settleFailure` 를 null 로 되돌린다. 시험 이름과 통과 수는 PR 본문에 적는다 | 세 저장소 각각에 대해 `markSettled` 가 결제 키가 다른 행에 `payment_mismatch`, 이미 결제 확인된 행에 `already_settled`, 국내 행에 `wrong_channel`, 없는 id 에 `not_found` 를 내고 행을 바꾸지 않으며, `markSettleFailed` 가 `settled`·`paid_at` 을 바꾸지 않는 단위 테스트가 `apps/web/server/purchases/__tests__/` 에 있고 CIC-0001 의 테스트 명령에서 통과한다(테스트 이름과 통과 수를 PR 본문에 적는다). | <!-- style-exempt: V 원문 인용 -->
| V2 | 5, 6, 7 | static | CIC-0001 의 `corepack pnpm test --exclude '**/acceptance/**'` 가 위 세 파일을 포함해 종료 코드 0. 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/global-launch` 로 돈다 | 세 저장소 각각에 대해 `markSettled` 가 결제 키가 다른 행에 `payment_mismatch`, 이미 결제 확인된 행에 `already_settled`, 국내 행에 `wrong_channel`, 없는 id 에 `not_found` 를 내고 행을 바꾸지 않으며, `markSettleFailed` 가 `settled`·`paid_at` 을 바꾸지 않는 단위 테스트가 `apps/web/server/purchases/__tests__/` 에 있고 CIC-0001 의 테스트 명령에서 통과한다(테스트 이름과 통과 수를 PR 본문에 적는다). | <!-- style-exempt: V 원문 인용 -->
| V3 | 1~9 | static | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/global-launch` 가 CIC-0001 다섯 명령(install · test · typecheck · lint · build)을 순서대로 돌려 모두 0. `git diff origin/epic/global-launch --stat` 에 `purchase-schema.test.ts`·`d1-purchase-store.test.ts`·`file-purchase-store.test.ts` 가 없다 | CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다. 기존 `purchase-schema.test.ts`·`d1-purchase-store.test.ts`·`file-purchase-store.test.ts` 가 고침 없이 통과한다(diff 에 그 파일이 없거나 새 테스트 블록만 더해졌다). |
| V4 | 1~9 | integration | CIC-0002 `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base 에서 통과하던 인수 테스트(open-to-unlock 의 `sqliteD1()` 이관 적용 포함)가 하나도 실패하지 않는다. 비교는 래퍼의 base 대조로 한다 | CIC-0002 명령에서 base 에서 통과하던 테스트가 이 PR 에서 하나도 실패하지 않는다. |
| V4 | 1~9 | widget | 같은 CIC-0002 경로 안의 화면 렌더 인수 테스트(`global-launch` 의 `offer-area`·`report-slot-en` 등 base 에서 통과하던 것)가 저장소 읽기 칸 추가 뒤에도 그대로 통과한다 | CIC-0002 명령에서 base 에서 통과하던 테스트가 이 PR 에서 하나도 실패하지 않는다. |

V2 의 task 문구는 `[static]` 이다. 판정이 판정 순서 · null 빈값이라는 결함 종류라서 실제 반복 확인은 단위 시험이 맡는다. 그래서 `unit` 행을 두고 CIC-0001 통과를 `static` 행으로 따로 적었다.

## 5. 리스크·트레이드오프

- 리스크(배포 순서): select 에 새 칸을 넣으므로 운영 D1 에 0006 을 적용하기 전에 배포하면 모든 구매 읽기가 깨진다. 대응: 이관 적용은 운영 승인 뒤 사람이 한다(ADR-0015 2절 1. 체크리스트는 TASK-11). PR 본문에 배포 전 확인 문장을 적는다.
- 리스크(fan-in): `PurchaseRecord`·`PurchaseStore` 는 공용 타입이다. graphify 는 worktree 에서 hook 이 막아 쓰지 못했다(graphify skip 사유). 대신 qmd lex(`PurchaseRecord amount paymentKey`·`getPurchaseStore`)와 단일 파일 Grep 으로 호출부를 봤고 qmd 가 `report-view.ts`·`open-route.test.ts` 등 호출부를 찾아 검색이 작동함은 확인했다. 새 필수 칸이 컴파일에 걸리는 레코드 리터럴 생성처는 `apps/web` 안에서 4곳(batch 3·4)이다. `report-view.test`·`open-report.test` 는 `store-fixtures.purchaseRecord` 를 쓰므로 영향이 없다. `PurchaseStore` 인터페이스에는 메서드를 더하지 않고 TASK-0a 가 넣은 세 메서드의 몸체만 채운다. `integration_test/acceptance/open-to-unlock` 의 레코드 도우미는 `apps/web` tsconfig 밖이라 컴파일에 걸리지 않는다.
- 리스크(`createPending` 덮어쓰기): 같은 (상품 · 대상)에 다른 채널의 결제 확인 전 행이 있으면 채널이 바뀐다. 국내 결제 시작은 이 메서드가 아니라 기존 `lib/db` 경로라 서로 덮는 일은 없다. 이미 결제 확인된 행이면 던져서 `store_failed` 로 간다. 다른 대상에 같은 `payment_id` 가 있으면 부분 unique 인덱스가 던진다(`newPaymentId` 가 무작위라 실제로는 닿지 않는다).
- 리스크(동시성): D1 은 갱신 한 문장으로 결정하고 이유 판정만 두 번째 읽기에서 한다. 두 문장 사이에 상태가 바뀌어 읽은 행이 쓸 수 있는 상태로 보이면 `markOpened` 처럼 던진다(저장 실패). 파일과 메모리는 판정과 쓰기를 `await` 없이 한 번에 한다.
- 리스크(파일 저장소): 기존 `writeDatabase`(임시 파일에 쓰고 이름 바꾸기)를 그대로 쓴다. 파일 구현의 `createPending` 은 모르는 칸을 보존하고 해당 객체만 바꾼다.
- 트레이드오프: 환불 USD 전체 흐름은 이 task 에 넣지 않고 줄 표시만 고친다. 그 대가로 USD 구매가 실제로 환불되는 시점(결제 시작과 확인 task 가 끝난 뒤)까지 `decideRefund`·`PaymentCanceller` 는 통화를 모른다. 환불 task 가 이어받는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 미실행 신호다. `_N/A_` 로 채우지 않는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 충족 · static 래퍼 green(install·test·typecheck·lint·build) · V4 충족 · 래퍼 전체 테스트에서 base 통과분 실패 0 (재조정: 0006 이 모든 이관 적용 DB 의 칸을 늘려 `consent-record.test.ts` 셋째 시험이 깨져 5번까지 적용한 DB 와 견주게 고침. 계획 영향 파일 밖 scope 이탈) | skip: 공용 심볼 변경 없음(신규 SQL과 시험만) | 안 돌림: 이관 SQL 은 신규 파일이라 되돌리면 칸 시험이 칸 없음으로 당연히 실패. 핵심 건은 batch 2·3 | 테스트: purchase-currency-channel-schema.test.ts ← V1·V4 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0<br>테스트(기존 수정): sqliteD1UpTo.test.ts ← V4 — 견주는 쪽을 sqliteD1UpTo(5) 로 바꿈 · consent-record.test.ts ← V4 — 5번까지 적용한 DB 와 견주게 바꿈<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | 판정 순서 단위 시험 충족 · unit apps/web/server/purchases/__tests__/settle-miss.test.ts · 래퍼 green(V3·V4 이 batch 분 충족) | skip: `explainSettleMiss` 는 신규 export 라 기존 caller 없음 | 래퍼로만 돌릴 수 있어 생략(문서 판별): 채널 검사와 결제 키 검사 순서를 바꾸면 "국내 구매는 결제 키가 달라도 ... wrong_channel" 이 payment_mismatch 로 실패한다. 결제 키 검사를 결제 확인 검사 뒤로 옮기면 "결제 확인된 엑심베이 구매에 다른 결제 키가 오면 ... payment_mismatch" 가 already_settled 로 실패한다 | 테스트: settle-miss.test.ts ← V2 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 7·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 일부 충족 · unit purchase-new-columns.test.ts(D1·파일 옛 행 기본값과 새 값 읽기) · V3 충족 · 기존 d1-purchase-store·file-purchase-store 시험 고침 없이 통과 · V4 충족 · 래퍼 green (scope 이탈: scripts/ops/refund-decision.mjs 의 recordFromRow 사본에 칸 넷을 더하고 .test.mjs 의 purchaseRow 에 칸 넷 추가. TS 저장소와 같은 기록을 내는지 견주는 시험이 깨져서) | skip: 새 칸은 선택 칸으로만 더해 export 시그니처 변경 없음. graphify 는 worktree 에서 hook 이 막음 | 실행함: 파일 저장소의 옛 행 기본값(KRW·domestic)을 빈 문자열로 되돌리자 purchase-new-columns 의 옛 구매 시험이 `currency: ""`·`payChannel: ""` 로 실패(GATE_VERIFY_RESULT=red). 복원 뒤 green. D1 쪽 기본값은 SQL 이관 기본값이라 batch 1 시험이 맡는다 | 테스트: purchase-new-columns.test.ts ← V1·V4 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 4·화면 동작 0<br>테스트(기존 수정): scripts/ops/refund-decision.test.mjs ← V4 — 시험 행에 새 칸 넷을 더함(TS 저장소와 같은 기록 비교 유지)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 충족 · static 래퍼 green(typecheck 포함) · V4 충족 · 래퍼 전체 테스트 실패 0 · 세 시험이 도우미 기본값 보강만으로 통과 | skip: graphify 는 worktree 에서 hook 이 막음. 대신 `PurchaseRecord` 필수화를 typecheck(`tsc --build`)가 전수 검증했고 레코드 리터럴 생성처가 더 걸리지 않아 컴파일 caller 는 계획의 4곳으로 확인 | 해당 없음: 새 판정 없이 타입만 조임. 필수화 후 리터럴이 칸을 빠뜨리면 typecheck 가 막는다 | 테스트(기존 수정): purchase-rules.test.ts · decide-refund.test.ts · run-refund.test.ts ← V3·V4 — 레코드 도우미에 새 칸 기본값 넷만 더함. 새 테스트는 미작성 — 타입 필수화와 시험 도우미 기본값 보강뿐이라 결함 종류 다섯에 해당하는 새 판정이 없다<br>테스트 이름: 제목 0개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 메모리 몫 충족 · unit memory-settle.test.ts(settle-cases 11개: markSettled 네 실패 이유와 행 불변, 성공 시 미확인 표시 지움, markSettleFailed 가 결제 확인 시각 불변, createPending 신규·덮어쓰기·결제 확인된 행 throw) · V3·V4 충족 · 래퍼 green(install·test·typecheck·lint·build) | skip: TASK-0a 스텁 세 메서드의 몸체만 채움, 시그니처 변경 없음. graphify 는 worktree 에서 hook 이 막음 | 안 돌림: 핵심 건은 batch 6(D1 갱신 조건). 메모리는 판정을 explainSettleMiss(batch 2 에서 판별) 에 맡김 | 테스트: settle-cases.ts(memory-settle.test.ts 가 등록) ← V2 — 케이스 11개 / 경계값 0·단위 변환 0·판정 순서 4·null 빈값 3·화면 동작 0 (나머지 4는 쓰기 후 상태 전이)<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V2 D1 몫 충족 · unit d1-settle.test.ts(공유 사례 11개 + 갱신 조건 추가 단언 2개) · V1 일부(D1 쓰기 경로) · V3·V4 충족 · 래퍼 green(install·test·typecheck·lint·build) | skip: TASK-0a 스텁 세 메서드의 몸체만 채움, 시그니처 변경 없음. graphify 는 worktree 에서 hook 이 막음 | 실행함: markSettled 갱신 조건에서 `pay_channel = 'eximbay'` 를 지우자 GATE_VERIFY_RESULT=red(국내 구매 wrong_channel 사례와 d1-settle 의 국내 구매 시험 2건 실패). 판별자 `grep -c "pay_channel = 'eximbay'"` d1-purchase-store.ts: 복원 뒤 2(markSettled·markSettleFailed), 지운 동안 1. 복원 뒤 green | 테스트: d1-settle.test.ts(settle-cases 등록 + 추가 2) ← V2 — 케이스 13개 / 경계값 0·단위 변환 0·판정 순서 6·null 빈값 3·화면 동작 0 (나머지는 쓰기 후 상태 전이)<br>테스트 이름: 제목 13개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 13개 = 케이스 13개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V2 파일 몫 충족(이로써 V2 세 저장소 모두 충족) · unit file-settle.test.ts(공유 사례 11개 + 추가 2개) · V3·V4 충족 · 래퍼 green(install·test·typecheck·lint·build) | skip: TASK-0a 스텁 세 메서드의 몸체만 채움, 시그니처 변경 없음. graphify 는 worktree 에서 hook 이 막음 | 안 돌림: 핵심 건은 batch 6(D1 갱신 조건). 파일은 판정을 explainSettleMiss 에 맡겨 batch 2 에서 판별됨 | 테스트: file-settle.test.ts(settle-cases 등록 + 추가 2) ← V2 — 케이스 13개 / 경계값 0·단위 변환 0·판정 순서 6·null 빈값 4·화면 동작 0 (나머지는 쓰기 후 상태 전이)<br>테스트 이름: 제목 13개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 13개 = 케이스 13개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 본문 충족, 게이트 통과는 not-yet · integration `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-018"` 을 돌렸고 시험 본문 단언(엑심베이 2건·USD·199·'1.99'·결제 확인 전 제외·국내 4건·칸 넷)은 오류 없이 지났다. 실패는 afterEach 의 `isLocaleEnabled('en')` 머리 단언 하나(영어 로케일 켜기는 이 task 밖) · V3·V4 충족 · 래퍼 green | graphify: `formatMajorAmount`·`countConfirmedByChannel` 은 TASK-0a 스텁의 몸체 채움이라 시그니처 변경 없음. worktree 에서 graphify hook 이 막아 skip | 안 돌림: 경계값 시험(0·5·100·199)은 문서 판별. `minor % 100` 대신 `Math.trunc` 만 쓰면 '0.05' 가 '0.5' 로 실패한다 | 테스트: channel.test.ts ← V1 — 케이스 3개 묶음(USD 4값·KRW·잘못된 3값) / 경계값 4·단위 변환 5·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트: count-by-channel.test.ts ← V1 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0 (나머지 3은 집계)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | 환불 줄 통화 분기 충족 · unit format-refund-amount.test.ts · V3·V4 충족 · 기존 run-refund-output.test.ts·run-refund.test.ts 고침 없이 통과 · 래퍼 green(install·test·typecheck·lint·build). JSON 줄·decideRefund·PaymentCanceller 는 손대지 않음 | graphify: `RefundRunResult` 의 refunded 변형은 `currency` 가 이미 선택 칸이라 타입 변경 없음, `runRefund` 가 그 칸을 채울 뿐. `formatRefundAmount` 는 스텁 몸체 채움. worktree 에서 graphify hook 이 막아 skip | 안 돌림: 문서 판별. 환불 줄의 `?? "KRW"` 를 `"USD"` 로 바꾸면 "통화가 없는 환불 결과는 이전과 같은 원 단위 줄" 이 실패 | 테스트: format-refund-amount.test.ts ← V4 — 케이스 5개 / 경계값 0·단위 변환 2·판정 순서 0·null 빈값 1·화면 동작 0 (나머지 2는 통화별 줄 분기)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 구현 순서 근거: 쓰기 몸체는 가장 단순한 메모리 구현으로 공유 사례를 먼저 확정한다(batch 5). 같은 사례를 D1(6)과 파일(7)로 돌려 세 구현이 같은 기대값을 내게 한다. 판정 순서는 `purchase-rules.ts` 한 곳에 둔다(기존 `explainOpenMiss`·`explainClaimMiss` 와 같은 구조이고 `import type` 만 쓴다).
- D1 SQL 초안
  - 읽기: 기존 `PURCHASE_COLUMNS` 에 `currency` · `pay_channel` · `settle_failure` · `settle_checked_at` 을 더한다. `toRecord` 가 `settle_checked_at` 을 `readStoredTime` 으로 읽는다.
  - `createPending`: `insert into purchases (id, product_id, target_id, settled, paid_at, amount, payment_id, currency, pay_channel) values (?1, ?2, ?3, 0, ?4, ?5, ?6, ?7, ?8) on conflict(product_id, target_id) do update set paid_at = excluded.paid_at, amount = excluded.amount, payment_id = excluded.payment_id, currency = excluded.currency, pay_channel = excluded.pay_channel, settle_failure = null, settle_checked_at = null where purchases.settled = 0 returning <읽기 칸 목록>`. 행이 안 나오면 throw.
  - `markSettled`: `update purchases set settled = 1, paid_at = ?1, settle_failure = null where id = ?2 and payment_id = ?3 and settled = 0 and pay_channel = 'eximbay' returning paid_at`. 행이 안 나오면 `findById` 로 다시 읽어 `explainSettleMiss` 를 부르고 null 이면 throw.
  - `markSettleFailed`: `update purchases set settle_failure = ?1, settle_checked_at = ?2 where id = ?3 and payment_id = ?4 and settled = 0 and pay_channel = 'eximbay' returning id`. 같은 방식으로 이유를 판정한다.
  - `countConfirmedByChannel`: `select id, currency, amount, refunded_at from purchases where settled = 1 and pay_channel = ?1 order by julianday(paid_at), id`. `amount` 가 null 이면 0 으로 읽는다(방어).
- `formatMajorAmount` 는 문자열 산술로 낸다. USD 는 `Math.trunc(minor / 100)` 정수부 + `.` + 두 자리로 채운 나머지다. KRW 는 `String(minor)`. 정수가 아니거나 음수면 `RangeError`.
- 파일 저장소 새 칸 이름은 `currency` · `payChannel` · `settleFailure` · `settleCheckedAt`(ISO 문자열)이다. 기존 camelCase 관례(`openedAt` 등)를 따른다.
- 운영 이관 적용 순서와 체크리스트 기록은 TASK-11 이 적는다(task N절). 이 task 는 운영 D1 에 아무것도 적용하지 않는다.
- 검증 명령: 구현 단계 게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/global-launch` 래퍼로만 돌린다. V1 인수 테스트 이름은 `TC-global-launch-018` 이다. V2 단위 시험은 `memory-settle.test.ts`·`d1-settle.test.ts`·`file-settle.test.ts` 이고 통과 수는 PR 본문에 쓴다.
- 착수 지점: d52581e

## 오케스트레이터 기록 (2026-10-29)

에픽에 main 이 합쳐진 뒤(PR #225) 이 가지가 낡아 TC-global-launch-018 이 red 였다. 에픽 head 를 두 번 합쳤다. 처음은 e5369e4(main 합친 뒤), 두 번째는 작업 중 PR #223(TASK-1)이 들어가 움직인 59d2b7e 다.

### 합치기 충돌

- 충돌 다섯 파일(`sqliteD1UpTo.test.ts`·`purchase-store.ts`·`d1-purchase-store.ts`·`file-purchase-store.ts`·`memory-purchase-store.ts`)은 두 쪽 칸과 import 를 모두 남겨 풀었다.
- D1 `PURCHASE_COLUMNS` 와 `PurchaseRow`, 파일 `StoredPurchase` 에 기간 칸 둘(`period_key`·`viewer_result_id`)과 새 칸 넷을 함께 둔다.
- 메모리 저장소의 `createPendingPeriodPurchase` 가 만드는 기간 행은 새 칸 넷을 `KRW`·`domestic`·null·null 로 채운다. 기간 상품은 국내 원화 결제만 받고 D1 이관 기본값·파일 옛 행 읽기와 같은 값이다.

### 원인 셋과 고친 방식

1. 이관 번호 겹침. 운영 D1 에 `0006_fortune_calendar.sql` 이 이미 적용돼 있어 `0006_purchase_currency_channel.sql` 을 `0007_purchase_currency_channel.sql` 로 옮겼다(내용 그대로). `purchase-currency-channel-schema.test.ts` 는 0007 파일을 읽고 `sqliteD1UpTo(6)` 위에 얹어 옛 행이 KRW·domestic 으로 읽히는지 본다. main 의 `purchase-recreate.test.ts` 는 "모두 적용" DB 와 견주던 네 곳을 `sqliteD1UpTo(6)` 으로 바꿨다. 0007 이 칸을 더해 첫 시험이 깨졌다. 0006 을 가리키던 주석 셋도 고쳤다.
2. D1 `createPending` 의 `on conflict(product_id, target_id)`. 0006 이 표 제약을 없애고 부분 유일 색인 `purchases_period_uq` 로 바꿔 `ON CONFLICT clause does not match any PRIMARY KEY or UNIQUE constraint` 로 던졌다(`d1-settle.test.ts` 의 createPending 사례 2건). 기간 행이 쓰는 충돌 대상 앞부분을 `periodConflictTarget()` 으로 꺼내 `PERIOD_CONFLICT_CLAUSE` 와 `createPending` 이 함께 쓴다. `PERIOD_CONFLICT_CLAUSE` 의 글자는 그대로라 이관 파일과 글자를 견주는 시험이 그대로 지난다. luck-deep·match-deep 행은 기간 칸이 null 이라 색인의 `period_key is null` 조건에 걸린다. 그래서 같은 (상품, 대상)은 한 행이고 넣기와 덮어쓰기가 여전히 문장 하나다. update 뒤 insert 두 문장 방식(`lib/db/d1.ts` 의 `recordPurchase`)은 쓰지 않았다. 문장 하나가 동시성 성질을 더 단순하게 지킨다. `d1-settle.test.ts` 에 시험 둘을 더했다. 동시에 온 결제 시작 둘이 행 하나·같은 id 로 모이는지, 같은 대상의 week-deep 기간 행이 있어도 부딪히지 않는지 본다.
3. 필수 칸 넷 때문에 typecheck 11건 실패. ADR-0013 6절대로 필수를 유지하고 시험 픽스처에 기본값(`KRW`·`domestic`·null·null)을 넣었다. 대상은 fortune-calendar 시험 넷(`match-week-view`·`open-period-deep`·`period-deep-view`·`result-year-view`), groups 시험 여섯(`group-actions-leave`·`group-deep-open`·`group-deep-view`·`group-delete-batch`·`group-view`·`kept-view`), seo-geo-aeo 의 결제 시작 스텁 `apps/web/test-support/locale-flows.ts` 하나다. 공통 도우미가 없어 파일마다 넣었다. 인수 시험은 고치지 않았다.

### 확인 결과 (head 857a5bf, 기준 에픽 head 59d2b7e)

- `corepack pnpm install --frozen-lockfile --prefer-offline` 통과, `corepack pnpm typecheck` 종료 코드 0, `corepack pnpm --filter @crossfate/web lint` 오류 0 경고 15.
- `corepack pnpm exec vitest run integration_test/acceptance/global-launch -t "TC-global-launch-018"`: 1 통과(72 건너뜀).
- 전체 vitest(`--exclude '**/node_modules/**'`, 다른 worktree 없는 사본): head 통과 3118 실패 67, 에픽 head 통과 3048 실패 68. apps/web 아래 실패 0.
- 에픽 head 대비 새 실패 1건: `integration_test/acceptance/fortune-calendar/env.test.ts` 「purchases 에 기간 키와 멤버 칸이 마지막 두 칸으로 더해져 있다」. `sqliteD1()`(모두 적용) 구매 표의 마지막 두 칸을 `period_key`·`viewer_result_id` 로 단언하는데 0007 이 `add column` 으로 칸 넷을 뒤에 붙여 `settle_failure`·`settle_checked_at` 이 나온다. 적용된 0006 을 고칠 수 없고 칸 순서를 앞으로 당길 수도 없어 이관 쪽으로는 못 고친다. fortune-calendar 인수 시험(QA 소유)이라 이 task 에서 고치지 않았다. 그 시험이 `sqliteD1UpTo(6)` 과 견주도록 QA 가 고쳐야 한다.
- 에픽 head 대비 새로 통과: TC-global-launch-018, TC-fortune-calendar-073(`group-confirm-dialog.test.tsx`, 이 task 와 관계없어 흔들리는 시험으로 본다).
- (추가) 위 "에픽 head 대비 새 실패 1건"(fortune-calendar `env.test.ts` 마지막 두 칸 단언)은 QA 몫으로 PR #226 이 에픽에 고쳤다. 그 시험은 이제 0006 까지만 적용한 표(`sqliteD1UpTo(6)`)와 견준다. 이 가지는 그 에픽을 합쳤고(머지 커밋 `f2d6d77`) 이 head 에서 `env.test.ts` 20건이 모두 통과한다. 그래서 이 PR 이 에픽 head 대비 새로 실패시키는 시험은 0건이고 V4 는 충족이다.
