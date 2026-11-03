<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-03
last-reviewed: 2026-11-03
status: draft
epic-key: epic-20261102
task-id: TASK-2
input-docs:
  - .planning/epics/epic-20261102/brief.md
  - .planning/epics/epic-20261102/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 지표 이벤트를 trackEvent·trackEventThen 한 곳에서 동의·허용 매개변수·주소 지우기를 거쳐 보내고 메인이 home_view 와 카드 누름 home_card_click 을 이동 전에 낸다

## 판정 요약

- 만드는 것: TASK-0a 가 비워 둔 분석 모듈 일곱 개(`events`·`measurement-id`·`consent`·`consent-client` 읽기 쪽·`client`·`TrackOnMount`·`AnalyticsLoader`)에 몸체를 채웁니다. `HomeCardLink` 에는 누름 처리를 더합니다. 메인의 `HomeDashboard` 는 이미 `TrackOnMount` 와 `HomeCardLink` 를 씁니다(TASK-1 결과, `HomeDashboard.tsx` 75행과 58행). 그래서 메인 쪽 파일은 고치지 않습니다. 분석을 허용한 방문자는 메인을 열 때마다 `home_view`(`layout`=`dashboard`)가 한 번 나가고 카드를 누르면 이동 전에 `home_card_click`(`card`)이 한 번 나갑니다. 허용하지 않았거나 GA4 가 없거나 막혀도 카드 이동은 바로 이어지거나 300ms 안에 이어집니다.
- 지금 판정할 것(모두 기본값으로 진행하고 가정으로 적었습니다):
  1. 클라이언트가 쓰는 "같은 사이트 원점"을 `AnalyticsLoader` 의 `siteOrigin` prop 으로 받아 `client.ts` 모듈 변수에 둡니다. 로더가 돌기 전에는 `window.location.origin` 을 씁니다. ADR-0024 6절의 `trackEvent` 시그니처에 `siteOrigin` 인자가 없어서 정한 방법입니다. `getSiteOrigin()` 은 환경 값이 없으면 던지므로 클라이언트 경로에서 부르지 않습니다.
  2. `page_title` 값 `pageKind` 는 ADR 열거(`home|birth|result|match|legal|other`)에 없는 경로를 `other` 로 둡니다. `group`·`report`·`invite` 가 여기에 듭니다. `checkout` 은 앞 경로 종류를 따릅니다(`/result/<id>/checkout` 은 `result`). ADR 에 `group` 을 `result` 로 묶는다는 말이 없어 열거 그대로 읽었습니다.
  3. `sanitizePageUrl` 은 키워드(`result|match|group|report|checkout|payment`) 바로 다음 조각 하나를 `_` 로 바꿉니다. 원본 조각 기준으로 한 번에 계산해서 `/result/ID/checkout` 은 `/result/_/checkout` 이 됩니다. 사전 리뷰에서 ADR 목록에 없는 `/invite/ID` 가 `page_referrer` 로 샐 수 있다는 지적을 받아 `invite` 를 키워드에 더했습니다(ADR 목록보다 넓게 지움). 그 밖의 열거 밖 경로 아이디는 이 함수가 지우지 못합니다. TASK-5 시험(TC-026)이 결제 화면 주소에서 실패하면 이 함수의 키워드 목록부터 봅니다.
  4. 허용했지만 gtag 가 아직 없는 때가 있습니다. 저장된 `granted` 로 처음 렌더되어 `TrackOnMount` 효과가 `AnalyticsLoader` 효과보다 먼저 도는 경우입니다. `trackEvent` 는 이때 줄에 넣고 로더가 `flushQueuedEvents()` 로 비웁니다. `trackEventThen` 은 같은 경우 줄에 넣은 뒤 `next()` 를 바로 부릅니다. 이동을 gtag 정의 뒤로 미루지 않습니다.
- 남은 위험: (a) `verify_gate_mapping.py` 결과가 `skipped`(task 파일 V 형식 밖)라 판정을 하지 않았습니다. 4절 배정을 손으로 확인했습니다. (b) 쿠키 쓰기와 `ga-disable`·`clearGaCookies` 는 TASK-6 몫이라 이 task 만으로는 동의 거두기 동작이 없습니다. (c) V3 의 `rg "gtag\("` 는 주석과 문자열에도 걸립니다. 두 허용 파일 밖에는 `gtag(` 라는 글자를 쓰지 않습니다. (d) CSP 와 `next.config` 의 `env` 가 TASK-6 에서 붙기 전에는 운영 빌드의 측정 ID 가 늘 null 이라 이 task 의 코드가 운영에서 움직이지 않습니다. 의도된 순서입니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-023 카드 셋 인수 시험이 마운트 때 나간 `home_view` 까지 세어 실패한다. 테스트 계획 원문(`context/TASK-0d.md` TC-023 동작 줄)은 "누를 때마다 기록을 비운다" 인데 시험(`home-dashboard.test.tsx` 225행 근처)은 렌더 뒤 `probe.calls` 를 비우지 않고 `["home_card_click"]` 만 있기를 단언한다. 같은 조건에서 TC-022 는 마운트 때 `home_view` 1건을 요구하므로 두 시험을 함께 세우는 구현은 없다 | QA(인수 시험 소유) | 시험에서 렌더 뒤·누르기 전에 기록을 비우게 고친다. 렌더 뒤 `probe.calls.length = 0` 을 넣은 임시 탐침으로 TC-023 단언 여섯이 카드 셋 모두에서 통과하는 것을 확인했다(탐침은 지웠다) |

## 1. 가정·전제

- A1: 스텁은 TASK-0a 가 epic root 에 이미 두었습니다. export 이름과 시그니처는 ADR-0024 6절(`context/TASK-2.md` 3절)과 같게 두고 몸체만 채웁니다. 추가로 내보내는 것은 `client.ts` 의 내부 도움 셋(`isGtagLoaded`·`markGtagLoaded`·`setAnalyticsSiteOrigin`)뿐입니다. 로더가 "한 번만 불러온다"는 표시와 원점을 `resetAnalyticsForTest()` 가 함께 비우게 하려는 것입니다(ADR 6절 「줄·불러옴 표시·동의 구독을 비운다」).
- A2: 컨테이너 대안은 해당 없음. 새 화면이 아니라 이벤트 전송 모듈과 기존 카드 링크의 누름 처리입니다.
- A3: 측정 ID 는 호출할 때마다 `measurementIdFromEnv()` 로 읽습니다. 기본 인자는 `process.env.GA4_MEASUREMENT_ID` 를 글자 그대로 적은 객체 `{ GA4_MEASUREMENT_ID: process.env.GA4_MEASUREMENT_ID }` 입니다. TASK-6 이 `next.config` 의 `env` 로 빌드 때 치환하는 자리입니다. 시험 대역 `installGtagProbe` 가 `process.env` 를 바꾸므로 모듈을 불러올 때 한 번 읽어 굳히지 않습니다.
- A4: 동의는 `consent-client.ts` 의 `getConsent()` 로 읽습니다. `readAnalyticsConsent(document.cookie)` 가 `granted` 나 `denied` 를 주면 그 값입니다. 아니고 모듈 변수 `memoryConsent`(`{ value, pathname }`)가 있으며 `pathname` 이 지금 `location.pathname` 과 같으면 그 값입니다. 그 밖은 null 입니다. `memoryConsent` 는 이 task 가 선언하고 읽기만 합니다. 값을 채우는 쪽은 TASK-6 의 `setConsent` 가 같은 파일에서 맡습니다. window 가 없으면 null 입니다.
- A5: `subscribeConsent(listener)` 는 `window` 의 `ANALYTICS_CONSENT_EVENT`(CustomEvent)를 듣고 `listener(getConsent())` 를 부릅니다. 반환 함수가 구독을 풉니다. 해지 함수들을 모듈 집합에 두고 `resetConsentForTest()` 가 모두 풀며 `memoryConsent` 도 비웁니다. `installGtagProbe` 의 `grantConsent`·`denyConsent` 는 쿠키를 쓴 뒤 이 이벤트를 냅니다(`gtag-probe.ts` 83~86행).
- A6: 이벤트 호출은 모두 `try/catch` 로 감쌉니다. gtag 가 던지는 예외와 `URL` 파싱 실패는 삼키고 부른 쪽에 던지지 않습니다. 다만 `trackEventThen` 의 `next()` 는 삼키지 않습니다. 이동 함수의 오류를 숨기지 않으려는 선택입니다. 그래서 `next` 는 `try` 밖에서 부르고 한 번만 부르는 가드를 둡니다.
- A7: 주소 지우기는 이벤트마다 다시 합니다. `page_location` 은 `sanitizePageUrl(location.href, origin)`, `page_referrer` 는 `sanitizePageUrl(document.referrer, origin)`, `page_title` 은 `pageKind(location.pathname)` 입니다. referrer 가 비면 `''` 이 갑니다.
- A8: `gtag` 는 공식 스니펫처럼 `arguments` 객체를 `dataLayer` 에 넣습니다(rest 인자 배열을 넣으면 gtag.js 가 명령으로 읽지 못합니다). `window.gtag` 가 이미 함수이면(시험 대역) 덮어쓰지 않고 그대로 부릅니다. 대역이 `config` 호출을 잡게 하려는 것입니다(`ga4-privacy.test.tsx` 189~208행).
- A9: 단위 시험은 `apps/web/` 아래에 더합니다. 순수 함수 시험은 node 환경입니다. `window` 를 쓰는 시험은 파일 머리에 `// @vitest-environment jsdom` 을 둡니다(`checkout-notice-fold.test.tsx` 1행과 같은 방식). JSX 는 apps/web 시험이 이미 쓰는 직접 JSX 입니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/analytics/events.ts` | 수정 | `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_PARAM_VALUES` 값을 채우고 `sanitizeEventParams`·`sanitizePageUrl`·`pageKind` 몸체를 씀. 타입 선언은 그대로 | qmd, read |
| `apps/web/lib/analytics/measurement-id.ts` | 수정 | `measurementIdFromEnv` 가 `^G-[A-Z0-9]{4,}$` 밖이면 null | qmd, read |
| `apps/web/lib/analytics/consent.ts` | 수정 | `readAnalyticsConsent`·`consentCookieString`·`gaCookieNames` 몸체. 상수는 그대로 | qmd, read |
| `apps/web/lib/analytics/consent-client.ts` | 수정 | 읽기 쪽 `getConsent`·`subscribeConsent`·`resetConsentForTest` 몸체. 쓰기 쪽 네 함수 스텁은 그대로(TASK-6) | qmd, read |
| `apps/web/lib/analytics/client.ts` | 수정 | `trackEvent`·`trackEventThen`·`openCheckoutWithTracking`·`flushQueuedEvents`·`resetAnalyticsForTest` 몸체와 내부 도움 셋 | qmd, read |
| `apps/web/components/analytics/TrackOnMount.tsx` | 수정 | 마운트마다 `trackEvent` 한 번. ref 로 StrictMode 두 번 실행을 막음 | qmd, read |
| `apps/web/components/analytics/AnalyticsLoader.tsx` | 수정 | granted 가 되는 때 한 번 `dataLayer`·`gtag` 정의, gtag.js async 삽입, `config`, 줄 비우기 | qmd, read |
| `apps/web/components/home/HomeCardLink.tsx` | 수정 | 수정 키·가운데 단추가 아닌 누름이면 `preventDefault` 뒤 `trackEventThen('home_card_click', …)` | qmd, read |
| `apps/web/lib/analytics/__tests__/events.test.ts` | 신규 | `sanitizeEventParams`·`sanitizePageUrl`·`pageKind` 경계값 단위 시험 | read |
| `apps/web/lib/analytics/__tests__/consent.test.ts` | 신규 | `readAnalyticsConsent`·`consentCookieString`·`gaCookieNames` 단위 시험 | read |
| `apps/web/lib/analytics/__tests__/measurement-id.test.ts` | 신규 | `measurementIdFromEnv` 꼴 검사 단위 시험 | read |
| `apps/web/lib/analytics/__tests__/consent-client.test.ts` | 신규 | `getConsent` 쿠키 읽기와 `subscribeConsent` 알림, `resetConsentForTest`(jsdom) | read |
| `apps/web/lib/analytics/__tests__/client.test.ts` | 신규 | `trackEvent` 줄·보내기·삼킴과 `trackEventThen` 한 번 호출·300ms·즉시 호출(jsdom) | read |
| `apps/web/components/analytics/__tests__/analytics-components.test.tsx` | 신규 | `AnalyticsLoader` 불러오기 전후의 요소·전역 값과 `TrackOnMount` 한 번(jsdom) | read |
| `apps/web/components/home/__tests__/home-card-link.test.tsx` | 신규 | 수정 키·가운데 단추·일반 클릭의 가로채기 판정(jsdom) | read |

실재 확인: 신규 시험 일곱 파일을 뺀 위 경로를 모두 Read 로 열었습니다(스텁 일곱 개와 `HomeCardLink.tsx`). `HomeDashboard.tsx`·`home-cards.ts`·`home-page-element.ts` 도 읽었습니다. 시험 대역 `apps/web/lib/analytics/__tests__/gtag-probe.ts` 와 인수 시험 `test/acceptance/epic-20261102/{home-dashboard,ga4-failure,ga4-privacy}.test.tsx`·`support/consent-render.ts` 는 읽기만 했습니다.

**손대지 말 것**: `apps/web/lib/analytics/__tests__/gtag-probe.ts`. `test/acceptance/**` 와 `integration_test/acceptance/**`(인수 시험과 골든 전부). `HomeDashboard.tsx`·`home-cards.ts`·`components/home/messages.ts`(TASK-1). `consent-server.ts`·`settings.ts`·`ConsentProvider.tsx`·`ConsentBanner.tsx`·`CookieSettingsButton.tsx`·`components/analytics/messages.ts`(TASK-6 몫). `consent-client.ts` 의 쓰기 쪽 네 함수. 루트 레이아웃·`next.config.ts`·CSP(TASK-6). 결제 화면의 `checkout_view`·`purchase_button_click` 자리(TASK-5). Cloudflare Web Analytics 비콘. 메인 카드 `href`(`homeCardHref`).

## 3. Commit 로드맵

검증 명령은 모든 batch 에서 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102` 한 줄입니다. 테스트 러너를 batch 검증 명령으로 직접 적지 않습니다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 이벤트 매개변수 허용 셋과 주소 지우기 순수 함수 | `apps/web/lib/analytics/events.ts`, `apps/web/lib/analytics/__tests__/events.test.ts`(신규) | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102`. 경계값(허용 셋 밖 값은 null)·단위 변환(주소 조각을 `_` 로 치환)·null 빈값(빈 주소)을 새로 쓰므로 새 시험 파일이 있다 |
| 2 | 측정 ID 꼴 검사와 동의 쿠키 순수 함수 | `apps/web/lib/analytics/measurement-id.ts`, `apps/web/lib/analytics/consent.ts`, `apps/web/lib/analytics/__tests__/measurement-id.test.ts`(신규), `apps/web/lib/analytics/__tests__/consent.test.ts`(신규) | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102`. 경계값(`G-` 뒤 3자와 4자·소문자·공백)과 null 빈값(쿠키 문자열 없음)을 새로 쓰므로 새 시험 파일이 있다 |
| 3 | 동의 읽기와 이벤트 보내기(`trackEvent`·`trackEventThen`) | `apps/web/lib/analytics/consent-client.ts`, `apps/web/lib/analytics/client.ts`, `apps/web/lib/analytics/__tests__/consent-client.test.ts`(신규), `apps/web/lib/analytics/__tests__/client.test.ts`(신규) | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102`. 판정 순서(동의·ID·gtag 중 무엇이 먼저 막는가)와 null 빈값(동의 없음은 줄 세우기)과 `next` 정확히 한 번 호출을 새로 쓰므로 새 시험 파일이 있다 |
| 4 | 마운트 이벤트와 GA4 불러오기 컴포넌트 | `apps/web/components/analytics/TrackOnMount.tsx`, `apps/web/components/analytics/AnalyticsLoader.tsx`, `apps/web/components/analytics/__tests__/analytics-components.test.tsx`(신규) | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102`. 화면 동작 판정(granted 전에는 script·전역 값 0, StrictMode 한 번)이라 새 시험 파일이 있다. `HomeDashboard` 가 이미 `TrackOnMount` 를 그리므로 이 batch 부터 TC-022 가 green 이 된다 |
| 5 | 카드 누름 처리를 이벤트 뒤 이동으로 | `apps/web/components/home/HomeCardLink.tsx`, `apps/web/components/home/__tests__/home-card-link.test.tsx`(신규) | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102`. 화면 동작 판정(수정 키와 가운데 단추는 가로채지 않음)을 새로 쓰므로 새 시험 파일이 있다. TC-023 green |

각 batch 는 파일 5개 이하이고 시험을 포함해 200줄 안팎입니다. batch 3 가 200줄을 넘기면 `client.test.ts` 케이스를 줄이지 않고 `client.test.ts` 와 `consent-client.test.ts` 를 각각 별도 commit 으로 나눕니다. `client.ts` 가 `consent-client.ts` 를 부르므로 두 소스 파일은 같은 batch 에 둡니다.

### 구현 요점(워커용)

**batch 1 (`events.ts`)**
- `ANALYTICS_EVENT_PARAMS` 는 `home_view: ["layout"]`, `home_card_click: ["card"]`, `checkout_view: ["product"]`, `purchase_button_click: ["product"]` 입니다. `ANALYTICS_PARAM_VALUES` 는 `layout: ["dashboard"]`, `card: ["personal","group","match"]`, `product: ["luck-deep","match-deep"]` 입니다. 스텁의 `{} as` 캐스트는 지우고 타입에 맞는 `as const` 값을 둡니다.
- `sanitizeEventParams(name, params)`: 허용 키는 `ANALYTICS_EVENT_PARAMS[name][0]` 입니다. 값이 문자열이고 `ANALYTICS_PARAM_VALUES[key]` 에 들어 있으면 `{ [key]: value }` 새 객체를 돌려줍니다. 키가 없거나 값이 셋 밖이면 null 입니다. 이때 `process.env.NODE_ENV !== "production"` 일 때만 `console.warn` 합니다. 입력에 허용 키 밖 속성이 있어도 새 객체에는 담지 않습니다.
- `sanitizePageUrl(href, siteOrigin)`: `href` 가 빈 문자열이면 `""` 입니다. `new URL(href)` 가 던지면 `""` 입니다(떨어뜨리는 쪽이 안전합니다). `url.origin` 이 `new URL(siteOrigin).origin` 과 다르면 `url.origin + "/"` 입니다. 같으면 `url.pathname.split("/")` 에서 원본 조각 기준으로 키워드 다음 조각의 인덱스를 모아 그 조각을 `_` 로 바꾸고 다시 잇습니다. 쿼리와 해시는 붙이지 않습니다. 끝 슬래시와 로캘 접두(`/en/result/ID` 는 `/en/result/_`)는 그대로 둡니다. `siteOrigin` 이 주소가 아니면 `""` 입니다.
- `pageKind(pathname)`: 첫 조각이 `SUPPORTED_LOCALES`(`@/i18n/config`)에 들면 떼고 판정합니다. 빈 경로와 `/` 는 `home`, `birth` 는 `birth`, `result` 는 `result`, `match` 는 `match`, `legal` 은 `legal`, 그 밖은 `other` 입니다. `i18n/config` 는 서버와 브라우저가 함께 쓰는 순수 모듈이라 부수 효과가 없습니다.
- 서버 전용 import 는 금지입니다. 주석에도 `gtag(` 라는 글자를 쓰지 않습니다(V3).

**batch 2**
- `measurementIdFromEnv(env = { GA4_MEASUREMENT_ID: process.env.GA4_MEASUREMENT_ID })`: `/^G-[A-Z0-9]{4,}$/` 에 맞으면 그 문자열이고 아니면 null 입니다. 앞뒤 공백을 자르지 않습니다. 공백이 있으면 꼴 밖입니다.
- `readAnalyticsConsent(cookieString)`: `; ` 로 나눠 이름이 정확히 `analytics_consent` 인 조각의 값이 `granted` 나 `denied` 이면 그 값이고 아니면 null 입니다. `xanalytics_consent=granted` 처럼 이름만 비슷한 쿠키는 받지 않습니다.
- `consentCookieString(value, secure)`: `analytics_consent=<value>; Path=/; Max-Age=15552000; SameSite=Lax` 에 secure 일 때 `; Secure` 를 붙입니다. 상수 `ANALYTICS_CONSENT_COOKIE`·`ANALYTICS_CONSENT_MAX_AGE_S` 로 만듭니다.
- `gaCookieNames(cookieString)`: 이름이 `_ga` 로 시작하는 쿠키 이름들(`_ga`, `_ga_ABC123`)입니다. 빈 문자열이면 `[]` 입니다. `ga_x` 처럼 밑줄 없는 이름은 뺍니다.

**batch 3**
- `consent-client.ts` 는 A4·A5 대로 만듭니다. 모든 함수는 `typeof window === "undefined"` 이면 아무것도 하지 않습니다(`getConsent` 는 null).
- `client.ts` 내부 상태: `queue: Array<{ name: AnalyticsEventName; params: Record<string,string> }>`, `loaded: boolean`, `siteOrigin: string | null`, `unsubscribe: (() => void) | null`.
- `trackEvent` 판정 순서: window 가 없으면 반환. `measurementIdFromEnv()` 가 null 이면 반환(줄도 만들지 않음). `sanitizeEventParams` 가 null 이면 반환. 동의가 `denied` 이면 반환. 동의가 null 이면 줄에 넣고 `ensureConsentSubscription()` 을 부른 뒤 반환. `granted` 이면 `window.gtag` 가 함수일 때 `send(name, clean)` 을 하고 함수가 아니면 줄에 넣습니다.
- `send(name, clean, extra?)`: `window.gtag("event", name, { ...clean, page_location, page_referrer, page_title, ...extra })`. A7 의 세 값을 매번 새로 만듭니다.
- `ensureConsentSubscription()`: `subscribeConsent` 를 한 번만 겁니다. 알림 값이 `denied` 이면 `queue.length = 0` 을 하고 `granted` 이면 `flushQueuedEvents()` 를 부릅니다.
- `trackEventThen`: 보낼 수 있는지(ID 있음·값 허용·동의 granted·gtag 함수)를 먼저 판정합니다. 보낼 수 있으면 `try` 안에서 `send(..., { event_callback: finish, event_timeout: timeoutMs, transport_type: "beacon" })` 를 부릅니다. `finish` 는 `done` 플래그로 `next` 를 한 번만 부르고 타이머를 지웁니다. 이어서 `done` 이 아니면 `setTimeout(finish, timeoutMs)` 를 겁니다. 보낼 수 없을 때는 `trackEvent` 와 같은 줄 세우기를 한 뒤 `finish()` 를 바로 부릅니다. gtag 가 던졌을 때도 `finish()` 를 바로 부릅니다. `timeoutMs` 기본값은 `ANALYTICS_HANDOFF_TIMEOUT_MS` 입니다.
- `openCheckoutWithTracking(product, open)` 은 `trackEventThen("purchase_button_click", { product }, open)` 입니다.
- `flushQueuedEvents`: 동의가 granted 이고 gtag 가 함수일 때만 줄을 앞에서부터 비우며 `send` 합니다. 각 `send` 는 개별 `try/catch` 입니다.
- `resetAnalyticsForTest`: 줄을 비우고 `loaded = false` 와 `siteOrigin = null` 로 돌리며 구독을 풉니다.
- 도움 export: `isGtagLoaded()`·`markGtagLoaded()`·`setAnalyticsSiteOrigin(origin)`.

**batch 4**
- `TrackOnMount`: `const fired = useRef(false)` 를 두고 `useEffect(() => { if (fired.current) return; fired.current = true; trackEvent(event, params); }, [])` 로 씁니다. 의존성 배열이 `[]` 인 까닭(마운트 때 한 번)을 한 줄 주석으로 달고 `react-hooks/exhaustive-deps` 경고를 그 줄에서 끕니다. 새 마운트는 새 ref 라서 누적이 2건이 됩니다.
- `AnalyticsLoader`: `useEffect` 의존성은 `[measurementId, consent, siteOrigin]` 입니다. `measurementId` 가 없거나 `consent` 가 `granted` 가 아니면 아무것도 만들지 않습니다(script·`dataLayer`·`gtag` 포함). granted 이고 `isGtagLoaded()` 가 거짓이면 이 순서로 합니다. (1) `setAnalyticsSiteOrigin(siteOrigin)`. (2) `window.dataLayer ??= []`. (3) `window.gtag` 가 함수가 아니면 `arguments` 를 `dataLayer` 에 넣는 `gtag` 를 정의. (4) `<script async src="https://www.googletagmanager.com/gtag/js?id=<encodeURIComponent(id)>">` 를 `document.head` 에 추가. (5) `gtag("js", new Date())`. (6) `gtag("config", id, { send_page_view: false, page_location, page_referrer, page_title, allow_google_signals: false, allow_ad_personalization_signals: false })`. (7) `markGtagLoaded()`. 이미 불러왔으면 스크립트를 다시 넣지 않고 `window["ga-disable-<id>"]` 가 `true` 일 때 `false` 로 풉니다. granted 이면 어느 경우든 마지막에 `flushQueuedEvents()` 를 부릅니다. 전체를 `try/catch` 로 감쌉니다. `googletagmanager` 라는 글자와 `gtag(` 호출은 이 파일과 `client.ts` 에만 둡니다.
- `window.dataLayer` 와 `window.gtag` 타입은 `declare global` 대신 파일 안의 좁은 캐스트(`window as unknown as {...}`)로 다룹니다. 전역 선언 파일에 `gtag(` 가 생기지 않게 하려는 것입니다.

**batch 5**
- `HomeCardLink` 에 `onClick` 을 답니다. `event.defaultPrevented`·`event.button !== 0`·`metaKey`·`ctrlKey`·`shiftKey`·`altKey` 중 하나라도 참이면 아무것도 하지 않고 브라우저 기본 동작에 맡깁니다. 아니면 `event.preventDefault()` 뒤 `trackEventThen("home_card_click", { card: props.card }, () => window.location.assign(props.href))` 를 부릅니다. `href`·`data-ux-key`·`className` 은 그대로 둡니다. 파일 머리 `"use client"` 는 이미 있습니다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 3, 4 | widget | `test/acceptance/epic-20261102/home-dashboard.test.tsx` 의 TC-022 셋. ko·en 마운트마다 `home_view` 1건과 `{ layout: 'dashboard' }`. StrictMode 1건. 언마운트 뒤 다시 마운트 누적 2건 | `corepack pnpm test test/acceptance/epic-20261102` 에서 TC-epic-20261102-022(ko·en 메인 마운트마다 `home_view` 정확히 1건, 사용자 정의 매개변수 `{ layout: 'dashboard' }`, StrictMode 1건, 다시 마운트 누적 2건)의 테스트가 모두 통과한다. |
| V1 | 1, 3, 4 | unit | `events.test.ts`와 `client.test.ts`. 허용 값 밖은 보내지 않음. granted 이면 즉시 1건. 동의 null 이면 줄에만 들었다가 허용 알림에서 1건 | 위 V1 문구와 같다. |
| V2 | 3, 5 | widget | 같은 파일의 TC-023 둘. 카드 셋마다 `home_card_click` 1건과 `card` 값. `event_timeout` 300과 `transport_type` `'beacon'`. 이벤트 기록이 `location.assign` 보다 앞. Ctrl 누름은 `location.assign` 0 | 같은 실행에서 TC-epic-20261102-023(카드 셋마다 `home_card_click` 1건과 `card` 값, 이벤트 기록이 `location.assign` 보다 앞, `event_timeout` 300·`transport_type` `'beacon'`, Ctrl 누름은 `location.assign` 0)의 테스트가 모두 통과한다. |
| V2 | 3, 5 | unit | `client.test.ts`: `trackEventThen` 이 콜백과 타이머 중 먼저인 때 `next` 정확히 한 번, 못 보내면 바로 한 번, gtag 가 던져도 한 번. `home-card-link.test.tsx`: Meta·Shift·Alt·가운데 단추는 `location.assign` 0, 일반 클릭은 1 | 위 V2 문구와 같다. |
| V3 | 1, 2, 3, 4, 5 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102`(CIC-0001 다섯 명령). 이어서 `rg -n "googletagmanager\|gtag\(" apps/web --glob '!**/__tests__/**'` 결과가 `AnalyticsLoader.tsx` 와 `client.ts` 두 파일 안에만 있음을 확인 | CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다. `rg -n "googletagmanager|gtag\(" apps/web --glob '!**/__tests__/**'` 의 결과가 `apps/web/components/analytics/AnalyticsLoader.tsx` 와 `apps/web/lib/analytics/client.ts` 밖에서 0줄이다(이벤트를 보내는 길이 한 곳이다). |
| V4 | 4, 5 | widget | `corepack pnpm test test/acceptance` 의 `test/acceptance/**` 전체(TC-001·002·008~012·029 포함)가 base 에서 통과하던 것과 같음. 골든 대조 시험(`__golden__` 을 읽는 시험)도 jsdom 안의 글 비교라 이 행이 받는다. 이 task 는 렌더 출력을 바꾸지 않는다 | `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다. TC-epic-20261102-001·002·008~012·029 가 여전히 통과한다. |
| V4 | 4, 5 | integration | 같은 명령 중 `integration_test/acceptance/**` 쪽의 base 대비 새 실패 0 | 위 V4 문구와 같다. |

`golden` 은 `verification-gates.md` 의 다섯 값이 아니라서 게이트 칸에 쓰지 않았습니다. V4 의 `[integration·widget·golden]` 중 golden 은 위 widget 행의 시나리오가 받습니다.

## 5. 리스크·트레이드오프

- 리스크 1: `trackEventThen` 의 정확히 한 번 호출입니다. 콜백과 300ms 타이머와 gtag 예외가 서로 겹칠 수 있습니다. 대응은 `done` 플래그 하나와 타이머 해제와 `next` 를 `try` 밖에서 부르는 구조입니다. `client.test.ts` 가 콜백이 먼저인 경우·타이머가 먼저인 경우·gtag 가 던지는 경우·콜백이 두 번 불리는 경우를 봅니다.
- 리스크 2: `sanitizePageUrl` 이 열거 밖 경로의 아이디를 지우지 못합니다(판정 요약 3번). 이 task 가 이벤트를 내는 곳은 메인뿐이고 TASK-5 에서 결제 화면이 더해집니다. 새 이벤트 자리가 생기면 키워드 목록을 함께 고칩니다. 대응은 함수 머리 주석에 이 한계를 한 줄로 적는 것입니다.
- 리스크 3: 로더 없이 도는 시험이나 허용 전 이벤트는 `window.location.origin` 을 원점으로 씁니다. 운영 원점과 다른 호스트(프리뷰 도메인)에서 열면 그 호스트가 같은 사이트로 취급됩니다. 이벤트에 실리는 값은 현재 문서 주소라서 누출은 없습니다.
- 리스크 4: 모듈 전역 상태(줄·불러옴 표시·구독)가 시험 사이에 남습니다. 대응은 `resetAnalyticsForTest()`·`resetConsentForTest()` 와 인수 시험의 `resetAnalyticsDoubles()` 입니다. 새 단위 시험도 `afterEach` 에서 두 함수를 부릅니다.
- 리스크 5: `TrackOnMount` 효과가 `AnalyticsLoader` 효과보다 먼저 도는 순서에 기댄 줄 세우기입니다. 루트 레이아웃 배치는 TASK-6 이 정합니다. 로더가 `flushQueuedEvents` 를 부르므로 어느 순서여도 `home_view` 는 한 번 나갑니다.
- 공용 심볼 fan-in: `HomeCardLink` 의 호출 지점은 `HomeDashboard.tsx` 한 곳(Read 근거)이고 prop 시그니처는 그대로입니다. `trackEvent`·`trackEventThen`·`openCheckoutWithTracking`·`flushQueuedEvents` 는 지금 `TrackOnMount` 와 `HomeCardLink` 만 부르며 시그니처를 ADR 그대로 두므로 호환됩니다. TASK-5·6 이 뒤에서 부릅니다. graphify skip 사유: worktree 에 `.planning/graphify-out/graph.json` 이 없어 `get_neighbors` 를 쓰지 못했습니다. 위 숫자는 파일 Read 근거입니다.
- 도구 제한: 재귀 검색은 hook 이 막아 단일 파일 Read 와 qmd 로 좁혔습니다. `qmd query` 의 `googletagmanager`·`gtag` 검색이 0건이라 base 에 이미 있는 `gtag(` 사용처는 없다고 봅니다. 워커가 V3 의 `rg` 로 다시 확인합니다. `verify_gate_mapping.py` 는 돌렸으나 `GATE_MAPPING=skipped`(task 「검증 기준」에서 V 항목을 못 읽음, 형식 밖)였습니다. 통과로 세지 않고 위 4절의 V1~V4 전수 배정과 게이트 값 다섯 가운데 하나라는 점을 손으로 확인했습니다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 부분 충족(허용 값 밖은 보내지 않음) · unit apps/web/lib/analytics/__tests__/events.test.ts 통과. widget(TC-022)은 batch 4 몫이라 미실행. V3 static 게이트 래퍼 green | skip: worktree 에 graph.json 없음. export 시그니처는 스텁과 같고 몸체만 채움 | 미실행: batch 3 와 묶어 client.ts 의 done 가드와 clearTimeout 을 지웠을 때 아래 3행에서 확인 | 테스트: events.test.ts ← V1 — 케이스 12개 중 events 쪽 9개 / 경계값 3·단위 변환 2·판정 순서 0·null 빈값 3·화면 동작 0<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 보조 · unit measurement-id.test.ts, consent.test.ts 통과. V3 래퍼 green | skip: 시그니처 불변 | 미실행 — 판정 순수 함수라 3행의 client 변이로 대표 | 테스트: measurement-id.test.ts, consent.test.ts ← V1 — 케이스 4개·7개 / 경계값 3·단위 변환 1·판정 순서 0·null 빈값 5·화면 동작 0<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 unit client.test.ts(허용 시 즉시 1건, 동의 null 줄 세우기 후 허용 알림 1건) 통과. V2 unit client.test.ts(next 정확히 한 번, 못 보내면 바로 한 번, gtag 예외도 한 번) 통과. widget TC-022·023 은 batch 4·5 몫이라 미실행. V3 래퍼 green | skip: worktree 에 graph.json 없음. trackEvent·trackEventThen 등 시그니처는 ADR 그대로라 변경 없음 | client.ts finish() 의 done 가드와 clearTimeout 제거 → `trackEventThen > 전송 콜백이 먼저 오면 이동 함수를 한 번만 부르고...` 가 `expected "spy" to be called 1 times, but got 2 times` 로 실패, 복구 뒤 통과. (done 가드만 지운 변이는 clearTimeout 이 가려 통과함) | 테스트: consent-client.test.ts, client.test.ts ← V1·V2 — 케이스 5개·12개 / 경계값 1·단위 변환 0·판정 순서 8·null 빈값 4·화면 동작 4<br>테스트 이름: 제목 17개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 17개 = 케이스 17개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 widget home-dashboard.test.tsx TC-022 셋 통과(ko·en 1건, StrictMode 1건, 다시 마운트 누적 2건). unit analytics-components.test.tsx 통과. V3 래퍼 green, 두 허용 파일 밖 googletagmanager·gtag( 0건(단일 파일 Grep) | skip: worktree 에 graph.json 없음. 시그니처 불변 | TrackOnMount 의 `if (fired.current) return` 제거 → `StrictMode 로 효과가 두 번 돌아도 이벤트는 한 번만 나간다` 가 `expected 1 but got 2` 로 실패, 복구 뒤 통과 | 테스트: analytics-components.test.tsx ← V1 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 2·화면 동작 1<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 widget home-dashboard.test.tsx TC-023 중 Ctrl 누름 통과. 카드 셋 시험은 미충족: 마운트 때 나간 home_view 가 이벤트 이름 목록에 함께 잡혀 `["home_card_click"]` 단언이 실패(ko 개인 카드). unit home-card-link.test.tsx 통과. V4 는 notes 참조 | skip: HomeCardLink props 불변, 호출 지점 HomeDashboard 한 곳 | HomeCardLink 의 ctrlKey 검사 제거 → `Ctrl 를 누른 채 클릭하면 이벤트도 이동도 가로채지 않는다` 가 `expected 0 but got 1` 로 실패, 복구 뒤 통과 | 테스트: home-card-link.test.tsx ← V2 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 5<br>테스트 이름: 제목 2개(each 5행) 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응<br>모킹: location(assign 기록 대역) ← V2<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V1·V2 보조 · 사전 리뷰 지적 둘을 고침: `sanitizePageUrl` 이 `/invite/<id>` 아이디를 지우지 못함, 허용 뒤 gtag 를 기다리던 줄이 거둘 때 비워지지 않음. unit events.test.ts·client.test.ts 42건 통과 | skip: 시그니처 불변 | client.ts 의 gtag 없음 분기에서 `ensureConsentSubscription()` 제거 → `허용 뒤 gtag 를 기다리던 줄은 거두면 비워져 다시 허용해도 보내지 않는다` 가 `expected length 0 but got 1` 로 실패, 복구 뒤 통과 | 테스트: events.test.ts, client.test.ts ← V1 — 추가 케이스 2개 / 경계값 1·판정 순서 1<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 결정 기록 (2026-11-03) | V2 충족 · 워커가 넘긴 세 질문에 결정이 났다. (1) TC-023 카드 셋 시험은 테스트 계획대로 누르기 전에 기록을 비우게 고친다. 시험 파일은 엔지니어 쓰기 범위 밖이라 에픽 브랜치에 별도 PR #343 으로 머지했고 이 브랜치에 에픽 브랜치를 합쳤다. 합친 코드에서 `home-dashboard.test.tsx` 의 TC-023 두 건 통과(같은 파일 TC-003 시작 안내 한 건 실패는 시작 표시 task 몫 빈 스텁). (2) 주소 지우기 키워드에 `invite` 를 더한 것은 초대 아이디가 이전 페이지 주소로 새는 것을 막으므로 설계보다 넓어도 받아들인다. (3) 허용 뒤 GA4 스크립트가 뜨기 전 이벤트를 줄에 두었다 보내고 카드 이동은 기다리지 않는 동작도 받아들인다 | 해당 없음 | 해당 없음 | 테스트: 이 브랜치에서 바뀐 시험 없음 |

## N. Notes

- 이 문서는 `epic/epic-20261102` 에서 갈라진 `feat/epic-20261102-TASK-2` worktree 기준입니다.
- `HomeDashboard` 는 TASK-1 이 이미 `TrackOnMount event="home_view"` 와 `HomeCardLink` 를 쓰도록 만들어 두었습니다. task 2절의 메인 연결은 이 task 에서 파일 변경이 없습니다. 몸체를 채우는 순간 TC-022·023 이 움직입니다.
- `consent-client.ts` 는 TASK-6 과 나눠 채웁니다. TASK-6 은 `memoryConsent` 변수에 값을 쓰고 `ANALYTICS_CONSENT_EVENT` 를 내는 쪽을 맡습니다. 그 변수 이름과 `{ value, pathname }` 꼴을 바꾸지 않습니다.
- 인수 시험 결과(2026-11-03, `home-dashboard.test.tsx` 7건 중 5건 통과): 실패 둘 가운데 TC-003 「시작 인자 없는 생년월일 입력」은 `start-intent` 문구·구획이 아직 없어서라 시작 표시 task 몫이다. 다른 하나는 위 미결 사안의 TC-023 카드 셋 시험이다. `test/acceptance`·`integration_test/acceptance` 의 나머지 실패(start-slot·start-intent·privacy-page·golden-changed 의 처리방침 문구·consent-*·checkout-events·ga4-failure·ga4-privacy 의 결제 화면 이벤트)는 이 task 가 만들지 않는 상수·연결이 없어서 나는 실패로 판정했다. TC-001·002·008~012·029 가 든 env·env.keyboard·golden-unchanged·notice-fold 는 통과했다. base 와 나란히 돌린 비교는 하지 않았다.
- 인수 시험이 쓰는 대역 위치: `apps/web/lib/analytics/__tests__/gtag-probe.ts`(`installGtagProbe`)와 `test/acceptance/epic-20261102/support/{shared,consent-render}.ts`.
