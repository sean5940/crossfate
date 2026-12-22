# TASK-2 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-2 가 따르는 원문 사본이다. 사본마다 원본 경로와 입력 매니페스트의 `git_blob` 을 적었다. 6절 시그니처 전체는 `context/TASK-0a.md` 1절에 있다. TASK-0a 가 확인한 값(공유 화면별 상자·수단·감쌀 요소, `trackEvent` 대기 동작, 기존 시험 목록)은 에픽 루트의 `impl/TASK-0a.md` 확인 표가 정본이다.

## 1. ADR-0076 2.4 공유 표지

- 원본: Product `decisions/adr/0076-indexing-and-share-entry-events.md` 2.4절
- git_blob: 4d0de1db733e309bf974c990ec13fc4fe10a51a3

- 이름과 값: 질의 매개변수 `share`, 값은 `surface` 넷(`omikuji`·`result`·`match`·`group`) 가운데 하나다. UXDR-0067·UX-01 의 예시 `?share=omikuji` 를 그대로 정했다. 지금 코드에 같은 이름의 매개변수를 읽는 곳이 없다고 보았다(앞 ADR 에 없다). TASK-0a 가 확인한다.
- 붙이는 함수: 순수 함수 `withShareMarker(url, surface)` 가 기존 `share` 를 모두 지우고 `share=<surface>` 를 쿼리 끝(해시 앞)에 하나 붙인다. 다른 쿼리 조각은 원문 글자 그대로(다시 인코딩하지 않고) 순서대로 남긴다. ADR-0034 `tagShareUrl` 과 같은 방식이다. `stripShareMarker(url)` 은 그 역이다.
- 수단별 나가는 주소(기존 주소에 표지만 더한다. 기존 utm·공유 ID 는 늘리지도 줄이지도 않는다, PRD N절):

| 공유 화면 | 기존 상자 | 기기 공유·링크 복사 | 카카오톡 | 상자에 보이는 주소 |
|---|---|---|---|---|
| 뽑기 결과 omikuji | `OmikujiShareBox` | `withShareMarker(omikujiShareUrl(origin, shareId), 'omikuji')` | 없음(새로 두지 않는다) | 같은 주소의 `displayShareUrl` |
| 개인 결과 result | `ShareBar`·결과 링크 상자 | `withShareMarker(tagShareUrl(url, 수단), 'result')` | `withShareMarker(url, 'result')` | `withShareMarker(url, 'result')` |
| 궁합 결과 match | `ShareBar`·`SendLinkBox` | `withShareMarker(tagShareUrl(url, 수단), 'match')` | `withShareMarker(url, 'match')` | `withShareMarker(url, 'match')` |
| 그룹 결과 group | 그룹 링크 상자(`SendLinkBox`) | `withShareMarker(tagShareUrl(url, 수단), 'group')` | 있는 화면만 `withShareMarker(url, 'group')` | `withShareMarker(url, 'group')` |

- 어느 화면이 어느 상자를 쓰는지와 그룹 결과의 공유 수단은 TASK-0a 가 확인해 위 표를 고친다. 지금 없는 수단은 만들지 않는다(PRD N절).
- 카카오 링크: ADR-0060 2.1 의 4 는 카카오 링크를 쿼리·해시 없는 주소로 정했다. 이 에픽은 승인된 REQ-global-reach-10k-004·AC-005 에 따라 그 주소에 표지 하나만 더한다(utm 은 여전히 붙이지 않는다). 카카오 호출 인자를 글자로 견주는 앞 에픽 시험(AC-epic-20261104-i2-redo-002 의 시험)의 기대값은 표지를 붙이는 task 가 같은 커밋에서 `withShareMarker(<지금 기대 주소>, <surface>)` 로 바꾼다. ADR-0034 N절의 utm 기대값 고침과 같은 선례다.
- 받은 쪽 화면: 표지는 화면 그리기에 쓰지 않는다. 표지를 읽는 곳은 `EntryViewBeacon` 하나다(2.5). 공개 페이지 canonical 은 등록표 주소라 쿼리가 없으므로 표지 붙은 주소의 canonical 은 표지 없는 주소다(PRD 5절). 결과·궁합·뽑기 결과처럼 등록표 밖 페이지는 지금처럼 noindex 다. Worker 의 착지 측정(ADR-0034)은 utm 만 보고 이 표지는 보지 않는다. ADR-0074 의 `/` → `/ko` 307 은 쿼리를 그대로 붙여 표지가 따라간다.
- GA4 로 가는 `page_location` 은 `sanitizePageUrl` 이 쿼리를 떼므로 표지 값도 GA4 에 주소로는 가지 않는다. 표지 값은 `entry=share` 로만 간다.

S4a 계획 메모: Source 의 실제 파일은 `apps/web/components/ShareBar.tsx`·`apps/web/components/invite/SendLinkBox.tsx`·`apps/web/components/omikuji/OmikujiShareBox.tsx` 다(ADR 6절의 `components/share/` 경로가 아니다). 기존 파일 자리를 그대로 쓴다. `ShareViewTracker` 는 새 파일이라 `apps/web/components/share/ShareViewTracker.tsx` 에 둔다. 위 표의 카카오 기대값 고침이 QA 소유 인수 시험 경로에 있으면 TASK-0d 가 먼저 고친다(`context/TASK-0d.md` 4절 메모).

## 2. ADR-0076 2.5 `entry_view`

- 원본: 같은 ADR 2.5절
- git_blob: 4d0de1db733e309bf974c990ec13fc4fe10a51a3

- 자리: 클라이언트 컴포넌트 `EntryViewBeacon` 을 루트 레이아웃의 `ConsentProvider` 안에 하나 둔다. ADR-0074 `LocaleSignalBeacon` 과 같은 층이라 화면 안 클라이언트 이동에서 다시 마운트되지 않는다. 보이는 요소가 없다.
- 정하기(첫 마운트 한 번, 메모리만): 순수 함수 `entryViewParams({ href: location.href, referrer: document.referrer })` 가 매개변수나 null 을 낸다.
  1. 참조 주소의 호스트가 지금 호스트와 같으면 null(같은 사이트 안 이동이라 첫 화면이 아니다).
  2. 주소 쿼리에 유효한 `share` 표지(`shareMarkerOf`)가 있으면 `share`.
  3. 참조가 검색 엔진(`isSearchEngineReferrer`, 목록은 analytics-spec EVT-01)이면 `search`.
  4. 참조가 비었으면 `direct`.
  5. 그 밖(다른 사이트, 파싱 안 되는 참조)은 `other`.
  - `lang` 은 경로 첫 마디(`splitPublicPath`)가 `en` 이면 `en`, 접두어 없거나 `ko` 면 `ko` 다. 그 밖의 언어면 칸을 싣지 않는다(운영에서 열린 언어가 ko·en 뿐이라 생기지 않는다).
  - `page_type` 은 `entryPageType(pathname)` 이 정한다. 로케일 접두어를 뗀 경로가 `/` → home, `/guides`·`/guides/…` → guide, `/system/…` → system, `/compare/…` → compare, `/type`·`/type/…` → type, `/omikuji`·`/omikuji/…` → omikuji, `/result/…`·`/match/…`·`/group/…`·`/invite/…` → result 다. 비교 페이지의 실제 첫 마디가 `compare` 가 아니면 TASK-0a 가 그 이름으로 고친다. 일곱 값 밖의 페이지(생년월일 입력·약관·신년 운세 등)는 칸을 싣지 않는다(N절 상류 확인 요청 1).
  - 참조 주소는 이 판정에만 쓰고 저장·전송하지 않는다. 매개변수는 `entry`·`lang`·`page_type` 뿐이다.
- 보내기: `entryBeaconStep({ consent, alreadySent, params })` 가 `send`·`wait`·`drop` 을 정한다.
  - params 가 null 이거나 consent 가 `denied` 면 `drop`(끝까지 보내지 않는다).
  - consent 가 null 이면 `wait`. `subscribeConsent`(ADR-0024)로 기다린다. 이 대기는 비콘 메모리에만 있고 `trackEvent` 줄에 넣지 않는다. 그래서 화면 안 이동 뒤 다른 페이지에서 동의해도 첫 화면의 값으로 한 번 나간다. 문서를 새로 불러오면(전체 새로고침·다른 탭) 대기는 사라진다.
  - consent 가 granted 이고 탭 세션 표지(`sessionStorage` 키 `cf_entry_view`)가 있으면 `drop`, 없으면 `send` 다. `send` 면 표지를 먼저 쓰고 `trackEvent('entry_view', params)` 를 한 번 부른다. 저장소는 granted 뒤에만 읽고 쓴다(분석 목적 저장소, ADR-0024·0027). `sessionStorage` 가 막혀 throw 하면 그 문서 안에서만 한 번으로 친다.
- GA4 세션과의 관계: 판정 단위는 GA4 세션이다(hypothesis). 탭 세션 표지와 같은 사이트 참조 규칙으로 한 세션 안 다음 페이지에서 다시 나가지 않는다(AC-006 마지막 문장). 같은 GA4 세션 안에서 새 탭에 주소를 직접 쳐서 열면 한 번 더 나갈 수 있다. 지표는 「`entry_view` 가 있는 세션 수」 라 MET-01 은 그대로이고 MET-02·03 은 그 세션이 두 갈래로 셀 수 있다(3절 리스크).
- 측정 ID 는 빌드 때 `release.json` 의 `analytics.measurement_env`(`GA4_MEASUREMENT_ID`)로 받는다(ADR-0024 `measurementIdFromEnv`, ADR-0055). 값을 코드에 적지 않는다. 동의 전에는 GA4 를 부르지 않는다. gtag 스크립트도 granted 뒤에만 넣는다(ADR-0024 `AnalyticsLoader`).

S4a 계획 메모: 루트 레이아웃은 `apps/web/app/[locale]/layout.tsx` 다(ConsentProvider 가 있는 자리). 비콘 한 줄만 더한다.

## 3. ADR-0076 2.6 `share_view`·`share_click`

- 원본: 같은 ADR 2.6절
- git_blob: 4d0de1db733e309bf974c990ec13fc4fe10a51a3

- 기존 공유 묶음(`OmikujiShareBox`·`ShareBar`·`SendLinkBox`)에 선택 칸 `surface?: ShareSurface` 를 더한다. 칸이 있으면 (1) 나가는 주소에 2.4 의 표지를 붙이고, (2) 묶음 바깥 요소를 `TrackOnFirstView({ event: 'share_view', params: { surface }, threshold: 0.5 })` 로 감싸며, (3) 수단을 실행할 때마다 `trackEvent('share_click', { surface, method })` 를 부른다. 칸이 없으면 지금 동작 그대로다(표지·이벤트 없음). 네 공유 화면의 페이지가 자기 값을 넘긴다.
- `share_view` 는 `TrackOnFirstView` 인스턴스마다 한 번이라 스크롤을 여러 번 오르내려도 그 화면에 한 번이다(AC-007). 한 화면에 같은 surface 의 공유 묶음이 둘이면(예: 궁합의 `ShareBar` 와 `SendLinkBox`) 바깥 묶음 한 곳만 감싼다. TASK-0a 가 화면마다 감쌀 요소 하나를 정해 4절 표에 적는다.
- `method` 는 실제로 실행한 수단이다(UXDR-0027 선례). 기존 수단 이름(ADR-0034 `ShareMethod`: `kakao`·`copy`·`native`)을 `shareClickMethodOf` 가 `kakao`·`link`·`system` 으로 바꾼다. 「공유」 가 공유 시트 없는 브라우저에서 복사로 대신하면 `link` 다. 기기 공유는 `navigator.share` 를 부르는 때 보내고 사용자가 시트를 닫아도 센다(누름을 센다). 「이미지로 저장」 은 공유 수단이 아니라 세지 않는다(기존 `omikuji_share` 그대로).
- 기존 이벤트(`omikuji_share_view`·`omikuji_share`·`match_share_box_view`·`match_share_click` 등)는 지우지 않고 그대로 보낸다. 새 두 이벤트를 나란히 보낸다.
- v5 겉모습(UXDR-0072): 공유 묶음은 연치자 조각 하나이고 감싸는 바깥 요소는 Key `ux.omikuji_draw.02.share_box` 가 달린 요소 그대로다. 폭 1100 이상에서 오른쪽 단으로 가는 것과 어두운 판은 CSS(그리드·토큰)로만 바꾸고 DOM 순서·Key·버튼 수는 그대로라 `ShareViewTracker` 와 버튼 처리기는 겉모습과 상관없이 같다. 복사 뒤 상태 줄 「링크를 복사했어요」 와 체크 아이콘은 기존 복사 상태 그대로이고 이벤트를 더 보내지 않는다. 공유 묶음에 보이는 주소 글은 `displayShareUrl(withShareMarker(…))` 이다. UX-01 3절의 `crossfate.app/ko/omikuji?share=omikuji` 는 그 꼴의 예시이고 기존 utm·공유 ID 를 보이는 글에서 줄이는지는 지금 `displayShareUrl` 규칙 그대로다(TASK-0a 확인 항목 5).

## 4. ADR-0076 2.7(이 task 몫)

- 원본: 같은 ADR 2.7절
- git_blob: 4d0de1db733e309bf974c990ec13fc4fe10a51a3

- `AnalyticsEventParamMap` 에 세 이벤트를 더하고 이벤트별 매개변수 표(`ANALYTICS_EVENT_PARAMS`)와 이벤트별 값 표(ADR-0029 꼴)에 키·값을 더한다. `entry_view` 의 `lang`·`page_type` 은 선택 칸이다. `sanitizeEventParams` 가 값 셋 밖이면 보내지 않는 지금 규칙(ADR-0024)이 AC-008 을 지킨다.
- 응답 타입·컴포넌트 props 에 필수 칸을 더하지 않는다. 새 칸(`surface`)은 선택 칸이라 지금 props 로 렌더하는 기존 시험은 그대로 돈다.
- 나가는 공유 주소를 글자로 견주는 앞 에픽 시험(ADR-0034 N절이 고친 utm 기대값 시험, AC-epic-20261104-i2-redo-002 카카오 시험, 뽑기 공유 주소 시험)은 네 화면에 `surface` 를 넘기는 task 가 같은 커밋에서 기대값을 `withShareMarker(<지금 기대값>, <surface>)` 로 바꾼다. 승인된 REQ-004 의 직접 결과다. 화면에 글로 보이는 주소를 견주는 단언도 같은 꼴로 바꾼다. TASK-0a 가 그 시험 파일을 찾아 task 범위에 적는다.

S4a 계획 메모: 그 시험 가운데 QA 소유 인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)의 것은 TASK-0d 가 진입 웨이브에서 먼저 새 기대값으로 고친다. 이 task 는 엔지니어 소유 단위 시험(`apps/web/**/__tests__/`)만 같은 커밋에서 고친다.

## 5. ADR-0076 6절 가운데 이 task 가 몸체를 채우는 줄

- 원본: 같은 ADR 6절(전문은 `context/TASK-0a.md` 1절)
- git_blob: 4d0de1db733e309bf974c990ec13fc4fe10a51a3

```text
apps/web/lib/share/share-marker.ts   // 새 파일. 순수. 브라우저·서버 공용
  export type ShareSurface = 'omikuji' | 'result' | 'match' | 'group'
  export const SHARE_SURFACES: readonly ['omikuji', 'result', 'match', 'group']
  export const SHARE_MARKER_PARAM = 'share'
  export function withShareMarker(url: string, surface: ShareSurface): string   // 기존 share 를 모두 지우고 'share=<surface>' 를 쿼리 끝(해시 앞)에 하나. 다른 쿼리 조각은 원문 글자 그대로. 상대·절대 주소 모두
  export function stripShareMarker(url: string): string   // share 조각만 지운다. 쿼리가 비면 '?' 도 지운다
  export function shareMarkerOf(search: string): ShareSurface | null   // location.search 꼴('?a=1&share=match'). share 조각 가운데 값이 넷 안인 첫 값. 없거나 모두 넷 밖이면 null
  export type ShareClickMethod = 'kakao' | 'link' | 'system'
  export function shareClickMethodOf(method: ShareMethod): ShareClickMethod   // ADR-0034 ShareMethod: kakao → kakao, copy → link, native → system

apps/web/lib/analytics/entry-source.ts   // 새 파일. 순수
  export type EntrySource = 'share' | 'search' | 'direct' | 'other'
  export type EntryLang = 'ko' | 'en'
  export type EntryPageType = 'home' | 'guide' | 'system' | 'compare' | 'type' | 'omikuji' | 'result'
  export const SEARCH_ENGINE_HOSTS: readonly string[]   // analytics-spec EVT-01 의 정확 호스트 목록(소문자)
  export const SEARCH_APP_REFERRERS: readonly string[]   // 'android-app://com.google.android.googlequicksearchbox' 등. 앞부분 일치
  export function isSearchEngineReferrer(referrer: string): boolean   // 호스트가 목록에 있거나 google 국가 도메인 꼴(www.·m. 를 뗀 호스트가 'google.<tld>'·'google.co.<cc>'·'google.com.<cc>')이거나 검색 앱 참조. gemini.google.com 등 다른 하위 호스트는 false
  export function classifyEntry(input: { search: string; referrer: string; currentHost: string }): EntrySource | null   // 2.5 의 1~5. 같은 호스트 참조면 null
  export function entryLang(pathname: string): EntryLang | null
  export function entryPageType(pathname: string): EntryPageType | null   // 2.5 표. 밖이면 null
  export interface EntryViewParams { entry: EntrySource; lang?: EntryLang; page_type?: EntryPageType }
  export function entryViewParams(input: { href: string; referrer: string }): EntryViewParams | null   // classifyEntry 가 null 이면 null. lang·page_type 이 null 이면 칸을 두지 않는다
  export const ENTRY_VIEW_SESSION_KEY = 'cf_entry_view'
  export type EntryBeaconAction = 'send' | 'wait' | 'drop'
  export function entryBeaconStep(input: { consent: AnalyticsConsent; alreadySent: boolean; params: EntryViewParams | null }): EntryBeaconAction   // 2.5 보내기 규칙

apps/web/components/analytics/EntryViewBeacon.tsx   // 새 파일. 'use client'. 루트 레이아웃의 ConsentProvider 안에 하나
  export interface EntryViewBeaconProps { storage?: Pick<Storage, 'getItem' | 'setItem'> | null; read?: () => { href: string; referrer: string } }   // 시험 주입용. 기본 window.sessionStorage·{ location.href, document.referrer }
  export function EntryViewBeacon(props: EntryViewBeaconProps): null   // 첫 마운트에 entryViewParams 를 메모리에 두고 getConsent()·subscribeConsent 로 entryBeaconStep 을 돌린다. send 면 storage.setItem(ENTRY_VIEW_SESSION_KEY, '1') 뒤 trackEvent('entry_view', params) 한 번. 경로 변화로 다시 정하지 않는다

apps/web/lib/analytics/events.ts   // 기존 파일에 더한다
  export interface AnalyticsEventParamMap {
    /* 기존 */
    entry_view: EntryViewParams
    share_view: { surface: ShareSurface }
    share_click: { surface: ShareSurface; method: ShareClickMethod }
  }
  // ANALYTICS_EVENT_PARAMS: entry_view → ['entry', 'lang', 'page_type'], share_view → ['surface'], share_click → ['surface', 'method']
  // 이벤트별 값 표(ADR-0029 꼴): entry ∈ EntrySource, lang ∈ EntryLang, page_type ∈ EntryPageType, surface ∈ SHARE_SURFACES, method ∈ ShareClickMethod

apps/web/components/share/ShareBar.tsx   // 기존. props 에 선택 칸 하나
  // 기존 props + surface?: ShareSurface. 있으면 카카오 인자의 링크는 withShareMarker(url, surface), 복사·기기 공유는 withShareMarker(tagShareUrl(url, 수단), surface), 실행마다 trackEvent('share_click', { surface, method: shareClickMethodOf(실제 수단) })
apps/web/components/share/SendLinkBox.tsx   // 기존(ADR-0029). props 에 선택 칸 하나
  export function SendLinkBox(props: { title: string; url: string; children: React.ReactNode; surface?: ShareSurface }): JSX.Element   // surface 가 있으면 보이는 주소는 withShareMarker(url, surface). 안의 버튼은 ShareBar 와 같은 규칙
apps/web/components/omikuji/OmikujiShareBox.tsx   // 기존(ADR-0035·0042). props 에 선택 칸 하나
  // 기존 props + surface?: 'omikuji'. 있으면 보이는 주소·복사·기기 공유 주소가 withShareMarker(shareUrl, 'omikuji'). 「공유」 → system(시트 없으면 복사로 대신해 link), 「링크 복사」 → link
apps/web/components/share/ShareViewTracker.tsx   // 새 파일. 'use client'
  export function ShareViewTracker(props: { surface: ShareSurface; children: React.ReactElement }): JSX.Element   // TrackOnFirstView({ event: 'share_view', params: { surface }, threshold: 0.5, children }). 네 화면의 공유 묶음 바깥 요소 하나를 감싼다(2.6)

단위 시험(CIC-0001 에서 돈다. apps/web/**/__tests__ 아래)
  it: 'share marker appends one surface and keeps other query bytes'
  it: 'entry classification share > search > direct > other, same host is null'
  it: 'search engine referrers include google ccTLDs and exclude gemini.google.com'
  it: 'entry beacon step waits on null consent and drops on denied'
```

## 6. ADR-0076 N절 상류 확인 요청 1(지금 답)

- 원본: 같은 ADR N절 「상류 확인 요청」 1
- git_blob: 4d0de1db733e309bf974c990ec13fc4fe10a51a3

- 1. `page_type` 일곱 값 밖의 첫 화면. 질문: 생년월일 입력(`/birth`)·약관·신년 운세 화면처럼 REQ-global-reach-10k-005 의 일곱 값(home·guide·system·compare·type·omikuji·result)에 없는 페이지가 세션 첫 화면이면 `entry_view` 를 어떻게 보낼까? 선택지: (가) `page_type` 칸 없이 `entry`·`lang` 만 보낸다(MET-01 을 줄이지 않는다) / (나) 값 목록에 `other` 를 더해 보낸다 / (다) 보내지 않는다(MET-01 이 그만큼 작다). 제안 표지 `[S0]`. (나)는 hypothesis.md 이벤트 목록의 `page_type` 값 일곱을 바꾸고 (다)는 MET-01 이 세는 집단(유입 이벤트가 있는 세션)을 줄여 둘 다 S0 산출물을 바꾼다. (가)는 REQ-005 의 「함께 실어야 한다」 의 읽기만 정한다. 답이 오기 전까지 이 ADR 은 (가)다.

## 7. analytics-spec 1·2절

- 원본: Product `epics/global-reach-10k/analytics-spec.md` 1절·2절
- git_blob: f77a3081955d566e6e34fd6830f66c9362167b34

개인을 알아볼 수 있는 값(생년월일·성별·출생 시각·출생지)과 결과 내용·전체 참조 주소는 매개변수에도 공유 표지에도 넣지 않는다. 공유 표지는 화면 종류(`share=<surface>`)만 담는다.

`entry` 판정 순서와 검색 엔진 호스트 목록은 `context/TASK-0d.md` 5절에 같은 blob 원문이 있다. 구현은 그 목록을 `SEARCH_ENGINE_HOSTS`·`SEARCH_APP_REFERRERS` 에 글자 그대로 옮긴다. 목록 원문:

- Google: `google.<ccTLD>`·`www.google.<ccTLD>`·`m.google.<ccTLD>` 와 `google.co.<cc>`·`google.com.<cc>` 꼴(앞에 `www.` 가능). `gemini.google.com` 등 그 밖의 google 하위 호스트는 넣지 않는다.
- Bing: `bing.com`·`www.bing.com`·`cn.bing.com`
- Naver: `naver.com`·`www.naver.com`·`m.naver.com`·`search.naver.com`·`m.search.naver.com`
- Daum: `daum.net`·`www.daum.net`·`m.daum.net`·`search.daum.net`·`m.search.daum.net`
- Yahoo: `search.yahoo.com`·`search.yahoo.co.jp`
- DuckDuckGo: `duckduckgo.com`·`html.duckduckgo.com`
- Baidu: `baidu.com`·`www.baidu.com`·`m.baidu.com`
- Yandex: `yandex.ru`·`yandex.com`
- 그 밖: `www.ecosia.org`·`search.brave.com`·`www.startpage.com`·`www.qwant.com`·`search.zum.com`
- 검색 앱 참조: `android-app://com.google.android.googlequicksearchbox`

### EVT-global-reach-10k-01 세션 첫 화면을 봤다
instruments: MET-global-reach-10k-01; event-name: entry_view; trigger-path: /ko; trigger: load; conversion: true; collects: ga4_cookie

매개변수: `entry`(`search` | `share` | `direct` | `other`), `lang`(`ko` | `en`), `page_type`(`home` | `guide` | `system` | `compare` | `type` | `omikuji` | `result`). `/result`·`/match`·`/group`·`/invite` 는 `result` 다. 일곱 값 밖의 화면이면 `page_type` 을 빼고 보낸다(ADR-0076 N절 상류 확인 요청 1).
세는 시점: 세션의 첫 화면이 그려지고 동의가 있을 때 한 번. 동의가 나중에 오면 그때 한 번 보낸다. 보낸 뒤 sessionStorage `cf_entry_view` 에 적어 같은 탭 세션에서 다시 보내지 않는다(ADR-0076 2.5 `entryBeaconStep`). MET-01 셈은 이 이벤트가 하나 이상 난 세션 수다. `entry`·`lang`·`page_type` 별 값을 함께 적는다.
쓰는 곳: 루트 레이아웃의 `EntryViewBeacon`. 모든 화면에서 돈다.

### EVT-global-reach-10k-02 검색에서 들어왔다
instruments: MET-global-reach-10k-02; event-name: entry_view; trigger-path: /ko; trigger: flow; conversion: true; collects: ga4_cookie

매개변수: EVT-global-reach-10k-01 과 같은 이벤트다. 셀 때 거르는 조건은 「`entry` 가 `search`」 다.

### EVT-global-reach-10k-03 공유 링크로 들어왔다
instruments: MET-global-reach-10k-03; event-name: entry_view; trigger-path: /ko; trigger: flow; conversion: true; collects: ga4_cookie; ratio-part: numerator

매개변수: EVT-global-reach-10k-01 과 같은 이벤트다. 분자로 셀 때 거르는 조건은 「`entry` 가 `share`」 다. 어느 화면에서 공유됐는지는 주소의 표지로만 알고 매개변수에 따로 싣지 않는다.

### EVT-global-reach-10k-04 공유 묶음이 보였다
instruments: MET-global-reach-10k-04; event-name: share_view; trigger-path: /omikuji/result; trigger: flow; conversion: false; collects: ga4_cookie; ratio-part: denominator

매개변수: `surface`(`omikuji` | `result` | `match` | `group`).
세는 시점: 공유 묶음이 화면에 절반 이상 처음 들어올 때 그 페이지 보기에서 한 번(`TrackOnFirstView`, ADR-0027).
쓰는 곳: `ShareBar`·`SendLinkBox`·`OmikujiShareBox` 를 감싼 `ShareViewTracker`(ADR-0076 2.6). 결과 화면은 입력 뒤에 열려 `trigger` 는 `flow` 다.

### EVT-global-reach-10k-05 공유 수단을 눌렀다
instruments: MET-global-reach-10k-03, MET-global-reach-10k-04; event-name: share_click; trigger-path: /omikuji/result; trigger: flow; conversion: false; collects: ga4_cookie; ratio-part: MET-global-reach-10k-03:denominator, MET-global-reach-10k-04:numerator

매개변수: `surface`(`omikuji` | `result` | `match` | `group`), `method`(`kakao` | `link` | `system`). 버튼 종류는 `shareClickMethodOf` 로 바꾼다(kakao→kakao, copy→link, native→system).
세는 시점: 공유 버튼을 누를 때마다.
쓰는 곳: 세 공유 묶음의 버튼 처리기(ADR-0076 2.6). 시스템 공유 창을 사람이 닫아도 누른 것으로 센다.

### 2. 동의 전에는 보내지 않는다(쿠키 동의 배너)

동의 배너(수락 버튼 `[data-sdlc-consent=accept]`)와 동의 뒤에만 보내는 `trackEvent` 는 앞 에픽 것을 그대로 쓴다(ADR-0024). 동의 전에는 어떤 이벤트도 보내지 않는다. 거절하면 끝까지 보내지 않는다.
`entry_view` 는 동의 전에 참조와 표지를 읽어 두기만 하고 보내지 않는다. 동의 전에는 sessionStorage 에도 적지 않는다.
측정 ID 는 빌드 때 `release.json` 의 `analytics.measurement_env`(`GA4_MEASUREMENT_ID`) 환경 변수로 받는다. 값은 코드에 적지 않는다.
동의 전에 나야 하는 지표는 없다.

## 8. 테스트 계획의 이 task tested-by TC

- 원본: Product `epics/global-reach-10k/test-plan.md` 2절
- git_blob: bcb3d486e4d0c9b50d44debab8be8168c26afc37

이 task 의 `tested-by` 는 TC-global-reach-10k-011~019 다. 같은 blob 의 원문 전체(전제·동작·관측 결과)가 `context/TASK-0d.md` 2절에 글자 그대로 있고 1.2 유입 판정 표는 같은 파일 1절이다. 아래는 이 task 의 TC 판정 줄 원문이다.

### TC-global-reach-10k-011 공유 표지 함수가 화면 종류 하나만 붙이고 다른 쿼리 글자를 그대로 둔다
verifies: AC-global-reach-10k-005; oracle: integration

- 관측 결과:
  - 결과 주소마다 `share` 조각이 정확히 하나이고 값이 넘긴 surface 다. 그 조각이 쿼리 끝, 해시 앞에 있다.
  - 다른 쿼리 조각이 원문 글자 그대로(`%2F` 를 다시 인코딩하지 않음) 순서대로 남는다. 해시 `#top` 이 남는다. 상대 주소는 상대 주소로 남는다.
  - `stripShareMarker(withShareMarker(u, s))` 가 `u` 에서 `share` 조각만 뺀 주소와 같다. 쿼리가 비면 `?` 도 없다.
  - `shareMarkerOf('?a=1&share=match')` 는 `'match'`, `'?share=bogus'`·`''` 는 `null` 이다.
  - `SHARE_SURFACES` 가 `['omikuji', 'result', 'match', 'group']` 이다.
  - 양성 대조: 네 입력 결과가 서로 다르고 모두 입력과 다르다.

### TC-global-reach-10k-012 두 언어의 공유 화면 넷에서 수단마다 만든 링크에 표지가 하나뿐이고 표지를 떼면 바꾸기 전 링크와 같다
verifies: AC-global-reach-10k-005; oracle: widget

- 관측 결과:
  - (가) 의 나가는 주소마다 `share` 조각이 정확히 하나이고 값이 그 화면의 surface 다.
  - (가) 의 주소에 `stripShareMarker` 를 하면 같은 수단의 (나) 주소와 글자까지 같다. 연·월·일 숫자(`1990`·`05`·`17`) 나옴 수도 따로 세어 (가) ≤ (나) 를 단언한다.
  - 화면에 보이는 공유 주소(`ux.omikuji_draw.02.share_url` 과 다른 상자의 주소 글자)가 표지가 붙은 같은 주소다.
  - 카카오 갈래 주소에는 utm 이 없고 `share` 하나만 있다(ADR-0076 2.4).
  - 양성 대조: 여덟 판(넷 × 두 언어) 모두 누른 수단이 하나 이상이고, (가)·(나) 주소가 서로 다르다.

### TC-global-reach-10k-013 표지가 붙은 링크를 쿠키 없이 열면 표지를 뗀 링크와 같은 화면 글이 그려지고 canonical 도 같다
verifies: AC-global-reach-10k-005; oracle: integration; baseline: green

- 관측 결과:
  - (가)·(나) 의 상태 코드가 같고, `main` 의 보이는 글(태그를 뗀 글자, 빌드마다 바뀌는 nonce·시간 값 제외)이 같다.
  - (가)·(나) 의 canonical href 가 같다(있으면). 해설 글 (가) 의 canonical 은 쿼리 없는 주소다(PRD 5절).
  - 양성 대조: 네 화면 모두 (나) 의 `main` 글이 비어 있지 않다.

### TC-global-reach-10k-014 유입 판정 함수가 1.2 표의 행마다 정한 entry·lang·page_type 을 낸다
verifies: AC-global-reach-10k-006; oracle: integration

- 관측 결과:
  - 반환이 표의 값과 같다. 「없음」 칸은 반환 객체에 그 키가 없다(`'page_type' in result` 가 false). E12 는 `null` 이다.
  - 반환 객체의 키가 `entry`·`lang`·`page_type` 밖에 없다.
  - `isSearchEngineReferrer` 는 `https://www.google.de/`·`https://google.com.au/`·`https://m.google.co.jp/` 에 true, `https://gemini.google.com/`·`https://mail.google.com/`·`https://notgoogle.com/` 에 false 다.
  - 양성 대조: 표 행 수가 18 이고 네 entry 값이 모두 한 번 이상 나온다.

### TC-global-reach-10k-015 동의한 새 세션의 네 가지 들어옴마다 entry_view 가 1건이고 같은 세션의 다음 페이지 둘에서는 늘지 않는다
verifies: AC-global-reach-10k-006; oracle: widget; observes: EVT-global-reach-10k-01, EVT-global-reach-10k-02, EVT-global-reach-10k-03

- 관측 결과:
  - 1번 뒤 가짜 GA4 의 `entry_view` 호출이 정확히 1건이고 매개변수가 표의 행과 같다(차례로 share·search·direct·other).
  - `sessionStorage` 에 `cf_entry_view` 가 쓰였다(`ENTRY_VIEW_SESSION_KEY`).
  - 2·3번 뒤에도 `entry_view` 는 1건 그대로다.
  - 3번을 외부 참조(`https://example.org/`)로 바꿔도 `cf_entry_view` 가 있어 1건 그대로다.
  - `storage` 의 `setItem` 이 throw 하는 문맥에서는 1번 뒤 1건이고 2번 뒤에도 1건이다(그 문서 안에서만 한 번).
  - 양성 대조: 네 시나리오 합이 정확히 4건이다.

### TC-global-reach-10k-016 동의가 정해지지 않은 첫 화면은 기다렸다가 동의하면 첫 화면 값으로 한 번 보낸다
verifies: AC-global-reach-10k-006; oracle: widget

- 관측 결과:
  - 동의 전에는 `entry_view` 가 0건이고 `sessionStorage` 의 `getItem`·`setItem` 호출이 0회다.
  - granted 뒤 `entry_view` 가 정확히 1건이고 매개변수가 `{ entry: 'search', lang: 'ko', page_type: 'home' }` 다(첫 화면 값).
  - `entryBeaconStep` 이 `{ consent: null, alreadySent: false, params }` 에 `'wait'`, `{ consent: 'granted', alreadySent: true, params }` 에 `'drop'`, `{ consent: 'granted', alreadySent: false, params: null }` 에 `'drop'`, `{ consent: 'granted', alreadySent: false, params }` 에 `'send'` 를 낸다.
  - 양성 대조: granted 직후 `cf_entry_view` 가 있다.

### TC-global-reach-10k-017 동의한 세션에서 공유 화면 넷의 share_view 는 오르내림 두 번에도 1건이고 share_click 은 수단마다 1건씩 맞는 method 로 나간다
verifies: AC-global-reach-10k-007; oracle: widget; observes: EVT-global-reach-10k-04, EVT-global-reach-10k-05

- 관측 결과:
  - 1번 뒤 `share_view` 가 그 화면에 정확히 1건이고 `{ surface: <그 화면 값> }` 이다. 비율 0.4 만 넣으면 0건이다(threshold 0.5).
  - 한 화면에 공유 묶음이 둘이어도(궁합의 `ShareBar`·`SendLinkBox`) `share_view` 는 1건이다.
  - 2번에서 실행한 수단마다 `share_click` 이 1건씩이고 `method` 가 「공유」 system, 「링크 복사」 link, 카카오톡 kakao 다. `surface` 가 그 화면 값이다.
  - 3번은 복사로 대신하여 `method` 가 link 다. 시트를 사용자가 닫아도(`navigator.share` 가 AbortError 로 거부) system 1건이 센다.
  - 「이미지로 저장」 을 누르면 `share_click` 이 늘지 않는다.
  - 기존 이벤트(`omikuji_share_view`·`omikuji_share`·`match_share_box_view`·`match_share_click` 등, 그 화면에 있던 것)도 바꾸기 전과 같은 횟수로 나간다.
  - `shareClickMethodOf` 가 kakao→kakao, copy→link, native→system 이다.
  - 양성 대조: 네 화면 합 `share_view` 가 4건이다.

### TC-global-reach-10k-018 거절한 세션은 세 이벤트가 0건이고 분석 저장소를 쓰지 않는다
verifies: AC-global-reach-10k-008; oracle: widget

- 관측 결과:
  - 가짜 GA4 가 받은 `entry_view`·`share_view`·`share_click` 이 모두 0건이다. gtag 스크립트가 문서에 없다(ADR-0024 `AnalyticsLoader`).
  - `sessionStorage` 에 `cf_entry_view` 가 없고 비콘이 저장소를 읽거나 쓴 호출이 0회다.
  - `entryBeaconStep({ consent: 'denied', … })` 가 `'drop'` 이다.
  - 양성 대조: 이 TC 안에서 같은 절차를 granted 로 한 판 함께 돌려 세 이벤트 합이 0 보다 크다.

### TC-global-reach-10k-019 동의한 세션의 세 이벤트 매개변수가 정한 키와 값 목록 안에만 있다
verifies: AC-global-reach-10k-008; oracle: widget

- 관측 결과:
  - `entry_view` 키는 `entry`·`lang`·`page_type` 의 부분집합, `share_view` 는 `surface` 뿐, `share_click` 은 `surface`·`method` 뿐이다(ADR-0024 의 기존 공통 칸 `page_location` 등은 이 증분 매개변수가 아니라 보지 않는다).
  - 값이 모두 목록 안이다. entry ∈ share·search·direct·other, lang ∈ ko·en, page_type ∈ home·guide·system·compare·type·omikuji·result, surface ∈ omikuji·result·match·group, method ∈ kakao·link·system.
  - 어느 값에도 `1990`·`05-17`·`example.org`·`secret` 글자가 없다.
  - 목록 밖 값과 키는 `sanitizeEventParams` 가 떼어 보내지 않는다.
  - 양성 대조: 모은 호출이 세 이벤트 모두 하나 이상이다.

## 9. 화면 명세 UX-global-reach-10k-01(공유 묶음)

- 원본: Product `epics/global-reach-10k/ux/screens/UX-global-reach-10k-01.md` 1절 일부·3절 일부·4절 일부
- git_blob: 796e9bc3afa71c367b3efed25ceb8e7938c8a4cd

1절 일부:

- 공유 묶음 조각: 연치자 조각. 제목(Hahmlet 700 20/28), 안내 한 줄, 공유 주소 칸(새모시 바탕, 1px 솔기 테두리, 모서리 0), 두 테두리 버튼 「공유」·「링크 복사」 를 1:1 로 나란히, 그 아래 상태 줄.
- 공유 버튼은 기존 두 수단 「공유」(기기 공유 창, `method` system)와 「링크 복사」(`method` link) 그대로다. 지금 없는 카카오톡 버튼은 이 증분에 새로 두지 않는다(PRD N절). 카카오톡 공유가 이미 있는 화면은 그 버튼을 `method` kakao 로 센다.
- 공유 주소에는 공유 표지 하나가 붙는다. 매개변수 이름은 ADR-0076 이 정한 `share` 이고 값은 화면 종류 `surface` 하나다: 뽑기 결과 omikuji, 개인 결과 result, 궁합 결과 match, 그룹 결과 group. 생년월일·결과 내용은 표지에 넣지 않는다.
- 다른 공유 화면 셋(개인·궁합·그룹 결과)은 자기 공유 묶음에 같은 규칙을 쓴다. 버튼 문구·자리는 지금 화면 그대로 두고 공유 주소에 자기 `surface` 값 표지만 붙인다. 그 화면들은 그리지 않는다(바뀌는 시각 요소가 공유 주소 글자뿐이다).
- 측정: 분석 쿠키에 동의한 세션에서만 보낸다. 공유 묶음(`share_box`)이 화면에 처음 들어올 때 `share_view` 를 그 화면에 한 번(`surface`), 공유 버튼·링크 복사를 누를 때마다 `share_click`(`surface`·`method`)을 보낸다. 거절한 세션은 보내지 않는다. 이벤트를 보내도 못 보내도 화면은 바뀌지 않는다.

3절 일부:

| 자리 | 문구 |
|---|---|
| 공유 묶음 제목 | 친구에게 뽑기 링크 보내기 |
| 공유 묶음 안내 | 받은 친구도 오늘의 뽑기를 바로 해 볼 수 있어요. 링크에는 뽑기 화면 주소만 담겨요. |
| 공유 주소 | crossfate.app/ko/omikuji?share=omikuji |
| 공유 버튼 | 공유 |
| 링크 복사 버튼 | 링크 복사 |
| 복사 완료 | 링크를 복사했어요 |

다른 공유 화면의 주소 값은 result·match·group 이다.

4절 일부:

| 요소 | UXKEY | 동작 |
|---|---|---|
| 공유 묶음 | uxkey:ux.omikuji_draw.02.share_box | 이어받은 Key. 직계 글자 없음. 처음 화면에 들어올 때 동의한 세션에서 share_view 한 번 |
| 공유 주소 | uxkey:ux.omikuji_draw.02.share_url | 이어받은 Key. 공유 표지가 붙은 주소 |
| 공유 버튼 | uxkey:ux.omikuji_draw.02.native_share | 이어받은 Key. 기기 공유 창. share_click method system |
| 링크 복사 | uxkey:ux.omikuji_draw.02.copy_link | 이어받은 Key. share_click method link |

S4a 계획 메모: UX-01 은 공유 묶음 문구가 앞 화면과 같다고 적었다. 이 task 는 문구·Key·DOM 순서를 바꾸지 않고 주소 표지와 이벤트만 더한다(ADR-0076 2.6 v5 겉모습 문단). 기존 공유 묶음 문구가 위 표와 다르면 기존 문구를 그대로 두고 구현 문서 「판정 요약」 에 적는다.
