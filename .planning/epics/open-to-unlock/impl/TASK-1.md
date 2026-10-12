<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-12
last-reviewed: 2026-10-12
status: active
epic-key: open-to-unlock
task-id: TASK-1
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-1.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 구매 기록에 열람·환불 처리 중·문의 접수 시각 칸을 더하고 조건부 갱신 한 문장으로 쓰는 저장소를 둔다

## 판정 요약

- 만드는 것: `purchases` 표에 열람·환불 처리 중·문의 접수 시각 칸 셋을 더하는 이관 0005. 시각 모듈 `time.ts`. 세 구현이 같은 판정을 내게 하는 공용 규칙 모듈 `purchase-rules.ts`. `PurchaseStore` 의 D1·파일·메모리 구현. 운영은 D1 로컬은 파일을 고르는 `getPurchaseStore()`. 영향 파일 20개(신규 12·수정 8)와 batch 10개다.
- 지금 판정할 것:
  1. V2 를 글자 그대로 읽으면 TASK-2 가 끝나기 전에는 충족할 수 없다. 원문은 task 4절 V2 "같은 명령에서 TC-open-to-unlock-009·010 의 저장소 단언이 메모리 저장소에서 통과한다" 다. 두 TC 는 `it` 하나 안에서 `openReport` 단언이 저장소 단언보다 먼저 나온다(`integration_test/acceptance/open-to-unlock/open-report-success.test.ts` 95행 TC-009 `first.status` 와 130행 TC-010 `firstOpen`). `openReport` 는 아직 스텁이라 늘 `store_failed` 를 돌려준다. 그래서 두 `it` 는 저장소 단언에 닿기 전에 실패한다. V2 를 이렇게 읽는다. (a) 같은 저장소 단언을 그대로 옮긴 메모리 저장소 시험(batch 4 의 O1·O2)이 통과한다. (b) 인수 명령에서 TC-009·010 이 실패하면 실패한 단언이 위 두 줄의 `openReport` 쪽이다. 인수 시험 파일은 고치지 않는다.
  2. ADR 이 비워 둔 상태의 기본값을 아래처럼 정했다. 원문은 ADR-0001 2절 "갱신 행이 없으면 다시 읽어 `already_opened` 또는 `not_openable` 로 나눈다" 와 ADR-0002 2절 실행 1·3 이다. 둘 다 사유 순서와 예외 상태를 적지 않았다.
     - `markOpened` 가 갱신하지 못했을 때 사유 순서는 이렇다. 결제 확인 전이거나 없는 구매는 `not_confirmed`. 환불 시각이 있으면 `refunded`. 처리 중 표시가 있으면 `refund_in_progress`. 열람 시각이 있으면 `already_opened`. 배포 전에 환불된 행이 채우기로 열람 시각을 받아도 `already_opened` 가 아니라 `refunded` 다(task N절은 채우기가 환불 시각과 처리 중 표시를 거르지 않는다고 적는다). 환불된 구매에 본문이 나가지 않게 하려는 순서다.
     - `claimRefund` 가 선점하지 못했을 때는 환불 시각이 있으면 `already_refunded`. 열람 시각이 있으면 `opened`. 처리 중 표시가 있으면 `claim_in_progress`. 결제 확인 전이거나 없는 구매는 `ClaimRefundResult` 에 맞는 값이 없어 취소 요청이 나가지 않는 쪽인 `already_refunded` 로 돌려준다. 이 두 상태는 환불 스크립트의 `decideRefund` 가 먼저 걸러 정상 경로에서는 오지 않는다.
     - `completeRefund` 가 한 행도 바꾸지 못하면 던진다(처리 중 표시가 없거나 구매가 없는 경우). 환불 기록이 조용히 빠지지 않게 하려는 것이다. `releaseRefundClaim` 은 바꾼 행이 없어도 던지지 않는다. 이미 풀려 있어도 결과가 같다.
  3. task 2절 영향 모듈 목록에 없는 변경이 넷이다. (a) 신규 `purchase-rules.ts`(까닭은 가정 A3). (b) `lib/db/index.ts` 의 `d1Binding` 과 `lib/db/file.ts` 의 `DATA_DIR` 에 `export` 키워드만 붙인다(동작 불변). (c) 시험 대역 `lib/__tests__/sqliteD1.ts` 의 `run()` 이 select 문장에서 행을 돌려주게 넓힌다(`listPurchaseTimes` 의 D1 읽기를 시험하려면 필요하다). (d) 신규 시험 도구 `lib/__tests__/numberedD1.ts`. 날것의 `sqliteD1()` 은 `?1` 자리표시를 묶지 못하고 `env.test.ts` 가 그 동작을 고정한다. 그래서 `sqliteD1()` 자체가 `?NNN` 을 풀어 주게 고치지 않고 감싸는 도구를 따로 둔다.
- 남은 위험:
  - V2 를 위 1 의 풀이로 갈음한다. TC-009·010 의 `openReport` 쪽 단언은 TASK-2 가 끝낸다.
  - 파일 구현은 `lib/db/file.ts` 의 비동기 쓰기와 같은 순간에 겹치면 한쪽 쓰기가 사라질 수 있다(로컬 개발 전용이라 받아들임. 5절 R1).
  - 이 task 에서는 실제 D1 에 한 번도 돌리지 않는다. 시험 대역 SQLite 로만 본다. 운영 D1 의 첫 확인은 개발 서버 이관 뒤의 TASK-8 체크리스트에 맡긴다.
  - `getPurchaseStore()` 의 D1·파일 갈림은 호출처(TASK-2)가 생기기 전이라 이 task 에서는 타입과 빌드로만 받는다. `node:fs` 동기 API 가 Worker 번들에 처음 실리는 시점도 TASK-2 다.
  - `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped`(`skipped_format=1`)로 끝났다. task V 줄이 `V1 [integration]:` 꼴이라 스크립트의 V 항목 정규식이 번호 뒤 `[게이트]` 표기를 읽지 못하는 것이 사유다. 판정을 하지 않은 것이라 통과로 세지 않고 손으로 확인했다. 4절 표의 게이트 값은 unit·integration·static 뿐이다. V1~V6 이 모두 한 행 이상에 배정돼 있다. task 에 없는 V 번호는 없다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: UI task 가 아니다. 화면 명세 표와 컨테이너 대안 비교는 해당 없다. 스텁이 정한 심볼 이름·인자·반환 꼴은 바꾸지 않는다. 대상은 `purchase-store.ts` 의 타입과 `PurchaseStore` 여덟 메서드. `createD1PurchaseStore`·`createFilePurchaseStore`·`createMemoryPurchaseStore`. `time.ts` 의 네 export 다.
- A2: `PurchaseRecord` 와 칸의 대응은 `purchase-store.ts` 머리 주석을 따른다. `amount` 는 `coalesce(amount, 0)` 이고 `paymentKey` 는 `coalesce(payment_id, '')` 이며 `paymentConfirmedAt` 은 `settled = 1` 일 때만 `paid_at` 이다. 새로 쓰는 시각은 `toISOString()` 의 UTC `Z` 꼴이다. SQL 안 시각 비교는 `julianday(...)` 로 한다. 상품 칸 `product_id` 가 `luck-deep`·`match-deep` 이 아닌 행은 `findById`·`findBySubject` 가 null 로 읽는다(`PurchaseRecord.product` 타입을 지키려는 것).
- A3: 조건과 "갱신 실패 뒤 사유 분류"는 `purchase-rules.ts` 한 곳에 두고 메모리·파일 구현이 쓴다. D1 구현은 SQL 이 조건을 맡고 갱신 행이 없을 때 다시 읽은 행의 사유 분류에 같은 규칙을 쓴다. 규칙을 `purchase-store.ts` 에 두지 않는 까닭이 있다. 인수 시험이 그 모듈을 `getPurchaseStore` 하나만 든 객체로 통째로 바꾼다(`support/store-holder.ts`). 메모리 저장소가 거기서 런타임 값을 가져오면 undefined 가 된다. 세 구현은 `purchase-store.ts` 에서 타입만 `import type` 으로 가져온다.
- A4: 사유 순서와 예외 상태의 기본값은 판정 요약 "지금 판정할 것" 2 를 따른다.
- A5: D1 에서 갱신 행이 없어 다시 읽었는데 그 행이 열 수 있는(선점할 수 있는) 상태로 보이면 두 문장 사이에 다른 요청이 상태를 바꾼 것이다. 이때 `markOpened`·`claimRefund` 는 던진다. 서버는 저장 실패로 답하고 사용자가 다시 누르면 열린다. 시험으로 닿을 수 없는 방어 분기다.
- A6: 파일 구현은 `<dir>/store.json` 만 읽는다. `lib/db/file.ts` 가 호환으로 읽는 예전 이름 `readings.json` 은 읽지 않는다(`file.ts` 가 쓸 때는 `store.json` 만 만든다). 파일이 없으면 구매 없음으로 읽는다. JSON 이 깨졌으면 던진다(빈 저장소로 읽어 덮어쓰지 않는다). 새 칸 이름은 인수 시험 시드(`support/store-rows.ts`)와 같은 `openedAt`·`refundClaimedAt`·`refundInquiryAt` 이고 값은 ISO 문자열이다. 칸이 없거나 null 이면 null 로 읽는다. 읽기·판정·쓰기는 동기 `node:fs` 로 한 번에 끝내고(`await` 없음) 쓸 때는 같은 폴더에 임시 파일을 쓴 뒤 이름을 바꿔 붙인다. `lib/db/file.ts` 의 `load()` 는 반쯤 쓰인 파일을 읽다 파싱에 실패하면 빈 저장소로 물러서고 다음 저장에서 그것을 덮어쓰기 때문이다. 쓸 때는 파싱한 객체 전체를 되쓰고 그 구매 객체 하나만 바꾼다(`readings`·`matches` 와 모르는 칸을 지우지 않는다).
- A7: `getPurchaseStore()` 는 캐시하지 않는다. 구현 객체가 상태 없이 가볍다. `d1Binding()` 이 D1 바인딩을 주면 `createD1PurchaseStore(db)` 를 내고 null 이면 `createFilePurchaseStore(DATA_DIR)` 를 낸다. 기존 `store()` 와 갈림 기준을 한 곳에 맞추려고 `lib/db/index.ts` 의 `d1Binding` 과 `lib/db/file.ts` 의 `DATA_DIR` 에 `export` 만 붙인다.
- A8: `parseIsoWithOffset` 은 소수부를 정확히 3자리(`sss`)만 받고 앞뒤 공백을 받지 않는다. 달력에 없는 날짜(2월 30일)와 24시도 `IsoOffsetError` 다. `formatKst` 는 밀리초를 버린다.
- A9: 새 시험은 `__tests__/` 아래에 둔다(`docs/conventions.md` 2·5절). 인수 시험 파일은 고치지 않는다. V1 의 (6)·상품 밖 행 (f)·쓰기 문장 수·`Z` 꼴은 인수 시험이 보므로 단위 시험에서 다시 쓰지 않는다. V 에 직접 줄이 없는 `listPurchaseTimes` 는 운영 지표(AC-open-to-unlock-019·025)의 읽기 경로라 V3 의 확장으로 세 구현에 시험을 둔다.
- A10: 게이트 칸은 task V 의 표기를 따른다(V1~V5 integration. V6 static). 이 프로젝트의 integration 은 Node 프로세스 안에서 실제 SQLite·임시 파일·순수 함수를 부르는 시험이다(`context/TASK-0b.md` 1절 oracle 표). 모킹 0개 순수 함수 표인 batch 3 의 규칙 시험만 unit 으로 따로 적는다.
- A11: 운영 D1 에 0005 를 적용하는 일은 사람 몫이고 이 task 는 하지 않는다(task 2절 non-goals. ADR-0003 배포 순서 1).
- A12: 새 시험은 임시 폴더와 메모리 SQLite 만 쓴다. `.data/` 에 쓰지 않는다. 시험은 모두 `@/` 별칭으로 `apps/web` 을 부른다.

## 2. 영향 파일

1·3단계에서 Read 로 확인한 경로다. 신규 파일은 상위 폴더가 실재한다(`apps/web/server/__tests__/` 와 `apps/web/server/purchases/__tests__/` 는 처음 만드는 폴더).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/migrations/0005_open_step_columns.sql` | 신규 | `alter table purchases add column` 문장 셋(칸 하나씩). `opened_at`·`refund_claimed_at`·`refund_inquiry_at` 모두 text null 허용. 기존 칸·값 불변 | read |
| `apps/web/server/time.ts` | 수정 | `parseIsoWithOffset`·`formatKst` 몸체. `Clock`·`systemClock`·`IsoOffsetError` 는 그대로 | read |
| `apps/web/server/__tests__/time.test.ts` | 신규 | V5 | read |
| `apps/web/server/purchases/purchase-rules.ts` | 신규 | 열기·선점 조건과 갱신 실패 뒤 사유 분류. 채우기 대상 판정. 저장된 시각 읽기. 상품 판별. 순수 함수 | read |
| `apps/web/server/purchases/__tests__/purchase-rules.test.ts` | 신규 | 판정 순서·경계값·null 빈값 표 | read |
| `apps/web/server/purchases/memory-purchase-store.ts` | 수정 | 시드 복사. 규칙 적용. `snapshot`. `failNext` | read |
| `apps/web/server/purchases/d1-purchase-store.ts` | 수정 | 조건부 갱신 SQL(`?NNN`) 여섯 문장과 행 읽기. SQL 은 이 파일에만 둔다 | read, qmd |
| `apps/web/server/purchases/file-purchase-store.ts` | 수정 | `store.json` 동기 읽기·판정·쓰기 | read |
| `apps/web/server/purchases/purchase-store.ts` | 수정 | `getPurchaseStore()` 를 D1·파일 갈림으로 바꾸고 "스텁" 설명을 고친다. 타입은 그대로 | read |
| `apps/web/lib/db/index.ts` | 수정 | `d1Binding` 에 `export` 만 붙임 | read, qmd |
| `apps/web/lib/db/file.ts` | 수정 | `DATA_DIR` 에 `export` 만 붙임 | read, qmd |
| `apps/web/lib/__tests__/sqliteD1.ts` | 수정 | `run()` 이 select 문장에서 `results` 를 채움(그 밖 동작 불변) | read, qmd |
| `apps/web/lib/__tests__/numberedD1.ts` | 신규 | `sqliteD1()` 을 감싸 `?NNN` 자리표시를 익명 `?` 로 풀어 넘기는 시험 도구 | read |
| `apps/web/server/purchases/__tests__/purchase-schema.test.ts` | 신규 | V4 의 D1 쪽 | read |
| `apps/web/server/purchases/__tests__/support/store-fixtures.ts` | 신규 | 시드 기록 만들기. 기준 시각. 저장소 시드 함수 타입 | read |
| `apps/web/server/purchases/__tests__/support/open-cases.ts` | 신규 | 열기 계열 공유 시험 사례 `registerOpenCases` | read |
| `apps/web/server/purchases/__tests__/support/refund-cases.ts` | 신규 | 환불 선점·마무리·채우기·목록 공유 시험 사례 `registerRefundCases` | read |
| `apps/web/server/purchases/__tests__/memory-purchase-store.test.ts` | 신규 | 메모리 구현에 공유 사례 등록. `failNext` 사례 | read |
| `apps/web/server/purchases/__tests__/d1-purchase-store.test.ts` | 신규 | D1 구현에 공유 사례 등록. 읽기 변환 사례 | read |
| `apps/web/server/purchases/__tests__/file-purchase-store.test.ts` | 신규 | 파일 구현에 공유 사례 등록. 옛 행 읽기 사례 | read |

**손대지 말 것**:

- `integration_test/acceptance/open-to-unlock/**` 와 `test/acceptance/**`: TASK-0b 산출이다. 특히 `env.test.ts` 는 날것의 `sqliteD1()` 에 `?1` 을 묶으면 `column index out of range` 로 던진다고 고정한다. `sqliteD1()` 이 `?NNN` 을 풀어 주게 고치면 그 시험이 깨진다.
- `apps/web/lib/db/d1.ts`·`types.ts`: 기존 `Store` 계약(`recordPurchase`·`markPurchaseRefunded`)과 그 계약 시험(`db.test.ts` 의 파일·D1 두 구현). `lib/db/file.ts` 는 `DATA_DIR` 에 `export` 를 붙이는 것 말고 동작을 바꾸지 않는다.
- 마이그레이션 0001~0004. 옛 코드가 새 칸을 읽지 않고 도는 것(0005 만 적용된 운영).
- `apps/web/server/open-step/*`·`refund/*`·`metrics/*`: TASK-2·5·6 의 스텁이다. `backfillOpenedAt(deployedAt, deps)` 함수와 운영 스크립트는 TASK-6 몫이다.
- `AGENTS.md`·`docs/*`: 살아있는 문서 갱신은 이 task 에서 하지 않는다(N절 문서 갱신 후보).

## 3. Commit 로드맵

크기 어림은 `생산 줄 / 시험 줄` 이다. 시험을 받는 batch 는 그 판정을 바꾼 batch 이고 시험 파일이 같은 batch 의 포함 파일에 들어 있다. 각 batch 끝에서 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 이 `GATE_VERIFY_RESULT=green` 이어야 한다. 새 시험은 모두 `*.test.ts` 라 이 래퍼의 단위 테스트 단계가 돌린다. 시험 파일을 골라 따로 돌리지 않는다. 래퍼는 acceptance 를 뺀다. 인수 명령은 batch 4·7·9 에서만 따로 돌린다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 시각 읽기·쓰기 모듈 (55 / 85) | `apps/web/server/time.ts`, `apps/web/server/__tests__/time.test.ts` | `time.test.ts`(V5. 단위 변환·경계값). 게이트 래퍼 green |
| 2 | 이관 0005와 칸 추가 시험 (10 / 60) | `apps/web/migrations/0005_open_step_columns.sql`, `apps/web/server/purchases/__tests__/purchase-schema.test.ts` | `purchase-schema.test.ts`(V4 D1 쪽. null 빈값). 게이트 래퍼 green |
| 3 | 공용 판정 규칙 (70 / 100) | `apps/web/server/purchases/purchase-rules.ts`, `apps/web/server/purchases/__tests__/purchase-rules.test.ts` | `purchase-rules.test.ts`(V3 규칙 쪽. 판정 순서·경계값·null 빈값). 게이트 래퍼 green |
| 4 | 메모리 저장소의 열기 계열과 공유 시험 사례 (80 / 130) | `apps/web/server/purchases/memory-purchase-store.ts`, `apps/web/server/purchases/__tests__/support/store-fixtures.ts`, `apps/web/server/purchases/__tests__/support/open-cases.ts`, `apps/web/server/purchases/__tests__/memory-purchase-store.test.ts` | `memory-purchase-store.test.ts`(V2·V3 열기 계열). 게이트 래퍼 green. 인수 명령 `corepack pnpm test test/acceptance integration_test/acceptance` 를 돌려 TC-009·010 이 `openReport` 단언에서 실패하는지 확인(판정 요약 1) |
| 5 | 메모리 저장소의 환불·채우기 계열 (45 / 110) | `apps/web/server/purchases/memory-purchase-store.ts`, `apps/web/server/purchases/__tests__/support/refund-cases.ts`, `apps/web/server/purchases/__tests__/memory-purchase-store.test.ts` | `memory-purchase-store.test.ts`(V3 환불·채우기 계열). 게이트 래퍼 green |
| 6 | D1 저장소의 행 읽기와 열기 (80 / 70) | `apps/web/server/purchases/d1-purchase-store.ts`, `apps/web/lib/__tests__/numberedD1.ts`, `apps/web/server/purchases/__tests__/d1-purchase-store.test.ts` | `d1-purchase-store.test.ts`(V3 열기 계열. 읽기 변환 null 빈값). 게이트 래퍼 green |
| 7 | D1 저장소의 환불·채우기·목록 (95 / 60) | `apps/web/server/purchases/d1-purchase-store.ts`, `apps/web/lib/__tests__/sqliteD1.ts`, `apps/web/server/purchases/__tests__/d1-purchase-store.test.ts` | `d1-purchase-store.test.ts`(V3 환불·채우기 계열과 목록). 게이트 래퍼 green. 인수 명령으로 `store-conditional-update.test.ts` 의 TC-open-to-unlock-042 (가) 통과 확인(V1 D1 쪽) |
| 8 | 파일 저장소의 읽기와 열기 (115 / 70) | `apps/web/server/purchases/file-purchase-store.ts`, `apps/web/server/purchases/__tests__/file-purchase-store.test.ts` | `file-purchase-store.test.ts`(V3 열기 계열. V4 파일 쪽 null 빈값). 게이트 래퍼 green |
| 9 | 파일 저장소의 환불·채우기·목록 (80 / 50) | `apps/web/server/purchases/file-purchase-store.ts`, `apps/web/server/purchases/__tests__/file-purchase-store.test.ts` | `file-purchase-store.test.ts`(V3 환불·채우기 계열). 게이트 래퍼 green. 인수 명령으로 TC-open-to-unlock-042 세 `it` 모두 통과(V1 완료) |
| 10 | 운영·로컬 저장소 고르기 연결 (25 / 0) | `apps/web/server/purchases/purchase-store.ts`, `apps/web/lib/db/index.ts`, `apps/web/lib/db/file.ts` | 새 시험 없음. 이 갈림에 대응하는 task V 줄이 없다(`test-conventions.md` 「언제 테스트를 쓰는가」 3). 게이트 래퍼 green(typecheck·lint·build) |

### batch별 구현 메모

- batch 1: `parseIsoWithOffset` 은 정규식 `YYYY-MM-DDTHH:mm[:ss[.sss]](Z|±HH:MM)` 로 쪼갠 뒤 범위를 직접 검사한다. 월 1~12. 일은 그 달 말일까지. 시 0~23. 분·초 0~59. 오프셋의 시 0~23 과 분 0~59. 어긋나면 `new IsoOffsetError(raw)` 를 던진다. 시각은 `Date.UTC` 로 만들고 오프셋을 빼서 낸다. 연 0~99 는 `Date.UTC` 가 1900년대로 읽으므로 `setUTCFullYear` 로 넣는다. `new Date(raw)` 문자열 파싱에는 기대지 않는다(2월 30일을 3월 2일로 굴려 읽는 엔진이 있다). `formatKst` 는 UTC 밀리초에 9시간을 더한 뒤 `toISOString().slice(0, 19) + "+09:00"` 으로 만든다. 로컬 시간대 함수(`getHours` 등)는 쓰지 않는다. 파일 머리의 "스텁" 설명과 `eslint-disable` 줄을 지운다. 시험 사례는 일곱 개다. `Z` 꼴과 `+09:00` 꼴이 같은 순간. 초·소수부 생략과 포함. 오프셋 없는 값. 꼴이 틀린 값(날짜만 있는 값과 콜론 없는 `+0900`). 달력에 없는 날짜와 24시. `formatKst` 가 `process.env.TZ` 를 `UTC`·`America/New_York` 로 바꿔도 같은 결과(시험 뒤 원래 값으로 되돌린다). 한국 날짜가 UTC 와 하루 다른 순간. `IsoOffsetError` 는 `raw` 가 입력 문자열인지 단언한다.
- batch 2: 0005 는 칸마다 `alter table purchases add column 칸이름 text;` 한 문장씩 모두 셋이다. 기본값과 not null 을 붙이지 않는다. 앞에 `0004_purchase_consent.sql` 과 같은 말투의 설명 주석을 단다. 시험은 둘이다. (1) 모든 이관을 적용한 `sqliteD1()` 에서 `select type, "notnull" from pragma_table_info('purchases') where name = ?` 로 세 칸이 text 이고 null 허용인지 본다(`db.test.ts` 의 "D1 이관" 시험과 같은 방식). (2) 0001~0004 까지만 적용한 메모리 SQLite 에 옛 꼴 행을 넣고 `select *` 를 떠 둔다. 0005 를 적용한 뒤 기존 칸 값이 같고 새 칸 셋만 null 인지 본다. (2)는 `sqliteD1()` 이 모든 이관을 한꺼번에 적용해서 쓸 수 없다. `sqliteD1.ts` 와 같은 방식(`createRequire(import.meta.url)("node:sqlite")` 에 필요한 모양만 직접 적은 타입)으로 `node:sqlite` 를 직접 열고 이관 파일은 `fileURLToPath(new URL("../../../migrations", import.meta.url))` 아래에서 이름순으로 읽는다.
- batch 3: `purchase-rules.ts` 는 `PurchaseRecord`·`MarkOpenedResult`·`ClaimRefundResult` 를 `import type` 으로만 가져온다. 내보낼 것은 다음과 같다. `PREMIUM_PRODUCTS` 와 `isPremiumProduct`. `readStoredTime(value)`(null·undefined·빈 문자열은 null 이고 그 밖은 `new Date(value)`). `explainOpenMiss(record | null)`(판정 요약 2 의 순서로 `not_openable`·`already_opened` 를 돌리고 열 수 있는 상태면 null). `explainClaimMiss(record | null)`(같은 방식). `isBackfillTarget(record, deployedAt)`(결제 확인 시각이 있고 열람 시각이 없으며 결제 확인 시각이 배포 시각보다 엄격히 앞선다. 환불 시각과 처리 중 표시는 거르지 않는다). 시험은 표 하나씩이다. 열기 사유 순서(없는 구매와 결제 확인 전 / 환불 시각과 열람 시각이 함께 있음 / 환불 완료인데 처리 중 표시도 남음 / 처리 중 표시만 / 열람 시각만 / 아무 표시 없음). 선점 사유 순서(환불 완료 / 열람 / 처리 중만 / 선점 가능 / 없는 구매). 채우기 경계(1ms 앞 / 정확히 같음 / 1ms 뒤 / 결제 확인 전 / 이미 열람 / 환불·처리 중 표시가 있어도 대상). `readStoredTime`(null 과 `Z`·`+09:00` 꼴이 같은 순간).
- batch 4: 메모리 구현은 시드를 id 로 찾는 맵에 복사해 담는다(시각은 `new Date(getTime())` 로 복제). 읽기 메서드와 `snapshot` 은 복사본을 돌려준다. `markOpened` 는 `await` 없이 `explainOpenMiss` 가 null 이면 열람 시각을 쓰고 `opened` 를 돌리고 아니면 그 결과를 돌린다. `failNext(method, error?)` 는 메서드마다 대기 오류 하나를 두고(기본 오류는 한국어 메시지의 `Error`) 그 메서드의 다음 호출이 상태를 건드리기 전에 한 번 던진 뒤 비운다. 나머지 다섯 메서드는 batch 5 까지 스텁 값을 그대로 둔다. 스텁 머리의 "지금은 스텁이다" 설명과 `eslint-disable` 줄은 `seed` 를 쓰기 시작하는 이 batch 에서 고친다. 공유 사례는 `registerOpenCases(label, seed)` 로 내보내며 `seed` 는 `(records) => Promise<PurchaseStore>` 다. 사례는 여섯이다. O1 동시에 둘을 열면 `opened` 하나와 `already_opened` 하나이고 두 `openedAt` 과 두 번 읽은 값이 같다. O2 한 시간 뒤 다시 열면 `already_opened` 와 처음 시각이고 칸이 안 바뀐다(TC-009 의 저장소 단언 거울). O3 처리 중 표시가 선 구매는 `not_openable`·`refund_in_progress` 이고 `openedAt` 이 비어 있다. O4 결제 확인 전은 `not_confirmed`. O5 환불된 구매는 `refunded`. O6 열람 시각이 있는 환불된 구매는 `refunded` 이고 열람 시각이 그대로다. 처리 중 표시는 `claimRefund` 대신 시드로 심는다(`claimRefund` 는 batch 5 에서 구현한다). 메모리 시험 파일에는 `registerOpenCases` 호출과 `failNext('markOpened')` 사례 하나를 둔다. 첫 호출이 준 오류를 던지고 열람 시각이 비며 그다음 호출은 열린다. TASK-2 의 TC-012 가 기대는 동작이다.
- batch 5: 메모리 구현의 `claimRefund`·`completeRefund`·`releaseRefundClaim`·`backfillOpenedAt`·`listPurchaseTimes` 를 `purchase-rules.ts` 로 채운다. `completeRefund` 는 처리 중 표시가 없거나 구매가 없으면 던진다. `listPurchaseTimes` 는 기록의 상품·결제 확인·열람·환불·선점 시각만 돌리고 배포 시각으로 거르지 않는다. `refund-cases.ts` 의 `registerRefundCases(label, seed)` 사례는 아홉이다. R1 선점은 `claimed`. 같은 구매를 열면 `refund_in_progress`. 두 번째 선점은 `claim_in_progress`. `openedAt` 은 비어 있다. R2 연 구매의 선점은 `opened` 이고 처리 중 표시가 안 남는다. R3 환불 완료된 구매(처리 중 표시도 남아 있다)의 선점은 `already_refunded`. R4 채우기 첫 호출은 `{ updated: 2 }` 이고 배포 앞 결제 확인·미열람 두 행만 배포 시각으로 채워진다. 결제 확인 전 행과 이미 연 행과 배포 뒤 행과 정확히 배포 시각인 행은 그대로다. R5 같은 시각으로 두 번째 호출은 `{ updated: 0 }`. R6 `completeRefund` 뒤 환불 시각과 문의 접수 시각이 쓰이고 처리 중 표시는 남고 `openedAt` 은 비어 있다. R7 `releaseRefundClaim` 뒤 처리 중 표시만 비고 다른 칸은 그대로다. 이어 열면 `opened`. R8 `completeRefund` 를 처리 중 표시 없는 구매에 부르면 던지고 행이 안 바뀐다. R9 `listPurchaseTimes` 가 배포 시각과 상관없이 모든 행을 돌리고 결제 확인 전 행은 `paymentConfirmedAt` 이 null 이다.
- batch 6: D1 구현은 `PurchaseRow`(SELECT 칸 열한 개: `id, product_id, target_id, settled, paid_at, amount, payment_id, opened_at, refunded_at, refund_inquiry_at, refund_claimed_at`)와 `toRecord(row)` 를 두고 상품 칸이 두 상품 밖이면 null 을 낸다(가정 A2). `findBySubject`·`findById` 는 `?1`·`?2` 자리표시의 select 다. `markOpened` 는 ADR 원문 꼴 `update purchases set opened_at = ?1 where id = ?2 and settled = 1 and refunded_at is null and refund_claimed_at is null and opened_at is null returning opened_at` 한 문장을 `first()` 로 친다. 앞에 읽기 문장을 두지 않는다. 동시 요청이 갱신 문장에서 갈려야 한다. 행이 오면 `opened` 를 돌리고 없으면 `findById` 로 다시 읽어 `explainOpenMiss` 의 결과를 돌린다. 그 결과가 null 이면 던진다(A5). 나머지 다섯 메서드는 batch 7 까지 스텁 값을 둔다. `lib/__tests__/numberedD1.ts` 는 `sqliteD1()` 을 감싸 `prepare(sql).bind(...values)` 때 SQL 의 `?NNN` 을 등장 순서대로 익명 `?` 로 풀고 값 배열도 그 순서로 다시 만든다(`?1` 이 두 번 나오면 값도 두 번 들어간다). D1 시험 파일은 `numberedD1()` 에 익명 `?` 의 insert 로 시드를 넣고 `registerOpenCases` 를 등록한 뒤 읽기 변환 사례 둘을 더한다. 무료 기간 행(`settled` 0 이고 `amount`·`payment_id` 가 null)이 `amount` 0·`paymentKey` 빈 문자열·`paymentConfirmedAt` null 로 읽힌다. 상품 칸이 두 상품 밖인 행은 `findById` 가 null 이다. 스텁 머리의 `eslint-disable no-unused-vars` 는 이 batch 에서 `db` 를 쓰므로 지운다.
- batch 7: `claimRefund` 는 원문 꼴 `update … set refund_claimed_at = ?1 where id = ?2 and settled = 1 and opened_at is null and refunded_at is null and refund_claimed_at is null returning refund_claimed_at` 이다. 행이 오면 `claimed` 를 돌리고 없으면 다시 읽어 `explainClaimMiss` 를 돌리며 null 이면 던진다. `completeRefund` 는 `update … set refunded_at = ?1, refund_inquiry_at = ?2 where id = ?3 and refund_claimed_at is not null` 을 `run()` 으로 치고 `meta.changes` 가 0 이면 던진다. `releaseRefundClaim` 은 `update … set refund_claimed_at = null where id = ?1` 이다. `backfillOpenedAt` 은 원문 한 문장 `update … set opened_at = ?1 where settled = 1 and opened_at is null and product_id in ('luck-deep', 'match-deep') and julianday(paid_at) < julianday(?1)` 을 `run()` 으로 치고 `{ updated: meta.changes }` 를 돌린다. `?1` 은 배포 시각의 `toISOString()` 이다. `listPurchaseTimes` 는 `select product_id, settled, paid_at, opened_at, refunded_at, refund_claimed_at from purchases where product_id in ('luck-deep', 'match-deep')` 을 `run<Row>()` 으로 치고 `results` 를 `PurchaseTimes` 로 바꾼다. 시각 쓰기는 모두 `toISOString()` 이다. `sqliteD1.ts` 의 `run()` 은 문장이 `select` 로 시작하면 `StatementSync.all()` 로 행을 읽어 `results` 에 담고 `meta.changes` 는 0 으로 둔다. 그 밖 문장은 지금처럼 `results: []` 와 `meta.changes` 를 낸다. D1 시험 파일에 `registerRefundCases` 를 더하고 사례 하나를 더한다. 상품 칸이 두 상품 밖인 행은 `listPurchaseTimes` 에서 빠진다. 이 batch 가 끝나면 인수 시험 TC-042 (가) 가 통과해야 한다.
- batch 8: 파일 구현은 `path.join(dir, "store.json")` 으로 읽는다. `fs` 호출의 경로 인자마다 `/*turbopackIgnore: true*/` 를 붙인다(`lib/db/file.ts` 머리 주석의 까닭과 같다. 빌드가 폴더를 추적하면 `.data` 아래 생년월일이 결과물에 딸려 간다. `next.config.ts` 의 `outputFileTracingExcludes` 가 한 번 더 막고 있다). 읽기는 파일 없음(`ENOENT`)이면 구매 없음으로 처리하고 그 밖 오류와 JSON 깨짐은 던진다. 구매 객체는 키 `${productId}:${targetId}` 로 찾고 id 로 찾을 때는 값을 훑는다. `toRecord(row)` 는 D1 쪽과 같은 변환이다(`amount ?? 0`·`paymentId ?? ""`·`settled` 가 참일 때만 `paidAt`·새 칸 셋이 없으면 null). `markOpened` 는 읽기·`explainOpenMiss`·쓰기를 `await` 없이 이어서 하고 쓸 때는 임시 파일에 쓴 뒤 `renameSync` 한다(A6). 나머지 메서드는 batch 9 까지 스텁 값을 둔다. 스텁 머리의 `eslint-disable` 줄은 `dir` 을 쓰는 이 batch 에서 지운다. 시험 파일은 임시 폴더마다 `store.json` 을 써서 시드하고(구매 객체는 `id`·`productId`·`targetId`·`transactionId`·`paidAt`·`settled`·`amount`·`paymentId`·`refundedAt`·`consentedAt` 에 새 칸 셋을 더한 꼴) `afterEach` 에서 폴더를 지운다. `registerOpenCases` 를 등록하고 사례 둘을 더한다. 새 칸 셋이 아예 없는 옛 행을 읽으면 열람·선점·문의 접수 시각이 null 이다(V4). 무료 기간 행 읽기 변환은 D1 과 같은 기대값이다.
- batch 9: 나머지 다섯 메서드를 batch 5 의 메모리 구현과 같은 규칙으로 채운다. `completeRefund`·`releaseRefundClaim` 은 구매 객체 하나의 칸만 바꾸어 되쓴다. `backfillOpenedAt` 은 모든 구매를 훑어 `isBackfillTarget` 이고 상품이 두 상품 안인 것만 바꾸며 바꾼 행이 있을 때만 파일을 쓴다. `registerRefundCases` 를 등록한다. 이 batch 가 끝나면 TC-042 세 `it` 가 모두 통과해야 한다. 인수 시험의 `thrown` 이 비어야 하므로 처리 중 표시를 쥔 p2 에 `completeRefund` 가 던지지 않는지 확인한다.
- batch 10: 위 A7 대로다. `purchase-store.ts` 는 `@/lib/db` 에서 `d1Binding` 을 `@/lib/db/file` 에서 `DATA_DIR` 을 가져오고 `./d1-purchase-store`·`./file-purchase-store` 의 팩토리를 부른다. 머리 주석의 "지금은 스텁이다" 문단을 고치고 `PurchaseRecord` 칸 대응 주석은 그대로 둔다. `lib/db/index.ts`·`file.ts` 는 `export` 키워드 한 단어씩만 더한다. 순환 import 가 생기지 않는지 본다(구현 파일들은 `purchase-store.ts` 에서 타입만 가져온다).

## 4. 검증 매핑

task 파일의 V1~V6 을 빠짐없이 옮겼다. 마지막 열은 V 문구 그대로다. 게이트 칸 근거는 가정 A10 이다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 7, 9 | integration | 명령 `corepack pnpm test test/acceptance integration_test/acceptance`. batch 7 끝에 `store-conditional-update.test.ts` 의 TC-open-to-unlock-042 (가) D1 구현이 통과한다. 파일 구현이 아직 스텁이라 (나)와 (가)(나) 대조는 적색이 정상이다. batch 9 끝에 세 `it` 가 모두 통과한다. 인수 시험 파일은 고치지 않는다. 다른 task 몫의 적색은 무시한다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-042 가 통과한다. `sqliteD1()` 위 `createD1PurchaseStore` 와 임시 디렉터리 위 `createFilePurchaseStore` 두 구현 모두에서 (1) 동시 `markOpened` 둘이 `opened` 하나·`already_opened` 하나와 같은 `openedAt`, (2) `claimRefund` 뒤 `markOpened` 가 `not_openable`·`refund_in_progress` 이고 두 번째 `claimRefund` 가 `claim_in_progress`, (3) `markOpened` 뒤 `claimRefund` 가 `opened`, (4) `backfillOpenedAt(D)` 가 `{ updated: 2 }` 다음 `{ updated: 0 }` 이고 (c)·(d)·(e)·(h)·p1~p4 가 그대로, (5) `completeRefund`·`releaseRefundClaim` 뒤 칸 값과 풀린 p4 의 `markOpened` 가 `opened` 다. D1 구현에서 상품 밖 행 (f) 가 그대로이고, (6) 오프셋 꼴 `paid_at` 행 (g) 가 `backfillOpenedAt(D')` 에 `{ updated: 1 }` 로 채워지며, `markOpened`·`claimRefund`·`backfillOpenedAt` 의 쓰기 문장이 한 번씩이고, 새로 쓴 시각 문자열이 모두 UTC `Z` 꼴이다. |<!-- style-exempt: task V 원문 그대로 인용 -->
| V2 | 4 | integration | 판정 요약 1 의 풀이대로다. (a) `memory-purchase-store.test.ts` 의 O1(동시 두 번이 `opened`·`already_opened` 와 같은 `openedAt`)과 O2(두 번째가 `already_opened` 와 처음 시각 T)가 통과한다. (b) 인수 명령에서 TC-009·010 이 `open-report-success.test.ts` 95행·130행의 `openReport` 단언에서 실패하는지 실패 메시지로 확인한다. 저장소 쪽 단언이 먼저 실패하면 미충족이다 | 같은 명령에서 TC-open-to-unlock-009·010 의 저장소 단언(`markOpened` 두 번째가 `{ result: 'already_opened', openedAt: T }`, 동시 두 번이 `opened`·`already_opened` 와 같은 `openedAt`)이 메모리 저장소에서 통과한다. 두 TC 의 `openReport` 단언은 TASK-2 가 마친다. |
| V3 | 3 | unit | `purchase-rules.test.ts`. 열기·선점 사유 순서 표. 채우기 경계(1ms 앞·같음·1ms 뒤). 저장된 시각 읽기. 모킹 0개 | 새 비인수 단위 테스트가 V1 의 (1)~(5) 다섯 동작을 `sqliteD1()`(마이그레이션 0001~0005 적용) 위 D1 구현과 임시 디렉터리 위 파일 구현에 같은 기대값으로 돌려 통과한다. 메모리 구현도 같은 기대값으로 돈다. 세 구현이 같은 판정을 낸다는 확인이다. |
| V3 | 4, 5, 6, 7, 8, 9 | integration | `open-cases.ts`·`refund-cases.ts` 의 같은 사례를 메모리(4·5)·D1(6·7)·파일(8·9) 시험 파일이 `registerOpenCases`·`registerRefundCases` 로 등록한다. D1 은 `numberedD1()`(0001~0005 적용 메모리 SQLite). 파일은 임시 폴더. 사례 기대값은 구현마다 같다. 단언은 `findById` 로 읽은 기록으로 하고 구현 안쪽 상태를 보지 않는다 | 새 비인수 단위 테스트가 V1 의 (1)~(5) 다섯 동작을 `sqliteD1()`(마이그레이션 0001~0005 적용) 위 D1 구현과 임시 디렉터리 위 파일 구현에 같은 기대값으로 돌려 통과한다. 메모리 구현도 같은 기대값으로 돈다. 세 구현이 같은 판정을 낸다는 확인이다. |
| V4 | 2, 8 | integration | batch 2 의 `purchase-schema.test.ts`: 이관 전체 적용 뒤 세 칸이 text 이고 null 허용이다. 0001~0004 까지 적용해 넣은 옛 행이 0005 뒤에도 기존 칸 값이 같고 새 칸만 null 이다. batch 8 의 `file-purchase-store.test.ts`: 새 칸 셋이 없는 옛 행을 읽으면 세 시각이 null 이다 | 같은 단위 테스트에서 0005 적용 뒤 `pragma table_info(purchases)` 에 세 칸이 null 허용으로 있고, 0004 까지 들어 있던 행의 기존 칸 값이 적용 전후 같다. 파일 저장소에 세 칸이 없는 옛 행이 있으면 세 칸을 null 로 읽는다. |<!-- style-exempt: task V 원문 그대로 인용 -->
| V5 | 1 | integration | `apps/web/server/__tests__/time.test.ts`. `Z`·`+09:00` 꼴 수락. 오프셋 없는 값·꼴 틀린 값·달력에 없는 값에 `IsoOffsetError`(`raw` 가 입력 문자열). `formatKst(new Date('2026-11-02T01:00:00Z'))` 가 `process.env.TZ` 를 `UTC`·`America/New_York` 로 바꿔도 `2026-11-02T10:00:00+09:00` | `apps/web/server/time.ts` 비인수 단위 테스트가 `parseIsoWithOffset` 이 `Z`·`+09:00` 꼴을 받고 오프셋 없는 값·꼴 틀린 값에 `IsoOffsetError`(그 `raw` 가 입력 문자열)를 던지며, `formatKst(new Date('2026-11-02T01:00:00Z'))` 가 `process.env.TZ` 를 `UTC`·`America/New_York` 로 바꿔도 `2026-11-02T10:00:00+09:00` 임을 확인하고 통과한다. |
| V6 | 1~10 | static | 각 batch 끝에서 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 의 마지막 줄이 `GATE_VERIFY_RESULT=green`. 래퍼가 install·단위 테스트(acceptance 제외)·typecheck·lint·build 를 순서대로 돈다. 래퍼를 파이프·리다이렉트·서브셸로 감싸지 않는다. batch 10 끝의 결과를 V6 의 증거로 쓴다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

## 5. 리스크·트레이드오프

- R1 리스크: 파일 구현이 `store.json` 을 동기로 읽고 쓰는 동안 `lib/db/file.ts` 의 `recordPurchase`·`markPurchaseRefunded` 는 비동기로 읽고(`load`) 나중에 쓴다(`save`). 그 사이에 `markOpened` 가 파일을 쓰면 `file.ts` 의 오래된 사본이 그 열람 시각을 덮을 수 있다. 대응: 로컬 `next dev` 에서 구매 기록과 열어보기가 같은 순간에 겹쳐야 일어난다. `lib/db/file.ts` 머리 주석이 이미 동시 쓰기에 맞지 않는다고 밝힌 로컬 개발 전용 경로라 받아들인다. 임시 파일 후 이름 바꾸기로 반쯤 쓰인 파일을 읽어 저장소가 비는 일은 막는다(A6).
- R2 리스크: D1 의 SQL 조건과 `purchase-rules.ts` 의 사유 분류가 같은 조건을 두 곳에 적어 한쪽만 고치면 어긋난다. 대응: 공유 시험 사례(O3~O6·R3)가 세 구현에 같은 기대값을 걸어 SQL 쪽 어긋남을 잡는다. SQL 원문 꼴(`?NNN`·`julianday`·`returning`)은 task 2절과 ADR 원문 그대로 옮긴다.
- R3 리스크: 시험 대역(Node 내장 SQLite)과 실제 D1 의 차이. `?NNN` 은 `numberedD1` 이 풀어서 시험하고 실제 D1 은 그대로 받는다. `run()` 의 select 행 읽기와 `meta.changes` 도 대역과 실제 D1 이 같다고 본다(D1 의 `run()` 은 `results` 와 `meta` 를 모두 낸다). 이 task 에서는 실제 D1 에 닿지 못한다. 대응: 인수 시험의 `returning`·`julianday` 확인(`env.test.ts`)에 더해 개발 서버 D1 에 0005 를 적용한 뒤의 첫 확인을 TASK-8 체크리스트에 맡긴다.
- R4 리스크: 새 열에 쓰는 코드를 이관 전 운영에 배포하면 쓰기가 "no such column" 으로 실패한다(`AGENTS.md` 배포 절). 대응: 이 task 의 저장소 메서드는 TASK-2 가 잇기 전까지 호출처가 없고 기존 `recordPurchase` 는 새 칸을 쓰지 않는다. 그래도 0005 를 운영 D1 에 먼저 적용한 뒤에 열어보기 코드를 배포해야 한다(ADR-0003 배포 순서 1). 운영 적용은 사람이 한다.
- R5 리스크: 파일 구현이 `node:fs` 동기 API 를 import 한다. `AGENTS.md` 와 `docs/conventions.md` 4절은 "운영 서버 코드에서 `node:fs` 를 쓰지 않는다. 로컬 전용 `lib/db/file.ts` 만 예외"라고 적는다. 정적 import 자체는 기존 `lib/db/index.ts` 가 `file.ts` 를 불러 이미 같은 방식으로 Worker 번들에 싣고 있어 호출되지 않는 한 문제가 없다. 대응: 파일 구현은 D1 바인딩이 없을 때만 고른다(A7). Worker 번들에 처음 실리는 시점은 TASK-2 가 페이지에서 `getPurchaseStore` 를 import 할 때다. 그때 `cf:build` 와 workerd 프리뷰 연기 테스트로 확인한다. 예외 문구 갱신은 N절 문서 갱신 후보에 올린다.
- R6 리스크: 갱신이 실패한 뒤 다시 읽는 사이에 상태가 바뀌는 경쟁(A5). 대응: 던져서 저장 실패로 나가게 한다. 사용자는 다시 누르면 된다. 이 분기는 결정적으로 재현할 수 없어 시험하지 않는다.
- R7 리스크: `getPurchaseStore()` 의 갈림은 대응하는 task V 줄이 없어 새 시험을 쓰지 않는다. 대응: 코드는 `store()` 와 같은 `d1Binding()` 을 쓰는 두 줄이고 typecheck 와 build 가 받는다. 호출처가 생기는 TASK-2 의 시험과 연기 테스트가 실제 갈림을 본다.
- R8 리스크: 공용 심볼 fan-in. graphify skip 사유: `.planning/graphify-out/graph.json` 이 이 worktree 와 메인 체크아웃 어디에도 없다(`ls` 확인). 대신 Grep 으로 호출처를 세었다. 대조군으로 같은 방식이 `sqliteD1` import 7곳과 `formatKst` 의 `run-refund.ts` 재내보내기 1곳을 잡았다. 수정하는 `sqliteD1` 은 import 파일 7개가 모두 시험 파일이다(`lib/__tests__/db.test.ts`·`unlock.test.ts`·`paymentWebhookOutcome.test.ts`. `scripts/ops/refund-adapters.test.mjs`. 인수 시험의 `env.test.ts`·`support-store-rows.test.ts`·`support/sqlite.ts`). 호출처가 5개를 넘어 호환성 전략을 적는다. 바뀌는 것은 `run()` 이 select 문장일 때 `results` 를 채우는 것 하나뿐이고 `first()`·`bind`·select 가 아닌 `run()` 은 그대로다. 이 파일들과 `support/sqlite.ts` 를 거쳐 쓰는 인수 시험 지원 코드 가운데 `run()` 을 직접 부르는 곳은 insert·update 문장뿐이고(`env.test.ts` 70행·`support-store.test.ts` 75행) `batch` 는 delete 문장만 돌린다. 게이트 래퍼가 전체 단위 테스트를 돌려 받는다. `getPurchaseStore` 의 런타임 호출처는 0이다(`report-view.ts`·`open-report.ts` 는 주석에만 나온다). 대조군으로 같은 Grep 이 `purchase-store.ts` 의 정의와 그 주석 줄을 잡았다. `d1Binding`·`DATA_DIR` 은 새로 내보내는 것이라 기존 호출처가 없다. `parseIsoWithOffset`·`formatKst` 의 런타임 호출처는 지금 0이고(스텁 단계) 시그니처는 그대로다.
- R9 리스크: 시험 파일이 많고 공유 사례를 구현마다 등록해 batch 가 10개로 늘었다. 대응: 각 batch 는 한 책임이고 시험을 포함해 200줄 안팎으로 맞췄다. 메모리·D1·파일이 모두 "열기 계열"과 "환불·채우기 계열"의 같은 순서를 따르므로 리뷰는 같은 모양을 세 번 보면 된다.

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
| 1 | V5 충족 · integration apps/web/server/__tests__/time.test.ts (9개 모두 통과, 게이트 래퍼 안 단위 테스트 단계에서 돎)<br>V6 충족(이 batch 시점) · static `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 마지막 줄 `GATE_VERIFY_RESULT=green`. V6 증거는 batch 10 끝 결과를 쓴다 | skip: `.planning/graphify-out/graph.json` 이 없다. 대신 Grep 으로 호출처를 셌다. 이 batch 는 `parseIsoWithOffset`·`formatKst` 의 시그니처와 이름을 바꾸지 않고 몸체만 채웠다. 런타임 호출 0곳(`server/refund/run-refund.ts` 가 `formatKst` 를 다시 내보내는 1곳과 `Clock` 타입 import 2곳뿐, 대조군으로 같은 Grep 이 이 셋을 잡았다) | 돌림(변이 두 회차, 래퍼로). (1) `time.ts` 에서 오프셋 부호 무시(`sign === "-" ? 1 : 1`)·`formatKst` 를 `getTimezoneOffset()` 기반으로·시 상한 `hours > 24` 로 바꿈 → red 2건: "Z, +09:00, -05:00 꼴로 쓴 같은 순간은 같은 시각이 된다"(기대 `2026-11-02T01:00:00.000Z`, 받은 값 `2026-11-01T15:00:00.000Z`)와 "실행 환경의 시간대가 UTC 든 뉴욕이든 같은 한국 시각을 쓴다"(기대 `…T10:00:00+09:00`, 받은 값 `…T01:00:00+09:00`). `hours > 24` 변이는 안 잡혔다. 24시는 아래 날짜 굴림 검사가 이미 걸러서 동작이 같은 중복 검사다. (2) 날짜 굴림 검사를 `wallClock.getUTCMonth() === 99` 로 바꿈 → red 1건: 달력에 없는 날짜(2월 30일) 케이스가 `expected undefined to be an instance of IsoOffsetError`. 복구 뒤 `grep -c 'getTimezoneOffset\|=== 99\|? 1 : 1\|hours > 24' time.ts` 0건, 래퍼 green(복구 전 첫 green 과 같은 `tree=21291690…`) | - 테스트: apps/web/server/__tests__/time.test.ts ← V5 — 케이스 9개 / 경계값 3·단위 변환 4·판정 순서 0·null 빈값 2·화면 동작 0<br>- 테스트 이름: 제목 9개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응. 구현 메모의 일곱 개에서 둘이 늘었다. "초·소수부 생략과 포함"을 결과가 달라 둘로 나눴고(초 생략은 null 빈값, 소수부는 단위 변환), 밀리초를 버리는 쓰기를 단위 변환 하나로 더했다. 오프셋이 -05:00 인 입력은 첫 케이스 안에 넣어 부호 방향을 문다(+ 오프셋만 있으면 부호를 무시하는 변이가 살아남는다)<br>주석 문체: 직역·의인화 0건. `자리` 는 제목의 "세 자리"(자릿수) 한 곳이라 추상 명사로 쓴 곳 없음 |
| 2 | V4 의 D1 쪽 충족 · integration apps/web/server/purchases/__tests__/purchase-schema.test.ts (2개 모두 통과, 게이트 래퍼 안 단위 테스트 단계에서 돎). V4 의 파일 저장소 쪽은 batch 8 몫이라 이 batch 에서 판정하지 않는다<br>V6 충족(이 batch 시점) · static `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 마지막 줄 `GATE_VERIFY_RESULT=green`. V6 증거는 batch 10 끝 결과를 쓴다 | skip: export 한 심볼을 바꾸지 않는다(SQL 이관 파일 하나와 새 시험 파일 하나뿐이라 호출처가 생기지 않는다) | 돌림(변이 세 회차, 래퍼로). (1) 0005 의 `opened_at` 줄을 `text not null default ''` 로 바꿈 → red 2건: 칸 속성 시험은 `opened_at` 의 notnull 이 기대 0 인데 1, 옛 행 시험은 두 행의 `opened_at` 이 기대 null 인데 `""`. (2) 0005 끝에 `update purchases set amount = 0 where amount is null;` 를 더함 → red 1건: 옛 행 시험만 무료 기간 행 `p-2` 의 `amount` 가 기대 null 인데 0. (3) `refund_inquiry_at` 을 `integer` 로 바꿈 → red 1건: 칸 속성 시험만 type 이 기대 `text` 인데 `integer`. 복구 뒤 `grep -c "not null default\|update purchases\|integer" 0005_open_step_columns.sql` 0건, 래퍼 green(`tree=e4721e97…`. 이 값은 6절 기록을 채운 뒤의 작업트리라 첫 green `tree=aad7e4c4…` 와 다르다). 래퍼 첫 회차는 시험 기대값 오류로 red 였다: `alter table add column` 으로 더한 칸은 `pragma_table_info` 의 type 이 대문자 `TEXT` 로 읽혀 SQL 에서 `lower(type)` 으로 맞췄다 | - 테스트: apps/web/server/purchases/__tests__/purchase-schema.test.ts ← V4 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응. 칸 속성 시험(null 허용)과 옛 행 시험(기존 값 유지와 새 칸 null)은 전제·결과가 달라 나눈 채 둔다. 위 변이 (2)는 옛 행 시험만, (3)은 칸 속성 시험만 잡아 서로 대체되지 않는다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V3 의 규칙 쪽 충족 · unit apps/web/server/purchases/__tests__/purchase-rules.test.ts (23개 모두 통과, 게이트 래퍼 안 단위 테스트 단계에서 돎). V3 의 "세 구현이 같은 기대값으로 통과" 쪽은 batch 4~9 몫이라 이 batch 에서 판정하지 않는다<br>V6 충족(이 batch 시점) · static `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 마지막 줄 `GATE_VERIFY_RESULT=green`. V6 증거는 batch 10 끝 결과를 쓴다 | 호출함. 새 export 만 더하고 기존 export 는 건드리지 않았다. `graphify explain "isPremiumProduct" --graph .planning/graphify-out/graph.json` 이 "No node matching" 이라 기존 심볼·호출처 0(새 파일). 대조군 `formatKst` 는 노드 2개를 찾아 그래프는 동작한다. 호출처는 batch 4 이후 저장소 구현 셋이 생긴다 | 돌림(변이 두 회차, 래퍼로). (1) `purchase-rules.ts` 에서 `explainOpenMiss` 의 처리 중 표시 검사와 열람 시각 검사 순서를 맞바꿈, `explainClaimMiss` 의 환불 시각 검사와 열람 시각 검사 순서를 맞바꿈, `isBackfillTarget` 의 `<` 를 `<=` 로, `readStoredTime` 의 `!value` 를 `null`·`undefined` 만 거르는 검사로 바꿈 → red 4건(`Tests 4 failed`). 출력에 남은 둘은 "결제 확인이 배포 시각과 정확히 같으면 대상이 아니다"(기대 false 받은 값 true)와 "null, undefined, 빈 문자열은 null 로 읽는다"(기대 null 받은 값 `Invalid Date`)다. (2) 순서 변이 둘만 다시 적용 → red 2건: "처리 중 표시와 열람 시각이 함께 있으면 refund_in_progress 를 돌려준다"(기대 `refund_in_progress` 받은 값 `already_opened`)와 "환불 시각과 열람 시각이 함께 있으면 already_refunded 를 돌려준다"(기대 `already_refunded` 받은 값 `opened`). 복구 뒤 `grep -c '<= deployedAt' purchase-rules.ts` 0건, 순서 두 군데는 Edit 로 원래 줄 순서로 되돌렸고 래퍼 green(복구 뒤 `tree=e0dbe3a9…` 가 변이 전 마지막 green 과 같다) | - 테스트: apps/web/server/purchases/__tests__/purchase-rules.test.ts ← V3 — 케이스 23개 / 경계값 3·단위 변환 1·판정 순서 13·null 빈값 6·화면 동작 0<br>- 테스트 이름: 제목 23개 대조, 걸린 것 없음. 처음 쓴 describe 제목 "까닭 가르기" 둘이 직역 동사 `가른다` 어간이라 "까닭 판정" 으로 고쳤다<br>- 케이스 판단: 시나리오 23개 = 케이스 23개, 모두 V·결함 종류 대응. 구현 메모의 표에서 둘을 바꿨다. 열기의 "처리 중 표시만"은 "처리 중 표시와 열람 시각이 함께 있음"으로, 선점의 "열람 시각만"은 "열람 시각과 처리 중 표시가 함께 있음"으로 바꿨다. 원래 행은 그 검사를 지우는 변이만 잡고 두 검사의 순서가 바뀌는 변이는 못 잡는다. 바뀐 행은 둘 다 잡는다. `isPremiumProduct` 는 상품 목록 포함 여부라 다섯 종류 밖이고 batch 6·8 의 읽기 변환 사례가 받는다<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | | | | |
| 5 | | | | |
| 6 | | | | |
| 7 | | | | |
| 8 | | | | |
| 9 | | | | |
| 10 | | | | |

## N. Notes

- 인수 시험의 batch별 기대 상태: batch 4 끝에는 `open-report-success.test.ts` 의 TC-007·009·010 이 모두 `openReport` 단언에서 실패한다(스텁). batch 7 끝에는 `store-conditional-update.test.ts` 의 (가)만 녹색이고 (나)와 (가)(나) 대조는 적색이다. batch 9 끝에 세 `it` 가 모두 녹색이다. 그 밖 인수 시험의 적색은 다른 task 몫이라 이 task 의 판정에 쓰지 않는다.
- 문서 갱신 후보(이 task 는 고치지 않는다): `AGENTS.md` 와 `docs/conventions.md` 4절의 "로컬 전용 `lib/db/file.ts` 만 예외" 문구에 `server/purchases/file-purchase-store.ts` 가 더해진다. `docs/architecture.md` 4.3 의 이관 목록(넷에서 다섯)과 구매 표 칸 목록에 0005 의 세 칸이 더해진다. 둘 다 에픽 끝의 `/document-release` 에서 다룬다.
- 운영 적용: 0005 의 운영 D1 적용은 사람이 `AGENTS.md` 배포 절 순서(대기 목록 확인 → time-travel 북마크 → `d1:remote` → 원격 `pragma table_info`)로 한다. 이 task 의 워커는 `d1:remote` 와 `cf:deploy` 를 실행하지 않는다.
- 파일 저장소 시드의 파일 이름(`store.json`)과 새 칸 이름은 인수 시험 `store-rows.ts` 머리 주석이 "가정"이라고 적은 값이다. 이 계획은 그 값을 그대로 구현의 정본으로 정했다(A6). 다르게 바꾸면 인수 시험 시드 함수도 고쳐야 한다.
- 구현 중 인수 시험 파일을 고쳐야 한다는 판단이 서면 고치지 말고 워커 보고의 blocker 로 올린다.
- 착수 지점: 742b716
