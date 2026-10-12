<!-- template: null -->
---
doc-type: task-context
template-version: null
created: 2026-10-10
last-reviewed: 2026-10-12
status: active
epic-key: open-to-unlock
task-id: TASK-0b
input-docs:
  - .planning/epics/open-to-unlock/brief.md
related:
  - .planning/epics/open-to-unlock/tasks/TASK-0b.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# TASK-0b 맥락: 승인된 테스트 계획 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 승인된 테스트 계획 `epics/open-to-unlock/test-plan.md`(S4a 입력 사본 sha256 `95dfe3ae2be36feed748e991edb749dbea0916ef35dbeb1724df60026304f3d0`, 승인 blob 은 `brief.md` 4절)의 머리말 규칙과 1~5절·N절을 원문 그대로 옮긴 사본이다. TASK-0b·TASK-0d 와 모든 구현 task 의 V 가 가리키는 TC 본문은 여기서 읽는다. 원문과 이 사본이 다르면 원문(Product)이 이긴다. 시그니처는 `context/TASK-0a.md` 3절에 있다.

## 1. 머리말 규칙 원문

```text
TC 항목은 `### <TC ID> 제목` 줄로 시작하고 제목줄 바로 다음 줄(빈 줄 없이)에 링크 줄을 둔다.
`verifies` 는 AC·NFR 만 가리킨다. REQ 를 바로 가리키지 않는다. `oracle` 은 필수이고 값은 widget·integration·golden·device_manual 가운데 하나다.
코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-open-to-unlock-001 luck-deep 열기 전 리포트 자리에 본문이 없다', ...)`. 테스트 태그에는 두지 않는다.
oracle 이 device_manual 인 TC 는 테스트 이름 대신 사람이 남기는 서명(SGN)이 앵커다.
```

## 2. 본문 원문

```text
## 1. 범위와 전략

이 에픽의 위험은 셋이다. 열람 시각 없이 본문이 응답에 담기는 누출(REQ-open-to-unlock-009), 열람 시각이 두 번 쓰이거나 열람한 결제가 환불되는 판정 오류(REQ-open-to-unlock-005·010), 168시간 경계의 한 끗 오류(REQ-open-to-unlock-011·012·020)다. 그래서 서버 판정과 환불 판정은 ADR 6절의 함수를 의존성 주입으로 직접 부르는 integration TC 로 촘촘히 덮고, 조건부 갱신의 SQL 조건은 `createD1PurchaseStore` 를 기존 `sqliteD1()` 에 붙이고 같은 판정을 파일 구현에도 돌려 따로 덮고, 화면 상태 전환은 widget TC 로 덮고, 운영 문서·운영 지표처럼 코드로 판정할 수 없는 AC 는 device_manual TC 로 사람 서명을 받는다.

| oracle | 이 계획에서의 뜻 | 쓰는 심볼(ADR 6절) |
|---|---|---|
| integration | Node 환경 프로세스 안에서 서버 모듈·route handler·페이지와 opengraph 기본 export·서버 액션·스크립트 순수 함수를 부르고 반환값·저장소 상태·응답 본문을 본다. 저장소는 `createMemoryPurchaseStore` 나 기존 시험 대역 `sqliteD1()` 위의 `createD1PurchaseStore`·임시 디렉터리 위의 `createFilePurchaseStore`, 시계는 고정 `Clock`, 결제 취소는 호출을 세는 `PaymentCanceller` 스텁, 접근 판정은 `ReportAccess` 스텁, 리포트 원천은 `report-content-source` 모듈 대체다 | ADR-0001·0002·0003 6절 |
| widget | jsdom 에서 `OpenStepReport`·`OpenedReport`·`ReportArea`·`OpenStepTermsSection` 을 `OPEN_STEP_MESSAGES_KO`·`OPEN_STEP_TERMS_MESSAGES_KO` 를 prop 으로 넘겨 렌더하고 `[data-ux-key="..."]` 로 요소를 찾는다. `fetch` 는 테스트가 바꿔 끼워 `openReport(..., deps)` 와 `httpStatusOf` 로 응답을 만들거나 지연·reject 한다 | `OpenStepReport`·`OpenedReport`·`ReportArea`·`OpenStepTermsSection`·`uxKey`·`UX_KEY_ATTR`·`screenOf`·`openStepReducer`·`OPEN_STEP_MESSAGES_KO`·`OPEN_STEP_TERMS_MESSAGES_KO` |
| golden | 쓰지 않는다. 화면 배치는 와이어프레임 충실도라(UXDR-0001 N절) 픽셀 비교가 AC 를 더 덮지 않는다 | — |
| device_manual | 사람이 운영 배포본·운영 문서·운영 지표를 보고 `sdlc sign` 으로 서명한다 | — |

공통 규칙:

- 픽스처 리포트: 테스트 파일마다 `vi.mock('…/server/open-step/report-content-source')` 로 `getReportContentSource()` 가 픽스처 `ReportContent` 를 내는 `ReportContentSource` 를 돌려주게 한다. luck-deep 은 섹션 셋, match-deep 은 섹션 넷이고 섹션마다 `body` 는 서로 다른 문장 둘 이상이다. 픽스처에 없는 subjectId 는 `null` 이다(ADR-0001 2절).
- 본문 문장 금지 목록: 픽스처의 각 `body` 를 문장 단위로 나눈 목록(10자 이상 조각만)이다. 응답 원문 문자열과 HTML 에서 뽑은 텍스트 둘 다에서 찾는다. HTML 이스케이프로 문자열이 달라져 놓치는 일을 막기 위해서다.
- 본문 읽기 감시: 본문 누출 TC 는 `report-content` 모듈의 `loadReportSections` export 를 `vi.spyOn` 으로 감싸 호출 수를 센다. 열람 시각이 없는 구매의 요청 동안 호출 수가 0 이어야 한다. opengraph 이미지처럼 응답이 바이너리라 문장을 찾을 수 없는 경로는 이 감시가 오라클이다.
- 운영 저장소 대체: 페이지·opengraph·route handler·서버 액션은 `deps` 를 받지 않으므로 `purchase-store` 모듈의 `getPurchaseStore` 를 메모리 저장소를 돌려주도록, `report-access` 모듈의 `getReportAccess` 를 언제나 허용하는 스텁을 돌려주도록 모듈 대체한다.
- 페이지·opengraph 기본 export 는 `{ params: Promise.resolve({ locale: 'ko', id: subjectId }) }` 로 부른다. 페이지 결과는 `react-dom/server` 로 HTML 문자열로 만든다.
- UX Key 는 `uxKey(screen, element)` 로 만든 문자열과 레지스트리의 Key 문자열(`uxkey:` 를 뗀 값)을 둘 다 상수로 두고 같은지 먼저 확인한 뒤 쓴다. 레지스트리와 구현이 어긋나면 그 단계에서 실패한다.
- 문구 판정의 정본은 UXDR-0002 2절 표다. 테스트는 표의 한국어 문구를 상수로 두고 `OPEN_STEP_MESSAGES_KO`·`OPEN_STEP_TERMS_MESSAGES_KO` 의 각 칸이 그 상수와 글자 그대로 같은지 먼저 확인한 뒤 렌더 결과와 견준다.
- 시각 픽스처의 기준 결제 확인 시각 C 는 `2026-11-02T10:00:00+09:00` 이다. 모든 TC 는 이 값에서 더한 시각을 쓴다.

## 2. 테스트 케이스

### TC-open-to-unlock-001 luck-deep 열기 전 리포트 자리는 목차·안내·버튼만 담고 본문 문장이 없다
verifies: AC-open-to-unlock-001; oracle: integration

- 전제: 메모리 저장소에 luck-deep 구매 하나(`paymentConfirmedAt` = C, `openedAt`·`refundedAt`·`refundClaimedAt` = null). `getPurchaseStore`·`getReportAccess` 대체와 `loadReportSections` 감시를 건다.
- 동작: `getReportView('luck-deep', subjectId, { store })` 를 부르고, 결과 페이지 기본 export(`apps/web/app/[locale]/result/[id]/page.tsx`)를 `locale` = `ko`, `id` = subjectId 로 렌더해 HTML 문자열을 얻는다.
- 관측 결과: 뷰의 `kind` 가 `pre_open` 이고 `sections` 칸이 없다. HTML 에 `ux.open_to_unlock.01.report_area`·`.report_title`·`.toc_heading`·`.toc`·`.toc_item`·`.pre_open_notice`·`.open_button` 이 있고 `ux.open_to_unlock.01.section_title`·`.section_body` 가 없다. 금지 목록의 본문 문장이 HTML 에 0건이고 요청 동안 `loadReportSections` 호출이 0회다.

### TC-open-to-unlock-002 match-deep 열기 전 리포트 자리는 목차·안내·버튼만 담고 본문 문장이 없다
verifies: AC-open-to-unlock-002; oracle: integration

- 전제: TC-open-to-unlock-001 과 같되 상품이 match-deep 이다.
- 동작: `getReportView('match-deep', subjectId, { store })` 를 부르고 궁합 페이지 기본 export(`apps/web/app/[locale]/match/[id]/page.tsx`)를 렌더한다.
- 관측 결과: TC-open-to-unlock-001 의 관측을 화면 번호 `02` Key 로 같게 확인한다. `screenOf('match-deep')` 이 `'02'`, `screenOf('luck-deep')` 이 `'01'` 이다.

### TC-open-to-unlock-003 결제 확인 전·환불됨·구매 없음은 열기 전 표시가 아니다
verifies: AC-open-to-unlock-001, AC-open-to-unlock-002; oracle: integration

- 전제: 상품마다 구매 셋. 결제 확인 전(`paymentConfirmedAt` = null), 환불됨(`refundedAt` = C + 1시간), 저장소에 없는 subjectId. 환불 처리 중(`refundClaimedAt` = C + 1시간, `refundedAt` = null) 구매 하나.
- 동작: 넷 각각에 `getReportView` 를 부른다.
- 관측 결과: 앞의 셋은 `{ kind: 'unchanged' }` 다. AC 의 전제(결제 확인·환불 안 됨·열람 시각 없음) 밖의 구매가 열기 전 표시로 새지 않는다. 환불 처리 중인 구매는 ADR-0001 2절대로 `pre_open` 이다.

### TC-open-to-unlock-004 열기 전 목차와 연 뒤 섹션 제목은 개수·순서·문자열이 같다
verifies: AC-open-to-unlock-003; oracle: integration

- 전제: 상품마다 같은 subjectId 의 열기 전 구매 하나.
- 동작: `getReportView` 로 `pre_open` 뷰를 받고, `openReport` 로 연 뒤 다시 `getReportView` 로 `opened` 뷰를 받는다. `loadReportSectionTitles` 도 부른다.
- 관측 결과: `pre_open.toc`, `loadReportSectionTitles(...)`, `opened.sections.map(s => s.title)` 세 배열이 엄격히 같다(길이·순서·문자열). `pre_open` 뷰 객체를 JSON 으로 직렬화한 문자열에 금지 목록의 문장이 0건이다.

### TC-open-to-unlock-005 화면의 목차 항목 목록과 섹션 제목 목록이 같다
verifies: AC-open-to-unlock-003; oracle: widget

- 전제: TC-open-to-unlock-004 에서 얻은 두 뷰.
- 동작: `<ReportArea view={pre_open} messages={OPEN_STEP_MESSAGES_KO} />` 와 `<ReportArea view={opened} messages={OPEN_STEP_MESSAGES_KO} />` 를 각각 렌더한다.
- 관측 결과: 앞 렌더의 `ux.open_to_unlock.<NN>.toc_item` 요소 텍스트 목록(문서 순서)과 뒤 렌더의 `ux.open_to_unlock.<NN>.section_title` 요소 텍스트 목록이 같다. `toc` 요소는 `ol` 이고 `toc_item` 은 `li` 이며 그 안에 `a`·`button` 이 없다(UXDR-0001 2절). 앞 렌더에 `section_body` Key 요소가 없다. 뒤 렌더에서는 `document.activeElement` 가 첫 `section_title` 이 아니다(`focusFirstSection` 없음).

### TC-open-to-unlock-006 안내 문구는 같은 리포트 자리 안에서 열어보기 버튼보다 앞에 있다
verifies: AC-open-to-unlock-004; oracle: widget

- 전제: 화면 01·02 각각의 `pre_open` 뷰 값.
- 동작: `<OpenStepReport product subjectId title toc messages={OPEN_STEP_MESSAGES_KO} />` 를 렌더한다.
- 관측 결과: `pre_open_notice` 와 `open_button` 이 모두 `report_area` 의 자손이다. `notice.compareDocumentPosition(button)` 에 `DOCUMENT_POSITION_FOLLOWING` 이 선다. 안내 문구 텍스트가 "열어보면 환불할 수 없어요. 열어보기를 누르는 순간 리포트 제공이 시작돼요." 이고 버튼 텍스트가 "열어보기", 목차 머리말 텍스트가 `OPEN_STEP_MESSAGES_KO.tocHeading` 이다.

### TC-open-to-unlock-007 열어보기는 요청 시작과 응답 사이의 서버 시각을 열람 시각으로 저장하고 본문을 돌려준다
verifies: AC-open-to-unlock-005; oracle: integration

- 전제: 열기 전 구매 하나, `systemClock`, 언제나 허용하는 `ReportAccess` 스텁.
- 동작: 호출 직전 시각 t0 를 재고 `openReport({ product, subjectId }, request, { store, clock: systemClock, access })` 를 부른 뒤 t1 을 잰다. 같은 구매를 새로 두고 `POST`(`apps/web/app/api/open-step/open/route.ts`)에 본문 `{ product, subjectId }` 의 `Request` 를 보낸다(`getPurchaseStore`·`getReportAccess` 대체).
- 관측 결과: 결과가 `{ status: 'opened', sections }` 이고 `sections` 가 픽스처 섹션과 같다. `httpStatusOf(result)` 가 200 이다. `store.snapshot(id).openedAt` 이 t0 이상 t1 이하다. route handler 응답은 상태 200 이고 JSON 본문이 같은 꼴이며 그 구매의 `openedAt` 도 요청 전후 시각 사이다.

### TC-open-to-unlock-008 버튼을 누르면 같은 리포트 자리가 본문으로 바뀌고 초점이 첫 섹션 제목으로 간다
verifies: AC-open-to-unlock-005; oracle: widget

- 전제: `OpenStepReport` 를 렌더하고 `fetch` 를 `openReport(..., deps)` 결과로 `httpStatusOf` 상태 코드와 함께 응답하도록 바꿔 끼운다.
- 동작: `open_button` 을 누르고 응답을 기다린다.
- 관측 결과: `fetch` 가 `'/api/open-step/open'` 에 `POST`, 본문 `{ product, subjectId }` 로 한 번 불렸다. 같은 `report_area` 안에 `section_title`·`section_body` 가 섹션 수만큼 있고 `toc`·`pre_open_notice`·`open_button` 이 없다. `document.activeElement` 가 첫 `section_title` 이고 그 요소의 `tabindex` 가 `-1` 이다. 저장소의 `openedAt` 이 채워져 있다.

### TC-open-to-unlock-009 두 번째 열어보기 요청은 열람 시각을 바꾸지 않고 본문을 준다
verifies: AC-open-to-unlock-006; oracle: integration

- 전제: 고정 시계 T 로 한 번 연 구매. 시계를 T + 1시간으로 옮긴다.
- 동작: 같은 구매에 `openReport` 를 다시 부른다. 저장소 단위로 `markOpened(id, T + 1시간)` 도 부른다.
- 관측 결과: `openReport` 가 `{ status: 'opened', sections }` 이다. `markOpened` 가 `{ result: 'already_opened', openedAt: T }` 다. `snapshot(id).openedAt` 이 T 그대로다.

### TC-open-to-unlock-010 동시에 온 열어보기 요청 둘은 열람 시각 하나를 남긴다
verifies: AC-open-to-unlock-007; oracle: integration

- 전제: 열기 전 구매 하나. 부를 때마다 1밀리초씩 늘어나는 시계.
- 동작: `Promise.all` 로 `openReport` 두 번을 동시에 부르고, 끝난 뒤 `snapshot` 을 두 번 읽는다. 따로 `Promise.all` 로 `markOpened` 두 번을 동시에 부른다.
- 관측 결과: 두 `openReport` 결과 모두 `status: 'opened'` 이고 같은 `sections` 를 담는다. 두 `markOpened` 결과는 `opened` 하나와 `already_opened` 하나이고 두 `openedAt` 이 같다. 두 번 읽은 `openedAt` 이 같다. SQL 조건 자체는 TC-open-to-unlock-042 가 본다.

### TC-open-to-unlock-011 연 리포트를 다시 요청하면 버튼과 안내 문구 없이 본문이 보인다
verifies: AC-open-to-unlock-008; oracle: integration

- 전제: 상품마다 `openedAt` 이 있는 구매 하나. `getPurchaseStore` 대체.
- 동작: `getReportView` 를 부르고 결과·궁합 페이지 기본 export 를 렌더한다.
- 관측 결과: 뷰가 `opened` 다. HTML 에 `section_title`·`section_body` Key 요소가 섹션 수만큼 있고 픽스처 본문 문장이 모두 있다. `toc`·`pre_open_notice`·`open_button` Key 와 안내 문구 텍스트가 없다.

### TC-open-to-unlock-012 열람 시각 저장이 실패하면 열람 시각이 비고 응답에 본문이 없으며 다시 열 수 있다
verifies: AC-open-to-unlock-009; oracle: integration

- 전제: 열기 전 구매 하나. `store.failNext('markOpened')`.
- 동작: `openReport` 를 부르고, 실패 주입이 걷힌 상태로 한 번 더 부른다.
- 관측 결과: 첫 결과가 `{ status: 'error', code: 'store_failed' }` 이고 `httpStatusOf` 가 500 이다. 결과를 JSON 으로 직렬화한 문자열에 본문 문장이 0건이다. 이때 `snapshot(id).openedAt` 이 null 이다. 두 번째 결과는 `opened` 이고 `openedAt` 이 채워진다.

### TC-open-to-unlock-013 저장 실패 응답을 받은 화면은 오류 문구와 누를 수 있는 버튼을 보이고 다시 누르면 열린다
verifies: AC-open-to-unlock-009; oracle: widget

- 전제: TC-open-to-unlock-012 의 저장소와 실패 주입. `fetch` 는 `openReport` 결과를 `httpStatusOf` 상태 코드로 돌려준다.
- 동작: `open_button` 을 누르고 응답을 기다린다. 다시 누른다.
- 관측 결과: 첫 응답 뒤 `open_error` 가 있고 텍스트가 "리포트를 열지 못했어요. 열어보기를 다시 눌러 주세요." 이며 `role="alert"` 이고 문서 순서에서 `open_button` 뒤다. `open_button` 이 `disabled` 가 아니고 `pre_open_notice` 가 그대로다. `section_body` Key 요소가 없다. 두 번째 누름 뒤 본문이 보이고 `open_error` 가 없다.

### TC-open-to-unlock-014 네트워크가 끊긴 채 누르면 본문 없이 오프라인 문구가 보이고 연결 뒤 다시 누르면 열린다
verifies: AC-open-to-unlock-010; oracle: widget

- 전제: 열기 전 구매 하나. `fetch` 를 `TypeError('Failed to fetch')` 로 reject 하도록 바꿔 끼운다(브라우저 오프라인과 같은 꼴). 저장소 `markOpened` 호출 수를 센다.
- 동작: `open_button` 을 누른다. `fetch` 를 `openReport(..., deps)` 로 응답하도록 되돌리고 가짜 타이머로 시간을 흘려 자동 재전송이 없는지 본 뒤 다시 누른다.
- 관측 결과: 첫 누름 뒤 `open_error` 텍스트가 "인터넷에 연결되어 있지 않아 리포트를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요." 이고 `open_button` 이 눌린다. `section_body` 가 없고 `snapshot(id).openedAt` 이 null 이며 `markOpened` 호출이 0회다. `fetch` 를 되돌린 뒤 누르기 전까지 `fetch` 호출 수가 늘지 않는다. 다시 누르면 `openedAt` 이 채워지고 본문이 보인다.

### TC-open-to-unlock-015 응답을 기다리는 동안 진행 중 표시가 보이고 요청이 하나만 나간다
verifies: AC-open-to-unlock-011; oracle: widget

- 전제: `fetch` 를 테스트가 풀어 주기 전까지 끝나지 않는 Promise 로 바꿔 끼우고 호출 수를 센다.
- 동작: `open_button` 을 누르고 같은 요소를 세 번 더 누른 뒤 응답을 풀어 준다. 따로 `openStepReducer({ phase: 'loading' }, { type: 'press' })` 를 부른다.
- 관측 결과: 응답 전까지 `open_progress` 가 `open_button` 의 자손으로 있고 텍스트가 "여는 중…" 이며 `role="status"` 다. `open_button` 에 `disabled` 와 `aria-busy="true"` 가 있다. `fetch` 호출 수가 1 이다. 리듀서 결과가 `{ phase: 'loading' }` 그대로다. 응답 뒤 `open_progress` 가 없다.

### TC-open-to-unlock-016 열람 시각이 없는 구매의 본문은 보호 경로 목록의 어느 응답에도 없다
verifies: AC-open-to-unlock-012; oracle: integration

- 전제: 상품마다 열기 전 구매 하나. `getPurchaseStore`·`getReportAccess` 대체와 `loadReportSections` 감시. 외부 호출을 막도록 전역 `fetch` 를 외부 호스트 요청이면 reject 하게 바꿔 끼운다. 호출기는 `GuardedRoute` 의 `module` 을 동적 import 해 `exportName` 을 `kind` 별 인자로 부른다.
  - `page`·`opengraph`: `{ params: Promise.resolve({ locale: 'ko', id: subjectId }) }`. 페이지 결과는 HTML 문자열로, opengraph 결과는 `Response` 로 받는다.
  - `server_action`: `unlockReport({}, formData)` 와 `confirmPayment({ paymentId: 'test-payment', productId: product, targetId: subjectId, locale: 'ko' })`. 반환 `FormState` 를 직렬화한다.
  - `payment_return`: `GET(new Request(url), { params: Promise.resolve({ locale: 'ko', productId: product, targetId: subjectId }) })`. 상태 코드와 응답 본문을 받는다.
  - `route_handler`: `/api/open-step/open` 의 `POST` 를 열 수 없는 입력(다른 subjectId, 상품 값 `'other'`)으로 부른다.
- 동작: `OPEN_STEP_GUARDED_ROUTES` 의 경로마다, 상품마다 호출한다. `module`·`exportName` 이 가리키는 export 가 없거나 함수가 아니면 실패로 센다.
- 관측 결과: 경로마다 텍스트 응답에서 본문 문장이 0건이고 요청 동안 `loadReportSections` 호출이 0회다. 목록에 `kind` 가 `page` 둘·`opengraph` 둘·`server_action` 둘(`name` `unlock-report`·`confirm-payment`)·`payment_return` 하나(`name` `payment-return`)·`route_handler` 하나 이상이 있다. 결제 복귀 응답은 303 또는 404 이고 본문이 비어 있다. 실패 메시지는 새는 경로의 `name` 과 `module` 을 적는다.

### TC-open-to-unlock-017 열어보기 오류 응답은 어느 코드에서도 본문을 담지 않는다
verifies: AC-open-to-unlock-012; oracle: integration

- 전제: 열기 전 구매 하나와 아래 다섯 경우.
- 동작: `openReport` 를 다섯 번 부른다. 잘못된 입력(상품 값 `'other'`), 접근 거부(`canView` 가 false), 구매 없음, 환불 처리 중(`claimRefund` 로 `refundClaimedAt` 을 잡은 구매), 저장 실패(`failNext('markOpened')`).
- 관측 결과: 코드가 차례로 `invalid_input`·`forbidden`·`not_found`·`not_openable`·`store_failed` 이고 `httpStatusOf` 가 400·403·404·409·500 이다. 다섯 결과 모두 `sections` 칸이 없고 직렬화 문자열에 본문 문장이 0건이다. 다섯 경우 모두 `snapshot(id).openedAt` 이 null 이다.

### TC-open-to-unlock-018 열람 시각이 있는 구매의 환불은 거절되고 취소 요청이 나가지 않으며 기록이 그대로다
verifies: AC-open-to-unlock-013; oracle: integration

- 전제: `openedAt` = C + 2시간인 구매. 문의 접수 시각 C + 3시간. 시계 C + 4시간. 호출을 세는 `PaymentCanceller` 스텁.
- 동작: 실행 전 `snapshot` 을 떠 두고 `runRefund({ purchaseId, inquiryAt }, { store, canceller, clock })` 를 부른다.
- 관측 결과: `outcome` 이 `rejected` 이고 `decision.reason` 이 `opened` 다. `cancel` 호출이 0회다. 실행 뒤 `snapshot` 이 실행 전과 모든 칸이 같다. `exitCodeOf` 가 2 다. `decideRefund(purchase, inquiryAt)` 도 같은 거절을 쓰기 없이 낸다.

### TC-open-to-unlock-019 열지 않았고 167시간 59분이면 전액 취소가 한 번 요청되고 환불 시각이 남는다
verifies: AC-open-to-unlock-014; oracle: integration

- 전제: 열지 않은 구매(`amount` = 9900). 문의 접수 시각 C + 167시간 59분. 시계 C + 170시간.
- 동작: `runRefund` 를 부른다.
- 관측 결과: `outcome` 이 `refunded` 다. `cancel` 이 1회이고 인자 `amount` 가 9900, `paymentKey` 가 구매의 값이다. `snapshot` 의 `refundedAt` 이 시계 값, `refundInquiryAt` 이 문의 접수 시각이다. `exitCodeOf` 가 0 이다. `formatRefundOutcome` 출력에 `환불: 전액 9900원 취소 요청함` 이 있다.

### TC-open-to-unlock-020 취소 요청이 실패하면 처리 중 표시를 풀고 환불 시각을 남기지 않는다
verifies: AC-open-to-unlock-014; oracle: integration

- 전제: TC-open-to-unlock-019 와 같되 `cancel` 이 `{ ok: false, message }` 를 돌려준다.
- 동작: `runRefund` 를 부르고 이어서 `openReport` 를 부른다.
- 관측 결과: `outcome` 이 `error` 이고 `code` 가 `cancel_failed` 다. `exitCodeOf` 가 1 이다. `snapshot` 의 `refundedAt`·`refundClaimedAt`·`refundInquiryAt` 이 null 이다. 이어 부른 `openReport` 가 `opened` 다(처리 중 표시가 남아 열어보기를 막지 않는다).

### TC-open-to-unlock-021 168시간 정각은 환불 기간 안이다
verifies: AC-open-to-unlock-015; oracle: integration

- 전제: 열지 않은 구매. 문의 접수 시각 정확히 C + 168시간(`C + REFUND_WINDOW_MS`). 시계 C + 169시간.
- 동작: `runRefund` 를 부른다.
- 관측 결과: `outcome` 이 `refunded` 이고 `cancel` 이 1회, 인자 `amount` 가 전액이다. `REFUND_WINDOW_MS` 가 604800000 이다.

### TC-open-to-unlock-022 168시간을 1초 넘으면 거절되고 기록이 바뀌지 않는다
verifies: AC-open-to-unlock-016; oracle: integration

- 전제: 열지 않은 구매. 문의 접수 시각 C + 168시간 1초. 시계 C + 169시간.
- 동작: 실행 전 `snapshot` 을 떠 두고 `runRefund` 를 부른다.
- 관측 결과: `outcome` 이 `rejected` 이고 `decision.reason` 이 `window_expired`, `decision.windowEndsAt` 이 C + 168시간이다. `cancel` 이 0회이고 `snapshot` 이 실행 전과 같다. `exitCodeOf` 가 2 다.

### TC-open-to-unlock-023 거절 출력은 사유와 근거 시각을 적는다
verifies: AC-open-to-unlock-017; oracle: integration

- 전제: TC-open-to-unlock-018 과 TC-open-to-unlock-022 의 결과. 실행 환경의 시간대를 UTC 로 둔다.
- 동작: 두 결과에 `formatRefundOutcome` 을 부른다.
- 관측 결과: 열람 거절 줄에 `거절: 열람함` 과 `열람 시각: 2026-11-02T12:00:00+09:00` 이 있다. 기간 거절 줄에 `거절: 기간 지남`, `결제 확인 시각: 2026-11-02T10:00:00+09:00`, `168시간 경계 시각: 2026-11-09T10:00:00+09:00`, `문의 접수 시각: 2026-11-09T10:00:01+09:00` 이 있다. 두 출력 모두 마지막 줄이 `JSON.parse` 로 읽히는 한 줄이고 사유와 같은 시각 값을 담는다. `run-refund` 에서 가져온 `formatKst(new Date('2026-11-02T01:00:00Z'))` 가 실행 환경 시간대와 상관없이 `2026-11-02T10:00:00+09:00` 이다.

### TC-open-to-unlock-024 배포 때 기존 결제 확인 기록만 배포 시각으로 채워지고 채운 기록은 환불이 거절된다
verifies: AC-open-to-unlock-018; oracle: integration

- 전제: 배포 시각 D = C + 30일. 구매 여섯. (a) luck-deep 결제 확인 C·열람 없음·`amount` 100(테스트 결제와 같은 꼴), (b) match-deep 결제 확인 D - 1시간·열람 없음·`amount` 9900(실구매와 같은 꼴), (c) 결제 확인 전, (d) 결제 확인 C·`openedAt` = C + 1시간, (e) 결제 확인 D + 1분·열람 없음, (h) luck-deep 결제 확인 정확히 D·열람 없음.
- 동작: `backfillOpenedAt(D, { store })` 를 부르고 한 번 더 부른다. 이어 (b) 에 문의 접수 시각 D + 1시간, 시계 D + 2시간으로 `runRefund` 를 부른다(배포 뒤 문의이고 결제 확인 뒤 168시간 안이라 열람 시각 말고는 거절할 까닭이 없다).
- 관측 결과: 첫 호출이 `{ updated: 2 }` 이고 (a)·(b) 의 `openedAt` 이 D 다(테스트 결제와 실구매를 가르지 않는다). (c)·(d)·(e)·(h) 는 모든 칸이 그대로다. (h) 는 ADR-0003 2절 배포 순서 4 의 `paid_at < D` 조건대로 채우지 않는다(ADR-0003 N절). 두 번째 호출이 `{ updated: 0 }` 이다. 환불은 `rejected` 이고 `decision.reason` 이 `opened`, `decision.openedAt` 이 D 이며 `cancel` 이 0회이고 (b) 의 `snapshot` 이 환불 실행 전과 같다. SQL 조건은 TC-open-to-unlock-042 가 같은 픽스처로 본다.

### TC-open-to-unlock-025 미열람 비율 계산이 AC 픽스처에서 분모 20·미열람 3·15%·판정함을 낸다
verifies: AC-open-to-unlock-019; oracle: integration

- 전제: 배포 시각 D = `2026-11-01T10:00:00+09:00`(C - 1일), 측정 시각 M = `2026-12-01T00:00:00+09:00`. `PurchaseTimes` 23행. D 뒤에 결제가 확인된 행(결제 확인 시각 C 부근, 모두 M - 168시간보다 앞선다): 결제 확인 뒤 168시간 안에 연 17행, 열지 않은 1행, 열지 않고 환불된 1행, 결제 확인 + 200시간에 연 1행. 결제 확인 시각이 M - 100시간인 1행. D 전에 결제가 확인돼 `openedAt` = D 로 채워진 2행: 결제 확인 D - 3일(168시간 안에 채워짐) 1행, 결제 확인 D - 10일(168시간이 지난 뒤 채워짐) 1행.
- 동작: `computeUnopenedRate(rows, M, D)` 와 `formatUnopenedRate` 를 부른다. 이어 D 뒤 168시간 안에 연 행 하나를 빼고 다시 부른다.
- 관측 결과: 첫 결과가 `denominator` 20, `unopened` 3, `ratePercent` 15, `verdict` `judged` 이고 `deployedAt`·`measuredAt` 이 넣은 D·M 이다. D 전 2행은 분모와 미열람 어디에도 들지 않는다(들면 분모 22 나 미열람 4 가 나온다). 출력 첫 줄에 D 와 M 이 `+09:00` 꼴로 있고 출력에 `판정함` 이 있다. 두 번째 결과는 `denominator` 19, `unopened` 3, `ratePercent` 15.79, `verdict` `not_judged` 이고 출력에 비율과 `판정 안 함` 이 있다. `MIN_DENOMINATOR` 가 20, `UNOPENED_WINDOW_MS` 가 604800000 이다. 출력 마지막 줄이 `JSON.parse` 로 읽히는 한 줄이다.

### TC-open-to-unlock-026 미열람 비율의 168시간 경계는 정각을 안으로 센다
verifies: AC-open-to-unlock-019; oracle: integration

- 전제: TC-open-to-unlock-025 의 D·M. 결제 확인 시각이 정확히 M - 168시간인 행 하나, M - 168시간 + 1밀리초인 행 하나. 결제 확인 + 정확히 168시간에 연 행 하나와 + 168시간 1밀리초에 연 행 하나(둘 다 결제 확인 M - 200시간). 결제 확인 시각이 정확히 D 인 열지 않은 행 하나와 D + 1밀리초인 열지 않은 행 하나. 결제 확인 시각이 null 인 행 하나. luck-deep·match-deep 밖 상품은 `PurchaseTimes.product` 타입이 막으므로 넣지 않는다. 분모가 없는 행 집합 하나.
- 동작: 경계마다 그 행만 담은 집합으로 `computeUnopenedRate(rows, M, D)` 를 부른다.
- 관측 결과: M - 168시간 행은 분모에 들고 + 1밀리초 행은 들지 않는다. 정각에 연 행은 미열람이 아니고 1밀리초 뒤에 연 행은 미열람이다(용어집 refund_window 의 정각 포함과 같은 경계). 결제 확인 시각이 정확히 D 인 행은 분모에 들지 않고 D + 1밀리초 행은 분모와 미열람에 든다(ADR-0003 6절 `paymentConfirmedAt > deployedAt`, N절). 결제 확인 시각이 null 인 행은 분모에 들지 않는다. 분모 0 이면 `ratePercent` 가 null 이고 `verdict` 가 `not_judged` 다.

### TC-open-to-unlock-027 약관 절은 세 문장을 담는다
verifies: AC-open-to-unlock-020; oracle: widget

- 전제: `OPEN_STEP_TERMS_MESSAGES_KO` 의 네 칸이 UXDR-0002 2절 약관 절 제목·문장 1·2·3 과 글자 그대로 같은지 먼저 확인한다. `getOpenStepTermsMessages('ko')` 와 없는 로캘 `getOpenStepTermsMessages('xx')` 가 그 값과 같다.
- 동작: `<OpenStepTermsSection messages={OPEN_STEP_TERMS_MESSAGES_KO} />` 을 렌더한다.
- 관측 결과: `ux.open_to_unlock.03.open_terms`(`section`) 안에 `.open_terms_heading`(`h2`) 텍스트 "유료 리포트 열어보기와 환불", `.clause_open_start`·`.clause_refund_window`·`.clause_toc_preview`(`p`) 의 텍스트가 약관 문장 1·2·3 과 글자 그대로 같고 이 순서로 놓인다.

### TC-open-to-unlock-028 운영 배포본의 환불 정책 페이지가 세 문장을 담는다
verifies: AC-open-to-unlock-020; oracle: device_manual

- 전제: 열어보기 단계와 개정 약관이 운영에 배포됐다.
- 동작: 사람이 운영 도메인의 환불 정책 페이지(`apps/web/app/[locale]/legal/[slug]/page.tsx` 의 환불 정책 slug, `ko`)를 브라우저로 연다.
- 관측 결과: 기존 환불 조항 뒤에 "유료 리포트 열어보기와 환불" 절이 있고 약관 문장 1·2·3 이 모두 보인다. 서명(SGN)에 페이지 URL, 확인 시각, 배포 커밋을 적는다.

### TC-open-to-unlock-029 열어보기 배포 체크리스트가 개정 약관·지침 대조 두 항목을 담고 배포 시각에 둘 다 확인됐다
verifies: AC-open-to-unlock-021; oracle: device_manual

- 전제: 열어보기 단계가 운영에 배포됐다(ADR-0003 2절 배포 순서 5 가 끝남).
- 동작: 사람이 이 에픽의 배포 체크리스트(ADR-0003 2절·6절, Source `.planning/epics/open-to-unlock/deploy-checklist.md`. 경로는 S4a 가 맞춘 위치)를 연다.
- 관측 결과: 열어보기 단계 운영 배포 항목에 배포 시각 D 와 채우기 스크립트의 바꾼 행 수와 새 코드가 선 시각이 있다. 개정 약관 운영 배포 항목과 지침 대조 완료 항목이 있고 둘 다 상태가 확인됨이며 확인 시각이 오프셋이 붙은 ISO 8601 이다. 지침 대조 완료의 확인 시각은 D 보다 앞서고 개정 약관 운영 배포의 확인 시각은 D 보다 늦지 않다. 대조 미충족 요건의 보강안 준비 항목은 TC-open-to-unlock-039 가 본다. 서명에 체크리스트 위치, D, 두 확인 시각을 적는다.

### TC-open-to-unlock-030 지침 대조 기록이 조항·요건별 판정·열어보기 단계 운영 배포 전 날짜를 담는다
verifies: AC-open-to-unlock-022; oracle: device_manual

- 전제: 열어보기 단계가 운영에 배포됐다. 배포 시각 D 는 TC-open-to-unlock-029 의 체크리스트 값이다.
- 동작: 사람이 체크리스트 지침 대조 완료 항목의 근거 칸이 가리키는 지침 대조 기록을 연다.
- 관측 결과: 대조한 공정위 디지털 콘텐츠 청약철회 지침 조항, 고지 요건 판정, 시험 사용 요건 판정(각각 충족·미충족), 대조 날짜가 있고 대조 날짜가 D 보다 앞선다(날짜만 적혔으면 D 의 KST 날짜보다 이르거나 같고, 같은 날이면 체크리스트의 지침 대조 완료 확인 시각이 D 보다 앞선다). 서명에 기록 위치, 대조 날짜, D 를 적는다.

### TC-open-to-unlock-031 월 측정 시각(1일 00:00 KST)으로 미열람 비율 도구가 정의대로 돈다
verifies: AC-open-to-unlock-023; oracle: integration

- 전제: 배포 시각 문자열 `2026-11-01T10:00:00+09:00`, 측정 시각 문자열 `2026-12-01T00:00:00+09:00`. D 뒤에 결제가 확인된 분모 25·미열람 5(20%)인 행 집합과 분모 25·미열람 6(24%)인 행 집합. 두 집합 모두에 D 전에 결제가 확인되고 `openedAt` = D 인 행 3개(그 가운데 2개는 결제 확인 뒤 168시간이 지난 뒤 채워진 것)를 더한다. 실행 환경 시간대 UTC.
- 동작: 두 시각 문자열을 운영 도구와 같은 `parseIsoWithOffset` 으로 읽어 `computeUnopenedRate(rows, measuredAt, deployedAt)` 와 `formatUnopenedRate` 를 부른다. `parseIsoWithOffset('2026-12-01T00:00:00')`(오프셋 없음)도 부른다.
- 관측 결과: `measuredAt` 이 `2026-11-30T15:00:00Z`, `deployedAt` 이 `2026-11-01T01:00:00Z` 다. 앞 집합은 분모 25·`ratePercent` 20·`judged`, 뒤 집합은 분모 25·24·`judged` 다(D 전 행이 들지 않는다). 출력 첫 줄에 배포 시각과 측정 시각이 넣은 값 그대로(`+09:00` 꼴) 있어 사람이 체크리스트의 D 와 견줄 수 있고, 20% 이하 여부를 읽을 수 있게 출력에 비율과 분모가 있다. 오프셋 없는 값은 `IsoOffsetError` 를 던지고 그 `raw` 가 넣은 문자열이다. 이 TC 는 도구가 맞는지만 보고 운영 값은 TC-open-to-unlock-032 가 본다.

### TC-open-to-unlock-032 열어보기 단계 운영 배포 뒤 매달 미열람 비율이 20% 이하다
verifies: AC-open-to-unlock-023; oracle: device_manual

- 전제: 열어보기 단계 운영 배포 시각 D 뒤 첫 달 1일이 지났다. D 는 체크리스트(TC-open-to-unlock-029)에 마지막으로 적은 값이다.
- 동작: 사람이 운영자 터미널에서 `apps/web/scripts/ops/unopened-rate.ts --deployed-at <D> --measured-at <그 달 1일 00:00+09:00>` 을 실행한다.
- 관측 결과: 출력 첫 줄의 배포 시각이 체크리스트의 D 와 같다. 분모 20건 이상인 달의 비율이 20% 이하다. 분모 20건 미만이면 판정 안 함으로 적는다. 서명에 D, 측정 시각, 분모, 미열람 수, 비율, 판정을 적는다.

### TC-open-to-unlock-033 열람 뒤 환불 대조 계산이 열람 뒤 환불된 결제만 센다
verifies: AC-open-to-unlock-025; oracle: integration

- 전제: TC-open-to-unlock-025 의 D. `PurchaseTimes` 일곱 행. D 뒤에 결제가 확인된 다섯 행: 열람 뒤 환불(`refundedAt` > `openedAt`) 1행, 환불 뒤 열람 기록(`openedAt` > `refundedAt`) 1행, 열람만 1행, 환불만 1행, 처리 중 표시만 있고 환불 시각이 빈 1행. D 전에 결제가 확인된 두 행: 열람 뒤 환불 1행, 처리 중 표시만 있고 환불 시각이 빈 1행.
- 동작: `countRefundedAfterOpen(rows, D)` 와 `formatRefundAfterOpen` 을 부르고, D 뒤의 열람 뒤 환불 행을 뺀 집합에도 부른다.
- 관측 결과: 첫 결과가 `{ deployedAt: D, refundedAfterOpen: 1, claimedWithoutRefund: 2 }` 이고 두 번째가 `{ deployedAt: D, refundedAfterOpen: 0, claimedWithoutRefund: 2 }` 다. D 전의 열람 뒤 환불 행은 세지 않고 처리 중만 있는 행은 D 와 상관없이 센다(ADR-0003 6절). 출력 첫 줄에 D 가 `+09:00` 꼴로 있고 마지막 줄이 `JSON.parse` 로 읽히는 한 줄이다.

### TC-open-to-unlock-034 열어보기 단계 운영 배포 뒤 매달 열람 뒤 환불된 결제가 0건이다
verifies: AC-open-to-unlock-025; oracle: device_manual

- 전제: 열어보기 단계 운영 배포 시각 D 뒤 첫 달이 지났다. D 는 체크리스트(TC-open-to-unlock-029)에 마지막으로 적은 값이다.
- 동작: 사람이 운영자 터미널에서 `apps/web/scripts/ops/refunded-after-open.ts --deployed-at <D>` 를 실행한다.
- 관측 결과: 출력 첫 줄의 배포 시각이 체크리스트의 D 와 같고 열람 뒤 환불 수가 0 이다. 서명에 D, 실행 시각, 두 수(열람 뒤 환불, 처리 중만 있는 행)를 적는다.

### TC-open-to-unlock-035 문의가 168시간 안이면 스크립트를 200시간에 실행해도 환불된다
verifies: AC-open-to-unlock-027; oracle: integration

- 전제: 열지 않은 구매. 문의 접수 시각 C + 167시간. 시계 C + 200시간.
- 동작: `runRefund` 를 부른다.
- 관측 결과: `outcome` 이 `refunded` 이고 `cancel` 이 1회, 인자 `amount` 가 전액이다. `snapshot` 의 `refundedAt` 이 C + 200시간, `refundInquiryAt` 이 C + 167시간이다. 같은 구매·같은 문의 접수 시각으로 `decideRefund` 를 부르면 시계와 상관없이 `refund` 다.

### TC-open-to-unlock-036 문의 접수 시각 입력이 꼴에 맞지 않으면 아무것도 쓰지 않고 오류로 끝난다
verifies: AC-open-to-unlock-027; oracle: integration

- 전제: 열지 않은 구매. 시계 C + 10시간.
- 동작: `parseInquiryAt('2026-11-02T14:00:00')`(오프셋 없음)과 `parseInquiryAt('2026-11-02T14:00:00+09:00')` 을 부른다. `runRefund` 를 문의 접수 시각 C - 1분(결제 확인 앞), C + 11시간(시계 뒤)으로 부른다.
- 관측 결과: 오프셋 없는 값은 `RefundInputError` 이고 `code` 가 `inquiry_without_offset` 이다. 오프셋 있는 값은 `2026-11-02T05:00:00Z` 의 `Date` 다. 두 `runRefund` 는 `outcome` `error` 에 `code` 가 `inquiry_before_confirmation`·`inquiry_in_future` 이고 `exitCodeOf` 가 1 이다. `cancel` 이 0회이고 `snapshot` 이 실행 전과 같다.

### TC-open-to-unlock-037 문의 뒤 처리 전에 연 결제는 열람함으로 거절된다
verifies: AC-open-to-unlock-028; oracle: integration

- 전제: 문의 접수 시각 C + 10시간, `openedAt` = C + 11시간인 구매. 시계 C + 12시간.
- 동작: 실행 전 `snapshot` 을 떠 두고 `runRefund` 를 부른다.
- 관측 결과: `outcome` 이 `rejected` 이고 `decision.reason` 이 `opened`, `decision.openedAt` 이 C + 11시간이다. `cancel` 이 0회이고 `snapshot` 이 실행 전과 같다. `formatRefundOutcome` 출력에 `거절: 열람함` 이 있다.

### TC-open-to-unlock-038 판정과 처리 중 표시 사이에 열람이 생기면 열람함으로 거절되고 기록이 그대로다
verifies: AC-open-to-unlock-028; oracle: integration

- 전제: 열지 않은 구매. 문의 접수 시각 C + 10시간. 저장소를 감싸 `claimRefund` 가 불리기 직전에 같은 구매에 `markOpened(id, C + 11시간)` 이 먼저 끝나도록 한다.
- 동작: `runRefund` 를 부른다. 별도로 `claimRefund` 를 먼저 잡은 구매에 `markOpened` 를 부른다.
- 관측 결과: `runRefund` 가 `rejected`·`opened` 이고 `cancel` 이 0회이며 `refundClaimedAt` 이 null 이다. `claimRefund` 를 먼저 잡은 구매의 `markOpened` 는 `{ result: 'not_openable', reason: 'refund_in_progress' }` 이고 `openedAt` 이 null 이다. 어느 쪽이든 한 구매에 열람 시각과 환불 처리 중 표시가 함께 서지 않는다.

### TC-open-to-unlock-039 지침 대조가 미충족이면 보강안 준비가 확인되기 전에 열어보기 단계가 운영에 나가지 않는다
verifies: AC-open-to-unlock-029; oracle: device_manual

- 전제: 지침 대조 기록이 확정됐다. 열어보기 단계가 운영에 배포됐을 수도 아닐 수도 있다.
- 동작: 사람이 지침 대조 기록과 이 에픽의 배포 체크리스트(TC-open-to-unlock-029 와 같은 문서)를 함께 연다.
- 관측 결과: 대조 기록에 고지 요건이나 시험 사용 요건이 미충족으로 적혀 있으면 체크리스트에 대조 미충족 요건의 보강안 준비 항목이 있고 근거 칸이 그 요건을 메우는 CR 이나 새 에픽을 가리킨다. 열어보기 단계 운영 배포 항목에 D 가 적혀 있으면 D 가 보강안 준비 항목의 확인 시각보다 뒤다. 보강안 준비 항목이 확인됨이 아니면 열어보기 단계 운영 배포 항목도 확인됨이 아니다. 두 요건이 모두 충족이면 보강안 준비 항목이 해당 없음으로 적혀 있다. 서명에 대조 판정, 항목 상태, 확인 시각, D(있으면)를 적는다.

### TC-open-to-unlock-042 SQL 저장소의 조건부 갱신이 열람·환불 처리 중·채우기 조건대로 행을 바꾼다
verifies: AC-open-to-unlock-007, AC-open-to-unlock-018, AC-open-to-unlock-028; oracle: integration

- 전제: 같은 동작과 관측을 두 구현에 차례로 돈다. (가) 기존 시험 대역 `sqliteD1()`(`apps/web/lib/__tests__/sqliteD1.ts`. migrations 를 모두 적용한 메모리 SQLite)의 `prepare` 를 감싸 쓰기 문장을 기록하는 `D1Database` 로 `createD1PurchaseStore(db)` 를 만든다. (나) 임시 디렉터리로 `createFilePurchaseStore(dir)` 를 만든다. 행은 TC-open-to-unlock-024 의 여섯 구매(배포 시각 D = C + 30일)와 열기 전 구매 넷(p1·p2·p3·p4)이고 결제 확인은 `settled = 1`·`paid_at` 으로 둔다. p1~p4 는 luck-deep, 결제 확인 D + 1일(배포 뒤 결제라 채우기 대상이 아니다)이고 동작의 기준 시각 T 는 D + 2일이다. (가) 에만 두 행을 더 넣는다. (f) 결제 확인 C·열람 없음이고 상품 칸이 luck-deep·match-deep 밖인 행(상품 칸 이름은 ADR-0003 2절의 가정 `product_id` 를 TASK-0a 가 맞춘 이름), (g) 6 단계에서만 쓰는 따로 된 `sqliteD1()` 에 `paid_at` 을 `+09:00` 오프셋 문자열로 둔 luck-deep 결제 확인·열람 없음 행 하나(그 DB 의 유일한 행).
- 동작: (1) p1 에 `Promise.all` 로 `markOpened(p1, T)`·`markOpened(p1, T + 1ms)` 를 부르고 `findById(p1)` 을 두 번 읽는다. (2) p2 에 `claimRefund(p2, T)` 뒤 `markOpened(p2, T + 1분)` 을 부르고, 다시 `claimRefund(p2, T + 2분)` 을 부른다. (3) p3 에 `markOpened(p3, T)` 뒤 `claimRefund(p3, T + 1분)` 을 부른다. (4) `backfillOpenedAt(D)` 를 두 번 부른다. (5) 처리 중 표시가 선 p2 에 `completeRefund(p2, T + 3분, T - 1시간)` 을 부른다. p4 에 `claimRefund(p4, T + 3분)` 뒤 `releaseRefundClaim(p4)` 를 부르고 이어 `markOpened(p4, T + 4분)` 을 부른다. (6) (가) 에서만, 배포 시각 D' 를 `2026-12-02T01:00:00Z` 로 두고 (g) 의 `paid_at` 을 `2026-12-02T09:30:00+09:00`(D' 30분 앞, 문자열로 견주면 D' 보다 뒤)으로 둔 DB 에 `backfillOpenedAt(D')` 를 부른다.
- 관측 결과: (1) 결과가 `opened` 하나와 `already_opened` 하나이고 두 `openedAt` 과 두 번 읽은 값이 같다. (2) `markOpened` 가 `not_openable`·`refund_in_progress`, 두 번째 `claimRefund` 가 `claim_in_progress` 이고 p2 의 `openedAt` 이 null 이다. (3) `claimRefund` 가 `opened` 이고 p3 의 `refundClaimedAt` 이 null 이다. (4) TC-open-to-unlock-024 와 같이 첫 호출 `{ updated: 2 }`(a·b), 두 번째 `{ updated: 0 }` 이고 (c)·(d)·(e)·(h) 가 그대로다. p1~p4 도 그대로다(p1·p3 의 `openedAt` 은 (1)·(3) 의 값, p2·p4 의 `openedAt` 은 null). (가) 의 (f) 도 그대로다. (5) p2 의 `refundedAt` 이 T + 3분, `refundInquiryAt` 이 T - 1시간이고 `refundClaimedAt` 이 T 로 남으며 `openedAt` 이 null 이다. p4 는 `releaseRefundClaim` 뒤 `refundClaimedAt` 만 null 이 되고 다른 칸은 그대로이며, 이어 부른 `markOpened` 가 `opened` 이고 `openedAt` 이 T + 4분이다(처리 중 표시를 푼 구매는 다시 열 수 있다). (6) `{ updated: 1 }` 이고 (g) 의 `openedAt` 이 D' 다(시각 비교가 문자열이 아니라 `julianday` 로 됨, ADR-0001 리스크 표). (가) 의 감싼 `prepare` 기록에서 `markOpened`·`claimRefund`·`backfillOpenedAt` 이 쓰기 문장을 한 번씩만 친다. (가) 에서 `select opened_at, refund_claimed_at, refunded_at, refund_inquiry_at from purchases` 로 읽은 새로 쓴 시각 문자열이 모두 `Date.prototype.toISOString()` 꼴(UTC `Z`)이다(ADR-0001 2절). (가)·(나) 의 결과와 행 상태가 같다((f)·(g)·원문 문자열 확인은 (가) 만).

### TC-open-to-unlock-043 환불 전제 밖의 구매(결제 확인 전·환불됨·없음)는 취소 요청 없이 입력 오류로 끝난다
verifies: AC-open-to-unlock-014; oracle: integration

- 전제: 결제 확인 전 구매(`paymentConfirmedAt` = null), 환불된 구매(`refundedAt` = C + 5시간), 저장소에 없는 구매 id. 문의 접수 시각 C + 10시간, 시계 C + 11시간. 호출을 세는 `PaymentCanceller` 스텁.
- 동작: 셋 각각에 실행 전 `snapshot` 을 떠 두고 `runRefund` 를 부른다. 앞의 둘에는 `decideRefund` 도 부른다.
- 관측 결과: `outcome` 이 `error` 이고 `code` 가 차례로 `not_confirmed`·`already_refunded`·`not_found` 이며 `exitCodeOf` 가 1 이다. `decideRefund` 는 같은 `code` 의 `RefundInputError` 를 던진다. `cancel` 이 0회이고 `snapshot` 이 실행 전과 같다. AC-open-to-unlock-014 의 "열람 시각이 없는 구매" 전제가 결제 확인·환불 안 됨까지 갖춰야 취소가 나간다는 것을 경계 밖에서 본다(ADR-0002 2절 판정 1).

## 3. 비기능 검증

NFR 은 TC, CI 체크(CIC), 수동 검증 가운데 하나로 덮는다. 수동이면 PRD 의 그 NFR 링크 줄에 `verification: manual` 과 `verification-reason` 을 적는다.

- NFR-open-to-unlock-01·03 은 PRD 링크 줄에 `verification: manual` 과 사유가 있다. 그 AC(023·025)는 2절 TC-open-to-unlock-031~034 가 도구 시험과 운영 서명으로 덮는다.
- NFR-open-to-unlock-02·04 는 ADR-0003 7절 CIC-0001 이 checks 로 잇고 아래 두 TC 가 측정한다. 두 TC 는 인수 테스트 경로 아래 있어 CIC-0002 에서 돈다(CIC-0002 는 AC-open-to-unlock-024·026 을 checks 로 잇는다).

### TC-open-to-unlock-040 보호 경로 렌더 테스트가 본문을 내보낸 경로 0개를 보고한다
verifies: NFR-open-to-unlock-02, AC-open-to-unlock-024; oracle: integration

- 측정 방법: TC-open-to-unlock-016 의 호출기로 `OPEN_STEP_GUARDED_ROUTES` 전체를 luck-deep·match-deep 열기 전 구매 각각에 대해 돈다. 경로마다 본문 문장이 응답에 있거나 `loadReportSections` 가 불렸거나 호출기가 그 export 를 부르지 못했으면 새는 경로로 센다. 테스트는 끝에 `새는 경로 수: <n> / 전체 <m>` 한 줄을 출력하고 n 으로 판정한다.
- 기준값: n = 0. m 은 `OPEN_STEP_GUARDED_ROUTES.length × 2` 와 같다(빠진 경로 없이 다 돌았다는 확인). 대조군으로 같은 subjectId 를 연 상태로 결과·궁합 페이지를 부르면 본문 문장이 보여야 한다.

### TC-open-to-unlock-041 열기 전 구매 픽스처를 결과·궁합 페이지로 렌더한 본문 노출이 0건이다
verifies: NFR-open-to-unlock-04, AC-open-to-unlock-026; oracle: integration

- 측정 방법: 결제 확인·열람 시각 없음 픽스처를 luck-deep 셋, match-deep 셋(섹션 수가 다른 subjectId) 두고 결과 페이지·궁합 페이지 기본 export 로 렌더한다. 렌더마다 본문 문장이 보인 수를 세어 합계를 `본문 노출 건수: <n> / 렌더 <m>` 한 줄로 출력한다.
- 기준값: n = 0, m = 6. 같은 subjectId 를 연 상태로 렌더하면 본문 문장이 모두 보여야 한다(금지 목록이 비거나 모듈 대체가 닿지 않아 0 이 나오는 거짓 통과를 막는 대조군).

## 4. 실행 환경

- 테스트 루트: Product `pipeline.yaml` 의 `trace.test_roots` 와 같은 `test/`·`integration_test/` 다. widget TC 는 `test/acceptance/open-to-unlock/`, integration TC 는 `integration_test/acceptance/open-to-unlock/` 에 둔다. 둘 다 QA 소스 쓰기 범위(`test/acceptance/**`·`integration_test/acceptance/**`) 안이다.
- 인수 테스트 가르기: vitest 에는 태그가 없어 ADR-0003 7절대로 경로로 가른다. 경로에 `acceptance` 디렉터리가 든 파일이 `acceptance` 태그 파일이다. CIC-0002 가 `corepack pnpm test test/acceptance integration_test/acceptance` 로 돌리고 CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다.
- 실행기: vitest. widget TC 파일은 머리에 `// @vitest-environment jsdom` 을, integration TC 파일은 `// @vitest-environment node` 를 둔다. 공유 설정 파일 없이 테스트 파일 안에서 정한다(N절 7).
- `server-only`: 테스트 파일에서 `vi.mock('server-only', () => ({}))` 로 빈 모듈로 바꿔 `report-content`·`report-content-source` 를 부를 수 있게 한다.
- 시간대: integration TC 는 파일 머리에서 시각을 만들기 전에 `process.env.TZ = 'UTC'` 를 두어 `formatKst`·`parseIsoWithOffset` 이 실행 기기 시간대에 기대지 않음을 함께 본다.
- 시험 DB: TC-open-to-unlock-042 는 기존 시험 대역 `sqliteD1()`(Node 내장 SQLite, 새 의존성 없음)과 임시 디렉터리 파일 저장소를 쓴다(ADR-0001 2절). 운영 D1 과 같은 SQLite 방언이다.
- 도구 판: Node, vitest, React Testing Library, jsdom 판은 Source lockfile 과 기존 고정 판을 따른다. 기기 수동 확인(device_manual)은 데스크톱 Chrome 최신 안정판 한 대로 한다.
- 외부 호출: 결제 대행사와 운영 저장소에는 닿지 않는다. 모든 자동 TC 는 `PaymentCanceller` 스텁과 메모리 저장소나 `sqliteD1()`·임시 파일 저장소를 쓰고, 기존 코드가 외부로 나가는 경로(서버 액션)는 전역 `fetch` 대체로 막는다.

## 5. 회귀 보존

- 결과·궁합 페이지의 기존 테스트: 결제 확인 전·환불됨·구매 없음은 `unchanged` 로 기존 렌더를 지나야 한다(PRD 5절, TC-open-to-unlock-003). 기존 페이지 테스트가 깨지면 기존 동작을 바꾼 것이다.
- payment-launch TASK-4(PR #8) 환불 스크립트 테스트: 판정 규칙과 `--inquiry-at` 필수 인자가 이 에픽에서 바뀌므로 그 테스트의 기대값은 ADR-0002 에 맞춰 고쳐야 한다. 열람·기간과 상관없는 부분(결제 대행사 호출 꼴, 입력 구매 id 검증)은 그대로 통과해야 한다.
- payment-launch TASK-5(PR #9) 약관 페이지 테스트: 기존 환불 조항은 그대로 있고 그 뒤에 열어보기 절이 더해져야 한다.
- 서버 액션 `unlockReport`·`confirmPayment` 와 결제 복귀 경로의 기존 테스트: 이 에픽은 시그니처를 바꾸지 않는다(ADR-0001 6절). 반환값 꼴과 리다이렉트 목적지가 바뀌지 않아야 한다(UXDR-0001 3절).

## N. Notes

1. 이번 판에서 ADR 갱신을 따라 고친 것: 경로 머리를 `src/` 에서 `apps/web/` 로 옮겼다. 서버 액션·결제 복귀 경로 호출을 `GuardedRoute.module`·`exportName` 과 6절의 `unlockReport`·`confirmPayment`·`GET` 시그니처로 적었다(옛 N절 1). 페이지·opengraph 의 `params: Promise<…>` 꼴(옛 N절 2), 문구 prop `OPEN_STEP_MESSAGES_KO`·`OPEN_STEP_TERMS_MESSAGES_KO`(옛 N절 3), SQL 조건을 보는 TC-open-to-unlock-042(옛 N절 4. 처음에는 pg-mem 위 `createSqlPurchaseStore` 였고 N절 4 대로 `sqliteD1()` 위 `createD1PurchaseStore` 와 `createFilePurchaseStore` 로 바뀌었다), `report-content-source` 모듈 대체 픽스처(옛 N절 5), `ratePercent` 반올림 15.79(옛 N절 8), `parseIsoWithOffset`(TC-open-to-unlock-031), 태그 대신 경로로 가르는 인수 테스트 선택(ADR-0003 7절)을 반영했다. TC-open-to-unlock-040·041 번호는 바꾸지 않고 새 TC 를 042 로 더했다.
2. `unlockReport(_prev, formData)` 의 `FormData` 필드 이름이 ADR-0001 6절에 없다. ADR-0001 N절(2026-10-11 22:40 반복)이 이 요청을 받아 S4a TASK-0a 가 기존 `unlockReport` 테스트의 입력 꼴을 읽어 그 N절에 적기로 했다. TASK-0b 는 그 줄을 그대로 쓴다. TC-open-to-unlock-016 은 반환값에 본문이 없고 `loadReportSections` 가 불리지 않는지를 보므로 필드가 틀려도 거짓 실패는 없지만, 픽스처 구매를 가리키지 못하면 그 경로의 시험이 얕아진다.
3. `confirmPayment` 는 결제 대행사 확인을 부를 수 있으나 그 포트가 6절에 없다. 2와 같이 TASK-0a 가 결제 확인 모듈 경로를 ADR-0001 N절에 적는다. 그때까지 TC-open-to-unlock-016 은 전역 `fetch` 를 막아 외부 호출을 끊고 반환값만 본다. 기존 결제 클라이언트가 `fetch` 밖의 길(SDK 소켓 등)로 나가면 TASK-0b 가 TASK-0a 가 적은 그 모듈을 대체한다.
4. 2026-10-11 ADR-0001 이 운영 DB 를 D1(SQLite)로 바로잡아 TC-open-to-unlock-042 의 시험 DB 를 pg-mem 에서 기존 `sqliteD1()` 로 바꾸고 로컬 파일 저장소 구현도 같은 TC 로 돌리게 했다. `sqliteD1()` 도 한 프로세스 안에서 문장이 차례로 돌아 TC-open-to-unlock-042 는 SQL 조건과 반환 행을 보고, 동시 요청 원자성은 갱신 한 문장이라는 구조(ADR-0001 2절)에 기댄다.
5. 페이지 기본 export 를 `react-dom/server` 로 HTML 로 만드는 일은 페이지 안에 다른 async 서버 컴포넌트가 있으면 스트리밍 렌더(`renderToReadableStream`)가 필요할 수 있다. 어느 것을 쓰든 TC 의 관측(HTML 문자열)은 같다.
6. device_manual TC 가운데 TC-open-to-unlock-032·034 는 열어보기 단계 운영 배포(D) 뒤 한 달이 지나야 서명할 수 있다. AC-open-to-unlock-023·025 의 상위 NFR 우선순위가 각각 should·must 이고 AC-open-to-unlock-025 는 must 라 S5 출구(must AC 전부 pass 또는 면제)와 때가 맞지 않는다. TC-open-to-unlock-028·029·030 도 열어보기 단계 운영 배포(ADR-0003 2절 배포 순서 5) 뒤에야 서명할 수 있어 S5 안에서 서명할 수 있는지는 운영 일정에 달렸다. TC-open-to-unlock-039 는 지침 대조 기록이 확정되면 배포 전에도 서명할 수 있다. PO 가 S5 에서 면제(WVR)로 둘지, 서명 시점을 따로 정할지 판단해야 한다(상류 확인 요청).
7. Product `pipeline.yaml` 의 QA 소스 쓰기 범위에 `dart_test.yaml`·`flutter_test_config.dart` 가 들어 있다. 이 프로젝트 스택은 nextjs 라 맞지 않는다. 이 계획은 vitest 공유 설정 파일을 쓰지 않고 파일 머리 주석·`vi.mock`·`process.env.TZ` 로 환경을 정해 QA 범위 안에서 끝나게 했다. 그래도 범위 줄은 사람이 고쳐야 한다.
8. AC-open-to-unlock-018 의 "테스트 결제 포함" 은 `PurchaseRecord` 에 테스트 결제 표시가 없어서 채우기가 결제를 가리지 않는다는 뜻으로 읽었다. TC-open-to-unlock-024 는 소액 결제를 하나 넣어 제외가 없음을 본다.
9. 환불 스크립트 CLI 진입점 경로는 ADR-0002 N절대로 비어 있다. 이 계획은 `runRefund`·`formatRefundOutcome`·`exitCodeOf`·`parseInquiryAt` 으로 진입점의 몸체를 덮고 인자 해석 자체는 시험하지 않는다. 운영 스크립트 셋(`apps/web/scripts/ops/`)도 같은 이유로 몸체 함수만 시험한다.
10. 구매자 아닌 사람의 접근 규칙은 PRD AC 가 없다. ADR-0001 2절·N절에 따르면 2026-10-11 확인이 끝났고 링크를 가진 사람은 누구나 본문 자리에 들어와 열어보기를 누를 수 있으며 사람이 그 규칙을 그대로 두기로 정했다. 그래서 이 계획은 구매자 아닌 사람을 막는 TC 를 두지 않는다. TC-open-to-unlock-017 은 `canView` 가 false 일 때 403·본문 없음·열람 시각 없음만 보고, `getReportAccess` 가 기존 페이지 판정과 같은지는 회귀 보존(5절)의 기존 페이지 테스트에 기댄다. ADR-0001 N절의 상류 확인 요청(사람 결정을 `questions.md` 에 남김)이 PRD 를 바꾸면 이 줄과 TC 를 다시 본다.
11. 채운 기록이 미열람 비율 분모·분자에 드는 문제(옛 ADR-0003 N절 상류 확인 요청)는 Q-open-to-unlock-19 답("배포 뒤 결제만 센다")으로 닫혔다. TC-open-to-unlock-025·026·031·033 이 D 전 기록을 픽스처에 넣어 빠지는지 본다.
12. 2026-10-11 S3 재실행(22:40) QA 반복 1: 직전 findings 는 없었다. 현재 ADR 과 맞춰 고친 것: TC-open-to-unlock-042 에 상품 거르기 행 (f) 와 오프셋 꼴 `paid_at` 의 `julianday` 비교 단계 (6), 새로 쓴 시각의 UTC `Z` 꼴 확인을 더했다(ADR-0001 2절·리스크 표, ADR-0003 2절 3). 환불 판정 1(결제 확인 전·환불됨·구매 없음)을 덮는 TC-open-to-unlock-043 을 더했다. TC-open-to-unlock-029 에 ADR-0003 의 넷째 체크리스트 항목이 TC-open-to-unlock-039 몫임을 적었다. N절 1·2·3·10 을 ADR-0001 N절의 최신 상태(D1·파일 두 구현, TASK-0a 가 채울 입력 꼴, 접근 규칙 확인 끝남)에 맞췄다.
13. 2026-10-11 S3 재실행(22:40) QA 반복 2: 반복 1 findings(TC-open-to-unlock-042|design-engineer-02)를 고쳤다. ADR-0003 2절 3 의 채우기 조건은 `refund_claimed_at` 을 거르지 않아, p1~p3 의 결제 확인 시각을 정하지 않으면 처리 중인 p2 가 채워져 (4) 가 `{ updated: 3 }` 이 될 수 있었다. p1~p4 의 결제 확인을 D + 1일, 기준 시각 T 를 D + 2일로 정해 채우기 대상에서 빼고 (4) 에서 그대로인지 본다. (5) 는 처리 중 행이 p2 하나뿐이던 것을 p4 를 더해 `completeRefund`(p2)와 `releaseRefundClaim`(p4)을 따로 부르게 하고 기대값을 칸마다 적었다. 채우기가 처리 중·환불된 기존 행도 바꾸는 것은 ADR-0003 의 결정대로 두었다. 배포 전에는 처리 중 표시가 없고, 배포 전에 환불된 행은 `openedAt`(D)이 `refundedAt` 보다 뒤라 TC-open-to-unlock-033 의 열람 뒤 환불 수에 들지 않는다.
14. 2026-10-12 S3 재실행 QA 반복 1: 직전 findings 는 없었다. 승인된 PRD(2026-10-11 결정, 기준점을 운영 첫 실결제에서 열어보기 단계 운영 배포 D 로 옮김)와 ADR-0003 갱신에 맞춰 고친 것: TC-open-to-unlock-029·030·039 를 payment-launch TASK-6 체크리스트에서 이 에픽의 배포 체크리스트(ADR-0003 2절)와 D 기준으로 바꿨다(AC-open-to-unlock-021·022·029). TC-open-to-unlock-032·034 의 전제와 명령에 `--deployed-at` 을 더했다(AC-open-to-unlock-023·025). TC-open-to-unlock-025·026·031·033 을 `computeUnopenedRate(rows, measuredAt, deployedAt)`·`countRefundedAfterOpen(rows, deployedAt)`·`formatRefundAfterOpen` 시그니처로 고치고 AC-open-to-unlock-019 의 D 전 기록 2건과 D 경계(`paymentConfirmedAt = D` 는 빠짐)를 넣었다. TC-open-to-unlock-024 에 테스트 결제와 실구매 꼴을 함께 두고 결제 확인이 정확히 D 인 행 (h) 를 더했으며, 채운 기록의 환불을 배포 뒤 문의·168시간 안으로 실행해 거절 까닭이 열람 시각뿐이게 했다(AC-open-to-unlock-018 끝 문장). TC-open-to-unlock-042 는 (h) 를 함께 본다. 옛 N절 11 은 Q-open-to-unlock-19 답으로 닫혀 고쳐 적었다. 12·13 의 "ADR-0003 2절 3" 은 당시 판의 번호이고 지금 판의 배포 순서 4(채우기)다.
```

## 3. UX Key 와 문구 상수의 출처

공통 규칙이 말하는 "레지스트리의 Key 문자열" 과 "UXDR-0002 2절 표" 는 `.planning/epics/open-to-unlock/brief.md` 5절(5.1~5.5)에 원문이 옮겨져 있다. 테스트 상수는 그 절에서 읽는다.

## 4. 테스트 계획 N절 2·3 이 TASK-0a 에 맡긴 값

S4a 계획 세션이 2026-10-12 Source 를 읽어 미리 적는다. TASK-0a 가 PR 대응표에서 다시 확인하고 다르면 그 값을 따른다(`context/TASK-0a.md` 4절).

- `unlockReport` 의 `FormData` 필드: `locale`·`productId`·`targetId`·`consent`(`"on"`). 픽스처 구매는 `productId` = 상품, `targetId` = subjectId 로 가리킨다. 함수 끝의 `revalidatePath` 때문에 `next/cache` 대체가 필요할 수 있다.
- `confirmPayment` 의 결제 확인 모듈: `@/lib/purchase` 의 `paymentAdapter().confirm(...)`. 외부 호출이 `fetch` 밖으로 나가면 이 모듈을 대체한다.

## N. Notes

- 2026-10-12 재계획: 테스트 계획 새 판(TC-open-to-unlock-043 추가, TC-024·025·026·029·030·031·032·033·034·039·042 변경)으로 2절을 바꾸고 4절을 더했다.
