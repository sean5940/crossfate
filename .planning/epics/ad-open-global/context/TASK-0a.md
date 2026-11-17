# TASK-0a 설계 사본

S4b 워커는 Product 저장소를 읽지 못하고 ADR·테스트 계획 원문은 검색 색인에 없다. 이 파일은 TASK-0a 가 따르는 ADR-0037 절을 옮긴 사본이고, 6절 시그니처 전문은 나머지 task(TASK-0d·1·2·3)도 이 파일에서 읽는다. 인용(`> `)은 원문 그대로이고 S4a 주는 따로 적는다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0037-ad-unlock-ssv.md | e64690db8596e31365e18d765706c0a65572bf3e |
| epics/ad-open-global/test-plan.md | 6d9e11bbb9712b660f0e6a8d7d7b97c8c1f2f599 |
| epics/ad-open-global/prd.md | d19a6f3c723c757675057d1cf3b9477c7b57aac5 |

화면 명세 3절 문구 표·UX Key 열아홉·UXDR-0030 결정 원문은 `brief.md` 4.1·4.2·4.3 에 있다(승인 묶음 사본).

## 1. ADR-0037 결정 요지(2절 머리)

원본: `decisions/adr/0037-ad-unlock-ssv.md` 2절 (git_blob `e64690db8596e31365e18d765706c0a65572bf3e`)

> **결정**: 서버 환경값 `MONETIZATION_MODE=ad` 와 형식이 맞는 `AD_REWARDED_UNIT_PATH` 가 함께 있을 때만 광고 모드이고 그 밖은 결제 모드다. 결과·궁합 화면의 유료 안내 자리와 두 결제 화면 주소는 서버 컴포넌트가 순수 함수 `resolveMonetizationSlot` 으로 「확정 구매가 있으면 지금 그대로 → 이 브라우저의 유효한 광고 열기 기록이 있으면 열림 → 광고 모드면 광고 열기 제안 → 지금 그대로」 를 고르고 이 판정을 해외 판매 판정보다 먼저 본다. 「광고 보고 열기」 를 누르면 그때 GPT 를 불러오고 `POST /api/ad-unlock/requests` 가 무작위 요청 ID 를 발급해 그 값을 보상형 슬롯의 SSV `custom_data` 로 싣는다. Google 서버의 SSV 콜백(`GET /api/ad-unlock/ssv`)을 서버가 ECDSA 서명으로 확인하면 D1 batch 한 번으로 요청 행을 확정하고 `ad_unlocks` 에 (브라우저 토큰, 상품, 결과) 30일 열기를, `ad_reward_counts` 에 (KST 날짜, 상품, 언어) 건수 하나를 더한다. 브라우저는 상태 API 를 최대 20초 물어 확인을 기다리고, 상세 본문은 확정 구매나 유효한 열기 기록을 본 서버 렌더에만 담긴다.

## 2. 이 task 가 실제 값으로 채우는 절

### 2.1 모드 스위치

> - 자리: Worker 환경값(OpenNext 가 `process.env` 로 넘긴다) 둘. `MONETIZATION_MODE` 가 정확히 `ad` 이고 `AD_REWARDED_UNIT_PATH` 가 `AD_UNIT_PATH_PATTERN`(`/^\/[0-9]+(\/[A-Za-z0-9_.-]+)+$/`, Ad Manager 광고 단위 경로 꼴)에 맞을 때만 `{ mode: 'ad', unitPath }` 다. 하나라도 없거나 틀리면 `{ mode: 'pay', unitPath: null }` 이고 던지지 않는다(`monetizationConfig(env)`). 설정을 잘못 넣으면 결제 모드로 남는 쪽이 안전하다.
> - 결제 모드에서 광고 열기 API 는 409 `ad_mode_off` 로 거절하고 쿠키를 쓰지 않는다. 그래서 스위치를 켜기 전에는 새 쿠키·새 기록이 생기지 않는다.

### 2.2 화면 갈래 판정(순수 함수 부분)

> `resolveMonetizationSlot({ config, purchase, unlock, now })`(순수):
>
> 1. `hasSettledPurchase(purchase)`(`paymentConfirmedAt !== null && refundedAt === null`)면 `unchanged`. 어느 모드든 산 결과는 지금 리포트 자리 그대로다(ADR-0001 `ReportArea`, 광고 제안 없음).
> 2. `unlock !== null && now < unlock.expiresAt` 면 `{ kind: 'ad_unlocked', expiresAt }`. 모드와 상관없다(결제 모드로 되돌린 뒤에도 연다, REQ-ad-open-global-006).
> 3. `config.mode === 'ad'` 면 `{ kind: 'ad_offer', unitPath }`.
> 4. 그 밖은 `unchanged`(결제 모드, 기록 없음).
>
> - 만료 날짜 표시 `formatUnlockUntil(expiresAt, locale)` 는 `Asia/Seoul` 날짜를 ko 「2026년 12월 15일」·en 「December 15, 2026」 꼴로 낸다(`Intl.DateTimeFormat`, UX-01 unlocked).

### 2.3 토큰과 저장소 계약(메모리 저장소가 따르는 판정)

> - 브라우저 토큰: 쿠키 `ad_unlock_token`, 값은 `crypto.getRandomValues` 16바이트의 소문자 hex 32자(`newAdUnlockToken()`). 결과 ID·생년월일·이름·출생지·IP 와 잇지 않는다. 속성은 `HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000`(30일)이고 https 요청이면 `Secure`(ADR-0035 `drawTokenCookieString` 과 같은 판단). 쿠키는 광고 모드의 `POST /api/ad-unlock/requests` 응답만 쓴다. 값이 32자 hex 가 아니면 없는 것으로 보고 새로 준다(`readAdUnlockToken`).
> - SSV 확정(`AdUnlockStore.grant`)은 D1 `batch` 한 번(한 트랜잭션)이다. `grantId` 는 처리마다 새 `crypto.randomUUID()` 다.
>   1. `update or ignore ad_unlock_requests set granted_at = ?1, grant_id = ?2, transaction_id = ?3 where request_id = ?4 and granted_at is null and julianday(created_at) >= julianday(?5)` — `?5` 는 `now − AD_REQUEST_GRANT_WINDOW_MINUTES`(60분). 이미 확정된 요청, 창이 지난 요청, 다른 요청에 쓰인 `transaction_id` 는 바뀌지 않는다.
>   2. `insert into ad_unlocks … select … where grant_id = ?2 on conflict (browser_token, product, subject_id) do update set unlocked_at = excluded.unlocked_at, expires_at = excluded.expires_at` — `?6` 은 `now + 30일`.
>   3. `insert into ad_reward_counts (kst_day, product, locale, reward_count) select ?7, product, locale, 1 from ad_unlock_requests where grant_id = ?2 on conflict (kst_day, product, locale) do update set reward_count = reward_count + 1` — `?7` 은 `kstDateKey(now)`.
>   4. batch 뒤 `select granted_at, grant_id, created_at from ad_unlock_requests where request_id = ?4` 로 결과를 가른다: `grant_id` 가 이번 값이면 `granted`, 행이 있고 이미 확정이면 `duplicate`, 행이 있고 창이 지났으면 `expired_request`, 행이 없으면 `unknown_request`. 1이 `transaction_id` 유일 제약으로 무시됐으면(같은 콜백이 다른 요청 ID 로 다시 옴) `duplicate` 다.
> - 그 밖의 메서드: `createRequest`, `requestStatus(requestId, token, now)`(`pending`·`granted`·`expired`·`not_found`, 토큰이 다르면 `not_found`), `findActiveUnlock(token, product, subjectId, now)`(`expires_at > now`), `purgeRequestsCreatedBefore(cutoff)`, `purgeUnlocksExpiredBefore(cutoff)`, `purgeCountsBefore(kstDay)`, 시험·운영용 `listRequestRows`·`listUnlockRows`·`listRewardCounts`.
> - 보관(PRD N절): 요청 행은 만든 뒤 24시간(`AD_REQUEST_RETENTION_HOURS`), 열기 행은 만료 즉시, 건수 행은 240일(`AD_REWARD_COUNT_RETENTION_DAYS`)이다.
> - 구현은 포트 셋이다: `createD1AdUnlockStore(db)`(SQL 은 여기에만), `createFileAdUnlockStore(dir)`(로컬 파일 저장소, 판정·쓰기 사이에 `await` 없음), 실패 주입이 되는 `createMemoryAdUnlockStore`. `getAdUnlockStore()` 가 `store()` 가 고른 구현 위에 얹는다. 기존 `Store`·`PurchaseStore` 인터페이스는 바꾸지 않는다.

### 2.5 요청 API 두 처리기(요청 발급·상태 조회)

> 모두 deps(저장소·시계·설정·구매 저장소·접근 판정·키 출처)를 받는 순수에 가까운 함수가 핵심이고 route handler 는 그것을 감싼다. 응답은 모두 `Cache-Control: no-store` 다.
>
> - `POST /api/ad-unlock/requests`(`handleAdRequest`):
>   1. `content-type` 이 `application/json` 이 아니면 415 `unsupported_media_type`(다른 출처 폼 전송 막기, ADR-0017).
>   2. 본문 `{ product, subjectId, locale }` 만 읽는다. `product` 가 `PremiumProduct`, `locale` 이 켜진 언어(`ko`·`en`), `subjectId` 가 기존 결과·궁합 ID 꼴이 아니면 400 `invalid_input`.
>   3. `config.mode !== 'ad'` 면 409 `ad_mode_off`(쿠키 없음).
>   4. ADR-0001 `getReportAccess().canView(product, subjectId, request)` 가 거짓이면 403 `forbidden`, 결과가 없으면 404 `not_found`.
>   5. 쿠키 토큰을 읽고(없으면 새로) 확정 구매나 유효한 열기 기록이 이미 있으면 200 `{ status: 'already_open' }`.
>   6. `requestId = newAdRequestId()`(32자 hex)로 `createRequest` 하고 24시간 지난 요청 행을 지운다. 200 `{ status: 'created', requestId }` 와 `Set-Cookie`(토큰). 저장소가 throw 하면 500 `store_failed`.
> - `GET /api/ad-unlock/requests/<requestId>`(`handleAdRequestStatus`): 쿠키 토큰과 요청 ID 로 `requestStatus` 를 읽어 200 `{ status: 'pending' | 'granted' | 'expired' | 'not_found' }`. 요청 ID 꼴이 틀리면 400. 본문·결과 ID 를 싣지 않는다. 다른 브라우저의 요청 ID 를 넣어도 `not_found` 다.

S4a 주: 두 처리기는 TASK-1(서버)·TASK-2(브라우저 흐름의 가짜 서버)·TASK-3(페이지)이 함께 쓰는 값이라 이 task 가 실제로 채운다(`plan-qa-07`). `handleSsvCallback` 과 SSV 서명 확인은 TASK-1 이다. 5단계에서 「확정 구매」 는 `hasSettledPurchase(await purchases.findBySubject(...))` 꼴이고, `findBySubject` 의 실제 이름·인자는 `apps/web/server/purchases/purchase-store.ts` 에서 확인한다.

### 2.8 문구와 Key

> - 고정 문구 `AdUnlockMessages`(`AD_UNLOCK_MESSAGES_KO`·`AD_UNLOCK_MESSAGES_EN`)는 UX-01·02 3절 표와 글자까지 같다: 보상 고지, 광고 버튼, 브라우저 한 줄, 시청 확인 중, 실패 세 갈래(`not_confirmed`·`not_finished`·`offline`), 광고 없음, 다시 시도, 열린 안내 틀(`{date}` 자리), 상세 보기 버튼. 메시지 사전 `apps/web/i18n/<locale>/` 의 `adUnlock.*` 키로 두고 `getAdUnlockMessages(locale)` 가 읽는다. ko 값은 ADR-0029 해요체 검사 출처(`listKoreanScreenSentences`)에 더한다. 상품 이름·소개·미리보기는 지금 상품 문장 그대로다.
> - Key 는 `data-ux-key` 에 `ux.ad_open_global.<NN>.<element>`(keys.md 레지스트리 열아홉)를 단다(`uxKeyAd(screen, element)`).

S4a 주: 문구 값은 `brief.md` 4.1·4.2 「보이는 문구 절 원문」 표다. 열린 안내 틀은 ko `이 브라우저에서 광고로 연 상세 풀이예요. {date}까지 광고 없이 볼 수 있어요.`, en `Unlocked with an ad in this browser. You can see it without ads until {date}.` 이다. 테스트 계획 1절 고정 문구 상수(`NOTICE_KO`·`WATCH_KO`·…·`VIEW_DETAIL_KO`)와 글자가 같아야 한다.

### 2.10 앞 에픽 시험과 반환 타입

> - 기존 HTTP 응답 타입과 기존 저장소 인터페이스(`Store`·`PurchaseStore`·`ReactionStore`·`DrawStore`)에 칸을 더하지 않는다. 새 API 셋과 새 포트만 생긴다.
> - 이벤트 목록을 글자로 견주는 시험이 있으면 이벤트를 더하는 task 가 같은 커밋에서 넷을 더한다. 해요체 검사 출처 목록을 글자로 견주는 시험이 있으면 같은 꼴로 `adUnlock.*` 를 더한다. 그 밖의 앞 에픽 시험 기대값은 고치지 않는다.

## 3. ADR-0037 6절 공개 API 시그니처(전문)

원본: 같은 파일 6절. 나머지 task 도 이 절을 정본 사본으로 읽는다.

> 경로 머리와 디렉터리 가정은 ADR-0016·0035 6절과 같다. `Clock` 은 ADR-0001 6절, `kstDateKey`·`DateKey` 는 ADR-0005 6절, `D1Database` 는 기존 포트(`apps/web/lib/db/d1.ts`), `PremiumProduct`·`PurchaseRecord`·`PurchaseStore`·`getPurchaseStore`·`ReportSection`·`MatchPaidItems`·`loadReportSections`·`loadMatchPaidItems`·`getReportAccess`·`OpenedReport`·`MatchPaidItemsView` 는 ADR-0001 6절(로케일 인자는 ADR-0014), `AppLocale` 은 ADR-0021, `premiumCheckoutPath`·`assembleResultBody`·`ResultBodyProps`·`PaidSlotContent`·`CheckoutScreen`·`AnalyticsEventParamMap`·`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES`·`listKoreanScreenSentences` 는 ADR-0029 6절, `trackEvent` 는 ADR-0024 6절, `TrackOnFirstView` 는 ADR-0027 6절이다. UX Key 는 `data-ux-key` 에 `ux.ad_open_global.<NN>.<element>`(keys.md)를 단다.

```text
apps/web/server/ad-unlock/mode.ts   // 순수
  export type MonetizationMode = 'pay' | 'ad'
  export const MONETIZATION_MODE_ENV = 'MONETIZATION_MODE'
  export const AD_REWARDED_UNIT_PATH_ENV = 'AD_REWARDED_UNIT_PATH'
  export const AD_UNIT_PATH_PATTERN: RegExp   // /^\/[0-9]+(\/[A-Za-z0-9_.-]+)+$/
  export type MonetizationConfig = { mode: 'pay'; unitPath: null } | { mode: 'ad'; unitPath: string }
  export function monetizationConfig(env?: Readonly<Record<string, string | undefined>>): MonetizationConfig   // 2.1. 기본 process.env. 던지지 않는다
  export function getMonetizationConfig(): MonetizationConfig   // monetizationConfig(process.env)

apps/web/server/ad-unlock/slot.ts   // 순수
  export const AD_UNLOCK_REOPEN_DAYS = 30
  export type MonetizationSlot = { kind: 'unchanged' } | { kind: 'ad_unlocked'; expiresAt: Date } | { kind: 'ad_offer'; unitPath: string }
  export function hasSettledPurchase(purchase: PurchaseRecord | null): boolean   // paymentConfirmedAt !== null && refundedAt === null
  export function resolveMonetizationSlot(input: { config: MonetizationConfig; purchase: PurchaseRecord | null; unlock: AdUnlockRecord | null; now: Date }): MonetizationSlot   // 2.2 순서
  export function unlockExpiresAt(unlockedAt: Date): Date   // + AD_UNLOCK_REOPEN_DAYS × 24시간

apps/web/server/ad-unlock/token.ts   // 순수
  export const AD_UNLOCK_COOKIE = 'ad_unlock_token'
  export const AD_UNLOCK_COOKIE_MAX_AGE_S = 2_592_000   // 30일
  export function newAdUnlockToken(): string   // 16바이트 소문자 hex 32자
  export function newAdRequestId(): string   // 16바이트 소문자 hex 32자
  export const HEX32_PATTERN: RegExp   // /^[0-9a-f]{32}$/
  export function readAdUnlockToken(cookieHeader: string | null): string | null   // 32자 소문자 hex 가 아니면 null
  export function adUnlockCookieString(token: string, secure: boolean): string   // 'ad_unlock_token=<v>; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax' (+ '; Secure')

apps/web/server/ad-unlock/store.ts
  export const AD_REQUEST_GRANT_WINDOW_MINUTES = 60
  export const AD_REQUEST_RETENTION_HOURS = 24
  export const AD_REWARD_COUNT_RETENTION_DAYS = 240
  export const AD_REWARD_COUNT_COLUMNS: readonly ['kst_day', 'product', 'locale', 'reward_count']   // ad_reward_counts 의 칸 전부
  export type AdLocale = 'ko' | 'en'
  export interface AdUnlockRequestRow { requestId: string; token: string; product: PremiumProduct; subjectId: string; locale: AdLocale; createdAt: Date; grantedAt: Date | null; transactionId: string | null }
  export interface AdUnlockRecord { token: string; product: PremiumProduct; subjectId: string; unlockedAt: Date; expiresAt: Date }
  export interface RewardCountRow { kstDay: DateKey; product: PremiumProduct; locale: AdLocale; count: number }
  export type AdRequestStatus = 'pending' | 'granted' | 'expired' | 'not_found'
  export type GrantResult = 'granted' | 'duplicate' | 'expired_request' | 'unknown_request'
  export interface AdUnlockStore {
    createRequest(input: { requestId: string; token: string; product: PremiumProduct; subjectId: string; locale: AdLocale; createdAt: Date }): Promise<void>
    requestStatus(requestId: string, token: string, now: Date): Promise<AdRequestStatus>   // 토큰이 다르면 not_found. 창(60분)이 지난 미확정은 expired
    grant(input: { requestId: string; transactionId: string; grantId: string; now: Date }): Promise<GrantResult>   // 2.3 batch 한 번 + 다시 읽기. 실패하면 throw
    findActiveUnlock(token: string, product: PremiumProduct, subjectId: string, now: Date): Promise<AdUnlockRecord | null>   // expires_at > now
    purgeRequestsCreatedBefore(cutoff: Date): Promise<number>
    purgeUnlocksExpiredBefore(cutoff: Date): Promise<number>
    purgeCountsBefore(kstDay: DateKey): Promise<number>
    listRequestRows(): Promise<AdUnlockRequestRow[]>   // 시험·운영 확인용
    listUnlockRows(): Promise<AdUnlockRecord[]>
    listRewardCounts(): Promise<RewardCountRow[]>
  }
  export function getAdUnlockStore(): AdUnlockStore   // apps/web/lib/db/index.ts 의 store() 가 고른 구현 위에 얹는다

apps/web/server/ad-unlock/d1-store.ts
  export function createD1AdUnlockStore(db: D1Database): AdUnlockStore   // 2.3 SQL 이 여기에만 있다. 시험은 sqliteD1() 을 넘긴다
apps/web/server/ad-unlock/file-store.ts
  export function createFileAdUnlockStore(dir: string): AdUnlockStore   // 판정·쓰기 사이에 await 없음
apps/web/server/ad-unlock/memory-store.ts
  export interface MemoryAdUnlockStore extends AdUnlockStore { failNext(method: keyof AdUnlockStore, error?: Error): void }
  export function createMemoryAdUnlockStore(seed?: { requests?: readonly AdUnlockRequestRow[]; unlocks?: readonly AdUnlockRecord[]; counts?: readonly RewardCountRow[] }): MemoryAdUnlockStore

apps/web/server/ad-unlock/ssv.ts
  export const SSV_VERIFIER_KEYS_URL = 'https://www.gstatic.com/admob/reward/verifier-keys.json'
  export interface SsvKey { keyId: string; spkiBase64: string }   // P-256 공개 키
  export interface SsvKeySource { keys(options?: { refresh?: boolean }): Promise<readonly SsvKey[]> }
  export function createFetchSsvKeySource(deps?: { fetchImpl?: typeof fetch; clock?: Clock }): SsvKeySource   // 24시간 메모리 보관, refresh 는 60초에 한 번까지
  export interface SsvCallback { customData: string | null; transactionId: string | null; keyId: string; adUnit: string | null }
  export function parseSsvQuery(rawQuery: string): { signedContent: string; signature: Uint8Array; callback: SsvCallback } | null   // '&signature=' 앞까지가 signedContent. 꼴이 틀리면 null
  export function derToP1363(der: Uint8Array): Uint8Array   // ECDSA DER → r‖s 64바이트. 꼴이 틀리면 throw
  export function verifySsvCallback(rawQuery: string, keys: SsvKeySource): Promise<SsvCallback | null>   // 서명이 맞으면 콜백, 아니면 null. 모르는 key_id 면 refresh 로 한 번 더

apps/web/server/ad-unlock/handlers.ts
  export const AD_REQUESTS_ENDPOINT = '/api/ad-unlock/requests'
  export const AD_SSV_ENDPOINT = '/api/ad-unlock/ssv'
  export type AdRequestErrorCode = 'invalid_input' | 'unsupported_media_type' | 'ad_mode_off' | 'forbidden' | 'not_found' | 'store_failed'
  export type AdRequestResponse = { status: 'created'; requestId: string } | { status: 'already_open' } | { status: 'error'; code: AdRequestErrorCode }
  export type AdRequestStatusResponse = { status: AdRequestStatus } | { status: 'error'; code: 'invalid_input' | 'store_failed' }
  export type SsvResponse = { status: 'granted' | 'ignored' } | { status: 'error'; code: 'invalid_input' | 'bad_signature' | 'store_failed' }
  export interface AdUnlockDeps { store: AdUnlockStore; purchases: PurchaseStore; clock: Clock; config: MonetizationConfig; access: { canView(product: PremiumProduct, subjectId: string, request: Request): Promise<boolean> }; subjectExists(product: PremiumProduct, subjectId: string): Promise<boolean>; keys: SsvKeySource; newRequestId(): string; newToken(): string; newGrantId(): string }   // 기본값: getAdUnlockStore, getPurchaseStore, systemClock, getMonetizationConfig(), getReportAccess(), 기존 결과·궁합 조회, createFetchSsvKeySource(), newAdRequestId, newAdUnlockToken, crypto.randomUUID
  export function handleAdRequest(request: Request, deps?: Partial<AdUnlockDeps>): Promise<{ body: AdRequestResponse; status: 200 | 400 | 403 | 404 | 409 | 415 | 500; setCookie: string | null }>   // 2.5 순서. created 일 때만 setCookie
  export function handleAdRequestStatus(request: Request, requestId: string, deps?: Partial<AdUnlockDeps>): Promise<{ body: AdRequestStatusResponse; status: 200 | 400 | 500 }>
  export function handleSsvCallback(request: Request, deps?: Partial<AdUnlockDeps>): Promise<{ body: SsvResponse; status: 200 | 400 | 403 | 500 }>
  export function jsonNoStore(result: { body: unknown; status: number; setCookie?: string | null }): Response   // JSON, Cache-Control no-store, Set-Cookie

apps/web/app/api/ad-unlock/requests/route.ts
  export async function POST(request: Request): Promise<Response>   // jsonNoStore(await handleAdRequest(request))
apps/web/app/api/ad-unlock/requests/[requestId]/route.ts
  export async function GET(request: Request, ctx: { params: Promise<{ requestId: string }> }): Promise<Response>
apps/web/app/api/ad-unlock/ssv/route.ts
  export async function GET(request: Request): Promise<Response>

apps/web/server/ad-unlock/page-state.ts   // import 'server-only'
  export interface MonetizationPageDeps { store: AdUnlockStore; purchases: PurchaseStore; clock: Clock; config: MonetizationConfig; cookieHeader: string | null }
  export function loadMonetizationSlot(product: PremiumProduct, subjectId: string, deps?: Partial<MonetizationPageDeps>): Promise<MonetizationSlot>   // 쿠키가 없으면 열기 저장소를 부르지 않는다. 읽기 throw 는 기록 없음으로
  export interface AdOpenedDetailView { product: PremiumProduct; title: string; expiresAt: Date; sections: ReportSection[]; paidItems: MatchPaidItems | null }   // 결과 ID·토큰 칸 없음
  export function loadAdOpenedDetail(product: PremiumProduct, subjectId: string, locale: AppLocale, expiresAt: Date): Promise<AdOpenedDetailView>   // loadReportSections(+match-deep 이면 loadMatchPaidItems)

apps/web/components/ad-unlock/ux-key.ts
  export type AdUnlockScreen = '01' | '02'
  export type AdUnlockElement = 'reward_card' | 'reward_block' | 'reward_notice' | 'watch_button' | 'browser_note' | 'checking_message' | 'fail_message' | 'retry_button' | 'unavailable_message' | 'unlocked_note' | 'view_detail' | 'detail_body'   // reward_card·view_detail 은 '01', reward_block·browser_note·detail_body 는 '02' 에서만
  export function uxKeyAd(screen: AdUnlockScreen, element: AdUnlockElement): string   // 'ux.ad_open_global.<NN>.<element>'

apps/web/components/ad-unlock/messages.ts   // 값은 UX-ad-open-global-01·02 3절 표와 글자까지 같다
  export interface AdUnlockMessages { rewardNotice: string; watchButton: string; browserNote: string; checking: string; failNotConfirmed: string; failNotFinished: string; failOffline: string; unavailable: string; retry: string; unlockedNote: string; viewDetail: string }   // unlockedNote 는 '{date}' 자리표시가 든 틀
  export const AD_UNLOCK_MESSAGES_KO: AdUnlockMessages
  export const AD_UNLOCK_MESSAGES_EN: AdUnlockMessages
  export function getAdUnlockMessages(locale: AppLocale): AdUnlockMessages   // apps/web/i18n/<locale>/ 의 adUnlock.*
  export function formatUnlockUntil(expiresAt: Date, locale: AppLocale): string   // Asia/Seoul 날짜. ko '2026년 12월 15일', en 'December 15, 2026'
  export function unlockedNoteText(messages: AdUnlockMessages, expiresAt: Date, locale: AppLocale): string

apps/web/components/ad-unlock/rewarded-ad.ts   // 'use client' 쪽에서만
  export const GPT_SCRIPT_SRC = 'https://securepubads.g.doubleclick.net/tag/js/gpt.js'
  export const AD_READY_TIMEOUT_MS = 8000
  export type RewardedAdOutcome = { kind: 'closed_after_grant' } | { kind: 'closed_early' } | { kind: 'unavailable'; reason: 'no_fill' | 'unsupported' }
  export interface RewardedAdDriver { show(input: { unitPath: string; customData: string }): Promise<RewardedAdOutcome> }   // throw 하지 않는다
  export function loadGpt(doc?: Document): Promise<boolean>   // 한 번만 script 를 단다. 실패하면 false
  export const gptRewardedAdDriver: RewardedAdDriver   // 2.4 순서. 비맞춤형 광고

apps/web/components/ad-unlock/unlock-client.ts   // 'use client' 쪽에서만
  export const AD_GRANT_CONFIRM_TIMEOUT_MS = 20_000
  export const AD_GRANT_POLL_INTERVAL_MS = 1_000
  export type PostAdRequestResult = { kind: 'created'; requestId: string } | { kind: 'already_open' } | { kind: 'server_failed' } | { kind: 'network_failed' }
  export function postAdRequest(input: { product: PremiumProduct; subjectId: string; locale: AppLocale }, fetchImpl?: typeof fetch): Promise<PostAdRequestResult>
  export function getAdRequestStatus(requestId: string, fetchImpl?: typeof fetch): Promise<AdRequestStatus | 'network_failed' | 'server_failed'>
  export type WaitResult = 'granted' | 'not_confirmed' | 'offline'
  export function waitForGrant(requestId: string, deps?: { fetchImpl?: typeof fetch; sleep?: (ms: number) => Promise<void>; now?: () => number; timeoutMs?: number; intervalMs?: number }): Promise<WaitResult>   // 2.6
  export const FRESH_GRANT_KEY = 'ad-unlock:fresh'
  export function rememberFreshGrant(entry: { product: PremiumProduct; subjectId: string }, storage?: Storage): void   // sessionStorage. 실패해도 throw 하지 않는다
  export function takeFreshGrant(product: PremiumProduct, subjectId: string, storage?: Storage): boolean   // 꺼내며 지운다. 맞으면 true

apps/web/components/ad-unlock/unlock-state.ts   // 순수
  export type RewardUnlockPhase = 'idle' | 'starting' | 'watching' | 'checking' | 'error' | 'offline' | 'unavailable' | 'granted'
  export interface RewardUnlockState { phase: RewardUnlockPhase; requestId: string | null; errorReason: 'not_confirmed' | 'not_finished' | null; unavailableReason: 'no_fill' | 'unsupported' | null; unavailableTracked: boolean }
  export type RewardUnlockEvent =
    | { type: 'press' } | { type: 'request_created'; requestId: string } | { type: 'already_open' }
    | { type: 'ad_shown' } | { type: 'ad_outcome'; outcome: RewardedAdOutcome } | { type: 'grant_result'; result: WaitResult | 'not_finished' }
    | { type: 'server_failed' } | { type: 'network_failed' } | { type: 'retry' }
  export const INITIAL_REWARD_UNLOCK: RewardUnlockState
  export function rewardUnlockReducer(state: RewardUnlockState, event: RewardUnlockEvent): RewardUnlockState   // starting·watching·checking 에서 press 는 상태를 바꾸지 않는다
  export function retryPlan(state: RewardUnlockState): 'check_same_request' | 'new_ad'   // 2.6 「다시 시도」 규칙

apps/web/components/ad-unlock/RewardUnlockPanel.tsx   // 'use client'
  export interface RewardUnlockPanelProps { screen: AdUnlockScreen; product: PremiumProduct; subjectId: string; locale: AppLocale; unitPath: string; messages: AdUnlockMessages; detailHref: string; driver?: RewardedAdDriver; fetchImpl?: typeof fetch }
  export function RewardUnlockPanel(props: RewardUnlockPanelProps): JSX.Element
    // Key(<screen>): reward_notice(p), watch_button(button type=button; idle·starting), checking_message(role=status), fail_message(role=alert), unavailable_message(role=status), retry_button(button). 02 는 browser_note(p) 를 버튼 아래에 둔다
    // 01 은 watch_button·retry_button 이 테두리 버튼, 02 는 주 버튼(PRIMARY_BUTTON_CLASS)
    // 이벤트: reward_ad_start(press·새 광고 retry), reward_ad_unavailable(처음 unavailable). granted → rememberFreshGrant 뒤 01 router.push(detailHref), 02 router.refresh()

apps/web/components/ad-unlock/RewardCard.tsx   // 서버 컴포넌트. UX-01
  export interface RewardCardProps { slot: Exclude<MonetizationSlot, { kind: 'unchanged' }>; product: PremiumProduct; subjectId: string; locale: AppLocale; productName: string; intro: string; includes: readonly string[]; messages: AdUnlockMessages; detailHref: string }
  export function RewardCard(props: RewardCardProps): JSX.Element
    // Key(01): reward_card(section) > 상품 이름(h2) → 소개·받는 것 → ad_offer: TrackOnFirstView('reward_offer_view', { product, surface: 'result_card', locale }) 로 감싼 RewardUnlockPanel
    //                                                         → ad_unlocked: unlocked_note(p) + view_detail(a href=detailHref, 테두리 버튼). 이벤트 없음

apps/web/components/ad-unlock/RewardUnlockScreen.tsx   // 서버 컴포넌트. UX-02 default
  export interface RewardUnlockScreenProps { product: PremiumProduct; subjectId: string; locale: AppLocale; unitPath: string; productName: string; intro: string | null; preview: { title: string; desc: string; excerpt: JSX.Element } | null; messages: AdUnlockMessages }
  export function RewardUnlockScreen(props: RewardUnlockScreenProps): JSX.Element
    // h1 상품 이름 → 소개 → 미리보기 카드(ux.epic_20261104.04.preview_card, preview 가 null 이면 없음) → reward_block(div, 테두리·바탕 없음) > TrackOnFirstView('reward_offer_view', { product, surface: 'detail', locale }) 로 감싼 RewardUnlockPanel(screen '02')
    // 결제 요소 컴포넌트(CheckoutScreen·CheckoutOpenStepBlock·CheckoutUnavailable)를 import 하지 않는다

apps/web/components/ad-unlock/AdOpenedDetail.tsx   // 서버 컴포넌트. UX-02 opened
  export interface AdOpenedDetailProps { view: AdOpenedDetailView; locale: AppLocale; messages: AdUnlockMessages; paidItemsLabels?: MatchPaidItemsLabels }
  export function AdOpenedDetail(props: AdOpenedDetailProps): JSX.Element
    // h1 상품 이름 → unlocked_note(p) → detail_body(div) > (paidItems 가 있으면 MatchPaidItemsView) + OpenedReport. AdGrantTracker 를 함께 둔다

apps/web/components/ad-unlock/AdGrantTracker.tsx   // 'use client'
  export function AdGrantTracker(props: { product: PremiumProduct; subjectId: string; locale: AppLocale; storage?: Storage }): null   // 마운트 때 takeFreshGrant 가 true 면 trackEvent('reward_ad_granted', { product, locale }) 한 번

// 고치는 기존 파일(시그니처는 그대로, 선택 칸·값만 는다)
apps/web/components/result-layout/assemble.ts   // ADR-0029
  export type PaidSlotContent = 'guide_card' | 'report_area' | 'sales_off' | 'reward_card' | null
  assembleResultBody(input: { /* 기존 칸 */; monetization?: MonetizationSlot })   // 없으면 unchanged. ad_offer·ad_unlocked 면 paidSlot 'reward_card', 고정 구매 막대 없음
  ResultBodyProps { /* 기존 칸 */; rewardCard?: JSX.Element | null }
apps/web/app/[locale]/result/[id]/page.tsx, apps/web/app/[locale]/match/[id]/page.tsx
  // loadMonetizationSlot(product, id) 가 unchanged 가 아니면 유료 안내 자리에 RewardCard. 그 밖은 지금 그대로
apps/web/app/[locale]/result/[id]/checkout/page.tsx, apps/web/app/[locale]/match/[id]/checkout/page.tsx
  // 판매 판정보다 먼저 loadMonetizationSlot. ad_offer → RewardUnlockScreen, ad_unlocked → AdOpenedDetail(loadAdOpenedDetail), unchanged → 지금 그대로
apps/web/lib/analytics/events.ts
  export interface AnalyticsEventParamMap { /* 기존 그대로 */
    reward_offer_view: { product: PremiumProduct; surface: 'result_card' | 'detail'; locale: 'ko' | 'en' }
    reward_ad_start: { product: PremiumProduct; surface: 'result_card' | 'detail'; locale: 'ko' | 'en' }
    reward_ad_granted: { product: PremiumProduct; locale: 'ko' | 'en' }
    reward_ad_unavailable: { product: PremiumProduct; locale: 'ko' | 'en'; reason: 'no_fill' | 'unsupported' } }
  ANALYTICS_EVENT_PARAMS: reward_offer_view·reward_ad_start → ['product', 'surface', 'locale'], reward_ad_granted → ['product', 'locale'], reward_ad_unavailable → ['product', 'locale', 'reason']
  ANALYTICS_EVENT_PARAM_VALUES: 네 이벤트의 product → ['luck-deep', 'match-deep'], locale → ['ko', 'en'], surface → ['result_card', 'detail'], reason → ['no_fill', 'unsupported']
apps/web/lib/copy/haeyo.ts   // listKoreanScreenSentences 출처에 AD_UNLOCK_MESSAGES_KO 를 더한다
apps/web/i18n/ko/, apps/web/i18n/en/   // adUnlock.* 키(2.8)
apps/web/migrations/<다음 번호>_ad_unlock.sql   // 2.3 표 셋과 색인

// 시험 대역(인수 시험이 쓴다)
apps/web/test-support/ad-unlock.ts
  export interface TestSsvSigner { keySource: SsvKeySource; keyId: string; signedQuery(input: { customData: string; transactionId: string; adUnit?: string; timestampMs?: number }): string; badSignatureQuery(input: { customData: string; transactionId: string }): string }   // 쿼리 문자열('?' 없이). signature·key_id 가 끝
  export function createTestSsvSigner(): Promise<TestSsvSigner>   // WebCrypto 로 만든 P-256 시험 키 쌍
  export type FakeAdScript = 'closed_after_grant' | 'closed_early' | 'no_fill' | 'unsupported'
  export function fakeRewardedAdDriver(script: FakeAdScript | readonly FakeAdScript[]): RewardedAdDriver & { calls: { unitPath: string; customData: string }[] }   // 배열이면 호출마다 차례로
  export function adModeEnv(mode: 'pay' | 'ad' | 'unset'): Readonly<Record<string, string | undefined>>   // ad 는 시험 광고 단위 경로 '/1234567/crossfate_test_rewarded' 를 함께 넣는다
  export interface AdUnlockScreenInput { screen: 'result' | 'match' | 'detail'; product: PremiumProduct; subjectId: string; locale: AppLocale; country?: string | null; salesOpen?: boolean; mode: 'pay' | 'ad' | 'unset'; adUnlockToken?: string | null; now?: Date; stores?: { adUnlock?: AdUnlockStore; purchases?: PurchaseStore }; driver?: RewardedAdDriver }
  export function adUnlockScreenElement(input: AdUnlockScreenInput): Promise<JSX.Element>   // 운영 route 전체를 그 모드·쿠키·시계·접속 나라로 렌더(ADR-0012 resultPageElement·ADR-0029 checkoutPageElement 와 같은 꼴). detail 은 product 의 결제 화면 주소
  export function seedAdUnlockForTest(input: { token: string; product: PremiumProduct; subjectId: string; unlockedAt: Date }, store?: AdUnlockStore): Promise<void>   // 2.3 grant 를 거쳐 기록을 만든다
  export const GPT_SCRIPT_SELECTOR: string   // `script[src="${GPT_SCRIPT_SRC}"]`

// 시험(비인수, 필수 게이트)
apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts
  it: 'ad unlock messages match spec'   // AD_UNLOCK_MESSAGES_KO·EN 이 화면 명세 3절 표 글자와 같다
  it: 'ad unlock der to p1363'   // derToP1363 꼴 변환
  it: 'monetization config defaults to pay'   // 설정 없음·틀린 값·단위 경로 없음이 모두 pay
```

## 4. 6절 심볼의 task 배정(S4a)

| 심볼·파일 | TASK-0a | 채우는 task |
|---|---|---|
| `mode.ts` 전부 | 실제 값 | - |
| `slot.ts` 전부 | 실제 값 | - |
| `token.ts` 전부 | 실제 값 | - |
| `store.ts` 상수·타입 | 실제 값 | - |
| `store.ts` `getAdUnlockStore` | 메모리 저장소를 내는 스텁 | TASK-1(`store()` 가 고른 D1·파일 구현 위로) |
| `memory-store.ts` 전부 | 실제 값(2.3 판정과 같은 결과, `failNext`) | - |
| `d1-store.ts`·`file-store.ts` | 스텁(throw `not implemented`) | TASK-1 |
| `ssv.ts` | 상수·타입은 실제, 함수는 스텁(`parseSsvQuery`·`verifySsvCallback` 은 null, `derToP1363` 은 throw, 키 출처는 빈 목록) | TASK-1 |
| `handlers.ts` 상수·타입·`jsonNoStore`·`handleAdRequest`·`handleAdRequestStatus` | 실제 값(2.5) | - |
| `handlers.ts` `handleSsvCallback` | 스텁(500 `store_failed`) | TASK-1 |
| 라우트 셋 | 두 요청 라우트는 실제(처리기를 감싼다), SSV 라우트는 스텁 처리기를 감싼다 | TASK-1(SSV) |
| `page-state.ts` | 스텁(`unchanged`, 빈 view) | TASK-3 |
| `ux-key.ts`·`messages.ts` 전부, i18n `adUnlock.*`, 해요체 출처 | 실제 값 | - |
| `rewarded-ad.ts` 상수·타입 | 실제 값 | - |
| `rewarded-ad.ts` `loadGpt`·`gptRewardedAdDriver` | 스텁(`unavailable`·`unsupported`) | TASK-2 |
| `unlock-client.ts` 상수·`FRESH_GRANT_KEY`·`rememberFreshGrant`·`takeFreshGrant` | 실제 값 | - |
| `unlock-client.ts` `postAdRequest`·`getAdRequestStatus`·`waitForGrant` | 스텁 | TASK-2 |
| `unlock-state.ts` | 스텁(`INITIAL_REWARD_UNLOCK` 은 실제, 리듀서는 상태를 그대로 돌려준다) | TASK-2 |
| 컴포넌트 다섯(`RewardUnlockPanel`·`RewardCard`·`RewardUnlockScreen`·`AdOpenedDetail`·`AdGrantTracker`) | 스텁(`null`) | TASK-2 |
| `assemble.ts`·`ResultBody` 의 새 선택 칸, `events.ts` 네 이벤트 | 손대지 않는다 | TASK-2 |
| 결과·궁합·결제 화면 라우트 | 손대지 않는다 | TASK-3 |
| 이관 | 손대지 않는다 | TASK-1 |
| `test-support/ad-unlock.ts` `createTestSsvSigner`·`fakeRewardedAdDriver`·`adModeEnv`·`GPT_SCRIPT_SELECTOR` | 실제 값 | - |
| `test-support/ad-unlock.ts` `adUnlockScreenElement`·`seedAdUnlockForTest` | `seedAdUnlockForTest` 는 실제(`createRequest`·`grant` 를 부른다), `adUnlockScreenElement` 는 스텁(빈 `<div />`) | TASK-3(`adUnlockScreenElement`) |
| 비인수 시험 | `messages match spec`·`config defaults to pay` | TASK-1 이 `der to p1363` 을 같은 파일에 더한다 |

S4a 주(시험 키 꼴): `createTestSsvSigner` 의 쿼리는 AdMob SSV 꼴을 따른다. 서명 대상은 `ad_network=…&ad_unit=…&custom_data=<값>&reward_amount=1&reward_item=unlock&timestamp=<ms>&transaction_id=<값>` 이고(키 이름 사전순, 값은 `encodeURIComponent`), 그 뒤에 `&signature=<웹 안전 base64 DER ECDSA>&key_id=<숫자>` 가 붙는다. WebCrypto `sign` 이 내는 IEEE P1363(r‖s) 서명을 DER 로 바꿔 싣는다(DER 변환은 시험 대역 안에만 둔다). `badSignatureQuery` 는 같은 꼴에서 서명 한 바이트를 바꾼 것이다. `keySource.keys()` 는 `[{ keyId, spkiBase64 }]` 하나를 낸다. TASK-1 의 `parseSsvQuery`·`verifySsvCallback` 이 이 꼴을 받아야 한다. 실제 Google 꼴과 다른 점이 확인되면(5절 (가)) 이 대역과 TASK-1 을 같은 꼴로 맞추고 impl 문서에 적는다.

## 5. S4a 가 본 Source 값과 TASK-0a 확인 항목

S4a 가 epic root(HEAD `47b1f59a`)에서 본 값:

- 이관: `apps/web/migrations/` 의 마지막은 `0010_omikuji_draws.sql` 이다. 다음 번호는 `0011` 이다(TASK-1 이 `0011_ad_unlock.sql` 을 쓴다. 머지 때 겹치면 다시 매긴다).
- `assembleResultBody` 는 ADR 가정(`apps/web/components/result-layout/assemble.ts`)과 달리 `apps/web/server/result-view/assemble.ts:73` 에 있고, `paidSlotInputOf`·`insertSectionAfter` 와 함께 결과 화면 `apps/web/app/[locale]/result/[id]/page.tsx` 가 부른다(228·301·319행 근처, `salesOffSlot`·`paidSlotContent`·`stickyBuyBarShown`). `PaidSlotContent` 를 쓰는 곳: `apps/web/components/result-layout/ResultBody.tsx`, `apps/web/components/match/LockedMatchBody.tsx`, `apps/web/components/result-layout/luck-deep-checkout-href.ts`, 두 결과 페이지, `apps/web/test-support/luck-deep-entry-flow.ts`, 비인수 시험 `apps/web/server/result-view/__tests__/assemble.test.ts`·`apps/web/components/result-layout/__tests__/ResultBody.test.tsx`·`apps/web/test-support/__tests__/adr-0029-exports.test.ts`·`apps/web/server/fortune-calendar/match-page-week-gate.test.ts`.
- 결제 화면 판매 판정 호출 자리: 두 결제 라우트가 `checkoutPageContent`(`apps/web/components/checkout/checkout-page.tsx:148`)를 부르고, 그 안에서 `resolveSaleOffer(await getSaleContext(locale), product)`(155행)와 `CheckoutUnavailable`(164행)·`checkoutRoute`(74행, 구매 `purchased` 갈래)를 쓴다. luck-deep 결제 라우트는 `?product=year-deep|week-deep` 이면 기간 상품 결제 화면이라 광고 갈래 대상이 아니다.
- 판매 불가 안내 `CheckoutUnavailable`(`apps/web/components/global-launch/CheckoutUnavailable.tsx`)의 Key 는 `ux.global_launch.04.product_name`·`…04.terms_link`·`…04.refund_link` 이다(`uxKeyGL`).
- 시험 진입점: `resultPageElement`·`matchPageElement`(`apps/web/components/global-launch/__tests__/sale-screens.tsx:93·99`, 입력 `SaleScreenInput & { id }`), 운영 결과 진입 `resultPageElement(locale, resultId)`(`apps/web/components/result-layout/result-page-element.ts:14`), `checkoutPageElement`(`apps/web/test-support/epic-20261104/checkout.ts:30`, 인수 시험 지원 `integration_test/acceptance/global-launch/support/guide-entry.ts:67`).
- 저장소·시계: `store()`(`apps/web/lib/db/index.ts:34`), `sqliteD1()`(`apps/web/lib/__tests__/sqliteD1.ts:66`), `systemClock`(`apps/web/server/time.ts:12`), `kstDateKey`(`apps/web/server/fortune-calendar/kst-period.ts:54`), `getPurchaseStore`(`apps/web/server/purchases/purchase-store.ts:175`), `createMemoryPurchaseStore(seed)`(`apps/web/server/purchases/memory-purchase-store.ts:49`), `createFilePurchaseStore`(같은 폴더 `file-purchase-store.ts:172`). 앞 에픽 쿠키 꼴은 `drawTokenCookieString`(`apps/web/server/omikuji/token.ts:34`).
- 상세 본문: `loadReportSections`·`loadMatchPaidItems`(`apps/web/server/open-step/report-content.ts:59·69`), `getReportAccess`(`apps/web/server/open-step/report-access.ts:15`), `ReportArea`·`OpenedReport`·`MatchPaidItemsView`(`apps/web/components/open-step/`).
- 판매 스위치: `isGlobalSalesOpen`(`apps/web/i18n/config.ts:58`), `getSaleContext`(`apps/web/server/global-launch/access-country-source.ts:18`), `resolveSaleOffer`(`apps/web/server/global-launch/sale-offer.ts:90`), `premiumCheckoutPath`(`apps/web/components/premium/checkout-path.ts:10`).
- 지표: `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES`(`apps/web/lib/analytics/events.ts:44·76`), `trackEvent`·`resetAnalyticsForTest`(`apps/web/lib/analytics/client.ts:98·165`), `installGtagProbe`(`apps/web/lib/analytics/__tests__/gtag-probe.ts:43`), `TrackOnFirstView`(`apps/web/components/analytics/TrackOnFirstView.tsx:50`), `renderWithConsent`(`test/acceptance/epic-20261102/support/consent-render.ts`, omikuji-draw S4a 기록).
- 해요체: `listKoreanScreenSentences`(`apps/web/lib/copy/haeyo.ts:229`).
- CI: `.github/workflows/ci.yml` 에 CIC-0001(다섯 명령)과 CIC-0002(JSON 리포터와 `ultra-acceptance-report` 업로드)가 이미 있다. 이 에픽은 workflow 를 바꾸지 않는다.

TASK-0a 가 확인해 `impl/TASK-0a.md` 와 PR 본문에 한 줄씩 적을 것(ADR N절 「Source 를 읽지 못해 가정으로 둔 것」 과 테스트 계획 N절 확인 요청). 무인 권한으로 볼 수 없는 것(네트워크 문서·운영 응답)은 「확인 못함」 과 그 까닭을 적고 넘어간다. 그 항목 때문에 멈추지 않는다.

- (가) GPT 웹 보상형 슬롯에 SSV `custom_data` 를 싣는 API 와 SSV 콜백 쿼리 칸 이름(Ad Manager 도움말 9116812, GPT 참조), 웹 보상형 SSV 가 `verifier-keys.json` 과 같은 서명 꼴인지. 네트워크로 볼 수 없으면 「확인 못함」 으로 적고 ADR 가정을 따른다(스위치를 켜기 전 운영 점검이 확인한다, ADR 2.11).
- (나) 운영 응답 CSP 를 정하는 코드 자리(`worker.ts`·`next.config`·`middleware`)와 GPT·광고 도메인을 막는지. 코드에서 본 것만 적는다(운영 응답 실측은 하지 않는다).
- (다) 결과·궁합 시드 도우미(테스트 계획의 `seedSubject`)의 실제 이름·자리와 생년월일·이름·출생지 인자, `resultPageElement`·`matchPageElement`·`checkoutPageElement` 의 인자 꼴(접속 나라·판매 스위치).
- (라) `PurchaseStore` 의 결과별 조회 메서드 이름(`findBySubject` 가정)과 `createMemoryPurchaseStore` 시드 꼴, 산 결과 리포트 자리(`ReportArea`)의 표지(Key).
- (마) 궁합 결과 화면 결제 안내 카드 Key 가 `ux.epic_20261104.03.guide_card` 인지, 결제 버튼 Key 가 `ux.open_to_unlock.04.pay_button` 인지.
- (바) `ReportSection` 의 사람이 보는 제목 칸 이름.
- (사) 결과·궁합·결제 화면의 사이트 공통 틀(머리·바닥, 사업자 정보, 약관·환불 정책 링크)이 `header`·`footer` 요소인지. 아니면 그 표지.
- (아) 결과·궁합 존재 확인 함수(`AdUnlockDeps.subjectExists` 기본값)와 결과·궁합 ID 꼴 검사 자리.
- (자) 메시지 사전(`apps/web/i18n/<locale>/`)에 새 이름공간을 더하는 꼴, `listKoreanScreenSentences` 출처 목록과 그것을 글자로 견주는 시험 파일(비인수·인수), `ANALYTICS_EVENT_PARAMS` 키 집합을 글자로 견주는 시험 파일(비인수·인수).
- (차) 파일 저장소 디렉터리와 `store()` 가 D1·파일 구현을 고르는 꼴(`getAdUnlockStore` 가 따를 꼴).

## 6. 이 task 가 따르는 TC 원문

이 task 의 `tested-by`·`authors` 는 비었다(스텁·공용 값 task). 이 task 가 실제로 채우는 값을 머리에서 견주는 TC 와 그 머리 단언은 아래와 같다(원문은 각 구현 task 의 `context/TASK-<n>.md`).

| TC | 머리에서 견주는 이 task 의 값 |
|---|---|
| TC-ad-open-global-002 | `adModeEnv('ad')`, `AD_UNIT_PATH_PATTERN`, `AD_UNLOCK_MESSAGES_KO.rewardNotice`·`.watchButton` |
| TC-ad-open-global-003 | `AD_REQUEST_GRANT_WINDOW_MINUTES` = 60, `HEX32_PATTERN`·`AD_UNLOCK_COOKIE` |
| TC-ad-open-global-004 | `AD_GRANT_CONFIRM_TIMEOUT_MS` = 20000, `AD_GRANT_POLL_INTERVAL_MS` = 1000, `AD_UNLOCK_MESSAGES_KO.checking`·`.failNotConfirmed`·`.failNotFinished`·`.retry` |
| TC-ad-open-global-005 | `unlockedNoteText(AD_UNLOCK_MESSAGES_KO, new Date('2026-12-31T03:00:00.000Z'), 'ko')` |
| TC-ad-open-global-006 | `AD_UNLOCK_MESSAGES_EN.rewardNotice`·`.watchButton` |
| TC-ad-open-global-007 | `AD_UNLOCK_MESSAGES_KO.unavailable`·`.retry` |
| TC-ad-open-global-008 | `hasSettledPurchase`, `AD_UNLOCK_MESSAGES_KO.viewDetail` |
| TC-ad-open-global-010 | `AD_REWARD_COUNT_COLUMNS` |
