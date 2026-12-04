<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-03
last-reviewed: 2026-11-03
status: done
epic-key: epic-20261102
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-epic-20261102-016, REQ-epic-20261102-017, REQ-epic-20261102-020, REQ-epic-20261102-021]
tested-by: [TC-epic-20261102-022, TC-epic-20261102-023]
decided-by: [ADR-0024, ADR-0023]
input-docs:
  - .planning/epics/epic-20261102/brief.md
  - .planning/epics/epic-20261102/context/TASK-2.md
  - .planning/epics/epic-20261102/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261102-TASK-2-e261b6bc9d94
---

# TASK-2: 지표 이벤트를 trackEvent·trackEventThen 한 곳에서 동의·허용 매개변수·주소 지우기를 거쳐 보내고 메인이 home_view 와 카드 누름 home_card_click 을 이동 전에 낸다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0024 2.1(측정 ID·불러오기)·2.4(이벤트)와 6절의 `lib/analytics/{events,measurement-id,consent,client}.ts`·`consent-client.ts` 의 읽기 쪽·`TrackOnMount`·`AnalyticsLoader`(원문 사본 `context/TASK-2.md` 2·3절), ADR-0023 2.2 의 `HomeCardLink` 누름 처리.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 분석을 허용한 방문자의 메인 마운트마다 `home_view`(`layout`=`dashboard`)가 한 번, 카드를 누르면 다음 화면으로 옮기기 전에 `home_card_click`(`card`)이 한 번 나간다. 허용하지 않았거나 GA4 가 없거나 실패해도 카드 이동은 바로(또는 300ms 안에) 이어진다. 이벤트에 허용 셋 밖의 매개변수와 결과·궁합 아이디가 실리지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/analytics/events.ts`: `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_PARAM_VALUES`·`sanitizeEventParams`·`sanitizePageUrl`(result·match·group·report·checkout·payment 다음 조각 `_`, 쿼리·해시 제거, 다른 원점은 원점 + `/`)·`pageKind`.
  - `apps/web/lib/analytics/measurement-id.ts`: `^G-[A-Z0-9]{4,}$` 밖이면 null.
  - `apps/web/lib/analytics/consent.ts`: `readAnalyticsConsent`·`consentCookieString`·`gaCookieNames`(순수 함수).
  - `apps/web/lib/analytics/consent-client.ts` 의 읽기 쪽: `getConsent`·`subscribeConsent`·`resetConsentForTest`. 쓰기 쪽(`setConsent`·`withdrawAnalytics`·`clearGaCookies`·`openConsentBanner`)은 TASK-6 이 채운다.
  - `apps/web/lib/analytics/client.ts`: `trackEvent`(granted + gtag 면 보내고, null 이면 페이지 메모리 줄, denied·ID 없음이면 아무것도 안 함, 예외 삼킴), `trackEventThen`(`event_callback`·`event_timeout: 300`·`transport_type: 'beacon'`, 콜백과 300ms 가운데 먼저인 때 `next` 정확히 한 번, 못 보내면 `next` 바로), `openCheckoutWithTracking`, `flushQueuedEvents`, `resetAnalyticsForTest`. 이벤트마다 `page_location`·`page_referrer`·`page_title` 을 지금 주소로 다시 싣는다.
  - `apps/web/components/analytics/TrackOnMount.tsx`(마운트마다 한 번, StrictMode 두 번 실행은 ref 로 막음)와 `AnalyticsLoader.tsx`(granted 가 되는 때 한 번 `dataLayer`·`gtag` 정의, gtag.js async 삽입, `config` 에 `send_page_view: false`·지운 페이지 정보·`allow_google_signals: false`·`allow_ad_personalization_signals: false`, `flushQueuedEvents`. 그 전에는 script·`gtag`·`dataLayer` 를 만들지 않음).
  - `apps/web/components/home/HomeCardLink.tsx`: 수정 키·가운데 단추가 아닌 누름이면 `preventDefault` 뒤 `trackEventThen('home_card_click', { card }, () => window.location.assign(href))`, 그 밖은 기본 동작.
- 명시적 제외 (non-goals): 동의 배너·`ConsentProvider`·쿠키 설정·선택 저장과 거두기(TASK-6), 루트 레이아웃·`next.config` 의 `env`·CSP 고침(TASK-6), 결제 화면 `checkout_view`·`purchase_button_click` 자리(TASK-5), 처리방침(TASK-7), Consent Mode·GTM·Measurement Protocol(ADR-0024 4절 거절안), 테스트 파일.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 측정 ID 가 없는 빌드(로컬·CI·시험)에서 GA4 와 관련된 요청·전역 값이 0 인 것, Cloudflare Web Analytics 비콘, 메인 카드 링크의 `href`(TASK-1).

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`HomeCardLink`·`HomeDashboard`·`homeCardHref` 를 이 task 가 고치고 import 한다)
- 외부 자원·결정: 없음. GA4 서버로 요청을 보내는 시험은 두지 않는다(ADR-0025 7절).

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance/epic-20261102` 에서 TC-epic-20261102-022(ko·en 메인 마운트마다 `home_view` 정확히 1건, 사용자 정의 매개변수 `{ layout: 'dashboard' }`, StrictMode 1건, 다시 마운트 누적 2건)의 테스트가 모두 통과한다.
- [ ] V2 [widget]: 같은 실행에서 TC-epic-20261102-023(카드 셋마다 `home_card_click` 1건과 `card` 값, 이벤트 기록이 `location.assign` 보다 앞, `event_timeout` 300·`transport_type` `'beacon'`, Ctrl 누름은 `location.assign` 0)의 테스트가 모두 통과한다.
- [ ] V3 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다. `rg -n "googletagmanager|gtag\(" apps/web --glob '!**/__tests__/**'` 의 결과가 `apps/web/components/analytics/AnalyticsLoader.tsx` 와 `apps/web/lib/analytics/client.ts` 밖에서 0줄이다(이벤트를 보내는 길이 한 곳이다).
- [ ] V4 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다. TC-epic-20261102-001·002·008~012·029 가 여전히 통과한다.

## N. Notes

- TC-epic-20261102-026(수집 요청 전체에 아이디·생년월일 없음)과 027(GA4 가 막혀도 결제창 열기)은 결제 화면 이벤트 자리와 생년월일 제출이 있어야 서서 TASK-5 의 V 다. 이 task 의 `sanitizePageUrl`·`AnalyticsLoader` 가 그 TC 의 핵심이므로 TASK-5 에서 실패하면 이 task 코드부터 본다.
- `consent-client.ts` 는 이 task 와 TASK-6 이 나눠 채운다. 같은 파일이라 TASK-6 이 이 task 에 의존한다.

### blocked 사유 (2026-11-03)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: TC-023 인수 시험이 테스트 계획과 달리 누르기 전에 기록을 비우지 않아 실패합니다. QA 가 시험을 고쳐야 합니다(draft PR https://github.com/sean5940/crossfate/pull/342). · 세션 36977c16-d8ec-41f0-b219-825c82860f58 · 기록: ultra_run_one (2026-11-03)
