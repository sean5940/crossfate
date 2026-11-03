<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-03
last-reviewed: 2026-11-03
status: draft
epic-key: epic-20261102
task-id: TASK-0a
input-docs:
  - .planning/epics/epic-20261102/brief.md
  - .planning/epics/epic-20261102/tasks/TASK-0a.md
  - .planning/epics/epic-20261102/context/TASK-0a.md
  - .planning/epics/epic-20261102/context/TASK-2.md
  - .planning/epics/epic-20261102/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0023·0024 6절의 새 심볼과 시험 진입점을 타입 기본값 스텁으로 두고 Source 대응을 적는다

## 판정 요약

- 만드는 것: ADR-0023·0024 6절의 새 파일 32개를 몸체 없는 스텁으로 만들고 기존 파일 5개에 시그니처를 더한다. 함수는 타입 기본값을 돌려주고 컴포넌트는 빈 요소나 null 을 그린다. ADR 값을 갖는 것은 숫자·이름 상수 열셋뿐이다. 시험 진입점 다섯과 `installGtagProbe` 는 실제로 동작하는 도움 모듈이다. Source 대응표(N절)는 PR 본문에 옮긴다.
- 지금 판정할 것: 아래 미결 표 1~5. 1·2·3 은 task 2절 비목표나 ADR 6절 문장과 다르게 가야 해서 원문 위치를 적었다.
- 남은 위험: 스텁이 `baseline: green` TC 018·019·020 을 깨는지는 batch 3 의 JSX 무변경과 V3 비교로만 본다. 그룹 기능 운영 단계 표지 값은 저장소로 확인할 수 없다(N절 행 6). batch 가 6개이고 파일이 5개를 넘는 batch 가 있다(3절). 게이트 배정 검사 스크립트는 task V 줄이 `V1 [static]:` 꼴이라 V 항목을 읽지 못해 `GATE_MAPPING=skipped` 를 냈다. V1~V5 가 4절에 모두 있고 게이트 값이 다섯 값 안인지는 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 1. `CheckoutOpenStepBlockProps` 의 새 필수 prop 둘(`foldMessages`·`refundPolicyHref`)이 단위 테스트 `open-step/__tests__/checkout-block-slots.test.tsx` 16행의 타입 검사를 깬다(`Partial<Props>` 를 펼쳐 넘긴다). task 2절은 `*.test.*` 를 건드리지 말라 하고 V1 은 `typecheck` 통과를 요구한다 | 워커가 정함(PR 에서 확인) | 워커 결정(2026-11-03): ADR 시그니처(필수)를 지키고 그 helper 한 줄에 두 prop 을 넘기는 테스트 수정 1건을 한다. 단언은 고치지 않는다. task V5 의 경로 범위 밖 파일 1개가 diff 에 들어가는 것을 PR 「먼저 볼 곳」에 적는다 |
| 2. ADR-0023 6절 `page.tsx` 의 `export const dynamic = 'force-dynamic'` 이름 하나가 V2 표에 든다. 메인은 이미 `await connection()`(page.tsx 48행)이라 더해도 동작이 같으나 `apps/web/app/**` 는 task 2절 비목표다 | 워커가 정함(PR 에서 확인) | 워커 결정(2026-11-03): V2 「빠진 이름 0개」를 지키려고 batch 2 에 이 한 줄을 더한다. 페이지가 이미 요청마다 그려지므로 렌더 동작은 바뀌지 않는다. 빌드 출력의 라우트 표시(동적)가 같은지 V1 build 로 본다 |
| 3. 궁합 초대 만들기 자리는 버튼이 아니라 Key 없는 `Link`(`result/[id]/page.tsx` 418~423행 글 `matchCta`)다. `MATCH_INVITE_BUTTON` 으로 부를 기존 Key 가 없다. ADR-0023 2.3 은 「기존 자리의 마크업·Key 는 바꾸지 않는다」고 한다 | S3 ADR-0023 N절 또는 PO | (a) 그 링크에 새 Key 를 다는 일을 TASK-3 범위에 넣는다. (b) TC 005~007 이 `a[href$="/invite/<id>"]` 로 찾는다. 둘 중 하나를 정한다. 이 task 는 어느 쪽도 하지 않는다 |
| 4. `CheckoutOpenStepBlock` 의 `children`(구매자 정보 칸·해외 청구 안내)이 `consent_label` 과 `pay_button` 사이에 그려진다(`CheckoutOpenStepBlock.tsx` 81행). ADR 6절은 「셋 사이에 다른 요소가 없다」고 적었다. 구매자 칸은 `live` 일 때만 생긴다 | S3 ADR-0023 2.4 | TASK-4 가 시작 전에 정한다. `children` 을 제한 사실 문장 위로 옮길지 사이 금지를 `live` 아닌 판에만 적용할지가 갈림길이다 |
| 5. `BirthFixtureInput` 꼴이 정의된 「ADR-0019 6절」이 입력에 없고 Source 에도 같은 이름이 없다 | PO 또는 TASK-0b | 기본안: `birth-flow.ts` 에 `{ birthDate: string; birthTime?: string; birthPlace?: string; gender?: string; nickname?: string }` 로 정의해 내보낸다. TASK-0b 가 다른 꼴을 쓰면 이 한 곳만 고친다 |

## 1. 가정·전제

- A1. 새 화면을 띄우는 task 가 아니다(스텁과 시험 진입점). 컨테이너 대안 검토 대상이 아니다.
- A2. 스텁은 TASK-0b 의 TC 가 assertion 으로 실패하게 하는 값만 갖는다. ADR 값을 갖는 열셋은 task 2절이 적은 `READING_COUNT_*` 넷·`HOME_READING_COUNT_ENV`·`START_INTENT_PARAM`·`ANALYTICS_CONSENT_*` 셋·`CONSENT_ACCEPT_SELECTOR`·`GA4_MEASUREMENT_ENV`·`GA4_DATA_RETENTION_MONTHS`·`ANALYTICS_HANDOFF_TIMEOUT_MS` 다.
- A3. 인자를 안 쓰는 스텁은 `void props;` 로 인자를 읽어 둔다(`sale-screens.tsx` 의 `void input.store;` 관례). 컴포넌트 스텁은 `<></>` 를 돌려주고 반환 타입이 `null` 인 `StartIntentField`·`StartSlotFocus`·`AnalyticsLoader`·`TrackOnMount` 만 `null` 이다. 새 파일 머리에 `/** */` 설명을 단다(conventions 3절). 레코드 타입인 `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_PARAM_VALUES` 는 `{} as <타입>` 으로 비운다.
- A4. 경로는 ADR 6절 그대로다. 새 디렉터리 다섯은 모두 비어 있다(Glob 0건). 파일 안 이름만 다르다. 메인 기본 export 는 `Home`(ADR 의 `Page` 아님)이고 생년월일 입력 기본 export 는 `BirthPage` 다. 호출에 영향이 없어 바꾸지 않는다. `AppLocale` 은 `@/i18n/config` 에서 오고 `D1Database` 는 `@/lib/db/d1` 에서 `import type` 한다.
- A5. 시험 진입점은 `refundPolicyPageElement`(`refund-policy-page.tsx` 41~43행)와 같은 규칙이다. 운영 페이지 기본 export 를 `await` 한 뒤 `withI18nProvider`(27행)로 감싸고 루트 레이아웃은 감싸지 않는다(TASK-0d N절 2). 부르는 시험이 `next/headers`·`next/navigation`·`next/server`·`@/app/actions`·`server-only` 를 `vi.mock` 으로 대체해야 한다.
- A6. `submitBirthForm` 은 `submitReading`(`lib/birth-submit.ts` 54행)을 부른다. 서버 액션 `createReading`(`app/actions.ts` 41~48행)은 그 결과로 `redirect(submitted.path)` 만 하고 결과 주소는 `submitReading` 63행이 만든다. TASK-3 이 바꿀 줄이 이 줄이다. `createReading` 을 직접 부르면 `NEXT_REDIRECT` 에서 주소를 꺼내야 하고 `@/app/actions` 를 대체하는 시험에서 깨진다. 저장소는 부르는 시험이 정한다(`@/lib/db` 대체로 `sqliteD1()` 위 `d1Store` 또는 `process.chdir` 한 임시 폴더). 지금은 `start` 를 붙이는 코드가 없어 `location` 에도 안 붙는다.
- A7. `installGtagProbe` 기본값은 ADR 6절 주석에 없어 이 문서가 정했다. `consent` 생략은 쿠키 없음이고 `measurementId` 생략은 `"G-TEST0000"`(`null` 은 환경 값 삭제)이다. `callbackDelayMs` 생략은 0(`null` 은 콜백을 안 부름)이고 `blockCookieWrites` 생략은 거짓이다.
- A8. graphify 는 worktree 에 `graphify-out/graph.json` 이 없어 쓰지 못했다. 호출부는 qmd 와 Grep 으로 세었다.

## 2. 영향 파일

신규 파일의 부모 디렉터리는 모두 없음을 Glob 으로 확인했고 기존 파일은 Read 로 열었다. 심볼 열이 V2 의 export 이름 목록이다.

| 파일 | 변경 종류 | 사유(심볼 · 스텁 값) | 출처 |
|---|---|---|---|
| `apps/web/server/home/reading-count-source.ts` | 신규 | `import "server-only"`. `ReadingCounts`·`ReadingCountSource`(interface) · `getReadingCountSource`·`createD1ReadingCountSource`·`createFileReadingCountSource` 는 셋 다 `{ countReadings: async () => ({ personal: 0, match: 0 }) }` | read |
| `apps/web/server/home/reading-count.ts` | 신규 | `import "server-only"`. `READING_COUNT_MIN`=100 · `READING_COUNT_TIMEOUT_MS`=500 · `READING_COUNT_TTL_MS`=600_000 · `READING_COUNT_RETRY_AFTER_MS`=60_000 · `HOME_READING_COUNT_ENV`='HOME_READING_COUNT' · `isReadingCountEnabled`→false · `ReadingCountDeps` · `getHomeReadingCount`→`Promise.resolve(null)` · `resetReadingCountCache`→빈 함수 | read |
| `apps/web/components/home/messages.ts` | 신규 | `HomeCardId`·`HomeMessages` · `HOME_MESSAGES_KO`·`HOME_MESSAGES_EN`→`{ introTitle:'', introLead:'', readingCountTemplate:'', cards:{} }` · `getHomeMessages`→`HOME_MESSAGES_KO` · `formatReadingCountLine`→`''` | read |
| `apps/web/components/home/home-cards.ts` | 신규 | `HOME_CARDS`→`{ ko: [], en: [] }` · `homeCardHref`→`''` | read |
| `apps/web/lib/start-intent.ts` | 신규 | `StartIntent` · `START_INTENT_PARAM`='start' · `parseStartIntent`→null · `withStartIntent`→`''` · `stripStartIntent`→`''` · `resultPathAfterBirth`→`''` · `resolveStartSlot`→null | read |
| `apps/web/components/start-intent/messages.ts` | 신규 | `StartIntentMessages` · `START_INTENT_MESSAGES`→`{ ko:{}, en:{} }` · `getStartIntentMessages`→`{ birthTitle:'', birthLead:'', slotHeading:'' }` | read |
| `apps/web/components/home/HomeDashboard.tsx` | 신규 | `HomeDashboardProps` · `HomeDashboard`→`<></>` | read |
| `apps/web/components/home/HomeCardLink.tsx` | 신규 | `'use client'`. `HomeCardLinkProps` · `HomeCardLink`→`<a href={props.href} />` | read |
| `apps/web/components/start-intent/BirthIntentNotice.tsx` | 신규 | `BirthIntentNoticeProps` · `BirthIntentNotice`→`<></>` | read |
| `apps/web/components/start-intent/StartIntentField.tsx` | 신규 | `StartIntentField`→null | read |
| `apps/web/components/start-intent/StartSlot.tsx` | 신규 | `StartSlotProps` · `StartSlot`→`<></>`(children 을 그리지 않는다) | read |
| `apps/web/components/start-intent/StartSlotFocus.tsx` | 신규 | `'use client'`. `StartSlotFocus`→null | read |
| `apps/web/components/open-step/checkout-messages.ts` | 수정 | 끝에 더한다. `CheckoutFoldMessages` · `CHECKOUT_FOLD_MESSAGES_KO`(여섯 칸 `''`) · `getCheckoutFoldMessages`→`CHECKOUT_FOLD_MESSAGES_KO` · `splitWithdrawalNotice`→`{ beforeOpen:'', restriction:'' }` · `CHECKOUT_RESTRICTION_SENTENCE_KO`=`''` · `CHECKOUT_FOLDED_SENTENCES_KO`=`[]`. 기존 export 는 그대로 | qmd,read |
| `apps/web/components/open-step/CheckoutNoticeFold.tsx` | 신규 | `'use client'`. `CheckoutNoticeFoldProps` · `CheckoutNoticeFold`→`<></>` | read |
| `apps/web/components/open-step/CheckoutOpenStepBlock.tsx` | 수정 | `CheckoutOpenStepBlockProps` 에 `foldMessages: CheckoutFoldMessages` 와 `refundPolicyHref: string` 두 줄과 type import 만 더한다. 구조 분해와 JSX 는 그대로 | qmd,read |
| `apps/web/components/global-launch/CheckoutPayFlow.tsx` | 수정 | `CheckoutPayFlowProps` 에 선택 prop `foldMessages?`·`refundPolicyHref?` 를 더하고 두 `CheckoutOpenStepBlock`(64·101행)에 `foldMessages ?? CHECKOUT_FOLD_MESSAGES_KO`·`refundPolicyHref ?? ''` 를 넘긴다. `checkout-pay-flow.test.tsx` 50행 `mount` 가 두 prop 없이 부르므로 선택으로 둔다 | qmd,read |
| `apps/web/components/premium/SaleCheckoutForm.tsx` | 수정 | 166행 `CheckoutPayFlow` 에 `foldMessages={getCheckoutFoldMessages(locale)}` 와 `refundPolicyHref={saleLegalHref(appLocale, "refund")}` 를 넘긴다 | qmd,read |
| `apps/web/components/premium/CheckoutForm.tsx` | 수정 | 337행 `CheckoutOpenStepBlock` 에 같은 두 값을 넘긴다(`locale` 은 `useI18n()` 값) | qmd,read |
| `apps/web/components/open-step/__tests__/checkout-block-slots.test.tsx` | 수정(조건부) | 미결 1 을 승인받은 경우에만 `html()` 16행에 두 prop 기본값을 한 줄 더한다 | qmd,read |
| `apps/web/lib/analytics/events.ts` | 신규 | `CheckoutProduct` · `AnalyticsEventParamMap` · `AnalyticsEventName` · `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_PARAM_VALUES`→`{} as …` · `sanitizeEventParams`→null · `sanitizePageUrl`→`''` · `pageKind`→'other' | read |
| `apps/web/lib/analytics/consent.ts` | 신규 | `ANALYTICS_CONSENT_COOKIE`='analytics_consent' · `ANALYTICS_CONSENT_MAX_AGE_S`=15_552_000 · `ANALYTICS_CONSENT_EVENT`='analytics-consent' · `CONSENT_ACCEPT_SELECTOR`='[data-sdlc-consent=accept]' · `AnalyticsConsent` · `readAnalyticsConsent`→null · `consentCookieString`→`''` · `gaCookieNames`→`[]` | read |
| `apps/web/lib/analytics/consent-server.ts` | 신규 | `import "server-only"`. `readConsentFromRequest`→`Promise.resolve(null)` | read |
| `apps/web/lib/analytics/consent-client.ts` | 신규 | `getConsent`→null · `setConsent`→`{ persisted:false }` · `withdrawAnalytics`·`clearGaCookies`·`openConsentBanner`·`resetConsentForTest`→빈 함수 · `subscribeConsent`→`() => {}` | read |
| `apps/web/lib/analytics/measurement-id.ts` | 신규 | `GA4_MEASUREMENT_ENV`='GA4_MEASUREMENT_ID' · `measurementIdFromEnv`→null | read |
| `apps/web/lib/analytics/settings.ts` | 신규 | `GA4_DATA_RETENTION_MONTHS`=14 · `PRIVACY_GA4_EFFECTIVE_DATE`=`''` | read |
| `apps/web/lib/analytics/client.ts` | 신규 | `ANALYTICS_HANDOFF_TIMEOUT_MS`=300 · `trackEvent`·`flushQueuedEvents`·`resetAnalyticsForTest`→빈 함수 · `trackEventThen`·`openCheckoutWithTracking`→아무것도 안 부르는 빈 함수(`next` 도 안 부른다) | read |
| `apps/web/components/analytics/ConsentProvider.tsx` | 신규 | `'use client'`. `ConsentProviderProps` · `ConsentProvider`→`<></>` · `useAnalyticsConsent`→`{ consent:null, bannerOpen:false, choose(){}, openBanner(){} }` | read |
| `apps/web/components/analytics/ConsentBanner.tsx` | 신규 | `'use client'`. `ConsentBannerProps` · `ConsentBanner`→`<></>` | read |
| `apps/web/components/analytics/CookieSettingsButton.tsx` | 신규 | `'use client'`. `CookieSettingsButton`→`<></>` | read |
| `apps/web/components/analytics/messages.ts` | 신규 | `ConsentMessages` · `CONSENT_MESSAGES_KO`·`CONSENT_MESSAGES_EN`→여섯 칸 `''` · `getConsentMessages`→`CONSENT_MESSAGES_KO` · `privacyGa4Href`→`''` | read |
| `apps/web/components/analytics/AnalyticsLoader.tsx` | 신규 | `'use client'`. `AnalyticsLoaderProps` · `AnalyticsLoader`→null | read |
| `apps/web/components/analytics/TrackOnMount.tsx` | 신규 | `'use client'`. `TrackOnMount`→null(제네릭 시그니처는 ADR 그대로) | read |
| `apps/web/components/legal/PrivacyGa4Section.tsx` | 신규 | `PrivacyGa4SectionProps` · `PrivacyGa4Section`→`<></>` · `PrivacyGa4Messages`(스무 칸) · `getPrivacyGa4Messages`→스무 칸 `''` 객체 · `formatEffectiveDate`→`''` · `formatRetention`→`''` | read |
| `apps/web/components/home/home-page-element.ts` | 신규 | 실제 동작. `homePageElement(locale)` = `withI18nProvider(locale, await Home({ params: Promise.resolve({ locale }) }))`. `Home` 은 `@/app/[locale]/page` 기본 export | read |
| `apps/web/components/start-intent/birth-flow.ts` | 신규 | 실제 동작. `birthPageElement(locale, searchParams?)` 는 `BirthPage({ params, searchParams: Promise.resolve(searchParams ?? {}) } as Parameters<typeof BirthPage>[0])` 를 `withI18nProvider` 로 감싼다(페이지가 `searchParams` 를 받는 것은 TASK-3 이후). `submitBirthForm({ locale, start?, birth })` 는 `parseForm` 과 같은 칸 이름으로 `FormData` 를 만들고 `start` 가 있으면 `form.set("start", start)` 한 뒤 `submitReading` 을 부른다. `ok` 면 `{ resultId: id, location: path }` 를 돌려주고 아니면 `Error` 를 던진다. `BirthFixtureInput` 도 내보낸다 | read |
| `apps/web/components/start-intent/result-start-element.ts` | 신규 | 실제 동작. `resultPageWithStartElement(locale, resultId, start?)` = `withI18nProvider(locale, await ResultPage({ params: Promise.resolve({ locale, id: resultId }), searchParams: Promise.resolve(start === undefined ? {} : { start }) }))`. `ResultPage` 는 이미 `searchParams` 를 받는다(`result/[id]/page.tsx` 77·86행) | read |
| `apps/web/components/legal/privacy-page-element.ts` | 신규 | 실제 동작. `privacyPageElement(locale)` = `withI18nProvider(locale, await LegalPage({ params: Promise.resolve({ locale, slug: PRIVACY_SLUG }) }))`. `PRIVACY_SLUG` 는 `@/i18n/legal/editions` 19행 | read |
| `apps/web/lib/analytics/__tests__/gtag-probe.ts` | 신규 | 실제 동작(A7). `GtagCall` · `installGtagProbe(options?)`. `consent` 가 있으면 `analytics_consent` 쿠키를 쓰고 `measurementId` 는 `process.env.GA4_MEASUREMENT_ID` 에 넣는다. `window.gtag` 대역은 `calls` 에 `{ command, name, params }` 를 쌓고 `event_callback` 이 함수이면 `callbackDelayMs !== null` 일 때 `setTimeout(cb, callbackDelayMs ?? 0)` 을 건다. `blockCookieWrites` 면 `document` 쓰기를 버리는 cookie 속성을 정의한다. `grantConsent()`·`denyConsent()` 는 쿠키와 `ANALYTICS_CONSENT_EVENT` CustomEvent 를 낸다. `restore()` 는 모두 되돌린다 | read |

**손대지 말 것**: `CheckoutOpenStepBlock` 의 JSX(V5 가 diff 로 본다. TC 018·019·020 이 `baseline: green`이다), `PeriodCheckoutBlock`, `apps/web/app/**`(새 prop 줄 밖), `next.config.ts`, `globals.css`, `i18n/**` 사전 값, `.github/**`, 다른 `*.test.*`·`test/acceptance/**`·`integration_test/acceptance/**`, `package.json`, `refund-policy-page.tsx`(`withI18nProvider` 를 import 만 한다). 클라이언트 컴포넌트가 이 파일의 `REFUND_POLICY_SLUG` 를 import 하면 서버 페이지 `LegalPage` 가 클라이언트 번들로 끌려 들어가므로 새 호출부는 이 상수를 import 하지 않는다(N절 행 9).

## 3. Commit 로드맵

1 책임 ≤ 1 커밋이다. batch 1·2·4·5·6 은 선언만 있는 스텁이나 얇은 감싸기라 새 줄이 200줄을 넘지 않지만 파일은 5개를 넘는다. 파일 수로 쪼개면 같은 책임이 커밋 10개 넘게 흩어져서 책임·줄 수 기준으로 묶었다. 결함 종류 다섯을 새로 쓰거나 고치는 batch 는 없어 새 테스트 파일이 없다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | ADR-0023 순수·서버 모듈 스텁 | `server/home/reading-count-source.ts` · `server/home/reading-count.ts` · `components/home/messages.ts` · `components/home/home-cards.ts` · `lib/start-intent.ts` · `components/start-intent/messages.ts` | `corepack pnpm typecheck`. 이 batch 심볼마다 V2 의 rg 가 한 줄 이상. 숫자·이름 상수 5개 값을 6절 원문과 대조 |
| 2 | ADR-0023 컴포넌트 스텁 | `components/home/HomeDashboard.tsx` · `components/home/HomeCardLink.tsx` · `components/start-intent/BirthIntentNotice.tsx` · `components/start-intent/StartIntentField.tsx` · `components/start-intent/StartSlot.tsx` · `components/start-intent/StartSlotFocus.tsx` | `typecheck` 와 `corepack pnpm --filter @crossfate/web lint`(경고는 기존 2건 그대로). 이름 rg |
| 3 | 결제 블록 prop·접힘 메시지·호출부 | `components/open-step/checkout-messages.ts` · `components/open-step/CheckoutNoticeFold.tsx` · `components/open-step/CheckoutOpenStepBlock.tsx` · `components/global-launch/CheckoutPayFlow.tsx` · `components/premium/SaleCheckoutForm.tsx` · `components/premium/CheckoutForm.tsx` · (미결 1 승인 시) `components/open-step/__tests__/checkout-block-slots.test.tsx` | `typecheck`. `corepack pnpm test --exclude '**/acceptance/**'` 통과 수가 base 와 같음. V5 의 `CheckoutOpenStepBlock.tsx` diff 가 props 타입 줄과 type import 밖을 안 바꿈. N절 행 19 의 호출부 세 곳이 값을 넘김 |
| 4 | ADR-0024 분석 순수·클라이언트 모듈 스텁 | `lib/analytics/events.ts` · `lib/analytics/consent.ts` · `lib/analytics/consent-server.ts` · `lib/analytics/consent-client.ts` · `lib/analytics/measurement-id.ts` · `lib/analytics/settings.ts` · `lib/analytics/client.ts` | `typecheck`. 이름 rg. 상수 6개 값을 6절 원문과 대조 |
| 5 | ADR-0024 분석 컴포넌트·처리방침 GA4 항목 스텁 | `components/analytics/ConsentProvider.tsx` · `components/analytics/ConsentBanner.tsx` · `components/analytics/CookieSettingsButton.tsx` · `components/analytics/messages.ts` · `components/analytics/AnalyticsLoader.tsx` · `components/analytics/TrackOnMount.tsx` · `components/legal/PrivacyGa4Section.tsx` | `typecheck` 와 `lint`. 이름 rg |
| 6 | 시험 진입점 다섯과 gtag probe | `components/home/home-page-element.ts` · `components/start-intent/birth-flow.ts` · `components/start-intent/result-start-element.ts` · `components/legal/privacy-page-element.ts` · `lib/analytics/__tests__/gtag-probe.ts` | V1 다섯 명령. 커밋하지 않는 임시 점검 테스트로 세 페이지 진입점이 던지지 않는지와 `submitBirthForm` 이 `{ resultId, location: '/result/<id>' }` 를 내는지와 `installGtagProbe` 의 `calls`·`restore` 가 도는지를 본다. 점검 파일은 지우고 `git status` 가 깨끗한지 확인한다. V3 를 다시 돌린다 |

커밋 메시지 초안(`<type>: <한국어 요약>`, 본문 `- ` 목록, 끝에 `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`):

1. `chore: 메인 결과 수·시작 표시 순수 모듈 스텁 추가`
2. `chore: 메인 대시보드·시작 표시 컴포넌트 스텁 추가`
3. `refactor: 결제 블록이 접힘 문구와 환불 링크 prop을 받게 함` (JSX 무변경을 본문에 적는다)
4. `chore: 분석 이벤트·동의 모듈 스텁 추가`
5. `chore: 동의 배너·분석 로더·처리방침 GA4 항목 스텁 추가`
6. `test: 페이지 시험 진입점 다섯과 gtag 대역 도움 모듈 추가`

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 6 | static | 다섯 명령을 순서대로 돌려 종료 코드 0 을 본다. base 와 batch 6 뒤의 vitest 요약 줄을 PR 본문에 나란히 쓴다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령, `GA4_MEASUREMENT_ID`·`HOME_READING_COUNT` 를 환경에 두지 않는다). 머지 전후 vitest 요약 줄의 통과 수가 줄지 않았다(PR 본문에 적는다). |
| V2 | 1·2·3·4·5·6 | static | 2절 심볼 열의 이름마다 위 rg 를 돌려 이름과 파일:줄 표를 만든다. 예외 둘은 `Page`(기본 export 라 패턴 밖이고 기존 이름은 `Home`)와 `dynamic`(미결 2)이다. 숫자·이름 상수 열셋은 값을 6절 원문과 글자 대조한다 | ADR-0023·0024 6절의 export 이름마다 `rg -n "export (type|interface|const|function|async function) <이름>\b" apps/web` 가 한 줄 이상을 낸 표가 PR 본문에 있고 빠진 이름이 0개다. 2절 「스텁 값 규칙」 의 숫자·이름 상수 열셋의 값이 ADR 6절과 같다. |
| V3 | 6 | integration | `integration_test/acceptance` 를 base(epic root `e8b8befb`)에서 한 번 돌리고 batch 6 뒤에 한 번 더 돌려 파일별 통과·실패 수 표를 만든다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 의 base(epic root)와 이 PR 에서 돌린 결과 표가 PR 본문에 있고 base 에서 통과하던 테스트가 이 PR 에서 하나도 실패하지 않는다(테스트 계획 5절 회귀 보존). |
| V3 | 6 | widget | 같은 명령의 `test/acceptance`(jsdom 렌더) 부분이다. 특히 `open-to-unlock/checkout-block.test.tsx` 가 base 와 같은 결과인지 본다 | 위와 같음 |
| V4 | 6 | static | N절 대응표를 PR 본문에 옮기고 값·명령·출력 요지의 빈 칸이 0인지 batch 6 뒤에 한 번 더 훑는다 | PR 본문 대응표에 다음 행마다 확인한 값과 검색 명령·출력이 있다: 개인 결과 표·궁합 표 이름과 섞임, 두 저장소 구현의 결과·궁합 저장 메서드(테스트 계획 N절 3), 메인 페이지가 정적인지(지금 `connection()`), 생년월일 입력 페이지와 제출 처리기 경로·꼴(서버 액션인지, 오류 때 되돌리는 주소), 결과 페이지의 그룹 만들기 자리·궁합 초대 만들기 자리를 그리는 조건과 컴포넌트·Key(궁합 초대 만들기 버튼 Key = `MATCH_INVITE_BUTTON`), 그룹 기능 운영 단계 표지 상태, 공유 단추·OG·대표 주소가 결과 주소를 만드는 방법, 결제 진행·실패 표시 자리(`payButtonAddon`·`afterPayButton`), 환불 정책·처리방침 slug 상수 이름, 루트 레이아웃 경로·바닥글·`main` 자리, CSP 유무, 처리방침 route·본문 파일·절 번호 꼴·시행일 줄 자리, legal 페이지가 정적인지, 결제 화면 컴포넌트와 결제창을 여는 코드 자리(별도 주소인지), `checkoutFlowScreenElement` 가 운영과 같은 `CheckoutPayFlow` 를 그리는지, 사이트 원점 상수. |
| V5 | 3·6 | static | `git diff --name-only` 를 2절 표와 맞춰 본다(표 밖 경로 0개). `CheckoutOpenStepBlock.tsx` diff 는 props 타입과 type import 줄 밖을 바꾸지 않아야 한다 | `git diff --name-only origin/epic/epic-20261102...HEAD` 가 `apps/web/**`(2절 제외 목록 밖)과 이 task 의 구현 문서 `.planning/epics/epic-20261102/impl/TASK-0a.md` 밖의 경로를 내지 않는다. `git diff origin/epic/epic-20261102...HEAD -- apps/web/components/open-step/CheckoutOpenStepBlock.tsx` 가 props 타입 줄 밖의 JSX 를 바꾸지 않는다. |

## 5. 리스크·트레이드오프

- 리스크 1. 공용 타입 `CheckoutOpenStepBlockProps` 의 fan-in: Grep 으로 운영 호출부 3곳(N절 행 19)과 시험 2파일이 나왔다. caller 가 5 이하라 batch 를 나누지 않는다. `checkout-block-slots` 만 타입 오류가 난다(미결 1). 인수 시험은 `apps/web` 의 `tsc` 대상이 아니고 JSX 가 그대로라 영향이 없다. graphify skip 사유: worktree 에 `graphify-out/graph.json` 이 없다(`graphify explain` 이 파일 없음 오류). 대조군은 qmd lex 질의가 같은 호출부를 찾은 것으로 갈음한다. 대응: 미결 1 이 정해지기 전에는 시험 파일을 고치지 않고 `typecheck` 로 오류가 실제로 나는지 먼저 본다.
- 리스크 2. 스텁이 TC 를 우연히 통과시키면 TASK-0b 의 red-first 가 막힌다. 대응: 기대값을 가진 상수는 숫자·이름 열셋뿐이다. 함수 스텁은 `''`·null·빈 배열이라 어느 TC 의 기대값도 아니다.
- 리스크 3. `refundPolicyHref` 공식 차이(N절 행 9): ADR 은 `publicPath(locale, '/legal/' + REFUND_POLICY_SLUG)` 인데 호출부는 같은 화면 아래 환불 링크와 같은 `saleLegalHref(…, "refund")` 를 넘긴다. `ko` 이고 `GLOBAL_LAUNCH=on` 이면 앞은 `/legal/refund` 이고 뒤는 `/ko/legal/refund` 다. 대응: 지금은 JSX 가 두 prop 을 안 읽어서 화면에 안 나온다. TASK-4 가 TC 기대값에 맞춰 한 가지로 정하고 `CheckoutPayFlow` 의 선택 prop 을 필수로 올릴 때 `checkout-pay-flow.test.tsx` 도 고친다.
- 리스크 4. `GLOBAL_LAUNCH=on` 이면 `localePath('ko', …)` 는 `/ko` 접두를 붙이지만 `publicPath('ko', …)` 는 붙이지 않는다. `resultPathAfterBirth`(= `publicPath`)가 `submitReading` 63행을 대체하면 스위치를 켠 한국어 결과 주소가 `/ko/result/x` 에서 `/result/x` 로 바뀐다. 대응: 이 task 는 그 줄을 안 건드리고 TASK-3 이 정한다(`ShareBar`·`InviteLink` 는 `publicPath` 를 쓴다).
- 리스크 5. 진입점이 `connection()`·`headers()` 를 부르는 페이지를 직접 `await` 하므로 시험이 `next/server`·`next/headers` 대체를 빠뜨리면 던진다. `birthPageElement` 가 넘긴 `searchParams` 는 TASK-3 전까지 페이지가 읽지 않는다. 대응: 각 파일 머리 설명에 대체 목록을 적고 batch 6 임시 점검을 같은 대체로 돌린다. 이 단계에서 TASK-0b 의 TC 가 red 인 것이 맞다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 (batch 1 몫) 충족 · static: 이 batch 심볼 전부를 ADR-0023 6절 원문과 글자 대조했고 `gate_verify.sh` 의 typecheck 통과로 export 가 컴파일됨. 숫자·이름 상수 5개(`READING_COUNT_MIN`=100 · `READING_COUNT_TIMEOUT_MS`=500 · `READING_COUNT_TTL_MS`=600_000 · `READING_COUNT_RETRY_AFTER_MS`=60_000 · `HOME_READING_COUNT_ENV`='HOME_READING_COUNT')와 `START_INTENT_PARAM`='start' 가 원문과 같다. 목록·문구 상수(`HOME_CARDS`·`HOME_MESSAGES_*`·`START_INTENT_MESSAGES`)는 빈 값이다. V1 은 batch 6 몫이나 래퍼(install·test·typecheck·lint·build)가 이 batch 에서 green | skip: worktree 에 graphify-out/graph.json 이 없다. 새 파일뿐이고 기존 export 변경 없음(caller 0) | 해당 없음: 몸체 없는 스텁이라 판별할 판정이 없다 | 없음: 스텁이라 결함 종류 다섯을 새로 쓰지 않는다. 주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 (batch 2 몫) 충족 · static: 컴포넌트 심볼 여섯 파일의 export(`HomeDashboardProps`·`HomeDashboard`·`HomeCardLinkProps`·`HomeCardLink`·`BirthIntentNoticeProps`·`BirthIntentNotice`·`StartIntentField`·`StartSlotProps`·`StartSlot`·`StartSlotFocus`)를 ADR-0023 6절 원문과 대조했고 `page.tsx` 에 `dynamic = "force-dynamic"` 한 줄을 더함(미결 2 워커 결정). `gate_verify.sh` 의 install·test·typecheck·lint·build 5개가 green. build 후 prerender-manifest 에 `/[locale]` 항목이 없어 동적 유지. V1 은 batch 6 몫 | skip: worktree 에 graphify-out/graph.json 이 없고 MCP 도 막혀 있다. 새 파일뿐이고 기존 export 변경 없음. `dynamic` 은 Next 예약 export 라 caller 없음 | 해당 없음: 몸체 없는 스텁이라 판별할 판정이 없다 | 없음: 스텁이라 결함 종류 다섯을 새로 쓰지 않는다. 주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 (batch 3 몫) 충족 · static: `CheckoutFoldMessages`·`CHECKOUT_FOLD_MESSAGES_KO`·`getCheckoutFoldMessages`·`splitWithdrawalNotice`·`CHECKOUT_RESTRICTION_SENTENCE_KO`·`CHECKOUT_FOLDED_SENTENCES_KO`·`CheckoutNoticeFoldProps`·`CheckoutNoticeFold` 를 ADR-0023 6절 원문과 대조. V5 (batch 3 몫) 충족 · static: `git diff origin/epic/epic-20261102 -- CheckoutOpenStepBlock.tsx` 가 type import 줄과 props 타입 두 줄(`foldMessages`·`refundPolicyHref`)만 바꿈, JSX 무변경. 필수 prop 을 더한 직후 첫 래퍼 실행에서 typecheck 가 실제로 실패했다: `checkout-block-slots.test.tsx(16,32): error TS2322 ... Types of property 'foldMessages' are incompatible. Type 'CheckoutFoldMessages \| undefined' is not assignable to type 'CheckoutFoldMessages'`(build 의 Running TypeScript 단계도 같은 줄로 실패). helper 에 두 prop 을 넘기자 `gate_verify.sh` 의 install·test·typecheck·lint·build 5개가 green(`GATE_VERIFY_RESULT=green checks=5`). 호출부 세 곳(`CheckoutPayFlow.tsx` 64·101행 두 곳은 선택 prop 으로 받아 기본값 `CHECKOUT_FOLD_MESSAGES_KO`·`""` 를 넘김, `SaleCheckoutForm.tsx`·`CheckoutForm.tsx` 가 실제 값을 넘김) 반영. 환불 링크는 `saleLegalHref(…, "refund")` 로 넘김(리스크 3). V3 는 batch 6 몫 | caller 5곳: 운영 `CheckoutPayFlow.tsx` 2곳·`CheckoutForm.tsx` 1곳, 시험 `checkout-block-slots.test.tsx` 1곳(고침)·`test/acceptance/open-to-unlock/checkout-block.test.tsx` 3곳(tsc 대상 밖, JSX 무변경이라 영향 없음). skip: worktree 에 graphify-out/graph.json 이 없고 MCP 도 쓸 수 없어 qmd·Grep 으로 호출부를 셈. 필수 prop 추가라 호출부 전수 수정이 필요했고 `CheckoutPayFlow` 만 선택 prop 으로 받는다 | 해당 없음: 몸체 없는 스텁이라 판별할 판정이 없다 | 없음: 스텁이라 결함 종류 다섯을 새로 쓰지 않는다. 기존 시험은 helper 한 줄(과 import 한 줄)에 prop 만 더했고 단언은 그대로다. 주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 (batch 4 몫) 충족 · static: `lib/analytics/` 일곱 파일의 export 를 ADR-0024 6절 원문과 대조했고 `gate_verify.sh` 의 install·test·typecheck·lint·build 5개가 green(`GATE_VERIFY_RESULT=green checks=5`). 숫자·이름 상수 여섯(`ANALYTICS_CONSENT_COOKIE`='analytics_consent' · `ANALYTICS_CONSENT_MAX_AGE_S`=15_552_000 · `ANALYTICS_CONSENT_EVENT`='analytics-consent' · `CONSENT_ACCEPT_SELECTOR`='[data-sdlc-consent=accept]' · `GA4_MEASUREMENT_ENV`='GA4_MEASUREMENT_ID' · `GA4_DATA_RETENTION_MONTHS`=14)과 `ANALYTICS_HANDOFF_TIMEOUT_MS`=300 이 원문과 같다. 목록·문구 상수(`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_PARAM_VALUES`·`PRIVACY_GA4_EFFECTIVE_DATE`)는 빈 값이고 `trackEventThen`·`openCheckoutWithTracking` 은 콜백도 부르지 않는다. V1 은 batch 6 몫 | skip: worktree 에 graphify-out/graph.json 이 없다. 새 파일뿐이고 기존 export 변경 없음(caller 0) | 해당 없음: 몸체 없는 스텁이라 판별할 판정이 없다 | 없음: 스텁이라 결함 종류 다섯을 새로 쓰지 않는다. 주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 (batch 5 몫) 충족 · static: `components/analytics/` 여섯 파일과 `PrivacyGa4Section.tsx` 의 export(`ConsentProvider`·`useAnalyticsConsent`·`ConsentBanner`·`CookieSettingsButton`·`ConsentMessages`·`CONSENT_MESSAGES_KO/EN`·`getConsentMessages`·`privacyGa4Href`·`AnalyticsLoader`·`TrackOnMount`·`PrivacyGa4Section`·`PrivacyGa4Messages`·`getPrivacyGa4Messages`·`formatEffectiveDate`·`formatRetention` 등)를 ADR-0024 6절 원문과 대조했고 래퍼 5개가 green(`GATE_VERIFY_RESULT=green checks=5`). V1 은 batch 6 몫 | skip: worktree 에 graphify-out/graph.json 이 없다. 새 파일뿐이고 기존 export 변경 없음(caller 0) | 해당 없음: 몸체 없는 스텁이라 판별할 판정이 없다 | 없음: 스텁이라 결함 종류 다섯을 새로 쓰지 않는다. 주석 문체: 직역·의인화·자리 0건 |
| 6 | | | | |

## N. Notes

### Source 대응표 (epic root `e8b8befb` = worktree HEAD 에서 확인)

검색은 Grep 도구(ripgrep 패턴)와 Read 로 했다. PR 본문에는 같은 패턴을 `rg -n` 으로 다시 돌린 출력을 붙인다.

| # | 항목 | 확인한 값 | 명령 · 출력 요지 | 차이와 권고 |
|---|---|---|---|---|
| 1 | 개인 결과 표·궁합 표 이름과 섞임 | 개인 결과 `readings`, 궁합 `matches`(reading_a·reading_b). 궁합 행은 `matches` 에만 있다. 지운 결과는 행을 삭제한다 | Read `migrations/0001_init.sql` 12~28행. Grep `readings\|matches` migrations → 0001 에서만 정의. Read `lib/db/d1.ts` 99~155행 | 차이 없음. D1 SQL 두 문장은 `select count(*) from readings` 와 `select count(*) from matches` 로 충분하다 |
| 2 | 두 저장소의 결과·궁합 저장 메서드 | `Store.saveReading(input, nickname?)`·`Store.saveMatch(a, b)`(`lib/db/types.ts` 57·61행). 파일 구현 `fileStore()`(`file.ts` 88·118행)는 `.data/store.json` 의 `readings`·`matches` 객체(키는 id)에 쓰고 호출마다 파일 전체를 다시 쓴다. `DATA_DIR = process.cwd()/.data`(22행) | Read `types.ts` 53~62행. Read `file.ts` 22·31~69·88~129행. Read `d1.ts` 99~143행 | TC-008 의 1,200+40건은 파일 구현이 느리다. 권고: 파일은 `store.json` 을 `{ readings, matches, purchases: {} }` 로 한 번에 써 넣고 D1 은 `sqliteD1()`(`lib/__tests__/sqliteD1.ts`)에 위 두 insert 를 바로 친다. `createFileReadingCountSource(dir)` 는 `<dir>/store.json` 의 두 객체 키 수를 센다 |
| 3 | 메인이 정적인지 | 요청마다 그린다. `Home` 첫 줄이 `await connection()`. `dynamic` export 는 없다 | Grep `connection\(\)\|export const dynamic\|export default` `app/[locale]/page.tsx` → 43행 `Home`·48행 `connection()`·`dynamic` 0건. CTA 117행(`t.cta`)·182행(`t.ctaBottom`) | ADR 가정과 같다. `dynamic` 은 미결 2. 아래 CTA 를 둘지는 ADR 미정(INDEX 요청 4) |
| 4 | 생년월일 입력 페이지·제출 처리기 | 페이지 `app/[locale]/birth/page.tsx`(기본 export `BirthPage`. `Params` 에 `searchParams` 없음). 폼 `components/BirthForm.tsx`(`useActionState`·`locale` 숨은 칸 75행). 제출 처리기는 서버 액션 `createReading`(`app/actions.ts` 41~48행)이고 `submitReading`(`lib/birth-submit.ts` 54~64행)을 부른다. 결과 주소는 63행 `localePath(locale, '/result/<id>')` 이고 `redirect` 로 보낸다. 오류 때는 되돌리는 주소 없이 `{ error, errorField }` 를 상태로 돌려주고 같은 폼이 남는다 | Read 위 네 곳 | ADR 2.3 「오류 주소가 있으면 `withStartIntent`」 는 해당 없다(폼이 남아 숨은 `start` 칸도 남는다). 숨은 칸은 폼 안이어야 해서 TASK-3 이 `BirthForm` 에 칸을 더해야 한다 |
| 5 | 결과 페이지의 그룹·궁합 초대 자리 | 그룹: `isKoreanLocale(locale) && isPhaseReleased("group")`(114행)이고 `getResultGroupArea` 가 null 이 아니면(소유 쿠키에 결과 id 가 있음. `server/groups/result-group-area.ts` 34행) `<GroupArea>`(123행. `components/fortune-calendar/GroupArea.tsx`)를 그린다. 만들기 버튼 Key `ux.fortune_calendar.05.create_button`(85행). 궁합 초대: 조건 없이 늘 그리는 `<Link href={localePath(locale, '/invite/<id>')}>{t.matchCta}</Link>`(418~423행)이고 `data-ux-key` 가 없다 | Read `result/[id]/page.tsx` 113~139·415~427행. Read `GroupArea.tsx`. Grep `MATCH_INVITE_BUTTON\|invite_button\|match_invite` apps/web → 0건 | ADR 가정과 다르다 → 미결 3. 그룹 조건에 소유 쿠키가 들어가므로 `resultPageWithStartElement` 를 쓰는 시험이 소유 문맥을 대체해야 한다 |
| 6 | 그룹 기능 운영 단계 표지 | 환경 값 `FORTUNE_CALENDAR_PHASES`(쉼표 목록. `server/fortune-calendar/release.ts` 16~33행)에 `group` 이 있으면 켠다. 저장소에는 이 값을 적은 곳이 없다 | Read `release.ts`. Grep `FORTUNE_CALENDAR_PHASES` `wrangler.jsonc`·`.env*`·`docs/**`·`.github/**` → 0건 | 운영 값은 저장소로 확인할 수 없다. 시험은 `release.ts` 대체로 켠다. 운영 확인은 ADR-0025 배포 전 확인 6 몫이다 |
| 7 | 공유 단추·OG·대표 주소가 결과 주소를 만드는 방법 | `ShareBar` 는 `window.location.origin + publicPath(locale, path)`(`ShareBar.tsx` 22~23행. `path` 는 `/result/<id>`)이고 `InviteLink.tsx` 18행도 같다. OG `opengraph-image.tsx` 는 주소를 안 만든다. 결과 `generateMetadata` 는 `robots` 만 있고 canonical 이 없다 | Read `ShareBar.tsx`. Grep `publicPath\|window\.location` `InviteLink.tsx`. Grep `publicPath\|localePath\|searchParams\|url` `opengraph-image.tsx` → 0건 | `start` 가 들 자리가 없다. `stripStartIntent` 는 `StartSlotFocus` 의 주소창 정리에만 쓴다 |
| 8 | 결제 진행·실패 표시 자리 | `payButtonAddon`(진행 표시)은 결제 버튼 안 글 뒤(`CheckoutOpenStepBlock.tsx` 90행)이고 `afterPayButton`(실패 표시)은 버튼 바로 뒤 형제(92행)다. 처음 렌더에는 둘 다 없다(`starting`·`window_open`·`showError` 일 때만). Key 는 `ux.global_launch.04.pay_progress`·`.pay_error` | Read `CheckoutOpenStepBlock.tsx` 69~94행. Read `CheckoutPayFlow.tsx` 124~143행. Read `global-launch/ux-key.ts` 6~8행 | 표시를 버튼 뒤로 옮길 일은 없다. 다만 TASK-0d 가 적은 `ux.open_to_unlock.04.pay_progress`·`.pay_error` 는 틀렸다. 실제는 `ux.global_launch.04.*` 다. `children` 위치는 미결 4 |
| 9 | 환불 정책·처리방침 slug 상수 이름 | 환불 `REFUND_POLICY_SLUG = "refund"`(`open-step/refund-policy-page.tsx` 18행. 이 파일이 서버 페이지 `LegalPage` 를 import 한다). 클라이언트에서 쓰는 것은 `saleLegalHref(locale, "refund")`(`premium/sale-checkout.ts` 19~21행). 처리방침 `PRIVACY_SLUG = "privacy"`(`i18n/legal/editions.ts` 19행) | Grep `REFUND_POLICY_SLUG\|REFUND_SLUG\|PRIVACY_SLUG\|saleLegalHref` apps/web | 클라이언트 호출부가 ADR 공식을 따르면 서버 페이지가 클라이언트 번들로 들어간다(`legal-clause-messages.ts` 54행 주석이 같은 이유로 slug 를 따로 둔다). 호출부는 `saleLegalHref` 를 넘긴다 → 리스크 3 |
| 10 | 루트 레이아웃·바닥글·`main` 자리 | `apps/web/app/[locale]/layout.tsx`(`RootLayout` 44행). `<body>` 안에서 `I18nProvider` 가 `children` 을 감싸고(73~75행) 그 뒤에 `<footer>`(76~127행)와 비컨 스크립트(128행)가 온다. `<main>` 은 레이아웃에 없고 각 페이지가 가진다 | Read `layout.tsx` 전체 | ADR-0024 의 「레이아웃의 `main` 에 `tabIndex={-1}`」 가정과 다르다 → INDEX 요청 3(S3). 쿠키 설정 링크의 바닥글 끝 자리는 126행 `</footer>` 앞이다 |
| 11 | CSP 유무 | 없음 | Grep `[Ss]ecurity-[Pp]olicy` apps/web → 0건. `next.config.ts` 에 `headers()` 없음. `public/_headers` 는 `Cache-Control` 세 규칙뿐 | ADR 2.1 CSP 문단은 해당 없다. CSP 를 더하게 되면 googletagmanager·google-analytics 출처를 허용해야 한다 |
| 12 | 처리방침 route·본문 파일·절 번호 꼴·시행일 줄 | route `app/[locale]/legal/[slug]/page.tsx`(slug `privacy`). 본문 `i18n/legal/KR.ko.json`(ko)·`GLOBAL.en.json`(en)을 `lib/legal.ts` 가 import 한다. 절 번호는 코드가 붙인다 `{i + 1}. {s.heading}`(127~129행). 시행일 줄은 끝이 아니라 제목 아래 `fmt(t.updatedAt, …)`(119~121행)이고 「부칙」 줄은 없다. `sections` 반복(125~152행) 뒤에 `refund`·`terms` 전용 덧붙임(153~166행)이 있다 | Read `legal/[slug]/page.tsx` 전체. Glob `i18n/legal/**` | ADR 2.5 「끝에 끼움(시행일·부칙 줄 앞)」 과 다르다. 끼울 자리는 `sections.map` 뒤 153행 앞이고 `slug === "privacy"` 일 때만이며 `sectionNumber` 는 `doc.sections.length + 1` 이다 |
| 13 | legal 페이지가 정적인지 | 요청마다 그린다. `visitor()` 가 `headers()` 로 접속 나라를 읽는다(60~62·81행) | Read `legal/[slug]/page.tsx` 60~91행 | ADR 가정과 같다 |
| 14 | 결제 화면 컴포넌트와 결제창 여는 자리 | luck-deep·match-deep 결제 화면은 별도 주소가 아니라 결과·궁합 페이지 안 블록 `components/Paywall.tsx`(`section#paywall`. 결과 362행·궁합 265행)다. 흐름은 `CheckoutForm.tsx` → (`sale.kind==="sell"`) `SaleCheckoutForm.tsx` → `CheckoutPayFlow.tsx` 이고 아니면 `LegacyCheckoutForm` 이다. 별도 주소 `result/[id]/checkout` 등 셋은 기간 상품 전용 `PeriodCheckoutSection` 이다. 결제창 여는 자리는 `CheckoutPayFlow.tsx` 87행 `opener.open(...)` 과 `CheckoutForm.tsx` 170행 `PortOne.requestPayment(...)` 둘이다 | Read `Paywall.tsx` 45~166행. Read `CheckoutForm.tsx` 60~66·153~212행. Read `result/[id]/checkout/page.tsx`. Grep `<Paywall` `apps/web/app` | S4a 추정(별도 주소)과 다르다. `checkout_view` 의 `TrackOnMount` 는 `Paywall` 안(`unavailable` 조기 반환 뒤)에 두면 두 상품 공용이다. `purchase_button_click` 은 두 갈래를 모두 감싸야 한다 |
| 15 | `checkoutFlowScreenElement` 가 운영과 같은 `CheckoutPayFlow` 인가 | 같다. `checkoutScreenElement({ live:false, payFlowDeps })` → `Paywall` → `CheckoutForm` → `SaleCheckoutForm` → `CheckoutPayFlow` 순이고 대역은 `opener` 로 들어간다. `phase` 를 주는 호출은 옛 흐름이라 갈래가 다르다 | Read `sale-screens.tsx` 133~160행. Read `premium-screens.tsx` 68~97행. Read `SaleCheckoutForm.tsx` 107~111·166~194행 | TASK-0d N절 2 첫 요청에 「예」 |
| 16 | 사이트 원점 상수 | `getSiteOrigin()`(`server/seo/site-origin.ts` 14행. `NEXT_PUBLIC_SITE_URL` 의 origin, 없으면 `SiteOriginError`). 운영 값 `https://crossfate.app`(`.env.production` 8행) | Read `site-origin.ts`. Grep `NEXT_PUBLIC_SITE_URL` apps/web → `.env.production:8`·`layout.tsx:23`·`site-origin.ts:15` | 대표 주소가 쓰는 값은 `getSiteOrigin()` 이다. 값이 없으면 던지므로 `ConsentProvider.siteOrigin` 폴백은 TASK-2 가 정한다 |
| 17 | 주소 함수·판매 판정·CSS·next.config | `publicPath`(`i18n/public-path.ts` 4~7행. 한국어는 접두어 없음)와 `localePath`(`i18n/config.ts`. 해외 판매 스위치가 켜지면 한국어에도 `/ko` 접두)가 함께 있다. `isPaidSaleOpen(locale, globalLaunch = false)`(`paid-sale-gate.ts` 9행). `app/globals.css` 에는 `html {` 25행·`body {` 29행만 있고 `consent-banner`·`scroll-padding` 규칙이 없다(TC-036 이 읽을 파일). `next.config.ts` 12행 `env: { ...enabledLocalesBuildEnv(), … }` | Read 두 주소 파일. Grep `isPaidSaleOpen`. Grep `consent-banner\|scroll-padding` `globals.css` → 0건. Read `next.config.ts` | S4a 값과 같다. 리스크 4. `GA4_MEASUREMENT_ID` 는 `next.config.ts` 12행 객체에 TASK-2 가 더한다 |
| 18 | 시험 진입점·`FoldedSectionList`·CI | 진입점은 `premium-screens.tsx`·`sale-screens.tsx`·`refund-policy-page.tsx`(`withI18nProvider` 27행)·`locale-screens.tsx`(`localePageElement`, 레이아웃까지 감쌈)에 있다. `FoldedSectionList` 는 없다. `ci.yml` 에 `cic-0001-local-gates`(24행)·`cic-0002-acceptance`(60행)가 있고 `pull_request:` 에 브랜치 필터가 없다(7행) | Grep `FoldedSectionList\|initiallyOpenId` apps/web → 0건. Grep `cic-0001\|cic-0002\|ultra-acceptance-report` ci.yml | S4a 값과 같다. TASK-0c 는 필요 없다. `__tests__/` 아래 도움 모듈 선례가 있어 `gtag-probe.ts` 위치가 맞다 |
| 19 | `CheckoutOpenStepBlock` 호출부 전부 | 운영: `CheckoutPayFlow.tsx` 64행(판매 불가 안내 `paySlot` 판)·101행(본 판), `CheckoutForm.tsx` 337행(옛 흐름). 시험: `checkout-block-slots.test.tsx` 16행, `test/acceptance/open-to-unlock/checkout-block.test.tsx` 111·141·158행. ADR 6절에 없는 선택 prop `children`·`payButtonAddon`·`afterPayButton`·`paySlot`·`headings` 가 이미 있다. `children` 은 `consent_label` 과 `pay_button` 사이에 그려진다(81행) | qmd lex `CheckoutOpenStepBlock` → 컴포넌트·CheckoutPayFlow·CheckoutForm·slots 시험. Grep `CheckoutOpenStepBlock\b` apps/web, test/ | 운영 세 곳이 새 값을 넘긴다(2절). 기존 선택 prop 은 그대로 둔다. `children` 위치는 미결 4 |
| 20 | `typecheck` 범위·사전 위치 | `apps/web/tsconfig.json` 의 `include` 가 `**/*.ts(x)` 라 `__tests__` 아래 시험 파일과 도움 모듈도 든다(루트 `test/`·`integration_test/` 는 제외). 문구 사전은 `apps/web/messages/` 가 아니라 `i18n/<locale>/ui.json`·`i18n/open-step-checkout.json` 에 있다. `PremiumProduct = "luck-deep" \| "match-deep"`(`purchase-store.ts` 38행) | Read `apps/web/tsconfig.json`. Glob `apps/web/i18n/**`. Grep `PremiumProduct\s*=` | 새 도움 모듈의 타입 오류가 V1 을 깬다(미결 1 의 근거). 사전 값은 비목표이고 `checkoutFold.*` 는 TASK-4 가 실제 위치에 놓는다 |
| 21 | 테스트 계획 N절 2·3 요청 | 레이아웃 감쌈 순서는 행 10. TC-036 의 CSS 경로는 행 17. 바뀌기 전 처리방침 기준 렌더는 batch 6 의 `privacyPageElement`. TC-008 저장 꼴은 행 2. `BirthFixtureInput` 은 Source 에 없다(Grep `FixtureInput` → 0건) | 행 2·10·12·17 | `withRootLayoutForTest` 는 ADR 6절에 없어 만들지 않는다. `localePageElement` 가 레이아웃까지 감싸므로 TASK-2 가 `ConsentProvider` 를 레이아웃에 넣으면 따라온다. 처리방침 골든은 TASK-5 가 GA4 항목을 끼우기 전 렌더여야 한다 |

### 착수 전 확인 순서

batch 1 전에 base 의 vitest 요약 줄과 acceptance 결과를 저장한다(V1·V3). 미결 1~5 승인 전에도 batch 1·2·4·5 는 진행할 수 있다. batch 3 는 필수 prop 을 더하기 전후로 `typecheck` 를 돌려 미결 1 의 오류가 실제로 나는지 PR 본문에 붙인다.
