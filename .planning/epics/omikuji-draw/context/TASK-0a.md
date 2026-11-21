# TASK-0a 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0a 가 따르는 승인본 원문을 옮긴 사본이다. 인용은 원문 그대로이고 S4a 주는 「S4a 주」 로 따로 적는다. 다른 task 의 context 파일도 이 파일의 2절(6절 시그니처)을 함께 읽는다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0035-omikuji-server-draw.md | 3c0d9d2c97cb25129dbe43b04ae524238be5d822 |
| epics/omikuji-draw/test-plan.md | 670ae2f620d3880c2466b14d723641d766037fad |
| epics/omikuji-draw/ux/screens/UX-omikuji-draw-02.md | a3bb3452cbb534315f7ccc2b5f4ecc4b5b4ed68d |
| epics/omikuji-draw/prd.md | 40ec44e3c32c73e37bb53659c4cf667cd22d451a |

두 화면의 고정 문구 표와 UX Key 표는 brief.md 4.1·4.2 에 원문 그대로 있다(승인 blob `7a3098fe4c7f9d3dc15d6754bbc9d77fcebd4a1f`·`a3bb3452cbb534315f7ccc2b5f4ecc4b5b4ed68d`). 이 파일에 다시 옮기지 않는다.

## 1. ADR-0035 2.2·2.3·2.5 원문

원본: `decisions/adr/0035-omikuji-server-draw.md` (git_blob `3c0d9d2c97cb25129dbe43b04ae524238be5d822`)

> ### 2.2 뽑기 토큰 쿠키(REQ-omikuji-draw-003, A-omikuji-draw-06)
>
> - 이름 `omikuji_token`, 값은 `crypto.getRandomValues` 16바이트의 소문자 hex 32자다(`newDrawToken()`). 생년월일·결과 문구·IP 와 잇지 않는다.
> - 속성: `HttpOnly; SameSite=Lax; Path=/; Max-Age=11232000`(130일) 이고 요청이 https 면 `Secure` 를 붙인다(`drawTokenCookieString(token, secure)`, ADR-0024 `consentCookieString` 과 같은 판단). 클라이언트 스크립트는 토큰을 읽지 못한다.
> - 쿠키는 `POST /api/omikuji/draws` 응답만 쓴다. 화면을 여는 것만으로는 만들지 않는다(서버 컴포넌트는 읽기만 한다). 발급·소진 응답마다 같은 값으로 다시 써서 마지막 뽑기부터 130일을 센다. 값이 32자 hex 가 아니면 없는 것으로 보고 새 토큰을 준다(`readDrawToken`).
> - 시크릿 창·쿠키 삭제로 3회를 넘는 우회는 막지 않는다(A-omikuji-draw-06).
>
> ### 2.3 발급 기록 표와 저장소(REQ-omikuji-draw-003, AC-omikuji-draw-003·004·005)
>
> - 이관(되돌릴 수 있는 표 추가만): `apps/web/migrations/<다음 번호>_omikuji_draws.sql`. 번호는 머지 때 마지막 번호 다음이다(ADR-0020).
>
>   ```sql
>   create table omikuji_draws (
>     draw_id text primary key,
>     request_key text not null,
>     draw_token text not null,
>     kst_day text not null,                      -- 'YYYY-MM-DD'
>     draw_index integer not null check (draw_index between 1 and 3),
>     grade text not null check (grade in ('daeun','jungun','soun','botong','sohyung','junghyung','daehyung')),
>     verse_no integer not null check (verse_no >= 0),
>     issued_at text not null,                    -- UTC 'Z' ISO
>     unique (draw_token, request_key),
>     unique (draw_token, kst_day, draw_index)
>   );
>   create index omikuji_draws_issued_idx on omikuji_draws (issued_at);
>   ```
>
>   칸은 AC-omikuji-draw-005 의 여덟(뽑기 ID·요청 키·뽑기 토큰·KST 날짜·회차·단계·문구 번호·발급 시각)뿐이고 IP·센서 값·생년월일·입력 방식 칸이 없다. 칸 목록을 상수 `OMIKUJI_DRAW_COLUMNS` 로 둔다.
> - 발급(`DrawStore.issueDraw`) 은 문장 둘이다.
>   1. 넣기 한 문장: `insert into omikuji_draws (draw_id, request_key, draw_token, kst_day, draw_index, grade, verse_no, issued_at) select ?1, ?2, ?3, ?4, count(*) + 1, ?5, ?6, ?7 from omikuji_draws where draw_token = ?3 and kst_day = ?4 having count(*) < 3 on conflict do nothing`. 그날 행이 없으면 집계가 0 한 줄이라 회차 1 이다. SELECT 에 WHERE 가 있어 SQLite 의 upsert 구문 모호성에 걸리지 않는다.
>   2. 다시 읽기: `select … from omikuji_draws where draw_token = ?1 and request_key = ?2`. 행이 있고 `draw_id` 가 이번에 만든 것이면 새 발급(`fresh: true`), 다르면 같은 요청 키의 앞 발급(`fresh: false`, 횟수 그대로)이다. 행이 없으면 그날 3회를 이미 쓴 것이다(`exhausted`).
>   - 같은 토큰의 동시 요청 둘이 같은 회차를 잡으면 `(draw_token, kst_day, draw_index)` 제약으로 늦은 쪽이 넣지 못하고 다시 읽기에서 행이 없어 소진으로 답한다. 그날 4번째 행은 제약(`check`·유일)으로 생길 수 없다. 같은 요청 키는 날짜가 바뀐 뒤 다시 와도 앞 발급을 돌려준다.
> - 그 밖의 메서드: `findDraw(token, kstDay, drawIndex)`, `countDraws(token, kstDay)`, `lastDrawIndex(token, kstDay)`, `listTokenDraws(token)`(그 토큰의 모든 행의 `kst_day`·`draw_index`, 2.8 방문 구분용. 보관 130일 × 하루 3회라 많아야 390행), `purgeIssuedBefore(cutoff)`(`delete … where julianday(issued_at) < julianday(?1)`, ADR-0001 비교 꼴).
> - 보관: 새 발급 뒤 같은 요청 안에서 `purgeIssuedBefore(now − OMIKUJI_RETENTION_DAYS)`(130일)를 한 번 부른다. 실패해도 발급 응답은 그대로이고 서버 로그 한 줄만 남긴다. 130일은 판정 상한 120일에 마지막 첫 뽑기의 7일 관찰을 덮는다(hypothesis 3절, PRD N절).
> - 구현은 ADR-0017 꼴의 포트 셋이다: `createD1DrawStore(db)`(SQL 은 여기에만), `createFileDrawStore(dir)`(로컬 파일 저장소, 판정·쓰기 사이에 `await` 없음), 실패 주입이 되는 `createMemoryDrawStore`. `getDrawStore()` 가 `store()` 가 고른 구현 위에 얹는다. 기존 `Store` 인터페이스는 바꾸지 않는다.
>
> ### 2.5 확률표·난수·문구 풀(REQ-omikuji-draw-003·004, AC-omikuji-draw-005·006)
>
> - 단계는 `OMIKUJI_GRADES` = `daeun`·`jungun`·`soun`·`botong`·`sohyung`·`junghyung`·`daehyung`(PRD 용어집 이벤트 값과 같다)이고 이름은 대운·중운·소운·보통·소흉·중흉·대흉이다. 흉 셋은 `HYUNG_GRADES` 다.
> - 확률표 `OMIKUJI_GRADE_WEIGHTS`(만분율): 1000·1500·2500·3000·1200·600·200(PRD N절 가정 그대로, 합 10000). 바꾸면 CR 이다.
> - 난수: `RandomSource = () => number`(0 이상 2^32 미만 정수). 기본은 `cryptoRandom`(`crypto.getRandomValues(new Uint32Array(1))[0]`). `uniformInt(random, n)` 은 `2^32 − (2^32 mod n)` 이상 값을 버리고 다시 뽑아 치우침이 없다. `drawOutcome(random)` 은 `uniformInt(random, 10000)` 을 누적 확률표에 대어 단계를 고르고 그 단계의 뽑을 수 있는 문구 가운데 `uniformInt` 로 한 편을 고른다. 입력은 난수뿐이라 같은 시드면 같은 결과다(AC-omikuji-draw-005). 시험용 `createSeededRandom(seed)`(32비트 xorshift)를 같은 모듈에 둔다.
> - 문구 풀 `OMIKUJI_VERSES_KO`(`apps/web/content/omikuji/verses.ko.ts`): 단계마다 `OmikujiVerse { no, chojang, jungjang, jongjang, reading, todo, retired? }` 3편 이상. `no` 가 기록의 `verse_no` 이고 단계 안에서 유일하며 한 번 쓴 번호는 다른 글에 다시 쓰지 않는다. 글을 빼려면 지우지 않고 `retired: true` 로 둔다(뽑히지 않지만 130일 안의 옛 결과는 읽힌다). `todo` 는 「오늘 해 볼 일: 」 뒤의 글만 담고 화면과 이미지가 앞말을 붙인다. 문구는 새로 지어 쓰고 옛 시조·번역을 옮기지 않는다(A-omikuji-draw-07).
> - 검증 `validateOmikujiVerses(pool)` 은 어긴 것마다 `<grade>#<no>: <이유>` 를 낸다: 단계 일곱이 모두 있고 뽑을 수 있는 글이 단계마다 3편 이상, `no` 중복 없음, 여섯 칸이 비지 않음, 시조 세 줄에 줄바꿈 없음, `todo` 가 앞말로 시작하지 않음, 흉 셋의 모든 칸에 `HYUNG_FORBIDDEN_TERMS`(UX-omikuji-draw-02 「흉 문구 기준」 의 불안 표현 열둘과 결제로 모는 표현 일곱 낱말)가 0개이고 `\d[\d,]*\s*원` 꼴이 0개. 필수 게이트 시험 `omikuji verses valid` 가 빈 배열을 본다. 이 검사는 흉 결과 화면과 이미지에 들어가는 문구 전부(시조·풀이·오늘 해 볼 일)를 덮는다.
> - 풀이·오늘 해 볼 일과 두 화면의 고정 문구(`OMIKUJI_DRAW_COPY_KO`·`OMIKUJI_RESULT_COPY_KO`)에 ADR-0010 `conventionsCopyCheck()` 와 ADR-0029 해요체 검사(`listKoreanScreenSentences` 출처 목록에 더함)를 돌린다(시험 이름 `omikuji copy <grade>`·`omikuji copy ui`). 시조 세 줄은 시조 말투(「걸으시라」·「쉬어 가오」)라 해요체 검사에서 뺀다. 고정 문구 값은 두 화면 명세 3절 표와 글자까지 같고 한국어에서만 그려 메시지 사전에 두지 않는다(ADR-0032 2.2 와 같은 까닭).
> - 수묵화: `apps/web/public/omikuji/ink/<grade>.webp` 일곱 장, 1080×1080, 먹 한 색, 위쪽 절반은 옅은 먹 이하(UX-omikuji-draw-02 자산 목록). 저장소 안에서 자체 제작하고 어려우면 Fable 5.2 로 만든다(idea.md N절 결정 변경 2). 제작 도구이고 실행 중 의존이 아니다. 시험 `omikuji ink assets exist` 가 일곱 파일을 본다. 대체 텍스트는 `OMIKUJI_RESULT_COPY_KO.inkAlt[grade]`(화면 명세 3절 표)다.

## 2. ADR-0035 6절 공개 API 시그니처

원본: 같은 ADR 6절 (git_blob `3c0d9d2c97cb25129dbe43b04ae524238be5d822`)

> 경로 머리와 디렉터리 가정은 ADR-0016 6절과 같다. `Clock` 은 ADR-0001 6절, `kstDateKey`·`DateKey` 는 ADR-0005 6절, `D1Database` 는 기존 포트(`apps/web/lib/db/d1.ts`), `publicPath` 는 ADR-0021, `PublicPageKind`·`listPublicPages`·`getSiteOrigin`·`webPageJsonLd`·`JsonLdScript`·`alternatesMetadata` 는 ADR-0009 6절, `birthInputPath`·`conventionsCopyCheck`·`CopyCheck` 는 ADR-0010 6절, `trackEvent`·`trackEventThen`·`AnalyticsEventParamMap`·`ANALYTICS_EVENT_PARAM_VALUES` 는 ADR-0024·0029 6절, `TrackOnFirstView` 는 ADR-0027 6절이다. UX Key 는 `data-ux-key` 에 `ux.omikuji_draw.<NN>.<element>`(keys.md)를 단다.

```text
apps/web/server/omikuji/grades.ts   // 순수
  export type OmikujiGrade = 'daeun' | 'jungun' | 'soun' | 'botong' | 'sohyung' | 'junghyung' | 'daehyung'
  export const OMIKUJI_GRADES: readonly ['daeun', 'jungun', 'soun', 'botong', 'sohyung', 'junghyung', 'daehyung']
  export const HYUNG_GRADES: readonly ['sohyung', 'junghyung', 'daehyung']
  export const OMIKUJI_GRADE_NAMES_KO: Readonly<Record<OmikujiGrade, string>>   // '대운' | '중운' | '소운' | '보통' | '소흉' | '중흉' | '대흉'
  export const OMIKUJI_GRADE_WEIGHTS: Readonly<Record<OmikujiGrade, number>>   // 만분율 1000·1500·2500·3000·1200·600·200, 합 10000
  export const OMIKUJI_DAILY_LIMIT = 3
  export type OmikujiDrawIndex = 1 | 2 | 3
  export type OmikujiInput = 'shake' | 'alt'
  export type OmikujiVisit = 'first' | 'return' | 'repeat'
  export const OMIKUJI_VISITS: readonly ['first', 'return', 'repeat']

apps/web/server/omikuji/visit.ts   // 순수
  export const RETURN_WINDOW_DAYS = 7
  export interface DrawKey { kstDay: DateKey; drawIndex: OmikujiDrawIndex }
  export function kstDayDiff(from: DateKey, to: DateKey): number   // to − from 날짜 수. 'YYYY-MM-DD' 를 UTC 자정으로 읽어 센다
  export function drawVisit(history: readonly DrawKey[], current: DrawKey): OmikujiVisit   // 2.8 규칙. history 는 그 토큰의 모든 행(current 가 들어 있어도 된다). current 보다 뒤의 행은 보지 않는다

apps/web/server/omikuji/random.ts   // 순수
  export type RandomSource = () => number   // 0 ≤ 값 < 2^32 정수
  export const cryptoRandom: RandomSource   // crypto.getRandomValues(new Uint32Array(1))[0]
  export function createSeededRandom(seed: number): RandomSource   // 32비트 xorshift. 시험용
  export function uniformInt(random: RandomSource, n: number): number   // 0 ≤ 값 < n. 거절 표집으로 치우침 없음
  export interface DrawOutcome { grade: OmikujiGrade; verseNo: number }
  export function drawOutcome(random?: RandomSource, pool?: Readonly<Record<OmikujiGrade, readonly OmikujiVerse[]>>): DrawOutcome   // 기본 cryptoRandom·OMIKUJI_VERSES_KO. retired 글은 고르지 않는다. 입력은 난수뿐

apps/web/content/omikuji/verses.ko.ts
  export interface OmikujiVerse { no: number; chojang: string; jungjang: string; jongjang: string; reading: string; todo: string; retired?: true }   // todo 는 '오늘 해 볼 일: ' 뒤의 글
  export const OMIKUJI_VERSES_KO: Readonly<Record<OmikujiGrade, readonly OmikujiVerse[]>>   // 단계마다 뽑을 수 있는 글 3편 이상

apps/web/server/omikuji/verses.ts   // 순수
  export const HYUNG_FORBIDDEN_TERMS: readonly string[]   // UX-omikuji-draw-02 「흉 문구 기준」 의 불안 표현 12 + 결제로 모는 표현 7(「원」 앞 숫자는 정규식)
  export const PRICE_PATTERN: RegExp   // /\d[\d,]*\s*원/
  export function verseFor(grade: OmikujiGrade, verseNo: number, pool?: Readonly<Record<OmikujiGrade, readonly OmikujiVerse[]>>): OmikujiVerse | null   // retired 포함
  export function validateOmikujiVerses(pool?: Readonly<Record<OmikujiGrade, readonly OmikujiVerse[]>>): readonly string[]   // 2.5 규칙. '<grade>#<no>: <이유>'
  export function omikujiCopyViolations(pool?: Readonly<Record<OmikujiGrade, readonly OmikujiVerse[]>>, check?: CopyCheck): readonly { grade: OmikujiGrade | null; field: string; rule: string; detail: string }[]   // reading·todo 와 고정 문구에 conventionsCopyCheck. grade null 은 고정 문구
  export function readingSummary(reading: string): string   // 첫 '.'·'?'·'!' 까지

apps/web/server/omikuji/paths.ts   // 순수
  export function omikujiPath(): string   // publicPath('ko', '/omikuji') = '/omikuji'
  export function omikujiResultPath(kstDay: DateKey, drawIndex: OmikujiDrawIndex): string   // publicPath('ko', `/omikuji/result/${kstDay}/${drawIndex}`)
  export function parseResultParams(day: string, n: string): { kstDay: DateKey; drawIndex: OmikujiDrawIndex } | null   // 'YYYY-MM-DD' 와 '1'|'2'|'3' 만
  export const OMIKUJI_SHARE_QUERY = 'utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw'
  export function omikujiShareUrl(siteOrigin: string): string   // siteOrigin + '/omikuji?' + OMIKUJI_SHARE_QUERY
  export function displayShareUrl(url: string): string   // 'https://' 를 뗀 글

apps/web/server/omikuji/token.ts   // 순수
  export const DRAW_TOKEN_COOKIE = 'omikuji_token'
  export const DRAW_TOKEN_MAX_AGE_S = 11_232_000   // 130일
  export function newDrawToken(): string   // 16바이트 소문자 hex 32자
  export function readDrawToken(cookieHeader: string | null): string | null   // 32자 소문자 hex 가 아니면 null
  export function drawTokenCookieString(token: string, secure: boolean): string   // 'omikuji_token=<v>; Path=/; Max-Age=11232000; HttpOnly; SameSite=Lax' (+ '; Secure')

apps/web/server/omikuji/draw-store.ts
  export const OMIKUJI_DRAW_COLUMNS: readonly ['draw_id', 'request_key', 'draw_token', 'kst_day', 'draw_index', 'grade', 'verse_no', 'issued_at']   // omikuji_draws 의 칸 전부
  export const OMIKUJI_RETENTION_DAYS = 130
  export interface DrawRecord { drawId: string; requestKey: string; token: string; kstDay: DateKey; drawIndex: OmikujiDrawIndex; grade: OmikujiGrade; verseNo: number; issuedAt: Date }
  export interface IssueDrawInput { drawId: string; requestKey: string; token: string; kstDay: DateKey; grade: OmikujiGrade; verseNo: number; issuedAt: Date }
  export type IssueDrawResult = { kind: 'issued'; record: DrawRecord; fresh: boolean } | { kind: 'exhausted' }
  export interface DrawStore {
    issueDraw(input: IssueDrawInput): Promise<IssueDrawResult>   // 2.3 넣기 한 문장 + 다시 읽기. 실패하면 throw
    findDraw(token: string, kstDay: DateKey, drawIndex: OmikujiDrawIndex): Promise<DrawRecord | null>
    countDraws(token: string, kstDay: DateKey): Promise<number>   // 0~3
    listTokenDraws(token: string): Promise<readonly DrawKey[]>   // 그 토큰의 모든 행의 날짜·회차. 순서는 정하지 않는다
    purgeIssuedBefore(cutoff: Date): Promise<number>   // 지운 행 수
    listDrawRows(): Promise<DrawRecord[]>   // 시험·운영 확인용 전체 행
  }
  export function getDrawStore(): DrawStore   // apps/web/lib/db/index.ts 의 store() 가 고른 구현 위에 얹는다
  export function remainingFor(store: DrawStore, token: string | null, kstDay: DateKey): Promise<number>   // 토큰 없으면 3, 아니면 3 - countDraws

apps/web/server/omikuji/d1-draw-store.ts
  export function createD1DrawStore(db: D1Database): DrawStore   // 2.3 SQL 이 여기에만 있다. 시험은 sqliteD1() 을 넘긴다
apps/web/server/omikuji/file-draw-store.ts
  export function createFileDrawStore(dir: string): DrawStore   // 판정·쓰기 사이에 await 없음
apps/web/server/omikuji/memory-draw-store.ts
  export interface MemoryDrawStore extends DrawStore { failNext(method: keyof DrawStore, error?: Error): void }
  export function createMemoryDrawStore(seed?: readonly DrawRecord[]): MemoryDrawStore

apps/web/server/omikuji/handle-draw.ts
  export const OMIKUJI_DRAWS_ENDPOINT = '/api/omikuji/draws'
  export const REQUEST_KEY_PATTERN: RegExp   // /^[A-Za-z0-9-]{16,64}$/
  export type DrawErrorCode = 'invalid_input' | 'unsupported_media_type' | 'store_failed'
  export type DrawResponse =
    | { status: 'issued'; kstDay: DateKey; drawIndex: OmikujiDrawIndex; remaining: number; resultPath: string; replay: boolean; visit: OmikujiVisit }
    | { status: 'exhausted'; kstDay: DateKey; remaining: 0; lastResultPath: string }
    | { status: 'error'; code: DrawErrorCode }
  export interface DrawDeps { store: DrawStore; clock: Clock; random: RandomSource; newId(): string; newToken(): string }   // newId 기본 crypto.randomUUID, newToken 기본 newDrawToken
  export function parseDrawRequest(body: unknown): { requestKey: string } | null   // requestKey 밖의 칸은 버린다
  export function handleDrawRequest(request: Request, deps?: Partial<DrawDeps>): Promise<{ body: DrawResponse; status: 200 | 400 | 409 | 415 | 500; setCookie: string | null }>   // 2.4 순서. 415 는 setCookie null
  export function drawResponse(result: Awaited<ReturnType<typeof handleDrawRequest>>): Response   // JSON, Cache-Control no-store, Set-Cookie

apps/web/app/api/omikuji/draws/route.ts
  export async function POST(request: Request): Promise<Response>   // drawResponse(await handleDrawRequest(request))

apps/web/server/omikuji/result-view.ts   // import 'server-only'
  export interface OmikujiResultView { kstDay: DateKey; drawIndex: OmikujiDrawIndex; grade: OmikujiGrade; gradeName: string; verse: OmikujiVerse; inkSrc: string; inkAlt: string; remainingToday: number }   // 토큰·뽑기 ID 칸 없음
  export function loadResultView(token: string | null, kstDay: DateKey, drawIndex: OmikujiDrawIndex, deps?: { store?: DrawStore; clock?: Clock }): Promise<OmikujiResultView | null>
  export function inkArtSrc(grade: OmikujiGrade): string   // '/omikuji/ink/<grade>.webp'

apps/web/components/omikuji/copy.ts   // 값은 UX-omikuji-draw-01·02 3절 표와 글자까지 같다
  export interface OmikujiDrawCopy { title: string; intro: string; remaining(n: 0 | 1 | 2 | 3): string; wishHint: string; gaugeLabel: string; shakeStart: string; shakePrompt: string; permissionNote: string; altHint: string; holdButton: string; deniedNotice: string; waiting: string; failServer: string; failOffline: string; retry: string; exhausted: string; lastResultLink: string }
  export const OMIKUJI_DRAW_COPY_KO: OmikujiDrawCopy
  export interface OmikujiResultCopy { ordinal(n: OmikujiDrawIndex): string; inkAlt: Readonly<Record<OmikujiGrade, string>>; todoPrefix: '오늘 해 볼 일: '; saveButton: string; saveBusy: string; saveNote: string; saveDone: string; saveFailed: string; shareBoxLabel: string; shareButton: string; copyButton: string; copyDone: string; redraw(n: 1 | 2): string; sajuLead: string; sajuCta: string; imageFooter: '교차운세 crossfate.app' }
  export const OMIKUJI_RESULT_COPY_KO: OmikujiResultCopy

apps/web/components/omikuji/gauge.ts   // 순수. 'use client' 쪽에서 import
  export const SHAKE_NOISE_FLOOR = 3
  export const SHAKE_TARGET = 300
  export const HOLD_DURATION_MS = 1500
  export const SENSOR_SILENCE_MS = 3000
  export interface MotionSample { x: number | null; y: number | null; z: number | null }
  export interface ShakeState { last: MotionSample | null; total: number; gauge: number }   // gauge 0~100
  export const INITIAL_SHAKE: ShakeState
  export function shakeStep(state: ShakeState, sample: MotionSample): ShakeState
  export function holdGauge(elapsedMs: number): number   // 0~100
  export type MotionSupport = 'available' | 'unavailable'
  export function motionSupport(win: Window): MotionSupport
  export function requestMotionPermission(win: Window): Promise<'granted' | 'denied'>   // click 처리기 첫 문장에서 부른다. requestPermission 이 없으면 'granted'

apps/web/components/omikuji/draw-state.ts   // 순수
  export type DrawPhase = 'idle' | 'shaking' | 'loading' | 'error' | 'offline' | 'exhausted'
  export type SensorState = 'unknown' | 'available' | 'unavailable' | 'denied'
  export interface DrawPageState { phase: DrawPhase; sensor: SensorState; shakeGauge: number; holdGauge: number; input: OmikujiInput | null; requestKey: string | null; remaining: number; lastResultPath: string | null }
  export type DrawPageEvent =
    | { type: 'sensor_detected'; support: MotionSupport }
    | { type: 'permission'; result: 'granted' | 'denied' } | { type: 'sensor_silent' }
    | { type: 'shake_progress'; gauge: number } | { type: 'hold_progress'; gauge: number } | { type: 'hold_released' }
    | { type: 'issued'; remaining: number } | { type: 'exhausted'; lastResultPath: string }
    | { type: 'server_failed' } | { type: 'network_failed' } | { type: 'retry' }
  export function initialDrawPageState(remaining: number, lastResultPath: string | null): DrawPageState   // remaining 0 이면 exhausted
  export function drawPageReducer(state: DrawPageState, event: DrawPageEvent, newRequestKey?: () => string): DrawPageState   // max(shake, hold) 가 100 에 닿으면 loading·input·requestKey. loading·exhausted 에서 게이지 이벤트는 그대로. retry 는 같은 requestKey
  export function gaugeValue(state: DrawPageState): number   // max(shakeGauge, holdGauge)

apps/web/components/omikuji/draw-client.ts   // 'use client' 쪽에서만
  export type PostDrawResult = { kind: 'issued'; body: Extract<DrawResponse, { status: 'issued' }> } | { kind: 'exhausted'; body: Extract<DrawResponse, { status: 'exhausted' }> } | { kind: 'server_failed' } | { kind: 'network_failed' }
  export function postDraw(requestKey: string, fetchImpl?: typeof fetch): Promise<PostDrawResult>   // 본문 JSON.stringify({ requestKey }) 하나. reject → network_failed, 409 → exhausted, 그 밖 2xx 밖 → server_failed
  export const FRESH_DRAW_KEY = 'omikuji:fresh'
  export function rememberFreshDraw(entry: { kstDay: DateKey; drawIndex: OmikujiDrawIndex; input: OmikujiInput; visit: OmikujiVisit }, storage?: Storage): void   // sessionStorage. 실패해도 throw 하지 않는다
  export function takeFreshDraw(kstDay: DateKey, drawIndex: OmikujiDrawIndex, storage?: Storage): { input: OmikujiInput; visit: OmikujiVisit } | null   // 꺼내며 지운다. 날짜·회차가 다르거나 값이 허용 셋 밖이면 null

apps/web/components/omikuji/OmikujiDrawPanel.tsx   // 'use client'
  export interface OmikujiDrawPanelProps { remaining: number; lastResultPath: string | null; copy: OmikujiDrawCopy; endpoint?: string }
  export function OmikujiDrawPanel(props: OmikujiDrawPanelProps): JSX.Element
    // Key(01): remaining, wish_hint, gauge(role=progressbar, aria-valuenow, aria-label=gaugeLabel), shake_start(button, sensor available·idle 일 때만), shake_prompt(aria-live, shaking), permission_note, alt_hint, hold_button(button type=button), denied_notice(role=status), waiting_message(role=status, 판 aria-busy), fail_message(role=alert), retry_button, exhausted_message(role=status), last_result_link(a)
    // issued → rememberFreshDraw(replay 가 아닐 때) 뒤 router.replace(resultPath)

apps/web/components/omikuji/OmikujiDrawTracker.tsx   // 'use client'
  export function OmikujiDrawTracker(props: { kstDay: DateKey; drawIndex: OmikujiDrawIndex; grade: OmikujiGrade; storage?: Storage }): null   // 마운트 때 takeFreshDraw 가 값을 주면 trackEvent('omikuji_draw', { grade, draw_index: String(drawIndex), input, visit }) 한 번

apps/web/components/omikuji/share-image.ts   // 'use client' 쪽에서만
  export const SHARE_IMAGE_SIZE: { readonly width: 1080; readonly height: 1350 }
  export const OMIKUJI_BRUSH_FONT_FAMILY: string   // next/font 가 준 family 이름
  export interface ShareImageSpec { gradeName: string; sijo: readonly [string, string, string]; readingSummary: string; todoLine: string; artSrc: string; footer: string }   // 토큰·뽑기 ID·날짜·회차·남은 횟수 칸 없음
  export function buildShareImageSpec(view: Pick<OmikujiResultView, 'gradeName' | 'verse' | 'inkSrc'>, copy?: OmikujiResultCopy): ShareImageSpec
  export function renderShareImage(spec: ShareImageSpec, doc?: Document): Promise<Blob>   // PNG. 글꼴·그림을 기다린 뒤 그린다. 실패하면 throw
  export type SaveOutcome = 'saved' | 'cancelled'
  export function isIosLike(nav: Navigator): boolean
  export function saveShareImage(blob: Blob, env?: { nav?: Navigator; doc?: Document }): Promise<SaveOutcome>   // 2.7 규칙. 그 밖 실패는 throw

apps/web/components/omikuji/OmikujiSaveButton.tsx   // 'use client'
  export function OmikujiSaveButton(props: { spec: ShareImageSpec; grade: OmikujiGrade; copy: OmikujiResultCopy }): JSX.Element
    // Key(02): save_image(button), save_status(aria-live=polite; 실패는 role=alert 띠). TrackOnFirstView('omikuji_share_view', { grade }) 로 감싼다. 처음 보일 때 renderShareImage 를 미리 돌린다. saved → trackEvent('omikuji_share', { grade, method: 'image' })

apps/web/components/omikuji/OmikujiShareBox.tsx   // 'use client'. ADR-0029 SendLinkBox 와 같은 클래스
  export function OmikujiShareBox(props: { url: string; grade: OmikujiGrade; copy: OmikujiResultCopy; imageReady?: () => Promise<Blob> | null }): JSX.Element
    // Key(02): share_box > share_url(displayShareUrl) + native_share(button) + copy_link(button). 2.7 규칙. 이벤트 method 는 실제로 쓴 수단

apps/web/components/omikuji/OmikujiSajuCta.tsx   // 'use client'
  export function OmikujiSajuCta(props: { grade: OmikujiGrade; href: string; label: string }): JSX.Element   // a(saju_cta). TrackOnFirstView('omikuji_saju_cta_view', { grade }) 로 감싼다. 단순 클릭: trackEventThen('omikuji_saju_cta_click', { grade }, () => location.assign(href))

apps/web/components/omikuji/OmikujiResult.tsx   // 서버 컴포넌트
  export function OmikujiResult(props: { view: OmikujiResultView; shareUrl: string; sajuHref: string }): JSX.Element
    // 2.7 차례. Key(02): grade_name(h1), result_art(figure) > sijo_chojang·sijo_jungjang·sijo_jongjang(p) + 낙관(aria-hidden) + ink_art(img alt), reading(p), todo_line(p), OmikujiSaveButton, OmikujiShareBox, redraw(a, remainingToday > 0 일 때만), OmikujiSajuCta. OmikujiDrawTracker 를 함께 둔다

apps/web/app/[locale]/omikuji/page.tsx   // 새 라우트. 뽑기 화면
  export const dynamic = 'force-dynamic'
  export async function generateMetadata({ params }): Promise<Metadata>   // ko 만: title, description, alternates = alternatesMetadata(findPublicPage('omikuji'), 'ko')
  export default async function OmikujiPage({ params }): Promise<JSX.Element>   // locale !== 'ko' 면 notFound(). h1(01.page_title) + p(소개) + OmikujiDrawPanel(remainingFor(토큰, 오늘), 소진이면 omikujiResultPath(오늘, 3)) + JsonLdScript(webPageJsonLd)
apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx   // 새 라우트. 결과 화면
  export const dynamic = 'force-dynamic'
  export async function generateMetadata(): Promise<Metadata>   // robots { index: false }
  export default async function OmikujiResultPage({ params }): Promise<JSX.Element>   // locale !== 'ko' 면 notFound(). parseResultParams·loadResultView 가 null 이면 redirect(omikujiPath())

// 고치는 기존 파일(시그니처는 그대로, 내는 것만 는다)
apps/web/server/seo/public-pages.ts
  export type PublicPageKind = /* 기존 값 */ | 'omikuji'
  listPublicPages: 유형 항목 바로 뒤에 { key: 'omikuji', kind: 'omikuji', slug: null, paths: ko → '/omikuji', lastModified: null }. ko 가 꺼지면 없음
apps/web/lib/analytics/events.ts
  export interface AnalyticsEventParamMap { /* 기존 그대로 */
    omikuji_draw: { grade: OmikujiGrade; draw_index: '1' | '2' | '3'; input: OmikujiInput; visit: OmikujiVisit }
    omikuji_share_view: { grade: OmikujiGrade }
    omikuji_share: { grade: OmikujiGrade; method: 'image' | 'link' | 'native' }
    omikuji_saju_cta_view: { grade: OmikujiGrade }
    omikuji_saju_cta_click: { grade: OmikujiGrade } }
  ANALYTICS_EVENT_PARAMS: omikuji_draw → ['grade', 'draw_index', 'input', 'visit'], omikuji_share → ['grade', 'method'], 나머지 셋 → ['grade']
  ANALYTICS_EVENT_PARAM_VALUES: 다섯 이벤트의 grade → OMIKUJI_GRADES, omikuji_draw.draw_index → ['1', '2', '3'], omikuji_draw.input → ['shake', 'alt'], omikuji_draw.visit → OMIKUJI_VISITS, omikuji_share.method → ['image', 'link', 'native']
apps/web/lib/copy/haeyo.ts   // listKoreanScreenSentences 출처에 OMIKUJI_DRAW_COPY_KO·OMIKUJI_RESULT_COPY_KO 와 풀이·오늘 해 볼 일을 더한다. 시조 세 줄은 뺀다
apps/web/migrations/<다음 번호>_omikuji_draws.sql   // 2.3 표와 색인
apps/web/public/omikuji/ink/<grade>.webp   // 일곱 장, 1080×1080
// 처리방침 새 판(2.9). 판 파일 경로와 함수는 ADR-0014·0020 의 것(TASK-0a 가 N절에 적는다)

// 시험(비인수, 필수 게이트)
apps/web/server/omikuji/__tests__/omikuji.test.ts
  it: 'omikuji verses valid'   // validateOmikujiVerses() 가 빈 배열
  it.each: 'omikuji copy <grade>' · it: 'omikuji copy ui'   // omikujiCopyViolations
  it: 'omikuji ink assets exist'   // 일곱 파일
  it: 'omikuji grade weights sum'   // 합 10000
```

S4a 주: 이 task 는 위 심볼 가운데 TASK-0a 2절 「실제로 채운다」 목록만 값을 채운다. `omikuji ink assets exist` 는 TASK-2 가 수묵화와 함께 더한다.

## 3. PRD N절 문구 풀 가정 원문

원본: `epics/omikuji-draw/prd.md` N절 (git_blob `40ec44e3c32c73e37bb53659c4cf667cd22d451a`)

> - 문구 풀(가정): 단계마다 시조·풀이 3편 이상(모두 21편 이상)을 새로 짓는다. 옛 시조나 번역을 옮기지 않는다(A-omikuji-draw-07). 흉 풀이는 겁주지 않고 위로하는 어조로 쓰고 「오늘 해 볼 일」 한 줄로 끝낸다(idea.md 1절, A-omikuji-draw-05). S3 가 흉 문구 기준표(쓰지 않을 불안 표현 목록과 결제로 모는 표현 목록)를 적는다.

## 4. UX-omikuji-draw-02 「흉 문구 기준」 원문

원본: `epics/omikuji-draw/ux/screens/UX-omikuji-draw-02.md` (git_blob `a3bb3452cbb534315f7ccc2b5f4ecc4b5b4ed68d`)

> 문구 풀(단계마다 시조·풀이 3편 이상)을 쓰는 사람이 지킨다. 테스트는 소흉·중흉·대흉 문구에서 아래 낱말이 0개인지 본다.
>
> - 불안 표현(쓰지 않는다): 「불길」, 「재앙」, 「화를 입」, 「조심하지 않으면」, 「큰일」, 「위험」, 「망하」, 「죽」, 「사고」, 「병」, 「저주」, 「액운」.
> - 결제로 모는 표현(쓰지 않는다): 「불태우」, 「없애」, 「풀어 드려」, 「막으려면」, 「지금 바로」, 「결제」, 「구매」, 「원」 앞의 숫자.
> - 풀이는 오늘이 지나가는 날씨라는 쪽으로 마무리하고 「오늘 해 볼 일」 은 돈이 들지 않는 작은 행동 하나로 쓴다.

S4a 주: 「병」·「죽」·「사고」 는 한 글자·두 글자 낱말이라 「병아리」·「죽순」·「사고방식」 같은 낱말도 걸린다(시험은 부분 문자열로 본다). 흉 셋 글에는 이 글자를 아예 쓰지 않는다. 흉 결과 화면 전체 글(고정 문구 포함)도 TC-008 이 같은 낱말로 본다.

## 5. ADR-0035 N절 확인 항목과 S4a 가 본 Source 값

원본 목록: ADR N절 「Source 를 읽지 못해 가정으로 둔 것」. S4a 가 이 세션(epic root `epic/omikuji-draw`, main `7826f165`)에서 본 값을 함께 적는다. TASK-0a 는 각 항목을 다시 확인해 `impl/TASK-0a.md` 와 PR 본문에 한 줄씩 적는다.

| 항목 | S4a 가 본 값 | TASK-0a 가 적을 것 |
|---|---|---|
| `apps/web/migrations/` 마지막 번호 | `0009_smoke_markers.sql`. 새 파일은 `0010_omikuji_draws.sql` | 머지 직전 번호 |
| `store()` 가 구현을 고르는 자리 | `apps/web/lib/db/index.ts:34`. `d1Binding()`(Cloudflare `env.DB`)이 있으면 D1, 없으면 `fileStore()` | 파일 저장소 디렉터리와 `getDrawStore` 가 얹는 꼴 |
| `sqliteD1()` | `apps/web/lib/__tests__/sqliteD1.ts:66` | 이관 적용 방식(디렉터리를 읽는지) |
| `kstDateKey`·`DateKey` | `apps/web/server/fortune-calendar/kst-period.ts:54` | 그대로 |
| `Clock` | `apps/web/server/time.ts:8` | 기본 시계 이름 |
| `PublicPageKind` | `apps/web/server/seo/public-pages.ts:15`(값 `home`·`system`·`compare`·`type`·`legal`·`guide_index`·`guide`·`type_index`). `listPublicPages` 순서: 홈, 체계, 비교, `type_index`, 유형, 약관, 해설 글 | 이 종류로 갈리는 코드 자리 |
| seo-geo-aeo 공개 주소 도우미 | `integration_test/acceptance/seo-geo-aeo/support/public-urls.ts`(14행 `TYPE_HUB_URL_KO`, 38행 허브 수), `support/page-call.ts`. 본문 골든(`test/acceptance/seo-geo-aeo/golden-body-text.test.ts`)은 유형·체계·비교만 렌더한다 | 종류 목록·한국어 주소를 글자로 견주는 시험 파일 목록 |
| `/omikuji` 기존 라우트 | `apps/web/app` 아래에 `omikuji` 가 없다 | `next.config` 이동 규칙에 걸리는지 |
| `Permissions-Policy` | `apps/web` 에서 `Permissions-Policy`·`accelerometer` 문자열 0건 | `worker.ts`·`next.config` 헤더와 운영 응답 확인 |
| `next/font/google` | `apps/web` 에서 0건(아직 쓰지 않는다) | 레이아웃 글꼴 꼴(TASK-2 가 따른다) |
| `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` | `apps/web/lib/analytics/events.ts:44`·`:76` | 값 표 꼴 |
| `TrackOnFirstView` | `apps/web/components/analytics/TrackOnFirstView.tsx:50` | 그대로 |
| `birthInputPath` | `apps/web/server/guides/guide-routing.ts:14`, `publicPath(lang, '/birth')` → 한국어 `/birth` | 그대로 |
| `SendLinkBox` | `apps/web/components/invite/SendLinkBox.tsx:12` | 클래스 이름 |
| `conventionsCopyCheck` | `apps/web/server/guides/guide-copy.ts:97` | 규칙 이름 |
| `listKoreanScreenSentences` | `apps/web/lib/copy/haeyo.ts`(시험 `apps/web/lib/copy/__tests__/haeyo.test.ts`, 검사 스크립트 `apps/web/scripts/qa/haeyo-check.ts`) | 출처 목록 자리 |
| `renderWithConsent` | `test/acceptance/epic-20261102/support/consent-render.ts:27` | 그대로 |
| `installGtagProbe`·`resetAnalyticsForTest` | `apps/web/lib/analytics/__tests__/gtag-probe.ts:43`, `apps/web/lib/analytics/client.ts:165` | 그대로 |
| `checkoutFlowScreenElement` | `apps/web/components/global-launch/__tests__/sale-screens.tsx:157` | 그대로 |
| 처리방침 판 | `apps/web/lib/legal.ts:198` `EDITIONS`(KR ko live `krKo`). 반응 고지 자리 `apps/web/components/reactions/privacy-placement.ts`. 판을 보는 시험: `apps/web/lib/__tests__/legal.test.ts`·`legalPageEdition.test.ts`, `apps/web/components/reactions/__tests__/privacy-placement.test.ts`, 인수 `integration_test/acceptance/result-expectation-gap/privacy-item.test.ts` | 2.9 항목을 넣을 자리와 그 글을 견주는 시험 목록 |
| CIC-0002 리포트 단계 | `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002(JSON 리포터·`ultra-acceptance-report` 업로드)가 있다(type-intro-pages-32 INDEX N절) | workflow 를 바꾸지 않는다 |
| 배포 체크리스트 경로 | `.planning/epics/omikuji-draw/deploy-checklist.md`(앞 에픽 꼴). 만드는 task 는 없다 | 해당 없음 |
