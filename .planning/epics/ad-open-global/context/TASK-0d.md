# TASK-0d 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 테스트 계획의 머리말·1절 공통 규칙·4절 실행 환경·5절 회귀 보존을 옮긴 사본이다. TC 원문은 `context/TASK-1.md`·`context/TASK-2.md`·`context/TASK-3.md` 의 TC 절에 있다. ADR-0037 6절 시그니처는 `context/TASK-0a.md` 3절이다. 인용은 원문 그대로이고 S4a 주는 따로 적는다.

| 원본(Product) | git_blob |
|---|---|
| epics/ad-open-global/test-plan.md | 6d9e11bbb9712b660f0e6a8d7d7b97c8c1f2f599 |
| decisions/adr/0037-ad-unlock-ssv.md | e64690db8596e31365e18d765706c0a65572bf3e |

## 1. 테스트 계획 머리말과 1절(범위와 전략·공통 규칙)

원본: `epics/ad-open-global/test-plan.md` 머리말·1절 (git_blob `6d9e11bbb9712b660f0e6a8d7d7b97c8c1f2f599`)

> 코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-ad-open-global-003 서명이 맞는 콜백 뒤에만 열린다 (d1)', ...)`. 테스트 태그에는 두지 않는다.
> oracle 이 device_manual 인 TC 는 테스트 이름 대신 사람이 남기는 서명(SGN)이 앵커다. 이 계획에는 device_manual TC 가 없다.
> 지금 동작이 그대로인지 보는 새 TC 는 인수 테스트를 쓰자마자 green 이다. 그런 TC 에만 링크 줄 끝에 `; baseline: green` 을 붙인다(이 계획에서는 TC-ad-open-global-001 하나).
>
> lite 경로라 AC 하나에 TC 하나를 두는 것이 기본이다. 서버 판정(Node)과 브라우저 흐름(jsdom)을 한 시험 파일에서 함께 돌릴 수 없는 AC 둘(AC-ad-open-global-003·008)만 TC 를 둘로 나눴다. 그래서 TC 는 열이다.
>
> AC 여덟을 모두 시험 프로세스 안에서 관측한다. 「광고」 는 ADR-0037 6절의 `fakeRewardedAdDriver` 대역과(스크립트 요청 수를 볼 때만) 실제 `gptRewardedAdDriver` 를 jsdom 에서 돌린 것이고, 「SSV 콜백」 은 `createTestSsvSigner` 의 시험 키로 만든 쿼리를 `handleSsvCallback` 에 넘긴 것이며, 「서버 시각을 옮기면」 은 `now`·`Clock` 대역, 「GA4 전송을 가로채는 문맥」 은 ADR-0024 `installGtagProbe` 다.
>
> | oracle | 이 계획에서의 뜻 | 쓰는 심볼(ADR-0037 6절과 거기서 가리키는 앞 ADR) |
> |---|---|---|
> | integration | Node 환경 시험 프로세스 안에서 처리기·저장소·순수 함수·페이지 요소를 부르고 반환값·저장소 행·렌더 HTML 을 본다. HTML 은 `react-dom/server` 의 `renderToStaticMarkup` 문자열을 jsdom `JSDOM` 으로 읽어 `[data-ux-key="..."]` 로 찾는다 | `handleAdRequest`·`handleAdRequestStatus`·`handleSsvCallback`·`AdUnlockDeps`, `createD1AdUnlockStore`·`createFileAdUnlockStore`·`AD_REWARD_COUNT_COLUMNS`·`AD_REQUEST_GRANT_WINDOW_MINUTES`, `monetizationConfig`, `adModeEnv`·`adUnlockScreenElement`·`seedAdUnlockForTest`·`createTestSsvSigner`, `HEX32_PATTERN`·`AD_UNLOCK_COOKIE`, `rememberFreshGrant`, ADR-0001 `sqliteD1`·`loadReportSections`·`PurchaseStore`, ADR-0012 `resultPageElement`·`matchPageElement`, ADR-0029 `checkoutPageElement`·`assembleResultBody` |
> | widget | jsdom 에서 `@testing-library/react` 로 화면 컴포넌트를 렌더하고 누르고(`@testing-library/user-event`) 광고 드라이버·`fetch`·`IntersectionObserver`·`sessionStorage` 대역의 기록과 GA4 기록을 본다 | `RewardCard`·`RewardUnlockScreen`·`RewardUnlockPanel`·`AdOpenedDetail`·`AdGrantTracker`, `AD_UNLOCK_MESSAGES_KO`·`AD_UNLOCK_MESSAGES_EN`, `fakeRewardedAdDriver`·`gptRewardedAdDriver`·`GPT_SCRIPT_SRC`, `AD_GRANT_CONFIRM_TIMEOUT_MS`·`AD_GRANT_POLL_INTERVAL_MS`·`FRESH_GRANT_KEY`, `createMemoryAdUnlockStore`, `handleAdRequest`·`handleAdRequestStatus`, ADR-0024 `installGtagProbe`·`resetAnalyticsForTest`·`ANALYTICS_EVENT_PARAMS`, epic-20261102 테스트 계획 1절 「동의 문맥」 의 `renderWithConsent` |
>
> 공통 규칙:
>
> - Key 표기: 이 문서는 이 에픽 Key 를 `<NN>.<element>` 로 줄여 적는다. 실제 값은 머리 `ux.ad_open_global.` 를 붙인 문자열이다(예: `02.detail_body` = `ux.ad_open_global.02.detail_body`). 테스트는 레지스트리 Key(`uxkey:` 를 뗀 값)를 테스트 안 상수로 두고 `[data-ux-key="..."]` 로 찾는다. 「이 에픽 Key 0개」 는 `[data-ux-key^="ux.ad_open_global."]` 가 0개라는 뜻이다.
> - 머리 단언: 각 TC 가 쓰는 6절 상수와 도우미 성질은 그 TC 안에서 먼저 확인한다. 여러 TC 가 함께 쓰는 공통 머리에서 다른 task 가 채울 값을 견주지 않는다(TC 하나가 구현 task 하나로 green 이 되게 한다).
> - `server-only`: 테스트 파일에서 `vi.mock('server-only', () => ({}))` 로 빈 모듈로 바꾼다.
> - 시각(테스트 안 독립 상수): `T0 = '2026-12-01T03:00:00.000Z'`(KST 2026-12-01 12:00), `T29 = '2026-12-30T03:00:00.000Z'`, `T31 = '2027-01-01T03:00:00.000Z'`, `T_LATE = '2026-12-01T15:00:00.000Z'`(KST 2026-12-02 00:00). `DAY0 = '2026-12-01'`, `DAY1 = '2026-12-02'`. T0 에 연 기록의 만료일 표시는 ko `2026년 12월 31일`, en `December 31, 2026` 이다. `clockAt(iso)` 는 ADR-0001 `Clock` 꼴로 늘 `new Date(iso)` 를 내는 대역이다. 페이지 요소처럼 시계를 인자로 받지 않는 진입점은 `vi.useFakeTimers({ toFake: ['Date'] })` 와 `vi.setSystemTime` 으로 옮기고 끝에서 되돌린다.
> - 토큰(테스트 안 독립 상수): `TOKEN_A = 'a'.repeat(32)`, `TOKEN_B = 'b'.repeat(32)`, `HEX32 = /^[0-9a-f]{32}$/`.
> - 결과 시드: `seedSubject({ product, birth, name, place, locale })` 는 앞 에픽 시험이 결과·궁합을 만드는 길(ADR-0012 `resultPageElement` 시험이 쓰는 도우미)로 개인 결과(luck-deep)나 궁합 결과(match-deep)를 하나 만들고 ID 를 낸다. 개인정보 대조 글은 `PII = ['1990-03-15', '19900315', '테스트이름', '부산광역시']` 이고 시드 값도 이것을 쓴다.
> - 저장소 셋: integration TC 의 서버 단언은 `STORES` 두 구현에서 같은 단언으로 돈다. `['d1', () => createD1AdUnlockStore(sqliteD1())]`, `['file', () => createFileAdUnlockStore(<fs.mkdtemp 임시 디렉터리>)]`. 테스트 이름 끝에 `(d1)`·`(file)` 을 붙인다. widget TC 는 `createMemoryAdUnlockStore()` 를 쓴다.
> - 광고 열기 요청: `adReq({ product, subjectId, locale, cookie })` 는 `new Request('https://crossfate.example/api/ad-unlock/requests', { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ product, subjectId, locale }) })` 다. deps 는 `{ store, clock, config: monetizationConfig(adModeEnv('ad')), access: { canView: async () => true }, subjectExists: async () => true, keys: signer.keySource }` 이고 TC 가 바꾸는 칸만 따로 적는다. 응답 `setCookie` 는 `name=value` 첫 조각으로 읽는다.
> - SSV 콜백: `ssv(query)` 는 `new Request('https://crossfate.example/api/ad-unlock/ssv?' + query)` 를 `handleSsvCallback` 에 넘긴 것이다. 맞는 콜백은 `signer.signedQuery({ customData: requestId, transactionId })`, 틀린 서명은 `signer.badSignatureQuery(...)` 다.
> - 열기 만들기: `openWithAd(token, product, subjectId, locale, at)` 는 `clockAt(at)` 으로 `adReq` 를 보내 받은 `requestId` 에 맞는 SSV 콜백을 보내는 것이다(TC-ad-open-global-003 이 이 길을 직접 본다). 다른 TC 는 `seedAdUnlockForTest` 로 대신해도 된다.
> - 가짜 서버(widget): `fakeAdServer({ store, clock })` 가 `globalThis.fetch` 를 바꾼다. 받은 요청을 `https://crossfate.example` 기준 `Request` 로 만들어 쿠키 단지의 `ad_unlock_token` 을 붙이고 경로에 따라 `handleAdRequest`·`handleAdRequestStatus` 를 위 deps(저장소는 `createMemoryAdUnlockStore()`)로 부른다. 부른 요청마다 `{ method, path }` 를 쌓는다. 모드 `offline` 은 처리기를 부르지 않고 `TypeError('Failed to fetch')` 로 reject 한다. 「서버가 확인한다」 는 테스트가 그 저장소의 `grant({ requestId, transactionId: 'tx-' + n, grantId: 'g-' + n, now })` 를 부르는 것이다(서명 확인은 TC-ad-open-global-003 이 본다).
> - 드라이버 넣기(widget): `RewardUnlockPanel` 은 `driver` 인자로 받는다. 드라이버 인자가 없는 `RewardCard`·`RewardUnlockScreen` 에 대역을 넣을 때는 `vi.mock` 의 `importOriginal` 로 `components/ad-unlock/rewarded-ad` 모듈의 `gptRewardedAdDriver` 만 그 TC 의 `fakeRewardedAdDriver(...)` 로 바꾼다. 이 문서에서 「`RewardCard`(드라이버 X)」 는 이 꼴이다.
> - 이동: `vi.mock('next/navigation')` 의 `useRouter()` 가 `{ push: pushSpy, refresh: refreshSpy, replace: vi.fn(), prefetch: vi.fn() }` 를 낸다.
> - 글 접기: `norm(s)` 는 공백 문자 연속을 `' '` 하나로 접고 앞뒤 공백을 뗀 값이다. 화면 글은 `norm(textContent)` 로 견준다.
> - 결제 요소 표지(테스트 안 독립 상수): 가격 꼴 `PRICE_RE = /\d[\d,]*\s*원|₩|\$\s?\d/`, 결제 낱말 `PAY_TERMS = ['결제', '환불', '청약철회', 'refund', 'Pay ', 'checkout']`(대소문자 무시는 영어만), 결제 화면 Key `ux.open_to_unlock.04.pay_button`, 결과 화면 결제 안내 카드 Key `ux.epic_20261104.03.guide_card`. 판매 불가 안내는 ADR-0012 `CheckoutUnavailable` 이 그리는 요소의 표지(5절 확인 요청 1)다. 광고 스크립트 표지 `GPT_SRC = 'https://securepubads.g.doubleclick.net/tag/js/gpt.js'` 와 `AD_HOST_RE = /securepubads|doubleclick|googlesyndication/`.
> - 결제 요소를 세는 범위: 「`PRICE_RE` 일치가 0개」·「`PAY_TERMS` 낱말이 0개」·「`청약철회` 가 0개」 는 HTML 문자열이 아니라 화면 본문 글 `bodyText(doc)` 에서 센다. `bodyText` 는 문서에서 모든 사이트 공통 틀(`header`·`footer` 요소, 사업자 정보·약관 링크 줄. 5절 확인 요청 9)을 뺀 나머지의 `norm(textContent)` 다. 주소·속성 글(`/checkout` 이 든 `href` 등)과 모든 페이지에 같은 바닥 글의 「환불 정책」 링크가 결제 요소로 잘못 세지지 않게 하려는 것이다. 거짓 통과를 막으려고 같은 TC 안에서 같은 화면을 결제 모드로 렌더한 `bodyText` 에는 `PRICE_RE` 일치가 1개 이상인지(ko 화면만, en 판매 꺼짐 판은 판매 불가 안내 표지가 1개인지) 먼저 본다. Key 표지(결제 안내 카드 Key·결제 버튼 Key)와 `GPT_SRC` 는 지금처럼 HTML 전체에서 센다.
> - 고정 문구: 정본은 UX-ad-open-global-01·02 3절 표다. 그 TC 가 쓰는 문구를 테스트 상수로 두고 `AD_UNLOCK_MESSAGES_KO`·`AD_UNLOCK_MESSAGES_EN` 의 같은 칸과 글자 그대로 같은지 그 TC 안에서 먼저 본다. 상수 이름: `NOTICE_KO`(보상 고지 ko), `NOTICE_EN`, `WATCH_KO = '광고 보고 열기'`, `WATCH_EN = 'Watch an ad to unlock'`, `CHECKING_KO = '광고 시청을 확인하고 있어요'`, `FAIL_CONFIRM_KO = '광고 시청을 확인하지 못했어요. 다시 시도해 주세요.'`, `FAIL_EARLY_KO = '광고를 끝까지 보지 않아 열지 못했어요. 다시 시도해 주세요.'`, `FAIL_OFFLINE_KO = '인터넷 연결이 끊겨 광고 시청을 확인하지 못했어요. 연결된 뒤 다시 시도해 주세요.'`, `NOFILL_KO = '지금 볼 수 있는 광고가 없어요. 잠시 뒤에 다시 시도해 주세요.'`, `RETRY_KO = '다시 시도'`, `UNLOCKED_KO(date) = '이 브라우저에서 광고로 연 상세 풀이예요. ' + date + '까지 광고 없이 볼 수 있어요.'`, `UNLOCKED_EN(date) = 'Unlocked with an ad in this browser. You can see it without ads until ' + date + '.'`, `VIEW_DETAIL_KO = '상세 풀이 보기'`.
> - 상세 본문 표지: 「상세 본문 0줄」 은 `02.detail_body` 가 0개이고 응답 HTML 에 `loadReportSections(product, subjectId, locale)` 가 낸 구획들의 사람이 보는 제목 글이 하나도 없다는 뜻이다. 「상세 본문이 보인다」 는 `02.detail_body` 가 1개이고 그 안에 그 제목 글이 모두 있다는 뜻이다. 제목 글이 미리보기 카드에도 나오면 그 구획은 대조에서 뺀다(미리보기는 상세 본문이 아니다, UX-ad-open-global-02 1절). 대조할 구획이 하나도 남지 않으면 그 TC 는 실패로 친다(거짓 통과 막기).
> - GA4 대역: epic-20261102 테스트 계획 1절 「GA4 대역」·「동의 문맥」 을 그대로 쓴다. granted 는 `resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent: 'granted', measurementId: 'G-TEST1234', callbackDelayMs: 0 })` 를 놓고 끝에서 `restore()` 한다. 동의 전·거부는 실제 `renderWithConsent(element, { locale, initialConsent })` 로 돌리고 「GA4 요청」 을 그 절의 (ㄱ)·(ㄴ)·(ㄷ) 합으로 센다. 「사용자 정의 매개변수」 는 GA4 기본 칸(`page_location`·`page_referrer`·`page_title`·`event_callback`·`event_timeout`·`transport_type`)을 뺀 키다.
> - 화면에 들어옴: `IntersectionObserver` 대역은 `observe` 된 요소를 모으고 테스트가 `reveal(el, ratio)` 로 그 요소에 `{ isIntersecting: true, intersectionRatio: ratio }` 를 보낸다(ADR-0027 문턱 0.5).
> - 시간 앞당기기(widget): 확인 대기를 보는 TC 는 `vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] })` 로 돌리고 `vi.advanceTimersByTimeAsync(ms)` 로 앞당긴다. 실제 20초를 기다리지 않는다.

S4a 주: (ㄱ)·(ㄴ)·(ㄷ) 셈은 `test/acceptance/epic-20261102/` 인수 시험과 그 지원 파일 `support/consent-render.ts` 에 코드로 있다. 같은 셈을 쓰는 앞 에픽 시험(`test/acceptance/omikuji-draw/` 의 이벤트 시험)을 참고한다.

## 2. 테스트 계획 4절(실행 환경)

원본: 같은 파일 4절

> - 테스트 루트: integration TC(001·003·005·006·008·010)는 `integration_test/acceptance/ad-open-global/`, widget TC(002·004·007·009)는 `test/acceptance/ad-open-global/` 에 둔다. 두 루트는 Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 아래이고 경로에 `acceptance` 가 들어 ADR-0037 7절 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 돌고 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다. 골든 파일은 없다.
> - TC-ad-open-global-001 은 따로 한 파일이고 이 에픽 새 모듈을 import 하지 않는다. 그래야 TASK-0b 작성 시점(구현 전)에 green 이고 그 뒤 구현 task 가 결제 모드를 바꾸면 red 가 된다.
> - 실행기: vitest. integration TC 파일 머리에 `// @vitest-environment node`, widget TC 파일 머리에 `// @vitest-environment jsdom` 을 둔다. 렌더 HTML 파싱에는 jsdom `JSDOM` 을 쓴다. widget TC 는 `createMemoryAdUnlockStore()` 를 쓰고 `sqliteD1()` 을 jsdom 환경에 들이지 않는다. SSV 서명(WebCrypto)은 Node 환경 TC(003·005·006·008·010)에서만 쓴다.
> - 저장소: D1 은 `sqliteD1()`(이관을 모두 적용한 메모리 SQLite, ADR-0001)로 돌아 새 이관 파일이 시험에 바로 적용된다. 파일 저장소는 `fs.mkdtemp` 임시 디렉터리를 쓰고 끝에서 지운다.
> - 시간대: 테스트는 `TZ` 를 정하지 않는다. KST 날짜는 `kstDateKey` 가 실행기 시간대와 상관없이 내고 시각은 `Clock` 대역·`now` 인자·`vi.setSystemTime` 으로 옮긴다(ADR-0037 7절 전제). 만료일 표시는 `Asia/Seoul` 로 고정이라 CI(UTC)와 로컬(KST)에서 같은 글이다.
> - 환경 값: `MONETIZATION_MODE`·`AD_REWARDED_UNIT_PATH`·`GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`GLOBAL_SALES`·`ENABLED_LOCALES`·`TZ` 를 CI job 환경에 넣지 않는다(ADR-0037 7절). 모드는 `adModeEnv` 를 인자로 넘긴다. TC-ad-open-global-001 만 `process.env` 의 두 모드 값을 시험 안에서 바꾸고 끝에서 되돌린다(구현 전 도우미가 모드 인자를 받지 않기 때문이다). 측정 아이디는 시험 안에서 `'G-TEST1234'` 를 넘긴다.
> - 외부 호출: 운영 GA4·운영 D1·Google 광고 서버·`gstatic` 키 목록·네트워크에 닿지 않는다. jsdom 은 script 자원을 받지 않으므로 실제 `gptRewardedAdDriver` 는 script 요소를 다는 데까지만 돌고 테스트가 `error` 이벤트로 끝낸다. 키 출처는 `createTestSsvSigner().keySource` 다.
> - 도구 판: Node, vitest, React Testing Library, user-event, jsdom 판은 Source lockfile 의 기존 고정 판을 따른다.

S4a 주: 원문의 「TASK-0b 작성 시점」 은 이 계획의 TASK-0d 작성 시점이다(lite 이고 인수 시험 경로가 QA 소유라 TASK-0b 대신 TASK-0d 가 쓴다, INDEX N절). 루트 `node_modules` 에 `next`·`server-only` 가 없고 `apps/web` 에만 있으면 앞 에픽 시험처럼 `vi.mock('@/node_modules/server-only/index.js', …)` 꼴로 대체한다(`test/acceptance/seo-geo-aeo/golden-body-text.test.ts`). env 시험이 이 꼴이 서는지 본다.

## 3. 테스트 계획 5절(회귀 보존)

원본: 같은 파일 5절

> - 앞 에픽의 결제 화면·판매 분기·결과 화면 순서 인수 시험(epic-20261104·global-launch·open-to-unlock·result-expectation-gap 테스트 계획의 결과 화면·결제 화면 TC): 기대값을 고치지 않는다. 시험 도우미가 모드 값을 넣지 않으면 결제 모드라 지금과 같은 렌더다(ADR-0037 2.10). 같은 CIC-0002 가 돌려 결제 모드가 그대로인지 TC-ad-open-global-001 과 함께 막는다.
> - epic-20261102·type-intro-pages-32·omikuji-draw GA4 TC: 고치지 않는다. `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 의 키 전체 집합을 고정해 견주는 기존 단언이 있으면 이벤트를 더하는 task 가 같은 커밋에서 그 집합에 네 이벤트 이름만 더한다.
> - 해요체 검사(ADR-0029 `listKoreanScreenSentences`): 출처 목록에 `adUnlock.*` 가 더해질 뿐 기존 문장의 기대값은 그대로다. 출처 목록을 글자로 견주는 시험이 있으면 그 항목을 더하는 task 가 같은 커밋에서 이 에픽 항목만 더한다.
> - `assembleResultBody`·`ResultBodyProps` 를 부르는 기존 시험: 새 칸이 선택 칸이라 기대값 그대로다. `PaidSlotContent` 값 목록을 고정해 견주는 단언이 있으면 `'reward_card'` 만 더한다.
> - 구매 기록·포트원 결제 시험: 이 에픽은 구매 표와 결제 코드를 고치지 않아 기대값 그대로다(TC-ad-open-global-008 이 구매 행 불변을 함께 본다).
> - 기존 응답 타입·저장소 인터페이스(`Store`·`PurchaseStore`·`ReactionStore`·`DrawStore`)를 통째로 견주는 시험: 칸이 늘지 않아 기대값 그대로다(ADR-0037 2.10).

S4a 주: 원문은 「더하는 task 가 같은 커밋에서」 시험 기대값을 더하라고 한다. 인수 시험 경로는 QA 소유라 엔지니어 task 가 고칠 수 없다(sdlc-plan 처리 절차 4). 그래서 인수 시험 경로 안의 기대값 갱신(이벤트 키 집합에 네 이름, 해요체 출처 목록에 `adUnlock.*`, `PaidSlotContent` 값 목록에 `'reward_card'`)은 진입 웨이브에서 TASK-0d 가 먼저 하고, `apps/web/**/__tests__/` 의 비인수 단위 시험 기대값은 그 값을 바꾸는 엔지니어 task(해요체 TASK-0a, 이벤트·`PaidSlotContent` TASK-2)가 같은 PR 에서 한다. 이벤트 키 집합 갱신은 TASK-2 머지 전까지 CIC-0002(비필수)에서 red 다.

## 4. 테스트 계획 N절 엔지니어 확인 요청의 답(S4a)

1. 판매 불가 안내 표지: `CheckoutUnavailable` 이 Key `ux.global_launch.04.product_name`·`ux.global_launch.04.terms_link`·`ux.global_launch.04.refund_link` 를 단다(`apps/web/components/global-launch/ux-key.ts` `uxKeyGL`). 표지는 `[data-ux-key="ux.global_launch.04.product_name"]` 로 쓴다.
2. 결과·궁합 시드와 화면 도우미: `resultPageElement`·`matchPageElement` 는 `apps/web/components/global-launch/__tests__/sale-screens.tsx`(입력 `SaleScreenInput & { id }`), `checkoutPageElement` 는 `apps/web/test-support/epic-20261104/checkout.ts` 와 `integration_test/acceptance/global-launch/support/guide-entry.ts` 에 있다. 시드 도우미 이름·인자는 TASK-0a 기록(`impl/TASK-0a.md` (다))을 따른다.
3. 구매 저장소 시험 구현: `createMemoryPurchaseStore(seed)`(`apps/web/server/purchases/memory-purchase-store.ts`). 산 결과 리포트 자리는 `ReportArea`(`apps/web/components/open-step/ReportArea.tsx`)이고 표지 Key 는 TASK-0a 기록 (라)를 따른다.
4. 결제 안내 카드·결제 버튼 Key: TASK-0a 기록 (마).
5. `ReportSection` 제목 칸: TASK-0a 기록 (바).
6. `RewardUnlockPanel` 은 `fetchImpl` 을 주지 않으면 부를 때마다 `globalThis.fetch` 를 쓰고 `waitForGrant` 의 기본 `sleep`·`now` 는 `setTimeout`·`Date.now` 다(TASK-2 2절에 적었다).
7. 모듈 자리: `TrackOnFirstView` `apps/web/components/analytics/TrackOnFirstView.tsx`, `renderWithConsent` `test/acceptance/epic-20261102/support/consent-render.ts`, `installGtagProbe` `apps/web/lib/analytics/__tests__/gtag-probe.ts`, `resetAnalyticsForTest` `apps/web/lib/analytics/client.ts`.
8. `RewardCard`·`RewardUnlockScreen` 은 패널에 드라이버를 넘기지 않고 패널이 `rewarded-ad` 모듈의 `gptRewardedAdDriver` 를 기본값으로 읽는다(TASK-2 2절). 그래서 1절 「드라이버 넣기」 의 모듈 대역 꼴이 선다.
9. 사이트 공통 틀: TASK-0a 기록 (사).
