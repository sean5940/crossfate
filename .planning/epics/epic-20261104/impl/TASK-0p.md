<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-13
last-reviewed: 2026-11-13
status: draft
epic-key: epic-20261104
task-id: TASK-0p
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/tasks/TASK-0p.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0p 결과 화면 새 순서·묶음·진입과 잠긴 궁합 화면·보내기 상자의 자동 TC 열여섯을 인수 테스트로 쓰고 TASK-0a 스텁 위에서 모두 assertion 으로 실패하는지 확인한다

## 판정 요약

- 만드는 것: 인수 시험 파일 넷(node 둘·jsdom 둘)에 TC 열여섯. 지원 모듈·`apps/web/**`·`package.json` 은 고치지 않는다. 이번 단계에서는 시험을 돌리지 않았다.
- 지금 판정할 것:
  1. 문구·GA4 머리 단언(`assertResultCopy`·`assertGuideCardCopy`·`assertGa4HeadAlive`)은 TC 원문 「파일 머리」 대신 각 `it` 첫머리에서 부른다(`support/copy-heads.ts`·`context.ts` 주석과 0b 시험이 그렇다). `beforeAll`·`beforeEach` 는 되돌리기만 맡아 V3 를 글자 그대로 만족한다.
  2. TC-007·TC-014 는 스텁(옛 동작) 위에서 원문 단언만으로 green 이 될 수 있어 앞단 전제를 더한다. 007: 처음 펼친 구획이 `personality` 하나이고 접힌 구획이 둘 이상. 014: 열린 `ko` 판에 `03.guide_button` 1개와 `/checkout` 링크.
  3. TC-010 의 「영어 문맥의 판매가 열린 판」은 `useSaleOpen(true)` 로 강제한 `en` 이다. 연 궁합은 `lockedMatchPageElement`(ADR 「운영 궁합 route 전체」)에 `seedOpenedMatch` 를 더해 렌더한다(연 궁합 전용 진입점이 스텁에 없다).
  4. TC-001 의 「본문 순서 칸」: ADR 6절 `ResultBodyModel` 에 순서 필드가 없어 `paidSlotContent`·`sectionGroups`·창작자 칸 유무로 덩어리 목록을 만들어 `RESULT_BODY_CHILD_ORDER` 와 견준다. 구획 DOM 에 `sectionKey` 속성도 없어 TC-005·040 의 구획과 키 대응은 묶음 단위(`RESULT_SECTION_GROUP_OF`)로만 본다.
- 남은 위험: (1) 시험을 돌려 보지 못해 TC-007·013·014 가 스텁에서 정말 red 인지는 batch 2·4·5 에서 처음 확인된다. (2) jsdom 에서 두 진입점 결과를 RTL 로 직접 그리는 방식(앞 에픽 `mountElement` 선례)이 서는지 미확인이다. (3) 골든 `sales-off.json` 의 JSON 모양을 모른다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-001 의 `DELETE_KEY` 가 `keys.ts` 에서 null 이다. TASK-5 만으로는 이 TC 가 green 이 될 수 없다(판정: 맞다) | 디자이너 레지스트리 · TASK-0d 후속 | (1) 레지스트리에 「이 결과 지우기」 Key 추가 (2) `keys.ts` 의 `DELETE_KEY` 값 교체와 `env.test.ts` null 단언 수정(qa 몫) (3) TASK-5 가 그 요소에 `data-ux-key` 부착. (1)(2) 없이는 (3) 만으로 안 풀린다 |
| 골든 `sales-off.json` 의 JSON 모양과 머지 순서 | TASK-0q | 없으면 `existsSync` 단언으로 실패시키고 비교부는 3-2 TC-014 의 가정 모양으로 쓴다. 0q 가 다른 모양을 커밋하면 batch 4 를 다시 연다 |
| 카카오 공유 호출 자리(`window.Kakao.Share.sendDefault`·`sendScrap` 가정) | TASK-5 · TASK-0d | TC-029·042 의 카카오 단언은 `support/share.ts` 의 가정 위에 있다. TASK-5 가 자리를 정하면 qa 후속으로 맞춘다 |
| `MatchShareBox`·`matchShareUrl` 의 실제 경로 `apps/web/components/ShareBar.tsx` 가 ADR 6절 경로(`components/share/ShareBar.tsx`)와 다르다 | TASK-5 | 실재하는 `@/components/ShareBar` 에서 가져온다. TASK-5 가 옮기면 import 가 깨지므로 그대로 두거나 qa 후속으로 경로를 바꾼다 |
| TC-028 의 「두 결과」 중 손님 쪽 결과 아이디를 얻는 공개 경로가 없다 | TASK-0d 후속 | `createLockedMatch()` 는 P1 결과 아이디만 낸다. 문맥은 P1 소유·`createResult(P2)` 소유·쿠키 없음 셋으로 둔다 |

## 1. 가정·전제

새 화면이 없는 시험 작성 task 라 컨테이너 대안과 근본 원인 표는 해당 없음이다. 운영 구현 본문은 읽지 않았다(export 위치와 스텁의 빈 값만 확인). `assembleResultBody` 입력 모양은 앞 에픽 `result-expectation-gap/page-order.test.ts` 와 `apps/web/server/result-view/__tests__/assemble.test.ts` 의 호출 꼴을 따른다.

- A1: 스텁 위 red 는 「옛 동작에 새 Key·새 필드가 없음」에서 온다. 렌더가 던지면 `settle` 로 잡아 `expect(ok).toBe(true)` 로 실패시킨다.
- A2: 앞 에픽 도우미를 쓴다. `childKeys`·`isBefore`(`result-expectation-gap/support/html-reading`) / `found`·`settle`(`open-to-unlock/support/assert-helpers`) / `foldText`(`epic-20261102/support/tc-helpers`) / `createEventLog`(jsdom `shared.ts`).
- A3: node 는 `renderStreamDocument(await resultPageElement(locale, id))` 로 읽는다. jsdom 은 `render(await resultPageElement(...))` 를 `@/i18n/client` 의 `I18nProvider` 로 감싼다(`page-env.ts` 의 `withI18n` 꼴).
- A4: 문맥은 `useSalesOpenKo`+`assertSalesOpenHead` / `useSalesOff(kind)`+`assertSalesOffHead(kind)` / `useCreatorBrowser`·`useOtherBrowser(id,'none')`+`assertCreatorBrowserHead`. 픽스처는 `createResult` `seedBoughtResult` `createLockedMatch()`. 끝은 `afterEach(resetEpicContext)`.
- A5: `h1` 은 `resultPageElement` 출력에서 센다. 루트 레이아웃은 이 진입점 밖이라 TASK-5 리뷰 몫이다. 반응 목록 저장소가 `fixtureDbModule` 로 안 풀리면 `@/server/reactions/reaction-store` 를 `createMemoryReactionStore()` 로 대체하는 줄을 그 파일 머리에만 더한다.
- A6: red 는 JSON 리포터(`--reporter=json --outputFile=/tmp/…`)의 `failureMessages` 첫 줄이 `AssertionError` 로 시작하는지로 센다. `Failed to resolve import`·`Timeout`·스텁 예외는 불합격이다.

## 2. 영향 파일

경로 머리 `I/` = `integration_test/acceptance/epic-20261104/` `W/` = `test/acceptance/epic-20261104/`.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `I/task5-result.test.ts` | 신규 | node. TC-001·002·004·006·008·013 | read |
| `I/task5-entry.test.ts` | 신규 | node. TC-009·010·011·014·028 | read |
| `W/task5-result-widget.test.tsx` | 신규 | jsdom. TC-005·007·040 | read |
| `W/task5-match-share.test.tsx` | 신규 | jsdom. TC-029·042 | read |
| `.planning/epics/epic-20261104/impl/TASK-0p.md` | 수정(6절 기록만) | 워커가 batch 마다 6절을 채운다 | read |

**손대지 말 것**(import·참조만이고 Read 로 실재 확인): `I/support/*` · `W/support/*` · 두 `env.test.*`(TASK-0d 소유) / `apps/web/test-support/epic-20261104*`(스텁) / `apps/web/**` 운영 코드 / 앞 에픽 인수 시험·지원 모듈 / `package.json` / `W/__golden__/`(0q 가 만든다).

## 3. Commit 로드맵

한 파일이 200줄을 넘기 쉬워 TC 경계로 나눠 batch 일곱으로 간다(권장 둘에서 벗어난 까닭). batch 검증은 그 batch 파일을 A6 방식으로 돌려 그 batch TC 가 모두 AssertionError 로 실패하는 것이다. 이 문서(6절 기록)는 모든 batch 의 포함 파일이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 결과 화면 순서·h1 (TC-001·002) | `I/task5-result.test.ts` 이 문서 | 머리 `vi.mock`·공용 도우미와 두 TC |
| 2 | 유형 링크·처음 펼침·주 버튼·산 결과 자리 (TC-004·006·008·013) | `I/task5-result.test.ts` 이 문서 | 여섯 TC. 경계값(`initiallyOpenSectionKeys` n=0~12)과 판정 순서(주 버튼 토큰)를 이 batch 시험이 받는다 |
| 3 | 안내 카드·진입·결제 대행 없음 (TC-009·010·011) | `I/task5-entry.test.ts` 이 문서 | 머리와 세 TC |
| 4 | 판매 꺼진 판·잠긴 궁합 순서 (TC-014·028) | `I/task5-entry.test.ts` 이 문서 | 다섯 TC. TC-014 는 골든 없음 단언으로 실패 |
| 5 | 구획 묶음 펼침·오프라인 (TC-005·007) | `W/task5-result-widget.test.tsx` 이 문서 | jsdom 머리와 두 TC |
| 6 | 구획 펼침 이벤트 (TC-040) | `W/task5-result-widget.test.tsx` 이 문서 | 세 TC |
| 7 | 보내기 상자와 전체 확인 (TC-029·042) | `W/task5-match-share.test.tsx` 이 문서 | 열여섯 TC 전부 red. V1~V5 명령을 돌려 결과 표를 6절에 적는다 |

### 3-1. 파일 머리 `vi.mock` 줄

node 두 파일(`// @vitest-environment node`)은 `support/fixtures.ts` 머리 주석의 줄을 그대로 복사한다. `server-only` 두 줄 / `@/i18n/config` / `@/server/result-view/request-cookie` / `@/server/paid-sale/paid-sale-gate` / `@/lib/db` / `@/server/purchases/purchase-store` / `@/node_modules/next/{headers,navigation,cache}.js` / `vi.setConfig({ testTimeout: 60_000 })`.

jsdom 두 파일은 `// @vitest-environment jsdom` 과 `// @vitest-environment-options {"url": "https://crossfate.app/"}` 아래에 같은 줄을 `../../../integration_test/acceptance/…` 접두로 복사하고 `@/lib/__tests__/sqliteD1`=`./support/jsdom-sqlite` 의 `sqliteD1ModuleForJsdom` 한 줄을 더한다. `afterAll` 은 `vi.doUnmock("@/i18n/config")`+`vi.resetModules()` 이고 `afterEach` 는 `cleanup` 과 각 대역 복구다.

### 3-2. TC 별 오라클

TC 하나에 `it` 하나이고 이름 앞머리는 `TC-epic-20261104-NNN `. 반복은 `for`. 판매 열림 ko 는 A4 머리 단언을 `it` 첫머리에서 건다. 마지막 칸은 스텁에서 처음 서지 않는 단언이다.

| TC | 렌더·관측 | 쓰는 심볼 | 스텁에서 처음 실패 |
|---|---|---|---|
| 001 | P1·P2·P3 × 만든·다른 브라우저(사지 않음). 먼저 `DELETE_KEY` 비null 단언. `next_actions` 가 `result_body` 밖인지 본다. 여덟 요소(`result_title` `type_block` `fortune_summary` `guide_card` 첫 `section_group_heading` `reaction_list`/`timing_block` `next_actions` `DELETE_KEY`)가 1개씩이고 `isBefore` 연쇄가 이 순서. `guide_card` 는 `paid_slot` 안. `childKeys(result_body)` = `RESULT_BODY_CHILD_ORDER`. `assembleResultBody` 를 `isCreator` 참·거짓으로 불러(입력은 `assemble.test.ts` 의 `EPIC_INPUT` 꼴) 덩어리 목록을 견준다 | `resultPageElement` `RESULT_BODY_CHILD_ORDER` `assembleResultBody` | `DELETE_KEY` 가 null |
| 002 | P1 사지 않음·산 결과(열기 전·연 뒤) × 두 브라우저 × ko·en. `h1` 1개가 `03.result_title`. P1 ko `h1` 글 = `RESULT_COPY.ko.titleTemplate` 에 닉네임을 넣은 글 = `resultTitle('별빛테스트','ko',…)`(en 도 같게). `section_group_heading` 은 `h2` 이하·`guide_card` 제목은 `h2`·`h3` | `resultTitle` `RESULT_COPY` | `h1` Key 가 `result_title` 아님 |
| 004 | P1·P3 × ko·en. `type_block` 안 `a` = `03.type_link`·글 `RESULT_COPY[locale].typeLink`. `href` = `typePagePath(locale, 마지막 칸)` 이고 ko 는 `/type/` en 은 `/en/type/` 로 시작. `screenTextForTest('type',{locale,route:href})` 가 `type_name` 글을 담는다. P1·P3 `href` 가 다르다(같으면 유형이 다른 픽스처를 더 만든다) | `typePagePath` `screenTextForTest` | `type_link` 없음 |
| 005 | (widget) 묶음 셋에 구획이 모두 있는 P1(없으면 P2·P3. 찾았는지 단언). 소제목 글·순서 = `RESULT_COPY.ko.sectionGroups`. 각 `section_group` 첫 자식 `h2`. 모든 `section_toggle` 이 소제목 구간 안. 처음 접힌 구획 A 를 `press` 두 번 `focusOn`+`pressEnter` 두 번. 매번 `section_body` 보임↔숨김(`isInFoldedRegion`)과 `aria-expanded` 가 같이 바뀌고 다른 구획은 그대로 | `press` `pressEnter` `focusOn` `tabStops` | 소제목 3개 없음 |
| 006 | P1·P2·P3 × 두 브라우저. 접힌 영역 밖 `section_body` / 전체 < 0.5 이고 전체 ≥ 1. 전체 ≥ 3 이면 펼친 것은 첫 구획(`getResultLayoutMessages(locale).personalityTitle`) 하나. 이어 `initiallyOpenSectionKeys(n)` n=0~12 가 n≤2 빈 목록 n≥3 `['personality']` 이고 길이/n < 0.5 | `initiallyOpenSectionKeys` | 전체 ≥ 3 인데 펼친 구획 0 |
| 007 | (widget) P1 과 `installGa4()`. 처음 펼친 구획이 `personality` 하나이고 접힌 구획이 둘 이상(판정 2). `navigator.onLine=false` 와 `installNetworkRecorder('fail')`. 먼저 `fetch('/x')` 1건 기록을 단언하고 기준 건수를 잡는다. 접힌 구획 둘을 `press` 하면 본문 둘이 보이고 기록 건수는 그대로(`gtag` 는 안 센다) | `installNetworkRecorder` `installGa4` `press` | 처음 펼친 구획 수가 1 아님 |
| 008 | P1 × 두 브라우저 × 사지 않음·산 결과(열기 전). `PRIMARY_BUTTON_CLASS` 비지 않음. `next_actions` 안 `a`·`button` 중 토큰을 모두 가진 것이 1개이고 `03.match_button`·글 `RESULT_COPY.ko.nextPrimaryButton`·`next_actions` 의 첫 자식. 공유·그룹 자리는 토큰을 다 갖지 않는다 | `PRIMARY_BUTTON_CLASS` | `next_actions` 없음 |
| 009 | 열린 ko. P1 결과 `03.guide_card`·잠긴 궁합 `07.guide_card`. 제목(`h2`·`h3`) → `p` → `ul>li` → `guide_price` → `guide_button`(`a` 글 `미리보기 보고 열기`) 순서. 상품 이름·가격 글 = `checkoutPageElement({product,subjectId,locale:'ko',now:T_NEW()})` 의 `04.product_name`·`04.price`. 두 화면에서 `04.preview_card` `CONSENT_*` `PAY_BUTTON_KEY` `WITHDRAWAL_NOTICE_KEY` `NOTICE_FOLD_KEY` `paid_checkout_entry`(로컬 상수)와 카드 안 `form`·`input`·`button[type=submit]` 이 0 | `checkoutPageElement` `lockedMatchPageElement` `T_NEW` | `03.guide_card` 수 0 |
| 010 | 열린 ko·en(판정 3). `observeGuideEntryForTest({screen:'result',entry:'guide',…})` 의 `href` = `premiumCheckoutPath('luck-deep',locale,id)` 이고 `opensScreen` = `{product,subjectId}`. 궁합은 `match-deep`. `luckDeepCheckoutTarget(locale,id).href` = 결과 쪽 `href` | `observeGuideEntryForTest` `premiumCheckoutPath` `luckDeepCheckoutTarget` | `href` 가 빈 글 |
| 011 | 먼저 `submitCheckoutForTest({…consentChecked:true,gateway:'ok'})` 의 `gatewayRequests` 길이 1. `screen` × `entry` 네 조합에서 `gatewayRequests` 0·`opensScreen` 비null·010 과 같은 상품·대상 | `observeGuideEntryForTest` `submitCheckoutForTest` | `opensScreen` 이 null |
| 013 | 열린 ko. P1 `seedBoughtResult(id,null)` × 두 브라우저. `03.guide_card`·`03.sticky_buy_bar` 0. `TOC_KEY` `ANYONE_OPENS_KEY` `OPEN_BUTTON_KEY` 1개씩이고 `paid_slot` 안. `nextElementAfter(고지)` 와 `고지.nextElementSibling` 이 모두 열어보기 버튼. 목차가 고지보다 앞 | `nextElementAfter` `seedBoughtResult` | 고지 다음 요소가 버튼 아님(옛 판은 사이 요소 있음) |
| 014 | `useSalesOff('en')`·`useSalesOff('ko-foreign')` × 결과(P1 사지 않음)·잠긴 궁합. 먼저 같은 픽스처를 열린 ko 로 렌더해 `/checkout` 으로 끝나는 `a[href]` ≥ 1 과 `03.guide_button` 1개를 단언(판정 2). 이어 `W/__golden__/sales-off.json` `existsSync` 단언 후 읽는다. 네 렌더에서 `/checkout` 링크와 `03`·`07` 의 `guide_card`·`guide_button`·`sticky_buy_bar` 가 0. `paid_slot` 있음이 골든과 같고 판매 안내 글 = `getMessages(locale)` 를 골든 키(점 경로)로 따라간 값. 가정 모양 `{ cases: [{ edition, screen, paidSlotPresent, noticeKey }] }` | `useSalesOff` `getMessages` | 열린 ko 에 `guide_button` 없음 |
| 028 | 열린 ko. `lockedMatchPageElement('ko',id,{creatorResultIds})` 문맥 셋(P1 소유·`createResult(P2)` 소유·쿠키 없음). `07.type_cards` `type_cards_heading` `locked_score` `locked_score_note` `guide_card` `share_box` 1개씩. 순서 type_cards → locked_score → guide_card → share_box. heading 은 `type_cards` 안 note 는 `locked_score` 안. `share_title` 글 = `MATCH_COPY.ko.shareTitle` | `lockedMatchPageElement` `MATCH_COPY` | 여섯 Key 수 0(빈 Fragment) |
| 029 | (widget) `installClipboardStub` `installKakaoStub` `setNativeShare`. 잠긴 궁합 `07.share_copy` 누름 → 클립보드 글 = `matchShareUrl(location.origin,'ko',id)`·`?`/`#`/`utm_` 없음. `07.share_kakao` 누름 → 카카오 대역 인자에 같은 주소. `rejectAlways()` 뒤 복사 누름 → `share_box` 안 `[role=alert],[role=status],[aria-live]` 의 자리·종류·글이 연 궁합과 같다. `setNativeShare(false)`/`(true)` 로 `07.share_native` 0/1. 두 브라우저 `main` `foldText(textContent)` 같음. 연 궁합도 같은 Key | `matchShareUrl` `installClipboardStub` `installKakaoStub` `setNativeShare` `seedOpenedMatch` | `07.share_copy` 없음 |
| 040 | (widget) 만든·다른 브라우저 문맥마다 `installGa4()` 를 다시 놓고 `assertGa4HeadAlive()` 부터. 구획 ≥ 3 인 P1 에서 처음 펼침은 `personality` 하나. 접힌 A·B 펼침 → A 접고 펼침 → `personality` 접고 펼침. `result_section_open` 정확히 2건·`section` 값은 `RESULT_SECTION_KEYS` 안·서로 다름·`personality` 아님·`RESULT_SECTION_GROUP_OF` 묶음이 A·B 의 묶음과 같다. `customParams` 키 `['section']`. `ANALYTICS_EVENT_PARAM_VALUES.result_section_open.section` = `RESULT_SECTION_KEYS`. `sanitizeEventParams('result_section_view',{section:'love'})` null | `installGa4` `eventCalls` `customParams` `sanitizeEventParams` | 처음 펼친 구획이 `personality` 하나 아님 |
| 042 | (widget) `installGa4()`+`assertGa4HeadAlive()` `installIntersectionObserverStub()` `setNativeShare(true)`. `07.share_box` 관찰 인스턴스 `threshold` 0.5. 비율 0.3 `fire` → `match_share_box_view` 0건 / 0.6 → `state:'locked'` 1건 / 밖으로 냈다 0.6 → 1건 그대로. `share_copy` `share_kakao` `share_native` 누름 → `match_share_click` 3건(`method` copy·kakao·native `state:'locked'`). `createEventLog` 로 각 이벤트가 공유 대역 호출(감싸 기록)보다 앞. 대역을 다시 놓고 연 궁합에서 같은 수에 `state:'unlocked'`. 사용자 정의 키 보기 `['state']` 누름 `['method','state']` | `installIntersectionObserverStub` `createEventLog` `seedOpenedMatch` | `07.share_box` 없음 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 2 3 4 | integration | batch 마다 `corepack pnpm test integration_test/acceptance/epic-20261104/task5- --reporter=json --outputFile=/tmp/…`. `failureMessages` 가 `AssertionError` 로 시작 | `corepack pnpm test test/acceptance/epic-20261104/task5- integration_test/acceptance/epic-20261104/task5-` 를 돌린 결과 표가 PR 본문에 있고 이 task 가 쓴 TC 열여섯이 모두 실패하며 실패 까닭이 assertion 실패(컴파일·import·모듈 없음·시간 초과가 아님)다. 이 열여섯에는 `baseline: green` 이 없다. |
| V1 | 5 6 7 | widget | 같은 명령을 `test/acceptance/epic-20261104/task5-` 로 돌린다. batch 7 에서 두 경로를 함께 돌려 열여섯 TC 표를 만든다 | 위와 같음 |
| V2 | 7 | static | `rg -o` 출력을 정렬·중복 제거해 authors 열여섯과 견준다 | `rg -o "TC-epic-20261104-[0-9]{3}" test/acceptance/epic-20261104/task5-* integration_test/acceptance/epic-20261104/task5-*` 로 모은 집합이 이 task 의 `authors` 열여섯과 같다. |
| V3 | 7 | static | `rg -n` 출력과 몸체를 6절에 붙인다. 몸체는 되돌리기뿐이다 | 이 task 의 파일 머리에서 견주는 운영 상수가 `getResultSectionGroupMessages`·`getGuideCardMessages` 와 GA4 대역 머리 단언 밖에 없다(`rg -n "beforeAll\|beforeEach" test/acceptance/epic-20261104/task5-* integration_test/acceptance/epic-20261104/task5-*` 출력과 그 몸체를 PR 본문에 붙인다). |
| V4 | 7 | static | 같은 명령에 `--reporter=verbose` 를 붙여 `task5-` 0줄 확인. `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104` | `corepack pnpm test --exclude '**/acceptance/**'`(CIC-0001 테스트 명령)이 종료 코드 0 이고 실행 파일 목록에 이 task 가 더한 파일이 0개다. |
| V5 | 7 | static | 그 명령의 각 줄이 두 acceptance 폴더나 이 문서 | `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `test/acceptance/epic-20261104/**`·`integration_test/acceptance/epic-20261104/**` 와 이 task 의 구현 문서 밖의 경로를 담지 않는다. |

## 5. 리스크·트레이드오프

- 리스크: 스텁에서 green 이 되는 TC(007·013·014 와 006 의 순수 함수 부분). jsdom 직접 렌더가 서지 않을 가능성.
- 대응: 페이지 단언을 순수 함수 단언보다 앞에 두고 판정 2 의 전제를 세운다. green 이 보이면 전제를 더한다. jsdom 렌더가 안 서면 `seo-geo-aeo/guide-components.test.tsx` 의 `hydrateRoot` 방식이나 `FoldedSectionList`·`MatchShareBox` 만 따로 마운트하는 방식으로 바꾼다(batch 5 에서 정한다).
- graphify skip 사유: 영향 파일이 전부 신규 시험 파일이고 export 를 바꾸는 기존 파일이 없으며 `.planning/graphify-out/graph.json` 도 없다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration `corepack pnpm test integration_test/acceptance/epic-20261104/task5-result.test.ts --reporter=json`: TC-001·002 가 스텁 위에서 모두 `AssertionError` 로 실패, import·컴파일 오류·시간 초과 0 (재조정 없음)<br>머리 단언 `assertResultCopy` 가 6칸 어긋남(`getResultSectionGroupMessages` 스텁이 빈 글)으로 먼저 실패한다. 본문 단언이 따로 실패하는지는 머리 단언만 잠시 비운 탐침 실행으로 확인한 뒤 되돌렸다 | skip: 영향 파일이 전부 신규 시험 파일이고 export 를 바꾸는 기존 파일이 없으며 `.planning/graphify-out/graph.json` 도 없다 | 시험 작성 task 라 스텁 위 red 자체가 증거다. 탐침(머리 단언 비움) 기준 실패 까닭: 001 = `DELETE_KEY` 가 null(`expect.soft` 로 기록) + 이어서 `result_body` 안에서 `03.next_actions` 를 찾지 못함(`expected null not to be null`) / 002 = h1 이 `03.result_title` Key 를 갖지 않음(`expected null to be 'ux.epic_20261104.03.result_title'`). 둘 다 원문 관측 결과와 이어지는 단언으로 실패한다. 001 은 `DELETE_KEY` 를 지어내지 않았다 | 테스트: integration_test/acceptance/epic-20261104/task5-result.test.ts ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 1 (it: TC-epic-20261104-001, TC-epic-20261104-002)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · integration `corepack pnpm test integration_test/acceptance/epic-20261104/task5-result.test.ts --reporter=json --outputFile=/tmp/task0p-b4.json`: TC-004·006·008·013 이 스텁 위에서 모두 `AssertionError` 로 실패, suite 수준 오류 0, 보류·todo 0 (재조정 없음)<br>머리 단언 `assertResultCopy` 가 6칸 어긋남으로 먼저 실패한다. 본문은 탐침 실행으로 별도 확인 | skip: batch 1 과 같다(신규 시험 파일뿐) | 탐침(머리 단언 비움) 기준: 004 = `type_block` 안에서 `03.type_link` 를 찾지 못함 / 006 = 구획 본문이 3개 이상인데 처음 펼친 구획이 0개(`expected [] to have a length of 1`). 순수 함수 `initiallyOpenSectionKeys` n=0~12 단언은 앞선 페이지 단언에서 이미 실패해 닿지 않는다 / 008 = `03.next_actions` 가 없음 / 013 = **앞단 전제 단언만으로 실패한다**. 옛 배치에서는 고지와 열어보기 버튼이 이미 붙어 있어 인접 단언 자체는 스텁 위에서 통과했고(탐침에서 passed), 그래서 산 결과도 새 배치인지 보는 전제(`03.result_title`·`03.next_actions` 각 1개)를 더했다. 실패 메시지는 `result_title 수: expected [] to have a length of 1` | 테스트: integration_test/acceptance/epic-20261104/task5-result.test.ts ← V1 — 케이스 4개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 2 (it: TC-epic-20261104-004, TC-epic-20261104-006, TC-epic-20261104-008, TC-epic-20261104-013)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · integration `corepack pnpm test integration_test/acceptance/epic-20261104/task5-entry.test.ts --reporter=json`: TC-009·010·011 이 스텁 위에서 `AssertionError` 로 실패, import·컴파일 오류·시간 초과 0 (재조정 없음)<br>머리 단언 `assertResultCopy` 가 6칸 어긋남으로 먼저 실패한다. 본문은 탐침 실행(`assertResultCopy`·`assertGuideCardCopy` 비움)으로 별도 확인 | skip: 신규 시험 파일뿐이라 기존 export 변경 없음 | 탐침 기준: 009 = 결과 화면에 `03.guide_card` 가 없음 / 010 = `observeGuideEntryForTest` 의 `href` 가 빈 글(`expected '' not to be ''`) / 011 = 앞선 전제(`submitCheckoutForTest` 가 요청 1건)는 스텁 위에서도 통과하고 `opensScreen` 이 null 이라 `result guide 이 여는 화면: expected null to deeply equal { product: 'luck-deep', … }` 로 실패. 011 의 `gatewayRequests` 0 단언은 스텁도 0 이라 `opensScreen` 단언이 실패를 맡는다 | 테스트: integration_test/acceptance/epic-20261104/task5-entry.test.ts ← V1 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3 (it: TC-epic-20261104-009, TC-epic-20261104-010, TC-epic-20261104-011)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · integration `corepack pnpm test integration_test/acceptance/epic-20261104/task5-result.test.ts integration_test/acceptance/epic-20261104/task5-entry.test.ts --reporter=json --outputFile=/tmp/task0p-b4.json`: TC-014·028 포함 열한 TC 모두 `AssertionError` 로 실패, 통과 0, 보류·todo 0, 파일 단위 오류 없음. 게이트 래퍼 `--only` 두 파일도 `GATE_PARTIAL_RESULT=red` (재조정 없음)<br>머리 단언 `assertResultCopy` 가 6칸 어긋남으로 먼저 실패한다. 본문은 탐침 실행으로 별도 확인 | skip: 신규 시험 파일뿐이다 | 탐침 기준: 014 = **전제 단계에서 실패**. 열린 ko 결과 화면에 `/checkout` 링크가 0개(`expected 0 to be greater than or equal to 1`)라 `03.guide_button` 단언과 골든 `sales-off.json` 존재 단언·판매가 꺼진 판 비교부에는 스텁 위에서 닿지 못한다. 그 비교부는 골든 모양 가정(머리 주석)과 함께 실행해 보지 못했다 / 028 = `lockedMatchPageElement` 스텁이 빈 Fragment 라 `07.type_cards 수: expected [] to have a length of 1` | 테스트: integration_test/acceptance/epic-20261104/task5-entry.test.ts ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 1 (it: TC-epic-20261104-014, TC-epic-20261104-028)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족 · widget `corepack pnpm test test/acceptance/epic-20261104/task5-result-widget.test.tsx --reporter=json --outputFile=/tmp/task0p-b5.json`: TC-005·007 이 스텁 위에서 모두 `AssertionError` 로 실패, import·컴파일 오류·시간 초과 0, 보류·todo 0 (재조정 없음)<br>머리 단언 `assertResultCopy` 가 6칸 어긋남으로 먼저 실패한다. 본문은 머리 단언을 잠시 비운 탐침 실행으로 별도 확인한 뒤 되돌렸다 | skip: 신규 시험 파일뿐이라 기존 export 변경 없음 | 탐침(머리 단언 비움) 기준: 005 = `묶음 소제목이 셋인 결과(P1·P2·P3 가운데): expected null not to be null`(스텁 화면에 `03.section_group_heading` 이 없음) / 007 = `처음 펼친 구획 제목: expected [] to deeply equal ['성격 설명']`(스텁은 구획을 모두 접어 두므로 원문 단언만으로는 통과할 수 있어 처음 펼친 구획이 성격 설명 하나이고 접힌 구획이 둘 이상이라는 앞단 전제를 더했다). 탐침에서 통과하는 TC 는 없었다. 탐침 첫 회차에서 스텁 화면의 `StickyBuyBar` 가 `IntersectionObserver is not defined` 를 던져 assertion 이 아닌 실패가 났다. 그래서 `mountResult` 에서 관찰자 대역을 놓고 그리는 일 전체를 `settle` 로 감쌌다. 앞 비교가 실패하는 스텁 위에서는 그 뒤 줄(눌러서 펼침·네트워크 호출 수)에 닿지 못해 실행하지 못했다. 그 줄은 타입 검사만 했다(임시 tsconfig 로 두 파일을 검사해 이 두 파일의 오류 0, 나머지 오류는 지원 모듈과 임시 설정의 모듈 해석 문제) | 테스트: test/acceptance/epic-20261104/task5-result-widget.test.tsx ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2 (it: TC-epic-20261104-005, TC-epic-20261104-007)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 충족 · widget 같은 명령(batch 5 와 같은 파일): TC-040 이 스텁 위에서 `AssertionError` 로 실패, 시간 초과 0 (재조정 없음)<br>머리 단언 `assertResultCopy` 가 먼저 실패한다. 본문은 탐침 실행으로 별도 확인 | skip: 신규 시험 파일뿐이다 | 탐침 기준: 040 = `만든 브라우저 처음 펼친 구획 제목: expected [] to deeply equal ['성격 설명']`. 이후 줄(구획을 눌러 이벤트 수·값·묶음·매개변수 키·허용 값 목록 비교)에는 스텁 위에서 닿지 못했고 타입 검사만 했다. GA4 대역 머리 단언 `assertGa4HeadAlive` 는 탐침의 첫 문맥(만든 브라우저)에서 통과했다(대역이 이벤트를 잡음) | 테스트: test/acceptance/epic-20261104/task5-result-widget.test.tsx ← V1 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1 (it: TC-epic-20261104-040)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V 대응. 이벤트를 보낼지 가르는 판정은 「쓰지 않는 것」에 가깝지만 이 TC 는 테스트 계획이 지정한 관측(`observes: EVT-epic-20261104-01`)이라 남긴다<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1 충족 · widget `corepack pnpm test test/acceptance/epic-20261104/task5-match-share.test.tsx --reporter=json --outputFile=/tmp/task0p-b7.json`: TC-029·042 가 스텁 위에서 `AssertionError` 로 실패, import·컴파일 오류·시간 초과 0. 두 경로를 함께 돌린 열여섯 TC 는 모두 failed·`AssertionError`(통과 0, 보류·todo 0). 표는 아래 「batch 7 전체 확인」 (재조정 없음)<br>V2·V3·V5 충족 · static(아래 표)<br>V4 충족 · static `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104`(`--only` 없이): `GATE_VERIFY_RESULT=green checks=5 sha=9327715f` | skip: 신규 시험 파일뿐이다 | 문구 머리 단언이 없는 파일이라 스텁 위에서 곧바로 본문 단언에 닿는다(탐침 불필요). 029·042 모두 `잠긴 궁합 07.share_box: expected null not to be null`(`lockedMatchPageElement` 스텁이 빈 Fragment 를 낸다)로 실패한다. 042 의 GA4 대역 머리 단언은 통과하고 본문이 실패한다. 이후 줄(복사·카카오·거부·`navigator.share`·두 브라우저·연 궁합·관찰자 `threshold`·이벤트 값·호출 차례)에는 스텁 위에서 닿지 못했고 타입 검사만 했다(임시 tsconfig 로 오류 0). `matchShareUrl` 스텁이 빈 글을 내므로 구현 전에는 029 의 주소 비교도 실패한다 | 테스트: test/acceptance/epic-20261104/task5-match-share.test.tsx ← V1 — 케이스 2개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1 (it: TC-epic-20261104-029, TC-epic-20261104-042)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응. 042 의 경계값은 관찰자 `threshold` 0.5 앞뒤인 비율 0.3·0.6 이고 두 값은 TC 원문 값이다. 이벤트를 보낼지 가르는 판정은 「쓰지 않는 것」에 가깝지만 두 TC 는 테스트 계획이 지정한 관측(`observes: EVT-epic-20261104-07·08`)이라 남긴다<br>주석 문체: 직역·의인화·자리 0건 |

### batch 7 전체 확인 (V1~V5)

가정(워커가 정함): (1) 이 파일 둘의 문맥 확인으로 `assertSalesOpenHead`(판매 열림)·`assertCreatorBrowserHead` 를 쓴다. 문구 머리 단언이 아니라 문맥이 켜졌는지 보는 단언이다. (2) 구획 DOM 에 구획 키 속성이 없어 TC-005·040 의 구획과 키 대응은 묶음 단위로만 본다(성격 설명 구획이 든 묶음은 `RESULT_SECTION_GROUP_OF.personality`, 이벤트 값의 묶음은 눌린 구획 A·B 가 든 묶음과 견준다). (3) 보내기 상자 관찰 대상은 `07.share_box` 자신이거나 그것을 감싸거나 그 안에 든 요소로 본다. (4) 연 궁합의 거부 뒤 표시는 잠긴 궁합의 표시와 같으면 되고 표시가 있어야 한다고 요구하지 않는다(지금 `ShareBar` 는 복사 실패를 조용히 넘긴다).

V1. `corepack pnpm test test/acceptance/epic-20261104/task5- integration_test/acceptance/epic-20261104/task5- --reporter=json --outputFile=/tmp/task0p-all.json` 결과: 16개 TC, failed 16, passed 0, 보류·todo 0, import·컴파일 오류 0. 첫 메시지는 JSON `failureMessages` 첫 줄이고 「본문」 칸은 머리 단언을 비운 탐침(batch 1~6 행)에서 본 실패다.

| TC | 파일 | 실패 종류 | 첫 메시지 요지 | 본문(탐침) |
|---|---|---|---|---|
| 001 | I/task5-result.test.ts | AssertionError | 결과 화면 문구가 운영 상수와 다른 칸 6개 | `DELETE_KEY` null·`03.next_actions` 없음 |
| 002 | I/task5-result.test.ts | AssertionError | 위와 같음 | h1 에 `03.result_title` Key 없음 |
| 004 | I/task5-result.test.ts | AssertionError | 위와 같음 | `03.type_link` 없음 |
| 006 | I/task5-result.test.ts | AssertionError | 위와 같음 | 처음 펼친 구획 0개 |
| 008 | I/task5-result.test.ts | AssertionError | 위와 같음 | `03.next_actions` 없음 |
| 013 | I/task5-result.test.ts | AssertionError | 위와 같음 | `03.result_title` 수 0 |
| 009 | I/task5-entry.test.ts | AssertionError | 위와 같음 | `03.guide_card` 없음 |
| 010 | I/task5-entry.test.ts | AssertionError | 위와 같음 | `href` 가 빈 글 |
| 011 | I/task5-entry.test.ts | AssertionError | 위와 같음 | `opensScreen` 이 null |
| 014 | I/task5-entry.test.ts | AssertionError | 위와 같음 | 열린 `ko` 에 `/checkout` 링크 0개 |
| 028 | I/task5-entry.test.ts | AssertionError | 위와 같음 | `07.type_cards` 수 0 |
| 005 | W/task5-result-widget.test.tsx | AssertionError | 위와 같음 | 묶음 소제목 셋인 결과 없음 |
| 007 | W/task5-result-widget.test.tsx | AssertionError | 위와 같음 | 처음 펼친 구획이 성격 설명 하나 아님 |
| 040 | W/task5-result-widget.test.tsx | AssertionError | 위와 같음 | 처음 펼친 구획이 성격 설명 하나 아님 |
| 029 | W/task5-match-share.test.tsx | AssertionError | `잠긴 궁합 07.share_box` 를 찾지 못함 | (머리 단언 없음, 같은 메시지) |
| 042 | W/task5-match-share.test.tsx | AssertionError | 위와 같음 | (머리 단언 없음, 같은 메시지) |

V2. Grep 도구로 `TC-epic-20261104-[0-9]{3}` 를 네 파일에서 모은 집합: 001·002·004·005·006·007·008·009·010·011·013·014·028·029·040·042(열여섯). 이 task 의 authors 열여섯과 같고 그 밖의 TC-ID 문자열은 주석 포함 0건이다. 파일별: task5-result.test.ts 001·002·004·006·008·013 / task5-entry.test.ts 009·010·011·014·028 / task5-result-widget.test.tsx 005·007·040 / task5-match-share.test.tsx 029·042.

V3. Grep 도구로 `beforeAll|beforeEach` 를 네 파일에서 찾은 결과: `beforeAll` 은 0건이고 `beforeEach` 는 파일마다 한 번씩 네 건이다. 몸체는 네 파일 모두 같은 한 줄이라 운영 상수를 견주지 않는다.

```ts
beforeEach(async () => {
  await resetFixtureWorld();
});
```

`resetFixtureWorld` 는 시험 DB 를 비우고 요청 쿠키를 지우고 브라우저·판매 문맥을 처음으로 돌린다(`support/fixtures.ts`). 문구 머리 단언(`assertResultCopy`·`assertGuideCardCopy`)과 GA4 대역 머리 단언(`assertGa4HeadAlive`)은 모두 각 `it` 첫머리에서 부른다.

V4. `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104`(`--only` 없이)의 마지막 줄은 `GATE_VERIFY_RESULT=green checks=5 sha=9327715f tree=1bf2e4abec24408c85ccef74b9dcae6b53012cb5 tests=unset` 이다. 이 래퍼가 CIC-0001 `corepack pnpm test --exclude '**/acceptance/**'` 를 돌렸고 종료 코드 0 이다. 이 task 의 시험 파일은 `test/acceptance/epic-20261104/` 와 `integration_test/acceptance/epic-20261104/` 아래라 `**/acceptance/**` 패턴에 든다. 같은 시험 파일 네 개를 직접 돌리면 열여섯 TC 가 모두 실패하는데 게이트가 green 이므로 그 파일들은 게이트 실행에서 빠졌다. 파일 목록을 `--reporter=verbose` 로 따로 찍지는 않았다(패턴과 이 대조로 판단했다).

V5. `git diff --name-only origin/epic/epic-20261104...HEAD`(batch 5~6 커밋 `e1ed254e` 시점): `.planning/epics/epic-20261104/impl/TASK-0p.md` · `integration_test/acceptance/epic-20261104/task5-entry.test.ts` · `integration_test/acceptance/epic-20261104/task5-result.test.ts` · `test/acceptance/epic-20261104/task5-result-widget.test.tsx`. 이 커밋 뒤에 더하는 것은 `test/acceptance/epic-20261104/task5-match-share.test.tsx` 와 이 문서뿐이다. 두 acceptance 폴더와 구현 문서 밖의 경로는 0개다.

### 리뷰 반영 (2026-11-13)

`/review --base origin/epic/epic-20261104` 에서 차단 둘·확인필요 다섯·제안 둘이 나왔다. 차단 둘은 고쳤고 나머지는 아래처럼 남긴다.

| 지적 | 처리 | 근거 |
|---|---|---|
| (차단) TC-001 이 다른 브라우저에도 「이 결과 지우기」 1개를 요구한다 | 고침. 여덟 요소 1개씩은 만든 브라우저에만 요구하고 다른 브라우저는 지우기 요소가 있을 때만 순서에 넣는다 | 원문 「만든 브라우저에서 여덟 요소가 모두 1개씩」·「다른 브라우저 렌더에서 보이는 요소끼리의 순서」 |
| (차단) TC-014 의 `ko-foreign` 판이 `isPaidSaleOpen` 만 꺼서 한국어 결과·궁합 화면의 판매 문맥이 바뀌지 않는다 | 고침. 이 파일 머리에서 `@/server/global-launch/access-country-source` 를 대체해 `ko-foreign` 렌더에만 `saleContextFor({ country: 'DE', locale: 'ko', salesOpen: true, overseasSales: true })` 를 끼우고 `resolveSaleOffer` 가 `unavailable` 인지 먼저 단언한다. `afterEach` 에서 되돌린다 | 판매 판정은 접속 나라로 갈리고 한국어 화면은 판매 스위치가 꺼져도 국내 판매다(`sale-offer.ts` `resolveSaleOffer`). 지원 모듈 `useSalesOff('ko-foreign')` 는 그대로 부른다 |
| (확인필요) TC-002 가 레이아웃 머리·바닥의 `h1` 을 세지 않는다 | 남김. A5 대로 `resultPageElement` 출력에서 센다 | 루트 레이아웃은 진입점 밖이다. TASK-5 리뷰에서 레이아웃에 `h1` 이 없는지 본다 |
| (확인필요) TC-014 `en` 판매 안내 문장을 그 커밋 글자와 견주지 않는다 | 남김 | 골든 `sales-off.json` 의 칸 모양이 정해지면(TASK-0q) 글자 칸을 함께 견준다 |
| (확인필요) 카카오 단언이 `Share.sendDefault`·`sendScrap` 에만 걸린다 | 남김 | 카카오 대역은 TASK-0d 지원 모듈(`support/share.ts`)의 가정이다. TASK-5 가 다른 메서드를 쓰면 qa 후속으로 대역을 넓힌다 |
| (확인필요) TC-028 의 손님 소유 문맥이 실제 궁합 손님 결과가 아니다 | 남김 | `createLockedMatch()` 가 손님 결과 아이디를 내지 않는다. 지원 모듈 후속으로 `guestResultId` 를 받으면 바꾼다 |
| (확인필요) TC-005·040 의 구획과 키 대응이 묶음 단위다 | 남김 | 구획 DOM 에 키 속성이 없다(판정 요약 4번) |
| (제안) TC-029 주소를 `matchShareUrl` 로만 기대값을 만든다, 머리 단언이 쓰지 않는 TC 에도 걸린다 | 남김 | 머리 단언 배치는 파일 배치 표대로다 |

리뷰 반영 뒤 `corepack pnpm test integration_test/acceptance/epic-20261104/task5- --reporter=json --outputFile=/tmp/task0p-main-fix.json`: 열한 TC 모두 failed·`AssertionError`, 통과 0, 보류·todo 0. 네 파일을 함께 돌린 직전 실행(`/tmp/task0p-main-v1.json`)은 열여섯 모두 failed·`AssertionError` 다.

## N. Notes

- `tasks/INDEX.md` 는 SKILL 컨텍스트 규칙상 읽지 않았다. 파일·TC 배치는 `context/TASK-0p.md` 2절이 같은 표를 싣는다.
- 파일 이름 앞머리 `task5-` 는 0b(`task1-`·`task2-`)·0q(`task3-`·`task4-`·`task6-`)와 겹치지 않는다.
