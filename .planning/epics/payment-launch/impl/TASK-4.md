<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-09
last-reviewed: 2026-10-09
status: active
epic-key: payment-launch
task-id: TASK-4
input-docs:
  - .planning/epics/payment-launch/brief.md
  - .planning/epics/payment-launch/tasks/TASK-4.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-4 운영자가 환불 스크립트를 돌리면 결제가 취소되고 구매 기록에 환불이 남으며 환불한 리포트는 다시 잠긴다

## 판정 요약

- 만드는 것: 운영자가 `scripts/ops/refund.mjs <결제 아이디> --reason "<사유>" --local` 또는 `--remote` 로 환불 스크립트를 돌리는 길을 연다. 기본은 dry-run 이다. 포트원 결제와 D1 구매 행을 읽기만 하고 취소할 결제 아이디·금액·대상·바뀔 D1 행을 보여 준다. `--execute` 를 주면 포트원 전액 취소 뒤에 D1 `refunded_at` 을 기록한다. 저장소에는 `markPurchaseRefunded(paymentId, at)` 를 파일·D1 두 구현에 함께 더한다. `isUnlocked` 는 환불한 구매를 닫고 환불한 대상에는 `prepare` 가 결제창을 열지 않는다. 포트원에만 있는 이중 결제는 `--orphan` 으로 포트원 취소만 한다. 스크립트는 Node 내장 `fetch` 와 `wrangler` CLI 만 쓰며 새 의존성은 없다.
- 지금 판정할 것:
  1. 영수증 노출 (task 2절 `isUnlocked` 항목의 "계약 내용 화면(`lib/receipt.ts`)은 환불 뒤에도 구매자 본인에게 그대로 보인다"와 다르게 간다): 이 문장대로는 만들지 않는다. `receiptFields` 는 이미 환불 행에 `null` 을 내고(`lib/receipt.ts` 61줄 그리고 테스트 `receipt.test.ts` "환불된 기록이면 null 을 낸다") 영수증 구획은 열린 리포트 뷰(`LuckReportView`·`MatchReportView`) 안에만 있다. 환불하면 리포트가 잠기므로 구획이 나올 화면이 없다. `receipt.ts` 는 고치지 않는다. 환불 뒤 영수증을 따로 보여 주는 화면은 이번 범위 밖이다. 구매자가 환불 증빙이 필요하면 포트원·PG 쪽 취소 내역으로 대신한다고 가정했다. 아래 미결 사안 1.
  2. 스크립트 테스트 파일 확장자: 입력 지시는 `*.test.ts` 였다. 이 저장소의 scripts 관례는 `.mjs` 옆에 `.test.mjs` 를 두는 것이다 (`scripts/i18n/check-locale.test.mjs`). 루트 `vitest run` 이 그대로 읽는다. 관례를 따라 `.test.mjs` 로 간다.
  3. 포트원 취소 응답이 `REQUESTED` (PG 가 비동기로 처리 중)이면 D1 에 기록하지 않는다. 종료 코드 4 로 끝내고 "취소가 접수만 됐다"를 알린다. 취소가 `FAILED` 로 끝날 수 있는데 그때 이미 잠가 두면 돈은 못 돌려받고 리포트만 닫힌 고객이 생긴다. 기록을 미룰 때의 손해는 취소가 끝난 뒤 짧은 시간 리포트가 열려 있는 정도라 가볍다. 취소 완료는 TASK-7 웹훅이 `markPurchaseRefunded` 로 기록한다. 급하면 운영자가 스크립트가 출력한 SQL 로 직접 기록한다.
  4. 취소는 끝났는데 D1 기록이 실패했거나 그 결제의 D1 행이 없는 경우 (저장 실패 복구): 종료 코드 4 로 끝내고 "포트원 취소는 끝났다 D1 기록만 안 됐다"와 직접 실행할 SQL 을 출력한다. 같은 스크립트를 다시 돌리면 V4 (c) 에 따라 "이미 취소"로 거절된다. 기록만 다시 하는 플래그는 범위 밖이라 만들지 않는다. task 에 없던 결정이다. 아래 미결 사안 3.
  5. `--orphan` 인데 그 결제 아이디의 D1 행이 있으면 거절한다 (V4 에 없던 추가 거절). 이 조합은 포트원만 취소하고 D1 은 안 닫아서 "환불했는데 리포트가 열린" 상태를 만든다.
  6. wrangler 로 넘기는 `--env <이름>` 선택 인자를 더한다. task Notes 가 개발 서버(`--env dev`) 테스트 키로 취소해 본다고 했기 때문이다. task 2절에는 없던 인자다.
  7. V2 의 `grep -rn "findPurchase" apps/web/app` 확인을 소스 스캔 테스트 (`unlockGate.test.ts`)로 바꾼다. 사람이 grep 출력을 읽는 대신 `apps/web/app` 아래에 `findPurchase` 가 한 곳도 없음을 CI 가 본다. 행 내용이 필요한 결과·궁합 페이지는 `findUnlockedPurchase` (환불 행에는 null)로 행을 받는다. 이 두 페이지가 PR 본문에 나열할 예외 목록이다.
  8. dry-run 도 읽기 호출은 한다 (포트원 결제 조회와 D1 select). V1 이 막는 것은 취소 함수와 D1 쓰기 함수뿐이다. 금액·대상·바뀔 D1 행을 보여 주려면 읽어야 한다.
  9. 환불한 대상의 결제 거절 문구는 기존 `errors.payUnavailable` 을 쓴다. `actions.ts` 의 `!prepared.ok` 분기가 이미 그 키를 쓰므로 `actions.ts` 는 고치지 않는다. `settle.ts` 는 코드를 바꾸지 않는다. 환불한 행도 `paymentId` 를 그대로 갖고 있어 기존 분기가 다른 결제를 `duplicate_payment` 로 같은 결제를 `already` 로 돌린다. `payment.test.ts` 의 "다른 결제 아이디의 결제 기록이 있는 대상에는 덮어쓰지 않고 duplicate_payment 를 낸다" 가 이 동작을 이미 고정한다. 아래 미결 사안 2.
- 남은 위험:
  - 포트원 취소 API 스펙을 포트원 MCP 로 확인하지 못했다 (이 세션에서 MCP 가 거부됐다). 취소 호출의 주소와 본문 필드(`reason`·`requester`·`currentCancellableAmount`) 그리고 응답 필드(`cancellation.status`)는 학습 지식으로 적은 메모를 따랐다. 조회 호출 모양(주소·`Authorization: PortOne` 헤더·오류 처리)은 운영에서 쓰는 `apps/web/lib/payment/portoneClient.ts` 를 따랐다. 단위 테스트는 우리가 정한 요청 모양을 고정할 뿐 실제 포트원 스펙을 증명하지 않는다. 실제 취소 한 건은 TASK-6 에서 사람이 개발 서버 테스트 키로 확인한다.
  - `wrangler d1 execute --json` 의 출력 모양과 `DB` (바인딩 이름)로 데이터베이스를 지정하는 방식은 실물로 확인하지 못했다. 원격·실제 D1 호출이 금지돼 있다. 가짜 실행기로 인자와 파싱만 고정한다. 같은 TASK-6 확인에서 드러난다.
  - `scripts/` 는 루트 `tsc --build` 와 `apps/web` 린트 범위 밖이라 타입 오류를 기계가 잡지 않는다. 테스트가 모든 모듈을 import 하므로 문법 오류와 import 경로 오류는 잡힌다.
  - 종료 코드 4 (부분 완료)는 사람이 마무리한다. 환불 정책이 약속한 3영업일 안에 마무리할 사람이 없으면 리포트가 열린 채 남는다.
  - 이미 공유된 궁합 미리보기 그림 (`opengraph-image`)은 소셜 플랫폼이나 CDN 에 캐시돼 있을 수 있다. 코드로는 그 캐시를 지우지 못한다.
  - `confirm.ts` 는 고치지 않는다. 환불한 결제 아이디로 확인 요청이 다시 오면 `ok: true` 를 돌려주고 화면은 잠긴 채다. 해롭지는 않으나 "결제 확인됨" 응답 뒤에 잠긴 화면이 보이는 어색한 경로다.
  - 이 task 의 V 는 모두 `unit` 또는 `static` 이다. 실제 포트원 취소와 실제 D1 쓰기 그리고 환불 뒤 화면이 정말 잠기는지는 이 task 에서 기계로 닿지 못한다 (TASK-6 사람 확인).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 1. 환불 뒤 계약 내용(영수증) 노출: task 문장은 "환불 뒤에도 보인다"인데 현재 코드와 테스트는 환불 행을 `null` 로 거르고 화면도 잠긴다 | 사용자 | 이 문서는 receipt.ts 를 고치지 않고 노출 화면도 만들지 않는 쪽으로 설계했다. 환불 뒤에도 구매자가 계약 내용을 보게 하려면 잠긴 화면에 영수증 구획을 새로 두는 별도 task 와 `receipt.test.ts` 수정이 필요하다 |
| 2. 환불한 대상의 재결제: 이번엔 거절로 닫았다. 거절 문구는 `payUnavailable` ("잠시 뒤에 다시 시도해 주세요")라 영구 거절과 안 맞는다 | 사용자 | 재구매를 허용하려면 구매 이력 열 설계가 따로 필요하다 (task Notes). 문구만 바꾸려면 새 번역 키가 모든 언어 파일에 필요한데 이 task 는 새 키를 금지했다. 정해지면 별도 task 로 간다 |
| 3. 취소 접수만 된 건 (REQUESTED)과 취소 뒤 D1 기록 실패의 복구를 SQL 출력 안내로 둔다 | 사용자 · TASK-7 | 전용 `--record-only` 플래그를 원하면 범위가 늘어난다. TASK-7 웹훅이 취소 완료 이벤트로 `markPurchaseRefunded` 를 부르면 REQUESTED 쪽은 자동으로 닫힌다. 그 범위와 맞는지 확인이 필요하다 |
| 4. 포트원 취소 API 실물 확인 (주소·본문 필드·응답 필드) | 사람 (TASK-6) | 개발 서버 (`--env dev`) 테스트 키로 테스트 결제 한 건을 이 스크립트로 취소해 본다. 400 이 나오면 `refund-adapters.mjs` 의 취소 요청 본문 한 곳을 고친다 |
| 5. `wrangler d1 execute --json` 출력과 바인딩 이름 지정 실물 확인 | 사람 (TASK-6) | `--local` 로 먼저 select 와 update 가 파싱되는지 보고 개발 서버 (`--env dev --remote`)로 한 번 더 본다. 다르면 `refund-adapters.mjs` 의 인자 배열과 파서를 고친다 |

## 1. 가정·전제

- A1 (환불은 곧 잠금): brief Q4 를 task 3절이 "환불하면 다시 잠근다"로 정했다. 결함 환불과 과오금 환불을 가르지 않는다.
- A2 (환불 행은 지우지 않는다): 환불해도 행은 남고 `payment_id` 를 둔 채 `refunded_at` 만 채운다. `recordPurchase` 는 `payment_id` 가 있는 행을 덮지 않는다 (D1 은 upsert 의 `where purchases.payment_id is null` 파일은 `existing?.paymentId` 분기). 그래서 환불한 대상에 새 결제가 붙을 길이 두 군데서 막힌다. 행을 갱신할 수 없고 `unique(product_id, target_id)` 때문에 새 행도 못 만든다. 막지 않으면 사용자가 결제창에서 돈을 내고도 기록이 안 되는 상태가 된다. 그래서 돈이 나가기 전인 `prepare` 에서 거절한다.
- A3 (잠금 판단 모양): `purchase.ts` 에 `findUnlockedPurchase(productId, targetId)` 를 더한다. 환불하지 않은 구매의 행만 돌려준다. 행이 없거나 `refundedAt` 이 채워져 있으면 null 이다. `isUnlocked` 는 이 함수가 null 이 아닌지만 본다. 무료 기간 기록 (`settled = 0` 이고 `refundedAt = null`)은 행을 돌려주므로 열린 채다. 결과·궁합 페이지는 `settled` 와 영수증에 행이 필요해서 `findUnlockedPurchase` 를 쓴다. 공유 이미지는 불리언만 필요해서 `isUnlocked` 를 쓴다. `findPurchase` 는 `lib/` 안 (`prepare` 의 환불 확인)에서만 쓰고 `apps/web/app` 에서는 쓰지 않는다. 이 경계를 소스 스캔 테스트가 지킨다.
- A4 (`markPurchaseRefunded` 계약): 반환형은 `Promise<Purchase 또는 null>` 이다. `recordPurchase` 가 "저장된 실제 행을 돌려준다"를 쓰는 것과 같은 방식이다. 환불 시각을 처음 채우면 그 행을 돌려준다. 이미 채워져 있으면 덮지 않고 원래 행 (처음 시각)을 돌려준다. 그 결제 아이디의 행이 없으면 null 이다. 부르는 쪽은 돌려받은 `refundedAt` 이 넘긴 `at` 과 같은지 보고 내가 처음 기록했는지 안다. TASK-7 웹훅은 이미 기록된 건을 정상 (멱등)으로 읽으면 된다.
- A5 (스크립트 모양): 이 저장소 scripts 관례를 따른다. `.mjs` 와 옆의 `.test.mjs` 그리고 `process.argv[1] === fileURLToPath(import.meta.url)` 진입 가드다. `.mjs` 는 TS 모듈 (`portoneClient.ts`·`d1.ts`)을 import 할 수 없어 포트원 조회 호출을 `.mjs` 어댑터에 따로 쓴다. 주소와 헤더 스킴은 `portoneClient.ts` 와 같은 값이다. 판정과 흐름을 주입 가능하게 네 모듈로 나눈다.
  - `refund-rules.mjs`: 인자 해석과 거절 판정. 순수 함수라 모킹이 없다.
  - `refund-run.mjs`: 실행 흐름. 포트원 클라이언트와 D1 어댑터를 인자로 받는다. 출력은 줄 배열로 돌려줘서 출력 장치를 대체할 필요가 없다.
  - `refund-adapters.mjs`: 실제 포트원 `fetch` 클라이언트와 wrangler 로 D1 을 읽고 쓰는 어댑터와 SQL 만들기.
  - `refund.mjs`: 머리말 (사용법과 운영 절차) 환경 변수 읽기 연결 종료 코드.
- A6 (D1 접근과 SQL 주입 방지): `npx --no-install wrangler d1 execute DB` 에 `--local` 또는 `--remote` 와 선택 `--env <이름>` 그리고 `--command "<SQL>" --json` 을 붙여 `execFile` (셸 없음)로 부른다. `cwd` 는 `apps/web` 이다 (`wrangler.jsonc` 가 거기 있다). `DB` 는 바인딩 이름이라 `--env dev` 를 주면 개발용 D1 (`crossfate-dev-db`)로 풀린다. `--command` 는 바인드 인자를 받지 못해 SQL 에 값이 문자열로 들어간다. 그래서 두 겹으로 막는다. 첫째 인자를 읽을 때 결제 아이디는 `^[A-Za-z0-9_-]{1,64}$` (`confirm.ts` 의 `PAYMENT_ID_PATTERN` 과 같은 식)로 `--env` 는 `^[a-z][a-z0-9_-]{0,31}$` 로 검사한다. 둘째 SQL 만드는 함수가 같은 검사를 한 번 더 하고 어긋나면 던진다. 기록 시각은 스크립트가 `new Date().toISOString()` 으로 만들고 ISO 형식 검사를 한다. 사유 문장은 포트원 요청 본문 (JSON)에만 들어가고 SQL 에는 들어가지 않는다. `--local`/`--remote` 는 둘 중 하나를 꼭 받으며 기본값이 없다.
- A7 (기록 SQL 의미): 기록은 `update purchases set refunded_at = '<at>' where payment_id = '<id>' and refunded_at is null returning ...` 이다. 이미 `refunded_at` 이 있으면 덮지 않는다. `d1.ts` 의 `markPurchaseRefunded` 와 같은 의미여야 한다. 배치 7 테스트가 같은 시나리오를 실제 SQLite (`sqliteD1` 에 migrations 적용)에서 두 SQL 에 돌려 최종 상태가 같은지 맞춰 본다.
- A8 (비밀값): `PORTONE_API_SECRET` 환경 변수 하나만 받는다. 이름은 `lib/payment/config.ts` 의 `PaymentEnv` 와 `.env.example` 이 쓰는 이름 그대로다. 인자로는 받지 않는다 (셸 기록과 `ps` 에 남는다). 출력에도 찍지 않는다. 새 환경 변수가 없으므로 `.env.example` 은 고치지 않는다. 포트원 `storeId` 는 조회·취소에 보내지 않는다. `portoneClient.ts` 도 안 보내며 하위 상점을 쓰지 않는다는 가정이다.
- A9 (실행 흐름과 종료 코드): 순서는 D1 행 조회 → 포트원 결제 조회 → 판정 → 계획 출력 → (`--execute` 일 때만) 취소 → D1 기록이다. 종료 코드는 다음과 같다.
  - 0: 정상 (dry-run 계획 출력 포함)
  - 1: 사용법 오류
  - 2: 판정 거절
  - 3: 외부 호출 실패 (포트원·wrangler 에서 아무것도 안 바뀌었거나 취소 여부를 모르는 경우)
  - 4: 부분 완료 (취소 접수만 됐거나 취소 뒤 D1 기록이 안 됨)
  - 판정 순서는 앞이 우선이다. 둘 다 없음 → D1 에 환불 시각이 이미 있음 → D1 에는 있고 포트원에 없음 → 포트원 상태가 `CANCELLED` 또는 `PARTIAL_CANCELLED` → `PAID` 아님 → 금액을 못 읽음 → D1 에 없는데 `--orphan` 없음 → D1 에 있는데 `--orphan` 있음 → 통과.
- A10 (취소 요청): `POST https://api.portone.io/payments/{id}/cancel` 에 헤더 `Authorization: PortOne <비밀>` 과 본문 `{ reason, requester: "ADMIN", currentCancellableAmount: <조회한 amount.total> }` 를 보낸다. 부분 환불은 하지 않으므로 `amount` 는 생략한다 (전액). `currentCancellableAmount` 는 동시 취소를 포트원이 거르게 하려는 값이다. 이 모양은 남은 위험에 적은 출처 한계를 따른다.
- A11 (런타임 버전): Node 버전은 저장소에 적혀 있지 않다 (AGENTS.md TBD). 스크립트는 `node:util` 의 `parseArgs` (18.3 이상)와 전역 `fetch` 와 `AbortSignal.timeout` 만 쓴다. 테스트는 `node:sqlite` 를 쓰는 `sqliteD1` 을 재사용하므로 22 이상이어야 한다. 기존 `db.test.ts` 와 같은 조건이다.
- A12 (컨테이너 대안): 새 화면이 없는 task 라 해당 없음. 화면 쪽 변경은 결과·궁합 페이지에서 `findPurchase` 를 바꾸는 것뿐이며 보이는 모양은 그대로다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/db/types.ts` | 수정 | `Store` 에 `markPurchaseRefunded(paymentId, at)` 와 계약 주석을 더한다 | qmd, read |
| `apps/web/lib/db/file.ts` | 수정 | 파일 저장소 구현 (`exclusive` 안에서 읽고 쓴다) | qmd, read |
| `apps/web/lib/db/d1.ts` | 수정 | D1 구현 (`update ... where refunded_at is null returning *` 이고 안 바뀌었으면 현재 행을 읽어 돌려준다) | qmd, read |
| `apps/web/lib/__tests__/db.test.ts` | 수정 | V3 저장소 계약 테스트 (파일·D1 두 구현을 `describe.each` 로) | qmd, read |
| `apps/web/lib/purchase.ts` | 수정 | `findUnlockedPurchase` 신설 · `isUnlocked` 를 그 위에 얹기 · 두 어댑터 `prepare` 의 환불 대상 거절 | qmd, read |
| `apps/web/lib/__tests__/purchase.test.ts` | 신규 | V2 (`isUnlocked`)와 V5 (`prepare`) 단위 테스트. `../db` 와 `../payment/env` 를 `vi.mock` 으로 대체한다 | read |
| `apps/web/lib/__tests__/unlockGate.test.ts` | 신규 | V2 소스 스캔: `apps/web/app` 아래에 `findPurchase` 가 없다 | read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | `findPurchase` 를 `findUnlockedPurchase` 로 바꾼다 (`settled` 와 영수증에 행이 필요해서) | qmd, read |
| `apps/web/app/[locale]/match/[id]/page.tsx` | 수정 | 같은 변경 (궁합) | qmd, read |
| `apps/web/app/[locale]/match/[id]/opengraph-image.tsx` | 수정 | 불리언만 쓰므로 `isUnlocked` 로 바꾼다 | qmd, read |
| `scripts/ops/refund-rules.mjs` | 신규 | 인자 해석 · 종료 코드 상수 · 거절 판정 (순수) | read |
| `scripts/ops/refund-rules.test.mjs` | 신규 | V1 일부 (기본 dry-run)와 V4 거절 판정 단위 테스트 | read |
| `scripts/ops/refund-run.mjs` | 신규 | 실행 흐름: 조회 · 판정 · 계획 출력 · 취소 · 기록. 포트원과 D1 은 주입 | read |
| `scripts/ops/refund-run.test.mjs` | 신규 | V1·V4 단위 테스트 (가짜 포트원과 가짜 D1) | read |
| `scripts/ops/refund-adapters.mjs` | 신규 | 포트원 `fetch` 클라이언트 · wrangler D1 어댑터 · SQL 만들기 | read |
| `scripts/ops/refund-adapters.test.mjs` | 신규 | 요청 모양 · SQL 주입 방지 · `markPurchaseRefunded` 와의 의미 일치 | read |
| `scripts/ops/refund.mjs` | 신규 | 진입점. 머리말에 사용법과 운영 절차를 적는다 | read |
| `scripts/ops/refund.test.mjs` | 신규 | 자식 프로세스로 진입점 연결 확인 (네트워크 호출 전에 끝나는 경우만) | read |

수정 대상은 모두 Read 로 열어 실재와 내용을 확인했다. 신규 파일이 들어갈 `scripts/ops/` 는 기존 `gmail-inquiry-retention.gs` 가 있는 폴더이고 `apps/web/lib/__tests__/` 도 실재한다. 읽기만 하고 고치지 않는 참조는 다음과 같다.
- `apps/web/lib/payment/portoneClient.ts`: 조회 호출 모양
- `apps/web/lib/payment/config.ts` 와 `env.ts`: 환경 변수 이름
- `apps/web/lib/__tests__/sqliteD1.ts`: 테스트에서 재사용
- `apps/web/migrations/0002_purchase_payment.sql` 과 `0003_purchase_payment_unique.sql`: `refunded_at` 열과 부분 unique 인덱스
- `apps/web/wrangler.jsonc`: `DB` 바인딩과 `env.dev`
- `scripts/i18n/check-locale.mjs` 와 `check-locale.test.mjs`: scripts 관례

**손대지 말 것**:
- `apps/web/lib/receipt.ts`: 환불 행에 `null` 을 내는 기존 동작을 그대로 둔다 (판정 요약 1번).
- `apps/web/lib/payment/settle.ts` · `confirm.ts` · `verify.ts` · `portoneClient.ts` · `webhook*.ts`: 환불 처리는 `prepare` 와 저장소에서 끝난다. 취소 웹훅 처리는 TASK-7 이다.
- `apps/web/app/actions.ts`: 이미 `isUnlocked` 를 부르고 `prepare` 거절은 기존 `payUnavailable` 분기로 흐른다.
- `apps/web/migrations/`: `refunded_at` 열이 이미 있다 (TASK-2). 새 이관 파일을 만들지 않는다.
- `apps/web/i18n/**`: 새 번역 키 금지.
- `docs/**` 와 `apps/web/.env.example`: 운영 절차는 스크립트 머리말에 적는다. docs 는 TASK-9 가 정리한다. 새 환경 변수도 없다.
- 상품 id `match-deep` 이름과 무료 기간 기록 (`settled = 0`)의 열람과 `recordPurchase` 의 덮어쓰기 규칙.
- 운영·개발 D1 과 포트원에 대한 실제 호출. 테스트는 가짜 주입과 인메모리 SQLite 만 쓴다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 저장소에 `markPurchaseRefunded` 더하기 (파일·D1) | `apps/web/lib/db/types.ts`, `apps/web/lib/db/file.ts`, `apps/web/lib/db/d1.ts`, `apps/web/lib/__tests__/db.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` 이 green. 판정 순서 (이미 환불이면 덮지 않음)와 null 빈값 (없는 결제 아이디)을 새로 쓰므로 새 테스트가 `db.test.ts` 에 있고 포함 파일에도 있다. revert-to-red 확인은 아래 지침 |
| 2 | 환불한 구매는 잠그기 (`findUnlockedPurchase` · `isUnlocked`) | `apps/web/lib/purchase.ts`, `apps/web/lib/__tests__/purchase.test.ts` | 같은 래퍼가 green. null 빈값 판정 (환불 시각이 비었나)을 새로 쓰므로 `purchase.test.ts` 가 포함돼 있다. revert-to-red 확인은 아래 지침 |
| 3 | 결과·궁합 페이지와 공유 이미지를 새 잠금 판단으로 옮기기 | `apps/web/app/[locale]/result/[id]/page.tsx`, `apps/web/app/[locale]/match/[id]/page.tsx`, `apps/web/app/[locale]/match/[id]/opengraph-image.tsx`, `apps/web/lib/__tests__/unlockGate.test.ts` | 같은 래퍼가 green (`typecheck` · `lint` · `build` 포함). 새 `unlockGate.test.ts` 가 소스 스캔으로 `apps/web/app` 의 `findPurchase` 0건을 지킨다. revert-to-red 확인은 아래 지침 |
| 4 | 환불한 대상에는 `prepare` 가 결제창을 열지 않기 | `apps/web/lib/purchase.ts`, `apps/web/lib/__tests__/purchase.test.ts` | 같은 래퍼가 green. 판정 순서 (환불 확인이 결제창 값 만들기보다 먼저)를 새로 쓰므로 `purchase.test.ts` 가 포함돼 있다. revert-to-red 확인은 아래 지침 |
| 5 | 환불 스크립트: 인자 해석과 거절 판정 (순수) | `scripts/ops/refund-rules.mjs`, `scripts/ops/refund-rules.test.mjs` | 같은 래퍼가 green. 판정 순서와 null 빈값을 새로 쓰므로 `refund-rules.test.mjs` 가 포함돼 있다. revert-to-red 확인은 아래 지침 |
| 6 | 환불 스크립트: 실행 흐름 (조회 · 계획 출력 · 취소 · 기록) | `scripts/ops/refund-run.mjs`, `scripts/ops/refund-run.test.mjs` | 같은 래퍼가 green. 판정 순서 (취소 뒤 기록)를 새로 쓰므로 `refund-run.test.mjs` 가 포함돼 있다. revert-to-red 확인은 아래 지침 |
| 7 | 환불 스크립트: 포트원 클라이언트와 wrangler D1 어댑터 | `scripts/ops/refund-adapters.mjs`, `scripts/ops/refund-adapters.test.mjs` | 같은 래퍼가 green. 경계값 (형식 검사)과 null 빈값 (응답 모양 이상)을 새로 쓰므로 `refund-adapters.test.mjs` 가 포함돼 있다. revert-to-red 확인은 아래 지침 |
| 8 | 환불 스크립트: 진입점과 머리말 (사용법 · 운영 절차) | `scripts/ops/refund.mjs`, `scripts/ops/refund.test.mjs` | 같은 래퍼가 green. 진입점 연결 (import 경로와 종료 코드)을 `refund.test.mjs` 가 자식 프로세스로 확인한다. revert-to-red 확인은 아래 지침 |

세부 지침 (워커용). 모든 batch 는 끝낼 때 "고친 로직을 되돌리면 테스트가 실제로 빨개지는가"를 한 번 확인하고 6절에 적는다. 확인 방법은 해당 줄을 임시로 되돌려 같은 래퍼를 돌리고 새 테스트가 실패하는 것을 본 뒤 원복하는 것이다.

- 배치 1 `types.ts`: `Store` 에 `markPurchaseRefunded(paymentId: string, at: string): Promise<Purchase 또는 null>` 을 더하고 주석에 약속 넷을 적는다. 그 결제 아이디의 행에서 `refundedAt` 만 채운다. 이미 채워져 있으면 덮지 않고 원래 행을 돌려준다. 그 결제 아이디의 행이 없으면 null 이다. 다른 열은 바꾸지 않는다. 구현 둘이 함께 지킨다는 문구는 `recordPurchase` 주석을 따른다.
- 배치 1 `file.ts`: `exclusive()` 안에서 `load()` 한 뒤 `paymentId` 가 같은 구매를 찾는다. 없으면 null 이다. `refundedAt` 이 이미 있으면 그 행을 그대로 돌려준다. 없으면 `{ ...existing, refundedAt: at }` 을 저장하고 돌려준다.
- 배치 1 `d1.ts`: `update purchases set refunded_at = ? where payment_id = ? and refunded_at is null returning *` 을 `first<PurchaseRow>()` 로 부른다. 행이 오면 `toPurchase` 로 돌려준다. 안 오면 (이미 환불됐거나 결제 아이디가 없음) `select * from purchases where payment_id = ?` 로 현재 행을 읽어 있으면 돌려주고 없으면 null 이다.
- 배치 1 `db.test.ts`: 기존 `describe.each` 방식 (파일 저장소와 `d1Store(sqliteD1())`)으로 새 describe 를 더한다. 시나리오는 셋이다. 첫째 결제된 구매에 환불 시각을 남기면 그 행의 `refundedAt` 만 채워지고 다른 열과 같은 상품의 다른 대상 행은 그대로다. 둘째 두 번째 호출은 시각을 덮지 않고 처음 시각의 행을 돌려준다. 셋째 없는 결제 아이디에는 null 을 돌려주고 기존 행들이 그대로다. 제목은 결과 한 가지만 쓴다. revert-to-red: d1 SQL 에서 `and refunded_at is null` 을 빼면 둘째가 D1 쪽에서 빨개진다. `file.ts` 에서 "이미 있으면 그대로 돌려준다" 분기를 빼면 둘째가 파일 쪽에서 빨개진다. `where payment_id = ?` 조건을 빼면 첫째가 빨개진다.
- 배치 2 `purchase.ts`: `findUnlockedPurchase(productId, targetId)` 를 `findPurchase` 아래에 더한다. 행이 있고 `!purchase.refundedAt` 이면 행을 아니면 null 을 돌려준다. `isUnlocked` 는 `(await findUnlockedPurchase(...)) !== null` 로 바꾼다. 주석에는 "환불한 구매는 닫힌다. 무료 기간 기록은 열린다. 행이 필요한 화면은 이 함수로 행을 받는다"를 적는다. `findPurchase` 는 그대로 export 한다.
- 배치 2 `purchase.test.ts` (신규): `purchase.ts` 가 끌어오는 Cloudflare 런타임을 막으려고 `vi.hoisted` 와 `vi.mock("../db", ...)` 로 `store()` 가 `findPurchase` 만 가진 가짜를 돌려주게 한다. `vi.mock("../payment/env", ...)` 로 `readPaymentConfig` 도 대체한다. 대체한 협력자가 둘이라 상한 3 미만이다. 시나리오 (V2): 구매 행이 없는 대상은 `isUnlocked` 가 거짓이다. 정산된 구매 (`settled` 참과 결제 아이디가 있고 `refundedAt` 이 null)는 참이다. 무료 기간 기록 (`settled` 거짓과 결제 아이디 null)은 참이다. `refundedAt` 이 채워진 구매는 거짓이다. `findUnlockedPurchase` 는 열린 구매에는 그 행을 환불 행에는 null 을 돌려준다. revert-to-red: `!purchase.refundedAt` 조건을 빼면 환불 구매 케이스가 빨개진다. 조건을 `purchase.settled` 로 바꾸면 무료 기간 기록 케이스가 빨개진다.
- 배치 3 페이지: 결과·궁합 페이지는 import 와 호출 한 줄만 `findUnlockedPurchase` 로 바꾼다. `const unlocked = purchase !== null` (결과 페이지)과 `if (!purchase)` (궁합 페이지)는 그대로 둔다. 환불 행은 `purchase` 가 null 이므로 `receiptForOwner` 가 null 을 낸다. 어차피 잠긴 화면에는 영수증 구획이 없다. 공유 이미지는 `Promise.all` 의 세 번째 값을 `isUnlocked("match-deep", id)` 로 바꾸고 `const unlocked = purchase !== null` 줄을 지운다. 세 파일 모두 `findPurchase` 이름이 import 에도 주석에도 남지 않게 한다.
- 배치 3 `unlockGate.test.ts` (신규): `apps/web/app` 아래 `.ts` 와 `.tsx` 를 재귀로 읽어 (`fileURLToPath(new URL("../../app", import.meta.url))` 와 `readdirSync(..., { recursive: true })`) `\bfindPurchase\b` 가 한 파일에도 없음을 단언한다. `findUnlockedPurchase` 는 단어 경계 때문에 걸리지 않는다. 스캔이 빈 목록으로 통과하지 않게 같은 스캔 함수가 `actions.ts` 에서 `isUnlocked` 를 찾는 대조 케이스를 하나 둔다. revert-to-red: 결과 페이지의 `findUnlockedPurchase` 를 `findPurchase` 로 되돌리면 스캔 케이스가 빨개진다.
- 배치 4 `purchase.ts`: 내부 함수 `isRefundedTarget(productId, targetId)` 가 `Boolean((await findPurchase(productId, targetId))?.refundedAt)` 를 돌려준다. `devAdapter.prepare` 와 `portoneAdapter.prepare` 맨 앞에서 참이면 `{ ok: false }` 를 돌려준다. `blockedAdapter` 는 이미 거절한다. 주석에는 이유를 한 줄로 적는다. 환불 행이 `payment_id` 를 갖고 있어 새 결제가 기록되지 못하므로 돈이 나가기 전에 막는다는 내용이다. 개발용 어댑터에도 같은 거절을 둔다. 안 두면 개발 환경에서 환불한 대상을 열려 할 때 `instant` 가 성공으로 보이는데 화면은 잠긴 어색한 경로가 생긴다.
- 배치 4 `purchase.test.ts`: 배치 2 의 파일에 describe 를 더한다. `readPaymentConfig` 가 돌려주는 값을 케이스마다 바꾼다. 시나리오 (V5): 포트원 설정에서 환불 행이 있는 대상에 `prepare` 하면 `{ ok: false }` 다. 같은 설정에서 행이 없는 대상은 `mode: "window"` 와 `checkout` (금액과 `customData` 에 상품·대상)을 돌려준다. 같은 설정에서 무료 기간 기록만 있는 대상도 `window` 를 돌려준다 (무료 기간 기록이 열린 채라는 회귀 방어). 개발용 설정에서 환불 행이 있으면 `{ ok: false }` 이고 행이 없으면 `instant` 다. 케이스마다 "이 줄을 지우면 이 케이스만 빨개지는가"를 보고 중복이면 합치거나 뺀다. revert-to-red: `isRefundedTarget` 호출을 포트원 `prepare` 에서 빼면 포트원 환불 케이스가 빨개진다. 개발용 `prepare` 에서 빼면 개발용 환불 케이스가 빨개진다.
- 배치 5 `refund-rules.mjs`: 내보내는 것은 `PAYMENT_ID_PATTERN` 과 `EXIT` (`{ OK: 0, USAGE: 1, REFUSED: 2, EXTERNAL: 3, PARTIAL: 4 }`)와 `parseRefundArgs(argv, env)` 와 `judgeRefund({ row, lookup, orphan })` 이다.
  - `parseRefundArgs` 는 `node:util` 의 `parseArgs` (`strict: true`에 위치 인자 하나)로 `<결제 아이디>` · `--reason <문장>` (필수이고 공백 제외 1자 이상 200자 이하) · `--local` 또는 `--remote` (정확히 하나) · `--env <이름>` · `--execute` · `--orphan` · `--help` 를 읽는다.
  - 결과는 `{ ok: true, help: true }` 또는 `{ ok: true, args: { paymentId, reason, target, wranglerEnv, execute, orphan } }` 또는 `{ ok: false, message }` 다. `execute` 와 `orphan` 의 기본값은 거짓이다.
  - `env.PORTONE_API_SECRET` 이 비어 있으면 거절하고 메시지에는 변수 이름만 쓴다.
  - `judgeRefund` 의 `row` 는 D1 열 이름 그대로의 객체 (`product_id`·`target_id`·`amount`·`payment_id`·`refunded_at` 등) 또는 null 이다. `lookup` 은 `{ kind: "found", payment }` 또는 `{ kind: "not_found" }` 다.
  - 결과는 `{ ok: true, mode: "linked" 또는 "orphan" }` 또는 `{ ok: false, code, message }` 다. `code` 는 `nothing_found` · `already_refunded` · `d1_without_payment` · `already_cancelled` · `not_paid` · `bad_amount` · `orphan_needs_flag` · `orphan_has_row` 중 하나다. 판정 순서는 1절 A9 를 따른다.
- 배치 5 `refund-rules.test.mjs`: 모킹이 없다. 후보 케이스는 다음과 같다. 정상 인자는 `execute` 가 거짓이고 `target` 이 맞는다 (V1 의 기본 dry-run). `--local` 과 `--remote` 가 둘 다 없거나 둘 다 있으면 거절한다. `--reason` 이 없거나 공백뿐이면 거절한다. 결제 아이디에 따옴표 · 세미콜론 · 공백이 있으면 거절한다 (주입). `PORTONE_API_SECRET` 이 없으면 거절하고 메시지에 변수 이름은 있고 값은 없다. 알 수 없는 플래그는 거절한다. 판정은 V4 (a)(b)(c)(d) 각각의 `code` 와 `not_paid` (`READY`)와 `orphan_has_row` 와 정상 두 가지 (`linked`·`orphan`)다. 순서 케이스도 하나 둔다. D1 에 환불 시각이 있으면 포트원이 `PAID` 여도 `already_refunded` 가 먼저다. 같은 분기를 타는 케이스는 하나만 남긴다. revert-to-red: `execute` 기본값을 참으로 바꾸면 정상 인자 케이스가 빨개진다. `already_refunded` 검사를 `not_paid` 뒤로 옮기면 순서 케이스가 빨개진다. `--local`/`--remote` 검사를 빼면 해당 케이스가 빨개진다.
- 배치 6 `refund-run.mjs`: `runRefund(args, deps)` 는 `Promise<{ exitCode, lines }>` 를 돌려준다. `deps` 는 `{ portone: { getPayment(id), cancelPayment(id, body) }, d1: { findByPaymentId(id), markRefunded(id, at), markRefundedSql(id, at) }, now: Date }` 다. 흐름은 A9 를 따른다.
  - `at` 은 `now.toISOString()` 을 한 번 만들어 계획 출력과 기록에 같이 쓴다.
  - D1 조회가 던지거나 포트원 조회가 `error` 면 종료 코드 3 이다.
  - 거절이면 종료 코드 2 와 이유 줄을 낸다. `already_cancelled` 인데 D1 행이 있으면 "D1 에는 환불 기록이 없다 필요하면 아래 SQL" 과 `markRefundedSql` 결과 줄을 더한다.
  - 계획 출력에는 결제 아이디와 포트원 상태·채널 종류·금액·통화와 사유가 들어간다. 대상은 `상품 / 대상` 으로 D1 행 기준이고 `--orphan` 이면 `customData` 를 읽어 보이며 못 읽으면 "읽을 수 없음"이다. 바뀔 D1 행은 행의 `id`·`product_id`·`target_id`·`amount`·`payment_id` 와 "`refunded_at` 이 비어 있다가 `at` 으로 바뀐다"는 줄과 SQL 이다. `--orphan` 이면 "D1 은 바꾸지 않는다"가 들어간다. 어느 D1 인지 (`--local` 또는 `--remote` 와 `--env`)도 들어간다.
  - `--execute` 가 아니면 "dry-run: 아무것도 바꾸지 않았다" 줄을 내고 종료 코드 0 으로 끝낸다.
  - `--execute` 이면 `cancelPayment(paymentId, { reason, currentCancellableAmount: payment.amount.total })` 를 한 번 부른다. 결과가 `error` 이거나 `FAILED` 면 종료 코드 3 이다 (취소 여부를 모를 수 있으니 포트원 콘솔을 확인하라는 줄). `REQUESTED` 면 종료 코드 4 와 판정 요약 3번의 안내다.
  - `SUCCEEDED` 이고 `--orphan` 이면 D1 을 건드리지 않고 종료 코드 0 이다. 아니면 `markRefunded(paymentId, at)` 를 한 번 부른다. 돌려받은 행의 `refunded_at` 이 `at` 이면 완료 (종료 코드 0과 "결과 페이지에서 리포트가 잠겼는지 확인하라"는 줄)다. 다른 시각이면 "이미 기록돼 있어 덮지 않았다" 줄과 종료 코드 0 이다. null 이거나 던지면 종료 코드 4 와 판정 요약 4번의 안내 (포트원 취소는 끝났고 직접 실행할 SQL)다.
- 배치 6 `refund-run.test.mjs`: 가짜 포트원과 가짜 D1 두 개만 쓴다. 출력은 반환값이라 대체할 장치가 없다. 시나리오는 다음과 같다. V1 dry-run 에서 `cancelPayment` 와 `markRefunded` 호출이 0회이고 줄에 결제 아이디 · `1000` · 상품과 대상 · `refunded_at` 이 있다. V1 `--execute` 에서 `cancelPayment` 가 그 결제 아이디로 1회 불리고 이어서 `markRefunded` 가 1회 불린다 (`vi.fn` 호출 순서로 확인)에 종료 코드는 0 이다. V4 (a)(b)(c) 에서 `markRefunded` 0회와 이유 줄과 0 이 아닌 종료 코드다. V4 (d) 는 `--orphan` 없이 `cancelPayment` 0회와 종료 코드 2 이고 `--orphan --execute` 에서는 `cancelPayment` 1회와 `markRefunded` 0회다. 추가로 `REQUESTED` 이면 `markRefunded` 0회와 종료 코드 4 다. 취소가 `SUCCEEDED` 인데 `markRefunded` 가 던지면 종료 코드 4 와 SQL 줄이 나온다. revert-to-red: dry-run 분기를 지우면 V1 dry-run 이 빨개진다. `--orphan` 에서도 `markRefunded` 를 부르게 바꾸면 V4 (d) 가 빨개진다. `REQUESTED` 를 성공으로 취급하게 바꾸면 `REQUESTED` 케이스가 빨개진다.
- 배치 7 `refund-adapters.mjs`:
  - `selectPurchaseSql(paymentId)` 와 `markRefundedSql(paymentId, at)` 는 형식 검사 (`PAYMENT_ID_PATTERN` 과 `at` 의 `^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$`)가 어긋나면 던진다. 통과하면 값을 작은따옴표로 감싼 SQL 을 돌려준다.
  - `createPortoneClient({ apiSecret, fetchImpl = fetch })` 의 `getPayment(id)` 는 `GET https://api.portone.io/payments/${encodeURIComponent(id)}` 에 `Authorization: PortOne ${apiSecret}` 를 실어 `portoneClient.ts` 와 같은 모양으로 부른다. 200 이면 `{ kind: "found", payment }` 이고 404 면 `{ kind: "not_found" }` 다. 그 밖 (네트워크 오류 · 401 · 403 · 5xx · 본문 파싱 실패)은 `{ kind: "error", message }` 이며 메시지에 상태 코드는 있어도 비밀은 없다.
  - `cancelPayment(id, { reason, currentCancellableAmount })` 는 `POST .../cancel` 에 JSON 본문 `{ reason, requester: "ADMIN", currentCancellableAmount }` 와 `Content-Type: application/json` 과 `AbortSignal.timeout(30000)` 으로 부른다. 응답 `cancellation.status` 가 `SUCCEEDED` · `REQUESTED` · `FAILED` 면 `{ kind: "ok", status }` 다. 그 밖이거나 비정상 응답이면 `{ kind: "error", message }` 다.
  - `createWranglerD1({ target, wranglerEnv, exec, cwd })` 는 A6 의 인자 배열로 `exec("npx", args, { cwd })` 를 부른다 (기본 `exec` 는 `execFile` 을 감싼 것). 표준 출력 JSON 의 첫 요소 `results` 를 읽는다. JSON 이 아니거나 `success` 가 거짓이면 던진다. `findByPaymentId` 는 첫 행 또는 null 이다. `markRefunded` 는 update 결과 행이 있으면 그 행을 돌려주고 없으면 select 로 현재 행 또는 null 을 돌려준다. `markRefundedSql` 은 계획 출력용으로도 노출한다.
- 배치 7 `refund-adapters.test.mjs`: 세 축으로 나눈다. 첫째 포트원 클라이언트 (가짜 `fetchImpl`)는 조회와 취소의 주소 · 메서드 · 헤더 · 본문과 404 의 `not_found` 와 401 의 `error` 와 취소 응답 세 상태와 모양이 이상한 응답을 본다. 둘째 SQL 은 `sqliteD1()` (실제 SQLite 에 migrations 적용)에서 `markRefundedSql` 을 돌려 V3 와 같은 세 의미를 확인한다. 해당 결제 아이디의 행에서 `refunded_at` 만 채워지고 두 번째 호출은 시각을 덮지 않고 없는 결제 아이디는 아무것도 바꾸지 않는다. 같은 시나리오를 `d1Store(sqliteD1()).markPurchaseRefunded` 에도 돌려 최종 상태가 같은지 맞춘다. 따옴표와 세미콜론이 든 결제 아이디와 형식이 틀린 시각은 던진다. 셋째 wrangler 어댑터 (가짜 `exec`)는 `--local` 또는 `--remote` 와 `--env` 유무와 `--json` 과 `--command` 값이 한 개의 인자로 들어가는지와 출력 파싱과 실패 시 던짐을 본다. revert-to-red: SQL 에서 `and refunded_at is null` 을 빼면 둘째의 덮어쓰기 케이스가 빨개진다. 형식 검사를 빼면 주입 케이스가 빨개진다. 헤더 스킴을 `Bearer` 로 바꾸면 첫째가 빨개진다.
- 배치 8 `refund.mjs`: 파일 머리말에 적을 내용은 다음과 같다.
  - 한 줄 설명과 사용법 (인자 · `--local`/`--remote` 필수 · `--execute` · `--orphan` · `--env`).
  - 환경 변수 `PORTONE_API_SECRET` (셸 기록에 남지 않게 `read -rs` 로 넣는 방법).
  - 운영 절차 네 단계. 첫째 요청 접수: 문의 메일에서 결제 아이디와 사유를 확인하고 접수 시각을 적는다 (3영업일 안에 처리). 둘째 dry-run: 출력의 결제 아이디 · 금액 · 대상 · 채널 종류 (`LIVE`/`TEST`)를 요청과 맞춰 본다. 셋째 실행: 같은 명령에 `--execute` 를 붙인다. 넷째 확인: 포트원 콘솔의 취소 내역과 D1 `refunded_at` (select 예시 한 줄)과 결과 페이지가 다시 잠겼는지를 본다.
  - 종료 코드 표 (0에서 4)와 종료 코드 4 일 때 할 일. REQUESTED 면 포트원 콘솔에서 완료를 보고 웹훅 또는 출력된 SQL 로 기록한다. 기록 실패면 출력된 SQL 을 같은 D1 에 직접 실행한다.
  - 에이전트는 `--remote --execute` 를 사용자 승인 없이 돌리지 않는다는 한 줄.
  - 조회 호출은 `apps/web/lib/payment/portoneClient.ts` 와 같은 모양으로 맞춰 두었으니 한쪽을 고치면 다른 쪽도 본다는 한 줄.
  - `main(argv, env)` 는 `parseRefundArgs` → 도움말 또는 사용법 출력 (종료 코드 1) → 어댑터 만들기 → `runRefund` → 줄 출력 → 종료 코드 반환이다. 파일 끝에 `check-locale.mjs` 와 같은 진입 가드를 두고 `process.exitCode` 로 끝낸다.
- 배치 8 `refund.test.mjs`: `spawnSync(process.execPath, [스크립트 경로, ...인자], { env })` 로 자식 프로세스를 띄운다. 환경은 `PATH` 만 넘기고 케이스에 필요한 변수만 더한다. 첫째 인자 없이 실행하면 종료 코드 1 과 사용법 출력이 나온다. 둘째 `PORTONE_API_SECRET=dummy` 에 결제 아이디와 `--reason` 은 있고 `--local`/`--remote` 가 없으면 종료 코드 1 이다. 두 케이스 모두 포트원과 wrangler 를 부르기 전에 끝나므로 네트워크를 쓰지 않는다. 케이스는 이 둘을 넘기지 않는다. revert-to-red: `--local`/`--remote` 검사를 빼면 둘째가 빨개진다. 인자 없는 실행이 사용법을 내지 않게 바꾸면 첫째가 빨개진다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 5 | unit | `refund-rules.test.mjs`: 정상 인자를 `parseRefundArgs` 에 넣으면 `execute` 가 거짓이다 (`--execute` 를 안 주면 dry-run). `--local` 과 `--remote` 가 둘 다 없거나 둘 다 있으면 거절한다 | 환불 스크립트의 핵심 함수에 모의 포트원·모의 D1 을 주입한 단위 테스트에서, `--execute` 없이(dry-run) 돌리면 포트원 취소 함수와 D1 쓰기 함수가 한 번도 불리지 않고 취소할 결제 아이디·금액·대상·바뀔 D1 행이 출력에 있다. `--execute` 를 주면 취소 함수가 그 결제 아이디로 한 번, 이어서 D1 기록 함수가 한 번 불린다. |
| V1 | 6 | unit | `refund-run.test.mjs`: 가짜 포트원 (상태 `PAID` 에 금액 1000)과 가짜 D1 (행 있음)을 주입한다. dry-run 에서 `cancelPayment` 와 `markRefunded` 호출 0회이고 `lines` 에 결제 아이디와 `1000` 과 상품·대상과 `refunded_at` 이 있으며 종료 코드 0 이다. `--execute` 에서 `cancelPayment` 가 그 결제 아이디로 1회 불리고 이어서 `markRefunded` 가 1회 불린다 (호출 순서 단언) | 환불 스크립트의 핵심 함수에 모의 포트원·모의 D1 을 주입한 단위 테스트에서, `--execute` 없이(dry-run) 돌리면 포트원 취소 함수와 D1 쓰기 함수가 한 번도 불리지 않고 취소할 결제 아이디·금액·대상·바뀔 D1 행이 출력에 있다. `--execute` 를 주면 취소 함수가 그 결제 아이디로 한 번, 이어서 D1 기록 함수가 한 번 불린다. |
| V2 | 2 | unit | `purchase.test.ts`: 가짜 저장소로 `isUnlocked` 를 부른다. `refundedAt` 이 채워진 구매는 거짓이다. `refundedAt` 이 null 인 정산 구매는 참이다. `settled` 거짓에 결제 아이디 null 인 무료 기간 기록은 참이다. 행이 없으면 거짓이다. `findUnlockedPurchase` 는 열린 구매에 행을 환불 행에 null 을 돌려준다 | `isUnlocked` 단위 테스트에서 `refundedAt` 이 채워진 구매는 거짓이고, `refundedAt = null` 인 정산 구매와 `settled = 0` 무료 기간 기록은 참이다. 결과·궁합 페이지와 공유 이미지가 잠금 여부를 `isUnlocked` 로만 판단하는 것을 `grep -rn "findPurchase" apps/web/app` 출력에서 잠금 판단용 직접 호출이 0건인 것으로 확인한다(영수증 화면처럼 행 내용이 필요한 호출은 예외로 PR 본문에 나열). <!-- style-exempt: task V 원문 인용 --> |
| V2 | 3 | static | `unlockGate.test.ts`: `apps/web/app` 아래 `.ts` 와 `.tsx` 소스를 읽어 `\bfindPurchase\b` 가 0건임을 단언한다 (grep 확인을 CI 검사로 만든 것). 대조 케이스로 같은 스캔이 `actions.ts` 에서 `isUnlocked` 를 찾는다. 예외 목록 (PR 본문): 결과 페이지와 궁합 페이지가 `findUnlockedPurchase` 로 행을 받는다 (`settled` 와 영수증) | `isUnlocked` 단위 테스트에서 `refundedAt` 이 채워진 구매는 거짓이고, `refundedAt = null` 인 정산 구매와 `settled = 0` 무료 기간 기록은 참이다. 결과·궁합 페이지와 공유 이미지가 잠금 여부를 `isUnlocked` 로만 판단하는 것을 `grep -rn "findPurchase" apps/web/app` 출력에서 잠금 판단용 직접 호출이 0건인 것으로 확인한다(영수증 화면처럼 행 내용이 필요한 호출은 예외로 PR 본문에 나열). <!-- style-exempt: task V 원문 인용 --> |
| V3 | 1 | unit | `db.test.ts` 의 `describe.each` (파일 저장소와 `d1Store(sqliteD1())`): 결제된 구매에 `markPurchaseRefunded` 를 부르면 그 결제 아이디 행의 `refundedAt` 만 채워지고 다른 열과 다른 행은 그대로다. 두 번째 호출은 처음 시각을 덮지 않는다. 없는 결제 아이디는 null 이다 | 저장소 계약 테스트(파일·D1(`sqliteD1` 시험 도구) 둘 다)에서 `markPurchaseRefunded` 가 해당 결제 아이디 행의 `refunded_at` 만 채우고, 두 번째 호출은 시각을 덮지 않으며, 없는 결제 아이디에는 "없음"을 돌려준다. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 1 | static | `Store` 인터페이스에 메서드를 더하면 `d1Store` 와 `fileStore` 중 하나가 빠졌을 때 `tsc --build` 가 막는다 (게이트 래퍼의 `typecheck`) | 저장소 계약 테스트(파일·D1(`sqliteD1` 시험 도구) 둘 다)에서 `markPurchaseRefunded` 가 해당 결제 아이디 행의 `refunded_at` 만 채우고, 두 번째 호출은 시각을 덮지 않으며, 없는 결제 아이디에는 "없음"을 돌려준다. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 7 | unit | `refund-adapters.test.mjs`: 스크립트가 쓰는 기록 SQL 을 `sqliteD1()` 에서 돌려 같은 세 의미를 확인하고 같은 시나리오의 `d1Store` 최종 상태와 맞춘다 (기록 SQL 이 `d1.ts` 와 어긋나지 않는지) | 저장소 계약 테스트(파일·D1(`sqliteD1` 시험 도구) 둘 다)에서 `markPurchaseRefunded` 가 해당 결제 아이디 행의 `refunded_at` 만 채우고, 두 번째 호출은 시각을 덮지 않으며, 없는 결제 아이디에는 "없음"을 돌려준다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 5 | unit | `refund-rules.test.mjs`: `judgeRefund` 에 (a) 행 없음에 포트원 `not_found` 를 넣으면 `nothing_found` (b) `refunded_at` 이 있는 행이면 `already_refunded` (c) 포트원 `CANCELLED` 면 `already_cancelled` (d) 행 없음에 `PAID` 에 `orphan` 거짓이면 `orphan_needs_flag` 가 나온다. 판정 순서 (환불 시각이 있으면 포트원 `PAID` 여도 `already_refunded` 먼저)와 `orphan_has_row` 도 본다 | 실패 경로 단위 테스트에서 (a) D1 에도 포트원에도 없는 결제 아이디, (b) 이미 `refunded_at` 이 있는 결제, (c) 포트원 조회 상태가 이미 취소인 결제는 D1 쓰기 함수를 부르지 않고 이유를 출력하며 0 이 아닌 종료 코드를 돌려준다. (d) 포트원에는 있고 D1 에 없는 PAID 결제는 `--orphan` 없이는 거절되고, `--orphan --execute` 에서는 포트원 취소만 불리고 D1 쓰기는 불리지 않는다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 6 | unit | `refund-run.test.mjs`: (a)(b)(c) 각각 `markRefunded` 0회와 `cancelPayment` 0회에 `lines` 에 이유가 있고 종료 코드가 0 이 아니다. (d) `--orphan` 없이 `--execute` 를 줘도 `cancelPayment` 0회와 종료 코드 2 다. `--orphan --execute` 에서는 `cancelPayment` 1회와 `markRefunded` 0회에 종료 코드 0 이다 | 실패 경로 단위 테스트에서 (a) D1 에도 포트원에도 없는 결제 아이디, (b) 이미 `refunded_at` 이 있는 결제, (c) 포트원 조회 상태가 이미 취소인 결제는 D1 쓰기 함수를 부르지 않고 이유를 출력하며 0 이 아닌 종료 코드를 돌려준다. (d) 포트원에는 있고 D1 에 없는 PAID 결제는 `--orphan` 없이는 거절되고, `--orphan --execute` 에서는 포트원 취소만 불리고 D1 쓰기는 불리지 않는다. <!-- style-exempt: task V 원문 인용 --> |
| V5 | 4 | unit | `purchase.test.ts`: 포트원 설정에서 환불 행이 있는 대상에 `prepare` 하면 `{ ok: false }` 이고 `checkout` 이 없다. 환불되지 않은 대상 (행 없음과 무료 기간 기록)은 `mode: "window"` 와 `checkout` 을 준다. 개발용 설정도 환불 행이면 거절하고 아니면 `instant` 다 | 환불된 행이 있는 대상에 `prepare` 를 부르면 결제창 정보를 주지 않고 거절하는 것(`ok: false`)을 `purchase.ts` 단위 테스트로 확인한다. 환불되지 않은 대상은 지금처럼 결제창 정보를 준다. |

task 의 V1 부터 V5 까지 모두 위 표에 있다. `out-of-scope` 로 뺀 V 는 없다.

## 5. 리스크·트레이드오프

- 리스크 (외부 인터페이스 두 곳을 실물 없이 쓴다): 포트원 취소 API 와 `wrangler d1 execute --json` 출력은 이 세션에서 실물로 확인하지 못했다 (판정 요약 남은 위험 첫째와 둘째). 대응: 두 호출을 `refund-adapters.mjs` 한 파일에 가둔다. 실물이 다르면 그 파일의 요청 본문 · 인자 배열 · 파서만 고친다. 판정과 흐름 (배치 5와 6)은 어댑터 모양과 무관하다. 확인은 TASK-6 의 개발 서버 테스트 키 취소와 `--local` select·update 로 한다 (미결 사안 4와 5). PR 본문에 "취소 API 스펙은 MCP 확인 못 함 — 사람이 테스트 키로 TASK-6 에서 확인"을 적는다.
- 리스크 (조회 호출이 두 벌): `.mjs` 는 `portoneClient.ts` 를 import 할 수 없어 조회 호출이 두 군데에 있다. 대응: 주소 · 헤더 스킴 · 오류 처리 모양을 같게 쓰고 스크립트 머리말에 상호 참조를 적는다. 결제 아이디 정규식도 `confirm.ts` 와 같은 값이다. 한쪽만 고치면 어긋날 수 있다는 점을 PR 본문에 적는다.
- 리스크 (환불 중간 상태): 취소는 끝났는데 D1 기록이 안 된 상태 (종료 코드 4)에서 같은 명령을 다시 돌리면 "이미 취소"로 거절된다. 기록할 방법은 SQL 직접 실행뿐이다. 대응: 그 SQL 을 출력에 그대로 넣고 머리말에 절차를 적는다. 전용 플래그는 범위 밖으로 두었다 (미결 사안 3).
- 리스크 (`prepare` 거절 문구): 영구 거절인데 "잠시 뒤에 다시 시도해 주세요" 문구가 나간다. 대응: 새 번역 키 금지가 task 의 결정이라 그대로 두고 미결 사안 2 로 올린다.
- 리스크 (공유 이미지 캐시): 궁합 공유 그림은 열린 상태에서 점수를 보여 준다. 환불 직후 이미 만들어진 그림이 외부에 캐시돼 있으면 한동안 남는다. 대응: 코드로는 못 지운다. 새로 요청하는 쪽은 `isUnlocked` 가 거짓이라 "??" 그림을 받는다.
- 리스크 (batch 크기): 배치 6과 7은 코드와 테스트를 합치면 200줄을 넘길 수 있다. 대응: 워커가 코드 줄 (테스트 제외)이 200줄을 넘기면 7 을 포트원 클라이언트와 wrangler 어댑터 둘로 쪼갠다. 파일 수는 모든 batch 가 5개 이하다.
- 트레이드오프 (잠금 판단 모양): 결과·궁합 페이지의 호출을 `isUnlocked` 만으로 하면 `settled` 와 영수증을 위해 행을 다시 읽어야 한다. 그래서 행을 돌려주는 `findUnlockedPurchase` 를 두고 `isUnlocked` 를 그 위에 얹었다. 화면에서 `findPurchase` 를 직접 못 쓰게 소스 스캔으로 막았다. 다음 화면이 `!== null` 로 판단하는 같은 실수를 하면 CI 가 걸린다.
- 트레이드오프 (SQL 두 벌): 기록 SQL 이 `d1.ts` 와 스크립트 두 군데에 있다 (`.mjs` 가 TS 를 못 쓴다). 대응: 배치 7 의 의미 일치 테스트가 같은 시나리오를 두 SQL 에 돌려 어긋나면 빨개진다.
- fan-in (공용 심볼 영향):
  - `Store` 인터페이스에 메서드를 더한다. 구현은 `d1Store` (`d1.ts` 87줄)와 `fileStore` (`file.ts` 79줄) 둘이고 둘 다 이 task 가 같이 고친다. `Store` 전체 모양으로 객체를 만들어 쓰는 곳은 없다. 테스트 쪽은 `Pick` 으로 좁힌 `SettleStore`·`ConfirmStore` 이거나 `as unknown as Store` (`retention.test.ts`)라서 컴파일에 영향이 없다. 단일 파일 Grep 으로 확인했다 (`: Store` · `as Store` · `satisfies Store` · `implements Store`).
  - `isUnlocked` 호출자는 `apps/web/app/actions.ts` 한 곳이다 (131줄). `apps/web/app` 의 `findPurchase` 호출자는 세 곳이다 (결과 페이지 69줄과 궁합 페이지 76줄과 궁합 공유 이미지 87줄). 모두 이 task 에서 바꾼다. caller 가 5 이하라 batch 분할이나 호환 전략이 필요 없다.
  - graphify skip 사유: 쓸 수 있는 그래프가 메인 체크아웃의 오래된 `.planning/graphify-out/graph.json` 하나뿐이다 (worktree 에는 없다). 그 그래프에서 `graphify explain isUnlocked` 는 `contains` 간선 하나만 보였고 줄 번호도 현재 파일과 어긋난다 (18줄 대 실제 29줄). 대조군으로 호출된다고 아는 `settlePayment` (`confirm.ts` 가 부른다)도 같은 모양으로 호출자 0이 나왔다. 호출 간선이 없는 그래프라 caller 0 의 근거가 못 된다. 위 호출자 목록은 직접 Grep 결과로 대신한다.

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
| 1 | V3(unit) 충족 · unit apps/web/lib/__tests__/db.test.ts (describe.each 로 파일·D1 두 구현에서 시나리오 3개: 해당 결제 아이디 행의 refundedAt 만 채움 · 두 번째 호출은 처음 시각을 덮어쓰지 않음 · 없는 결제 아이디는 null)<br>V3(static) 충족 · static `corepack pnpm typecheck` (`Store` 에 메서드를 더하고 `d1Store`·`fileStore` 둘 다 구현해 통과)<br>래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` 결과 GATE_VERIFY_RESULT=green checks=5 | skip: 메인 체크아웃의 `.planning/graphify-out/graph.json` 으로 `graphify explain` 을 돌렸다. `Store` 노드에는 `contains` 간선 1개뿐이다. 대조군 `settlePayment` 도 같은 모양이라 caller 0 은 판정 불가다. 직접 Grep 으로 대신했다. `Store` 구현은 `d1Store`·`fileStore` 둘이고 둘 다 이 batch 가 고쳤다. 나머지 사용처는 인자 타입(`index.ts`·`retention.ts`)과 `Pick<Store, ...>`(`confirm.ts`)와 `as unknown as Store`(`retention.test.ts`)라 메서드를 더해도 컴파일에 영향이 없다. caller 5 이하 | 3회 돌려 모두 빨강이었고 원복 뒤 green.<br>1) d1.ts 에서 `and refunded_at is null` 제거. 판별자 `grep -c "refunded_at is null" d1.ts` 1→0. D1 저장소 "이미 환불 시각이 있는 결제에 다시 남기면…" 빨강 (expected 2026-10-09 received 2026-10-10)<br>2) file.ts 에서 `if (existing.refundedAt) return existing;` 제거. 판별자 `grep -c "existing.refundedAt" file.ts` 1→0. 파일 저장소 같은 케이스 빨강<br>3) d1.ts 에서 `where payment_id = ?` 를 `where ? is not null` 로 교체. 판별자 `grep -c "where ? is not null" d1.ts` 0→1. D1 저장소 케이스 1(다른 행이 바뀜)과 케이스 3(pay-9 에 행이 돌아옴) 2건 빨강. 파일 저장소에는 이 변이에 해당하는 줄이 없다<br>원복 뒤 래퍼 green. 트리 해시가 첫 green 과 같다 (tree=894d4673…) | - 테스트: apps/web/lib/__tests__/db.test.ts ← V3 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 2·화면 동작 0<br>- 테스트 이름: 제목 4개(it 3·describe 1) 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 3개 = 케이스 3개 모두 V3·결함 종류 대응 (1 null 빈값: 비어 있는 환불 시각을 그 행에만 채움 / 2 판정 순서: 이미 환불이면 덮어쓰기 전에 멈춤 / 3 null 빈값: 없는 결제 아이디). 전제·동작이 같아도 결과가 달라 나눈 채 둠. `set` 에 다른 열을 더하는 변이는 1만 잡고 없는 아이디에 첫 행을 돌려주는 변이는 3만 잡아 서로 대신하지 못한다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V2(unit) 충족 · unit apps/web/lib/__tests__/purchase.test.ts (isUnlocked 4케이스: 행 없음 거짓 · 환불하지 않은 정산 구매 참 · 무료 기간 기록 참 · 환불 시각이 채워진 구매 거짓 / findUnlockedPurchase 2케이스: 열린 구매는 저장된 행 그대로 · 환불 행은 null)<br>V2(static) 페이지 교체와 `findPurchase` 소스 스캔은 batch 3 몫이라 이 batch 에서 satisfied 로 적지 않는다<br>래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` 결과 GATE_VERIFY_RESULT=green checks=5 | skip: `.planning/graphify-out/graph.json` 으로 `graphify explain isUnlocked` 를 돌렸다. `contains` 간선 1개뿐이고 줄 번호(L18)도 편집 전 실제 29줄과 어긋난다. 대조군 `confirmPortonePayment` 도 같은 모양이라 caller 0 은 판정 불가다. 직접 Grep 으로 대신했다. `isUnlocked` 호출자는 `apps/web/app/actions.ts` 131줄 한 곳이다. 시그니처는 그대로고 환불한 구매에서만 거짓이 나온다. `findUnlockedPurchase` 는 신규 export 라 기존 호출자가 없다. caller 5 이하 | 4회 돌려 모두 빨강이었고 원복 뒤 green.<br>1) `!purchase.refundedAt` 조건 제거(`purchase ? purchase : null`). 판별자 `grep -c "!purchase.refundedAt" purchase.ts` 1→0. 2건 빨강: isUnlocked "환불 시각이 채워진 구매는 거짓이다"와 findUnlockedPurchase "환불 시각이 채워진 구매는 null 을 돌려준다"<br>2) 조건을 `purchase.settled` 로 교체. 판별자 `grep -c "purchase.settled ? purchase" purchase.ts` 0→1. 합계 3건 빨강. 출력에서 직접 본 것은 findUnlockedPurchase 환불 null 이고 나머지 둘(무료 기간 기록 참·isUnlocked 환불 거짓)은 코드상 그렇다. 앞부분 출력이 잘렸다<br>3) isUnlocked 만 옛 판정 `(await findPurchase(...)) !== null` 로 복귀. 판별자 `grep -c "await findUnlockedPurchase(" purchase.ts` 1→0. isUnlocked 환불 거짓 1건만 빨강<br>4) 열린 구매의 행을 바꿔 돌려줌(`{ ...purchase, settled: false }`). 판별자 `grep -c "...purchase, settled: false" purchase.ts` 0→1. findUnlockedPurchase "저장된 행 그대로 돌려준다" 1건만 빨강<br>원복 뒤 래퍼 green. 트리 해시가 첫 green 과 같다 (tree=f990291c…) | - 테스트: apps/web/lib/__tests__/purchase.test.ts ← V2 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 6·화면 동작 0<br>- 테스트 이름: 제목 8개(it 6·describe 2) 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 6개 = 케이스 6개 모두 V2·null 빈값 대응. 변이 4개로 갈랐다. isUnlocked 환불 거짓과 findUnlockedPurchase 환불 null 은 변이 3 이 앞의 것만 잡아 서로 대신하지 못하고 행 그대로 돌려주는 케이스는 변이 4 만 잡는다. 무료 기간 기록 참은 변이 2 가 문다. 대체한 협력자는 저장소와 결제 설정 읽기 둘이라 상한 3 미만이다(결제 설정 읽기는 이 batch 에서 호출되지 않고 Cloudflare 런타임을 불러오지 않게 막기만 한다)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V2(static) 충족 · static apps/web/lib/__tests__/unlockGate.test.ts (grep 확인을 소스 스캔으로 바꿈: apps/web/app 아래 .ts·.tsx 에서 findPurchase 0건 / 대조 케이스: 같은 스캔이 actions.ts 의 isUnlocked 사용을 찾음)<br>페이지 교체 반영: 결과 페이지(69줄)와 궁합 페이지(76줄)는 findUnlockedPurchase 로 행을 받고 궁합 공유 이미지(87줄)는 isUnlocked 로 참거짓만 받는다. 세 파일 모두 findPurchase 이름이 import 에도 주석에도 남지 않았다<br>V2(unit) 는 batch 2 에서 충족<br>래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` 결과 GATE_VERIFY_RESULT=green checks=5 | skip: 이 batch 는 export 시그니처를 바꾸지 않고 호출하는 쪽 세 파일의 import 와 호출만 바꿨다. 그래도 `graphify explain --graph .planning/graphify-out/graph.json` 으로 findUnlockedPurchase·isUnlocked 를 돌렸다. 둘 다 purchase.ts 의 `contains` 간선 1개뿐이고 줄 번호도 실제와 어긋난다(L18 대 34, L21 대 39). 대조군 confirmPortonePayment 도 같은 모양이라 caller 0 은 판정 불가다. 직접 Grep 으로 대신했다. apps/web/app 에서 isUnlocked 는 actions.ts 131줄과 opengraph-image.tsx 87줄, findUnlockedPurchase 는 결과 페이지 69줄과 궁합 페이지 76줄, findPurchase 는 0건. caller 5 이하 | 3회 돌려 모두 빨강이었고 원복 뒤 green.<br>1) 결과 페이지의 import·호출을 findUnlockedPurchase 에서 findPurchase 로 복귀. 판별자 `grep -c findPurchase result/[id]/page.tsx` 0→2. 스캔 케이스만 빨강 (received `[locale]/result/[id]/page.tsx`)<br>2) 궁합 공유 이미지를 옛 형태(findPurchase + `purchase !== null`)로 복귀. 판별자 `grep -c findPurchase opengraph-image.tsx` 0→2. 스캔 케이스만 빨강 (received `[locale]/match/[id]/opengraph-image.tsx`)<br>3) 테스트의 스캔 필터를 `/\.tsx?$/` 에서 `/\.nope$/` 로 바꿔 스캔 결과를 빈 목록으로 만듦. 판별자 `grep -c "\.nope" unlockGate.test.ts` 0→1. 대조 케이스만 빨강 (expected [] to include 'actions.ts'). 스캔 케이스는 빈 목록이라 통과하므로 대조 케이스가 없으면 이 변이는 못 잡는다<br>원복 뒤 래퍼 green. 트리 해시가 첫 green 과 같다 (tree=b0c43d4a…) | - 테스트: apps/web/lib/__tests__/unlockGate.test.ts ← V2 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1 (둘째 케이스는 첫째 부정 단언의 양성 대조라 결함 종류를 따로 세지 않았다. 페이지를 렌더하는 테스트는 협력자가 3 이상이라 소스 스캔 static 으로 대신했다)<br>- 테스트 이름: 제목 3개(it 2·describe 1) 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개. 첫째는 V2·화면 동작(결과·궁합 페이지와 공유 이미지의 열림 게이트가 환불한 구매를 닫는 함수를 거친다). 둘째는 0건 단언이 빈 스캔으로 통과하지 않게 하는 양성 대조다. 변이 3개로 갈랐다. 페이지·이미지를 옛 호출로 되돌리는 변이는 첫째만 잡고 스캔 필터를 비우는 변이는 둘째만 잡아 서로 대신하지 못한다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V5(unit) 충족 · unit apps/web/lib/__tests__/purchase.test.ts (결제 준비(prepare) 5케이스: 포트원 설정에서 환불한 대상은 `{ ok: false }` 이고 checkout 이 없음 · 포트원 설정에서 구매 행이 없는 대상은 window 와 checkout(금액 1000, customData 에 상품·대상) · 포트원 설정에서 무료 기간 기록만 있는 대상도 window · 개발용 설정에서 환불한 대상은 거절 · 개발용 설정에서 구매 행이 없는 대상은 instant)<br>`actions.ts` 144줄의 `!prepared.ok` 분기가 `payUnavailable` 문구로 응답하는 것은 읽어서 확인했다(고치지 않음)<br>래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` 결과 GATE_VERIFY_RESULT=green checks=5 | skip: export 시그니처는 그대로고(`paymentAdapter()` 반환 타입 `PaymentAdapter` 불변) 새로 둔 `isRefundedTarget` 은 export 하지 않는다. 그래도 `graphify explain --graph .planning/graphify-out/graph.json` 으로 PaymentAdapter 를 돌렸다. `contains` 간선 1개뿐이고 줄 번호(L49)가 실제(79)와 어긋난다. 대조군 confirmPortonePayment 도 같은 모양이라 caller 0 은 판정 불가다. 직접 Grep 으로 대신했다. `paymentAdapter()` 호출자는 actions.ts 136줄·결제 복귀 route 37줄·결과 페이지 71줄·궁합 페이지 77줄 넷이고 `.prepare(` 호출은 actions.ts 137줄 한 곳이다. 거절은 기존 `payUnavailable` 분기로 흐른다. caller 5 이하 | 5회 돌려 모두 정확히 1건씩 빨강이었고 원복 뒤 green.<br>1) 포트원 `prepare` 에서 `isRefundedTarget` 호출 제거. 판별자 `grep -c isRefundedTarget purchase.ts` 3→2. "포트원 설정에서 환불한 대상이면 결제창 정보 없이 거절한다" 1건 빨강 (received ok true window)<br>2) 개발용 `prepare` 에서 호출 제거. 판별자 같은 grep 3→2. "개발용 설정에서 환불한 대상이면 거절한다" 1건 빨강 (received instant)<br>3) `isRefundedTarget` 을 `Boolean(await findPurchase(...))` 로 바꿔 행이 있으면 환불로 취급. 판별자 `grep -c "?.refundedAt" purchase.ts` 1→0. "포트원 설정에서 무료 기간 기록만 있는 대상이면 결제창 정보를 준다" 1건 빨강 (received ok false)<br>4) 포트원 checkout 의 `totalAmount: amount` 를 `amount + 1` 로 바꿈. 판별자 `grep -c "amount + 1" purchase.ts` 0→1. "포트원 설정에서 구매 행이 없는 대상이면 금액과 대상이 담긴 결제창 정보를 준다" 1건 빨강 (totalAmount 1001)<br>5) 개발용 거절 조건 뒤에 논리합 `true` 를 붙여 항상 거절. 판별자 `grep -c -F` 로 논리합 기호 두 개와 `true` 를 이은 문자열을 센 값 0→1. "개발용 설정에서 구매 행이 없는 대상이면 결제창 없이 바로 연다" 1건 빨강 (received ok false)<br>원복 뒤 래퍼 green. 트리 해시가 첫 green 과 같다 (tree=38e1357c…) | - 테스트: apps/web/lib/__tests__/purchase.test.ts ← V5 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 6개(it 5·describe 1) 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개 모두 V5·결함 종류 대응 (포트원 환불·개발용 환불은 판정 순서: 환불 확인이 결제창 값 만들기·바로 열기보다 먼저 / 포트원 행 없음·무료 기간 기록·개발용 행 없음은 null 빈값: 환불 시각이 비었으면 열린 채). 변이 5개로 갈랐다. 케이스마다 그 케이스만 빨개지는 변이가 하나씩 있어 서로 대신하지 못한다(변이 3 은 무료 기간 기록만, 변이 4 는 행 없음 window 만, 변이 5 는 개발용 행 없음만). 대체한 협력자는 저장소와 결제 설정 읽기 둘이라 상한 3 미만이다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V1(unit) 일부 충족 · unit scripts/ops/refund-rules.test.mjs (기본 dry-run: `--execute` 없이 부르면 execute 거짓 · `--local`/`--remote` 둘 다 없음·둘 다 있음 거절). 흐름 쪽 V1 은 batch 6 몫이라 satisfied 로 적지 않는다<br>V4(unit) 판정 충족 · unit 같은 파일 (judgeRefund (a) nothing_found (b) already_refunded (c) already_cancelled (d) orphan_needs_flag, 추가로 orphan_has_row·not_paid·bad_amount·d1_without_payment·정상 두 모드). 종료 코드와 호출 0회 단언은 batch 6 몫<br>래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` 결과 GATE_VERIFY_RESULT=green checks=5 | skip: 새 .mjs 모듈이고 기존 심볼의 시그니처를 바꾸지 않는다. 호출자 없음 | 3회 돌려 모두 빨강이었고 원복 뒤 green.<br>1) `execute: Boolean(values.execute)` 를 항상 참으로 바꿈. 판별자 `grep -c "? true : true"` 0→1. dry-run 인자 케이스 1건 빨강<br>2) 첫 시도(PAID 상태로 순서 케이스)는 변이를 못 물어 통과했다. 케이스를 포트원 CANCELLED 로 고친 뒤 `if (row?.refunded_at)` 에 `lookup.payment.status === "PAID"` 조건을 붙여 환불 검사를 취소 검사 뒤로 보낸 것과 같게 만듦. 판별자 `grep -c 'status === "PAID") {'` 0→1. 순서 케이스 1건만 빨강<br>3) `--local`/`--remote` 검사를 `if (false)` 로 교체. 판별자 `grep -c "if (false)"` 0→1. 둘 다 없음·둘 다 있음 2건 빨강<br>원복 뒤 래퍼 green (tree=51cb838f…) | - 테스트: scripts/ops/refund-rules.test.mjs ← V1·V4 — 케이스 17개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 16·화면 동작 0 (인자 거절 6건과 정상 1건은 입력이 비었거나 어긋난 경우의 처리로 null 빈값에 센다)<br>- 테스트 이름: 제목 19개(it 17·describe 2) 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 17개 = 케이스 17개. 모킹 0개. 같은 방향 반복은 없다 (거절 사유마다 코드가 달라 서로 다른 분기를 문다). 판정 순서 케이스는 첫 시도가 변이를 못 물어서 CANCELLED 로 고쳤다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | V1(unit) 충족 · unit scripts/ops/refund-run.test.mjs (dry-run 에서 취소·기록 호출 0회에 결제 아이디·1000·상품과 대상·refunded_at 이 출력에 있음 / --execute 에서 취소 1회 뒤 기록 1회, 호출 순서 단언)<br>V4(unit) 충족 · 같은 파일 ((a) 없음·(b) 이미 환불·(c) 이미 취소는 취소·기록 0회와 코드 2와 이유 줄 / (d) --orphan 없이 --execute 여도 취소 0회와 코드 2, --orphan --execute 는 취소 1회와 기록 0회). 추가로 REQUESTED 는 기록 0회와 코드 4, 취소 뒤 기록이 던지면 코드 4와 SQL 줄, 취소 오류는 기록 0회와 코드 3<br>래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` 결과 GATE_VERIFY_RESULT=green checks=5 | skip: 새 .mjs 모듈이고 기존 심볼의 시그니처를 바꾸지 않는다. 호출자 없음 | 3회 돌려 모두 정확히 1건씩 빨강이었고 원복 뒤 green.<br>1) `if (!args.execute) {` 를 `if (false) {` 로 교체해 dry-run 분기 제거. 판별자 `grep -c "if (false) {"` 0→1. dry-run 케이스 빨강<br>2) orphan 이어도 기록하도록 `if (verdict.mode === "orphan") return` 을 `if (false) return` 으로 교체. 판별자 `grep -c "if (false) return"` 0→1. --orphan --execute 케이스 빨강<br>3) `cancel.status === "REQUESTED"` 를 `"NOPE"` 로 교체해 접수만 된 취소를 성공으로 취급. 판별자 `grep -c '"NOPE"'` 0→1. REQUESTED 케이스 빨강<br>원복 뒤 래퍼 green (tree=bb3bd0cc…) | - 테스트: scripts/ops/refund-run.test.mjs ← V1·V4 — 케이스 10개 / 경계값 0·단위 변환 0·판정 순서 4·null 빈값 0·화면 동작 0 (판정 순서 4: dry-run 이 취소보다 앞 · 취소가 기록보다 앞 · 접수만 된 취소는 기록보다 앞에서 멈춤 · 기록 실패는 취소 뒤 / 나머지 6개는 거절·분기별 호출 여부로 센 종류가 없어 합계가 어긋난다. 거절 3건과 orphan 2건과 오류 1건은 판정 순서의 변형으로 볼 수 있으나 호출 0회 단언이라 따로 세지 않았다)<br>- 테스트 이름: 제목 11개(it 10·describe 1) 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 10개 = 케이스 10개. 가짜 협력자는 포트원과 D1 둘(상한 3 미만). 변이 3개로 갈랐고 거절 (a)(b)(c) 는 서로 다른 거절 코드를 문다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 7 | V3(unit) 충족 · unit scripts/ops/refund-adapters.test.mjs (기록 SQL 을 `sqliteD1()` 에서 돌려 해당 결제 아이디 행의 환불 시각만 채움 · 두 번째 호출은 덮지 않음 · 없는 결제 아이디는 아무것도 안 바꿈을 확인한다. 같은 시나리오를 `d1Store(...).markPurchaseRefunded` 에 돌려 최종 환불 시각과 금액이 같음을 맞춘다)<br>어댑터 요청 모양: 포트원 조회·취소의 주소·메서드·헤더·본문 / 404 not_found / 401 error(비밀 미포함) / 취소 응답 세 상태와 상태 없는 응답 / wrangler 인자 배열(--local·--remote·--env·--command 한 개·--json)과 출력 파싱·실패 시 던짐<br>래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` 결과 GATE_VERIFY_RESULT=green checks=5 | skip: 새 .mjs 모듈이고 기존 심볼의 시그니처를 바꾸지 않는다. 호출자는 batch 8 의 진입점뿐이다 | 3회 돌려 모두 빨강이었고 원복 뒤 green.<br>1) SQL 에서 `and refunded_at is null` 제거. 판별자 `grep -c "refunded_at is null"` 1→0. "두 번째 호출은 처음 시각을 덮지 않는다"와 "저장소 함수와 최종 환불 시각이 같다" 2건 빨강<br>2) 결제 아이디 형식 검사를 `false` 로 교체. 판별자 `grep -c "\|\| false)"` 0→1. 주입 케이스 1건 빨강<br>3) 인증 헤더 스킴을 `PortOne` 에서 `Bearer` 로 교체. 판별자 `grep -c Bearer` 0→1. 포트원 조회 케이스 1건 빨강<br>원복 뒤 래퍼 green (tree=11ebb876…) | - 테스트: scripts/ops/refund-adapters.test.mjs ← V3 — 케이스 18개 / 경계값 2·단위 변환 0·판정 순서 2·null 빈값 5·화면 동작 0 (경계값: 결제 아이디 주입 · 시각 형식 / 판정 순서: 덮어쓰기 안 함 · 저장소와 일치 / null 빈값: 없는 결제 아이디 · not_found · 취소 상태 없음 · 행 없음 null · update 가 행을 안 주면 select. 합계가 케이스 수와 다른 9개는 포트원 요청 모양과 wrangler 인자·출력 파싱이다. 외부 호출 모양을 고정하는 케이스라 다섯 종류에 들지 않는다. 실물 스펙은 증명하지 않는다는 점은 판정 요약의 남은 위험에 적었다)<br>- 테스트 이름: 제목 20개(it 16·it.each 1·describe 3) 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 18개 = 케이스 18개. 가짜 협력자는 케이스마다 fetch 하나 또는 exec 하나라 상한 3 미만이다. SQL 케이스는 실제 SQLite 를 쓴다. 변이 3개로 갈랐다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 8 | | | | |

## N. Notes

- 착수 지점: fc24de4
- PR 본문에 옮길 것: 첫째 V2 예외 목록. `apps/web/app` 에 `findPurchase` 는 0건이고 행 내용 (`settled` 와 영수증)이 필요한 결과 페이지와 궁합 페이지만 `findUnlockedPurchase` 로 행을 받는다. 공유 이미지는 `isUnlocked` 를 쓴다. 둘째 "취소 API 스펙은 MCP 확인 못 함 — 사람이 테스트 키로 TASK-6 에서 확인". 셋째 판정 요약의 "지금 판정할 것"과 미결 사안 표.
- 근거: 전자상거래법 제18조 (3영업일 안 환급 또는 취소 요청)와 콘텐츠산업 진흥법 시행령 제30조 (과오납금 환불). task Notes 를 인용했다.
- 포트원 취소·조회 API 메모는 이 세션의 임시 폴더에 있는 저장소 밖 파일이었다. 이 문서는 그 경로를 근거로 박지 않고 핵심 모양만 A10 과 배치 7 에 옮겼다. 핵심 모양은 주소 · 인증 헤더 · 본문 필드 · 응답 필드 · 오류 종류다.
- 무인 워커 주의 (task Notes): 포트원·D1 원격 호출 금지와 새 의존성 금지. 스크립트는 Node 내장 `fetch` 와 `node:util` 과 `node:child_process` 만 쓴다. 테스트는 가짜 주입과 인메모리 SQLite 만 쓴다. `package.json` 은 건드리지 않는다.
- 검증 명령은 모두 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` 래퍼 하나로 돈다 (`ultra.config.json` 의 게이트: install · `corepack pnpm test` · `typecheck` · `--filter @crossfate/web lint` · `build`). `scripts/**/*.test.mjs` 는 루트 `vitest run` 이 설정 파일 없이 읽는다 (`check-locale.test.mjs` 가 같은 방식으로 돈다).
