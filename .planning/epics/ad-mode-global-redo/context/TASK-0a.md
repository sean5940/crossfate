# context TASK-0a — ad-mode-global-redo

워커가 읽는 정본 사본이다. 워커는 Product 저장소를 읽지 못한다. 사본마다 원본 경로와 입력 매니페스트의 `git_blob` 을 적었다.

## 1. 원본

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0061-ad-fallback-early-close.md | ecc2342b2a37a668954fd50aa0e988adcb7d92f6 |
| epics/ad-mode-global-redo/test-plan.md | 42ce510b6cee08eb023b27504b5fcbfd1a68f2f0 |
| epics/ad-mode-global-redo/ux/screens/UX-ad-mode-global-redo-01.md | 80732d1fbf0b5b445ee9e956e06927f6fc134980 |
| epics/ad-mode-global-redo/ux/screens/UX-ad-mode-global-redo-02.md | 6dca573469fd6ea73cb340e7b34b2dfaed8c1107 |
| epics/ad-mode-global-redo/ux/keys.md | 1a2116690786419e0a86b382be3cb02f067185cf |

## 2. ADR-0061 6절 공개 API 시그니처 (사본, blob ecc2342b)

ADR-0037 6절에서 바뀌거나 더해지는 것만 적는다. 적지 않은 심볼은 ADR-0037 6절(과 discoveries 의 고친 점) 그대로다.

```text
apps/web/lib/analytics/ad-consent.ts   // 새 파일. 부수 효과 없음. 서버·클라이언트 공용
  export type AdConsent = 'granted' | 'denied' | null
  export const AD_CONSENT_COOKIE = 'ad_consent'
  export const AD_CONSENT_EVENT = 'ad-consent'   // window CustomEvent, detail: 'granted' | 'denied'
  export function readAdConsent(cookieString: string): AdConsent   // 'granted'·'denied' 밖의 값은 null
  export function adConsentCookieString(value: 'granted' | 'denied', secure: boolean): string
    // 'ad_consent=<value>; Path=/; Max-Age=15552000; SameSite=Lax' (+ '; Secure')

apps/web/lib/analytics/ad-consent-client.ts   // 새 파일. 'use client' 쪽에서만. window 가 없으면 null·아무것도 안 함
  export function getAdConsent(): AdConsent   // document.cookie 를 readAdConsent 로 읽는다
  export function setAdConsent(value: 'granted' | 'denied'): { persisted: boolean }   // 쿠키를 쓰고 ad-consent 를 낸다. ad-open-global-i2-redo 배너가 부른다
  export function subscribeAdConsent(listener: (value: AdConsent) => void): () => void
  export function resetAdConsentForTest(): void

apps/web/lib/analytics/consent-client.ts   // ADR-0024, 바꾸지 않음. 패널이 부른다
  export function openConsentBanner(returnFocusTo?: HTMLElement | null): void

apps/web/lib/analytics/events.ts
  export interface AnalyticsEventParamMap { /* 기존 그대로 */
    reward_ad_unavailable: { product: PremiumProduct; locale: 'ko' | 'en'; reason: 'no_fill' | 'unsupported' | 'no_consent' } }
  ANALYTICS_EVENT_PARAM_VALUES: reward_ad_unavailable 의 reason → ['no_fill', 'unsupported', 'no_consent']   // 나머지 그대로

apps/web/components/analytics/TrackOnFirstView.tsx   // ADR-0027. 선택 칸 둘만 더한다
  export interface TrackOnFirstViewProps<E extends AnalyticsEventName> { event: E; params: AnalyticsEventParamMap[E]; threshold?: number; children: React.ReactElement; enabled?: boolean; onTracked?: () => void }
    // enabled 가 false 면 관찰하지 않고 children 만 그린다(기본 true). 보낸 직후 onTracked 를 부른다

apps/web/components/ad-unlock/rewarded-ad.ts   // 'use client' 쪽에서만
  export const GPT_SCRIPT_SRC = 'https://securepubads.g.doubleclick.net/tag/js/gpt.js'   // 그대로
  export const AD_READY_TIMEOUT_MS = 8000   // 그대로. prepare 의 준비 대기
  export type RewardedAdUnavailable = { kind: 'unavailable'; reason: 'no_fill' | 'unsupported' }
  export type RewardedAdOutcome = { kind: 'closed_after_grant' } | { kind: 'closed_early' } | RewardedAdUnavailable   // 그대로(show 의 결과. 만료면 no_fill)
  export interface PreparedRewardedAd { kind: 'prepared'; show(): Promise<RewardedAdOutcome>; dispose(): void }   // show 는 한 번만. throw 하지 않는다
  export interface RewardedAdDriver { prepare(input: { unitPath: string; customData: string }): Promise<PreparedRewardedAd | RewardedAdUnavailable> }   // show(input) 를 대신한다. throw 하지 않는다
  export function loadGpt(doc?: Document): Promise<boolean>   // 그대로
  export const gptRewardedAdDriver: RewardedAdDriver   // 2.1 순서. 비맞춤형 광고. 패널 언마운트 때 dispose 로 슬롯을 지운다

apps/web/components/ad-unlock/unlock-state.ts   // 순수
  export type UnavailableReason = 'no_fill' | 'unsupported' | 'no_consent'
  export type RewardUnlockPhase = 'preparing' | 'ready' | 'watching' | 'checking' | 'early_closed' | 'error' | 'offline' | 'unavailable' | 'granted'   // idle·starting 없앰
  export interface RewardUnlockState {
    phase: RewardUnlockPhase; requestId: string | null
    errorReason: 'not_confirmed' | null   // not_finished 없앰
    unavailableReason: UnavailableReason | null
    unavailableTracked: boolean           // 그대로. reward_ad_unavailable 페이지 보기마다 한 번
    offerViewTracked: boolean             // reward_offer_view 페이지 보기마다 한 번
    showWhenPrepared: boolean             // 「다시 보기」·확인 실패 뒤 새 광고면 true
  }
  export type RewardUnlockEvent =
    | { type: 'consent_denied' } | { type: 'consent_granted' }
    | { type: 'request_created'; requestId: string } | { type: 'already_open' }
    | { type: 'prepared' } | { type: 'prepare_unavailable'; reason: 'no_fill' | 'unsupported' }
    | { type: 'press' } | { type: 'ad_shown' } | { type: 'ad_outcome'; outcome: RewardedAdOutcome }
    | { type: 'grant_result'; result: WaitResult | 'not_granted' }
    | { type: 'server_failed' } | { type: 'network_failed' }
    | { type: 'retry' } | { type: 'rewatch' } | { type: 'offer_viewed' } | { type: 'unavailable_tracked' }
  export const INITIAL_REWARD_UNLOCK: RewardUnlockState   // phase 'preparing', 표시 셋 false
  export function rewardUnlockReducer(state: RewardUnlockState, event: RewardUnlockEvent): RewardUnlockState
    // ready 밖에서 press 는 상태를 바꾸지 않는다. 준비 중 network_failed·server_failed 는 unavailable(unsupported)
    // closed_early 뒤 grant_result 'not_granted' → early_closed. consent_granted 는 unavailable(no_consent) 에서만 preparing
  export function retryPlan(state: RewardUnlockState): 'prepare_again' | 'rewatch' | 'check_same_request' | 'none'
    // unavailable(no_fill·unsupported) → prepare_again, early_closed → rewatch, error·offline → check_same_request, 그 밖 → none

apps/web/components/ad-unlock/messages.ts   // 값은 UX-ad-mode-global-redo-01·02 3절과 UX-ad-open-global-01·02 3절 표와 글자까지 같다
  export interface AdUnlockMessages {
    rewardNotice: string; watchButton: string; browserNote: string; checking: string
    failNotConfirmed: string; failOffline: string
    unavailable: string                 // 값이 빈 재고(no_fill) 문구로 바뀐다
    unavailableUnsupported: string; unavailableNoConsent: string; changeConsent: string
    endNotice: string; preparing: string; earlyClose: string; rewatch: string
    retry: string; unlockedNote: string; viewDetail: string
  }   // failNotFinished 없앰
  export function unavailableText(messages: AdUnlockMessages, reason: UnavailableReason): string
  // AD_UNLOCK_MESSAGES_KO·AD_UNLOCK_MESSAGES_EN·getAdUnlockMessages 는 이름·시그니처 그대로

apps/web/components/ad-unlock/ux-key.ts
  export type AdUnlockRedoElement = 'end_notice' | 'preparing_message' | 'early_close_message' | 'rewatch_button' | 'consent_change'
  export function uxKeyRedo(screen: AdUnlockScreen, element: AdUnlockRedoElement): string   // 'ux.ad_mode_global_redo.<NN>.<element>'
  export const AD_UNAVAILABLE_REASON_ATTR = 'data-ad-unavailable-reason'
  // AdUnlockElement·uxKeyAd 그대로

apps/web/components/ad-unlock/RewardUnlockPanel.tsx   // 'use client'
  export interface RewardUnlockPanelProps { screen: AdUnlockScreen; product: PremiumProduct; subjectId: string; locale: AppLocale; unitPath: string; messages: AdUnlockMessages; detailHref: string; driver?: RewardedAdDriver; fetchImpl?: typeof fetch; adConsent?: () => AdConsent }   // adConsent 기본 getAdConsent
  export function RewardUnlockPanel(props: RewardUnlockPanelProps): JSX.Element
    // (동작은 TASK-1. context/TASK-1.md 3절)

apps/web/components/ad-unlock/RewardCard.tsx, RewardUnlockScreen.tsx   // 서버 컴포넌트
  // props 그대로. 패널을 TrackOnFirstView 로 감싸던 것을 없앤다(reward_offer_view 는 패널 안 ready 묶음이 보낸다)

// 고치는 기존 파일(시그니처는 그대로, 값만 바뀐다)
apps/web/i18n/ko/adUnlock.json, apps/web/i18n/en/adUnlock.json   // 새 칸 일곱, unavailable 값 바꿈, failNotFinished 뺌

// 시험 대역(인수 시험이 쓴다)
apps/web/test-support/ad-unlock.ts
  export type FakeAdScript = 'closed_after_grant' | 'closed_early' | 'no_fill' | 'unsupported'   // 그대로
  export function fakeRewardedAdDriver(script: FakeAdScript | readonly FakeAdScript[]): RewardedAdDriver & { calls: { unitPath: string; customData: string }[]; shows: number }
    // calls 는 prepare 호출(광고 요청)마다 한 줄. 배열이면 prepare 호출마다 차례로. no_fill·unsupported 는 prepare 에서 끝나고 나머지는 show() 결과다
  export interface AdUnlockScreenInput { /* ADR-0037 칸 그대로 */; adConsent?: 'granted' | 'denied' | null }   // 넣지 않으면 null
  export function seedAdConsentForTest(value: 'granted' | 'denied' | null): void   // document.cookie 의 ad_consent 를 쓰거나 지운다. ad-consent 이벤트는 내지 않는다
  // adModeEnv·adUnlockScreenElement·GPT_SCRIPT_SELECTOR·createTestSsvSigner·seedAdUnlockForTest 그대로

// 시험(비인수, 필수 게이트)
apps/web/components/ad-unlock/__tests__/unlock-state.test.ts
  it: 'reward unlock reducer redo transitions'   // 2.2 표의 전이와 retryPlan
apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts
  it: 'ad unlock messages match spec'   // 그대로 이름, 기대값을 이 에픽 3절 표로 바꾼다
apps/web/lib/analytics/__tests__/ad-consent.test.ts
  it: 'ad consent cookie read and write'   // readAdConsent·adConsentCookieString
```

TASK-0a 에서 이 사본과 달라도 되는 것(일시, TASK-1 이 맞춘다): `RewardUnlockPhase`·`RewardUnlockState`·`RewardUnlockEvent`·`retryPlan` 은 지금 꼴을 유지한다. `RewardedAdDriver` 는 `prepare` 와 함께 옛 `show(input)` 를 선택 칸으로 남긴다. `AdUnlockMessages` 는 `failNotFinished` 를 남긴다. 리듀서·패널 동작은 바꾸지 않는다.

## 3. ADR-0061 2.3·2.4·2.7 (사본, blob ecc2342b)

### 2.3 광고 동의를 읽는 자리

- 광고 동의는 새 모듈 `apps/web/lib/analytics/ad-consent.ts`(서버·클라이언트 공용, 부수 효과 없음)와 `ad-consent-client.ts`('use client')가 맡는다. ADR-0024 의 `consent.ts`·`consent-client.ts` 와 같은 꼴이다.
  - 쿠키 `ad_consent=granted|denied`(Path=/, 180일, SameSite=Lax, https 면 Secure). 값은 `'granted' | 'denied' | null` 이고 그 밖의 값은 `null` 이다.
  - 바뀜은 `window` CustomEvent `ad-consent`(detail `granted`·`denied`)로 알린다.
  - 패널이 읽는 자리는 `getAdConsent()` 하나다.
- `denied` 일 때만 GPT 를 부르지 않고 `unavailable`(`no_consent`)로 간다. `null`(광고 항목이 아직 없는 지금)은 ADR-0037 2.4 대로 비맞춤형 요청을 하고 진행한다.
- 광고 항목과 지역별 동의 메시지는 ad-open-global-i2-redo 가 만든다(PRD N절 범위 나눔). 그 에픽은 이 모듈의 쓰는 쪽(`setAdConsent`)을 동의 배너에 잇기만 한다. 읽는 쪽 시그니처는 바꾸지 않는다.
- 「동의 바꾸기」 는 ADR-0024 `openConsentBanner(returnFocusTo)` 를 부른다. 패널은 마운트 동안 `subscribeAdConsent` 로 바뀜을 듣는다. `no_consent` 상태에서 `granted` 가 오면 페이지를 새로 열지 않고 2.1 의 준비를 시작한다. 시험은 `setAdConsent('granted')` 로 바뀜을 흉내 낸다. 배너가 열렸는지는 ADR-0024 의 `analytics-consent-open` 이벤트나 배너 Key 로 본다.

### 2.4 문구와 까닭 표지

- `unavailable_message` 요소에 `data-ad-unavailable-reason="no_fill|unsupported|no_consent"` 를 단다(상수 `AD_UNAVAILABLE_REASON_ATTR`). 인수 시험은 이 속성으로 까닭을 가르고 글은 메시지 값과 견준다.
- `AdUnlockMessages`(ADR-0037 2.8)를 이렇게 바꾼다. 값은 UX-ad-mode-global-redo-01·02 3절 표와 글자까지 같다. 메시지 사전 `apps/web/i18n/<locale>/adUnlock.*` 에 두고 ko·en 을 같은 task 에서 채운다.
  - `unavailable` 은 칸 이름을 그대로 두고 값을 빈 재고 문구로 바꾼다(no_fill 전용).
  - 새 칸 일곱: `unavailableUnsupported`·`unavailableNoConsent`·`changeConsent`·`endNotice`·`preparing`·`earlyClose`·`rewatch`.
  - `failNotFinished` 는 없앤다. 그 갈래는 `early_closed`(`earlyClose`)가 대신한다.
  - ko 새 값은 ADR-0029 해요체 검사 출처(`listKoreanScreenSentences`)에 그대로 든다(`AD_UNLOCK_MESSAGES_KO` 를 이미 출처로 쓴다).
- UX Key 는 화면 명세와 `keys.md` 그대로다. 앞 에픽 Key(`ux.ad_open_global.<NN>.*`)는 `uxKeyAd` 로 글자 그대로 단다. 새 요소 다섯(`end_notice`·`preparing_message`·`early_close_message`·`rewatch_button`·`consent_change`)은 `uxKeyRedo` 가 `ux.ad_mode_global_redo.<NN>.<element>` 로 만든다.

### 2.7 응답 타입과 시험 대역

- 서버 API 응답 타입과 저장소 인터페이스는 바꾸지 않는다.
- 바뀌는 것은 클라이언트 타입이다: `RewardedAdDriver`·`RewardedAdOutcome`·`RewardUnlockPhase`·`RewardUnlockState`·`RewardUnlockEvent`·`AdUnlockMessages`. 같은 모듈을 부르는 비인수 단위 시험은 그 타입을 바꾸는 task 가 같은 커밋에서 고친다.
- `fakeRewardedAdDriver(script)` 는 인자와 반환의 `calls` 를 그대로 둔다. `calls` 는 `prepare` 호출(광고 요청) 기록이다. `show()` 횟수를 보는 `shows` 를 더한다.
  - 각본 값의 뜻: `no_fill`·`unsupported` 는 `prepare` 에서 끝난다. `closed_after_grant`·`closed_early` 는 `prepare` 가 준비된 광고를 돌려주고 `show()` 가 그 결과로 끝난다. 배열이면 `prepare` 호출마다 차례로 쓴다.
- `AdUnlockScreenInput` 에 선택 칸 `adConsent` 를 더한다. 넣지 않으면 쿠키 없음(`null`)이다. 시험 전용 `seedAdConsentForTest` 와 `resetAdConsentForTest` 를 더한다.

### 2.5 중 이 task 몫

- `reward_ad_unavailable` 의 `reason` 타입과 허용 값(`ANALYTICS_EVENT_PARAM_VALUES`)에 `no_consent` 를 더한다. 매개변수는 `product`·`locale`·`reason` 뿐이다.
- `TrackOnFirstView` 에 선택 칸 `enabled`(기본 true)와 `onTracked` 를 더한다. 선택 칸이라 기존 쓰임은 그대로다.

## 4. 고정 문구 (테스트 계획 1절 사본, blob 42ce510b. 원천은 UX-ad-mode-global-redo-01·02 3절 표)

| 칸 | ko | en |
|---|---|---|
| endNotice | 끝까지 봐야 열려요. 중간에 닫으면 열리지 않아요. | It only unlocks if you watch to the end. Closing it early won't unlock it. |
| watchButton | 광고 보고 열기 | Watch an ad to unlock |
| preparing | 광고를 준비하고 있어요 | Getting an ad ready |
| unavailable | 지금 볼 수 있는 광고가 없어요. 잠시 뒤에 다시 시도해 주세요. | No ad is available right now. Please try again in a moment. |
| unavailableUnsupported | 광고를 불러오지 못했어요. 연결을 확인하고 다시 시도해 주세요. | We couldn't load the ad. Check your connection and try again. |
| unavailableNoConsent | 광고 동의를 하지 않아 광고로 열 수 없어요. 동의를 바꾸면 바로 광고를 볼 수 있어요. | You haven't agreed to ads, so this can't be unlocked with an ad. Change your consent to watch one right away. |
| retry | 다시 시도 | Try again |
| changeConsent | 동의 바꾸기 | Change consent |
| earlyClose | 광고를 끝까지 보지 않아 열리지 않았어요. 다시 보면 열 수 있어요. | The ad was closed before the end, so it didn't unlock. Watch it again to unlock. |
| rewatch | 다시 보기 | Watch again |
| failNotConfirmed | 광고 시청을 확인하지 못했어요. 다시 시도해 주세요. | (ad-open-global 그대로) |

ko `unavailable` 은 지금 json 값과 같다(2026-12-02 S4a 확인). `watchButton`·`retry`·`failNotConfirmed` 와 en 값은 앞 에픽 칸이라 바꾸지 않고, 이 표와 다르면 TASK-0a 가 판정 요약에 적는다(테스트 계획은 이 표 값으로 단언한다).

## 5. UX Key (keys.md 사본 요약, blob 1a211669)

- 이어받은 Key: `ux.ad_open_global.<NN>.<element>` (`uxKeyAd`). 쓰는 요소: `reward_card`(01)·`reward_block`(02)·`reward_notice`·`watch_button`·`unavailable_message`·`retry_button`·`fail_message`·`checking_message`·`browser_note`(02)·`detail_body`(02).
- 새 Key: `ux.ad_mode_global_redo.<NN>.<element>` (`uxKeyRedo`), element 는 `end_notice`·`preparing_message`·`early_close_message`·`rewatch_button`·`consent_change`. `<NN>` 은 `01`(결과 화면 카드)·`02`(상세 풀이 열기 화면).

## 6. Source 사실과 테스트 계획 N절 확인 요청 답 (2026-12-02 S4a 확인)

- 확인 요청 1: 고칠 앞 에픽 TC 는 002·004·007·009 에 더해 005·006 이다. `integration_test/acceptance/ad-open-global/task3-screens.test.ts` 414행(TC-005 `watch01` 1개)·473행(TC-006 `watch02Text`)이 광고 모드 SSR `watch_button` 을 단언한다. 003 은 서버 SSV 판정이라 바뀌지 않는다.
- 확인 요청 2: 있다. `apps/web/server/ad-unlock/memory-store.ts` 에 `listRequestRows`·`listUnlockRows`·`listRewardCounts` 가 있다.
- 확인 요청 3: TASK-1 이 `RewardUnlockPanelProps.adConsent` 기본값을 `getAdConsent` 로 두고 마운트 때 읽는다. `getAdConsent` 는 `document.cookie` 를 `readAdConsent` 로 읽으므로 `seedAdConsentForTest` 가 쓴 쿠키를 그대로 읽는다(TASK-0a 가 이 성질을 단위 시험으로 둔다).
- 확인 요청 4: 낸다. `apps/web/lib/analytics/consent-client.ts` 의 `ANALYTICS_CONSENT_OPEN_EVENT = "analytics-consent-open"` 을 `openConsentBanner(returnFocusTo?)` 가 `window` 에 dispatch 한다.
- 확인 요청 5: 쿠키 인자가 없다. `apps/web/components/result-layout/result-page-element.ts` `resultPageElement(locale, resultId)`, `apps/web/components/global-launch/__tests__/sale-screens.tsx` `resultPageElement`·`matchPageElement(input: SaleScreenInput & { id })`, `apps/web/test-support/epic-20261104/checkout.ts` `checkoutPageElement({ product, subjectId, locale, now?, phase? })`. 그래서 TC-008 흉내 (3) 은 HTML 비교만 남는다.
- 확인 요청 6: 그렇다. `RewardUnlockPanel.tsx` 21행이 `./rewarded-ad` 의 `gptRewardedAdDriver` 를 import 하고 46행 `props.driver ?? gptRewardedAdDriver` 로 쓴다. `vi.mock` 자리는 `components/ad-unlock/rewarded-ad` 다.
- 지금 꼴(바꾸기 전):
  - `unlock-state.ts` phase `"idle"|"starting"|"watching"|"checking"|"error"|"offline"|"unavailable"|"granted"`, `errorReason: "not_confirmed"|"not_finished"|null`, `retryPlan` 은 `"check_same_request"|"new_ad"`.
  - `rewarded-ad.ts` `RewardedAdDriver { show(input: { unitPath; customData }): Promise<RewardedAdOutcome> }`, `loadGpt` 65행, `gptRewardedAdDriver` 166행.
  - `test-support/ad-unlock.ts` `fakeRewardedAdDriver(script)` 는 `show` 를 부를 때마다 각본을 차례로 쓰고 끝 값을 되풀이하며 `calls` 를 쌓는다.
  - `lib/analytics/events.ts` 32행 `type RewardUnavailableReason = "no_fill" | "unsupported";`, 128행 허용 값 `["no_fill","unsupported"]`.
  - `components/analytics/TrackOnFirstView.tsx` 27행 props interface. `RewardUnlockPanel.tsx` 177행이 패널을 `TrackOnFirstView event="reward_offer_view"` 로 감싼다.
  - `apps/web` 어디에도 `ad_consent`·`AdConsent` 가 아직 없다.
- typecheck 범위: 루트 `tsconfig.json` 은 `packages/*` 와 `apps/web` 만 참조한다. 루트 `test/`·`integration_test/` 인수 시험은 CIC-0001 `typecheck` 밖이다.
