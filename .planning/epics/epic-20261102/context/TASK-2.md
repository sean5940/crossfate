# epic-20261102 설계 사본 — ADR-0024 2·6절 원문

S4a 생산 세션이 S4b 워커용으로 옮긴 사본이다. S4b 워커는 Product 를 읽지 못한다. 원문과 다르면 원문이 이긴다. TASK-2·5·6·7 과 TASK-0a 가 읽는다.

## 1. 출처

| Product 경로 | git blob | 입력 사본 sha256 |
|---|---|---|
| decisions/adr/0024-ga4-events-and-consent.md | a963e1b847106f28dec42aa42b906ed9c06f96c3 | f03e6ae7308e5c5b905c4d33f4e25be125049ff33c067787a30945dcd6834353 |

## 2. ADR-0024 2절 원문

**결정**: 측정 ID 는 `next.config` 의 `env` 로 빌드 때 `GA4_MEASUREMENT_ID` 를 넣어 꼴을 검사한 값만 쓰고, 루트 레이아웃의 `ConsentProvider` 가 동의 상태(쿠키 `analytics_consent` 의 `granted`·`denied`, 저장 실패 때는 그 페이지 주소에 묶인 메모리 값)를 들고 `AnalyticsLoader`·`ConsentBanner`·`CookieSettingsButton` 에 나눠 주며, `granted` 일 때만 gtag.js 를 불러 `send_page_view: false` 와 아이디를 지운 페이지 정보로 설정하고, 이벤트는 `trackEvent`·`trackEventThen` 한 곳에서 허용 매개변수만 걸러 보내되 동의가 아직 없으면 그 페이지 안에서만 줄 세워 두었다가 허용이 나면 보내고 거부되면 버리며, 허용을 거둔 방문자는 `ga-disable` 표지로 수집을 멈추고 `_ga` 쿠키를 지운다.

부연:

### 2.1 측정 ID 와 불러오기

- 측정 ID. `next.config` 가 `env: { GA4_MEASUREMENT_ID: process.env.GA4_MEASUREMENT_ID ?? '' }` 로 빌드 때 값을 코드에 넣는다. `measurementIdFromEnv` 는 `^G-[A-Z0-9]{4,}$` 꼴이 아니면 null 이고 그러면 gtag.js 를 부르지 않으며 모든 이벤트가 아무것도 하지 않는다(로컬·시험·CI 빌드의 기본). 값을 코드나 문서에 적지 않는다. 측정 ID 가 없어도 배너와 쿠키 설정 링크는 그대로 보인다. 방문자에게 묻는 일과 실제로 불러올 수 있는지는 따로다.
- 불러오기(`AnalyticsLoader`, 루트 레이아웃에 하나). 동의가 `granted` 가 되는 때(처음 렌더에서 이미 저장된 `granted` 이거나 배너에서 허용) 한 번만 `https://www.googletagmanager.com/gtag/js?id=<ID>` 를 `async` 로 넣고 `window.dataLayer`·`window.gtag` 를 정의한 뒤 `gtag('js', new Date())`, `gtag('config', ID, { send_page_view: false, page_location, page_referrer, page_title, allow_google_signals: false, allow_ad_personalization_signals: false })` 를 부른다. 쿠키 만료는 GA4 기본값(마지막 방문부터 2년)을 바꾸지 않는다(UX-epic-20261102-06 보유 기간 문구). `granted` 가 아니면 스크립트 요소도 `gtag` 도 `dataLayer` 도 만들지 않는다. 그래서 고르기 전과 거부 뒤에는 GA4 요청과 `_ga` 쿠키가 0이다(AC-epic-20261102-028). 허용 뒤 같은 페이지에서 거두었다가 다시 허용하면 스크립트를 다시 넣지 않고 `ga-disable` 표지만 푼다.
- 사이트에 CSP 가 있으면 `script-src`·`connect-src` 에 `https://www.googletagmanager.com`·`https://*.google-analytics.com`·`https://*.analytics.google.com` 을 더한다(TASK-0a 가 CSP 유무를 N절에 적는다).

### 2.2 동의 배너와 쿠키 설정 링크(REQ-epic-20261102-022·025~027)

- 범위. 배너와 쿠키 설정 링크는 루트 레이아웃이 그리므로 이 앱의 모든 페이지에 있다. GA4 를 불러올 수 있는 페이지도 같은 범위다(`AnalyticsLoader` 가 같은 레이아웃에 있다). 메인·생년월일 입력·결과·궁합·결제 화면·처리방침이 모두 든다(UX-epic-20261102-05 1절, AC-epic-20261102-031 의 다음 화면). 레이아웃 밖에서 그리는 응답(API·OG 이미지·정적 파일)은 HTML 페이지가 아니라 대상이 아니다.
- 언제 뜨나. `ConsentProvider` 의 상태가 null(저장된 선택 없음)이거나 쿠키 설정 링크로 다시 연 때만 `ConsentBanner` 를 그린다. 저장된 선택은 서버가 요청 쿠키로 읽어 `ConsentProvider` 의 처음 값으로 넘긴다. 그래서 저장된 선택이 있는 방문자의 처음 HTML 에 배너가 없고 깜빡이지 않는다(AC-epic-20261102-030). 서버가 읽은 값과 브라우저 `document.cookie` 가 다르면 브라우저 값을 따른다.
- 모양과 자리. UX-epic-20261102-05 대로 `section[aria-label]`(Key `banner`) 안에 설명(`banner_text`) → 처리방침 링크(`privacy_link`) → 허용(`accept_button`)·거부(`reject_button`) 두 `button` 이다. 두 버튼은 같은 컴포넌트·같은 클래스로 그려 크기 단계 토큰이 같다(AC-epic-20261102-027). 허용 버튼에 S6 스모크 계약 속성 `data-sdlc-consent="accept"`, 거부 버튼에 `data-sdlc-consent="reject"` 를 함께 단다. 띠는 `position: fixed; bottom: 0` 이고 문서 순서에서 레이아웃 본문과 쿠키 설정 링크 뒤다. 모달이 아니다: 포커스를 가두지 않고, 뜰 때 포커스를 옮기지 않으며, 스크롤을 막지 않고, 닫기 단추와 ESC 닫기가 없다.
- 가리지 않기(AC-epic-20261102-033). `ConsentBanner` 가 `ResizeObserver` 로 띠 높이를 재어 `document.documentElement` 의 CSS 변수 `--consent-banner-h` 에 넣고, 전역 CSS 가 `html { scroll-padding-bottom: var(--consent-banner-h, 0px) }` 와 `body { padding-bottom: var(--consent-banner-h, 0px) }` 를 둔다. 배너가 닫히면 변수를 지운다. 그래서 어느 카드·제한 사실 문장·동의 칸·결제 버튼도 화면 안으로 스크롤하면 띠 위에 온다. 띠 안 글은 줄바꿈하고 가로 크기를 고정하지 않아 375px 에서 가로 넘침이 없다.
- 고르지 않아도 쓴다(REQ-epic-20261102-027, AC-epic-20261102-034). 배너는 페이지의 어떤 동작도 기다리지 않는다. 카드 이동과 결제창 열기는 동의 상태가 null 이면 이벤트를 줄에만 넣고 바로 이어간다(2.4 `trackEventThen`).
- 허용(REQ-epic-20261102-024). `setConsent('granted')` → 배너를 닫는다 → `AnalyticsLoader` 가 불러온다 → 그 페이지 줄에 든 이벤트(메인이면 `home_view`, 결제 화면이면 `checkout_view`)를 gtag 가 정의된 뒤 차례대로 보낸다. 페이지를 다시 불러오지 않으므로 문서 요청이 새로 나가지 않는다(AC-epic-20261102-029). 보기 이벤트는 `TrackOnMount` 가 마운트 때 줄에 넣은 한 건이라 한 번만 나간다.
- 거부. `setConsent('denied')` → 배너를 닫는다 → 줄을 비운다. 불러온 적이 없으면 그것으로 끝이다.
- 거두기(REQ-epic-20261102-026, AC-epic-20261102-032). 허용 상태에서 쿠키 설정을 열어 거부를 고르면 위 거부에 더해 (1) `window['ga-disable-<ID>'] = true` 로 그 페이지의 gtag 수집을 멈추고(Google 이 정한 거부 표지), (2) `clearGaCookies` 가 이름이 `_ga` 로 시작하는 쿠키를 지금 호스트와 그 상위 도메인 각각에 `Max-Age=0`, `path=/` 로 지운다. 다음 페이지부터는 저장된 `denied` 때문에 불러오지 않는다.
- 포커스 돌려주기. 쿠키 설정 링크로 연 배너는 닫힐 때 그 링크(같은 페이지의 그 `button`)로, 처음 뜬 배너는 `main`(레이아웃의 `main` 에 `tabIndex={-1}`)으로 포커스를 돌린다. 배너 안에 포커스가 없을 때 닫혔으면 포커스를 옮기지 않는다(시작 자리 포커스를 빼앗지 않는다, UX-epic-20261102-05 1절).
- 쿠키 설정 링크. `CookieSettingsButton`(Key `cookie_settings`, 글 「쿠키 설정」/「Cookie settings」)은 페이지 이동이 없는 `button` 이고 링크처럼 보이게 그린다. 루트 레이아웃의 바닥 자리에 하나만 둔다. 기존 바닥글이 있으면 그 안 끝이다. 결제 화면에서는 문서 순서상 결제 버튼 뒤다(ADR-0023 2.4). 누르면 `openConsentBanner()` 가 배너를 다시 연다. 처리방침 GA4 항목의 「쿠키 설정 열기」(Key `ux.epic_20261102.06.cookie_settings_link`)도 같은 함수를 부르는 `button` 이다.
- 처리방침 링크. `privacy_link` 는 `publicPath(locale, '/legal/' + PRIVACY_POLICY_SLUG) + '#google-analytics'` 로 가는 `a` 다. 슬러그 상수 이름은 ADR-0020 의 처리방침 자리를 따르고 TASK-0a 가 N절에 적는다.
- 문구. UX-epic-20261102-05 3절 값을 `apps/web/i18n/<locale>/` 의 `consent.*` 키에 둔다. 배너 영역 이름(`aria-label`)도 같다.

### 2.3 선택 저장(REQ-epic-20261102-025)

- 저장소는 쿠키 하나다: `analytics_consent=granted|denied; Path=/; Max-Age=15552000(180일); SameSite=Lax`, https 면 `Secure`. 서버가 처음 렌더에서 읽을 수 있어서 웹 저장소가 아니라 쿠키를 고른다. 180일이 지나면 다시 묻는다.
- 저장 확인. `persistConsent` 는 쓴 뒤 `document.cookie` 를 다시 읽어 같은 값이 있는지 본다. 없으면(쿠키 쓰기가 막힘) 저장 실패다. 웹 저장소로 대신 저장하지 않는다. AC-epic-20261102-031 은 쿠키와 웹 저장소가 둘 다 막힌 브라우저를 보고, 서버가 읽을 수 없는 저장소는 처음 렌더 배너 규칙과 어긋나기 때문이다.
- 저장 실패 때. 고른 값을 메모리에 그때의 `location.pathname` 과 함께 둔다. 주소 경로가 바뀌면(클라이언트 이동 포함) 메모리 값은 무효이고 상태는 null 로 돌아가 배너가 다시 뜬다. 허용으로 GA4 를 이미 불러온 뒤 무효가 되면 `ga-disable` 표지를 켜서 다시 허용하기 전까지 수집 요청을 0으로 둔다. 문서를 새로 받는 이동이면 메모리가 없어지므로 같은 결과다(AC-epic-20261102-031).
- 이벤트 `analytics-consent`(`window` CustomEvent, detail `granted`·`denied`)는 상태가 바뀔 때마다 난다. 시험과 다른 클라이언트 코드는 이 이벤트로 상태 변화를 본다.

### 2.4 이벤트(REQ-epic-20261102-016~021)

- 페이지 정보 지우기. `page_location`·`page_referrer` 는 `sanitizePageUrl` 을 거친 값이다. 같은 사이트 주소면 경로의 `result`·`match`·`group`·`report`·`checkout`·`payment` 다음 조각을 `_` 로 바꾸고 쿼리와 해시를 모두 뗀다(`https://crossfate.app/result/_`). 다른 사이트 앞 주소는 원점(`https://host/`)만 남긴다. `page_title` 은 경로 종류(`home`·`birth`·`result`·`match`·`legal`·`other`)다. 문서 제목에 이름이 들 수 있어서다. 이벤트를 보낼 때마다 `trackEvent` 가 지금 주소로 같은 세 값을 다시 실어 클라이언트 이동 뒤에도 아이디가 실리지 않게 한다. 주소 정보는 GA4 기본 칸이라 REQ-epic-20261102-020 의 사용자 정의 매개변수 셋에 세지 않는다.
- 이벤트 매개변수(`ANALYTICS_EVENT_PARAMS`). 이벤트마다 허용 키가 하나다: `home_view`→`layout`, `home_card_click`→`card`, `checkout_view`·`purchase_button_click`→`product`. 값이 정해진 셋(`dashboard`, `personal|group|match`, `luck-deep|match-deep`) 밖이면 그 이벤트를 보내지 않고 개발 빌드에서만 콘솔 경고를 낸다. 타입도 `AnalyticsEventParamMap` 으로 막는다.
- 보내기(`trackEvent`). 동의가 `granted` 이고 `window.gtag` 가 있으면 `gtag('event', name, { ...허용 매개변수, page_location, page_referrer, page_title })`. 동의가 null 이면 그 페이지의 메모리 줄에 넣고 허용이 나면 차례대로 보내며 거부면 비운다. 줄은 페이지를 떠나면 사라진다. `denied` 면 아무것도 하지 않는다. 안에서 나는 예외는 모두 잡고 부른 쪽에 throw 하지 않는다.
- 넘기고 이어가기(`trackEventThen`). 동의가 `granted` 이고 gtag 가 있으면 `gtag('event', …, { event_callback, event_timeout: 300, transport_type: 'beacon' })` 로 보내고 `event_callback` 이나 `ANALYTICS_HANDOFF_TIMEOUT_MS`(300ms) 가운데 먼저 오는 때 `next()` 를 한 번만 부른다. 그 밖(동의 null·denied, gtag 없음, ID 없음, 예외)이면 줄 세우기만 하고 `next()` 를 바로 부른다. 그래서 수집 요청이 다음 동작보다 먼저 나가고(AC-epic-20261102-020·022), GA4 스크립트가 막혀도 300ms 뒤 이어간다(AC-epic-20261102-024).
- 이벤트 자리.
  - `home_view`: 메인 렌더 안 `TrackOnMount`(ADR-0023 `HomeDashboard`). 마운트마다 한 번이고 React 개발 모드 두 번 실행은 ref 로 막는다. 새로고침은 새 마운트라 한 번 더 난다(AC-epic-20261102-019).
  - `home_card_click`: `HomeCardLink` 의 `trackEventThen(…, () => location.assign(href))`(ADR-0023).
  - `checkout_view`: `CheckoutOpenStepBlock` 을 감싸는 기존 결제 화면 컴포넌트 안 `TrackOnMount`(`product`). 결제 화면이 별도 주소가 아니라 결과·궁합 페이지 안 블록이면 그 블록이 처음 보이게 그려질 때 한 번이다. TASK-0a 가 어느 꼴인지 N절에 적는다.
  - `purchase_button_click`: 기존 결제 흐름에서 `unlockReport` 가 `{ checkout }` 을 돌려준 뒤 결제창을 여는 자리를 `openCheckoutWithTracking(product, () => <기존 결제창 열기>)` 로 감싼다. 동의 칸이 비어 있으면 기존 판정으로 이 자리에 오지 않아 0건이다(AC-epic-20261102-022). 서버 액션이 오류를 돌려주어 결제창을 열지 않는 경우도 보내지 않는다.
- 동의 전 이벤트. 넷 모두 동의가 `granted` 가 되기 전에는 나가지 않는다. 동의 전에 나야 하는 지표는 없다(세 지표 모두 허용한 세션으로 센다). 허용 비율이 표본 크기를 줄이는 것은 3절 리스크다.

### 2.5 처리방침 GA4 항목(REQ-epic-20261102-028)

- `PrivacyGa4Section` 하나를 한국어·영어 처리방침 페이지 기존 본문 끝(기존 시행일·부칙 줄이 있으면 그 앞)에 끼운다. 기존 본문 파일의 글은 바꾸지 않고 끼우는 자리 한 줄만 더한다. 기존 절 번호가 있으면 다음 번호를 제목 앞에 붙이고 그 번호는 컴포넌트 인자로 받는다.
- 모양과 Key 는 UX-epic-20261102-06 4절 그대로다: `section`(`ga4_section`) > `h2#google-analytics[tabindex=-1]`(`ga4_heading`, `scroll-margin-top` 은 고정 머리 높이 + 16px) → 개정 시행일 `p`(`effective_date`) → `h3` 다섯과 문단(`processed_items`·`purpose`·`retention`·`transfer` `dl` 과 `dd` 넷·`withdrawal` 과 `withdrawal_text`) → 「쿠키 설정 열기」 `button`(`cookie_settings_link`).
- 문구는 UX-epic-20261102-06 3절 값을 `apps/web/i18n/<locale>/` 의 `privacyGa4.*` 키에 둔다. 처리방침 본문과 따로 둔 문구 파일이라(ADR-0020 의 별도 문구 파일 방식과 같다) 기존 본문 문구와 섞이지 않는다.
- 개정 시행일은 상수 `PRIVACY_GA4_EFFECTIVE_DATE`(`YYYY-MM-DD`)에서 `formatEffectiveDate` 가 로케일 틀(ko 「개정 시행일: <YYYY>년 <M>월 <D>일」, en 「Effective date of this revision: <Month> <D>, <YYYY>」)로 만든다. 값은 이 절이 운영에 나가는 배포 날짜이고 배포 PR 에서 정한다(UX-epic-20261102-06 3절). 시안의 2026-11-16 은 예시다.
- 보유 기간 값(AC-epic-20261102-036). 상수 `GA4_DATA_RETENTION_MONTHS = 14` 가 「배포 설정에 적은 GA4 데이터 보존 기간」 의 코드 쪽 정본이다. `privacyGa4.retention` 문구는 `{months}` 자리를 이 상수로 채운다. 그래서 문구와 상수가 따로 바뀔 수 없다. GA4 속성의 실제 보존 기간은 운영자가 이 상수 값으로 설정하고 ADR-0025 배포 전 확인이 대조한다(2.6).
- 기존 본문 그대로(AC-epic-20261102-036). 시험은 처리방침 렌더 텍스트에서 `ga4_section` 을 뺀 텍스트를 바뀌기 전 판 렌더와 견준다. 기존 처리방침에 국외 이전 절이 있어도 GA4 국외 이전은 이 항목 안에만 둔다(UX-epic-20261102-06 N절).
- 배너 링크 도착. `#google-analytics` 해시로 열리면 브라우저 기본 앵커 이동으로 제목이 위에 오고 `scroll-margin-top` 이 고정 머리에 가리지 않게 한다(AC-epic-20261102-035).

### 2.6 GA4 속성 설정(UXDR-0019 N절 확인 요청의 답)

운영자가 GA4 속성에서 아래처럼 두고 ADR-0025 배포 전 확인에서 대조한다. UX-epic-20261102-06 의 처리 항목·보유 기간 문구가 이 설정을 전제로 한다.

- 데이터 보존 기간: 이벤트 데이터 14개월(`GA4_DATA_RETENTION_MONTHS`). 판정 기간(상한 56일)과 S7 판정 뒤 확인 시간을 덮는다.
- Google 신호: 끔. 광고 연결(Google Ads 등)·광고 개인화: 켜지 않음. 코드도 `allow_google_signals: false`, `allow_ad_personalization_signals: false` 로 보낸다.
- 향상된 측정(스크롤·이탈 클릭·사이트 검색·양식·동영상·파일 다운로드): 모두 끔. 켜면 이탈 링크 주소 같은 값이 REQ-epic-20261102-020 밖에서 실린다.
- 주요 이벤트(전환): `home_card_click`·`purchase_button_click`. 사용자 정의 측정기준: `layout`·`card`·`product` 셋을 이벤트 범위로.
- 쿠키 만료: 기본값(2년)을 바꾸지 않는다.
- 선택 저장 방법과 기간: 쿠키 `analytics_consent` 180일(2.3). 배너를 띄울 페이지 범위: 루트 레이아웃이 그리는 모든 페이지(2.2).

## 3. ADR-0024 6절 원문(공개 API 시그니처)

경로 머리 가정은 ADR-0016 6절과 같다. `HomeCardId` 는 ADR-0023 6절, `AppLocale` 은 ADR-0014, `publicPath` 는 ADR-0021 이다. UX Key 는 `data-ux-key` 에 `ux.epic_20261102.<NN>.<element>` 를 단다.

```text
apps/web/lib/analytics/events.ts   // 부수 효과 없음. 서버·클라이언트 공용
  export type CheckoutProduct = 'luck-deep' | 'match-deep'
  export interface AnalyticsEventParamMap {
    home_view: { layout: 'dashboard' }
    home_card_click: { card: HomeCardId }
    checkout_view: { product: CheckoutProduct }
    purchase_button_click: { product: CheckoutProduct }
  }
  export type AnalyticsEventName = keyof AnalyticsEventParamMap
  export const ANALYTICS_EVENT_PARAMS: Readonly<Record<AnalyticsEventName, readonly ['layout'] | readonly ['card'] | readonly ['product']>>
  export const ANALYTICS_PARAM_VALUES: Readonly<{ layout: readonly ['dashboard']; card: readonly ['personal', 'group', 'match']; product: readonly ['luck-deep', 'match-deep'] }>
  export function sanitizeEventParams<E extends AnalyticsEventName>(name: E, params: AnalyticsEventParamMap[E]): Record<string, string> | null
    // 허용 키만 남긴 새 객체. 값이 허용 셋 밖이면 null(보내지 않는다)
  export function sanitizePageUrl(href: string, siteOrigin: string): string
    // 같은 원점: result|match|group|report|checkout|payment 다음 경로 조각을 '_' 로, 쿼리·해시 제거. 다른 원점: 원점 + '/'. 빈 값은 ''
  export function pageKind(pathname: string): 'home' | 'birth' | 'result' | 'match' | 'legal' | 'other'   // 로캘 접두 유무와 상관없이

apps/web/lib/analytics/consent.ts   // 부수 효과 없음. 서버·클라이언트 공용
  export const ANALYTICS_CONSENT_COOKIE = 'analytics_consent'
  export const ANALYTICS_CONSENT_MAX_AGE_S = 15_552_000   // 180일
  export const ANALYTICS_CONSENT_EVENT = 'analytics-consent'   // window CustomEvent, detail: 'granted' | 'denied'
  export const CONSENT_ACCEPT_SELECTOR = '[data-sdlc-consent=accept]'   // S6 스모크 계약
  export type AnalyticsConsent = 'granted' | 'denied' | null
  export function readAnalyticsConsent(cookieString: string): AnalyticsConsent   // 'granted'·'denied' 밖의 값은 null
  export function consentCookieString(value: 'granted' | 'denied', secure: boolean): string
    // 'analytics_consent=<value>; Path=/; Max-Age=15552000; SameSite=Lax' (+ '; Secure')
  export function gaCookieNames(cookieString: string): string[]   // 이름이 '_ga' 로 시작하는 쿠키 이름들

apps/web/lib/analytics/consent-server.ts   // import 'server-only'
  export function readConsentFromRequest(): Promise<AnalyticsConsent>   // next/headers cookies() 의 analytics_consent

apps/web/lib/analytics/consent-client.ts   // 'use client' 쪽에서만 import. window 가 없으면 아무것도 하지 않는다
  export function getConsent(): AnalyticsConsent
    // 저장된 쿠키 값. 없고 메모리 값이 있으면 그 값이 고른 때의 location.pathname 과 지금이 같을 때만 그 값, 아니면 null
  export function setConsent(value: 'granted' | 'denied'): { persisted: boolean }
    // 쿠키를 쓰고 다시 읽어 확인. 실패면 메모리에 { value, pathname } 을 둔다. ANALYTICS_CONSENT_EVENT 를 낸다
    // 'denied' 이고 그 전이 'granted' 였으면 withdrawAnalytics() 를 먼저 부른다
  export function withdrawAnalytics(measurementId: string | null): void
    // window['ga-disable-<ID>'] = true, 이벤트 줄 비우기, clearGaCookies()
  export function clearGaCookies(): void   // gaCookieNames 마다 지금 호스트와 상위 도메인 각각 Max-Age=0; Path=/
  export function openConsentBanner(returnFocusTo?: HTMLElement | null): void   // 'analytics-consent-open' CustomEvent 를 낸다
  export function subscribeConsent(listener: (value: AnalyticsConsent) => void): () => void
  export function resetConsentForTest(): void   // 메모리 값·구독 비우기

apps/web/lib/analytics/measurement-id.ts
  export const GA4_MEASUREMENT_ENV = 'GA4_MEASUREMENT_ID'   // release.json analytics.measurement_env 와 같다
  export function measurementIdFromEnv(env?: Readonly<Record<string, string | undefined>>): string | null   // 기본 process.env. /^G-[A-Z0-9]{4,}$/ 가 아니면 null

apps/web/lib/analytics/settings.ts   // 부수 효과 없음
  export const GA4_DATA_RETENTION_MONTHS = 14   // GA4 속성 데이터 보존 기간. 처리방침 보유 기간 문구가 이 값을 쓴다(AC-epic-20261102-036)
  export const PRIVACY_GA4_EFFECTIVE_DATE: string   // 'YYYY-MM-DD'. 처리방침 GA4 항목이 운영에 나가는 날. 배포 PR 에서 정한다

apps/web/lib/analytics/client.ts   // 'use client' 쪽에서만 import. window 가 없으면 모든 함수가 아무것도 하지 않는다
  export const ANALYTICS_HANDOFF_TIMEOUT_MS = 300
  export function trackEvent<E extends AnalyticsEventName>(name: E, params: AnalyticsEventParamMap[E]): void
    // 동의 granted + window.gtag: gtag('event', name, { ...sanitizeEventParams, page_location, page_referrer, page_title })
    // 동의 null: 페이지 메모리 줄에 넣고 granted 때 보낸다, denied 때 비운다. denied·ID 없음: 아무것도 하지 않는다. 절대 throw 하지 않는다
  export function trackEventThen<E extends AnalyticsEventName>(name: E, params: AnalyticsEventParamMap[E], next: () => void, timeoutMs?: number): void
    // 보낼 수 있으면 event_callback·event_timeout·transport_type 'beacon' 으로 보내고 콜백이나 timeoutMs(기본 300) 가운데 먼저인 때 next 를 정확히 한 번. 아니면 trackEvent 뒤 next 를 바로
  export function openCheckoutWithTracking(product: CheckoutProduct, open: () => void): void   // trackEventThen('purchase_button_click', { product }, open)
  export function flushQueuedEvents(): void   // gtag 정의 뒤 AnalyticsLoader 가 부른다
  export function resetAnalyticsForTest(): void   // 줄·불러옴 표시·동의 구독을 비운다

apps/web/components/analytics/ConsentProvider.tsx   // 'use client'. 루트 레이아웃에 하나
  export interface ConsentProviderProps { initialConsent: AnalyticsConsent; measurementId: string | null; siteOrigin: string; locale: AppLocale; children: React.ReactNode }
  export function ConsentProvider(props: ConsentProviderProps): JSX.Element
    // children 뒤에 <CookieSettingsButton/> 자리(레이아웃이 바닥글 안에 둘 수 있게 context 로도 노출), <ConsentBanner/>, <AnalyticsLoader/> 를 그린다
  export function useAnalyticsConsent(): { consent: AnalyticsConsent; bannerOpen: boolean; choose(value: 'granted' | 'denied'): void; openBanner(returnFocusTo?: HTMLElement | null): void }

apps/web/components/analytics/ConsentBanner.tsx   // 'use client'
  export interface ConsentBannerProps { messages: ConsentMessages; privacyHref: string; onChoose(value: 'granted' | 'denied'): void }
  export function ConsentBanner(props: ConsentBannerProps): JSX.Element
    // Key(05): banner(section aria-label) > banner_text(p) + privacy_link(a href=privacyHref) + accept_button(button data-sdlc-consent="accept") + reject_button(button data-sdlc-consent="reject")
    // 두 버튼은 같은 클래스. position fixed bottom 0. ResizeObserver 로 --consent-banner-h 를 documentElement 에 둔다. 닫힐 때 지운다
    // 포커스를 가두거나 옮기지 않는다. ESC·닫기 단추 없음

apps/web/components/analytics/CookieSettingsButton.tsx   // 'use client'
  export function CookieSettingsButton(props: { label: string; uxKey?: string; className?: string }): JSX.Element
    // <button type="button" data-ux-key={uxKey ?? 'ux.epic_20261102.05.cookie_settings'}>. 누르면 openBanner(자기 자신)

apps/web/components/analytics/messages.ts
  export interface ConsentMessages { regionLabel: string; text: string; privacyLink: string; accept: string; reject: string; cookieSettings: string }
  export const CONSENT_MESSAGES_KO: ConsentMessages   // UX-epic-20261102-05 3절 ko 값
  export const CONSENT_MESSAGES_EN: ConsentMessages   // UX-epic-20261102-05 3절 en 값
  export function getConsentMessages(locale: AppLocale): ConsentMessages   // apps/web/i18n/<locale>/ 의 consent.* 를 읽는다
  export function privacyGa4Href(locale: AppLocale): string   // publicPath(locale, '/legal/' + PRIVACY_POLICY_SLUG) + '#google-analytics'

apps/web/components/analytics/AnalyticsLoader.tsx   // 'use client'. ConsentProvider 안
  export interface AnalyticsLoaderProps { measurementId: string | null; siteOrigin: string; consent: AnalyticsConsent }
  export function AnalyticsLoader(props: AnalyticsLoaderProps): null
    // measurementId 가 있고 consent 가 granted 가 되는 때 한 번: dataLayer·gtag 정의, gtag.js async 삽입, gtag('js'), gtag('config', id, { send_page_view: false, page_location, page_referrer, page_title, allow_google_signals: false, allow_ad_personalization_signals: false }), flushQueuedEvents()
    // 이미 불러왔고 ga-disable 이 켜져 있으면 표지만 끈다. 그 전에는 script 요소도 window.gtag·dataLayer 도 만들지 않는다

apps/web/components/analytics/TrackOnMount.tsx   // 'use client'
  export function TrackOnMount<E extends AnalyticsEventName>(props: { event: E; params: AnalyticsEventParamMap[E] }): null   // 마운트마다 trackEvent 한 번(ref 로 개발 모드 두 번 실행 막음)

apps/web/components/legal/PrivacyGa4Section.tsx   // 서버 컴포넌트. 안의 쿠키 설정 버튼만 클라이언트
  export interface PrivacyGa4SectionProps { locale: AppLocale; sectionNumber?: string }   // sectionNumber 는 기존 처리방침 절 번호를 이을 때 제목 앞에 붙인다
  export function PrivacyGa4Section(props: PrivacyGa4SectionProps): JSX.Element
    // Key(06): ga4_section(section) > ga4_heading(h2 id="google-analytics" tabIndex=-1) + effective_date(p) + h3·processed_items + h3·purpose + h3·retention
    //   + h3·transfer(dl > dt + transfer_recipient·transfer_country·transfer_items·transfer_method dd) + withdrawal(div) > h3 + withdrawal_text(p) + CookieSettingsButton(uxKey 'ux.epic_20261102.06.cookie_settings_link')
  export interface PrivacyGa4Messages { heading: string; effectiveDateTemplate: string; processedItemsHeading: string; processedItems: string; purposeHeading: string; purpose: string; retentionHeading: string; retentionTemplate: string; transferHeading: string; transferRecipientLabel: string; transferRecipient: string; transferCountryLabel: string; transferCountry: string; transferItemsLabel: string; transferItems: string; transferMethodLabel: string; transferMethod: string; withdrawalHeading: string; withdrawal: string; cookieSettingsLink: string }
    // retentionTemplate 는 '{months}' 자리를 하나 담는다
  export function getPrivacyGa4Messages(locale: AppLocale): PrivacyGa4Messages   // apps/web/i18n/<locale>/ 의 privacyGa4.* 를 읽는다. 값은 UX-epic-20261102-06 3절
  export function formatEffectiveDate(isoDate: string, locale: AppLocale, template: string): string
  export function formatRetention(locale: AppLocale, months?: number): string   // 기본 GA4_DATA_RETENTION_MONTHS

apps/web/components/legal/privacy-page-element.ts   // 시험 진입점
  export function privacyPageElement(locale: AppLocale): Promise<JSX.Element>   // 운영 처리방침 route 가 렌더하는 페이지 전체를 i18n 제공자와 함께 감싼 요소

// 붙이는 자리(시그니처 밖). TASK-0a 가 경로를 N절에 적는다
//   루트 레이아웃: <ConsentProvider initialConsent={await readConsentFromRequest()} measurementId={measurementIdFromEnv()} siteOrigin={사이트 원점} locale> 로 본문을 감싸고,
//     바닥글 끝(없으면 main 뒤)에 <CookieSettingsButton label={getConsentMessages(locale).cookieSettings} />, main 에 tabIndex={-1}
//   전역 CSS: html { scroll-padding-bottom: var(--consent-banner-h, 0px) } body { padding-bottom: var(--consent-banner-h, 0px) }
//   next.config: env: { GA4_MEASUREMENT_ID: process.env.GA4_MEASUREMENT_ID ?? '' }
//   기존 결제 화면 컴포넌트(luck-deep·match-deep 공용): <TrackOnMount event="checkout_view" params={{ product }} />
//   기존 결제창을 여는 클라이언트 코드(unlockReport 의 { checkout } 을 받은 뒤): openCheckoutWithTracking(product, () => 기존 결제창 열기)
//   한국어·영어 처리방침 본문 끝(시행일·부칙 줄 앞): <PrivacyGa4Section locale sectionNumber? />
//   apps/web/i18n/<locale>/: consent.*, privacyGa4.* (ko·en)

apps/web/lib/analytics/__tests__/gtag-probe.ts   // 시험 도움 모듈(테스트 파일 꼴이 아니다)
  export interface GtagCall { command: string; name?: string; params?: Record<string, unknown> }
  export function installGtagProbe(options?: { consent?: AnalyticsConsent; measurementId?: string | null; callbackDelayMs?: number | null; blockCookieWrites?: boolean }): { calls: GtagCall[]; grantConsent(): void; denyConsent(): void; restore(): void }
    // jsdom 에서 document.cookie 의 동의 값과 window.gtag 대역을 놓는다. callbackDelayMs 가 null 이면 event_callback 을 부르지 않는다(GA4 차단 흉내)
    // blockCookieWrites 면 document.cookie 쓰기를 버린다(저장 실패 흉내)
```

## 4. ADR-0024 N절이 TASK-0a 에 맡긴 확인(원문 옮김)

- Source 를 읽지 못해 TASK-0a 가 확인해 적을 것: 루트 레이아웃 경로와 바닥글 유무, `main` 요소 자리, next.config 파일, CSP 유무와 자리, 처리방침 페이지 route·본문 파일·절 번호 꼴·시행일 줄 자리, 처리방침 slug 상수 이름(ADR-0020), legal 페이지가 지금 정적인지, 기존 결제 화면 컴포넌트와 결제창을 여는 클라이언트 코드 자리, 결제 화면이 별도 주소인지 결과·궁합 페이지 안 블록인지, 사이트 원점 상수(ADR-0009 대표 주소가 쓰는 값). 가정과 다르면 시그니처는 그대로 두고 붙이는 자리만 바꾼다.
- 「배포 설정에 적은 GA4 데이터 보존 기간」(AC-epic-20261102-036)은 코드 상수 `GA4_DATA_RETENTION_MONTHS` 로 두고, GA4 속성의 실제 값은 운영자가 이 상수로 맞춘 뒤 ADR-0025 배포 전 확인이 대조한다.
