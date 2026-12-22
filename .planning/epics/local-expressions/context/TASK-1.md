# TASK-1 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-1 이 따르는 원문 사본이다.

| 사본 | 원본 | git_blob |
|---|---|---|
| 1절 | Product `decisions/adr/0074-locale-route-and-expression-packs.md` 2절 머리 표, 2.1~2.6, 2.8, 3절 Risks, 7절 | 5aaf633ec9a67fe9d309262ec1512f9598d9435e |
| 2절 | 같은 ADR 6절 | 5aaf633ec9a67fe9d309262ec1512f9598d9435e |
| 3절 | Product `epics/local-expressions/test-plan.md` 1절 공통 규칙·규칙 표, TC-001·002·003·004·009·010·011·012·013·014 | a158371f7468fdcb6fb6d5d3e219c1e8218570e9 |
| 3절 끝 | Product `epics/local-expressions/analytics-spec.md` EVT 링크 줄 | 82dbed0ab4f27784b67fc622fbae94e663754edc |

## 1. ADR-0074 결정 원문(언어 판정 부분)

**결정**: Worker 진입 판정에 순수 함수 `resolveLocaleRoute` 하나를 두어 뿌리 요청·언어 경로 요청·그 밖의 로케일 없는 요청의 응답(이동 여부, 고른 언어 쿠키 쓰기, 측정 신호)을 정하되 쿠키 쓰기와 신호는 사용자의 문서 이동(`classifyRequest` 가 `document` 로 가른 요청)에만 하고, 화면 안 클라이언트 이동의 언어 바꿈은 루트 레이아웃에 늘 붙어 있는 `LocaleSignalBeacon` 이 경로 변화를 보고 쿠키를 쓰고 신호를 정하며, 측정 신호는 모두 그 비콘이 `trackEvent` 로 보내고, 영어·일본어 표현 자료는 `apps/web/content/expressions/` 의 언어별 파일로 둔다.

「고른 언어」 를 쓰는 길은 둘이고 한 이동은 늘 둘 가운데 한쪽만 탄다.

| 이동 | Worker 가 보는 요청 | 쿠키를 쓰는 곳 | `locale_switch` 를 정하는 곳 |
|---|---|---|---|
| 주소 입력·새 탭·전체 새로고침·외부 링크·`<a>` 문서 이동 | `document` | Worker 응답 `Set-Cookie`(2.3) | Worker 가 HTML meta 로 싣고 비콘이 첫 마운트에 읽는다(2.5) |
| 화면 안 `next/link`·`router.push`·뒤로·앞으로(클라이언트 이동) | `rsc`(또는 요청 없음) | 비콘이 `document.cookie` 로(2.5) | 비콘이 경로의 첫 마디 변화로 정한다(2.5) |
| 링크 미리 받기·브라우저 미리 그리기 | `prefetch` | 쓰지 않는다 | 정하지 않는다 |

### 2.1 열린 언어와 브라우저 언어 짝짓기(REQ-001, AC-001)

- 지원 언어는 운영자 결정의 여섯 `OPERATOR_LOCALES = ko·en·ja·zh-hant·th·vi` 다(questions.md 「지원 언어」). 열린 언어는 `openLocales(env) = enabledLocales(env) ∩ OPERATOR_LOCALES` 다. 운영은 ko·en 이다. zh-hans·id·ar 는 `ENABLED_LOCALES` 에 들어 있어도 자동 판정 대상이 아니다(A-local-expressions-18).
- Accept-Language 는 쉼표로 나눈 조각마다 태그와 q(없으면 1, 0~1 밖이나 꼴이 틀리면 그 조각을 버림)를 읽는다. q=0 과 `*` 는 버린다. q 가 큰 차례로, 같으면 헤더에 먼저 적힌 차례로 본다.
- 태그는 `languageOfTag(tag)` 가 지원 언어나 null 로 바꾼다. 주 태그를 소문자로 보고, `zh` 는 꼬리에 `TW`·`HK`·`MO`·`Hant` 가 있으면(대소문자 무시) zh-hant, 그 밖(`zh-CN`·`zh-SG`·`zh-Hans`·꼬리 없는 `zh`)은 null 이다. 그 밖은 주 태그가 지원 언어 이름이면 그 언어, 아니면 null 이다.
- 차례대로 보아 처음으로 열린 언어에 드는 것을 고른다. 하나도 없으면 영어다(영어가 열려 있지 않은 설정이면 ko). 그래서 운영에서 `ja-JP`·`zh-TW` 는 en, `fr, ko;q=0.5` 는 ko 이고, `ENABLED_LOCALES=ko,en,ja` 시험 설정에서 `ja-JP` 는 ja, `zh-TW` 는 en 이다(AC-001 규칙 표).
- `browser_lang` 매개변수는 헤더에 처음 적힌 조각의 주 태그를 소문자로 둔 값이다. 2~3자 영문자가 아니면 `und` 다. 언어 이름 밖의 값은 싣지 않는다(PRD 4절).

### 2.2 뿌리 요청 `/` (REQ-001·002, AC-001·002)

뿌리 요청은 경로가 정확히 `/` 인 요청이다(쿼리는 이동 주소에 그대로 붙인다). `GLOBAL_LAUNCH` 가 켜져 있을 때만 아래를 하고, 꺼져 있으면 지금 동작 그대로다.

1. 유효한 고른 언어 쿠키가 있으면 그 언어로 307 한다(`/ko`·`/en`). Accept-Language 는 보지 않는다. 자동 판정 신호를 싣지 않는다.
2. 쿠키가 없거나 유효하지 않고 Accept-Language 헤더가 있으면(빈 글이 아니면) 2.1 로 고른 언어로 307 하고 자동 판정 신호를 싣는다. 고른 언어가 ko 여도 `/ko` 로 보낸다(AC-001 `ko-KR` → ko 행).
3. 쿠키도 Accept-Language 도 없으면 바꾸기 전 빌드와 같은 응답이다. 지금 코드에서는 `pickEntryLocale` 이 ko 를 돌려 이동 없이 한국어 첫 화면(200)을 그린다. 신호를 싣지 않는다(AC-001 마지막 문장). 검색 로봇이 이 갈래다(A-local-expressions-08). TASK-0a 가 지금 운영의 이 응답(상태 코드·주소)을 기록해 baseline 으로 남긴다.

이동 응답은 307 이고 `ENTRY_REDIRECT_HEADERS` 를 그대로 단다. 쿠키로 갈리는 응답이므로 `Vary` 에 `Cookie` 를 더한다.

자동 판정 신호(조각 `#cf-lr=`)는 `classifyRequest` 가 `document` 로 가른 뿌리 요청에만 붙인다. 화면 안 `Link href="/"` 의 RSC 요청이나 미리 받기 요청도 위 1~3 과 같은 곳으로 307 하지만(언어가 흔들리지 않게) 조각을 붙이지 않는다. fetch 는 조각을 버리고, 미리 받기는 사용자가 판정을 겪은 일이 아니어서다. 그래서 `locale_auto_route` 는 사람이 뿌리 주소를 문서로 연 때만 센다(MET-01 분모).

ADR-0022 와의 관계: 이 결정은 ADR-0022 의 「ko 첫 진입은 이동하지 않는다」 를 **뿌리 주소 하나에서, Accept-Language 나 고른 언어 쿠키가 있을 때만** 바꾼다. 접두어 없는 하위 한국어 주소(`/saju`, `/omikuji` 등 사이트맵 주소)는 ADR-0022 그대로 이동하지 않는다(2.4). 사고의 원인이었던 사이트맵 전체 이동이 다시 생기지 않고, 헤더 없는 검색 로봇에게 `/` 는 지금처럼 200 이다. `/ko` 의 canonical 은 지금처럼 `/` 라서 사람 브라우저에게만 `/` → `/ko` 307 이 생긴다. 이 점은 3절 리스크에 적었다.

### 2.3 언어 경로 요청과 고른 언어 쿠키(REQ-002·003, AC-003·004)

- 언어 경로 요청은 첫 마디가 지원 언어 이름인 요청(`/ko`, `/en/...`, `/ja/...`)이다. 이 요청은 쿠키·Accept-Language 와 상관없이 다른 언어로 이동시키지 않는다. 지금 진입 판정도 로케일 있는 경로를 통과시킨다(ADR-0014). 이 결정은 그 통과를 바꾸지 않고 응답에 쿠키와 신호만 더한다.
- 요청 가르기: `classifyRequest(headers, url)` 가 요청을 `document`·`rsc`·`prefetch` 셋으로 가른다. 차례대로 본다.
  1. `Next-Router-Prefetch` 헤더가 있거나, `Sec-Purpose`·`Purpose` 헤더에 `prefetch` 가 들어 있으면(브라우저 미리 그리기 `prefetch;prerender` 포함) `prefetch` 다. `Sec-Fetch-Dest: document` 여도 이 갈래가 먼저다.
  2. `RSC` 헤더가 있거나, `Next-Router-State-Tree` 헤더가 있거나, 쿼리에 `_rsc` 가 있으면 `rsc` 다.
  3. `Sec-Fetch-Dest` 가 `document` 이면 `document` 다. `Sec-Fetch-Dest` 가 있고 다른 값(`empty`·`iframe`·`image` 등)이면 `rsc` 로 본다(쿠키를 쓰지 않는 쪽).
  4. `Sec-Fetch-*` 헤더가 없는 옛 브라우저는 `Accept` 에 `text/html` 이 있으면 `document`, 없으면 `rsc` 다.
- 첫 마디가 열린 언어이고 요청이 `document` 면 응답에 `Set-Cookie: cf_locale=<언어>; Path=/; Max-Age=31536000; SameSite=Lax`(https 면 `; Secure`)를 단다. 값이 같아도 다시 써서 만료를 365일 뒤로 밀어 둔다(AC-003 「만료가 365일 뒤」). `rsc`·`prefetch` 요청에는 쿠키를 쓰지도 지우지도 않는다. 그래서 화면에 `/ko` 링크가 보여 미리 받기가 가도 고른 언어가 바뀌지 않는다(PRD N절 「고르기는 열린 언어의 언어 경로를 여는 일」).
- HttpOnly 는 두지 않는다. 화면 안 이동에서는 비콘이 이 쿠키를 읽고 써야 한다(2.5).
- 요청이 `document` 이고 유효한 쿠키가 있으며 그 값이 지금 언어와 다르면 언어 바꿈 신호(`from`=이전 값, `to`=지금 언어)를 싣는다. 쿠키가 없거나 유효하지 않으면 신호가 없다. 그래서 자동 판정으로 간 `/en` 첫 요청은 쿠키를 en 으로 쓰지만 바꿈으로 세지 않는다(PRD N절).
- 화면 안 이동(`rsc` 요청이거나 미리 받은 캐시로 요청 없이 그린 이동)에서 고른 언어를 쓰고 바꿈을 정하는 일은 비콘이 한다(2.5). Worker 는 그 이동을 믿을 수 있게 보지 못한다. 미리 받은 캐시로 그리면 요청이 없고, `rsc` 요청이 미리 받기와 같은 꼴일 때가 있어서다.
- 첫 마디가 닫힌 지원 언어(`/ja/...`)나 열리지 않은 언어면 쿠키를 쓰지도 지우지도 않고 응답(상태 코드)도 지금 그대로다(AC-003 마지막 문장, AC-004 `/ja`·`/ja/omikuji`).
- 「유효한 쿠키」 는 값이 열린 언어 이름과 글자까지 같은 것이다(`parseLocalePref`). 닫힌 언어(ja)·지원하지 않는 값(zh-hans·임의 글)은 없는 것으로 본다. 무시 신호로 세지 않는다(AC-002).
- 이 쿠키는 사용자가 연 화면 언어를 담는 설정 쿠키이고 개인을 알아볼 값이 없어 동의 예외로 둔다(A-local-expressions-09). 분석 동의와 상관없이 쓴다. 측정 신호만 동의를 따른다(2.5).
- 기존에 같은 구실의 쿠키(next-intl 의 `NEXT_LOCALE` 등)가 이미 운영에서 쓰이고 있으면 새 이름을 만들지 않고 그 이름을 `LOCALE_PREF_COOKIE` 값으로 쓴다(PRD N절 「쿠키」). 앞 ADR 에는 그런 쿠키가 적혀 있지 않아 `cf_locale` 로 두었다. TASK-0a 가 확인한다.

### 2.4 그 밖의 로케일 없는 요청

뿌리 밖의 로케일 없는 경로(`/saju`, `/omikuji` 등)는 지금 규칙(`entryRedirectLocation`, ADR-0014·0022) 그대로다. 단, 유효한 고른 언어 쿠키가 있으면 그 언어를 따른다. en 이면 `/en{path}{query}` 로 307 하고, ko 면 이동하지 않는다. 자동 판정 신호는 뿌리에만 싣고 여기서는 싣지 않는다. 지표의 분모는 PRD 가 정한 뿌리 요청 판정이다.

### 2.5 측정 신호를 보내는 자리(4절, AC-001·002·003, ADR-0024)

Worker 와 307 응답은 GA4 를 부를 수 없고, 동의 전에 분석 목적의 저장소를 쓰지 않는다(ADR-0024 2.3). 그래서 신호는 저장소 없이 응답에 싣는다.

- 자동 판정: 이동 주소 끝에 조각 `#cf-lr=<locale>.<browser_lang>` 를 붙인다(예: `/en#cf-lr=en.ja`). 브라우저는 307 을 따라가며 조각을 지키고, 조각은 서버로 가지 않는다. 이동 주소의 언어 경로는 그대로다(AC-001 「이동 주소의 언어 경로가 표와 같다」). 화면의 `LocaleSignalBeacon` 이 첫 렌더 뒤 `location.hash` 에서 읽고 `history.replaceState` 로 조각을 지운 뒤 `trackEvent('locale_auto_route', { locale, browser_lang })` 를 한 번 부른다.
- 문서 이동의 언어 바꿈과 고른 언어 무시: Worker 가 `document` 요청의 HTML 응답(`content-type: text/html`)의 `<head>` 끝에 `HTMLRewriter` 로 `<meta name="cf-locale-signal" content="switch.<from>.<to>">` 나 `ignored.<pref>.<served>` 를 한 줄 더한다. HTML 이 아닌 응답(RSC 의 `text/x-component` 등)에는 더하지 않는다. 비콘이 첫 마운트에 읽어 `locale_switch`(`from`·`to`)나 `locale_pref_ignored`(`pref`·`served`)를 한 번 보낸다. 같은 응답에서 두 번 읽지 않게 읽은 뒤 meta 를 지운다.
- 화면 안 이동의 언어 바꿈: 비콘은 루트 레이아웃(`app/[locale]/layout.tsx` 나 그 위 루트)에 붙어 클라이언트 이동에서 다시 마운트되지 않는다. 그래서 마운트 한 번에 기대지 않고 `usePathname()` 의 변화를 본다. 경로가 바뀔 때마다 순수 함수 `clientLocaleTransition({ prevPath, nextPath, cookieValue, open })` 를 부른다.
  - 앞 경로와 새 경로의 첫 마디 언어가 같거나, 새 경로의 첫 마디가 열린 언어가 아니면(닫힌 `/ja/...`, 로케일 없는 경로) 아무것도 하지 않는다.
  - 새 경로의 첫 마디가 열린 언어이고 앞 경로와 다르면 `document.cookie` 에 `localePrefCookieString(to, location.protocol === 'https:')` 를 쓴다(Worker 와 같은 이름·속성·365일).
  - 그때 쓰기 전 쿠키 값이 유효하고 새 언어와 다르면 `{ kind: 'switch', from: 쿠키 값, to }` 신호를 정해 `trackEvent('locale_switch')` 를 한 번 보낸다. 쿠키가 없거나 유효하지 않으면 쓰기만 하고 보내지 않는다(문서 이동과 같은 규칙).
  - 첫 마운트는 「앞 경로」 를 지금 경로로 잡기만 하고 이 함수를 부르지 않는다. 문서 이동의 바꿈은 Worker 가 이미 쿠키를 쓰고 meta 를 실었기 때문이다. 그래서 한 이동이 두 번 세지지 않는다.
  - 뒤로·앞으로 버튼으로 다른 언어 경로로 돌아가는 것도 사용자가 그 언어 화면을 연 일이라 같게 센다.
  - 미리 받기는 경로를 바꾸지 않아 이 함수가 불리지 않는다.
- 비콘이 쿠키 유효성을 보려면 열린 언어 목록이 필요하다. 루트 레이아웃(서버 컴포넌트)이 `openLocales(env)` 를 셈해 `LocaleSignalBeacon` 의 `open` 속성으로 넘긴다.
- `trackEvent` 는 동의가 granted 일 때만 보내고 null 이면 그 페이지 줄에 넣었다가 허용하면 보내며 거부면 버린다(ADR-0024). 그래서 분석 쿠키에 동의한 문맥에서만 1건씩 나가고, 동의 전 방문은 그 페이지에서 허용을 누를 때만 센다(3절 리스크).
- 신호 값은 `parseLocaleSignal` 이 다시 거른다. 언어 칸은 지원 언어 이름, `browser_lang` 은 2~3자 소문자나 `und` 만 받고 그 밖이면 버린다. `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 표에도 세 이벤트와 값 셋을 더한다.
- 고른 언어 무시는 정상 규칙에서 생기지 않는다(2.2·2.4 가 언제나 쿠키를 따른다). `GLOBAL_LAUNCH` 가 꺼져 있어 쿠키가 en 인데 한국어를 내는 경우와 규칙 결함일 때만 난다. 이 경우를 시험하려고 `resolveLocaleRoute` 에 시험 전용 선택 칸 `ignorePref` 를 둔다. 켜면 쿠키를 보지 않고 판정한 뒤 응답 언어가 쿠키와 다르면 무시 신호를 싣는다(AC-002 마지막 문장). 운영 진입점은 이 칸을 넘기지 않는다.
- `LocaleSignalBeacon` 은 루트 레이아웃이 `AnalyticsProvider`(ADR-0024) 안에 한 번 그리고 클라이언트 이동 내내 붙어 있다. 보이는 요소가 없다(화면을 바꾸지 않는다, PRD 3절). 언어 경로가 바뀔 때 Next 가 루트 레이아웃을 다시 그리는 구조(언어마다 다른 루트 레이아웃이라 전체 적재가 되는 구조)여도 그 이동은 문서 요청이 되어 Worker 갈래로 센다. 어느 구조든 한 이동은 한 갈래로만 센다.
- 고른 언어 무시는 문서 응답에서만 정한다. 화면 안 이동은 사용자가 그 언어 경로를 고른 일이라 무시가 아니다.

### 2.6 hreflang 과 x-default(REQ-003, AC-004)

`alternatesMetadata` 를 바꾸지 않는다. 열린 언어(운영 ko·en)의 판과 x-default(뿌리 주소)를 이미 낸다(ADR-0009). 닫힌 언어(ja·zh-hant·th·vi)는 `enabledLocales` 에 없어 hreflang 이 나오지 않는다. 이 에픽은 `ENABLED_LOCALES` 를 바꾸지 않는다. 시험은 응답 HTML 의 `<link rel="alternate" hreflang>` 을 읽어 ko·en·x-default 셋만 있는지 본다. x-default 의 href 가 뿌리 주소(`https://crossfate.app/`)가 아닌 화면이 있으면(하위 주소의 x-default 는 그 주소의 한국어 판이다) AC-004 가 말하는 「x-default(뿌리 주소)」 를 「x-default 가 있고 접두어 없는 주소다」 로 읽는다. 이 읽기는 N절 상류 확인 요청에 남긴다.

### 2.8 응답 타입과 기존 시험

응답 타입에 필수 칸을 더하지 않는다. 새 모듈·새 상수와 선택 칸만 는다. `entryResponseForTest` 의 입력에 선택 칸(`cookie`·`enabledLocales`·`ignorePref`·`headers`)이 늘고, 없으면 지금과 같다. `headers` 를 주지 않으면 문서 요청(`Sec-Fetch-Dest: document`, `Sec-Fetch-Mode: navigate`, `Accept: text/html`)으로 본다. 기존 시험은 문서 요청을 흉내 낸 것이라 그대로 통한다. 진입 응답을 글자로 통째 견주는 기존 시험이 `ko-KR` 뿌리 요청을 「이동 없음」 으로 기대하면 그 기대는 이 결정으로 바뀐다(ADR-0022 의 시험). 그 시험을 고치는 일은 규칙 구현 task 가 같은 커밋에서 한다. 이벤트 이름 목록을 글자로 견주는 시험이 있으면 같은 task 가 세 이름을 더한다. TASK-0a 가 그런 시험을 찾아 task 범위에 적는다(design-engineer-03).

### 3절 Risks(원문 표)

| 리스크 | 발현 시 영향 | 모니터링 방법 |
|---|---|---|
| Accept-Language 를 보내는 검색 로봇(Googlebot 밖)이 `/` → `/ko` 307 을 보고 `/ko` 의 canonical `/` 와 맞물린다 | 그 로봇의 뿌리 주소 색인이 흔들린다 | Search Console 「리디렉션이 포함된 페이지」 와 `/` 색인 상태를 S7 측정 스냅숏에 함께 본다. 307·`Vary`·`no-store` 라 캐시에 남지 않는다 |
| 분석 동의율이 낮아 자동 판정 20세션 표본이 120일 안에 차지 않는다 | 판정이 유입 실패로 끝난다 | S7 이 `locale_auto_route` 세션 수를 본다(MET-local-expressions-03, 조기 중단 no-route-60d) |
| 화면 에픽이 조각을 쓰는 앵커를 `/en` 첫 화면에 두면 `#cf-lr=` 와 겹친다 | 신호가 지워지며 앵커 이동이 한 번 빠진다 | 비콘은 `cf-lr=` 로 시작하는 조각만 건드린다. 인수 시험이 다른 조각을 그대로 두는지 본다 |
| OpenNext 가 일부 HTML 을 Worker 를 거치지 않고 정적 자산으로 낸다 | 그 화면에서 바꿈·무시 신호가 빠진다 | TASK-0a 가 `/ko`·`/en` 첫 화면과 하위 화면이 Worker 진입점을 지나는지 확인한다. 지나지 않으면 그 경로를 진입점 앞으로 돌리는 일을 task 에 넣는다 |
| 화면 안 언어 이동이 Worker 갈래와 비콘 갈래 어느 쪽에도 잡히지 않거나 둘 다에 잡힌다(Next 판이 바뀌어 RSC·미리 받기 헤더 이름이 달라지는 등) | `locale_switch` 를 덜 세거나 두 번 세어 MET-01 분자가 틀린다. 미리 받기가 쿠키를 쓰면 고른 언어가 사용자 뜻과 달라진다 | 인수 시험이 세 길(문서 이동 `page.goto`, 화면 안 링크 누름, 다른 언어 링크가 보이기만 한 화면)을 따로 보고 각 길에서 쿠키 값과 `locale_switch` 수를 센다. `classifyRequest` 단위 시험이 Next 미리 받기·RSC·브라우저 미리 그리기 헤더 묶음을 고정값으로 갖는다. Next 판을 올리는 PR 은 이 시험이 막는다 |
| 형제 에픽이 기능 키를 바꾼다 | 기능 자료 키가 맞지 않는다 | 자료 시험이 `FEATURE_EXPRESSION_KEYS` 다섯을 모두 요구한다. 키를 맞추는 일은 TASK-0a 확인 항목이다 |

### 7절 CI 체크(원문 요지)

- CIC-0001(필수, job `.github/workflows/ci.yml#cic-0001-local-gates`): `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`.
- CIC-0002(비필수, job `.github/workflows/ci.yml#cic-0002-acceptance`): `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`.
- 시험은 네트워크·GA4·D1 을 부르지 않는다. `ENABLED_LOCALES`·`GLOBAL_LAUNCH` 는 job env 가 아니라 시험이 `entryResponseForTest`·`resolveLocaleRoute` 인자로 준다(ADR-0055). GA4 는 ADR-0024 `installGtagProbe` 로 흉내 낸다.
- 실행 환경: 기존 Cloudflare Workers + OpenNext 배포 그대로다. HTMLRewriter 는 Workers 런타임 기본 API 라 새 도구가 아니다.

## 2. ADR-0074 6절(언어 판정 부분)

시그니처 원문은 `context/TASK-0a.md` 1절 코드 블록과 같다(같은 git_blob). 이 task 가 채우는 것은 그 가운데 다음 묶음이다.

- `apps/web/i18n/locale-route.ts` 전부
- `apps/web/worker.ts` 주석의 배선과 `injectLocaleSignalMeta`(이 저장소에서는 `apps/web/lib/geo/locale-signal-meta.ts`)
- `apps/web/components/global-launch/__tests__/locale-screens.tsx` 의 `entryResponseForTest` 새 칸·`localeRouteResponseForTest`·헤더 상수 셋
- `apps/web/components/analytics/LocaleSignalBeacon.tsx` 전부
- `apps/web/lib/analytics/events.ts` 세 이벤트 줄
- 비인수 시험 `apps/web/i18n/__tests__/locale-route.test.ts`(네 시험)·`apps/web/components/analytics/__tests__/locale-signal-beacon.test.ts`(한 시험)

## 3. 테스트 계획 원문(이 task 의 TC)

공통 규칙과 규칙 표(R01~R14)는 `context/TASK-0d.md` 2절 「1. 범위와 전략」 과 같다(같은 git_blob). 아래는 이 task 의 TC 원문이다.

### TC-local-expressions-001 쿠키 없는 뿌리 요청이 규칙 표 행마다 정한 언어로 307 이동하고 자동 판정 신호를 한 번 싣는다
verifies: AC-local-expressions-001; oracle: integration

- 전제: 1절 규칙 표 R01~R14. 쿠키 없음, 문서 요청. R13·R14 는 ja 를 연 문맥이다.
- 동작: 행마다 `entryResponseForTest({ url: 'https://crossfate.app/', acceptLanguage, enabledLocales })` 를 한 번 부른다. 같은 행을 `resolveLocaleRoute` 로도 한 번 부른다(`requestKind: 'document'`, `open` 은 `openLocales` 결과).
- 관측 결과:
  - 모든 행의 응답 상태가 302 나 307 이다(ADR 대로면 307).
  - Location 의 경로 첫 마디가 표의 「기대 Location 언어」 와 같다.
  - Location hash 가 정확히 하나의 `cf-lr=<기대 언어>.<기대 browser_lang>` 이다. `parseLocaleSignal` 로 읽으면 `{ kind: 'auto_route', locale, browserLang }` 하나가 나온다.
  - `resolveLocaleRoute` 반환의 `signal` 이 같은 auto_route 하나다.
  - 응답에 `cf_locale` Set-Cookie 가 없다(쿠키는 언어 경로 요청에서 쓴다, ADR-0074).
  - 응답 `Vary` 머리에 `Accept-Language` 와 `Cookie` 가 든다.
  - Accept-Language 가 없는 뿌리 요청은 상태 코드와 Location(있으면)이 기준 값 파일의 뿌리 요청 값과 같고 hash·meta 신호가 없다. `resolveLocaleRoute` 반환의 `signal` 이 없다.
  - 양성 대조: 표 행 수가 14 다. R03 과 R13 의 Location 언어가 서로 다르다(열린 언어 인자가 실제로 먹는다).

### TC-local-expressions-002 고른 언어 쿠키가 있으면 브라우저 언어와 상관없이 그 언어로 가고, 닫힌·모르는 값은 없는 것으로 본다
verifies: AC-local-expressions-002; oracle: integration

- 전제: 쿠키 값 `ko`·`en` 둘, 그리고 무효 값 `ja`(닫힌 언어)·`zh-hans`(지원하지 않는 값)·`xx%20q`(임의 문자열) 셋. 규칙 표 R01~R12 의 Accept-Language 값 열둘과 헤더 없음.
- 동작:
  1. 유효 쿠키 둘 × 헤더 열셋마다 뿌리 요청 `/` 를 `entryResponseForTest` 로 보낸다.
  2. 무효 쿠키 셋 × 헤더 열셋마다 같은 요청을 보내고, 같은 헤더의 쿠키 없는 요청 응답과 견준다.
  3. 시험용 무시 문맥: `entryResponseForTest({ url: 'https://crossfate.app/omikuji', cookie: 'cf_locale=en', acceptLanguage: 'ko-KR', ignorePref: true })` 와 `localeRouteResponseForTest` 를 같은 인자로 부른다.
- 관측 결과:
  - 1번: 모든 응답이 307 이고 Location 언어가 쿠키 값과 같다. Location 에 `cf-lr` hash 가 없고(자동 판정 신호 0) 본문이 있으면 `cf-locale-signal` meta 가 없다(무시 신호 0).
  - 2번: 무효 쿠키 요청의 상태 코드·Location 언어·hash 가 같은 헤더의 쿠키 없는 요청과 모두 같다. 무시 신호 meta 가 없다.
  - 3번: `entryResponseForTest` 가 `'pass'` 를 낸다(다른 언어로 이동하지 않는다). `localeRouteResponseForTest` 응답이 HTML 200 이고 그 HTML 에 `<meta name="cf-locale-signal" content="ignored.en.ko">` 가 정확히 1개 있다(`entryResponseForTest` 는 통과 응답의 본문을 내지 않아 meta 는 이 진입점으로만 본다). `parseLocaleSignal` 이 `{ kind: 'pref_ignored', pref: 'en', served: 'ko' }` 를 낸다. 이 신호가 이벤트 1건이 되는 것은 TC-011 이 본다.
  - 양성 대조: 3번과 같은 인자에서 `ignorePref` 만 뺀 요청은 meta 가 없고 307 `/en/omikuji` 로 간다(쿠키가 앞선다).

### TC-local-expressions-003 언어 경로 문서 요청이 고른 언어를 쓰고 값이 바뀔 때만 바꿈 신호를 실으며 새 세션에도 남는다
verifies: AC-local-expressions-003; oracle: integration

- 전제: 시험이 들고 있는 쿠키 통(Set-Cookie 를 받아 다음 요청 Cookie 머리에 싣는 작은 구현, Max-Age·Expires 를 지킨다). 처음엔 비어 있다. 모든 요청의 Accept-Language 는 `en-US`, 문서 요청이다. `localeRouteResponseForTest` 를 쓴다(Next 화면까지 타야 meta 를 볼 수 있다).
- 동작: 차례대로 연다.
  1. `/` → 응답의 Location 을 따라 `/en`(Location 의 `#cf-lr=` 조각은 떼고 요청한다. 브라우저도 조각을 서버로 보내지 않는다)
  2. `/en/guides`(`/en` 안의 다른 주소)
  3. `/ko/omikuji`
  4. `/ko/guides`
  5. `/ja/omikuji`
  6. 새 세션: 쿠키 통에서 세션 쿠키를 버리고 만료가 남은 지속 쿠키만 남긴 뒤 `/`
- 관측 결과:
  - 1번 `/` 응답은 307 `/en`, `/en` 응답의 Set-Cookie 가 `cf_locale=en` 이다. meta 신호가 없다(이전 값이 없어 바꿈으로 세지 않는다).
  - 2번 응답은 `cf_locale=en` 을 다시 쓸 수 있고(만료 밀기) meta 신호가 없다.
  - 3번 응답의 Set-Cookie 가 `cf_locale=ko` 이고 `Max-Age=31536000`(365일)·`Path=/` 를 담는다. HTML 에 `cf-locale-signal` meta 가 정확히 1개이고 값이 `switch.en.ko` 다(`parseLocaleSignal` → `{ kind: 'switch', from: 'en', to: 'ko' }`).
  - 4번 응답은 meta 신호가 없다.
  - 1~5번 응답 전체에서 switch 신호는 3번 하나뿐이다(합 1).
  - 5번 응답은 `cf_locale` Set-Cookie 가 없고 상태 코드가 기준 값 파일의 `/ja/omikuji` 값과 같다. 5번 뒤 쿠키 통의 `cf_locale` 은 ko 그대로다.
  - 6번 응답은 Accept-Language 가 `en-US` 인데도 307 `/ko` 이고 `cf-lr` hash 가 없다.
  - 양성 대조: 3번 직후 쿠키 통에 `cf_locale` 이 정확히 1개 있다.
  - `/en/guides`·`/ko/guides`·`/ko/omikuji` 가 기준 빌드에서 200 이 아니면 TASK-0a 가 같은 언어의 다른 등록 화면으로 바꾼다(TC-004 와 같은 규칙). `/ja/omikuji` 는 닫힌 언어 확인용이라 바꾸지 않는다.

### TC-local-expressions-004 언어 경로 요청은 다른 언어로 가지 않고 hreflang 이 열린 언어 둘과 x-default 만 담으며 일본어는 닫혀 있다
verifies: AC-local-expressions-004; oracle: integration

- 전제: 주소 열두 곳 `/ko`, `/en`, `/ko/omikuji`, `/ko/guides`, `/en/guides`, `/ko/type`, `/en/type`, `/ko/system/western`, `/en/system/western`, `/ko/saju`, `/en/saju`, `/ko/compatibility`. TASK-0a 가 기준 빌드에서 200 이 아닌 주소를 같은 언어의 다른 등록 화면으로 바꾸고, 바꾼 뒤에도 `/ko` 쪽 여섯·`/en` 쪽 다섯 이상, 합 열 곳 이상을 지킨다. release.json 스모크가 이 TC 를 `/ko` 로 부른다.
- 동작: 주소마다 쿠키 {`cf_locale=ko`, `cf_locale=en`, 없음} × Accept-Language {`ko`, `en`, `ja`} 아홉 조합으로 `localeRouteResponseForTest` 를 부른다(문서 요청). `/ja`·`/ja/omikuji` 는 쿠키 없음·`ja` 헤더로 한 번씩 더 부른다.
- 관측 결과:
  - 108개 이상 응답 가운데 상태가 3xx 이고 Location 경로 첫 마디가 요청 주소와 다른 언어인 것이 0건이다.
  - 200 으로 응답한 화면마다 `<link rel="alternate" hreflang="ko">`·`hreflang="en"`·`hreflang="x-default"` 가 하나씩 있다. x-default 의 href 는 언어 경로가 없는 주소다(뿌리 `/` 화면은 `https://crossfate.app/`).
  - 같은 화면에 `hreflang` 값이 `ja`·`zh-Hant`·`th`·`vi` 인 링크가 0개다(대소문자 무시, `zh-hant` 도 센다).
  - `/ja`·`/ja/omikuji` 의 상태 코드가 기준 값 파일 값과 같다.
  - 양성 대조: 응답한 화면 수가 0 이 아니고, `/ko` 응답 본문에 「교차운세」 가 있다(release.json 스모크 `expect_text` 와 같다).

### TC-local-expressions-009 비콘이 자동 판정 hash 를 동의한 문맥에서 locale_auto_route 정확히 1건으로 보내고 hash 를 지운다
verifies: AC-local-expressions-001; oracle: widget; observes: EVT-local-expressions-01

- 전제: jsdom, 주소 `https://crossfate.app/en#cf-lr=en.ja`, 분석 쿠키 동의 수락, `installGtagProbe`.
- 동작: `<LocaleSignalBeacon open={['ko','en']} />` 를 그리고 한 번 다시 그린다(같은 주소로 리렌더).
- 관측 결과:
  - gtag 가짜에 `event` `locale_auto_route` 가 정확히 1건이고 매개변수가 `{ locale: 'en', browser_lang: 'ja' }` 뿐이다(언어 이름 밖 값 0, `ANALYTICS_EVENT_PARAMS` 와 같다).
  - 그린 뒤 `location.hash` 에 `cf-lr` 이 없고 경로는 `/en` 그대로다.
  - 규칙 표 R01~R14 의 기대 신호 hash 마다 같은 시험을 되풀이하면 행마다 1건이고 매개변수가 표의 locale·browser_lang 과 같다.

### TC-local-expressions-010 비콘이 바꿈 meta 를 locale_switch 정확히 1건으로 보낸다
verifies: AC-local-expressions-003; oracle: widget; observes: EVT-local-expressions-02

- 전제: jsdom, 주소 `https://crossfate.app/ko/omikuji`, `<head>` 에 `<meta name="cf-locale-signal" content="switch.en.ko">`, 동의 수락.
- 동작: 비콘을 그리고 한 번 다시 그린다.
- 관측 결과:
  - `locale_switch` 가 정확히 1건이고 매개변수가 `{ from: 'en', to: 'ko' }` 뿐이다.
  - 그린 뒤 meta 가 문서에서 없어졌다.
  - `locale_auto_route`·`locale_pref_ignored` 는 0건이다.

### TC-local-expressions-011 비콘이 무시 meta 를 locale_pref_ignored 정확히 1건으로 보낸다
verifies: AC-local-expressions-002; oracle: widget; observes: EVT-local-expressions-03

- 전제: jsdom, 주소 `https://crossfate.app/omikuji`, `<meta name="cf-locale-signal" content="ignored.en.ko">`(TC-002 3번 응답이 싣는 값), 동의 수락.
- 동작: 비콘을 그리고 한 번 다시 그린다.
- 관측 결과:
  - `locale_pref_ignored` 가 정확히 1건이고 매개변수가 `{ pref: 'en', served: 'ko' }` 뿐이다.
  - 그린 뒤 meta 가 없어졌다. 다른 두 이벤트는 0건이다.

### TC-local-expressions-012 화면 안 링크 이동이 고른 언어를 쓰고 값이 바뀔 때만 locale_switch 를 한 번 보낸다
verifies: AC-local-expressions-003; oracle: widget; observes: EVT-local-expressions-02

- 전제: jsdom, 동의 수락. `usePathname` 을 시험이 바꿀 수 있게 둔다(Next 라우터 가짜로 router.push 를 흉내 낸다). 처음 주소 `/en`, `document.cookie` 에 `cf_locale=en`.
- 동작: 경로를 `/en` → `/en/guides` → `/ko/omikuji` → `/ko/guides` → `/ja/omikuji` 차례로 바꾼다. 따로 `clientLocaleTransition` 을 같은 차례의 인자로 직접 부른다. 쿠키 없는 갈래 둘도 따로 돈다. (가) 쿠키 없이 `/en` 에서 시작해 `/en/guides` 로 간다(첫 마디 언어가 같다). (나) 쿠키 없이 `/en` 에서 시작해 `/ko/omikuji` 로 간다(첫 마디 언어가 다르다).
- 관측 결과:
  - `/ko/omikuji` 로 바뀐 순간에만 `locale_switch` `{ from: 'en', to: 'ko' }` 가 1건 나가고 전체 합이 1건이다.
  - 그 순간 `document.cookie` 의 `cf_locale` 이 ko 가 되고 쓰인 쿠키 문자열이 `localePrefCookieString('ko', …)` 와 같다(`Max-Age=31536000`).
  - `/ja/omikuji` 로 바뀐 뒤 `cf_locale` 이 ko 그대로이고 이벤트가 없다.
  - `/en` → `/en/guides` 이동은 쿠키를 쓰지 않고 이벤트가 없다(첫 마디 언어가 같다, ADR-0074 2.5).
  - 쿠키 없는 갈래 (가): 이동 뒤에도 `cf_locale` 이 없는 채로 남고 이벤트가 0건이다. `clientLocaleTransition({ prevPath: '/en', nextPath: '/en/guides', cookieValue: null, open: ['ko','en'] })` 이 `{ writeCookie: null, signal: null }` 이다.
  - 쿠키 없는 갈래 (나): 이동 뒤 `cf_locale` 이 ko 로 쓰이고 이벤트가 0건이다(이전 값이 없어 바꿈이 아니다). `clientLocaleTransition({ prevPath: '/en', nextPath: '/ko/omikuji', cookieValue: null, open: ['ko','en'] })` 이 `{ writeCookie: 'ko', signal: null }` 이다.
  - 첫 마운트(처음 주소 `/en`)에서는 쿠키를 쓰지 않고 이벤트가 없다(첫 마운트는 `clientLocaleTransition` 을 부르지 않는다).
  - `clientLocaleTransition` 반환이 같은 차례에서 `signal` 을 `/ko/omikuji` 한 번만 내고 `writeCookie` 를 `/ko/omikuji` 한 번만 낸다(`/ko/guides`·`/ja/omikuji`·`/en/guides` 는 `null`).

### TC-local-expressions-013 미리 받기·RSC·사전 렌더 요청은 고른 언어를 바꾸지 않고 신호를 싣지 않는다
verifies: AC-local-expressions-003; oracle: integration

- 전제: 쿠키 `cf_locale=en`. 요청 머리는 `NEXT_PREFETCH_HEADERS`·`NEXT_RSC_NAV_HEADERS`·`BROWSER_PRERENDER_HEADERS` 셋. 다른 언어 링크가 보이기만 한 화면에서 나는 요청을 흉내 낸 것이다(ADR-0074 N절의 QA 요청).
- 동작: 머리 셋마다 `/ko`·`/ko/omikuji` 를 `localeRouteResponseForTest` 로 부른다(통과 응답의 Set-Cookie·본문을 보려면 이 진입점이어야 한다). 쿠키 없이 Accept-Language `ja-JP` 로 뿌리 `/` 도 머리 셋마다 `entryResponseForTest` 로 부른다.
- 관측 결과:
  - 모든 응답에 `cf_locale` Set-Cookie 가 0개이고 `cf-locale-signal` meta 가 0개다.
  - 뿌리 `/` 요청은 문서 요청과 같은 307 경로(`/en`)로 가되 Location 에 `cf-lr` hash 가 없다.
  - 양성 대조: 같은 `/ko/omikuji` 를 머리 없이(문서 요청) `localeRouteResponseForTest` 로 부르면 `cf_locale=ko` Set-Cookie 가 1개 있고 HTML 에 `switch.en.ko` meta 가 1개 있다.

### TC-local-expressions-014 동의를 거절한 문맥과 신호 없는 화면에서는 이벤트가 0건이고, 동의 미정이면 그 페이지에서 허용할 때 1건만 나간다
verifies: AC-local-expressions-001, AC-local-expressions-002, AC-local-expressions-003; oracle: widget; observes: EVT-local-expressions-01, EVT-local-expressions-02, EVT-local-expressions-03

- 전제: jsdom. 갈래 다섯: (가) 동의 거절 + hash `#cf-lr=en.ja`, (나) 동의 거절 + meta `switch.en.ko`, (다) 동의 미정 + meta `ignored.en.ko`, (라) 동의 수락 + 신호 없음, (마) 동의 미정 + hash `#cf-lr=en.ja`.
- 동작: 갈래마다 비콘을 그린다. (가)·(나)는 그린 뒤 동의를 수락으로 바꾸고 한 번 다시 그린다. (다)·(마)는 같은 페이지에서(다시 적재하지 않고) 동의 배너의 허용을 누른 뒤 한 번 다시 그린다.
- 관측 결과:
  - (가)·(나)에서 gtag 가짜 호출이 처음부터 끝까지 0건이다. 거절 문맥의 신호는 ADR-0024 대로 버려지고 나중에 동의해도 뒤늦게 보내지 않는다.
  - (다)·(마)에서 허용을 누르기 전 gtag 가짜 호출이 0건이고, 누른 뒤 (다)는 `locale_pref_ignored` `{ pref: 'en', served: 'ko' }`, (마)는 `locale_auto_route` `{ locale: 'en', browser_lang: 'ja' }` 가 정확히 1건씩 나간다(ADR-0024 2.4 메모리 줄, ADR-0074 2.5). 다시 그려도 늘지 않는다.
  - (라)에서 이벤트가 0건이다.
  - 다섯 갈래 모두 처음 마운트 뒤 hash·meta 가 남지 않는다.

### 앞 에픽 TC-global-launch-035

TASK-0d 가 고친 새 기대는 `context/TASK-0d.md` 3절 표다. 이 task 는 그 시험을 고치지 않고 green 으로 만든다.

### 지표 이벤트 링크 줄(analytics-spec 원문)

- EVT-local-expressions-01 `instruments: MET-local-expressions-01, MET-local-expressions-03; event-name: locale_auto_route; trigger-path: /; trigger: load; conversion: true; collects: ga4_cookie; ratio-part: MET-local-expressions-01:denominator`
- EVT-local-expressions-02 `instruments: MET-local-expressions-01; event-name: locale_switch; trigger-path: /ko; trigger: flow; conversion: false; collects: ga4_cookie; ratio-part: numerator`
- EVT-local-expressions-03 `instruments: MET-local-expressions-02; event-name: locale_pref_ignored; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie`
- 세 이벤트 모두 ADR-0024 의 `trackEvent` 로만 보낸다. 동의가 granted 일 때만 보내고, 아직 고르지 않았으면 그 페이지의 메모리 줄에 넣었다가 그 페이지에서 허용하면 보내며, 거부하면 버린다.
- S6 스모크는 `/` 를 열면(브라우저가 Accept-Language 를 보낸다) 307 뒤 도착 화면에서 동의 수락(`[data-sdlc-consent=accept]`) 후 `locale_auto_route` 를 센다.
