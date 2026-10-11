<!-- template: null -->
---
doc-type: task-context
template-version: null
created: 2026-10-10
last-reviewed: 2026-10-10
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

| Product 경로 | 입력 사본 sha256 | brief.md 승인 blob |
|---|---|---|
| decisions/adr/0001-open-step-server-gate.md | b153dda30943c3be7f2da0a5b665f317edffca89e8e84c573cd4656583e40b6d | fa56b2a85e5f0950941902eb1b115348e335108e |
| decisions/adr/0002-refund-decision-by-inquiry-time.md | 924bca166722a1c594e943dc9e3a3bfcbbcd0235b64abf2d633219e8c17d92da | a75becf5bbf46c1276532bb7214dc70618cbdbbf |
| decisions/adr/0003-open-step-deployment.md | 65d289ea5750dacd6ba3859168577b0b42d40f8b4bc193b8687e9812581cf4b8 | 35aa7de6a9b2cead91532332f7689accab0e1aa9 |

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
- 열람 시각 저장은 `PurchaseStore.markOpened` 의 조건부 갱신 한 문장이다. 꼴은 `update purchases set opened_at = ?1 where id = ?2 and settled = 1 and refunded_at is null and refund_claimed_at is null and opened_at is null returning opened_at` 이다. 결제 확인은 기존 칸 `settled = 1` 이고 그 행의 `paid_at` 이 결제 확인 시각(`PurchaseRecord.paymentConfirmedAt`)이다. 시각 칸은 기존 `paid_at`·`refunded_at` 처럼 ISO 문자열(text)이다. 파일 구현은 같은 조건을 읽기와 쓰기 사이에 다른 쓰기가 끼지 않는 한 번의 갱신으로 낸다. 갱신 행이 없으면 다시 읽어 `already_opened`(기존 값 그대로) 또는 `not_openable` 로 나눈다. 동시 요청 둘 가운데 하나만 갱신하고 다른 하나는 `already_opened` 로 본문을 받는다(AC-open-to-unlock-006·007).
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
| ISO 문자열 시각 비교가 꼴이 섞이면 틀림 | 168시간 경계 판정이 어긋난다 | 저장하는 시각은 모두 UTC `Z` 꼴 ISO 문자열로 쓰고 비교는 `Date` 로 읽어서 한다. 기존 `paid_at` 의 꼴은 TASK-1 이 확인한다 |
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
  1. 환불 판정이면 `PurchaseStore.claimRefund` 로 `UPDATE purchases SET refund_claimed_at = $now WHERE id = $id AND opened_at IS NULL AND refunded_at IS NULL AND refund_claimed_at IS NULL` 을 한 번 친다. 갱신 행이 없으면 다시 읽어 열람 시각이 생겼으면 "열람함" 거절로 바꾼다. 이 경우도 쓰기는 없다.
  2. 잡았으면 결제 대행사에 결제 금액 전액(`amount`) 취소를 한 번 요청한다.
  3. 성공하면 `completeRefund` 로 `refunded_at = $now`, `refund_inquiry_at = $inquiryAt` 를 쓰고 `refund_claimed_at` 은 남긴다. 실패하면 `releaseRefundClaim` 으로 `refund_claimed_at` 을 비우고 오류로 끝낸다.
- 열어보기의 조건부 갱신은 `refund_claimed_at IS NULL` 을 조건에 둔다(ADR-0001). 그래서 같은 구매에 대해 먼저 성공한 쪽만 이긴다. 열람이 먼저면 환불은 거절되고, 처리 중 표시가 먼저면 열어보기는 409 로 열리지 않는다. 환불된 구매는 REQ-open-to-unlock-001 의 열기 전 상태가 아니다.
- 출력: 사람이 읽는 줄과 맨 끝 JSON 한 줄을 표준 출력에 낸다. 시각은 모두 `+09:00` ISO 8601 이다.
  - 환불: `환불: 전액 <amount>원 취소 요청함`, `환불 시각: …`, `문의 접수 시각: …`
  - 열람 거절: `거절: 열람함`, `열람 시각: …`
  - 기간 거절: `거절: 기간 지남`, `결제 확인 시각: …`, `168시간 경계 시각: …`, `문의 접수 시각: …`
- 종료 코드: 환불 0, 거절 2, 입력 오류·취소 실패·저장 실패 1.
- 문의 접수 시각은 환불했을 때만 `refund_inquiry_at` 으로 남긴다. 거절은 기록을 바꾸지 않아야 해서 남기지 않고, 근거는 스크립트 출력이 맡는다.
```

### 2.3 ADR-0003 2절 Decision

```text
**결정**: 칸 추가 이전 → 새 코드 배포 → 새 코드가 운영에 선 시각을 `--deployed-at` 으로 넣은 채우기 스크립트 실행 순서로 배포하고, 운영 대조는 저장소에서 세 시각만 읽는 스크립트 둘로 내며, payment-launch 와 겹치는 일은 이 에픽 task 가 맡는다.

부연:

- 스키마 이전(되돌릴 수 있는 칸 추가만): 구매 기록에 `opened_at`, `refund_claimed_at`, `refund_inquiry_at`(모두 기존 `paid_at`·`refunded_at` 처럼 ISO 문자열 text, null 허용)을 더한다. 기존 칸과 값은 바꾸지 않는다. 운영은 D1 이관 파일 `apps/web/migrations/0005_open_step_columns.sql` 로, 로컬 파일 저장소는 빈 칸을 null 로 읽는 것으로 맞춘다.
- 배포 순서:
  1. 스키마 이전을 적용한다. 옛 코드는 새 칸을 읽지 않으므로 그대로 돈다.
  2. ADR-0001·0002 코드를 배포한다. 이때부터 열람 시각 없는 구매는 열기 전 표시가 된다.
  3. 2가 운영에 선 시각을 배포 시각으로 정해 `backfill-opened-at --deployed-at <시각>` 을 실행한다. 결제가 확인됐고(`settled = 1`) 결제 확인 시각 `paid_at` 이 배포 시각보다 앞서며 `opened_at` 이 비어 있고 상품(`product_id`)이 luck-deep·match-deep 인 행에 `opened_at = 배포 시각` 을 한 문장으로 쓴다. 시각 비교는 ISO 문자열을 `Date` 로 읽어 하거나 같은 UTC `Z` 꼴로 맞춘 문자열끼리 한다(ADR-0001 리스크 표). 결제 확인 전 기록과 이미 열람 시각이 있는 기록은 바뀌지 않는다(AC-open-to-unlock-018). 다시 실행해도 더 바뀌는 행이 없다.
  - 2와 3 사이에 기존 구매자는 잠깐 열기 전 표시를 본다. 그때 누르면 그 시각이 열람 시각이 되고 3은 그 행을 건너뛴다. 본문이 열람 시각 없이 나가는 틈은 없다.
  - 1과 2 사이에 옛 코드가 확인한 결제는 배포 시각 전에 확인됐으므로 3이 채운다.
- 운영 대조 도구(운영자가 터미널에서 실행):
  - `unopened-rate --measured-at <ISO 8601 + 오프셋>`: luck-deep·match-deep 구매의 결제 확인·열람·환불 시각만 읽는다. 분모는 `settled = 1` 이고 `paid_at + 168시간 <= M` 인 결제, 분자는 그 가운데 `opened_at` 이 비었거나 `opened_at > paid_at + 168시간` 인 결제다(열지 않고 환불된 결제와 168시간 뒤에 연 결제 포함). 분모가 20 미만이면 비율과 함께 판정 안 함을 낸다(AC-open-to-unlock-019). 결과는 사람이 읽는 줄과 JSON 한 줄이다.
  - `refunded-after-open`: 열람 시각과 환불 시각이 모두 있고 환불 시각이 열람 시각보다 뒤인 결제 수를 낸다(AC-open-to-unlock-025). 처리 중 표시만 있고 환불 시각이 빈 행 수도 함께 낸다(ADR-0002 3절 리스크).
  - 계산은 순수 함수에 두고 스크립트는 읽기와 출력만 한다.
- payment-launch 와 겹침(PRD N절):
  - 환불 스크립트(TASK-4): 판정 바꾸기는 이 에픽 task 가 ADR-0002 대로 한다. PR #8 이 S4a 때 머지되지 않았으면 이 에픽의 환불 task 는 그 머지를 기다린다.
  - 약관 개정(TASK-5): UX-open-to-unlock-03 의 절 추가는 이 에픽 task 가 한다. TASK-5(PR #9)의 최종 법률 문장이 바뀌면 UXDR-0002 대로 화면 명세 표를 먼저 고친다.
  - 결제 확인 시각: 운영 구매 기록에는 `payment_confirmed_at` 칸이 없다. 결제 확인은 기존 칸 `settled = 1` 이고 그 행의 `paid_at` 을 결제 확인 시각으로 쓴다(2026-10-11 Source 확인, `apps/web/migrations/0001_init.sql`). 새 칸을 더하지 않는다.
  - 운영 첫 실결제(TASK-6): 이 에픽 task 가 TASK-6 체크리스트에 네 항목을 더한다. 열어보기 단계 운영 배포(이 ADR 2절 3까지 끝남), 개정 약관 운영 배포(AC-open-to-unlock-020 확인), 지침 대조 완료(AC-open-to-unlock-022 기록), 대조 미충족 요건의 보강안 운영 배포(두 요건 충족이면 해당 없음, AC-open-to-unlock-029). 항목마다 확인 시각 칸을 둔다(AC-open-to-unlock-021).
- 운영 항목:
  - 롤백: 2를 되돌리면 옛 코드가 다시 본문을 바로 보인다. 칸은 남겨 두고 지우지 않는다. 3이 끝난 뒤의 롤백은 채운 열람 시각을 그대로 둔다. 운영 첫 실결제 뒤에는 롤백하지 않고 앞으로 고친다(실결제 구매자에게 열람 시각 없이 본문이 나가므로).
  - 실패 관측: 열어보기 route handler 의 500(`store_failed`)과 409(`not_openable`) 수를 기존 서버 로그로 본다. 채우기 스크립트는 바꾼 행 수를 출력한다. 환불 스크립트는 종료 코드 1 과 사유를 낸다.
  - 실행 환경: 웹은 기존 Next.js 운영 환경 그대로다. 세 스크립트는 운영 저장소 자격으로 운영자 터미널에서 돈다. 자격 값은 문서에 적지 않는다.
```

## 3. 공개 API 시그니처 원문

### 3.1 ADR-0001 6절

머리말 원문: "경로는 Source 저장소 상대 경로이고 TypeScript 시그니처다. Source 의 앱 코드는 `apps/web/` 아래에 있고 App Router 뿌리는 `apps/web/app/` 이다(N절, 확인된 사실). 그 밖의 디렉터리 이름(`server/`·`components/`·`messages/`·`scripts/`)은 가정이다. S4a TASK-0a 는 디렉터리만 실제 배치로 옮기고 심볼 이름·인자·반환 꼴은 유지한다."

```text
apps/web/server/purchases/purchase-store.ts
  export type PremiumProduct = 'luck-deep' | 'match-deep'
  export interface PurchaseRecord { id: string; product: PremiumProduct; subjectId: string; amount: number; paymentKey: string; paymentConfirmedAt: Date | null; openedAt: Date | null; refundedAt: Date | null; refundInquiryAt: Date | null; refundClaimedAt: Date | null }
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

```text
apps/web/server/purchases/purchase-store.ts   // ADR-0001 의 PurchaseStore 에 더한다. D1 SQL 은 ADR-0001 의 createD1PurchaseStore 가, 로컬 파일 판정은 createFilePurchaseStore 가 낸다
  export interface PurchaseTimes { product: PremiumProduct; paymentConfirmedAt: Date | null; openedAt: Date | null; refundedAt: Date | null; refundClaimedAt: Date | null }
  interface PurchaseStore {
    backfillOpenedAt(deployedAt: Date): Promise<{ updated: number }>   // 조건은 2절 3
    listPurchaseTimes(): Promise<PurchaseTimes[]>   // luck-deep·match-deep 만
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
  export interface UnopenedRateResult { measuredAt: Date; denominator: number; unopened: number; ratePercent: number | null; verdict: 'judged' | 'not_judged' }   // ratePercent = Math.round(unopened / denominator * 10000) / 100(소수 둘째 자리 반올림, 3/19 → 15.79). 분모 0 일 때만 null. verdict 는 분모 20 이상이면 judged
  export function computeUnopenedRate(rows: readonly PurchaseTimes[], measuredAt: Date): UnopenedRateResult
  export interface RefundAfterOpenResult { refundedAfterOpen: number; claimedWithoutRefund: number }
  export function countRefundedAfterOpen(rows: readonly PurchaseTimes[]): RefundAfterOpenResult
  export function formatUnopenedRate(result: UnopenedRateResult): string[]   // 사람이 읽는 줄 + 끝 JSON 한 줄. verdict 출력은 '판정함' | '판정 안 함'

apps/web/scripts/ops/backfill-opened-at.ts
  CLI 인자: --deployed-at <ISO 8601 + 오프셋>   // 출력: 바꾼 행 수. 종료 코드 0 성공, 1 실패(인자 꼴 오류 포함)

apps/web/scripts/ops/unopened-rate.ts
  CLI 인자: --measured-at <ISO 8601 + 오프셋>   // 출력: formatUnopenedRate. 종료 코드 0 성공, 1 실패

apps/web/scripts/ops/refunded-after-open.ts
  CLI 인자: 없음   // 출력: 두 수와 끝 JSON 한 줄. 종료 코드 0 성공, 1 실패

apps/web/app/[locale]/legal/[slug]/page.tsx
  // 환불 정책 slug 페이지에 <OpenStepTermsSection messages={getOpenStepTermsMessages(locale)} /> 을 기존 환불 조항 뒤에 둔다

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
```

## 4. S4a 계획 세션이 Source 에서 확인한 실제 배치

2026-10-10 main(f32c462) 을 읽어 확인한 것이다. ADR 의 가정과 다른 곳은 TASK-0a 가 정리하고, 심볼 이름·인자·반환 꼴을 그대로 둘 수 없으면 멈추고 상류로 돌린다(ADR-0001 N절).

| ADR 가정 | Source 실제 | 계획의 권고 |
|---|---|---|
| 새 모듈 디렉터리 `apps/web/server/`·`apps/web/components/open-step/` | 둘 다 아직 없다. 기존 서버 코드는 `apps/web/lib/` 에 있다 | 새 모듈은 ADR 경로 그대로 새로 만든다. 테스트 계획과 경로가 같아진다 |
| 운영 저장소 PostgreSQL, 표 `purchases`, 칸 `payment_confirmed_at`·`refunded_at` | Cloudflare D1(SQLite). 저장소 인터페이스 `apps/web/lib/db/types.ts` 의 `Store`, 구현 `lib/db/d1.ts`(D1)·`lib/db/file.ts`(로컬 파일). `purchases` 칸은 `id`·`product_id`·`target_id`·`transaction_id`·`paid_at`·`settled`·`amount`·`payment_id`·`refunded_at`(ISO 문자열)·`consented_at` 이고 `payment_confirmed_at` 칸은 없다 | `PurchaseRecord` 대응: `subjectId` ← `target_id`, `paymentKey` ← `payment_id`, `paymentConfirmedAt` ← 결제 확인된 행(`settled = 1` 이고 `payment_id` 있음)의 `paid_at`. 무료 기간 기록(`settled = 0`)은 결제 확인 전으로 보아 `unchanged` 다. 2026-10-11 ADR-0001·0003 이 이 대응을 설계로 받아들였다 |
| SQL 자리표시 `$1`, `timestamptz` 비교 | D1 은 `?`·`?NNN` 자리표시만 받고 시각은 ISO 문자열 칸이다. `RETURNING` 은 된다 | 2026-10-11 ADR-0001 갱신으로 `SqlClient` 어댑터를 두지 않는다. SQL 은 `?NNN` 꼴로 `createD1PurchaseStore` 한 곳에 두고 같은 판정을 `createFilePurchaseStore` 가 낸다. 시험은 기존 `sqliteD1()` 이다. 시각은 UTC ISO 문자열(`toISOString()`) 한 꼴로 써서 문자열 비교가 시각 순서와 같게 한다 |
| 마이그레이션 디렉터리 | `apps/web/migrations/000N_*.sql`(현재 0004 까지, wrangler d1 migrations) | `apps/web/migrations/0005_open_step_columns.sql`. SQLite 는 `ALTER TABLE … ADD COLUMN` 을 한 문장에 하나씩 받는다 |
| 메시지 사전 `apps/web/messages/<locale>.json` | `apps/web/i18n/<locale>/ui.json`(UI 문구), `apps/web/i18n/legal/<국가>.<언어>.json`(약관), 읽기는 `apps/web/i18n/messages.ts`·`server.ts` | `openStep.*` 은 `i18n/<locale>/ui.json`, `openStepTerms.*` 은 `i18n/legal/KR.ko.json` 쪽에 두는 것을 권고. 정확한 자리는 TASK-0a 가 정한다 |
| 환불 스크립트 진입점(ADR-0002 N절 자리표시) | `scripts/ops/refund.mjs`(본체 `refund-run.mjs`·`refund-rules.mjs`·`refund-adapters.mjs`, 각 `.test.mjs`). 인자는 `<결제 아이디> --reason … (--local | --remote) [--env] [--execute] [--orphan]`, 종료 코드 0~4, D1 은 wrangler CLI 어댑터로 읽고 쓴다 | 진입점은 `scripts/ops/refund.mjs` 로 채운다. ADR 의 `--purchase <id>` 와 기존 위치 인자(결제 아이디)의 대응, 종료 코드 0/1/2 와 기존 3·4 의 대응은 TASK-0a 가 정하고 TASK-5 가 따른다 |
| 운영 스크립트 `apps/web/scripts/ops/*.ts` | 기존 운영 스크립트는 저장소 뿌리 `scripts/ops/*.mjs` 이고 Node 로 바로 돈다 | 테스트 계획 TC-open-to-unlock-032·034 가 `apps/web/scripts/ops/` 경로를 적었으므로 그 경로를 지킨다. `.ts` 를 운영자 터미널에서 돌리는 방법(Node 22 의 타입 제거 실행 등)은 TASK-6 이 정하고 새 실행 도구 의존성은 사람 승인 뒤에만 더한다 |
| 결과·궁합 페이지의 본문 판정 | `apps/web/app/[locale]/result/[id]/page.tsx`·`match/[id]/page.tsx` 가 `findUnlockedPurchase` 로 판정하고, `match/[id]/opengraph-image.tsx` 가 `isUnlocked` 를 부른다. `isOwner`(`apps/web/lib/ownership`)는 지우기 버튼·결제자 이름에만 쓰이고 본문 표시를 가르지 않는다 | 링크를 가진 누구나 본문을 볼 수 있는 경로로 읽힌다. 2026-10-11 사람이 이 규칙을 지금처럼 두기로 정했다(ADR-0001 2절) |
| 서버 액션·결제 복귀 경로 | `apps/web/app/actions.ts` 의 `unlockReport`·`confirmPayment`, `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` 의 `GET` | ADR 6절과 같다 |
| 약관 페이지 | `apps/web/app/[locale]/legal/[slug]/page.tsx`, 국가·언어별 약관(`docs/adr/0004-legal-by-country-and-language.md`) | 환불 정책 slug 값은 TASK-0a 가 확인해 `guarded-routes.ts` 와 같은 곳에 주석으로 남긴다 |
| 테스트 도구 | 뿌리 `vitest.config.ts`(별칭 `@` → `apps/web`), vitest ^3.2.4. `jsdom`·`@testing-library/react`·`server-only` 는 의존성에 없다. 시험 DB 대역 `apps/web/lib/__tests__/sqliteD1.ts`(Node 내장 SQLite)는 이미 있다 | TASK-0a 가 개발 의존성으로 더한다. `ultra.config.json` 의 deny 예시("package.json 의존성 추가") 때문에 사람 승인이 필요하다 |

## N. Notes

- ADR 원문 6절의 `<payment-launch TASK-4 의 환불 스크립트 진입점>` 자리표시는 원문 그대로 옮겼다. 채운 값은 4절 표와 TASK-0a 의 산출물을 본다.
- 2026-10-11 Product ADR-0001·0002·0003 이 운영 저장소를 D1(SQLite)·로컬 파일 저장소로 바로잡고 접근 규칙 결정(지금처럼 둠)을 적었다. 1~3절의 해당 원문을 새 원문으로 바꿨다. 이관 디렉터리 자리표시도 원문이 `apps/web/migrations/0005_open_step_columns.sql` 로 채웠다.
