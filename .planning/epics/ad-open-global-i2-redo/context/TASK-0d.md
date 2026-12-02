# context TASK-0d — ad-open-global-i2-redo

워커가 읽는 정본 사본이다. 테스트 계획의 1·2·4·5절을 그대로 옮겼다. TASK-1·TASK-2 도 자기 `tested-by` TC 원문을 이 파일에서 읽는다. 시그니처·Source 자리·고정 문구·Key 는 `context/TASK-0a.md` 2~6절이다.

## 1. 원본

| 원본(Product) | git_blob |
|---|---|
| epics/ad-open-global-i2-redo/test-plan.md | 1147c624a5e81624fd4a7c82b041169f0541d772 |
| decisions/adr/0062-ad-switch-consent-regions.md(7절) | 2e63e9fd4b1d41cbe58eae45bbf1b07bb9dbd03c |

테스트 계획은 인수 시험 작성 task 를 「TASK-0b」 라고 부른다. 이 에픽에서는 그 일을 TASK-0d 가 맡는다(INDEX N절). 아래 사본의 「TASK-0b」 는 TASK-0d 로 읽는다.

## 2. 테스트 계획 머리말과 1절 (사본)

TC 항목은 `### <TC ID> 제목` 줄로 시작하고 제목줄 바로 다음 줄(빈 줄 없이)에 링크 줄을 둔다.
코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-ad-open-global-i2-redo-006 광고 단위가 다른 서명 콜백은 열지 않는다', ...)`. 테스트 태그에는 두지 않는다.
oracle 이 device_manual 인 TC 는 테스트 이름 대신 사람이 남기는 서명(SGN)이 앵커다. 이 계획에서는 운영 점검 TC 하나(TC-ad-open-global-i2-redo-010)이고 `phase: post_deploy` 다.
지금 동작이 그대로인지 보는 새 TC 는 인수 테스트를 쓰자마자 green 이다. 그런 TC 에만 링크 줄 끝에 `; baseline: green` 을 붙인다(이 계획에서는 TC-ad-open-global-i2-redo-009 하나).

### 1절 범위와 전략

AC 여덟을 TC 열로 덮는다. 한 AC 가 서로 다른 구현 task(배너와 광고 패널, 서버 페이지와 브라우저 배너)에 걸치는 둘(AC-001·006)만 TC 를 둘로 나눴다. TC 하나가 구현 task 하나로 green 이 되게 하려는 것이다.

| AC | TC | oracle |
|---|---|---|
| AC-ad-open-global-i2-redo-001 | TC-001(배너), TC-002(광고 패널과 이벤트) | widget |
| AC-ad-open-global-i2-redo-002 | TC-003 | widget |
| AC-ad-open-global-i2-redo-003 | TC-004 | widget |
| AC-ad-open-global-i2-redo-004 | TC-005 | integration |
| AC-ad-open-global-i2-redo-005 | TC-006 | integration |
| AC-ad-open-global-i2-redo-006 | TC-007(서버 페이지), TC-008(배너·패널) | integration, widget |
| AC-ad-open-global-i2-redo-007 | TC-009 | integration, baseline green |
| AC-ad-open-global-i2-redo-008 | TC-010 | device_manual, post_deploy |

AC-001~007 은 시험 프로세스 안에서 관측한다. 「광고」 는 `fakeRewardedAdDriver`(이 에픽이 더한 `privacy` 배열 포함)와, 스크립트 요청 수를 볼 때만 실제 `gptRewardedAdDriver` 를 jsdom 에서 돌린 것이다. 「규제 지역 동의 메시지 응답」 은 `installFakeTcfApi` 다. 「접속 나라·주」 는 `AdUnlockScreenInput.region`, 「GPC」 는 `AdUnlockScreenInput.gpc` 와 `navigator.globalPrivacyControl` 대역, 「서버 시각」 은 `AdUnlockScreenInput.nowMs` 다. 「SSV 콜백」 은 `createTestSsvSigner` 의 시험 키로 만든 쿼리를 `handleSsvCallback` 에 넘긴 것이다. 실제 Ad Manager 광고 한 편과 실제 SSV 콜백은 운영 배포 뒤에만 볼 수 있어 AC-008 하나만 device_manual(`phase: post_deploy`)이다.

| oracle | 이 계획에서의 뜻 | 쓰는 심볼 |
|---|---|---|
| widget | jsdom 에서 `@testing-library/react` 로 동의 배너·광고 패널을 렌더하고 누르고(`@testing-library/user-event`) 쿠키·광고 드라이버·`fetch`·`IntersectionObserver`·`sessionStorage`·스크립트 요소·GA4 기록을 본다 | `ConsentProvider`·`ConsentBanner`, `getAdConsent`·`setAdConsent`·`subscribeAdConsent`·`seedAdConsentForTest`·`resetAdConsentForTest`·`AD_CONSENT_COOKIE`, `resolveAdRegion`·`adPrivacySettings`·`childTreatmentFor`·`ageOnKstDay`, `CONSENT_MESSAGE_SCRIPT_SELECTOR`·`TCF_DECISION_TIMEOUT_MS`·`installFakeTcfApi`·`resetConsentMessageForTest`, `RewardUnlockPanel`·`AdOpenedDetail`·`adUnlockScreenElement`·`AdUnlockScreenInput`, `fakeRewardedAdDriver`(`calls`·`shows`·`privacy`)·`gptRewardedAdDriver`·`GPT_SCRIPT_SRC`, `monetizationConfig`·`adModeEnv`·`networkCodeFromUnitPath`, `createMemoryAdUnlockStore`, ADR-0024 `installGtagProbe`·`resetAnalyticsForTest`·`ANALYTICS_EVENT_PARAMS` |
| integration | Node 환경 시험 프로세스 안에서 처리기·저장소·순수 함수·페이지 요소를 부르고 반환값·저장소 행·렌더 HTML 을 본다. HTML 은 `renderToStaticMarkup` 문자열을 jsdom `JSDOM` 으로 읽어 `[data-ux-key="..."]` 로 찾는다 | `handleSsvCallback`·`handleAdRequest`·`AdUnlockStore.countAdUnitMismatch`·`readAdUnitMismatchCount`·`AD_UNIT_MISMATCH_COUNT_COLUMNS`·`seedAdUnitMismatchForTest`, `createD1AdUnlockStore`·`createFileAdUnlockStore`, `createTestSsvSigner`·`TEST_SSV_AD_UNIT`, `monetizationConfig`·`adModeEnv`·`isValidSsvAdUnit`, `adUnlockScreenElement`, `PrivacyAdSection`·`PRIVACY_AD_EDITION_DATE`, ADR-0001 `sqliteD1`·`loadReportSections`, ADR-0012 `resultPageElement`·`matchPageElement`, ADR-0029 `checkoutPageElement` |

공통 규칙:

- 앞 에픽 정의를 그대로 쓰는 것: epics/ad-open-global/test-plan.md 1절의 `server-only` 대역·「시각」(`T0`·`DAY0`·`DAY1`·`clockAt`)·「토큰」·「결과 시드」(`seedSubject`·`PII`)·「저장소 셋」(`STORES`)·「광고 열기 요청」(`adReq`)·「SSV 콜백」(`ssv`)·「가짜 서버」(`fakeAdServer`)·「드라이버 넣기」·「이동」(`pushSpy`·`refreshSpy`)·「글 접기」(`norm`)·「결제 요소 표지」(`PRICE_RE`·`PAY_TERMS`·`GPT_SRC`·`AD_HOST_RE`, 결제 버튼 Key·결제 안내 카드 Key·판매 불가 안내 표지)·「결제 요소를 세는 범위」(`bodyText`)·「상세 본문 표지」·「GA4 대역」·「화면에 들어옴」(`reveal`)·「시간 앞당기기」와 epics/ad-mode-global-redo/test-plan.md 1절의 「패널 렌더」(`panel`)·「상태 기다리기」·「까닭 표지」(`REASON_ATTR`)·「고정 문구」(`WATCH_*`·`NOCONSENT_*`). 이 문서는 그 이름을 다시 정의하지 않는다. 단 「패널 렌더」 의 광고 동의 기본값은 이 에픽에서 `null` 이 no_consent 가 되므로(ADR-0062 2.2) 이 문서의 TC 는 광고 동의를 늘 밝혀 넘긴다. (이 이름들은 Source 의 앞 에픽 인수 시험 `test/acceptance/ad-open-global/`·`test/acceptance/ad-mode-global-redo/`·`integration_test/acceptance/ad-open-global/` 와 그 공용 도우미에 이미 있다. 거기서 가져다 쓴다.)
- Key 표기: `I.<NN>.<element>` 는 `ux.ad_open_global_i2_redo.<NN>.<element>`(이 에픽 새 Key), `E.05.<element>` 는 `ux.epic_20261102.05.<element>`(이어받은 띠 Key), `A.<NN>.<element>` 는 `ux.ad_open_global.<NN>.<element>`(이어받은 광고 열기 Key)다. 테스트는 레지스트리 Key(`uxkey:` 를 뗀 값)를 테스트 안 상수 문자열로 두고 `[data-ux-key="..."]` 로 찾는다. 「이 에픽 Key 0개」 는 `[data-ux-key^="ux.ad_open_global_i2_redo."]` 가 0개라는 뜻이다.
- 머리 단언: 각 TC 가 쓰는 6절 상수와 도우미 성질은 그 TC 안에서 먼저 확인한다. 여러 TC 가 함께 쓰는 공통 머리에서 다른 task 가 채울 값을 견주지 않는다.
- 모드 문맥: 광고 모드는 `adModeEnv('ad')`(ADR-0062 6절: `AD_SSV_AD_UNIT = TEST_SSV_AD_UNIT` 를 함께 넣는다), 켜기 준비가 빈 문맥은 `adModeEnv('ad-no-unit')`·`adModeEnv('ad-no-ssv')`, 결제 모드 기준은 `adModeEnv('pay')` 다. 환경 값은 CI job 에 넣지 않고 이 함수로만 넘긴다.
- 지역 문맥(테스트 안 독립 상수): `GEO_KR = { country: 'KR', subdivision: null }`, `GEO_US_NY = { country: 'US', subdivision: 'NY' }`, `GEO_US_CA = { country: 'US', subdivision: 'CA' }`, `GEO_CA_QC = { country: 'CA', subdivision: 'QC' }`, `GEO_US_UNKNOWN = { country: 'US', subdivision: null }`, `GEO_DE = { country: 'DE', subdivision: null }`, `GEO_GB = { country: 'GB', subdivision: null }`, `GEO_CH = { country: 'CH', subdivision: null }`. 「규제 지역 밖」 은 KR·US_NY 다.
- 배너 렌더(widget): `consentRoot({ env, geo, adConsent, analyticsConsent, locale })` 는 `seedAdConsentForTest(adConsent)` 와 epic-20261102 테스트 계획 「동의 문맥」 의 분석 동의 시드 뒤 `ConsentProvider`(`initialAdConsent: adConsent`, `adRegion: resolveAdRegion(geo)`, `adReady: monetizationConfig(env).mode === 'ad'`) 안에 `ConsentBanner` 를 렌더한 것이다. `showAdRow` 는 ADR-0062 2.2 의 규칙(광고 설정이고 지역이 `regulated` 가 아님)대로 `adReady && region !== 'regulated'` 를 넘긴다. 루트 레이아웃이 이 값을 만드는 함수를 TASK-0a 가 내놓으면 그 함수로 바꾼다(N절 확인 요청 1). 끝에서 `resetAdConsentForTest()` 와 `ad_consent`·`analytics_consent` 쿠키를 지운다.
- 화면 렌더(widget): 광고 패널을 감싸개째 볼 때는 `adUnlockScreenElement({ ..., env, region, gpc, nowMs, adConsent })` 를 렌더하고 드라이버 자리(`gptRewardedAdDriver`)를 앞 에픽 「드라이버 넣기」 꼴로 그 TC 의 대역으로 바꾼다. `region`·`gpc`·`nowMs` 를 비우면 진입점 기본값(`other`, GPC 거짓, 아동 거짓)이다(ADR-0062 6절 시험 영향). `nowMs` 는 `Date.parse(T0)`(KST 2026-12-01 12:00)다.
- 광고 요청 수: 「GPT 스크립트 요청 N건」 은 `document.querySelectorAll('script[src="' + GPT_SRC + '"]').length` 이고 테스트 안 독립 상수 `GPT_SRC` 가 `GPT_SCRIPT_SRC` 와 같은지 그 TC 안에서 먼저 본다. 「동의 메시지 스크립트 요청 N건」 은 `document.querySelectorAll(CONSENT_MESSAGE_SCRIPT_SELECTOR).length` 이고 그 요소의 `src` 가 테스트 안 독립 접두 `'https://fundingchoicesmessages.google.com/i/'` 로 시작하는지 함께 본다. 대역 드라이버를 쓰는 단계의 「광고 요청 N건」 은 `calls.length`, 그때 건 개인정보 설정은 `privacy[N-1]` 이다.
- 개인정보 설정 표기: 「비맞춤형 참」 은 `privacy[i].nonPersonalizedAds === true`, 「데이터 처리 제한 참」 은 `privacy[i].restrictDataProcessing === true`, 「아동 처리 신호 1」 은 `privacy[i].tagForAgeTreatment === 1`, 「아동 처리 신호 설정 안 됨」 은 `'tagForAgeTreatment' in privacy[i]` 가 거짓이라는 뜻이다.
- 동의 메시지 대역: 규제 지역 TC 는 렌더 전에 `installFakeTcfApi(...)` 를 놓고 끝에서 그 돌려받은 정리 함수와 `resetConsentMessageForTest()` 를 부른다. jsdom 은 script 자원을 받지 않으므로 실제 메시지 스크립트는 요소를 다는 데까지만 돈다.
- 고정 문구: 정본은 UX-ad-open-global-i2-redo-01·02·03 3절 표다(`context/TASK-0a.md` 4절). 그 TC 가 쓰는 문구를 테스트 안 상수로 두고 화면 글을 `norm` 으로 견준다. 구현 상수와의 대조는 TASK-0a 가 문구 칸 이름을 N절에 적으면 그 TC 머리에서 본다(N절 확인 요청 2).

## 3. 테스트 케이스 (2절 사본)

### TC-ad-open-global-i2-redo-001 규제 지역 밖 광고 모드의 동의 배너에 분석 줄과 따로 광고 항목이 보이고 광고 허용·허용 안 함이 광고 동의 쿠키에 따로 저장된다
verifies: AC-ad-open-global-i2-redo-001; oracle: widget

- 전제: 1절 「배너 렌더」·「지역 문맥」·「모드 문맥」·「고정 문구」. 테스트 안 독립 상수 `'ad_consent'` 가 `AD_CONSENT_COOKIE` 와 같은지 먼저 본다. 문구 상수(UX-01 3절): `AD_NOTE_KO = '광고 쿠키는 광고를 보고 상세 풀이를 열 때 써요.'`, `AD_ALLOW_KO = '광고 쿠키 허용'`, `DENY_KO = '허용 안 함'`, `ANALYTICS_NOTE_KO = '분석 쿠키는 많이 쓰는 기능을 세는 데 써요.'`, `AD_NOTE_EN = 'Ad cookies let an ad unlock a detailed reading.'`, `AD_ALLOW_EN = 'Allow ad cookies'`, `DENY_EN = "Don't allow"`.
- 동작: (가) `consentRoot({ env: adModeEnv('ad'), geo: GEO_KR, adConsent: null, analyticsConsent: null, locale: 'ko' })` 와 `{ geo: GEO_US_NY, locale: 'en' }` 판을 각각 렌더해 적는다. (나) ko 판에서 `I.01.ad_deny` 를 누르고 적는다. 이어 `E.05.accept_button` 을 누르고 적는다. (다) 새 문서에서 같은 ko 판을 렌더해 `I.01.ad_allow` 를 누르고 적는다. (라) 새 문서에서 `adConsent: null, analyticsConsent: 'granted'` 판(partial)을, 또 새 문서에서 `adConsent: 'denied', analyticsConsent: 'granted'` 판을 렌더한다.
- 관측 결과: (가) 두 판 모두 `E.05.banner` 가 1개이고 그 안에 `I.01.ad_item` 이 1개, `I.01.ad_note`·`I.01.ad_allow`·`I.01.ad_deny` 가 1개씩이며 `E.05.accept_button`·`E.05.reject_button` 이 `I.01.ad_item` 밖에 1개씩 있다. ko 글은 `AD_NOTE_KO`·`AD_ALLOW_KO`·`DENY_KO`, en 글은 `AD_NOTE_EN`·`AD_ALLOW_EN`·`DENY_EN` 이고 ko `I.01.analytics_note` 글이 `ANALYTICS_NOTE_KO` 다. `E.05.accept_button` 은 `data-sdlc-consent="accept"` 를 달고 `I.01.ad_allow` 는 `data-sdlc-ad-consent="accept"`, `I.01.ad_deny` 는 `data-sdlc-ad-consent="reject"` 를 단다. 네 버튼 모두 `aria-pressed` 가 `"true"` 가 아니다. (나) `ad_deny` 뒤 `getAdConsent()` 가 `'denied'`, `document.cookie` 에 `ad_consent=denied` 가 있고 분석 동의는 바뀌지 않았다. `I.01.ad_deny` 의 `aria-pressed` 가 `"true"` 이고 `E.05.banner` 는 1개 그대로다. `accept_button` 뒤 `E.05.banner` 가 0개다. (다) `getAdConsent()` 가 `'granted'` 이고 쿠키에 `ad_consent=granted` 가 있다. (라) partial 판은 `E.05.banner` 1개, `E.05.accept_button` 의 `aria-pressed` 가 `"true"`, `I.01.ad_item` 1개다. 둘 다 고른 판은 첫 렌더부터 `E.05.banner` 가 0개다.

### TC-ad-open-global-i2-redo-002 규제 지역 밖에서 광고 항목을 거절했거나 고르지 않은 브라우저는 GPT 요청 없이 no_consent 로 세고 동의한 브라우저는 광고 보고 열기로 이어진다
verifies: AC-ad-open-global-i2-redo-001; oracle: widget; observes: EVT-ad-open-global-i2-redo-04, EVT-ad-open-global-i2-redo-01, EVT-ad-open-global-i2-redo-02, EVT-ad-open-global-i2-redo-03

- 전제: 1절 「화면 렌더」·「광고 요청 수」·「고정 문구」와 앞 에픽 「GA4 대역」(granted, `installGtagProbe`)·「화면에 들어옴」·「가짜 서버」·「이동」·「시간 앞당기기」·「까닭 표지」. `ANALYTICS_EVENT_PARAMS` 의 `reward_ad_unavailable` 이 `['product', 'locale', 'reason']`, `reward_offer_view`·`reward_ad_start` 가 `['product', 'surface', 'locale']`, `reward_ad_granted` 가 `['product', 'locale']` 인지 먼저 본다. 개인정보 대조 글 `LEAKS = [결과 ID, ...PII, 'regulated', 'rdp', 'KR', 'US']`. 페이지 보기 하나는 새 문서에 감싸개 하나를 렌더한 것이다. 결과는 `seedSubject` 로 만든 성인 개인 결과 `R`(luck-deep, ko·en)과 성인 궁합 결과 `M`(match-deep, en)이다.
- 동작: locale `ko`(`GEO_KR`)·`en`(`GEO_US_NY`) 마다 상세 풀이 열기 화면(`02`)을 `adModeEnv('ad')` 로 세 페이지 보기 연다. (가) `adConsent: 'denied'`, 드라이버는 실제 `gptRewardedAdDriver`. (나) `adConsent: null`, 드라이버는 실제 `gptRewardedAdDriver`. (다) `adConsent: null`, 드라이버 `fakeRewardedAdDriver('closed_after_grant')`. 안내가 보이면 패널 안 모든 요소에 `reveal(el, 0.6)` 을 보낸다. (다) 에서는 이어 `setAdConsent('granted')` 를 부르고 준비가 끝나기를 기다린다. (라) en 궁합 `M` 으로 `adConsent: 'granted'`, 드라이버 `fakeRewardedAdDriver('closed_after_grant')` 판을 연다. 준비가 끝나면 `A.02.watch_button` 의 부모 묶음에 `reveal(…, 0.6)` 을 보내고 `A.02.watch_button` 을 누른다. 확인 중 표시가 보이면 그 광고 요청의 `customData` 로 저장소 `grant` 를 부르고 1000ms 앞당겨 `refreshSpy` 가 불리기를 기다린 뒤, 같은 문서에서 `AdOpenedDetail`(match-deep, `M`, en)을 렌더한다.
- 관측 결과: (가)·(나) 모두 GPT 스크립트 요청 0건, `A.02.watch_button` 0개, `A.02.unavailable_message` 1개이고 `REASON_ATTR` 값이 `no_consent`, 글이 그 언어의 `NOCONSENT_*` 다. 그 페이지 보기의 `reward_ad_unavailable` 이 정확히 1건이고 매개변수가 `{ product: 'luck-deep', locale, reason: 'no_consent' }` 이며 `reward_offer_view`·`reward_ad_start` 는 0건이다. (다) `setAdConsent('granted')` 전까지 광고 요청 0건이고, 뒤에 광고 요청 1건·`A.02.watch_button` 1개(글 `WATCH_*`)·`A.02.unavailable_message` 0개이며 `pushSpy`·`refreshSpy` 가 0번이다. (라) 광고 요청 1건, `reward_offer_view` 1건 `{ product: 'match-deep', surface: 'detail', locale: 'en' }`, 누른 뒤 `reward_ad_start` 1건(같은 매개변수), `AdOpenedDetail` 렌더 뒤 `reward_ad_granted` 1건 `{ product: 'match-deep', locale: 'en' }` 이고 `reward_ad_unavailable` 은 0건이다. 모든 이벤트의 사용자 정의 매개변수 키가 `ANALYTICS_EVENT_PARAMS` 의 그 이벤트 목록뿐이고 모든 이벤트 값에 `LEAKS` 글이 0번 나온다.

### TC-ad-open-global-i2-redo-003 규제 지역은 배너 광고 항목 없이 동의 메시지 스크립트를 한 번 부르고 동의가 없으면 비맞춤형으로, 맞춤형 끔 지역과 GPC 는 데이터 처리 제한으로 광고를 요청한다
verifies: AC-ad-open-global-i2-redo-002; oracle: widget; observes: EVT-ad-open-global-i2-redo-04

- 전제: 1절 「배너 렌더」·「화면 렌더」·「지역 문맥」·「광고 요청 수」·「개인정보 설정 표기」·「동의 메시지 대역」과 앞 에픽 「GA4 대역」(granted)·「시간 앞당기기」. `TCF_DECISION_TIMEOUT_MS` 가 5000 이고 `networkCodeFromUnitPath(adModeEnv('ad').AD_REWARDED_UNIT_PATH)` 가 그 경로의 첫 조각(앞 `/` 를 뗀 숫자열)인지 먼저 본다. 순수 함수 대조: `resolveAdRegion` 이 `GEO_DE`·`GEO_GB`·`GEO_CH` 에 `regulated`, `GEO_US_CA`·`GEO_CA_QC`·`GEO_US_UNKNOWN` 에 `rdp`, `GEO_KR`·`GEO_US_NY`·`{ country: null, subdivision: null }` 에 `other` 를 내는지 먼저 본다. 결과는 성인 개인 결과 `R`(luck-deep, en·ko).
- 동작: 모두 `adModeEnv('ad')`, 상세 풀이 열기 화면(`02`), 드라이버 `fakeRewardedAdDriver('closed_after_grant')`. (가) `GEO_DE`·`GEO_GB`·`GEO_CH` en 마다 새 문서에서 `installFakeTcfApi({ personalized: false })` 를 놓고 `consentRoot({ geo, adConsent: null, analyticsConsent: null, locale: 'en' })` 와 감싸개(`region: geo`, `adConsent: null`)를 함께 렌더한다. 준비가 끝나면 `A.02.watch_button` 을 누른다. (나) `GEO_DE` 에서 같은 판을 감싸개 둘(같은 문서에 패널 둘)로 렌더한다. (다) `GEO_DE` 에서 `installFakeTcfApi({ personalized: true })` 판과 `installFakeTcfApi({ silent: true })` 판을 연다. silent 판은 `TCF_DECISION_TIMEOUT_MS` + 1 ms 를 앞당긴다. (라) 규제 지역 밖은 `adConsent: 'granted'` 로 연다: `GEO_US_CA`(en), `GEO_CA_QC`(en), `GEO_KR` + `gpc: true`(ko), `GEO_KR` + `gpc: false` 이면서 렌더 전 `navigator.globalPrivacyControl` 을 `true` 로 둔 판(ko), `GEO_KR` + `gpc: false`·`navigator.globalPrivacyControl` 없음(ko). 각 판에서 준비가 끝나면 `A.02.watch_button` 을 누른다. 끝에서 `navigator` 대역을 되돌린다.
- 관측 결과: (가) 세 나라 모두 `I.01.ad_item` 이 0개이고 `E.05.accept_button` 은 1개이며 동의 메시지 스크립트 요청이 1건이다. 광고 요청 1건이고 `privacy[0]` 이 비맞춤형 참이다. `A.02.watch_button` 이 1개였고 `reward_ad_unavailable` 이 0건(`no_consent` 아님)이다. (나) 패널이 둘이어도 동의 메시지 스크립트 요청이 1건이다. (다) personalized 판의 `privacy[0]` 은 비맞춤형 거짓, silent 판은 앞당긴 뒤 광고 요청 1건이고 비맞춤형 참이다. (라) `GEO_US_CA`·`GEO_CA_QC`·`gpc: true`·`navigator.globalPrivacyControl` 판 모두 `privacy[0]` 이 데이터 처리 제한 참이다. 마지막 KR 판은 `privacy[0]` 이 비맞춤형 거짓이고 데이터 처리 제한 거짓이며 아동 처리 신호 설정 안 됨이다. (가)~(라) 모든 판에서 `privacy.length` 가 `calls.length` 와 같다(광고 요청마다 그 앞에 설정이 걸렸다). (라) 의 판에는 동의 메시지 스크립트 요청이 0건이다.

### TC-ad-open-global-i2-redo-004 만 14세 미만 결과의 광고 요청에만 아동 처리 신호와 비맞춤형이 걸린다
verifies: AC-ad-open-global-i2-redo-003; oracle: widget

- 전제: 1절 「화면 렌더」·「광고 요청 수」·「개인정보 설정 표기」. 생년월일(테스트 안 독립 상수, `nowMs = Date.parse(T0)` 기준 KST 2026-12-01): `B13 = '2013-01-01'`(만 13세), `B13_EVE = '2012-12-02'`(내일 14세, 오늘 만 13세), `B14_TODAY = '2012-12-01'`(오늘 만 14세가 됨), `B_ADULT = '1990-03-15'`. 순수 함수 대조: `ageOnKstDay(B13, nowMs)` 가 13, `ageOnKstDay(B13_EVE, nowMs)` 가 13, `ageOnKstDay(B14_TODAY, nowMs)` 가 14 이고 `childTreatmentFor([B13], nowMs)`·`childTreatmentFor([B_ADULT, B13_EVE], nowMs)` 가 참, `childTreatmentFor([B14_TODAY], nowMs)`·`childTreatmentFor([B_ADULT, B_ADULT], nowMs)` 가 거짓인지 먼저 본다. `T_LATE`(KST 2026-12-02 00:00)에서 `ageOnKstDay(B13_EVE, Date.parse(T_LATE))` 가 14 인지도 본다(UTC 가 아니라 KST 날짜로 센다).
- 동작: `adModeEnv('ad')`, `GEO_KR`, `adConsent: 'granted'`, 드라이버 `fakeRewardedAdDriver('closed_after_grant')`, `nowMs: Date.parse(T0)`. `seedSubject` 로 만든 결과마다 상세 풀이 열기 화면(`02`)을 열고 준비가 끝나면 `A.02.watch_button` 을 누른다. (가) 개인 결과 `B13`(ko). (나) 궁합 결과 `B_ADULT` × `B13`(ko). (다) 개인 결과 `B14_TODAY`(ko). (라) 궁합 결과 `B_ADULT` × `B_ADULT`(en, `GEO_US_NY`).
- 관측 결과: (가)·(나) 광고 요청 1건이고 `privacy[0]` 이 아동 처리 신호 1, 비맞춤형 참이다. (다)·(라) 광고 요청 1건이고 `privacy[0]` 이 아동 처리 신호 설정 안 됨, 비맞춤형 거짓이다. 네 판 모두 패널 요소의 속성·`data-*`·글에 `B13`·`B13_EVE`·`B14_TODAY`·`B_ADULT` 글이 0번 나온다(생년월일을 패널로 넘기지 않는다, ADR-0062 2.5).

### TC-ad-open-global-i2-redo-005 한·영 개인정보처리방침 새 판에 시행일과 광고 고지 다섯 문단, 쿠키 선택 다시 열기가 보인다
verifies: AC-ad-open-global-i2-redo-004; oracle: integration

- 전제: 1절 「고정 문구」. `PRIVACY_AD_EDITION_DATE` 가 `/^\d{4}-\d{2}-\d{2}$/` 꼴인지 먼저 본다. 기대 시행일 표기는 그 날짜를 ko `시행일 YYYY년 M월 D일`, en `Effective <Month> D, YYYY` 로 쓴 글이다(UX-02 3절 꼴, 테스트 안에서 `Intl.DateTimeFormat('ko-KR'|'en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Seoul' })` 로 만든다). 문단 문구 상수는 UX-02 3절 표의 ko·en 광고 사업자·목적·동의 바꾸기·지역별 처리·만 14세 미만 문단과 다시 열기 버튼 글이다.
- 동작: ko·en 처리방침 페이지 요소(N절 확인 요청 3 의 진입점)를 `renderToStaticMarkup` 으로 렌더해 jsdom 으로 읽는다. 같은 locale 로 `PrivacyAdSection` 만 렌더한 HTML 도 얻는다.
- 관측 결과: 두 locale 모두 `I.02.edition_date` 가 1개이고 `norm` 글에 기대 시행일 표기가 들어 있다. `I.02.ad_section` 이 1개이고 그 안에 `I.02.ad_vendor`·`I.02.ad_purpose`·`I.02.ad_consent_change`·`I.02.ad_region`·`I.02.ad_age` 가 1개씩이며 각 글이 그 언어 문구 상수와 같다. 다섯 문단의 낱말 대조로 ko 는 `Google`(광고 사업자)·`광고 쿠키`(목적)·`쿠키 선택 다시 열기`(동의 바꾸기)·`유럽경제지역`·`캘리포니아`·`퀘벡`·`GPC`(지역별 처리)·`만 14세`·`아동 처리 신호`(만 14세 미만)가, en 은 `Google`·`ad cookies`·`Reopen cookie choices`·`EEA`·`California`·`Quebec`·`GPC`·`under 14`·`child-treatment` 이 그 문단 글에 1번 이상 나온다. `I.02.consent_reopen` 이 1개이고 `button` 요소이며 글이 ko `쿠키 선택 다시 열기`, en `Reopen cookie choices` 다. `I.02.ad_section` 은 문서 순서에서 `I.02.edition_date` 뒤에 있다. `PrivacyAdSection` 단독 HTML 의 `I.02.ad_section` 바깥 HTML 이 페이지 안 `I.02.ad_section` 바깥 HTML 과 같다(페이지가 그 컴포넌트를 그대로 끼웠다).

### TC-ad-open-global-i2-redo-006 서명이 맞아도 ad_unit 이 서버 설정과 다른 SSV 콜백은 열지도 세지도 않고 날짜별 불일치 건수만 1 올린다
verifies: AC-ad-open-global-i2-redo-005; oracle: integration

- 전제: 앞 에픽 1절 「저장소 셋」(`STORES` 두 구현에서 같은 단언, 이름 끝 `(d1)`·`(file)`)·「광고 열기 요청」·「SSV 콜백」·「상세 본문 표지」·「시각」. `AD_UNIT_MISMATCH_COUNT_COLUMNS` 가 `['kst_day', 'mismatch_count']` 와 같은지, `isValidSsvAdUnit(TEST_SSV_AD_UNIT)` 가 참인지, `monetizationConfig(adModeEnv('ad'))` 가 `{ mode: 'ad', rewardedUnitPath, ssvAdUnit: TEST_SSV_AD_UNIT }` 인지 먼저 본다. 테스트 안 독립 상수 `OTHER_UNIT = '/99999999/other-publisher-rewarded'`(`TEST_SSV_AD_UNIT` 과 다르다는 것도 본다). 시각은 `clockAt(T0)`(KST `DAY0`).
- 동작: 저장소마다 `TOKEN_A` 로 성인 개인 결과 `R`(luck-deep, ko)에 `adReq` 를 보내 `requestId` 를 받는다. (1) 보내기 전 `readAdUnitMismatchCount(DAY0)`, 그날 `ad_reward_counts` 행, `ad_unlock_requests`·`ad_unlocks` 행을 적는다. (2) `ssv(signer.signedQuery({ customData: requestId, transactionId: 'tx-1', adUnit: OTHER_UNIT }))` 를 보낸다. 다시 적고 `adUnlockScreenElement`(같은 결과, `TOKEN_A` 쿠키, `adModeEnv('ad')`)를 렌더한다. (3) `ssv(signer.badSignatureQuery({ customData: requestId, transactionId: 'tx-2', adUnit: OTHER_UNIT }))` 를 보낸다. (4) `ssv(signer.signedQuery({ customData: requestId, transactionId: 'tx-3' }))`(adUnit 을 주지 않아 `TEST_SSV_AD_UNIT`)를 보내고 다시 적고 렌더한다. (5) `adModeEnv('ad-no-ssv')` 로 만든 deps 에서 새 요청에 (4) 꼴 콜백을 보낸다. (6) d1 저장소만 `PRAGMA table_info(ad_unit_mismatch_counts)` 의 칸 이름을 읽는다.
- 관측 결과: (2) 응답이 `{ status: 'ignored' }`(HTTP 200)이고 `ad_unlock_requests`·`ad_unlocks` 행과 그날·`luck-deep`·`ko` 보상 건수가 (1) 과 글자 하나까지 같으며 `readAdUnitMismatchCount(DAY0)` 가 (1) + 1 이다. 렌더 HTML 은 상세 본문 0줄이다. (3) 응답이 `bad_signature` 이고 불일치 건수가 (2) 그대로다. (4) 응답이 열기 성공이고 보상 건수가 (1) + 1, 렌더 HTML 에 상세 본문이 보이며 불일치 건수는 (2) 그대로다. `readAdUnitMismatchCount(DAY1)` 은 0 이다. (5) 응답이 `{ status: 'ignored' }` 이고 보상 건수·불일치 건수가 그대로다. (6) 칸 이름 집합이 `AD_UNIT_MISMATCH_COUNT_COLUMNS` 와 같은 둘뿐이고, 표의 모든 행 값에 `requestId`·`tx-1`·`TOKEN_A`·`OTHER_UNIT`·`PII` 글이 0번 나온다.

### TC-ad-open-global-i2-redo-007 광고 모드여도 광고 단위나 SSV 확인 설정이 비면 결과·상세 풀이 열기 화면 HTML 이 결제 모드와 같고 광고 요소가 없다
verifies: AC-ad-open-global-i2-redo-006; oracle: integration

- 전제: 1절 「모드 문맥」, 앞 에픽 「결제 요소 표지」·「결제 요소를 세는 범위」·「결과 시드」. `monetizationConfig(adModeEnv('ad-no-unit'))`·`monetizationConfig(adModeEnv('ad-no-ssv'))`·`monetizationConfig(adModeEnv('pay'))` 가 모두 `{ mode: 'pay' }` 인지, `monetizationConfig(adModeEnv('ad'))` 의 `mode` 가 `ad` 인지 먼저 본다(거짓 통과 막기). 화면: ko(접속 나라 `KR`)·en(`US`, 해외 판매 꺼짐, `salesOpen` 을 밝혀 넘긴다, ADR-0062 2.10)의 개인 결과·궁합 결과 화면(`resultPageElement`·`matchPageElement`)과 두 상세 풀이 열기 화면(`checkoutPageElement`, luck-deep·match-deep).
- 동작: 화면마다 같은 결과 ID 를 `adModeEnv('pay')`·`adModeEnv('ad-no-unit')`·`adModeEnv('ad-no-ssv')` 세 문맥으로 렌더해 HTML 을 얻는다. 비교용으로 같은 화면을 `adModeEnv('ad')` 로도 렌더한다.
- 관측 결과: 화면마다 세 문맥의 HTML 이 글자 하나까지 같다. `ad-no-unit`·`ad-no-ssv` HTML 에 `A.*` Key(광고 열기 카드·묶음·버튼)와 이 에픽 Key 가 0개이고 `광고 보고 열기`·`Watch an ad to unlock` 이 0번이며 `GPT_SRC`·`AD_HOST_RE`·`fundingchoicesmessages` 일치가 0개다. ko 두 결과 화면에 결제 안내 카드 Key 가 1개이고 그 카드에 `PRICE_RE` 일치가 1개 이상, ko 두 상세 풀이 열기 화면에 결제 버튼 Key 1개와 `bodyText` 의 `청약철회` 1번 이상, en 두 상세 풀이 열기 화면에 판매 불가 안내 표지 1개다. 비교용 `ad` HTML 은 적어도 한 화면에서 `A.*` Key 가 1개 이상이다(세 문맥 HTML 이 같다는 단언이 광고 모드를 못 켠 탓이 아님을 본다).

### TC-ad-open-global-i2-redo-008 광고 단위나 SSV 확인 설정이 빈 광고 모드에서는 동의 배너에 광고 항목이 없고 광고 패널이 GPT 와 동의 메시지 스크립트를 부르지 않는다
verifies: AC-ad-open-global-i2-redo-006; oracle: widget

- 전제: 1절 「배너 렌더」·「화면 렌더」·「광고 요청 수」·「지역 문맥」.
- 동작: `adModeEnv('ad-no-unit')`·`adModeEnv('ad-no-ssv')` 마다 (가) `consentRoot({ geo: GEO_KR, adConsent: null, analyticsConsent: null, locale: 'ko' })` 와 `{ geo: GEO_US_NY, locale: 'en' }` 판을 렌더한다. (나) 새 문서에서 `adConsent: 'granted'` 로 상세 풀이 열기 감싸개를 ko(`GEO_KR`)·en(`GEO_US_NY`)·en(`GEO_DE`, `installFakeTcfApi({ personalized: true })`)로 렌더하고 50ms 를 기다린다. 드라이버 자리는 `fakeRewardedAdDriver('closed_after_grant')` 로 바꾼다. 비교용으로 같은 (가) ko 판을 `adModeEnv('ad')` 로 렌더한다.
- 관측 결과: (가) 두 env·두 locale 모두 `E.05.banner` 가 1개, `E.05.accept_button`·`E.05.reject_button` 이 1개씩이고 `I.01.ad_item`·`I.01.ad_allow`·`I.01.ad_deny`·`[data-sdlc-ad-consent]` 가 0개다. 비교용 `ad` 판은 `I.01.ad_item` 이 1개다. (나) 모든 판에서 GPT 스크립트 요청 0건, 동의 메시지 스크립트 요청 0건, 대역 드라이버 `calls` 0건, `A.02.watch_button` 0개다.

### TC-ad-open-global-i2-redo-009 광고 모드 결과 화면에 결제 문구 두 줄이 없고 결제 확인 전·무료 기간·성별 없는 결과는 결제 모드와 같은 화면이며 주소 이동이 없다
verifies: AC-ad-open-global-i2-redo-007; oracle: integration; baseline: green

- 전제: 앞 증분 구현(TASK-3)을 확정하는 TC 라 TASK-0b 가 쓰자마자 green 이다. 그래서 이 시험 파일은 이 에픽의 새 심볼(`TEST_SSV_AD_UNIT`, `adModeEnv` 의 새 문맥 이름, `ssvAdUnit`, `I.*` Key)을 쓰지 않는다. 앞 에픽 도우미 `adModeEnv('ad')`·`adModeEnv('pay')`, ADR-0012 `resultPageElement`·`matchPageElement`, 결과 시드와 아래 기록 시드만 쓴다. `adModeEnv('ad')` 는 이 에픽 뒤에 SSV 설정을 함께 넣으므로 구현 전후 모두 광고 모드다. 문구 상수(테스트 안 독립): `PRICE_PIECE_KO = '궁합 풀이 1,000원'`, `ONE_PAYS_KO = '한 사람만 결제하면 같은 링크로 둘 다 볼 수 있음'`. 결과 넷: (ㄱ) 구매·광고 열기 기록이 없는 ko 궁합 결과 `M`(성별 있음), (ㄴ) 결제 확인 전 기록이 있는 결과, (ㄷ) 무료 기간 기록이 있는 결과, (ㄹ) 성별 없는 결과. (ㄴ)·(ㄷ) 은 앞 에픽 시험의 기록 시드 길로 만든다(N절 확인 요청 4). 주소 이동은 `vi.mock('next/navigation')` 의 `redirect`·`permanentRedirect` 대역과 `useRouter().replace` 대역 호출 수, 렌더가 `NEXT_REDIRECT` digest 오류를 던졌는지, HTML 의 `meta[http-equiv="refresh"]` 수로 센다.
- 동작: (ㄱ)~(ㄹ) 마다 같은 결과 ID 를 `adModeEnv('ad')`·`adModeEnv('pay')` 로 렌더해 HTML 을 얻는다(궁합은 `matchPageElement`). (ㄱ) 과 같은 두 사람의 ko 개인 결과도 `adModeEnv('ad')` 로 렌더한다.
- 관측 결과: (ㄱ) ad HTML 의 `bodyText` 에 `PRICE_PIECE_KO`·`ONE_PAYS_KO` 가 0번이고 `A.01.reward_card` 가 1개, 그 안에 `A.01.reward_notice` 가 1개다. 같은 결과의 pay HTML `bodyText` 에는 `PRICE_PIECE_KO` 가 1번 이상 나온다(거짓 통과 막기). 개인 결과 ad HTML 의 `bodyText` 에도 `PRICE_PIECE_KO` 가 0번이고 `궁합` 이 든 안내 줄 글에 `PRICE_RE` 일치가 0개다. (ㄴ)·(ㄷ)·(ㄹ) ad HTML 에 `A.01.reward_card` 가 0개이고 ad HTML 과 pay HTML 이 글자 하나까지 같다. 다섯 렌더 모두 주소 이동 대역 호출 0번, `NEXT_REDIRECT` 오류 없음, `meta[http-equiv="refresh"]` 0개다.

### TC-ad-open-global-i2-redo-010 운영 점검에서 실제 보상형 광고 한 편의 SSV 콜백이 광고 단위가 맞아 상세 열기로 이어진 것을 확인한 뒤에만 스위치를 켠다
verifies: AC-ad-open-global-i2-redo-008; oracle: device_manual; phase: post_deploy; observes: EVT-ad-open-global-i2-redo-03

- 전제: 이 에픽이 운영에 배포됐다. 운영 점검 절차서(Source `.planning/epics/ad-open-global-i2-redo/ops-check.md`, ADR-0062 2.11) 1~5 를 마쳤다: Ad Manager 계정과 보상형 광고 단위, SSV 주소 `https://<운영 도메인>/api/ad-unlock/ssv`, 유럽 규정 메시지 게시, D1 마이그레이션 운영 적용, `MONETIZATION_MODE=ad_check`·`AD_REWARDED_UNIT_PATH`·`AD_OPS_CHECK_KEY`·`AD_SSV_AD_UNIT` 을 넣고 배포. 운영자 브라우저 하나에 점검 쿠키 `ad_ops_check` 를 개발자 도구로 넣었다. 서명자는 운영자다.
- 동작: (1) 점검 쿠키가 없는 다른 브라우저(시크릿 창)로 운영 사이트 ko 결과 화면을 연다. (2) 점검 브라우저에서 동의 배너 광고 항목에 「광고 쿠키 허용」 을 고른 뒤 ko 성인 개인 결과의 상세 풀이 열기 화면에서 「광고 보고 열기」 를 눌러 실제 보상형 광고 한 편을 끝까지 본다. (3) 같은 확인을 en 궁합 결과로 한 번 더 한다. (4) 각 확인 뒤 운영 D1 에서 그날 `ad_reward_counts`(날짜·product·locale)와 `ad_unit_mismatch_counts`, 서버 로그의 SSV 콜백 1건을 읽는다. (5) 절차서 7·8(규제 지역 접속 확인, 판정 기준선)을 적고 확인 날짜를 절차서에 적은 뒤 `MONETIZATION_MODE=ad` 로 배포한다.
- 관측 결과: (1) 점검 쿠키 없는 브라우저는 결제 모드 화면(결제 안내 카드, 「광고 보고 열기」 없음)이다. (2)·(3) 각 확인마다 `ad_unit` 이 `AD_SSV_AD_UNIT` 과 일치한 SSV 콜백이 1건이고 그 locale·product 의 그날 보상 건수가 1 늘며 `ad_unit_mismatch_counts` 그날 값이 늘지 않고 그 브라우저에 상세 본문이 보인다. 불일치 건수가 늘었거나 콜백 쿼리 꼴이 앱 꼴과 다르면 실패로 서명하고 스위치를 켜지 않는다. (5) 운영 `MONETIZATION_MODE` 가 `ad` 로 바뀐 배포 시각이 절차서의 확인 날짜보다 늦다. 서명에는 두 확인의 날짜·locale·product 와 켠 날짜(판정 기간 시작일, 12월~1월이면 신년 수요 표시)를 적는다.

## 4. 실행 환경 (4절 사본)

- 테스트 루트: widget TC(001·002·003·004·008)는 `test/acceptance/ad-open-global-i2-redo/`, integration TC(005·006·007·009)는 `integration_test/acceptance/ad-open-global-i2-redo/` 에 둔다. 두 루트는 Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 아래이고 경로에 `acceptance` 가 들어 ADR-0062 7절 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 돌고 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다. 골든 파일은 없다. TC-010 은 시험 파일이 없고 서명이 앵커다.
- TC 마다 한 파일이다. TC-009 파일은 이 에픽 새 모듈·새 타입 칸을 import 하지 않는다. 그래야 TASK-0b 작성 시점(구현 전)에 typecheck 와 시험이 green 이다.
- 실행기: vitest. widget 파일 머리에 `// @vitest-environment jsdom`, integration 파일 머리에 `// @vitest-environment node` 를 둔다. widget TC 는 `createMemoryAdUnlockStore()` 를 쓰고 SSV 서명(WebCrypto)을 쓰지 않는다(서버 확인은 저장소 `grant`). SSV 서명과 `ad_unit` 대조는 integration TC-006 이 `createTestSsvSigner` 시험 키로 본다.
- 동의 상태 정리: widget TC 는 테스트마다 `resetAdConsentForTest()`, `ad_consent`·`analytics_consent` 쿠키 지우기, `resetConsentMessageForTest()`, `installFakeTcfApi` 정리 함수, `navigator.globalPrivacyControl` 되돌리기로 끝낸다. jsdom 문서가 파일 안 테스트끼리 쿠키와 `window` 를 나누므로 빼먹으면 다음 TC 가 다른 동의·지역 문맥에서 돈다.
- 시간대·외부 호출: epics/ad-open-global/test-plan.md 4절과 같다. `MONETIZATION_MODE`·`AD_REWARDED_UNIT_PATH`·`AD_SSV_AD_UNIT`·`AD_OPS_CHECK_KEY`·`GA4_MEASUREMENT_ID` 를 CI job 환경에 넣지 않고 모드는 `adModeEnv` 로 넘긴다. 측정 아이디는 `'G-TEST1234'` 를 넘긴다. jsdom 은 script 자원을 받지 않으므로 GPT·동의 메시지 스크립트는 요소를 다는 데까지만 돈다. 운영 GA4·Google 광고 서버·Google 동의 메시지 서버·네트워크에 닿지 않는다.
- 도구 판: Node, vitest, React Testing Library, user-event, jsdom 판은 Source lockfile 의 기존 고정 판을 따른다.

## 5. 회귀 보존 (5절 사본)

ADR-0062 이 바꾸는 것 가운데 앞 에픽 인수 시험의 기대나 준비를 바꾸는 것은 넷이다. 앞 에픽 PRD 를 고치는 것이 아니다. 고치는 task 는 그 동작을 바꾸는 구현 task 와 같은 커밋이거나 TASK-0b 다.

- 광고 동의 `null` 의 뜻(ADR-0062 2.2): ADR-0061 은 `null` 이면 비맞춤형으로 진행했고 이 에픽은 규제 지역 밖 `null` 을 `no_consent` 로 바꾼다. epics/ad-mode-global-redo/test-plan.md 「패널 렌더」 가 `consent ?? null` 을 기본으로 시드하므로 TC-ad-mode-global-redo-001·002·004·005·006·007 과 그 기본값으로 패널을 렌더하는 앞 에픽 인수 시험(TC-ad-open-global-002·004·007·009 등)은 광고 준비를 기대하는 단계의 기본값을 `'granted'` 로 바꾼다. `'denied'` 를 밝혀 넘기는 TC-ad-mode-global-redo-003·006 (다) 는 그대로다. 단언은 바꾸지 않는다.
- 켜기 준비 설정(ADR-0062 2.1): `adModeEnv('ad')` 가 `AD_SSV_AD_UNIT` 을 함께 넣으므로 그 함수를 쓰는 앞 시험은 그대로다. `MonetizationConfig` 광고 갈래를 손으로 지은 시험이 있으면 `ssvAdUnit` 칸을 더하는 task 가 같이 고친다(ADR-0062 6절 시험 영향).
- SSV 대조(ADR-0062 2.7): `signer.signedQuery` 가 `adUnit` 을 주지 않으면 `TEST_SSV_AD_UNIT` 을 쓰므로 TC-ad-open-global-003·010 은 그대로다. 콜백을 손으로 지은 시험이 있으면 `ad_unit` 을 `TEST_SSV_AD_UNIT` 으로 맞춘다.
- 배너(ADR-0062 2.2): `ConsentBanner` 에 `showAdRow` 가 생긴다. epic-20261102 의 배너 인수 시험은 결제 모드 문맥이라 `showAdRow: false` 와 같은 화면이어야 하고 기대는 바뀌지 않는다. 필수 인자라 typecheck 가 깨지면 그 시험의 렌더 줄에 `showAdRow: false` 만 더한다. 바닥 「쿠키 설정」 이 `reopenConsentChoices()` 로 바뀌어도 규제 지역 밖에서는 같은 `openConsentBanner()` 라 기존 단언은 그대로다.
- 고치지 않는 것: ADR-0037 드라이버의 `calls`·`shows` 꼴과 `SsvResponse` 꼴은 바뀌지 않는다(ADR-0062 2.6·2.7). TC-ad-mode-global-redo-008(결제 모드 보존)은 그대로 green 이어야 하고 이 에픽이 결제 모드를 바꾸지 않는다는 것을 TC-007 과 함께 막는다. 보관 지우기 작업의 기존 시험은 `ad_unit_mismatch_counts` 를 더하는 task 가 같은 240일 기준으로 행 하나를 더해 본다.

## 6. ADR-0062 7절 CI 체크 (사본, blob 2e63e9fd)

새 CIC 는 없다. 새 시험은 ADR-0003 의 두 체크가 그대로 돌린다. 명령은 로컬 게이트(`settings/local-gates.json` 의 `gates`)와 같다.

- CIC-0001(필수): 아래 다섯 명령. 테스트 명령은 인수 테스트를 뺀다.
  - `corepack pnpm install --frozen-lockfile --prefer-offline`
  - `corepack pnpm test --exclude '**/acceptance/**'`
  - `corepack pnpm typecheck`
  - `corepack pnpm --filter @crossfate/web lint`
  - `corepack pnpm build`
- CIC-0002(비필수, job 이름에 acceptance): `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`, 실패해도 `if: always()` 로 artifact `ultra-acceptance-report` 를 올린다. AC-001~007 의 인수 TC 가 여기서 돈다. AC-008 은 운영 배포 뒤 사람 서명이다.
- 시크릿·서명 키 값은 CI 에 없다. 시험은 `createTestSsvSigner` 의 시험 키와 `TEST_SSV_AD_UNIT` 만 쓴다.
