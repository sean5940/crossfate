<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: done
epic-key: local-expressions
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-local-expressions-001, REQ-local-expressions-002, REQ-local-expressions-003]
tested-by: [TC-local-expressions-001, TC-local-expressions-002, TC-local-expressions-003, TC-local-expressions-004, TC-local-expressions-009, TC-local-expressions-010, TC-local-expressions-011, TC-local-expressions-012, TC-local-expressions-013, TC-local-expressions-014, TC-global-launch-035]
decided-by: [ADR-0074]
input-docs:
  - .planning/epics/local-expressions/brief.md
  - .planning/epics/local-expressions/context/TASK-1.md
  - .planning/epics/local-expressions/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-local-expressions-TASK-1-77f33166aa7b
---

# TASK-1: 뿌리 요청 언어 판정, 고른 언어 쿠키, 측정 신호와 비콘

## 1. 목적

ADR-0074 2.1~2.6·2.8 을 구현한다. Worker 진입 판정이 뿌리 요청을 열린 언어로 307 보낸다. 언어 경로 문서 요청이 고른 언어 쿠키를 쓴다. 측정 신호(이동 주소 조각, HTML meta)를 싣는다. 화면의 비콘이 신호와 화면 안 이동을 GA4 이벤트 셋으로 보낸다.

- 연결되는 brief 능력 (Capability): REQ-local-expressions-001(자동 판정), 002(고른 언어), 003(언어 경로 고정과 hreflang)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 처음 온 방문자가 브라우저 언어에 맞는 열린 언어 화면으로 간다. 한 번 연 언어 경로가 다음 방문에도 지켜진다. 운영자는 `locale_auto_route`·`locale_switch`·`locale_pref_ignored` 를 GA4 에서 센다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/i18n/locale-route.ts`: 스텁 몸통(2.1 짝짓기, `classifyRequest`, `resolveLocaleRoute`, 쿠키 문자열, 신호 부호화·해석).
  - `apps/web/lib/geo/entry-gate.ts`: `decideEntry` 의 진입 판정 자리에서 `classifyRequest`·`resolveLocaleRoute` 를 부른다. `EntryDecision` 의 forward 갈래에 선택 칸 `setCookie`·`signal` 을 더한다(필수 칸은 더하지 않는다, ADR-0074 2.8).
  - `apps/web/lib/geo/locale-signal-meta.ts`: `injectLocaleSignalMeta`.
  - `apps/web/worker.ts`: forward 응답에 `setCookie` 를 달고 `injectLocaleSignalMeta` 를 건다. 307 응답 `Vary` 는 `Accept-Language, Cookie` 다.
  - `apps/web/components/analytics/LocaleSignalBeacon.tsx`: 첫 마운트의 조각·meta 읽기, `usePathname` 변화의 `clientLocaleTransition`, `signalToEvent`, `trackEvent` 호출.
  - `apps/web/app/[locale]/layout.tsx`: `ConsentProvider` 안에 `<LocaleSignalBeacon open={openLocales(env)} />` 한 줄. ADR 의 「AnalyticsProvider」 가 이 저장소의 `ConsentProvider` 다.
  - `apps/web/lib/analytics/events.ts`: `browser_lang` 의 값 거르기(`/^([a-z]{2,3}|und)$/`).
  - `apps/web/components/global-launch/__tests__/locale-screens.tsx`: `entryResponseForTest` 새 칸의 배선과 `localeRouteResponseForTest` 몸통(`context/TASK-1.md` 4절).
  - 엔지니어 소유 단위 시험: ADR 6절의 비인수 시험 다섯(`apps/web/i18n/__tests__/locale-route.test.ts`, `apps/web/components/analytics/__tests__/locale-signal-beacon.test.ts`), `apps/web/lib/__tests__/entryGate.test.ts` 기대값 고침(20행 `vary`, 32행 rsc·prefetch 뿌리 요청), `apps/web/test-support/__tests__/adr-0074-exports.test.ts` 의 스텁 확인 단언 가운데 `localeRouteResponseForTest`·`clientLocaleTransition` 줄 지우기.
  - 구현 문서 `.planning/epics/local-expressions/impl/TASK-1.md`.
- 명시적 제외 (non-goals):
  - 표현 자료와 `localized-draw.ts`(TASK-2).
  - `alternatesMetadata` 변경(ADR-0074 2.6 은 바꾸지 않는다). `ENABLED_LOCALES` 운영 값 변경.
  - 뽑기·기능 화면의 표현 자료 배선(화면 에픽 몫, ADR-0074 2.7).
  - 인수 시험 파일(QA 소유). `ENTRY_REDIRECT_HEADERS` 상수 값 변경.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정):
  - 막는 나라 판정과 `withAccessCountryHeader` 차례(ADR-0014).
  - 뿌리 밖 로케일 없는 주소의 ADR-0022 동작(쿠키 없으면 ko 이동 없음, en 이면 `/en{path}{query}`).
  - `GLOBAL_LAUNCH` 꺼짐일 때의 응답.
  - Accept-Language 와 쿠키가 모두 없는 `/` 의 응답(검색 로봇 갈래).
  - 서버 액션 POST(`next-action`)와 GET·HEAD 밖 요청은 지금처럼 forward 다.
  - `noindexOffProduction`·`fetchWithLanding` 경로.
  - 기존 GA4 이벤트와 동의 배너.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지)
- 외부 자원·결정: ADR-0074 2.1~2.6·2.8·6절(사본 `context/TASK-1.md` 1~2절). TASK-0a 확인 표(`impl/TASK-0a.md`)의 4번(HTML 이 Worker 를 지나는가)·8번(루트 레이아웃 다시 마운트).

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 green 이다. 고친 `entryGate.test.ts` 와 ADR 6절 비인수 시험 다섯이 그 안에서 통과한다. 층: static·unit·widget.
- [ ] V2: 언어 판정 인수 시험이 green 이다. `corepack pnpm test test/acceptance/local-expressions/locale-route-auto.test.ts test/acceptance/local-expressions/locale-route-pref.test.ts test/acceptance/local-expressions/locale-route-path.test.ts test/acceptance/local-expressions/locale-route-prefetch.test.ts` 에서 TC-local-expressions-001·002·003·004·013 이 모두 통과한다. 층: integration.
- [ ] V3: 비콘 인수 시험이 green 이다. `corepack pnpm test test/acceptance/local-expressions/locale-beacon-signals.test.tsx test/acceptance/local-expressions/locale-beacon-client-nav.test.tsx test/acceptance/local-expressions/locale-beacon-consent.test.tsx` 에서 TC-local-expressions-009·010·011·012·014 가 모두 통과한다. 층: widget.
- [ ] V4: 앞 에픽 회귀. `corepack pnpm test integration_test/acceptance/global-launch` 가 모두 green 이다. TASK-0d 가 고친 TC-global-launch-035 와 고치지 않은 036·041 이 함께 통과한다. 층: integration.
- [ ] V5: 단위 시험이 요청 가르기를 고정한다. `apps/web/i18n/__tests__/locale-route.test.ts` 의 `classifyRequest` 시험이 `NEXT_PREFETCH_HEADERS`·`NEXT_RSC_NAV_HEADERS`·`BROWSER_PRERENDER_HEADERS` 셋을 모두 `document` 가 아닌 값으로 단언한다. 같은 파일이 `resolveLocaleRoute` 의 rsc·prefetch 요청에서 `setCookie`·`signal` 이 null 임을 단언한다(ADR-0074 3절 리스크 표 다섯째 줄). 층: unit.
- [ ] V6: 운영 빌드와 S6 사전 검사. `corepack pnpm --filter @crossfate/web release:build` 가 성공한다. 그 뒤 두 검사가 각각 0건이다(웹 venture 통합 흐름 확인). 층: static.
  - `~/.ai-config/rust-bin/aic-seo-static apps/web/.open-next --base-url https://crossfate.app`
  - `~/.ai-config/rust-bin/aic-ui-lint apps/web`
- [ ] V7: 변경 범위. `git diff --name-only epic/local-expressions...HEAD` 가 2절 「영향 모듈·디렉토리」 의 경로만 보인다. `apps/web/content/expressions/`·`apps/web/server/omikuji/`·`test/acceptance/`·`integration_test/acceptance/`·`.github/` 경로가 0줄이다. 층: static.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/references/infra/cloudflare-workers.md, ~/.ai-config/references/ui-quality.md
- 기본 갈래: `localeRouteResponseForTest` 는 `decideEntry` 를 프로세스 안에서 부른다. respond 면 그 응답을 돌려준다. forward 면 `resultAppServer()` 의 같은 경로를 `redirect: 'manual'` 로 받는다. 받은 응답에 `setCookie` 를 달고 `injectLocaleSignalMeta` 를 건다. `worker.ts` 는 `.open-next/worker.js` 를 import 해 시험이 부를 수 없어서다(ADR-0074 6절 「진입점 전체를 지나 Next 페이지까지 그린 응답」 을 이 꼴로 읽는다). 판정 요약에 적는다.
- 기본 갈래: `injectLocaleSignalMeta` 는 `HTMLRewriter` 가 있으면 그것을 쓰고, 없으면(Node 시험) 본문 문자열의 `</head>` 앞에 같은 meta 한 줄을 넣는다. 결과 HTML 은 두 길이 같아야 한다(ADR-0074 2.5 둘째 불릿).
- 기본 갈래: TASK-0a 확인 표 8번이 「`[locale]` 이 바뀌면 루트 레이아웃이 다시 마운트된다」 이면, 비콘은 앞 경로를 모듈 수준 변수에 둔다. 다시 마운트된 첫 렌더도 그 값과 견준다. 문서 이동으로 새로 적재된 페이지는 모듈 변수가 비어 있어 첫 마운트로 센다. 그래서 한 이동이 두 갈래에서 두 번 세지지 않는다(ADR-0074 2.5 「어느 구조든 한 이동은 한 갈래로만 센다」).
- 기본 갈래: rsc·prefetch 뿌리 요청은 문서 요청과 같은 곳으로 307 하되 조각을 붙이지 않는다(ADR-0074 2.2 끝에서 둘째 문단). 그래서 `entryGate.test.ts` 32행 기대는 forward 에서 「조각 없는 307」 로 바뀐다.
- 기본 갈래: TASK-0a 확인 표 4번이 「일부 HTML 이 Worker 를 지나지 않는다」 이면, 그 경로를 진입점 앞으로 돌리는 설정을 이 task 에서 한다. 바꾼 경로를 판정 요약에 적는다(ADR-0074 3절 리스크 표 넷째 줄).
- 기본 갈래: `openLocales(env)` 의 env 는 레이아웃이 지금 `enabledLocales` 를 읽는 길과 같은 길로 읽는다.
- 기본 갈래: x-default 는 ADR-0074 2.6 (가) 대로 화면마다 접두어 없는 주소다. 상류 답이 (나)로 오면 CR 로 돈다(INDEX N절).
- 남은 위험: TC-004 는 개발 서버 HTML 의 hreflang 을 본다. 운영 빌드 HTML 과 다를 수 있다. V6 의 `aic-seo-static` 이 운영 빌드 쪽을 본다.
