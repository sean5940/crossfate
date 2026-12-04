<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-03
last-reviewed: 2026-11-03
status: done
epic-key: epic-20261102
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0023, ADR-0024]
input-docs:
  - .planning/epics/epic-20261102/brief.md
  - .planning/epics/epic-20261102/context/TASK-0a.md
  - .planning/epics/epic-20261102/context/TASK-2.md
  - .planning/epics/epic-20261102/context/TASK-1.md
  - .planning/epics/epic-20261102/context/TASK-0b.md
  - .planning/epics/epic-20261102/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261102-TASK-0a-d28074b5a056
---

# TASK-0a: ADR-0023·0024 6절의 새 심볼과 시험 진입점을 타입 기본값 스텁으로 두고 ADR N절이 TASK-0a 에 맡긴 Source 대응을 적는다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 ADR-0023 6절(원문 사본 `context/TASK-0a.md` 3절)과 ADR-0024 6절(원문 사본 `context/TASK-2.md` 3절)의 공개 API 시그니처 전부. 이 에픽 진입 웨이브의 인터페이스 스텁이다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: QA(TASK-0d·0b)가 테스트 계획의 자동 TC 36개를 구현 없이 컴파일·실행해 assertion 으로 실패시킬 수 있다(모듈이 없어 import 로 깨지지 않는다). 구현 task 1~7 이 심볼 이름·인자·반환 꼴을 바꾸지 않고 몸체만 채운다. ADR N절과 테스트 계획 N절 2·3 이 TASK-0a 에 맡긴 Source 사실이 한 표에 모인다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 모듈(스텁): `apps/web/server/home/{reading-count-source,reading-count}.ts`, `apps/web/components/home/{messages,home-cards,home-page-element}.ts`, `apps/web/components/home/{HomeDashboard,HomeCardLink}.tsx`, `apps/web/lib/start-intent.ts`, `apps/web/components/start-intent/` 아래 ADR-0023 6절 파일 전부, `apps/web/components/open-step/CheckoutNoticeFold.tsx`, `apps/web/lib/analytics/{events,consent,consent-server,consent-client,measurement-id,settings,client}.ts`, `apps/web/components/analytics/` 아래 ADR-0024 6절 파일 전부, `apps/web/components/legal/{PrivacyGa4Section.tsx,privacy-page-element.ts}`.
  - 기존 모듈에 시그니처만 더함: `apps/web/components/open-step/checkout-messages.ts`(`CheckoutFoldMessages`·`CHECKOUT_FOLD_MESSAGES_KO`·`getCheckoutFoldMessages`·`splitWithdrawalNotice`·`CHECKOUT_RESTRICTION_SENTENCE_KO`·`CHECKOUT_FOLDED_SENTENCES_KO`), `CheckoutOpenStepBlockProps` 의 `foldMessages`·`refundPolicyHref`(받기만 하고 마크업은 이 에픽 전 그대로. ADR-0012 의 `payButtonAddon`·`afterPayButton`·`paySlot` 은 그대로 둔다). 새 필수 prop 때문에 기존 호출부가 값을 넘기는 줄만 더한다.
  - 스텁 값 규칙: 함수는 타입 기본값(`null`·`''`·`0`·`false`·빈 배열·`{ personal: 0, match: 0 }`·`{ persisted: false }`)을 돌려주고 컴포넌트는 Key 없는 빈 요소나 `null` 을 그린다. `HomeCardLink` 스텁은 `href` 만 단 `a` 다. `trackEventThen`·`openCheckoutWithTracking` 스텁은 아무것도 부르지 않는다. 값이 시그니처에 숫자·이름으로 정해진 상수(`READING_COUNT_MIN`·`READING_COUNT_TIMEOUT_MS`·`READING_COUNT_TTL_MS`·`READING_COUNT_RETRY_AFTER_MS`·`HOME_READING_COUNT_ENV`·`START_INTENT_PARAM`·`ANALYTICS_CONSENT_COOKIE`·`ANALYTICS_CONSENT_MAX_AGE_S`·`ANALYTICS_CONSENT_EVENT`·`CONSENT_ACCEPT_SELECTOR`·`GA4_MEASUREMENT_ENV`·`GA4_DATA_RETENTION_MONTHS`·`ANALYTICS_HANDOFF_TIMEOUT_MS`)는 ADR 값을 둔다. 목록·문구 상수(`HOME_CARDS`·`HOME_MESSAGES_*`·`START_INTENT_MESSAGES`·`CHECKOUT_FOLD_MESSAGES_KO`·`CHECKOUT_RESTRICTION_SENTENCE_KO`·`CHECKOUT_FOLDED_SENTENCES_KO`·`CONSENT_MESSAGES_*`·`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_PARAM_VALUES`·`PRIVACY_GA4_EFFECTIVE_DATE`)는 빈 배열·빈 문자열·빈 객체로 둔다. 구현 task 가 채운다.
  - 시험 진입점(`homePageElement`·`birthPageElement`·`submitBirthForm`·`resultPageWithStartElement`·`privacyPageElement`)과 시험 도움 `installGtagProbe`(`apps/web/lib/analytics/__tests__/gtag-probe.ts`)는 스텁이 아니라 시그니처대로 동작하는 도움 모듈로 둔다. 페이지 진입점은 지금 운영 route 가 렌더하는 페이지 컴포넌트를 그대로 i18n 제공자와 함께 감싼다(`refundPolicyPageElement` 와 같은 규칙). `submitBirthForm` 은 지금 제출 처리기를 시험 저장소로 부르고 처리기가 보낸 결과 주소를 낸다(`start` 를 이어 붙이는 일은 TASK-3 몫이라 지금은 붙지 않는다). `installGtagProbe` 는 ADR-0024 6절 주석대로 동의 쿠키·`window.gtag` 대역·`callbackDelayMs`·`blockCookieWrites` 를 놓는다.
  - Source 대응 기록: `context/TASK-0a.md` 4·5절, `context/TASK-2.md` 4절, 테스트 계획 N절 2·3(`context/TASK-0d.md` N절)의 행마다 epic root 에서 확인한 값과 검색 명령·출력을 PR 본문 대응표와 구현 문서에 적는다. ADR 가정과 다른 행은 권고 처리와 함께 적는다.
- 명시적 제외 (non-goals): 어떤 렌더·응답·저장 동작도 바꾸지 않는다. `apps/web/app/**` 의 페이지·레이아웃(새 prop 을 넘기는 줄 밖), `next.config.ts`, `app/globals.css`, `apps/web/i18n/**`·`apps/web/messages/**` 의 사전 값, `.github/**`, 테스트 파일(`*.test.*`)·`test/acceptance/**`·`integration_test/acceptance/**`, `package.json` 의존성, Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 vitest 단위 테스트 전부, epic root 의 인수 테스트(open-to-unlock·global-launch·fortune-calendar·seo-geo-aeo) 전부, `corepack pnpm build`. 결제 화면 마크업은 이 task 뒤에도 이 에픽 전과 글자까지 같아야 한다(TC-epic-20261102-018·019·020 이 `baseline: green` 이다).

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 심볼 이름·인자·반환 꼴을 그대로 둘 수 없는 Source 사정이 나오면 그 심볼을 적고 이 task 를 blocked 로 두어 S3 ADR 로 돌린다. 디렉터리만 다른 것은 실제 배치로 옮기고 대응표에 적는다(ADR-0023 6절 머리).

## 4. 검증 기준

- [ ] V1 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령, `GA4_MEASUREMENT_ID`·`HOME_READING_COUNT` 를 환경에 두지 않는다). 머지 전후 vitest 요약 줄의 통과 수가 줄지 않았다(PR 본문에 적는다).
- [ ] V2 [static]: ADR-0023·0024 6절의 export 이름마다 `rg -n "export (type|interface|const|function|async function) <이름>\b" apps/web` 가 한 줄 이상을 낸 표가 PR 본문에 있고 빠진 이름이 0개다. 2절 「스텁 값 규칙」 의 숫자·이름 상수 열셋의 값이 ADR 6절과 같다.
- [ ] V3 [integration·widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 의 base(epic root)와 이 PR 에서 돌린 결과 표가 PR 본문에 있고 base 에서 통과하던 테스트가 이 PR 에서 하나도 실패하지 않는다(테스트 계획 5절 회귀 보존).
- [ ] V4 [static]: PR 본문 대응표에 다음 행마다 확인한 값과 검색 명령·출력이 있다: 개인 결과 표·궁합 표 이름과 섞임, 두 저장소 구현의 결과·궁합 저장 메서드(테스트 계획 N절 3), 메인 페이지가 정적인지(지금 `connection()`), 생년월일 입력 페이지와 제출 처리기 경로·꼴(서버 액션인지, 오류 때 되돌리는 주소), 결과 페이지의 그룹 만들기 자리·궁합 초대 만들기 자리를 그리는 조건과 컴포넌트·Key(궁합 초대 만들기 버튼 Key = `MATCH_INVITE_BUTTON`), 그룹 기능 운영 단계 표지 상태, 공유 단추·OG·대표 주소가 결과 주소를 만드는 방법, 결제 진행·실패 표시 자리(`payButtonAddon`·`afterPayButton`), 환불 정책·처리방침 slug 상수 이름, 루트 레이아웃 경로·바닥글·`main` 자리, CSP 유무, 처리방침 route·본문 파일·절 번호 꼴·시행일 줄 자리, legal 페이지가 정적인지, 결제 화면 컴포넌트와 결제창을 여는 코드 자리(별도 주소인지), `checkoutFlowScreenElement` 가 운영과 같은 `CheckoutPayFlow` 를 그리는지, 사이트 원점 상수.
- [ ] V5 [static]: `git diff --name-only origin/epic/epic-20261102...HEAD` 가 `apps/web/**`(2절 제외 목록 밖)과 이 task 의 구현 문서 `.planning/epics/epic-20261102/impl/TASK-0a.md` 밖의 경로를 내지 않는다. `git diff origin/epic/epic-20261102...HEAD -- apps/web/components/open-step/CheckoutOpenStepBlock.tsx` 가 props 타입 줄 밖의 JSX 를 바꾸지 않는다.

## N. Notes

- 스텁 기본값은 TASK-0b 의 TC 가 assertion 으로 실패하게 하는 값이다. 예: `HOME_CARDS.ko` 가 빈 배열이면 TC-epic-20261102-001 첫 단언에서, `getHomeReadingCount` 가 늘 null 이면 TC-epic-20261102-008 에서, `CHECKOUT_RESTRICTION_SENTENCE_KO` 가 빈 문자열이면 TC-epic-20261102-017 에서 실패한다. 테스트 계획 1절 「문구」 의 머리 단언(화면 명세 값 = ADR 상수)도 빈 문자열에서 실패한다.
- `baseline: green` TC 는 018·019·020 셋뿐이다. 그 셋은 결제 화면 마크업과 결제 흐름이 이 에픽 전과 같아야 green 이므로 `CheckoutOpenStepBlock` 의 JSX 를 이 task 에서 바꾸지 않는다. 나머지 TC 를 스텁이 실수로 맞히면 TASK-0b red-first 가 막히므로 숫자·이름 상수 말고는 기대값을 넣지 않는다.
- ADR N절의 "TASK-0a 가 이 절에 적는다" 는 Product ADR 에 쓰라는 뜻이지만 S4b 는 Product 를 쓰지 못한다. 대응표는 PR 본문과 구현 문서에 남기고 ADR N절로 옮기는 일은 PO·사람 몫이다(INDEX N절 상류 확인 요청 1).
- S4a 세션이 로컬에서 본 Source 값은 `context/TASK-0a.md` 5절이다. 원격 epic root 에서 다시 확인한다.
