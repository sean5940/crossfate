<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-03
last-reviewed: 2026-11-03
status: draft
epic-key: epic-20261102
task-id: TASK-0d
input-docs:
  - .planning/epics/epic-20261102/brief.md
  - .planning/epics/epic-20261102/tasks/TASK-0d.md
  - .planning/epics/epic-20261102/context/TASK-0d.md
  - .planning/epics/epic-20261102/context/TASK-0b.md
  - .planning/epics/epic-20261102/context/TASK-1.md
  - .planning/epics/epic-20261102/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d epic-20261102 TC 가 함께 쓸 Key 상수·문구 기대값·결과 수 원천 대역·GA4 요청 세기·동의 감쌈·결제 흐름 대역을 QA 경로 지원 모듈에 두고 이 저장소에서 서는지 확인한다

## 판정 요약

- 만드는 것: `integration_test/acceptance/epic-20261102/support/` 지원 모듈 일곱과 `test/acceptance/epic-20261102/support/` 지원 모듈 둘 그리고 환경 확인 테스트 둘(`env.test.ts` node, `env.test.tsx` jsdom)을 네 batch 로 만든다. 모두 새 파일이다. `apps/web/**` 와 공유 설정은 건드리지 않는다.
- 지금 판정할 것: 아래 미결 표 1~5. 2번과 4번은 task 문구(`ux.open_to_unlock.04.pay_progress`·`.pay_error`, `vi.mock('server-only', …)` 한 줄)와 다르게 가므로 원문 위치를 적었다.
- 남은 위험: (1) `location.assign`·`reload`·`replace` 기록 대역이 jsdom 에서 실제로 걸리는지는 batch 4 의 `env:` 테스트가 처음 확인한다. 안 걸리면 TC 023·027·031·032·035·038 의 이동 단언이 막힌다. (2) Key 마흔둘을 레지스트리(`ux/keys.md`)와 대조하지 못했다. 입력 사본에 없다. (3) 문구 머리 단언 함수와 `renderWithConsent` 는 스텁 단계에서 실패하는 것이 정상이라 `env:` 테스트가 호출하지 않는다. 그 동작은 TASK-0b 의 첫 TC 가 처음 밟는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 1. `MATCH_INVITE_BUTTON` 의 값. 궁합 초대 만들기 자리는 Key 없는 `Link` 이고 기존 Key 가 없다(`impl/TASK-0a.md` 미결 3 과 대응표 행 5) | TASK-0a 미결 3 의 결정(S3 ADR-0023 N절 또는 PO) | 기본안은 상수 `MATCH_INVITE_BUTTON` 을 `keys.ts` 한 줄로 두는 것이다. 값은 결정이 나오면 그 한 줄만 고친다. 그 전에는 도우미 `findMatchInvite(root, resultId)` 가 Key 로 먼저 찾고 없으면 `a[href$="/invite/<resultId>"]` 로 찾는다. 상수 값은 `env:` 테스트가 비어 있지 않음과 다른 Key 와 겹치지 않음만 본다 |
| 2. 결제 진행·실패 Key 접두. task 2절은 `ux.open_to_unlock.04.pay_progress`·`.pay_error` 라 적었으나 Source 는 `ux.global_launch.04.pay_progress`·`.pay_error` 다(`impl/TASK-0a.md` 대응표 행 8) | 워커가 정함(PR 에서 확인) | 워커 결정(2026-11-03): 실제 값을 따른다. global-launch 지원 모듈의 `GL_KEYS["04.pay_progress"]`·`GL_KEYS["04.pay_error"]` 에서 읽어 상수 `PAY_PROGRESS`·`PAY_ERROR` 로 다시 내보낸다. task 문구와 다르다는 점을 PR 본문에 적는다 |
| 3. Key 마흔둘을 레지스트리와 대조하지 못했다. 입력에 `ux/keys.md` 사본이 없고 `brief.md` 5절 표만 있다 | 워커(PR 본문에 적는다) | 워커 결정: `brief.md` 5절 표(`uxkey:` 를 뗀 값)를 따른다. 화면별 수 13·3·2·4·6·14 의 합 42 를 `env:` 가 센다. 레지스트리와 다르다고 알려지면 레지스트리가 이긴다(task N절). PR 본문에 「brief 5절 기준 레지스트리 미대조」 로 적는다 |
| 4. `vi.mock("server-only", …)` 한 줄만으로는 루트에서 실패한다. 앞 에픽 `env.test.ts` 머리 주석이 같은 실패를 적었다. global-launch 는 두 줄을 건다(`integration_test/acceptance/global-launch/env.test.ts` 35~36행) | 워커가 정함(PR 에서 확인) | 워커 결정: `env:` 테스트와 TC 파일 머리 안내 모두 `vi.mock("server-only", () => ({}))` 와 `vi.mock("@/node_modules/server-only/index.js", () => ({}))` 두 줄을 건다. task V1(a) 문구보다 한 줄 많다 |
| 5. `location` 기록 대역이 jsdom 에서 서는지 | batch 4 `env:` 테스트 결과 | 기본안은 `vi.stubGlobal("location", Proxy)` 로 `assign`·`reload`·`replace` 만 기록 함수로 바꾸고 나머지는 실제 `location` 에 위임하는 것이다. `env:` 가 기록됨·`href` 읽기 그대로·되돌린 뒤 원래 객체 복원 셋을 단언한다. 안 서면 batch 4 를 멈추고 대안(`Object.defineProperty(window, 'location', …)` 이나 `history` 기반)을 오케스트레이터에 돌린다 |

## 1. 가정·전제

- A1. 새 화면을 띄우는 task 가 아니다(테스트 지원 모듈). 컨테이너 대안 검토 대상이 아니다. 결함 수정 task 도 아니다.
- A2. 쓰기 범위는 `test/acceptance/epic-20261102/**`·`integration_test/acceptance/epic-20261102/**` 와 이 문서뿐이다(QA 역할 규칙). `apps/web/**` 는 export 이름과 시그니처 확인용으로만 읽는다. `vitest.config.ts`·`package.json` 은 고치지 않는다. 앞 에픽 지원 모듈은 import 만 한다.
- A3. 파일 배치는 앞 에픽 선례를 따른다. 코드는 `integration_test/…/support/` 한 곳에 두고 `test/…/support/shared.ts` 가 다시 내보낸다(`test/acceptance/global-launch/support/shared.ts` 선례). 두 `support/` 안 파일 이름에는 `.test.` 를 넣지 않는다. vitest 가 시험으로 집지 않게 하려는 것이다.
- A4. JSX 는 쓰지 않는다. `.tsx` 는 `env.test.tsx` 하나뿐이다. 파일 머리에 classic pragma 두 줄을 두고 `React` 를 `web-modules.ts` 에서 가져온다(`test/acceptance/global-launch/env.test.tsx` 1~3행). 지원 모듈의 요소는 `React.createElement` 로 만든다. 루트에는 react 가 없어 `integration_test/acceptance/open-to-unlock/support/web-modules.ts` 가 `apps/web` 의 사본을 빌려 준다.
- A5. TASK-0a 스텁이 있어 `ConsentProvider`(빈 요소)·`CookieSettingsButton`·`getConsentMessages`·`createD1ReadingCountSource` 등이 import 된다. 지원 모듈은 이 스텁의 타입에 맞춰 컴파일된다. 값이 비어 있어 실패하는 단언은 TC 몫이다.
- A6. 생년월일 입력 꼴 `BirthFixtureInput` 은 `impl/TASK-0a.md` 미결 5 의 기본안을 `import type` 으로 쓴다(`apps/web/components/start-intent/birth-flow.ts` 가 내보내는 타입). 필드는 `birthDate`·`birthTime?`·`birthPlace?`·`gender?`·`nickname?` 이고 픽스처는 앞 셋만 채운다. 타입이 다르게 정해지면 `fixtures.ts` 한 곳만 고친다.
- A7. 결과·궁합 픽스처 넣기는 `impl/TASK-0a.md` 대응표 행 2 권고를 따른다. D1 은 `sqliteD1()` 에 `insert into readings (id, nickname, input, created_at)` 와 `insert into matches (id, reading_a, reading_b, created_at)` 를 `db.batch` 로 친다(`d1.ts` 99~143행의 칼럼). 파일 구현은 임시 폴더의 `store.json` 을 `{ readings, matches, purchases: {} }` 로 한 번에 쓴다(`file.ts` 25~29·66~69행의 꼴이고 키는 id). 1,240건을 `saveReading` 으로 하나씩 넣지 않는다. 지우기는 도우미가 흉내 내지 않는다. TC 가 실제 `deleteResult` 경로를 부른다. 도우미는 행 id 목록을 돌려줘 TC 가 지울 대상을 고르게 한다.
- A8. GA4 세기 (ㄷ)의 `fetch`·`sendBeacon`·`XMLHttpRequest.prototype.open`·`Image.src` 대역은 호출 인자 문자열에 `googletagmanager.com`·`google-analytics.com`·`analytics.google.com` 가 들었는지로 센다. 대역은 원래 함수를 부르지 않는다(외부 호출 금지, 테스트 계획 4절). 설치와 복원은 `installRequestCounters()` 한 쌍으로 묶는다.
- A9. 「새 문서처럼 초기화」 는 테스트 계획 4절 정의 그대로다. `resetAnalyticsForTest()`·`resetConsentForTest()` 를 부른다. 렌더를 언마운트한다(`@testing-library/react` 의 `cleanup`). `document.head` 의 gtag `script` 를 지운다. `window.gtag`·`window.dataLayer`·`ga-disable-*` 를 지운다. 쿠키는 남긴다. 쿠키를 모두 지우는 쪽은 `clearAllCookies` 로 따로 둔다.
- A10. 시계 도우미는 `vi.useFakeTimers({ toFake: ["Date"] })` 와 `vi.setSystemTime` 만 쓰는 `useFixedNow()`·`restoreClock()` 이다. 타이머는 건드리지 않는다(테스트 계획 1절 「시각」). TC-027 이 쓰는 타이머 대역은 이 task 범위가 아니다.
- A11. graphify 는 worktree 에 `graphify-out/graph.json` 이 없어 쓰지 않았다. 앞 에픽 지원 모듈의 export 는 `^export ` 패턴 Grep 과 Read 로 확인했다. qmd 의 codebase lex 질의가 `checkoutFlowScreenElement` 에서 0건이라 Grep 으로 좌표를 잡았다.
- A12. 레이아웃 감쌈 순서는 `impl/TASK-0a.md` 대응표 행 10 이 실제 `app/[locale]/layout.tsx` 에 `<main>` 이 없다고 적었다. 각 페이지가 `main` 을 가지고 레이아웃은 `I18nProvider` 다음 `children` 다음 `<footer>` 순이다. 테스트 계획 1절의 감쌈(`ConsentProvider` 안 `main tabIndex={-1}` 안 페이지 요소 뒤에 `CookieSettingsButton`)과 다르면 TASK-0a 의 N절 결정(ADR-0024)이 이긴다. 이 task 는 테스트 계획 1절 꼴로 쓰고 다른 점을 PR 본문에 적는다(task 2절).

## 2. 영향 파일

신규 파일의 부모 디렉터리(`epic-20261102/`)는 두 루트 모두 아직 없다. `test/acceptance/**/support/*` 와 `integration_test/acceptance/*/support` 를 열거해 이 에픽 폴더가 없음을 확인했다. 아래 「import 만 하는 기존 모듈」 은 모두 Read 와 Grep 으로 실재와 export 이름을 확인했다.

| 파일 | 변경 종류 | 사유(심볼) | 출처 |
|---|---|---|---|
| `integration_test/acceptance/epic-20261102/support/keys.ts` | 신규 | `EPIC_KEY_NAMES`(42 원소 배열, `"01.intro_title"` 꼴) · `EPIC_KEYS`(`ux.epic_20261102.` 를 붙인 레코드) · `epicKey(name)` · 기존 Key 상수 `OTU_CONSENT_CHECKBOX`·`OTU_CONSENT_LABEL`·`OTU_PAY_BUTTON`·`OTU_DELIVERY_METHOD`·`OTU_WITHDRAWAL_NOTICE`·`OTU_ANYONE_OPENS_NOTICE`·`FC_GROUP_TITLE`·`FC_CREATE_BUTTON`·`PAY_PROGRESS`·`PAY_ERROR` · `MATCH_INVITE_BUTTON` · `byKey(root, key)` · `allByKey` · `findMatchInvite(root, resultId)`. 구현 상수를 import 하지 않는다. `PAY_*` 는 `GL_KEYS` 에서 읽는다(미결 2) | read |
| `integration_test/acceptance/epic-20261102/support/copy.ts` | 신규 | 화면 명세 3절 값을 글자 그대로 옮긴 상수(아래 「문구 상수 목록」) · `RESTRICTION_SENTENCE = '열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다.'` · 머리 단언 함수 `assertCopyEqualsAdrConstants()`(동적 import 로 ADR 상수를 읽어 글자 비교. 스텁에서 실패) | read |
| `integration_test/acceptance/epic-20261102/support/fixtures.ts` | 신규 | `BIRTH_FIXTURE`(`1990-05-17`·`08:30`·`Seoul`. `BirthFixtureInput` 타입) · `BIRTH_FORBIDDEN_STRINGS`(`1990-05-17`·`19900517`·`1990.05.17`·`08:30`·`Seoul`. TC-026 용) · `NOW_ISO = "2026-11-02T10:00:00+09:00"` · `NOW` · `MEASUREMENT_ID = "G-TEST1234"` · `SITE_ORIGIN = "https://crossfate.app"` · `useFixedNow()` · `restoreClock()` | read |
| `integration_test/acceptance/epic-20261102/support/reading-count.ts` | 신규 | 결과 수 원천 대역 (가)~(마). `fixedSource(counts)`·`throwingSource(error?)`·`delayedSource(counts, ms)`(셋 모두 `calls` 를 센다). `readingCountSourceModuleOf(original)`(`vi.mock` 용 `{ ...original, getReadingCountSource: () => held() }`). `useReadingCountSource(source)`·`resetReadingCountDoubles()`. (라) `d1ReadingWorld()` = `sqliteD1()` 위 `createD1ReadingCountSource` 와 `seedD1(db, { personal, match })`. (마) `fileReadingWorld()` = `mkdtemp` 임시 폴더 위 `createFileReadingCountSource` 와 `seedFile(dir, counts)`·`removeWorld`. 시드는 id 목록(`readingIds`·`matchIds`)을 돌려준다(A7) | read |
| `integration_test/acceptance/epic-20261102/support/context-parts.ts` | 신규 | 문맥 조각. `englishOnConfig(original)`(global-launch `globalLaunchOnConfig` 재사용) · `stubEnglishEnv()` · 소유 쿠키 문맥 `useOwnerOf(resultId)`(open-to-unlock `sessionP([id])`·`useSession` 재사용) · `useStranger()`(빈 세션) · 그룹 기능 열림 `groupReleasedModuleOf(original)`(fortune-calendar `releaseModuleOf` 가 읽는 `useReleased(new Set(["week","year","group"]))`) · `resetContextParts()`. 모듈 대체 줄은 파일 머리 주석에 복사용으로 적는다(fortune-calendar `module-mocks.ts` 1~31행 선례) | read |
| `integration_test/acceptance/epic-20261102/support/ga4-count.ts` | 신규 | GA4 세기(테스트 계획 1절 「동의 문맥」). `countGa4Scripts()`(ㄱ: `src` 가 `https://www.googletagmanager.com/gtag/js` 로 시작하는 `script` 수) · `dataLayerCounts()`(ㄴ: `config`·`event` 첫 값 항목 수. `dataLayer` 가 없으면 0) · `installRequestCounters()` → `{ count(), restore() }`(ㄷ. A8) · `ga4Total()`(ㄱ+ㄴ+ㄷ) · `viewEventCount(name)`(ㄴ 가운데 둘째 값이 이름인 수) · `freshDocument()`(A9) · `clearAllCookies()` · `resetAnalyticsDoubles()`. `window` 가 있을 때만 동작한다 | read |
| `integration_test/acceptance/epic-20261102/support/checkout-flow.ts` | 신규 | 결제 흐름 대역. `recordingOpener(results, log?)`(`PaymentWindowOpener`. `calls` 와 인자 기록. 차례 응답. `log` 가 있으면 `{ kind: "opener.open" }` 를 한 배열에 쌓음) · `newStartCalls()` · `newStore()`(`createMemoryPurchaseStore([])`) · `createEventLog()`(대역 호출과 이동과 결제창 열기를 한 배열에 쌓고 앞뒤를 묻는 기록기) · `installLocationRecorder(log?)`(`assign`·`reload`·`replace` 기록. 나머지는 실제 `location` 에 위임. 미결 5) · `mountFlow(input)`(`checkoutFlowScreenElement` 호출. `locale: "ko"`·`renderCountry: "KR"` 기본값) · `PAID_RESULT`(`{ kind: "paid", paymentId }`) | read |
| `integration_test/acceptance/epic-20261102/env.test.ts` | 신규 | node 환경 확인 테스트(`env:` 접두 이름. TC-ID 없음). (a) `server-only` 대체 뒤 `@/server/home/reading-count` import. (b) `reading-count-source` 대체. (c) `new JSDOM(html)`. (e) `Date` 만 가짜 시계에서 `setTimeout` 완료. V3(Key 개수·중복·문구 상수·제한 사실 문장). 시드 도우미 건수. 대역 호출 수 | read |
| `test/acceptance/epic-20261102/support/shared.ts` | 신규 | 위 integration 지원 모듈 여섯(`checkout-flow` 는 batch 4 에서 한 줄 추가)과 `React`·`renderToHtml`(web-modules)·`found`(assert-helpers)를 다시 내보낸다 | read |
| `test/acceptance/epic-20261102/support/consent-render.ts` | 신규 | `renderWithConsent(element, { locale, initialConsent })`. `ConsentProvider`(`measurementId` 는 `MEASUREMENT_ID`. `siteOrigin` 은 `SITE_ORIGIN`)로 `main tabIndex={-1}`(페이지 요소)과 `CookieSettingsButton`(`label` = `getConsentMessages(locale).cookieSettings`)을 감싸 `@testing-library/react` `render` 로 그린다(A12). `installResizeObserverStub(height?)` | read |
| `test/acceptance/epic-20261102/env.test.tsx` | 신규 | jsdom 환경 확인 테스트. (d) 주소와 쿠키. (f) 버튼 누름. V2(세기 1·2·1 → 초기화 0. 쿠키 유지). `ResizeObserver` 대역. 기록 대역들(opener·location·이벤트 기록기) | read |

**import 만 하는 기존 모듈(고치지 않는다)**:
- `integration_test/acceptance/global-launch/support/{fixtures,keys,switch,dom}.ts`: `pendingOpener`·`scriptedOpener`·`GL_KEYS`·`globalLaunchOnConfig`·`stubGlobalLaunchEnv`·`restoreEnv`·`parseHtml`·`findByKey`
- `integration_test/acceptance/open-to-unlock/support/{web-modules,assert-helpers,sessions,page-env}.ts`: `React`·`renderToHtml`·`found`·`sessionP`·`useSession`·`resetSession`·`ownerCookieValue`·`nextHeadersModule`·`navigationHooks`·`libDbModule`
- `integration_test/acceptance/fortune-calendar/support/{module-mocks,holders}.ts`: `releaseModuleOf`·`useReleased`·`resetFortuneCalendar`
- `apps/web/lib/__tests__/sqliteD1.ts`: `sqliteD1`
- `apps/web/components/global-launch/__tests__/sale-screens.tsx`: `checkoutFlowScreenElement`과 입력 꼴 `CheckoutFlowScreenInput`(`product`·`subjectId`·`locale`·`renderCountry`·`store`·`opener`·`startCalls`)
- `apps/web/components/global-launch/payment-window.ts`: `PaymentWindowOpener`·`PaymentWindowResult` 타입
- `apps/web/server/purchases/memory-purchase-store.ts`: `createMemoryPurchaseStore`
- TASK-0a 스텁: `@/server/home/reading-count`·`reading-count-source`, `@/lib/analytics/{consent,client,measurement-id}`, `@/components/analytics/{ConsentProvider,CookieSettingsButton,messages}`, `@/lib/analytics/__tests__/gtag-probe`

**문구 상수 목록(글자 그대로 옮긴다)**: 값은 `context/TASK-1.md` 2~7절 표의 「문구」 칸 그대로이며 이 문서에 다시 적지 않는다. 상수 이름과 표 자리만 정한다.

| 상수(copy.ts) | 표 자리(`context/TASK-1.md`) |
|---|---|
| `HOME_COPY.ko.{introTitle,introLead,readingCountTemplate,readingCountExample}` · `HOME_COPY.ko.cards.{personal,group,match}.{name,desc}` | 2절: 소개 제목(ko)·시작 안내(ko)·결과 수 줄(ko 틀·예시)·개인/그룹/궁합 이름·설명(ko) |
| `HOME_COPY.en.{introTitle,introLead,readingCountTemplate,readingCountExample}` · `HOME_COPY.en.cards.{personal,match}.{name,desc}` | 2절: (en) 같은 행들. 그룹 카드는 en 에 없다 |
| `START_COPY.ko.group.{birthTitle,birthLead,slotHeading}` · `START_COPY.ko.match.{birthTitle,birthLead,slotHeading}` · `START_COPY.en.match.{birthTitle,birthLead,slotHeading}` | 3절(제목·안내)과 4절(시작 자리 제목) |
| `FOLD_COPY.{toggleClosed,toggleOpen,heading1,paragraph1,heading2,paragraph2,heading3,paragraph3,refundLink}` | 5절: 접힘 제목 둘·소제목·문단 셋·환불 정책 링크 |
| `CONSENT_COPY.{ko,en}.{text,privacyLink,accept,reject,cookieSettings,regionLabel}` | 6절 표와 영역 이름 줄(`aria-label`) |
| `PRIVACY_GA4_COPY.{ko,en}.{heading,effectiveDateTemplate,effectiveDateExample,h1..h5,processedItems,purpose,retention,transferLabels.{recipient,country,items,method},transfer.{recipient,country,items,method},withdrawal,cookieSettingsLink}` | 7절 전부 |
| `CHECKOUT_CONSENT_LABEL` · `CHECKOUT_PAY_BUTTON` | 5절: 동의 칸 문구·결제 버튼(지금 글). 접힌 문단 셋과 제한 사실 문장은 TC-014·017 이 쓴다 |
| `RESTRICTION_SENTENCE` | 5절·UXDR-0019 2절의 제한 사실 문장 |

`assertCopyEqualsAdrConstants()` 는 위 상수를 ADR 상수와 글자 비교한다. 비교 대상은 `HOME_MESSAGES_KO/EN`·`START_INTENT_MESSAGES`·`CHECKOUT_FOLD_MESSAGES_KO`·`CHECKOUT_RESTRICTION_SENTENCE_KO`(TASK-0a 스텁의 `@/components/...` 파일)와 `CONSENT_MESSAGES_KO/EN`(`@/components/analytics/messages`)·`getPrivacyGa4Messages`(`@/components/legal/PrivacyGa4Section`)다. 필드 이름은 스텁의 인터페이스(`HomeMessages`·`StartIntentMessages`·`CheckoutFoldMessages`·`ConsentMessages`·`PrivacyGa4Messages`)를 Read 로 읽고 맞춘다. 짝이 안 맞는 칸은 이 함수에서 고치지 않고 TASK-0b 에 알린다.

**Key 마흔둘(`brief.md` 5절 표에서 `uxkey:` 제거)**:
- 01 열셋: `intro_title`·`intro_lead`·`reading_count`·`card_list`·`card_personal`·`card_personal_name`·`card_personal_desc`·`card_group`·`card_group_name`·`card_group_desc`·`card_match`·`card_match_name`·`card_match_desc`
- 02 셋: `intent_form`·`intent_title`·`intent_lead`
- 03 둘: `start_slot`·`start_heading`
- 04 넷: `notice_fold`·`notice_toggle`·`refund_link`·`restriction_sentence`
- 05 여섯: `banner`·`banner_text`·`privacy_link`·`accept_button`·`reject_button`·`cookie_settings`
- 06 열넷: `ga4_section`·`ga4_heading`·`effective_date`·`processed_items`·`purpose`·`retention`·`transfer`·`transfer_recipient`·`transfer_country`·`transfer_items`·`transfer_method`·`withdrawal`·`withdrawal_text`·`cookie_settings_link`

합 13+3+2+4+6+14 = 42 로 task N절과 같다. 레지스트리 사본이 입력에 없어 따른 쪽은 brief 5절이다(미결 3).

**손대지 말 것**: `vitest.config.ts`·`package.json`·`apps/web/**`(시그니처 확인 읽기만)·앞 에픽 지원 모듈과 시험(`integration_test/acceptance/{open-to-unlock,fortune-calendar,global-launch,seo-geo-aeo}/**`·`test/acceptance/{…}/**`)·`.github/**`·TC 본문과 골든 파일(`__golden__/` 은 TASK-0b 몫). `test/acceptance/epic-20261102/` 아래 이 task 가 만드는 시험 파일은 `env.test.tsx` 하나뿐이다.

## 3. Commit 로드맵

1 책임 ≤ 1 commit 이다. batch 마다 파일이 5개 이하이고 새 줄은 200줄 안팎을 목표로 한다. 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고치는 batch 는 없다. 이 task 의 코드는 시험 도움 모듈이고 제품 판정이 아니다. 그래도 `env:` 테스트가 도움 모듈의 동작(세기·시드·기록)을 직접 단언하므로 각 batch 의 검증 칸에 그 테스트 파일을 적고 포함 파일에도 넣었다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | Key 상수·문구 기대값·픽스처와 시계 | `integration_test/acceptance/epic-20261102/support/keys.ts` · `integration_test/acceptance/epic-20261102/support/copy.ts` · `integration_test/acceptance/epic-20261102/support/fixtures.ts` · `integration_test/acceptance/epic-20261102/env.test.ts`(V3 단언과 (c)(e) 두 개를 먼저 둔다) | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261102-TASK-0a`. 추가로 `corepack pnpm test integration_test/acceptance/epic-20261102` 에서 `env:` 가 통과한다. 키 개수 42·중복 0·문구 상수 빈 문자열 0·제한 사실 문장 일치를 단언한다 |
| 2 | 결과 수 원천 대역과 시드 그리고 문맥 조각 | `integration_test/acceptance/epic-20261102/support/reading-count.ts` · `integration_test/acceptance/epic-20261102/support/context-parts.ts` · `integration_test/acceptance/epic-20261102/env.test.ts`((a)(b)와 대역·시드 단언 추가) | `gate_verify.sh` 같은 명령. 추가로 `corepack pnpm test integration_test/acceptance/epic-20261102`. 시드 단언은 스텁을 거치지 않고 `select count(*)` 와 `store.json` 키 수로 센다 |
| 3 | GA4 요청 세기·새 문서 초기화·동의 감쌈 | `integration_test/acceptance/epic-20261102/support/ga4-count.ts` · `test/acceptance/epic-20261102/support/shared.ts` · `test/acceptance/epic-20261102/support/consent-render.ts` · `test/acceptance/epic-20261102/env.test.tsx`((d) 주소·쿠키와 V2) | `gate_verify.sh` 같은 명령. 추가로 `corepack pnpm test test/acceptance/epic-20261102`. V2 의 손으로 만든 상태(`script` 1·`dataLayer` 2·GA4 `fetch` 1)가 1·2·1 이고 초기화 뒤 0 이며 쿠키가 남는다 |
| 4 | 결제 흐름 대역과 이동 기록 | `integration_test/acceptance/epic-20261102/support/checkout-flow.ts` · `test/acceptance/epic-20261102/support/shared.ts`(re-export 한 줄) · `test/acceptance/epic-20261102/env.test.tsx`((f) 버튼 누름과 기록기·opener·location 대역과 `ResizeObserver` 대역) | `gate_verify.sh` 같은 명령. 추가로 `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 `env:` 전부 통과. 앞 에픽 `env:` 와 인수 시험이 base 와 같은 결과. V4 확인용 `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 의 파일 목록에 `epic-20261102` 가 0건 |

커밋 메시지 초안(`<type>: <한국어 요약>`. 본문은 `- ` 목록. 끝에 `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`):

1. `test: epic-20261102 Key 상수와 문구 기대값과 픽스처를 지원 모듈로 둠`
2. `test: 결과 수 원천 대역과 시드 도우미와 문맥 조각을 지원 모듈로 둠`
3. `test: GA4 요청 세기와 새 문서 초기화와 동의 감쌈을 지원 모듈로 둠`
4. `test: 결제 흐름 대역과 이동 기록 대역을 지원 모듈로 둠`

## 4. 검증 매핑

V 문구는 `tasks/TASK-0d.md` 4절 원문이다. 게이트가 둘인 V1 은 행을 나눴다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1·2 | integration | `integration_test/acceptance/epic-20261102/env.test.ts`(node)의 `env:` 테스트. (a) `server-only` 대체 뒤 `apps/web/server/home/reading-count` 가 import 되어 `getHomeReadingCount` 가 함수다. (b) `vi.mock` 으로 `reading-count-source` 의 `getReadingCountSource` 를 대역으로 바꾸고 불러 값이 대역 것이다. (c) `new JSDOM(html).window.document` 에서 `[data-ux-key="x"]` 를 찾는다. (e) `vi.useFakeTimers({ toFake: ["Date"] })` 아래 `setTimeout(…, 10)` 이 실제로 끝나고 `Date.now()` 는 가짜다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 `env:` 테스트가 모두 통과한다. 확인하는 것: (a) `vi.mock('server-only', () => ({}))` 뒤 `apps/web/server/home/reading-count` 를 import 할 수 있다, (b) `vi.mock` 으로 `reading-count-source` 의 `getReadingCountSource` 를 대역으로 바꿀 수 있다, (c) node 파일에서 `new JSDOM(html).window.document` 로 `[data-ux-key="x"]` 를 찾는다, (d) jsdom 파일에서 주소를 `https://crossfate.app/` 로 두고 `document.cookie = '_ga=1; Domain=crossfate.app; Path=/'` 가 읽힌다, (e) `vi.useFakeTimers({ toFake: ['Date'] })` 아래에서 `setTimeout(…, 10)` 이 실제로 끝난다, (f) jsdom 파일에서 `@testing-library/react` 로 버튼을 렌더하고 누름이 처리된다. <!-- style-exempt: task V 원문 인용 --> |
| V1 | 3·4 | widget | `test/acceptance/epic-20261102/env.test.tsx`(jsdom)의 `env:` 테스트. (d) jsdom 주소를 `https://crossfate.app/` 로 두고 쿠키를 쓴 뒤 `document.cookie` 가 `_ga=1` 을 담는다. (f) `render` 로 버튼을 그리고 `fireEvent.click` 뒤 바뀐 글을 본다. 같은 파일에서 `installLocationRecorder`·`recordingOpener`·`createEventLog`·`installResizeObserverStub` 가 기록하는지 본다 | 위와 같음 |
| V2 | 3 | widget | `env.test.tsx`: `document.head` 에 `src` 가 `https://www.googletagmanager.com/gtag/js?id=G-TEST1234` 인 `script` 하나를 만든다. `window.dataLayer` 에 `["config", …]` 와 `["event", "home_view", …]` 둘을 넣는다. `installRequestCounters()` 아래 `fetch("https://www.google-analytics.com/g/collect")` 를 한 번 부른다. 단언은 (ㄱ)=1 (ㄴ)=2 (ㄷ)=1 합 4 `viewEventCount("home_view")`=1 이다. 이어 `document.cookie` 에 `analytics_consent=granted` 를 넣고 `freshDocument()` 를 부른다. 뒤에 셋이 0 이고 합 0 이며 `window.gtag`·`window.dataLayer` 가 정의되지 않고 쿠키는 그대로 남는다 | 지원 모듈 확인 테스트(`env:` 접두)가 GA4 세기 도우미에 손으로 만든 상태(`script` 요소 하나, `dataLayer` 에 `config`·`event` 둘, GA4 주소 `fetch` 하나)를 주면 (ㄱ)·(ㄴ)·(ㄷ) 이 1·2·1 이고, 「새 문서처럼 초기화」 뒤 셋이 0 이며 쿠키는 남는 것을 단언하고 통과한다(세기 도우미가 늘 0 을 내 거짓 통과하는 일을 막는다). <!-- style-exempt: task V 원문 인용 --> |
| V3 | 1 | integration | `env.test.ts`: `EPIC_KEY_NAMES.length` 가 42 이고 `new Set(Object.values(EPIC_KEYS)).size` 도 42(중복 0)다. 모든 값이 `ux.epic_20261102.NN.` 꼴이다. 문구 상수를 평탄화해 빈 문자열이 0개다. `RESTRICTION_SENTENCE` 가 `'열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다.'` 와 같다. `MATCH_INVITE_BUTTON` 이 비지 않고 `EPIC_KEYS`·기존 Key 와 겹치지 않는다 | 지원 모듈 확인 테스트가 Key 상수 개수(이 에픽 Key 마흔둘)와 중복 0, 문구 기대값 상수에 빈 문자열이 0이고 제한 사실 문장 상수가 위 문장과 같은 것을 단언하고 통과한다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 4 | static | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 를 돌려 종료 코드 0 과 실행 파일 목록에 `epic-20261102` 경로가 0건임을 확인한다. `gate_verify.sh` 가 같은 명령(CIC-0001)을 포함한다 | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다. |
| V5 | 1·2·3·4 | static | `git diff --name-only origin/epic/epic-20261102...HEAD` 를 2절 표와 맞춰 본다. 허용 경로는 `test/acceptance/epic-20261102/**`·`integration_test/acceptance/epic-20261102/**`·`.planning/epics/epic-20261102/impl/TASK-0d.md` 다 | `git diff --name-only origin/epic/epic-20261102...HEAD` 가 `test/acceptance/epic-20261102/**`·`integration_test/acceptance/epic-20261102/**` 와 이 task 의 구현 문서 밖의 경로를 담지 않는다. |

V5 주의: 이 브랜치는 epic root 에 아직 머지되지 않은 TASK-0a 위에 있다. 그래서 `origin/epic/epic-20261102...HEAD` 에는 TASK-0a 의 `apps/web/**` 변경이 섞여 보인다. 이 task 의 변경분만 보려면 `git diff --name-only origin/feat/epic-20261102-TASK-0a...HEAD` 로 읽는다. 두 기준을 PR 본문에 적는다. TASK-0a 가 머지된 뒤에는 원문 명령이 그대로 선다.

## 5. 리스크·트레이드오프

- 리스크 1. `location` 기록 대역(미결 5). jsdom 의 `window.location` 은 재정의가 안 되는 속성이라 `vi.spyOn(window.location, "assign")` 이 던질 수 있다. 대응은 처음부터 `vi.stubGlobal("location", Proxy)` 로 쓰는 것이다. `env:` 가 기록·읽기 위임·복원 셋을 먼저 본다. 이 대역이 서는지가 TC 023·027·031·032·035·038 의 전제라 batch 4 의 가장 중요한 단언이다.
- 리스크 2. 대역과 TASK-0a 스텁이 모두 비어 있어 거짓 통과가 끼기 쉽다. 대응으로 모든 세기 도우미에 「0 아닌 입력 → 0 아닌 출력」 대조 `env:` 를 둔다(V2 의 1·2·1, 시드 건수, 대역 `calls` 증가, `createEventLog` 의 순서). 스텁 컴포넌트가 아무것도 그리지 않아도 이 대조는 손으로 만든 상태를 쓰므로 선다.
- 리스크 3. 공용 타입 fan-in. 이 task 는 `apps/web/**` 의 export 를 수정하지 않고 import 만 한다(수정 대상 export 0). graphify skip 사유: worktree 에 `graphify-out/graph.json` 이 없고 변경이 신규 파일뿐이다.
- 리스크 4. `server-only` 대체 키(미결 4). 한 줄만 걸면 `This module cannot be imported from a Client Component module` 로 실패한다. 대응으로 `env:` 파일 머리에서 두 줄을 건다. TASK-0b 가 TC 파일 머리에 같은 두 줄을 복사하도록 `context-parts.ts`·`reading-count.ts` 머리 주석에 복사용 줄을 적는다.
- 리스크 5. 시드 크기(TC-008 의 1,200+40건과 TC-029 의 1,000건). 대응으로 D1 은 `db.batch` 한 번 파일은 `store.json` 한 번 쓰기(A7)로 둔다. 건당 `saveReading` 은 쓰지 않는다. 도우미가 만든 건수는 `env:` 가 SQL `count(*)` 와 JSON 키 수로 직접 센다. 실제 `createD1ReadingCountSource` 가 센 값과의 일치는 TASK-0b 의 TC-008 이 본다.
- 리스크 6. 앞 에픽 지원 모듈 의존. `GL_KEYS`·`globalLaunchOnConfig`·`sessionP` 등 import 대상이 바뀌면 이 지원 모듈이 깨진다. 대응으로 import 목록을 2절에 고정하고 `env:` 가 각 재사용 조각을 한 번씩 호출해 확인한다. 앞 에픽 지원 모듈은 고치지 않는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있다는 것 자체가 미실행 신호이므로 `_N/A_` 로 채우지 않는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 (c)(e) 충족 · integration `integration_test/acceptance/epic-20261102/env.test.ts`: JSDOM 의 `[data-ux-key="x"]` 찾기와 `Date` 만 바꾼 시계 아래 `setTimeout` 10ms 완료. V3 충족 · integration 같은 파일: Key 이름 42(화면별 13·3·2·4·6·14)·값 중복 0·`ux.epic_20261102.NN.` 꼴·`MATCH_INVITE_BUTTON` 겹침 0·문구 상수 평탄화 93개에 빈 문자열 0·`RESTRICTION_SENTENCE` 글자 일치. `gate_verify.sh` 5개 green(`GATE_VERIFY_RESULT=green checks=5`). V5 는 batch 4 몫 | skip: 새 파일뿐이고 `apps/web/**` export 변경 없음(worktree 에 graphify-out/graph.json 도 없다) | 해당 없음: 이 batch 단독 변이는 안 했다. 시드 변이는 batch 2 칸 | 테스트: integration_test/acceptance/epic-20261102/env.test.ts ← V1(c)(e)·V3 — 케이스 14개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0 (나머지 10개는 지원 모듈 동작 확인)<br>테스트 이름: 제목 14개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 14개 = 케이스 14개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 (a)(b) 충족 · integration 같은 파일: `server-only` 두 줄 대체 뒤 `@/server/home/reading-count` 의 `getHomeReadingCount` 가 함수이고 `reading-count-source` 대체 뒤 `getReadingCountSource` 가 고른 대역의 값을 낸다. 시드는 스텁을 거치지 않고 `select count(*)` 1,240/40 과 `store.json` 키 수 7/3 으로 셈. `gate_verify.sh` 5개 green(`GATE_VERIFY_RESULT=green checks=5`). V5 는 batch 4 몫 | skip: 새 파일뿐이고 `apps/web/**` export 변경 없음(worktree 에 graphify-out/graph.json 도 없다) | `seedD1` 의 `db.batch([...readings, ...matches])` 를 `db.batch([...readings])` 로 깨뜨림 → `expected [ 1240, +0 ] to deeply equal [ 1240, 40 ]` 로 시드 시험 1건이 빨개짐 → 복구 후 28건 통과 | 테스트: integration_test/acceptance/epic-20261102/env.test.ts ← V1(a)(b) — 케이스 14개(batch 2 추가분) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0 (나머지 12개는 대역·시드·문맥 조각 동작 확인)<br>테스트 이름: 제목 14개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 14개 = 케이스 14개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 (d) 충족 · widget `test/acceptance/epic-20261102/env.test.tsx`: 주소를 `https://crossfate.app/` 로 둔 jsdom 에서 `_ga=1; Domain=crossfate.app; Path=/` 쿠키가 읽힌다(주소는 파일 머리 `@vitest-environment-options` 로 지정). V2 충족 · widget 같은 파일: 손으로 만든 상태(`script` 1·`dataLayer` config+event 2·GA4 주소 `fetch` 1)에서 세기 1·2·1 합 4 와 `viewEventCount("home_view")` 1. 새 문서처럼 초기화 뒤 셋 0·`window.gtag`·`dataLayer`·`ga-disable-*` 없음·`analytics_consent=granted` 쿠키 유지. `renderWithConsent` 는 스텁에서 빈 화면이라 `env:` 에 넣지 않았다(task N절). `gate_verify.sh` green. 참고: typecheck 는 `test/`·`integration_test/` 아래 파일을 보지 않는다(`apps/web/tsconfig.json` 의 include 가 `apps/web` 안뿐이다) | skip: 새 파일뿐이고 `apps/web/**` export 변경 없음. graphify-out/graph.json 도 없다 | `countGa4Scripts` 가 늘 0 을 내도록 깨뜨림(`.length * 0`) → `AssertionError: expected +0 to be 1` 로 세기 시험 1건이 빨개짐 → 복구 후 41건 통과 | 테스트: test/acceptance/epic-20261102/env.test.tsx ← V1(d)·V2 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (나머지는 지원 모듈 동작 확인)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V 대응(GA4 주소가 아닌 fetch 가 세지 않는 대조 1개 포함)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 (f) 충족 · widget 같은 파일: `@testing-library/react` 로 그린 버튼을 `fireEvent.click` 하면 글이 `Pay now 1` 로 바뀐다. 문서 미결 5 충족 · widget 같은 파일: 전역 `location` 을 빈 객체 프록시로 갈아 끼워 `assign`·`replace`·`reload` 가 기록되고(`window.location.assign` 으로 불러도 기록) `href`·`origin` 읽기는 실제 값 그대로이며 `restore` 뒤 `window.location` 이 원래 객체다. 그 외 결제창 대역(`recordingOpener`)·기록기(`createEventLog`) 순서·`ResizeObserver` 대역이 기록한다. `gate_verify.sh` green(`GATE_VERIFY_RESULT=green checks=5`. 첫 회차는 무관한 `usd-reference-pages.test.tsx` 1건이 `Unexpected end of JSON input` 으로 실패했고 다시 돌려 통과). V4: 게이트의 테스트 명령이 `--exclude '**/acceptance/**'` 라 이 task 파일은 목록 밖이다. V5 는 메인이 `git diff --name-only` 로 본다 | skip: 새 파일뿐이고 `apps/web/**` export 변경 없음. graphify-out/graph.json 도 없다 | 해당 없음: 이동 기록 대역의 첫 시도(실제 `location` 을 프록시 대상으로 삼음)가 `'get' on proxy: property 'assign' is a read-only and non-configurable` 로 빨갛게 나온 것을 고쳐 빈 객체 대상으로 바꿈. 별도 변이는 안 했다 | 테스트: test/acceptance/epic-20261102/env.test.tsx ← V1(f)·미결 5 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 1 (나머지 7개는 대역·기록기 동작 확인)<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 수정 | 리뷰 지적 6건 처리: GA4 요청 대역 세 경로(sendBeacon·XHR open·Image src/setAttribute)의 세기 단언 추가, `restore()` 멱등(`slice().reverse()`·한 번 걷으면 건너뜀), `location.href` 대입 기록(이동 안 함), `resetLocationRecorder`·`resetResizeObserverStub` 추가와 shared.ts 다시 내보내기, `BIRTH_FORBIDDEN_STRINGS` URL 인코딩 변형 추가, `countSeededFile` 주석 정정. 인수 시험 명령 48건 green. `gate_verify.sh` green(`GATE_VERIFY_RESULT=green checks=5`) | skip: `apps/web/**` 변경 없음 | sendBeacon 대역의 `hit(args)` 를 일시 제거하자 `env: sendBeacon …` 이 `expected +0 to be 1` 로 빨개졌고 복구해 green | 테스트: test/acceptance/epic-20261102/env.test.tsx ← 리뷰 수정 — 새 케이스 7개<br>테스트 이름: `env: sendBeacon 을 GA4 주소로 부르면 (ㄷ) 이 1 늘고 GA4 아닌 주소면 늘지 않는다`, `env: XMLHttpRequest open 을 GA4 주소로 부르면 (ㄷ) 이 1 늘고 GA4 아닌 주소면 늘지 않는다`, `env: Image 의 src 대입과 setAttribute src 를 GA4 주소로 부르면 (ㄷ) 이 각각 늘고 GA4 아닌 주소면 늘지 않는다`, `env: 대역을 걷는 restore 를 두 번 불러도 원래 전역이 그대로 남는다`, `env: location.href 에 주소를 대입하면 href 로 기록되고 실제로 이동하지 않는다`, `env: resetLocationRecorder 를 부르면 겹쳐 놓은 대역까지 한 번에 걷혀 원래 location 이 남는다`, `env: resetResizeObserverStub 를 부르면 겹쳐 놓은 대역까지 한 번에 걷혀 ResizeObserver 가 없다`<br>케이스 판단: 대역 동작 확인 7개, 판정 로직 없음<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- Key 마흔둘 출처는 `brief.md` 5절 표(5.1~5.6)에서 `uxkey:` 를 뗀 값이다. 레지스트리 `ux/keys.md` 는 입력 사본에 없어 대조하지 못했다(미결 3). 5절 표 수는 13·3·2·4·6·14 로 task N절과 같다.
- 그룹 기능 단계 표지(`group` 열림)의 운영 값은 저장소로 확인할 수 없다(`impl/TASK-0a.md` 행 6). 시험은 `release.ts` 대체로 켠다. `context-parts.ts` 의 `groupReleasedModuleOf` 가 그 조각이다.
- 소유 쿠키는 `server/groups/result-group-area.ts` 가 소유 쿠키의 결과 id 로 그룹 자리를 낸다(`impl/TASK-0a.md` 행 5). 테스트 계획 1절의 `request-cookie`·`creatorCookieHeader` 는 Source 에 이 이름으로 없다(Grep 0건). 그래서 open-to-unlock `sessions.ts` 의 `sessionP([id])`·`useSession`·`ownerCookieValue` 로 같은 효과를 낸다. TASK-0b 가 TC 에서 쓸 때 `nextHeadersSessionModule` 대체 줄을 같이 복사해야 한다.
- 미결 1~5 중 TC 를 막을 수 있는 것은 5번뿐이다. 1~4번은 상수 한 줄과 PR 본문 기재로 닫힌다.
