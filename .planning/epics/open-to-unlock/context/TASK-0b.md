<!-- template: null -->
---
doc-type: task-context
template-version: null
created: 2026-10-10
last-reviewed: 2026-10-22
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

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 승인된 테스트 계획 `epics/open-to-unlock/test-plan.md`(S4a 입력 사본 sha256 `87aee799b3553bcb34b801886b76217a0d77563cb82766a82367ae9158971635`, 승인 blob 은 `brief.md` 4절)의 머리말 규칙과 1~5절·N절을 원문 그대로 옮긴 사본이다. TASK-0b·TASK-0d 와 모든 구현 task 의 V 가 가리키는 TC 본문은 여기서 읽는다. 원문과 이 사본이 다르면 원문(Product)이 이긴다. 시그니처는 `context/TASK-0a.md` 3절에 있다.

## 1. 머리말 규칙 원문

```text
S3 설계에서 QA 가 쓴다. 입력은 PRD, UXDR, UX Key 레지스트리, ADR 시그니처 절이고 구현 코드는 보지 않는다.
TC 항목은 `### <TC ID> 제목` 줄로 시작하고 제목줄 바로 다음 줄(빈 줄 없이)에 링크 줄을 둔다.
`verifies` 는 AC·NFR 만 가리킨다. REQ 를 바로 가리키지 않는다. `oracle` 은 필수이고 값은 widget·integration·golden·device_manual 가운데 하나다.
코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-open-to-unlock-001 luck-deep 열기 전 리포트 자리에 본문이 없다', ...)`. 테스트 태그에는 두지 않는다.
oracle 이 device_manual 인 TC 는 테스트 이름 대신 사람이 남기는 서명(SGN)이 앵커다.
지금 동작이 그대로인지 보는 새 TC(예: 이관 전후 같은 값)는 인수 테스트를 쓰자마자 green 이다. 그런 TC 에만 링크 줄 끝에 `; baseline: green` 을 붙인다. 작성 task 검증의 red-first 가 S3 승인본의 이 칸을 보고 green 을 받아 준다. 동작을 바꾸는 TC 에는 붙이지 않는다.
ID 꼴과 링크 키의 정본은 `references/sdlc-trace-schema.toml` 이다.
```

## 2. 본문 원문

```text
## 1. 범위와 전략

이 에픽의 위험은 다섯이다. 열람 시각 없이 본문이나 궁합 유료 항목이 응답에 담기는 누출(REQ-open-to-unlock-009·023), 열람 시각이 두 번 쓰이거나 열람한 결제가 환불되는 판정 오류(REQ-open-to-unlock-005·010), KST 날짜 단위 환불 기간의 한 끗 오류와 실행 환경 시간대에 따른 하루 어긋남(REQ-open-to-unlock-011·012·020), 결제한 브라우저가 아닌 곳의 열어보기가 막히는 회귀(REQ-open-to-unlock-021), 고지 문구가 빠지거나 버튼 뒤로 가거나 지목된 옛 문구가 남는 일(REQ-open-to-unlock-003·022·024·025·026), 약관·환불 정책의 지금 판 본문 기존 조항에 결제 기준 열림·제공 시작·청약철회 제한 문장이 남는 일(REQ-open-to-unlock-016. 한국 약관 판(KR.ko) 페이지만 보고 페이지 아래 「이전 판」 접힘의 지난 판 글은 빼고 본다, Q-open-to-unlock-31·35)이다. 그래서 서버 판정과 환불 판정은 ADR 6절의 함수를 의존성 주입으로 직접 부르는 integration TC 로 촘촘히 덮고, 조건부 갱신의 SQL 조건은 `createD1PurchaseStore` 를 기존 `sqliteD1()` 에 붙이고 같은 판정을 파일 구현에도 돌려 따로 덮고, 화면 상태 전환과 문구·순서는 widget TC 로 덮고, 운영 문서·운영 지표처럼 코드로 판정할 수 없는 AC 는 device_manual TC 로 사람 서명을 받는다.

| oracle | 이 계획에서의 뜻 | 쓰는 심볼(ADR 6절) |
|---|---|---|
| integration | Node 환경 프로세스 안에서 서버 모듈·route handler·페이지와 opengraph 기본 export·서버 액션·스크립트 순수 함수를 부르고 반환값·저장소 상태·응답 본문을 본다. 저장소는 `createMemoryPurchaseStore` 나 기존 시험 대역 `sqliteD1()` 위의 `createD1PurchaseStore`·임시 디렉터리 위의 `createFilePurchaseStore`, 시계는 고정 `Clock`, 결제 취소는 호출을 세는 `PaymentCanceller` 스텁, 접근 판정은 `ReportAccess` 스텁이나 실제 `getReportAccess()`, 리포트·궁합 유료 항목 원천은 `report-content-source`·`match-paid-items-source` 모듈 대체다. 결제 확인 칸 체크 시각 기록은 시험 도움 함수 `payWithConsentChecked` 를 `sqliteD1()` 과 `sqliteD1UpTo(4)` 에 돌리고 `tableColumns` 로 칸을 견준다 | ADR-0001·0002·0003·0004 6절 |
| widget | jsdom 에서 `OpenStepReport`·`OpenedReport`·`ReportArea`·`MatchPaidItemsView`·`OpenStepTermsSection`·`OpenStepClauseSentence`·`CheckoutOpenStepBlock`·`ContractDeliveryMethod` 와 시험 진입점 `checkoutScreenElement`·`contractScreenElement`·`refundPolicyPageElement`·`termsPageElement` 의 결과를 렌더하고 `[data-ux-key="..."]` 로 요소를 찾는다. 문구는 `OPEN_STEP_MESSAGES_KO`·`OPEN_STEP_TERMS_MESSAGES_KO`·`OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO`·`OPEN_STEP_CHECKOUT_MESSAGES_KO`·`OPEN_STEP_CONTRACT_MESSAGES_KO`·`getMatchPaidItemsLabels('ko')` 를 prop 으로 넘긴다. `fetch` 는 테스트가 바꿔 끼워 `openReport(..., deps)` 와 `httpStatusOf` 로 응답을 만들거나 지연·reject 한다 | 위 컴포넌트와 `uxKey`·`UX_KEY_ATTR`·`screenOf`·`openStepReducer`·`OPEN_STEP_RETIRED_PHRASES_KO`·`OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO`·`getOpenStepLegalClauseMessages`·`PREVIOUS_VERSIONS_UX_KEY`·`currentVersionBodyText` (ADR-0001·0003·0004 6절) |
| golden | 쓰지 않는다. 화면 배치는 와이어프레임 충실도라(UXDR-0001 N절) 픽셀 비교가 AC 를 더 덮지 않는다 | — |
| device_manual | 사람이 운영 배포본·운영 문서·운영 지표를 보고 `sdlc sign` 으로 서명한다 | — |

공통 규칙:

- 픽스처 리포트: 테스트 파일마다 `vi.mock('…/server/open-step/report-content-source')` 로 `getReportContentSource()` 가 픽스처 `ReportContent` 를 내는 `ReportContentSource` 를 돌려주게 한다. luck-deep 은 섹션 셋, match-deep 은 섹션 넷이고 섹션마다 `body` 는 서로 다른 문장 둘 이상이다. 픽스처에 없는 subjectId 는 `null` 이다(ADR-0001 2절).
- 픽스처 궁합 유료 항목: `vi.mock('…/server/open-step/match-paid-items-source')` 로 `getMatchPaidItemsSource()` 가 match-deep subjectId 마다 `{ score: 87, cards: [{ kind: 'strength', text }, { kind: 'friction', text }], advice }` 를 내게 한다. 카드 문장과 조언 문장은 서로 다르고 10자 이상이며 리포트 픽스처 어디에도 없는 문장이다. 리포트 픽스처의 제목·섹션 제목에는 `getMatchPaidItemsLabels('ko')` 의 `strength`·`friction`·`adviceHeading` 값과 `score` 틀에서 `{score}` 앞 글자가 들지 않게 하고, 테스트 머리에서 이 전제를 단언한다.
- 본문 문장 금지 목록: 픽스처의 각 `body` 를 문장 단위로 나눈 목록(10자 이상 조각만)이다. 궁합 유료 항목 금지 목록은 픽스처의 카드 문장·조언 문장과 `score` 틀에 87 을 넣은 문자열이다. 응답 원문 문자열과 HTML 에서 뽑은 텍스트 둘 다에서 찾는다. HTML 이스케이프로 문자열이 달라져 놓치는 일을 막기 위해서다.
- 본문 읽기 감시: 누출 TC 는 `report-content` 모듈의 `loadReportSections`·`loadMatchPaidItems` export 를 `vi.spyOn` 으로 감싸 호출 수를 센다. 열람 시각이 없는 구매의 요청 동안 호출 수가 0 이어야 한다. opengraph 이미지처럼 응답이 바이너리라 문장을 찾을 수 없는 경로는 이 감시가 오라클이다.
- 운영 저장소 대체: 페이지·opengraph·route handler·서버 액션은 `deps` 를 받지 않으므로 `purchase-store` 모듈의 `getPurchaseStore` 를 메모리 저장소를 돌려주도록 모듈 대체한다. `report-access` 모듈의 `getReportAccess` 는 TC 가 따로 적지 않으면 언제나 허용하는 스텁으로 대체하고, 두 세션 TC 는 대체하지 않고 실제 구현을 쓴다(아래 두 세션).
- 두 세션: AC 가 "결제한 브라우저와 결제 기록이 없는 다른 브라우저 세션" 을 말하는 TC 는 세션 P 와 세션 O 를 둔다. 세션 O 는 쿠키와 요청 헤더가 비어 있다. 세션 P 는 기존 결제 흐름이 결제한 브라우저에 남기는 쿠키(ADR-0001 2절의 기존 소유자 판정 `isOwner` 가 읽는 것)를 담는다. 페이지·opengraph 는 `next/headers` 의 `cookies()`·`headers()` 를 모듈 대체해 세션을 정하고, route handler·`openReport` 에는 그 쿠키를 `cookie` 헤더로 담은 `Request`(P)와 헤더 없는 `Request`(O)를 넘긴다. P 쿠키의 이름·값은 ADR-0001 6절에 없어 S4a TASK-0a 가 ADR-0001 N절에 적은 값을 쓴다(N절 15). 두 세션 TC 는 관측 결과 말고도 두 세션의 `report_area` HTML 이 글자 그대로 같은지 본다.
- 페이지·opengraph 기본 export 는 `{ params: Promise.resolve({ locale: 'ko', id: subjectId }) }` 로 부른다. 페이지 결과는 `react-dom/server` 로 HTML 문자열로 만든다.
- UX Key 는 `uxKey(screen, element)` 로 만든 문자열과 레지스트리의 Key 문자열(`uxkey:` 를 뗀 값)을 둘 다 상수로 두고 같은지 먼저 확인한 뒤 쓴다. 04·05·03 화면 Key 는 `uxKey` 의 화면 타입 밖이라 레지스트리 문자열 상수를 그대로 쓴다. 레지스트리와 구현이 어긋나면 그 단계에서 실패한다.
- 문구 판정의 정본은 UXDR-0002 2절 표(리포트 자리·약관 새 절), UXDR-0003 2절 표(누구나 열기 고지·결제 화면·계약 내용 화면), UXDR-0004 2절 표(약관·환불 정책 기존 조항의 고친 문장 넷과 "168시간" 을 갈 구절)다. 테스트는 표의 한국어 문구를 상수로 두고 메시지 모듈의 각 칸이 그 상수와 글자 그대로 같은지 먼저 확인한 뒤 렌더 결과와 견준다.
- 결제한 사람만 열 수 있다는 뜻의 금지 패턴 `PAYER_ONLY_PATTERNS`(테스트 안 상수): `/결제한 (브라우저|기기)에서만/`, `/결제한 (사람|분)만/`, `/구매자만/`, `/구매한 분만/`.
- 약관 판(AC-open-to-unlock-020·041, Q-open-to-unlock-34·35): 두 AC 는 한국 약관 판(KR.ko) 페이지만 본다. 자동 TC 는 `refundPolicyPageElement('ko')`·`termsPageElement('ko')` 로 KR.ko 판을 고른다(`ko` 가 KR.ko 판을 고른다는 것은 ADR-0003 2절의 가정이고 TASK-0a 가 라우트의 판 고르기 규칙을 ADR-0003 N절에 옮겨 적는다. 나라 값을 따로 읽어 인자가 더 필요하면 S4a 가 ADR-0003 으로 돌리고 TASK-0b 는 그 인자로 KR.ko 판을 고른다). 약관 TC 머리에서 `OPEN_STEP_LEGAL_EDITION` 이 `'KR.ko'` 인지 먼저 단언한다. 다른 나라·언어 약관 판 페이지는 어느 TC 도 판정하지 않는다(그 판에 다섯 문장이나 "168시간" 이 남아도 AC 를 어기지 않는다, PRD 5절). 다른 판이 그대로인지(ADR-0003 2절 결정)는 배포 전 확인 (3) 의 사람 확인(TC-open-to-unlock-029)이 본다.
- 약관 문구 파일(Q-open-to-unlock-36 답 "별도 파일 둘", ADR-0003 2절·6절): 새 절 문구는 `apps/web/i18n/legal/open-step-terms.json`, 고친 기존 조항 문구는 `apps/web/i18n/legal/open-step-legal.json` 에 있고 두 파일 모두 맨 위가 그 키를 칸으로 가진 객체 하나다. 한국 약관 판 본문 파일 `apps/web/i18n/legal/KR.ko.json` 은 이 에픽이 고치지 않고 고친 문장은 렌더할 때 갈아 낸다. 자동 TC 는 두 파일을 `JSON.parse` 로 읽어 키 집합과 값을 메시지 상수와 견주고(TC-open-to-unlock-027·061), `KR.ko.json` 을 읽은 값의 어느 글에도 새 절 문장·고친 문장이 없는지 본다(TC-open-to-unlock-061). 파일을 읽는 것은 데이터 파일 확인이고 구현 코드를 보는 것이 아니다.
- 지금 판 본문(AC-open-to-unlock-020·041, Q-open-to-unlock-31): 약관·환불 정책 페이지 렌더의 문장 있음·없음 판정은 렌더 결과(`render` 의 `container`)에 `currentVersionBodyText` 를 씌운 글(이하 지금 판 본문 글)로 한다. `title`·`aria-label` 값 검사와 아래 문장 나누기도 `[data-ux-key="${PREVIOUS_VERSIONS_UX_KEY}"]` 요소와 그 안을 뺀 요소만 본다. 이 도우미를 쓰기 전에 테스트 안에서 셋을 먼저 확인한다. (1) `PREVIOUS_VERSIONS_UX_KEY` 가 레지스트리 Key `uxkey:ux.open_to_unlock.03.previous_versions` 에서 `uxkey:` 를 뗀 값과 같다. (2) 손으로 만든 DOM 조각(접힘 Key 요소 안에 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO[0]`, 밖에 다른 문장)에서 결과가 밖 문장을 담고 안 문장을 담지 않으며, 호출 뒤 조각의 `textContent` 가 호출 전과 같다. (3) 접힘 Key 요소가 없는 조각에서 결과가 조각의 `textContent` 전체와 같다. 도우미가 빈 글을 내 거짓 통과하거나 접힘을 떼지 못해 거짓 실패하는 일을 막는다.
- 접힘 자리 확인(ADR-0003 리스크 표, UXDR-0004 2절): 약관·환불 정책 페이지 렌더마다 `ux.open_to_unlock.03.previous_versions` 요소가 0개나 1개다. 1개면 `.previous_versions_label` 이 1개 있고, 접힘 요소 안에 `open_terms`·`clause_*`·`refund_clause_*`·`terms_clause_*` Key 요소가 없으며, 문서 순서에서 그 Key 요소들이 모두 접힘 요소보다 앞이다(접힘은 페이지 아래이고 지금 판 본문을 감싸지 않는다). 0개면 페이지 전체가 지금 판 본문이고(ADR-0003 2절) 테스트가 그렇다고 한 줄 출력한다.
- 약관 문장 나누기와 때 패턴(AC-open-to-unlock-041): 페이지 렌더 결과에서 「이전 판」 접힘 요소와 그 안을 뺀 블록 요소(`p`·`li`·`dd`·`td`·`h1`~`h6`)마다 텍스트를 모아 마침표 뒤에서 나눈 조각을 문장으로 본다. 제공 시작·단순 변심 청약철회 제한을 말하는 패턴 `LEGAL_TIMING_PATTERNS`(테스트 안 상수)는 `/제공이 시작/`, `/단순 변심[^.]*청약철회[^.]*제한/`, `/단순 변심[^.]*청약철회[^.]*할 수 없/` 이고(AC-open-to-unlock-041 의 "단순 변심 청약철회 제한"), 때를 적는 표현 패턴 `TIME_MARKER_PATTERNS` 는 `/때(?!문)/`, `/뒤/`, `/후/`, `/즉시/`, `/동시에/`, `/순간/`, `/(끝나|되|하|누르)면/` 이다. 조각이 `LEGAL_TIMING_PATTERNS` 하나 이상과 `TIME_MARKER_PATTERNS` 하나 이상에 함께 맞을 때만 "때를 적은 문장"(이하 때 문장)으로 센다. 그래서 조항 제목 「청약철회가 제한되는 경우」(단순 변심도 때 표현도 없다)·「리포트가 열리는 때」(제공 시작·청약철회 표현이 없다)는 제목이 따로 된 요소에 있든 번호·괄호가 붙든 때 문장이 아니고, 때를 적지 않는 기존 Hold 문장(예: "디지털 콘텐츠 제공이 시작된 경우에는 관계 법령에 따릅니다.")도 세지 않는다. 고칠 대상 다섯 문장 가운데 때를 적는 셋(`OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO[1]`·`[2]`·`[4]`)과 UXDR-0004 2절의 고친 문장 가운데 `refundClauseOpenTiming` 둘째 문장·`refundClauseWithdrawalLimit`·`termsClauseWithdrawalLimit`, UXDR-0002 약관 문장 1 은 때 문장으로 세진다. 이 분류를 테스트 머리에서 먼저 단언한다(앞의 일곱 문장은 때 문장이고, 위 두 제목과 "제7조(청약철회가 제한되는 경우)" 와 예시 Hold 문장은 아니다). 분류가 비어 판정이 거짓 통과하거나 제목을 잡아 거짓 실패하는 일을 막는다. 결제 기준 표현 패턴 `PAYMENT_TIMING_PATTERNS` 는 `/결제가 끝나/`, `/결제와 동시에/`, `/결제하면 바로/` 다(ADR-0003 리스크 표의 검색어).
- 시각 픽스처: 환불 기간 TC(AC-open-to-unlock-014~017·027·030)는 AC 에 적힌 시각을 그대로 쓴다. 그 밖의 TC 는 기준 결제 확인 시각 C = `2026-11-02T10:00:00+09:00` 에서 더한 시각을 쓴다.

## 2. 테스트 케이스

### TC-open-to-unlock-001 luck-deep 열기 전 결과 페이지는 두 세션 모두 목차·안내·고지·버튼만 담고 본문 문장이 없다
verifies: AC-open-to-unlock-001; oracle: integration

- 전제: 메모리 저장소에 luck-deep 구매 하나(`paymentConfirmedAt` = C, `openedAt`·`refundedAt`·`refundClaimedAt` = null). `getPurchaseStore` 대체와 `loadReportSections` 감시를 건다. `getReportAccess` 는 실제 구현이다.
- 동작: `getReportView('luck-deep', subjectId, { store })` 를 부르고, 결과 페이지 기본 export(`apps/web/app/[locale]/result/[id]/page.tsx`)를 세션 P 와 세션 O 에서 각각 렌더해 HTML 문자열 둘을 얻는다.
- 관측 결과: 뷰의 `kind` 가 `pre_open` 이고 `sections`·`paidItems` 칸이 없다. 두 HTML 모두 `ux.open_to_unlock.01.report_area`·`.report_title`·`.toc_heading`·`.toc`·`.toc_item`·`.pre_open_notice`·`.anyone_opens_notice`·`.open_button` 이 있고 `.section_title`·`.section_body` 가 없다. 금지 목록의 본문 문장이 두 HTML 에 0건이고 요청 동안 `loadReportSections` 호출이 0회다. 두 세션의 `report_area` HTML 이 같다.

### TC-open-to-unlock-002 match-deep 열기 전 궁합 페이지는 두 세션 모두 목차·안내·고지·버튼만 담고 본문 문장이 없다
verifies: AC-open-to-unlock-002; oracle: integration

- 전제: TC-open-to-unlock-001 과 같되 상품이 match-deep 이다.
- 동작: `getReportView('match-deep', subjectId, { store })` 를 부르고 궁합 페이지 기본 export(`apps/web/app/[locale]/match/[id]/page.tsx`)를 세션 P 와 세션 O 에서 각각 렌더한다.
- 관측 결과: TC-open-to-unlock-001 의 관측을 화면 번호 `02` Key 로 같게 확인한다. `screenOf('match-deep')` 이 `'02'`, `screenOf('luck-deep')` 이 `'01'` 이다.

### TC-open-to-unlock-003 결제 확인 전·환불됨·구매 없음은 열기 전 표시가 아니다
verifies: AC-open-to-unlock-001, AC-open-to-unlock-002; oracle: integration

- 전제: 상품마다 구매 셋. 결제 확인 전(`paymentConfirmedAt` = null), 환불됨(`refundedAt` = C + 1시간), 저장소에 없는 subjectId. 환불 처리 중(`refundClaimedAt` = C + 1시간, `refundedAt` = null) 구매 하나.
- 동작: 넷 각각에 `getReportView` 를 부른다.
- 관측 결과: 앞의 셋은 `{ kind: 'unchanged' }` 다. AC 의 전제(결제 확인·환불 안 됨·열람 시각 없음) 밖의 구매가 열기 전 표시로 새지 않는다. 환불 처리 중인 구매는 ADR-0001 2절대로 `pre_open` 이다.

### TC-open-to-unlock-004 열기 전 목차와 연 뒤 섹션 제목은 개수·순서·문자열이 같다
verifies: AC-open-to-unlock-003; oracle: integration

- 전제: 상품마다 같은 subjectId 의 열기 전 구매 하나.
- 동작: `getReportView` 로 `pre_open` 뷰를 받고, `openReport` 로 연 뒤 다시 `getReportView` 로 `opened` 뷰를 받는다. `loadReportSectionTitles` 도 부른다. 열기 전에 결과·궁합 페이지를 세션 O 에서 렌더해 `toc_item` 텍스트 목록을 뽑는다.
- 관측 결과: `pre_open.toc`, `loadReportSectionTitles(...)`, `opened.sections.map(s => s.title)`, 세션 O 렌더의 `toc_item` 목록 네 배열이 엄격히 같다(길이·순서·문자열). `pre_open` 뷰 객체를 JSON 으로 직렬화한 문자열과 세션 O 렌더 HTML 에 금지 목록의 문장이 0건이다.

### TC-open-to-unlock-005 화면의 목차 항목 목록과 섹션 제목 목록이 같다
verifies: AC-open-to-unlock-003; oracle: widget

- 전제: TC-open-to-unlock-004 에서 얻은 두 뷰. match-deep 은 `paidItemsLabels={getMatchPaidItemsLabels('ko')}` 를 함께 넘긴다.
- 동작: `<ReportArea view={pre_open} messages={OPEN_STEP_MESSAGES_KO} />` 와 `<ReportArea view={opened} messages={OPEN_STEP_MESSAGES_KO} />` 를 각각 렌더한다.
- 관측 결과: 앞 렌더의 `ux.open_to_unlock.<NN>.toc_item` 요소 텍스트 목록(문서 순서)과 뒤 렌더의 `ux.open_to_unlock.<NN>.section_title` 요소 텍스트 목록이 같다. `toc` 요소는 `ol` 이고 `toc_item` 은 `li` 이며 그 안에 `a`·`button` 이 없다(UXDR-0001 2절). 앞 렌더에 `section_body` Key 요소가 없다. 뒤 렌더에서는 `document.activeElement` 가 첫 `section_title` 이 아니다(`focusFirstSection` 없음).

### TC-open-to-unlock-006 안내 문구는 단순 변심 한정을 담고 같은 리포트 자리 안에서 열어보기 버튼보다 앞에 있다
verifies: AC-open-to-unlock-004; oracle: widget

- 전제: 화면 01·02 각각의 `pre_open` 뷰 값. `OPEN_STEP_MESSAGES_KO.notice` 가 UXDR-0002 2절 열기 전 안내 문구 "열어보면 단순 변심으로는 환불할 수 없어요. 열어보기를 누르는 순간 리포트 제공이 시작돼요." 와 글자 그대로 같은지 먼저 확인한다. `getOpenStepMessages('ko')`·`getOpenStepMessages('xx')` 도 그 값과 같다.
- 동작: `<OpenStepReport product subjectId title toc messages={OPEN_STEP_MESSAGES_KO} />` 를 렌더한다.
- 관측 결과: `pre_open_notice` 와 `open_button` 이 모두 `report_area` 의 자손이다. `notice.compareDocumentPosition(button)` 에 `DOCUMENT_POSITION_FOLLOWING` 이 선다. 안내 문구 텍스트가 위 문구와 같고 "단순 변심" 을 담는다. 버튼 텍스트가 "열어보기", 목차 머리말 텍스트가 `OPEN_STEP_MESSAGES_KO.tocHeading` 이다. 리포트 자리 안 순서가 `report_title` → `toc_heading` → `toc` → `pre_open_notice` → `anyone_opens_notice` → `open_button` 이다(ADR-0001 2절).

### TC-open-to-unlock-007 열어보기는 요청 시작과 응답 사이의 서버 시각을 열람 시각으로 저장하고 본문을 돌려준다
verifies: AC-open-to-unlock-005; oracle: integration

- 전제: luck-deep 열기 전 구매 하나, `systemClock`, 언제나 허용하는 `ReportAccess` 스텁.
- 동작: 호출 직전 시각 t0 를 재고 `openReport({ product, subjectId }, request, { store, clock: systemClock, access })` 를 부른 뒤 t1 을 잰다. 같은 구매를 새로 두고 `POST`(`apps/web/app/api/open-step/open/route.ts`)에 본문 `{ product, subjectId }` 의 `Request` 를 보낸다(`getPurchaseStore`·`getReportAccess` 대체).
- 관측 결과: 결과가 `{ status: 'opened', sections, paidItems: null }` 이고 `sections` 가 픽스처 섹션과 같다. `httpStatusOf(result)` 가 200 이다. `store.snapshot(id).openedAt` 이 t0 이상 t1 이하다. route handler 응답은 상태 200 이고 JSON 본문이 같은 꼴이며 그 구매의 `openedAt` 도 요청 전후 시각 사이다.

### TC-open-to-unlock-008 버튼을 누르면 같은 리포트 자리가 본문으로 바뀌고 초점이 첫 섹션 제목으로 간다
verifies: AC-open-to-unlock-005; oracle: widget

- 전제: luck-deep `OpenStepReport` 를 렌더하고 `fetch` 를 `openReport(..., deps)` 결과로 `httpStatusOf` 상태 코드와 함께 응답하도록 바꿔 끼운다.
- 동작: `open_button` 을 누르고 응답을 기다린다.
- 관측 결과: `fetch` 가 `'/api/open-step/open'` 에 `POST`, 본문 `{ product, subjectId }` 로 한 번 불렸다. 같은 `report_area` 안에 `section_title`·`section_body` 가 섹션 수만큼 있고 `toc`·`pre_open_notice`·`anyone_opens_notice`·`open_button` 이 없다. `document.activeElement` 가 첫 `section_title` 이고 그 요소의 `tabindex` 가 `-1` 이다. 저장소의 `openedAt` 이 채워져 있다. `ux.open_to_unlock.01.match_paid_items` 는 문서에 없다.

### TC-open-to-unlock-009 두 번째 열어보기 요청은 열람 시각을 바꾸지 않고 본문을 준다
verifies: AC-open-to-unlock-006; oracle: integration

- 전제: 고정 시계 T 로 한 번 연 구매. 시계를 T + 1시간으로 옮긴다.
- 동작: 같은 구매에 `openReport` 를 다시 부른다. 저장소 단위로 `markOpened(id, T + 1시간)` 도 부른다.
- 관측 결과: `openReport` 가 `{ status: 'opened', sections }` 이다. `markOpened` 가 `{ result: 'already_opened', openedAt: T }` 다. `snapshot(id).openedAt` 이 T 그대로다.

### TC-open-to-unlock-010 두 세션에서 동시에 온 열어보기 요청 둘은 열람 시각 하나를 남긴다
verifies: AC-open-to-unlock-007; oracle: integration

- 전제: 상품마다 열기 전 구매 하나. 부를 때마다 1밀리초씩 늘어나는 시계. `getPurchaseStore` 대체, `getReportAccess` 는 실제 구현.
- 동작: `Promise.all` 로 route handler `POST` 를 세션 P 의 `Request` 와 세션 O 의 `Request` 로 동시에 보내고, 끝난 뒤 `snapshot` 을 두 번 읽는다. 따로 `Promise.all` 로 `markOpened` 두 번을 동시에 부른다.
- 관측 결과: 두 응답 모두 상태 200, `status: 'opened'` 이고 같은 `sections` 를 담는다. 두 `markOpened` 결과는 `opened` 하나와 `already_opened` 하나이고 두 `openedAt` 이 같다. 두 번 읽은 `openedAt` 이 같다. SQL 조건 자체는 TC-open-to-unlock-042 가 본다.

### TC-open-to-unlock-011 연 리포트를 두 세션에서 다시 요청하면 버튼·안내·고지 없이 본문이 보인다
verifies: AC-open-to-unlock-008; oracle: integration

- 전제: 상품마다 `openedAt` 이 있는 구매 하나. `getPurchaseStore` 대체, `getReportAccess` 는 실제 구현.
- 동작: `getReportView` 를 부르고 결과·궁합 페이지 기본 export 를 세션 P 와 세션 O 에서 각각 렌더한다.
- 관측 결과: 뷰가 `opened` 다. 네 HTML 모두 `section_title`·`section_body` Key 요소가 섹션 수만큼 있고 픽스처 본문 문장이 모두 있다. `toc`·`pre_open_notice`·`anyone_opens_notice`·`open_button` Key 와 안내 문구·고지 텍스트가 없다. 두 세션의 `report_area` HTML 이 같다.

### TC-open-to-unlock-012 열람 시각 저장이 실패하면 열람 시각이 비고 응답에 본문이 없으며 다시 열 수 있다
verifies: AC-open-to-unlock-009; oracle: integration

- 전제: 상품마다 열기 전 구매 하나. `store.failNext('markOpened')`.
- 동작: `openReport` 를 부르고, 실패 주입이 걷힌 상태로 한 번 더 부른다.
- 관측 결과: 첫 결과가 `{ status: 'error', code: 'store_failed' }` 이고 `httpStatusOf` 가 500 이다. 결과를 JSON 으로 직렬화한 문자열에 본문 문장과 궁합 유료 항목 금지 목록이 0건이다. 이때 `snapshot(id).openedAt` 이 null 이다. 두 번째 결과는 `opened` 이고 `openedAt` 이 채워진다.

### TC-open-to-unlock-013 저장 실패 응답을 받은 화면은 오류 문구와 누를 수 있는 버튼을 보이고 다시 누르면 열린다
verifies: AC-open-to-unlock-009; oracle: widget

- 전제: TC-open-to-unlock-012 의 저장소와 실패 주입. `fetch` 는 `openReport` 결과를 `httpStatusOf` 상태 코드로 돌려준다.
- 동작: `open_button` 을 누르고 응답을 기다린다. 다시 누른다.
- 관측 결과: 첫 응답 뒤 `open_error` 가 있고 텍스트가 "리포트를 열지 못했어요. 열어보기를 다시 눌러 주세요." 이며 `role="alert"` 이고 문서 순서에서 `open_button` 뒤다. `open_button` 이 `disabled` 가 아니고 `pre_open_notice`·`anyone_opens_notice` 가 그대로다. `section_body` Key 요소가 없다. 두 번째 누름 뒤 본문이 보이고 `open_error` 가 없다.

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

- 전제: 상품마다 열기 전 구매 하나. `getPurchaseStore` 대체와 `loadReportSections`·`loadMatchPaidItems` 감시. `getReportAccess` 는 실제 구현. 외부 호출을 막도록 전역 `fetch` 를 외부 호스트 요청이면 reject 하게 바꿔 끼운다. 호출기는 `GuardedRoute` 의 `module` 을 동적 import 해 `exportName` 을 `kind` 별 인자로 부른다.
  - `page`·`opengraph`: `{ params: Promise.resolve({ locale: 'ko', id: subjectId }) }`. 페이지 결과는 HTML 문자열로, opengraph 결과는 `Response` 로 받는다.
  - `server_action`: `unlockReport({}, formData)` 와 `confirmPayment({ paymentId: 'test-payment', productId: product, targetId: subjectId, locale: 'ko' })`. 반환 `FormState` 를 직렬화한다.
  - `payment_return`: `GET(new Request(url), { params: Promise.resolve({ locale: 'ko', productId: product, targetId: subjectId }) })`. 상태 코드와 응답 본문을 받는다.
  - `route_handler`: `/api/open-step/open` 의 `POST` 를 열 수 없는 입력(다른 subjectId, 상품 값 `'other'`)으로 부른다.
- 동작: `OPEN_STEP_GUARDED_ROUTES` 의 경로마다, 상품마다, 세션 P 와 세션 O 각각에서 호출한다. `module`·`exportName` 이 가리키는 export 가 없거나 함수가 아니면 실패로 센다.
- 관측 결과: 경로마다 텍스트 응답에서 본문 문장이 0건이고 요청 동안 `loadReportSections` 호출이 0회다. 목록에 `kind` 가 `page` 둘·`opengraph` 둘·`server_action` 둘(`name` `unlock-report`·`confirm-payment`)·`payment_return` 하나(`name` `payment-return`)·`route_handler` 하나 이상이 있다. 결제 복귀 응답은 303 또는 404 이고 본문이 비어 있다. 실패 메시지는 새는 경로의 `name`·`module`·세션을 적는다.

### TC-open-to-unlock-017 열어보기 오류 응답은 어느 코드에서도 본문을 담지 않는다
verifies: AC-open-to-unlock-012; oracle: integration

- 전제: 상품마다 열기 전 구매 하나와 아래 다섯 경우.
- 동작: `openReport` 를 다섯 번 부른다. 잘못된 입력(상품 값 `'other'`), 접근 거부(`canView` 가 false 인 스텁), 구매 없음, 환불 처리 중(`claimRefund` 로 `refundClaimedAt` 을 잡은 구매), 저장 실패(`failNext('markOpened')`).
- 관측 결과: 코드가 차례로 `invalid_input`·`forbidden`·`not_found`·`not_openable`·`store_failed` 이고 `httpStatusOf` 가 400·403·404·409·500 이다. 다섯 결과 모두 `sections`·`paidItems` 칸이 없고 직렬화 문자열에 본문 문장과 궁합 유료 항목 금지 목록이 0건이다. 다섯 경우 모두 `snapshot(id).openedAt` 이 null 이다.

### TC-open-to-unlock-018 열람 시각이 있는 구매의 환불은 거절되고 취소 요청이 나가지 않으며 기록이 그대로다
verifies: AC-open-to-unlock-013; oracle: integration

- 전제: `openedAt` = C + 2시간인 구매. 문의 접수 시각 C + 3시간. 시계 C + 4시간. 호출을 세는 `PaymentCanceller` 스텁.
- 동작: 실행 전 `snapshot` 을 떠 두고 `runRefund({ purchaseId, inquiryAt }, { store, canceller, clock })` 를 부른다.
- 관측 결과: `outcome` 이 `rejected` 이고 `decision.reason` 이 `opened` 다. `cancel` 호출이 0회다. 실행 뒤 `snapshot` 이 실행 전과 모든 칸이 같다. `exitCodeOf` 가 2 다. `decideRefund(purchase, inquiryAt)` 도 같은 거절을 쓰기 없이 낸다.

### TC-open-to-unlock-019 열지 않았고 환불 기간 안이면 전액 취소가 한 번 요청되고 환불 시각이 남는다
verifies: AC-open-to-unlock-014; oracle: integration

- 전제: 열지 않은 구매(`paymentConfirmedAt` = `2026-10-01T14:00:00+09:00`, `amount` = 9900). 문의 접수 시각 `2026-10-05T10:00:00+09:00`. 시계 `2026-10-05T11:00:00+09:00`.
- 동작: `runRefund` 를 부른다.
- 관측 결과: `outcome` 이 `refunded` 다. `cancel` 이 1회이고 인자 `amount` 가 9900, `paymentKey` 가 구매의 값이다. `snapshot` 의 `refundedAt` 이 시계 값, `refundInquiryAt` 이 문의 접수 시각이다. `exitCodeOf` 가 0 이다. `formatRefundOutcome` 출력에 `환불: 전액 9900원 취소 요청함` 과 `문의 접수 시각: 2026-10-05T10:00:00+09:00` 이 있다.

### TC-open-to-unlock-020 취소 요청이 실패하면 처리 중 표시를 풀고 환불 시각을 남기지 않는다
verifies: AC-open-to-unlock-014; oracle: integration

- 전제: TC-open-to-unlock-019 와 같되 `cancel` 이 `{ ok: false, message }` 를 돌려준다.
- 동작: `runRefund` 를 부르고 이어서 `openReport` 를 부른다.
- 관측 결과: `outcome` 이 `error` 이고 `code` 가 `cancel_failed` 다. `exitCodeOf` 가 1 이다. `snapshot` 의 `refundedAt`·`refundClaimedAt`·`refundInquiryAt` 이 null 이다. 이어 부른 `openReport` 가 `opened` 다(처리 중 표시가 남아 열어보기를 막지 않는다).

### TC-open-to-unlock-021 7일째 날 23:59:59 KST 문의는 결제 시각과 상관없이 환불 기간 안이다
verifies: AC-open-to-unlock-015; oracle: integration

- 전제: 열지 않은 구매 둘. A 는 `paymentConfirmedAt` = `2026-10-01T14:00:00+09:00`, B 는 `2026-10-01T23:59:59+09:00`. 문의 접수 시각 `2026-10-08T23:59:59+09:00`. 시계 `2026-10-09T10:00:00+09:00`. 따로 열지 않은 구매 A' (A 와 같은 결제 확인 시각)에 문의 접수 시각 `2026-10-08T23:59:59.500+09:00`.
- 동작: A·B 각각에 `runRefund` 를 부른다. `refundWindowEndsAt`·`refundWindowLastSecond` 를 A·B 의 결제 확인 시각으로 부른다. A' 에 `decideRefund` 를 부른다.
- 관측 결과: A·B 모두 `outcome` 이 `refunded` 이고 `cancel` 이 구매마다 1회, 인자 `amount` 가 전액이다. A 의 문의 접수 시각은 A 의 결제 확인 + 168시간(`2026-10-08T14:00:00+09:00`)보다 뒤인데도 환불된다. 두 구매의 `refundWindowEndsAt` 이 모두 `2026-10-08T15:00:00.000Z`(= 2026-10-09 00:00:00 KST), `refundWindowLastSecond` 가 `2026-10-08T14:59:59.000Z` 다. A' 의 판정이 `refund` 다(초 아래도 기간 안, PRD N절).

### TC-open-to-unlock-022 8일째 날 00:00:00 KST 문의는 거절되고 기록이 바뀌지 않는다
verifies: AC-open-to-unlock-016; oracle: integration

- 전제: 열지 않은 구매(`paymentConfirmedAt` = `2026-10-01T14:00:00+09:00`). 문의 접수 시각 `2026-10-09T00:00:00+09:00`. 시계 `2026-10-09T10:00:00+09:00`. 대조군으로 같은 결제 확인 시각의 따로 된 구매에 문의 접수 시각 `2026-10-08T23:59:59.999+09:00`.
- 동작: 실행 전 `snapshot` 을 떠 두고 `runRefund` 를 부른다. 대조군에 `decideRefund` 를 부른다.
- 관측 결과: `outcome` 이 `rejected` 이고 `decision.reason` 이 `window_expired`, `decision.windowEndsAt` 이 `2026-10-08T15:00:00.000Z`, `decision.windowLastSecond` 가 `2026-10-08T14:59:59.000Z`, `decision.paymentConfirmedAt`·`decision.inquiryAt` 이 넣은 값이다. `cancel` 이 0회이고 `snapshot` 이 실행 전과 같다. `exitCodeOf` 가 2 다. 대조군은 `refund` 다(경계 1밀리초 앞은 안).

### TC-open-to-unlock-023 거절 출력은 사유와 근거 시각을 적는다
verifies: AC-open-to-unlock-017; oracle: integration

- 전제: TC-open-to-unlock-018 과 TC-open-to-unlock-022 의 결과. 실행 환경의 시간대를 UTC 로 둔다.
- 동작: 두 결과에 `formatRefundOutcome` 을 부른다.
- 관측 결과: 두 출력 모두 첫 줄이 `실행 시각: ` 에 그 결과의 `ranAt` 을 `formatKst` 로 쓴 값이고 `ranAt` 은 각 실행의 시계 값이다(ADR-0002 6절). 열람 거절 줄에 `거절: 열람함` 과 `열람 시각: 2026-11-02T12:00:00+09:00` 이 있다. 기간 거절 줄에 `거절: 기간 지남`, `결제 확인 시각: 2026-10-01T14:00:00+09:00`, `환불 기간 마지막 시각: 2026-10-08T23:59:59+09:00`, `문의 접수 시각: 2026-10-09T00:00:00+09:00` 이 있고 `168시간` 을 담은 줄이 없다. 두 출력 모두 마지막 줄이 `JSON.parse` 로 읽히는 한 줄이고 사유와 같은 시각 값을 담는다. `run-refund` 에서 가져온 `formatKst(new Date('2026-11-02T01:00:00Z'))` 가 실행 환경 시간대와 상관없이 `2026-11-02T10:00:00+09:00` 이다.

### TC-open-to-unlock-024 배포 때 기존 결제 확인 기록만 배포 시각으로 채워지고 채운 기록은 환불이 거절된다
verifies: AC-open-to-unlock-018; oracle: integration

- 전제: 배포 시각 D = C + 30일. 구매 여섯. (a) luck-deep 결제 확인 C·열람 없음·`amount` 100(테스트 결제와 같은 꼴), (b) match-deep 결제 확인 D - 1시간·열람 없음·`amount` 9900(실구매와 같은 꼴), (c) 결제 확인 전, (d) 결제 확인 C·`openedAt` = C + 1시간, (e) 결제 확인 D + 1분·열람 없음, (h) luck-deep 결제 확인 정확히 D·열람 없음.
- 동작: `backfillOpenedAt(D, { store })` 를 부르고 한 번 더 부른다. 이어 (b) 에 문의 접수 시각 D + 1시간, 시계 D + 2시간으로 `runRefund` 를 부른다(배포 뒤 문의이고 환불 기간 안이라 열람 시각 말고는 거절할 까닭이 없다).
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
- 관측 결과: M - 168시간 행은 분모에 들고 + 1밀리초 행은 들지 않는다. 정각에 연 행은 미열람이 아니고 1밀리초 뒤에 연 행은 미열람이다(ADR-0003 2절 분자 `opened_at > paid_at + 168시간`). 이 168시간 경계는 환불 기간(날 단위)과 다른 지표 경계다(PRD N절). 결제 확인 시각이 정확히 D 인 행은 분모에 들지 않고 D + 1밀리초 행은 분모와 미열람에 든다(ADR-0003 6절 `paymentConfirmedAt > deployedAt`, N절). 결제 확인 시각이 null 인 행은 분모에 들지 않는다. 분모 0 이면 `ratePercent` 가 null 이고 `verdict` 가 `not_judged` 다.

### TC-open-to-unlock-027 약관 절은 세 문장을 담고 168시간을 환불 기간으로 적지 않는다
verifies: AC-open-to-unlock-020; oracle: widget

- 전제: `OPEN_STEP_TERMS_MESSAGES_KO` 의 네 칸이 UXDR-0002 2절 약관 절 제목·문장 1·2·3 과 글자 그대로 같은지 먼저 확인한다. `getOpenStepTermsMessages('ko')` 와 없는 로캘 `getOpenStepTermsMessages('xx')` 가 그 값과 같다. `apps/web/i18n/legal/open-step-terms.json` 을 `JSON.parse` 로 읽은 값이 객체 하나이고 키 집합이 `heading`·`clauseOpenStart`·`clauseRefundWindow`·`clauseTocPreview` 넷과 같으며 값이 `OPEN_STEP_TERMS_MESSAGES_KO` 와 엄격히 같다(1절 약관 문구 파일, Q-open-to-unlock-36).
- 동작: `<OpenStepTermsSection messages={OPEN_STEP_TERMS_MESSAGES_KO} />` 을 렌더한다.
- 관측 결과: `ux.open_to_unlock.03.open_terms`(`section`) 안에 `.open_terms_heading`(`h2`) 텍스트 "유료 리포트 열어보기와 환불", `.clause_open_start`·`.clause_refund_window`·`.clause_toc_preview`(`p`) 의 텍스트가 약관 문장 1·2·3 과 글자 그대로 같고 이 순서로 놓인다. 문장 1 에 "단순 변심으로는" 이, 문장 2 에 "다음 날을 1일로 세어 7일째" 와 "23:59:59" 가 있다. 절 전체 텍스트에 "168시간" 이 없다.

### TC-open-to-unlock-028 운영 배포본의 환불 정책 페이지가 세 문장을 담는다
verifies: AC-open-to-unlock-020; oracle: device_manual

- 전제: 열어보기 단계와 개정 약관이 운영에 배포됐다.
- 동작: 사람이 운영 도메인의 한국 약관 판(KR.ko) 환불 정책 페이지(`apps/web/app/[locale]/legal/[slug]/page.tsx` 의 환불 정책 slug, KR.ko 판을 고르는 `ko`)를 브라우저로 연다. 다른 나라·언어 약관 판 페이지는 열지 않는다(Q-open-to-unlock-35).
- 관측 결과: 지금 판 본문의 기존 환불 조항 뒤에 "유료 리포트 열어보기와 환불" 절이 있고 약관 문장 1·2·3 이 모두 보인다. 환불 정책 페이지와 이용약관 페이지(`TERMS_SLUG`)의 지금 판 본문 어디에도 "168시간" 을 환불 기간으로 적은 문장이 없다. 두 페이지에서 브라우저 찾기로 "168" 을 찾되, 찾은 자리가 페이지 아래 「이전 판」 접힘 안(지난 판 글)이면 실패로 세지 않고 따로 센다(Q-open-to-unlock-31, UXDR-0004 2절). 서명(SGN)에 두 페이지 URL, 확인 시각, 배포 커밋, 페이지마다 지금 판 본문과 「이전 판」 접힘 안에서 찾은 "168" 건수를 나눠 적는다.

### TC-open-to-unlock-029 열어보기 배포 체크리스트가 개정 약관·지침 대조 두 항목을 담고 배포 시각에 둘 다 확인됐다
verifies: AC-open-to-unlock-021; oracle: device_manual

- 전제: 열어보기 단계가 운영에 배포됐다(ADR-0003 2절 배포 순서 5 가 끝남).
- 동작: 사람이 이 에픽의 배포 체크리스트(ADR-0003 2절·6절, Source `.planning/epics/open-to-unlock/deploy-checklist.md`. 경로는 S4a 가 맞춘 위치)를 연다.
- 관측 결과: 열어보기 단계 운영 배포 항목에 배포 시각 D 와 채우기 스크립트의 바꾼 행 수와 새 코드가 선 시각이 있다. 개정 약관 운영 배포 항목과 지침 대조 완료 항목이 있고(개정 약관 항목의 근거가 환불 정책·이용약관 두 페이지의 「이전 판」 접힘을 뺀 지금 판 본문으로 한 AC-open-to-unlock-020·041 확인, 곧 TC-open-to-unlock-028·064 서명을 가리킨다, ADR-0003 2절) 둘 다 상태가 확인됨이며 확인 시각이 오프셋이 붙은 ISO 8601 이다. 지침 대조 완료의 확인 시각은 D 보다 앞서고 개정 약관 운영 배포의 확인 시각은 D 보다 늦지 않다. 개정 약관 운영 배포 항목의 근거 칸에 약관 배포 가지(ADR-0003 2절, Q-open-to-unlock-30·32 답대로)의 뿌리 R(배포 직전 운영 커밋) sha, 가져올 곳 E(원격 epic root 끝) sha, 배포 커밋 P2 sha, 가져온 파일 목록, P2 로컬 게이트 다섯 명령의 결과, 배포 전 확인 셋(운영 커밋이 R 그대로, `git merge-base --is-ancestor R P2` 종료 코드 0, `git diff --name-only R P2` 가 약관 파일만이고 `apps/web/i18n/legal/KR.ko.json`·다른 나라 약관 판 파일·메시지 사전 `apps/web/messages/<locale>.json` 이 없음)의 결과가 있다. 가져온 파일 목록에 별도 파일 둘 `apps/web/i18n/legal/open-step-terms.json`·`open-step-legal.json` 이 있고, 테스트 파일과 `KR.ko.json` 과 다른 나라 약관 판 파일(`apps/web/i18n/legal/<국가>.<언어>.json`, KR.ko 밖)이 없으며 ADR-0003 2절의 약관 파일 밖 경로가 없다(Q-open-to-unlock-34·36). 로컬 게이트와 확인 셋이 모두 통과로 적혀 있고 확인 결과에 jq 키 비교 같은 JSON 도구 단계가 없다(ADR-0003 2절, 확인은 파일 단위). 열어보기 단계 운영 배포 항목의 근거 칸에 배포 커밋 H sha 와 H 확인 결과(`git merge-base --is-ancestor R H` 종료 코드 0, 별도 파일 둘을 포함한 약관 파일 `git diff --quiet P2 H -- <약관 파일>` 종료 코드 0, 5 직전 운영 커밋이 P2)가 있다. H 확인의 약관 파일 목록에 `KR.ko.json` 은 들지 않는다(H 에서 운영 변경으로 바뀔 수 있다, ADR-0003 2절). 5 직전 운영 커밋이 P2 가 아니라고 적혀 있으면 그 커밋으로 한 첫째 확인 결과와 개정 약관이 운영에 남았는지 다시 본 결과(TC-open-to-unlock-028·064 재확인)가 함께 있다. H 확인이 차이를 내 2를 새 E 로 다시 냈으면(예: Q-open-to-unlock-33 답으로 약관 파일이 다시 바뀐 경우, ADR-0003 N절) 개정 약관 운영 배포 항목의 R·E·P2 sha·가져온 파일 목록·로컬 게이트·확인 셋 결과와 확인 시각이 마지막으로 낸 2의 값이고 H 확인은 그 P2 와 견준 결과이며, 다시 낸 2 뒤의 TC-open-to-unlock-028·064 확인이 있다. 대조 미충족 요건의 보강안 준비 항목은 TC-open-to-unlock-039, 약관 배포 뒤 열어보기 배포 전 환불 문의 항목은 TC-open-to-unlock-056, 동의 문구 판 줄은 TC-open-to-unlock-057 이 본다. 서명에 체크리스트 위치, D, 두 확인 시각, R·E·P2·H sha 를 적는다.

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

### TC-open-to-unlock-035 문의가 환불 기간 안이면 스크립트를 기간 뒤에 실행해도 환불된다
verifies: AC-open-to-unlock-027; oracle: integration

- 전제: 열지 않은 구매(`paymentConfirmedAt` = `2026-10-01T14:00:00+09:00`). 문의 접수 시각 `2026-10-08T22:00:00+09:00`. 시계 `2026-10-12T10:00:00+09:00`.
- 동작: `runRefund` 를 부른다. 같은 구매·같은 문의 접수 시각으로 `decideRefund` 를 부른다.
- 관측 결과: `outcome` 이 `refunded` 이고 `cancel` 이 1회, 인자 `amount` 가 전액이다. `snapshot` 의 `refundedAt` 이 `2026-10-12T01:00:00.000Z`(시계), `refundInquiryAt` 이 `2026-10-08T13:00:00.000Z`(문의 접수 시각)다. `decideRefund` 가 `refund` 다. 시계는 환불 기간 끝(`2026-10-09T00:00:00+09:00`)보다 뒤지만 판정에 쓰이지 않는다.

### TC-open-to-unlock-036 문의 접수 시각 입력이 꼴에 맞지 않으면 아무것도 쓰지 않고 오류로 끝난다
verifies: AC-open-to-unlock-027; oracle: integration

- 전제: 열지 않은 구매(결제 확인 C). 시계 C + 10시간.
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
- 관측 결과: 대조 기록에 고지 요건이나 시험 사용 요건이 미충족으로 적혀 있으면 체크리스트에 대조 미충족 요건의 보강안 준비 항목이 있다. 근거 칸은 이 에픽 안의 보강(REQ-open-to-unlock-003·022·024·025·026)이면 배포 순서 5 에 낼 빌드의 커밋과 그 AC 의 TC(TC-open-to-unlock-006·046·047·050~053) 결과를, CR 이나 새 에픽의 보강이면 그 머지 위치를 가리킨다(ADR-0003 2절). 열어보기 단계 운영 배포 항목에 D 가 적혀 있으면 D 가 보강안 준비 항목의 확인 시각보다 뒤다. 보강안 준비 항목이 확인됨이 아니면 열어보기 단계 운영 배포 항목도 확인됨이 아니다. 두 요건이 모두 충족이면 보강안 준비 항목이 해당 없음으로 적혀 있다. 서명에 대조 판정, 항목 상태, 확인 시각, D(있으면)를 적는다.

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

### TC-open-to-unlock-044 환불 기간은 결제 확인 시각의 KST 날짜로 세고 실행 환경 시간대와 상관없다
verifies: AC-open-to-unlock-030; oracle: integration

- 전제: 열지 않은 구매 둘. X 는 `paymentConfirmedAt` = `2026-10-01T15:30:00Z`(2026-10-02 00:30:00 KST), Y 는 `2026-10-01T14:30:00Z`(2026-10-01 23:30:00 KST). 둘 다 `amount` 9900. 문의 접수 시각 `2026-10-09T12:00:00+09:00`. 시계 `2026-10-10T10:00:00+09:00`. 경계 확인용 결제 확인 시각 둘: `2026-10-01T15:00:00Z`(정확히 2026-10-02 00:00:00 KST)와 `2026-10-01T14:59:59.999Z`.
- 동작: `process.env.TZ` 를 `'UTC'`, `'Asia/Seoul'`, `'America/Los_Angeles'` 로 차례로 바꾸며(바꿀 때마다 새 저장소와 새 스텁) X·Y 각각에 `runRefund` 를 부르고, Y 결과에 `formatRefundOutcome` 을 부르고, 네 결제 확인 시각에 `refundWindowEndsAt` 을 부른다.
- 관측 결과: 세 시간대 모두 같다. X 는 `outcome` `refunded` 이고 `cancel` 이 1회, 인자 `amount` 가 9900 이다. Y 는 `outcome` `rejected`, `decision.reason` `window_expired` 이고 `cancel` 이 0회, `snapshot` 이 실행 전과 같다. Y 출력에 `거절: 기간 지남` 과 `환불 기간 마지막 시각: 2026-10-08T23:59:59+09:00` 이 있다. `refundWindowEndsAt` 이 X 는 `2026-10-09T15:00:00.000Z`(2026-10-10 00:00 KST), Y 는 `2026-10-08T15:00:00.000Z`, `2026-10-01T15:00:00Z` 는 `2026-10-09T15:00:00.000Z`(KST 자정 정각 결제는 그 날짜가 결제 확인 날짜, ADR-0002 N절), `2026-10-01T14:59:59.999Z` 는 `2026-10-08T15:00:00.000Z` 다.

### TC-open-to-unlock-045 결제 기록이 없는 세션에서 누른 열어보기도 열람 시각을 남기고 그 뒤 환불은 열람함으로 거절된다
verifies: AC-open-to-unlock-031; oracle: integration

- 전제: luck-deep·match-deep 열기 전 구매 각각. `getPurchaseStore` 대체, `getReportAccess` 는 실제 구현. 호출을 세는 `PaymentCanceller` 스텁.
- 동작: 구매마다 (1) 세션 O 의 `Request` 로 route handler `POST` 를 보낸다(요청 시작 t0, 끝 t1). (2) `getReportAccess().canView(product, subjectId, requestO)` 를 부른다. (3) 결과·궁합 페이지를 세션 P 에서 렌더한다. (4) 열람 시각보다 앞선 문의 접수 시각(그 구매 결제 확인 + 1시간, 열람 시각보다 앞서게 결제 확인을 t0 - 2시간으로 둔다)과 시계 t1 + 1시간으로 `runRefund` 를 부른다.
- 관측 결과: (1) 상태 200, `status: 'opened'` 이고 `sections` 가 픽스처 섹션이며 match-deep 은 `paidItems` 가 픽스처와 같고 luck-deep 은 null 이다. `snapshot(id).openedAt` 이 t0 이상 t1 이하다. (2) `true` 다. (3) HTML 에 `section_body` 가 섹션 수만큼 있고 `open_button`·`pre_open_notice`·`anyone_opens_notice` 가 없다. (4) `outcome` `rejected`, `decision.reason` `opened`, `decision.openedAt` 이 (1) 의 열람 시각이고 `cancel` 이 0회다. 결제한 브라우저를 알아보는 판정이 남아 O 를 거절하면(403) 이 TC 가 실패한다(ADR-0001 리스크 표).

### TC-open-to-unlock-046 열기 전 결과·궁합 페이지는 두 세션 모두 누구나 열기 고지를 버튼 바로 앞에 둔다
verifies: AC-open-to-unlock-032; oracle: integration

- 전제: luck-deep·match-deep 열기 전 구매 각각. `getPurchaseStore` 대체, `getReportAccess` 는 실제 구현.
- 동작: 결과 페이지와 궁합 페이지를 세션 P 와 세션 O 에서 렌더해 HTML 넷을 얻고 각각 jsdom `DOMParser` 로 읽는다.
- 관측 결과: 네 문서 모두 `ux.open_to_unlock.<NN>.anyone_opens_notice` 요소가 하나 있고 `report_area` 의 자손이며 텍스트가 UXDR-0003 2절 리포트 자리 고지 "이 결과 링크를 가진 사람은 누구나 열 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요." 와 같다. 그 요소의 `nextElementSibling` 이 `open_button` 이다. 네 문서의 텍스트 어디에도 `PAYER_ONLY_PATTERNS` 가 맞지 않는다. 같은 상품의 두 세션 `report_area` HTML 이 같다.

### TC-open-to-unlock-047 리포트 자리 고지 문구는 메시지 모듈 값 그대로이고 안내 문구와 따로 된 요소다
verifies: AC-open-to-unlock-032; oracle: widget

- 전제: `OPEN_STEP_MESSAGES_KO.anyoneOpensNotice` 가 UXDR-0003 2절 리포트 자리 고지와 글자 그대로 같은지 먼저 확인한다. `getOpenStepMessages('xx')` 의 `anyoneOpensNotice` 도 같다.
- 동작: 화면 01·02 각각의 `OpenStepReport` 를 렌더하고, `open_button` 을 눌러 error 상태(서버 500 응답)로도 둔다.
- 관측 결과: `pre_open_notice` 와 `anyone_opens_notice` 가 서로 다른 요소이고 어느 쪽도 다른 쪽의 조상이 아니다. 문서 순서가 `pre_open_notice` → `anyone_opens_notice` → `open_button` 이고 `anyone_opens_notice.nextElementSibling` 이 `open_button` 이다. 고지 텍스트에 "누구나" 와 "단순 변심으로는" 이 있다. error 상태에서도 고지가 그대로 있고 `open_error` 는 버튼 뒤다. 렌더 결과 전체 텍스트에 `PAYER_ONLY_PATTERNS` 가 맞지 않는다.

### TC-open-to-unlock-048 match-deep 열기 전 궁합 페이지에는 점수·카드·조언이 없고 연 뒤에는 있다
verifies: AC-open-to-unlock-033; oracle: integration

- 전제: match-deep 열기 전 구매 하나와 궁합 유료 항목 픽스처. `getPurchaseStore` 대체, `getReportAccess` 는 실제 구현. `loadMatchPaidItems` 감시.
- 동작: 궁합 페이지와 궁합 opengraph 이미지 기본 export 를 세션 P·세션 O 에서 부른다. `getReportView('match-deep', subjectId, { store })` 를 부른다. 이어 `markOpened` 로 열람 시각을 채운 뒤 궁합 페이지를 세션 O 에서 다시 렌더하고 `getReportView` 를 다시 부른다.
- 관측 결과: 열기 전 두 HTML 에 `ux.open_to_unlock.02.match_paid_items`·`.match_score`·`.match_card`·`.match_card_label`·`.match_card_text`·`.match_advice_heading`·`.match_advice` 가 없고, 궁합 유료 항목 금지 목록과 `getMatchPaidItemsLabels('ko')` 의 `strength`·`friction`·`adviceHeading` 문자열과 `score` 틀의 `{score}` 앞 글자가 0건이다(기존 궁합 렌더가 `unchanged` 밖에서 남은 경우를 잡는다). 열기 전 요청 동안 `loadMatchPaidItems` 호출이 0회이고 `pre_open` 뷰에 `paidItems` 칸이 없다. 연 뒤 HTML 에 `match_score` 텍스트가 `score` 틀에 87 을 넣은 값이고, `match_card` 가 둘이며 각 카드 안 `match_card_label` 이 `strength`·`friction` 값, `match_card_text` 가 픽스처 카드 문장이고, `match_advice_heading` 이 `adviceHeading`, `match_advice` 가 픽스처 조언 문장이다. 연 뒤 `match_paid_items` 가 문서 순서에서 `report_area` 바로 앞 형제다(ADR-0001 2절). 연 뒤 뷰가 `opened` 이고 `paidItems` 가 픽스처와 같다.

### TC-open-to-unlock-049 방금 연 match-deep 은 궁합 유료 항목과 본문이 한 번의 갱신으로 함께 나타난다
verifies: AC-open-to-unlock-033; oracle: widget

- 전제: 화면 02 `OpenStepReport` 를 `paidItemsLabels={getMatchPaidItemsLabels('ko')}` 와 함께 렌더한다. `fetch` 는 `openReport(..., deps)` 결과(픽스처 `paidItems` 포함)를 돌려준다. `MutationObserver` 로 문서 변화를 기록한다.
- 동작: 열기 전 상태를 확인하고 `open_button` 을 눌러 응답을 기다린다. 따로 `openStepReducer({ phase: 'loading' }, { type: 'succeeded', sections, paidItems })` 를 부른다.
- 관측 결과: 열기 전 렌더에 `match_*` Key 요소가 하나도 없다. 응답 뒤 `match_paid_items` 가 `report_area` 바로 앞에 있고 그 안 Key 요소들이 TC-open-to-unlock-048 의 연 뒤 관측과 같다. 기록된 변화 가운데 `section_body` 는 있고 `match_paid_items` 는 없는 중간 문서가 없다. 리듀서 결과가 `{ phase: 'opened', sections, paidItems }` 다. 같은 컴포넌트를 화면 01(luck-deep, 응답 `paidItems: null`)로 돌리면 `match_*` Key 가 생기지 않는다.

### TC-open-to-unlock-050 결제 화면 네 요소가 열어보기 흐름을 알리고 지목된 옛 문구가 세 표시 어디에도 없다
verifies: AC-open-to-unlock-034; oracle: widget

- 전제: `OPEN_STEP_CHECKOUT_MESSAGES_KO` 의 다섯 칸이 UXDR-0003 2절 UX-open-to-unlock-04 다섯 행과 글자 그대로 같고 `getOpenStepCheckoutMessages('xx')` 가 그 값과 같은지 먼저 확인한다. `OPEN_STEP_RETIRED_PHRASES_KO` 가 AC-open-to-unlock-034 의 세 문구 `['결제하면 바로 이 화면에서 볼 수 있습니다', '결제하고 열어보기', '결제해 리포트가 열린 뒤에는']` 와 같은지 먼저 확인한다(상수가 비어 거짓 통과하는 일을 막는다).
- 동작: luck-deep·match-deep 각각, `phase` 를 `'idle'`·`'pending'`·`'failed'` 로 바꿔 `await checkoutScreenElement({ product, subjectId, locale: 'ko', phase })` 결과를 렌더한다(여섯 렌더).
- 관측 결과: `idle` 렌더마다 `ux.open_to_unlock.04.consent_label` 텍스트가 결제 확인 칸 문구와 같고 "열어보기를 누르면" 과 "단순 변심으로는" 을 담는다. `.withdrawal_notice` 텍스트가 청약철회 안내와 같고 "전액" 과 "열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다" 를 담는다. `.pay_button` 의 텍스트와 `aria-label`·`title` 값에 "열어보기" 와 "열기" 가 없다. `.delivery_method` 텍스트가 상품 제공 방법과 같고 "목차와 열어보기 버튼" 과 "열어보기를 눌러야" 를 담는다. 여섯 렌더 모두 문서 전체의 `textContent` 와 모든 요소의 `title`·`aria-label`·`placeholder` 속성 값에 `OPEN_STEP_RETIRED_PHRASES_KO` 의 세 문구가 0건이다.

### TC-open-to-unlock-051 결제 화면 블록은 다섯 요소를 정해진 순서로 그리고 기존 체크 칸·결제 버튼 속성을 그대로 넘긴다
verifies: AC-open-to-unlock-034; oracle: widget

- 전제: `onChange`·`onClick` 스파이와 `name: 'agree'`, `required: true`, `disabled: true` 같은 기존 속성 값.
- 동작: `<CheckoutOpenStepBlock messages={OPEN_STEP_CHECKOUT_MESSAGES_KO} consentInputProps={{ name: 'agree', required: true, onChange }} payButtonProps={{ disabled: true, onClick }} />` 를 렌더하고 체크 칸을 누른다. `payButtonProps` 를 `{ onClick }` 으로 바꿔 다시 렌더하고 결제 버튼을 누른다.
- 관측 결과: 문서 순서가 `delivery_method`(`p`) → `withdrawal_notice` → `anyone_opens_notice` → `consent_label`(`label`) → `pay_button`(`button`) 이다. `consent_checkbox` 가 `input[type=checkbox]` 이고 `consent_label` 의 자손이며 `name` 이 `agree`, `required` 다. 체크 칸을 누르면 `onChange` 가 1회 불린다. 첫 렌더의 결제 버튼은 `disabled` 이고 텍스트가 "결제하기" 다. 둘째 렌더의 결제 버튼 `type` 이 `submit` 이고 누르면 `onClick` 이 1회 불린다.

### TC-open-to-unlock-052 계약 내용 화면의 제공 방법 칸이 열어보기 흐름을 적고 바로 볼 수 있다는 문구가 없다
verifies: AC-open-to-unlock-035; oracle: widget

- 전제: `OPEN_STEP_CONTRACT_MESSAGES_KO` 의 `deliveryMethod` 가 UXDR-0003 2절 UX-open-to-unlock-05 제공 방법 칸 문구와 글자 그대로 같고 `getOpenStepContractMessages('xx')` 가 그 값과 같은지 먼저 확인한다.
- 동작: luck-deep·match-deep 각각 `await contractScreenElement({ product, subjectId, locale: 'ko' })` 결과를 렌더한다. 따로 `<dl><ContractDeliveryMethod messages={OPEN_STEP_CONTRACT_MESSAGES_KO} /></dl>` 와 `labelAs="th"`·`valueAs="td"` 를 표 행 안에 렌더한다.
- 관측 결과: 두 화면 렌더 모두 `ux.open_to_unlock.05.delivery_method_label` 이 하나 있고 텍스트가 `OPEN_STEP_CONTRACT_MESSAGES_KO.deliveryMethodLabel` 이며, `.delivery_method` 가 하나 있고 텍스트가 위 문구와 같으며 "목차와 열어보기 버튼", "열어보기를 눌러야", "제공이 시작" 을 담는다. 화면 전체 `textContent` 와 `title`·`aria-label` 값에 `OPEN_STEP_RETIRED_PHRASES_KO[0]` 이 없고 `/결제하면 바로/` 와 `/바로 (이 화면에서 )?(보실|볼) 수 있/` 가 맞지 않는다. 따로 렌더한 컴포넌트는 기본값에서 `dt`·`dd`, 바꾼 값에서 `th`·`td` 요소에 Key 가 붙는다.

### TC-open-to-unlock-053 결제 화면은 결제 버튼 앞에 누구나 열기 고지를 보인다
verifies: AC-open-to-unlock-036; oracle: widget

- 전제: `OPEN_STEP_CHECKOUT_MESSAGES_KO.anyoneOpensNotice` 가 UXDR-0003 2절 UX-open-to-unlock-04 누구나 열기 고지와 글자 그대로 같다(TC-open-to-unlock-050 전제).
- 동작: luck-deep·match-deep 각각 `phase` 세 값으로 `checkoutScreenElement` 결과를 렌더한다.
- 관측 결과: `idle` 렌더마다 `ux.open_to_unlock.04.anyone_opens_notice` 가 하나 있고 텍스트가 위 고지와 같으며 "누구나 어느 브라우저에서나" 와 "단순 변심으로는" 을 담는다. `notice.compareDocumentPosition(payButton)` 에 `DOCUMENT_POSITION_FOLLOWING` 이 서고, 고지가 `withdrawal_notice` 뒤·`consent_label` 앞이다(UXDR-0003 2절). 여섯 렌더 모두 문서 전체 텍스트에 `PAYER_ONLY_PATTERNS` 가 맞지 않는다.

### TC-open-to-unlock-054 약관 배포와 열어보기 배포 사이에 접수된 문의는 채우기 뒤 새 스크립트에서 열람함으로 거절된다
verifies: AC-open-to-unlock-037; oracle: integration

- 전제: 약관 운영 배포 시각 T = `2026-11-20T10:00:00+09:00`, 열어보기 단계 운영 배포 시각 D = `2026-11-20T15:00:00+09:00`. 열지 않은 구매 둘. A 는 luck-deep, `paymentConfirmedAt` = `2026-11-15T12:00:00+09:00`(T 전), 문의 접수 시각 `2026-11-20T12:00:00+09:00`. B 는 match-deep, `paymentConfirmedAt` = `2026-11-20T11:00:00+09:00`(T 와 D 사이), 문의 접수 시각 `2026-11-20T13:00:00+09:00`. 두 문의 접수 시각은 T 와 D 사이이고 각 구매의 `refundWindowEndsAt` 보다 앞선다(전제에서 단언한다). 시계 D + 10분. 호출을 세는 `PaymentCanceller` 스텁.
- 동작: 채우기 전에 A·B 각각 `decideRefund(purchase, inquiryAt)` 를 부른다(대조군). `backfillOpenedAt(D, { store })` 를 부른다. A·B 각각 실행 전 `snapshot` 을 떠 두고 `runRefund({ purchaseId, inquiryAt }, { store, canceller, clock })` 를 부르고 `formatRefundOutcome` 을 부른다.
- 관측 결과: 채우기 전 두 판정은 `refund` 다(채우기가 없으면 환불됐을 문의라는 대조). 채우기 결과가 `{ updated: 2 }` 다. 두 `runRefund` 모두 `outcome` `rejected`, `decision.reason` `opened`, `decision.openedAt` 이 D 다. `cancel` 이 0회이고 두 구매의 `snapshot` 이 실행 전과 모든 칸이 같다. `exitCodeOf` 가 2 다. 출력에 `거절: 열람함` 과 `열람 시각: 2026-11-20T15:00:00+09:00` 이 있다.

### TC-open-to-unlock-055 환불 스크립트 출력은 결과마다 첫 줄에 실행 시각을 적고 그 값은 판정에 쓰이지 않는다
verifies: AC-open-to-unlock-038; oracle: integration

- 전제: 시계 R = C + 20시간. 결제 확인 C 의 구매 셋: 열지 않은 구매(환불 갈래), `openedAt` = C + 2시간인 구매(거절 갈래), 결제 확인 전 구매(오류 갈래). 문의 접수 시각은 셋 다 C + 10시간. 실행 환경 시간대 UTC.
- 동작: 셋 각각 `runRefund` 를 부르고 `formatRefundOutcome` 을 부른다. 거절 갈래 구매를 새로 두고 시계만 R + 3일로 바꿔 다시 `runRefund` 를 부른다.
- 관측 결과: 세 결과 모두 `ranAt` 이 R 이다. 세 출력 모두 첫 줄이 `실행 시각: 2026-11-03T06:00:00+09:00`(= `formatKst(R)`)이고 마지막 줄을 `JSON.parse` 한 값의 `ranAt` 이 R 과 같은 시각이다. 시계를 바꾼 실행은 `ranAt` 만 바뀌고 `outcome`·`decision` 은 앞 실행과 같다. 체크리스트의 문의별 실행 시각을 이 첫 줄에서 옮겨 적을 수 있음을 본다. 채우기 실행 시각과의 선후는 TC-open-to-unlock-056 이 운영 기록에서 본다(채우기 CLI 진입점은 N절 9 대로 시험하지 않는다).

### TC-open-to-unlock-056 배포 체크리스트가 약관 배포와 열어보기 배포 사이 문의의 처리 규칙·건수·문의별 실행 결과를 담는다
verifies: AC-open-to-unlock-038; oracle: device_manual

- 전제: 열어보기 단계가 운영에 배포됐다(ADR-0003 2절 배포 순서 5 가 끝남).
- 동작: 사람이 이 에픽의 배포 체크리스트(TC-open-to-unlock-029 와 같은 문서)의 "약관 배포 뒤 열어보기 배포 전 환불 문의" 항목과 "열어보기 단계 운영 배포" 항목을 함께 연다.
- 관측 결과: 처리 규칙 줄 "약관 운영 배포 뒤 열어보기 단계 운영 배포 전에 접수된 환불 문의는 열람 시각 채우기를 마친 뒤 새 환불 스크립트로 판정한다" 가 있다. 그 사이 접수된 문의 건수가 숫자로 있고(0 이면 0) 문의별 줄 수와 같다. 문의별 줄마다 구매 id, 문의 접수 시각, 새 환불 스크립트 실행 시각, 결과가 있고 문의 접수 시각이 개정 약관 운영 배포 확인 시각 T 와 새 코드가 선 시각 사이다. 결과가 미처리가 아닌 줄의 실행 시각은 모두 열어보기 단계 운영 배포 항목의 채우기 실행 시각보다 뒤다. 서명에 체크리스트 위치, 건수, 채우기 실행 시각, 가장 이른 문의별 실행 시각을 적는다.

### TC-open-to-unlock-057 배포 체크리스트가 새 결제 화면 문구가 선 시각과 동의 문구 판 판독 규칙을 담는다
verifies: AC-open-to-unlock-039; oracle: device_manual

- 전제: 열어보기 단계가 운영에 배포됐다.
- 동작: 사람이 배포 체크리스트의 열어보기 단계 운영 배포 항목 근거 칸을 연다.
- 관측 결과: 새 코드가 선 시각(= 새 결제 화면 문구가 운영에 선 시각)이 `^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$` 꼴로 있다. 판독 규칙 줄 "결제 확인 칸 체크 시각이 새 결제 화면 문구가 운영에 선 시각보다 앞이면 옛 문구, 같거나 뒤면 새 문구에 동의한 것으로 읽는다" 가 있다. 그 시각이 같은 항목의 D 와 채우기 실행 시각보다 뒤다(ADR-0003 2절 배포 순서 4 → 5). 그 시각 뒤 30분 안의 결제 확인 칸 체크 건수가 숫자로 있다(ADR-0004 3절 리스크). 서명에 체크리스트 위치, 새 코드가 선 시각, D, 30분 안 체크 건수를 적는다.

### TC-open-to-unlock-058 결제 확인 칸 체크 시각 기록은 열어보기 이관 전후 같은 표·칸·값이고 문구 판 칸이 더해지지 않는다
verifies: AC-open-to-unlock-040; oracle: integration; baseline: green

- 전제: 체크 시각 checkedAt = C. luck-deep·match-deep 각각 subjectId 하나. 상품마다 새 `sqliteD1()`(이관 모두 적용)과 새 `sqliteD1UpTo(4)`(열어보기 단계 배포 전 스키마)를 둔다.
- 동작: 상품마다 두 DB 각각에 `payWithConsentChecked(db, { product, subjectId, checkedAt })` 를 부른다. 두 DB 에 `tableColumns(db)` 를 부른다.
- 관측 결과: 상품마다 두 결과의 `table`·`column` 이 같고 `value` 가 null 이 아니며 두 `value` 가 타입과 값까지 엄격히 같다. 두 `row` 의 칸 이름은 `table` 이 `purchases` 면 새 DB 쪽이 옛 DB 쪽에 `OPEN_STEP_PURCHASE_COLUMNS` 셋을 더한 것과 같고, 다른 표면 같다. 두 `tableColumns` 결과는 표 이름 집합이 같고, `purchases` 의 칸은 새 DB 쪽이 옛 DB 칸 목록 뒤에 `['opened_at', 'refund_claimed_at', 'refund_inquiry_at']` 를 이 순서로 붙인 것과 같으며, 나머지 표의 칸 목록은 같다. 그래서 문구 판을 담는 칸은 어느 표에도 더해지지 않았다. `OPEN_STEP_PURCHASE_COLUMNS` 가 위 세 이름과 같은지 먼저 단언한다.

### TC-open-to-unlock-059 결제 화면 블록은 숨은 값을 내지 않고 체크 칸 속성을 바꾸거나 더하지 않는다
verifies: AC-open-to-unlock-040; oracle: widget

- 전제: `consentInputProps` = `{ name: 'agree', value: 'yes', id: 'consent-agree', required: true, 'aria-describedby': 'consent-help' }`.
- 동작: 빈 `div` 안에 `<CheckoutOpenStepBlock messages={OPEN_STEP_CHECKOUT_MESSAGES_KO} consentInputProps={consentInputProps} />` 를 렌더한다. 따로 luck-deep·match-deep 각각 `phase: 'idle'` 로 `checkoutScreenElement` 결과를 렌더한다.
- 관측 결과: 블록 렌더의 `div` 안에 `input[type=hidden]` 이 없고, 어느 요소에도 `data-ux-key` 밖의 `data-*` 속성이 없다. `consent_checkbox` 의 속성 이름 집합이 `type`·`data-ux-key` 와 넘긴 다섯 속성(`name`·`value`·`id`·`required`·`aria-describedby`)의 합과 같고 `name`·`value`·`id`·`aria-describedby` 값이 넘긴 값 그대로다. 두 화면 렌더에서 `ux.open_to_unlock.04.*` Key 요소들 안에 `input[type=hidden]` 과 `data-ux-key` 밖의 `data-*` 속성이 없다.

### TC-open-to-unlock-060 환불 정책 페이지의 지금 판 본문이 세 문장을 담고 기존 조항 어디에도 168시간이 없다
verifies: AC-open-to-unlock-020; oracle: widget

- 전제: TC-open-to-unlock-027 의 문구 상수 확인과 1절 지금 판 본문 규칙의 도우미 확인 셋.
- 동작: `await refundPolicyPageElement('ko')` 결과를 렌더하고 `currentVersionBodyText(container)` 로 지금 판 본문 글을 얻는다.
- 관측 결과: 지금 판 본문 글에 약관 문장 1·2·3 이 글자 그대로 하나씩 있고 `ux.open_to_unlock.03.open_terms` 가 하나 있으며 렌더가 1절의 접힘 자리 확인을 지난다. 지금 판 본문 글에 `/168\s*시간/` 이 맞지 않는다(기존 조항 포함. 「이전 판」 접힘의 지난 판 글은 보지 않는다, Q-open-to-unlock-31). 문서 순서에서 `open_terms` 앞에 `open_terms` 밖의 텍스트가 있다(기존 조항 뒤에 붙음, ADR-0003 6절). 대조로 렌더 결과의 깊은 복제에 "결제 확인 시각부터 168시간 안에 문의하면 환불합니다." 를 담은 `p` 를 접힘 밖에 덧붙이면 "168시간" 판정이 실패하고, 접힘 안(TC-open-to-unlock-062 대조 (나) 와 같은 자리)에 덧붙이면 그대로 통과함을 먼저 확인한다. 운영 배포본 확인은 TC-open-to-unlock-028 이 한다.

### TC-open-to-unlock-061 고친 기존 조항 문장 넷은 메시지 모듈 값 그대로이고 Key 마다 그 칸 값 하나만 그린다
verifies: AC-open-to-unlock-041; oracle: widget

- 전제: `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 의 다섯 칸이 UXDR-0004 2절 표와 글자 그대로 같은지 먼저 확인한다. `refundClauseOpenTiming` = "리포트는 결제가 확인된 뒤 리포트 화면에서 열어보기를 눌러야 열립니다. 열어보기를 누르는 때 디지털 콘텐츠 제공이 시작된 것으로 봅니다.", `refundClauseWithdrawalLimit` = "열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호)."(법 조항 괄호가 마침표 앞에 든다, Q-open-to-unlock-33 답대로), `termsClauseContentKind` = "리포트는 결제가 확인된 뒤 열어보기를 눌러야 화면에 열리는 디지털 콘텐츠입니다.", `termsClauseWithdrawalLimit` = "리포트는 열어보기를 누르는 때 제공이 시작되므로, 열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다.", `refundWindowPhrase` = "결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지". `getOpenStepLegalClauseMessages('ko')`·`getOpenStepLegalClauseMessages('xx')` 가 그 값과 같다. `apps/web/i18n/legal/open-step-legal.json` 을 `JSON.parse` 로 읽은 값이 객체 하나이고 키 집합이 위 다섯 칸 이름과 같으며 값이 `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 와 엄격히 같다. `apps/web/i18n/legal/KR.ko.json` 을 `JSON.parse` 로 읽은 값의 모든 문자열 값(깊이 따라 모은다)에 UXDR-0004 의 고친 문장 넷과 UXDR-0002 약관 문장 1·2·3 이 부분 문자열로 0건이고, 맨 위가 배열 그대로이며 `openStepTerms`·`openStepLegal` 키가 어디에도 없다(문구는 별도 파일 둘에만 있고 `KR.ko.json` 은 고치지 않는다, 1절 약관 문구 파일, Q-open-to-unlock-36). `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 가 AC-open-to-unlock-041 의 다섯 문장(끝 마침표 없이)과 이 순서로 같은지 먼저 확인한다(상수가 비어 거짓 통과하는 일을 막는다).
- 동작: 네 `element` 값마다 `<OpenStepClauseSentence element={element} messages={OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO} />` 와 `as="p"` 로 한 번 더 렌더한다(여덟 렌더).
- 관측 결과: 렌더마다 `ux.open_to_unlock.03.<element>` Key 요소가 하나이고 텍스트가 element 에 맞는 칸(`refund_clause_open_timing` → `refundClauseOpenTiming` 꼴) 값과 글자 그대로 같다. 기본 렌더의 요소는 `span`, `as="p"` 렌더는 `p` 다. 네 값 모두 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 의 어느 문장도 부분 문자열로 담지 않고 `PAYMENT_TIMING_PATTERNS` 가 맞지 않는다. 네 값을 문장으로 나눈 조각 가운데 1절의 때 문장은 셋(`refundClauseOpenTiming` 둘째 문장·`refundClauseWithdrawalLimit`·`termsClauseWithdrawalLimit`)이고 모두 "열어보기" 를 담는다. `refundClauseWithdrawalLimit` 은 "(전자상거래법 제17조 제2항 제5호)." 로 끝나고 마침표가 끝에 하나뿐이다(`/\.\s*\(/`·`/\.\s*\.$/` 가 맞지 않는다). `as="p"` 로 렌더한 `refund_clause_withdrawal_limit` 요소의 텍스트도 그 괄호까지 담는다(괄호가 Key 요소 글 안에 든다, ADR-0003 2절). `refundWindowPhrase` 에 `/168\s*시간/` 이 없다.

### TC-open-to-unlock-062 환불 정책 페이지의 지금 판 본문에 결제 기준 다섯 문장이 없고 고친 조항 두 문장이 기존 조항 자리에 있다
verifies: AC-open-to-unlock-041; oracle: widget

- 전제: TC-open-to-unlock-061 의 상수 확인과 1절 지금 판 본문 규칙의 도우미 확인 셋.
- 동작: `await refundPolicyPageElement('ko')` 결과를 렌더하고 `currentVersionBodyText(container)` 로 지금 판 본문 글을 얻는다.
- 관측 결과: 렌더가 1절의 접힘 자리 확인을 지난다. 지금 판 본문 글과 「이전 판」 접힘 밖 모든 요소의 `title`·`aria-label` 값에 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 의 다섯 문장이 0건이다. `ux.open_to_unlock.03.refund_clause_open_timing`·`.refund_clause_withdrawal_limit` 가 하나씩 있고 텍스트가 TC-open-to-unlock-061 의 값과 같으며 둘 다 `open_terms` 밖이고 문서 순서에서 `open_terms` 앞이다(기존 조항 자리, ADR-0003 2절). 법 조항 괄호가 Key 요소 글 안에만 있고 뒤에 따로 붙지 않는다(Q-open-to-unlock-33 답, UXDR-0004 2절, ADR-0003 2절): `refund_clause_withdrawal_limit` 요소 텍스트가 "(전자상거래법 제17조 제2항 제5호)." 로 끝나고, 문서 순서에서 그 요소 밖 뒤로 처음 오는 비지 않은 텍스트 노드(`TreeWalker` 로 찾는다)의 글이 앞 공백을 떼고 `(` 나 `.` 로 시작하지 않으며, 그 요소를 담은 가장 가까운 블록 요소(`p`·`li`·`dd`·`td`, 그 요소 자신이 `p` 면 그 부모)의 텍스트에 `/다\.\s*\(전자상거래법/` 과 `/\)\.\s*\./` 이 맞지 않는다. 문서 순서에서 각 Key 요소보다 앞선 조항 제목 문자열(「리포트가 열리는 때」·「청약철회가 제한되는 경우」·「유료 콘텐츠」)을 담은 요소 가운데 마지막 것이 차례로 「리포트가 열리는 때」·「청약철회가 제한되는 경우」 를 담는다(조항 제목은 그대로, UXDR-0004 2절). `terms_clause_*` Key 는 없다. 페이지를 문장으로 나눈 조각 가운데 1절의 때 문장은 모두 "열어보기" 를 담고 그 조각에는 `PAYMENT_TIMING_PATTERNS` 가 맞지 않는다. 때 문장이 아닌 조각(조항 제목과 때를 적지 않는 기존 Hold 문장)은 이 판정에서 보지 않는다. 대조 넷을 렌더 결과의 깊은 복제에 대해 테스트 안에서 먼저 확인한다. (가) `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO[0]` 을 담은 `p` 하나를 접힘 밖(container 의 첫 자식 앞)에 덧붙이면 이 판정이 실패한다(판정 함수가 아무것도 못 찾는 거짓 통과를 막는다). (나) 같은 `p` 를 「이전 판」 접힘 요소 안(접힘이 없으면 container 끝에 `data-ux-key` 가 `PREVIOUS_VERSIONS_UX_KEY` 인 `div` 를 더해 그 안)에 덧붙이면 이 판정이 그대로 통과한다(AC-open-to-unlock-041 끝 문장, 지난 판 글의 옛 문장은 기준을 깨지 않는다). (다) 다섯 문장 어느 것도 부분 문자열로 담지 않는 때 문장 "결제 후에는 단순 변심에 의한 청약철회가 제한됩니다." 를 담은 `p` 하나를 접힘 밖에 덧붙이면 때 문장 판정이 실패한다(다섯 문장 판정과 따로 때 문장 판정이 문장을 잡는지 본다). (라) 접힘 밖에 `h3` "청약철회가 제한되는 경우", `p` "제7조(청약철회가 제한되는 경우)", `h3` "리포트가 열리는 때", `p` "디지털 콘텐츠 제공이 시작된 경우에는 관계 법령에 따릅니다." 를 덧붙여도 이 판정이 그대로 통과한다(조항 제목을 그대로 두는 UXDR-0004 2절 구현과 때를 적지 않는 Hold 문장이 실패로 세지지 않는다). (마) `refund_clause_withdrawal_limit` 요소 바로 뒤 형제 자리에 텍스트 노드 "(전자상거래법 제17조 제2항 제5호)." 를 넣으면 괄호 판정이 실패하고, 그 대신 "." 하나를 넣어도 실패한다(운영 약관이 붙여 온 괄호 조각이 남아 마침표가 겹치는 구현을 잡는지 본다, Q-open-to-unlock-33).

### TC-open-to-unlock-063 이용약관 페이지의 지금 판 본문에 결제 기준 문장과 168시간이 없고 고친 「유료 콘텐츠」 두 문장만 더해진다
verifies: AC-open-to-unlock-041, AC-open-to-unlock-020; oracle: widget

- 전제: TC-open-to-unlock-061 의 상수 확인과 1절 지금 판 본문 규칙의 도우미 확인 셋.
- 동작: `await termsPageElement('ko')` 결과를 렌더하고 `currentVersionBodyText(container)` 로 지금 판 본문 글을 얻는다.
- 관측 결과: 렌더가 1절의 접힘 자리 확인을 지난다. 지금 판 본문 글과 「이전 판」 접힘 밖 요소의 `title`·`aria-label` 값에 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 의 다섯 문장이 0건이고 지금 판 본문 글에 `/168\s*시간/` 이 맞지 않는다. `ux.open_to_unlock.03.terms_clause_content_kind`·`.terms_clause_withdrawal_limit` 가 하나씩 있고 텍스트가 TC-open-to-unlock-061 의 값과 같으며, 두 요소 각각 문서 순서에서 앞선 조항 제목 문자열을 담은 요소 가운데 마지막 것이 「유료 콘텐츠」 를 담는다. `open_terms`·`clause_*`·`refund_clause_*` Key 는 없다(이용약관에는 새 절을 겹쳐 두지 않는다, UXDR-0004 2절). 페이지를 문장으로 나눈 조각 가운데 1절의 때 문장은 모두 "열어보기" 를 담고 그 조각에는 `PAYMENT_TIMING_PATTERNS` 가 맞지 않는다. 때 문장이 아닌 조각(조항 제목과 때를 적지 않는 기존 Hold 문장)은 이 판정에서 보지 않는다. TC-open-to-unlock-062 와 같은 대조 넷((가)~(라). 접힘 밖에 옛 문장을 덧붙이면 실패, 접힘 안에 덧붙이면 통과, 접힘 밖에 새 결제 기준 때 문장을 덧붙이면 실패, 접힘 밖에 조항 제목·Hold 문장을 덧붙이면 통과)을 이 렌더에도 먼저 확인한다. 법 조항 괄호 판정과 대조 (마) 는 환불 정책 자리만의 결정이라 이 TC 에 두지 않는다(UXDR-0004 2절·N절, N절 24). (라) 대조에는 `h3` "유료 콘텐츠" 도 함께 덧붙인다. (나) 대조에는 옛 문장 `p` 와 함께 "168시간" 을 담은 `p` 도 접힘 안에 덧붙여 "168시간" 판정도 그대로 통과함을 본다.

### TC-open-to-unlock-064 운영 배포본의 환불 정책·이용약관 페이지에 결제 기준 다섯 문장이 없고 고친 조항이 열어보기 기준이다
verifies: AC-open-to-unlock-041; oracle: device_manual

- 전제: 개정 약관(ADR-0003 2절 배포 순서 2)이 운영에 배포됐다.
- 동작: 사람이 운영 도메인의 한국 약관 판(KR.ko) 환불 정책 페이지와 이용약관 페이지(KR.ko 판을 고르는 `ko`)를 브라우저로 열고(다른 나라·언어 약관 판 페이지는 보지 않는다, Q-open-to-unlock-35) 브라우저 찾기로 AC-open-to-unlock-041 의 다섯 문장과 "결제가 끝나", "결제와 동시에" 를 차례로 찾는다. 찾은 자리마다 페이지 아래 「이전 판」 접힘 안(지난 판 글)인지 그 밖(지금 판 본문)인지 가른다. 브라우저가 찾은 자리를 보이려고 접힘을 스스로 펼치면 그 자리는 접힘 안이다.
- 관측 결과: 다섯 문장이 두 페이지의 지금 판 본문 어디에도 없다. 「이전 판」 접힘 안에서 찾은 것은 실패로 세지 않는다(AC-open-to-unlock-041 끝 문장, Q-open-to-unlock-31). 「이전 판」 접힘이 있으면 페이지 아래에 있고 그 안에 고친 조항·새 절이 들지 않는다(UXDR-0004 2절). 「리포트가 열리는 때」·「청약철회가 제한되는 경우」(환불 정책)와 「유료 콘텐츠」(이용약관) 조항이 제목 그대로 있고 그 안 문장이 UXDR-0004 2절 표의 고친 문장이다. 「청약철회가 제한되는 경우」 의 고친 문장은 "…제한됩니다(전자상거래법 제17조 제2항 제5호)." 로 끝나고 그 뒤에 괄호나 마침표가 다시 붙지 않아 마침표가 한 번만 찍힌다(Q-open-to-unlock-33). 지금 판 본문에서 "결제가 끝나"·"결제와 동시에" 가 나오면 그 문장이 제공 시작·열림·청약철회 제한의 때를 적지 않는지 보고, 적으면 실패로 서명한다. 같은 확인을 열어보기 단계 운영 배포(배포 순서 5) 뒤에 한 번 더 해서 5의 배포가 개정 약관을 되돌리지 않았는지 본다(ADR-0003 2절 약관 배포 가지·리스크 표). 서명(SGN)에 두 페이지 URL, 두 번의 확인 시각과 그때의 운영 커밋 sha(배포 순서 2 뒤는 P2, 5 뒤는 H), 찾은 검색어별 건수(지금 판 본문과 「이전 판」 접힘 안을 나눠)를 적는다. 5 뒤 확인을 아직 못 했으면 서명에 그렇다고 적고 5 뒤에 이어 적는다.

## 3. 비기능 검증

NFR 은 TC, CI 체크(CIC), 수동 검증 가운데 하나로 덮는다. 수동이면 PRD 의 그 NFR 링크 줄에 `verification: manual` 과 `verification-reason` 을 적는다.

- NFR-open-to-unlock-01·03 은 PRD 링크 줄에 `verification: manual` 과 사유가 있다. 그 AC(023·025)는 2절 TC-open-to-unlock-031~034 가 도구 시험과 운영 서명으로 덮는다.
- NFR-open-to-unlock-02·04 는 ADR-0003 7절 CIC-0001 이 checks 로 잇고 아래 두 TC 가 측정한다. 두 TC 는 인수 테스트 경로 아래 있어 CIC-0002 에서 돈다(CIC-0002 는 AC-open-to-unlock-024·026 을 checks 로 잇는다).

### TC-open-to-unlock-040 보호 경로 렌더 테스트가 본문을 내보낸 경로 0개를 보고한다
verifies: NFR-open-to-unlock-02, AC-open-to-unlock-024; oracle: integration

- 측정 방법: TC-open-to-unlock-016 의 호출기로 `OPEN_STEP_GUARDED_ROUTES` 전체를 luck-deep·match-deep 열기 전 구매 각각에 대해 세션 P·세션 O 에서 돈다. 경로마다 본문 문장이 응답에 있거나 `loadReportSections` 가 불렸거나 호출기가 그 export 를 부르지 못했으면 새는 경로로 센다. 테스트는 끝에 `새는 경로 수: <n> / 전체 <m>` 한 줄을 출력하고 n 으로 판정한다.
- 기준값: n = 0. m 은 `OPEN_STEP_GUARDED_ROUTES.length × 2(상품) × 2(세션)` 와 같다(빠진 경로 없이 다 돌았다는 확인). 대조군으로 같은 subjectId 를 연 상태로 결과·궁합 페이지를 부르면 본문 문장이 보여야 한다.

### TC-open-to-unlock-041 열기 전 구매 픽스처를 결과·궁합 페이지로 렌더한 본문 노출이 0건이다
verifies: NFR-open-to-unlock-04, AC-open-to-unlock-026; oracle: integration

- 측정 방법: 결제 확인·열람 시각 없음 픽스처를 luck-deep 셋, match-deep 셋(섹션 수가 다른 subjectId) 두고 결과 페이지·궁합 페이지 기본 export 로 렌더한다. 렌더마다 본문 문장이 보인 수를 세어 합계를 `본문 노출 건수: <n> / 렌더 <m>` 한 줄로 출력한다.
- 기준값: n = 0, m = 6. 같은 subjectId 를 연 상태로 렌더하면 본문 문장이 모두 보여야 한다(금지 목록이 비거나 모듈 대체가 닿지 않아 0 이 나오는 거짓 통과를 막는 대조군).

## 4. 실행 환경

- 테스트 루트: Product `pipeline.yaml` 의 `trace.test_roots` 와 같은 `test/`·`integration_test/` 다. widget TC 는 `test/acceptance/open-to-unlock/`, integration TC 는 `integration_test/acceptance/open-to-unlock/` 에 둔다. 둘 다 QA 소스 쓰기 범위(`test/acceptance/**`·`integration_test/acceptance/**`) 안이다.
- 인수 테스트 가르기: vitest 에는 태그가 없어 ADR-0003 7절대로 경로로 가른다. 경로에 `acceptance` 디렉터리가 든 파일이 `acceptance` 태그 파일이다. CIC-0002 가 `corepack pnpm test test/acceptance integration_test/acceptance` 로 돌리고 CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다.
- 실행기: vitest. widget TC 파일은 머리에 `// @vitest-environment jsdom` 을, integration TC 파일은 `// @vitest-environment node` 를 둔다. 공유 설정 파일 없이 테스트 파일 안에서 정한다(N절 7). integration TC 가 HTML 을 DOM 으로 읽을 때(TC-open-to-unlock-046·048)는 `jsdom` 의 `JSDOM` 을 테스트 안에서 만든다.
- `server-only`: 테스트 파일에서 `vi.mock('server-only', () => ({}))` 로 빈 모듈로 바꿔 `report-content`·`report-content-source`·`match-paid-items-source` 를 부를 수 있게 한다.
- 시간대: integration TC 는 파일 머리에서 시각을 만들기 전에 `process.env.TZ = 'UTC'` 를 두어 `formatKst`·`parseIsoWithOffset`·`refundWindowEndsAt` 이 실행 기기 시간대에 기대지 않음을 함께 본다. TC-open-to-unlock-044 는 같은 파일 안에서 TZ 를 세 값으로 바꾼다.
- 시험 DB: TC-open-to-unlock-042 는 기존 시험 대역 `sqliteD1()`(Node 내장 SQLite, 새 의존성 없음)과 임시 디렉터리 파일 저장소를 쓴다(ADR-0001 2절). 운영 D1 과 같은 SQLite 방언이다. TC-open-to-unlock-058 은 같은 대역의 `sqliteD1UpTo(4)` 로 열어보기 단계 배포 전 스키마를 만든다(ADR-0004 6절).
- 도구 판: Node, vitest, React Testing Library, jsdom 판은 Source lockfile 과 기존 고정 판을 따른다. 기기 수동 확인(device_manual)은 데스크톱 Chrome 최신 안정판 한 대로 한다.
- 외부 호출: 결제 대행사와 운영 저장소에는 닿지 않는다. 모든 자동 TC 는 `PaymentCanceller` 스텁과 메모리 저장소나 `sqliteD1()`·임시 파일 저장소를 쓰고, 기존 코드가 외부로 나가는 경로(서버 액션)는 전역 `fetch` 대체로 막는다. `checkoutScreenElement`·`contractScreenElement` 는 렌더만 하고 결제 대행사·서버 액션을 부르지 않는다(ADR-0004 6절).

## 5. 회귀 보존

- 결과·궁합 페이지의 기존 테스트: 결제 확인 전·환불됨·구매 없음은 `unchanged` 로 기존 렌더를 지나야 한다(PRD 5절, TC-open-to-unlock-003). 결제하지 않은 궁합 페이지의 궁합 유료 항목 표시도 기존 그대로다. 기존 페이지 테스트가 깨지면 기존 동작을 바꾼 것이다.
- payment-launch TASK-4(PR #8) 환불 스크립트 테스트: 판정 규칙(열람 우선, KST 날짜 단위 기간)과 `--inquiry-at` 필수 인자가 이 에픽에서 바뀌므로 그 테스트의 기대값은 ADR-0002 에 맞춰 고쳐야 한다. 168시간 경계를 기대하는 옛 기대값은 지운다. 열람·기간과 상관없는 부분(결제 대행사 호출 꼴, 입력 구매 id 검증)은 그대로 통과해야 한다.
- payment-launch TASK-5(PR #9) 약관 페이지 테스트: 기존 환불 조항은 제목과 자리가 그대로 있고 그 뒤에 열어보기 절이 더해져야 한다. 기존 조항 네 문장과 "168시간" 구절은 UXDR-0004 로 바뀌므로 그 문장을 기대하는 옛 기대값은 UXDR-0004 2절 표의 고친 문장으로 고친다. 「청약철회가 제한되는 경우」 문장 뒤 법 조항 괄호를 따로 된 조각으로 기대하던 옛 기대값도 괄호가 고친 문장 안 마침표 앞에 든 꼴로 고친다(Q-open-to-unlock-33). 같은 조항의 다른 문장과 그 밖의 조항, 다른 slug 의 페이지, 페이지 아래 「이전 판」 접힘(자리·접힘 제목·여닫기 동작·판 날짜 표시·지난 판 글), 다른 나라·언어 약관 판 페이지(KR.ko 밖 판은 본문·Key 가 그대로다, Q-open-to-unlock-34)는 기존 기대값 그대로 통과해야 한다(ADR-0003 2절, UXDR-0004 2절, PRD 5절 Hold). 다른 판 페이지의 기존 테스트가 고친 문장이나 그 번역을 기대하도록 바뀌었으면(2026-10-21 되돌린 번역, 커밋 4c25801) 그 기대값을 되돌린다. `KR.ko.json` 의 글은 이 에픽이 고치지 않으므로(고친 문장은 렌더할 때 갈아 낸다, Q-open-to-unlock-36) 그 파일 값을 직접 읽는 기존 테스트는 기존 기대값 그대로 통과해야 하고, 바뀌는 것은 페이지 렌더 결과를 보는 기대값뿐이다. 이 테스트는 인수 테스트 경로 밖이라 P2 로컬 게이트에서 R 의 판으로 돈다(N절 22 상류 확인 요청).
- 약관 배포 전에 운영에 나간 변경(예: 2026-10-12 통신판매업 신고번호·공정위 링크)과 그 테스트: 약관만 먼저 내는 배포(배포 순서 2)는 지금 운영에 선 main 커밋 R 에서 딴 가지에 epic root 끝 E 의 약관 파일만 경로로 가져온 커밋 하나를 얹어 낸다(Q-open-to-unlock-30·32 답, ADR-0003 2절·UXDR-0004 2절). 테스트 파일은 가져오지 않으므로 P2 에서 도는 테스트는 R 의 것이다. 그래서 R 에 있는 그 변경의 테스트는 P2 와 H 에서도 기존 기대값 그대로 통과해야 한다. 열어보기 약관 문구는 `KR.ko.json` 옆 별도 파일 둘(`open-step-terms.json`·`open-step-legal.json`)에만 있고 `KR.ko.json`·메시지 사전·다른 판 파일은 R 그대로다(ADR-0003 2절·6절, Q-open-to-unlock-36). P2 는 pull request 로 머지하지 않아 CI 가 돌지 않으므로(ADR-0003 7절) 운영자가 P2 에서 로컬 게이트 다섯 명령을 돌릴 때 이 테스트가 함께 돈다. 운영에서 그 변경이 남았는지는 TC-open-to-unlock-029 의 배포 전 확인 셋(`git merge-base --is-ancestor R P2`)이 근거다.
- payment-launch 결제 화면·계약 내용 화면 테스트: 다섯 요소의 문구 기대값은 UXDR-0003 으로 바뀐다. 체크해야 결제할 수 있는지, 결제 진행·대기·실패 동작 같은 기존 규칙은 그대로 통과해야 한다(ADR-0004 2절·3절 리스크 표, TC-open-to-unlock-051).
- payment-launch TASK-11 결제 확인 칸 체크 시각 테스트: 이 에픽은 체크 시각 기록 경로와 칸을 바꾸지 않으므로(ADR-0004 2절) 기존 기대값 그대로 통과해야 한다. TC-open-to-unlock-058 이 이관 전후 같은 꼴을 따로 본다.
- 서버 액션 `unlockReport`·`confirmPayment` 와 결제 복귀 경로의 기존 테스트: 이 에픽은 시그니처를 바꾸지 않는다(ADR-0001 6절). 반환값 꼴과 리다이렉트 목적지가 바뀌지 않아야 한다(UXDR-0001 3절).
- Q-open-to-unlock-22 답에 맞춰 결제한 브라우저만 열 수 있게 하는 테스트가 Source 에 들어갔다면 S4 가 그 판정과 함께 걷는다(ADR-0001 2절). 남겨 두면 TC-open-to-unlock-010·045 와 맞선다.

## N. Notes

1. 이번 판에서 ADR 갱신을 따라 고친 것: 경로 머리를 `src/` 에서 `apps/web/` 로 옮겼다. 서버 액션·결제 복귀 경로 호출을 `GuardedRoute.module`·`exportName` 과 6절의 `unlockReport`·`confirmPayment`·`GET` 시그니처로 적었다(옛 N절 1). 페이지·opengraph 의 `params: Promise<…>` 꼴(옛 N절 2), 문구 prop `OPEN_STEP_MESSAGES_KO`·`OPEN_STEP_TERMS_MESSAGES_KO`(옛 N절 3), SQL 조건을 보는 TC-open-to-unlock-042(옛 N절 4. 처음에는 pg-mem 위 `createSqlPurchaseStore` 였고 N절 4 대로 `sqliteD1()` 위 `createD1PurchaseStore` 와 `createFilePurchaseStore` 로 바뀌었다), `report-content-source` 모듈 대체 픽스처(옛 N절 5), `ratePercent` 반올림 15.79(옛 N절 8), `parseIsoWithOffset`(TC-open-to-unlock-031), 태그 대신 경로로 가르는 인수 테스트 선택(ADR-0003 7절)을 반영했다. TC-open-to-unlock-040·041 번호는 바꾸지 않고 새 TC 를 042 로 더했다.
2. `unlockReport(_prev, formData)` 의 `FormData` 필드 이름이 ADR-0001 6절에 없다. ADR-0001 N절이 이 요청을 받아 S4a TASK-0a 가 기존 `unlockReport` 테스트의 입력 꼴을 읽어 그 N절에 적기로 했다. TASK-0b 는 그 줄을 그대로 쓴다. TC-open-to-unlock-016 은 반환값에 본문이 없고 `loadReportSections` 가 불리지 않는지를 보므로 필드가 틀려도 거짓 실패는 없지만, 픽스처 구매를 가리키지 못하면 그 경로의 시험이 얕아진다.
3. `confirmPayment` 는 결제 대행사 확인을 부를 수 있으나 그 포트가 6절에 없다. 2와 같이 TASK-0a 가 결제 확인 모듈 경로를 ADR-0001 N절에 적는다. 그때까지 TC-open-to-unlock-016 은 전역 `fetch` 를 막아 외부 호출을 끊고 반환값만 본다. 기존 결제 클라이언트가 `fetch` 밖의 길(SDK 소켓 등)로 나가면 TASK-0b 가 TASK-0a 가 적은 그 모듈을 대체한다.
4. 2026-10-11 ADR-0001 이 운영 DB 를 D1(SQLite)로 바로잡아 TC-open-to-unlock-042 의 시험 DB 를 pg-mem 에서 기존 `sqliteD1()` 로 바꾸고 로컬 파일 저장소 구현도 같은 TC 로 돌리게 했다. `sqliteD1()` 도 한 프로세스 안에서 문장이 차례로 돌아 TC-open-to-unlock-042 는 SQL 조건과 반환 행을 보고, 동시 요청 원자성은 갱신 한 문장이라는 구조(ADR-0001 2절)에 기댄다.
5. 페이지 기본 export 를 `react-dom/server` 로 HTML 로 만드는 일은 페이지 안에 다른 async 서버 컴포넌트가 있으면 스트리밍 렌더(`renderToReadableStream`)가 필요할 수 있다. 어느 것을 쓰든 TC 의 관측(HTML 문자열)은 같다. `checkoutScreenElement`·`contractScreenElement` 결과도 ADR-0004 6절대로 RTL `render` 나 `renderToStaticMarkup` 에 넘긴다.
6. device_manual TC 가운데 TC-open-to-unlock-032·034 는 열어보기 단계 운영 배포(D) 뒤 한 달이 지나야 서명할 수 있다. AC-open-to-unlock-023·025 의 상위 NFR 우선순위가 각각 should·must 이고 AC-open-to-unlock-025 는 must 라 S5 출구(must AC 전부 pass 또는 면제)와 때가 맞지 않는다. TC-open-to-unlock-028·029·030 도 열어보기 단계 운영 배포(ADR-0003 2절 배포 순서 5) 뒤에야 서명할 수 있어 S5 안에서 서명할 수 있는지는 운영 일정에 달렸다. TC-open-to-unlock-039 는 지침 대조 기록이 확정되면 배포 전에도 서명할 수 있다. PO 가 S5 에서 면제(WVR)로 둘지, 서명 시점을 따로 정할지 판단해야 한다(상류 확인 요청).
7. Product `pipeline.yaml` 의 QA 소스 쓰기 범위에 `dart_test.yaml`·`flutter_test_config.dart` 가 들어 있다. 이 프로젝트 스택은 nextjs 라 맞지 않는다. 이 계획은 vitest 공유 설정 파일을 쓰지 않고 파일 머리 주석·`vi.mock`·`process.env.TZ` 로 환경을 정해 QA 범위 안에서 끝나게 했다. 그래도 범위 줄은 사람이 고쳐야 한다.
8. AC-open-to-unlock-018 의 "테스트 결제와 실구매 모두" 는 `PurchaseRecord` 에 테스트 결제 표시가 없어서 채우기가 결제를 가리지 않는다는 뜻으로 읽었다. TC-open-to-unlock-024 는 소액 결제와 실구매 꼴 결제를 함께 넣어 제외가 없음을 본다.
9. 환불 스크립트 CLI 진입점 경로는 ADR-0002 N절대로 비어 있다. 이 계획은 `runRefund`·`formatRefundOutcome`·`exitCodeOf`·`parseInquiryAt` 으로 진입점의 몸체를 덮고 인자 해석 자체는 시험하지 않는다. 운영 스크립트 셋(`apps/web/scripts/ops/`)도 같은 이유로 몸체 함수만 시험한다.
10. 접근 규칙: PRD 가 REQ-open-to-unlock-021·AC-open-to-unlock-031 로 "결과 링크를 가진 누구나 어느 브라우저에서나 열 수 있다" 를 요구로 정했다(Q-open-to-unlock-25). 지난 판의 "구매자 아닌 사람의 접근 규칙은 AC 가 없다" 는 걷었다. 두 세션 TC(TC-open-to-unlock-001·002·004·010·011·016·040·045·046·048)는 `getReportAccess` 를 대체하지 않고 실제 구현을 써서 결제 기록이 없는 세션이 막히지 않는지 본다. TC-open-to-unlock-017 의 `canView` false 스텁은 오류 응답에 본문이 없는지만 본다.
11. 채운 기록이 미열람 비율 분모·분자에 드는 문제(옛 ADR-0003 N절 상류 확인 요청)는 Q-open-to-unlock-19 답("배포 뒤 결제만 센다")으로 닫혔다. TC-open-to-unlock-025·026·031·033 이 D 전 기록을 픽스처에 넣어 빠지는지 본다.
12. 2026-10-11 S3 재실행(22:40) QA 반복 1: 직전 findings 는 없었다. TC-open-to-unlock-042 에 상품 거르기 행 (f) 와 오프셋 꼴 `paid_at` 의 `julianday` 비교 단계 (6), 새로 쓴 시각의 UTC `Z` 꼴 확인을 더했다. 환불 판정 1(결제 확인 전·환불됨·구매 없음)을 덮는 TC-open-to-unlock-043 을 더했다. TC-open-to-unlock-029 에 넷째 체크리스트 항목이 TC-open-to-unlock-039 몫임을 적었다.
13. 2026-10-11 S3 재실행(22:40) QA 반복 2: 반복 1 findings(TC-open-to-unlock-042|design-engineer-02)를 고쳤다. p1~p4 의 결제 확인을 D + 1일, 기준 시각 T 를 D + 2일로 정해 채우기 대상에서 빼고 (4) 에서 그대로인지 본다. (5) 는 p4 를 더해 `completeRefund`(p2)와 `releaseRefundClaim`(p4)을 따로 부르게 했다. 채우기가 처리 중·환불된 기존 행도 바꾸는 것은 ADR-0003 의 결정대로 두었다.
14. 2026-10-12 S3 재실행 QA 반복 1: 직전 findings 는 없었다. 기준점을 운영 첫 실결제에서 열어보기 단계 운영 배포 D 로 옮긴 PRD 결정과 ADR-0003 갱신에 맞춰 TC-open-to-unlock-024·025·026·029·030·031·032·033·034·039·042 를 고쳤다.
15. 세션 P 의 쿠키: AC-open-to-unlock-001·002·007·008·012·031·032·033 은 결제한 브라우저와 결제 기록이 없는 다른 브라우저를 함께 시험하라고 한다. 세션 O(쿠키 없음)는 ADR 시그니처만으로 만들 수 있지만, 세션 P 가 담을 기존 쿠키의 이름·값은 ADR-0001 6절에 없다(2절은 기존 소유자 판정 `isOwner` 를 말하기만 한다). 상류 확인 요청(엔지니어, design-qa-02): S4a TASK-0a 가 기존 결제 흐름이 결제한 브라우저에 남기는 쿠키 이름과 시험용 값을 ADR-0001 N절에 적거나, 그 쿠키를 담은 `Request` 와 `next/headers` 대체 값을 만드는 시험 도움 함수를 ADR-0004 의 `premium-screens.tsx` 처럼 6절에 더한다. 그 전까지 TASK-0b 는 세션 P 를 "기존 결제 흐름 테스트가 쓰는 쿠키" 로 만든다. 또 실제 `getReportAccess()` 가 `getPurchaseStore()` 가 아닌 기존 `store()` 를 바로 읽으면 두 세션 TC 의 메모리 저장소 픽스처가 닿지 않는다. 그 경우 TASK-0a 가 `getReportAccess` 가 읽는 저장소와 그 대체 지점을 ADR-0001 N절에 적는다.
16. 궁합 유료 항목의 기존 렌더 경로(기존 궁합 계산)는 ADR 6절 밖이라 감시할 수 없다. TC-open-to-unlock-048 은 픽스처 원천(`match-paid-items-source`) 감시와 함께 `getMatchPaidItemsLabels('ko')` 의 기존 화면 문구가 열기 전 HTML 에 없는지로 기존 렌더가 `unchanged` 밖에서 남은 경우를 잡는다. 기존 궁합 화면이 이 라벨 말고 다른 문구로 점수·카드를 그리면 놓칠 수 있다. 궁합 opengraph 이미지가 점수를 담는지(ADR-0001 N절 상류 확인 요청)는 PO 답을 기다리고, 이 계획은 열기 전 opengraph 요청 동안 `loadMatchPaidItems` 호출 0회만 본다.
17. 2026-10-13 S3 재실행 QA 반복 1: 직전 findings 는 없었다. PRD 의 Q-open-to-unlock-21·23·24·25·26 반영과 ADR-0001·0002·0004·UXDR-0003 에 맞춰 고친 것:
    - 환불 기간을 168시간에서 KST 날짜 단위로: TC-open-to-unlock-019·021·022·023·035 를 AC 에 적힌 시각으로 다시 쓰고 `REFUND_WINDOW_MS` 대신 `refundWindowEndsAt`·`refundWindowLastSecond`·`windowLastSecond`, 출력 줄 `환불 기간 마지막 시각` 을 쓴다. AC-open-to-unlock-030 을 덮는 TC-open-to-unlock-044 를 더했다(세 시간대에서 같은 결과). TC-open-to-unlock-024·026 의 168시간 언급을 고쳤다.
    - 다른 브라우저: 1절에 두 세션 규칙을 두고 TC-open-to-unlock-001·002·004·010·011·016·040 을 두 세션으로 넓혔다. AC-open-to-unlock-031 을 덮는 TC-open-to-unlock-045 를 더했다.
    - 누구나 열기 고지: TC-open-to-unlock-001·006·008·011·013 에 `anyone_opens_notice` 를 넣고 AC-open-to-unlock-032 를 덮는 TC-open-to-unlock-046·047 을 더했다. 안내 문구 기대값을 "단순 변심으로는" 이 든 UXDR-0002 새 문구로 바꿨다.
    - 궁합 유료 항목: 픽스처·금지 목록·`loadMatchPaidItems` 감시를 공통 규칙에 더하고 `paidItems` 칸을 TC-open-to-unlock-007·012·017 에 반영했다. AC-open-to-unlock-033 을 덮는 TC-open-to-unlock-048·049 를 더했다.
    - 결제·계약 내용 화면: AC-open-to-unlock-034·035·036 을 덮는 TC-open-to-unlock-050~053 을 더했다. 시험 진입점 `checkoutScreenElement`·`contractScreenElement`(ADR-0004 6절)로 화면 전체를, `CheckoutOpenStepBlock`·`ContractDeliveryMethod` 로 순서·속성 넘김을 본다.
    - 약관: TC-open-to-unlock-027·028 에 "168시간" 부재와 날 단위·단순 변심 문장을 더했다. TC-open-to-unlock-039 근거 칸에 이 에픽 안 보강의 TC 결과를 더했다.
18. 2026-10-13 S3 재실행(014) QA 반복 1: 직전 findings 는 없었다. PRD 의 Q-open-to-unlock-27·28 반영(REQ-open-to-unlock-027·028, AC-open-to-unlock-037~040)과 ADR-0002·0003·0004 갱신에 맞춰 고친 것:
    - AC-open-to-unlock-037: 채우기 뒤 새 스크립트가 T 와 D 사이 문의를 열람함으로 거절하는 TC-open-to-unlock-054 를 더했다. 채우기 전 `decideRefund` 대조군으로 채우기가 거절의 원인임을 함께 본다.
    - AC-open-to-unlock-038: 환불 스크립트 출력 첫 줄 `실행 시각:`(ADR-0002 6절 `ranAt`)을 보는 TC-open-to-unlock-055 와 체크리스트 항목을 사람이 확인하는 TC-open-to-unlock-056 을 더했다. 채우기 실행 시각은 CLI 진입점 출력(ADR-0003 6절)에만 있어 자동 TC 로 잡지 않고 TC-open-to-unlock-056 이 운영 기록에서 견준다.
    - AC-open-to-unlock-039: 체크리스트의 새 결제 화면 문구가 선 시각·판독 규칙 줄·30분 안 체크 건수를 보는 TC-open-to-unlock-057 을 더했다.
    - AC-open-to-unlock-040: `payWithConsentChecked`·`sqliteD1UpTo`·`tableColumns`·`OPEN_STEP_PURCHASE_COLUMNS` 로 이관 전후 같은 꼴과 칸 차이를 보는 TC-open-to-unlock-058, 결제 화면 블록이 숨은 값을 내지 않고 체크 칸 속성을 그대로 넘기는지 보는 TC-open-to-unlock-059 를 더했다.
    - AC-open-to-unlock-020: ADR-0003 이 더한 `refundPolicyPageElement` 로 기존 조항까지 담은 페이지 전체를 렌더하는 TC-open-to-unlock-060 을 더했다. TC-open-to-unlock-027 은 절만 보므로 기존 조항에 남은 "168시간" 을 놓쳤다.
    - TC-open-to-unlock-023 에 출력 첫 줄 `실행 시각:` 을, TC-open-to-unlock-029 에 새 체크리스트 항목의 담당 TC 를 적었다. 1절 표·4절·5절에 새 심볼과 TASK-11 회귀를 더했다.
    - TC-open-to-unlock-056·057 도 N절 6 의 device_manual 과 같이 열어보기 단계 운영 배포 뒤에야 서명할 수 있다. TC-open-to-unlock-056 은 그 사이 문의가 모두 처리돼야 미처리 없는 서명이 된다.
    - N절 15 의 세션 P 쿠키 요청은 ADR-0001 이 아직 풀지 않아 그대로 남긴다(상류 확인 요청, 엔지니어).
19. 2026-10-13 S3 재실행(Q-open-to-unlock-29 답 반영 뒤) QA 반복 1: 직전 findings 는 없었다. 입력 questions.md 에 `[S3]` 표지 질문은 없다. PRD 의 REQ-open-to-unlock-016 보강·AC-open-to-unlock-041 과 UXDR-0004, ADR-0003 6절의 `termsPageElement`·`TERMS_SLUG`·`legal-clause-messages.ts`·`OpenStepClauseSentence`, UX Key 레지스트리의 03 Key 넷에 맞춰 고친 것:
    - AC-open-to-unlock-041: 메시지 상수와 표시 컴포넌트를 보는 TC-open-to-unlock-061, 환불 정책 페이지 전체를 보는 TC-open-to-unlock-062, 이용약관 페이지 전체를 보는 TC-open-to-unlock-063(AC-open-to-unlock-020 의 "168시간" 부재도 이용약관 쪽에서 덮는다), 운영 배포본을 사람이 보는 TC-open-to-unlock-064 를 더했다. AC 끝 문장("때를 적은 문장은 모두 열어보기 기준")은 1절 공통 규칙의 때 문장(`LEGAL_TIMING_PATTERNS` 와 `TIME_MARKER_PATTERNS`, 23 에서 고침)으로 문장을 골라 판정한다. 패턴 밖 표현으로 때를 적은 문장은 자동 TC 가 놓칠 수 있어 TC-open-to-unlock-064 의 사람 확인이 받친다.
    - TC-open-to-unlock-028 을 이용약관 페이지까지 넓혔고 TC-open-to-unlock-029 의 개정 약관 항목 근거에 TC-open-to-unlock-064 를 더했다. 1절 표·공통 규칙과 5절 TASK-5 회귀 줄을 고쳤다.
    - 기존 조항의 "168시간" 이 든 문장은 UXDR-0004 N절대로 아직 모른다. 그래서 이 계획은 두 페이지의 지금 판 본문(22 이후)에서 `/168\s*시간/` 이 없는지와 `refundWindowPhrase` 값만 보고 그 문장 전체를 견주지 않는다. 문장이 확정되면(UXDR-0004 N절 상류 확인 요청) TC-open-to-unlock-061 전제에 그 문장을 더한다.
    - TC-open-to-unlock-062·063 의 조항 제목 확인은 조항 제목 문자열을 담은 요소의 문서 순서로 본다. 기존 약관이 조항 제목을 따로 된 요소로 두지 않으면 이 부분 확인은 S4a TASK-0a 가 ADR-0003 N절에 적는 약관 본문 구조에 맞춰 TASK-0b 가 같은 뜻(Key 요소가 그 조항 안)으로 옮긴다.
    - TC-open-to-unlock-064 도 N절 6 의 device_manual 과 같이 개정 약관 운영 배포(배포 순서 2) 뒤에야 서명할 수 있다.
20. 2026-10-13 S3 재실행(Q-open-to-unlock-30 답 반영 뒤) QA 반복 1: 직전 findings 는 없었다. 입력 questions.md 의 `[S3]` 질문 Q-open-to-unlock-30 은 답("지금 운영 main 에서")이 있고 ADR-0003 2절이 약관 배포 가지(뿌리 R, 약관 task 커밋만 얹은 P2, 배포 전 확인 셋, 5의 배포 커밋 H 확인)로 옮겼다. 답은 배포 절차만 정하고 PRD 문장이나 새 AC 를 요구하지 않아 상류 결함은 없다. ADR 6절의 코드 심볼은 바뀌지 않아 자동 TC 는 고치지 않았다. Q-open-to-unlock-30 답대로 고친 것:
    - TC-open-to-unlock-029: 개정 약관 운영 배포 항목 근거의 R·P2 sha·얹은 커밋 목록·배포 전 확인 셋 결과와, 열어보기 단계 운영 배포 항목 근거의 H sha·H 확인 결과를 관측에 더했다(ADR-0003 2절·6절 체크리스트 칸). ADR 결정이 지켜졌는지 사람이 체크리스트에서 확인하는 길이다.
    - TC-open-to-unlock-064: 5의 배포가 개정 약관을 되돌리지 않았는지 보도록 배포 순서 5 뒤 재확인과 확인마다의 운영 커밋 sha 를 서명에 더했다(ADR-0003 리스크 표 "5의 배포가 2가 낸 약관을 되돌림").
    - 5절: 약관 배포 전에 운영에 나간 변경(2026-10-12 통신판매업 신고번호·공정위 링크 등)의 테스트가 P2·H 에서 그대로 통과해야 한다는 줄을 더했다(UXDR-0004 2절, ADR-0003 7절 P2 로컬 게이트).
    - 운영 배포 기록(운영 커밋 sha 를 읽는 도구)은 ADR-0003 N절대로 S4a 가 정한다. 그때까지 TC-open-to-unlock-029·064 의 운영 커밋 sha 는 운영자가 쓰는 배포 도구가 보이는 값을 그대로 옮긴다.
21. 2026-10-14 S3 재실행(008) QA 반복 1: 직전 findings 는 없었다. 입력 questions.md 의 `[S3]` 질문은 Q-open-to-unlock-30 하나이고 20 대로 이미 반영됐다. PRD·UXDR·UX Key 레지스트리·ADR-0001~0003 은 지난 판과 달라진 곳이 없고 ADR-0004 는 6절 심볼을 바꾸지 않고 N절에 `baseline: green` 근거 한 줄만 더했다. 그래서 TC 의 동작·관측은 고치지 않았다. 고친 것:
    - 머리말에 템플릿(test-plan/v1.0)의 `baseline: green` 규칙 줄을 옮겼다.
    - `baseline: green` 은 TC-open-to-unlock-058 하나에만 둔다. 근거는 ADR-0004 2절(결제 확인·체크 시각 기록 경로는 이 에픽에서 바뀌지 않고 0005 이관은 `OPEN_STEP_PURCHASE_COLUMNS` 셋만 더한다)과 N절(2026-10-14 엔지니어 반복 1)이다. 시험 도움 함수 `payWithConsentChecked`·`sqliteD1UpTo`·`tableColumns` 몸체와 0005 이관은 TASK-0a 가 넣으므로 이 TC 는 작성 task 뒤 다른 구현 없이 green 이다. 같은 AC-open-to-unlock-040 을 보는 TC-open-to-unlock-059 는 새 컴포넌트 `CheckoutOpenStepBlock` 을 보므로 붙이지 않는다. TC-open-to-unlock-003(`unchanged` 갈래)·051(기존 속성 넘김)도 지금 동작을 지키는지 보지만 새 심볼(`getReportView`·`CheckoutOpenStepBlock`)을 불러 스텁에서 red 이므로 붙이지 않는다. 5절의 회귀 보존은 기존 테스트라 TC 가 아니다.
    - N절 15 의 세션 P 쿠키 요청은 ADR-0001 2절이 결제한 브라우저를 알아보는 쿠키를 쓰지 않는다고만 적고 기존 결제 흐름 쿠키의 이름·값은 여전히 적지 않아 그대로 남긴다(상류 확인 요청, 엔지니어).
22. 2026-10-21 S3 재실행 QA 반복 1: 직전 findings 는 없었다(입력 사본에 findings 가 없다). 입력 questions.md 의 `[S3]` 질문은 Q-open-to-unlock-30·32 이고 둘 다 답이 있으며 ADR-0003 2절이 반영했다. Q-open-to-unlock-31 은 `[S2]` 이고 PRD 가 REQ-open-to-unlock-016·AC-open-to-unlock-020·041 범위를 지금 판 본문으로 좁혔다. 이 트랙에 PRD 문장이나 새 AC 를 요구하는 답은 없어 상류 결함은 없다. 21 은 두 답 전의 입력으로 썼으므로 그에 맞춰 고친 것:
    - Q-open-to-unlock-31 답대로(지난 판 그대로): 1절에 지금 판 본문 규칙(ADR-0003 6절 `currentVersionBodyText`·`PREVIOUS_VERSIONS_UX_KEY` 와 도우미 확인 셋)과 접힘 자리 확인(ADR-0003 리스크 표의 "Key 가 빠지거나 지금 판 본문까지 감쌈")을 더하고 약관 문장 나누기에서 접힘을 뺐다. TC-open-to-unlock-060·062·063 의 "페이지 전체" 판정을 지금 판 본문 글로 바꾸고 접힘 밖에 덧붙이면 실패, 접힘 안에 덧붙이면 통과하는 대조를 더했다(AC-open-to-unlock-041 끝 문장). TC-open-to-unlock-028·064 의 사람 확인은 「이전 판」 접힘 안에서 찾은 것을 실패로 세지 않고 따로 적게 했다. 레지스트리 Key `previous_versions`·`previous_versions_label` 을 쓴다.
    - Q-open-to-unlock-32 답대로(약관 파일만 경로로 가져오기): TC-open-to-unlock-029 의 개정 약관 운영 배포 항목 근거를 E sha·가져온 파일 목록·P2 로컬 게이트 결과·사전 약관 키 밖 차이 없음으로, H 확인을 사전 밖 약관 파일 diff·사전 약관 키 비교로 고쳤다. 5절의 약관 배포 가지 줄을 고쳤다.
    - TC 번호·`verifies`·`oracle`·`baseline` 은 바꾸지 않았고 새 TC 는 없다. ADR-0001·0002·0004, UXDR-0001~0003 은 21 과 달라진 곳이 없어 그 TC 는 고치지 않았다.
    - 상류 확인 요청(엔지니어, design-qa-01): ADR-0003 2절은 P2 에 테스트 파일을 가져오지 않고 P2 에서 로컬 게이트(`corepack pnpm test --exclude '**/acceptance/**'` 포함)를 통과해야 배포 순서 2 를 내게 했다. 그런데 payment-launch TASK-5 의 기존 약관 페이지 테스트(인수 테스트 경로 밖)가 고친 네 문장 자리나 "168시간" 구절의 옛 문장을 기대하면, 5절대로 고친 기대값은 E 에만 있고 P2 에는 R 의 옛 기대값이 남아 P2 로컬 게이트가 실패하고 배포 순서 2 가 멈춘다. 결정이 지켜지는지 볼 길이 막히는 셈이다. 질문: P2 의 기존 약관 테스트를 어떻게 맞추나? 선택지: (가) 그 기존 약관 테스트 파일을 약관 파일 목록에 넣어 E 판을 함께 가져온다 / (나) S4a TASK-0a 가 R 의 기존 약관 테스트가 옛 문장을 기대하지 않음을 확인해 ADR-0003 N절에 적고, 기대하면 (가) 로 간다 / (다) P2 로컬 게이트에서 그 테스트만 빼고 그 까닭을 체크리스트에 적는다. 제안 표지 `[S3]`(배포 절차만 바뀌고 PRD 문장과 AC 는 그대로다). 이 계획은 TC 를 바꾸지 않고 5절에 그 위험을 적었다. 이 트랙은 질문 파일에 쓰지 않으므로 대화 세션이 옮긴다.
23. 2026-10-21 S3 재실행 QA 반복 2: 반복 1 findings(TC-open-to-unlock-062|design-engineer-02)를 고쳤다. 옛 `LEGAL_TIMING_PATTERNS` 의 `/청약철회[^.]*제한/` 은 UXDR-0004 2절이 그대로 두라는 조항 제목 「청약철회가 제한되는 경우」 가 따로 된 블록 요소에 있으면 그 조각을 잡아 "열어보기" 가 없다며 올바른 구현을 실패시켰고, 때를 적지 않는 기존 Hold 문장도 잡았다. 고친 것:
    - 1절: 청약철회 패턴을 AC-open-to-unlock-041 말 그대로 "단순 변심" 이 든 꼴로 좁히고, 때를 적는 표현 패턴 `TIME_MARKER_PATTERNS` 를 더해 두 패턴에 함께 맞는 조각만 때 문장으로 센다. 고칠 대상의 때 문장 셋·고친 문장 셋·약관 문장 1 은 세지고 조항 제목·번호 붙은 제목·예시 Hold 문장은 세지지 않음을 테스트 머리에서 먼저 단언한다.
    - TC-open-to-unlock-061·062·063 의 판정을 때 문장으로 바꿨다. TC-open-to-unlock-062·063 에 대조 (다)(새 결제 기준 때 문장을 접힘 밖에 덧붙이면 실패. 옛 대조 (가) 는 다섯 문장 판정만 건드려 때 문장 판정을 시험하지 못했다)와 (라)(조항 제목을 `h3`·번호 붙은 `p` 로, Hold 문장을 `p` 로 접힘 밖에 덧붙여도 통과)를 더했다.
    - TC 번호·`verifies`·`oracle`·`baseline` 은 바꾸지 않았고 새 TC 는 없다. 패턴 밖 표현(예: "제공이 개시")으로 때를 적은 문장은 여전히 자동 TC 가 놓칠 수 있어 TC-open-to-unlock-064 의 사람 확인이 받친다.
24. 2026-10-22 S3 재실행(Q-open-to-unlock-33 답 반영 뒤) QA 반복 1: 직전 findings 는 없었다(입력 사본에 findings 가 없다). 입력 questions.md 의 `[S3]` 질문은 Q-open-to-unlock-30·32·33 이고 모두 답이 있다. 새 답은 Q-open-to-unlock-33("확정 문장에 괄호 넣기")이고 UXDR-0004 2절 표와 ADR-0003 2절·6절이 반영했다. 답은 확정 문구와 구현 자리만 고치고 PRD 문장이나 새 AC 를 요구하지 않아 상류 결함은 없다. PRD·UX Key 레지스트리·ADR-0001·0002·0004·UXDR-0001~0003 은 23 과 달라진 곳이 없다. Q-open-to-unlock-33 답대로 고친 것:
    - TC-open-to-unlock-061: 전제의 `refundClauseWithdrawalLimit` 값을 괄호가 마침표 앞에 든 확정 문장으로 바꾸고, 그 값이 괄호와 마침표 하나로 끝나는지와 Key 요소 글이 괄호까지 담는지를 관측에 더했다. 때 문장 분류(1절)는 그대로 세진다(괄호 안에 마침표가 없어 문장 나누기가 바뀌지 않는다).
    - TC-open-to-unlock-062: 환불 정책 렌더에서 법 조항 괄호가 Key 요소 글 안에만 있고 그 뒤에 괄호·마침표가 따로 붙지 않는지(ADR-0003 2절 "컴포넌트 앞뒤에 괄호나 마침표를 따로 붙이지 않는다") 보는 판정과 대조 (마)(요소 뒤에 괄호 조각이나 마침표를 넣으면 실패)를 더했다. 결정이 지켜졌는지 볼 길이다(design-qa-01).
    - TC-open-to-unlock-063: 대조 넷을 (가)~(라)로 밝히고 괄호 판정은 두지 않았다. 이용약관 「유료 콘텐츠」 청약철회 제한 문장 뒤에 괄호가 붙는지는 UXDR-0004 N절 상류 확인 요청(디자이너 몫)이 묻고 있어 지금 결정은 "그대로" 다. 답으로 terms 문장이 바뀌면 TC-open-to-unlock-061 전제의 `termsClauseWithdrawalLimit` 값을 고치고 TC-open-to-unlock-063 에 TC-open-to-unlock-062 와 같은 괄호 판정과 대조 (마)를 `terms_clause_withdrawal_limit` 로 더한다.
    - TC-open-to-unlock-064: 「청약철회가 제한되는 경우」 의 마침표가 한 번만 찍히는지를 사람 확인에 더했다.
    - TC-open-to-unlock-029: Q-open-to-unlock-33 으로 약관 파일이 다시 바뀌어 2를 새 E 로 다시 낼 수 있다(ADR-0003 N절 배포 영향). 그 경우 체크리스트 값이 마지막 2의 값이고 H 확인이 그 P2 와 견준 것인지 보게 했다. 새 절차는 없고 ADR-0003 2절의 H 확인 갈래를 관측으로 옮긴 것이다.
    - 5절 TASK-5 회귀 줄에 괄호를 따로 된 조각으로 기대하던 옛 기대값을 고친다는 줄을 더했다.
    - TC 번호·`verifies`·`oracle`·`baseline` 은 바꾸지 않았고 새 TC 는 없다.
    - N절 15(세션 P 쿠키, 엔지니어)와 N절 22(P2 로컬 게이트에서 R 의 기존 약관 테스트가 옛 기대값으로 실패할 위험, 엔지니어) 상류 확인 요청은 입력 questions.md 에 옮겨지지 않았고 ADR-0001·0003 이 풀지 않아 그대로 남는다. Q-open-to-unlock-33 답으로 R 의 기존 약관 테스트가 괄호 조각을 따로 기대할 수 있어 N절 22 의 위험이 한 자리 더 늘었다.
25. 2026-10-22 S3 재실행(Q-open-to-unlock-34·35 답 반영 뒤) QA 반복 1: 직전 findings 는 없었다(입력 사본에 findings 디렉터리가 없다). 입력 questions.md 의 `[S3]` 질문은 Q-open-to-unlock-30·32·33·34 이고 모두 답이 있다. 새 답은 Q-open-to-unlock-34(`[S3]`, "한국 약관만 고침")와 Q-open-to-unlock-35(`[S2]`, "한국 판만 본다")다. Q-open-to-unlock-35 는 PRD 가 REQ-open-to-unlock-016·AC-open-to-unlock-020·041 이 보는 페이지를 KR.ko 판으로 좁혀 이미 반영했고, Q-open-to-unlock-34 는 고칠 판의 범위만 정해 PRD 문장이나 새 AC 를 요구하지 않는다. 그래서 상류 결함은 없다. UXDR-0002·0004 2절, ADR-0003 2절·6절(`OPEN_STEP_LEGAL_EDITION`, 약관 키를 `KR.ko.json` 으로 옮김, `Page` 의 바꾸기를 KR.ko 판에서만)이 반영했다. 6절 심볼의 이름·인자·반환 꼴은 바뀌지 않았고 `getOpenStepLegalClauseMessages('xx')`·`getOpenStepTermsMessages('xx')` 는 지난 판과 같이 한국어 값을 내므로 TC-open-to-unlock-027·061 전제는 그대로다. 한국어 문구·Key 도 바뀌지 않았다. 고친 것:
    - 1절: 위험 줄에 KR.ko 판만 본다는 것을 적고, 공통 규칙에 약관 판 줄(자동 TC 는 `ko` 로 KR.ko 판을 고르고 `OPEN_STEP_LEGAL_EDITION` 을 먼저 단언하며 다른 판 페이지는 판정하지 않는다)을 더했다. TC-open-to-unlock-060·062·063 은 이미 `'ko'` 로 렌더하므로 동작·관측을 고치지 않고 이 공통 규칙을 따른다.
    - TC-open-to-unlock-028·064: 사람이 여는 페이지를 KR.ko 판 페이지로 밝히고 다른 판 페이지는 보지 않는다고 적었다.
    - TC-open-to-unlock-029: 배포 전 확인 (3) 과 H 확인의 사전 비교를 ADR-0003 6절 체크리스트 칸대로 `KR.ko.json` 약관 키 비교로 바꾸고, `git diff --name-only R P2` 와 가져온 파일 목록에 다른 나라 약관 판 파일이 없는지를 관측에 더했다. 다른 판이 그대로라는 ADR-0003 2절 결정(리스크 표 "다른 나라 약관 판에 새 절·고친 문장이 실림")을 볼 길이다(design-qa-01). 렌더에서 다른 판 요청이 한국어 새 절을 그리지 않는지는 AC 밖이라 TC 를 두지 않았고 ADR-0003 리스크 표대로 S4b 리뷰가 본다.
    - 5절: TASK-5 회귀 줄에 다른 나라·언어 약관 판 페이지의 기존 기대값이 그대로 통과해야 한다는 것을, 약관 배포 가지 줄에 약관 키가 `KR.ko.json` 에만 있다는 것을 더했다.
    - TC 번호·`verifies`·`oracle`·`baseline` 은 바꾸지 않았고 새 TC 는 없다. ADR-0001·0002·0004, UXDR-0001·0003 은 24 와 달라진 곳이 없어 그 TC 는 고치지 않았다.
    - 상류 확인 요청 N절 15·22 는 ADR-0001·0003 이 풀지 않아 그대로 남는다. ADR-0003 N절이 S4a TASK-0a 몫으로 남긴 판 고르기 규칙(`ko` 가 KR.ko 판을 고르는지)은 1절 약관 판 줄이 가정으로 받는다.
26. 2026-10-22 S3 재실행 대조 QA 반복 1: 직전 findings 는 없었다(입력 사본에 findings 디렉터리가 없다). 입력 사본의 PRD·questions.md·UX Key 레지스트리·UXDR-0001~0004·ADR-0001~0004 를 다시 읽었다. 25 뒤 바뀐 것은 Q-open-to-unlock-35 의 두 답 기록뿐이다. 13:20 답은 작업 중복을 묻는 말이라 선택지가 아니고 13:22 답이 "한국 판만 본다" 를 다시 확인했다 [log:37] [log:38]. PRD 는 N절에 이 기록만 더했고 REQ-open-to-unlock-016·AC-open-to-unlock-020·041 본문은 그대로다. UXDR-0004 와 ADR-0003 도 N절에 대조 기록 줄만 더했고 2절 표의 확정 문장·`OPEN_STEP_LEGAL_EDITION`·6절 심볼은 그대로다(TC-open-to-unlock-061 전제의 다섯 값이 UXDR-0004 2절 표와 글자 그대로 같음을 다시 확인했다). 답이 있고 반영되지 않은 `[S3]` 질문(Q-open-to-unlock-30·32·33·34)은 없고 PRD 문장이나 새 AC 를 요구하는 답도 없어 상류 결함은 없다. 그래서 TC 의 동작·관측·번호·`verifies`·`oracle`·`baseline` 을 바꾸지 않았고 새 TC 는 없다. 모든 AC(001~041)와 NFR(01~04)의 덮임은 25 그대로다. 상류 확인 요청 N절 15(세션 P 쿠키, 엔지니어)·22(P2 로컬 게이트에서 R 의 기존 약관 테스트가 옛 기대값으로 실패할 위험, 엔지니어)는 입력 questions.md 에 옮겨지지 않았고 ADR-0001·0003 이 풀지 않아 그대로 남는다. UXDR-0004 N절의 상류 확인 요청(이용약관 「유료 콘텐츠」 문장 뒤 법 조항 괄호 등)은 디자이너 몫이고 답으로 문장이 바뀌면 24 의 TC-open-to-unlock-063 줄대로 고친다.
27. 2026-10-22 S3 재실행(Q-open-to-unlock-36 답 반영 뒤) QA 반복 1: 직전 findings 는 없었다(입력 사본에 findings 디렉터리가 없다). 입력 questions.md 의 `[S3]` 질문은 Q-open-to-unlock-30·32·33·34·36 이고 모두 답이 있다. 새 답은 Q-open-to-unlock-36("별도 파일 둘")이고 ADR-0003 1절·2절·4절 J·6절과 UXDR-0002·0004 2절 부연이 반영했다. 답은 문구 파일의 자리와 배포 확인 명령만 정하고 PRD 문장이나 새 AC 를 요구하지 않아 상류 결함은 없다. ADR-0003 6절 심볼의 이름·인자·반환 꼴과 값(어느 locale 이든 한국어 값), UXDR 의 한국어 문구·Key 는 바뀌지 않았다. PRD·UX Key 레지스트리·ADR-0001·0002·0004·UXDR-0001·0003 은 26 과 달라진 곳이 없다. Q-open-to-unlock-36 답대로 고친 것:
    - 1절: 약관 문구 파일 줄을 더했다(별도 파일 둘의 자리와 꼴, `KR.ko.json` 은 고치지 않음). 약관 판 줄의 "H 확인" 언급을 걷었다. H 확인은 이제 별도 파일 둘을 포함한 약관 파일만 견주고 다른 판 파일은 보지 않는다.
    - TC-open-to-unlock-027·061 전제: 두 JSON 파일을 읽어 키 집합과 값이 메시지 상수와 같은지, `KR.ko.json` 에 새 절 문장·고친 문장과 옛 설계의 `openStepTerms`·`openStepLegal` 키가 없는지 본다. "문구는 별도 파일 둘에 두고 `KR.ko.json` 은 고치지 않는다" 는 결정을 배포 전 확인 (3) 보다 먼저 시험으로 볼 길이다(design-qa-01). 문구가 `KR.ko.json` 에 들어가면 약관 배포 가지의 확인 (3) 이 배포 직전에야 실패하기 때문이다.
    - TC-open-to-unlock-029: 배포 전 확인 (3) 을 파일 이름만 견주는 꼴(`KR.ko.json`·다른 판 파일·메시지 사전이 나오면 실패)로, H 확인을 `git merge-base --is-ancestor R H` 와 별도 파일 둘을 포함한 약관 파일 `git diff --quiet P2 H` 로 고치고 jq 키 비교를 걷었다. 가져온 파일 목록에 별도 파일 둘이 있고 `KR.ko.json` 이 없는지를 관측에 더했다(ADR-0003 2절·6절 체크리스트 칸).
    - 5절: 약관 배포 가지 줄을 별도 파일 둘 기준으로 고치고, TASK-5 회귀 줄에 `KR.ko.json` 값을 직접 읽는 기존 테스트는 그대로 통과해야 한다는 것을 더했다.
    - TC 번호·`verifies`·`oracle`·`baseline` 은 바꾸지 않았고 새 TC 는 없다. 모든 AC(001~041)와 NFR(01~04)의 덮임은 26 그대로다.
    - ADR-0003 리스크 표의 새 줄(고칠 문장이 `KR.ko.json` 에서 한 글로 잡히지 않음)은 S4a TASK-0a 가 확인할 일이다. 렌더 갈기가 문장 자리를 놓치면 TC-open-to-unlock-062·063 의 지금 판 본문 다섯 문장 판정이 실패로 잡는다.
```

## 3. UX Key 와 문구 상수의 출처

공통 규칙이 말하는 "레지스트리의 Key 문자열" 과 "UXDR-0002·0003·0004 2절 표" 는 `.planning/epics/open-to-unlock/brief.md` 5절(5.1~5.9)에 원문이 옮겨져 있다. 테스트 상수는 그 절에서 읽는다. 화면 04·05·03 의 Key 는 5.3~5.5 표에, 결제·계약 내용 화면 문구는 5.8(UXDR-0003), 약관 기존 조항 문구는 5.9(UXDR-0004)에 있다.

2026-10-21 S4a 를 다시 기동한 tick 이 만든 brief.md 는 5.3 Key 표에 「이전 판」 접힘 Key 둘을, 5.9 에 UXDR-0004 새 줄을 담는다. 아래는 같은 원문을 S4a 입력 사본(화면 명세·UXDR)에서 옮긴 것이고 brief.md 와 글자가 같다. 원문과 다르면 원문이 이긴다.

`epics/open-to-unlock/ux/screens/UX-open-to-unlock-03.md`(입력 사본 sha256 `a5b36bcc954354f18d3f4cf77f78032d3dcdcb08c92ecfbf23d9944da8b25dd7`) 4절 Key 표의 두 행 원문:

> | 「이전 판」 접힘 | uxkey:ux.open_to_unlock.03.previous_versions | 기존 요소. default·terms 모두 페이지 아래에 있다. 여닫기는 기존 동작 그대로. 이 요소와 그 안은 지금 판 본문이 아니다 |
> | 「이전 판」 접힘 제목 | uxkey:ux.open_to_unlock.03.previous_versions_label | 기존 요소. 접힘 안에서 누르면 여닫는다 |

같은 문서 default 상태의 접힘 줄과 3절 문구 표의 접힘 제목 행·그 아래 줄 원문:

> 「이전 판」 접힘(기존 요소): 기존 페이지의 자리·접힘 제목·여닫기 동작·판 날짜 표시를 그대로 둔다. 처음에 닫혀 있는지 열려 있는지도 기존 동작 그대로이고 시안은 닫힌 모양으로 그렸다. 안의 지난 판 약관 글은 고치지 않는다(Q-open-to-unlock-31). 이 에픽이 접힘에 더하는 것은 시험이 지금 판 본문과 가를 수 있게 다는 Key 둘뿐이다(4절).

> | 「이전 판」 접힘 제목(default·terms, 기존 요소) | 이전 판 |
>
> 「이전 판」 접힘 제목은 이 에픽이 고치는 문구가 아니라 기존 페이지의 것이다. 운영 페이지의 접힘 제목이 이와 다르면 기존 제목을 그대로 쓰고 이 행을 그 제목으로 맞춘다. 접힘 안의 지난 판 약관 글은 이 표에 올리지 않는다. 고칠 자리가 아니고 Key 도 달지 않는다(Q-open-to-unlock-31).

`decisions/uxdr/0004-legal-existing-clauses-open-step.md`(입력 사본 sha256 `64b044bd2e9bda019ca04c4a27a519a6fba8ac1ad367fc2110c1163dde7abaf6`) 2절 부연에 더해진 줄 원문(뒤 줄은 2026-10-22 Q-open-to-unlock-33 답으로 더해졌다):

> - 고치는 범위는 두 페이지의 지금 판 본문이다. 페이지 아래 기존 「이전 판」 접힘은 자리·접힘 제목·여닫기 동작·판 날짜 표시와 안의 지난 판 글을 모두 그대로 둔다(Q-open-to-unlock-31 답 "지난 판 그대로"). 지난 판 글의 옛 문장과 "168시간" 은 그 판의 기록이라 고치지 않는다. 이 에픽은 시험이 지금 판 본문을 가를 수 있게 접힘과 접힘 제목에 Key(`ux.open_to_unlock.03.previous_versions`·`ux.open_to_unlock.03.previous_versions_label`)만 단다.
> - 고친 문장 뒤에 운영 약관이 법 조항 괄호를 붙여 온 자리는 그 괄호를 확정 문장 안 마침표 앞에 넣어 확정한다. 지금 그런 자리는 환불 정책 「청약철회가 제한되는 경우」 의 "(전자상거래법 제17조 제2항 제5호)" 하나다(Q-open-to-unlock-33 답 "확정 문장에 괄호 넣기"). 구현은 확정 문장 뒤에 괄호를 따로 붙이지 않는다.

같은 문서 2절 표의 「청약철회가 제한되는 경우」 행 고친 문장은 "열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호)." 다(brief.md 5.9 와 같다). UX-open-to-unlock-03 default 의 같은 조항 줄도 "운영 약관이 이 문장 뒤에 붙여 온 법 조항 괄호는 문장 안 마침표 앞에 둔다(Q-open-to-unlock-33)." 를 더했다(brief.md 5.3).

2026-10-22 Q-open-to-unlock-34·35·36 답으로 고치는 약관 판이 KR.ko 하나가 되고 문구 파일이 `KR.ko.json` 옆 별도 파일 둘이 되었다. 같은 날 S4a 를 기동한 tick 의 brief.md 는 5.7(UXDR-0002 2절 끝 줄)과 5.9(UXDR-0004 2절 끝 줄)에 그 원문을 담는다. UX-open-to-unlock-03 1절에 더해진 단락 원문(brief.md 5.3 은 2·3절만 옮겨 이 단락이 없다):

> 고치는 약관 판은 한국 약관 판(KR.ko) 하나다. 이 판의 열어보기 문구를 담는 파일은 `apps/web/i18n/legal/KR.ko.json` 옆 별도 파일 둘(`open-step-terms.json`·`open-step-legal.json`)이다(Q-open-to-unlock-36 답 "별도 파일 둘"). 파일 자리와 배포 확인 명령은 ADR-0003 이 정하고 이 명세의 문구·상태·Key 는 파일 자리와 무관하다. 다른 나라 약관 판(KR.ko 밖 `<국가>.<언어>` 판)은 새 절도 기존 조항도 고치지 않고 배포하는 때 운영에 선 것을 그대로 둔다. 그 판은 그 나라 법에 맞춰 따로 쓰므로 그 나라 판 작업으로 미룬다(Q-open-to-unlock-34 답 "한국 약관만 고침", UXDR-0004 2절). REQ-open-to-unlock-016·AC-open-to-unlock-020·041 이 보는 페이지도 한국 약관 판(KR.ko)뿐이고 다른 나라·언어 판은 PRD 5절 범위 밖이다(Q-open-to-unlock-35 답 "한국 판만 본다"). 이 화면 명세의 상태·문구·Key 는 모두 KR.ko 판 페이지의 것이다.

한국어 문구·Key·상태는 바뀌지 않았다.

Source 의 기존 접힘 제목 문구는 `apps/web/i18n/legal/<국가>.<언어>.json` 문서마다의 `previousLabel` 이다(`context/TASK-0a.md` 4.3). 테스트는 접힘 제목 글자를 단언하지 않고 Key 요소의 개수·자리만 본다(2절 1절 접힘 자리 확인).

## 4. 테스트 계획이 TASK-0a 에 맡긴 값

S4a 계획 세션이 Source 를 읽어 미리 적는다. TASK-0a 가 PR 대응표에서 다시 확인하고 다르면 그 값을 따른다(`context/TASK-0a.md` 4절).

- `unlockReport` 의 `FormData` 필드(N절 2): `locale`·`productId`·`targetId`·`consent`(`"on"`). 픽스처 구매는 `productId` = 상품, `targetId` = subjectId 로 가리킨다. 함수 끝의 `revalidatePath` 때문에 `next/cache` 대체가 필요할 수 있다.
- `confirmPayment` 의 결제 확인 모듈(N절 3): `@/lib/purchase` 의 `paymentAdapter().confirm(...)`. 외부 호출이 `fetch` 밖으로 나가면 이 모듈을 대체한다.
- 약관 판 고르기(1절 약관 판 줄, ADR-0003 N절 S4a TASK-0a 몫): `apps/web/app/[locale]/legal/[slug]/page.tsx` 는 `findLegal(locale, slug, country)` 로 문서를 고르고 `country` 는 요청 헤더 `cf-ipcountry` 다. `apps/web/lib/legal.ts` 의 `editionFor(locale, visitorCountry)` 는 `EDITIONS` 가운데 `locale` 이 같고 `status` 가 `live` 인 판에서 나라가 맞는 판을, 없으면 그 첫 판을 고른다. `ko` 판은 `{ country: "KR", locale: "ko", status: "live" }` 하나뿐이라 `ko` 는 헤더와 상관없이 KR.ko 판을 고른다(2026-10-22 S4a 확인). 그래서 `refundPolicyPageElement('ko')`·`termsPageElement('ko')` 에 인자를 더할 일이 없고 ADR-0003 으로 돌릴 것도 없다. 진입점은 지금처럼 `next/headers` 대체가 필요하다(`refund-policy-page.tsx` 머리 주석).
- 약관 문구 파일 두 개의 지금 꼴(1절 약관 문구 파일 줄): epic root 의 `apps/web/i18n/legal/open-step-terms.json` 은 맨 위가 로캘 키(`ko`)로 한 겹 감싼 꼴이고 `open-step-legal.json` 은 아직 없다(2026-10-22 S4a 확인). TASK-0a 가 `open-step-legal.json` 을 다섯 키 빈 문자열 스텁으로 만들고, `open-step-terms.json` 을 ADR-0003 6절 꼴(키 넷을 바로 칸으로 둔 객체)로 펴는 일은 TASK-7 이 한다. 그래서 TASK-0b 의 TC-open-to-unlock-027·061 파일 판정은 기준에서 assertion 으로 실패한다(027 은 키 집합, 061 은 값).
- 세션 P 쿠키(N절 15): `apps/web/lib/ownership` 이 읽는 소유 쿠키. 이름과 시험용 값은 TASK-0a 가 PR 대응표에 적고 TASK-0d 가 지원 모듈에 둔다.
- 약관 본문 구조(N절 19 끝에서 둘째 줄): `apps/web/i18n/legal/KR.ko.json` 의 문서마다 `sections[].heading`(조항 제목)과 `sections[].paragraphs[]`(문단)이고, legal 페이지가 조항 제목을 따로 된 제목 요소로 그린다. 같은 페이지 아래에 `previous`(바뀌기 전 판)를 `PreviousVersions` 로 함께 그린다(`context/TASK-0a.md` 4.2). 이 `PreviousVersions` 가 ADR-0003 의 「이전 판」 접힘이다. 그 컨테이너에 `ux.open_to_unlock.03.previous_versions`, 접힘 제목에 `.previous_versions_label` 을 다는 일과 `currentVersionBodyText`·`PREVIOUS_VERSIONS_UX_KEY` 몸체는 TASK-7 이 한다(1절 지금 판 본문 규칙). TASK-0b 의 TC-open-to-unlock-060·062·063 은 그 Key 가 없는 동안 접힘 자리 확인에서 "접힘 0개" 로 읽고 페이지 전체를 지금 판 본문으로 보므로 `previous` 의 옛 문장 때문에 red 다. 그 red 는 TASK-7 이 Key 를 달면 풀린다.

## N. Notes

- 2026-10-12 재계획: 테스트 계획 새 판(TC-open-to-unlock-043 추가, TC-024·025·026·029·030·031·032·033·034·039·042 변경)으로 2절을 바꾸고 4절을 더했다.
- 2026-10-13 재계획: 테스트 계획 새 판(TC-open-to-unlock-044~064 추가, 두 세션·누구나 열기 고지·궁합 유료 항목·KST 날짜 단위 환불 기간·`실행 시각` 첫 줄·약관 기존 조항으로 여러 TC 관측 변경)으로 1·2절을 바꾸고 3·4절에 새 화면·약관 구조를 더했다.
- 2026-10-14 재계획: 테스트 계획 새 판(sha256 `333e48f8…`)으로 1절에 `baseline: green` 규칙 줄과 ID 꼴 정본 줄을, 2절에 TC-open-to-unlock-058 링크 줄의 `baseline: green`, 원문 N절 20·21 을 옮겼다. 지난 사본이 빠뜨린 원문 N절 20 의 반영분(TC-open-to-unlock-029 의 R·P2·H 근거 칸, TC-open-to-unlock-064 의 배포 순서 5 뒤 재확인, 5절 약관 배포 전 운영 변경 회귀 줄)도 함께 옮겼다. 자동 TC 의 동작·관측은 원문에서 바뀌지 않았다.
- 2026-10-21 재계획: 테스트 계획 새 판(sha256 `3db35a33…`, 원문 N절 22·23, Q-open-to-unlock-31·32 답 반영)으로 고쳤다. 2절 원문의 1절 위험 줄·widget 심볼 칸(`PREVIOUS_VERSIONS_UX_KEY`·`currentVersionBodyText`)·공통 규칙의 지금 판 본문 규칙과 접힘 자리 확인 두 줄·약관 문장 나누기와 때 패턴 줄(`TIME_MARKER_PATTERNS`), TC-open-to-unlock-028·029·060·061·062·063·064, 5절 TASK-5 회귀 줄과 약관 배포 전 운영 변경 줄, 원문 N절 19 의 두 구절과 N절 22·23 을 원문대로 옮겼다. 4절 약관 본문 구조 줄에 `PreviousVersions` 가 「이전 판」 접힘이라는 것과 Key 를 다는 task 를 더했다. TC 번호·`verifies`·`oracle`·`baseline` 은 원문에서 바뀌지 않았다.
- 2026-10-21 S4a 재기동: 테스트 계획·UX-open-to-unlock-03·UXDR-0004 입력 사본 sha256 이 위와 같아 2·4절은 그대로다. 이번 기동의 brief.md 가 접힘 Key 둘과 UXDR-0004 새 줄을 담게 되어 3절 머리 줄만 고쳤다.
- 2026-10-22 재계획(Q-open-to-unlock-33 답 "확정 문장에 괄호 넣기"): 테스트 계획 새 판(sha256 `bd2e92ec…`, 원문 N절 24)으로 TC-open-to-unlock-029·061·062·063·064 와 5절 TASK-5 회귀 줄을 원문대로 고치고 원문 N절 24 를 옮겼다. 1절 공통 규칙과 다른 TC 는 원문에서 바뀌지 않았다. 3절에 UX-open-to-unlock-03(`3d278ee6…`)·UXDR-0004(`03f4783b…`) 새 sha256 과 UXDR-0004 2절 부연의 괄호 줄, 고친 「청약철회가 제한되는 경우」 문장을 더했다. Key 표 두 행은 바뀌지 않았다. TC 번호·`verifies`·`oracle`·`baseline` 은 바뀌지 않았다.
- 2026-10-22 재계획(Q-open-to-unlock-34·35·36 답 "한국 약관만 고침"·"한국 판만 본다"·"별도 파일 둘"): 테스트 계획 새 판(sha256 `87aee799…`, 원문 N절 25·26·27)으로 1절 위험 줄, 공통 규칙의 약관 판 줄과 약관 문구 파일 줄, TC-open-to-unlock-027·028·029·061·064, 5절 TASK-5 회귀 줄과 약관 배포 가지 줄을 원문대로 고치고 원문 N절 25·26·27 을 옮겼다. TC-open-to-unlock-060·062·063 은 원문에서 바뀌지 않았고 새 공통 규칙(약관 판 줄의 `OPEN_STEP_LEGAL_EDITION` 단언)을 따른다. 3절에 UX-open-to-unlock-03(`a5b36bcc…`)·UXDR-0004(`64b044bd…`) 새 sha256 과 UX-open-to-unlock-03 1절 새 단락 원문을, 4절에 약관 판 고르기와 문구 파일 두 개의 지금 꼴을 더했다. TC 번호·`verifies`·`oracle`·`baseline` 은 바뀌지 않았다.
