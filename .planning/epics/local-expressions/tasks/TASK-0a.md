<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: done
epic-key: local-expressions
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0074]
input-docs:
  - .planning/epics/local-expressions/brief.md
  - .planning/epics/local-expressions/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-local-expressions-TASK-0a-7e971a708d4a
---

# TASK-0a: 언어 고르기 규칙·비콘·표현 자료 인터페이스 스텁과 확인 기록

## 1. 목적

ADR-0074 6절의 공개 시그니처를 스텁으로 먼저 머지한다. QA 는 이 스텁만 보고 인수 시험을 쓴다(TASK-0d). ADR N절이 TASK-0a 에 넘긴 확인 항목 여덟도 Source 에서 확인해 기록한다. 기준 빌드의 응답 값(헤더 없는 `/`, `/ja`, `/ja/omikuji`)도 함께 기록한다.

- 연결되는 brief 능력 (Capability): REQ-local-expressions-001~005 의 입구(언어 판정 함수, 고른 언어 쿠키, 측정 신호, 비콘, 표현 자료 타입)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: QA 가 ADR-0074 6절 이름으로 인수 시험을 컴파일할 수 있다. 시험은 스텁을 상대로 assertion 으로 실패한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 파일 `apps/web/i18n/locale-route.ts`(ADR 6절 locale-route 묶음 전부)
  - 새 파일 `apps/web/lib/geo/locale-signal-meta.ts`(`injectLocaleSignalMeta`). `apps/web/worker.ts` 는 tsconfig 밖이라 시험이 닿지 않는다. 그래서 함수를 여기 두고 worker.ts 는 TASK-1 이 불러 쓴다(`context/TASK-0a.md` 3절).
  - 새 파일 `apps/web/components/analytics/LocaleSignalBeacon.tsx`(`'use client'`, `LocaleSignalBeacon`·`clientLocaleTransition`·`signalToEvent`·`ClientLocaleTransition`)
  - `apps/web/lib/analytics/events.ts`: 세 이벤트를 `AnalyticsEventParamMap`·`ANALYTICS_EVENT_PARAMS` 에 더한다. 값 표(`ANALYTICS_EVENT_PARAM_VALUES`)의 언어 칸 다섯은 `OPERATOR_LOCALES` 로 둔다. `browser_lang` 은 `PAGE_URL_PARAMS` 와 같은 꼴의 정규식 거르기 자리만 만든다.
  - 새 파일 `apps/web/content/expressions/types.ts`·`omikuji.en.ts`·`omikuji.ja.ts`·`features.en.ts`·`features.ja.ts`·`index.ts`·`check.ts`
  - 새 파일 `apps/web/server/omikuji/localized-draw.ts`(ADR 의 `apps/web/src/omikuji/` 는 Source 에 없다. 실제 뽑기 모듈 자리가 `apps/web/server/omikuji/` 다)
  - 새 파일 `apps/web/test-support/request-key-seed.ts`(`seedOfRequestKey`, FNV-1a 32비트. ADR 의 `apps/web/test/support/` 는 없다. 시험 도우미 자리는 `apps/web/test-support/` 다)
  - `apps/web/components/global-launch/__tests__/locale-screens.tsx`: `entryResponseForTest` 입력에 선택 칸 넷(`cookie`·`enabledLocales`·`ignorePref`·`headers`)을 더하고 지금 동작은 그대로 둔다. `localeRouteResponseForTest` 스텁과 헤더 상수 셋(`NEXT_PREFETCH_HEADERS`·`NEXT_RSC_NAV_HEADERS`·`BROWSER_PRERENDER_HEADERS`)을 더한다.
  - 새 시험 `apps/web/test-support/__tests__/adr-0074-exports.test.ts`
  - 구현 문서 `.planning/epics/local-expressions/impl/TASK-0a.md`
- 스텁 규칙: 기본값은 `context/TASK-0a.md` 4절 표를 따른다. ADR 이 값을 정한 상수는 처음부터 그 값이다. 함수는 타입 기본값이나 「아무것도 하지 않음」 을 돌려준다. 스텁이 시험을 green 으로 만들면 안 된다. 특히 `localeRouteResponseForTest` 는 빈 본문의 200 `text/html` 응답을 돌려준다. `drawLocalizedSlip` 은 난수기를 부르지 않고 고정 결과를 돌려준다.
- 확인 기록: `impl/TASK-0a.md` 에 확인 표를 둔다. ADR-0074 N절 확인 1~8, 기준 응답 셋, 테스트 계획 TC-003·004 주소의 기준 상태 코드를 한 줄씩 적는다. 출발점은 `context/TASK-0a.md` 3절 표다. 다르면 다른 값과 근거 파일·행을 적는다. 기준 응답 값은 TASK-0d 가 `test/acceptance/local-expressions/fixtures/baseline.json` 으로 옮긴다.
- 명시적 제외 (non-goals):
  - 판정·쿠키·신호·비콘의 몸통(TASK-1). 표현 자료의 글(TASK-2).
  - `apps/web/worker.ts`·`apps/web/lib/geo/entry-gate.ts` 의 동작 변경(TASK-1).
  - 인수 시험과 고정 파일(`test/acceptance/`·`integration_test/acceptance/`, TASK-0d. QA 소유다).
  - 루트 레이아웃에 비콘을 그리는 일(TASK-1).
  - CI workflow·`ultra.config.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정):
  - `entryResponseForTest` 를 지금 인자로 부르는 global-launch 인수 시험 전부. 새 칸을 주지 않으면 응답이 지금과 글자까지 같아야 한다.
  - `ENTRY_REDIRECT_HEADERS` 상수 값(TC-global-launch-035 가 상수를 그대로 견준다).
  - `ANALYTICS_EVENT_PARAMS` 의 기존 이벤트 칸. 이벤트 이름 목록을 글자로 견주는 기존 시험이 있으면 이 task 가 세 이름을 더하고 확인 표 7번 줄에 적는다.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: ADR-0074 6절(사본 `context/TASK-0a.md` 1절)과 N절 확인 목록(2절).

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 green 이다. 게이트의 테스트 명령은 CIC-0001 과 같은 `corepack pnpm test --exclude '**/acceptance/**'` 라 인수 시험을 CI 필수 체크에서 뺀다(plan-infra-07). 층: static·unit.
- [ ] V2: `apps/web/test-support/__tests__/adr-0074-exports.test.ts` 가 ADR-0074 6절의 이름이 모두 정의돼 있는지 본다. 대상은 `context/TASK-0a.md` 1절 코드 블록의 export 전부다. 상수 값도 단언한다.
  - `OPERATOR_LOCALES` 가 `['ko','en','ja','zh-hant','th','vi']` 다.
  - `LOCALE_PREF_COOKIE === 'cf_locale'`, `LOCALE_PREF_MAX_AGE_S === 31536000` 이다.
  - `LOCALE_SIGNAL_HASH_KEY === 'cf-lr'`, `LOCALE_SIGNAL_META_NAME === 'cf-locale-signal'` 이다.
  - `EXPRESSION_LOCALES` 가 `['en','ja']` 이고 `FEATURE_EXPRESSION_KEYS` 가 `['tojeong','ddi_samjae','manseryeok','iljin','taekil']` 다.
  - `FOREIGN_CUSTOM_FEATURE_NAME_TERMS` 가 ADR 6절 다섯 낱말이다.
  - `HANGUL_PATTERN` 이 `오` 에 맞고 `お` 에 맞지 않는다.
  - `OMIKUJI_EXPRESSION_FILES` 의 경로가 모두 실제 파일로 있다.
  - `seedOfRequestKey('')` 가 FNV-1a 32비트 초기값 2166136261 이다.
  - `ANALYTICS_EVENT_PARAMS` 의 세 이벤트 칸이 ADR 6절과 같다.
  - 층: unit.
- [ ] V3: 스텁이 시험을 거짓 green 으로 만들지 않는다. 같은 시험 파일에 세 단언을 둔다.
  - `localeRouteResponseForTest({ url: '/ko' })` 의 본문에 `hreflang` 이 0개다.
  - `collectExpressionSources()` 가 빈 배열이다.
  - `clientLocaleTransition({ prevPath: '/en', nextPath: '/ko', cookieValue: 'en', open: ['ko','en'] })` 이 `{ writeCookie: null, signal: null }` 이다.
  - TASK-1·2 가 몸통을 채우면 이 셋은 TASK-1·2 가 지운다(TASK-1·2 2절).
  - 층: unit.
- [ ] V4: `entryResponseForTest` 를 새 칸 없이 부른 응답이 지금과 같다. `git diff epic/local-expressions...HEAD -- apps/web/lib/geo/entry-gate.ts apps/web/i18n/entry-locale.ts apps/web/worker.ts` 가 0줄이다. 기존 global-launch 시험은 V1 게이트 안에서 기대값 그대로 통과한다. 층: static.
- [ ] V5: `.planning/epics/local-expressions/impl/TASK-0a.md` 의 확인 표가 ADR-0074 N절 확인 1~8 과 기준 응답 셋, 테스트 계획 TC-003·004 주소 열넷의 기준 상태 코드를 모두 한 줄씩 담는다. 줄마다 근거 파일 경로나 확인한 명령이 있다. 층: static.
- [ ] V6: `git diff --name-only epic/local-expressions...HEAD` 가 2절 「영향 모듈·디렉토리」 의 경로만 보인다. `test/acceptance/`·`integration_test/acceptance/`·`.github/` 경로가 0줄이다. 층: static.

## N. Notes

- 기본 갈래: ADR 6절 경로가 Source 와 다르면 `context/TASK-0a.md` 3절 표의 실제 자리를 쓰고 이름은 그대로 둔다. 확인 표에 적는다(ADR-0074 6절 첫 문단 「TASK-0a 가 지금 경로로 맞춘다」).
- 기본 갈래: 이미 같은 구실의 언어 쿠키가 있으면 `LOCALE_PREF_COOKIE` 를 그 이름으로 둔다(ADR-0074 2.3 끝 불릿). 이 계획을 짤 때 `NEXT_LOCALE`·`cf_locale` 를 찾아 0건이었다. 그래서 `cf_locale` 로 두는 것이 기본이다.
- 기본 갈래: 기능 키가 형제 에픽 코드에 다른 이름으로 있으면 그 키로 `FEATURE_EXPRESSION_KEYS` 를 둔다(ADR-0074 2.7). 이 계획을 짤 때 `tojeong` 등 키는 코드에 0건이었다.
- 기본 갈래: 뽑기 항목 키는 지금 `OMIKUJI_FORTUNE_ITEMS` 여덟이다. epic-20261220-i2 의 다툼·이사 키가 머지돼 있으면 그 키도 타입에 그대로 따라온다(`OmikujiFortuneItem` 을 다시 쓴다). 확인 표 5번 줄에 적는다.
- 기준 응답 기록은 이 task 브랜치에서 바꾸기 전 코드로 잰다. 잰 명령(예: `entryResponseForTest` 를 부른 작은 시험이나 `resultAppServer()` 에 대한 fetch)을 확인 표에 적는다. 고정 파일 자체는 QA 소유 경로라 쓰지 않는다.
- 기본 갈래: 루트 레이아웃이 `[locale]` 이 바뀔 때 다시 마운트되는지 확인 표 8번 줄에 적는다. TASK-1 비콘 구현이 이 값을 읽는다.
- stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/references/infra/cloudflare-workers.md
