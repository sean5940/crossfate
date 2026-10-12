<!-- template: null -->
---
doc-type: task-context
template-version: null
created: 2026-10-10
last-reviewed: 2026-10-12
status: active
epic-key: open-to-unlock
task-id: TASK-0a
input-docs:
  - .planning/epics/open-to-unlock/brief.md
related:
  - .planning/epics/open-to-unlock/tasks/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
supersedes: null
superseded-by: null
---

# TASK-0a 맥락: 승인된 설계(ADR-0001·0002·0003)의 결정과 공개 API 시그니처 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 승인된 S3 묶음의 ADR 세 개에서 결정 절(2절)과 공개 API 시그니처 절(6절)을 원문 그대로 옮긴 사본이고, S4a 계획 세션이 Source 를 읽어 확인한 실제 배치를 덧붙인다. TASK-0a 와 모든 구현 task(TASK-1~8)가 이 파일을 설계 정본의 사본으로 읽는다. 원문과 이 사본이 다르면 원문(Product)이 이긴다.

## 1. 출처

승인 blob 은 `brief.md` 4절 표에 있다. 아래 sha256 은 이 사본을 만든 S4a 입력 사본(2026-10-12)의 값이다.

| Product 경로 | 입력 사본 sha256 |
|---|---|
| decisions/adr/0001-open-step-server-gate.md | b1720fc1111bff25ff115163e08fc9caba4fb2a8e6a58d9a856f11e91a3610c0 |
| decisions/adr/0002-refund-decision-by-inquiry-time.md | 0577db8993357bc12a3706a84bfd533a56f75ba4b041a536e87d3e9ecc8c00f6 |
| decisions/adr/0003-open-step-deployment.md | 04d3aafbce1b85a4e8b7e37ee6132863f88e81d99381db63b5ae318be6d153e9 |

## 2. 결정 원문

### 2.1 ADR-0001 2절 Decision

```text
**결정**: 리포트 자리의 표시는 서버 모듈 `getReportView` 하나가 구매 기록으로 판정하고, 열어보기는 경로가 고정된 route handler `POST /api/open-step/open` 이 조건부 갱신 한 번으로 열람 시각을 저장한 뒤에만 본문을 돌려준다.

부연:

- 구매 기록 접근은 `PurchaseStore` 포트로 감싼다. 실제 구현은 기존 구매 기록 저장소에 붙이고 테스트는 같은 포트의 메모리 구현으로 저장 실패를 주입한다.
- 기존 저장소는 운영 D1(SQLite)과 로컬 `next dev` 의 파일 저장소 두 구현이 `apps/web/lib/db/types.ts` 의 `Store` 인터페이스를 함께 지킨다(`apps/web/lib/db/d1.ts`·`file.ts`, 고르는 곳은 `apps/web/lib/db/index.ts` 의 `store()`). 이 저장소 규칙에 따라 열람·환불 처리 중·문의 접수 시각을 다루는 저장 메서드는 두 구현에 함께 더한다. `getPurchaseStore()` 는 `store()` 가 고른 구현 위에 `PurchaseStore` 를 얹는다.
- D1 구현의 SQL 은 `createD1PurchaseStore(db: D1Database)` 한 곳에 둔다. `D1Database` 는 기존 포트(`apps/web/lib/db/d1.ts`)다. 테스트는 기존 시험 대역 `sqliteD1()`(`apps/web/lib/__tests__/sqliteD1.ts`. Node 내장 SQLite 에 `apps/web/migrations` 를 차례로 적용한다)을 넘긴다. 운영과 같은 SQLite 방언이라 조건부 갱신의 SQL 조건과 `returning` 을 그대로 시험하고 새 의존성이 필요 없다. 동시 요청 원자성은 갱신 한 문장이라 DB 가 보장하고 테스트는 조건과 반환 행을 본다.
- 섹션 데이터는 `ReportContentSource` 포트로 읽는다. 포트와 `getReportContentSource()` 는 따로 된 모듈 `report-content-source.ts` 에 두고 `report-content.ts` 만 그 모듈을 import 해 부른다. 테스트는 `report-content-source` 모듈을 통째로 대체(`vi.mock`)해 결정적 픽스처 리포트를 낸다. 호출자 `loadReportOutline`·`loadReportSections` 와 대체 대상이 다른 모듈이라 대체가 페이지·opengraph·guarded route 렌더까지 닿는다. 같은 모듈 안 호출은 모듈 대체로 바꿀 수 없어서 두 모듈로 나눈다.
- 화면 문구는 서버 페이지가 `getOpenStepMessages(locale)` 로 골라 컴포넌트 prop `messages` 로 넘긴다. 클라이언트 컴포넌트는 i18n 제공자에 기대지 않아 테스트가 `OPEN_STEP_MESSAGES_KO` 를 바로 넘겨 렌더한다.
- `getReportView` 는 세 갈래를 낸다. `pre_open`(결제 확인·환불 안 됨·열람 시각 없음)은 리포트 제목과 섹션 제목 목록만 담는다. 환불 처리 중(`refund_claimed_at` 있음)인 구매도 환불이 끝나기 전까지는 `pre_open` 이고 그때 누르면 409 가 난다. `opened`(열람 시각 있음)는 섹션 제목과 본문을 담는다. `unchanged`(결제 확인 전·환불됨·구매 없음)는 기존 렌더 경로에 넘겨 지금 동작을 바꾸지 않는다(PRD 5절).
- 섹션 본문을 읽는 함수(`loadReportSections`)는 `server-only` 모듈에 두고 `getReportView` 와 `openReport` 만 부른다. 결과·궁합 페이지, 두 페이지의 opengraph 이미지, 리포트를 다루는 서버 액션은 기존의 본문 직접 호출을 `getReportView` 로 바꾼다. 결제 복귀 경로는 리다이렉트만 하고 본문을 읽지 않는다.
- 목차와 리포트 제목은 `loadReportOutline` 이 낸다. 이 함수의 `toc` 와 `loadReportSections(...).map(s => s.title)` 은 같은 `ReportContentSource.report` 결과에서 나와 개수·순서·문자열이 같다(AC-open-to-unlock-003). 서버 안에서 본문까지 만들어진 리포트를 읽더라도 `loadReportOutline` 은 제목만 남겨 돌려준다.
- 열람 시각 저장은 `PurchaseStore.markOpened` 의 조건부 갱신 한 문장이다. 꼴은 `update purchases set opened_at = ?1 where id = ?2 and settled = 1 and refunded_at is null and refund_claimed_at is null and opened_at is null returning opened_at` 이다. 결제 확인은 기존 칸 `settled = 1` 이고 그 행의 `paid_at` 이 결제 확인 시각(`PurchaseRecord.paymentConfirmedAt`)이다. 시각 칸은 기존 `paid_at`·`refunded_at` 처럼 ISO 문자열(text)이다. 새로 쓰는 시각은 모두 UTC `Z` 꼴(`Date.prototype.toISOString()`)로 쓰고, SQL 안에서 시각을 견줄 때는 문자열 비교 대신 `julianday(...)` 로 견준다(SQLite 는 `Z`·`±HH:MM` 꼴을 읽는다). 파일 구현은 같은 조건을 읽기·판정·쓰기 사이에 `await` 없이 한 번에 낸다. 로컬 `next dev` 는 Node 프로세스 하나라 그 사이에 다른 요청의 쓰기가 끼지 않는다. 갱신 행이 없으면 다시 읽어 `already_opened`(기존 값 그대로) 또는 `not_openable` 로 나눈다. 동시 요청 둘 가운데 하나만 갱신하고 다른 하나는 `already_opened` 로 본문을 받는다(AC-open-to-unlock-006·007).
- `$now` 는 `Clock` 포트의 서버 시각이다. 요청 시작과 응답 사이의 서버 시각이 된다(AC-open-to-unlock-005). 환불 처리 중 표시 `refund_claimed_at` 은 ADR-0002 가 정한다. 이 칸이 있으면 열지 않아 환불과 열람이 같은 구매에 함께 성립하지 않는다.
- route handler 응답: 성공은 200 과 `{ status: 'opened', sections }`. 실패는 저장 실패 500, 접근 불가 403, 구매 없음 404, 열 수 없는 구매 409, 잘못된 입력 400 이고 본문 `{ status: 'error', code }` 에 섹션 본문을 담지 않는다.
- 클라이언트 컴포넌트 `OpenStepReport` 가 UXDR-0001 의 상태 전환을 맡는다. 누르는 순간 상태를 `loading` 으로 바꿔 버튼을 `disabled` 로 두고 요청을 한 번만 보낸다(AC-open-to-unlock-011). `fetch` 가 reject 되면 offline 문구, 서버가 2xx 밖으로 답하면 error 문구를 보인다. 자동 재전송하지 않는다. 성공 응답의 섹션으로 같은 자리를 `OpenedReport` 로 바꾸고 첫 섹션 제목에 초점을 옮긴다.
- UX Key 는 DOM 속성 `data-ux-key` 에 `ux.open_to_unlock.<NN>.<element>` 문자열로 단다. html-file 원본과 같은 속성이다. 01 은 luck-deep, 02 는 match-deep 이고 같은 컴포넌트에 `screen` 값만 바꿔 넘긴다.
- 열어보기 요청의 접근 판정은 기존에 그 리포트 본문을 볼 수 있던 사람과 같게 둔다(`ReportAccess.canView`). Source 를 보면 결과·궁합 페이지는 구매 기록(`findUnlockedPurchase`)만으로 본문을 보이고 소유자 판정(`isOwner`)은 본문을 가르지 않는다. 그래서 링크를 가진 구매자 아닌 사람도 열어보기를 누를 수 있다. 사람이 2026-10-11 이 규칙을 지금처럼 두기로 정했다(N절). 이 에픽은 접근 규칙을 바꾸지 않는다.
- 본문을 내보내지 않아야 하는 응답 경로 목록을 상수 `OPEN_STEP_GUARDED_ROUTES` 로 둔다. 렌더 테스트(AC-open-to-unlock-012·024·026)가 이 목록을 돈다. 리포트를 다루는 서버 액션이 더 있으면 S4a TASK-0a 가 Source 에서 찾아 이 목록에 더한다.
```

ADR-0001 3절 리스크 표 원문:

```text
| 리스크 | 발현 시 영향 | 모니터링 방법 |
|---|---|---|
| 본문을 직접 읽는 기존 호출이 `OPEN_STEP_GUARDED_ROUTES` 밖에 남음 | 열람 시각 없이 본문 누출(NFR-open-to-unlock-02 위반) | `loadReportSections` 를 부르는 파일이 두 모듈뿐이고 `report-content-source` 를 import 하는 앱 파일이 `report-content.ts` 하나뿐인지 S4b 리뷰에서 검색하고, 렌더 테스트가 목록 전체를 돈다 |
| 링크를 가진 구매자 아닌 사람이 본문 자리에 들어옴(확인됨, 2026-10-11 사람이 받아들임) | 그 사람이 열어보기를 눌러 구매자의 환불 기회를 없앤다 | 환불 문의에서 구매자가 "열지 않았다"고 하는데 열람 시각이 있는 건수를 운영자가 센다. 늘면 접근 규칙을 바꾸는 새 에픽으로 돌린다 |
| 파일 구현과 D1 구현의 조건부 갱신이 다르게 동작함 | 로컬과 운영에서 열람·환불 판정이 갈린다 | 같은 통합 TC 를 `sqliteD1()` 위 D1 구현과 임시 디렉터리 위 파일 구현에 모두 돌린다 |
| ISO 문자열 시각 비교가 꼴이 섞이면 틀림 | 168시간 경계 판정이 어긋난다 | 저장하는 시각은 모두 UTC `Z` 꼴 ISO 문자열로 쓰고 비교는 코드에서는 `Date` 로, SQL 에서는 `julianday(...)` 로 읽어서 한다. 기존 `paid_at` 의 실제 꼴은 S4a TASK-0a 가 확인한다 |
```

ADR-0001 N절 가운데 S4a TASK-0a 에 맡긴 줄 원문:

```text
- 테스트 계획 N절 2·3 의 요청은 이 반복에서 풀지 못했다. `unlockReport` 의 `FormData` 필드 이름과 `confirmPayment` 가 부르는 결제 대행사 확인 모듈은 Source 를 읽어야 정할 수 있는데 생산 세션 입력에 Source 가 없다. 두 서버 액션의 시그니처는 이 에픽이 바꾸지 않으므로 S4a TASK-0a 가 기존 `unlockReport` 테스트의 입력 꼴과 결제 확인 모듈 경로를 읽어 이 절에 적고 테스트 계획이 그대로 쓴다.
- 환불된 구매와 결제 확인 전 구매는 `unchanged` 로 기존 렌더에 넘긴다. 기존 렌더가 환불된 구매에 본문을 보이는지는 확인하지 못했다. 보인다면 이 에픽 범위 밖(PRD 5절)이지만 S4a 에서 PO 에게 알린다.
```

### 2.2 ADR-0002 2절 Decision

```text
**결정**: 환불 스크립트는 `--inquiry-at` 에 오프셋이 붙은 ISO 8601 시각을 필수로 받아 순수 함수 `decideRefund` 로 열람 → 기간 순서로 판정하고, 환불일 때만 `refund_claimed_at` 조건부 갱신으로 처리 중 표시를 잡은 뒤 취소를 요청한다.

부연:

- 입력: `--inquiry-at 2026-10-10T14:03:00+09:00` 꼴만 받는다. 오프셋이 없거나 결제 확인 시각보다 앞서거나 스크립트 시계보다 뒤면 입력 오류로 끝내고 아무것도 쓰지 않는다.
- 판정(`decideRefund`, 쓰기 없음):
  1. 결제 확인 전이거나 이미 환불됐으면 입력 오류다.
  2. 열람 시각이 있으면 사유 `opened`(출력 "열람함")로 거절한다. 문의 접수 시각과 견주지 않는다(REQ-open-to-unlock-010).
  3. `inquiryAt <= paymentConfirmedAt + 168시간` 이면 환불, 넘으면 사유 `window_expired`(출력 "기간 지남")로 거절한다. 밀리초 단위로 견주므로 정각은 안이고 1초 넘으면 밖이다(AC-open-to-unlock-015·016). 시계(실행 시각)는 경계 판정에 쓰지 않는다(REQ-open-to-unlock-020).
- 실행(`runRefund`):
  1. 환불 판정이면 `PurchaseStore.claimRefund` 로 `update purchases set refund_claimed_at = ?1 where id = ?2 and settled = 1 and opened_at is null and refunded_at is null and refund_claimed_at is null returning refund_claimed_at` 을 한 번 친다(D1 구현. 파일 구현은 ADR-0001 2절과 같이 `await` 없이 한 번에 판정·쓰기). 갱신 행이 없으면 다시 읽어 열람 시각이 생겼으면 "열람함" 거절로 바꾼다. 이 경우도 쓰기는 없다.
  2. 잡았으면 결제 대행사에 결제 금액 전액(`amount`) 취소를 한 번 요청한다.
  3. 성공하면 `completeRefund` 로 `update purchases set refunded_at = ?1, refund_inquiry_at = ?2 where id = ?3 and refund_claimed_at is not null` 을 쓰고 `refund_claimed_at` 은 남긴다. 실패하면 `releaseRefundClaim` 으로 `refund_claimed_at` 을 비우고 오류로 끝낸다.
  - 쓰는 시각은 모두 ADR-0001 2절대로 UTC `Z` 꼴 ISO 문자열이다. `$now` 는 `Clock.now()` 다.
- 열어보기의 조건부 갱신은 `refund_claimed_at IS NULL` 을 조건에 둔다(ADR-0001). 그래서 같은 구매에 대해 먼저 성공한 쪽만 이긴다. 열람이 먼저면 환불은 거절되고, 처리 중 표시가 먼저면 열어보기는 409 로 열리지 않는다. 환불된 구매는 REQ-open-to-unlock-001 의 열기 전 상태가 아니다.
- 출력: 사람이 읽는 줄과 맨 끝 JSON 한 줄을 표준 출력에 낸다. 시각은 모두 `+09:00` ISO 8601 이다.
  - 환불: `환불: 전액 <amount>원 취소 요청함`, `환불 시각: …`, `문의 접수 시각: …`
  - 열람 거절: `거절: 열람함`, `열람 시각: …`
  - 기간 거절: `거절: 기간 지남`, `결제 확인 시각: …`, `168시간 경계 시각: …`, `문의 접수 시각: …`
- 종료 코드: 환불 0, 거절 2, 입력 오류·취소 실패·저장 실패 1.
- 문의 접수 시각은 환불했을 때만 `refund_inquiry_at` 으로 남긴다. 거절은 기록을 바꾸지 않아야 해서 남기지 않고, 근거는 스크립트 출력이 맡는다.
```

ADR-0002 3절 리스크 표 원문:

```text
| 리스크 | 발현 시 영향 | 모니터링 방법 |
|---|---|---|
| 취소 성공 뒤 기록 실패로 `refund_claimed_at` 만 있고 `refunded_at` 이 빈 행 | 구매자는 열 수 없고 환불 기록이 빠진다 | 스크립트가 종료 코드 1 과 함께 구매 id 와 "취소 요청 성공, 기록 실패" 를 출력한다. 미열람 비율 쿼리 실행 때 처리 중만 있는 행 수를 함께 낸다(ADR-0003) |
| 운영자가 문의 접수 시각을 잘못 넣음 | 기간 판정이 틀린다 | 입력이 결제 확인 전이거나 시계보다 뒤면 거절한다. 출력에 넣은 값을 그대로 다시 보인다 |
| payment-launch TASK-4 의 기존 스크립트 진입점·인자 꼴이 이 결정과 다름 | 인자 이름이 바뀐다 | TASK-0a 가 진입점을 확인하고 `--inquiry-at` 만 더한다 |
```

### 2.3 ADR-0003 2절 Decision

```text
**결정**: 칸 추가 이전 → 약관 절 배포 → 배포 체크리스트 확인 → 배포 시각 D 를 정해 `backfill-opened-at --deployed-at D` 실행 → 곧바로 열어보기 코드 배포 순서로 내고, 운영 대조는 D 뒤에 결제가 확인된 기록의 세 시각만 읽는 스크립트 둘로 내며, payment-launch 와 겹치는 일은 이 에픽 task 가 맡는다.

부연:

- 스키마 이전(되돌릴 수 있는 칸 추가만): 구매 기록에 `opened_at`, `refund_claimed_at`, `refund_inquiry_at`(모두 기존 `paid_at`·`refunded_at` 처럼 ISO 문자열 text, null 허용)을 더한다. 기존 칸과 값은 바꾸지 않는다. 운영은 D1 이관 파일 `apps/web/migrations/0005_open_step_columns.sql` 로, 로컬 파일 저장소는 빈 칸을 null 로 읽는 것으로 맞춘다.
- 배포 순서:
  1. 스키마 이전을 적용한다. 옛 코드는 새 칸을 읽지 않으므로 그대로 돈다.
  2. 약관 절(UX-open-to-unlock-03, `OpenStepTermsSection`)만 담은 배포를 낸다. 결과·궁합 페이지와 열어보기 route handler 는 아직 바꾸지 않는다. 이 배포가 운영에 선 시각을 체크리스트의 개정 약관 운영 배포 확인 시각으로 적는다.
  3. 배포 체크리스트(아래)의 지침 대조 완료와 보강안 항목을 확인한다. 둘 가운데 하나라도 확인되지 않으면 4로 가지 않는다(REQ-open-to-unlock-019).
  4. 운영자가 지금 시각을 배포 시각 D 로 정해 체크리스트에 적고 `backfill-opened-at --deployed-at D` 를 실행한다. 결제가 확인됐고(`settled = 1`) 결제 확인 시각 `paid_at` 이 D 보다 앞서며 `opened_at` 이 비어 있고 상품(`product_id`)이 luck-deep·match-deep 인 행에 `opened_at = D` 를 한 문장으로 쓴다. 꼴은 `update purchases set opened_at = ?1 where settled = 1 and opened_at is null and product_id in ('luck-deep', 'match-deep') and julianday(paid_at) < julianday(?1)` 이고 `?1` 은 D 의 UTC `Z` 꼴 ISO 문자열이다. 테스트 결제와 실구매를 가르지 않는다(REQ-open-to-unlock-014). 시각 비교는 문자열끼리 하지 않고 `julianday` 로 한다(ADR-0001 2절·리스크 표). 결제 확인 전 기록과 이미 열람 시각이 있는 기록은 바뀌지 않는다(AC-open-to-unlock-018). 같은 D 로 다시 실행해도 더 바뀌는 행이 없다. 상품 칸 이름 `product_id` 는 ADR-0001 N절과 같은 가정이고(`settled`·`paid_at` 만 확인됐다) S4a TASK-0a 가 실제 칸 이름으로 맞춘다. `listPurchaseTimes` 의 상품 거르기도 같다.
  5. 4가 끝나면 곧바로 ADR-0001·0002 코드(결과·궁합 페이지의 `getReportView`, 열어보기 route handler, 환불 스크립트 판정)를 배포한다. 새 코드가 서는 순간 D 전 결제 확인 기록은 모두 열람 시각이 있어 연 뒤 표시로 보이고, 그 뒤에 확인된 결제는 열기 전 표시가 된다.
  - 4 와 5 사이는 옛 코드가 돈다. 옛 코드는 `opened_at` 을 읽지 않으므로 4가 쓴 값은 화면을 바꾸지 않는다. 이 사이에 옛 코드가 확인한 결제는 `paid_at` 이 D 뒤라 채워지지 않고, 열람 시각 없이 본문을 받은 뒤 새 코드에서 열기 전 표시로 보인다. 이 틈은 4와 5를 한 터미널에서 연달아 실행하는 시간만큼이다(3절 리스크).
  - 5가 실패하거나 미뤄지면 4는 그대로 둬도 된다. 다시 배포할 때 4를 새 D' 로 다시 실행하고 체크리스트의 D 를 D' 로 고친다. D 와 D' 사이에 확인된 기록만 D' 로 채워지고 이미 D 로 채운 행은 바뀌지 않는다. 대조 도구가 쓰는 배포 시각은 마지막에 적은 값이다.
  - 2를 4·5 와 같은 배포에 넣지 않는 까닭: 같은 배포면 약관이 운영에 선 시각이 D 보다 늦어 AC-open-to-unlock-021 의 "배포 시각보다 늦지 않다" 를 어긴다. 2와 4 사이에는 약관 절이 아직 운영에 없는 열어보기 단계를 적는다(UX-open-to-unlock-03 N절). 2와 4를 같은 날 연달아 내서 그 기간을 줄인다.
- 배포 체크리스트(REQ-open-to-unlock-017·019, AC-open-to-unlock-021·029): 이 에픽 task 가 Source `.planning/epics/open-to-unlock/deploy-checklist.md` 에 둔다(경로는 payment-launch 의 `.planning/epics/payment-launch/` 배치에 맞춘 가정이고 S4a 가 확인한다). 항목마다 상태(확인됨·해당 없음·미확인)와 확인 시각(오프셋이 붙은 ISO 8601)과 근거 칸을 둔다.
  - 지침 대조 완료: 근거는 REQ-open-to-unlock-018 의 대조 기록(조항, 고지·시험 사용 요건별 판정, 대조 날짜) 위치다. 확인 시각은 D 보다 앞서야 한다.
  - 대조 미충족 요건의 보강안 준비: 두 요건이 모두 충족이면 해당 없음이다. 미충족이 있으면 그 요건을 메우는 CR 이나 새 에픽의 보강안이 열어보기 단계와 함께 운영에 나갈 수 있음을 확인한 시각을 적고 그 시각은 D 보다 앞서야 한다.
  - 개정 약관 운영 배포: 근거는 2의 배포와 AC-open-to-unlock-020 확인이다. 확인 시각은 D 보다 늦지 않아야 한다.
  - 열어보기 단계 운영 배포: D 와 4의 출력(바꾼 행 수)과 5가 운영에 선 시각을 적는다.
- 운영 대조 도구(운영자가 터미널에서 실행). 두 스크립트 모두 체크리스트에 적은 D 를 `--deployed-at` 으로 받아 `paid_at` 이 D 보다 뒤인 결제만 센다(Q-open-to-unlock-19). 4가 채운 기록은 `paid_at` 이 D 보다 앞서므로 어디에도 들지 않는다.
  - `unopened-rate --deployed-at D --measured-at M`: luck-deep·match-deep 구매의 결제 확인·열람·환불 시각만 읽는다. 분모는 `settled = 1` 이고 `paid_at > D` 이며 `paid_at + 168시간 <= M` 인 결제, 분자는 그 가운데 `opened_at` 이 비었거나 `opened_at > paid_at + 168시간` 인 결제다(열지 않고 환불된 결제와 168시간 뒤에 연 결제 포함). 분모가 20 미만이면 비율과 함께 판정 안 함을 낸다(AC-open-to-unlock-019). 결과는 사람이 읽는 줄과 JSON 한 줄이다.
  - `refunded-after-open --deployed-at D`: `paid_at > D` 이고 열람 시각과 환불 시각이 모두 있고 환불 시각이 열람 시각보다 뒤인 결제 수를 낸다(AC-open-to-unlock-025). 처리 중 표시만 있고 환불 시각이 빈 행 수도 D 와 상관없이 함께 낸다(ADR-0002 3절 리스크).
  - 계산은 순수 함수에 두고 스크립트는 읽기와 출력만 한다.
- payment-launch 와 겹침(PRD N절):
  - 환불 스크립트(TASK-4): 판정 바꾸기는 이 에픽 task 가 ADR-0002 대로 한다. PR #8 이 S4a 때 머지되지 않았으면 이 에픽의 환불 task 는 그 머지를 기다린다. 판정 바꾸기는 5의 배포에 든다. 4가 채운 기록에 그 뒤 문의가 오면 "열람함" 으로 거절된다(AC-open-to-unlock-018 끝 문장).
  - 약관 개정(TASK-5): UX-open-to-unlock-03 의 절 추가는 이 에픽 task 가 하고 2의 배포로 낸다. TASK-5(PR #9)의 최종 법률 문장이 바뀌면 UXDR-0002 대로 화면 명세 표를 먼저 고친다.
  - 결제 확인 시각: 운영 구매 기록에는 `payment_confirmed_at` 칸이 없다. 결제 확인은 기존 칸 `settled = 1` 이고 그 행의 `paid_at` 을 결제 확인 시각으로 쓴다(2026-10-11 Source 확인, `apps/web/migrations/0001_init.sql`). 새 칸을 더하지 않는다.
  - 운영 첫 실결제(TASK-6): 이미 끝났다. 이 에픽은 TASK-6 체크리스트를 고치지 않고 위 배포 체크리스트를 따로 둔다.
- 운영 항목:
  - 롤백: 1·2 는 칸 추가와 약관 절이라 되돌릴 일이 생기면 2만 되돌린다(칸은 지우지 않는다). 5 뒤에는 롤백하지 않고 앞으로 고친다. 운영 결제가 열려 있어 옛 코드로 돌아가면 D 뒤에 확인된 실구매에 열람 시각 없이 본문이 나간다(REQ-open-to-unlock-009). 4가 채운 열람 시각은 어느 경우에도 지우지 않는다.
  - 실패 관측: 열어보기 route handler 의 500(`store_failed`)과 409(`not_openable`) 수를 기존 서버 로그로 본다. 채우기 스크립트는 D 와 바꾼 행 수를 출력한다. 환불 스크립트는 종료 코드 1 과 사유를 낸다.
  - 실행 환경: 웹은 기존 Next.js 운영 환경 그대로다. 세 스크립트는 운영 저장소 자격으로 운영자 터미널에서 돈다. 자격 값은 문서에 적지 않는다.
```

ADR-0003 3절 리스크 표 원문:

```text
| 리스크 | 발현 시 영향 | 모니터링 방법 |
|---|---|---|
| 4와 5 사이가 길어짐 | 그 사이 옛 코드가 확인한 결제(`paid_at` 이 D 뒤)는 열람 시각 없이 본문을 받고, 새 코드에서 열기 전 표시로 보이며 열지 않은 결제로 환불 대상이 된다 | 4와 5를 한 터미널에서 연달아 실행한다. 체크리스트에 5가 선 시각을 적고, `listPurchaseTimes` 로 `paid_at` 이 D 와 그 시각 사이이고 `opened_at` 이 빈 행 수를 세어 함께 적는다 |
| 4를 빠뜨리고 5를 냄 | 배포 전 구매자가 열기 전 표시를 보고, 이미 본 결제가 열지 않은 것으로 남아 환불 대상이 된다 | 체크리스트의 열어보기 단계 운영 배포 항목이 D 와 4의 출력(바꾼 행 수)을 5보다 먼저 적게 한다 |
| 대조 도구에 체크리스트와 다른 D 를 넣음 | 채운 기록이 분모에 들거나 배포 뒤 결제가 빠져 비율·건수가 틀린다 | 두 도구가 출력 첫 줄과 JSON 에 넣은 D 를 그대로 다시 보인다. 매달 측정 기록에 체크리스트의 D 와 같은지 적는다 |
| 조건부 갱신의 반환 행(`returning`)이나 바뀐 행 수를 저장소가 다르게 냄 | ADR-0001·0002 의 원자성 판정과 채운 행 수가 틀린다 | D1 구현은 `sqliteD1()` 위 통합 TC 가, 파일 구현은 임시 디렉터리 위 같은 TC 가 반환 행과 행 수를 본다(ADR-0001 리스크 표) |
```

ADR-0003 N절 가운데 구현에 닿는 줄 원문:

```text
- 배포 시각과 같은 시각에 결제가 확인된 행(`paid_at = D`)은 채우기(`paid_at < D`)에도 대조 도구(`paid_at > D`)에도 들지 않는다. PRD 의 "배포 전"·"배포 시각보다 뒤" 를 글자대로 따른 결과다. D 는 4를 실행하기 직전 운영자가 정하는 값이라 같은 밀리초에 확인된 결제는 실제로 생기기 어렵다.
- 배포 체크리스트 경로(`.planning/epics/open-to-unlock/deploy-checklist.md`)와 그 문서가 Product 가 아닌 Source 에 있다는 것은 가정이다. S4a 가 payment-launch 체크리스트의 실제 위치를 보고 맞춘다.
- REQ-open-to-unlock-018 의 지침 대조 기록 자체는 운영자 문서이고 코드에 닿지 않는다. 이 ADR 은 그 기록을 배포 체크리스트 항목의 확인 근거로 잇기만 한다.
```

## 3. 공개 API 시그니처 원문

### 3.1 ADR-0001 6절

머리말 원문: "경로는 Source 저장소 상대 경로이고 TypeScript 시그니처다. Source 의 앱 코드는 `apps/web/` 아래에 있고 App Router 뿌리는 `apps/web/app/` 이다(N절, 확인된 사실). 그 밖의 디렉터리 이름(`server/`·`components/`·`messages/`·`scripts/`)은 가정이다. S4a TASK-0a 는 디렉터리만 실제 배치로 옮기고 심볼 이름·인자·반환 꼴은 유지한다."

```text
apps/web/server/purchases/purchase-store.ts
  export type PremiumProduct = 'luck-deep' | 'match-deep'
  export interface PurchaseRecord { id: string; product: PremiumProduct; subjectId: string; amount: number; paymentKey: string; paymentConfirmedAt: Date | null; openedAt: Date | null; refundedAt: Date | null; refundInquiryAt: Date | null; refundClaimedAt: Date | null }   // paymentConfirmedAt 은 settled = 1 인 행의 paid_at 이고 settled 가 1 이 아니면 null 이다. 시각 칸은 저장된 ISO 문자열을 Date 로 읽은 값이다
  export type MarkOpenedResult = { result: 'opened' | 'already_opened'; openedAt: Date } | { result: 'not_openable'; reason: 'not_confirmed' | 'refunded' | 'refund_in_progress' }
  export interface PurchaseStore {
    findBySubject(product: PremiumProduct, subjectId: string): Promise<PurchaseRecord | null>
    findById(purchaseId: string): Promise<PurchaseRecord | null>
    markOpened(purchaseId: string, now: Date): Promise<MarkOpenedResult>   // 조건부 갱신 한 번. 실패하면 throw
  }
  export function getPurchaseStore(): PurchaseStore   // apps/web/lib/db/index.ts 의 store() 가 고른 구현(D1 또는 파일) 위에 얹는다

apps/web/server/purchases/d1-purchase-store.ts
  export function createD1PurchaseStore(db: D1Database): PurchaseStore   // D1Database 는 apps/web/lib/db/d1.ts 의 기존 포트. 2절의 조건부 갱신 SQL 이 여기에만 있다. ADR-0002·0003 의 메서드도 이 구현이 낸다

apps/web/server/purchases/file-purchase-store.ts
  export function createFilePurchaseStore(dir: string): PurchaseStore   // 로컬 next dev 의 파일 저장소(apps/web/lib/db/file.ts)와 같은 파일을 읽고 쓴다. D1 구현과 같은 판정을 낸다

// 시험 DB 는 기존 대역 apps/web/lib/__tests__/sqliteD1.ts 의 sqliteD1(): D1Database 다. migrations 를 모두 적용한 메모리 SQLite 라 표를 따로 만들지 않는다

apps/web/server/purchases/memory-purchase-store.ts
  export interface MemoryPurchaseStore extends PurchaseStore { snapshot(purchaseId: string): PurchaseRecord | null; failNext(method: keyof PurchaseStore, error?: Error): void }
  export function createMemoryPurchaseStore(seed: readonly PurchaseRecord[]): MemoryPurchaseStore

apps/web/server/time.ts
  export interface Clock { now(): Date }
  export const systemClock: Clock
  export class IsoOffsetError extends Error { raw: string }
  export function parseIsoWithOffset(raw: string): Date   // 'YYYY-MM-DDTHH:mm[:ss[.sss]](Z|±HH:MM)' 만 받는다. 오프셋이 없거나 꼴이 틀리면 IsoOffsetError. 세 운영 스크립트의 시각 인자가 모두 이 함수로 읽는다
  export function formatKst(date: Date): string   // 'YYYY-MM-DDTHH:mm:ss+09:00'. 실행 환경 시간대와 상관없다

apps/web/server/open-step/report-content-source.ts   // import 'server-only'. 테스트의 모듈 대체 지점
  export interface ReportSection { title: string; body: string }
  export interface ReportContent { title: string; sections: ReportSection[] }
  export interface ReportContentSource { report(product: PremiumProduct, subjectId: string): Promise<ReportContent | null> }   // 기존 리포트 생성에 붙인다. 리포트가 없으면 null
  export function getReportContentSource(): ReportContentSource   // 앱 코드에서는 report-content.ts 만 import 해 부른다. 테스트는 vi.mock('…/report-content-source') 로 이 모듈을 바꿔 픽스처 리포트를 낸다

apps/web/server/open-step/report-content.ts   // import 'server-only'
  export type { ReportSection, ReportContent, ReportContentSource } from './report-content-source'   // 다른 모듈은 이 타입을 report-content 에서 가져와도 된다
  export function loadReportOutline(product: PremiumProduct, subjectId: string): Promise<{ title: string; toc: string[] }>   // report(...) 에서 제목과 섹션 title 만 남긴다. 본문은 이 함수 밖으로 나가지 않는다
  export function loadReportSectionTitles(product: PremiumProduct, subjectId: string): Promise<string[]>   // loadReportOutline(...).toc
  export function loadReportSections(product: PremiumProduct, subjectId: string): Promise<ReportSection[]>   // 부르는 곳은 report-view.ts·open-report.ts 라 테스트가 이 모듈의 export 를 감시해 호출 수를 셀 수 있다

apps/web/server/open-step/report-access.ts
  export interface ReportAccess { canView(product: PremiumProduct, subjectId: string, request: Request): Promise<boolean> }
  export function getReportAccess(): ReportAccess   // 기존 페이지 접근 규칙과 같은 판정

apps/web/server/open-step/report-view.ts
  export type ReportView =
    | { kind: 'pre_open'; product: PremiumProduct; subjectId: string; title: string; toc: string[] }
    | { kind: 'opened'; product: PremiumProduct; subjectId: string; title: string; sections: ReportSection[] }
    | { kind: 'unchanged' }
  export interface ReportViewDeps { store: PurchaseStore }
  export function getReportView(product: PremiumProduct, subjectId: string, deps?: ReportViewDeps): Promise<ReportView>   // deps 를 빼면 getPurchaseStore(). pre_open 은 loadReportOutline 만, opened 는 loadReportSections 를 부른다

apps/web/server/open-step/open-report.ts
  export type OpenReportErrorCode = 'invalid_input' | 'forbidden' | 'not_found' | 'not_openable' | 'store_failed'
  export type OpenReportResult = { status: 'opened'; sections: ReportSection[] } | { status: 'error'; code: OpenReportErrorCode }
  export interface OpenReportDeps { store: PurchaseStore; clock: Clock; access: ReportAccess }
  export function openReport(input: { product: PremiumProduct; subjectId: string }, request: Request, deps?: OpenReportDeps): Promise<OpenReportResult>
  export function httpStatusOf(result: OpenReportResult): 200 | 400 | 403 | 404 | 409 | 500

apps/web/app/api/open-step/open/route.ts
  export async function POST(request: Request): Promise<Response>   // 요청 본문 { product: PremiumProduct; subjectId: string }, 응답 본문 OpenReportResult, 상태 코드 httpStatusOf

apps/web/server/open-step/guarded-routes.ts
  export interface GuardedRoute { name: string; kind: 'page' | 'opengraph' | 'server_action' | 'payment_return' | 'route_handler'; path: string; module: string; exportName: string }   // path 는 [locale]·[id] 자리표시가 든 경로 틀. module 은 Source 저장소 상대 경로, exportName 은 렌더 테스트가 그 모듈에서 부를 export 이름. 서버 액션은 URL 경로가 없어 path 에 module 과 같은 값을 둔다
  export const OPEN_STEP_GUARDED_ROUTES: readonly GuardedRoute[]   // 결과 페이지, 궁합 페이지, 두 opengraph 이미지, 리포트 서버 액션 둘, 결제 복귀 경로, /api/open-step/open

// 서버 액션과 결제 복귀 경로의 호출 대상. 2026-10-10 Source 에서 확인한 실제 경로와 시그니처다(N절). 이 에픽은 시그니처를 바꾸지 않는다
apps/web/app/actions.ts   // 'use server'
  export async function unlockReport(_prev: FormState, formData: FormData): Promise<FormState>   // kind 'server_action', name 'unlock-report'. 반환값은 { error } · { checkout } · {} 뿐이고 본문을 싣지 않는다
  export async function confirmPayment(input: { paymentId: string; productId: string; targetId: string; locale: string }): Promise<FormState>   // kind 'server_action', name 'confirm-payment'. 반환값은 위와 같다
apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts
  export async function GET(request: Request, ctx: { params: Promise<{ locale: string; productId: string; targetId: string }> }): Promise<Response>   // kind 'payment_return', name 'payment-return'. 303 이동이나 404 만 내고 응답 본문이 없다

apps/web/components/open-step/ux-key.ts
  export type OpenStepScreen = '01' | '02'
  export type OpenStepElement = 'report_area' | 'report_title' | 'toc_heading' | 'toc' | 'toc_item' | 'pre_open_notice' | 'open_button' | 'open_progress' | 'open_error' | 'section_title' | 'section_body'
  export function uxKey(screen: OpenStepScreen, element: OpenStepElement): string   // 'ux.open_to_unlock.<NN>.<element>'
  export const UX_KEY_ATTR = 'data-ux-key'
  export function screenOf(product: PremiumProduct): OpenStepScreen   // luck-deep → '01', match-deep → '02'

apps/web/components/open-step/open-step-state.ts
  export type OpenStepState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'error' } | { phase: 'offline' } | { phase: 'opened'; sections: ReportSection[] }
  export type OpenStepEvent = { type: 'press' } | { type: 'succeeded'; sections: ReportSection[] } | { type: 'server_failed' } | { type: 'network_failed' }
  export function openStepReducer(state: OpenStepState, event: OpenStepEvent): OpenStepState   // loading 중 press 는 상태를 바꾸지 않는다. error·offline 에서 press 는 loading

apps/web/components/open-step/messages.ts
  export interface OpenStepMessages { tocHeading: string; notice: string; openButton: string; opening: string; errorServer: string; errorOffline: string }
  export const OPEN_STEP_MESSAGES_KO: OpenStepMessages   // 값은 UXDR-0002 2절 표와 글자 그대로 같다
  export function getOpenStepMessages(locale: string): OpenStepMessages   // 메시지 사전 openStep.* 를 읽는다. 없는 로캘은 ko

apps/web/components/open-step/OpenStepReport.tsx   // 'use client'
  export interface OpenStepReportProps { product: PremiumProduct; subjectId: string; title: string; toc: readonly string[]; messages: OpenStepMessages; endpoint?: string }   // endpoint 기본값 '/api/open-step/open'
  export function OpenStepReport(props: OpenStepReportProps): JSX.Element
    // Key: report_area, report_title, toc_heading, toc(ol), toc_item(li, 항목마다), pre_open_notice, open_button, open_progress(loading, role=status, open_button 자손), open_error(error·offline, role=alert, open_button 뒤)
    // 요청: fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ product, subjectId }) }). reject → network_failed, 2xx 밖 → server_failed

apps/web/components/open-step/OpenedReport.tsx
  export interface OpenedReportProps { product: PremiumProduct; title: string; sections: readonly ReportSection[]; focusFirstSection?: boolean }
  export function OpenedReport(props: OpenedReportProps): JSX.Element
    // Key: report_area, report_title, section_title(섹션마다, tabindex=-1), section_body(섹션마다)

apps/web/components/open-step/ReportArea.tsx
  export interface ReportAreaProps { view: Exclude<ReportView, { kind: 'unchanged' }>; messages: OpenStepMessages }
  export function ReportArea(props: ReportAreaProps): JSX.Element   // pre_open → OpenStepReport, opened → OpenedReport(focusFirstSection 없음)

// 아래 네 기본 export 의 인자 꼴은 같은 저장소 결제 복귀 route 의 params: Promise<…> 와 같은 Next.js 판을 따른다
apps/web/app/[locale]/result/[id]/page.tsx
  export default async function Page(props: { params: Promise<{ locale: string; id: string }> }): Promise<JSX.Element>
  // 리포트 자리: getReportView('luck-deep', id) 가 unchanged 면 기존 렌더, 아니면 <ReportArea view={...} messages={getOpenStepMessages(locale)} />

apps/web/app/[locale]/match/[id]/page.tsx
  export default async function Page(props: { params: Promise<{ locale: string; id: string }> }): Promise<JSX.Element>
  // 리포트 자리: getReportView('match-deep', id) 가 unchanged 면 기존 렌더, 아니면 <ReportArea view={...} messages={getOpenStepMessages(locale)} />

apps/web/app/[locale]/result/[id]/opengraph-image.tsx
apps/web/app/[locale]/match/[id]/opengraph-image.tsx
  export default async function Image(props: { params: Promise<{ locale: string; id: string }> }): Promise<Response>   // ImageResponse. 섹션 본문은 getReportView 가 opened 일 때만 쓴다

apps/web/messages/<locale>.json
  openStep.tocHeading, openStep.notice, openStep.openButton, openStep.opening, openStep.errorServer, openStep.errorOffline   // ko 값은 UX-open-to-unlock-01 3절 표
```

### 3.2 ADR-0002 6절

머리말 원문: "경로 머리 `apps/web/` 는 확인된 앱 뿌리이고 그 아래 디렉터리 이름은 ADR-0001 N절과 같은 가정이다. `Clock`·`systemClock`·`parseIsoWithOffset`·`formatKst` 는 ADR-0001 6절 `apps/web/server/time.ts` 의 것을 쓴다."

```text
apps/web/server/purchases/purchase-store.ts   // ADR-0001 의 PurchaseStore 에 더한다. D1 SQL 은 ADR-0001 의 createD1PurchaseStore 가, 로컬 파일 판정은 createFilePurchaseStore 가 낸다
  export type ClaimRefundResult = 'claimed' | 'opened' | 'already_refunded' | 'claim_in_progress'
  interface PurchaseStore {
    claimRefund(purchaseId: string, claimedAt: Date): Promise<ClaimRefundResult>   // 조건부 갱신 한 번
    completeRefund(purchaseId: string, refundedAt: Date, inquiryAt: Date): Promise<void>   // refunded_at·refund_inquiry_at 을 쓰고 refund_claimed_at 은 남긴다
    releaseRefundClaim(purchaseId: string): Promise<void>   // refund_claimed_at 만 비운다
  }

apps/web/server/refund/payment-canceller.ts
  export interface PaymentCanceller { cancel(input: { paymentKey: string; amount: number; reason: string }): Promise<{ ok: true } | { ok: false; message: string }> }
  export function getPaymentCanceller(): PaymentCanceller   // 기존 결제 대행사 클라이언트에 붙인다

apps/web/server/refund/decide-refund.ts
  export const REFUND_WINDOW_MS: number   // 168 * 60 * 60 * 1000
  export type RefundDecision =
    | { kind: 'refund'; amount: number; inquiryAt: Date }
    | { kind: 'reject'; reason: 'opened'; openedAt: Date }
    | { kind: 'reject'; reason: 'window_expired'; paymentConfirmedAt: Date; windowEndsAt: Date; inquiryAt: Date }
  export class RefundInputError extends Error { code: 'not_confirmed' | 'already_refunded' | 'inquiry_before_confirmation' | 'inquiry_in_future' | 'inquiry_without_offset' | 'not_found' }
  export function decideRefund(purchase: PurchaseRecord, inquiryAt: Date): RefundDecision   // 쓰기 없음. not_confirmed·already_refunded·inquiry_before_confirmation 은 throw

apps/web/server/refund/run-refund.ts
  export type RefundRunResult =
    | { outcome: 'refunded'; purchaseId: string; amount: number; refundedAt: Date; inquiryAt: Date }
    | { outcome: 'rejected'; purchaseId: string; decision: Extract<RefundDecision, { kind: 'reject' }> }
    | { outcome: 'error'; purchaseId: string; code: RefundInputError['code'] | 'cancel_failed' | 'record_failed' | 'claim_in_progress'; message: string }
  export interface RefundDeps { store: PurchaseStore; canceller: PaymentCanceller; clock: Clock }
  export function runRefund(args: { purchaseId: string; inquiryAt: Date }, deps: RefundDeps): Promise<RefundRunResult>
  export function parseInquiryAt(raw: string): Date   // parseIsoWithOffset 을 부르고 IsoOffsetError 를 RefundInputError('inquiry_without_offset') 로 바꾼다
  export function formatRefundOutcome(result: RefundRunResult): string[]   // 2절 출력 줄 + 끝 JSON 한 줄. 시각은 formatKst
  export function exitCodeOf(result: RefundRunResult): 0 | 1 | 2
  export { formatKst } from '../time'   // 테스트가 이 모듈에서도 부를 수 있게 다시 내보낸다

<payment-launch TASK-4 의 환불 스크립트 진입점>
  CLI 인자: --purchase <id> --inquiry-at <ISO 8601 + 오프셋>   // 기존 인자는 유지하고 --inquiry-at 을 필수로 더한다
  // 본문은 runRefund(..., { store: getPurchaseStore(), canceller: getPaymentCanceller(), clock: systemClock }) → formatRefundOutcome 출력 → process.exit(exitCodeOf(...))
```

### 3.3 ADR-0003 6절

머리말 원문: "경로 머리 `apps/web/` 는 확인된 앱 뿌리이고 그 아래 디렉터리 이름(`server/`·`components/`·`scripts/`)은 ADR-0001 N절과 같은 가정이다. 세 운영 스크립트의 시각 인자는 ADR-0001 6절 `parseIsoWithOffset` 으로 읽고 출력 시각은 `formatKst` 로 쓴다."

```text
apps/web/server/purchases/purchase-store.ts   // ADR-0001 의 PurchaseStore 에 더한다. D1 SQL 은 ADR-0001 의 createD1PurchaseStore 가, 로컬 파일 판정은 createFilePurchaseStore 가 낸다
  export interface PurchaseTimes { product: PremiumProduct; paymentConfirmedAt: Date | null; openedAt: Date | null; refundedAt: Date | null; refundClaimedAt: Date | null }
  interface PurchaseStore {
    backfillOpenedAt(deployedAt: Date): Promise<{ updated: number }>   // 조건은 2절 배포 순서 4. 테스트 결제와 실구매를 가르지 않는다
    listPurchaseTimes(): Promise<PurchaseTimes[]>   // luck-deep·match-deep 만. 배포 시각으로 거르지 않는다(거르기는 계산 함수 몫)
  }

apps/web/migrations/0005_open_step_columns.sql   // D1 이관. SQLite 는 alter 한 문장에 칸 하나만 더한다
  alter table purchases add column opened_at text;
  alter table purchases add column refund_claimed_at text;
  alter table purchases add column refund_inquiry_at text;

apps/web/server/open-step/backfill-opened-at.ts
  export function backfillOpenedAt(deployedAt: Date, deps: { store: PurchaseStore }): Promise<{ updated: number }>

apps/web/server/metrics/unopened-rate.ts
  export const UNOPENED_WINDOW_MS: number   // 168 * 60 * 60 * 1000
  export const MIN_DENOMINATOR = 20
  export interface UnopenedRateResult { deployedAt: Date; measuredAt: Date; denominator: number; unopened: number; ratePercent: number | null; verdict: 'judged' | 'not_judged' }   // ratePercent = Math.round(unopened / denominator * 10000) / 100(소수 둘째 자리 반올림, 3/19 → 15.79). 분모 0 일 때만 null. verdict 는 분모 20 이상이면 judged
  export function computeUnopenedRate(rows: readonly PurchaseTimes[], measuredAt: Date, deployedAt: Date): UnopenedRateResult   // paymentConfirmedAt > deployedAt 인 행만 센다. paymentConfirmedAt 이 null 인 행은 뺀다
  export interface RefundAfterOpenResult { deployedAt: Date; refundedAfterOpen: number; claimedWithoutRefund: number }
  export function countRefundedAfterOpen(rows: readonly PurchaseTimes[], deployedAt: Date): RefundAfterOpenResult   // refundedAfterOpen 은 paymentConfirmedAt > deployedAt 인 행만, claimedWithoutRefund 는 모든 행을 센다
  export function formatUnopenedRate(result: UnopenedRateResult): string[]   // 사람이 읽는 줄 + 끝 JSON 한 줄. 첫 줄에 배포 시각과 측정 시각. verdict 출력은 '판정함' | '판정 안 함'
  export function formatRefundAfterOpen(result: RefundAfterOpenResult): string[]   // 사람이 읽는 줄 + 끝 JSON 한 줄. 첫 줄에 배포 시각

apps/web/scripts/ops/backfill-opened-at.ts
  CLI 인자: --deployed-at <ISO 8601 + 오프셋>   // 출력: 넣은 배포 시각(formatKst)과 바꾼 행 수. 종료 코드 0 성공, 1 실패(인자 꼴 오류 포함)

apps/web/scripts/ops/unopened-rate.ts
  CLI 인자: --deployed-at <ISO 8601 + 오프셋> --measured-at <ISO 8601 + 오프셋>   // 둘 다 필수. 출력: formatUnopenedRate. 종료 코드 0 성공, 1 실패

apps/web/scripts/ops/refunded-after-open.ts
  CLI 인자: --deployed-at <ISO 8601 + 오프셋>   // 필수. 출력: formatRefundAfterOpen. 종료 코드 0 성공, 1 실패

apps/web/app/[locale]/legal/[slug]/page.tsx
  // 환불 정책 slug 페이지에 <OpenStepTermsSection messages={getOpenStepTermsMessages(locale)} /> 을 기존 환불 조항 뒤에 둔다. 2절 배포 순서 2 의 배포에 든다

apps/web/components/open-step/terms-messages.ts
  export interface OpenStepTermsMessages { heading: string; clauseOpenStart: string; clauseRefundWindow: string; clauseTocPreview: string }
  export const OPEN_STEP_TERMS_MESSAGES_KO: OpenStepTermsMessages   // 값은 UXDR-0002 2절 약관 절 제목·문장 1·2·3 과 글자 그대로 같다
  export function getOpenStepTermsMessages(locale: string): OpenStepTermsMessages   // 메시지 사전 openStepTerms.* 를 읽는다. 없는 로캘은 ko

apps/web/components/open-step/OpenStepTermsSection.tsx
  export interface OpenStepTermsSectionProps { messages: OpenStepTermsMessages }
  export function OpenStepTermsSection(props: OpenStepTermsSectionProps): JSX.Element
    // Key(data-ux-key): ux.open_to_unlock.03.open_terms(section), .open_terms_heading(h2), .clause_open_start(p), .clause_refund_window(p), .clause_toc_preview(p)

apps/web/messages/<locale>.json
  openStepTerms.heading, openStepTerms.clauseOpenStart, openStepTerms.clauseRefundWindow, openStepTerms.clauseTocPreview   // ko 값은 UX-open-to-unlock-03 3절 표

.planning/epics/open-to-unlock/deploy-checklist.md   // Source 저장소. 경로는 가정(2절 배포 체크리스트)
  항목: 지침 대조 완료 | 대조 미충족 요건의 보강안 준비 | 개정 약관 운영 배포 | 열어보기 단계 운영 배포
  칸: 상태(확인됨 | 해당 없음 | 미확인), 확인 시각(ISO 8601 + 오프셋), 근거
  열어보기 단계 운영 배포 항목의 근거 칸: 배포 시각 D, backfill 바꾼 행 수, 새 코드가 선 시각, 그 사이 채워지지 않은 행 수
```

## 4. S4a 계획 세션이 Source 에서 확인한 실제 배치

2026-10-10 main(f32c462) 을 읽고 2026-10-12 main(ef654d7) 에서 다시 확인한 것이다. ADR 의 가정과 다른 곳은 TASK-0a 가 정리하고, 심볼 이름·인자·반환 꼴을 그대로 둘 수 없으면 멈추고 상류로 돌린다(ADR-0001 N절).

| ADR 가정 | Source 실제 | 계획의 권고 |
|---|---|---|
| 새 모듈 디렉터리 `apps/web/server/`·`apps/web/components/open-step/` | 둘 다 아직 없다. 기존 서버 코드는 `apps/web/lib/` 에 있다 | 새 모듈은 ADR 경로 그대로 새로 만든다. 테스트 계획과 경로가 같아진다 |
| 구매 기록 칸 | Cloudflare D1(SQLite). 저장소 인터페이스 `apps/web/lib/db/types.ts` 의 `Store`, 구현 `lib/db/d1.ts`(D1)·`lib/db/file.ts`(로컬 파일). `purchases` 칸은 `id`·`product_id`·`target_id`·`transaction_id`·`settled`·`paid_at`·`amount`·`payment_id`·`refunded_at`·`consented_at` 이고 `payment_confirmed_at` 칸은 없다(`migrations/0001_init.sql`~`0004`) | `PurchaseRecord` 대응: `product` ← `product_id`, `subjectId` ← `target_id`, `paymentKey` ← `payment_id`, `paymentConfirmedAt` ← `settled = 1` 인 행의 `paid_at`(아니면 null). 무료 기간 기록(`settled = 0`)은 결제 확인 전이라 `unchanged` 다. ADR-0003 2절 배포 순서 4 가 가정으로 둔 상품 칸 `product_id` 는 실제 칸 이름과 같다 |
| 기존 `paid_at` 의 꼴(ADR-0001 리스크 표가 TASK-0a 에 확인을 맡김) | `lib/db/d1.ts`·`file.ts` 가 `new Date().toISOString()` 으로 쓴다(UTC `Z` 꼴) | 새 칸도 같은 꼴로 쓴다. SQL 시각 비교는 ADR 대로 `julianday(...)` 로 해 다른 꼴이 섞여도 틀리지 않게 한다(TC-open-to-unlock-042 (6)) |
| SQL 자리표시 | D1 은 `?`·`?NNN` 자리표시를 받고 `returning` 이 된다 | SQL 은 `?NNN` 꼴로 `createD1PurchaseStore` 한 곳에 두고 같은 판정을 `createFilePurchaseStore` 가 `await` 없는 한 번의 판정·쓰기로 낸다. 시험은 기존 `sqliteD1()` 이다 |
| 마이그레이션 디렉터리 | `apps/web/migrations/000N_*.sql`(현재 0004 까지, wrangler d1 migrations). 운영 적용은 `apps/web` 의 `d1:remote` 스크립트(사람 몫, `ultra.config.json` deny 예시) | `apps/web/migrations/0005_open_step_columns.sql`. SQLite 는 `ALTER TABLE … ADD COLUMN` 을 한 문장에 하나씩 받는다 |
| 메시지 사전 `apps/web/messages/<locale>.json` | `apps/web/i18n/<locale>/ui.json`(UI 문구), `apps/web/i18n/legal/<국가>.<언어>.json`(약관), 읽기는 `apps/web/i18n/messages.ts`·`server.ts` | `openStep.*` 은 `i18n/<locale>/ui.json`, `openStepTerms.*` 은 `i18n/legal/KR.ko.json` 쪽에 두는 것을 권고. 정확한 자리는 TASK-0a 가 정한다 |
| 환불 스크립트 진입점(ADR-0002 6절 자리표시) | `scripts/ops/refund.mjs`(본체 `refund-run.mjs`·`refund-rules.mjs`·`refund-adapters.mjs`, 각 `.test.mjs`). 인자는 `<결제 아이디> --reason … (--local | --remote) [--env] [--execute] [--orphan]`, 종료 코드 0~4, D1 은 wrangler CLI 어댑터로 읽고 쓴다 | 진입점은 `scripts/ops/refund.mjs` 로 채운다. ADR 의 `--purchase <id>` 와 기존 위치 인자(결제 아이디)의 대응, 종료 코드 0/1/2 와 기존 3·4 의 대응은 TASK-0a 가 정하고 TASK-5 가 따른다 |
| 운영 스크립트 `apps/web/scripts/ops/*.ts` | 기존 운영 스크립트는 저장소 뿌리 `scripts/ops/*.mjs` 이고 Node 로 바로 돈다 | 테스트 계획 TC-open-to-unlock-032·034 가 `apps/web/scripts/ops/` 경로를 적었으므로 그 경로를 지킨다. `.ts` 를 운영자 터미널에서 돌리는 방법(Node 22 의 타입 제거 실행 등)은 TASK-6 이 정하고 새 실행 도구 의존성은 사람 승인 뒤에만 더한다 |
| 결과·궁합 페이지의 본문 판정 | `apps/web/app/[locale]/result/[id]/page.tsx`·`match/[id]/page.tsx` 가 `findUnlockedPurchase` 로 판정하고, `match/[id]/opengraph-image.tsx` 가 `isUnlocked` 를 부른다. `isOwner`(`apps/web/lib/ownership`)는 지우기 버튼·결제자 이름에만 쓰이고 본문 표시를 가르지 않는다 | 링크를 가진 누구나 본문을 볼 수 있는 경로로 읽힌다. 2026-10-11 사람이 이 규칙을 지금처럼 두기로 정했다(ADR-0001 2절) |
| 환불된 구매의 기존 렌더(ADR-0001 N절 마지막 줄) | payment-launch TASK-4 가 환불 뒤 재잠금을 넣었다(`apps/web/lib/__tests__/purchase.test.ts` 의 `refundedAt` 행 경우들). 환불된 구매는 잠금 판정에서 빠져 본문이 나가지 않는 것으로 읽힌다 | TASK-0a 가 PR 대응표에 확인해 적는다. 본문이 보이면 PO 에게 알린다(INDEX N절) |
| 서버 액션·결제 복귀 경로 | `apps/web/app/actions.ts` 의 `unlockReport`·`confirmPayment`, `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` 의 `GET` | ADR 6절과 같다 |
| `unlockReport` 의 `FormData` 필드(테스트 계획 N절 2) | `locale`·`productId`·`targetId`·`consent`(`"on"` 이면 동의). 판정은 `apps/web/lib/unlock.ts` 의 `unlockCore`, 끝에 `revalidatePath("/")` | TASK-0b 는 이 네 필드로 픽스처 구매를 가리킨다. `next/cache` 는 테스트에서 대체가 필요할 수 있다 |
| `confirmPayment` 가 부르는 결제 확인 모듈(테스트 계획 N절 3) | `@/lib/purchase` 의 `paymentAdapter().confirm(...)`, 대상 확인은 `@/lib/payment/confirm` 의 `targetExists` | 외부 호출이 `fetch` 밖으로 나가면 TASK-0b 가 `@/lib/purchase` 의 `paymentAdapter` 를 대체한다 |
| 약관 페이지 | `apps/web/app/[locale]/legal/[slug]/page.tsx`, 국가·언어별 약관(`docs/adr/0004-legal-by-country-and-language.md`) | 환불 정책 slug 값은 TASK-0a 가 확인해 `guarded-routes.ts` 와 같은 곳에 주석으로 남긴다 |
| 배포 체크리스트 경로(ADR-0003 N절 가정) | payment-launch 는 운영 첫 실결제 체크리스트를 `tasks/TASK-6.md` 2절에, 실행 기록을 `.planning/epics/payment-launch/measurements/` 에 두었다. 운영 배포는 사람이 `apps/web` 의 `cf:deploy` 로 한다(무인 워커 deny) | 체크리스트는 ADR 가정대로 `.planning/epics/open-to-unlock/deploy-checklist.md`, 지침 대조 기록 양식은 payment-launch 배치를 따라 `.planning/epics/open-to-unlock/measurements/` 에 둔다(TASK-8) |
| 테스트 도구 | 뿌리 `vitest.config.ts`(별칭 `@` → `apps/web`), vitest ^3.2.4. `jsdom`·`@testing-library/react`·`server-only` 는 의존성에 없다. 시험 DB 대역 `apps/web/lib/__tests__/sqliteD1.ts`(Node 내장 SQLite)는 이미 있다 | TASK-0a 가 개발 의존성으로 더한다. `ultra.config.json` 의 deny 예시("package.json 의존성 추가") 때문에 사람 승인이 필요하다 |

## N. Notes

- ADR 원문 6절의 `<payment-launch TASK-4 의 환불 스크립트 진입점>` 자리표시는 원문 그대로 옮겼다. 채운 값은 4절 표와 TASK-0a 의 산출물을 본다.
- 2026-10-11 Product ADR-0001·0002·0003 이 운영 저장소를 D1(SQLite)·로컬 파일 저장소로 바로잡고 접근 규칙 결정(지금처럼 둠)을 적었다.
- 2026-10-12 재계획: ADR-0001 이 새 시각 쓰기 꼴(UTC `Z`)·SQL 시각 비교(`julianday`)·파일 구현 원자성 근거를, ADR-0002 가 `claimRefund`·`completeRefund` SQL 을, ADR-0003 이 배포 순서(약관 절 선배포 → 체크리스트 → D 로 채우기 → 곧바로 새 코드)·이 에픽의 배포 체크리스트·대조 도구의 `--deployed-at` 과 `deployedAt` 인자·`formatRefundAfterOpen` 을 바꿨다. 1~3절 원문을 새 원문으로 바꾸고 4절에 상품 칸·`paid_at` 꼴·`unlockReport` 입력·결제 확인 모듈·환불된 구매 렌더·체크리스트 배치 행을 더했다.
