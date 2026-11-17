# TASK-3 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-3(결과·궁합·결제 화면에 갈래 판정을 잇는 통합 흐름)이 따르는 ADR-0037 절과 TC 원문을 옮긴 사본이다. 6절 시그니처 전문과 갈래 판정 순수 함수는 `context/TASK-0a.md` 2.2·3절, Source 자리(결제 화면 판매 판정 호출부·시험 진입점)는 같은 파일 5절, 화면 명세는 `brief.md` 4.1·4.2 다. 인용은 원문 그대로이고 S4a 주는 따로 적는다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0037-ad-unlock-ssv.md | e64690db8596e31365e18d765706c0a65572bf3e |
| epics/ad-open-global/test-plan.md | 6d9e11bbb9712b660f0e6a8d7d7b97c8c1f2f599 |

## 1. ADR-0037 2.1 결제 모드에서 이 에픽이 하는 일

원본: `decisions/adr/0037-ad-unlock-ssv.md` 2.1

> - 읽는 곳은 동적 렌더 페이지(결과·궁합·두 결제 화면)와 광고 열기 API 셋뿐이다. 정적 페이지는 읽지 않는다. 그래서 빌드 값이 아니라 Worker 환경값만 바꿔 켜고 끈다(재빌드 없음). 광고 단위 경로는 비밀이 아니다(브라우저가 GPT 에 넘긴다).
> - 결제 모드에서 이 에픽 코드가 하는 일은 「요청에 광고 열기 쿠키가 있으면 그 기록을 한 번 읽는다」 뿐이다(REQ-ad-open-global-006). 쿠키가 없으면 저장소를 부르지 않고, 읽기가 throw 하면 기록이 없는 것으로 보고 서버 로그 한 줄만 남긴다. 그래서 쿠키가 없는 결제 모드 응답은 이 에픽 전과 같은 함수·같은 인자로 그려진다(AC-ad-open-global-001). 결제 모드에서는 GPT 를 불러오는 컴포넌트가 응답에 없다.

## 2. ADR-0037 2.2 화면 갈래(페이지 쪽)

원본: 같은 파일 2.2

> 서버 쪽 읽기 `loadMonetizationSlot(product, subjectId)`(server-only)가 요청 쿠키의 브라우저 토큰(2.3), `getPurchaseStore().findBySubject`, `findActiveUnlock`, `getMonetizationConfig()`, `systemClock` 으로 위 함수를 부른다.
>
> 각 화면이 갈래를 쓰는 자리:
>
> - 결과 화면 `/[locale]/result/[id]`·궁합 화면 `/[locale]/match/[id]`: `unchanged` 면 지금 렌더 그대로다. `ad_offer`·`ad_unlocked` 면 유료 안내 자리(ADR-0029 `paid_slot`, 궁합은 `LockedMatchBody` 의 `paidSlot`)에 `RewardCard`(UX-01)를 둔다. 이때 `PurchaseGuideCard`·`StickyBuyBar` 와 영어 판매 꺼짐 처리(`salesOffSlot`)를 그리지 않는다. …
> - 결제 화면 `/[locale]/result/[id]/checkout`(luck-deep)·`/[locale]/match/[id]/checkout`(match-deep)(ADR-0029 `premiumCheckoutPath`): 페이지가 ADR-0012 판매 판정(`getSaleContext`·`resolveSaleOffer`)보다 먼저 갈래를 본다. `ad_offer` 면 `RewardUnlockScreen`(UX-02 default), `ad_unlocked` 면 `AdOpenedDetail`(UX-02 opened)을 그리고 판매 판정을 부르지 않는다. 그래서 en 해외 접속·`GLOBAL_SALES` 꺼짐에서도 `CheckoutUnavailable`(판매 불가 안내)이 없다(REQ-ad-open-global-004, AC-ad-open-global-005). `unchanged` 면 지금 렌더(`CheckoutScreen` 이나 `CheckoutUnavailable`, 산 결과의 지금 처리) 그대로다. 새 주소를 만들지 않는다.
> - 광고 갈래 응답은 결제 요소(가격, 미성년자 결제 안내, 결제 전 안내 접힘, 환불 정책 링크, 구매자 칸, 제한 사실 띠, 동의 칸, 결제 버튼, 결제 실패 표시, 판매 불가 안내)를 담지 않는다. 그 컴포넌트를 렌더 트리에 두지 않는 것이고 CSS 로 숨기지 않는다. `checkout_view` 는 `CheckoutScreen` 안에만 있어 광고 갈래에서는 나지 않는다.
> - `AdOpenedDetail` … 본문은 이 서버 렌더가 `loadReportSections(product, subjectId, locale)`(와 match-deep 이면 `loadMatchPaidItems`)를 불러 담는다. 그래서 상세 본문이 응답에 드는 길은 「확정 구매(ADR-0001)」 와 「`ad_unlocked` 판정」 둘뿐이고 광고 열기 API 응답은 본문을 싣지 않는다(AC-ad-open-global-003).
> - 결과·궁합 opengraph 이미지(ADR-0001 `OPEN_STEP_GUARDED_ROUTES`)는 쿠키 문맥이 없어 바꾸지 않는다. 광고로 연 브라우저라도 이미지에 본문이 들지 않는다.

S4a 주: 두 결제 라우트는 `checkoutPageContent`(`apps/web/components/checkout/checkout-page.tsx:148`)를 부르고 판매 판정은 그 안 155행이다. 광고 갈래는 그 판정보다 앞에 둔다(그 함수 머리나 두 라우트). luck-deep 결제 라우트의 `?product=year-deep|week-deep` 기간 상품 갈래는 바꾸지 않는다. 결과 화면의 유료 안내 자리 조립은 `apps/web/app/[locale]/result/[id]/page.tsx` 228~319행 근처(`paidSlotInputOf`·`assembleResultBody`·`stickyBuyBarShown`)다. `assembleResultBody` 의 `monetization` 칸과 `ResultBody` 의 `rewardCard` 칸은 TASK-2 가 더했다.

## 3. ADR-0037 2.3 브라우저 토큰(페이지 쪽)

원본: 같은 파일 2.3

> - 브라우저 저장소만 믿고 본문을 보내지 않는다. 열기 기록의 정본은 서버 표이고 쿠키는 그 표를 찾는 열쇠다(PRD N절).
> - 쿠키를 지우거나 다른 브라우저면 토큰이 달라 열기 기록이 없다(REQ-ad-open-global-003).

## 4. ADR-0037 2.7 영어판

원본: 같은 파일 2.7

> - 2.2 판정이 ADR-0012 판매 판정보다 먼저라 en 해외 접속(US·DE 등)·`GLOBAL_SALES` 꺼짐에서도 광고 갈래가 그려진다. 결과 화면 en 은 판매 꺼짐 때 유료 안내 자리를 빼던 처리(UXDR-0018·0020, `salesOffSlot: 'omit'`) 대신 그 자리에 `RewardCard` 를 둔다. 결제 모드에서는 ADR-0012·0014·0021 판정 그대로다.
> - 결제 시작(`startCheckout`)·결제 진입 판정(`isPaidSaleOpenFor`·`paidEntryOpenForLocale`)은 바꾸지 않는다. 광고 모드에서는 그 진입 요소가 응답에 없을 뿐이다.
> - 영어 문구는 UX-01·02 3절 en 칸 그대로이고 상세 본문은 ADR-0014 의 영어 리포트 문장이다.

S4a 주: `isPaidSaleOpenFor` 는 ADR 문장이 이름을 든 것이고 Source 에 그 이름이 없을 수 있다(e2-e3-54-23 TASK-19 선례). 바꾸지 않는 대상이므로 찾지 못해도 이 task 일은 그대로다.

## 5. 시험 진입점 `adUnlockScreenElement`

원본: 같은 파일 6절(`apps/web/test-support/ad-unlock.ts`)

> ```text
> export interface AdUnlockScreenInput { screen: 'result' | 'match' | 'detail'; product: PremiumProduct; subjectId: string; locale: AppLocale; country?: string | null; salesOpen?: boolean; mode: 'pay' | 'ad' | 'unset'; adUnlockToken?: string | null; now?: Date; stores?: { adUnlock?: AdUnlockStore; purchases?: PurchaseStore }; driver?: RewardedAdDriver }
> export function adUnlockScreenElement(input: AdUnlockScreenInput): Promise<JSX.Element>   // 운영 route 전체를 그 모드·쿠키·시계·접속 나라로 렌더(ADR-0012 resultPageElement·ADR-0029 checkoutPageElement 와 같은 꼴). detail 은 product 의 결제 화면 주소
> ```

S4a 주: 앞 에픽 진입점 `resultPageElement`·`matchPageElement`(`apps/web/components/global-launch/__tests__/sale-screens.tsx`)·`checkoutPageElement`(`apps/web/test-support/epic-20261104/checkout.ts`)가 접속 나라·판매 스위치를 넣는 꼴을 그대로 따른다. 모드·쿠키·저장소·시계는 `loadMonetizationSlot` 의 `deps` 로 넘기고 `process.env` 를 바꾸지 않는다(ADR 7절 전제). 운영 경로가 `deps` 를 받지 않으면 페이지가 부르는 모듈 함수(`getMonetizationConfig`·`getAdUnlockStore`·`getPurchaseStore`·쿠키 읽기)를 이 진입점 안에서 대신하는 꼴로 둔다.

## 6. TC 원문

원본: `epics/ad-open-global/test-plan.md` 2절 (git_blob `6d9e11bbb9712b660f0e6a8d7d7b97c8c1f2f599`). 1절 공통 규칙은 `context/TASK-0d.md` 1절.

### TC-ad-open-global-001 결제 모드(설정 없음·pay·단위 경로 없는 ad)에서 결과·궁합·결제 화면이 같은 결제 요소를 그리고 이 에픽 Key·광고 스크립트가 0이다
verifies: AC-ad-open-global-001; oracle: integration; baseline: green

> - 전제: 이 시험 파일은 이 에픽의 새 모듈을 import 하지 않는다(구현 전에도 돈다). 앞 에픽 시험 도우미 ADR-0012 `resultPageElement`·`matchPageElement`, ADR-0029 `checkoutPageElement` 와 `seedSubject` 만 쓴다. 문맥 셋: (ㄱ) `process.env.MONETIZATION_MODE`·`AD_REWARDED_UNIT_PATH` 를 지운 문맥, (ㄴ) `MONETIZATION_MODE='pay'`, (ㄷ) `MONETIZATION_MODE='ad'` 이고 `AD_REWARDED_UNIT_PATH` 가 없는 문맥(ADR-0037 2.1 은 단위 경로 없는 ad 를 결제 모드로 본다). 끝에서 환경 값을 되돌린다. 시스템 시각 `T0`. 화면: ko·en 의 개인 결과·궁합 결과 화면과 두 결제 화면(luck-deep·match-deep). en 은 접속 나라 `US`·해외 판매 꺼짐(앞 에픽 시험이 넣는 방식 그대로)으로 한 번, ko 는 접속 나라 `KR` 로 한 번이다. 쿠키는 넣지 않는다.
> - 동작: 화면마다 세 문맥에서 같은 결과 ID 로 렌더해 HTML 을 얻는다.
> - 관측 결과: 화면마다 세 문맥의 HTML 이 글자 하나까지 같다. 모든 HTML 에 이 에픽 Key 가 0개이고 `GPT_SRC` 와 `AD_HOST_RE` 일치가 0개이며 `광고 보고 열기`·`Watch an ad to unlock` 이 0번 나온다. ko 개인 결과·궁합 결과 화면에 결제 안내 카드 Key 가 1개이고 그 카드에 `PRICE_RE` 일치가 1개 이상이다. ko 두 결제 화면에 결제 버튼 Key 가 1개이고 `청약철회` 가 1번 이상 나온다. en 두 결제 화면에 판매 불가 안내 표지가 1개이고 결제 버튼 Key 가 0개다. en 결과 화면은 결제 안내 카드 Key 가 0개다(UXDR-0018 의 빼기 규칙 그대로).

### TC-ad-open-global-002 광고 모드의 구매·기록 없는 결과에는 광고 열기 제안과 보상 고지만 있고 결제 요소가 없으며 누르기 전 광고 요청 0건, 누른 뒤 1건이다
verifies: AC-ad-open-global-002; oracle: widget

> - 전제: `adModeEnv('ad')` 가 `MONETIZATION_MODE: 'ad'` 와 `AD_UNIT_PATH_PATTERN` 에 맞는 단위 경로를 담는지 먼저 본다. `NOTICE_KO`·`WATCH_KO` 가 `AD_UNLOCK_MESSAGES_KO.rewardNotice`·`.watchButton` 과 같은지 먼저 본다. `seedSubject` 로 개인 결과 `R`·궁합 결과 `M` 을 만든다(ko). 저장소 `createMemoryAdUnlockStore()`, 구매 기록 없음, 쿠키 없음, `now = T0`.
> - 동작: (1) `adUnlockScreenElement({ screen, product, subjectId, locale: 'ko', mode: 'ad', now: T0 })` 를 `screen` = `result`(R, luck-deep)·`match`(M, match-deep)·`detail`(R luck-deep, M match-deep) 네 경우로 렌더해 HTML 을 jsdom 문서에 넣는다. 같은 네 경우를 `mode: 'pay'` 로도 렌더해 1절 「결제 요소를 세는 범위」 의 거짓 통과 막기를 본다. (2) 대역 없는 문서에 `<RewardUnlockScreen product="luck-deep" subjectId={R} locale="ko" unitPath={광고 단위 경로} ... messages={AD_UNLOCK_MESSAGES_KO} />` 를 RTL 로 렌더한다. 패널 드라이버는 기본값(`gptRewardedAdDriver`)이고 `fakeAdServer` 를 놓는다. 누르기 전 `document.querySelectorAll('script[src="' + GPT_SRC + '"]')` 수와 `fakeAdServer` 요청 수를 적고 `02.watch_button` 을 한 번 누른 뒤 같은 수를 적는다. 그 script 요소에 `error` 이벤트를 보내 흐름을 끝낸다. (3) 같은 화면을 `fakeRewardedAdDriver('no_fill')` 를 넘긴 `RewardUnlockPanel`(screen `01`)로 렌더해 누르기 전·뒤 `calls.length` 를 적는다.
> - 관측 결과: (1) 결과·궁합 화면에 `01.reward_card` 가 1개이고 그 안에 `01.reward_notice`(글 `NOTICE_KO`)·`01.watch_button`(`button`, 글 `WATCH_KO`)이 각 1개다. 결제 화면 주소 두 경우에 `02.reward_block` 이 1개이고 그 안에 `02.reward_notice`(글 `NOTICE_KO`)·`02.watch_button`(글 `WATCH_KO`)이 각 1개이며 `02.detail_body` 가 0개다. 네 HTML 모두 결제 안내 카드 Key·결제 버튼 Key 가 0개이고 `GPT_SRC` 가 0번이며, `bodyText` 에 `PRICE_RE` 일치가 0개, `PAY_TERMS` 낱말이 0개다. 결제 모드로 렌더한 같은 네 화면의 `bodyText` 에는 `PRICE_RE` 일치가 1개 이상이다. (2) 누르기 전 GPT script 0개·요청 0건, 누른 뒤 GPT script 정확히 1개이고 `POST /api/ad-unlock/requests` 1건이다. (3) 누르기 전 `calls.length` 0, 누른 뒤 1 이고 그 `customData` 가 `HEX32` 에 맞는다.

### TC-ad-open-global-003 서명이 맞는 SSV 콜백 뒤에만 상세 본문이 응답에 실리고 위조·재전송·같은 거래 다른 요청·늦은 콜백은 열기 기록과 보상 건수를 늘리지 않는다
verifies: AC-ad-open-global-003; oracle: integration

> - 전제: 1절 「저장소 셋」·「광고 열기 요청」·「SSV 콜백」·「상세 본문 표지」. `signer = await createTestSsvSigner()`. `AD_REQUEST_GRANT_WINDOW_MINUTES` 가 60 인지 먼저 본다. `seedSubject` 로 ko 개인 결과 `R`.
> - 동작: 저장소마다 `clockAt(T0)` 으로 (1) 쿠키 없이 `adReq({ product: 'luck-deep', subjectId: R, locale: 'ko' })` 를 보낸다. 받은 토큰 `t`·요청 ID `q`. (2) `t` 로 `handleAdRequestStatus(_, q)` 를 부르고 `adUnlockScreenElement({ screen: 'detail', product: 'luck-deep', subjectId: R, locale: 'ko', mode: 'ad', adUnlockToken: t, now: T0, stores: { adUnlock: store } })` 를 렌더한다(브라우저 완료 신호만 온 상태. 서버는 콜백을 받지 않았다). (3) `ssv(signer.badSignatureQuery({ customData: q, transactionId: 'tx-1' }))`. (4) `ssv(signer.signedQuery({ customData: q, transactionId: 'tx-1' }))`. 그 뒤 (2) 의 상태 조회와 렌더를 다시 한다. (5) (4) 와 같은 쿼리를 한 번 더 보낸다. (6) 새 요청 `q2` 를 만들고 `transactionId: 'tx-1'` 로 서명한 `customData: q2` 콜백을 보낸다. (7) 새 요청 `q3` 을 `T0` 에 만들고 시계를 `T0 + 61분` 으로 옮겨 `transactionId: 'tx-3'` 콜백을 보낸다. (8) `custom_data` 가 요청 ID 꼴이 아닌(`'not-a-request'`) 맞는 서명 콜백을 보낸다. 단계마다 `listUnlockRows()`·`listRewardCounts()` 를 적는다.
> - 관측 결과: (1) 200·`status: 'created'`, `q` 와 `t` 가 `HEX32` 에 맞고 `setCookie` 이름이 `AD_UNLOCK_COOKIE` 다. (2) 상태가 `pending` 이고 렌더 HTML 의 상세 본문이 0줄이며 `02.reward_block` 이 1개다. 열기 행·건수 행이 0개다. (3) 403·`code: 'bad_signature'` 이고 행이 0개 그대로다. (4) 200·`status: 'granted'` 이고 상태가 `granted`, 열기 행이 정확히 1개(`token: t`, `product: 'luck-deep'`, `subjectId: R`)이며 건수 행이 `{ kstDay: DAY0, product: 'luck-deep', locale: 'ko', count: 1 }` 하나다. 다시 렌더한 HTML 에 상세 본문이 보이고 `02.reward_block` 이 0개다. 처리기 응답 본문(1·2·4)에는 구획 제목 글이 하나도 없다(본문은 페이지 렌더에만 실린다). (5)·(6)·(8) 모두 200·`status: 'ignored'` 이고 (7) 도 200·`ignored` 다. (5)~(8) 뒤에도 건수 합이 1, `q` 로 연 열기 행 1개 그대로이고 `q2`·`q3` 의 요청 상태가 `granted` 가 아니다.

### TC-ad-open-global-005 광고로 연 브라우저는 29일 뒤 광고 없이 다시 열고 31일 뒤와 다른 브라우저는 광고 제안을 보며 브라우저에 남는 값에 개인정보가 없다
verifies: AC-ad-open-global-004; oracle: integration

> - 전제: 1절 「저장소 셋」·「결과 시드」·「열기 만들기」·「상세 본문 표지」. `seedSubject({ product: 'luck-deep', birth: '1990-03-15', name: '테스트이름', place: '부산광역시', locale: 'ko' })` 로 결과 `R`. `UNLOCKED_KO` 가 `unlockedNoteText(AD_UNLOCK_MESSAGES_KO, new Date('2026-12-31T03:00:00.000Z'), 'ko')` 와 같은 꼴인지(날짜 `2026년 12월 31일`) 먼저 본다.
> - 동작: 저장소마다 (1) 쿠키 없이 `openWithAd` 로 `R`(luck-deep, ko)을 `T0` 에 열고 받은 토큰을 A 로 둔다. 받은 `setCookie` 문자열 전체를 적는다. (2) 광고 모드에서 토큰 A 로 `screen: 'detail'`·`'result'` 를 `now: T29` 로 렌더한다. (3) 같은 것을 `now: T31` 로 렌더한다. (4) 토큰 `TOKEN_B` 로, 그리고 쿠키 없이 `now: T29` 로 두 화면을 렌더한다. (5) `rememberFreshGrant({ product: 'luck-deep', subjectId: R }, storage)` 를 메모리 `Storage` 대역에 부르고 그 대역의 모든 키·값을 적는다.
> - 관측 결과: (2) 결제 화면 주소에 상세 본문이 보이고 `02.unlocked_note` 글이 `UNLOCKED_KO('2026년 12월 31일')` 이며 `02.reward_block`·`02.watch_button` 이 0개다. 결과 화면에 `01.unlocked_note`(같은 글)·`01.view_detail`(글 `VIEW_DETAIL_KO`, `href` 가 그 결제 화면 주소)이 각 1개이고 `01.watch_button` 이 0개다. (3) 결제 화면 주소에 `02.reward_block` 이 1개이고 상세 본문이 0줄이며 결과 화면에 `01.watch_button` 이 1개다. (4) 두 경우 모두 (3) 과 같다. (1) 의 쿠키 값이 `HEX32` 에 맞고 속성에 `HttpOnly`·`SameSite=Lax`·`Max-Age=2592000` 이 있다. (1) 의 쿠키 문자열과 (5) 의 키·값 어디에도 `PII` 글이 0번 나온다.

### TC-ad-open-global-006 광고 모드이고 해외 판매가 닫힌 en 해외 접속에서 판매 불가 안내 대신 영어 광고 열기 제안이 보이고 맞는 콜백 뒤 영어 상세 본문이 보인다
verifies: AC-ad-open-global-005; oracle: integration

> - 전제: 1절 「저장소 셋」·「열기 만들기」·「상세 본문 표지」. `NOTICE_EN`·`WATCH_EN` 이 `AD_UNLOCK_MESSAGES_EN.rewardNotice`·`.watchButton` 과 같은지 먼저 본다. `seedSubject` 로 en 개인 결과 `R` 과 궁합 결과 `M`. 구획 제목은 `loadReportSections(product, id, 'en')` 에서 얻고 같은 구획의 ko 제목과 다른지 먼저 본다(같은 구획이면 대조에서 뺀다).
> - 동작: 접속 나라 `US`·`DE`, 상품 luck-deep(R)·match-deep(M) 네 짝마다 (1) 거짓 통과를 막으려고 같은 문맥을 `mode: 'pay'` 로 `screen: 'detail'` 렌더한다. (2) `mode: 'ad'`, `salesOpen: false`, `locale: 'en'` 으로 `screen: 'detail'` 을 렌더한다. (3) 저장소마다 `openWithAd(…, 'en', T0)` 로 연 토큰으로 (2) 를 다시 렌더한다.
> - 관측 결과: (1) 판매 불가 안내 표지가 1개다(문맥이 정말 판매가 닫힌 판이다). (2) 판매 불가 안내 표지가 0개이고 `02.reward_block` 이 1개, `02.reward_notice` 글이 `NOTICE_EN`, `02.watch_button` 글이 `WATCH_EN` 이며 결제 버튼 Key 가 0개이고 `bodyText` 에 `PRICE_RE` 일치가 0개다. 상세 본문이 0줄이다. (3) 상세 본문이 보이고 그 안에 en 구획 제목이 모두 있으며 ko 구획 제목(대조에 남은 것)이 0개다. `02.unlocked_note` 글이 `UNLOCKED_EN('December 31, 2026')` 이다. 건수 행에 `locale: 'en'` 행이 생긴다.

### TC-ad-open-global-008 구매로 연 결과는 광고 모드에서도 광고 제안 없이 열리고 모드를 바꿔도 구매 기록이 그대로이며 광고로 연 브라우저는 결제 모드로 되돌린 뒤에도 결제 버튼 없이 상세를 본다
verifies: AC-ad-open-global-007; oracle: integration

> - 전제: 1절 「저장소 셋」·「열기 만들기」·「상세 본문 표지」. 구매 저장소는 앞 에픽 시험이 쓰는 `PurchaseStore` 시험 구현(5절 확인 요청 3)에 `paymentConfirmedAt: T0`·`refundedAt: null` 인 luck-deep 구매 하나를 넣는다(결과 `P`). `hasSettledPurchase` 가 그 기록에 참인지 먼저 본다. 구매 없는 결과 `S`. `VIEW_DETAIL_KO` 가 `AD_UNLOCK_MESSAGES_KO.viewDetail` 과 같은지 먼저 본다.
> - 동작: (1) 구매 저장소의 전체 행을 `JSON.stringify` 로 적는다. (2) `P` 를 `mode` 차례 `pay` → `ad` → `pay` 로 `screen: 'result'`·`'detail'` 렌더하고 단계마다 (1) 처럼 적는다. `ad` 단계에서 쿠키 없이 `adReq({ subjectId: P })` 도 보낸다. (3) 저장소마다 `S` 를 광고 모드에서 `openWithAd(토큰 A, 'luck-deep', S, 'ko', T0)` 로 연 뒤 `mode: 'pay'`, `now: T29`, 토큰 A 로 `screen: 'detail'`·`'result'` 를 렌더한다.
> - 관측 결과: (2) `ad` 단계의 두 화면에 이 에픽 Key 가 0개이고(광고 제안 없음) `pay` 단계와 같은 산 결과 리포트 자리(ADR-0001 `ReportArea` 표지, 5절 확인 요청 3)가 1개다. `adReq` 응답이 200·`status: 'already_open'` 이고 요청 행이 생기지 않는다. 네 번 적은 구매 행이 글자 하나까지 같다. (3) 결제 화면 주소에 상세 본문이 보이고 `02.unlocked_note` 가 1개이며 결제 버튼 Key 가 0개이고 `bodyText` 에 `PRICE_RE` 일치·`청약철회` 가 0개다(같은 `S` 를 기록 없이 결제 모드로 렌더한 `bodyText` 에는 `PRICE_RE` 일치가 1개 이상이다). 결과 화면에 `01.unlocked_note`·`01.view_detail`(글 `VIEW_DETAIL_KO`)이 각 1개이고 결제 안내 카드 Key 가 0개다. 응답 HTML 에 `GPT_SRC` 가 0번이다.

S4a 주: TC-008 (2) 의 `adReq` 는 기본 deps 의 `purchases` 를 그 구매 저장소로 넘긴다. `handleAdRequest` 의 「이미 열림」 판정은 TASK-0a 가 채웠다.

## 7. ADR-0037 2.11 가운데 이 task 와 닿는 것

원본: 같은 파일 2.11

> 배포 체크리스트는 Source `.planning/epics/ad-open-global/deploy-checklist.md`(경로는 ADR-0020·0030·0035 와 같은 가정)이고 항목마다 상태(확인됨·해당 없음·미확인), 확인 시각(오프셋이 붙은 ISO 8601), 근거를 적는다.

S4a 주: 체크리스트 파일을 만드는 일은 이 계획의 task 가 아니다(TC·AC 가 없고 omikuji-draw 는 머지 뒤 사람이 따로 옮겼다, PR #642). INDEX N절 「사람 대기」 에 적었다.
