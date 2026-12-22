# TASK-0d 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-0d 가 따르는 원문 사본이다. 2절은 테스트 계획 1~5절 원문이고, 3절은 이 계획이 정한 앞 에픽 시험 고침 표다.

## 1. 출처

| 사본 | 원본 | git_blob |
|---|---|---|
| 2절 | Product `epics/local-expressions/test-plan.md` 1~5절 | a158371f7468fdcb6fb6d5d3e219c1e8218570e9 |
| 4절 | Product `decisions/adr/0074-locale-route-and-expression-packs.md` 6절 시험 도우미 부분 | 5aaf633ec9a67fe9d309262ec1512f9598d9435e |

경로 주의: 원문의 `apps/web/test/acceptance/local-expressions/` 는 이 저장소에서 루트 `test/acceptance/local-expressions/` 다(TASK-0d 2절). 원문의 `content/expressions/...` 는 `apps/web/content/expressions/...` 다. 「TASK-0a 가 만든다」 는 기준 값 파일은 TASK-0a 확인 표의 값으로 이 task 가 쓴다.

## 2. 테스트 계획 1~5절 원문

### 1. 범위와 전략

이 에픽이 바꾸는 것은 서버 언어 판정 규칙(Worker 진입점), 고른 언어 쿠키 `cf_locale`, 측정 신호(이동 주소 hash·HTML meta)와 그것을 GA4 이벤트로 바꾸는 비콘, 영어·일본어 표현 자료다. 이용자가 보는 화면은 없다. 그래서 모든 TC 를 자동 시험으로 두고 사람 서명(device_manual)을 두지 않는다(체크리스트 `design-engineer-14`). 운영 배포 뒤에만 볼 수 있는 TC 도 없다. 판정 기간의 GA4 숫자는 S7 이 보고 이 계획은 이벤트가 정한 조건에서 정한 개수로 나는지만 본다.

수준별 쓰임:

| oracle | 이 에픽에서 뜻 | 도구 |
|---|---|---|
| integration | ADR-0074 6절의 시험 진입점(`entryResponseForTest`·`localeRouteResponseForTest`)이나 공개 함수(`resolveLocaleRoute`·`drawLocalizedSlip`·`expressionPackViolations`·`collectExpressionSources`)를 Node 프로세스에서 불러 응답·반환값·자료 파일을 단언한다. Worker 진입점에서 Next 화면까지 실제 경로를 탄다 | Vitest(node 환경) |
| widget | `LocaleSignalBeacon` 을 jsdom 에 그리고 `location.hash`·`<meta name="cf-locale-signal">`·`document.cookie`·`usePathname` 바뀜을 넣어 `trackEvent` 호출과 쿠키 쓰기를 단언한다 | Vitest + Testing Library(jsdom) |

공통 규칙(모든 TC):

- GA4 는 ADR-0024 의 `installGtagProbe` 로 가짜를 둔다. 운영 GA4·외부 네트워크·운영 D1 에 닿지 않는다.
- 열린 언어와 출시 스위치는 CI 환경 변수로 넣지 않고 시험 진입점 인자(`enabledLocales`·`globalLaunch`)로 넘긴다. 따로 적지 않으면 `enabledLocales: 'ko,en'`, `globalLaunch: true` 다(운영과 같은 값). 「ja 를 연 문맥」 은 `enabledLocales: 'ko,en,ja'` 다.
- 요청 종류를 적지 않은 요청은 문서 요청(`headers` 없음)이다. 미리 받기·RSC 요청은 ADR-0074 6절 상수 `NEXT_PREFETCH_HEADERS`·`NEXT_RSC_NAV_HEADERS`·`BROWSER_PRERENDER_HEADERS` 를 쓴다.
- 「쿠키 없음」 은 `cookie` 인자를 넘기지 않은 것이다. 쿠키 값은 `cf_locale=<값>` 꼴로 넘긴다.
- 「분석 쿠키에 동의한 문맥」 은 기존 동의 저장 값을 수락으로 둔 jsdom 문맥이다. 서버 쪽 TC 는 신호(hash·meta)가 응답에 실리는지만 보고, 이벤트 건수는 비콘 TC(009~012·014)가 본다. 두 쪽을 합쳐 AC 의 「이벤트가 정확히 1건」 을 덮는다.
- 단언 머리마다 양성 대조를 하나 둔다. 비교 대상이 빈 배열·빈 문자열이면 시험이 바로 실패하게 한다(예: 규칙 표 행 수가 아래 표의 행 수와 같은지, 모은 출처 주소가 0개가 아닌지, 한글 정규식이 `오` 에 맞고 `お` 에 맞지 않는지).
- 「바꾸기 전 빌드와 같다」 는 TASK-0a 가 이 에픽 변경 전 main 에서 기록한 기준 값(상태 코드·Location 머리)과 견준다. 기준 값 파일은 `test/acceptance/local-expressions/fixtures/baseline.json` 이고 TASK-0a 가 만든다.

TC 와 AC 의 짝: TC-001~008 이 AC-001~008 에 하나씩 대응한다. TC-009~014 는 같은 AC 의 다른 몫(비콘 이벤트, 화면 안 이동, 미리 받기)을 나눠 맡아 구현 task 하나로 green 이 되게 했다. 서버 판정(Worker) task 와 비콘 task 가 다르기 때문이다.

**규칙 표**(AC-local-expressions-001·002 가 쓴다)

쿠키 없는 뿌리 요청 `/` 의 기대 값이다. 「신호」 는 307 Location 의 hash `#cf-lr=<locale>.<browser_lang>` 이다(ADR-0074 `encodeSignalHash`).

| 행 | Accept-Language | 열린 언어 | 기대 Location 언어 | 기대 browser_lang |
|---|---|---|---|---|
| R01 | `ko-KR` | ko,en | ko | ko |
| R02 | `en-GB` | ko,en | en | en |
| R03 | `ja-JP` | ko,en | en | ja |
| R04 | `zh-TW` | ko,en | en | zh |
| R05 | `zh-Hant` | ko,en | en | zh |
| R06 | `zh-CN` | ko,en | en | zh |
| R07 | `zh-Hans` | ko,en | en | zh |
| R08 | `zh` | ko,en | en | zh |
| R09 | `id` | ko,en | en | id |
| R10 | `ar` | ko,en | en | ar |
| R11 | `fr` | ko,en | en | fr |
| R12 | `fr, ko;q=0.5` | ko,en | ko | fr |
| R13 | `ja-JP` | ko,en,ja | ja | ja |
| R14 | `zh-TW` | ko,en,ja | en | zh |

browser_lang 은 헤더에 처음 적힌 언어의 주 태그를 소문자로 쓴 값이다(ADR-0074 `browserLangOf`, PRD AC-001 「헤더 첫 언어의 주 태그」). 그래서 R04~R08 이 모두 `zh` 다.

### 2. 테스트 케이스

#### TC-local-expressions-001 쿠키 없는 뿌리 요청이 규칙 표 행마다 정한 언어로 307 이동하고 자동 판정 신호를 한 번 싣는다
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

#### TC-local-expressions-002 고른 언어 쿠키가 있으면 브라우저 언어와 상관없이 그 언어로 가고, 닫힌·모르는 값은 없는 것으로 본다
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

#### TC-local-expressions-003 언어 경로 문서 요청이 고른 언어를 쓰고 값이 바뀔 때만 바꿈 신호를 실으며 새 세션에도 남는다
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

#### TC-local-expressions-004 언어 경로 요청은 다른 언어로 가지 않고 hreflang 이 열린 언어 둘과 x-default 만 담으며 일본어는 닫혀 있다
verifies: AC-local-expressions-004; oracle: integration

- 전제: 주소 열두 곳 `/ko`, `/en`, `/ko/omikuji`, `/ko/guides`, `/en/guides`, `/ko/type`, `/en/type`, `/ko/system/western`, `/en/system/western`, `/ko/saju`, `/en/saju`, `/ko/compatibility`. TASK-0a 가 기준 빌드에서 200 이 아닌 주소를 같은 언어의 다른 등록 화면으로 바꾸고, 바꾼 뒤에도 `/ko` 쪽 여섯·`/en` 쪽 다섯 이상, 합 열 곳 이상을 지킨다. release.json 스모크가 이 TC 를 `/ko` 로 부른다.
- 동작: 주소마다 쿠키 {`cf_locale=ko`, `cf_locale=en`, 없음} × Accept-Language {`ko`, `en`, `ja`} 아홉 조합으로 `localeRouteResponseForTest` 를 부른다(문서 요청). `/ja`·`/ja/omikuji` 는 쿠키 없음·`ja` 헤더로 한 번씩 더 부른다.
- 관측 결과:
  - 108개 이상 응답 가운데 상태가 3xx 이고 Location 경로 첫 마디가 요청 주소와 다른 언어인 것이 0건이다.
  - 200 으로 응답한 화면마다 `<link rel="alternate" hreflang="ko">`·`hreflang="en"`·`hreflang="x-default"` 가 하나씩 있다. x-default 의 href 는 언어 경로가 없는 주소다(뿌리 `/` 화면은 `https://crossfate.app/`).
  - 같은 화면에 `hreflang` 값이 `ja`·`zh-Hant`·`th`·`vi` 인 링크가 0개다(대소문자 무시, `zh-hant` 도 센다).
  - `/ja`·`/ja/omikuji` 의 상태 코드가 기준 값 파일 값과 같다.
  - 양성 대조: 응답한 화면 수가 0 이 아니고, `/ko` 응답 본문에 「교차운세」 가 있다(release.json 스모크 `expect_text` 와 같다).

#### TC-local-expressions-005 영어·일본어 뽑기 자료가 한국어 키를 모두 덮고 일본어 등급 말이 표와 같으며 한글과 금지 표현이 0개다
verifies: AC-local-expressions-005; oracle: integration

- 전제: `OMIKUJI_EXPRESSIONS_EN`·`OMIKUJI_EXPRESSIONS_JA`(ADR-0074 `omikujiExpressions('en'|'ja')`)와 한국어 기준 `OMIKUJI_SLIP_POOL_KO`·`OMIKUJI_SLIP_GRADES`·`OMIKUJI_FORTUNE_ITEM_LABELS`. 이 시험은 자기 검사기를 따로 두고 `expressionPackViolations` 의 결과도 함께 본다.
- 동작: 두 언어 자료를 한국어 기준과 견준다.
- 관측 결과:
  - 등급 키 열 개(`OMIKUJI_SLIP_GRADES` 길이 10) 모두에 `grades[g].name.value` 와 `grades[g].description` 이 빈 문자열이 아니다. 영어 description 은 마침표 등 문장 끝 하나 이상인 한 문장 이상이다.
  - 한국어 자료의 항목 키 전부에 `items[i].name.value` 가 있다. 두 언어 자료에 한국어에 없는 등급·항목 키가 없다.
  - 등급 × 항목 칸 전부에 `lines[g][i]` 가 있고 칸마다 빈 문자열이 아닌 줄이 3줄 이상이다.
  - 등급마다 `poems[g]` 가 3편 이상이고 편마다 `lines` 가 정확히 3줄이다.
  - 일본어 등급 이름이 아래 표의 일본어 칸과 열 개 모두 같다(PRD N절 등급 표).

    | 등급 키 | 일본어 |
    |---|---|
    | daikichi | 大吉 |
    | kichi | 吉 |
    | chukichi | 中吉 |
    | shokichi | 小吉 |
    | hankichi | 半吉 |
    | suekichi | 末吉 |
    | sueshokichi | 末小吉 |
    | shokyo | 小凶 |
    | kyo | 凶 |
    | daikyo | 大凶 |

  - 두 언어 자료의 모든 문자열 값(출처 주소 포함)에서 한글(ADR-0074 `HANGUL_PATTERN` 과 같은 `[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7A3]`) 글자가 0개다. 양성 대조로 같은 정규식이 `오`·`ㄱ` 에 맞고 `お`·`吉`·`a` 에 맞지 않는다.
  - 3절 「흉·건강 문구 기준표」 의 금지 표현이 대상 칸에서 0개다.
  - `expressionPackViolations('en')`·`expressionPackViolations('ja')` 가 둘 다 빈 배열이다. `EXPRESSION_FORBIDDEN_TERMS_EN`·`EXPRESSION_FORBIDDEN_TERMS_JA` 가 3절 표의 낱말을 모두 담는다(표가 바뀌면 상수가 따라 바뀌었는지 본다).

#### TC-local-expressions-006 같은 뽑기 요청은 언어가 달라도 같은 등급과 막대 번호를 내고 표현 자료에 확률 칸이 없다
verifies: AC-local-expressions-006; oracle: integration

- 전제: 요청 키 `req-0000`~`req-0999` 1,000개. 확률표 `OMIKUJI_SLIP_GRADE_WEIGHTS`.
- 동작: 요청 키마다 ko·en·ja 세 언어로 `drawLocalizedSlip({ requestKey, locale, random: createSeededRandom(seedOfRequestKey(requestKey)) })` 를 한 번씩 부른다. 부를 때마다 난수기를 새로 만든다.
- 관측 결과:
  - 요청 키마다 세 결과의 `outcome` 등급 키와 막대 번호가 모두 같다(불일치 0건).
  - 세 언어 결과 3,000개를 모은 등급 빈도로 확률표 기대값에 대한 카이제곱 적합도 통계를 구하면 자유도 9, 유의수준 0.0001 의 기각값 33.72 이하다. 기대값이 5 미만인 등급이 있으면 그 수를 시험 출력에 남긴다.
  - 표현 자료 파일(`content/expressions/omikuji.en.ts`·`omikuji.ja.ts`·`features.en.ts`·`features.ja.ts`)의 객체 키와 원문에 `weight`·`prob`·`probability`·`odds`·`order`·`rank`·`stick` 이름의 칸이 0개다. 양성 대조로 같은 검사기가 `{ grades: { daikichi: { weight: 1 } } }` 에서 1건을 찾는다.
  - 양성 대조: 1,000 키에서 나온 서로 다른 등급 수가 2 이상이다(난수기가 실제로 돈다).

#### TC-local-expressions-007 다섯 기능마다 두 언어 이름과 소개가 있고 소개에 한국이 밝혀지며 남의 풍습 이름이 0개다
verifies: AC-local-expressions-007; oracle: integration

- 전제: `FEATURE_EXPRESSIONS_EN`·`FEATURE_EXPRESSIONS_JA`, 기능 키 `FEATURE_EXPRESSION_KEYS`(`tojeong`·`ddi_samjae`·`manseryeok`·`iljin`·`taekil`).
- 동작: 두 언어 자료를 기능 키마다 검사한다.
- 관측 결과:
  - 키가 정확히 다섯이고 두 언어 모두 키마다 `name.value` 와 `intro` 가 있다.
  - 영어 intro 길이가 40~300자, 일본어 intro 길이가 20~150자다(길이는 코드 포인트 수, 앞뒤 공백을 뺀다).
  - 영어 intro 마다 `Korea` 가, 일본어 intro 마다 `韓国` 이 들어 있다(`Korean` 처럼 `Korea` 로 시작하는 낱말도 든다).
  - `tojeong` 의 영어 이름에 `Tojeong`, 일본어 이름에 `土亭秘訣` 이 들어 있다.
  - 다섯 기능의 두 언어 이름에 `厄年`·`六曜`·`大安`·`yakudoshi`·`rokuyo`(대소문자 무시)가 0개다. 소개 글에서 「비슷한 풍습」 으로 견주는 것은 막지 않는다(PRD N절).
  - 두 언어 값에 한글 글자가 0개다(TC-005 와 같은 정규식).

#### TC-local-expressions-008 이름 항목마다 출처 주소가 있고 모은 주소가 이 계획의 확인 기록과 같으며 다음 증분 언어 파일이 없다
verifies: AC-local-expressions-008; oracle: integration

- 전제: `collectExpressionSources()` 와 2절 끝 「출처 확인 기록」 표. 시험은 표의 주소 열을 상수로 옮겨 둔다.
- 동작: 두 언어 자료의 뽑기 이름(`name`)·등급 이름(`grades[g].name`)·항목 이름(`items[i].name`)·기능 이름(`features[k].name`)을 모두 모아 `sources` 를 본다.
- 관측 결과:
  - 모은 항목 수가 1(뽑기 이름) + 10(등급) + 항목 키 수 + 5(기능)에 언어 수 2 를 곱한 값과 같다.
  - 항목마다 `sources` 가 하나 이상이고 모두 `https://` 로 시작한다.
  - `collectExpressionSources()` 가 낸 주소의 집합이 확인 기록 표 주소의 집합과 같다(빠짐 0, 남음 0). 양성 대조로 집합이 비어 있지 않다.
  - `EXPRESSION_LOCALES` 가 `['en', 'ja']` 이고 `content/expressions/` 디렉토리에 이름이 `zh-hant`·`zh_hant`·`zhHant`·`th`·`vi` 언어 꼬리를 단 파일(`*.zh-hant.ts`·`*.th.ts`·`*.vi.ts` 등)이 0개다.

#### TC-local-expressions-009 비콘이 자동 판정 hash 를 동의한 문맥에서 locale_auto_route 정확히 1건으로 보내고 hash 를 지운다
verifies: AC-local-expressions-001; oracle: widget; observes: EVT-local-expressions-01

- 전제: jsdom, 주소 `https://crossfate.app/en#cf-lr=en.ja`, 분석 쿠키 동의 수락, `installGtagProbe`.
- 동작: `<LocaleSignalBeacon open={['ko','en']} />` 를 그리고 한 번 다시 그린다(같은 주소로 리렌더).
- 관측 결과:
  - gtag 가짜에 `event` `locale_auto_route` 가 정확히 1건이고 매개변수가 `{ locale: 'en', browser_lang: 'ja' }` 뿐이다(언어 이름 밖 값 0, `ANALYTICS_EVENT_PARAMS` 와 같다).
  - 그린 뒤 `location.hash` 에 `cf-lr` 이 없고 경로는 `/en` 그대로다.
  - 규칙 표 R01~R14 의 기대 신호 hash 마다 같은 시험을 되풀이하면 행마다 1건이고 매개변수가 표의 locale·browser_lang 과 같다.

#### TC-local-expressions-010 비콘이 바꿈 meta 를 locale_switch 정확히 1건으로 보낸다
verifies: AC-local-expressions-003; oracle: widget; observes: EVT-local-expressions-02

- 전제: jsdom, 주소 `https://crossfate.app/ko/omikuji`, `<head>` 에 `<meta name="cf-locale-signal" content="switch.en.ko">`, 동의 수락.
- 동작: 비콘을 그리고 한 번 다시 그린다.
- 관측 결과:
  - `locale_switch` 가 정확히 1건이고 매개변수가 `{ from: 'en', to: 'ko' }` 뿐이다.
  - 그린 뒤 meta 가 문서에서 없어졌다.
  - `locale_auto_route`·`locale_pref_ignored` 는 0건이다.

#### TC-local-expressions-011 비콘이 무시 meta 를 locale_pref_ignored 정확히 1건으로 보낸다
verifies: AC-local-expressions-002; oracle: widget; observes: EVT-local-expressions-03

- 전제: jsdom, 주소 `https://crossfate.app/omikuji`, `<meta name="cf-locale-signal" content="ignored.en.ko">`(TC-002 3번 응답이 싣는 값), 동의 수락.
- 동작: 비콘을 그리고 한 번 다시 그린다.
- 관측 결과:
  - `locale_pref_ignored` 가 정확히 1건이고 매개변수가 `{ pref: 'en', served: 'ko' }` 뿐이다.
  - 그린 뒤 meta 가 없어졌다. 다른 두 이벤트는 0건이다.

#### TC-local-expressions-012 화면 안 링크 이동이 고른 언어를 쓰고 값이 바뀔 때만 locale_switch 를 한 번 보낸다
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

#### TC-local-expressions-013 미리 받기·RSC·사전 렌더 요청은 고른 언어를 바꾸지 않고 신호를 싣지 않는다
verifies: AC-local-expressions-003; oracle: integration

- 전제: 쿠키 `cf_locale=en`. 요청 머리는 `NEXT_PREFETCH_HEADERS`·`NEXT_RSC_NAV_HEADERS`·`BROWSER_PRERENDER_HEADERS` 셋. 다른 언어 링크가 보이기만 한 화면에서 나는 요청을 흉내 낸 것이다(ADR-0074 N절의 QA 요청).
- 동작: 머리 셋마다 `/ko`·`/ko/omikuji` 를 `localeRouteResponseForTest` 로 부른다(통과 응답의 Set-Cookie·본문을 보려면 이 진입점이어야 한다). 쿠키 없이 Accept-Language `ja-JP` 로 뿌리 `/` 도 머리 셋마다 `entryResponseForTest` 로 부른다.
- 관측 결과:
  - 모든 응답에 `cf_locale` Set-Cookie 가 0개이고 `cf-locale-signal` meta 가 0개다.
  - 뿌리 `/` 요청은 문서 요청과 같은 307 경로(`/en`)로 가되 Location 에 `cf-lr` hash 가 없다.
  - 양성 대조: 같은 `/ko/omikuji` 를 머리 없이(문서 요청) `localeRouteResponseForTest` 로 부르면 `cf_locale=ko` Set-Cookie 가 1개 있고 HTML 에 `switch.en.ko` meta 가 1개 있다.

#### TC-local-expressions-014 동의를 거절한 문맥과 신호 없는 화면에서는 이벤트가 0건이고, 동의 미정이면 그 페이지에서 허용할 때 1건만 나간다
verifies: AC-local-expressions-001, AC-local-expressions-002, AC-local-expressions-003; oracle: widget; observes: EVT-local-expressions-01, EVT-local-expressions-02, EVT-local-expressions-03

- 전제: jsdom. 갈래 다섯: (가) 동의 거절 + hash `#cf-lr=en.ja`, (나) 동의 거절 + meta `switch.en.ko`, (다) 동의 미정 + meta `ignored.en.ko`, (라) 동의 수락 + 신호 없음, (마) 동의 미정 + hash `#cf-lr=en.ja`.
- 동작: 갈래마다 비콘을 그린다. (가)·(나)는 그린 뒤 동의를 수락으로 바꾸고 한 번 다시 그린다. (다)·(마)는 같은 페이지에서(다시 적재하지 않고) 동의 배너의 허용을 누른 뒤 한 번 다시 그린다.
- 관측 결과:
  - (가)·(나)에서 gtag 가짜 호출이 처음부터 끝까지 0건이다. 거절 문맥의 신호는 ADR-0024 대로 버려지고 나중에 동의해도 뒤늦게 보내지 않는다.
  - (다)·(마)에서 허용을 누르기 전 gtag 가짜 호출이 0건이고, 누른 뒤 (다)는 `locale_pref_ignored` `{ pref: 'en', served: 'ko' }`, (마)는 `locale_auto_route` `{ locale: 'en', browser_lang: 'ja' }` 가 정확히 1건씩 나간다(ADR-0024 2.4 메모리 줄, ADR-0074 2.5). 다시 그려도 늘지 않는다.
  - (라)에서 이벤트가 0건이다.
  - 다섯 갈래 모두 처음 마운트 뒤 hash·meta 가 남지 않는다.

**출처 확인 기록**(AC-local-expressions-008 이 쓴다)

TC-008 이 견주는 주소 목록이다. 자료의 이름 항목에 남는 출처 주소의 집합이 이 표의 주소 집합과 같아야 한다. 확인한 날은 S0 조사 기록(venture-brief 4절)의 날짜다. 이 QA 세션은 주소를 다시 열어 보지 않았다(N절). 구현 task 가 자료를 쓰다가 출처를 바꾸거나 더해야 하면 이 표를 고치는 CR 로 돈다.

| 주소 | 열어 본 날 | 뒷받침하는 말 |
|---|---|---|
| https://en.wikipedia.org/wiki/O-mikuji | 2026-12-22 | 영어 뽑기 이름 omikuji, 영어 등급 말(great blessing·blessing·middle blessing·small blessing·half blessing·future blessing·future small blessing·small misfortune·misfortune·great misfortune), 영어 항목 이름(Wishes·Awaited person·Lost articles·Travel·Business·Studies·Love·Health·Disputes·Moving) |
| https://kyoto.travel/en/travel-inspiration/omikuji-fortune/ | 2026-12-22 | 영어 뽑기 이름 omikuji, 영어 등급 말, 영어 항목 이름 |
| https://www.asoview.com/note/8185/ | 2026-12-22 | 일본어 뽑기 이름 おみくじ, 일본어 등급 말(大吉·吉·中吉·小吉·末吉·凶), 일본어 항목 이름(願望·待人·失物·旅行·商売·学問·恋愛·病気·争事·転居) |
| https://allabout.co.jp/gm/gc/220579/2/ | 2026-12-22 | 일본어 등급 말(半吉·末小吉·小凶·大凶 포함 열 가지), 일본어 항목 이름 |
| https://sajuplus.com/jp/home | 2026-12-22 | 일본어 기능 이름 土亭秘訣·万年暦 |
| https://sajuplus.com/en/tojeong-secret | 2026-12-22 | 영어 기능 이름 Tojeong Bigyeol |
| https://www.koreatimes.co.kr/lifestyle/others/20130131/222-samjae-three-ill-fated-years | 2026-12-22 | 영어·일본어 기능 이름 Samjae·三災(띠별 신년 운세와 삼재) |
| https://www.data.go.kr/dataset/15012679/openapi.do | 2026-12-22 | 영어·일본어 기능 이름 Manseryeok·Iljin·万年暦·日辰(간지 달력과 일진) |
| https://www.gunghap.com/taekil/taekil_ilban.php3 | 2026-12-22 | 영어·일본어 기능 이름 Taekil·択日(좋은 날 고르기) |

### 3. 비기능 검증

이 PRD 에는 NFR 이 없다. 아래는 TC-005 가 쓰는 흉·건강 문구 기준표다(PRD N절 「epic-20261220 의 기준표를 두 언어 판으로 S3 가 적는다」). epic-20261220 UX-epic-20261220-02 N절의 한국어 표를 영어·일본어로 옮겼다. `ADR-0074` 의 `EXPRESSION_FORBIDDEN_TERMS_EN`·`EXPRESSION_FORBIDDEN_TERMS_JA` 는 이 표의 상수 사본이다.

**흉·건강 문구 기준표**

대상 칸: 흉 표는 등급 `shokyo`·`kyo`·`daikyo` 의 모든 항목 문구(`lines`)와 시가(`poems`)와 등급 설명(`description`)이다. 건강 표는 모든 등급의 건강 항목(일본어 이름 病気, 영어 Health 인 항목 키) 문구다. 항목 이름 그 자체(`病気`·`Health`)는 대상이 아니다.

| 표 | 영어 금지 표현(낱말 경계, 대소문자 무시) | 일본어 금지 표현(부분 문자열) |
|---|---|---|
| 흉 | curse, disaster, catastrophe, doom, death, die, dies, accident, danger, dangerous, ruin, evil spirit, ward off, right now, buy, purchase, pay, payment, 숫자 뒤나 앞의 `$` | 不吉, 災い, 災難, 呪い, 死, 事故, 危険, 破滅, 厄払い, 今すぐ, 購入, 決済, 숫자 뒤의 円 |
| 건강 | diagnos(접두), disease, illness, medicine, medication, pill, drug, treatment, therapy, doctor, hospital, cure, symptom | 薬, 治療, 診察, 受診, 病院, 症状, 診断, 病(문구 안) |

- 흉 문구는 겁주지 않고 할 일(쉬기·정리하기·기다리기)로 끝낸다. 건강 문구는 일상 습관(잠·걷기·물 마시기)만 말한다. 이 두 문장은 검토가 보고 시험은 위 표의 낱말만 본다.
- 양성 대조: 검사기가 영어 `"Beware of disaster."` 와 일본어 `"今すぐ厄払いを"` 에서 각각 1건 이상을 찾고, `"Take a short walk and rest."`·`"よく休みましょう"` 에서 0건을 찾는다. `die` 가 `diet` 에 맞지 않는다(낱말 경계).

### 4. 실행 환경

- 테스트 루트: `apps/web/test/acceptance/local-expressions/`(Product `pipeline.yaml` `trace.test_roots` 의 `test/` 안). 파일 이름은 `locale-route-*.test.ts`·`locale-beacon-*.test.tsx`·`expressions-*.test.ts` 다.
- Node 와 pnpm 판은 Source 저장소 고정 판을 따른다(`corepack pnpm`). Vitest·Testing Library 판도 Source `package.json` 고정 판 그대로다.
- Vitest 환경: integration TC(001~008·013)는 `node`, widget TC(009~012·014)는 `jsdom` 이다. 파일 머리 `// @vitest-environment` 주석으로 정한다.
- 시간대 `Asia/Seoul`. 시간 의존 단언은 없다.
- 운영 GA4·운영 D1·외부 네트워크에 닿지 않는다. 출처 주소는 열지 않고 문자열로만 견준다.
- 돌리는 명령: CIC-0002 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`. CIC-0001(필수 체크)은 `**/acceptance/**` 를 빼고 돈다.
- golden TC 와 Playwright TC 는 없다.

### 5. 회귀 보존

- ADR-0022(global-launch) 언어 이동 시험 가운데 이 에픽이 기대 값을 바꾸는 것은 셋이다. 쿠키 없는 `ko-KR` 뿌리 요청(이제 307 `/ko`), 언어 경로가 있는 하위 주소의 다른 언어 이동(이제 0건), Accept-Language 없는 뿌리 요청(그대로 기준 값). 바뀌는 시험은 이 에픽의 구현 task 가 같은 커밋에서 기대 값을 고치고 커밋 본문에 AC 를 적는다. 그 밖의 global-launch 시험(출시 스위치 끔, 국가 머리 `cfCountry`, 닫힌 언어 404)은 그대로 서야 한다.
- epic-20261220 뽑기 시험(등급 확률표, 하루 3번, 기록 칸)은 그대로 서야 한다. 이 에픽은 한국어 자료·확률표·`drawSlipOutcome` 을 바꾸지 않는다.
- 기존 GA4 이벤트 표(`ANALYTICS_EVENT_PARAMS`)의 다른 이벤트 매개변수는 그대로다. 동의 배너 시험(ADR-0024)도 그대로 서야 한다.

## 3. 앞 에픽 시험 고침 표(TC-global-launch-035)

파일: `integration_test/acceptance/global-launch/entry-routing.test.ts`(QA 소유). 테스트 계획 5절은 「구현 task 가 같은 커밋에서 고친다」 고 적었다. 엔지니어 PR 은 QA 소유 시험을 고칠 수 없어 이 task 가 진입 웨이브에서 먼저 고친다(sdlc-plan 처리 절차 4). 고친 TC 는 TASK-1 이 green 으로 만든다.

| 지금 단언 | 새 단언 | 근거 |
|---|---|---|
| `/` + `ko-KR,ko;q=0.9,en;q=0.8` 은 `"pass"` | 307, Location 경로 `/ko`(조각 `#cf-lr=ko.ko` 가 붙어도 된다) | ADR-0074 2.2 2번(고른 언어가 ko 여도 `/ko` 로 보낸다) |
| `/` + `en-US;q=0.5,ko;q=0.9` 은 `"pass"` | 307, Location 경로 `/ko` | ADR-0074 2.1(q 차례) |
| 이동 응답 `vary` 가 정확히 `"Accept-Language"` | `vary` 를 쉼표로 나눈 값에 `Accept-Language` 와 `Cookie` 가 둘 다 있다 | ADR-0074 2.2 끝 문단(`Vary` 에 `Cookie` 를 더한다), 6절 worker.ts 주석 |
| `ENTRY_REDIRECT_HEADERS` 상수가 지금 값과 같다 | 그대로 둔다 | ADR-0074 2.2(상수를 그대로 단다) |
| 뿌리 밖 주소의 en 이동(`/saju` + `en-US` → `/en/saju` 등)과 쿼리 보존 | 그대로 둔다. 뿌리에 쿼리를 단 단언이 있으면 경로·쿼리가 같고 조각만 더해질 수 있다(`/?ref=x` + `en-US` → `/en?ref=x#cf-lr=en.en`) | ADR-0074 2.2 「쿼리는 이동 주소에 그대로 붙인다」, 2.4 |

- 같은 파일의 다른 TC(TC-global-launch-036 `/ko`·`/en` 통과, 041 빈·없는 Accept-Language 통과)는 고치지 않는다. 새 규칙에서도 그대로다(ADR-0074 2.2 3번, 2.3).
- 고친 줄마다 주석으로 `AC-local-expressions-001`(Vary 줄은 ADR-0074 2.2)을 남긴다.

## 4. 시험 도우미 원문(ADR-0074 6절에서)

```text
apps/web/components/global-launch/__tests__/locale-screens.tsx   // 기존 시험 진입점. 선택 칸만 는다
  export function entryResponseForTest(input: { url: string; acceptLanguage?: string | null; cfCountry?: string | null; globalLaunch?: boolean;
    cookie?: string | null; enabledLocales?: string; ignorePref?: boolean; headers?: Record<string, string> }): Promise<Response | 'pass'>   // headers 없으면 문서 요청. 'pass' 대신 Set-Cookie·meta 를 보려면 아래
  export function localeRouteResponseForTest(input: { url: string; acceptLanguage?: string | null; cookie?: string | null;
    enabledLocales?: string; globalLaunch?: boolean; ignorePref?: boolean; headers?: Record<string, string> }): Promise<Response>   // 진입점 전체를 지나 Next 페이지까지 그린 응답. headers 로 RSC·미리 받기 요청을 흉내 낸다
  export const NEXT_PREFETCH_HEADERS: Readonly<Record<string, string>>   // { RSC: '1', 'Next-Router-Prefetch': '1', 'Sec-Fetch-Dest': 'empty' }
  export const NEXT_RSC_NAV_HEADERS: Readonly<Record<string, string>>    // { RSC: '1', 'Next-Router-State-Tree': '…', 'Sec-Fetch-Dest': 'empty' }
  export const BROWSER_PRERENDER_HEADERS: Readonly<Record<string, string>>   // { 'Sec-Fetch-Dest': 'document', 'Sec-Purpose': 'prefetch;prerender' }

apps/web/test/support/request-key-seed.ts   // 시험 도우미 (이 저장소에서는 apps/web/test-support/request-key-seed.ts)
  export function seedOfRequestKey(requestKey: string): number   // FNV-1a 32비트. createSeededRandom 의 시드
```

- `createSeededRandom(seed): RandomSource` 는 `apps/web/test-support/seeded-random.ts` 에 이미 있다.
- GA4 가짜 `installGtagProbe` 는 `apps/web/lib/analytics/__tests__/gtag-probe.ts` 다.
- 나머지 이름(`resolveLocaleRoute`·`openLocales`·`parseLocaleSignal`·`LocaleSignalBeacon`·`clientLocaleTransition`·`localePrefCookieString`·`drawLocalizedSlip`·표현 자료 상수·검사 도우미)의 시그니처는 `context/TASK-0a.md` 1절이다.
