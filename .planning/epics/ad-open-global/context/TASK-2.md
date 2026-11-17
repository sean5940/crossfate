# TASK-2 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-2(브라우저 흐름: GPT 드라이버·확인 대기·패널·광고 열기 컴포넌트·결과 화면 조립의 새 갈래·네 이벤트)가 따르는 ADR-0037 절과 TC 원문을 옮긴 사본이다. 6절 시그니처 전문은 `context/TASK-0a.md` 3절, 화면 상태별 명세·문구·Key 는 `brief.md` 4.1·4.2, UXDR-0030 은 `brief.md` 4.3, DESIGN.md 사본은 `brief.md` 4.4 다. 인용은 원문 그대로이고 S4a 주는 따로 적는다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0037-ad-unlock-ssv.md | e64690db8596e31365e18d765706c0a65572bf3e |
| epics/ad-open-global/test-plan.md | 6d9e11bbb9712b660f0e6a8d7d7b97c8c1f2f599 |
| epics/ad-open-global/analytics-spec.md | d01cd731b120675d50b4a995d893f937a4c67779 |

## 1. ADR-0037 2.2 가운데 결과 화면 조립과 두 화면 컴포넌트

원본: `decisions/adr/0037-ad-unlock-ssv.md` 2.2

> - 결과 화면 `/[locale]/result/[id]`·궁합 화면 `/[locale]/match/[id]`: `unchanged` 면 지금 렌더 그대로다. `ad_offer`·`ad_unlocked` 면 유료 안내 자리(ADR-0029 `paid_slot`, 궁합은 `LockedMatchBody` 의 `paidSlot`)에 `RewardCard`(UX-01)를 둔다. 이때 `PurchaseGuideCard`·`StickyBuyBar` 와 영어 판매 꺼짐 처리(`salesOffSlot`)를 그리지 않는다. `assembleResultBody` 입력에 선택 칸 `monetization?: MonetizationSlot` 을 더하고 `PaidSlotContent` 에 `'reward_card'` 를 더한다. 칸이 없으면 지금과 같다. 그래서 `RESULT_BODY_CHILD_ORDER`(유형 → 운세 요약 → 유료 안내 자리 → 구획 목록 → …)와 접힘 밖 덩어리 수가 모드와 상관없이 같다(UXDR-0030 3절). ADR-0027 시기 항목 끝의 글자 링크는 「그 페이지가 실제로 그린 판매 자리」 가 있을 때만 그린다는 규칙 그대로라 광고 갈래에서는 그리지 않는다(광고 열기 카드는 판매 자리가 아니다).
> - `RewardUnlockScreen` 은 상품 이름(`h1`)·한 줄 소개·미리보기 카드를 `CheckoutScreen` 과 같은 출처(지금 상품 문장, 지금 미리보기 내용, 미리보기 Key `ux.epic_20261104.04.preview_card`)에서 받는다. 영어 미리보기가 없으면 그 카드를 빼고 상품 이름 다음이 바로 광고 열기 묶음이다(UX-02 en).
> - `AdOpenedDetail` 은 상품 이름(`h1`) → 열린 안내(`unlocked_note`, 만료 날짜) → `detail_body`(match-deep 이면 `MatchPaidItemsView` + `OpenedReport`, luck-deep 이면 `OpenedReport`)다. 열어보기 버튼·열기 전 안내·청약철회 고지가 없다.

S4a 주: `assembleResultBody` 는 ADR 가정과 달리 `apps/web/server/result-view/assemble.ts` 에 있다(`context/TASK-0a.md` 5절). 이 task 는 그 파일·`ResultBody.tsx`(`rewardCard` 선택 칸)·`PaidSlotContent` 로 갈리는 코드에 새 갈래를 더하고, 결과·궁합 페이지가 그 칸을 넘기는 일은 TASK-3 이다. 이 task 의 컴포넌트는 데이터를 props 로만 받는다(서버 저장소를 부르지 않는다).

## 2. ADR-0037 2.4 GPT 보상형 슬롯

원본: 같은 파일 2.4

> - GPT(`https://securepubads.g.doubleclick.net/tag/js/gpt.js`, 상수 `GPT_SCRIPT_SRC`)는 「광고 보고 열기」(또는 새 광고를 요청하는 「다시 시도」)의 click 처리기 안에서 처음 불러온다(`loadGpt()`, 한 번만, `async` script). 페이지를 여는 것만으로는 GPT 요청·광고 요청·Google 쿠키가 0이다(AC-ad-open-global-002 「누르기 전 0건」). 그래서 UX 의 「unsupported 를 화면을 열 때 아는 경우」 는 없고 unsupported 는 누른 뒤 `empty` 로 보인다.
> - 드라이버 `gptRewardedAdDriver.show({ unitPath, customData })` 순서:
>   1. `loadGpt()` 가 실패(script `error`, `googletag.apiReady` 가 오지 않음)하면 `{ kind: 'unavailable', reason: 'unsupported' }`.
>   2. `googletag.defineOutOfPageSlot(unitPath, googletag.enums.OutOfPageFormat.REWARDED)` 가 null 이면(기기·페이지가 보상형을 지원하지 않음) `unsupported`.
>   3. 슬롯에 `customData`(2.5 요청 ID)를 SSV `custom_data` 로 싣는다. 싣는 GPT API 는 TASK-0a 가 Ad Manager 웹 보상형 SSV 도움말(9116812)과 GPT 참조로 확정한다(N절). 이 증분은 `googletag.pubads().setPrivacySettings({ nonPersonalizedAds: true })` 로 비맞춤형 광고만 요청한다. …
>   4. `rewardedSlotReady` 에서 바로 `event.makeRewardedVisible()`(두 번째 확인 창 없음, UXDR-0030). `slotRenderEnded` 의 `isEmpty` 거나 `AD_READY_TIMEOUT_MS`(8000ms) 안에 준비가 오지 않으면 슬롯을 지우고 `{ kind: 'unavailable', reason: 'no_fill' }`.
>   5. `rewardedSlotGranted` 가 오면 표시만 해 두고, `rewardedSlotClosed` 에서 슬롯을 지운 뒤 그 표시가 있으면 `{ kind: 'closed_after_grant' }`, 없으면 `{ kind: 'closed_early' }`.
> - 브라우저의 `rewardedSlotGranted` 는 「서버 확인을 기다릴 차례」 라는 뜻으로만 쓴다. 열기는 2.5 의 서버 확인뿐이다(REQ-ad-open-global-002). `closed_early` 라도 늦은 콜백이 왔을 수 있어 2.6 「다시 시도」 규칙으로 받는다.
> - 드라이버는 인터페이스 `RewardedAdDriver` 뒤에 있고 시험은 대역(`fakeRewardedAdDriver`)을 넘긴다. GPT 요청 수 시험은 `GPT_SCRIPT_SRC` 를 단 script 요소 수와 드라이버 호출 수로 본다.

S4a 주: (3)의 API 는 TASK-0a 기록 (가)를 따른다. 기록이 「확인 못함」 이면 ADR 가정대로 두고 코드 주석과 `impl/TASK-2.md` 에 미확인이라고 적는다(스위치를 켜기 전 운영 점검이 본다). jsdom 시험은 script 요소를 단 뒤 `error` 이벤트로 끝내므로 1단계 실패 갈래가 `unsupported` 를 내야 한다(TC-007 (3)).

## 3. ADR-0037 2.6 브라우저 흐름과 확인 대기

원본: 같은 파일 2.6

> - 상태(`rewardUnlockReducer`): `phase` 는 `idle`·`starting`(요청 발급과 광고 준비, 버튼 비활성·`aria-busy`)·`watching`(광고 사업자 화면)·`checking`(UX loading)·`error`(`reason: 'not_confirmed' | 'not_finished'`)·`offline`·`unavailable`(UX empty, `reason: 'no_fill' | 'unsupported'`)·`granted` 다. 화면 명세 상태 대응: default = `idle`·`starting`·`watching`, loading = `checking`, empty = `unavailable`, error = `error`, offline = `offline`.
> - 누름: `starting` 으로 가며 `reward_ad_start` 를 보내고 `postAdRequest` → `driver.show({ unitPath, customData: requestId })`. `already_open` 이면 바로 `granted` 처리. `fetch` reject 면 `offline`, 그 밖 실패는 `error`(`not_confirmed`).
> - 드라이버 결과: `unavailable` → `unavailable`(그 페이지 보기에서 처음이면 `reward_ad_unavailable` 한 번). `closed_after_grant` → `checking`. `closed_early` → 상태 API 를 한 번 물어 `granted` 면 열고 아니면 `error`(`not_finished`).
> - 확인 대기 `waitForGrant(requestId)`: `AD_GRANT_POLL_INTERVAL_MS`(1000ms)마다 상태 API 를 묻고 `granted` 면 끝, `expired`·`not_found` 면 `error`(`not_confirmed`), `AD_GRANT_CONFIRM_TIMEOUT_MS`(20초) 안에 `granted` 가 없으면 `error`(`not_confirmed`)다. 연속 세 번 `fetch` 가 reject 되면 `offline` 이다. … 대기 중 상세 본문은 0줄이다.
> - 「다시 시도」(UXDR-0030): `not_confirmed`·`offline` 뒤에는 먼저 같은 요청 ID 로 상태 API 를 한 번 묻고 `granted` 면 연다. 아니면 새 요청·새 광고(`reward_ad_start`). `not_finished`·`unavailable` 뒤에는 바로 새 요청·새 광고다. 연결이 돌아오기를 저절로 기다려 다시 보내지 않는다.
> - 열림: `rememberFreshGrant({ product, subjectId })` 로 `sessionStorage` 키 `ad-unlock:fresh` 에 적은 뒤, 결과 화면 카드(01)는 `router.push(premiumCheckoutPath(product, locale, subjectId))`, 상세 화면(02)은 `router.refresh()` 로 서버가 `ad_unlocked` 를 다시 그리게 한다. 본문은 그 서버 렌더가 담는다.

S4a 주(테스트 계획 N절 확인 요청 6·8의 답): `postAdRequest`·`getAdRequestStatus`·`waitForGrant` 는 `fetchImpl` 을 주지 않으면 부를 때마다 `globalThis.fetch` 를 고른다. `waitForGrant` 의 기본 `sleep` 은 `setTimeout`, 기본 `now` 는 `Date.now` 다. `RewardCard`·`RewardUnlockScreen` 은 패널에 `driver` 를 넘기지 않고, 패널은 `driver` 가 없으면 `rewarded-ad` 모듈의 `gptRewardedAdDriver` 를 그 모듈에서 읽는다(시험의 `vi.mock` 모듈 대역이 서야 한다).

## 4. ADR-0037 2.8 문구와 Key 가운데 화면 규칙

원본: 같은 파일 2.8

> - Key 는 `data-ux-key` 에 `ux.ad_open_global.<NN>.<element>`(keys.md 레지스트리 열아홉)를 단다(`uxKeyAd(screen, element)`). 상태 문구 요소: `checking_message`·`unavailable_message` 는 `role="status"`, `fail_message` 는 `role="alert"`, 확인 중에는 카드·묶음에 `aria-busy="true"`. 결제 모드에서 기록이 없으면 이 Key 들이 0개다(AC-ad-open-global-001).
> - 점 셋 움직임은 `prefers-reduced-motion` 에서 멈춘다(CSS). 색·서체·여백은 DESIGN.md 토큰 그대로다(UXDR-0030).

## 5. ADR-0037 2.9 이벤트

원본: 같은 파일 2.9

> - ADR-0024·0029 의 `AnalyticsEventParamMap` 에 넷을 더한다: `reward_offer_view → { product; surface; locale }`, `reward_ad_start → { product; surface; locale }`, `reward_ad_granted → { product; locale }`, `reward_ad_unavailable → { product; locale; reason }`. 허용 값은 `ANALYTICS_EVENT_PARAM_VALUES` 의 이벤트별 표에 둔다: `product` 는 `luck-deep`·`match-deep`, `surface` 는 `result_card`·`detail`, `locale` 은 `ko`·`en`, `reason` 은 `no_fill`·`unsupported`. 셋 밖 값이면 `sanitizeEventParams` 가 보내지 않는다.
> - 보내는 자리:
>   - `reward_offer_view`: `RewardCard` 광고 제안(01, `surface: 'result_card'`)과 `RewardUnlockScreen` 광고 열기 묶음(02, `surface: 'detail'`)을 ADR-0027 `TrackOnFirstView`(문턱 0.5)로 감싼다. 페이지 보기마다 한 번이다. `ad_unlocked`·`unchanged` 갈래에는 그 컴포넌트가 없어 나지 않는다.
>   - `reward_ad_start`: 2.6 누름과 새 광고를 요청하는 「다시 시도」 마다 한 번. `surface` 는 그 패널의 화면이다.
>   - `reward_ad_unavailable`: 2.6 `unavailable` 로 처음 갈 때 그 패널 인스턴스에서 한 번.
>   - `reward_ad_granted`: `AdOpenedDetail` 안 `AdGrantTracker` 가 마운트 때 `takeFreshGrant(product, subjectId)` 로 2.6 표시를 꺼내 지우고 맞을 때만 한 번. 새로고침·「상세 풀이 보기」·결제 모드에서 기록으로 연 경우에는 표시가 없어 나지 않는다. 결과 화면 카드에서 시작한 광고도 상세 화면이 보낸다(UX-01 1절).
> - 동의·실패는 ADR-0024 그대로다: 동의 granted 일 때만 나가고 고르기 전에는 그 페이지 줄에 들었다가 허용하면 나가며 거부하면 버려진다.

analytics-spec(git_blob `d01cd731b120675d50b4a995d893f937a4c67779`)의 EVT 넷: EVT-ad-open-global-01 `reward_offer_view`, 02 `reward_ad_start`(GA4 주요 이벤트), 03 `reward_ad_granted`, 04 `reward_ad_unavailable`. 매개변수와 세는 시점은 위 2.9 와 같다.

S4a 주(2.10): `ANALYTICS_EVENT_PARAMS` 키 집합이나 `PaidSlotContent` 값 목록을 글자로 견주는 비인수 시험(`apps/web/**/__tests__/`, 예 `apps/web/test-support/__tests__/adr-0029-exports.test.ts`·`apps/web/server/result-view/__tests__/assemble.test.ts`)은 이 task 가 같은 PR 에서 이 에픽 항목만 더한다. 인수 시험 쪽은 TASK-0d 가 진입 웨이브에서 더했다.

## 6. TC 원문

원본: `epics/ad-open-global/test-plan.md` 2절 (git_blob `6d9e11bbb9712b660f0e6a8d7d7b97c8c1f2f599`). 1절 공통 규칙은 `context/TASK-0d.md` 1절.

### TC-ad-open-global-004 광고가 닫힌 뒤 확인 중 표시를 보이다가 20초 안에 확인이 없으면 확인 실패와 다시 시도를, 끝까지 보지 않으면 그 문구를 보이고 그동안 본문은 0줄이며 확인되면 열린다
verifies: AC-ad-open-global-003; oracle: widget

> - 전제: 1절 「가짜 서버」·「이동」·「시간 앞당기기」. `AD_GRANT_CONFIRM_TIMEOUT_MS` 가 20000, `AD_GRANT_POLL_INTERVAL_MS` 가 1000 인지 먼저 본다. `CHECKING_KO`·`FAIL_CONFIRM_KO`·`FAIL_EARLY_KO`·`RETRY_KO` 가 `AD_UNLOCK_MESSAGES_KO.checking`·`.failNotConfirmed`·`.failNotFinished`·`.retry` 와 같은지 먼저 본다.
> - 동작: `RewardUnlockPanel`(screen `02`, luck-deep, ko, `detailHref` 는 결제 화면 주소)을 렌더한다. (가) 드라이버 `fakeRewardedAdDriver('closed_after_grant')`. `02.watch_button` 을 누르고 드라이버 결과를 기다린 뒤 화면을 적는다. 19000ms 를 앞당겨 적고 2000ms 를 더 앞당겨 적는다. (나) 같은 렌더에서 `02.retry_button` 을 누른다. 그 사이 서버 확인이 없도록 둔다. (다) 새 렌더, 드라이버 `['closed_after_grant']`. 누른 뒤 확인 중인 동안 테스트가 그 요청을 `grant` 하고 1000ms 를 앞당긴다. (라) 새 렌더, 드라이버 `'closed_early'`, 서버 확인 없음.
> - 관측 결과: (가) 드라이버 결과 뒤 `02.checking_message` 가 1개이고 글이 `CHECKING_KO`, `role` 이 `status` 이며 `aria-busy="true"` 를 단 조상이 있고 `02.watch_button`·`02.fail_message`·`02.detail_body` 가 0개다. 19000ms 뒤에도 같은 상태이고 `pushSpy`·`refreshSpy` 가 0번이다. 21000ms 뒤 `02.fail_message` 가 1개이고 글이 `FAIL_CONFIRM_KO`, `role` 이 `alert` 이며 `02.retry_button` 이 1개(글 `RETRY_KO`)이고 `02.detail_body` 가 0개다. 상태 조회 요청이 20건 이상 22건 이하다. (나) 다시 시도 뒤 먼저 같은 요청 ID 의 상태 조회가 1건 나가고, 그 결과가 `granted` 가 아니므로 그 뒤에 `POST /api/ad-unlock/requests` 가 1건, 드라이버 호출이 1건 더 는다. (다) 확인 뒤 `FRESH_GRANT_KEY` 로 `sessionStorage` 에 값이 생기고 `refreshSpy` 가 1번 불린다(본문은 서버 다시 그리기가 담는다, TC-ad-open-global-003). (라) 드라이버 결과 뒤 `02.fail_message` 글이 `FAIL_EARLY_KO` 이고 `02.retry_button` 이 1개이며 `refreshSpy` 가 0번이다. (가)~(라) 내내 패널 안에 상세 본문 Key 가 0개다.

### TC-ad-open-global-007 광고가 없거나 스크립트를 쓸 수 없으면 대체 안내와 다시 시도가 보이고 다시 시도는 광고 요청을 1건 더 보내며 결과 화면 기본 풀이 구획 수는 그대로다
verifies: AC-ad-open-global-006; oracle: widget

> - 전제: 1절 「가짜 서버」. `NOFILL_KO`·`RETRY_KO` 가 `AD_UNLOCK_MESSAGES_KO.unavailable`·`.retry` 와 같은지 먼저 본다. `seedSubject` 로 ko 개인 결과 `R`.
> - 동작: (1) `assembleResultBody` 를 같은 결과 입력으로 `monetization` 없이, `{ kind: 'ad_offer', unitPath }` 로 각각 부른다. (2) screen `01`·`02` 마다 `RewardUnlockPanel` 을 두 문맥으로 렌더한다: (가) `fakeRewardedAdDriver(['no_fill', 'no_fill'])`, (나) `fakeRewardedAdDriver(['unsupported', 'unsupported'])`. `watch_button` 을 눌러 결과를 기다린 뒤 적고 `retry_button` 을 한 번 누른다. (3) 드라이버를 넘기지 않은(기본 `gptRewardedAdDriver`) 패널을 렌더하고 누른 뒤 생긴 `script[src="' + GPT_SRC + '"]` 요소에 `error` 이벤트를 보낸다(스크립트 주소를 막은 문맥).
> - 관측 결과: (1) 두 결과의 덩어리 목록에서 유료 안내 자리를 뺀 나머지가 차례와 개수까지 같고 유료 안내 자리만 `reward_card` 로 바뀐다. (2) 네 경우 모두 누른 뒤 `<NN>.unavailable_message` 가 1개이고 글이 `NOFILL_KO`, `role` 이 `status` 이며 `<NN>.retry_button` 이 1개(글 `RETRY_KO`)이고 `<NN>.fail_message`·`<NN>.watch_button` 이 0개다. 패널 안에 `PRICE_RE` 일치와 결제 버튼 Key 가 0개다. 다시 시도 전 `calls.length` 1, 뒤 2 이고 다시 시도 뒤 `POST /api/ad-unlock/requests` 가 1건 더 는다. (3) `<NN>.unavailable_message` 가 1개이고 글이 `NOFILL_KO` 다.

### TC-ad-open-global-009 동의한 브라우저에서 네 이벤트가 정한 때와 매개변수로 한 번씩 나가고 기록으로 다시 연 화면과 동의하지 않은 브라우저에서는 나가지 않는다
verifies: AC-ad-open-global-008; oracle: widget; observes: EVT-ad-open-global-01, EVT-ad-open-global-02, EVT-ad-open-global-03, EVT-ad-open-global-04

> - 전제: 1절 「GA4 대역」·「화면에 들어옴」·「가짜 서버」·「이동」. `ANALYTICS_EVENT_PARAMS` 의 네 이벤트가 `reward_offer_view`·`reward_ad_start` → `['product', 'surface', 'locale']`, `reward_ad_granted` → `['product', 'locale']`, `reward_ad_unavailable` → `['product', 'locale', 'reason']` 인지 먼저 본다. 거짓 통과를 막으려고 granted 문맥에서 `trackEvent('reward_ad_start', { product: 'luck-deep', surface: 'detail', locale: 'ko' })` 를 한 번 불러 1건이 잡히는지 본 뒤 대역을 다시 놓는다. 개인정보 대조 글 `LEAKS = [결과 ID, 궁합 ID, ...PII, 토큰, 요청 ID]`.
> - 동작: granted 문맥에서 (1) `RewardCard`(slot `ad_offer`, luck-deep, ko, 드라이버 `fakeRewardedAdDriver('closed_after_grant')`)를 렌더한다. `reveal(01.reward_card 안 제안 요소, 0.4)`, `reveal(…, 0.6)` 을 두 번 보낸다. `01.watch_button` 을 누르고 확인 중에 테스트가 그 요청을 `grant` 한 뒤 1000ms 앞당겨 `pushSpy` 가 불리기를 기다린다. (2) 같은 문서(같은 `sessionStorage`)에서 카드를 지우고 `AdOpenedDetail`(luck-deep, 같은 결과)을 렌더한다. 지우고 다시 렌더한다(새로고침). (3) `RewardCard` slot `ad_unlocked` 를 렌더하고 `reveal(…, 0.6)` 을 보낸다. (4) `RewardUnlockScreen`(match-deep, `locale: 'en'`, 드라이버 `'no_fill'`)을 렌더하고 `reveal(02.reward_block, 0.6)` 뒤 `02.watch_button` 을 누르고 `02.retry_button` 을 누른다. (5) `renderWithConsent` 의 `initialConsent` 가 거부인 문맥과 저장된 선택이 없는 첫 방문(렌더 뒤 배너에서 거부) 문맥에서 (1)·(2)·(4) 를 되풀이한다.
> - 관측 결과: (1) 0.4 에서 이벤트 0건, 첫 0.6 에서 `reward_offer_view` 1건 `{ product: 'luck-deep', surface: 'result_card', locale: 'ko' }`, 둘째 0.6 뒤에도 누적 1건이다. 누름 뒤 `reward_ad_start` 1건 같은 매개변수다. 이 단계에서 `reward_ad_granted` 는 0건이다. (2) 첫 렌더 뒤 `reward_ad_granted` 1건 `{ product: 'luck-deep', locale: 'ko' }` 이고 다시 렌더한 뒤에도 누적 1건이다. (3) `reward_offer_view` 가 더 늘지 않는다. (4) `reward_offer_view` 1건 `{ product: 'match-deep', surface: 'detail', locale: 'en' }`, 누름에 `reward_ad_start` 1건(`surface: 'detail'`, `locale: 'en'`), `reward_ad_unavailable` 1건 `{ product: 'match-deep', locale: 'en', reason: 'no_fill' }`, 새 광고를 요청한 다시 시도에 `reward_ad_start` 1건 더, `reward_ad_unavailable` 은 그 패널에서 누적 1건이다. (1)~(4) 의 모든 네 이벤트에서 사용자 정의 매개변수 키가 그 이벤트의 위 목록과 같고 값에 `LEAKS` 글이 0번 나온다. (5) 두 문맥 모두 GA4 요청 합이 0 이고 `window.dataLayer` 에 네 이벤트 항목이 0건이다. 그 문맥의 (1) 도 `pushSpy` 가 1번 불린다(동의가 열기를 막지 않는다).

S4a 주: TC-009 (4) 의 `reward_ad_unavailable` 「그 패널에서 누적 1건」 은 `RewardUnlockState.unavailableTracked` 로 지킨다. (2) 의 `AdOpenedDetail` 은 props `view` 를 시험이 만들어 넘긴다(서버 저장소를 부르지 않는다).
