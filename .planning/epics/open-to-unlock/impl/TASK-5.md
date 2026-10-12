<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-12
last-reviewed: 2026-10-12
status: active
epic-key: open-to-unlock
task-id: TASK-5
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-5.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-5 환불 스크립트가 문의 접수 시각을 필수로 받아 열람 우선·168시간 경계로 판정하고 처리 중 표시로 열어보기와 가른다

## 판정 요약

- 만드는 것: 스텁 셋(`decide-refund.ts`·`run-refund.ts`·`payment-canceller.ts`)을 채워 환불 판정(입력 오류 → 열람 → 168시간)과 실행(처리 중 표시 → 전액 취소 → 환불 시각·문의 시각 기록)과 출력·종료 코드를 낸다. 같은 규칙의 사본을 `scripts/ops/` 의 .mjs 에 두고 `refund.mjs` 가 `--inquiry-at` 을 필수로 받아 이 흐름으로 돈다. 영향 파일은 20개(신규 8·수정 12)이고 batch 는 13개다. 화면이 없는 운영 스크립트 task 라 UI 명세 표는 없다.
- 지금 판정할 것:
  1. 운영 진입점이 TS `runRefund` 를 부르지 못해 규칙 사본을 .mjs 에 둔다. task·ADR 와 다르게 가는 결정이다. 원문은 ADR-0002 6절 끝 블록(`context/TASK-0a.md` 338~340행)의 "본문은 `runRefund(..., { store: getPurchaseStore(), canceller: getPaymentCanceller(), clock: systemClock })` → `formatRefundOutcome` 출력 → `process.exit(exitCodeOf(...))`" 와 task 2절의 "판정·실행은 `runRefund`, 출력은 `formatRefundOutcome`, 종료 코드는 `exitCodeOf` 를 따른다" 다. 막히는 까닭이 셋이다. (a) `scripts/ops/refund.mjs` 는 `node` 로 바로 도는 .mjs 이고 `refund-adapters.mjs` 머리말도 ".mjs 는 TS 를 import 할 수 없어 따로 썼으니"라고 적는다. (b) TS 쪽은 `@/` 별칭과 확장자 없는 상대 import 를 쓰는데 Node ESM 은 둘 다 풀지 못한다. `node -e` 로 직접 시험하려 했으나 무인 워커 금지 명령이라 막혀 규칙으로만 읽었다. (c) 운영자 터미널에서 `getPurchaseStore()` 는 D1 바인딩을 찾지 못해 파일 구현을 내므로 wrangler 로 부르는 운영 D1 에 닿지 못한다. 그래서 TS 정본(인수 시험이 지킨다)과 같은 규칙을 .mjs 에 사본으로 두고 동치 시험으로 묶는다. 타입 제거 실행에 해석 훅을 더하거나 실행 도구를 의존성으로 더하는 길은 사람 승인이 필요해 고르지 않았다.
  2. `--inquiry-at` 필수를 `--orphan` 이 아닌 경로에만 건다. task 문구와 다르게 가는 결정이다. 원문은 task 2절 "`--inquiry-at` 을 필수로 더하고"다. `scripts/ops/reconcile-report.test.mjs` 92~108행이 `--orphan` 취소 명령 예시(`--inquiry-at` 없음)를 `parseRefundArgs` 에 넣어 `ok: true` 를 요구한다. `--orphan` 은 구매 행이 없어 견줄 결제 확인 시각도 없다. `--orphan` 에 `--inquiry-at` 을 함께 주면 쓰이지 않는 값이라 사용법 오류로 끝낸다.
  3. 종료 코드 대응이다. 원문은 task 2절 "기존 종료 코드 3·4 와 ADR 의 0/1/2 대응은 TASK-0a 대응표대로 한다". 대응표 원문은 TASK-0a PR(#55) 본문 「설계 사본 4절 대응표」의 "환불 스크립트 진입점·인자·종료 코드" 행이다(오케스트레이터가 `gh pr list --json body` 로 읽음). "`scripts/ops/refund.mjs`. 기존 위치 인자(결제 아이디)를 유지하고 --inquiry-at 만 필수로 더함. 종료 코드 0 환불, 2 거절, 1 입력 오류·취소 실패·저장 실패로 바꾸고 기존 3·4 는 없앰". 그래서 환불 스크립트는 0·1·2 만 낸다. 0 은 환불 성공과 dry-run 계획이다. 1 은 사용법·입력 오류(문의 시각의 꼴·범위, 결제 확인 전, 이미 환불, 없는 결제, 처리 중 표시가 이미 있음, 마이그레이션 0005 를 아직 적용하지 않음)와 조회 실패·취소 실패·취소 뒤 기록 실패·포트원이 취소를 접수만 한 상태다. 2 는 판정 거절이다(열람함·기간 지남과 기존 거절). `--orphan` 경로도 같은 대응을 따른다(성공 0·거절 2 는 그대로, 실패만 3·4 에서 1). `refund-rules.mjs` 의 `EXIT` 상수 값은 `reconcile-payments.mjs` 가 함께 쓰므로 바꾸지 않고 환불 스크립트가 3·4 를 고르지 않게만 한다. TS `exitCodeOf` 는 인수 시험대로 0·1·2 뿐이다. 이미 환불된 결제와 어디에도 없는 결제는 기존 2 에서 1 로 바뀐다. 위치 인자 결제 아이디는 그대로 두고 `--purchase` 는 만들지 않는다. batch 11·12·13 메모에 남은 "3"·"4" 는 모두 1 로 읽는다.
  4. ADR 이 비워 둔 실패·재진입 상태의 기본값을 정했다(1절 A5~A9, A11). 판정 순서는 구매 없음 → 결제 확인 전 → 이미 환불 → 문의가 결제 확인 앞 → 시계 뒤 → 열람함 → 기간이다. 선점·읽기가 던지면 취소 요청 전이라 그대로 던진다. 취소가 실패하면 처리 중 표시를 풀고 취소 뒤 기록이 실패하면 표시를 남긴다. 포트원이 취소를 접수만 했을 때는 .mjs 가 기존 처리(기록 안 함·부분 완료 4)를 지키고 처리 중 표시를 유지한다. 처리 중 표시가 이미 있는 구매를 다시 돌리면 `claim_in_progress` 로 끝난다.
- 남은 위험:
  - 사본이 TS 정본과 어긋날 수 있다. 동치 시험은 판정·시각 읽기·출력 줄·SQL 조건만 묶고 실행 흐름은 어댑터 모양이 달라 각자 시험한다(5절 R1).
  - 새 SQL 과 wrangler 호출은 시험 대역 SQLite 와 주입한 `exec` 로만 본다. 실제 운영 D1·포트원 호출은 하지 않는다. `--remote --execute` 는 사람 몫이고 운영 D1 에 0005 를 적용하기 전에는 쓸 수 없다. 스크립트가 새 칸이 없는 행을 읽으면 입력 오류로 멈춘다(5절 R2·R3).
  - 취소 요청이 네트워크 오류로 끝나 취소 여부를 모르는 채 처리 중 표시를 푼다(ADR 그대로). 나중에 취소 웹훅이 환불 시각만 쓰면 열람 뒤 환불이 생길 수 있다(5절 R4).
  - TS `getPaymentCanceller` 는 운영 경로에서 부르는 곳이 없다. 시험으로만 닿는다.
  - V1~V4 의 인수 명령은 이 task 밖 TC 의 실패도 함께 낸다(예: `refund-after-open.test.ts` 의 TC-open-to-unlock-033). 판정 대상은 TC-open-to-unlock-018·019·020·021·022·023·035·036·037·038·043 열한 개다.
  - 테스트 계획 N절 9 대로 CLI 인자 해석은 인수 TC 가 보지 않는다. 비인수 .mjs 시험(V5)이 유일한 방어다.
  - `verify_gate_mapping.py` 결과는 4절 끝에 적었다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 운영자 터미널 진입점이 TS `runRefund` 를 부르지 못해 .mjs 사본을 둔다 | 사람(설계 승인. ADR-0002 6절 진입점 블록) | 사본 방식을 받아들이거나, 해석 훅·실행 도구로 TS 를 직접 부르는 방식을 승인한다. 후자로 가면 batch 6~12 가 달라진다 |
| `--orphan` 에는 `--inquiry-at` 을 받지 않는다 | 사람(PO) | task 2절 "필수"를 비 orphan 한정으로 읽는 것을 받아들이거나, `reconcile-report.mjs` 의 명령 예시와 그 시험까지 함께 고치는 쪽으로 정한다 |

## 1. 가정·전제

- A1: UI 도 결함 수정도 아니다. 새 화면이 없어 컨테이너 대안 비교와 근본 원인 표는 해당 없다. 스텁이 정한 심볼 이름·인자·반환 꼴(ADR-0002 6절)은 바꾸지 않는다. TS 쪽에 덧붙이는 export 는 없다.
- A2: 인수 시험이 `purchase-store` 모듈을 `getPurchaseStore` 하나만 든 객체로 통째로 바꾼다(`refund-run.test.ts` 30행, `support/store-holder.ts`). 그래서 TS 환불 모듈은 그 모듈에서 `import type` 만 한다. 런타임 import 는 `@/server/time`(`parseIsoWithOffset`·`IsoOffsetError`·`formatKst`)과 `./decide-refund`(`RefundInputError`·`decideRefund`)뿐이다. `payment-canceller` 는 타입만 가져온다. TASK-1 문서 A3 과 같은 까닭이다.
- A3: 판정 요약 1 의 사본 방식이다. 사본은 `scripts/ops/refund-decision.mjs`(시각 읽기·행 변환·판정·선점 실패 사유)와 `refund-output.mjs`(출력 줄)다. 시험이 TS 정본을 vitest 로 불러 같은 입력에 같은 결과가 나오는지 견준다. `refund-run.test.mjs` 가 이미 `../../apps/web/lib/payment/verify` 를 이렇게 불러 쓴다. 실행 흐름은 쓰는 도구가 달라(TS 는 `PurchaseStore`, .mjs 는 wrangler SQL) 동치 시험 대상이 아니다.
- A4: 위치 인자 결제 아이디를 그대로 둔다. 구매 행은 기존대로 `payment_id` 로 찾고 새 SQL 도 `payment_id` 로 건다. 검증은 `PAYMENT_ID_PATTERN` 을 쓴다. ADR 의 `--purchase <id>` 는 만들지 않는다. TS 쪽은 ADR 대로 구매 `id` 를 쓴다.
- A5: TS 판정 순서다. `runRefund` 는 구매를 읽어 없으면 `not_found`. `decideRefund` 는 결제 확인 전이면 `not_confirmed`, 이미 환불이면 `already_refunded`, 문의가 결제 확인보다 앞서면 `inquiry_before_confirmation`(같은 시각은 통과), 열람 시각이 있으면 `opened` 거절, 기간 안이면 환불, 밖이면 `window_expired` 거절이다. 입력 오류는 모두 거절보다 앞선다. 문의가 시계보다 뒤인지는 `decideRefund` 가 시계를 받지 않으므로(TC-open-to-unlock-035) `runRefund` 가 `decideRefund` 뒤에 본다. 같은 시각은 통과(`>` 만 오류)다.
- A6: 구매 읽기나 `claimRefund` 가 던지면 취소 요청 전이다. `runRefund` 는 그대로 던지고 진입점이 잡아 종료 코드로 끝낸다. `RefundRunResult.error.code` 에 맞는 값이 없고 `record_failed` 는 "취소 요청 성공"을 뜻해 잘못 알리게 된다.
- A7: 취소 요청이 던지거나 `ok: false` 면 처리 중 표시를 풀고 `cancel_failed` 다. 풀다 실패하면 같은 코드의 message 에 "처리 중 표시를 풀지 못했다"와 구매 id 를 더한다. 취소 뒤 `completeRefund` 가 던지면 `record_failed` 이고 처리 중 표시는 남긴다(구매자가 열 수 없고 운영자가 구매 id 로 고친다. ADR-0002 3절 리스크 표 첫 행).
- A8: `runRefund` 인자에 취소 사유가 없다(ADR 시그니처). TS 는 상수 문장 하나를 쓴다. .mjs 는 기존 `--reason` 을 그대로 쓴다. 금액은 TS 가 구매 기록 `amount`, .mjs 가 기존대로 포트원 조회 `amount.total` 이다.
- A9: 포트원 취소 응답이 `REQUESTED`(접수만)일 때다. TS 포트는 성공·실패 이분이라 `SUCCEEDED`·`REQUESTED` 를 `ok: true` 로 본다(ADR 출력이 "취소 요청함"). .mjs 는 기존 세 갈래를 지킨다. 접수만이면 기록하지 않고 처리 중 표시를 남기고 종료 코드 4 다. 어느 쪽도 처리 중 표시나 환불 시각이 남아 열람 뒤 환불이 생기지 않는다.
- A10: 시각을 쓰는 방식이다. TS 는 `clock.now()` 를 쓰는 때마다 부른다. .mjs 는 기존처럼 `main` 이 잡은 `now` 하나를 선점·마무리·시계 비교에 쓴다.
- A11: .mjs 는 읽은 행에 `opened_at`·`refund_claimed_at`·`refund_inquiry_at` 키가 없으면(0005 를 아직 적용하지 않은 D1) 쓰기 전에 입력 오류로 멈추고 이관을 먼저 적용하라고 알린다. task 3절이 "0005 적용 전에는 `--remote` 로 쓸 수 없다"고 적은 것을 스크립트가 막게 한 것이다.
- A12: 게이트 칸은 이 프로젝트 관례(TASK-1 문서 A10)를 따른다. 모킹 0개인 순수 함수 표만 `unit`, 메모리 저장소·주입한 대역·시험 SQLite 를 쓰는 Node 시험은 `integration`, 래퍼는 `static` 이다.
- A13: 검증 명령은 셋뿐이다. 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base 53729d8`(각 batch 끝과 V6), 인수 명령 `corepack pnpm test test/acceptance integration_test/acceptance`(V1~V4. 맨 그대로), 좁힌 확인 `corepack pnpm exec vitest run <경로>` 다. 테스트 러너·`tsc`·`eslint` 를 직접 부르지 않고 서브셸·파이프·리다이렉트로 감싸지 않는다.
- A14: 새 TS 시험은 `apps/web/server/refund/__tests__/`(처음 만드는 폴더), .mjs 시험은 대상 옆에 둔다(`docs/conventions.md` 2·5절). 인수 시험과 `support/` 는 TASK-0b 산출이라 고치지 않는다. TS 시험은 인수 `support/` 를 가져오지 않고 작은 대역을 파일 안에 둔다.

## 2. 영향 파일

3단계에서 Read 로 확인한 경로다. 수정 대상 열두 개는 모두 실재한다. 신규 파일의 상위 폴더 `apps/web/server/refund/` 와 `scripts/ops/` 는 실재하고 `apps/web/server/refund/__tests__/` 는 처음 만든다. 이 저장소의 qmd 인덱스는 메인 체크아웃 기준이고 `.mjs` 심볼 검색(`parseRefundArgs`·`judgeRefund`·`refund-run.mjs`)이 0건이어서 Glob·Read·단일 파일 Grep 으로 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/refund/decide-refund.ts` | 수정 | `decideRefund` 몸체. 스텁 문단과 `eslint-disable` 제거. `REFUND_WINDOW_MS`·`RefundInputError` 는 그대로 | read |
| `apps/web/server/refund/__tests__/decide-refund.test.ts` | 신규 | 판정 순서·168시간 경계·열람 우선 표 | read |
| `apps/web/server/refund/run-refund.ts` | 수정 | `parseInquiryAt`·`formatRefundOutcome`·`exitCodeOf`·`runRefund` 몸체. `formatKst` 다시 내보내기는 유지 | read |
| `apps/web/server/refund/__tests__/run-refund-output.test.ts` | 신규 | 문의 시각 읽기·출력 줄·종료 코드 | read |
| `apps/web/server/refund/__tests__/run-refund.test.ts` | 신규 | 인수 시험이 안 보는 실패·재진입 경로 | read |
| `apps/web/server/refund/payment-canceller.ts` | 수정 | `getPaymentCanceller` 를 포트원 취소 호출에 붙임 | read, qmd |
| `apps/web/server/refund/__tests__/payment-canceller.test.ts` | 신규 | 취소 응답 상태·HTTP 오류·비밀 누락을 `ok` 로 바꾸는 규칙 | read |
| `scripts/ops/refund-decision.mjs` | 신규 | 시각 읽기·행 변환·판정·선점 실패 사유의 .mjs 사본 | read |
| `scripts/ops/refund-decision.test.mjs` | 신규 | TS 정본과 같은 결과인지 견주는 동치 시험 | read |
| `scripts/ops/refund-output.mjs` | 신규 | 결과 출력 줄과 끝 JSON 한 줄의 .mjs 사본 | read |
| `scripts/ops/refund-output.test.mjs` | 신규 | TS `formatRefundOutcome` 과 같은 줄인지 견주는 동치 시험 | read |
| `scripts/ops/refund-adapters.mjs` | 수정 | 선점·마무리·해제 SQL 과 wrangler 어댑터 메서드를 더함(기존 export 는 그대로) | read |
| `scripts/ops/refund-adapters.test.mjs` | 수정 | 새 SQL 문자열·검증·TS D1 구현과의 동치·어댑터 호출 인자 | read |
| `scripts/ops/refund-rules.mjs` | 수정 | `--inquiry-at` 인자 읽기와 `--orphan` 규칙 | read |
| `scripts/ops/refund-rules.test.mjs` | 수정 | 기대값 한 건 수정과 새 인자 시험 | read |
| `scripts/ops/refund-run.mjs` | 수정 | 연결 결제 흐름을 판정 → 선점 → 취소 → 마무리로 바꿈 | read |
| `scripts/ops/refund-run.test.mjs` | 수정 | 기대값 수정과 새 흐름 시험 | read |
| `scripts/ops/refund.mjs` | 수정 | 머리말(사용법·운영 절차·종료 코드)과 `main` 의 대역 주입 | read |
| `scripts/ops/refund.test.mjs` | 수정 | `--inquiry-at` 없는 `main` 이 호출 0회로 사용법 오류 | read |
| `docs/architecture.md` | 수정 | 4.5 환불 운영 소절에 문의 접수 시각 필수와 판정 순서를 맞춤 | qmd, read |

**손대지 말 것**:
- `scripts/ops/reconcile-*.mjs` 와 그 시험. `refund-adapters.mjs` 의 `parseWranglerResults`·`PORTONE_BASE`·`createWranglerD1().query` 와 `refund-rules.mjs` 의 `EXIT` 값·`PAYMENT_ID_PATTERN` 을 쓴다. 기존 export 의 동작과 값은 바꾸지 않고 더하기만 한다.
- `refund-adapters.mjs` 의 `markRefundedSql`·`markRefunded`. 이미 취소된 결제의 직접 실행 SQL 안내가 쓴다.
- 취소 웹훅의 `markPurchaseRefunded`(`apps/web/lib/db/d1.ts`·`file.ts`, `apps/web/lib/payment/webhookOutcome.ts`)와 재잠금 판정 `apps/web/lib/purchase.ts`.
- `apps/web/server/purchases/*`·`apps/web/server/time.ts`(TASK-1 산출). 부르기만 한다. 결함을 보면 고치지 말고 보고한다.
- 인수 시험 `integration_test/acceptance/**`·`test/acceptance/**`(TASK-0b 산출).

## 3. Commit 로드맵

크기 어림은 `생산 줄 / 시험 줄` 이다. 시험을 받는 batch 는 그 판정을 바꾼 batch 이고 시험 파일이 같은 batch 의 포함 파일에 든다. 각 batch 끝에서 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base 53729d8` 이 `GATE_VERIFY_RESULT=green` 이어야 한다. 새 시험은 모두 `*.test.ts`·`*.test.mjs` 라 래퍼의 단위 테스트 단계가 돈다. 래퍼는 acceptance 를 뺀다. 인수 명령은 batch 3 끝과 batch 13 끝에서만 따로 돈다. 한 batch 의 생산 줄과 시험 줄을 합쳐 200줄 안팎으로 잡았다. 커밋 본문 끝에 `Refs: TASK-open-to-unlock-5` 줄을 넣는다.

순서는 TS 정본(batch 1~5)을 먼저 채워 V1~V4 를 닫고 .mjs 사본(batch 6~13)을 뒤에 둔다. 인수 시험이 batch 3 에서 닫히므로 .mjs 쪽이 늦어져도 V1~V4 는 영향을 받지 않는다. batch 9 가 batch 7 의 선점 실패 사유를, batch 10 이 batch 6 의 시각 읽기를, batch 11 이 batch 6·7·8·10 을, batch 12 가 batch 9 를 가져다 쓰므로 순서를 바꾸지 않는다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 환불 판정 (45 / 110) | `apps/web/server/refund/decide-refund.ts`, `apps/web/server/refund/__tests__/decide-refund.test.ts` | `decide-refund.test.ts`(V1·V2. 판정 순서 표. 열람 우선. 168시간 경계). 게이트 래퍼 green |
| 2 | 문의 시각 읽기와 결과 출력·종료 코드 (85 / 100) | `apps/web/server/refund/run-refund.ts`, `apps/web/server/refund/__tests__/run-refund-output.test.ts` | `run-refund-output.test.ts`(V3·V4. `parseInquiryAt` 오프셋 없음. 출력 줄과 끝 JSON. 종료 코드 표). 게이트 래퍼 green |
| 3 | 환불 실행 흐름 (95 / 100) | `apps/web/server/refund/run-refund.ts`, `apps/web/server/refund/__tests__/run-refund.test.ts` | `run-refund.test.ts`(V4. 읽기·선점이 던지면 취소 0회. 처리 중 표시가 이미 있음. 문의 시각과 시계가 같음). 게이트 래퍼 green. 인수 명령에서 TC-open-to-unlock-018·019·020·021·022·023·035·036·037·038·043 통과 |
| 4 | 취소 뒤 기록 실패 알림 (20 / 60) | `apps/web/server/refund/run-refund.ts`, `apps/web/server/refund/__tests__/run-refund.test.ts` | `run-refund.test.ts`(V2. `completeRefund` 실패는 `record_failed`·구매 id 출력·처리 중 표시 유지. 표시 해제 실패 메시지). 게이트 래퍼 green. 인수 명령에서 batch 3 통과 목록이 그대로인지 확인 |
| 5 | 결제 취소 포트 (55 / 90) | `apps/web/server/refund/payment-canceller.ts`, `apps/web/server/refund/__tests__/payment-canceller.test.ts` | `payment-canceller.test.ts`(V2. 응답 상태 표. HTTP 오류. 비밀 누락이면 fetch 0회). 게이트 래퍼 green |
| 6 | 스크립트용 시각 읽기·판정 사본 (95 / 90) | `scripts/ops/refund-decision.mjs`, `scripts/ops/refund-decision.test.mjs` | `corepack pnpm exec vitest run scripts/ops/refund-decision.test.mjs`(V5. 시각 읽기 표와 판정 순서·경계가 TS 정본과 같은 결과). 게이트 래퍼 green |
| 7 | 스크립트용 D1 행 변환과 선점 실패 사유 (35 / 70) | `scripts/ops/refund-decision.mjs`, `scripts/ops/refund-decision.test.mjs` | `corepack pnpm exec vitest run scripts/ops/refund-decision.test.mjs`(V5. 행 변환 null 빈값. 선점 실패 사유 판정 순서가 TS 정본과 같은 결과). 게이트 래퍼 green |
| 8 | 스크립트용 결과 출력 사본 (70 / 90) | `scripts/ops/refund-output.mjs`, `scripts/ops/refund-output.test.mjs` | `corepack pnpm exec vitest run scripts/ops/refund-output.test.mjs`(V5. TS 출력과 같은 줄). 게이트 래퍼 green |
| 9 | 처리 중 표시 SQL 과 wrangler 어댑터 (80 / 130) | `scripts/ops/refund-adapters.mjs`, `scripts/ops/refund-adapters.test.mjs` | `corepack pnpm exec vitest run scripts/ops/refund-adapters.test.mjs`(V5. SQL 조건·주입 방어·TS D1 구현과 같은 행 상태). 게이트 래퍼 green |
| 10 | `--inquiry-at` 인자 (30 / 70) | `scripts/ops/refund-rules.mjs`, `scripts/ops/refund-rules.test.mjs` | `corepack pnpm exec vitest run scripts/ops/refund-rules.test.mjs scripts/ops/reconcile-report.test.mjs`(V5. 필수·꼴·orphan 규칙. 명령 예시가 계속 통과). 게이트 래퍼 green |
| 11 | 실행 흐름 1: 판정과 dry-run (70 / 90) | `scripts/ops/refund-run.mjs`, `scripts/ops/refund-run.test.mjs` | `corepack pnpm exec vitest run scripts/ops/refund-run.test.mjs`(V5. dry-run 쓰기 0. 열람함·기간 지남 거절. 입력 오류. orphan 그대로). 게이트 래퍼 green |
| 12 | 실행 흐름 2: 선점·취소·마무리 (55 / 75) | `scripts/ops/refund-run.mjs`, `scripts/ops/refund-run.test.mjs` | `corepack pnpm exec vitest run scripts/ops/refund-run.test.mjs`(V5. 호출 순서. 선점 경합. 취소 실패·접수만·기록 실패 경로. orphan 그대로). 게이트 래퍼 green |
| 13 | 진입점·머리말·문서 (60 / 40) | `scripts/ops/refund.mjs`, `scripts/ops/refund.test.mjs`, `docs/architecture.md` | `corepack pnpm exec vitest run scripts/ops/refund.test.mjs`(V5. `--inquiry-at` 없는 `main` 이 호출 0회). 게이트 래퍼 green. 인수 명령에서 열한 TC 통과 유지 |

커밋 제목 초안은 아래와 같다. 저장소 git log 문체(접두 + 한국어 한 문장, "~함")를 따른다.

1. `feat: 환불 판정이 입력 오류·열람·168시간 기간 순서로 환불과 거절을 가름`
2. `feat: 문의 접수 시각을 오프셋 있는 값만 읽고 환불 결과를 사유·근거 시각 줄과 종료 코드로 냄`
3. `feat: 환불 실행이 처리 중 표시를 잡은 뒤 전액 취소를 요청하고 환불 시각과 문의 시각을 남김`
4. `feat: 취소 요청 뒤 기록에 실패하면 구매 id 와 함께 기록 실패로 알리고 처리 중 표시를 남김`
5. `feat: 결제 취소 포트가 포트원 취소 요청을 보내고 응답을 성공과 실패로 가름`
6. `feat: 환불 스크립트용 시각 읽기와 판정 사본을 더하고 TS 판정과 같은 결과를 시험으로 묶음`
7. `feat: 환불 스크립트용 D1 행 변환과 선점 실패 사유 사본을 더함`
8. `feat: 환불 스크립트용 결과 출력 사본을 더하고 TS 출력과 같은 줄을 시험으로 묶음`
9. `feat: 환불 스크립트가 처리 중 표시를 잡고 푸는 SQL 과 wrangler 어댑터를 더함`
10. `feat: 환불 스크립트가 --inquiry-at 을 필수로 읽고 --orphan 에는 받지 않음`
11. `feat: 환불 스크립트가 문의 시각으로 열람함·기간 지남을 거절하고 dry-run 에서는 아무것도 쓰지 않음`
12. `feat: 환불 스크립트 실행이 처리 중 표시를 잡은 뒤 취소하고 환불 시각과 문의 시각을 남김`
13. `feat: 환불 스크립트 머리말과 운영 문서에 문의 접수 시각 단계를 더함`

### batch별 구현 메모

- batch 1: 머리 주석의 "지금은 스텁이다" 문단과 `eslint-disable` 줄을 지운다. `formatKst` 를 `@/server/time` 에서 런타임으로 가져온다. 오류 메시지가 문의 시각과 결제 확인 시각을 `formatKst` 로 다시 보이게 하려는 것이다(ADR-0002 3절 리스크 표 둘째 행). `decideRefund` 는 A5 의 순서로 간다. 환불이면 `{ kind: 'refund', amount: purchase.amount, inquiryAt }`. 기간 밖이면 `{ kind: 'reject', reason: 'window_expired', paymentConfirmedAt, windowEndsAt: 결제 확인 + REFUND_WINDOW_MS, inquiryAt }`. 열람이면 `{ kind: 'reject', reason: 'opened', openedAt }` 이고 문의 시각과 견주지 않는다. 인자를 바꾸지 않고 쓰기가 없다. 처리 중 표시(`refundClaimedAt`)는 보지 않는다(선점이 막는다). 시험은 모킹 0개이고 시나리오는 넷이다. (1) 입력 오류 표(`it.each`): 결제 확인 전, 결제 확인 전+환불됨(`not_confirmed` 가 먼저), 환불됨, 환불됨+문의가 결제 확인 앞(`already_refunded` 가 먼저), 문의가 결제 확인 1밀리초 앞(`inquiry_before_confirmation`)과 같은 시각(통과). (2) 열람 시각이 있으면 기간 안이든 밖이든 문의가 열람 앞이든 뒤든 `opened` 거절이다. (3) 정각 168시간은 `refund`, 1밀리초 넘으면 `window_expired` 이고 세 시각 칸이 맞다. (4) 환불 금액이 구매 `amount` 그대로이고 처리 중 표시가 있어도 판정은 `refund` 다.
- batch 2: `run-refund.ts` 의 순수 함수 셋을 채운다. 스텁 `runRefund` 와 `eslint-disable` 는 batch 3 까지 둔다. `parseInquiryAt` 은 `parseIsoWithOffset` 을 부르고 `IsoOffsetError` 만 `RefundInputError('inquiry_without_offset', ...)` 로 바꾼다. message 에 받은 값을 싣는다. 다른 오류는 그대로 던진다. `formatRefundOutcome` 줄 꼴은 ADR-0002 2절 출력과 TC-open-to-unlock-023 이 정한다. 환불은 `환불: 전액 <amount>원 취소 요청함`·`환불 시각: …`·`문의 접수 시각: …`, 열람 거절은 `거절: 열람함`·`열람 시각: …`, 기간 거절은 `거절: 기간 지남`·`결제 확인 시각: …`·`168시간 경계 시각: …`·`문의 접수 시각: …` 다. 오류는 `오류: <message>` 한 줄이다. 모든 출력의 마지막 줄은 `JSON.stringify` 한 줄이다. 칸은 `outcome`·`purchaseId` 와 결과별 칸이고 시각은 전부 `formatKst` 문자열이다. 사람이 읽는 줄의 시각이 JSON 에도 그대로 들어 있어야 인수 시험의 `expectJsonCarries` 가 통과한다. `exitCodeOf` 는 환불 0·거절 2·오류 1(모든 `code`)이다. 시험은 `process.env.TZ = 'UTC'` 를 두고 시나리오 넷이다. (1) `parseInquiryAt` 오프셋 없음·존재하지 않는 날짜(`2026-02-30T10:00:00+09:00`)는 `inquiry_without_offset`, 오프셋 있는 값은 같은 순간의 `Date`. (2) 결과 여섯 변형(환불·열람 거절·기간 거절·입력 오류·`cancel_failed`·`record_failed`)의 마지막 줄이 JSON 이고 `outcome` 이 맞다. (3) 사람이 읽는 줄의 시각이 모두 JSON 에 있다. (4) `exitCodeOf` 가 오류 코드 아홉 개 모두 1 이다.
- batch 3: 스텁 문단과 `eslint-disable` 를 지운다. 가져오는 것은 A2 의 둘이다. `runRefund` 는 A5·A6·A7 의 순서로 간다. (1) `store.findById` → 없으면 `error`/`not_found`. (2) `decideRefund` 를 `try` 로 불러 `RefundInputError` 는 `error` 결과로 바꾸고 다른 오류는 던진다. (3) `inquiryAt > clock.now()` 면 `error`/`inquiry_in_future`(message 에 문의 시각과 지금을 `formatKst` 로 싣는다). (4) 판정이 거절이면 쓰기 없이 `rejected`. (5) 환불이면 `claimRefund(id, clock.now())`. `claimed` 가 아니면 `opened` 는 `findById` 를 다시 읽어 그 `openedAt` 으로 `rejected`(`opened`), `already_refunded` 와 `claim_in_progress` 는 같은 이름의 `error`. (6) `canceller.cancel({ paymentKey, amount, reason })` 를 한 번 부른다. 이유 문장은 상수 하나다. 던지거나 `ok: false` 면 `releaseRefundClaim` 으로 표시를 풀고 `cancel_failed`. (7) 성공하면 `completeRefund(id, clock.now(), inquiryAt)` 뒤 `refunded` 를 돌린다. 이 batch 에서는 `completeRefund` 에 `try` 를 두지 않는다(batch 4). 거절 경로는 어떤 쓰기도 부르지 않는다. 문의 접수 시각은 환불했을 때만 `completeRefund` 로 남는다(task N절 첫째 줄). 시험은 메모리 저장소와 파일 안의 작은 대역을 쓰고 시나리오는 넷이다. (1) `failNext('findById')`·`failNext('claimRefund')` 이면 `runRefund` 가 reject 하고 `cancel` 0회, 표시 없음. (2) `refundClaimedPurchase` 같은 처리 중 구매는 `error`/`claim_in_progress`, `cancel` 0회, 표시 그대로. (3) `cancel` 이 reject 하면 `cancel_failed` 이고 표시가 풀린다. (4) 문의 시각이 시계와 같으면 환불이고 1밀리초 뒤면 `inquiry_in_future` 다.
- batch 4: 같은 두 파일에 이어 더한다. `completeRefund` 를 `try` 로 감싸 던지면 `error`/`record_failed` 를 돌린다. message 는 `구매 <id>: 취소 요청 성공, 기록 실패 (<원인 한 줄>)` 로 시작한다. 처리 중 표시는 풀지 않는다. 표시 해제(`releaseRefundClaim`)가 던지면 `cancel_failed` message 에 "처리 중 표시를 풀지 못했다"와 구매 id 를 더한다. 시험은 둘이다. (1) `failNext('completeRefund')` 이면 `record_failed`·종료 코드 1이고 `cancel` 1회, 저장소는 `refundClaimedAt` 있음·`refundedAt` 과 `refundInquiryAt` 비어 있음이며 출력에 구매 id 와 "취소 요청 성공, 기록 실패"와 JSON `code` 가 있다. (2) 취소 실패에 `failNext('releaseRefundClaim')` 가 겹치면 `cancel_failed` 이고 message 에 구매 id 와 해제 실패가 있다.
- batch 5: `getPaymentCanceller()` 가 `cancel` 하나를 가진 객체를 돌려준다. 비밀 `PORTONE_API_SECRET` 은 `cancel` 을 부를 때마다 `process.env` 에서 읽는다. 비어 있으면 fetch 를 부르지 않고 `{ ok: false, message }` 다(message 에 변수 이름만 싣는다). 요청은 `fetch('https://api.portone.io/payments/<encodeURIComponent(paymentKey)>/cancel', { method: 'POST', headers: { Authorization: 'PortOne <비밀>', 'Content-Type': 'application/json' }, body: JSON.stringify({ reason, requester: 'ADMIN', currentCancellableAmount: amount }), signal: AbortSignal.timeout(30000) })` 다. `refund-adapters.mjs` 의 `cancelPayment` 와 같은 꼴이라 두 파일 머리에 "한쪽을 고치면 다른 쪽도 본다"를 적는다. 네트워크 오류는 `{ ok: false, message: '네트워크 오류' }`, HTTP 오류는 `HTTP <상태>`, 본문을 못 읽으면 "응답 본문을 읽을 수 없다". `cancellation.status` 가 `SUCCEEDED`·`REQUESTED` 면 `{ ok: true }`, `FAILED` 와 그 밖은 `{ ok: false }` 다. 메시지에 비밀을 싣지 않는다. 시험은 `vi.stubEnv`·`vi.stubGlobal('fetch', ...)` 한 협력자만 쓰고 시나리오는 셋이다. (1) 응답 상태 표(`SUCCEEDED`·`REQUESTED` 는 ok, `FAILED`·상태 없음은 실패). (2) 요청 주소·헤더·본문 칸. HTTP 500·네트워크 reject 는 실패이고 message 에 비밀이 없다. (3) 비밀이 비면 fetch 0회.
- batch 6: `refund-decision.mjs` 는 의존성이 없는 순수 모듈이다. `REFUND_WINDOW_MS`, `RefundInputError`(`code` 칸), `IsoOffsetError`, `parseIsoWithOffset`, `formatKst` 는 `apps/web/server/time.ts` 와 `decide-refund.ts` 를 줄 단위로 옮기고 `decideRefund(record, inquiryAt)` 는 TS 와 같은 순서(A5)로 쓴다. 머리 주석에 "TS 정본은 apps/web/server/refund/decide-refund.ts, 한쪽을 고치면 다른 쪽도 본다"를 적는다. 시험은 TS 정본 `decideRefund`·`parseIsoWithOffset`·`formatKst`(`../../apps/web/server/...` 상대 경로로 부른다)와 같은 입력 표로 결과를 견준다. 시나리오는 둘이다. (1) `decideRefund` 표(batch 1 의 입력 오류 순서·열람 우선·정각/1밀리초 경계)에서 두 구현의 결과와 던진 `code` 와 message 가 같다. (2) 시각 읽기 표(오프셋 없음·달력에 없는 날·24시·밀리초 3자리·`Z`·`+09:00`)가 같다.
- batch 7: 같은 두 파일에 이어 더한다. `recordFromRow(row)` 는 D1 행(snake_case)을 `PurchaseRecord` 꼴로 바꾼다(`settled === 1` 일 때만 `paid_at` 을 결제 확인 시각으로 읽고 비었거나 없는 칸은 null). `explainClaimMiss(record)` 는 `purchase-rules.ts` 의 같은 이름과 같은 순서다. `hasOpenStepColumns(row)` 는 새 칸 세 키가 모두 있는지 본다(A11). 시험은 TS 정본 `explainClaimMiss`(`../../apps/web/server/purchases/purchase-rules`)와 견주는 둘이다. (1) `explainClaimMiss` 가 구매 없음·결제 확인 전·환불됨·열람·처리 중·선점 가능 여섯 입력에서 같다. (2) `recordFromRow` 가 `settled = 0` 이면 결제 확인 시각 null, `+09:00` 꼴 `paid_at` 을 같은 순간으로 읽고 새 칸 키가 없으면 `hasOpenStepColumns` 가 거짓이다.
- batch 8: `refund-output.mjs` 는 `formatRefundOutcome(result)` 하나다. 결과 꼴은 TS `RefundRunResult` 와 같다(`Date` 칸). 줄 꼴과 JSON 칸은 batch 2 와 글자까지 같다. 시험은 TS `formatRefundOutcome` 과 같은 결과 여섯 변형을 넣어 줄 배열이 엄격히 같은지 견준다.
- batch 9: 더하는 것은 SQL 빌더 셋과 어댑터 메서드 셋이다. 빌더는 기존 `selectPurchaseSql`·`markRefundedSql` 처럼 결제 아이디를 `PAYMENT_ID_PATTERN` 으로, 시각을 `Date` 를 받아 `toISOString()` 한 값에 `AT_PATTERN` 을 걸어 검증한 뒤 리터럴로 넣는다. `claimRefundSql(paymentId, at)` 는 `update purchases set refund_claimed_at = '<at>' where payment_id = '<id>' and settled = 1 and opened_at is null and refunded_at is null and refund_claimed_at is null returning *;`. `completeRefundSql(paymentId, refundedAt, inquiryAt)` 는 `update purchases set refunded_at = '<r>', refund_inquiry_at = '<i>' where payment_id = '<id>' and refund_claimed_at is not null returning *;`. `releaseRefundClaimSql(paymentId)` 는 `update purchases set refund_claimed_at = null where payment_id = '<id>' returning *;` 다. 조건은 `d1-purchase-store.ts` 의 SQL 과 같다. 어댑터 메서드는 `claimRefund`(갱신 행이 있으면 `claimed`, 없으면 `findByPaymentId` 로 다시 읽어 batch 7 의 `explainClaimMiss` 로 가른다. 사유가 null 이면 던진다), `completeRefund`(갱신 행 또는 null), `releaseRefundClaim` 이고 `completeRefundSql` 을 안내 출력용으로 노출한다. `createWranglerD1` 의 기존 반환 칸은 그대로 두고 더하기만 한다. 시험은 시나리오 셋이다. (1) SQL 문자열이 위 조건을 담고 따옴표·세미콜론이 든 결제 아이디와 틀린 시각 꼴은 던진다. (2) `sqliteD1()` 에 같은 구매를 시드해 이 SQL 로 선점 → 열람 후 선점 → 마무리 → 마무리 없이 해제를 돌린 최종 행과, 같은 순서를 `createD1PurchaseStore(numberedD1())` 로 돌린 행의 `refund_claimed_at`·`refunded_at`·`refund_inquiry_at` 이 같다(기존 "같은 시나리오를 저장소 함수로 돌린" 시험과 같은 방식). (3) 주입한 `exec` 로 `claimRefund` 가 update 한 번 뒤 갱신 행이 없을 때만 select 를 부르고 결과를 `opened`·`claim_in_progress`·`already_refunded` 로 가른다.
- batch 10: `OPTIONS` 에 `inquiry-at`(문자열)을 더한다. 검증 순서는 기존 순서 맨 끝에 둔다(비밀 검사 뒤). 그래야 `--local`·비밀 누락 메시지를 보는 기존 시험이 그대로 통과한다. `--orphan` 이 아니면 값이 없을 때 `--inquiry-at 이 필요하다` 와 예시를 담은 사용법 오류, 값이 `parseIsoWithOffset` 에 걸리면 받은 값을 되풀이한 사용법 오류다. `--orphan` 이면 `--inquiry-at` 을 함께 준 경우가 사용법 오류이고 주지 않으면 이전과 같다. `args.inquiryAt` 은 `Date`(orphan 이면 null)다. `reconcile-report.test.mjs` 의 명령 예시 시험은 고치지 않고 통과해야 한다. 기대값을 바꾸는 시험은 한 건이다("--execute 없이 --local 로 부르면 dry-run 인자가 나온다"가 `--inquiry-at` 을 더해 부른다). 새 시험은 셋이다. (1) 연결 결제에서 `--inquiry-at` 이 없으면 거절하고 메시지에 `--inquiry-at` 이 있다. (2) 오프셋 없는 값·달력에 없는 날은 거절하고 받은 값이 메시지에 있다. (3) `--orphan` 은 `--inquiry-at` 없이 통과하고 함께 주면 거절한다.
- batch 11: `judgeRefund`·`parseRefundArgs` 시그니처는 그대로 둔다. `runRefund` 의 새 흐름은 아래 순서다. (1) D1 행 조회(실패 3). (2) 포트원 조회(실패 3). (3) 기존 `judgeRefund`. 거절 코드 중 `nothing_found`·`already_refunded` 는 종료 코드 1, 나머지는 기존 2 다. `already_cancelled` 이고 행이 있으면 기존대로 `markRefundedSql` 을 안내한다. (4) 연결 결제면 `hasOpenStepColumns` 가 거짓일 때 0005 를 먼저 적용하라는 입력 오류로 멈춘다(1). `recordFromRow` 와 `decideRefund` 로 판정하고 `RefundInputError` 는 오류 줄과 1, 시계 뒤 문의는 `inquiry_in_future` 와 1 이다. 거절이면 `formatRefundOutcome` 의 거절 줄을 내고 2 다(dry-run 과 실행 모두 쓰기 0). 행에 처리 중 표시가 이미 있으면 `claim_in_progress` 로 1 이다. (5) 기존 계획 줄을 출력하되 연결 결제는 바뀔 칸(`refund_claimed_at`·`refunded_at`·`refund_inquiry_at`)과 문의 접수 시각을 보인다. (6) `--execute` 가 없으면 기존 dry-run 줄과 0 이다. 선점·취소·마무리 어느 것도 부르지 않는다. 시험은 기존 설정 함수의 `d1` 대역에 선점·마무리·해제 메서드를 더하고 `ROW` 에 새 칸을 넣는다. 기대값 수정은 N절 근거 표와 같다. 새 시험은 다섯이다. 열람함 거절(dry-run), 기간 지남 거절, 결제 확인 전, 문의 시각이 결제 확인 앞과 시계 뒤, 0005 를 아직 적용하지 않은 행과 처리 중 표시가 이미 있는 행. 각각 선점·취소 호출 수와 종료 코드를 단언한다.
- batch 12: 같은 두 파일에 이어 더한다. 실행이면 orphan 은 기존 흐름 그대로다. 연결 결제는 `d1.claimRefund(paymentId, now)` 를 부른다. 던지면 "취소 요청은 나가지 않았다"와 3, `opened` 는 `findByPaymentId` 를 다시 읽어 열람 거절과 2, `already_refunded`·`claim_in_progress` 는 입력 오류와 1 이다. 그다음 기존 `cancelPayment` 호출(인자 그대로). 오류·`FAILED` 는 `releaseRefundClaim` 으로 표시를 풀고 기존 문구와 3, 풀지 못하면 직접 실행할 SQL 을 보이고 3 이다. `REQUESTED` 는 기록하지 않고 표시를 남기고 `completeRefundSql` 을 안내하고 4 다. 성공이면 `completeRefund(paymentId, now, inquiryAt)` 를 부르고, 던지거나 null 이면 구매 id 와 "취소 요청 성공, 기록 실패"와 직접 실행할 SQL 을 내고 4, 성공이면 `formatRefundOutcome` 의 환불 줄과 0 이다. 기존의 "이미 기록돼 있어 덮지 않았다" 분기는 선점이 `refunded_at is null` 을 이미 걸어 없앤다. 기대값 수정은 N절 근거 표와 같다. 시험은 여섯이다. 실행의 호출 순서(선점 → 취소 → 마무리와 문의 시각 전달), 선점 경합(`opened` 거절, 취소 0회), 선점이 던지면 취소 0회와 종료 코드 3, 취소 실패면 표시 해제와 3, 접수만이면 표시를 남기고 4, 마무리 실패면 구매 id 출력과 4. `--orphan` 시험 둘은 기대가 그대로다.
- batch 13: `main(argv, env, factories)` 로 세 번째 인자를 더한다. 기본값은 지금처럼 `createPortoneClient`·`createWranglerD1`·`new Date()` 다. 시험이 대역을 넣어 호출 수를 센다. 머리말을 고친다. 사용 줄에 `--inquiry-at <ISO 8601+오프셋>` 을 더하고 `--orphan` 줄은 따로 적는다. 옵션 설명에 "--inquiry-at 은 문의를 접수한 시각이고 168시간 기간은 이 시각으로 잰다. 스크립트를 돌린 시각이 아니다"를 적는다. 운영 절차 1단계에 문의를 접수한 시각(오프셋 포함)을 확인해 적는 일을 더하고 2단계에서 거절 줄(열람함·기간 지남)을 본 뒤 3단계로 가게 한다. 4단계 select 예시는 `refunded_at`·`refund_inquiry_at`·`refund_claimed_at`·`opened_at` 을 읽는다. 종료 코드 목록은 판정 요약 3 의 기본값으로 다시 쓴다. `docs/architecture.md` 4.5 환불 운영 소절의 첫 두 항목만 고친다. 시험은 둘이다. (1) `--inquiry-at` 없이 부른 `main` 이 종료 코드 1 과 "사용:" 줄을 내고 대역 호출이 0회다. (2) `--orphan` 으로 부른 `main` 은 `--inquiry-at` 없이 사용법 오류로 끝나지 않는다(대역이 불린다). 기존 spawn 시험 둘은 고치지 않고 통과해야 한다.

## 4. 검증 매핑

task 파일의 V1~V6 을 빠짐없이 옮겼다. 마지막 열은 V 문구 그대로다. 게이트 칸 근거는 가정 A12 다. V1~V4 의 인수 명령은 batch 3 과 batch 13 에서 감싸지 않고 맨 그대로 부른다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `apps/web/server/refund/__tests__/decide-refund.test.ts`. 열람 시각이 있으면 기간 안이든 밖이든 문의가 열람 앞이든 뒤든 `opened` 거절이다. 모킹 0개 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-018·022·037 이 통과한다. 열람 거절(문의 앞 열람·문의 뒤 열람)과 기간 거절(168시간 1초)이 `rejected` 와 맞는 `decision.reason`, `cancel` 0회, 실행 전후 `snapshot` 의 모든 칸 같음, `exitCodeOf` 2 다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V1 | 3 | integration | `integration_test/acceptance/open-to-unlock/refund-run.test.ts` 의 TC-open-to-unlock-018·022 와 `refund-inquiry.test.ts` 의 TC-open-to-unlock-037. `rejected`·`decision.reason`(`opened`·`window_expired`)·`cancel` 0회·실행 전후 `snapshot` 같음·`exitCodeOf` 2. 인수 명령에서 통과 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-018·022·037 이 통과한다. 열람 거절(문의 앞 열람·문의 뒤 열람)과 기간 거절(168시간 1초)이 `rejected` 와 맞는 `decision.reason`, `cancel` 0회, 실행 전후 `snapshot` 의 모든 칸 같음, `exitCodeOf` 2 다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V2 | 1 | unit | `decide-refund.test.ts`. 정각 168시간은 `refund`, 1밀리초 넘으면 `window_expired`. 경계 양옆을 한 쌍으로 둔다. 모킹 0개 | 같은 명령에서 TC-open-to-unlock-019·020·021·035 가 통과한다. 167시간 59분·정각 168시간·문의 167시간에 실행 200시간이 `refunded`·`cancel` 1회·전액이고 `refundedAt` 이 시계 값·`refundInquiryAt` 이 문의 시각이며, 취소 실패면 `cancel_failed`·종료 코드 1·처리 중 표시 해제 뒤 `openReport` 가 열린다. `REFUND_WINDOW_MS` 가 604800000 이다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V2 | 3 | integration | `refund-run.test.ts` 의 TC-open-to-unlock-019·020·021 과 `refund-inquiry.test.ts` 의 TC-open-to-unlock-035. 환불 시 `cancel` 1회·전액·`refundedAt` 시계 값·`refundInquiryAt` 문의 시각. 취소 실패는 `cancel_failed`·종료 코드 1·표시 해제 뒤 `openReport` 가 `opened`. 인수 명령에서 통과 | 같은 명령에서 TC-open-to-unlock-019·020·021·035 가 통과한다. 167시간 59분·정각 168시간·문의 167시간에 실행 200시간이 `refunded`·`cancel` 1회·전액이고 `refundedAt` 이 시계 값·`refundInquiryAt` 이 문의 시각이며, 취소 실패면 `cancel_failed`·종료 코드 1·처리 중 표시 해제 뒤 `openReport` 가 열린다. `REFUND_WINDOW_MS` 가 604800000 이다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V2 | 4 | integration | `apps/web/server/refund/__tests__/run-refund.test.ts`. 취소 성공 뒤 `completeRefund` 가 실패하면 `record_failed`·종료 코드 1이고 처리 중 표시가 남는다. task N절 둘째 줄이 V 로 적히지 않았으나 V2 의 `cancel_failed` 옆 실패 경로라 이 행에 둔다 | 같은 명령에서 TC-open-to-unlock-019·020·021·035 가 통과한다. 167시간 59분·정각 168시간·문의 167시간에 실행 200시간이 `refunded`·`cancel` 1회·전액이고 `refundedAt` 이 시계 값·`refundInquiryAt` 이 문의 시각이며, 취소 실패면 `cancel_failed`·종료 코드 1·처리 중 표시 해제 뒤 `openReport` 가 열린다. `REFUND_WINDOW_MS` 가 604800000 이다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V2 | 5 | integration | `apps/web/server/refund/__tests__/payment-canceller.test.ts`. 취소 응답 `FAILED`·HTTP 오류·네트워크 오류가 `ok: false`(곧 `cancel_failed` 의 원천)이고 `SUCCEEDED`·`REQUESTED` 는 `ok: true`. 협력자는 전역 `fetch` 하나 | 같은 명령에서 TC-open-to-unlock-019·020·021·035 가 통과한다. 167시간 59분·정각 168시간·문의 167시간에 실행 200시간이 `refunded`·`cancel` 1회·전액이고 `refundedAt` 이 시계 값·`refundInquiryAt` 이 문의 시각이며, 취소 실패면 `cancel_failed`·종료 코드 1·처리 중 표시 해제 뒤 `openReport` 가 열린다. `REFUND_WINDOW_MS` 가 604800000 이다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V3 | 2 | integration | `apps/web/server/refund/__tests__/run-refund-output.test.ts`. 거절 두 가지의 사유 줄·`+09:00` 근거 시각 줄·마지막 JSON 줄과 사람이 읽는 줄의 시각이 JSON 에도 있음. 실행 환경 시간대 UTC | 같은 명령에서 TC-open-to-unlock-023 이 통과한다. 두 거절 출력에 사유와 `+09:00` 근거 시각 줄이 있고 마지막 줄이 `JSON.parse` 로 읽힌다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V3 | 3 | integration | `refund-output.test.ts` 의 TC-open-to-unlock-023. `runRefund` 가 낸 열람 거절·기간 거절 결과를 `formatRefundOutcome` 에 넣는다. 인수 명령에서 통과 | 같은 명령에서 TC-open-to-unlock-023 이 통과한다. 두 거절 출력에 사유와 `+09:00` 근거 시각 줄이 있고 마지막 줄이 `JSON.parse` 로 읽힌다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V4 | 2 | integration | `run-refund-output.test.ts`. `parseInquiryAt` 이 오프셋 없는 값을 `inquiry_without_offset` 로 던지고 오프셋 있는 값은 같은 순간의 `Date` 를 낸다 | 같은 명령에서 TC-open-to-unlock-036·038·043 이 통과한다. 오프셋 없는 문의 시각이 `inquiry_without_offset`, 결제 확인 앞·시계 뒤가 `inquiry_before_confirmation`·`inquiry_in_future`·종료 코드 1·쓰기 0이고, 판정과 처리 중 표시 사이에 열람이 끼면 `opened` 거절에 `refundClaimedAt` null 이며, 결제 확인 전·환불됨·없는 구매가 `not_confirmed`·`already_refunded`·`not_found`·종료 코드 1·`cancel` 0회·기록 그대로다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V4 | 3 | integration | `refund-inquiry.test.ts` 의 TC-open-to-unlock-036·038·043 과 `run-refund.test.ts`. 결제 확인 앞·시계 뒤 문의는 오류 1·쓰기 0. 판정과 표시 사이 열람은 `opened` 거절에 `refundClaimedAt` null. 결제 확인 전·환불됨·없는 구매는 `cancel` 0회·기록 그대로. 읽기·선점이 던지면 `cancel` 0회. 인수 명령에서 통과 | 같은 명령에서 TC-open-to-unlock-036·038·043 이 통과한다. 오프셋 없는 문의 시각이 `inquiry_without_offset`, 결제 확인 앞·시계 뒤가 `inquiry_before_confirmation`·`inquiry_in_future`·종료 코드 1·쓰기 0이고, 판정과 처리 중 표시 사이에 열람이 끼면 `opened` 거절에 `refundClaimedAt` null 이며, 결제 확인 전·환불됨·없는 구매가 `not_confirmed`·`already_refunded`·`not_found`·종료 코드 1·`cancel` 0회·기록 그대로다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V5 | 6, 7, 8, 9 | integration | `scripts/ops/refund-decision.test.mjs`·`refund-output.test.mjs`·`refund-adapters.test.mjs`. .mjs 사본이 TS 정본과 같은 판정·시각 읽기·출력 줄·행 상태를 낸다. 새 SQL 은 따옴표·세미콜론이 든 입력에 던진다. `corepack pnpm exec vitest run` 으로 파일마다 돈다 | `scripts/ops/refund*.test.mjs` 비인수 테스트가 `--inquiry-at` 없이 부른 `main` 이 사용법 오류 종료 코드와 사용법 줄을 내고 결제 대행사·저장소 호출이 0회임을, dry-run 이 쓰기·취소 0회임을, `--orphan` 경로가 이전과 같음을 확인하고 통과한다. 기대값을 바꾼 테스트마다 ADR-0002 의 근거 줄이 PR 본문에 있다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V5 | 10 | integration | `scripts/ops/refund-rules.test.mjs`. 연결 결제는 `--inquiry-at` 없음·오프셋 없음이 거절이고 `--orphan` 은 없어도 통과하며 함께 주면 거절이다. `reconcile-report.test.mjs` 의 명령 예시 시험이 그대로 통과한다 | `scripts/ops/refund*.test.mjs` 비인수 테스트가 `--inquiry-at` 없이 부른 `main` 이 사용법 오류 종료 코드와 사용법 줄을 내고 결제 대행사·저장소 호출이 0회임을, dry-run 이 쓰기·취소 0회임을, `--orphan` 경로가 이전과 같음을 확인하고 통과한다. 기대값을 바꾼 테스트마다 ADR-0002 의 근거 줄이 PR 본문에 있다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V5 | 11, 12 | integration | `scripts/ops/refund-run.test.mjs`. dry-run 은 선점·마무리·해제·취소를 부르지 않는다. 거절(열람함·기간 지남)과 입력 오류는 쓰기 0. `--orphan` 시험 셋은 기대가 그대로다. 바꾼 기대값마다 N절 근거 표에 ADR-0002 줄이 있다 | `scripts/ops/refund*.test.mjs` 비인수 테스트가 `--inquiry-at` 없이 부른 `main` 이 사용법 오류 종료 코드와 사용법 줄을 내고 결제 대행사·저장소 호출이 0회임을, dry-run 이 쓰기·취소 0회임을, `--orphan` 경로가 이전과 같음을 확인하고 통과한다. 기대값을 바꾼 테스트마다 ADR-0002 의 근거 줄이 PR 본문에 있다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V5 | 13 | integration | `scripts/ops/refund.test.mjs`. `main` 에 대역 `createPortoneClient`·`createWranglerD1` 을 넣고 `--inquiry-at` 없이 부르면 종료 코드 1·"사용:" 줄·대역 호출 0회. 기존 spawn 시험 둘은 그대로 통과 | `scripts/ops/refund*.test.mjs` 비인수 테스트가 `--inquiry-at` 없이 부른 `main` 이 사용법 오류 종료 코드와 사용법 줄을 내고 결제 대행사·저장소 호출이 0회임을, dry-run 이 쓰기·취소 0회임을, `--orphan` 경로가 이전과 같음을 확인하고 통과한다. 기대값을 바꾼 테스트마다 ADR-0002 의 근거 줄이 PR 본문에 있다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V6 | 1~13 | static | 각 batch 끝에서 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base 53729d8` 의 마지막 줄이 `GATE_VERIFY_RESULT=green` 이다. 래퍼가 install·단위 테스트(acceptance 제외)·typecheck·lint·build 를 순서대로 돈다. 래퍼를 파이프·리다이렉트·서브셸로 감싸지 않는다. batch 13 끝의 결과를 V6 의 증거로 쓴다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). <!-- style-exempt: task V 원문 그대로 인용 --> |

`python3 ~/.ai-config/scripts/verify_gate_mapping.py open-to-unlock TASK-5` 는 `GATE_MAPPING=skipped`(`skipped_format=1`)로 끝났다. task V 줄이 `V1 [integration]:` 꼴이라 스크립트가 V 항목을 읽지 못한 것이 사유다. 판정을 하지 않은 것이라 통과로 세지 않고 손으로 확인했다. 게이트 칸 값은 unit·integration·static 뿐이고 V1~V6 이 모두 한 행 이상에 배정돼 있다. task 에 없는 V 번호는 없다. `device`·`out-of-scope` 행은 없다.

## 5. 리스크·트레이드오프

- R1 리스크: .mjs 사본이 TS 정본과 어긋난다. 대응: 판정 함수·시각 읽기·선점 실패 사유·출력 줄·SQL 조건은 같은 입력 표로 두 구현을 견주는 동치 시험이 묶는다(batch 6~9). 두 파일 머리에 서로를 가리키는 주석을 둔다. 실행 흐름은 동치 시험 밖이라 각자 시험(batch 3·4·11·12)이 맡는다. 판정 요약 1 의 대안(TS 를 직접 부르는 방식)이 승인되면 사본과 동치 시험이 사라져 이 리스크도 사라진다.
- R2 리스크: 새 SQL 과 wrangler 호출을 실제 D1 에 돌려 보지 못한다. wrangler 의 `update ... returning *` 출력 모양을 새로 가정할 수 있다. 대응: 기존 `markRefundedSql` 이 이미 `update ... returning *` 를 쓰고 `markRefunded` 가 `results[0]` 로 읽는다. 새 문장도 같은 꼴과 읽기를 쓴다. 시험 SQLite 위에서 TS D1 구현과 같은 행 상태가 나오는지 본다. 개발 서버 리허설과 `--remote --execute` 는 사람 몫이다(스크립트 머리말 "에이전트는 사용자 승인 없이 --remote --execute 를 돌리지 않는다").
- R3 리스크: 운영 D1 에 0005 를 적용하기 전에 새 스크립트를 `--remote` 로 돌리면 선점 SQL 이 "no such column" 으로 실패한다. 대응: 가정 A11 의 가드가 쓰기 전에 멈춘다. 배포 순서는 ADR-0003 2절이 정하고 이 task 는 이관을 적용하지 않는다.
- R4 리스크: 취소 요청이 네트워크 오류나 시간 초과로 끝나면 취소됐는지 모른다. ADR 은 이때 처리 중 표시를 풀라고 한다. 풀린 구매를 구매자가 열고 나서 취소가 완료되면 취소 웹훅이 환불 시각을 써 열람 뒤 환불이 된다. 대응: 출력에 "취소됐을 수도 있으니 포트원 콘솔에서 확인한다"를 유지한다. 월 지표 `refunded-after-open`(TASK-6)이 이 건수를 센다. ADR 결정이라 이 task 가 바꾸지 않는다.
- R5 리스크: 취소 웹훅(`markPurchaseRefunded`)이 `completeRefund` 보다 먼저 `refunded_at` 을 쓰면 `completeRefund` 가 환불 시각을 스크립트 시각으로 덮는다. ADR 의 마무리 SQL 이 `refunded_at is null` 을 걸지 않는다. 대응: 받아들인다. 문의 시각을 남기는 쪽이 목적이고 웹훅 쪽 SQL 은 기존대로 먼저 쓴 값을 덮지 않는다. 시험으로 고정하지 않는다.
- R6 리스크: TASK-6 몫인 `backfill.test.ts` 의 TC-open-to-unlock-024 도 `runRefund` 를 불러 채워진 구매가 `opened` 로 거절되는지 본다. 대응: 이 task 의 판정(열람 우선)이 그 단언과 맞는다. TASK-6 가 끝나기 전에는 그 TC 가 다른 까닭으로 실패해도 이 task 의 판정 대상이 아니다.
- R7 리스크: 인수 명령이 이 task 밖 TC(TC-open-to-unlock-033 등)의 실패를 함께 낸다. 대응: 판정 대상 열한 TC 의 통과만 본다. 나머지는 해당 task 몫이다.
- R8 리스크: `docs/architecture.md` 를 다른 task 가 병렬로 고칠 수 있다. 대응: 4.5 환불 운영 소절의 첫 두 항목만 고쳐 충돌 범위를 줄인다. 충돌하면 그 줄만 다시 맞춘다.
- R9 리스크: 공용 심볼 fan-in. graphify skip 사유: 이 worktree 에 그래프가 없다(`graphify explain parseRefundArgs` 가 "graph file not found" 로 끝남). 대신 Grep 으로 가져오기 줄을 세었다(2026-10-12 기준). 대조군으로 같은 패턴이 호출된다고 아는 `refund-adapters.mjs` 가져오기에서 refund.mjs·reconcile-d1.mjs·reconcile-payments.mjs·reconcile-portone.mjs·시험 셋을 잡았다. `parseRefundArgs` 호출처는 3곳(refund.mjs·refund-rules.test.mjs·reconcile-report.test.mjs), .mjs `runRefund` 는 2곳(refund.mjs·refund-run.test.mjs), `judgeRefund` 는 2곳, `EXIT` 는 3곳(refund-run.mjs·refund.mjs·reconcile-payments.mjs), `createWranglerD1` 은 4곳(refund.mjs·reconcile-payments.mjs·reconcile-d1.test.mjs·refund-adapters.test.mjs), `PAYMENT_ID_PATTERN` 은 2곳(refund-adapters.mjs·reconcile-report.mjs)이다. 모두 5 이하이고 기존 export 의 시그니처·값을 바꾸지 않고 더하기만 하므로 호환성 전략이 따로 필요 없다. TS 쪽 `decideRefund`·`runRefund`·`parseInquiryAt`·`formatRefundOutcome`·`exitCodeOf`·`getPaymentCanceller` 의 앱 코드 호출처는 0이다(스텁 파일 자신뿐). 시험 호출처는 인수 시험 6개 파일(`support/stubs.ts`·`support/refund-harness.ts`·`refund-run`·`refund-output`·`refund-inquiry`·`backfill` 시험)이고 모두 지금 시그니처를 쓴다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |
| 6 | | | | |
| 7 | | | | |
| 8 | | | | |
| 9 | | | | |
| 10 | | | | |
| 11 | | | | |
| 12 | | | | |
| 13 | | | | |

## N. Notes

- task N절 첫째 줄(문의 접수 시각은 환불했을 때만 `refund_inquiry_at` 으로 남는다): TS 는 batch 3 이 `completeRefund` 에만 문의 시각을 넘기고 거절 경로가 어떤 쓰기도 부르지 않는다. .mjs 는 batch 11·12 가 같다. 거절 시험이 실행 전후 기록 같음(인수 TC-018·022·037)과 쓰기 호출 0회(batch 11·12 시험)로 지킨다.
- task N절 둘째 줄(`completeRefund` 실패 시 `record_failed` 와 구매 id·"취소 요청 성공, 기록 실패" 출력): TS 는 batch 4, .mjs 는 batch 12 이다.
- task N절 셋째 줄(스크립트 머리말 운영 절차에 `--inquiry-at` 단계 추가): batch 13 이다.
- 커밋 본문 끝에 `Refs: TASK-open-to-unlock-5` 줄을 넣는다. 제목 초안은 3절에 있다.
- 기존 테스트 가운데 회귀 금지 목록을 지키는 것. dry-run 기본은 `refund-run.test.mjs` 첫 시험과 `refund-rules.test.mjs` 의 dry-run 인자 시험이다. `--orphan` 은 `refund-run.test.mjs` 의 orphan 시험 셋(`--orphan` dry-run, `--orphan --execute`, `D1 에 없는 PAID 결제는 --orphan 없이`)과 `refund-rules.test.mjs` 의 `orphan_needs_flag`·`orphan_has_row`·orphan 통과 시험, `reconcile-report.test.mjs` 92~108행이 지킨다. 환불 뒤 재잠금과 재결제 거절은 `apps/web/lib/__tests__/purchase.test.ts`(환불 시각이 있는 구매가 열림 판정에서 빠지고 포트원·개발용 설정에서 환불한 대상이 거절됨. 58·71·93·126행 근방)가 지키고 이 task 는 `lib/purchase.ts` 를 건드리지 않는다. `markPurchaseRefunded` 취소 웹훅은 `apps/web/lib/__tests__/paymentWebhookOutcome.test.ts`(267~270행)와 `db.test.ts`(320~324행)와 `refund-adapters.test.mjs` 의 "같은 시나리오를 저장소 함수로 돌린 최종 환불 시각과 같다"가 지킨다. 결제 대행사 호출 꼴은 `refund-adapters.test.mjs` 의 "취소를 요청하면 cancel 주소에…" 와 `refund-run.test.mjs` 의 `cancelPayment` 호출 인자 단언(둘 다 그대로 통과해야 한다), 입력 결제 아이디 검증은 `refund-rules.test.mjs` 와 `refund-adapters.test.mjs` 의 따옴표·세미콜론 시험이 지킨다.
- 기대값을 바꾸는 비인수 시험과 ADR-0002 근거 줄(PR 본문에 그대로 옮긴다). 행 번호는 `context/TASK-0a.md` 2.2절 원문의 줄이다. 테스트 계획 TC-043 은 `context/TASK-0b.md` 343~348행이다.

| 시험(파일 · 이름) | 바꾼 기대값 | ADR-0002 근거 줄 |
|---|---|---|
| `refund-rules.test.mjs` · "--execute 없이 --local 로 부르면 dry-run 인자가 나온다" | `--inquiry-at` 을 더해 부르고 `args.inquiryAt` 을 단언한다 | 2절 결정 문장(80행) "환불 스크립트는 `--inquiry-at` 에 오프셋이 붙은 ISO 8601 시각을 필수로 받아" |
| `refund-run.test.mjs` · "D1 에도 포트원에도 없는 결제 아이디는 아무것도 부르지 않고 0 이 아닌 코드로 끝난다" | 종료 코드 2 에서 1 | 6절 `RefundInputError.code` 의 `not_found`(323행)와 2절 종료 코드(99행) "환불 0, 거절 2, 입력 오류·취소 실패·저장 실패 1". TC-043 이 없는 구매를 입력 오류 1 로 정한다 |
| `refund-run.test.mjs` · "이미 환불 시각이 있는 결제는 아무것도 부르지 않고 0 이 아닌 코드로 끝난다" | 종료 코드 2 에서 1 | 2절 판정 1(86행) "결제 확인 전이거나 이미 환불됐으면 입력 오류다"와 종료 코드(99행) |
| `refund-run.test.mjs` · "--execute 없이 돌리면 …" | 선점·마무리·해제 0회 단언과 출력의 문의 접수 시각 단언을 더한다 | 결정 문장(80행) "환불일 때만 `refund_claimed_at` 조건부 갱신으로 처리 중 표시를 잡은 뒤 취소를 요청한다"와 출력(96행) "문의 접수 시각: …" |
| `refund-run.test.mjs` · "--execute 로 돌리면 그 결제 아이디를 취소한 뒤에 D1 에 기록한다" | 호출 순서가 기록 한 번에서 선점 → 취소 → 마무리로 바뀌고 마무리에 문의 시각이 간다 | 실행 1~3(90~92행) |
| `refund-run.test.mjs` · "포트원이 취소를 접수만 했으면 D1 에 기록하지 않고 부분 완료 코드로 끝난다" | 기록 호출 부재 단언이 마무리·해제 호출 부재 단언(처리 중 표시 유지)으로 바뀐다 | ADR 에 접수만 된 상태를 적은 줄이 없다. 실행 3(92행)은 성공이면 `completeRefund`, 실패면 `releaseRefundClaim` 이라 어느 쪽도 아니다. 기존 시험의 뜻(기록하지 않는다)을 지키고 표시를 남긴다. 판정 요약 4 |
| `refund-run.test.mjs` · "취소는 끝났는데 D1 기록이 던지면 부분 완료 코드와 직접 실행할 SQL 을 낸다" | 출력에 구매 id 와 "취소 요청 성공, 기록 실패" 단언을 더한다 | 3절 리스크 표 첫 행(108행) "구매 id 와 '취소 요청 성공, 기록 실패' 를 출력한다" |
| `refund-run.test.mjs` · "포트원 취소 호출이 오류면 D1 에 기록하지 않고 외부 호출 실패 코드로 끝난다" | 처리 중 표시 해제 1회 단언을 더한다 | 실행 3(92행) "실패하면 `releaseRefundClaim` 으로 `refund_claimed_at` 을 비우고 오류로 끝낸다" |
| `refund-run.test.mjs` · orphan 시험 둘의 쓰기 호출 부재 단언 | 대역 메서드 이름만 `markRefunded` 에서 선점·마무리·해제로 바뀐다(기대는 0회 그대로) | 해당 없음(이름 변경). PR 본문에는 "orphan 경로 기대값은 그대로"로 적는다 |

- 운영 주의: 새 스크립트는 운영 D1 에 마이그레이션 0005 를 적용한 뒤에만 `--remote` 로 쓴다(ADR-0003 2절 배포 순서 1). 개발 서버(`--env dev`) 리허설은 사람이 `PORTONE_CHANNEL_TYPE=TEST` 를 확인하고 돌린다(`docs/architecture.md` 4.5).
- 이 문서는 판정 요약 1·2·3 의 승인 전에는 `draft` 다. 승인으로 사본 방식이 바뀌면 batch 6~12 를 다시 계획한다.
- 착수 지점: 53729d8
- 무인 승인 메모(2026-10-12): 판정 요약 1·2 는 기본값 그대로 진행하고 PR 을 draft 로 올려 사람이 정하게 한다. 판정 요약 3 은 TASK-0a PR 본문 대응표로 정정했다(종료 코드 0·1·2 만, 3·4 없앰). 그래서 위 근거 표에서 "부분 완료 코드"·"외부 호출 실패 코드" 로 적힌 기존 시험의 기대값도 1 로 바뀐다. 시간 상한 안에 끝내려고 파일이 겹치는 batch 를 한 위임으로 묶는다(3+4, 6+7, 11+12). 커밋도 그 묶음 단위다.
