<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: draft
epic-key: global-launch
task-id: TASK-0b
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/tasks/TASK-0b.md
  - .planning/epics/global-launch/context/TASK-0b.md
  - .planning/epics/global-launch/context/TASK-0a.md
  - .planning/epics/global-launch/context/TASK-6.md
  - .planning/epics/global-launch/context/TASK-11.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0b 테스트 계획의 자동 TC 45개를 인수 테스트로 쓰고 TASK-0a 스텁 대상으로 컴파일되며 assertion 으로 실패하는지 확인한다

## 판정 요약

BLOCKER 는 없다. 다만 스텁 위에서 본문이 그냥 통과하는 TC 가 둘 있어 미결 사안에 올렸다.

- 만드는 것: 지원 모듈 넷(`integration_test/acceptance/global-launch/support/{keys,render,store}.ts`와 `test/acceptance/global-launch/support/widget.ts`). integration 테스트 파일 16개(TC 39개). widget 테스트 파일 4개(TC 6개). 15개 batch 로 나눈다. TASK-0d 의 지원 모듈과 `env.test.*` 는 고치지 않는다.
- 지금 판정할 것:
  1. 셈 도우미·영어 상수 머리 단언을 `beforeEach` 나 `beforeAll` 이 아니라 `afterEach` 에 둔다. 원문 위치: 테스트 계획 1절 "먼저 단언한다"와 `switch.ts` 머리 주석의 `beforeAll` 권고. 이유는 둘이다. 머리 단언이 먼저 던지면 본문이 한 번도 돌지 않아 본문의 TypeError·import 결함이 구현 task 의 green 단계에서야 드러난다. `afterEach` 면 본문이 먼저 돌아 스텁 위 컴파일·예외를 V2 가 잡고 본문이 우연히 통과하는 TC 도 머리 단언에서 빨갛게 된다. `beforeAll` 의 실패는 vitest 가 건너뜀으로 적을 수 있어 쓰지 않는다. batch 2 에서 `afterEach` 실패가 실패로 집계되는지 실측한다.
  2. TC-global-launch-046 의 문의처 부분 문자열 검사. `KR.ko.json` 환불 정책 본문에는 값이 아니라 `{email}` 자리표시자가 있다(`context/TASK-0a.md` 4절 13행). 그대로 두면 이 검사가 구현 뒤에도 실패한다. TASK-0a 대응표가 "TASK-0b 가 정함" 으로 넘겼으므로 이렇게 정한다. 각 JSON 의 환불 정책 문서 문자열 가운데 `getRefundContact()` 값 또는 `{email}` 자리표시자를 담은 것이 하나 이상이어야 한다. 자리표시자 쪽은 이 에픽 전 `lib/legal.ts` 의 `CONTACT_EMAIL` 이 `getRefundContact()` 와 같은 값인지 함께 단언한다. 원문 위치: TC-global-launch-046 관측 결과 끝 문장.
  3. TC-global-launch-007 의 체크리스트 마크다운 픽스처 열 구성. 입력 사본에는 "6절 체크리스트 표" 라고만 있고 열 이름·순서가 없다. `| 항목 | 상태 | 확인 시각 | 근거 |` 로 가정하고 픽스처를 한 함수(`checklistMarkdown`)에 모은다. 구현 task 의 실제 열과 다르면 이 함수 한 곳만 고친다.
- 남은 위험:
  - TC-global-launch-026·031 은 스텁 위에서 본문이 통과한다(미결 표). 머리 단언 덕에 지금은 빨갛지만 계획 쪽 결함이다.
  - 구현 task 가 `hangulCount`·`visibleText`·`payButtonCount` 를 채운 뒤의 거짓 통과·거짓 실패는 이 task 에서 볼 수 없다.
  - `verify_gate_mapping.py global-launch TASK-0b` 가 `GATE_MAPPING=skipped`(형식 밖: task 「검증 기준」에서 `V{n}` 항목을 못 읽음)로 끝났다. 판정을 안 한 것이라 통과로 세지 않고 4절의 V1~V5 전수와 게이트 값(integration·widget·static)을 손으로 확인했다.
  - 페이지 렌더 TC 는 `@/lib/db` 를 open-to-unlock 의 메모리 대역으로 바꾼다. 어떤 id 로 물어도 같은 저장 결과(`1990-05-15`)가 나와 생년월일 입력이 결과에 반영되는지는 TC-002·023 이 못 본다. 구현 task 가 `createFreeResultForTest` 와 함께 판단한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-global-launch-026(SA·QA·CN 차단 응답이 en·ko·스위치 끔에서 같음)의 본문이 스텁에서 통과한다. 차단 판정은 이 에픽 전부터 있던 동작이라 스텁 `entryResponseForTest` 가 이미 같은 `Response` 를 낸다 | S3 테스트 계획 담당(`plan-qa-04` 상류 결함) | 링크 줄에 `baseline: green` 을 달거나 en 경로가 새 진입 경로를 지났다는 새 관측을 더한다. 그때까지 red 는 머리 단언이 만든다 |
| TC-global-launch-031(연 달러 결제·기간 지난 달러 결제의 환불 거절)의 본문이 스텁에서 통과한다. `decideRefund`·`runRefund` 판정은 바뀌지 않는 것이 이 에픽 결정이라 엑심베이 행도 지금 코드에서 거절된다 | S3 테스트 계획 담당 | 위와 같다. 거절 결과가 통화 USD 행을 읽었다는 새 관측을 더하거나 `baseline: green` 을 단다 |

## 1. 가정·전제

- A1: QA 역할이라 `apps/web/**` 를 쓰지 않는다. 읽는 것은 TASK-0a 스텁의 시그니처와 시험 진입점 선언뿐이다. 기대값은 테스트 계획·ADR 6절 사본·화면 명세 3절 사본에서만 가져오고 구현 로직을 따라 적지 않는다.
- A2: 새 화면을 띄우는 task 가 아니라 컨테이너 대안 검토는 해당 없다. 결함 수정 task 도 아니라 근본 원인 표를 뺐다. 디자인/UI 명세 표가 없어 UI task 가 아니다.
- A3: 모든 TC 테스트는 아래 공통 규칙을 따르고 batch 1 의 지원 모듈이 이 규칙을 코드로 담는다.
  - 이름: `it('TC-global-launch-NNN …')`. 한 TC 에 `it` 이 여럿이어도 앞머리는 같다. 구현 상수로 `it.each` 를 만들지 않는다. 스텁 상수가 `[]` 라 테스트가 0개가 되어 TC 가 사라진다. 반복은 `it` 안에서 독립 표로 돈다.
  - 예외 감싸기: 스텁이 던질 수 있는 호출은 `settle`(open-to-unlock `assert-helpers.ts`)로 감싸고 `expect(result.ok, 사유).toBe(true)` 로 시작한다. 던지는 곳은 넷이다. (a) `checkoutScreenElement` 에 `locale: 'en'` 을 넘기면 꺼진 로케일이라 던진다. (b) `MemoryPurchaseStore` 의 `createPending`·`markSettled`·`markSettleFailed` 는 `not implemented` 를 던진다(TC-015 의 직접 호출). (c) `GLOBAL.en.json`·`global-en-clauses.json` 은 아직 없어 읽으면 ENOENT 다. (d) 빈 id 로 부른 페이지 렌더는 `notFound` 를 던진다.
  - 구매 만들기: 스텁 `startCheckoutForTest` 는 `ready` 를 내지 않는다. 구매가 필요한 TC 는 `makeEximbayPurchase`(store.ts)가 먼저 `status === 'ready'` 를 단언한 뒤 읽는다. 값이 없어 `undefined.purchaseId` 로 TypeError 가 나는 일을 막는다.
  - 조회: `querySelector` 결과는 `found()` 로 null 을 단언한 뒤 읽는다. 비동기 갱신은 `waitFor(() => expect(…))` 안에 `expect` 만 둔다. 요소를 못 찾았다는 오류는 assertion 이 아니다. `waitFor` 제한은 1000ms 이하다.
  - 제한 시간: 렌더가 많은 파일(eu-uk-block·english-pages·offer-area·checkout-price)은 파일 머리에 `vi.setConfig({ testTimeout: 120_000 })` 를 둔다(open-to-unlock `report-view.test.ts` 선례).
  - 머리 단언(판정 1): 파일마다 `afterEach(restoreEnv)` 를 먼저 등록하고 이어서 `afterEach(() => expectHeads({ … }))` 를 등록한다. `expectHeads` 는 안에서 `stubGlobalLaunchEnv()` 를 다시 불러 등록 순서에 기대지 않는다. 담는 단언은 `payButtonCount` 조각 2·0 / `hangulCount` 세 값 / `isLocaleEnabled('en')` / `globalLaunch: false` 대조값(국내 채널·KRW·`domesticPriceKrw`) / Key 문자열 대조 / 영어 값 상수와 ADR 6절 상수 일치 가운데 그 파일이 쓰는 것이다. `isLocaleEnabled('en')` 은 모든 파일이 담는다. 각 파일 머리 주석 한 줄에 `payButtonCount`·`hangulCount('Life 원 Flow')`·`isLocaleEnabled('en')` 를 글자 그대로 적어 V5 의 rg 가 파일마다 맞게 한다.
  - 환경: integration 파일 머리에 `process.env.TZ = 'UTC'`. `vi.mock("server-only")` 두 줄과 `@/i18n/config` 대체 줄은 `switch.ts` 머리 주석에서 복사한다. 페이지·결제 화면을 렌더하는 파일은 open-to-unlock `page-env.ts` 머리 주석의 `next/headers`·`next/navigation`·`next/cache`·`next/og`·`@/lib/db` 대체 다섯 줄과 `@/app/actions` 대체(`confirmPayment`·`unlockReport` 빈 함수)를 더한다.
  - 영어 값 상수: `keys.ts` 가 화면 명세 3절 영어 값(brief 5절과 `context/TASK-0b.md` 3절)을 `SPEC_EN` 으로 옮기고 ADR 상수(`SALE_MESSAGES_EN`·`OPEN_STEP_MESSAGES_EN`·`OPEN_STEP_CHECKOUT_MESSAGES_EN`·`CHECKOUT_PAYMENT_MESSAGES_EN`·`UNCONFIRMED_MESSAGES_EN`·`UNCONFIRMED_MESSAGES_KO`·`COMMON_ENGLISH_LEGAL_MESSAGES`)와 글자 그대로 같은지 `expectHeads` 가 견준다. 스텁 상수는 빈 문자열이라 여기서 assertion 으로 빨개진다.
  - Key 이중 상수: 이 에픽 Key 는 `GL_KEYS`(레지스트리 문자열 `ux.global_launch.NN.element`)와 `uxKeyGL(screen, element)` 결과를 함께 두고 같은지 `expectHeads` 가 단언한다. open-to-unlock Key(`ux.open_to_unlock.01|02|03|04.*`)는 레지스트리 문자열로 찾는다.
- A4: TC-global-launch-033 의 국내 키 이름은 `PORTONE_CHANNEL_KEY` 다. `context/TASK-0a.md` 4절 5행과 TASK-0a 대응표 5행(`lib/payment/config.ts`)이 같은 값이라 대응표가 다르지 않다. 테스트 계획 원문대로 키 하나만 주고 쓴다. `getPortOneConfig` 가 `PORTONE_STORE_ID` 도 필수로 읽는 구현이면 (a) 의 첫 두 호출이 던진다. 그때는 계획 쪽 결함으로 보고한다(5절 리스크 3).
- A5: TC-global-launch-037 의 ko 진행·실패 문구는 이 에픽 전 값과 같아야 한다. 기대값은 `getCheckoutPaymentMessages('ko')` 가 아니라 이 에픽 전 파일에서 읽는다. 실패 문구는 `apps/web/i18n/ko/ui.json` 의 `payFailedNote` 다. 진행 문구는 `apps/web/components/premium/checkout-busy.ts` 의 `checkoutBusyMessage` 가 읽는 사전 값이다. 워커가 두 파일을 Read 해 키를 확정한다(두 파일 실재 확인함). 사전에 진행 문구가 없으면 판정 요약에 올려 blocked 로 돌린다.

## 2. 영향 파일

새 파일은 모두 이 task 가 만든다(작성 전이라 아직 없다). 쓰는 범위는 `test/acceptance/global-launch/**`·`integration_test/acceptance/global-launch/**`·이 문서뿐이다. 아래 "읽기만" 파일은 Read 로 실재를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/global-launch/support/keys.ts` | 신규 | `GL_KEYS`·open-to-unlock Key 상수·`SPEC_EN`(화면 명세 3절 영어 값)·`expectHeads` | read |
| `integration_test/acceptance/global-launch/support/render.ts` | 신규 | 페이지 렌더(`settle` 로 감쌈)·`<html lang>`·Key 찾기·`visibleText` 조합 도우미와 페이지 환경 대체 줄 안내 | read |
| `integration_test/acceptance/global-launch/support/store.ts` | 신규 | `makeEximbayPurchase`(ready 단언 뒤 구매 읽기)와 나라 표 곱하기 도우미 | read |
| `test/acceptance/global-launch/support/widget.ts` | 신규 | widget 파일이 쓰는 `renderFlow`·`pressPay`·`checkConsent` 도우미와 `keys.ts` 다시 내보내기 | read |
| `integration_test/acceptance/global-launch/access-classify.test.ts` | 신규 | TC-021·022 | read |
| `integration_test/acceptance/global-launch/entry-routing.test.ts` | 신규 | TC-026·035·036·041 | read |
| `integration_test/acceptance/global-launch/message-keys.test.ts` | 신규 | TC-004·005 | read |
| `integration_test/acceptance/global-launch/launch-checklist.test.ts` | 신규 | TC-007 | read |
| `integration_test/acceptance/global-launch/eximbay-settle.test.ts` | 신규 | TC-013·014·015·046 | read |
| `integration_test/acceptance/global-launch/start-checkout.test.ts` | 신규 | TC-011·020·033 | read |
| `integration_test/acceptance/global-launch/start-outcome.test.ts` | 신규 | TC-034·048 | read |
| `integration_test/acceptance/global-launch/checkout-price.test.ts` | 신규 | TC-009·032·040 | read |
| `integration_test/acceptance/global-launch/offer-area.test.ts` | 신규 | TC-010·023·024·025 | read |
| `integration_test/acceptance/global-launch/eu-uk-block.test.ts` | 신규 | TC-019·042 | read |
| `integration_test/acceptance/global-launch/english-pages.test.ts` | 신규 | TC-001·002·003·006 | read |
| `integration_test/acceptance/global-launch/report-slot-en.test.ts` | 신규 | TC-016 | read |
| `integration_test/acceptance/global-launch/unconfirmed-report.test.ts` | 신규 | TC-045 | read |
| `integration_test/acceptance/global-launch/legal-en.test.ts` | 신규 | TC-027·028·029 | read |
| `integration_test/acceptance/global-launch/refund-usd.test.ts` | 신규 | TC-030·031 | read |
| `integration_test/acceptance/global-launch/count-by-channel.test.ts` | 신규 | TC-018 | read |
| `test/acceptance/global-launch/checkout-progress.test.tsx` | 신규 | TC-037·049 (jsdom) | read |
| `test/acceptance/global-launch/checkout-failure.test.tsx` | 신규 | TC-038·050 (jsdom) | read |
| `test/acceptance/global-launch/checkout-eu-rejected.test.tsx` | 신규 | TC-047 (jsdom) | read |
| `test/acceptance/global-launch/open-report-en.test.tsx` | 신규 | TC-017 (jsdom) | read |

읽기만(고치지 않음): TASK-0d 지원 모듈 `integration_test/acceptance/global-launch/support/{countries,dom,fixtures,migration,preflight,report-source,switch,unconfirmed}.ts`와 `test/acceptance/global-launch/support/shared.ts`. open-to-unlock 지원 모듈 `integration_test/acceptance/open-to-unlock/support/{assert-helpers,page-env,web-modules,dom-reading,stubs,sqlite,fetch-swap}.ts`와 `test/acceptance/open-to-unlock/support/widget-shared.ts`. 스텁 선언 `apps/web/components/global-launch/__tests__/{sale-screens,locale-screens}.tsx`와 `apps/web/components/open-step/__tests__/premium-screens.tsx`. 이 에픽 전 사전 `apps/web/i18n/ko/ui.json`·`apps/web/i18n/legal/KR.ko.json`·`apps/web/components/premium/checkout-busy.ts`.

**손대지 말 것**: `apps/web/**` 전부(시험 진입점 포함). `vitest.config.ts`·`package.json`·`.github/**`. TASK-0d 의 `env.test.ts`·`env.test.tsx`와 지원 모듈 여덟(고쳐야 하면 파일 이름과 이유를 N절에 적고 다음 task 로 돌린다). open-to-unlock 인수 테스트. `GLOBAL.en.json`·`global-en-clauses.json`·이관 파일(구현 task 몫이라 없는 상태가 정상). Product 저장소.

## 3. Commit 로드맵

15개 batch 다. 파일은 5개 이하로 묶고 한 파일이 200줄을 넘으면 같은 파일 안에서 TC 단위로 commit 을 둘로 나눈다. 모든 TC batch 는 자기 파일의 테스트가 스텁 위에서 컴파일되고 assertion 으로만 실패하는지 확인한다. 확인 명령은 `corepack pnpm exec vitest run <해당 파일 경로들>` 하나다(파이프·리다이렉트 없음). 읽는 법은 이렇다. 실패한 테스트의 첫 오류가 모두 `AssertionError` 여야 한다. `TypeError`·`ReferenceError`·`Failed to resolve import`·`Test timed out`·`ENOENT`·건너뜀이 0건이어야 한다. 통과한 TC 테스트가 나오면 batch 를 멈추고 그 TC 를 미결 사안에 더한다. batch 끝의 게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/global-launch` 한 줄이다.

TC 별 테스트 수 예상은 괄호다. 합계 66개다.

| Batch | 제목 | 포함 파일 | TC(테스트 수) | 검증 |
|---|---|---|---|---|
| 1 | 공통 지원 모듈 | `support/keys.ts`·`support/render.ts`·`support/store.ts`·`test/acceptance/global-launch/support/widget.ts` | 없음 | 기존 `env:` 27건이 그대로 통과(`vitest run integration_test/acceptance/global-launch/env.test.ts test/acceptance/global-launch/env.test.tsx`) |
| 2 | 접속 갈래·첫 진입 언어 | `access-classify.test.ts`·`entry-routing.test.ts` | 021(3)·022(3)·026(1)·035(1)·036(1)·041(1) | red-first. 026 은 본문이 통과하므로 머리 단언으로 실패하는지 따로 확인. 건너뜀 0 실측 |
| 3 | 문구 키 짝·체크리스트 | `message-keys.test.ts`·`launch-checklist.test.ts` | 004(1)·005(1)·007(3) | red-first. 005 는 임시 디렉터리를 `afterEach` 에서 지운다 |
| 4 | 엑심베이 결제 확인 | `eximbay-settle.test.ts` | 013(1)·014(1)·015(1)·046(1) | red-first. 015 의 `markSettled` 직접 호출이 `settle` 로 감싸졌는지 |
| 5 | 결제 시작(서버) | `start-checkout.test.ts` | 011(1)·020(1)·033(3) | red-first. 020 의 152건×대소문자 반복은 한 `it` 안에서 돈다 |
| 6 | 결제 시작 결과 갈래 | `start-outcome.test.ts` | 034(1)·048(1) | red-first |
| 7 | 결제 화면 가격 | `checkout-price.test.ts` | 009(1)·032(1)·040(1) | red-first. `locale: 'en'` 결제 화면 호출이 `settle` 로 감싸졌는지 |
| 8 | 결과·궁합 안내 자리 | `offer-area.test.ts` | 010(1)·023(2)·024(1)·025(1) | red-first |
| 9 | EU·영국 막기 | `eu-uk-block.test.ts` | 019(2)·042(1) | red-first. 042 가 `eu_uk_payment_window_opened=<합>` 한 줄을 출력하는지 |
| 10 | 영어 화면 한글 0 | `english-pages.test.ts` | 001(1)·002(1)·003(1)·006(1) | red-first. 006 은 독립 13화면 목록을 `it` 안에서 돈다 |
| 11 | 리포트 자리 영어·결제 미확인 | `report-slot-en.test.ts`·`unconfirmed-report.test.ts` | 016(2)·045(2) | red-first |
| 12 | 공통 영어 약관 | `legal-en.test.ts` | 027(1)·028(1)·029(1) | red-first. JSON 읽기 ENOENT 가 `settle` 로 감싸졌는지 |
| 13 | 달러 환불·집계 | `refund-usd.test.ts`·`count-by-channel.test.ts` | 030(1)·031(2)·018(1) | red-first. 031 도 머리 단언으로 실패하는지. 018 은 `sqliteD1()` 열기와 이관 도우미가 예외 없이 끝나는지 |
| 14 | 화면 동작(jsdom) 진행·실패 | `checkout-progress.test.tsx`·`checkout-failure.test.tsx` | 037(2)·049(3)·038(3)·050(2) | red-first. 파일마다 `corepack pnpm exec vitest run test/acceptance/global-launch/<파일>` |
| 15 | 화면 동작(jsdom) 거절·열어보기와 전체 확인 | `checkout-eu-rejected.test.tsx`·`open-report-en.test.tsx` | 047(2)·017(2) | red-first. 이어 TC 집합 45개 대조. 이 에픽 밖 인수 테스트와 `env:` 27건이 base 와 같은지. `typecheck`와 CIC-0001 테스트 명령 확인 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2~13 | integration | `corepack pnpm test test/acceptance integration_test/acceptance` 결과의 테스트 이름에서 `TC-global-launch-NNN` 앞머리를 모아 frontmatter `authors` 45개와 집합으로 대조한다. integration 39개는 batch 2~13 의 파일이 만든다. TC 별 테스트 수 표는 3절 표를 PR 본문에 옮긴다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)의 결과에서 `TC-global-launch-` 로 시작하는 테스트의 TC-ID 집합이 frontmatter `authors` 45개와 같다(빠진 것 0, 남는 것 0). TC 별 테스트 수 표가 PR 본문에 있다. |
| V1 | 14~15 | widget | widget TC 여섯(017·037·038·047·049·050)이 `test/acceptance/global-launch/*.test.tsx` 에 이름 앞머리로 하나 이상 있다 | 위와 같다 |
| V2 | 2~13 | integration | batch 마다 `vitest run <파일들>` 에서 integration 39개 TC 의 모든 테스트가 실패하고 첫 오류가 `AssertionError` 다. 컴파일·import·`TypeError`·제한 시간 초과·건너뜀 0. 본문이 통과하는 026·031 은 머리 단언이 실패를 만든다 | 같은 실행에서 45개 TC 의 테스트가 모두 실패하고 실패 사유가 모두 assertion(`AssertionError`·`expect(...)` 불일치)이다. 컴파일·import·`TypeError`·제한 시간 초과로 끝난 테스트가 0개다. TC 별 첫 실패 메시지 표가 PR 본문에 있다. |
| V2 | 14~15 | widget | widget 여섯 TC 가 같은 조건이다. 요소 못 찾음이나 `act` 경고 오류가 아니라 `expect` 불일치로 실패한다 | 위와 같다 |
| V3 | 15 | integration | 마지막 batch 에서 CIC-0002 명령 전체를 돌려 이 에픽 밖 integration 테스트와 TASK-0d `env:` node 21건이 base 와 같은 결과인지 대조한다. base 에서 이미 실패하는 `support-ux-copy`·`support-ux-registry` 두 건은 TASK-0d 구현 문서가 기록했다 | 같은 실행에서 이 에픽 밖 인수 테스트(open-to-unlock 등)와 TASK-0d 의 `env:` 테스트는 base(epic root)에서와 같이 통과한다. |
| V3 | 15 | widget | 같은 실행의 widget 쪽이다. open-to-unlock `test/acceptance` 와 TASK-0d `env:` jsdom 6건 | 위와 같다 |
| V4 | 15 | static | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 의 실행 파일 목록에 이 task 파일이 0개이고 종료 코드 0 이다. `corepack pnpm typecheck` 종료 코드 0. 게이트 래퍼가 두 명령을 돌린다 | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다. `corepack pnpm typecheck` 가 종료 코드 0 이다. |
| V5 | 15 | static | `git diff --name-only origin/epic/global-launch...HEAD` 가 `test/acceptance/global-launch/**`·`integration_test/acceptance/global-launch/**`·이 문서만 낸다. rg 출력은 PR 본문에 둔다. 각 파일 머리 주석 한 줄(A3)이 세 문자열을 글자 그대로 담아 rg 가 파일마다 맞는다 | `git diff --name-only origin/epic/global-launch...HEAD` 가 `test/acceptance/global-launch/**`·`integration_test/acceptance/global-launch/**` 와 이 task 의 구현 문서 밖의 경로를 내지 않는다. 각 테스트 파일의 TC 머리 단언(테스트 계획 1절 공통 규칙)이 있는지 `rg -n "payButtonCount\|hangulCount\('Life 원 Flow'\)\|isLocaleEnabled\('en'\)" test/acceptance/global-launch integration_test/acceptance/global-launch` 출력으로 PR 본문에 보인다. |

## 5. 리스크·트레이드오프

- 리스크 1(스텁이 기대값을 맞힘): 026·031 의 본문이 통과한다. `startCheckout` 스텁의 `store_failed`·`checkEximbayPaid` 스텁의 `amount_mismatch`·`settleEximbayPayment` 스텁의 `not_found` 도 우연 통과 후보였으나 해당 TC 는 `ready`·`match`·`payment_mismatch` 같은 다른 값을 요구해 본문이 실패한다. 대응은 batch 2·13 에서 026·031 이 머리 단언 때문에 빨갛다고 확인하고 미결 표에 남기는 것이다.
- 리스크 2(머리 단언이 afterEach): 본문이 먼저 실패하면 머리 오류는 두 번째 오류로 밀린다. 구현 task 가 도우미를 채우면 본문이 통과하고 머리 단언이 마지막에 판정한다. 대응으로 `expect` 사유에 도우미 이름을 싣는다(`preflight.ts` 가 이미 그렇다).
- 리스크 3(계획과 구현의 불일치): (a) `getPortOneConfig({ PORTONE_CHANNEL_KEY })` 가 `PORTONE_STORE_ID` 없이 던지지 않는다는 계획 가정. (b) country `null`·`'XX'`·`'T1'` 이 모두 같은 `unknown` 으로 읽힌다는 가정. 구현 뒤 어긋나면 이 task 책임이 아니라 S3 테스트 계획 결함으로 보고한다.
- 리스크 4(공용 지원 모듈 fan-in): 이 task 는 새 파일만 만들고 `apps/web` 의 export 를 건드리지 않는다. 지원 모듈 `keys.ts`·`render.ts`·`store.ts` 는 이 task 의 테스트 파일이 가져다 쓴다(caller 16개 안팎이고 모두 같은 task 가 batch 1 뒤에 만든다). 호환 문제가 없다. graphify skip 사유: worktree 에서 MCP 가 막혀 있고 새 파일만이라 기존 caller 가 바뀌지 않는다.
- 리스크 5(페이지 렌더 환경): 페이지 모듈 첫 렌더가 느려 시간 초과가 나면 V2 가 깨진다. 대응은 파일 머리 `testTimeout` 상향(A3)이다.
- 리스크 6(mock 줄 중복): `vi.mock` 은 호이스팅이라 지원 모듈이 대신 걸 수 없다(TASK-0d 선례). 테스트 파일마다 mock 줄이 겹친다. `render.ts` 머리 주석에 줄 전체를 두고 그대로 복사하게 한다.
- 트레이드오프: 파일을 20개로 잘게 나눠 mock 중복이 늘지만 batch 당 편집 범위가 작아 리뷰와 되돌리기가 쉽다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있다는 것 자체가 미실행 신호다.
`_N/A_` 로 채우지 않는다. 칸 작성법은 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | 지원 모듈 batch 라 매핑 V 없음(계획 3절 TC 없음). 기존 `env:` 27건이 그대로 통과(`vitest run integration_test/acceptance/global-launch/env.test.ts test/acceptance/global-launch/env.test.tsx`). 만든 파일 `support/keys.ts`·`render.ts`·`store.ts`·`widget.ts`. `render.ts`·`keys.ts` 는 batch 2 파일이 불러와 수집·컴파일 확인. `store.ts`·`widget.ts` 는 아직 쓰는 파일이 없어 컴파일 미확인(루트 tsc 범위 밖) | skip: 새 파일만이라 기존 caller 가 바뀌지 않음 | 해당 없음(지원 모듈) | 테스트: 미작성 — 지원 모듈 batch 라 판정을 새로 쓰지 않음 · 대신 batch 2·3 파일이 이 모듈을 불러 assertion 으로 실패하는 것으로 간접 확인<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 일부(TC 021·022·026·035·036·041) 반영 · gate integration `access-classify.test.ts`·`entry-routing.test.ts` 실행: 10개 테스트 모두 실패(통과 0·건너뜀 0) 실패 사유 모두 AssertionError → V2 충족(이 batch 분). V1 집합 대조는 batch 15 에서 한다(satisfied: not-yet) | skip: 새 테스트 파일만 | 스텁 위 실행이 곧 red 확인. 026 은 본문이 통과하고 머리 단언(`hangulCount('Life 원 Flow')`)만 실패해 failed 로 집계됨. afterEach 머리 단언 방식 실측: afterEach 에서 AssertionError 가 나면 vitest 3.2.7 이 그 테스트를 failed 로 세고 오류 이름이 AssertionError 임(026 단독 실패로 확인) | 테스트: access-classify.test.ts·entry-routing.test.ts ← V1·V2 — 케이스 10개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3(021 셋째, 022 unknown, 041)·화면 동작 7(나머지 판정)<br>테스트 이름: 제목 10개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 10개 = 케이스 10개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 일부(TC 004·005·007) 반영 · gate integration `message-keys.test.ts`·`launch-checklist.test.ts` 실행: 5개 테스트 모두 실패(통과 0·건너뜀 0) 실패 사유 모두 AssertionError → V2 충족(이 batch 분). V1 집합 대조는 batch 15 에서 한다(satisfied: not-yet) | skip: 새 테스트 파일만 | 스텁 위 실행이 곧 red 확인. 007 은 체크리스트 열 구성을 `\| 항목 \| 상태 \| 확인 시각 \| 근거 \|` 로 가정(`checklistMarkdown` 한 곳) | 테스트: message-keys.test.ts·launch-checklist.test.ts ← V1·V2 — 케이스 5개 / 경계값 1(007 같은 시각)·단위 변환 0·판정 순서 0·null 빈값 2(004·005)·화면 동작 2(007 나머지)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 일부(TC 013·014·015·046) 반영 · gate integration `eximbay-settle.test.ts` 실행: 4개 테스트 모두 실패(통과 0·건너뜀 0) 사유 모두 AssertionError → V2 충족(이 batch 분). V1 집합 대조는 batch 15 에서 한다 | skip: 새 테스트 파일만 | 스텁 위 실행이 곧 red 확인. 015 의 `markSettled` 직접 호출과 046 의 JSON 읽기는 `settle` 로 감쌈 | 테스트: eximbay-settle.test.ts ← V1·V2 — 케이스 4개 / 경계값 1(013)·단위 변환 0·판정 순서 1(015)·null 빈값 0·화면 동작 2(014·046)<br>도우미: support/b4-8-common.ts(batch 4~8 공용)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>주석 문체: 직역·의인화 0건 |
| 5 | V1 일부(TC 011·020·033) 반영 · gate integration `start-checkout.test.ts` 실행: 5개 테스트 모두 실패(통과 0·건너뜀 0) 사유 모두 AssertionError → V2 충족(이 batch 분) | skip: 새 테스트 파일만 | 스텁 위 실행이 곧 red 확인. 020 의 304 조합은 한 `it` 안에서 돈다 | 테스트: start-checkout.test.ts ← V1·V2 — 케이스 5개 / 단위 변환 1(011 USD 199)·null 빈값 2(033 (a)·(b))·화면 동작 2(020·033 (c))<br>테스트 이름: 제목 5개 대조, 걸린 것 없음 |
| 6 | V1 일부(TC 034·048) 반영 · gate integration `start-outcome.test.ts` 실행: 2개 테스트 모두 실패(통과 0·건너뜀 0) 사유 모두 AssertionError → V2 충족(이 batch 분) | skip: 새 테스트 파일만 | 스텁 위 실행이 곧 red 확인 | 테스트: start-outcome.test.ts ← V1·V2 — 케이스 2개 / 판정 순서 1(048)·null 빈값 1(034)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음 |
| 7 | V1 일부(TC 009·032·040) 반영 · gate integration `checkout-price.test.ts` 실행: 3개 테스트 모두 실패(통과 0·건너뜀 0) 사유 모두 AssertionError → V2 충족(이 batch 분) | skip: 새 테스트 파일만 | 스텁 위 실행이 곧 red 확인. `locale: 'en'` 결제 화면 호출은 `renderOk`(`settle`)로 감쌈 | 테스트: checkout-price.test.ts ← V1·V2 — 케이스 3개 / 경계값 1(032 999·1000)·단위 변환 1(009 US$1.99)·null 빈값 1(040)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음 |
| 8 | V1 일부(TC 010·023·024·025) 반영 · gate integration `offer-area.test.ts` 실행: 5개 테스트 모두 실패(통과 0·건너뜀 0) 사유 모두 AssertionError → V2 충족(이 batch 분) | skip: 새 테스트 파일만 | 스텁 위 실행이 곧 red 확인 | 테스트: offer-area.test.ts ← V1·V2 — 케이스 5개 / null 빈값 1(024)·화면 동작 4(010·023 둘·025)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음 |
| 9 | V1 일부(TC 019·042) 반영 · gate integration `eu-uk-block.test.ts` 실행: 3개 테스트 모두 실패(통과 0·건너뜀 0) 사유 모두 AssertionError → V2 충족(이 batch 분). 042 는 렌더 312건으로 약 13~25초 | skip: 새 테스트 파일만 | 스텁 위 실행이 곧 red 확인 | 테스트: eu-uk-block.test.ts ← V1·V2 — 케이스 3개 / 화면 동작 3<br>도우미: support/b9-12-dom.ts(batch 9~12 공용)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음 |
| 10 | V1 일부(TC 001·002·003·006) 반영 · gate integration `english-pages.test.ts` 실행: 4개 테스트 모두 실패(통과 0·건너뜀 0) 사유 모두 AssertionError → V2 충족(이 batch 분) | skip: 새 테스트 파일만 | 스텁 위 실행이 곧 red 확인. 006 은 첫 단언(`EN_PAGES_FOR_HANGUL_CHECK` 일치)에서 멈춰 13화면 렌더 반복은 스텁 위에서 돌지 않았다 | 테스트: english-pages.test.ts ← V1·V2 — 케이스 4개 / 화면 동작 4<br>테스트 이름: 제목 4개 대조, 걸린 것 없음 |
| 11 | V1 일부(TC 016·045) 반영 · gate integration `report-slot-en.test.ts`·`unconfirmed-report.test.ts` 실행: 4개 테스트 모두 실패(통과 0·건너뜀 0) 사유 모두 AssertionError → V2 충족(이 batch 분) | skip: 새 테스트 파일만 | 스텁 위 실행이 곧 red 확인 | 테스트: report-slot-en.test.ts·unconfirmed-report.test.ts ← V1·V2 — 케이스 4개 / 화면 동작 4<br>테스트 이름: 제목 4개 대조, 걸린 것 없음 |
| 12 | V1 일부(TC 027·028·029) 반영 · gate integration `legal-en.test.ts` 실행: 3개 테스트 모두 실패(통과 0·건너뜀 0) 사유 모두 AssertionError → V2 충족(이 batch 분). JSON 읽기 ENOENT 는 `settle` 로 감싸 assertion 이 됨 | skip: 새 테스트 파일만 | 스텁 위 실행이 곧 red 확인 | 테스트: legal-en.test.ts ← V1·V2 — 케이스 3개 / 화면 동작 3<br>테스트 이름: 제목 3개 대조, 걸린 것 없음 |
| 13 | V1 일부(TC 030·031·018) 반영 · gate integration `refund-usd.test.ts`·`count-by-channel.test.ts` 실행: 4개 모두 실패(통과 0·건너뜀 0) 사유 모두 AssertionError → V2 충족(이 batch 분). 031 은 본문이 통과하고 머리 단언만 실패 | skip: 새 테스트 파일만 | 스텁 위 실행이 곧 red 확인 | 테스트: refund-usd.test.ts·count-by-channel.test.ts ← V1·V2 — 케이스 4개 / 경계값 1(030 23:59:59)·단위 변환 1(030 US$1.99)·판정 순서 1(031)·null 빈값 1(018)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음 |
| 14 | V1 일부(TC 037·049·038·050) 반영 · gate widget `checkout-progress.test.tsx`·`checkout-failure.test.tsx` 실행: 17개 모두 실패(통과 0·건너뜀 0) 사유 모두 AssertionError → V2 충족(이 batch 분). 계획 대비 037 은 3개(+1), 038 은 5개(+2), 050 은 6개(+4) | skip: 새 테스트 파일만 | 스텁 위 실행이 곧 red 확인 | 테스트: checkout-progress.test.tsx·checkout-failure.test.tsx ← V1·V2 — 케이스 17개 / 판정 순서 2·화면 동작 15<br>도우미: test/acceptance/global-launch/support/b13-15-flow.ts<br>테스트 이름: 제목 17개 대조, 걸린 것 없음 |
| 15 | 파일 작성: V1 일부(TC 047·017), widget `checkout-eu-rejected.test.tsx`·`open-report-en.test.tsx` 4개 모두 AssertionError 로 실패. 전체 확인(메인): `vitest run test/acceptance integration_test/acceptance`(junit) 에서 global-launch TC 테스트 73개가 TC 45개에 걸쳐 모두 실패, 실패 type 모두 AssertionError, errors 0·skipped 0 → V1·V2 충족. `env:` 21건 통과. 에픽 밖 인수 테스트는 open-to-unlock `support-ux-copy`·`support-ux-registry` 각 1건 실패 — 이 diff 가 건드리지 않는 open-to-unlock brief 원문 대조라 base 와 같다 → V3 충족. V4·V5 는 게이트 래퍼와 diff·Grep 출력으로 PR 본문에 둔다 | skip: 새 테스트 파일만 | 스텁 위 실행이 곧 red 확인 | 테스트: checkout-eu-rejected.test.tsx·open-report-en.test.tsx ← V1·V2 — 케이스 4개 / 화면 동작 4<br>테스트 이름: 제목 4개 대조, 걸린 것 없음 |

## N. Notes

- UI task 아님: 디자인/UI 명세 표가 task 와 brief 어디에도 없다. brief 5절은 기대 문구와 Key 의 원천일 뿐이고 이 task 는 화면을 만들지 않는다.
- 워커가 PR 본문에 옮길 것: 3절 TC 별 테스트 수 표. TC 별 첫 실패 메시지 표(V2). rg 출력(V5). 게이트 래퍼 출력. 판정 요약의 지금 판정할 것 셋과 미결 표. 026·031 이 머리 단언으로만 빨갛다는 사실.
- 지원 모듈을 고쳐야 하면(예: `preflight.ts` 의 단언 순서) 파일 이름과 이유를 여기에 적는다.
