# TASK-0a 설계 사본

S4b 워커는 Product 저장소를 읽지 못하고 ADR·테스트 계획 원문은 검색 색인에 없다. 이 파일은 TASK-0a 가 따르는 ADR-0041 절을 옮긴 사본이고, 6절 시그니처 전문은 나머지 task(TASK-0d·1·2·3)도 이 파일에서 읽는다. 인용(`> `)은 원문 그대로이고 S4a 주는 따로 적는다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0041-share-page-burn-sound.md | 4c64d4307e6efb22e3644bcee59e61b80f4b9a43 |
| epics/omikuji-draw-i2/test-plan.md | 4339566a0a04670440d4e088f6aacbc4aa861f20 |
| epics/omikuji-draw-i2/prd.md | 892dfa3e56c4f7ee492bbb612fcd433de3848315 |
| epics/omikuji-draw-i2/analytics-spec.md | f237285f6ae552ac30f4b5f19c01c3f6942de39d |

화면 명세 3절 문구 표·UX Key 레지스트리·UXDR-0033 결정 원문은 `brief.md` 4절에 있다(승인 묶음 사본). 앞 증분 ADR-0035 6절 시그니처는 `.planning/epics/omikuji-draw/context/TASK-0a.md` 3절 사본을 본다(이 ADR 이 「ADR-0035 6절」 이라고 가리키는 심볼).

## 1. ADR-0041 결정 요지(2절 머리)

원본: `decisions/adr/0041-share-page-burn-sound.md` 2절 (git_blob `4c64d4307e6efb22e3644bcee59e61b80f4b9a43`)

> **결정**: 공유 ID 는 결과 화면 서버 렌더가 `ensureShareId` 로 처음 한 번 붙이는 12자 base62 무작위 값이고(같은 뽑기는 늘 같은 ID) 뽑기 기록 표를 바꾸지 않고 새 표 `omikuji_draw_shares` 에 둔다. 결과별 공유 페이지 `/omikuji/s/<공유 ID>` 는 쿠키를 읽지도 쓰지도 않고 그 ID 의 기록만 읽어 그리며 없으면 404 다. 미리보기는 `/omikuji/og/v1/<단계>-<문구 번호>.png` 꼴의 800×400 PNG 를 개발 스크립트로 미리 그려 저장소에 두고 입력 해시 목록으로 문구와 어긋나지 않게 시험이 막는다. 불태우기는 광고 모드이고 흉이고 태우지 않은 뽑기에만 결과 화면이 묶음을 담고, `POST /api/omikuji/burns` 가 준 `burn-<32자 hex>` 요청 ID 를 SSV `custom_data` 로 실어 ADR-0037 의 SSV 처리기가 그 접두로 갈라 `omikuji_burns` 에 태운 시각을 쓸 때만 재가 된다. 소리·진동은 `localStorage` 값 하나로 켜고 뽑기 화면 클라이언트가 HTMLAudioElement·`navigator.vibrate` 로 낸다.

## 2. 이 task 가 실제 값으로 채우는 절

### 2.1 공유 ID 와 기록(ADR 2.2 전문)

> - 공유 ID: `newShareId()` 가 `crypto.getRandomValues` 로 base62(`0-9A-Za-z`) 12자를 거절 표집으로 고른다(약 71비트, `SHARE_ID_PATTERN = /^[0-9A-Za-z]{12}$/`). 뽑기 ID·뽑기 토큰·날짜와 잇지 않는다. 화면 명세 시안의 10자 예시는 꼴 예시다.
> - 붙이는 때: 결과 화면 서버 렌더(`loadResultView`)가 `DrawStore.ensureShareId(drawId, newShareId)` 를 부른다. 한 문장 `insert into omikuji_draw_shares (draw_id, share_id, created_at) values (?1, ?2, ?3) on conflict (draw_id) do nothing` 뒤 `select share_id … where draw_id = ?1` 로 읽는다. 그래서 같은 뽑기에서 몇 번 그려도, 동시에 그려도 같은 ID 다(AC-003 「두 주소의 공유 ID 가 같다」). `share_id` 유일 제약에 걸리면(우연한 충돌) 새 ID 로 두 번까지 다시 하고 그래도 실패하면 throw 한다. 발급 API(`issueDraw`)는 바꾸지 않는다. 공유 페이지는 이 함수를 부르지 않는다.
> - 이관(되돌릴 수 있는 표 추가만): `apps/web/migrations/<다음 번호>_omikuji_draw_shares.sql`. 뽑기 기록 표 `omikuji_draws` 와 `OMIKUJI_DRAW_COLUMNS`(여덟 칸)는 바꾸지 않는다. 앞 증분 TC-omikuji-draw-007 의 「기록 칸 여덟」 이 그대로 선다.
>
>   ```sql
>   create table omikuji_draw_shares (
>     draw_id text primary key,                 -- omikuji_draws.draw_id
>     share_id text not null unique,            -- 12자 base62
>     created_at text not null                  -- UTC 'Z' ISO
>   );
>   ```
>
> - 읽기: `findByShareId(shareId)` 는 `omikuji_draw_shares` 와 `omikuji_draws` 를 `draw_id` 로 이어 그 뽑기 행(`DrawRecord`)을 낸다. 꼴이 틀린 ID 는 저장소를 부르지 않고 null 이다.
> - 보관: `purgeIssuedBefore(cutoff)` 가 같은 batch 에서 지울 뽑기의 공유 행(과 2.6 불태우기 행·요청 행)을 먼저 지우고 뽑기 행을 지운다. 그래서 130일 뒤 공유 주소는 404 다(PRD N절 가정).
> - 파일 저장소는 앞 증분대로 `.data/omikuji-draws.json` 한 파일에 `shares` 배열을 더해 쓴다(앞 증분 발견: 기존 `store.json` 읽기가 모르는 칸을 버린다). 메모리 저장소는 실패 주입을 그대로 받는다.

S4a 주: 다음 이관 번호는 `0012` 다(S4a 가 본 마지막은 `0011_ad_unlock.sql`). 불태우기 이관은 TASK-3 의 `0013` 이다.

### 2.2 공유 주소와 공유 보기(ADR 2.3 가운데 이 task 몫)

> - 주소: `omikujiSharePath(shareId)` = `publicPath('ko', '/omikuji/s/' + shareId)` = `/omikuji/s/<공유 ID>`. 라우트 `app/[locale]/omikuji/s/[shareId]/page.tsx` 는 `locale !== 'ko'` 면 `notFound()` 이고 동적 렌더(`force-dynamic`)다.
> - 공유 주소: `omikujiShareUrl(siteOrigin, shareId)` = `<운영 주소>/omikuji/s/<공유 ID>?utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i2`. `utm_source` 는 PRD REQ-003 값이고 ADR-0034 `tagShareUrl` 은 쓰지 않는다(ADR-0035 2.7 과 같은 까닭). `utm_medium=share` 로 ADR-0034 착지 집계가 공유 갈래로 센다. 뽑기 토큰·뽑기 ID 는 주소에 없다. ADR-0035 6절 `omikujiShareUrl(siteOrigin)` 의 인자가 하나 는다(그 함수를 부르던 곳은 미룬 AC 의 시험뿐이다, 2.10).
> - 페이지가 하는 일: `loadSharedView(shareId)` 가 꼴을 보고 `findByShareId` 로 읽는다. 쿠키를 읽지도 쓰지도 않고 발급·`ensureShareId` 를 부르지 않는다. 그래서 페이지를 열어도 뽑기 기록 행 수와 연 사람의 남은 횟수가 그대로이고 새 브라우저는 「나도 뽑아 보기」 로 간 `/omikuji` 에서 3번으로 시작한다(AC-004). 보기 타입 `OmikujiSharedView` 에 뽑기 ID·토큰·소원 칸이 없어 HTML 에 그 값이 들어갈 길이 없다.

S4a 주: Source `paths.ts` 의 지금 `OMIKUJI_SHARE_QUERY` 는 `utm_campaign=omikuji-draw` 이고 `omikujiShareUrl(siteOrigin)` 은 한 인자다. 이 꼴을 부르는 비인수 시험 `apps/web/server/omikuji/__tests__/omikuji.test.ts` 를 이 task 가 함께 고친다. 옛 인수 시험(`test/acceptance/omikuji-draw/support/render.ts`·`task3-draw-event.test.tsx`)의 호출은 TASK-0d 가 걷는다(루트 `tsconfig.json` 이 `apps/web` 만 참조해 typecheck 가 인수 시험을 보지 않는다).

### 2.3 불태우기 상수와 보이는 조건(ADR 2.6 가운데 이 task 몫)

> - 보이는 조건 `burnOfferVisible({ config, grade, burnedAt })` = `config.mode === 'ad'`(ADR-0037 `getMonetizationConfig()`) && 단계가 `HYUNG_GRADES` && `burnedAt === null`. 결과 화면 서버 렌더가 판정해 참일 때만 `OmikujiBurnBlock` 을 `burnBlock` 자리(「오늘 해 볼 일」 과 저장 버튼 사이)에 둔다. 거짓이면 묶음과 광고 드라이버 import 가 응답에 없다. 공유 페이지에는 모드와 상관없이 없다.
> - `grantBurn` 은 D1 `batch` 한 번이다(ADR-0037 2.3 과 같은 꼴): 1) `update or ignore omikuji_burn_requests set granted_at = ?1, grant_id = ?2, transaction_id = ?3 where request_id = ?4 and granted_at is null and julianday(created_at) >= julianday(?5)`, 2) `insert into omikuji_burns (draw_id, burned_at) select draw_id, ?1 from omikuji_burn_requests where grant_id = ?2 on conflict (draw_id) do nothing`, 3) batch 뒤 요청 행을 다시 읽어 `granted`·`duplicate`·`expired_request`·`unknown_request` 를 가린다. 브라우저 보상 신호·위조·재전송은 태운 기록을 만들 길이 없다(AC-005). 불태우기는 `ad_reward_counts`(상품 칸이 상세 풀이 둘로 묶여 있다)에 세지 않는다. MET-omikuji-draw-i2-04 는 GA4 로만 잰다.
> - 저장소 포트 `OmikujiBurnStore` 를 D1·파일(`.data/omikuji-burns.json`)·메모리 셋으로 둔다. `DrawStore` 는 공유 몫(2.2)만 늘고 불태우기 몫은 이 포트다. 불태우기는 should 이고 ad-open-global 머지에 기대므로 must 화면 task 가 이 포트 없이 끝나게 결과·공유 페이지의 `burnedAt` 읽기는 `burns` 의존성이 없으면 null 로 본다.
> - 문구 검사: 불태우기 묶음·재 상태 고정 문구(`OMIKUJI_BURN_COPY_KO`)에 `BURN_FORBIDDEN_TERMS`(UX-omikuji-draw-i2-02 1절 둘째 목록: 불안 표현 열둘, 재촉 표현 여덟, 운이 바뀐다는 말 넷)와 `\d+\s*(초|분)` 꼴이 0개인지 필수 게이트 시험 `omikuji burn copy` 가 본다. 첫 목록의 「불태우」 는 이 문구에 걸지 않는다(이 문구가 불태우기를 말하는 자리라서다).

S4a 주: 메모리 저장소는 위 `grantBurn` 판정과 같은 결과를 낸다(창은 ADR-0037 `AD_REQUEST_GRANT_WINDOW_MINUTES` 60분). 금지 낱말 목록 원문(테스트 계획 1절 「흉 문구 기준」 과 같다): 불안 「불길」·「재앙」·「화를 입」·「조심하지 않으면」·「큰일」·「위험」·「망하」·「죽」·「사고」·「병」·「저주」·「액운」, 재촉 「지금 바로」·「서둘러」·「남은 시간」·「곧 사라」·「마감」·「놓치」·「오늘만」·「안 태우면」, 운이 바뀐다는 말 「운이 바뀌」·「나쁜 기운」·「씻어」·「막아」.

### 2.4 이벤트 표(ADR 2.9 가운데 이 task 몫)

> - 앞 증분 다섯(`omikuji_draw` 의 `grade`·`draw_index`·`input`·`visit`, `omikuji_share_view`, `omikuji_share` 의 `method`, `omikuji_saju_cta_view`, `omikuji_saju_cta_click`)은 ADR-0035 2.8 그대로이고 보내는 자리와 재전송 막기(`sessionStorage` 새 발급 표시)도 그대로다. AC-008 의 「새로고침하면 0건」 은 그 표시로 선다.
> - 새로 둘: `omikuji_shared_view → { grade }`(2.3), `omikuji_burn_done → { grade }`(2.6).
> - 모든 값이 정해진 셋 안의 글이라 뽑기 토큰·뽑기 ID·공유 ID·시조·풀이·센서 값이 실릴 자리가 없다. 셋 밖 값은 `sanitizeEventParams` 가 보내지 않는다. 동의 전에는 보내지 않고 고르기 전 난 것은 그 페이지 줄에 있다가 허용하면 나간다(ADR-0024).

S4a 주: Source `events.ts` 에는 뽑기 이벤트가 하나도 없다(앞 증분이 미룬 몫). `sanitizeEventParams` 는 허용 표에 없는 이벤트·값을 통째로 버리므로 일곱을 이 task 가 넣는다. 값: `grade` → `OMIKUJI_GRADES`, `draw_index` → `'1'`·`'2'`·`'3'`, `input` → `'shake'`·`'alt'`, `visit` → `OMIKUJI_VISITS`, `omikuji_share.method` → `'image'`·`'link'`·`'native'`(전역 `method` 값 `kakao`·`copy`·`native` 와 달라 `ANALYTICS_EVENT_PARAM_VALUES` 에 이벤트별로 둔다). `reward_*` 확장은 TASK-1 이다.

## 3. ADR-0041 6절 공개 API 시그니처(전문)

원본: 같은 ADR 6절 (git_blob `4c64d4307e6efb22e3644bcee59e61b80f4b9a43`)

> 경로 머리와 디렉터리 가정은 ADR-0016·0035 6절과 같다. `Clock`·`systemClock` 은 ADR-0001 6절, `DateKey`·`kstDateKey` 는 ADR-0005 6절, `D1Database` 는 기존 포트, `publicPath` 는 ADR-0021, `getSiteOrigin` 은 ADR-0009 6절, `legalHref`·`PRIVACY_SLUG`·`pickLegalEdition` 은 ADR-0014 6절, `trackEvent`·`TrackOnMount`·`installGtagProbe` 는 ADR-0024 6절, `TrackOnFirstView` 는 ADR-0027 6절, `AnalyticsEventParamMap`·`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 는 ADR-0024·0029 6절이다. `OmikujiGrade`·`HYUNG_GRADES`·`OmikujiDrawIndex`·`OmikujiVerse`·`DrawRecord`·`DrawStore`(아래에서 는 것 밖)·`verseFor`·`readingSummary`·`omikujiPath`·`omikujiResultPath`·`displayShareUrl`·`readDrawToken`·`OmikujiResultCopy`·`ShareImageSpec`·`buildShareImageSpec`·`renderShareImage`·`saveShareImage`·`OmikujiSaveButton`·`OmikujiSajuCta`·`OmikujiDrawTracker`·`rememberFreshDraw`·`takeFreshDraw` 는 ADR-0035 6절이다. `MonetizationConfig`·`getMonetizationConfig`·`newAdRequestId`·`RewardedAdDriver`·`gptRewardedAdDriver`·`rewardUnlockReducer`·`retryPlan`·`AD_GRANT_*`·`AD_REQUEST_GRANT_WINDOW_MINUTES`·`AdUnlockDeps`·`handleSsvCallback`·`fakeRewardedAdDriver`·`createTestSsvSigner`·`adModeEnv` 는 ADR-0037 6절이다. UX Key 는 `data-ux-key` 에 keys.md 값(`uxkey:` 를 뗀 것)을 단다.

```text
apps/web/server/omikuji/share-id.ts   // 순수
  export const SHARE_ID_LENGTH = 12
  export const SHARE_ID_PATTERN: RegExp   // /^[0-9A-Za-z]{12}$/
  export function newShareId(): string   // crypto.getRandomValues, base62 거절 표집

apps/web/server/omikuji/paths.ts   // 기존 파일. 아래가 늘거나 바뀐다
  export function omikujiSharePath(shareId: string): string   // publicPath('ko', `/omikuji/s/${shareId}`)
  export const OMIKUJI_SHARE_QUERY = 'utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i2'
  export function omikujiShareUrl(siteOrigin: string, shareId: string): string   // siteOrigin + omikujiSharePath(shareId) + '?' + OMIKUJI_SHARE_QUERY. ADR-0035 의 한 인자 꼴을 바꾼다
  export const OMIKUJI_PREVIEW_VERSION = 'v1'
  export const OMIKUJI_PREVIEW_SIZE: { readonly width: 800; readonly height: 400 }
  export function omikujiPreviewPath(grade: OmikujiGrade, verseNo: number): string   // `/omikuji/og/${OMIKUJI_PREVIEW_VERSION}/${grade}-${verseNo}.png`
  export const OMIKUJI_BURNED_PREVIEW_PATH: string   // `/omikuji/og/${OMIKUJI_PREVIEW_VERSION}/burned.png`
  export function formatDrawDateKo(kstDay: DateKey): string   // '2026년 11월 17일에 뽑은 운세'

apps/web/server/omikuji/verses.ts   // 기존 파일. Node 전용 모듈을 import 하지 않는다(2.1)
  export const OMIKUJI_MIN_VERSES_PER_GRADE = 5   // validateOmikujiVerses 가 이 값으로 센다(앞 증분 3)
  export const HYUNG_FORBIDDEN_TERMS: readonly string[]   // UX-omikuji-draw-i2-02 1절 첫 목록(불안 12 + 결제 7). 「원」 앞 숫자는 PRICE_PATTERN
  export const BURN_FORBIDDEN_TERMS: readonly string[]   // 같은 절 둘째 목록(불안 12 + 재촉 8 + 운이 바뀐다는 말 4)
  export const BURN_TIME_PATTERN: RegExp   // /\d+\s*(초|분)/
  export function burnCopyViolations(texts: readonly string[]): readonly string[]   // 걸린 낱말·꼴 목록

apps/web/server/omikuji/draw-store.ts   // 기존 포트에 메서드가 는다. DrawRecord·OMIKUJI_DRAW_COLUMNS 는 그대로
  export interface DrawStore {
    /* ADR-0035 6절 메서드 그대로 */
    ensureShareId(drawId: string, newId?: () => string): Promise<string>   // 2.2. 있으면 그 값, 없으면 넣고 읽는다. 충돌은 두 번까지 다시. 실패하면 throw
    findByShareId(shareId: string): Promise<DrawRecord | null>   // 꼴이 틀리면 저장소를 부르지 않고 null
    listShareRows(): Promise<{ drawId: string; shareId: string; createdAt: Date }[]>   // 시험·운영 확인용
    // purgeIssuedBefore(cutoff) 는 지울 뽑기의 공유 행·불태우기 행·불태우기 요청 행도 같은 batch 에서 지운다(시그니처 그대로)
  }

apps/web/server/omikuji/burn-store.ts
  export const BURN_REQUEST_ID_PATTERN: RegExp   // /^burn-[0-9a-f]{32}$/
  export function newBurnRequestId(): string   // 'burn-' + newAdRequestId()
  export const BURN_REQUEST_RETENTION_HOURS = 24
  export type BurnRequestStatus = 'pending' | 'granted' | 'expired' | 'not_found'
  export type BurnGrantResult = 'granted' | 'duplicate' | 'expired_request' | 'unknown_request'
  export interface OmikujiBurnStore {
    createBurnRequest(input: { requestId: string; drawId: string; token: string; createdAt: Date }): Promise<void>
    burnRequestStatus(requestId: string, token: string, now: Date): Promise<BurnRequestStatus>   // 토큰이 다르면 not_found. 창 60분이 지난 미확정은 expired
    grantBurn(input: { requestId: string; transactionId: string; grantId: string; now: Date }): Promise<BurnGrantResult>   // 2.6 batch 한 번 + 다시 읽기. 실패하면 throw
    findBurn(drawId: string): Promise<Date | null>   // 태운 시각
    purgeBurnRequestsCreatedBefore(cutoff: Date): Promise<number>
    listBurnRequestRows(): Promise<{ requestId: string; drawId: string; token: string; createdAt: Date; grantedAt: Date | null; transactionId: string | null }[]>
    listBurnRows(): Promise<{ drawId: string; burnedAt: Date }[]>
  }
  export function getOmikujiBurnStore(): OmikujiBurnStore   // store() 가 고른 구현 위에 얹는다
apps/web/server/omikuji/d1-burn-store.ts
  export function createD1OmikujiBurnStore(db: D1Database): OmikujiBurnStore   // 2.6 SQL 이 여기에만 있다
apps/web/server/omikuji/file-burn-store.ts
  export function createFileOmikujiBurnStore(dir: string): OmikujiBurnStore   // <dir>/omikuji-burns.json. 판정·쓰기 사이에 await 없음
apps/web/server/omikuji/memory-burn-store.ts
  export interface MemoryOmikujiBurnStore extends OmikujiBurnStore { failNext(method: keyof OmikujiBurnStore, error?: Error): void }
  export function createMemoryOmikujiBurnStore(seed?: { requests?: readonly { requestId: string; drawId: string; token: string; createdAt: Date; grantedAt?: Date | null; transactionId?: string | null }[]; burns?: readonly { drawId: string; burnedAt: Date }[] }): MemoryOmikujiBurnStore

apps/web/server/omikuji/burn.ts
  export const OMIKUJI_BURNS_ENDPOINT = '/api/omikuji/burns'
  export function burnOfferVisible(input: { config: MonetizationConfig; grade: OmikujiGrade; burnedAt: Date | null }): boolean   // 2.6 조건
  export type BurnRequestErrorCode = 'invalid_input' | 'unsupported_media_type' | 'ad_mode_off' | 'not_found' | 'not_hyung' | 'store_failed'
  export type BurnRequestResponse = { status: 'created'; requestId: string } | { status: 'already_burned' } | { status: 'error'; code: BurnRequestErrorCode }
  export type BurnStatusResponse = { status: BurnRequestStatus } | { status: 'error'; code: 'invalid_input' | 'store_failed' }
  export interface BurnDeps { draws: DrawStore; burns: OmikujiBurnStore; clock: Clock; config: MonetizationConfig; newRequestId(): string }   // 기본 getDrawStore, getOmikujiBurnStore, systemClock, getMonetizationConfig(), newBurnRequestId
  export function handleBurnRequest(request: Request, deps?: Partial<BurnDeps>): Promise<{ body: BurnRequestResponse; status: 200 | 400 | 404 | 409 | 415 | 500 }>   // 2.6 순서. 쿠키를 쓰지 않는다
  export function handleBurnStatus(request: Request, requestId: string, deps?: Partial<BurnDeps>): Promise<{ body: BurnStatusResponse; status: 200 | 400 | 500 }>
apps/web/app/api/omikuji/burns/route.ts
  export async function POST(request: Request): Promise<Response>   // ADR-0037 jsonNoStore 꼴
apps/web/app/api/omikuji/burns/[requestId]/route.ts
  export async function GET(request: Request, ctx: { params: Promise<{ requestId: string }> }): Promise<Response>

apps/web/server/ad-unlock/handlers.ts   // ADR-0037 파일. 바뀌는 것만
  export interface AdUnlockDeps { /* ADR-0037 칸 그대로 */; omikujiBurns?: Pick<OmikujiBurnStore, 'grantBurn'> }   // 기본 getOmikujiBurnStore()
  // handleSsvCallback: 서명 확인 뒤 custom_data 가 BURN_REQUEST_ID_PATTERN 이면 omikujiBurns.grantBurn 갈래(2.6), HEX32_PATTERN 이면 지금 갈래, 둘 다 아니면 ignored. 반환 타입 그대로

apps/web/server/omikuji/result-view.ts   // import 'server-only'. 기존 파일
  export interface OmikujiResultView { /* ADR-0035 칸 그대로 */; shareId: string; burned: boolean }   // 토큰·뽑기 ID 칸 없음
  export interface OmikujiPageDeps { store: DrawStore; burns: OmikujiBurnStore | null; clock: Clock; config: MonetizationConfig; cookieHeader: string | null; siteOrigin: string }   // burns 가 null 이면 burnedAt 을 null 로 본다
  export function loadResultView(token: string | null, kstDay: DateKey, drawIndex: OmikujiDrawIndex, deps?: Partial<OmikujiPageDeps>): Promise<OmikujiResultView | null>   // ensureShareId 를 부른다
  export interface OmikujiSharedView { kstDay: DateKey; grade: OmikujiGrade; gradeName: string; sijo: readonly [string, string, string]; readingSummary: string; inkSrc: string; inkAlt: string; burned: boolean; previewPath: string }   // 뽑기 ID·토큰·소원·남은 횟수 칸 없음
  export function loadSharedView(shareId: string, deps?: Partial<OmikujiPageDeps>): Promise<OmikujiSharedView | null>   // 쿠키를 읽지 않는다. ensureShareId·발급을 부르지 않는다

apps/web/components/omikuji/copy.ts   // 기존 파일. 값은 세 화면 명세 3절 표와 글자까지 같다
  export interface OmikujiDrawCopy { /* ADR-0035 칸 그대로 */; soundToggle: '소리·진동 켜기' }
  export interface OmikujiResultCopy { /* ADR-0035 칸 그대로(shareBoxLabel 값은 '친구에게 이 결과 보내기') */ }
  export interface OmikujiBurnCopy { offerTitle: string; notice: string; button: string; checking: string; failNotConfirmed: string; failNotFinished: string; failOffline: string; unavailable: string; retry: string; burning: string; burnedTitle: string; burnedArtAlt: string; burnedNote: string }
  export const OMIKUJI_BURN_COPY_KO: OmikujiBurnCopy
  export interface OmikujiSharedCopy { tryHint: string; tryButton: string; burnedTitle: string; burnedArtAlt: string; burnedNote: string; notFoundTitle: string; notFoundMessage: string; notFoundLink: string; pageTitle(gradeName: string): string; description(gradeName: string): string; burnedPageTitle: string; burnedDescription: string; previewFooter: '교차운세 crossfate.app' }
  export const OMIKUJI_SHARED_COPY_KO: OmikujiSharedCopy

apps/web/components/omikuji/ux-key.ts
  export type OmikujiI2Screen = '01' | '02' | '03'
  export function uxKeyI2(screen: OmikujiI2Screen, element: string): string   // 'ux.omikuji_draw_i2.<NN>.<element>'. element 는 keys.md 레지스트리 값

apps/web/components/omikuji/sound.ts   // 'use client' 쪽에서만
  export const SOUND_PREF_KEY = 'omikuji:sound'
  export const OMIKUJI_SOUND_SRC: { readonly shake: '/omikuji/sound/shake.mp3'; readonly open: '/omikuji/sound/open.mp3' }
  export const SOUND_VOLUME = 0.6
  export const SHAKE_CUE_INTERVAL_MS = 400
  export const SHAKE_VIBRATION_MS = 30
  export const OPEN_VIBRATION_PATTERN: readonly [60, 40, 60]
  export function readSoundPreference(storage?: Storage | null): boolean   // 'on' 이면 true. 실패하면 false
  export function writeSoundPreference(on: boolean, storage?: Storage | null): void   // 실패해도 throw 하지 않는다
  export type SoundCue = 'shake' | 'open'
  export interface SoundPlayer { unlock(): void; play(cue: SoundCue): void }   // play 거부는 삼킨다
  export function createSoundPlayer(doc?: Document): SoundPlayer   // HTMLAudioElement 둘
  export function vibrate(pattern: number | readonly number[], nav?: Navigator): void   // navigator.vibrate 가 없으면 아무것도 하지 않는다
  export interface FeedbackGate { onGauge(value: number, nowMs: number): void; onIssued(): void }   // 켜짐일 때만 SHAKE_CUE_INTERVAL_MS 에 한 번까지 shake·진동, onIssued 에 open·진동
  export function createFeedbackGate(input: { enabled: () => boolean; player: SoundPlayer; nav?: Navigator }): FeedbackGate

apps/web/components/omikuji/SoundToggle.tsx   // 'use client'
  export function SoundToggle(props: { label: string; on: boolean; onChange(on: boolean): void }): JSX.Element   // button type=button(sound_toggle), aria-pressed, 접근 가능한 이름은 늘 label

apps/web/components/omikuji/OmikujiDrawPanel.tsx   // 기존 파일. 바뀌는 것만
  export interface OmikujiDrawPanelProps { /* ADR-0035 칸 그대로 */; sound?: SoundPlayer; storage?: Storage | null }   // 기본 createSoundPlayer(), window.localStorage
    // Key(01): 기다림·실패·다시 시도만 uxKeyI2('01', 'waiting_message' | 'fail_message' | 'retry_button'), 소리 토글 uxKeyI2('01', 'sound_toggle'). 나머지는 ADR-0035 의 ux.omikuji_draw.01.* 그대로
    // 남은 횟수 줄 오른쪽에 SoundToggle(소진 상태에는 없음). 마운트 뒤 readSoundPreference. 켜짐일 때 토글·흔들기 시작·누르고 있기 시작의 처리기 안에서 sound.unlock()
    // 게이지 값이 바뀔 때 gate.onGauge, issued 응답이면 gate.onIssued 뒤 router.replace

apps/web/components/omikuji/OmikujiShareBox.tsx   // 기존 꼴. url 은 omikujiShareUrl(siteOrigin, shareId). Key(02): share_box·share_url·native_share·copy_link
apps/web/components/omikuji/OmikujiResult.tsx   // 서버 컴포넌트. 기존 꼴에서 바뀌는 것만
  export function OmikujiResult(props: { view: OmikujiResultView; shareUrl: string; sajuHref: string; burnBlock?: JSX.Element | null }): JSX.Element
    // view.burned 면 OmikujiBurnedView. 아니면 ADR-0035 차례에 Key 를 uxKeyI2('02', …) 로 달고 todo_line 과 save_image 사이에 burnBlock
    // burnBlock 이 있으면 화선지 판·저장·링크 상자를 OmikujiBurnStage 안에 둔다

apps/web/components/omikuji/OmikujiBurnBlock.tsx   // 'use client'
  export interface OmikujiBurnBlockProps { kstDay: DateKey; drawIndex: OmikujiDrawIndex; grade: OmikujiGrade; unitPath: string; copy: OmikujiBurnCopy; driver?: RewardedAdDriver; fetchImpl?: typeof fetch }
  export function OmikujiBurnBlock(props: OmikujiBurnBlockProps): JSX.Element
    // Key(02): burn_block(section) > burn_offer(h2), burn_notice(p), burn_button(button type=button, 테두리) | burn_checking(role=status, aria-busy) | burn_fail(role=alert) + burn_retry | burn_unavailable(role=status) + burn_retry
    // TrackOnFirstView('reward_offer_view', { product: 'omikuji_burn', surface: 'omikuji_result', locale: 'ko' }) 로 감싼다
    // 누름·새 광고 retry: trackEvent('reward_ad_start', 같은 값) → postBurnRequest → driver.show({ unitPath, customData: requestId }) → rewardUnlockReducer. granted 면 OmikujiBurnStage 에 알린다
apps/web/components/omikuji/burn-client.ts   // 'use client' 쪽에서만
  export type PostBurnResult = { kind: 'created'; requestId: string } | { kind: 'already_burned' } | { kind: 'server_failed' } | { kind: 'network_failed' }
  export function postBurnRequest(input: { kstDay: DateKey; drawIndex: OmikujiDrawIndex }, fetchImpl?: typeof fetch): Promise<PostBurnResult>
  export function waitForBurnGrant(requestId: string, deps?: { fetchImpl?: typeof fetch; sleep?: (ms: number) => Promise<void>; now?: () => number; timeoutMs?: number; intervalMs?: number }): Promise<'granted' | 'not_confirmed' | 'offline'>   // ADR-0037 waitForGrant 와 같은 규칙, 상태 API 만 다르다
apps/web/components/omikuji/OmikujiBurnStage.tsx   // 'use client'
  export const OMIKUJI_BURN_DURATION_MS = 2400
  export const OMIKUJI_BURN_EASING = 'cubic-bezier(0.4, 0, 0.6, 1)'
  export function OmikujiBurnStage(props: { grade: OmikujiGrade; burnedView: JSX.Element; children: React.ReactNode; matchMedia?: (q: string) => MediaQueryList }): JSX.Element
    // phase intact → burning(OMIKUJI_BURN_DURATION_MS, trackEvent('reward_ad_granted', { product: 'omikuji_burn', surface: 'omikuji_result', locale: 'ko' })) → burned(burnedView 를 그리고 burned_title 에 포커스, trackEvent('omikuji_burn_done', { grade }) 한 번)
    // prefers-reduced-motion: reduce 면 burning 을 건너뛴다(reward_ad_granted 는 burned 로 갈 때 보낸다)
apps/web/components/omikuji/OmikujiBurnedView.tsx   // 서버·클라이언트 공용
  export function OmikujiBurnedView(props: { screen: '02' | '03'; copy: { burnedTitle: string; burnedArtAlt: string; burnedNote: string }; ordinal?: string; redraw?: { href: string; label: string } | null; children?: React.ReactNode }): JSX.Element
    // Key(<screen>): burned_title(h1, tabIndex=-1), burned_art(img src='/omikuji/burn/ashes.webp'), burned_note(p). 02 는 redraw 를 주 버튼(redraw Key)으로, 본편 길은 children

apps/web/components/omikuji/OmikujiShared.tsx   // 서버 컴포넌트
  export function OmikujiShared(props: { view: OmikujiSharedView; copy: OmikujiSharedCopy; drawHref: string }): JSX.Element
    // 날짜 줄(p) → grade_name(h1) → result_art(figure) > sijo_chojang·sijo_jungjang·sijo_jongjang(p) + 낙관(aria-hidden) + ink_art(img) → reading_summary(p) → 안내(p) + try_draw(a, 주 버튼). 모두 uxKeyI2('03', …)
    // burned 면 날짜 줄 + OmikujiBurnedView(screen '03') + try_draw. TrackOnMount('omikuji_shared_view', { grade })
apps/web/components/omikuji/OmikujiShareNotFound.tsx   // 서버 컴포넌트
  export function OmikujiShareNotFound(props: { copy: OmikujiSharedCopy; drawHref: string }): JSX.Element   // not_found_title(h1), not_found_message(p), not_found_link(a, 주 버튼)

apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx   // 기존 라우트. 바뀌는 것만
  export async function renderOmikujiResultPage(params: { locale: string; day: string; n: string }, deps?: Partial<OmikujiPageDeps>): Promise<JSX.Element>   // 시험 진입점. default export 가 cookies()·기본 deps 로 부른다
    // burnOfferVisible 이면 OmikujiBurnBlock(unitPath = config.unitPath), 아니면 burnBlock null
apps/web/app/[locale]/omikuji/s/[shareId]/page.tsx   // 새 라우트
  export const dynamic = 'force-dynamic'
  export async function generateMetadata({ params }): Promise<Metadata>   // 2.3 메타. 없으면 robots { index: false }
  export async function renderOmikujiSharedPage(params: { locale: string; shareId: string }, deps?: Partial<OmikujiPageDeps>): Promise<JSX.Element>   // locale !== 'ko' 거나 loadSharedView 가 null 이면 notFound()
  export default async function OmikujiSharedPage({ params }): Promise<JSX.Element>
apps/web/app/[locale]/omikuji/s/[shareId]/not-found.tsx
  export default function NotFound(): JSX.Element   // OmikujiShareNotFound
apps/web/app/[locale]/legal/[slug]/editions/[date]/page.tsx   // 새 라우트(2.8)
  export async function generateMetadata(): Promise<Metadata>   // robots { index: false }
  export default async function LegalEditionPage({ params }): Promise<JSX.Element>   // 그 slug·locale 의 지난 판 가운데 시행일이 date 인 판 글. 없으면 notFound()
apps/web/i18n/legal/editions.ts   // ADR-0014 파일. 늘어나는 것만
  export function legalEditionHref(locale: AppLocale, slug: string, effectiveDate: DateKey): string   // legalHref(locale, slug) + '/editions/' + effectiveDate
  export function findPastEdition(input: { locale: AppLocale; country: string | null; slug: string; effectiveDate: DateKey }): { effectiveDate: DateKey; body: unknown } | null   // 「이전 판」 접힘이 쓰는 데이터. body 꼴은 지금 판 문서 꼴(TASK-0a 가 N절에 적는다)
apps/web/i18n/legal/KR.ko.json   // 개인정보처리방침: updatedAt = D 의 KST 날짜, changeSummary(바뀐 점 한 줄 + 이전 판 링크), 수집 항목·보유 기간 줄, 지난 판 목록에 2026-11-06 판(뽑기 문단 없음)

apps/web/lib/analytics/events.ts   // 기존 파일. 바뀌는 것만
  export interface AnalyticsEventParamMap { /* 기존 그대로 */
    omikuji_shared_view: { grade: OmikujiGrade }
    omikuji_burn_done: { grade: OmikujiGrade }
    reward_offer_view: { product: PremiumProduct | 'omikuji_burn'; surface: 'result_card' | 'detail' | 'omikuji_result'; locale: 'ko' | 'en' }
    reward_ad_start: { product: PremiumProduct | 'omikuji_burn'; surface: 'result_card' | 'detail' | 'omikuji_result'; locale: 'ko' | 'en' }
    reward_ad_granted: { product: PremiumProduct; locale: 'ko' | 'en' } | { product: 'omikuji_burn'; surface: 'omikuji_result'; locale: 'ko' } }
  ANALYTICS_EVENT_PARAMS: omikuji_shared_view·omikuji_burn_done → ['grade'], reward_ad_granted → ['product', 'locale', 'surface']
  ANALYTICS_EVENT_PARAM_VALUES: 두 새 이벤트의 grade → OMIKUJI_GRADES. reward_offer_view·reward_ad_start·reward_ad_granted 의 product 에 'omikuji_burn', surface 에 'omikuji_result'(reward_ad_granted 의 surface 는 이것 하나)
apps/web/lib/copy/haeyo.ts   // listKoreanScreenSentences 출처에 OMIKUJI_BURN_COPY_KO·OMIKUJI_SHARED_COPY_KO·soundToggle 을 더한다

apps/web/migrations/<다음 번호>_omikuji_draw_shares.sql   // 2.2 표
apps/web/migrations/<다음 번호>_omikuji_burns.sql   // 2.6 표 둘과 색인
apps/web/content/omikuji/verses.ko.ts   // 단계마다 뽑을 수 있는 글 5편 이상. 앞 증분 no 는 그대로
apps/web/public/omikuji/og/v1/<grade>-<no>.png, burned.png, manifest.json   // 2.4. 800×400
apps/web/public/omikuji/burn/ashes.webp, char-mask.webp   // 2.6. 1080×1080
apps/web/public/omikuji/sound/shake.mp3, open.mp3   // 2.7

apps/web/scripts/omikuji-preview/render.mts   // 개발 스크립트. package.json "omikuji:previews"
  export interface PreviewSpec { file: string; gradeName: string | null; sijo: readonly [string, string, string] | null; inkFile: string | null; footer: '교차운세 crossfate.app'; version: string }   // 재 상태는 gradeName·sijo·inkFile 이 null
  export function previewSpecs(pool?: Readonly<Record<OmikujiGrade, readonly OmikujiVerse[]>>): PreviewSpec[]   // retired 포함 모든 글 + 재 상태
  export function previewInputHash(spec: PreviewSpec): string   // JSON.stringify(spec) 의 sha256 hex
  // main: satori + @resvg/resvg-js 로 PNG 를 그리고 manifest.json({ [file]: hash })을 쓴다

// 시험 진입점(인수 시험이 쓴다)
apps/web/test-support/omikuji.ts
  export interface OmikujiTestWorld { store: DrawStore; burns: OmikujiBurnStore; clock: Clock & { set(at: Date): void } }
  export function createOmikujiTestWorld(input?: { now?: Date; db?: 'sqlite' | 'memory' | 'file' }): OmikujiTestWorld   // sqlite 는 sqliteD1(), file 은 임시 디렉터리
  export function seedOmikujiDraw(world: OmikujiTestWorld, input: { token: string; kstDay: DateKey; drawIndex: OmikujiDrawIndex; grade: OmikujiGrade; verseNo: number }): Promise<DrawRecord>
  export function omikujiPageDeps(world: OmikujiTestWorld, input: { token?: string | null; mode?: 'pay' | 'ad' | 'unset' }): Partial<OmikujiPageDeps>   // cookieHeader 에 omikuji_token, config 는 adModeEnv(mode)
  export function seedOmikujiBurn(world: OmikujiTestWorld, input: { drawId: string; burnedAt: Date }): Promise<void>   // 2.6 grantBurn 을 거친다
  export const HOLD_ADVANCE_MS: number   // HOLD_DURATION_MS + 50. 누르고 있기 시험이 시계를 앞당길 값(앞 증분 발견: 프레임 경계)

// 시험(비인수, 필수 게이트)
apps/web/server/omikuji/__tests__/omikuji-i2.test.ts
  it: 'omikuji verses valid'   // 기존 이름. 하한 5
  it: 'omikuji preview assets match pool'   // 2.4
  it: 'omikuji burn copy'   // 2.6
  it: 'omikuji burn assets exist' · it: 'omikuji sound assets exist'
  it: 'omikuji client modules avoid node builtins'   // 2.1
  it: 'omikuji share id format'   // newShareId 1만 번이 꼴에 맞고 겹치지 않는다
```

S4a 주:
- `seedOmikujiDraw` 의 `verseNo` 는 테스트 계획 1절 「시드」 대로 선택 인자로 받는다(주지 않으면 그 단계에서 `retired` 가 아닌 첫 글).
- `seedOmikujiBurn` 은 메모리 저장소에서는 이 task 의 `grantBurn` 으로 선다. `sqlite`·`file` 세계에서는 TASK-3 이 D1·파일 저장소를 채운 뒤 선다.
- `omikujiPageDeps` 는 `burns: world.burns`, `config: monetizationConfig(adModeEnv(mode))`(ADR-0037 의 실제 함수 이름은 Source `apps/web/server/ad-unlock/mode.ts` 를 따른다)를 낸다.
- `omikuji verses valid` 는 지금 `omikuji.test.ts` 에 있다. 자리를 옮기지 않고 이름을 지킨다.

## 4. 심볼별 상태와 채울 task

| 심볼(파일) | TASK-0a | 채우는 task |
|---|---|---|
| `share-id.ts` 전부 | 실제 | - |
| `paths.ts` 새 함수·상수, `omikujiShareUrl` 두 인자 | 실제 | - |
| `verses.ts` `BURN_FORBIDDEN_TERMS`·`BURN_TIME_PATTERN`·`burnCopyViolations` | 실제 | - |
| `verses.ts` `OMIKUJI_MIN_VERSES_PER_GRADE` | 값 3 으로 export | TASK-1(5, 글과 함께) |
| `verses.ts` `HYUNG_FORBIDDEN_TERMS` 목록 맞추기, `verses.ko.ts` 늘리기 | 그대로 | TASK-1 |
| 이관 `0012_omikuji_draw_shares.sql`, `DrawStore` 공유 메서드 세 구현, `purgeIssuedBefore` 공유 행 | 실제 | - (불태우기 행 지우기는 TASK-3) |
| `result-view.ts` `OmikujiPageDeps`·`OmikujiSharedView`·`loadSharedView`, `OmikujiResultView` 칸 | 실제 | - |
| `result-view.ts` `loadResultView` | 스텁(null) | TASK-2 |
| `burn-store.ts` 상수·타입·`newBurnRequestId` | 실제 | - |
| `burn-store.ts` `getOmikujiBurnStore` | 스텁(고른 구현의 스텁) | TASK-3 |
| `memory-burn-store.ts` | 실제 | - |
| `d1-burn-store.ts`·`file-burn-store.ts` | 스텁(타입 기본값, 던지지 않음) | TASK-3 |
| `burn.ts` 상수·타입·`burnOfferVisible` | 실제 | - |
| `burn.ts` `handleBurnRequest`·`handleBurnStatus`, 두 라우트 | 스텁(500 `store_failed`) | TASK-3 |
| `handlers.ts` `omikujiBurns`·SSV `burn-` 갈래 | 그대로 | TASK-3 |
| `copy.ts` 새 칸·두 상수, `ux-key.ts` | 실제 | - |
| `sound.ts` 상수 | 실제 | - |
| `sound.ts` 함수, `SoundToggle`, `OmikujiDrawPanel` 바뀌는 것 | 스텁(함수는 빈 동작·false, 컴포넌트 null) | TASK-2 |
| `OmikujiResult`·`OmikujiShareBox`·`OmikujiSaveButton`·`OmikujiSajuCta`·`OmikujiDrawTracker`·`share-image.ts` | 앞 증분 스텁 그대로(시그니처만 맞춤) | TASK-2 |
| 결과 라우트 `renderOmikujiResultPage` | 스텁(빈 요소, 던지지 않음. 기본 export 의 `notFound()` 는 그대로) | TASK-2 |
| `OmikujiBurnBlock` | 스텁(null) | TASK-3 |
| `burn-client.ts` | 스텁(`network_failed`·`offline`) | TASK-3 |
| `OmikujiBurnStage` 상수 | 실제 | - |
| `OmikujiBurnStage` 본체 | 스텁(`children` 그대로) | TASK-3 |
| `OmikujiBurnedView`·`OmikujiShared`·`OmikujiShareNotFound` | 스텁(null) | TASK-1 |
| 공유 페이지 라우트·`not-found.tsx` | 스텁(빈 요소·메타 `{}`·null, 던지지 않음) | TASK-1 |
| 지난 판 라우트, `legalEditionHref`·`findPastEdition`, 판 파일 | 스텁(빈 요소·`''`·null, 판 파일은 그대로) | TASK-1 |
| `events.ts` 뽑기 이벤트 일곱(타입·키·값) | 실제 | - |
| `events.ts` `reward_*` 확장 | 그대로 | TASK-1 |
| `haeyo.ts` 출처 | 실제 | - |
| `render.mts`·미리보기 PNG·`manifest.json` | 스텁(`previewSpecs` 빈 배열) | TASK-1 |
| `test-support/omikuji.ts` | 실제 | - |
| 자산(수묵화·소리·재 그림) | 없음 | TASK-1(미리보기 원본)·TASK-2(소리)·TASK-3(재) |

## 5. S4a 가 본 Source 값과 확인 항목

S4a 가 Source(`epic/omikuji-draw-i2` 의 2026-11-18 머리, `80fa6060`)에서 본 것:
- `apps/web/server/omikuji/verses.ts` 는 `CopyCheck` 를 타입으로만 import 하고 `omikujiCopyViolations(pool, check)` 의 점검기가 필수 인자다. 앞 증분 발견 1(`node:fs` 번들)은 이미 풀린 꼴이다. 시험 `omikuji client modules avoid node builtins` 가 지킨다.
- `loadResultView` 는 스텁(null)이고 결과 라우트는 늘 `notFound()` 다. `OmikujiResult`·`OmikujiSaveButton`·`OmikujiShareBox`·`OmikujiSajuCta`·`OmikujiDrawTracker`·`share-image.ts` 도 스텁이다(앞 증분 TASK-2·3 이 빠졌다).
- ad-open-global 은 main 에 머지됐다(PR #662). `handlers.ts`·`ssv.ts`·`rewarded-ad.ts`(`setPrivacySettings({ nonPersonalizedAds: true })`, `setConfig({ rewardedServerSideVerificationOptions: { customData } })`)·`unlock-state.ts`·`test-support/ad-unlock.ts`(`createTestSsvSigner`·`fakeRewardedAdDriver`·`adModeEnv`) 가 실제 코드다.
- `apps/web/migrations/` 마지막은 `0011_ad_unlock.sql` 이다.
- `apps/web/public/omikuji/` 가 없다(수묵화·소리·재 그림 자산 없음). `apps/web/package.json` 에 `satori`·`@resvg/resvg-js` 가 없다.
- `events.ts` 에 뽑기 이벤트가 없다. `TrackOnMount` 는 `apps/web/components/analytics/TrackOnMount.tsx`, `TrackOnFirstView` 는 같은 디렉터리다.
- 처리방침 판 파일은 `apps/web/i18n/legal/<국가>.<언어>.json` 이고 `editions.ts` 는 `pickLegalEdition`·`legalHref`·`PRIVACY_SLUG`·`COMMON_ENGLISH_LEGAL_EDITION` 만 export 한다. 「이전 판」 은 `apps/web/components/PreviousVersions.tsx` 가 그리고 `components/reactions/privacy-placement.ts` 가 개정 판을 만든다.
- 루트 `tsconfig.json` 은 `apps/web` 와 패키지만 참조한다(인수 시험 경로는 typecheck 밖).

확인 항목(답을 `impl/TASK-0a.md` 와 PR 본문에 한 줄씩):
- (가) 자산: 수묵화 일곱 장·붓글씨 글꼴·소리 둘·재 그림 둘이 epic root 에 있는지, 앞 증분 ADR-0035 가 정한 수묵화 자리.
- (나) `satori`·`@resvg/resvg-js` 를 개발 의존으로 더할 수 있는지(무인 권한에서 설치 명령이 막히는지), satori 가 webp 를 읽는지.
- (다) 파일 저장소 디렉터리(`DATA_DIR`)와 `.data/omikuji-draws.json` 의 `shares` 배열 꼴.
- (라) D1 공유 ID 충돌을 가르는 오류 꼴(`sqliteD1()` 에서 `UNIQUE constraint failed: omikuji_draw_shares.share_id`).
- (마) `getMonetizationConfig`·`monetizationConfig` 의 실제 이름과 `OmikujiPageDeps.config` 기본값.
- (바) 공유 페이지 `generateMetadata`·뽑기 화면 기본 export 를 `vi.mock`(`getDrawStore`·`getOmikujiBurnStore`·`next/headers`)으로 부를 수 있는지(테스트 계획 N절 확인 요청 1).
- (사) 앞 증분 TASK-1(PR #635)이 뽑기 문단을 넣은 한국어 판 파일 목록과 그 문단 자리, `updatedAt`·지난 판 데이터 꼴과 `findPastEdition` 의 `body` 꼴, 수집 항목·보유 기간 절 제목(테스트 계획 N절 확인 요청 2).
- (아) `sanitizeEventParams` 가 `reward_ad_granted` 두 갈래(`surface` 있음·없음)를 받게 하는 방법(TASK-1 이 고친다).
- (자) `HOLD_DURATION_MS` 의 자리와 값.
- (차) `ANALYTICS_EVENT_PARAMS` 키 집합·해요체 출처·처리방침 판 목록을 글자로 견주는 시험 파일 목록(비인수는 이 task 가 고치고, 인수는 TASK-0d 가 고친다).
- (카) 수묵화 경로 `inkArtSrc` 가 가리키는 `/omikuji/ink/<grade>.webp` 와 미리보기 스크립트가 읽을 PNG 원본 자리.
