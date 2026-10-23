<!-- template: null -->
---
doc-type: task-context
template-version: null
created: 2026-10-10
last-reviewed: 2026-10-22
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

# TASK-0a 맥락: 승인된 설계(ADR-0001·0002·0003·0004)의 결정과 공개 API 시그니처 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 승인된 S3 묶음의 ADR 네 개에서 결정 절(2절)과 공개 API 시그니처 절(6절)을 원문 그대로 옮긴 사본이고, S4a 계획 세션이 Source 를 읽어 확인한 실제 배치를 덧붙인다. TASK-0a 와 모든 구현 task 가 이 파일을 설계 정본의 사본으로 읽는다. 원문과 이 사본이 다르면 원문(Product)이 이긴다.

## 1. 출처

승인 blob 은 `brief.md` 4절 표에 있다. 아래 sha256 은 이 사본을 만든 S4a 입력 사본(ADR-0001·0002 는 2026-10-13, ADR-0004 는 2026-10-14, ADR-0003 은 2026-10-22 Q-open-to-unlock-36 반영판)의 값이다. 2026-10-22 입력 사본의 ADR-0001·0002·0004 sha256 은 이 표와 같다.

| Product 경로 | 입력 사본 sha256 |
|---|---|
| decisions/adr/0001-open-step-server-gate.md | ccceff89ea42c8c5b26b165c86c807ed9bd281516765882a07e1effd9ec2cb3d |
| decisions/adr/0002-refund-decision-by-inquiry-time.md | 2dd2a80f044eac664dac137ec775c87ccac014cd7c5e6a19c19dee8f9980373c |
| decisions/adr/0003-open-step-deployment.md | 2c8ebb6c0d5d12b1507d7af3b7ab45a9f24cb05d18b6a5ba67b1cd7facdb9a06 |
| decisions/adr/0004-checkout-and-contract-copy.md | bae0cfaba75cb9b197049d1fa2d85c3da64de691d0a614ab60c604b499d5cbbd |

## 2. 결정 원문

### 2.1 ADR-0001 2절 Decision

> **결정**: 리포트 자리의 표시는 서버 모듈 `getReportView` 하나가 구매 기록으로 판정하고, 열어보기는 경로가 고정된 route handler `POST /api/open-step/open` 이 조건부 갱신 한 번으로 열람 시각을 저장한 뒤에만 본문(match-deep 이면 궁합 유료 항목도)을 돌려준다.
>
> 부연:
>
> - 구매 기록 접근은 `PurchaseStore` 포트로 감싼다. 실제 구현은 기존 구매 기록 저장소에 붙이고 테스트는 같은 포트의 메모리 구현으로 저장 실패를 주입한다.
> - 기존 저장소는 운영 D1(SQLite)과 로컬 `next dev` 의 파일 저장소 두 구현이 `apps/web/lib/db/types.ts` 의 `Store` 인터페이스를 함께 지킨다(`apps/web/lib/db/d1.ts`·`file.ts`, 고르는 곳은 `apps/web/lib/db/index.ts` 의 `store()`). 이 저장소 규칙에 따라 열람·환불 처리 중·문의 접수 시각을 다루는 저장 메서드는 두 구현에 함께 더한다. `getPurchaseStore()` 는 `store()` 가 고른 구현 위에 `PurchaseStore` 를 얹는다.
> - D1 구현의 SQL 은 `createD1PurchaseStore(db: D1Database)` 한 곳에 둔다. `D1Database` 는 기존 포트(`apps/web/lib/db/d1.ts`)다. 테스트는 기존 시험 대역 `sqliteD1()`(`apps/web/lib/__tests__/sqliteD1.ts`. Node 내장 SQLite 에 `apps/web/migrations` 를 차례로 적용한다)을 넘긴다. 운영과 같은 SQLite 방언이라 조건부 갱신의 SQL 조건과 `returning` 을 그대로 시험하고 새 의존성이 필요 없다. 동시 요청 원자성은 갱신 한 문장이라 DB 가 보장하고 테스트는 조건과 반환 행을 본다.
> - 섹션 데이터는 `ReportContentSource` 포트로, 궁합 유료 항목은 `MatchPaidItemsSource` 포트로 읽는다. 두 포트와 `getReportContentSource()`·`getMatchPaidItemsSource()` 는 각각 따로 된 모듈 `report-content-source.ts`·`match-paid-items-source.ts` 에 두고 앱 코드에서는 `report-content.ts` 만 그 모듈을 import 해 부른다. 테스트는 두 모듈을 통째로 대체(`vi.mock`)해 결정적 픽스처 리포트와 픽스처 궁합 유료 항목을 낸다. 호출자 `loadReportOutline`·`loadReportSections`·`loadMatchPaidItems` 와 대체 대상이 다른 모듈이라 대체가 페이지·opengraph·guarded route 렌더까지 닿는다. 같은 모듈 안 호출은 모듈 대체로 바꿀 수 없어서 모듈을 나눈다.
> - 화면 문구는 서버 페이지가 `getOpenStepMessages(locale)` 로 골라 컴포넌트 prop `messages` 로 넘긴다. 클라이언트 컴포넌트는 i18n 제공자에 기대지 않아 테스트가 `OPEN_STEP_MESSAGES_KO` 를 바로 넘겨 렌더한다. 궁합 유료 항목의 카드 이름·조언 머리말·점수 표기는 기존 궁합 화면 문구라 `getMatchPaidItemsLabels(locale)` 가 기존 사전에서 읽어 prop `paidItemsLabels` 로 넘긴다.
> - `getReportView` 는 세 갈래를 낸다. `pre_open`(결제 확인·환불 안 됨·열람 시각 없음)은 리포트 제목과 섹션 제목 목록만 담고 궁합 유료 항목을 담지 않는다. 환불 처리 중(`refund_claimed_at` 있음)인 구매도 환불이 끝나기 전까지는 `pre_open` 이고 그때 누르면 409 가 난다. `opened`(열람 시각 있음)는 섹션 제목과 본문을 담고 match-deep 이면 궁합 유료 항목(`paidItems`)도 담는다. `unchanged`(결제 확인 전·환불됨·구매 없음)는 기존 렌더 경로에 넘겨 지금 동작을 바꾸지 않는다(PRD 5절). 결제하지 않은 궁합 페이지의 궁합 유료 항목 표시도 이 갈래라 그대로다.
> - 섹션 본문을 읽는 함수(`loadReportSections`)와 궁합 유료 항목을 읽는 함수(`loadMatchPaidItems`)는 `server-only` 모듈에 두고 `getReportView` 와 `openReport` 만 부른다. `getReportView` 는 `opened` 일 때만 두 함수를 부른다. 결과·궁합 페이지, 두 페이지의 opengraph 이미지, 리포트를 다루는 서버 액션은 기존의 본문 직접 호출을 `getReportView` 로 바꾼다. 궁합 페이지의 기존 궁합 유료 항목 렌더는 `unchanged` 갈래에서만 남긴다. 결제 복귀 경로는 리다이렉트만 하고 본문을 읽지 않는다.
> - 궁합 유료 항목 자리: `opened` 와 방금 연 경우 모두 `MatchPaidItemsView` 가 리포트 자리(`report_area`) 바로 앞, 기존 궁합 영역 아래에 그린다(UX-open-to-unlock-02 opened). 방금 연 경우는 route handler 성공 응답의 `paidItems` 로 `OpenStepReport` 가 본문과 같은 상태 갱신 한 번에 함께 그린다. 페이지 데이터를 다시 받지 않아 주소가 바뀌지 않고 둘이 따로 나타나는 중간 화면이 없다(UXDR-0001 N절).
> - 궁합 opengraph 이미지는 `pre_open` 일 때 섹션 본문도 궁합 유료 항목도 그리지 않는다. `unchanged`·`opened` 는 기존 이미지 그대로다.
> - 목차와 리포트 제목은 `loadReportOutline` 이 낸다. 이 함수의 `toc` 와 `loadReportSections(...).map(s => s.title)` 은 같은 `ReportContentSource.report` 결과에서 나와 개수·순서·문자열이 같다(AC-open-to-unlock-003). 서버 안에서 본문까지 만들어진 리포트를 읽더라도 `loadReportOutline` 은 제목만 남겨 돌려준다.
> - 열람 시각 저장은 `PurchaseStore.markOpened` 의 조건부 갱신 한 문장이다. 꼴은 `update purchases set opened_at = ?1 where id = ?2 and settled = 1 and refunded_at is null and refund_claimed_at is null and opened_at is null returning opened_at` 이다. 결제 확인은 기존 칸 `settled = 1` 이고 그 행의 `paid_at` 이 결제 확인 시각(`PurchaseRecord.paymentConfirmedAt`)이다. 시각 칸은 기존 `paid_at`·`refunded_at` 처럼 ISO 문자열(text)이다. 새로 쓰는 시각은 모두 UTC `Z` 꼴(`Date.prototype.toISOString()`)로 쓰고, SQL 안에서 시각을 견줄 때는 문자열 비교 대신 `julianday(...)` 로 견준다(SQLite 는 `Z`·`±HH:MM` 꼴을 읽는다). 파일 구현은 같은 조건을 읽기·판정·쓰기 사이에 `await` 없이 한 번에 낸다. 로컬 `next dev` 는 Node 프로세스 하나라 그 사이에 다른 요청의 쓰기가 끼지 않는다. 갱신 행이 없으면 다시 읽어 `already_opened`(기존 값 그대로) 또는 `not_openable` 로 나눈다. 동시 요청 둘 가운데 하나만 갱신하고 다른 하나는 `already_opened` 로 본문을 받는다(AC-open-to-unlock-006·007).
> - `$now` 는 `Clock` 포트의 서버 시각이다. 요청 시작과 응답 사이의 서버 시각이 된다(AC-open-to-unlock-005). 환불 처리 중 표시 `refund_claimed_at` 은 ADR-0002 가 정한다. 이 칸이 있으면 열지 않아 환불과 열람이 같은 구매에 함께 성립하지 않는다.
> - route handler 응답: 성공은 200 과 `{ status: 'opened', sections, paidItems }`(`paidItems` 는 match-deep 일 때만 값이 있고 luck-deep 은 null). 실패는 저장 실패 500, 접근 불가 403, 구매 없음 404, 열 수 없는 구매 409, 잘못된 입력 400 이고 본문 `{ status: 'error', code }` 에 섹션 본문도 궁합 유료 항목도 담지 않는다.
> - 클라이언트 컴포넌트 `OpenStepReport` 가 UXDR-0001 의 상태 전환을 맡는다. 누르는 순간 상태를 `loading` 으로 바꿔 버튼을 `disabled` 로 두고 요청을 한 번만 보낸다(AC-open-to-unlock-011). `fetch` 가 reject 되면 offline 문구, 서버가 2xx 밖으로 답하면 error 문구를 보인다. 자동 재전송하지 않는다. 성공 응답의 섹션으로 같은 자리를 `OpenedReport` 로 바꾸고 첫 섹션 제목에 초점을 옮긴다.
> - 열기 전 표시의 리포트 자리 안 문서 순서는 `report_title` → `toc_heading` → `toc` → `pre_open_notice` → `anyone_opens_notice` → `open_button` → (`open_error`) 이다. `anyone_opens_notice` 는 `open_button` 바로 앞 형제 요소다(UXDR-0003, AC-open-to-unlock-004·032). 두 문구는 어느 브라우저에서나 같은 마크업이다.
> - UX Key 는 DOM 속성 `data-ux-key` 에 `ux.open_to_unlock.<NN>.<element>` 문자열로 단다. html-file 원본과 같은 속성이다. 01 은 luck-deep, 02 는 match-deep 이고 같은 컴포넌트에 `screen` 값만 바꿔 넘긴다. 궁합 유료 항목 Key(`match_*`)는 02 에만 있다.
> - 열어보기 요청의 접근 판정은 기존에 그 리포트 본문을 볼 수 있던 사람과 같게 둔다(`ReportAccess.canView`). 결과·궁합 페이지는 구매 기록(`findUnlockedPurchase`)만으로 본문을 보이고 소유자 판정(`isOwner`)은 본문을 가르지 않는다. 그래서 결과 링크를 가진 누구나 어느 브라우저에서나 열어보기를 누를 수 있다. PRD 가 이 규칙을 요구로 정했다(REQ-open-to-unlock-021, PRD 5절). 결제한 브라우저를 알아보는 쿠키·저장 칸·판정은 이 에픽에서 쓰지 않는다. Q-open-to-unlock-22 답을 따라 그런 장치가 Source 에 이미 들어갔으면 S4 가 그 판정과 그에 기대는 표시·거절 오류를 걷는다. 저장 칸이 생겼으면 칸은 지우지 않고 읽지 않는다(ADR-0003 2절 롤백 원칙과 같다).
> - 본문을 내보내지 않아야 하는 응답 경로 목록을 상수 `OPEN_STEP_GUARDED_ROUTES` 로 둔다. 렌더 테스트(AC-open-to-unlock-012·024·026)가 이 목록을 돈다. 리포트를 다루는 서버 액션이 더 있으면 S4a TASK-0a 가 Source 에서 찾아 이 목록에 더한다. 궁합 유료 항목의 열기 전 부재(AC-open-to-unlock-033)는 이 목록의 궁합 페이지 항목으로 같은 렌더를 한다.

ADR-0001 3절 리스크 표 가운데 구현이 지킬 줄(원문):

> | 본문을 직접 읽는 기존 호출이 `OPEN_STEP_GUARDED_ROUTES` 밖에 남음 | 열람 시각 없이 본문 누출(NFR-open-to-unlock-02 위반) | `loadReportSections` 를 부르는 파일이 두 모듈뿐이고 `report-content-source` 를 import 하는 앱 파일이 `report-content.ts` 하나뿐인지 S4b 리뷰에서 검색하고, 렌더 테스트가 목록 전체를 돈다 |
> | 궁합 페이지가 기존 궁합 계산을 `unchanged` 밖에서도 불러 궁합 유료 항목을 그림 | 열기 전 응답에 점수·카드·조언이 담긴다(REQ-open-to-unlock-023 위반) | `match-paid-items-source` 를 import 하는 앱 파일이 `report-content.ts` 하나뿐이고 궁합 페이지가 기존 계산을 `unchanged` 갈래에서만 부르는지 S4b 리뷰에서 본다. AC-open-to-unlock-033 렌더 테스트가 픽스처 카드·조언 문장을 찾는다 |
> | Q-open-to-unlock-22 답에 맞춰 넣었던 결제한 브라우저 판정이 Source 에 남음 | 다른 브라우저의 열어보기가 거절돼 REQ-open-to-unlock-021·AC-open-to-unlock-031 을 어긴다 | S4a TASK-0a 가 결제한 브라우저를 알아보는 쿠키·칸·판정을 검색해 걷는 task 를 둔다. AC-open-to-unlock-001·002·007·031 TC 가 결제 기록이 없는 세션으로 연다 |

### 2.2 ADR-0002 2절 Decision

> **결정**: 환불 스크립트는 `--inquiry-at` 에 오프셋이 붙은 ISO 8601 시각을 필수로 받아 순수 함수 `decideRefund` 로 열람 → 기간 순서로 판정하고(기간 끝은 결제 확인 시각의 KST 날짜 + 8일 00:00:00 KST, 그 시각은 기간 밖), 환불일 때만 `refund_claimed_at` 조건부 갱신으로 처리 중 표시를 잡은 뒤 취소를 요청한다.
>
> 부연:
>
> - 입력: `--inquiry-at 2026-10-10T14:03:00+09:00` 꼴만 받는다. 오프셋이 없거나 결제 확인 시각보다 앞서거나 스크립트 시계보다 뒤면 입력 오류로 끝내고 아무것도 쓰지 않는다.
> - 환불 기간 끝(`refundWindowEndsAt`): 결제 확인 시각에 9시간을 더한 UTC 날짜를 KST 날짜로 읽고, 그 날짜 + 8일의 00:00:00 KST(= 그 날짜 + 7일의 15:00:00Z)를 낸다. KST 는 일광 절약 시간이 없어 고정 +09:00 으로 셈하고 실행 환경 시간대(`TZ`)를 읽지 않는다. 이 시각은 기간 밖이다.
>   - 예: 결제 확인 2026-10-01 14:00:00 KST → 끝 2026-10-09 00:00:00 KST. 결제 확인 2026-10-01T15:30:00Z(2026-10-02 00:30:00 KST) → 끝 2026-10-10 00:00:00 KST(AC-open-to-unlock-030).
>   - 환불 기간 마지막 시각(`refundWindowLastSecond`)은 끝 - 1초다. 출력에만 쓰고 판정에 쓰지 않는다. 23:59:59.5 KST 같은 값도 기간 안이다(PRD N절).
> - 판정(`decideRefund`, 쓰기 없음):
>   1. 결제 확인 전이거나 이미 환불됐으면 입력 오류다.
>   2. 열람 시각이 있으면 사유 `opened`(출력 "열람함")로 거절한다. 문의 접수 시각과 견주지 않는다(REQ-open-to-unlock-010).
>   3. `inquiryAt < refundWindowEndsAt(paymentConfirmedAt)` 이면 환불, 아니면 사유 `window_expired`(출력 "기간 지남")로 거절한다. 밀리초 단위로 견준다. 7일째 날 23:59:59 KST 는 안이고 8일째 날 00:00:00 KST 는 밖이다(AC-open-to-unlock-015·016). 시계(실행 시각)는 기간 판정에 쓰지 않는다(REQ-open-to-unlock-020).
> - 실행(`runRefund`):
>   1. 환불 판정이면 `PurchaseStore.claimRefund` 로 `update purchases set refund_claimed_at = ?1 where id = ?2 and settled = 1 and opened_at is null and refunded_at is null and refund_claimed_at is null returning refund_claimed_at` 을 한 번 친다(D1 구현. 파일 구현은 ADR-0001 2절과 같이 `await` 없이 한 번에 판정·쓰기). 갱신 행이 없으면 다시 읽어 열람 시각이 생겼으면 "열람함" 거절로 바꾼다. 이 경우도 쓰기는 없다.
>   2. 잡았으면 결제 대행사에 결제 금액 전액(`amount`) 취소를 한 번 요청한다.
>   3. 성공하면 `completeRefund` 로 `update purchases set refunded_at = ?1, refund_inquiry_at = ?2 where id = ?3 and refund_claimed_at is not null` 을 쓰고 `refund_claimed_at` 은 남긴다. 실패하면 `releaseRefundClaim` 으로 `refund_claimed_at` 을 비우고 오류로 끝낸다.
>   - 쓰는 시각은 모두 ADR-0001 2절대로 UTC `Z` 꼴 ISO 문자열이다. `$now` 는 `Clock.now()` 다.
> - 열어보기의 조건부 갱신은 `refund_claimed_at IS NULL` 을 조건에 둔다(ADR-0001). 그래서 같은 구매에 대해 먼저 성공한 쪽만 이긴다. 열람이 먼저면 환불은 거절되고, 처리 중 표시가 먼저면 열어보기는 409 로 열리지 않는다. 환불된 구매는 REQ-open-to-unlock-001 의 열기 전 상태가 아니다. 결제한 브라우저가 아닌 곳에서 누른 열어보기도 같은 갱신이라(REQ-open-to-unlock-021, ADR-0001) 그 뒤 환불은 "열람함" 으로 거절된다(AC-open-to-unlock-031).
> - 출력: 사람이 읽는 줄과 맨 끝 JSON 한 줄을 표준 출력에 낸다. 시각은 모두 `formatKst` 의 `+09:00` ISO 8601(초 단위)이다.
>   - 모든 결과(환불·거절·오류)의 첫 줄은 `실행 시각: …` 이다. 값은 `runRefund` 가 시작할 때 읽은 `Clock.now()`(`ranAt`)다. 판정에는 쓰지 않는다(REQ-open-to-unlock-020). 배포 체크리스트가 약관 배포와 열어보기 배포 사이 문의마다 이 값을 채우기 실행 시각과 견준다(AC-open-to-unlock-038, ADR-0003 2절).
>   - 환불: `환불: 전액 <amount>원 취소 요청함`, `환불 시각: …`, `문의 접수 시각: …`
>   - 열람 거절: `거절: 열람함`, `열람 시각: …`
>   - 기간 거절: `거절: 기간 지남`, `결제 확인 시각: …`, `환불 기간 마지막 시각: …`, `문의 접수 시각: …`. AC-open-to-unlock-017 의 예는 `2026-10-01T14:00:00+09:00`, `2026-10-08T23:59:59+09:00`, `2026-10-09T00:00:00+09:00` 이다.
> - 종료 코드: 환불 0, 거절 2, 입력 오류·취소 실패·저장 실패 1.
> - 문의 접수 시각은 환불했을 때만 `refund_inquiry_at` 으로 남긴다. 거절은 기록을 바꾸지 않아야 해서 남기지 않고, 근거는 스크립트 출력이 맡는다.
> - 약관 배포 뒤·열어보기 배포 전에 접수된 문의(REQ-open-to-unlock-027): 판정 규칙을 따로 두지 않는다. 그 문의의 구매는 ADR-0003 배포 순서 4 의 채우기로 열람 시각이 D 가 되므로 이 스크립트가 2절 판정 2 대로 "열람함" 과 열람 시각 D 로 거절한다. 문의 접수 시각이 D 보다 앞서도 같다(판정 2 는 문의 접수 시각과 견주지 않는다, AC-open-to-unlock-037). 채우기 전에 스크립트를 돌리지 않는 것은 운영 절차(ADR-0003 2절)가 맡는다.
> - 7일 미열람 비율(ADR-0003)의 168시간 경계는 이 기간과 다른 지표 경계라 그대로 둔다(PRD N절). 두 경계는 서로 다른 모듈의 다른 이름(`refundWindowEndsAt`·`UNOPENED_WINDOW_MS`)으로 둔다.

ADR-0002 3절 리스크 표 가운데 구현이 지킬 줄(원문):

> | 기간 끝 계산이 실행 환경 시간대를 읽음 | 운영자 터미널 시간대에 따라 하루가 어긋난다 | 단위 TC 를 `TZ=UTC` 와 `TZ=Asia/Seoul` 두 값으로 돌려 같은 결과인지 본다. 구현은 `Date` 의 지역 시간 메서드(`getDate`·`setHours` 등)를 쓰지 않고 UTC 메서드와 고정 오프셋만 쓴다 |

ADR-0002 N절 끝 줄(원문): "결제 확인 시각이 KST 날짜 경계(00:00:00 KST) 정각이면 그 날짜가 결제 확인 날짜다. 다음 날이 1일이라 기간 끝은 그 날짜 + 8일 00:00:00 KST 다."

### 2.3 ADR-0003 2절 Decision

> **결정**: 칸 추가 이전 → 지금 운영에 선 main 커밋에서 딴 가지에 epic root 의 약관 파일만 경로로 가져온 커밋 하나를 얹어 약관 절과 고친 기존 조항 배포 → 배포 체크리스트 확인 → 배포 시각 D 를 정해 `backfill-opened-at --deployed-at D` 실행 → 곧바로 열어보기 코드 배포 순서로 내고, 약관 배포 뒤 접수된 환불 문의는 열어보기 코드가 선 뒤 새 환불 스크립트로만 판정하며, 운영 대조는 D 뒤에 결제가 확인된 기록의 세 시각만 읽는 스크립트 둘로 내며, payment-launch 와 겹치는 일은 이 에픽 task 가 맡는다.
>
> 부연:
>
> - 스키마 이전(되돌릴 수 있는 칸 추가만): 구매 기록에 `opened_at`, `refund_claimed_at`, `refund_inquiry_at`(모두 기존 `paid_at`·`refunded_at` 처럼 ISO 문자열 text, null 허용)을 더한다. 기존 칸과 값은 바꾸지 않는다. 운영은 D1 이관 파일 `apps/web/migrations/0005_open_step_columns.sql` 로, 로컬 파일 저장소는 빈 칸을 null 로 읽는 것으로 맞춘다.
> - 배포 순서:
>   1. 스키마 이전을 적용한다. 옛 코드는 새 칸을 읽지 않으므로 그대로 돈다.
>   2. 약관 변경(UX-open-to-unlock-03)만 담은 배포를 낸다. 환불 정책 페이지의 새 절(`OpenStepTermsSection`)과, 환불 정책·이용약관 두 페이지의 고친 기존 조항 문장 넷(`OpenStepClauseSentence`)과 "168시간" 표현 교체가 함께 든다(UXDR-0004 2절 "한 배포에 함께"). 결과·궁합 페이지와 열어보기 route handler 는 아직 바꾸지 않는다. 이 배포가 운영에 선 시각을 체크리스트의 개정 약관 운영 배포 확인 시각으로 적는다. 배포 커밋은 아래 「약관 배포 가지」 대로 만든다(Q-open-to-unlock-30·32 답대로). 페이지 아래 기존 「이전 판」 접힘은 지난 판 글을 그대로 두고 Key 둘(`previous_versions`·`previous_versions_label`)만 단다(UXDR-0004 2절, Q-open-to-unlock-31).
>   3. 배포 체크리스트(아래)의 지침 대조 완료와 보강안 항목을 확인한다. 둘 가운데 하나라도 확인되지 않으면 4로 가지 않는다(REQ-open-to-unlock-019).
>   4. 운영자가 지금 시각을 배포 시각 D 로 정해 체크리스트에 적고 `backfill-opened-at --deployed-at D` 를 실행한다. 결제가 확인됐고(`settled = 1`) 결제 확인 시각 `paid_at` 이 D 보다 앞서며 `opened_at` 이 비어 있고 상품(`product_id`)이 luck-deep·match-deep 인 행에 `opened_at = D` 를 한 문장으로 쓴다. 꼴은 `update purchases set opened_at = ?1 where settled = 1 and opened_at is null and product_id in ('luck-deep', 'match-deep') and julianday(paid_at) < julianday(?1)` 이고 `?1` 은 D 의 UTC `Z` 꼴 ISO 문자열이다. 테스트 결제와 실구매를 가르지 않는다(REQ-open-to-unlock-014). 시각 비교는 문자열끼리 하지 않고 `julianday` 로 한다(ADR-0001 2절·리스크 표). 결제 확인 전 기록과 이미 열람 시각이 있는 기록은 바뀌지 않는다(AC-open-to-unlock-018). 같은 D 로 다시 실행해도 더 바뀌는 행이 없다. 상품 칸 이름 `product_id` 는 ADR-0001 N절과 같은 가정이고(`settled`·`paid_at` 만 확인됐다) S4a TASK-0a 가 실제 칸 이름으로 맞춘다. `listPurchaseTimes` 의 상품 거르기도 같다.
>   5. 4가 끝나면 곧바로 ADR-0001·0002·0004 코드(결과·궁합 페이지의 `getReportView` 와 누구나 열기 고지·궁합 유료 항목 숨김, 열어보기 route handler, 환불 스크립트의 KST 날짜 단위 판정, 결제·계약 내용 화면 문구)를 한 배포로 낸다. 새 코드가 서는 순간 D 전 결제 확인 기록은 모두 열람 시각이 있어 연 뒤 표시로 보이고, 그 뒤에 확인된 결제는 열기 전 표시가 된다. 이 에픽 안의 보강(REQ-open-to-unlock-003·022·024·025·026)이 모두 이 배포에 들어 열어보기 단계와 함께 운영에 나간다(REQ-open-to-unlock-019).
>   - 4 와 5 사이는 옛 코드가 돈다. 옛 코드는 `opened_at` 을 읽지 않으므로 4가 쓴 값은 화면을 바꾸지 않는다. 이 사이에 옛 코드가 확인한 결제는 `paid_at` 이 D 뒤라 채워지지 않고, 열람 시각 없이 본문을 받은 뒤 새 코드에서 열기 전 표시로 보인다. 이 틈은 4와 5를 한 터미널에서 연달아 실행하는 시간만큼이다(3절 리스크).
>   - 5가 실패하거나 미뤄지면 4는 그대로 둬도 된다. 다시 배포할 때 4를 새 D' 로 다시 실행하고 체크리스트의 D 를 D' 로 고친다. D 와 D' 사이에 확인된 기록만 D' 로 채워지고 이미 D 로 채운 행은 바뀌지 않는다. 대조 도구가 쓰는 배포 시각은 마지막에 적은 값이다.
>   - 2를 4·5 와 같은 배포에 넣지 않는 까닭: 같은 배포면 약관이 운영에 선 시각이 D 보다 늦어 AC-open-to-unlock-021 의 "배포 시각보다 늦지 않다" 를 어긴다. 2와 4 사이에는 약관 절과 고친 기존 조항이 아직 운영에 없는 열어보기 단계와 아직 적용되지 않은 날 단위 환불 기간을 적는다(UX-open-to-unlock-03 N절, UXDR-0004 3절 Negative). 고친 기존 조항을 새 절과 떼어 5에 넣지 않는 까닭은 UXDR-0004 2절과 같다. 2와 5 사이에 한 페이지가 새 절(열어보기 기준)과 옛 조항(결제 기준)을 함께 적게 되고, 고친 조항이 D 뒤에 서면 AC-open-to-unlock-041 이 보는 개정 약관이 AC-open-to-unlock-021 의 "배포 시각보다 늦지 않다" 를 어긴다. 2와 4를 같은 날 연달아 내서 그 기간을 줄인다. 그 사이 들어온 환불 문의는 아래 보류 규칙대로 판정한다.
>   - 약관 배포 뒤 환불 문의 보류(REQ-open-to-unlock-027, Q-open-to-unlock-28): 2가 운영에 선 시각 T 뒤, 5가 운영에 선 시각 전에 접수된 환불 문의는 옛 환불 스크립트로도 새 환불 스크립트로도 바로 판정하지 않고 접수 시각만 적어 둔다. 5가 운영에 선 뒤(그래서 4의 채우기가 이미 끝난 뒤) 문의마다 ADR-0002 의 새 스크립트를 `--inquiry-at <문의 접수 시각>` 으로 돌린다. 5가 서는 시각은 4의 채우기 실행 시각보다 늦으므로 "5 뒤에 돌린다" 하나로 REQ-open-to-unlock-027 의 "채우기를 마친 뒤" 와 "새 환불 스크립트로" 를 함께 지킨다. 그 문의의 구매가 D 전에 결제 확인됐으면 채우기로 열람 시각이 D 라 "열람함" 과 열람 시각 D 로 거절되고 기록은 바뀌지 않는다(AC-open-to-unlock-037, ADR-0002 2절). 4와 5 사이에 접수된 문의도 같은 규칙에 든다. PRD 의 구간 끝 "열어보기 단계가 운영에 나가기 전" 을 5가 선 시각으로 읽은 것이고 D 로 끝을 읽는 것보다 넓다. 그 문의 건수와 문의마다의 스크립트 실행 시각은 배포 체크리스트에 적는다(아래, AC-open-to-unlock-038).
>   - 결제·계약 내용 화면 문구를 2 에 넣지 않는 까닭: 그 문구("결제가 확인되면 이 화면에 목차와 열어보기 버튼이 보입니다")는 5 전에는 거짓이고 옛 문구는 5 전까지 참이다. AC-open-to-unlock-021 같은 시각 제약도 없다(ADR-0004 4절 B).
>   - 약관 배포 가지(배포 순서 2, Q-open-to-unlock-30 답 "지금 운영 main 에서", Q-open-to-unlock-32 답 "약관 파일만 가져오기"):
>     - 뿌리 R: 배포 직전에 운영에 서 있는 main 커밋이다. 운영 배포 기록(배포 도구가 보이는 운영 커밋 sha)에서 읽는다. 질문 때 값은 2026-10-12 배포한 main `31a9f70` 이지만 값을 적어 두지 않고 배포 직전에 다시 읽는다. 이 에픽의 첫 판 약관 task 머지 커밋이나 그 밖의 옛 커밋에서 따지 않는다(4절 G).
>     - 가져올 곳 E: `git fetch origin` 뒤 원격 epic root `origin/epic/open-to-unlock` 의 끝 커밋이다. 이 에픽의 task PR 은 main 이 아니라 epic root 에 머지되고 epic root 는 S5 승인 뒤에 main 에 머지된다(pipeline 3절). E 는 이 에픽의 약관 task PR 이 모두 머지됐고 AC-open-to-unlock-020·041 의 TC 가 green 인 커밋이어야 한다.
>     - 얹는 법: R 에서 가지를 따고 `git checkout E -- <약관 파일>` 로 아래 약관 파일만 경로로 가져와 커밋 하나로 만든다. 커밋 메시지에 E 의 sha 를 적는다. 열어보기 약관 문구는 이 에픽만 쓰는 별도 파일 둘 `apps/web/i18n/legal/open-step-terms.json`·`apps/web/i18n/legal/open-step-legal.json` 에 있으므로 다른 약관 파일과 같이 파일째 가져온다(Q-open-to-unlock-36). 한국 약관 판 파일 `apps/web/i18n/legal/KR.ko.json` 은 이 에픽이 바꾸지 않는 파일이라 가져오지도 고치지도 않는다. 고친 기존 조항 문장 넷과 "168시간" 구절은 그 파일의 기존 본문 글을 페이지가 렌더할 때 `open-step-legal.json` 의 값으로 갈아 낸다(아래 약관·환불 정책 페이지 부연). 그래서 R 의 `KR.ko.json` 에 E 에 없는 운영 변경이 있어도 되돌려지지 않고 키를 가르는 jq 단계가 없다. 다른 나라 약관 판 파일(`apps/web/i18n/legal/` 의 KR.ko 밖 파일)과 메시지 사전 `apps/web/messages/<locale>.json` 은 가져오지도 고치지도 않는다(Q-open-to-unlock-34). 머지된 커밋을 `git cherry-pick` 하지 않는다. 머지된 약관 관련 커밋 셋이 약관 밖 파일도 함께 바꿔 그대로 얹을 수 없다(Q-open-to-unlock-32, 4절 H·I). 얹은 결과가 배포 커밋 P2 다.
>     - 약관 파일: 6절의 `apps/web/app/[locale]/legal/[slug]/page.tsx`, `apps/web/components/open-step/` 아래 `refund-policy-page.tsx`·`legal-clause-messages.ts`·`OpenStepClauseSentence.tsx`·`terms-messages.ts`·`OpenStepTermsSection.tsx`, `apps/web/i18n/legal/open-step-terms.json`·`apps/web/i18n/legal/open-step-legal.json`(Q-open-to-unlock-36), TASK-0a 가 찾은 기존 약관 본문 파일과 「이전 판」 접힘을 그리는 기존 파일(Key 둘을 다는 곳)이다. 테스트 파일은 가져오지 않는다. 약관 TC 는 E 에서 이미 돌았고 P2 는 main 에 머지하지 않는 배포 커밋이라, 테스트 파일이 기대는 도우미가 R 에 없으면 타입 검사만 깨진다. 목록은 S4a 가 약관 task 의 실제 파일로 확정해 체크리스트에 옮긴다.
>     - 만든 뒤 빌드: P2 에서 로컬 게이트 다섯 명령(7절 CIC-0001 과 같은 순서)을 돌려 통과해야 배포 전 확인으로 간다. 경로로 가져온 약관 파일이 R 에 없는 약관 밖 모듈(다른 task 가 더한 공용 도우미 등)을 부르면 여기서 깨진다. 깨지면 약관 밖 파일을 P2 에 더하지 않고 멈춰 S4a 로 돌린다(약관 파일이 약관 밖 변경에 기대지 않게 나눈다).
>     - 배포 전 확인(셋 다 통과해야 낸다. Q-open-to-unlock-32 답대로 그대로 둔다): (1) 운영 배포 기록을 다시 읽어 운영 커밋이 여전히 R 이다. 바뀌었으면 새 운영 커밋을 R 로 삼아 처음부터 다시 한다. (2) `git merge-base --is-ancestor R P2` 가 종료 코드 0 이다. P2 가 운영 커밋의 자손이라 그 전에 운영에 나간 변경(예: 2026-10-12 통신판매업 신고번호·공정위 링크)을 되돌리지 않는다. (3) `git diff --name-only R P2` 가 약관 파일만 낸다. `apps/web/i18n/legal/KR.ko.json`, 다른 나라 약관 판 파일, 메시지 사전이 하나라도 나오면 실패다. 이 확인은 파일 이름만 견주므로 JSON 도구가 필요 없다(Q-open-to-unlock-36 답 "배포 확인 명령도 그 파일 기준으로").
>     - R·P2·E sha, 가져온 파일 목록, 빌드 결과, 세 확인 결과를 체크리스트의 개정 약관 운영 배포 항목에 적는다.
>     - P2 는 main 에도 epic root 에도 머지하지 않는다. 가져온 내용은 이미 epic root 에 있고 S5 뒤 epic root 와 함께 main 에 들어간다.
>     - 5의 배포 커밋 H(epic root 가 머지된 뒤의 main 에서 딴다)도 2가 선 뒤의 운영을 되돌리지 않아야 한다. P2 는 H 의 조상이 아니므로 대신 두 가지를 확인한다. `git merge-base --is-ancestor R H` 가 종료 코드 0 이고, `git diff --quiet P2 H -- <약관 파일>` 이 종료 코드 0 이다(별도 파일 둘을 포함한 약관 파일이 P2 와 같다. `KR.ko.json` 은 약관 파일이 아니라 H 에서 운영 변경으로 바뀔 수 있다). 다르면 E 뒤에 epic root 의 약관이 또 바뀐 것이므로 2를 새 E 로 다시 내고 개정 약관 확인을 다시 한 뒤 5로 간다. 5 직전에 운영 배포 기록을 다시 읽어 운영 커밋이 P2 인지도 본다. P2 가 아니면 2와 5 사이에 다른 배포가 선 것이므로 R 대신 그 커밋으로 첫째 확인을 하고 개정 약관이 운영에 남았는지(AC-open-to-unlock-020·041) 다시 확인한다. 결과를 체크리스트의 열어보기 단계 운영 배포 항목에 적는다.
> - 배포 체크리스트(REQ-open-to-unlock-017·019, AC-open-to-unlock-021·029): 이 에픽 task 가 Source `.planning/epics/open-to-unlock/deploy-checklist.md` 에 둔다(경로는 payment-launch 의 `.planning/epics/payment-launch/` 배치에 맞춘 가정이고 S4a 가 확인한다). 항목마다 상태(확인됨·해당 없음·미확인)와 확인 시각(오프셋이 붙은 ISO 8601)과 근거 칸을 둔다.
>   - 지침 대조 완료: 근거는 REQ-open-to-unlock-018 의 대조 기록(조항, 고지·시험 사용 요건별 판정, 대조 날짜) 위치다. 확인 시각은 D 보다 앞서야 한다.
>   - 대조 미충족 요건의 보강안 준비: 대조 기록의 두 요건이 모두 충족이면 해당 없음이다. 미충족이 있으면 그 요건을 메우는 보강안이 열어보기 단계와 함께 운영에 나갈 수 있음을 확인한 시각을 적고 그 시각은 D 보다 앞서야 한다. 보강안이 이 에픽 안의 것(REQ-open-to-unlock-003·022·024·025·026)이면 근거는 5 에 낼 빌드가 그 보강을 담았다는 확인(그 AC 의 TC 결과)이고, CR·새 에픽의 것이면 그 보강의 머지 위치다. 2026-10-13 초안은 고지 요건을 미충족으로 읽었다(A-open-to-unlock-01). 최종 대조가 이 에픽 보강 뒤 충족으로 남으면 해당 없음이 된다.
>   - 개정 약관 운영 배포: 근거는 2의 배포와 AC-open-to-unlock-020·041 확인이다(환불 정책·이용약관 두 페이지 모두, 「이전 판」 접힘을 뺀 지금 판 본문). 2의 뿌리 R 과 가져올 곳 E 와 배포 커밋 P2 의 sha, 가져온 파일 목록, P2 빌드 결과, 약관 배포 가지의 배포 전 확인 셋의 결과도 적는다(Q-open-to-unlock-30·32). 확인 시각은 D 보다 늦지 않아야 한다.
>   - 열어보기 단계 운영 배포: D 와 4의 출력(채우기 실행 시각과 바꾼 행 수)과 5가 운영에 선 시각("새 코드가 선 시각")을 적는다. 5의 배포 커밋 H 의 sha 와 약관 배포 가지 절의 H 확인 결과도 적는다. 결제·계약 내용 화면 문구는 5의 배포에 들므로(ADR-0004) 이 시각이 PRD 의 "새 결제 화면 문구가 운영에 선 시각"(용어집 new_copy_live_at)이다. 오프셋이 붙은 ISO 8601 로 적는다. 결제 확인 칸 동의 문구 판은 결제 확인 칸 체크 시각이 이 시각보다 앞이면 옛 문구, 같거나 뒤면 새 문구에 동의한 것으로 읽는다는 줄과, 이 시각 뒤 30분 안의 결제 확인 칸 체크 건수를 함께 적는다(REQ-open-to-unlock-028, AC-open-to-unlock-039, ADR-0004 2절·3절).
>   - 약관 배포 뒤 열어보기 배포 전 환불 문의: 위 보류 규칙 한 줄("약관 운영 배포 뒤 열어보기 단계 운영 배포 전에 접수된 환불 문의는 열람 시각 채우기를 마친 뒤 새 환불 스크립트로 판정한다")과 T 와 5가 선 시각 사이 접수된 문의 건수를 적는다. 문의마다 구매 id, 문의 접수 시각, 새 환불 스크립트 출력의 `실행 시각`(ADR-0002 2절)과 결과를 한 줄로 적는다. 각 실행 시각은 열어보기 단계 운영 배포 항목의 채우기 실행 시각보다 뒤여야 한다(AC-open-to-unlock-038). 아직 돌리지 않은 문의는 결과 칸을 미처리로 둔다. 건수가 0 이면 0 이라고 적는다.
> - 운영 대조 도구(운영자가 터미널에서 실행). 두 스크립트 모두 체크리스트에 적은 D 를 `--deployed-at` 으로 받아 `paid_at` 이 D 보다 뒤인 결제만 센다(Q-open-to-unlock-19). 4가 채운 기록은 `paid_at` 이 D 보다 앞서므로 어디에도 들지 않는다.
>   - `unopened-rate --deployed-at D --measured-at M`: luck-deep·match-deep 구매의 결제 확인·열람·환불 시각만 읽는다. 분모는 `settled = 1` 이고 `paid_at > D` 이며 `paid_at + 168시간 <= M` 인 결제, 분자는 그 가운데 `opened_at` 이 비었거나 `opened_at > paid_at + 168시간` 인 결제다(열지 않고 환불된 결제와 168시간 뒤에 연 결제 포함). 분모가 20 미만이면 비율과 함께 판정 안 함을 낸다(AC-open-to-unlock-019). 결과는 사람이 읽는 줄과 JSON 한 줄이다.
>   - `refunded-after-open --deployed-at D`: `paid_at > D` 이고 열람 시각과 환불 시각이 모두 있고 환불 시각이 열람 시각보다 뒤인 결제 수를 낸다(AC-open-to-unlock-025). 처리 중 표시만 있고 환불 시각이 빈 행 수도 D 와 상관없이 함께 낸다(ADR-0002 3절 리스크).
>   - 계산은 순수 함수에 두고 스크립트는 읽기와 출력만 한다.
> - payment-launch 와 겹침(PRD N절):
>   - 환불 스크립트(TASK-4): 판정 바꾸기(열람 우선, KST 날짜 단위 기간)는 이 에픽 task 가 ADR-0002 대로 한다. PR #8 이 S4a 때 머지되지 않았으면 이 에픽의 환불 task 는 그 머지를 기다린다. 판정 바꾸기는 5의 배포에 든다. 4가 채운 기록에 그 뒤 문의가 오면 "열람함" 으로 거절된다(AC-open-to-unlock-018 끝 문장).
>   - 약관 개정(TASK-5): UX-open-to-unlock-03 의 절 추가와 기존 조항 문장 넷·"168시간" 표현 고치기는 이 에픽 task 가 하고 2의 배포로 낸다. TASK-5(PR #9)의 최종 법률 문장이나 초안 PR #68 문구가 바뀌면 UXDR-0002·0004 대로 화면 명세 표를 먼저 고친다.
>   - 결제 화면·계약 내용 화면 문구: payment-launch 가 만든 화면이지만 이 에픽 task 가 ADR-0004 대로 고치고 5의 배포로 낸다.
>   - 결제 확인 시각: 운영 구매 기록에는 `payment_confirmed_at` 칸이 없다. 결제 확인은 기존 칸 `settled = 1` 이고 그 행의 `paid_at` 을 결제 확인 시각으로 쓴다(2026-10-11 Source 확인, `apps/web/migrations/0001_init.sql`). 새 칸을 더하지 않는다.
>   - 결제 확인 칸 체크 시각(TASK-11): 기록과 칸을 바꾸지 않는다. 스키마 이전은 `opened_at`·`refund_claimed_at`·`refund_inquiry_at` 셋만 더하고 문구 판 칸을 더하지 않는다(REQ-open-to-unlock-028, AC-open-to-unlock-040). 동의 문구 판은 배포 체크리스트의 새 코드가 선 시각(= 새 결제 화면 문구가 운영에 선 시각)으로 가린다(ADR-0004 2절).
>   - 운영 첫 실결제(TASK-6): 이미 끝났다. 이 에픽은 TASK-6 체크리스트를 고치지 않고 위 배포 체크리스트를 따로 둔다.
> - 약관·환불 정책 페이지(UX-open-to-unlock-03, UXDR-0002·0004): 기존 라우트 `apps/web/app/[locale]/legal/[slug]/page.tsx` 하나가 두 slug 를 그린다. 아래 바꾸기는 그 라우트가 고른 약관 판이 한국 약관 판(`OPEN_STEP_LEGAL_EDITION`, `KR.ko`)일 때만 한다. 다른 나라 약관 판을 고른 요청은 그 판 본문을 지금 그대로 렌더하고 새 절·고친 문장·Key 를 하나도 두지 않는다(Q-open-to-unlock-34, UXDR-0004 2절).
>   - 환불 정책(`REFUND_POLICY_SLUG`, default 상태): 기존 조항 「리포트가 열리는 때」·「청약철회가 제한되는 경우」 의 문장 자리에 `OpenStepClauseSentence`(`refund_clause_open_timing`·`refund_clause_withdrawal_limit`)를 두고, 기존 환불 조항 뒤에 `OpenStepTermsSection` 을 둔다.
>   - 이용약관(`TERMS_SLUG`, terms 상태): 기존 조항 「유료 콘텐츠」 의 두 문장 자리에 `OpenStepClauseSentence`(`terms_clause_content_kind`·`terms_clause_withdrawal_limit`)를 둔다. 새 절은 두지 않는다(UXDR-0004 2절).
>   - 고친 문장은 기존 조항 자리에 그대로 둔다. 조항 제목, 같은 조항의 다른 문장, 그 밖의 조항은 바꾸지 않는다(UXDR-0004 2절, PRD 5절 Hold). `OpenStepClauseSentence` 는 기본 `span` 이라 기존 문단 안의 한 문장 자리에도 들어간다.
>   - 환불 정책 「청약철회가 제한되는 경우」 의 법 조항 괄호(Q-open-to-unlock-33 답 "확정 문장에 괄호 넣기", UXDR-0004 2절): 운영 약관이 기존 제한 문장 뒤에 붙여 온 "(전자상거래법 제17조 제2항 제5호)." 는 고친 문장 `refundClauseWithdrawalLimit` 값 안 마침표 앞에 들어 있다. 그래서 `OpenStepClauseSentence`(`refund_clause_withdrawal_limit`)가 기존 문장과 그 뒤 괄호·마침표까지 한 자리로 갈고, 컴포넌트 앞뒤에 괄호나 마침표를 따로 붙이지 않는다. 기존 본문이 괄호를 문장과 다른 문자열(`KR.ko.json` 의 다른 글·JSX 조각)로 두었으면 렌더할 때 그 조각을 이 자리에서 뺀다. `KR.ko.json` 의 글 자체는 고치지 않는다. 괄호는 Key 요소 글 안에 들어 시험이 Key 요소 글을 확정 문장과 글자 그대로 견준다. 이용약관 「유료 콘텐츠」 청약철회 제한 문장은 확정 문장이 바뀌지 않았으므로 그대로다(UXDR-0004 N절 상류 확인 요청이 답을 받으면 같은 규칙을 따른다).
>   - 고친 문장 넷과 "168시간" 을 갈 날 단위 구절은 메시지 모듈 `legal-clause-messages.ts` 의 `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 에 둔다. 값은 UX-open-to-unlock-03 3절 표와 글자 그대로 같다. 페이지가 읽는 값은 `KR.ko.json` 옆 별도 파일 둘에 같은 글로 둔다(Q-open-to-unlock-36, UXDR-0002·0004 2절). `open-step-terms.json` 은 새 절 문구(`OpenStepTermsMessages` 의 키 넷), `open-step-legal.json` 은 고친 기존 조항 문구(`OpenStepLegalClauseMessages` 의 키 다섯)이고 두 파일 모두 맨 위가 그 키를 칸으로 가진 객체 하나다(6절). 기존 조항 본문은 지금처럼 `KR.ko.json` 에서 읽고 그 파일을 고치지 않는다. 고친 문장 넷은 기존 본문 글의 그 문장 자리(법 조항 괄호 자리 포함)를 렌더할 때 `OpenStepClauseSentence` 로 갈고, "168시간" 이 든 기존 문장은 어디인지 아직 모르므로(UXDR-0004 N절) Key 없이 렌더할 때 그 문장의 "168시간" 구절 자리를 `refundWindowPhrase` 값으로 갈고 문장의 나머지는 그대로 둔다.
>   - AC-open-to-unlock-041 의 다섯 문장은 상수 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 로 둔다. 테스트는 `refundPolicyPageElement`·`termsPageElement` 로 기존 조항까지 담은 두 페이지 전체를 렌더하고 `currentVersionBodyText` 로 「이전 판」 접힘(`ux.open_to_unlock.03.previous_versions`)과 그 안을 뺀 지금 판 본문 글을 얻어 이 상수의 문장과 "168시간" 환불 기간 문장이 없는지 본다(AC-open-to-unlock-020·041, Q-open-to-unlock-31). S4a TASK-0a 는 같은 상수로 `apps/web/` 아래 약관 본문(약관 판 파일·컴포넌트 문자열·MDX 등 기존 약관이 있는 곳)을 검색해 KR.ko 판 지금 판 본문에 남은 곳을 모두 찾고, 그 자리를 위 렌더 갈기의 자리로 적는다(`KR.ko.json` 의 글은 고치지 않는다, Q-open-to-unlock-36). 「이전 판」 접힘이 그리는 지난 판 글과 다른 나라 약관 판 파일에서 나온 것은 고치지 않는다(UXDR-0004 2절, Q-open-to-unlock-34). 지난 판 글이 어디에 있는지(사전 키·파일)는 TASK-0a 가 함께 적는다.
>   - 「이전 판」 접힘(기존 요소)은 자리·접힘 제목·여닫기 동작·판 날짜 표시·안의 지난 판 글을 그대로 두고, 접힘 컨테이너에 `data-ux-key="ux.open_to_unlock.03.previous_versions"` 를, 접힘 제목(누르면 여닫는 요소)에 `data-ux-key="ux.open_to_unlock.03.previous_versions_label"` 을 더하기만 한다(UX-open-to-unlock-03 4절). 접힘을 그리는 기존 파일은 TASK-0a 가 찾고 약관 파일에 넣는다(배포 순서 2). 운영 페이지에 접힘이 없는 판이면 Key 를 달 곳이 없고 페이지 전체가 지금 판 본문이다.
>   - 다른 나라 약관 판은 옮기지 않는다(Q-open-to-unlock-34 답 "한국 약관만 고침", UXDR-0002·0004 2절). 새 절 문장과 고친 문장의 번역 값을 어느 약관 판 파일에도 두지 않고 다른 판 파일을 이 에픽에서 바꾸지 않는다. `getOpenStepLegalClauseMessages(locale)`·`getOpenStepTermsMessages(locale)` 는 어느 locale 이든 KR.ko 판 값을 낸다. 페이지는 KR.ko 판을 고른 요청에서만 두 함수를 부르므로 다른 판에 한국어 문장이 섞이지 않는다. REQ-open-to-unlock-016·AC-open-to-unlock-020·041 은 KR.ko 판 페이지만 보므로(Q-open-to-unlock-35) 시험은 KR.ko 판을 고르는 locale(`ko`)로 한다. `ko` 가 KR.ko 판을 고른다는 것은 가정이고 라우트가 판을 고르는 규칙은 TASK-0a 가 Source 에서 옮겨 적는다(N절).
> - 운영 항목:
>   - 롤백: 1·2 는 칸 추가와 약관 절이라 되돌릴 일이 생기면 2만 되돌린다(칸은 지우지 않는다). 5 뒤에는 롤백하지 않고 앞으로 고친다. 운영 결제가 열려 있어 옛 코드로 돌아가면 D 뒤에 확인된 실구매에 열람 시각 없이 본문이 나간다(REQ-open-to-unlock-009). 4가 채운 열람 시각은 어느 경우에도 지우지 않는다.
>   - 실패 관측: 열어보기 route handler 의 500(`store_failed`)과 409(`not_openable`) 수를 기존 서버 로그로 본다. 채우기 스크립트는 D 와 바꾼 행 수를 출력한다. 환불 스크립트는 종료 코드 1 과 사유를 낸다.
>   - 실행 환경: 웹은 기존 Next.js 운영 환경 그대로다. 세 스크립트는 운영 저장소 자격으로 운영자 터미널에서 돈다. 자격 값은 문서에 적지 않는다.

ADR-0003 3절 리스크 표 가운데 구현이 지킬 줄(원문):

> | AC-open-to-unlock-041 의 다섯 문장이나 결제 기준 문장이 고친 네 자리 밖(다른 조항, FAQ, `KR.ko.json` 의 다른 글, 시험 진입점이 그리지 않는 약관 조각)의 KR.ko 판 지금 판 본문에 남음 | 지침 대조가 맞서는 두 기준을 읽고 AC-open-to-unlock-041 이 운영에서 깨진다 | TASK-0a 가 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 와 "결제가 끝나" ·"결제와 동시에" 로 `apps/web/` 를 검색하고 나온 곳을 지금 판 본문과 「이전 판」 지난 판 글로 나눠 N절에 적는다. 지금 판 본문의 같은 조항 다른 문장이면 UXDR-0004 의 Hold 와 맞서므로 디자이너에게 돌린다. 렌더 TC 가 두 페이지의 지금 판 본문 전체를 본다 |
> | 「이전 판」 접힘에 Key 가 빠지거나 접힘 밖 지금 판 본문까지 감쌈 | Key 가 빠지면 `currentVersionBodyText` 가 페이지 전체를 지금 판 본문으로 읽어 지난 판 글 때문에 AC-open-to-unlock-020·041 TC 가 red 가 된다. 지금 판 본문까지 감싸면 TC 가 지금 판의 옛 문장을 놓친다 | 렌더 TC 가 Key 요소가 페이지에 하나뿐이고 그 안에 고친 문장 Key 넷과 새 절 Key 가 없는지 함께 본다. S4b 리뷰가 Key 를 단 요소가 기존 접힘 요소인지 본다 |
> | 약관 배포(2)가 운영보다 오래된 커밋에서 나가거나 약관 밖 파일·키를 함께 실음 | 그 전에 운영에 나간 변경(예: 2026-10-12 통신판매업 신고번호·공정위 링크)이 운영에서 되돌려지거나, 열어보기 코드나 그 문구 일부가 D 전에 운영에 선다 | 약관 배포 가지의 배포 전 확인 셋(운영 커밋 다시 읽기, `git merge-base --is-ancestor R P2`, `git diff --name-only R P2` 가 약관 파일만이고 `KR.ko.json` 이 없음)을 배포 직전에 하고 결과를 체크리스트에 적는다. 하나라도 실패하면 내지 않는다 |
> | 다른 나라 약관 판에 새 절·고친 문장이나 그 번역이 실리거나, 페이지가 다른 판 요청에도 한국어 새 절·고친 문장을 그림 | 그 나라 법에 맞춰 따로 쓰는 판에 한국 법 기준 문장이 서서 사람 답(Q-open-to-unlock-34)을 어긴다 | 배포 전 확인 (3) 이 다른 판 파일이 `git diff --name-only R P2` 에 나오면 실패한다. S4b 리뷰가 `Page` 의 바꾸기가 `OPEN_STEP_LEGAL_EDITION` 판에서만 도는지 본다 |
> | 경로로 가져온 약관 파일이 R 에 없는 약관 밖 모듈에 기댐 | P2 가 빌드되지 않거나, 약관 밖 파일을 함께 실어 위 줄의 위험이 생긴다 | P2 에서 로컬 게이트 다섯 명령을 돌린다. 깨지면 약관 밖 파일을 더하지 않고 멈춰 S4a 로 돌린다. 결과를 체크리스트에 적는다 |
> | 5의 배포가 2가 낸 약관을 되돌림 | AC-open-to-unlock-041 의 다섯 문장이 운영에 다시 서고 개정 약관 확인 시각의 근거가 깨진다 | 5 직전에 `git merge-base --is-ancestor R H` 와 별도 파일 둘을 포함한 약관 파일의 P2 대 H 비교(`git diff --quiet P2 H -- <약관 파일>`)를 확인해 체크리스트에 적는다 |
> | 고칠 문장이 `KR.ko.json` 에서 렌더할 때 한 글로 잡히지 않음(문장이 여러 글이나 마크업에 걸쳐 나뉨) | 렌더 갈기로 문장 자리를 바꿀 수 없어 `KR.ko.json` 을 고치고 싶어진다. 고치면 약관 배포 가지가 그 파일을 실어야 하고 확인 (3) 이 실패하며, 파일째 실으면 R 의 운영 변경이 되돌려질 수 있다 | TASK-0a 가 고칠 다섯 자리(문장 넷과 "168시간" 구절)가 `KR.ko.json` 의 어느 글 안에 한 덩어리로 있는지 적는다. 한 덩어리가 아닌 자리가 있으면 `KR.ko.json` 을 고치지 않고 S4a 가 이 ADR 로 돌린다 |
> | 시험 진입점이 운영 legal 라우트와 다른 약관 본문을 그림 | 렌더 TC 가 green 인데 운영 페이지에 옛 문장이 남는다 | 두 진입점이 `Page` 를 실제 slug 상수로 await 하는지 S4b 리뷰에서 본다. slug 상수 값은 기존 라우트에서 옮긴다 |

ADR-0003 4절 G(원문, 거절안):

> - 핵심 차이: 2026-10-13 S4a 판의 방법이다. 지금 운영 main 보다 오래된 커밋을 뿌리로 쓴다.
> - 거절 이유: 그 커밋 뒤에 운영에 나간 변경(예: 2026-10-12 통신판매업 신고번호·공정위 링크)이 약관 배포로 운영에서 되돌려지고 이를 막는 확인이 없다. 사람은 지금 운영 main 에서 따기로 답했다(Q-open-to-unlock-30).

ADR-0003 4절 H·I(원문, 거절안):

> ### H: 약관 task 가 머지한 커밋을 `git cherry-pick -x` 로 R 위에 얹음
>
> - 핵심 차이: 2026-10-13 판의 방법이다. 커밋 이력과 `-x` 출처 줄이 남는다.
> - 거절 이유: 이미 머지된 약관 관련 커밋 셋이 약관 밖 파일도 함께 바꿔 그대로 얹으면 약관 밖 변경이 D 전에 운영에 선다(S4b TASK-7, PR #79). 사람은 약관 파일만 경로로 가져오기로 답했다(Q-open-to-unlock-32).
>
> ### I: 약관 커밋을 약관 파일만 바꾸는 커밋으로 다시 나눠 cherry-pick
>
> - 핵심 차이: cherry-pick 꼴을 지키고 커밋 단위 출처가 남는다.
> - 거절 이유: 이미 머지된 epic root 이력을 다시 써야 하거나 나눈 커밋을 새로 만들어야 하고, 나누는 일 자체가 손이 많고 틀리기 쉽다. 경로 가져오기는 E 의 약관 파일 상태를 한 번에 옮기고 배포 전 확인 셋이 결과를 같은 기준으로 본다. 사람은 경로 가져오기를 골랐다(Q-open-to-unlock-32).

ADR-0003 4절 J(원문, 거절안):

> ### J: 열어보기 약관 문구를 `KR.ko.json` 배열 안 해당 문서 항목 안에 둠
>
> - 핵심 차이: 한국 약관 판 문구가 파일 하나에 모인다.
> - 거절 이유: 그 파일은 문서 셋의 배열이라 운영 변경과 이 에픽 문구가 같은 파일에 섞인다. 약관 배포 가지가 파일째 가져오면 R 의 운영 변경이 되돌려지고, 문구만 가르려면 배열 안 자리를 고르는 명령이 필요해 배포 전 확인이 파일 단위로 서지 않는다. 사람은 별도 파일 둘을 골랐다(Q-open-to-unlock-36).

ADR-0003 1절 제약 가운데 2026-10-22 에 더해진 두 줄(원문):

> - 운영 약관은 나라 × 언어 판(`apps/web/i18n/legal/<국가>.<언어>.json`)으로 나뉜다. 사람은 이 에픽에서 한국 약관 판(KR.ko)만 고치고 다른 판은 그 나라 판 작업으로 미루기로 답했고(Q-open-to-unlock-34), PRD 는 REQ-open-to-unlock-016·AC-open-to-unlock-020·041 이 보는 페이지를 KR.ko 판으로 좁혔다(Q-open-to-unlock-35). 새 절과 고친 기존 조항은 KR.ko 판에만 서고 다른 판은 배포하는 때 운영에 선 것 그대로여야 한다(UXDR-0002·0004 2절).
> - 한국 약관 판 파일 `apps/web/i18n/legal/KR.ko.json` 은 맨 위가 문서 셋(이용약관·환불 정책 등)의 배열이라 맨 위에 열어보기 문구 키를 둘 수 없고 키만 jq 로 갈거나 견줄 수도 없다. 사람은 열어보기 약관 문구를 그 옆 별도 파일 둘(`open-step-terms.json`·`open-step-legal.json`)에 두고 배포 확인 명령도 그 파일 기준으로 고치기로 답했다(Q-open-to-unlock-36, UXDR-0002·0004 2절).

ADR-0003 7절 가운데 P2 단락(원문): "약관 배포 가지의 배포 커밋 P2(2절, Q-open-to-unlock-30·32 답대로)는 운영 커밋 R 위에 epic root 끝 E 의 약관 파일만 경로로 가져와 새로 만든 커밋이고 어느 가지에도 pull request 로 머지하지 않아 이 workflow 가 돌지 않는다. E 의 약관 파일은 task PR 이 epic root 에 머지될 때 CIC-0001 을 통과했지만 R 위에 얹은 조합 P2 는 CI 를 거친 적이 없다. 그래서 2절 「만든 뒤 빌드」 대로 운영자가 P2 에서 CIC-0001 의 다섯 명령을 같은 순서로 로컬 게이트로 돌리고 결과를 배포 체크리스트에 적는다. P2 의 배포 전 확인 셋과 5의 배포 커밋 H 확인도 운영자가 터미널에서 하고 배포 체크리스트에 적는 확인이라 CI 체크로 두지 않는다. H 는 epic root 가 main 에 머지된 뒤의 main 에서 따므로 그 머지 PR 에서 CIC-0001 을 통과한 커밋이다."

### 2.4 ADR-0004 2절 Decision

> **결정**: 결제 화면의 다섯 요소는 표시 컴포넌트 `CheckoutOpenStepBlock`, 계약 내용 화면의 제공 방법 칸은 `ContractDeliveryMethod` 가 메시지 모듈 `checkout-messages.ts` 의 문구로 그리고, 두 화면 변경은 ADR-0003 배포 순서 5(열어보기 코드)와 같은 배포에 내며, 결제 확인 칸 동의 기록에는 새 칸도 숨은 값도 더하지 않고 기존 체크 시각을 배포 체크리스트의 "새 코드가 선 시각"(= 새 결제 화면 문구가 운영에 선 시각)과 견줘 문구 판을 가린다.
>
> 부연:
>
> - `CheckoutOpenStepBlock` 은 기존 결제 화면의 상품 제공 방법·청약철회 안내·결제 확인 칸·결제 버튼 자리를 하나로 바꾼다. 문서 순서는 상품 제공 방법 → 청약철회 안내 → 누구나 열기 고지 → 결제 확인 칸(`label` 이 체크 칸을 품는다) → 결제 버튼이다(UXDR-0003 2절). 기존 상품 정보·가격 영역은 그 위에 그대로 둔다.
> - 기존 동작은 그대로 넘긴다. 체크 칸의 `name`·`required`·`checked`·`onChange` 등은 `consentInputProps` 로, 결제 버튼의 `type`·`disabled`·`onClick`·`formAction` 등은 `payButtonProps` 로 기존 값을 그대로 받는다. 컴포넌트는 체크 여부나 결제 진행을 스스로 판정하지 않는다. 체크해야 결제할 수 있는지 같은 규칙은 기존 코드 그대로다(UX-open-to-unlock-04 1절).
> - 청약철회 안내와 누구나 열기 고지는 리포트 자리의 두 문구와 같은 안내 띠 칸 스타일(ADR-0001 의 열기 전 안내 문구와 같은 클래스·토큰)을 쓰고, 결제 확인 칸 문구도 본문 크기로 둔다(UXDR-0003 2절).
> - luck-deep·match-deep 결제 화면은 같은 메시지와 같은 Key 를 쓴다. 계약 내용 화면도 같다(keys.md N절).
> - 계약 내용 화면의 기존 칸 마크업(정의 목록인지 표인지)을 모르므로 `ContractDeliveryMethod` 는 칸 이름·값 두 요소를 Fragment 로 내고 태그를 prop 으로 고른다. 칸 이름 문구 `제공 방법` 은 기존 화면 칸 이름과 같다고 가정하고 다르면 기존 이름을 메시지 값으로 둔다(UXDR-0003 N절).
> - 화면 전체 렌더는 시험 진입점 `checkoutScreenElement`·`contractScreenElement`(6절 `apps/web/components/open-step/__tests__/premium-screens.tsx`)로 한다. 두 함수는 상품·대상·로캘(결제 화면은 표시 단계도)을 받아 기존 화면 컴포넌트를 그 화면이 기대는 i18n 제공자와 픽스처 상품 정보로 감싼 요소를 돌려준다. 시그니처는 이 ADR 이 정하고 몸체만 S4a TASK-0a 가 기존 컴포넌트에 묶는다. 그래서 기존 컴포넌트의 경로·export·props 는 테스트와 스텁의 시그니처에 들지 않는다(ADR-0001 의 `getReportContentSource` 처럼 바뀌는 쪽을 한 모듈 안에 가둔다). 결제 화면의 표시 단계는 결제 시작 전(`idle`), 결제 진행 대기 표시(`pending`), 결제 실패 표시(`failed`) 셋이다. AC-open-to-unlock-034 의 "화면 어디에도" 를 세 표시에서 모두 재기 위해서다.
> - 지목된 문구 셋은 상수 `OPEN_STEP_RETIRED_PHRASES_KO` 로 둔다. 테스트는 두 상품의 결제 화면을 세 표시 단계로 렌더한 결과 전체(`textContent` 와 `title`·`aria-label`·`placeholder` 속성 값)에 셋이 없는지(AC-open-to-unlock-034), 두 상품의 계약 내용 화면 렌더 결과 전체에 첫째가 없는지(AC-open-to-unlock-035) 이 상수로 찾는다. S4a TASK-0a 는 같은 상수로 `apps/web/` 아래 메시지 사전과 컴포넌트 문자열을 검색한다. 다섯 요소 밖(대기·실패 표시, 툴팁, 접힌 안내 등)에서 나오면 AC-open-to-unlock-034 의 "화면 어디에도" 와 PRD 5절의 "다섯 요소 밖은 바꾸지 않는다" 가 맞서므로 S4b 에 들어가기 전에 PO 질문으로 돌린다.
> - 배포: 두 화면 변경은 ADR-0003 2절 배포 순서 5 의 배포에 든다. 그래서 운영에서 결제·계약 내용 화면 문구, 리포트 자리의 열어보기 단계, 환불 판정이 한 배포로 함께 바뀐다. 약관 절(배포 순서 2)과 같은 배포에 넣지 않는다(4절 B).
> - 결제 확인 칸 동의 기록(payment-launch TASK-11, REQ-open-to-unlock-028): 기존 체크 시각 기록과 저장 칸, 그 값을 쓰는 코드 경로를 바꾸지 않는다. 결제 확인과 체크 시각 기록 경로는 ADR-0003 의 새 칸(`OPEN_STEP_PURCHASE_COLUMNS`)을 읽지도 쓰지도 않는다. 그래서 그 경로는 0005 이관 전 스키마에서도 같은 칸에 같은 꼴로 쓴다. 어느 문구에 동의했는지는 체크 시각이 배포 체크리스트의 "새 코드가 선 시각"(ADR-0003 2절 열어보기 단계 운영 배포 항목. 결제 화면 문구가 5의 배포에 들어 PRD 의 "새 결제 화면 문구가 운영에 선 시각" 과 같은 값)보다 앞이면 옛 문구, 같거나 뒤면 새 문구에 동의한 것으로 읽는다. 이 규칙과 그 시각(오프셋이 붙은 ISO 8601)은 배포 체크리스트에 적어 운영자가 문의 대응 때 쓴다(AC-open-to-unlock-039).
> - 문구 판을 기록에 실어 보낼 길을 만들지 않는다. `CheckoutOpenStepBlock` 은 `input type="hidden"` 과 `data-ux-key` 밖의 `data-*` 속성을 내지 않고, `consentInputProps` 로 받은 체크 칸 속성(`name`·`value` 포함)을 바꾸거나 더하지 않고 그대로 넘긴다(UX-open-to-unlock-04 1절·default, AC-open-to-unlock-040).
> - AC-open-to-unlock-040 의 시험 길: 시험 도움 함수 `payWithConsentChecked` 가 기존 결제 흐름을 결제 확인 칸을 체크한 채 결제 대행사 대역으로 돌리고 체크 시각이 남은 표·칸·값과 그 행을 돌려준다. 테스트는 같은 입력으로 이관을 모두 적용한 DB(`sqliteD1()`)와 0004 까지만 적용한 DB(`sqliteD1UpTo(4)`)에서 각각 돌려 표·칸 이름과 값이 같은지("같은 칸·같은 꼴"), 두 DB 의 칸 차이(`tableColumns`)가 `purchases` 의 `OPEN_STEP_PURCHASE_COLUMNS` 셋뿐인지("문구 판 칸이 더해지지 않는다") 본다. 두 상품 각각 돈다.

ADR-0004 3절 리스크 표 가운데 구현이 지킬 줄(원문):

> | 기존 체크 칸·결제 버튼의 속성 일부가 `consentInputProps`·`payButtonProps` 로 넘어가지 않음 | 체크 없이 결제되거나 결제 버튼이 동작하지 않는다 | 기존 결제 화면 테스트(payment-launch)를 그대로 돌려 green 인지 본다. S4b 리뷰에서 기존 속성 목록과 넘긴 목록을 견준다 |
> | 시험 진입점이 기존 화면 대신 새 컴포넌트만 감싸거나 운영 경로와 다른 컴포넌트를 렌더함 | 화면 전체 렌더 TC 가 다섯 요소 밖에 남은 문구를 놓친다 | 진입점 몸체가 운영 경로(결제 화면 route·계약 내용 화면 route)가 렌더하는 것과 같은 컴포넌트를 import 하는지 S4b 리뷰에서 본다. TASK-0a 가 그 컴포넌트 경로를 N절에 적는다 |
> | 결제 확인·체크 시각 기록 경로가 새 칸이나 `PurchaseStore` 를 거치게 바뀜 | 0004 까지의 스키마에서 그 경로가 돌지 않아 AC-open-to-unlock-040 TC 가 깨지거나, 체크 시각을 쓰는 칸·꼴이 배포 전과 달라진다 | `payWithConsentChecked` 를 두 스키마에서 돌리는 TC 가 막는다. S4b 리뷰에서 결제 확인 경로의 diff 가 문구(메시지) 밖에 없는지 본다 |

ADR-0004 N절 2026-10-14 줄(원문):

> - 2026-10-14 S3 재실행(003) 엔지니어 반복 1: 체크리스트 design-engineer-02 에 `baseline: green` 문장이 더해져 다시 돌았다. PRD·UXDR·화면 명세·questions.md 는 지난 판과 달라진 곳이 없고(마지막 `[S3]` 질문 Q-open-to-unlock-30 은 ADR-0003 에 이미 반영됐다) 결정과 6절 심볼은 바꾸지 않았다. 다만 AC-open-to-unlock-040 은 지금 동작이 그대로인지 보는 기준이라는 것을 적어 둔다. 2절대로 결제 확인·체크 시각 기록 경로는 이 에픽에서 바뀌지 않고 0005 이관은 `OPEN_STEP_PURCHASE_COLUMNS` 셋만 더한다. 그래서 `payWithConsentChecked`·`sqliteD1UpTo`·`tableColumns` 몸체와 0005 이관이 들어간 뒤에는 그 TC 가 다른 구현 task 없이 green 이고, 테스트 계획이 그 TC 에 `baseline: green` 을 다는 근거가 이 2절 문장이다. 같은 AC 의 "`CheckoutOpenStepBlock` 이 숨은 값을 내지 않는다"(2절, 6절 주석)는 새 컴포넌트를 보는 것이라 그 TC 를 따로 두면 baseline 이 아니다.

## 3. 공개 API 시그니처 원문

### 3.1 ADR-0001 6절

> 경로는 Source 저장소 상대 경로이고 TypeScript 시그니처다. Source 의 앱 코드는 `apps/web/` 아래에 있고 App Router 뿌리는 `apps/web/app/` 이다(N절, 확인된 사실). 그 밖의 디렉터리 이름(`server/`·`components/`·`messages/`·`scripts/`)은 가정이다. S4a TASK-0a 는 디렉터리만 실제 배치로 옮기고 심볼 이름·인자·반환 꼴은 유지한다.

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
  export function formatKst(date: Date): string   // 'YYYY-MM-DDTHH:mm:ss+09:00'. 초 아래는 버린다. 실행 환경 시간대와 상관없다

apps/web/server/open-step/report-content-source.ts   // import 'server-only'. 테스트의 모듈 대체 지점
  export interface ReportSection { title: string; body: string }
  export interface ReportContent { title: string; sections: ReportSection[] }
  export interface ReportContentSource { report(product: PremiumProduct, subjectId: string): Promise<ReportContent | null> }   // 기존 리포트 생성에 붙인다. 리포트가 없으면 null
  export function getReportContentSource(): ReportContentSource   // 앱 코드에서는 report-content.ts 만 import 해 부른다. 테스트는 vi.mock('…/report-content-source') 로 이 모듈을 바꿔 픽스처 리포트를 낸다

apps/web/server/open-step/match-paid-items-source.ts   // import 'server-only'. 테스트의 모듈 대체 지점
  export interface MatchCard { kind: 'strength' | 'friction'; text: string }
  export interface MatchPaidItems { score: number; cards: MatchCard[]; advice: string }   // 궁합 점수, 강점·부딪힘 카드 문장, 조언 문장
  export interface MatchPaidItemsSource { items(subjectId: string): Promise<MatchPaidItems | null> }   // 기존 궁합 계산에 붙인다. 궁합이 없으면 null
  export function getMatchPaidItemsSource(): MatchPaidItemsSource   // 앱 코드에서는 report-content.ts 만 import 해 부른다. 테스트는 vi.mock('…/match-paid-items-source') 로 픽스처를 낸다

apps/web/server/open-step/report-content.ts   // import 'server-only'
  export type { ReportSection, ReportContent, ReportContentSource } from './report-content-source'   // 다른 모듈은 이 타입을 report-content 에서 가져와도 된다
  export type { MatchCard, MatchPaidItems } from './match-paid-items-source'
  export function loadReportOutline(product: PremiumProduct, subjectId: string): Promise<{ title: string; toc: string[] }>   // report(...) 에서 제목과 섹션 title 만 남긴다. 본문은 이 함수 밖으로 나가지 않는다
  export function loadReportSectionTitles(product: PremiumProduct, subjectId: string): Promise<string[]>   // loadReportOutline(...).toc
  export function loadReportSections(product: PremiumProduct, subjectId: string): Promise<ReportSection[]>   // 부르는 곳은 report-view.ts·open-report.ts 라 테스트가 이 모듈의 export 를 감시해 호출 수를 셀 수 있다
  export function loadMatchPaidItems(subjectId: string): Promise<MatchPaidItems | null>   // 부르는 곳은 report-view.ts·open-report.ts 뿐이고 match-deep 이 opened 일 때만 부른다

apps/web/server/open-step/report-access.ts
  export interface ReportAccess { canView(product: PremiumProduct, subjectId: string, request: Request): Promise<boolean> }
  export function getReportAccess(): ReportAccess   // 기존 페이지 접근 규칙과 같은 판정. 결제한 브라우저인지 보지 않는다(REQ-open-to-unlock-021)

apps/web/server/open-step/report-view.ts
  export type ReportView =
    | { kind: 'pre_open'; product: PremiumProduct; subjectId: string; title: string; toc: string[] }   // 궁합 유료 항목 칸이 없다
    | { kind: 'opened'; product: PremiumProduct; subjectId: string; title: string; sections: ReportSection[]; paidItems: MatchPaidItems | null }   // paidItems 는 match-deep 일 때만 값, luck-deep 은 null
    | { kind: 'unchanged' }
  export interface ReportViewDeps { store: PurchaseStore }
  export function getReportView(product: PremiumProduct, subjectId: string, deps?: ReportViewDeps): Promise<ReportView>   // deps 를 빼면 getPurchaseStore(). pre_open 은 loadReportOutline 만, opened 는 loadReportSections 와(match-deep 이면) loadMatchPaidItems 를 부른다

apps/web/server/open-step/open-report.ts
  export type OpenReportErrorCode = 'invalid_input' | 'forbidden' | 'not_found' | 'not_openable' | 'store_failed'
  export type OpenReportResult = { status: 'opened'; sections: ReportSection[]; paidItems: MatchPaidItems | null } | { status: 'error'; code: OpenReportErrorCode }   // paidItems 는 match-deep 일 때만 값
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
  export type OpenStepElement = 'report_area' | 'report_title' | 'toc_heading' | 'toc' | 'toc_item' | 'pre_open_notice' | 'anyone_opens_notice' | 'open_button' | 'open_progress' | 'open_error' | 'section_title' | 'section_body' | 'match_paid_items' | 'match_score' | 'match_card' | 'match_card_label' | 'match_card_text' | 'match_advice_heading' | 'match_advice'   // match_* 는 '02' 에서만 쓴다
  export function uxKey(screen: OpenStepScreen, element: OpenStepElement): string   // 'ux.open_to_unlock.<NN>.<element>'
  export const UX_KEY_ATTR = 'data-ux-key'
  export function screenOf(product: PremiumProduct): OpenStepScreen   // luck-deep → '01', match-deep → '02'

apps/web/components/open-step/open-step-state.ts
  export type OpenStepState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'error' } | { phase: 'offline' } | { phase: 'opened'; sections: ReportSection[]; paidItems: MatchPaidItems | null }
  export type OpenStepEvent = { type: 'press' } | { type: 'succeeded'; sections: ReportSection[]; paidItems: MatchPaidItems | null } | { type: 'server_failed' } | { type: 'network_failed' }
  export function openStepReducer(state: OpenStepState, event: OpenStepEvent): OpenStepState   // loading 중 press 는 상태를 바꾸지 않는다. error·offline 에서 press 는 loading

apps/web/components/open-step/messages.ts
  export interface OpenStepMessages { tocHeading: string; notice: string; anyoneOpensNotice: string; openButton: string; opening: string; errorServer: string; errorOffline: string }
  export const OPEN_STEP_MESSAGES_KO: OpenStepMessages   // 값은 UX-open-to-unlock-01 3절 표(UXDR-0002·0003)와 글자 그대로 같다
  export function getOpenStepMessages(locale: string): OpenStepMessages   // 메시지 사전 openStep.* 를 읽는다. 없는 로캘은 ko
  export interface MatchPaidItemsLabels { score: string; strength: string; friction: string; adviceHeading: string }   // score 는 '{score}' 자리표시가 든 틀(예: '궁합 점수 {score}점'). 값은 기존 궁합 화면 문구
  export function getMatchPaidItemsLabels(locale: string): MatchPaidItemsLabels   // 기존 궁합 화면이 쓰던 사전 키를 읽는다. 키 이름은 S4a TASK-0a 가 확인한다

apps/web/components/open-step/MatchPaidItemsView.tsx   // 훅이 없는 표시 컴포넌트. 서버 페이지와 OpenStepReport 가 함께 쓴다
  export interface MatchPaidItemsViewProps { items: MatchPaidItems; labels: MatchPaidItemsLabels }
  export function MatchPaidItemsView(props: MatchPaidItemsViewProps): JSX.Element
    // Key(02): match_paid_items(컨테이너), match_score, match_card(카드마다), match_card_label, match_card_text, match_advice_heading, match_advice

apps/web/components/open-step/OpenStepReport.tsx   // 'use client'
  export interface OpenStepReportProps { product: PremiumProduct; subjectId: string; title: string; toc: readonly string[]; messages: OpenStepMessages; paidItemsLabels?: MatchPaidItemsLabels; endpoint?: string }   // endpoint 기본값 '/api/open-step/open'. paidItemsLabels 는 match-deep 일 때 페이지가 넘긴다
  export function OpenStepReport(props: OpenStepReportProps): JSX.Element
    // Key: report_area, report_title, toc_heading, toc(ol), toc_item(li, 항목마다), pre_open_notice, anyone_opens_notice(open_button 바로 앞 형제), open_button, open_progress(loading, role=status, open_button 자손), open_error(error·offline, role=alert, open_button 뒤)
    // 요청: fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ product, subjectId }) }). reject → network_failed, 2xx 밖 → server_failed
    // opened: 응답 paidItems 가 있으면 MatchPaidItemsView 를 report_area 바로 앞에, OpenedReport 를 같은 상태 갱신에서 그린다

apps/web/components/open-step/OpenedReport.tsx
  export interface OpenedReportProps { product: PremiumProduct; title: string; sections: readonly ReportSection[]; focusFirstSection?: boolean }
  export function OpenedReport(props: OpenedReportProps): JSX.Element
    // Key: report_area, report_title, section_title(섹션마다, tabindex=-1), section_body(섹션마다)

apps/web/components/open-step/ReportArea.tsx
  export interface ReportAreaProps { view: Exclude<ReportView, { kind: 'unchanged' }>; messages: OpenStepMessages; paidItemsLabels?: MatchPaidItemsLabels }
  export function ReportArea(props: ReportAreaProps): JSX.Element   // pre_open → OpenStepReport, opened → (paidItems 가 있으면 MatchPaidItemsView) + OpenedReport(focusFirstSection 없음)

// 아래 네 기본 export 의 인자 꼴은 같은 저장소 결제 복귀 route 의 params: Promise<…> 와 같은 Next.js 판을 따른다
apps/web/app/[locale]/result/[id]/page.tsx
  export default async function Page(props: { params: Promise<{ locale: string; id: string }> }): Promise<JSX.Element>
  // 리포트 자리: getReportView('luck-deep', id) 가 unchanged 면 기존 렌더, 아니면 <ReportArea view={...} messages={getOpenStepMessages(locale)} />

apps/web/app/[locale]/match/[id]/page.tsx
  export default async function Page(props: { params: Promise<{ locale: string; id: string }> }): Promise<JSX.Element>
  // getReportView('match-deep', id) 가 unchanged 면 기존 렌더(기존 궁합 유료 항목 포함), 아니면 기존 궁합 유료 항목 렌더를 빼고 그 자리 아래 <ReportArea view={...} messages={getOpenStepMessages(locale)} paidItemsLabels={getMatchPaidItemsLabels(locale)} />

apps/web/app/[locale]/result/[id]/opengraph-image.tsx
apps/web/app/[locale]/match/[id]/opengraph-image.tsx
  export default async function Image(props: { params: Promise<{ locale: string; id: string }> }): Promise<Response>   // ImageResponse. 섹션 본문은 getReportView 가 opened 일 때만 쓴다. 궁합 이미지는 pre_open 이면 궁합 유료 항목도 그리지 않는다

apps/web/messages/<locale>.json
  openStep.tocHeading, openStep.notice, openStep.anyoneOpensNotice, openStep.openButton, openStep.opening, openStep.errorServer, openStep.errorOffline   // ko 값은 UX-open-to-unlock-01 3절 표
```

### 3.2 ADR-0002 6절

> 경로 머리 `apps/web/` 는 확인된 앱 뿌리이고 그 아래 디렉터리 이름은 ADR-0001 N절과 같은 가정이다. `Clock`·`systemClock`·`parseIsoWithOffset`·`formatKst` 는 ADR-0001 6절 `apps/web/server/time.ts` 의 것을 쓴다.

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
  export function refundWindowEndsAt(paymentConfirmedAt: Date): Date   // 결제 확인 시각의 KST 날짜 + 8일 00:00:00 KST. 이 시각은 기간 밖. TZ 를 읽지 않는다
  export function refundWindowLastSecond(paymentConfirmedAt: Date): Date   // refundWindowEndsAt - 1000ms. 출력용(7일째 날 23:59:59 KST)
  export type RefundDecision =
    | { kind: 'refund'; amount: number; inquiryAt: Date }
    | { kind: 'reject'; reason: 'opened'; openedAt: Date }
    | { kind: 'reject'; reason: 'window_expired'; paymentConfirmedAt: Date; windowEndsAt: Date; windowLastSecond: Date; inquiryAt: Date }   // windowEndsAt 은 refundWindowEndsAt, windowLastSecond 는 refundWindowLastSecond 의 값
  export class RefundInputError extends Error { code: 'not_confirmed' | 'already_refunded' | 'inquiry_before_confirmation' | 'inquiry_in_future' | 'inquiry_without_offset' | 'not_found' }
  export function decideRefund(purchase: PurchaseRecord, inquiryAt: Date): RefundDecision   // 쓰기 없음. inquiryAt < refundWindowEndsAt 이면 refund. not_confirmed·already_refunded·inquiry_before_confirmation 은 throw

apps/web/server/refund/run-refund.ts
  export type RefundRunResult =   // ranAt 은 runRefund 가 시작할 때 읽은 deps.clock.now(). 판정에 쓰지 않고 출력 첫 줄에만 쓴다
    | { outcome: 'refunded'; purchaseId: string; ranAt: Date; amount: number; refundedAt: Date; inquiryAt: Date }
    | { outcome: 'rejected'; purchaseId: string; ranAt: Date; decision: Extract<RefundDecision, { kind: 'reject' }> }
    | { outcome: 'error'; purchaseId: string; ranAt: Date; code: RefundInputError['code'] | 'cancel_failed' | 'record_failed' | 'claim_in_progress'; message: string }
  export interface RefundDeps { store: PurchaseStore; canceller: PaymentCanceller; clock: Clock }
  export function runRefund(args: { purchaseId: string; inquiryAt: Date }, deps: RefundDeps): Promise<RefundRunResult>
  export function parseInquiryAt(raw: string): Date   // parseIsoWithOffset 을 부르고 IsoOffsetError 를 RefundInputError('inquiry_without_offset') 로 바꾼다
  export function formatRefundOutcome(result: RefundRunResult): string[]   // 첫 줄 '실행 시각: ' + formatKst(ranAt), 이어 2절 출력 줄, 끝 JSON 한 줄(ranAt 포함). 시각은 formatKst. 기간 거절의 둘째 시각 줄은 '환불 기간 마지막 시각: ' + formatKst(windowLastSecond)
  export function exitCodeOf(result: RefundRunResult): 0 | 1 | 2
  export { formatKst } from '../time'   // 테스트가 이 모듈에서도 부를 수 있게 다시 내보낸다

<payment-launch TASK-4 의 환불 스크립트 진입점>
  CLI 인자: --purchase <id> --inquiry-at <ISO 8601 + 오프셋>   // 기존 인자는 유지하고 --inquiry-at 을 필수로 더한다
  // 본문은 runRefund(..., { store: getPurchaseStore(), canceller: getPaymentCanceller(), clock: systemClock }) → formatRefundOutcome 출력 → process.exit(exitCodeOf(...))
```

### 3.3 ADR-0003 6절

> 경로 머리 `apps/web/` 는 확인된 앱 뿌리이고 그 아래 디렉터리 이름(`server/`·`components/`·`scripts/`)은 ADR-0001 N절과 같은 가정이다. 세 운영 스크립트의 시각 인자는 ADR-0001 6절 `parseIsoWithOffset` 으로 읽고 출력 시각은 `formatKst` 로 쓴다.

```text
apps/web/server/purchases/purchase-store.ts   // ADR-0001 의 PurchaseStore 에 더한다. D1 SQL 은 ADR-0001 의 createD1PurchaseStore 가, 로컬 파일 판정은 createFilePurchaseStore 가 낸다
  export const OPEN_STEP_PURCHASE_COLUMNS: readonly ['opened_at', 'refund_claimed_at', 'refund_inquiry_at']   // 0005 이관이 purchases 에 더하는 칸 전부. 이 밖의 칸(문구 판 칸 포함)을 더하지 않는다(AC-open-to-unlock-040)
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
  CLI 인자: --deployed-at <ISO 8601 + 오프셋>   // 출력: 실행 시각(systemClock.now() 를 formatKst), 넣은 배포 시각(formatKst), 바꾼 행 수. 실행 시각은 체크리스트의 채우기 실행 시각이다(AC-open-to-unlock-038). 종료 코드 0 성공, 1 실패(인자 꼴 오류 포함)

apps/web/scripts/ops/unopened-rate.ts
  CLI 인자: --deployed-at <ISO 8601 + 오프셋> --measured-at <ISO 8601 + 오프셋>   // 둘 다 필수. 출력: formatUnopenedRate. 종료 코드 0 성공, 1 실패

apps/web/scripts/ops/refunded-after-open.ts
  CLI 인자: --deployed-at <ISO 8601 + 오프셋>   // 필수. 출력: formatRefundAfterOpen. 종료 코드 0 성공, 1 실패

// 기본 export 의 인자 꼴은 ADR-0001 6절 결과·궁합 페이지와 같은 Next.js 판을 따른다
apps/web/app/[locale]/legal/[slug]/page.tsx
  export default async function Page(props: { params: Promise<{ locale: string; slug: string }> }): Promise<JSX.Element>
  // 아래 바꾸기와 Key 는 기존 라우트가 locale 로 고른 약관 판이 OPEN_STEP_LEGAL_EDITION('KR.ko')일 때만 한다. 다른 나라 약관 판이면 그 판 본문을 지금 그대로 렌더한다(2절, Q-open-to-unlock-34)
  // slug 가 REFUND_POLICY_SLUG 면 기존 환불 정책 본문을 렌더하되 「리포트가 열리는 때」·「청약철회가 제한되는 경우」 의 문장 자리에 <OpenStepClauseSentence element="refund_clause_open_timing" | "refund_clause_withdrawal_limit" messages={getOpenStepLegalClauseMessages(locale)} /> 를 두고, 기존 환불 조항 뒤에 <OpenStepTermsSection messages={getOpenStepTermsMessages(locale)} /> 을 둔다
  // refund_clause_withdrawal_limit 자리는 기존 문장 뒤의 "(전자상거래법 제17조 제2항 제5호)." 까지 갈고 그 뒤에 괄호·마침표를 붙이지 않는다(2절, Q-open-to-unlock-33)
  // slug 가 TERMS_SLUG 면 기존 이용약관 본문을 렌더하되 「유료 콘텐츠」 의 두 문장 자리에 <OpenStepClauseSentence element="terms_clause_content_kind" | "terms_clause_withdrawal_limit" … /> 를 둔다. 새 절은 두지 않는다
  // 두 slug 모두 지금 판 본문의 "168시간" 구절은 refundWindowPhrase 값으로 간다. 다른 slug 는 바꾸지 않는다. 2절 배포 순서 2 의 배포에 든다
  // 두 slug 모두 페이지 아래 기존 「이전 판」 접힘은 지난 판 글까지 그대로 두고 컨테이너에 data-ux-key="ux.open_to_unlock.03.previous_versions", 접힘 제목에 data-ux-key="ux.open_to_unlock.03.previous_versions_label" 만 더한다(접힘을 그리는 기존 파일이 이 파일 밖이면 그 파일에서)

apps/web/components/open-step/refund-policy-page.tsx   // page.tsx 는 Next.js 가 정한 export 만 둘 수 있어 상수와 시험 진입점을 이 파일에 둔다
  export const REFUND_POLICY_SLUG: string   // 환불 정책 페이지(UX-open-to-unlock-03 default)의 기존 slug 값. 값은 TASK-0a 가 Source 의 기존 legal 라우트에서 옮긴다(N절). 테스트는 값을 적지 않고 이 상수를 쓴다
  export const TERMS_SLUG: string   // 이용약관 페이지(UX-open-to-unlock-03 terms)의 기존 slug 값. 옮기는 규칙은 REFUND_POLICY_SLUG 와 같다
  export function refundPolicyPageElement(locale: string): Promise<JSX.Element>
    // Page({ params: Promise.resolve({ locale, slug: REFUND_POLICY_SLUG }) }) 를 await 한 페이지 전체(고친 기존 조항 포함 기존 조항 + OpenStepTermsSection)를 그 페이지가 기대는 i18n 제공자와 함께 감싼 요소. 감싸는 규칙은 ADR-0004 6절 checkoutScreenElement 와 같다
    // 결과를 @testing-library/react render 나 react-dom/server renderToStaticMarkup 에 그대로 넘긴다. AC-open-to-unlock-020 의 세 문장 있음과 "168시간" 환불 기간 문장 없음, AC-open-to-unlock-041 의 다섯 문장 없음은 렌더 결과에 currentVersionBodyText 를 씌운 지금 판 본문 글(기존 조항 포함, 「이전 판」 접힘 제외)로 본다(Q-open-to-unlock-31)
  export function termsPageElement(locale: string): Promise<JSX.Element>
    // slug 가 TERMS_SLUG 인 것만 다르고 refundPolicyPageElement 와 같다. AC-open-to-unlock-041 의 다섯 문장 없음과 "168시간" 환불 기간 문장 없음은 currentVersionBodyText 의 지금 판 본문 글로 본다
  export const PREVIOUS_VERSIONS_UX_KEY = 'ux.open_to_unlock.03.previous_versions'   // 「이전 판」 접힘 컨테이너의 data-ux-key 값
  export function currentVersionBodyText(root: ParentNode): string
    // 시험 도우미. root 를 깊은 복제한 뒤 [data-ux-key="ux.open_to_unlock.03.previous_versions"] 요소와 그 안을 모두 떼고 남은 textContent 를 낸다. root 는 render 의 container 나 renderToStaticMarkup 결과를 담은 요소다. 그 요소가 없으면(접힘이 없는 판) root 의 textContent 전체를 낸다. root 를 바꾸지 않는다

apps/web/components/open-step/legal-clause-messages.ts
  export interface OpenStepLegalClauseMessages { refundClauseOpenTiming: string; refundClauseWithdrawalLimit: string; termsClauseContentKind: string; termsClauseWithdrawalLimit: string; refundWindowPhrase: string }
  export const OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO: OpenStepLegalClauseMessages   // 값은 UX-open-to-unlock-03 3절 표(UXDR-0004)의 고친 문장 넷과 "168시간" 표현 자리 구절과 글자 그대로 같다. refundClauseWithdrawalLimit 은 법 조항 괄호를 마침표 앞에 담아 "…제한됩니다(전자상거래법 제17조 제2항 제5호)." 로 끝난다(Q-open-to-unlock-33)
  export const OPEN_STEP_LEGAL_EDITION = 'KR.ko'   // 새 절·고친 문장을 두는 유일한 약관 판. 그 문구는 apps/web/i18n/legal/KR.ko.json 이 아니라 옆 별도 파일 둘에 둔다(Q-open-to-unlock-36). 다른 판은 이 에픽에서 바꾸지 않는다(Q-open-to-unlock-34)
  export function getOpenStepLegalClauseMessages(locale: string): OpenStepLegalClauseMessages   // apps/web/i18n/legal/open-step-legal.json 을 읽는다. locale 과 상관없이 KR.ko 판 값을 낸다. Page 는 KR.ko 판을 고른 요청에서만 부른다
  export const OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO: readonly string[]   // AC-open-to-unlock-041 의 다섯 문장. ['리포트는 결제가 끝나는 즉시 열립니다', '결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다', '결제가 끝나면 단순 변심에 의한 청약철회가 제한됩니다', '리포트는 결제가 끝나는 즉시 화면에 열리는 디지털 콘텐츠입니다', '리포트는 결제와 동시에 제공이 시작되므로 단순 변심에 의한 청약철회가 제한됩니다'] 이 순서. 끝 마침표는 없다(부분 문자열로 찾는다)

apps/web/components/open-step/OpenStepClauseSentence.tsx   // 훅이 없는 표시 컴포넌트
  export type OpenStepLegalClauseElement = 'refund_clause_open_timing' | 'refund_clause_withdrawal_limit' | 'terms_clause_content_kind' | 'terms_clause_withdrawal_limit'
  export interface OpenStepClauseSentenceProps { element: OpenStepLegalClauseElement; messages: OpenStepLegalClauseMessages; as?: 'span' | 'p' }   // 기본 span. 기존 조항이 문장마다 문단이면 p
  export function OpenStepClauseSentence(props: OpenStepClauseSentenceProps): JSX.Element
    // Key(data-ux-key): ux.open_to_unlock.03.<element>. 글은 element 에 맞는 messages 칸(refund_clause_open_timing → refundClauseOpenTiming 처럼 같은 이름의 camelCase) 하나뿐이다

apps/web/components/open-step/terms-messages.ts
  export interface OpenStepTermsMessages { heading: string; clauseOpenStart: string; clauseRefundWindow: string; clauseTocPreview: string }
  export const OPEN_STEP_TERMS_MESSAGES_KO: OpenStepTermsMessages   // 값은 UXDR-0002 2절 약관 절 제목·문장 1·2·3 과 글자 그대로 같다
  export function getOpenStepTermsMessages(locale: string): OpenStepTermsMessages   // apps/web/i18n/legal/open-step-terms.json 을 읽는다. locale 과 상관없이 KR.ko 판 값을 낸다(없는 로캘도 같은 값). Page 는 KR.ko 판을 고른 요청에서만 부른다

apps/web/components/open-step/OpenStepTermsSection.tsx
  export interface OpenStepTermsSectionProps { messages: OpenStepTermsMessages }
  export function OpenStepTermsSection(props: OpenStepTermsSectionProps): JSX.Element
    // Key(data-ux-key): ux.open_to_unlock.03.open_terms(section), .open_terms_heading(h2), .clause_open_start(p), .clause_refund_window(p), .clause_toc_preview(p)

// 한국 약관 판(KR.ko)의 열어보기 약관 문구. KR.ko.json 옆 별도 파일 둘이고 이 에픽만 쓴다(Q-open-to-unlock-36). 맨 위는 아래 키를 칸으로 가진 객체 하나이고 값은 모두 문자열이다
// apps/web/i18n/legal/KR.ko.json(한국 약관 판 본문, 문서 셋의 배열)은 이 에픽에서 고치지 않는다. 다른 나라 약관 판 파일(apps/web/i18n/legal/<국가>.<언어>.json, KR.ko 밖)과 메시지 사전 apps/web/messages/<locale>.json 에도 아래 키를 두지 않는다
apps/web/i18n/legal/open-step-terms.json
  heading, clauseOpenStart, clauseRefundWindow, clauseTocPreview   // OpenStepTermsMessages 와 같은 키. 값은 UX-open-to-unlock-03 3절 표(UXDR-0002)
apps/web/i18n/legal/open-step-legal.json
  refundClauseOpenTiming, refundClauseWithdrawalLimit, termsClauseContentKind, termsClauseWithdrawalLimit, refundWindowPhrase   // OpenStepLegalClauseMessages 와 같은 키. 값은 UX-open-to-unlock-03 3절 표(UXDR-0004)

.planning/epics/open-to-unlock/deploy-checklist.md   // Source 저장소. 경로는 가정(2절 배포 체크리스트)
  항목: 지침 대조 완료 | 대조 미충족 요건의 보강안 준비 | 개정 약관 운영 배포 | 열어보기 단계 운영 배포 | 약관 배포 뒤 열어보기 배포 전 환불 문의
  칸: 상태(확인됨 | 해당 없음 | 미확인), 확인 시각(ISO 8601 + 오프셋), 근거
  개정 약관 운영 배포 항목의 근거 칸: 2의 배포와 AC-open-to-unlock-020·041 확인(「이전 판」 접힘을 뺀 지금 판 본문), 뿌리 R(배포 직전 운영 커밋) sha, 가져올 곳 E(원격 epic root 끝) sha, 배포 커밋 P2 sha, 가져온 파일 목록, P2 로컬 게이트 결과, 배포 전 확인 셋(운영 커밋이 R 그대로 | `git merge-base --is-ancestor R P2` 종료 코드 0 | `git diff --name-only R P2` 가 약관 파일만(KR.ko.json·다른 나라 약관 판 파일·메시지 사전 없음))의 결과
  대조 미충족 요건의 보강안 준비 항목의 근거 칸: 이 에픽 보강이면 5 에 낼 빌드의 커밋과 REQ-open-to-unlock-003·022·024·025·026 AC 의 TC 결과, CR·새 에픽 보강이면 그 머지 위치
  열어보기 단계 운영 배포 항목의 근거 칸: 배포 시각 D, 5의 배포 커밋 H sha 와 H 확인 결과(`git merge-base --is-ancestor R H` 종료 코드 0 | 별도 파일 둘을 포함한 약관 파일 `git diff --quiet P2 H -- <약관 파일>` 종료 코드 0 | 5 직전 운영 커밋이 P2), backfill 실행 시각과 바꾼 행 수, 새 코드가 선 시각(= 새 결제 화면 문구가 운영에 선 시각, ISO 8601 + 오프셋), 그 사이 채워지지 않은 행 수, 동의 문구 판 규칙 한 줄("결제 확인 칸 체크 시각이 새 결제 화면 문구가 운영에 선 시각보다 앞이면 옛 문구, 같거나 뒤면 새 문구에 동의한 것으로 읽는다"), 새 코드가 선 시각 뒤 30분 안의 결제 확인 칸 체크 건수
  약관 배포 뒤 열어보기 배포 전 환불 문의 항목의 근거 칸: 처리 규칙 한 줄("약관 운영 배포 뒤 열어보기 단계 운영 배포 전에 접수된 환불 문의는 열람 시각 채우기를 마친 뒤 새 환불 스크립트로 판정한다"), 그 사이 접수된 문의 건수, 문의마다 한 줄(구매 id | 문의 접수 시각 | 새 환불 스크립트 실행 시각 | 결과(환불 | 거절: 열람함 | 거절: 기간 지남 | 오류 | 미처리)). 실행 시각은 backfill 실행 시각보다 뒤
```

ADR-0003 7절(CI 체크)의 원문 사본은 `context/TASK-0c.md` 1절이다. 2026-10-12 판에 P2 줄 하나가 더해졌고 2026-10-21 판은 그 단락을 경로 가져오기(Q-open-to-unlock-32)와 P2 로컬 게이트로 고쳤다(2.3 끝에 옮김).

### 3.4 ADR-0004 6절

> 경로 머리 `apps/web/` 는 확인된 앱 뿌리이고 그 아래 디렉터리 이름은 ADR-0001 N절과 같은 가정이다.

```text
apps/web/components/open-step/checkout-messages.ts
  export interface OpenStepCheckoutMessages { deliveryMethod: string; withdrawalNotice: string; anyoneOpensNotice: string; consentLabel: string; payButton: string }
  export const OPEN_STEP_CHECKOUT_MESSAGES_KO: OpenStepCheckoutMessages   // 값은 UX-open-to-unlock-04 3절 표(UXDR-0003)와 글자 그대로 같다
  export function getOpenStepCheckoutMessages(locale: string): OpenStepCheckoutMessages   // 메시지 사전 openStepCheckout.* 를 읽는다. 없는 로캘은 ko
  export interface OpenStepContractMessages { deliveryMethodLabel: string; deliveryMethod: string }
  export const OPEN_STEP_CONTRACT_MESSAGES_KO: OpenStepContractMessages   // 값은 UX-open-to-unlock-05 3절 표와 글자 그대로 같다
  export function getOpenStepContractMessages(locale: string): OpenStepContractMessages   // 메시지 사전 openStepContract.* 를 읽는다. 없는 로캘은 ko
  export const OPEN_STEP_RETIRED_PHRASES_KO: readonly string[]   // ['결제하면 바로 이 화면에서 볼 수 있습니다', '결제하고 열어보기', '결제해 리포트가 열린 뒤에는'] 이 순서

apps/web/components/open-step/CheckoutOpenStepBlock.tsx   // 훅이 없는 표시 컴포넌트. 클라이언트 결제 폼 안에서도 쓴다
  // input type="hidden" 과 data-ux-key 밖의 data-* 속성을 내지 않는다. consentInputProps 는 바꾸거나 더하지 않고 그대로 consent_checkbox 에 넘긴다(AC-open-to-unlock-040)
  export interface CheckoutOpenStepBlockProps { messages: OpenStepCheckoutMessages; consentInputProps?: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'>; payButtonProps?: Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> }   // 두 props 는 기존 체크 칸·결제 버튼 속성을 그대로 넘긴다. 결제 버튼 type 기본값 'submit'
  export function CheckoutOpenStepBlock(props: CheckoutOpenStepBlockProps): JSX.Element
    // 문서 순서와 Key(data-ux-key, 04): delivery_method(p) → withdrawal_notice(div, 안내 띠) → anyone_opens_notice(div, 안내 띠) → consent_label(label, 안에 consent_checkbox(input type=checkbox) 와 문구) → pay_button(button)

apps/web/components/open-step/ContractDeliveryMethod.tsx   // 훅이 없는 표시 컴포넌트
  export interface ContractDeliveryMethodProps { messages: OpenStepContractMessages; labelAs?: 'dt' | 'th' | 'span'; valueAs?: 'dd' | 'td' | 'p' }   // 기본 dt·dd. 기존 칸 마크업에 맞춰 고른다
  export function ContractDeliveryMethod(props: ContractDeliveryMethodProps): JSX.Element
    // Fragment 두 요소. Key(05): delivery_method_label(labelAs), delivery_method(valueAs)

apps/web/components/open-step/__tests__/premium-screens.tsx   // 시험 진입점. 테스트 파일 꼴(*.test.tsx)이 아니라 테스트가 import 하는 도움 모듈이다(apps/web/lib/__tests__/sqliteD1.ts 와 같은 자리 규칙)
  import type { PremiumProduct } from '../../../server/purchases/purchase-store'
  export type CheckoutScreenPhase = 'idle' | 'pending' | 'failed'   // 결제 시작 전, 기존 결제 진행 대기 표시, 기존 결제 실패 표시
  export interface CheckoutScreenInput { product: PremiumProduct; subjectId: string; locale: string; phase?: CheckoutScreenPhase }   // phase 기본 'idle'
  export function checkoutScreenElement(input: CheckoutScreenInput): Promise<JSX.Element>
    // 운영 결제 화면 route 가 렌더하는 기존 결제 화면 컴포넌트를 그대로 렌더한 요소. 그 화면이 기대는 i18n 제공자와 픽스처 상품 정보(이름·가격)를 함께 감싼다. 서버 컴포넌트면 await 한 결과를 돌려준다
    // 결과를 @testing-library/react render 나 react-dom/server renderToStaticMarkup 에 그대로 넘긴다. 결제 대행사 호출과 서버 액션은 부르지 않는다(렌더만 한다)
    // phase 가 'pending'·'failed' 면 기존 대기·실패 표시가 보이는 상태로 렌더한다. 기존 컴포넌트가 그 상태를 밖에서 받을 수 없으면 TASK-0a 가 시험용 초기 상태 prop 을 더한다
  export interface ContractScreenInput { product: PremiumProduct; subjectId: string; locale: string }
  export function contractScreenElement(input: ContractScreenInput): Promise<JSX.Element>
    // 운영 계약 내용 화면 route 가 렌더하는 기존 계약 내용 화면 컴포넌트를 그대로 렌더한 요소. 감싸는 규칙은 checkoutScreenElement 와 같다

apps/web/lib/__tests__/sqliteD1.ts   // 기존 시험 대역에 export 둘을 더한다. 기존 sqliteD1(): D1Database 는 그대로
  export function sqliteD1UpTo(lastMigration: number): D1Database   // apps/web/migrations 가운데 파일 이름 앞 번호가 lastMigration 이하인 것만 번호 순으로 적용한 메모리 SQLite. sqliteD1UpTo(4) 가 열어보기 단계 배포 전 스키마다
  export function tableColumns(db: D1Database): Promise<Record<string, string[]>>   // sqlite_master 의 표마다 pragma table_info 칸 이름(정의 순서). sqlite_ 로 시작하는 내부 표와 이관 기록 표는 뺀다

apps/web/server/purchases/__tests__/consent-record.ts   // 시험 도움 모듈(테스트 파일 꼴이 아니다)
  import type { PremiumProduct } from '../purchase-store'
  export interface ConsentRecordProbe { table: string; column: string; value: unknown; row: Record<string, unknown> }   // 체크 시각이 남은 표·칸 이름, 그 칸의 값(저장된 그대로), 그 행 전체
  export function payWithConsentChecked(db: D1Database, input: { product: PremiumProduct; subjectId: string; checkedAt: Date }): Promise<ConsentRecordProbe>
    // 운영 결제 흐름의 결제 확인 칸 체크 시각 기록 경로(payment-launch TASK-11)를 체크한 상태로, 결제 대행사 대역과 checkedAt 에 고정한 시계로 돌린다. 결제 확인까지 마친 뒤 체크 시각이 남은 행을 읽어 돌려준다
    // db 는 sqliteD1() 이나 sqliteD1UpTo(4). 두 스키마에서 같은 입력이면 table·column·value 가 같아야 한다. 몸체는 S4a TASK-0a 가 기존 흐름에 묶고 그 경로를 N절에 적는다

// 기존 화면에 붙이는 자리(시그니처 밖). 두 진입점 몸체가 import 하는 기존 컴포넌트가 이것이고 TASK-0a 가 경로를 N절에 적는다
//   기존 결제 화면 컴포넌트(luck-deep·match-deep 공용, payment-launch): 상품 제공 방법·청약철회 안내·결제 확인 칸·결제 버튼 자리를 <CheckoutOpenStepBlock messages={getOpenStepCheckoutMessages(locale)} consentInputProps={기존 체크 칸 속성} payButtonProps={기존 결제 버튼 속성} /> 하나로 바꾼다. 위쪽 기존 상품 정보·가격 영역과 대기·실패 표시는 그대로
//   기존 계약 내용 화면 컴포넌트(luck-deep·match-deep 공용): 기존 제공 방법 칸을 <ContractDeliveryMethod messages={getOpenStepContractMessages(locale)} labelAs=… valueAs=… /> 로 바꾼다. 다른 칸은 그대로

apps/web/messages/<locale>.json
  openStepCheckout.deliveryMethod, openStepCheckout.withdrawalNotice, openStepCheckout.anyoneOpensNotice, openStepCheckout.consentLabel, openStepCheckout.payButton   // ko 값은 UX-open-to-unlock-04 3절 표
  openStepContract.deliveryMethodLabel, openStepContract.deliveryMethod   // ko 값은 UX-open-to-unlock-05 3절 표
```

## 4. S4a 계획 세션이 Source 에서 확인한 실제 배치

2026-10-10 main(f32c462)·2026-10-12 main(ef654d7) 에서 읽은 것에 2026-10-13 작업 디렉터리(main `67387cd` 위, 이 에픽 첫 판 TASK-0a~8 머지 뒤)에서 다시 확인한 것을 더했다. ADR 의 가정과 다른 곳은 TASK-0a 가 정리하고, 심볼 이름·인자·반환 꼴을 그대로 둘 수 없으면 멈추고 상류로 돌린다(ADR-0001 N절).

### 4.1 첫 판(2026-10-12)에서 정한 대응. 머지된 코드가 이 대응을 따른다

| ADR 가정 | Source 실제 | 정한 값 |
|---|---|---|
| 새 모듈 디렉터리 `apps/web/server/`·`apps/web/components/open-step/` | 첫 판 TASK-0a 가 ADR 경로 그대로 만들었다 | 새 심볼도 ADR 경로 그대로 둔다 |
| 구매 기록 칸 | D1(SQLite). `apps/web/lib/db/types.ts` 의 `Store`, 구현 `lib/db/d1.ts`·`lib/db/file.ts`. `purchases` 칸은 `id`·`product_id`·`target_id`·`transaction_id`·`settled`·`paid_at`·`amount`·`payment_id`·`refunded_at`·`consented_at`(0001~0004)과 0005 의 `opened_at`·`refund_claimed_at`·`refund_inquiry_at` | `product` ← `product_id`, `subjectId` ← `target_id`, `paymentKey` ← `payment_id`, `paymentConfirmedAt` ← `settled = 1` 인 행의 `paid_at`. 대응은 `apps/web/server/purchases/purchase-store.ts` 머리 주석에 있다 |
| 기존 `paid_at` 의 꼴 | `new Date().toISOString()`(UTC `Z`) | 새 칸도 같은 꼴, SQL 비교는 `julianday(...)` |
| 메시지 사전 `apps/web/messages/<locale>.json` | UI 문구 `apps/web/i18n/<locale>/ui.json`, 약관 `apps/web/i18n/legal/<국가>.<언어>.json`, 열어보기 문구 `apps/web/i18n/open-step.json`, 약관 절 문구 `apps/web/i18n/legal/open-step-terms.json`(첫 판 TASK-3·7) | 새 사전 키(`openStep.anyoneOpensNotice`·`openStepLegal.*`·`openStepCheckout.*`·`openStepContract.*`)도 같은 갈래의 파일에 둔다. 정확한 자리는 TASK-0a 가 정해 PR 대응표에 적는다 |
| 환불 스크립트 진입점(ADR-0002 6절 자리표시) | `scripts/ops/refund.mjs`. 판정·출력은 `scripts/ops/refund-decision.mjs`·`refund-output.mjs`·`refund-run.mjs`·`refund-rules.mjs` 가 TS 판(`apps/web/server/refund/*`)과 같은 규칙을 JS 로 다시 갖고 있고, `refund-decision.test.mjs`·`refund-output.test.mjs` 가 두 판이 같은 값을 내는지 견준다 | 판정·출력 규칙을 바꿀 때는 TS 판과 `.mjs` 판을 함께 바꾸고 대조 테스트를 같이 고친다(TASK-5) |
| 운영 스크립트 `apps/web/scripts/ops/*.ts` | 첫 판 TASK-6 이 만들었고 Node 22 타입 제거 실행으로 돈다(`deploy-checklist.md` (4)) | 그대로 |
| 결과·궁합 페이지·opengraph | 첫 판 TASK-4 가 `getReportView` 로 바꿨다(`apps/web/server/open-step/legacy-body-gate.ts` 포함). 궁합 opengraph 이미지는 `getReportView` 결과로 열렸을 때만 `profile.score` 를 그리고 아니면 `"??"` 를 그린다 | ADR-0001 N절의 "궁합 opengraph 이미지가 궁합 점수를 담는지" 는 담는다(연 뒤에만). `pre_open` 에서 점수를 그리지 않는지 TASK-4 가 확인한다 |
| 접근 규칙 | `isOwner`(`apps/web/lib/ownership`)는 지우기 버튼·결제자 이름에만 쓰이고 본문 표시를 가르지 않는다. `apps/web/server/**` 에 `isOwner`·`cookies()` 호출이 없다 | 링크를 가진 누구나 본다(REQ-open-to-unlock-021). 아래 4.2 의 결제한 브라우저 판정 검색 결과와 같이 읽는다 |
| `unlockReport` 의 `FormData` 필드 | `locale`·`productId`·`targetId`·`consent` | 그대로 |
| `confirmPayment` 의 결제 확인 모듈 | `@/lib/purchase` 의 `paymentAdapter().confirm(...)`, 대상 확인은 `@/lib/payment/confirm` 의 `targetExists` | 그대로 |
| 배포 체크리스트 경로 | 첫 판 TASK-8 이 `.planning/epics/open-to-unlock/deploy-checklist.md` 와 `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` 를 만들었다 | 그대로. 이번 판 TASK-8 이 새 항목을 더한다 |

### 4.2 이번 판(2026-10-13)에서 새로 확인한 것. TASK-0a 가 다시 확인해 PR 대응표에 적는다

| ADR 가 TASK-0a 에 맡긴 것 | Source 실제 | 계획의 권고 |
|---|---|---|
| 기존 결제 화면 컴포넌트(ADR-0004 N절) | 별도 route 가 없다. 결과·궁합 페이지가 `apps/web/components/Paywall.tsx` 를 그리고 그 안에서 `apps/web/components/premium/CheckoutForm.tsx`(`"use client"`, `useActionState`)가 상품 제공 방법·청약철회 안내·결제 확인 칸·결제 버튼을 그린다. 상품 제공 방법은 `{product.delivery} {t.withdrawalNote}` 한 문단(189행)이고 `product.delivery` 는 `packages/narrate/src/locales/<locale>/products.json` 의 `delivery`, 청약철회 안내·결제 확인 칸·결제 버튼 문구는 `apps/web/i18n/<locale>/ui.json` 의 `paywall.withdrawalNote`·`paywall.consent`·`paywall.payAndOpen` 이다. 결제 버튼은 `pending ? t.pending : windowOpen ? t.paying : live ? t.payAndOpen : product.unlockLabel` 로 이름을 바꾼다 | `checkoutScreenElement` 몸체는 `Paywall`(또는 `CheckoutForm`)을 운영 페이지와 같은 props 로 그린다. 대기·실패 표시는 `useActionState` 의 `pending` 과 `?pay=failed`(`useSearchParams`) 로 고르므로, 밖에서 고를 길이 없으면 ADR-0004 6절대로 시험용 초기 상태 prop 을 더한다(보이는 표시는 바꾸지 않는다) |
| 지목된 문구 셋의 위치(ADR-0004 2절 검색) | `결제하면 바로 이 화면에서 볼 수 있습니다` 는 `packages/narrate/src/locales/ko/products.json` 의 두 상품 `delivery`(20·39행), `결제하고 열어보기` 는 `ui.json` `paywall.payAndOpen`(253행), `결제해 리포트가 열린 뒤에는` 은 `ui.json` `paywall.withdrawalNote`(254행)에 있다. 셋 다 다섯 요소(상품 제공 방법·청약철회 안내·결제 버튼) 자리다. 대기 표시 문구 `paywall.pending`("여는 중")·`paywall.paying`, 실패 표시 문구 `paywall.payFailedNote` 에는 셋이 없다 | 다섯 요소 밖에서 나오지 않아 PO 질문으로 돌릴 것이 없다. `product.delivery`·`product.unlockLabel`("리포트 열어보기"·"궁합 열어보기")을 다른 화면이 쓰는지 TASK-0a 가 확인해 적는다. 결제 버튼 이름은 `CheckoutOpenStepBlock` 의 `payButton`("결제하기")이 맡는다 |
| 기존 계약 내용 화면 컴포넌트와 칸 마크업 | 별도 route 가 없다. `apps/web/components/premium/PurchaseReceipt.tsx`(`"use client"`)를 결과·궁합 페이지와 `apps/web/components/PremiumReports.tsx` 가 그린다. 칸은 `dl` 안에 칸마다 `div` 로 감싼 `dt`·`dd` 이고 칸 줄은 서버가 만든 `ReceiptField[]`(`apps/web/lib/receipt.ts`)다. 칸 이름은 `ui.json` `receipt.delivery`("제공 방법"), 값은 `receipt.deliveryValue`("결제가 끝나면 바로 이 화면에 열려요. …") | `labelAs="dt"`·`valueAs="dd"`. 칸 이름 `제공 방법` 이 UXDR-0003 가정과 같다. `contractScreenElement` 몸체는 `PurchaseReceipt` 를 운영 페이지와 같은 `fields`·`t` 로 그린다 |
| 결제 확인 칸 체크 시각 기록 경로(`payWithConsentChecked` 몸체) | `purchases.consented_at`(이관 `0004_purchase_consent.sql`). 쓰는 곳은 `apps/web/lib/payment/consent.ts` 와 `apps/web/lib/unlock.ts`·`apps/web/lib/payment/confirm.ts`·`settle.ts`, 저장은 `lib/db/d1.ts`·`file.ts` | `payWithConsentChecked` 는 이 경로를 결제 대행사 대역으로 돌리고 `{ table: 'purchases', column: 'consented_at', … }` 를 돌려준다. TASK-0a 가 실제 경로를 PR 대응표에 적는다 |
| 약관 slug(`REFUND_POLICY_SLUG`·`TERMS_SLUG`) | `apps/web/i18n/legal/KR.ko.json` 의 `slug` 값 `refund`(취소·환불 정책)·`terms`(이용약관) | 두 상수에 이 값을 옮긴다 |
| 약관 본문이 있는 곳과 다섯 문장의 위치(ADR-0003 2절 검색) | `apps/web/i18n/legal/KR.ko.json`. 이용약관 「유료 콘텐츠」 문단 둘(35·38행), 환불 정책 「리포트가 열리는 때」(601행)·「청약철회가 제한되는 경우」(607행). 같은 다섯 문장이 `previous`(바뀌기 전 판, 136·137·660·666행)에도 있고 legal 페이지가 `PreviousVersions` 로 같은 페이지에 그린다(`page.tsx` 90행) | 2026-10-21 닫힘: Q-open-to-unlock-31 답(지난 판 그대로)으로 `previous` 는 고치지 않고 판정은 지금 판 본문으로 한다. 4.3 의 접힘 Key 행 |
| "168시간" 이 든 기존 약관 문장(UXDR-0004 N절) | `KR.ko.json` 에는 "168시간" 이 없다. 첫 판 TASK-7 의 새 절 문장 2(`apps/web/i18n/legal/open-step-terms.json` `clauseRefundWindow`)에만 있다 | `refundWindowPhrase` 로 갈 기존 문장이 없다. 새 절 문장 2 는 UXDR-0002 새 문구로 바뀐다(TASK-7) |
| 기존 조항 안 다른 문장이 AC-open-to-unlock-041 판정(LEGAL_TIMING_PATTERNS)에 걸리는지 | 환불 정책 「청약철회가 제한되는 경우」 둘째 문장 "결제 화면에서 결제 전에 청약철회가 제한된다는 사실을 알리고 …"(608행)와 조항 제목 「청약철회 제한과 관계없이 환불받는 경우」(612행)가 `/청약철회[^.]*제한/` 에 맞고 "열어보기" 를 담지 않는다 | 2026-10-21 닫힘: 테스트 계획 N절 23 이 패턴을 "단순 변심" 이 든 꼴과 `TIME_MARKER_PATTERNS` 로 좁혀 조항 제목과 때를 적지 않는 Hold 문장을 세지 않는다 |
| 결제한 브라우저를 알아보는 장치(ADR-0001 2절·리스크 표) | `apps/web` 에서 `paying_browser`·`payingBrowser`·`paidByThisBrowser`·`isPayer`·`payerOnly`·`buyer_token` 이 나오지 않는다. `apps/web/server/**` 에 `isOwner`·`cookies()` 호출이 없다 | 걷을 장치가 없어 따로 task 를 두지 않는다. TASK-0a 가 더 넓은 검색어로 다시 보고 PR 대응표에 적는다. 나오면 TASK-2 범위에 더한다 |
| 세션 P 쿠키(테스트 계획 N절 15) | 결제 흐름이 결제한 브라우저에 남기는 쿠키는 `apps/web/lib/ownership` 이 읽는 소유 쿠키다(이름·값은 확인하지 않았다) | TASK-0a 가 쿠키 이름과 시험용 값을 PR 대응표와 TASK-0d 가 쓸 수 있게 적는다. `getReportAccess` 가 읽는 저장소와 그 대체 지점도 같이 적는다 |
| 기존 궁합 유료 항목의 데이터 꼴과 자리(ADR-0001 N절) | 궁합 페이지와 `ui.json` `match.*` 사전(`points`·`lockedEyebrow`·`lockedNote`·`adviceTitle`·`tryThis` 등)이 점수·카드·조언을 그린다. 정확한 계산 함수와 꼴은 확인하지 않았다 | TASK-0a 가 `getMatchPaidItemsLabels` 가 읽을 기존 키와 기존 계산 결과 → `MatchPaidItems` 대응을 PR 대응표에 적고, 어댑터 몸체는 TASK-2 가 채운다 |
| 약관 파일(ADR-0003 2절 약관 배포 가지)의 Source 자리 | ADR 의 `apps/web/messages/<locale>.json` 은 Source 에 없고 약관 사전은 `apps/web/i18n/legal/`(국가·언어별 약관 본문 `<국가>.<언어>.json` 과 약관 절 문구 `open-step-terms.json`)이다. `refund-policy-page.tsx`·`legal-clause-messages.ts`·`OpenStepClauseSentence.tsx` 는 2026-10-13 main 에 없고 이번 판 TASK-0a 가 만든다 | (2026-10-21 이 행의 약관 파일 목록과 커밋 규칙은 4.3 으로 바뀌었다. 아래는 2026-10-13 판 기록이다) 약관 파일 = `apps/web/app/[locale]/legal/**`, `apps/web/components/open-step/{refund-policy-page.tsx,legal-clause-messages.ts,OpenStepClauseSentence.tsx,terms-messages.ts,OpenStepTermsSection.tsx}`, `apps/web/i18n/legal/**`, 그리고 이 파일들을 시험하는 비인수 테스트 파일. TASK-0a 는 세 스텁 파일을 그 세 파일만 바꾸는 따로 된 커밋에 둔다(약관 배포 가지에 얹을 수 있게). TASK-7 PR 은 약관 파일만 바꾼다. 운영 배포 기록(ADR-0003 N절 S4a 몫)은 확정하지 못했다. 운영 배포는 `corepack pnpm cf:deploy` 가 부른 작업트리를 올리고 첫 판 `deploy-checklist.md` 는 그 작업트리의 `git rev-parse HEAD` 를 배포 sha 칸에 적게 한다. 이 체크리스트 밖의 배포(예: 2026-10-12 통신판매업 신고번호)도 sha 를 남겼는지는 보지 못했다. TASK-8 이 R 을 읽을 기록과 명령을 정해 체크리스트에 적고, 기록이 없으면 사람에게 R 을 받는 칸으로 둔다 |
| 테스트 의존성 | `jsdom`·`@testing-library/react`·`@testing-library/dom`·`server-only` 는 첫 판 TASK-0a 가 더했다 | 이번 판은 새 의존성이 필요 없다. 필요해지면 사람 승인 뒤에만 더한다 |

### 4.3 2026-10-21 판(Q-open-to-unlock-31·32 답)에서 새로 확인한 것

2026-10-21 작업 디렉터리(로컬 `epic/open-to-unlock`, `1edf5e4`)에서 읽었다. 이 체크아웃은 원격 epic root 끝보다 뒤일 수 있다(2026-10-13 판 TASK-5·8 이 done 인데 로컬의 `decide-refund.test.ts`·`deploy-checklist.md` 는 그 전 꼴이다). TASK-0a·TASK-7 이 `git fetch origin` 뒤 원격 epic root 에서 다시 확인해 PR 대응표에 적는다.

| ADR 가 TASK-0a·S4a 에 맡긴 것 | Source 실제 | 계획의 권고 |
|---|---|---|
| 새 심볼 `PREVIOUS_VERSIONS_UX_KEY`·`currentVersionBodyText`(ADR-0003 6절) | `apps/web/components/open-step/refund-policy-page.tsx` 에 없다. 지금 export 는 `REFUND_POLICY_SLUG = "refund"`·`TERMS_SLUG = "terms"`·`withI18nProvider`·`refundPolicyPageElement`·`termsPageElement` 다. Source 어디에도 `previous_versions` 문자열이 없다 | TASK-0a 가 상수는 시그니처 값 그대로, `currentVersionBodyText` 는 빈 문자열을 돌려주는 스텁으로 더한다. 몸체는 TASK-7 |
| 「이전 판」 접힘을 그리는 기존 파일(ADR-0003 N절) | `apps/web/components/PreviousVersions.tsx`. 컨테이너는 `<details>`(10행), 접힘 제목은 `<summary>`(11행)이고 판이 없으면 `null` 이다. 쓰는 곳은 `apps/web/app/[locale]/legal/[slug]/page.tsx` 91행 `<PreviousVersions label={doc.previousLabel} versions={doc.previous} />` 하나다 | TASK-7 이 `<details>` 에 `data-ux-key="ux.open_to_unlock.03.previous_versions"`, `<summary>` 에 `.previous_versions_label` 을 더한다. 자리·`className`·안의 마크업은 그대로 둔다. 이 파일은 약관 파일이다 |
| 지난 판 글이 있는 곳(ADR-0003 2절) | `apps/web/i18n/legal/<국가>.<언어>.json` 의 문서마다 `previous`(판 배열)와 `previousLabel`. `apps/web/lib/legal.ts` 가 JSON 을 읽어 `LegalVersion` 으로 낸다 | `previous` 의 글은 고치지 않는다(Q-open-to-unlock-31). 지금 판 본문을 고쳐도 `previous` 에 판을 더하는 일은 이 에픽 범위 밖이다(PRD 5절 Hold, payment-launch TASK-5 의 약관 적용일 규칙) |
| 메시지 사전과 jq(ADR-0003 2절 얹는 법·확인 (3)·H 확인, N절 "운영자 터미널에 jq 가 있는지") | ADR 의 `apps/web/messages/<locale>.json` 은 Source 에 없다. 약관 글은 약관만 담은 `apps/web/i18n/legal/*.json`(국가·언어별 본문 12개와 `open-step-terms.json`)에 있고 다른 task 의 키(결과·궁합·결제 화면 문구)는 `apps/web/i18n/<locale>/ui.json`·`apps/web/i18n/open-step.json`·`packages/narrate/**` 에 있다. `openStepLegal`·`openStepTerms` 키 이름은 Source 에 없다 | 약관 사전 파일은 파일째 경로로 가져오고 jq 로 키를 갈 일이 없다. 확인 (3) 의 사전 키 비교와 H 확인의 사전 키 비교는 "해당 사전 없음" 으로 적고 `git diff --name-only R P2` 와 `git diff --quiet P2 H -- <약관 파일>` 로 덮는다. 그래서 운영자 터미널에 jq 가 없어도 된다. TASK-7 이 `openStepLegal.*` 값을 `ui.json`·`open-step.json` 같은 공용 사전에 두면 이 권고가 깨지므로 `apps/web/i18n/legal/` 안에 둔다 |
| 약관 파일 목록(ADR-0003 2절 "목록은 S4a 가 약관 task 의 실제 파일로 확정해 체크리스트에 옮긴다") | 위 행들과 4.2 약관 파일 행 | `apps/web/app/[locale]/legal/[slug]/page.tsx`, `apps/web/components/PreviousVersions.tsx`, `apps/web/components/open-step/{refund-policy-page.tsx,legal-clause-messages.ts,OpenStepClauseSentence.tsx,terms-messages.ts,OpenStepTermsSection.tsx}`, `apps/web/i18n/legal/*.json`. TASK-7 이 약관 본문을 읽는 `apps/web/lib/legal.ts` 를 바꾸면 그 파일도 든다. 테스트 파일은 들지 않는다. TASK-7 이 PR 본문에 실제 목록을 확정하고 TASK-8 이 체크리스트 (2) 에 옮긴다 |
| 약관 파일이 기대는 약관 밖 모듈(ADR-0003 2절 「만든 뒤 빌드」) | `page.tsx` 는 `@/i18n/config`·`@/i18n/format`·`@/i18n/server`·`@/lib/legal`·`@/components/PreviousVersions`, `refund-policy-page.tsx` 는 `@/i18n/client`·`@/i18n/config`·`@/i18n/messages`, `OpenStepTermsSection.tsx` 는 이 에픽이 바꾼 `./ux-key`(`UX_KEY_ATTR`)를 import 한다 | 운영 커밋 R 에 그 모듈과 쓰는 export 가 있는지는 R 을 읽어야 안다. TASK-7 V6 의 P2' 시험이 R 위에서 로컬 게이트를 돌려 본다. 깨지면 약관 파일이 약관 밖 변경에 기대지 않게 TASK-7 안에서 고치고, 고칠 수 없으면 ADR-0003 2절대로 멈춘다 |
| R 의 기존 약관 테스트(테스트 계획 N절 22 상류 확인 요청) | epic root 의 `apps/web/lib/__tests__/legalPageRefundSection.test.ts` 는 인수 테스트 경로 밖이고 54행이 지금 판 옛 문장 "결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다." 를 페이지 HTML 에서 기대하며, 79행이 이용약관 페이지에 `ux.open_to_unlock.03` 이 없기를 기대한다 | 이 파일이 R 에 있으면 P2(테스트 파일을 가져오지 않음) 로컬 게이트의 `corepack pnpm test --exclude '**/acceptance/**'` 가 79행에서 깨질 수 있다(TASK-7 이 이용약관에 `terms_clause_*` Key 를 단다). INDEX N절 상류 확인 요청 10. TASK-7 V6 이 P2' 에서 실제로 깨지는 테스트를 적는다 |

### 4.4 2026-10-22 판(Q-open-to-unlock-33 답)에서 새로 확인한 것

2026-10-22 작업 디렉터리(로컬 `epic/open-to-unlock`)에서 읽었다. 4.3 과 같이 원격 epic root 끝보다 뒤일 수 있어 TASK-7 이 원격 epic root 에서 다시 확인한다.

| ADR 가 TASK-7 에 맡긴 것 | Source 실제 | 계획의 권고 |
|---|---|---|
| 운영 환불 정책에서 법 조항 괄호가 기존 제한 문장과 같은 문자열인지 다른 조각인지(ADR-0003 N절 2026-10-22) | `apps/web/i18n/legal/KR.ko.json` 607행 지금 판 문단이 `"결제가 끝나면 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호)."` 한 문자열이다. 괄호는 문장과 같은 문자열 안 마침표 앞에 있다. 666행의 같은 문장은 `previous` 안(지난 판 글)이다 | TASK-7 은 607행 문단의 이 문장을 괄호·마침표까지 통째로 `refund_clause_withdrawal_limit` 자리로 갈고 앞뒤에 괄호·마침표를 남기지 않는다. PR #84 처럼 "결제가 끝나면 … 제한됩니다" 까지만 갈고 뒤 "(전자상거래법 …)." 를 문단에 남기면 마침표가 두 번 찍힌다(Q-open-to-unlock-33 이 나온 까닭). 666행은 고치지 않는다(Q-open-to-unlock-31) |
| R 의 기존 약관 테스트가 괄호 조각을 따로 기대하는지(테스트 계획 N절 24 끝 줄) | epic root 의 `apps/web/lib/__tests__/legalPageRefundSection.test.ts` 에 "전자상거래법" 을 기대하는 줄은 없다(`rg -n "전자상거래법" apps/web/lib/__tests__`) | 늘어난 위험 자리는 R 을 읽어야 안다. TASK-7 V6 의 P2' 가 그 줄까지 적는다. 상류 확인 요청 10 그대로 |

### 4.5 2026-10-22 판(Q-open-to-unlock-34·35·36 답)에서 새로 확인한 것

2026-10-22 작업 디렉터리(로컬 `epic/open-to-unlock`, `ec73a3a` = PR #88 머지 뒤)에서 읽었다. ADR-0003 N절이 S4a TASK-0a 몫으로 남긴 셋(판 고르기 규칙, 별도 파일 둘의 맨 위 꼴, 고칠 다섯 자리가 `KR.ko.json` 의 한 글 안에 있는지)을 여기서 닫는다. 셋 다 ADR 가정과 맞아 ADR-0003 으로 돌릴 것이 없다. TASK-0a 가 원격 epic root 에서 다시 확인해 PR 대응표에 적는다.

| ADR 가 TASK-0a·S4a 에 맡긴 것 | Source 실제 | 계획의 권고 |
|---|---|---|
| 기존 legal 라우트가 locale 로 약관 판을 고르는 규칙과 `ko` 가 KR.ko 판을 고르는지(ADR-0003 2절·N절) | `page.tsx` 는 `findLegal(locale, slug, country)` 를 부르고 `country` 는 `headers()` 의 `cf-ipcountry` 다. `apps/web/lib/legal.ts` 185행 `editionFor(locale, visitorCountry)` 는 `EDITIONS` 에서 `locale` 이 같고 `status === "live"` 인 판 가운데 나라가 맞는 판을, 없으면 첫 판을 고른다. `EDITIONS`(164~177행)의 `ko` 판은 `{ country: "KR", locale: "ko", status: "live", docs: krKo }` 하나이고 다른 열한 판은 모두 `draft` 다 | `ko` 는 헤더와 상관없이 KR.ko 판을 고른다. `refundPolicyPageElement`·`termsPageElement` 에 인자를 더할 일이 없다. TASK-7 의 판 확인은 `editionFor` 결과의 `country`·`locale` 로 `OPEN_STEP_LEGAL_EDITION` 과 견주고(`${country}.${locale}`), 그 확인을 `page.tsx` 안에 두어 약관 밖 모듈(`@/lib/legal`)을 바꾸지 않는다 |
| 고칠 다섯 자리가 `KR.ko.json` 의 한 글 안에 한 덩어리로 있는지(ADR-0003 리스크 표 새 줄) | 지금 판 본문의 네 문장은 모두 `sections[].paragraphs[]` 문자열 하나 안에 통째로 있다. 이용약관 「유료 콘텐츠」 35행(콘텐츠 문장 + 다음 문장)·38행(제한 문장 + 다음 두 문장), 환불 정책 「리포트가 열리는 때」 601행(문장 둘이 한 문단), 「청약철회가 제한되는 경우」 607행(괄호·마침표까지 한 문자열). "168시간" 은 `KR.ko.json` 에 없다(4.2). 같은 문장의 `previous` 사본은 136·137·660·666행이다 | 렌더 갈기로 다섯 자리를 모두 바꿀 수 있다. `KR.ko.json` 은 고치지 않는다. 38행·35행은 문단 안 한 문장 자리라 `as="span"`, 601행은 문단 전체가 두 문장이라 문단을 `refund_clause_open_timing` 한 자리로 간다. "168시간" 갈기 자리는 없다(`refundWindowPhrase` 는 새 절·결제 화면만 쓴다). `KR.ko.json` 의 37·630행 "결제가 끝나면 …" 은 계약 내용 화면·거래번호를 말하는 Hold 문장이라 고치지 않는다(1절 때 문장 패턴에 들지 않는다) |
| 별도 파일 둘의 실제 맨 위 꼴(ADR-0003 6절) | `apps/web/i18n/legal/open-step-terms.json` 은 맨 위가 `{ "ko": { heading, clauseOpenStart, clauseRefundWindow, clauseTocPreview } }` 로 로캘 키 한 겹을 감쌌고 값은 첫 판 문구(문장 2 에 "168시간")다. `terms-messages.ts` 가 `termsDictionary.ko` 로 읽는다. `apps/web/i18n/legal/open-step-legal.json` 은 없고 `legal-clause-messages.ts` 는 빈 문자열 스텁 상수를 돌려준다 | TASK-0a 는 `open-step-legal.json` 을 6절 꼴(다섯 키를 바로 칸으로 둔 객체, 값은 빈 문자열)로 만들고 `open-step-terms.json` 은 건드리지 않는다. `open-step-terms.json` 을 6절 꼴로 펴고 값을 UXDR-0002 로 바꾸며 두 getter 가 두 파일을 읽게 하는 일은 TASK-7 이다. 그래야 TASK-0b 의 TC-open-to-unlock-027 파일 판정이 기준에서 red 다 |
| 다른 나라 약관 판 파일과 다른 로캘 번역(Q-open-to-unlock-34) | `apps/web/i18n/legal/` 의 KR.ko 밖 열한 판 파일에 "열어보기"·`open_to_unlock`·`openStep` 이 0건이다(`rg -c "열어보기|open_to_unlock|openStep" apps/web/i18n/legal`). 2026-10-21 PR #84 의 번역은 epic root 에 머지되지 않았다 | 되돌릴 번역이 epic root 에 없다. TASK-7 은 다른 판 파일을 하나도 바꾸지 않는다 |
| 약관 파일 목록(ADR-0003 2절 "목록은 S4a 가 약관 task 의 실제 파일로 확정해 체크리스트에 옮긴다", 4.3 행을 대신함) | 4.3 목록의 `apps/web/i18n/legal/*.json` 은 `KR.ko.json` 과 다른 나라 판 열한 파일을 담아 새 확인 (3)(그 파일이 나오면 실패)과 맞지 않는다 | `apps/web/app/[locale]/legal/[slug]/page.tsx`, `apps/web/components/PreviousVersions.tsx`, `apps/web/components/open-step/{refund-policy-page.tsx,legal-clause-messages.ts,OpenStepClauseSentence.tsx,terms-messages.ts,OpenStepTermsSection.tsx}`, `apps/web/i18n/legal/open-step-terms.json`, `apps/web/i18n/legal/open-step-legal.json`. `KR.ko.json`·다른 판 파일·`apps/web/lib/legal.ts`·테스트 파일은 들지 않는다. TASK-7 이 PR 본문에 실제 목록을 확정하고 TASK-8 이 체크리스트 「약관 파일 목록」 과 (2)·(5) 에 옮긴다 |
| 새 심볼 `OPEN_STEP_LEGAL_EDITION`(ADR-0003 6절) | `apps/web/components/open-step/legal-clause-messages.ts` 에 없다. Source 어디에도 없다 | TASK-0a 가 시그니처 값 그대로 `'KR.ko'` 로 더한다(값이 시그니처에 정해진 상수라 스텁 기본값이 곧 그 값이다) |

## N. Notes

- ADR 원문 6절의 `<payment-launch TASK-4 의 환불 스크립트 진입점>` 자리표시는 원문 그대로 옮겼다. 채운 값은 4.1 표와 첫 판 TASK-0a 의 산출물을 본다.
- 2026-10-11 Product ADR-0001·0002·0003 이 운영 저장소를 D1(SQLite)·로컬 파일 저장소로 바로잡고 접근 규칙 결정(지금처럼 둠)을 적었다.
- 2026-10-12 재계획: 배포 순서(약관 절 선배포 → 체크리스트 → D 로 채우기 → 곧바로 새 코드)·이 에픽의 배포 체크리스트·대조 도구의 `--deployed-at` 을 반영했다.
- 2026-10-13 재계획: ADR-0001(누구나 열기 고지, 궁합 유료 항목, 다른 브라우저 요청), ADR-0002(KST 날짜 단위 환불 기간, `ranAt`·`실행 시각` 첫 줄), ADR-0003(약관 기존 조항 고치기, `OPEN_STEP_PURCHASE_COLUMNS`, 체크리스트의 새 항목, 채우기 출력의 실행 시각), 새 ADR-0004(결제·계약 내용 화면 문구, 동의 문구 판)를 2·3절에 새 원문으로 옮기고 4.2 표를 더했다.
- 2026-10-13 S4a 재기동 반복 2: ADR-0003 이 Q-open-to-unlock-30 답으로 약관 배포 가지(뿌리 R = 배포 직전 운영 main 커밋, 약관 task 커밋만 `git cherry-pick -x`, 배포 전 확인 셋, 5의 배포 커밋 H 확인)를 더한 판(sha256 `4ff1e5f8…`)으로 2.3 원문, 리스크 표 두 줄, 4절 G, 7절 P2 줄, 3.3 체크리스트 근거 칸을 고쳤다. 4.2 표에 약관 파일의 Source 자리 행을 더했다.
- 2026-10-14 재계획: ADR-0004 새 판(sha256 `bae0cfab…`)은 결정·리스크 표·6절 심볼을 바꾸지 않고 N절에 `baseline: green` 근거 한 줄만 더했다. 1절 sha256 과 2.4 끝에 그 줄 원문을 옮겼다. ADR-0001~0003 은 입력 사본 sha256 이 지난 판과 같아 고치지 않았다.
- 2026-10-21 재계획: ADR-0003 새 판(sha256 `b7d2ef70…`, Q-open-to-unlock-31·32 답)으로 2.3 원문(결정 줄, 배포 순서 2 끝, 약관 배포 가지 전체, 개정 약관 운영 배포 항목, AC-open-to-unlock-041 줄, 「이전 판」 접힘 줄), 리스크 표(바뀐 셋과 새 둘), 4절 H·I, 7절 P2 단락, 3.3 의 `Page` 주석·`PREVIOUS_VERSIONS_UX_KEY`·`currentVersionBodyText`·체크리스트 근거 칸을 원문대로 고쳤다. 4.2 의 두 행을 닫고 4.3 을 더했다. ADR-0001·0002·0004 는 입력 사본 sha256 이 1절 표와 같아 고치지 않았다.
- 2026-10-22 재계획: ADR-0003 새 판(sha256 `2091b941…`, Q-open-to-unlock-33 답 "확정 문장에 괄호 넣기")으로 2.3 약관 페이지 부연에 법 조항 괄호 줄을, 3.3 `Page` 주석에 `refund_clause_withdrawal_limit` 자리 줄을, `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 주석에 괄호 끝 꼴을 원문대로 더하고 1절 sha256 을 고쳤다. 심볼 이름·인자·Key 는 바뀌지 않아 TASK-0a 는 다시 열지 않는다. ADR-0003 N절의 배포 영향 줄(2를 아직 내지 않았으면 이 변경이 머지된 E 에서 P2 를 만든다, 냈으면 H 확인이 차이를 내 새 E 로 2를 다시 낸다)과 다른 로캘 번역 값 줄은 TASK-7·8 이 따른다. 4.4 를 더했다. ADR-0001·0002·0004 는 입력 사본 sha256 이 1절 표와 같다.
- 2026-10-22 재계획(Q-open-to-unlock-34·35·36): ADR-0003 새 판(sha256 `2c8ebb6c…`)으로 2.3 의 얹는 법·약관 파일·배포 전 확인 (3)·H 확인, 약관 페이지 부연 머리(KR.ko 판에서만)·괄호 줄·문구 파일 줄·AC-041 줄·다른 판 줄을 원문대로 고치고, 리스크 표에 두 줄(다른 판에 문장이 실림, 고칠 문장이 `KR.ko.json` 의 한 글로 잡히지 않음)을 더하고 두 줄을 고쳤으며, 4절 J 와 1절 제약 두 줄을 옮겼다. 3.3 에 `OPEN_STEP_LEGAL_EDITION`, `Page` 의 판 조건 주석, 두 getter 가 읽는 파일, 메시지 사전 키 줄을 대신한 별도 파일 둘의 키 줄, 체크리스트 근거 칸 둘을 원문대로 고쳤다. 4.5 를 더했다. 위 4.3 의 "메시지 사전과 jq" 행과 4.4 의 "사전 키·JSX 조각" 은 4.5 와 2.3 이 대신한다. ADR-0001·0002·0004 는 입력 사본 sha256 이 1절 표와 같다.
