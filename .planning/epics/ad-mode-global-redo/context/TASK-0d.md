# context TASK-0d — ad-mode-global-redo

워커가 읽는 정본 사본이다. 6절 시그니처·고정 문구·확인 요청 답은 context/TASK-0a.md 2·4·6절에 있다.

## 1. 원본

| 원본(Product) | git_blob |
|---|---|
| epics/ad-mode-global-redo/test-plan.md | 6a0b9da2eb647f7f6bd2103a372466d4dd1e662f |
| decisions/adr/0061-ad-fallback-early-close.md | f895378cdcc43ca183b2aed40d38165236fc15d3 |
| epics/ad-mode-global-redo/analytics-spec.md | 16333be56b3460d0a67921a9ed9d78e0439ef757 |

## 2. 테스트 계획 1절 공통 규칙 (사본, blob 6a0b9da2)

| oracle | 이 계획에서의 뜻 | 쓰는 심볼 |
|---|---|---|
| widget | jsdom 에서 `@testing-library/react` 로 `RewardUnlockPanel`(과 GA4 TC 의 `AdOpenedDetail`)을 렌더하고 누르고(`@testing-library/user-event`) 광고 드라이버·`fetch`·`IntersectionObserver`·`sessionStorage`·저장소 대역의 기록과 GA4 기록을 본다 | `RewardUnlockPanel`·`AdOpenedDetail`, `AD_UNLOCK_MESSAGES_KO`·`AD_UNLOCK_MESSAGES_EN`·`unavailableText`, `fakeRewardedAdDriver`(`calls`·`shows`)·`gptRewardedAdDriver`·`GPT_SCRIPT_SRC`, `AD_UNAVAILABLE_REASON_ATTR`·`uxKeyAd`·`uxKeyRedo`, `seedAdConsentForTest`·`resetAdConsentForTest`·`setAdConsent`·`AD_CONSENT_COOKIE`, `AD_GRANT_CONFIRM_TIMEOUT_MS`·`FRESH_GRANT_KEY`, `createMemoryAdUnlockStore`, `handleAdRequest`·`handleAdRequestStatus`, `assembleResultBody`, ADR-0024 `installGtagProbe`·`resetAnalyticsForTest`·`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` |
| integration | Node 환경 시험 프로세스 안에서 앞 에픽 페이지 요소를 렌더하고 HTML 을 jsdom `JSDOM` 으로 읽어 `[data-ux-key="..."]` 로 찾는다 | ADR-0012 `resultPageElement`·`matchPageElement`, ADR-0029 `checkoutPageElement`, ADR-0037 `fakeRewardedAdDriver`, 앞 에픽 결과 시드 도우미 |

공통 규칙:

- 앞 에픽 정의를 그대로 쓰는 것: epics/ad-open-global/test-plan.md 1절의 「결과 시드」(`seedSubject`)·「가짜 서버」(`fakeAdServer`, 모드 `offline` 포함)·「이동」(`pushSpy`·`refreshSpy`)·「글 접기」(`norm`)·「결제 요소 표지」(`PRICE_RE`·`PAY_TERMS`·`GPT_SRC`·`AD_HOST_RE`, 결제 버튼 Key·결제 안내 카드 Key·판매 불가 안내 표지)·「결제 요소를 세는 범위」(`bodyText`)·「상세 본문 표지」·「GA4 대역」·「화면에 들어옴」(`reveal`)·「시간 앞당기기」·`server-only` 대역. 이 문서는 그 이름을 다시 정의하지 않는다. (Source `test/acceptance/ad-open-global/support/` 에 구현이 있다.)
- Key 표기: `A.<NN>.<element>` 는 `ux.ad_open_global.<NN>.<element>`(이어받은 Key), `R.<NN>.<element>` 는 `ux.ad_mode_global_redo.<NN>.<element>`(이 에픽 새 Key)다. 테스트는 레지스트리 Key 를 테스트 안 상수 문자열로 두고 `[data-ux-key="..."]` 로 찾는다. 그 TC 안에서 `uxKeyAd(screen, el)`·`uxKeyRedo(screen, el)` 가 같은 문자열을 내는지 먼저 본다. 「이 에픽 Key 0개」 는 `[data-ux-key^="ux.ad_mode_global_redo."]` 가 0개라는 뜻이다. `<NN>` 은 `01`(결과 화면 카드, UX-ad-mode-global-redo-01)·`02`(상세 풀이 열기 화면, UX-ad-mode-global-redo-02)다.
- 패널 렌더: `panel(screen, { product, locale, driver, consent })` 는 `seedAdConsentForTest(consent ?? null)` 뒤 `RewardUnlockPanel` 을 `screen`, `product`, 시드한 결과 ID, `locale`, 단위 경로 `adModeEnv('ad').AD_REWARDED_UNIT_PATH`, `messages: getAdUnlockMessages(locale)`, `detailHref`(결제 화면 주소), `driver` 로 렌더한 것이다. `fakeAdServer` 를 함께 놓는다(저장소 `createMemoryAdUnlockStore()`, `now = T0`). 기본 product 는 `01` 이면 luck-deep, `02` 도 luck-deep 이다. 끝에서 `resetAdConsentForTest()` 와 `document.cookie` 의 `ad_consent` 를 지운다. 카드·묶음 Key(`A.01.reward_card`·`A.02.reward_block`)는 패널 밖 감싸개에 있으므로 그 Key 를 보는 TC(004)는 `adUnlockScreenElement` 로 감싸개째 렌더하고 드라이버 자리(`gptRewardedAdDriver`)를 대역으로 바꾼다. 이때 광고 동의는 `seedAdConsentForTest` 가 아니라 `AdUnlockScreenInput.adConsent` 칸으로 넘긴다(그 칸을 비우면 감싸개가 쿠키를 지운다).
- 상태 기다리기: 마운트 뒤 준비는 비동기다. 「준비가 끝난 뒤」 는 `findBy` 로 그 상태의 Key 요소(`R.<NN>.preparing_message` 가 사라지고 다음 상태 요소가 나타남)를 기다린 것이다. 같은 단계 안에서는 상태 요소 하나만 기다리고 고정 시간으로 기다리지 않는다.
- 머리 단언: 각 TC 가 쓰는 6절 상수와 도우미 성질은 그 TC 안에서 먼저 확인한다. 여러 TC 가 함께 쓰는 공통 머리에서 다른 task 가 채울 값을 견주지 않는다(TC 하나가 구현 task 하나로 green 이 되게 한다).
- 광고 요청 수: 「광고 요청 N건」 은 `fakeRewardedAdDriver` 의 `calls.length`(= `prepare` 호출 수)다. 실제 드라이버를 쓰는 단계에서는 `document.querySelectorAll('script[src="' + GPT_SRC + '"]')` 수와 GPT 슬롯 정의 호출을 함께 본다. 「광고 띄움 N번」 은 `shows` 다.
- 까닭 표지: 까닭은 `unavailable_message` 요소의 `data-ad-unavailable-reason` 속성으로 가른다. 테스트 안 독립 상수 `REASON_ATTR = 'data-ad-unavailable-reason'` 이 `AD_UNAVAILABLE_REASON_ATTR` 과 같은지 그 TC 안에서 먼저 본다.
- 고정 문구: context/TASK-0a.md 4절 표(테스트 계획 1절 상수 `END_*`·`WATCH_*`·`PREPARING_*`·`NOFILL_*`·`UNSUP_*`·`NOCONSENT_*`·`RETRY_*`·`CHANGE_*`·`EARLY_*`·`REWATCH_*`·`FAIL_CONFIRM_KO`). 테스트 안 상수로 두고 `AD_UNLOCK_MESSAGES_KO`·`AD_UNLOCK_MESSAGES_EN` 의 같은 칸과 글자 그대로 같은지 그 TC 안에서 먼저 본다.
- 시각: `T0 = '2026-12-01T03:00:00.000Z'`(테스트 안 독립 상수, 앞 에픽과 같다).

## 3. 테스트 계획 2절 TC 원문 (사본, blob 6a0b9da2)

### TC-ad-mode-global-redo-001 광고 요청이 비면 결과 카드와 상세 풀이 열기 화면에 버튼 대신 빈 재고 안내와 다시 시도가 보이고 다시 시도는 광고 요청을 1건 더 보내며 기본 풀이 구획 수는 그대로다
verifies: AC-ad-mode-global-redo-001; oracle: widget

- 전제: 1절 「패널 렌더」·「상태 기다리기」·「까닭 표지」·「고정 문구」. `NOFILL_KO`·`NOFILL_EN`·`RETRY_KO`·`RETRY_EN` 이 메시지 칸 `unavailable`·`retry` 와 같고 `unavailableText(messages, 'no_fill')` 가 같은 글을 내는지 먼저 본다. `seedSubject` 로 개인 결과 `R`(ko·en 각각).
- 동작: (1) `assembleResultBody` 를 같은 결과 입력으로 `monetization` 없이(결제 모드), `{ kind: 'ad_offer', unitPath }` 로 각각 부른다. (2) screen `01`·`02` 와 locale `ko`·`en` 네 짝마다 `panel(screen, { locale, driver: fakeRewardedAdDriver(['no_fill', 'no_fill']) })` 를 렌더하고 누르지 않은 채 준비가 끝나기를 기다려 적는다. 그다음 `A.<NN>.retry_button` 을 한 번 누르고 다시 끝나기를 기다려 적는다.
- 관측 결과: (1) 두 결과의 덩어리 목록에서 유료 안내 자리를 뺀 나머지가 차례와 개수까지 같다. (2) 네 짝 모두 누르기 전에 `A.<NN>.unavailable_message` 가 1개이고 글이 그 언어의 `NOFILL_*`, `REASON_ATTR` 값이 `no_fill`, `role` 이 `status` 다. `A.<NN>.retry_button` 이 1개(`button`, 글 `RETRY_*`)이고 `A.<NN>.watch_button`·`R.<NN>.end_notice`·`R.<NN>.consent_change`·`R.<NN>.rewatch_button` 이 0개다. 패널 안에 `A.02.detail_body` 가 0개다. 광고 요청은 누르기 전 1건, 다시 시도 뒤 2건이고 두 `customData` 가 서로 다르다. 다시 시도 뒤에도 같은 빈 재고 안내와 다시 시도가 1개씩이다. `shows` 는 0 이다.

### TC-ad-mode-global-redo-002 광고 스크립트를 불러올 수 없으면 빈 재고와 다른 불가 안내와 다시 시도가 보이고 상세 본문은 0줄이다
verifies: AC-ad-mode-global-redo-002; oracle: widget

- 전제: 1절 「패널 렌더」·「상태 기다리기」·「까닭 표지」·「고정 문구」. `UNSUP_KO`·`UNSUP_EN` 이 칸 `unavailableUnsupported` 와 같고 `NOFILL_KO`·`NOFILL_EN` 과 다르며 `unavailableText(messages, 'unsupported')` 가 같은 글을 내는지 먼저 본다.
- 동작: screen `02`, locale `ko`·`en` 마다 (가) `panel('02', { locale, driver: fakeRewardedAdDriver(['unsupported', 'unsupported']) })` 를 렌더해 준비가 끝나기를 기다리고 `A.02.retry_button` 을 한 번 누른다. (나) 드라이버를 넘기지 않은(기본 `gptRewardedAdDriver`) 패널을 렌더하고 생긴 `script[src="' + GPT_SRC + '"]` 요소에 `error` 이벤트를 보낸다(스크립트 주소를 막은 문맥). (다) `fakeAdServer` 모드 `offline`(요청 API 가 `TypeError` 로 reject)에서 `fakeRewardedAdDriver('closed_after_grant')` 로 렌더한다(PRD N절 「네트워크 끊김은 unsupported」).
- 관측 결과: (가)·(나)·(다) 모두 `A.02.unavailable_message` 가 1개이고 글이 그 언어의 `UNSUP_*`(그 언어 `NOFILL_*` 와 다른 글), `REASON_ATTR` 값이 `unsupported` 다. `A.02.retry_button` 이 1개(글 `RETRY_*`)이고 `A.02.watch_button`·`R.02.consent_change` 가 0개이며 `A.02.detail_body` 가 0개다. (가) 다시 시도 전 광고 요청 1건, 뒤 2건이다. (나) GPT script 요소가 1개 생겼고 `error` 뒤 `watch_button` 이 0개다. (다) 광고 요청이 0건이다.

### TC-ad-mode-global-redo-003 광고 동의를 거절한 브라우저에는 광고 요청 없이 동의 바꾸기 안내가 보이고 동의를 광고로 바꾸면 새로 열지 않고 광고 보고 열기가 보인다
verifies: AC-ad-mode-global-redo-003; oracle: widget

- 전제: 1절 「패널 렌더」·「상태 기다리기」·「까닭 표지」·「고정 문구」·「이동」. `NOCONSENT_KO`·`NOCONSENT_EN`·`CHANGE_KO`·`CHANGE_EN`·`WATCH_KO`·`WATCH_EN` 이 칸 `unavailableNoConsent`·`changeConsent`·`watchButton` 과 같은지 먼저 본다. 테스트 안 독립 상수 `'ad_consent'` 가 `AD_CONSENT_COOKIE` 와 같은지 먼저 본다. 동의 배너가 열렸는지는 `window` 의 `analytics-consent-open` 이벤트를 세는 듣개로 본다(ADR-0061 2.3, ADR-0024).
- 동작: locale `ko`·`en` 마다 (가) 드라이버를 넘기지 않은(기본 `gptRewardedAdDriver`) `panel('02', { locale, consent: 'denied' })` 를 렌더하고 안내가 보이기를 기다린다. (나) 새 문서에서 `panel('02', { locale, consent: 'denied', driver: fakeRewardedAdDriver('closed_after_grant') })` 를 렌더하고 안내가 보이기를 기다린다. `R.02.consent_change` 를 누른다. 이어 `setAdConsent('granted')` 를 부르고 준비가 끝나기를 기다린다.
- 관측 결과: (가) GPT script 요소가 0개이고 `POST /api/ad-unlock/requests` 가 0건이다. (가)·(나) 안내 단계에서 `A.02.unavailable_message` 가 1개이고 글이 그 언어의 `NOCONSENT_*`, `REASON_ATTR` 값이 `no_consent` 이며 `R.02.consent_change` 가 1개(`button`, 글 `CHANGE_*`)이고 `A.02.retry_button`·`A.02.watch_button` 이 0개, `A.02.detail_body` 가 0개다. (나) 안내 단계까지 광고 요청 0건·요청 API 0건이다. `consent_change` 누름 뒤 `analytics-consent-open` 이 1번 난다. `setAdConsent('granted')` 뒤 `A.02.watch_button` 이 1개(글 `WATCH_*`)이고 `A.02.unavailable_message`·`R.02.consent_change` 가 0개다. 그때 광고 요청이 1건, 요청 API 가 1건이고 `pushSpy`·`refreshSpy` 가 0번이며 패널은 처음 렌더한 같은 DOM 노드다(다시 마운트되지 않았다).

### TC-ad-mode-global-redo-004 광고가 준비되면 같은 카드 안에 끝까지 보기 고지가 광고 보고 열기 버튼보다 먼저 보인다
verifies: AC-ad-mode-global-redo-004; oracle: widget

- 전제: 1절 「패널 렌더」·「상태 기다리기」·「고정 문구」. `END_KO`·`END_EN`·`WATCH_KO`·`WATCH_EN`·`PREPARING_KO`·`PREPARING_EN` 이 칸 `endNotice`·`watchButton`·`preparing` 과 같은지 먼저 본다. 구매 기록·광고 열기 기록이 없다(`fakeAdServer` 저장소가 비었다).
- 동작: screen `01`·`02` 와 locale `ko`·`en` 네 짝마다 드라이버를 막아 둔 대역(`prepare` 가 테스트가 풀 때까지 끝나지 않는 `fakeRewardedAdDriver('closed_after_grant')` 감싸개)으로 패널을 렌더해 적고, 준비를 풀어 끝나기를 기다린 뒤 적는다.
- 관측 결과: 준비 중에는 `R.<NN>.preparing_message` 가 1개(글 `PREPARING_*`, `role` 이 `status`)이고 `aria-busy="true"` 를 단 조상이 있으며 `A.<NN>.watch_button`·`R.<NN>.end_notice` 가 0개다. 준비 뒤 `R.<NN>.end_notice` 가 1개(글 그 언어 `END_*`)이고 `A.<NN>.watch_button` 이 1개(글 `WATCH_*`)다. 두 요소가 같은 카드(`01` 은 `A.01.reward_card`, `02` 는 `A.02.reward_block`) 안에 있고 `end_notice.compareDocumentPosition(watch_button) & Node.DOCUMENT_POSITION_FOLLOWING` 이 참이다(고지가 문서 순서에서 앞이다). 같은 카드의 `A.<NN>.reward_notice` 도 1개 그대로이고 `R.<NN>.preparing_message` 는 0개다.

### TC-ad-mode-global-redo-005 보상 전에 광고를 닫으면 열리지 않고 중간 이탈 안내와 다시 보기가 보이며 열기 기록과 서버 보상 건수가 그대로이고 확인 실패 안내와 섞이지 않는다
verifies: AC-ad-mode-global-redo-005; oracle: widget

- 전제: 1절 「패널 렌더」·「상태 기다리기」·「고정 문구」·「가짜 서버」·「이동」·「시간 앞당기기」. `EARLY_KO`·`REWATCH_KO`·`FAIL_CONFIRM_KO` 가 칸 `earlyClose`·`rewatch`·`failNotConfirmed` 와 같고 `AD_GRANT_CONFIRM_TIMEOUT_MS` 가 20000 인지 먼저 본다. `EARLY_KO` 와 `FAIL_CONFIRM_KO` 의 첫 낱말이 다른지 먼저 본다.
- 동작: (가) `panel('02', { locale: 'ko', driver: fakeRewardedAdDriver(['closed_early', 'closed_early']) })` 를 렌더해 준비가 끝나기를 기다린다. 누르기 전에 `fakeAdServer` 저장소의 `listUnlockRows()`·`listRewardCounts()` 와 `sessionStorage` 의 모든 키·값, `document.cookie` 를 적는다. `A.02.watch_button` 을 누르고 결과를 기다려 같은 것을 다시 적는다. SSV 콜백(저장소 `grant`)은 부르지 않는다. 그다음 `R.02.rewatch_button` 을 누르고 결과를 기다린다. (나) 새 렌더, 드라이버 `'closed_after_grant'`, 서버 확인 없음. 누르고 21000ms 를 앞당긴다.
- 관측 결과: (가) 닫힌 뒤 `R.02.early_close_message` 가 1개이고 글이 `EARLY_KO`, `role` 이 `alert` 이며 `R.02.rewatch_button` 이 1개(`button`, 글 `REWATCH_KO`)다. `A.02.fail_message`·`A.02.retry_button`·`A.02.watch_button`·`A.02.detail_body` 가 0개다. 누르기 전·뒤에 적은 열기 행·건수 행·`sessionStorage`(`FRESH_GRANT_KEY` 없음)·쿠키가 글자 하나까지 같고 `refreshSpy`·`pushSpy` 가 0번이다. 광고 요청은 누르기 전 1건, 다시 보기 뒤 2건이고 `shows` 가 2 다. 다시 보기 결과가 또 보상 전 닫힘이면 같은 중간 이탈 안내가 1개다. (나) 21000ms 뒤 `A.02.fail_message` 가 1개이고 글이 `FAIL_CONFIRM_KO` 이며 `R.02.early_close_message`·`R.02.rewatch_button` 이 0개다.

### TC-ad-mode-global-redo-006 대체 안내를 보인 페이지 보기마다 까닭과 함께 reward_ad_unavailable 을 한 번만 보내고 reward_offer_view 는 보내지 않는다
verifies: AC-ad-mode-global-redo-006; oracle: widget; observes: EVT-ad-mode-global-redo-04, EVT-ad-mode-global-redo-01

- 전제: 1절 「GA4 대역」(granted, `installGtagProbe`)·「화면에 들어옴」·「패널 렌더」·「상태 기다리기」. `ANALYTICS_EVENT_PARAMS.reward_ad_unavailable` 이 `['product', 'locale', 'reason']` 이고 `ANALYTICS_EVENT_PARAM_VALUES` 의 `reward_ad_unavailable` `reason` 값이 `no_fill`·`unsupported`·`no_consent` 셋인지 먼저 본다. 거짓 통과를 막으려고 granted 문맥에서 `trackEvent('reward_ad_unavailable', { product: 'luck-deep', locale: 'ko', reason: 'no_consent' })` 를 한 번 불러 1건이 잡히는지 본 뒤 대역을 다시 놓는다. 개인정보 대조 글 `LEAKS = [결과 ID, ...PII, 토큰, 요청 ID]`. 페이지 보기 하나는 새 문서에 패널 하나를 렌더한 것이다.
- 동작: locale `ko`·`en` 마다 screen `02`(luck-deep)로 세 페이지 보기를 연다: (가) `fakeRewardedAdDriver(['no_fill', 'no_fill', 'no_fill'])`, (나) `fakeRewardedAdDriver('unsupported')`, (다) `consent: 'denied'`. 안내가 보이면 패널 안 모든 요소에 `reveal(el, 0.6)` 을 보낸다. (가) 에서는 `A.02.retry_button` 을 두 번 눌러 매번 끝나기를 기다린다. (라) screen `01`(match-deep, en) 페이지 보기 하나를 `fakeRewardedAdDriver('no_fill')` 로 연다. (마) 양성 대조: screen `02`(luck-deep, en), `fakeRewardedAdDriver(['no_fill', 'closed_after_grant'])` 로 열고 다시 시도를 한 번 누른 뒤 준비가 끝나면 `A.02.watch_button` 의 부모 묶음에 `reveal(…, 0.4)`, `reveal(…, 0.6)` 을 두 번 보낸다.
- 관측 결과: (가)·(나)·(다) 페이지 보기마다 `reward_ad_unavailable` 이 정확히 1건이고 매개변수가 `{ product: 'luck-deep', locale, reason }` 이며 `reason` 이 차례로 `no_fill`·`unsupported`·`no_consent` 다. (가) 는 다시 시도 두 번 뒤(광고 요청 3건)에도 그 페이지 보기의 `reward_ad_unavailable` 이 1건 그대로다. 세 페이지 보기 모두 `reward_offer_view`·`reward_ad_start` 가 0건이다. (라) `reward_ad_unavailable` 1건 `{ product: 'match-deep', locale: 'en', reason: 'no_fill' }`, `reward_offer_view` 0건이다. (마) `reward_ad_unavailable` 1건(`reason: 'no_fill'`)이고, 0.4 에서 `reward_offer_view` 0건, 첫 0.6 에서 1건 `{ product: 'luck-deep', surface: 'detail', locale: 'en' }`, 둘째 0.6 뒤에도 누적 1건이다. 모든 `reward_ad_unavailable` 의 사용자 정의 매개변수 키가 `product`·`locale`·`reason` 셋뿐이고 모든 이벤트 값에 `LEAKS` 글이 0번 나온다.

### TC-ad-mode-global-redo-007 중간에 닫은 광고는 reward_ad_start 만 보내고 reward_ad_granted 는 보내지 않으며 다시 보기로 끝까지 보고 확인되면 둘 다 한 번씩 더 나간다
verifies: AC-ad-mode-global-redo-007; oracle: widget; observes: EVT-ad-mode-global-redo-02, EVT-ad-mode-global-redo-03

- 전제: 1절 「GA4 대역」(granted)·「가짜 서버」·「이동」·「시간 앞당기기」·「패널 렌더」. `ANALYTICS_EVENT_PARAMS` 의 `reward_ad_start` 가 `['product', 'surface', 'locale']`, `reward_ad_granted` 가 `['product', 'locale']` 인지 먼저 본다. 「서버가 확인한다」 는 앞 에픽 정의대로 테스트가 `fakeAdServer` 저장소의 `grant` 를 그 요청 ID 로 부르는 것이다(서명 확인은 TC-ad-open-global-003 이 본다).
- 동작: locale `en`, 궁합 결과 `M`(match-deep)으로 `panel('02', { product: 'match-deep', locale: 'en', driver: fakeRewardedAdDriver(['closed_early', 'closed_after_grant']) })` 를 렌더해 준비가 끝나기를 기다린다. (1) `A.02.watch_button` 을 누르고 `R.02.early_close_message` 가 보이기를 기다린다. (2) `R.02.rewatch_button` 을 누르고 확인 중 표시가 보이면 둘째 광고 요청의 `customData` 로 저장소 `grant` 를 부른 뒤 1000ms 앞당겨 `refreshSpy` 가 불리기를 기다린다. (3) 같은 문서(같은 `sessionStorage`)에서 패널을 지우고 `AdOpenedDetail`(match-deep, `M`, en)을 렌더한다.
- 관측 결과: (1) 뒤 `reward_ad_start` 가 1건 `{ product: 'match-deep', surface: 'detail', locale: 'en' }` 이고 `reward_ad_granted` 가 0건이며 `sessionStorage` 에 `FRESH_GRANT_KEY` 값이 없다. (2) 뒤 `reward_ad_start` 가 누적 2건(둘째도 같은 매개변수)이고 이 단계까지 `reward_ad_granted` 는 0건, `FRESH_GRANT_KEY` 값이 생긴다. (3) 뒤 `reward_ad_granted` 가 1건 `{ product: 'match-deep', locale: 'en' }` 이다. 첫 광고 요청 ID 로는 열기 행이 생기지 않았고 저장소 건수 합이 1 이다.

### TC-ad-mode-global-redo-008 결제 모드에서는 세 문맥과 중간 닫힘을 흉내 내도 이 에픽 요소와 광고 스크립트가 0이고 결제 화면이 흉내 없는 렌더와 같다
verifies: AC-ad-mode-global-redo-008; oracle: integration; baseline: green

- 전제: 이 시험 파일은 이 에픽의 새 모듈(`ad-consent`·`ad-consent-client`, 새 메시지 칸, `uxKeyRedo`)을 import 하지 않는다. 앞 에픽 도우미 ADR-0012 `resultPageElement`·`matchPageElement`, ADR-0029 `checkoutPageElement`, 결과 시드, ADR-0037 `fakeRewardedAdDriver` 만 쓴다. 모드 문맥 둘: (ㄱ) `process.env.MONETIZATION_MODE`·`AD_REWARDED_UNIT_PATH` 를 지운 문맥, (ㄴ) `MONETIZATION_MODE='pay'`. 끝에서 환경 값을 되돌린다. 흉내 넷: (0) 흉내 없음(기준), (1) no_fill: `vi.mock` 의 `importOriginal` 로 `components/ad-unlock/rewarded-ad` 의 `gptRewardedAdDriver` 를 `fakeRewardedAdDriver('no_fill')` 로 바꾼다, (2) unsupported: 같은 자리를 `fakeRewardedAdDriver('unsupported')`, (3) 광고 동의 거절: 페이지 요소에 넘기는 요청 쿠키에 `ad_consent=denied` 를 넣는다(쿠키 이름은 테스트 안 독립 문자열), (4) 중간 닫힘: 같은 자리를 `fakeRewardedAdDriver('closed_early')`. 화면: ko·en 의 개인 결과·궁합 결과 화면과 두 결제 화면(luck-deep·match-deep). ko 는 접속 나라 `KR`, en 은 `US`·해외 판매 꺼짐(앞 에픽 시험이 넣는 방식 그대로).
- 동작: 화면마다 두 모드 문맥 × 다섯 흉내로 같은 결과 ID 를 렌더해 HTML 을 얻는다. 흉내 (1)·(2)·(4) 에서는 렌더 뒤 대역 드라이버의 `calls`·`shows` 를 적는다.
- 관측 결과: 화면마다 열 HTML 이 글자 하나까지 같다(흉내 (0) 이 배포 전 기준 화면이다). 모든 HTML 에 이 에픽 Key 가 0개이고 `A.*` Key(광고 열기 카드·묶음)도 0개이며 `GPT_SRC`·`AD_HOST_RE` 일치가 0개다. `끝까지 봐야 열려요`·`It only unlocks if you watch to the end`·`동의 바꾸기`·`Change consent`·`다시 보기`·`Watch again`·`광고 보고 열기`·`Watch an ad to unlock` 이 0번 나온다. 대역 드라이버의 `calls` 가 0건, `shows` 가 0 이다. 거짓 통과 막기로 ko 개인 결과·궁합 결과 화면에 결제 안내 카드 Key 가 1개이고 그 카드에 `PRICE_RE` 일치가 1개 이상이며, ko 두 결제 화면에 결제 버튼 Key 가 1개이고 `bodyText` 에 `청약철회` 가 1번 이상, en 두 결제 화면에 판매 불가 안내 표지가 1개이고 결제 버튼 Key 가 0개다.

S4a 메모(TC-008): 페이지 요소에 쿠키 인자가 없다(context/TASK-0a.md 6절 확인 요청 5). 흉내 (3) 은 HTML 비교만 남긴다.

## 4. 테스트 계획 4절 실행 환경 (사본, blob 6a0b9da2)

- 테스트 루트: widget TC(001~007)는 `test/acceptance/ad-mode-global-redo/`, integration TC(008)는 `integration_test/acceptance/ad-mode-global-redo/` 에 둔다. 경로에 `acceptance` 가 들어 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 돌고 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다. 골든 파일은 없다.
- TC-ad-mode-global-redo-008 은 따로 한 파일이고 이 에픽 새 모듈을 import 하지 않는다. 그래야 작성 시점(구현 전)에 green 이고 그 뒤 구현 task 가 결제 모드를 바꾸면 red 가 된다. 새 타입 칸(`AdUnlockScreenInput.adConsent` 등)을 쓰지 않는다.
- 실행기: vitest. widget 파일 머리에 `// @vitest-environment jsdom`, integration 파일 머리에 `// @vitest-environment node` 를 둔다. widget TC 는 `createMemoryAdUnlockStore()` 를 쓰고 `sqliteD1()` 을 jsdom 환경에 들이지 않는다. SSV 서명(WebCrypto)은 쓰지 않는다(서버 확인은 저장소 `grant` 로 흉내 낸다).
- 광고 동의 쿠키: widget TC 는 테스트마다 `resetAdConsentForTest()` 와 `ad_consent` 쿠키 지우기로 끝낸다. jsdom 문서가 파일 안 테스트끼리 쿠키를 나누므로 이 정리를 빼먹으면 다음 TC 가 거절 문맥에서 돈다.
- 시간대·환경 값·외부 호출: epics/ad-open-global/test-plan.md 4절과 같다. `MONETIZATION_MODE`·`AD_REWARDED_UNIT_PATH`·`GA4_MEASUREMENT_ID` 를 CI job 환경에 넣지 않고 모드는 `adModeEnv` 로 넘긴다(TC-008 만 `process.env` 를 시험 안에서 바꾸고 되돌린다). 측정 아이디는 `'G-TEST1234'` 를 넘긴다. jsdom 은 script 자원을 받지 않으므로 실제 `gptRewardedAdDriver` 는 script 요소를 다는 데까지만 돌고 테스트가 `error` 이벤트로 끝낸다.

## 5. 회귀 보존 — 앞 에픽 인수 시험 고침 (테스트 계획 5절 사본 + S4a 더함)

테스트 계획 5절 원문(blob 6a0b9da2):

- TC-ad-open-global-002 (2)·(3): 「누르기 전 GPT script 0개·요청 0건·`calls.length` 0, 누른 뒤 1」 → 「마운트 뒤 준비가 끝나면 GPT script 1개·`POST /api/ad-unlock/requests` 1건·`calls.length` 1, 누른 뒤 `calls.length` 가 늘지 않고 `shows` 가 1」. (1) 의 SSR 단언(제안·보상 고지·결제 요소 없음)은 그대로다. `01.watch_button` 은 준비가 끝난 뒤에만 있다.
- TC-ad-open-global-004 (라): 보상 전 닫힘의 `02.fail_message`(`FAIL_EARLY_KO`, 칸 `failNotFinished`) → `R.02.early_close_message`(`EARLY_KO`, `role=alert`)·`R.02.rewatch_button`. 머리 단언에서 `failNotFinished` 대조를 뺀다(칸이 없어진다). (가)~(다) 는 누르기 전에 준비가 끝나기를 기다리는 줄만 더하고 단언은 그대로다.
- TC-ad-open-global-007 (2): 「`watch_button` 을 눌러 결과를 기다린 뒤 빈 재고 안내」 → 「마운트 뒤 준비가 끝나면 빈 재고 안내, `watch_button` 없음」. 다시 시도 전 `calls.length` 1, 뒤 2 는 그대로다. (2) (나) unsupported 문맥과 (3) 스크립트 막음 문맥의 글은 `NOFILL_KO` → 스크립트 불가 문구(`unavailableUnsupported`)로 바뀐다. 다시 시도 뒤 `POST /api/ad-unlock/requests` 1건 증가는 그대로다(새 요청 ID 로 다시 준비).
- TC-ad-open-global-009 (1)·(4): (1) `reveal` 대상이 카드 전체가 아니라 준비 뒤 `ready` 묶음(끝까지 보기 고지와 광고 버튼을 담은 요소)이다(ADR-0061 2.5). (4) no_fill 문맥은 마운트 뒤 대체 안내라 `reward_offer_view`·첫 `reward_ad_start` 가 0건이고 `reward_ad_unavailable` 1건이다. 빈 재고 「다시 시도」 는 `reward_ad_start` 를 보내지 않는다.
- 위 넷 밖의 앞 에픽 인수 시험 파일이라도 패널을 렌더하고 마운트 직후 `watch_button` 을 찾거나 누르는 단계가 있으면 준비가 끝나기를 기다리는 줄만 더한다. 단언은 바꾸지 않는다. 바꾼 파일과 까닭은 그 task 의 PR 에 적는다.
- 고치지 않는 것: TC-ad-open-global-001·003·005·006·008·010(SSR·서버 판정). 앞 에픽 결제 화면·결과 화면 인수 시험.

S4a 더함(기본 갈래, TASK-0d N절):

- TC-ad-open-global-005 (`integration_test/acceptance/ad-open-global/task3-screens.test.ts` 414행 `expect(result.watch01 ...).toBe(1)`)·TC-ad-open-global-006 (같은 파일 473행 `expect(offer.watch02Text ...).toBe(WATCH_EN)`): 광고 모드 SSR 첫 렌더는 `preparing` 이라 TASK-1 뒤 `watch_button` 이 없다. 「SSR 에 `ux.ad_mode_global_redo.<NN>.preparing_message` 1개, `ux.ad_open_global.<NN>.watch_button` 0개」 로 고치고 나머지 단언은 그대로 둔다. 이 파일은 새 모듈을 import 하지 않아도 Key 문자열 상수로 볼 수 있다.

Source 에서 고칠 자리(2026-12-02 S4a 확인):

| 파일 | TC | 자리 |
|---|---|---|
| test/acceptance/ad-open-global/task3-offer.test.tsx | TC-ad-open-global-002 | 199~203행 누르기 전 0건 단언 |
| test/acceptance/ad-open-global/task2-panel.test.tsx | TC-ad-open-global-004·007 | 87행 `failNotFinished`, `driver.calls` |
| test/acceptance/ad-open-global/task2-events.test.tsx | TC-ad-open-global-009 | 50~53행 `vi.mock` 의 `gptRewardedAdDriver: { show }` |
| test/acceptance/ad-open-global/env.test.tsx | (환경 시험) | 70~75행 `driver.show(...)`·`driver.calls` |
| integration_test/acceptance/ad-open-global/task3-screens.test.ts | TC-ad-open-global-005·006 | 414행·473행 |

## 6. ADR-0061 7절 CI 체크 중 이 task 몫 (사본, blob f895378c)

- CIC-0002 인수 테스트(job `.github/workflows/ci.yml#cic-0002-acceptance`): 비필수. TASK-0b(이 저장소의 TASK-0d) PR 과 그 뒤 구현 task PR 동안 red 가 정상이다. 명령 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`.
- 이 에픽에서 덮는 것: 자동 TC 는 경로에 `test/acceptance` 나 `integration_test/acceptance` 가 드는 곳에 둔다. 광고는 `fakeRewardedAdDriver`, 광고 동의는 `seedAdConsentForTest`·`setAdConsent`, GA4 는 ADR-0024 `installGtagProbe`, 화면 진입은 `IntersectionObserver` 대역으로 본다.
- 전제: 시험은 네트워크·운영 GA4·Google 광고 서버를 쓰지 않는다. 시크릿은 쓰지 않는다.
