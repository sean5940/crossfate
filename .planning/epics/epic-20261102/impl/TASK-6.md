<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-03
last-reviewed: 2026-11-03
status: draft
epic-key: epic-20261102
task-id: TASK-6
input-docs:
  - .planning/epics/epic-20261102/brief.md
  - .planning/epics/epic-20261102/tasks/TASK-6.md
  - .planning/epics/epic-20261102/context/TASK-2.md
  - .planning/epics/epic-20261102/context/TASK-1.md
  - .planning/epics/epic-20261102/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-6 루트 레이아웃이 분석 쿠키 동의 띠와 쿠키 설정 링크를 그려 허용했을 때만 GA4 를 불러오고 선택을 쿠키 analytics_consent 에 180일 저장하며 거두면 수집을 멈추고 _ga 쿠키를 지운다

## 판정 요약

- 만드는 것: 지금 몸체 없는 스텁인 동의 쓰기 쪽(`setConsent`·`withdrawAnalytics`·`clearGaCookies`·`openConsentBanner`)과 요청 쿠키 읽기(`readConsentFromRequest`)와 배너 문구 상수를 채웁니다. `ConsentProvider`(상태·허용 시 GA4 불러오기·경로 바뀜 무효·포커스 돌려주기)와 `ConsentBanner`(화면 아래 고정 띠·`--consent-banner-h`)와 `CookieSettingsButton` 도 채웁니다. 루트 레이아웃이 본문과 바닥글을 `ConsentProvider` 로 감싸고 바닥글 끝에 쿠키 설정 단추를 둡니다. 전역 CSS 에 스크롤·끝 여백 두 줄을 더하고 `next.config.ts` 에 측정 ID `env` 한 줄을 더합니다. 세 batch 입니다.
- 지금 판정할 것:
  1. 문구 자리가 task 2절과 다릅니다. task 와 ADR-0024 2.2 는 문구를 `apps/web/i18n/<locale>/` 의 `consent.*` 에 두라고 했습니다. 문구 상수는 이미 `components/analytics/messages.ts`(`CONSENT_MESSAGES_KO`·`_EN`)에 스텁으로 있고 인수 시험 헬퍼 `assertCopyEqualsAdrConstants(["consent"])`(`integration_test/acceptance/epic-20261102/support/copy.ts` 235~239행)가 이 상수를 읽습니다. 메인 문구(`components/home/messages.ts`)도 같은 방식입니다. 그래서 값을 `messages.ts` 상수에만 두고 i18n JSON(`ko/ui.json` 등)은 고치지 않습니다. JSON 에 키를 더하면 지원 언어 아홉 개 판의 키 정합을 함께 맞춰야 합니다.
  2. 포커스 돌려주기 규칙을 task 문구보다 조금 넓힙니다. task 는 「배너 안에 포커스가 없었으면 옮기지 않음」 입니다. 인수 시험(TC-032·035)은 `fireEvent.click` 으로 누르는데 이 호출은 포커스를 단추로 옮기지 않아 `document.activeElement` 가 `body` 입니다. 그런데 TC-032 는 포커스가 `main` 에 있기를 TC-035 는 쿠키 설정 단추에 있기를 기대합니다. 그래서 닫힐 때 포커스가 배너 안이거나 `body`(아무 데도 없음)이면 옮깁니다. 그 밖의 실제 요소(시작 자리 제목 등)에 있으면 옮기지 않습니다. 사파리처럼 단추 클릭이 포커스를 주지 않는 브라우저에서도 같은 결과가 납니다.
  3. 색 이름이 다릅니다. 화면 명세의 raised·canvas·ink·ink-muted·thread 토큰은 이 앱의 `@theme`(`globals.css`)에 없습니다. 가장 가까운 기존 토큰으로 옮깁니다. 띠 바탕은 `--color-card`, 위쪽 실선은 `--color-line`, 버튼 바탕은 `--color-ink`, 버튼 테두리는 `--color-muted` 1px, 글자는 `--color-text` 굵게, 포커스 고리는 `--color-gold-soft` 2px 입니다(`HomeDashboard` 의 기존 고리와 같습니다).
  4. 서버가 넘긴 값을 브라우저가 못 읽는 경우는 쿠키로 복원합니다. 인수 시험 머리 단언(`assertHead`)은 쿠키 없이 `initialConsent="granted"` 로 그려도 GA4 스크립트 1개와 `home_view` 1건이 나가기를 기대합니다. 그런데 `flushQueuedEvents` 는 `getConsent()`(쿠키·메모리)가 granted 일 때만 보냅니다. 그래서 `ConsentProvider` 가 첫 마운트의 layout effect 에서 `initialConsent` 가 있고 브라우저 쿠키가 비어 있으면 `setConsent(initialConsent)` 로 쿠키를 다시 씁니다. 실제 흐름은 서버가 쿠키를 읽어 넘기므로 이 분기를 거의 타지 않습니다.
- 남은 위험: (a) 모든 페이지를 감싸는 레이아웃이 `cookies()` 를 읽어 동적 렌더가 됩니다(ADR-0024 3절이 받아들인 비용). 레이아웃을 직접 호출하는 앞 에픽 시험 파일이 여덟 개입니다(5절 리스크 1). 모두 `next/headers`·`server-only` 를 이미 대체하므로 그대로 돌 것으로 읽었습니다. 실행으로 확인하는 일은 워커의 V5 몫입니다. (b) V3 `[device]` 는 이 세션에서 기계로 재지 못합니다. 시험 빌드와 실기기 대조(375×812·1280×720 의 `elementFromPoint`·포커스 고리·GA4 요청 0)는 PR 확인 표에 미확인으로 넘깁니다. (c) TC-035 둘째 시험은 처리방침의 `06.cookie_settings_link` 를 눌러서 TASK-7 이 처리방침 항목을 만들기 전에는 이 task 에서 빨갛습니다. TC-035 는 TASK-7 의 V 이고 거두기 코드만 이 task 가 씁니다. (d) `verify_gate_mapping.py` 결과는 N절 마지막 줄에 적었습니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 포커스 돌려주기 대상 `main`: ADR 은 레이아웃의 `main` 을 가정했는데 Source 의 `main` 은 각 페이지 안에 있다(INDEX 상류 확인 요청 3) | 디자이너(엔지니어 질의, 기본값 채택) | 기본값대로 구현한다. 닫힐 때 문서의 첫 `main` 을 찾아 `tabindex` 가 없으면 `-1` 을 달고 포커스한다. 페이지 파일은 고치지 않는다. 디자이너가 레이아웃에 `main` 을 두라고 답하면 페이지 파일 수정이 따로 필요하다 |
| 화면 명세의 색 이름(raised·canvas·thread 등)이 앱 토큰에 없다(위 3번) | 디자이너 | 위 대응표대로 구현하고 PR 본문에 적는다. 다른 대응을 원하면 `ConsentBanner` 클래스만 바꾼다 |

## 1. 가정·전제

- A1: 컨테이너는 화면 안 요소(고정 띠)입니다. 라우트·모달 라우트·바텀시트·모달은 배제합니다. UX-epic-20261102-05 가 모달 아님(덮개·닫기·ESC 없음, 뜰 때 포커스를 옮기지 않음)을 정했고 고르지 않아도 페이지를 그대로 쓰게 하는 것이 REQ-epic-20261102-027 입니다. 라우트로 만들면 카드 이동과 결제를 가로막습니다. 바텀시트는 포커스를 가두는 모양이라 같은 요구와 어긋납니다. 시안 헤더의 닫기 모양은 근거로 쓰지 않았습니다.
- A2: 레이아웃에 `main` 이 없습니다(`app/[locale]/layout.tsx` 는 `<I18nProvider>`·`<footer>`·beacon `<script>` 뿐). 처음 뜬 배너가 닫힐 때 `document.querySelector("main")` 으로 첫 `main` 을 찾습니다. `tabindex` 속성이 없으면 `-1` 을 단 뒤 포커스합니다. `main` 이 없으면 옮기지 않습니다. 시험 헬퍼는 `main tabIndex=-1` 로 감싸므로 이 경로가 바로 맞습니다.
- A3: 문구 정본은 `messages.ts` 상수입니다(판정 1). `getConsentMessages(locale)` 은 `locale === "en"` 이면 EN 아니면 KO 를 냅니다(`getHomeMessages` 와 같은 모양). `privacyGa4Href(locale)` 는 `publicPath(locale, "/legal/" + PRIVACY_SLUG) + "#google-analytics"` 입니다. `PRIVACY_SLUG`(`"privacy"`)는 `@/i18n/legal/editions` 에 이미 있습니다. 한국어는 `/legal/privacy#google-analytics` 영어는 `/en/legal/privacy#google-analytics` 가 되어 TC-030 의 접두·접미 단언과 맞습니다. `editions.ts` 가 `@/lib/legal` 을 import 하므로 클라이언트 번들에 법무 상수가 같이 듭니다(5절 리스크 5).
- A4: 쓰기 쪽 공개 시그니처는 ADR-0024 6절 그대로 두고 내부만 채웁니다. 하나만 더합니다. `disableGaCollection(measurementId: string | null)` 은 `window["ga-disable-<ID>"] = true` 를 켜고 ID 가 없으면 아무것도 하지 않습니다. `withdrawAnalytics` 가 쓰고 경로가 바뀌어 메모리 동의가 무효가 될 때 `ConsentProvider` 도 씁니다. 뒤쪽은 쿠키를 지우지 않고 표지만 켜야 하기 때문입니다(ADR 2.3).
- A5: `setConsent(value)` 순서는 다음과 같습니다. (1) 지금 값 `getConsent()` 를 prev 로 잡습니다. (2) `value === "denied"` 이고 prev 가 `"granted"` 면 `withdrawAnalytics(measurementIdFromEnv())` 를 먼저 부릅니다. (3) `document.cookie = consentCookieString(value, location.protocol === "https:")` 로 쓰고 `readAnalyticsConsent(document.cookie) === value` 로 다시 읽어 `persisted` 를 정합니다. (4) 실패면 `memoryConsent = { value, pathname: location.pathname }` 를 둡니다. 성공이면 메모리를 비웁니다. (5) `window.dispatchEvent(new CustomEvent(ANALYTICS_CONSENT_EVENT, { detail: value }))` 를 냅니다. (6) `{ persisted }` 를 돌려줍니다. 웹 저장소는 쓰지 않습니다. 쿠키 쓰기가 던지면 try/catch 로 삼키고 `persisted: false` 입니다(TC-034 의 잡히지 않은 오류 0).
- A6: `withdrawAnalytics(measurementId)` 는 `disableGaCollection(measurementId)` 후 `clearGaCookies()` 를 부릅니다. 이벤트 줄 비우기는 `client.ts` 의 `queue` 가 모듈 지역이라 이 파일에서 못 비웁니다. `client.ts` 의 동의 구독이 `denied` 알림에서 이미 `queue.length = 0` 을 하므로(`ensureConsentSubscription`) `client.ts` 는 고치지 않습니다. `setConsent("denied")` 가 내는 이벤트에 맡깁니다.
- A7: `clearGaCookies()` 는 `gaCookieNames(document.cookie)` 의 이름마다 `name=; Max-Age=0; Path=/` 를 호스트 전용으로 한 번 씁니다. 이어서 후보 도메인마다 `Domain=<후보>` 를 붙여 한 번씩 씁니다. 후보는 `location.hostname` 자신과 그 상위 접미 중 라벨이 둘 이상인 것입니다. `a.b.crossfate.app` 이면 `a.b.crossfate.app`·`b.crossfate.app`·`crossfate.app` 입니다. `localhost`·IP 주소·한 라벨 접미(`app`)는 호스트 전용만 씁니다. `analytics_consent` 쿠키는 지우지 않습니다.
- A8: `ConsentProvider` 상태는 `consent`(처음 값 `initialConsent`)와 `reopened`(쿠키 설정으로 다시 연 배너)입니다. 배너는 `consent === null || reopened` 일 때 그립니다. 서버와 클라이언트의 첫 렌더가 같도록 렌더 중에는 쿠키를 읽지 않습니다. 마운트 layout effect 에서 쿠키 값이 있고 `initialConsent` 와 다르면 쿠키 값을 따릅니다(ADR 2.2 「브라우저 값을 따른다」). 쿠키가 비었고 `initialConsent` 가 있으면 복원합니다(판정 4). layout effect 는 자식의 passive effect 보다 먼저 돌아서 `TrackOnMount` 가 `trackEvent` 를 부르기 전에 쿠키가 맞춰집니다.
- A9: Provider 는 `subscribeConsent` 로 `setConsent` 가 내는 이벤트를 들어 상태를 `getConsent()` 값에 맞춥니다. `analytics-consent-open` 이벤트(`openConsentBanner` 가 detail 에 `returnFocusTo` 를 싣습니다)를 들으면 `reopened` 를 켜고 복귀 대상을 ref 에 둡니다. `useAnalyticsConsent().openBanner(el)` 은 같은 일을 직접 하고 `CookieSettingsButton` 이 `openBanner(자기 자신)` 을 부릅니다. 제공자 밖에서는 스텁과 같은 빈 컨텍스트를 받아 던지지 않습니다.
- A10: 경로 바뀜 무효는 다음과 같습니다. `usePathname()` 값이 바뀔 때(처음 렌더 제외) `getConsent()` 를 다시 읽어 상태에 넣습니다. `usePathname()` 이 null 이면 `window.location.pathname` 으로 받칩니다. 직전 상태가 `granted` 였고 새 값이 null 이며 측정 ID 가 있으면 `disableGaCollection` 을 켭니다. 다시 허용하면 `AnalyticsLoader` 가 `ga-disable` 을 풀게 이미 짜여 있습니다(`AnalyticsLoader.tsx` 66~70행). 이 로더는 고치지 않습니다.
- A11: 선택 직후 포커스는 다음과 같습니다. `choose()` 는 배너가 아직 마운트된 동안 `document.activeElement` 를 보고 옮길지를 ref 에 적습니다(배너 안이거나 `body`·null 이면 참). 배너가 닫힌 직후의 effect 가 참이면 복귀 대상에 포커스합니다. 쿠키 설정으로 연 배너는 그 단추이고 처음 뜬 배너는 A2 의 `main` 입니다. 대상이 이미 사라졌으면 옮기지 않습니다.
- A12: `ConsentBanner` 는 마운트 때 `section` ref 에 `ResizeObserver` 를 붙여 `document.documentElement.style.setProperty("--consent-banner-h", "<높이>px")` 를 둡니다. 높이는 콜백 entry 의 `borderBoxSize[0].blockSize` 이고 없으면 `contentRect.height` 를 반올림합니다(시험 대역이 `observe` 때 180 으로 바로 부릅니다). `ResizeObserver` 가 없는 환경이면 `getBoundingClientRect().height` 를 한 번 읽습니다. 언마운트 cleanup 이 `disconnect()` 와 `removeProperty("--consent-banner-h")` 를 합니다. `body` 의 `overflow` 는 건드리지 않습니다.
- A13: CSP 는 없습니다. `next.config.ts` 에 `headers()` 가 없고 qmd lex("Content-Security-Policy"·"CSP script-src")가 0건입니다. task 2절의 CSP 도메인 추가는 하지 않습니다.
- A14: `readConsentFromRequest()` 는 `next/headers` 의 `cookies()` 로 `analytics_consent` 값을 읽어 `"granted"`·`"denied"` 가 아니면 null 을 냅니다. `cookies()` 가 던지는 동적 렌더 신호는 try/catch 로 잡지 않습니다(Next 16 `cookies.md` 69행).
- A15: 측정 ID 값은 코드·문서 어디에도 적지 않습니다. `next.config.ts` 는 `process.env.GA4_MEASUREMENT_ID ?? ""` 만 씁니다. `measurementIdFromEnv()` 의 기본 인자가 `process.env.GA4_MEASUREMENT_ID` 를 글자 그대로 적고 있어 Next 의 `env` 치환이 브라우저 번들(`client.ts` 의 호출)에도 닿습니다. `env` 줄이 빠지면 브라우저 쪽 값이 늘 null 이라 허용해도 아무것도 나가지 않습니다.
- A16: 사이트 원점은 레이아웃에 이미 있는 `siteUrl`(`NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"`)을 `siteOrigin` 으로 넘깁니다. `getSiteOrigin()` 은 환경값이 없으면 던지므로 쓰지 않습니다. `sanitizePageUrl` 이 안에서 `new URL(siteOrigin).origin` 을 씁니다.

UI 명세 대조(brief 5.5 UX-epic-20261102-05):

| 항목 | 명세 | 이 문서의 구현 | 다른 곳 |
|---|---|---|---|
| 자리·고정 | 화면 아래 고정 띠. 위쪽 실선 한 줄. 문서 순서는 본문·쿠키 설정 뒤 | `fixed inset-x-0 bottom-0 z-50`(`position: fixed; bottom: 0`). `ConsentProvider` 가 자식(본문+바닥글) 뒤에 그림 | 없음 |
| 요소·순서 | 설명 → 처리방침 링크 → 허용·거부 버튼 | `section[aria-label]`(`05.banner`) > `p`(`05.banner_text`) → `a`(`05.privacy_link`) → `button` 둘(`05.accept_button`·`05.reject_button`) | 없음 |
| 버튼 | 같은 꼴·같은 너비·같은 높이 44. 어느 쪽도 주 행동 색 없음. `data-sdlc-consent` | 클래스 문자열 상수 하나를 두 버튼에 씀. `min-h-11`(44px)·같은 `flex-1`. `data-sdlc-consent="accept"`·`"reject"` | 색 토큰 이름(판정 3) |
| 포커스 | 뜰 때 안 옮김. 링크·두 버튼에 Tab. 고리 2px | `autoFocus`·포커스 가두기 없음. `focus-visible:outline-2` + `--color-gold-soft` | thread → gold-soft |
| 모달 아님·375px | 덮개·닫기 단추·ESC 없음. 스크롤 안 막음. 줄바꿈과 가로 넘침 없음 | `role="dialog"`·`aria-modal`·keydown 처리 없음. `body.style.overflow` 불변. `flex-col` 쌓임에 고정 너비 없음 | 없음 |
| 쿠키 설정 | 「쿠키 설정」·「Cookie settings」. 페이지 이동 없는 `button`. 바닥글 끝. 결제 화면은 결제 버튼 뒤 | 바닥글 `<p>` 끝에 `CookieSettingsButton`(`05.cookie_settings`). 링크처럼 보이는 클래스 | 없음 |
| 문구 | `context/TASK-1.md` 6절 ko·en 여섯 칸 | `messages.ts` 상수(판정 1). `regionLabel` 은 ko 「분석 쿠키 동의」 en 「Analytics cookie consent」 | 문구 자리 |

## 2. 영향 파일

모든 경로를 Read·Glob 으로 확인했습니다(신규 시험 파일 둘 제외).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/analytics/consent-client.ts` | 수정 | `setConsent`·`withdrawAnalytics`·`clearGaCookies`·`openConsentBanner` 몸체와 `disableGaCollection` 추가. 읽기 쪽(`getConsent`·`subscribeConsent`·`resetConsentForTest`)은 그대로 | read, qmd |
| `apps/web/lib/analytics/consent-server.ts` | 수정 | `readConsentFromRequest` 몸체(`next/headers` 의 `cookies()`) | read |
| `apps/web/components/analytics/messages.ts` | 수정 | `CONSENT_MESSAGES_KO`·`_EN` 값과 `getConsentMessages`·`privacyGa4Href`(스텁은 빈 문자열) | read, qmd |
| `apps/web/lib/analytics/__tests__/consent-write.test.ts` | 신규 | 새로 쓰는 판정(저장 확인·경로 무효·거두기 순서·상위 도메인 지우기)을 단위로 고정. 이웃 `consent-client.test.ts` 는 고치지 않는다 | read |
| `apps/web/components/analytics/ConsentProvider.tsx` | 수정 | 상태·구독·열기·복원·경로 무효·포커스 돌려주기. `AnalyticsLoader`·`ConsentBanner` 연결. `useAnalyticsConsent` | read |
| `apps/web/components/analytics/ConsentBanner.tsx` | 수정 | 띠 모양·Key·`data-sdlc-consent`·`ResizeObserver` 로 `--consent-banner-h` | read |
| `apps/web/components/analytics/CookieSettingsButton.tsx` | 수정 | `button type="button"`·`data-ux-key={uxKey ?? "ux.epic_20261102.05.cookie_settings"}`·누르면 `openBanner(자기 자신)` | read |
| `apps/web/components/analytics/__tests__/consent-provider.test.tsx` | 신규 | 포커스 돌려주기 분기(다른 요소에 포커스가 있으면 옮기지 않음)와 모달 아님·ESC 무반응. 인수 시험이 못 보는 화면 동작 판정 | read |
| `apps/web/app/globals.css` | 수정 | `html` 에 `scroll-padding-bottom: var(--consent-banner-h, 0px)` `body` 에 `padding-bottom: var(--consent-banner-h, 0px)` (기존 규칙에 한 줄씩) | read |
| `apps/web/app/[locale]/layout.tsx` | 수정 | `await readConsentFromRequest()`·`ConsentProvider` 로 `<I18nProvider>`+`<footer>` 감쌈·바닥글 끝 `CookieSettingsButton` | read, qmd |
| `apps/web/next.config.ts` | 수정 | `env` 에 `GA4_MEASUREMENT_ID: process.env.GA4_MEASUREMENT_ID ?? ""` 한 줄 | read |
| `apps/web/components/analytics/AnalyticsLoader.tsx` | 읽기 전용 | 허용 시 한 번 불러오기·`ga-disable` 풀기. 고치지 않는다 | read |
| `apps/web/lib/analytics/client.ts` | 읽기 전용 | `trackEvent`·`flushQueuedEvents`·구독이 `getConsent()` 를 읽는다. 고치지 않는다 | read |
| `apps/web/lib/analytics/consent.ts` | 읽기 전용 | 쿠키 이름·`consentCookieString`·`readAnalyticsConsent`·`gaCookieNames` 를 쓴다 | read |
| `apps/web/lib/analytics/measurement-id.ts` | 읽기 전용 | `measurementIdFromEnv()` | read |
| `apps/web/i18n/legal/editions.ts` | 읽기 전용 | `PRIVACY_SLUG` 를 가져다 쓴다 | read |
| `apps/web/i18n/public-path.ts` | 읽기 전용 | `publicPath(locale, rest)` | read |

**손대지 말 것**: 처리방침 페이지와 GA4 항목(`app/[locale]/legal/[slug]/page.tsx`, TASK-7). `TrackOnMount`·`events.ts`·`client.ts`·`AnalyticsLoader.tsx`(TASK-2). 결제 화면 컴포넌트(TASK-4·5, 결제 버튼 앞 두 요소 이웃 관계 유지). 각 페이지 파일(`main` 에 `tabindex` 를 미리 달지 않는다). 시작 자리 제목 포커스(TASK-3). `i18n/*/ui.json`·`i18n/messages.ts`(판정 1). `test/acceptance/**`·`integration_test/acceptance/**`와 기존 단위 시험(`consent-client.test.ts`·`analytics-components.test.tsx`). Cloudflare 방문 통계 비컨 스크립트(`beaconScript`)도 그대로 둡니다.

## 3. Commit 로드맵

세 batch 의 `verification_commands` 는 같은 한 줄입니다: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102`. 게이트와 시험은 이 래퍼로만 돕니다. 인수 시험 확인용 `corepack pnpm test test/acceptance/epic-20261102` 는 batch 메모로만 적습니다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 동의 쓰기 쪽·요청 쿠키 읽기·배너 문구를 채운다 | `apps/web/lib/analytics/consent-client.ts`, `apps/web/lib/analytics/consent-server.ts`, `apps/web/components/analytics/messages.ts`, `apps/web/lib/analytics/__tests__/consent-write.test.ts` | `verification_commands` 한 줄. 메모: `corepack pnpm exec vitest run apps/web/lib/analytics` 의 새 시험이 초록. 인수 TC 는 아직 배너가 없어 전부 빨강이 정상 |
| 2 | 배너와 동의 제공자를 만들어 레이아웃에 붙인다 | `apps/web/components/analytics/ConsentBanner.tsx`, `apps/web/components/analytics/ConsentProvider.tsx`, `apps/web/app/globals.css`, `apps/web/app/[locale]/layout.tsx`, `apps/web/components/analytics/__tests__/consent-provider.test.tsx` | `verification_commands` 한 줄. 메모: `corepack pnpm test test/acceptance/epic-20261102` 에서 TC-030(3개)·031·032(2개)·033(2개)·034(2개)·036(2개)·038(2개)가 초록. 레이아웃을 직접 부르는 앞 에픽 시험(5절 리스크 1)도 이 batch 에서 확인 |
| 3 | 쿠키 설정 단추를 바닥글에 두고 측정 ID 를 빌드에 넣는다 | `apps/web/components/analytics/CookieSettingsButton.tsx`, `apps/web/app/[locale]/layout.tsx`, `apps/web/next.config.ts` | `verification_commands` 한 줄. 메모: `corepack pnpm test test/acceptance/epic-20261102` 에서 TC-035 첫 시험(거두기 전 과정)이 초록. 둘째 시험은 `06.cookie_settings_link` 가 TASK-7 몫이라 빨강이 정상. 측정 ID 없이 `corepack pnpm build` 통과 |

- 분할 근거: batch 1 은 화면이 없는 책임(저장·읽기·문구)이라 위젯 신설과 배치를 나눈 것이 아닙니다. batch 2 는 배너와 제공자를 함께 만들고 레이아웃 감쌈까지 넣어 첫 화면 노출을 끝냅니다. 파일은 다섯 개이고 시험을 뺀 변경은 약 200줄입니다(Provider ≈100 · Banner ≈70 · 레이아웃 ≈15 · CSS ≈6). batch 3 은 가장 작은 위젯(쿠키 설정 단추)과 그 배치(바닥글 끝)를 같은 batch 에 둡니다. `layout.tsx` 는 batch 2 와 3 에서 서로 다른 자리를 고칩니다.
- 결함 종류 처리(`test-conventions.md` 「언제 테스트를 쓰는가」 다섯 가지):
  - batch 1 은 네 가지를 `consent-write.test.ts` 가 받습니다. 판정 순서(`denied` 이고 prev 가 `granted` 면 거두기가 쿠키 쓰기보다 앞). 경계값(저장 실패 때 메모리 값은 같은 경로에서만 유효하고 경로가 바뀌면 null). null 빈값(측정 ID 가 null 이면 `ga-disable` 표지 없음). 단위 변환(상위 도메인 후보 만들기)입니다. 이 시험 파일이 batch 1 포함 파일에 있습니다.
  - batch 2 는 화면 동작 판정(닫힐 때 포커스를 옮길지)을 `consent-provider.test.tsx` 가 받습니다. 인수 시험은 `body` 에 포커스가 있는 경우만 보고 다른 요소에 있을 때 옮기지 않는 쪽은 보지 않습니다. 이 시험 파일이 batch 2 포함 파일에 있습니다.
  - batch 3 은 새 판정이 없습니다(단추가 `openBanner` 를 부르는 한 줄).
- 신규 단위 시험 계획(워커용 · 케이스 수 = 시나리오 수):
  - `consent-write.test.ts`(jsdom · `https://crossfate.app/`) 다섯 케이스. (1) 허용을 쓰면 쿠키가 `Max-Age=15552000` 으로 남고 `persisted` 가 true 이며 이벤트 detail 이 `granted`. (2) 쿠키 쓰기를 막으면 `persisted` 가 false. 같은 경로에서 `getConsent()` 는 그 값. `history.pushState` 로 경로를 바꾸면 null. (3) granted 뒤 `setConsent("denied")` 는 `ga-disable-<ID>` 를 true 로 켜고 `_ga`·`_ga_<ID>`(호스트 전용 둘과 `Domain=crossfate.app` 하나)를 지운다. `analytics_consent` 는 denied 로 남는다. (4) 측정 ID 가 null 이면 `withdrawAnalytics(null)` 이 표지를 만들지 않고 던지지 않는다. (5) 서브도메인 호스트의 상위 도메인 후보 계산. jsdom 주소를 이 한 케이스만 바꿀 수 없으므로 후보 계산을 비공개 순수 함수로 두고 그 함수만 호출하는 시험으로 한다.
  - `consent-provider.test.tsx`(jsdom) 세 케이스. (1) 처음 뜬 배너에서 허용할 때 다른 요소(`tabIndex=-1` 제목)에 포커스가 있으면 그대로 둔다. (2) 배너 안 버튼에 포커스가 있다가 닫히면 `main` 으로 간다. (3) ESC 와 배너 바깥 클릭에도 배너가 닫히지 않고 `section` 에 `role="dialog"`·`aria-modal` 이 없다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | widget | `consent-banner.test.tsx` TC-030 세 시험(ko 메인·en 메인·결제 화면): `05.banner` 1개·`SECTION`·`aria-label`·`05.banner_text` 글·`05.privacy_link` 의 href/글·같은 클래스 두 버튼·`data-sdlc-consent`·`main` 뒤·배너가 포커스를 안 가져감·Tab 차례(링크 → 허용 → 거부). TC-031: 고르기 전·거부 직후·거부 뒤 다시 연 메인과 결제 화면에서 GA4 요청 합 0·`gtag`·`dataLayer` 없음·`_ga` 0·거부 뒤 배너 0·카드 이동 1번. TC-032 두 시험: 허용하면 `location.assign/replace/reload` 0·script 1·`home_view` 또는 `checkout_view` 1건과 사용자 정의 매개변수·`send_page_view: false`·쿠키 granted·포커스 `main` | V1 [widget]: `corepack pnpm test test/acceptance/epic-20261102` 에서 TC-epic-20261102-030(ko·en 메인·결제 화면의 배너 꼴·문구·링크·같은 클래스 두 버튼·`data-sdlc-consent`·`main` 뒤·포커스 안 옮김·Tab 차례)·031(고르기 전과 거부 뒤 GA4 요청 (ㄱ)(ㄴ)(ㄷ) 합 0, `gtag`·`dataLayer` 없음, `_ga` 0, 거부 뒤 배너 없음)·032(허용하면 문서 다시 받기 0, script 1, `home_view`·`checkout_view` 1건, `send_page_view: false`, 쿠키 granted, 포커스 `main`)의 테스트가 모두 통과한다. |
| V2 | 1 | unit | `apps/web/lib/analytics/__tests__/consent-write.test.ts`: 저장 확인·메모리 경로 무효·거두기 순서·`_ga` 지우기·ID 없음. 인수 TC-033·034 가 기대하는 쓰기 쪽 계약의 단위 근거 | V2 [widget]: 같은 실행에서 TC-epic-20261102-033(요청 쿠키 granted·denied 의 서버 HTML 에 배너 없음, `consentCookieString` 두 값, 180일)·034(쿠키 쓰기 막힘: `{ persisted: false }`, 클라이언트 이동 뒤 배너 다시 뜸과 `ga-disable`, 문서 이동 뒤 요청 0)·036(`--consent-banner-h` 180px 와 닫힌 뒤 빈 값, 전역 CSS 두 규칙, 카드·결제 세 요소가 배너 밖·배너 앞, 이웃 관계, 모달 아님)·038(배너를 고르지 않고 카드 이동 1번·결제창 1번, GA4 요청 0)의 테스트가 모두 통과한다. |
| V2 | 2 | widget | `consent-persist.test.tsx` TC-033 두 시험(허용·거부 뒤 새 문서: `readConsentFromRequest` 가 granted·denied·서버 HTML 에 `05.banner` 키 없음·다시 연 화면 배너 0·`home_view` 1과 script 1 또는 GA4 합 0·`consentCookieString` 두 값). TC-034 두 시험(쿠키 쓰기 막힘: 클라이언트 이동 뒤 배너가 다시 뜨고 `ga-disable-<ID>` true·다시 허용 전 event 수와 요청 수 불변·다시 허용하면 표지 해제·`setConsent` 가 `{ persisted: false }`·문서 이동 뒤 GA4 합 0). `consent-withdraw.test.tsx` TC-036 두 시험(`--consent-banner-h` 가 `180px`·닫히면 빈 값·카드 셋과 결제 세 요소가 배너 밖이고 앞·이웃 관계·`aria-modal`·`role=dialog` 없음·`body` overflow 불변·전역 CSS 두 줄). TC-038 두 시험(고르지 않고 카드 이동 1번·결제창 1번·GA4 합 0·잡히지 않은 오류 0). 같은 묶음의 포커스 판정은 `apps/web/components/analytics/__tests__/consent-provider.test.tsx` 가 보강(다른 요소 포커스는 안 옮김·ESC 와 바깥 클릭에 안 닫힘) | V2 [widget]: 같은 실행에서 TC-epic-20261102-033(요청 쿠키 granted·denied 의 서버 HTML 에 배너 없음, `consentCookieString` 두 값, 180일)·034(쿠키 쓰기 막힘: `{ persisted: false }`, 클라이언트 이동 뒤 배너 다시 뜸과 `ga-disable`, 문서 이동 뒤 요청 0)·036(`--consent-banner-h` 180px 와 닫힌 뒤 빈 값, 전역 CSS 두 규칙, 카드·결제 세 요소가 배너 밖·배너 앞, 이웃 관계, 모달 아님)·038(배너를 고르지 않고 카드 이동 1번·결제창 1번, GA4 요청 0)의 테스트가 모두 통과한다. |
| V3 | 2, 3 | device | 이 세션에서 기계로 재지 못한다. PR 확인 표에 미확인으로 넘긴다. 시험 빌드(GA4 시험 속성 측정 ID)로 375×812·1280×720 에서 `/`·`/en`·luck-deep 결제 화면의 `elementFromPoint`·375px `scrollWidth <= innerWidth`·Tab 포커스 고리 스크린샷 경로·고르기 전과 거부 뒤 GA4 도메인 요청 0과 `_ga` 0·허용 대조 문맥의 gtag.js 요청과 `_ga` 생성을 PR 본문에 적는다. 운영 속성 측정 ID 는 쓰지 않는다. 서명은 S5 시험 대상 커밋에서 한다 | V3 [device]: TC-epic-20261102-037 서명 준비. 이 task PR 본문에 GA4 시험 속성 측정 ID 를 넣은 시험 빌드로 375×812·1280×720 에서 `/`·`/en`·luck-deep 결제 화면의 `elementFromPoint` 결과, 375px `scrollWidth <= innerWidth`, Tab 포커스 고리 스크린샷 경로, 고르기 전·거부 뒤 GA4 도메인 요청 0과 `_ga` 0, 허용 대조 문맥의 gtag.js 요청과 `_ga` 생성을 적는다. 운영 속성 측정 ID 는 쓰지 않는다. 서명(`sdlc sign`)은 S5 시험 대상 커밋에서 한다. |
| V4 | 1, 2, 3 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102` 가 CIC-0001 다섯 명령을 순서대로 돌려 모두 종료 코드 0. `GA4_MEASUREMENT_ID` 없이 빌드하며 레이아웃이 `cookies()` 를 읽어도 빌드가 통과해야 한다. `rg -n "G-[A-Z0-9]{6,}" apps/web --glob '!**/__tests__/**'` 와 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에서 바꾼 파일의 위반 줄 0 은 batch 마다 워커가 따로 돌려 보고한다 | V4 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다(`GA4_MEASUREMENT_ID` 없이 빌드). `rg -n "G-[A-Z0-9]{6,}" apps/web --glob '!**/__tests__/**'` 가 `G-TEST1234` 밖의 측정 ID 를 내지 않는다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에서 이 task 가 바꾼 파일의 위반 줄이 0 이다. |
| V5 | 2, 3 | widget | `corepack pnpm test test/acceptance` 에서 base 에서 통과하던 인수 시험이 하나도 안 깨진다. 특히 `golden-unchanged`·`golden-changed`·`home-dashboard`·`notice-fold`·`start-slot`(TASK-3 시작 자리 제목 포커스를 배너가 가져가지 않음)·`checkout-events`·`ga4-privacy`·`ga4-failure` 시험. 레이아웃을 거치지 않거나 `Provider` 없이 그려 영향이 작다고 읽었다 | V5 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다. 레이아웃 변경으로 깨진 앞 에픽 시험이 있으면 이름과 까닭(배너·쿠키 설정 요소를 세는 단언)을 PR 본문에 적고 이 task 를 blocked 로 둔다(그 시험 고침은 QA 쓰기 범위다). |
| V5 | 2, 3 | integration | `integration_test/acceptance` 중 `RootLayout` 을 직접 부르는 시험: `global-launch/{english-pages,legal-en,entry-routing}.test.ts` 와 `seo-geo-aeo/{sitemap,private-release,locale-paths,env,english-public}.test.ts`(`support/page-call.ts` 의 `renderLocaleLayout`). 레이아웃이 `readConsentFromRequest` 와 `ConsentProvider` 를 더해도 base 와 같이 통과한다. 영어 판 한글 수를 세는 `english-pages` 의 판별자는 영어 레이아웃에서 영어 배너와 영어 쿠키 설정 글만 나가는지다 | V5 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다. 레이아웃 변경으로 깨진 앞 에픽 시험이 있으면 이름과 까닭(배너·쿠키 설정 요소를 세는 단언)을 PR 본문에 적고 이 task 를 blocked 로 둔다(그 시험 고침은 QA 쓰기 범위다). |

V5 의 `golden` 표기는 게이트 값이 아니라 골든 TC 를 뜻합니다. vitest 로 렌더해 단언하므로 `widget` 으로 적었습니다(TASK-5 문서와 같은 처리). V3 은 task 가 `[device]` 로 적었고 기계로 받을 수단이 없어 `device` 로 두며 판정 요약 「남은 위험」 (b) 에 올렸습니다.

## 5. 리스크·트레이드오프

- 리스크 1 (레이아웃 직접 호출 시험): 레이아웃이 `await readConsentFromRequest()` 를 더하면 `import "server-only"` 와 `next/headers` 의 `cookies()` 가 레이아웃 호출 경로에 듭니다. 레이아웃을 직접 부르는 시험은 여덟 파일입니다. `integration_test/acceptance/global-launch/{english-pages,legal-en,entry-routing}.test.ts` 와 `integration_test/acceptance/seo-geo-aeo/{sitemap,private-release,locale-paths,env,english-public}.test.ts`(`renderLocaleLayout`)입니다. `apps/web/components/global-launch/__tests__/{locale-screens,sale-screens}.tsx` 의 `localePageElement` 도 같은 경로입니다. 확인한 대체: global-launch 세 파일은 `server-only` 와 `page-env` 의 `nextHeadersModule` 로 대체하고 seo-geo-aeo 는 `request-host` 의 `nextHeadersHostModule` 로 `next/headers` 를 대체합니다. 둘 다 `cookies` 를 내보냅니다(`request-host.ts` 24행 · `page-env.ts` 50행). 대응: batch 2 에서 `gate_verify.sh` 와 `corepack pnpm test integration_test/acceptance` 를 돌려 확인합니다. 깨지면 시험 이름과 단언(요소·링크 수를 세는지)을 PR 본문에 적고 blocked 로 둡니다.
- 리스크 2 (동적 렌더): 레이아웃의 `cookies()` 가 모든 경로를 동적으로 만듭니다(ADR-0024 3절이 받아들인 비용). `force-static` 을 쓰는 곳은 `app/llms.txt/route.ts` 하나뿐이고 `[locale]` 레이아웃 밖입니다(Grep). 대응: batch 3 의 `corepack pnpm build` 로 확인합니다.
- 리스크 3 (공용 심볼 fan-in): `setConsent`·`withdrawAnalytics`·`clearGaCookies`·`openConsentBanner` 는 지금 스텁이고 호출처는 이 task 가 만듭니다(`ConsentProvider`·`CookieSettingsButton`). 이미 채워진 `getConsent`·`subscribeConsent` 는 시그니처를 바꾸지 않습니다(caller 는 `client.ts` 와 단위 시험). `ConsentProvider` 와 `useAnalyticsConsent` 를 쓰는 곳은 시험 헬퍼 둘과 레이아웃이라 5개 이하이고 새 필수 prop 이 없습니다. graphify skip 사유: worktree 에서 graphify MCP 가 막혀 있습니다. 위 호출처 수는 단일 디렉터리 Grep 결과(`apps/web/components` 에서 `ConsentProvider`·`CookieSettingsButton` 등을 import 한 파일 7개: 스텁 4 · 단위 시험 3)로 얻었고 대조군 질의는 하지 못했습니다.
- 리스크 4 (포커스 가로채기): 배너가 뜰 때 포커스를 옮기면 TASK-3 의 시작 자리 제목 포커스를 빼앗습니다. 대응: 마운트 때 `focus()` 를 부르지 않습니다. 닫힐 때도 판정 2 의 규칙으로 실제 요소에 포커스가 있으면 건드리지 않습니다. `start-slot.test.tsx` 가 base 와 같이 초록이어야 합니다.
- 리스크 5 (번들): `privacyGa4Href` 가 `@/i18n/legal/editions`(→ `@/lib/legal`)를 import 하면 클라이언트 `ConsentProvider` 가 법무 상수를 끌고 옵니다. 시험 헬퍼가 `Provider` 에 `locale` 만 넘겨 링크 계산을 서버로 올릴 수 없습니다. 대응: `PRIVACY_SLUG` 하나만 import 합니다. 번들 부담이 크면 후속으로 슬러그 상수를 옮기자고 제안합니다.
- 리스크 6 (하이드레이션): 렌더 중에는 `document.cookie`·`window` 를 읽지 않아 서버와 클라이언트 첫 렌더가 같습니다. 어긋나면 layout effect 가 바로 맞춥니다. 높이 변수는 effect 에서만 씁니다.
- 리스크 7 (개인정보): 동의 전에는 script·`gtag`·`dataLayer` 가 없습니다(`AnalyticsLoader` 가 보장 · TC-031 이 확인). 거두면 `ga-disable` 표지와 `_ga` 지우기가 함께 돕니다. 측정 ID 값은 문서와 코드에 적지 않습니다(V4 검사).
- 트레이드오프: `setConsent("denied")` 에서 직전 granted 면 거두기를 쿠키 쓰기 앞에 부릅니다. 쓰기가 실패해도 수집은 이미 멈춘 상태가 됩니다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 (쓰기 쪽 계약) 충족 · unit apps/web/lib/analytics/__tests__/consent-write.test.ts 9개 초록 (인수 TC-033·034 위젯 게이트는 배너가 있는 batch 2 에서 돌린다)<br>V4 충족 · static `gate_verify.sh --base origin/epic/epic-20261102` GATE_VERIFY_RESULT=green checks=5, `G-[A-Z0-9]{6,}` 검색은 시험 파일 밖에서 0건 (이 batch 는 화면 파일이 없어 ui_lint 는 돌리지 않음)<br>V1·V3·V5 이 batch 대상 아님 (배너·레이아웃은 batch 2·3) | skip: 바꾼 공개 함수의 시그니처가 그대로이고(스텁 몸체만 채움) 새로 export 한 `disableGaCollection`·`cookieDomainCandidates`·`ANALYTICS_CONSENT_OPEN_EVENT` 는 호출처가 아직 없음. 워커 세션에서 graphify MCP 가 막혀 있음 | 판별자: `setConsent` 안의 거두기 호출을 쿠키 쓰기 뒤로 옮김 → "허용 뒤 거부하면 거부 쿠키를 쓰는 시점에 이미 수집 끄기 표지가 켜져 있다" 가 `expected undefined to be true` 로 실패(9개 중 1개). 원래 순서로 되돌린 뒤 9개 모두 초록 | - 테스트: apps/web/lib/analytics/__tests__/consent-write.test.ts ← V2 — 케이스 9개 / 경계값 2·단위 변환 2·판정 순서 1·null 빈값 2·화면 동작 2<br>- 테스트 이름: 제목 9개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응 (경계값 2 = 쿠키 쓰기 막힘의 같은 경로와 다른 경로, 단위 변환 2 = 상위 도메인 후보와 localhost·IP, 판정 순서 1 = 거두기가 쿠키 쓰기보다 앞, null 빈값 2 = 측정 ID 없음과 동의 이력 없이 거부, 화면 동작 2 = 허용 저장 결과와 거두면 _ga 지움)<br>- 모킹: 쿠키 쓰기 setter spy 하나만 씀 (상한 3 미만)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | 보강(batch 3 워커가 범위 확장 승인으로 측정 ID 를 prop 으로 이음): `measurement-id.ts` 에 `setActiveMeasurementId`·`currentMeasurementId`, `client.ts` `prepare()` 와 `consent-client.ts` `setConsent` 가 `currentMeasurementId()` 사용, `ConsentProvider` 가 layout effect 로 prop 을 등록. 그 뒤 V1 충족 · widget `consent-banner.test.tsx` 6개 초록(TC-030 3·031·032 2). V2 충족 · widget TC-033 2개·034 첫째·036 2개·038 2개 초록. TC-034 둘째는 시험의 0ms 대기와 300ms 넘기기 대기가 어긋나 빨강(batch 3 칸 참고)<br>이전 기록(수정 전): 구현 끝 · scope_violation (V1·V2 widget 미충족). DESIGN.md 없음은 오케스트레이터가 면제했다. 기존 `@theme` 토큰(card·line·ink·muted·text·gold-soft)으로 구현했다. `gate_verify.sh` GATE_VERIFY_RESULT=green checks=5. 인수 `corepack pnpm exec vitest run test/acceptance/epic-20261102` 의 TC-030~038 은 전부 `assertHead` 의 `home_view` 1건 단언(expected 0)에서 빨강이다. 까닭: 시험 환경에 `GA4_MEASUREMENT_ID` 가 없다. 그래서 `client.ts` `prepare()` 의 `measurementIdFromEnv() === null` 이 이벤트를 막는다. 시험은 측정 ID 를 `ConsentProvider` prop 으로만 넘긴다. 진단 확인: 임시로 Provider 가 `process.env.GA4_MEASUREMENT_ID` 를 쓰게 하자 consent-banner 6개 전부와 consent-persist 3/4 와 consent-withdraw 4/6 이 초록이었다(13/16. 남은 셋은 CookieSettingsButton 이 필요한 batch 3 시험 둘과 034 문서 이동 하나). 확인 뒤 임시 코드는 지웠다. 고치려면 `measurement-id.ts`·`client.ts`·`consent-client.ts`(batch 2 밖)를 건드려야 해서 멈췄다<br>V3 대기 · device (이 세션에서 못 잼)<br>V4 충족 · static `gate_verify.sh` green. `G-[A-Z0-9]{6,}` 시험 파일 밖 0건. `ui_lint.py apps/web` 에서 이 batch 가 바꾼 파일(ConsentBanner·ConsentProvider·layout.tsx)의 위반 0줄(`globals.css:8` 은 기존 줄)<br>V5 widget·integration · `test/acceptance integration_test/acceptance` 759개 중 실패 21개. 내역은 이 batch 대상 TC 16개와 TASK-7 몫 TC-039·040 4개와 앞 에픽 시험 1개다. 앞 에픽 시험은 `test/acceptance/seo-geo-aeo/golden-private.test.ts` TC-seo-geo-aeo-010 하나다. 이 시험은 `renderUrl` 로 페이지 요소만 그려 레이아웃·`ConsentProvider`·배너를 거치지 않으므로 이 변경과 무관해 보인다(스냅샷 불일치. 첫 줄이 `/types/stone-bee.webp?v=…` 그림 preload). `integration_test/acceptance/seo-geo-aeo`(`renderLocaleLayout` 사용) 18파일 109개는 단독 실행에서 전부 초록이라 레이아웃 변경이 앞 에픽 시험을 깨지 않았다 | skip: 바꾼 export 는 `ConsentProvider`·`useAnalyticsConsent`·`ConsentBanner` 스텁 몸체 채움과 `CONSENT_BANNER_SELECTOR` 신규 추가뿐이다. 시그니처는 그대로다. 호출처는 시험 헬퍼 둘과 레이아웃과 새 단위 시험으로 5개 이하(Grep). 워커 세션에서 graphify MCP 가 막혀 있음 | 판별자 둘. (1) `ConsentProvider` 가 `AnalyticsLoader` 에 늘 `consent="granted"` 를 넘기게 바꿈(임시 측정 ID 코드가 있던 상태) → TC-031 이 `고르기 전 GA4 요청 합: expected 2 to be +0` 으로 실패. TC-032 둘은 `허용 전 (ㄱ): expected 1 to be +0` 으로 실패(6개 중 3개). 되돌린 뒤 다시 초록. (2) `shouldMoveFocus` 가 늘 참을 내게 바꿈 → 단위 시험 "본문 제목에 포커스가 있을 때 허용을 누르면 포커스가 제목에 그대로 남는다" 가 `expected <main tabindex="-1"> to be <h1>` 으로 실패(3개 중 1개). 되돌린 뒤 3개 초록 | - 테스트: apps/web/components/analytics/__tests__/consent-provider.test.tsx ← V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3<br>- 테스트 이름: 제목 3개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응 (화면 동작 3 = 제목에 포커스가 있으면 안 옮김 / 배너 안 포커스는 main 으로 옮김 / ESC·바깥 클릭에 안 닫히고 대화상자 표시 없음)<br>- 모킹: 협력자 1개(`next/navigation` 의 `usePathname`)로 상한 3 미만<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · widget `corepack pnpm exec vitest run test/acceptance/epic-20261102` 의 consent-banner 6개 초록(TC-030·031·032)<br>V2 부분 충족 · widget TC-033 2개·034 첫째·036 2개·038 2개 초록. TC-034 둘째(`문서 이동 뒤에는 새 문서에서 배너가 다시 뜨고…`)는 빨강: `카드 누름의 location.assign: expected [] to have a length of 1`. 까닭 확인: 허용 뒤 `gtag` 가 있어 `trackEventThen` 이 `event_callback` 이나 300ms(ADR-0024·context/TASK-2.md 50행)를 기다리는데 시험은 누른 뒤 0ms 만 기다린다(이 시험엔 `callbackDelayMs: 0` 대역이 없다). 임시로 대기를 0ms 로 바꾸자 4개 모두 초록이었고 되돌렸다. 구현은 명세대로라 시험 쪽 대기(또는 대역) 보정이 필요하다<br>V3 대기 · device (이 세션에서 못 잼)<br>V4 충족 · static `gate_verify.sh` GATE_VERIFY_RESULT=green checks=5(`GA4_MEASUREMENT_ID` 없이 build 통과). `G-[A-Z0-9]{6,}` 시험 파일 밖 0건. `ui_lint.py apps/web` 에서 이 task 가 바꾼 파일의 위반 0줄<br>V5 충족 보류 · widget·integration `test/acceptance integration_test/acceptance` 실패 7개: TC-040 ko·en(`golden-changed`)·TC-039 2개(`privacy-page`)는 TASK-7 몫(`getPrivacyGa4Messages` 값이 빈 문자열), TC-035 둘째(`06.cookie_settings_link` 없음, TASK-7), TC-034 둘째(위), 앞 에픽 시험 `test/acceptance/seo-geo-aeo/golden-private.test.ts` TC-seo-geo-aeo-010 하나. 이 마지막 시험은 `renderUrl` 이 페이지 요소만 그려 레이아웃·`ConsentProvider`·배너를 거치지 않고(`renderLocaleLayout` 만 레이아웃을 부른다) 이번 diff 14개 파일 가운데 페이지·그림 버전·스냅샷 파일이 없다. 단독 실행에서도 같은 스냅샷 불일치(첫 줄 그림 preload 의 `?v=` 해시)라 base 에서도 빨간 것으로 판단한다(base 에서 직접 돌리지는 않음) | skip: 이 batch 가 새로 export 한 `setActiveMeasurementId`·`currentMeasurementId` 는 호출처가 `client.ts`·`consent-client.ts`·`ConsentProvider` 셋이고 기존 시그니처 변경이 없음(`CookieSettingsButton` props 는 스텁 그대로). 워커 세션에서 graphify MCP 가 막혀 있음 | 판별자: `client.ts` `prepare()` 가 `currentMeasurementId()` 대신 환경값만 읽게 되돌림 → consent-banner 6개 전부와 consent-persist 4개 전부가 `허용한 문맥의 home_view: expected +0 to be 1` 로 실패(10개 중 10개). 원래대로 복구 뒤 초록 | - 테스트: apps/web/lib/analytics/__tests__/measurement-id.test.ts ← V1·V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 2·화면 동작 0<br>- 테스트 이름: 제목 3개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응 (판정 순서 1 = 제공자가 정한 값이 환경값보다 앞, null 빈값 2 = 제공자 값 없이 환경값 사용 / 둘 다 없음)<br>- 모킹: 환경변수 stub 만 씀 (협력자 아님)<br>- 쿠키 설정 단추·레이아웃·next.config 는 새 판정이 없어 단위 테스트 미작성(누르면 `openBanner` 를 부르는 한 줄, TC-035 첫째 시험이 화면 동작을 덮음)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 결정 기록 (2026-11-03) | V2 충족 · batch 3 의 TC-034 둘째 질문에 결정이 났다. 구현은 ADR-0024 대로 허용 뒤 이동을 event_callback 이나 300ms 상한까지 미루므로 그대로 두고, 시험이 카드 누름 뒤 `ANALYTICS_HANDOFF_TIMEOUT_MS + 50`ms 를 기다리게 고친다. 시험 수정은 엔지니어 쓰기 범위 밖이라 에픽 브랜치에 별도 PR #347 로 머지했고 이 브랜치에 에픽 브랜치를 합쳤다. 합친 head 에서 `corepack pnpm exec vitest run test/acceptance/epic-20261102/consent-persist.test.tsx` 4건 통과. V5 의 나머지 실패(TC-035 둘째·039·040)는 TASK-7 몫이고 TC-seo-geo-aeo-010 은 이 diff 와 무관한 그림 해시 스냅샷이다 | 해당 없음 | 해당 없음 | 테스트: 이 브랜치에서 바뀐 시험 없음 |

## N. Notes

- 구현 순서 메모(워커용 최소 안내이며 코드는 워커가 씁니다):
  - `consent-client.ts` 는 `memoryConsent` 와 `getConsent` 를 그대로 씁니다. `withdrawAnalytics` 안에서 `disableGaCollection` 을 먼저 부른 뒤 `clearGaCookies()` 를 부릅니다. `localhost`·IP 호스트의 후보 계산은 호스트 전용만 씁니다.
  - `ConsentProvider` 는 마운트 layout effect(복원 · 쿠키 값 우선) → `subscribeConsent` 와 `analytics-consent-open` 듣기 effect → `usePathname` 변화 effect(처음 렌더 제외) → 배너가 닫힌 직후 포커스 effect 순으로 둡니다. 자식은 `children` → `ConsentBanner`(열려 있을 때만) → `AnalyticsLoader`(항상 · `consent`·`measurementId`·`siteOrigin` 전달) 순서로 그려 배너가 본문과 바닥글 뒤에 오게 합니다.
  - `ConsentBanner` 클래스: 두 버튼은 상수 하나를 공유합니다. 띠는 `border-t border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3` 안쪽은 `mx-auto flex max-w-2xl flex-col gap-3` 입니다. 처리방침 링크는 `next/link` 의 `Link` 로 그려 클라이언트 이동에서도 `ConsentProvider` 가 살아 있게 합니다.
  - `layout.tsx` 는 `readConsentFromRequest()` 를 `pageContext` 호출 뒤에 둡니다. `ConsentProvider` 는 `<body>` 안에서 `<I18nProvider>` 와 `<footer>` 를 감쌉니다. beacon `<script>` 는 그 밖(body 끝)에 둡니다. 바닥글 끝의 `CookieSettingsButton` 은 `<p className="mt-2 text-center">` 로 감쌉니다. 기존 `ui.footer` 구조와 사업자 표시 줄은 그대로 둡니다.
  - `globals.css` 는 기존 `html { color-scheme: dark; }` 와 `body { ... min-height: 100vh; }` 규칙 안에 한 줄씩 더합니다. 시험은 `scroll-padding-bottom: var(--consent-banner-h` 와 `padding-bottom: var(--consent-banner-h` 두 부분 문자열을 봅니다.
- 시험 이름과 주석은 한국어로 씁니다. 신규 시험 파일 머리는 이웃 `consent-client.test.ts` 의 `// @vitest-environment jsdom` 을 따르고 `https://crossfate.app/` 주소가 필요하면 인수 시험 머리의 `@vitest-environment-options` 줄을 같이 씁니다.
- TASK-7 이 `06.cookie_settings_link` 를 `CookieSettingsButton` 의 `uxKey` 로 그릴 수 있게 이 task 가 `uxKey` prop 을 지원합니다(`data-ux-key={uxKey ?? "ux.epic_20261102.05.cookie_settings"}`). TASK-7 에서 TC-035 가 실패하면 이 task 의 `withdrawAnalytics`·`clearGaCookies`·`ConsentProvider` 포커스 복귀부터 봅니다.
- `verify_gate_mapping.py epic-20261102 TASK-6` 결과는 `GATE_MAPPING=skipped`(skipped_format=1)입니다. task 「검증 기준」 의 V 줄이 `- [ ] V1 [widget]:` 꼴이라 스크립트가 V 를 못 읽었습니다. 통과로 세지 않고 V1~V5 를 task 와 손으로 대조해 4절에 모두 넣었습니다(게이트 값은 unit·widget·integration·static·device 뿐).
