<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-05
last-reviewed: 2026-11-05
status: draft
epic-key: e2-e3-54-23
task-id: TASK-0d
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d e2-e3-54-23 TC 가 함께 쓸 픽스처·Key 상수·문구 기대값·GA4·관찰자·반응 요청 대역과 시간대 자식 프로세스 실행을 QA 경로 지원 모듈에 두고 이 저장소에서 서는지 확인한다

## 판정 요약

**CR/blocked 판정: 해당 없음. 이 task 는 진행할 수 있다.** 영향 모듈이 파일 단위로 정해져 있고 V1~V5 가 단언 가능한 값이다. 코드 파일은 건드리지 않고 `test/acceptance/e2-e3-54-23/**`·`integration_test/acceptance/e2-e3-54-23/**` 에만 쓴다.

- 만드는 것: 지원 모듈 15개(node 쪽 11개·jsdom 쪽 4개)와 `env:` 테스트 둘(`env.test.ts`·`env.test.tsx`)을 batch 4개로 나눠 만든다. 앞 에픽 지원 모듈은 import 만 하고 고치지 않는다. 구현 상수는 import 하지 않고 Key·문구는 brief 원문을 글자 그대로 옮긴다.
- 지금 판정할 것(task·brief·테스트 계획과 다르게 가는 결정):
  1. **결제 흐름 대역은 새로 만들지 않고 epic-20261102 길을 쓴다.** TASK-0a 대응표 13행은 `checkoutScreenElement` 가 없다고 했다. 이 task 가 쓰는 `checkoutFlowScreenElement` 는 `apps/web/components/global-launch/__tests__/sale-screens.tsx:133` 에 실재하고 epic-20261102 `support/checkout-flow.ts` 의 `mountFlow` 등이 이미 감싼다. 그쪽 `PAID_RESULT` 의 결제 id 는 `payment-test-1` 이고 이 에픽 계획은 `pay-test` 라서 응답만 새로 넘긴다.
  2. **루트 시험 파일에서 `@crossfate/*` 를 런타임 import 하지 않는다.** 루트 `node_modules` 에 `@crossfate` 가 없고 기존 인수 시험은 모두 `import type` 만 쓴다. `axes-access.ts` 가 `../../../../packages/<이름>/src/index` 를 동적 import 한다. task 2절에 없던 파일이다.
  3. **시간대 실행기는 vitest 를 `TZ` 를 준 자식 프로세스로 돌린다**(task 2절의 둘째 길). 루트 직접 의존 중 TypeScript 를 실행하는 도구는 `vitest` 뿐이다(`vite-node`·`jiti`·`esbuild` 는 전이 의존). `vitest` CLI 를 `node` 로 띄우면 새 의존 없이 `@` 별칭과 워크스페이스 해석을 얻는다. 자식 전용 설정 `tz-vitest.config.ts` 를 인수 경로 안에 더한다. 공유 설정을 고치는 것이 아니고 루트 설정을 import 해 `include` 만 넓힌다.
  4. **batch 는 4개다.** 지시는 2~3개였으나 새 파일이 17개라 batch 당 5개 이하 규칙과 맞바꿨다(TASK-0a 와 같은 판단).
  5. **구간 픽스처 B 의 「성별 없음 집단」 은 표본 입력마다 `withoutGender` 를 지난 것이다**(테스트 계획 1절 「같은 방법으로 `withoutGender` 집단」).
  6. **`env:` 테스트가 결과 만들기(`submitBirthForm` → `resultPageElement` 렌더)까지 닿는다.** 스텁에서 `TimingBlock` 이 `null` 이라 기존 화면만 그려진다고 보고 `TYPE_NAME_KEY` 요소 유무만 단언한다.
  7. **2절에 없는 머리 단언 `assertTimingUxKeysMatch()` 를 더한다**(`timingUxKey` 가 Key 상수와 같은 문자열을 내는지). 테스트 계획 1절 「Key 표기」 가 요구하고 Key 상수가 이 task 에 있다. 스텁에서 실패하므로 `env:` 에서 부르지 않는다.
  8. **기준 시각 `t1`·`t2` 값은 task 명세에 없다.** 문서를 쓰는 중 다른 task 입력 사본(`context/TASK-4.md`)의 일치 줄이 검색 결과에 노출되어 `t1 = 2026-12-31T14:59:59Z`·`t2 = 2026-12-31T15:00:00Z` 를 알게 됐다. 그 파일을 열어 읽지는 않았다. TASK-0b 가 같은 값을 쓰는지 구현 때 맞춘다.
- 남은 위험: (a) 루트에서 `@crossfate/*` 가 안 풀린다는 것은 읽기로 추정한 것이고 batch 1 의 env 케이스가 실측한다. (b) 자식 vitest 는 중첩 실행이라 `VITEST*` 환경 값이 새면 흔들린다. 실행기가 그 값을 지운다. (c) `expectTypeOf` 는 런타임에 아무것도 하지 않아 `typecheck` 가 보더라도 CIC-0002 는 못 잡는다. V3 실측을 PR 본문에 적고 TASK-0b 에 `*.test-d.ts` 를 권한다. (d) 검사기가 `V1 [integration·widget]:` 꼴을 못 읽으면 `skipped` 다(TASK-0a 선례). 그때는 4절을 손으로 대조한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| P1~P6 의 「서울」 좌표. 순수 함수용 `BirthInput` 에 `lat`·`lon`·`tzOffsetMinutes` 를 넣을지. 이 문서는 넣지 않고(`date`·`time`·`gender` 만) 서울은 `toFormBirth` 의 `birthPlace: "Seoul"`(앞 에픽 `BIRTH_FIXTURE` 관례)로만 둔다 | 테스트 계획 담당·TASK-0b | `syntheticSample604()` 입력이 좌표를 갖는지와 상승궁이 유형 키에 영향하는지 확인한다. 좌표가 필요하면 `fixtures.ts` 한 곳만 고치면 된다 |
| 반응 항목 문구(맞다·아니다·저장됨·안내·진행 중·오류 둘)에 대응하는 ADR 상수 이름이 TASK-0a 목록(ADR-0027 6절)에 없다 | S3 ADR 소유자·TASK-0b | 머리 단언은 시기 문장 여섯과 진입 문구 둘만 상수와 견준다. 반응 문구는 상수로 두고 TC 가 화면 DOM 과 견준다 |

## 1. 가정·전제

- A1: 이 task 는 새 화면을 띄우지 않는다. 컨테이너 대안 검토는 해당 없다.
- A2: `env:` 테스트는 TASK-0a 스텁 위에서 green 이어야 한다. 그래서 스텁 값에 기대는 단언(문구 비교·`timingUxKey` 비교·`syntheticSample604()` 가 604건인지·`luckDeepEntryLabel` 값)은 `env:` 에 두지 않는다. 그런 단언은 TC 파일이 `beforeAll` 에서 부르는 함수로만 둔다.
- A3: `vi.mock` 은 호이스팅되어 지원 모듈이 직접 걸 수 없다. 앞 에픽과 같은 모양을 따른다. 상태(현재 시각·저장소·판매 여부)는 `module-holders.ts` 가 보관하고 TC 파일 머리의 `vi.mock(경로, async (o) => (await import("./support/module-holders")).xxxModuleOf(await o()))` 가 `...ModuleOf(original)` 을 부른다. 복사할 줄 묶음은 N절 2번이다.
- A4: 루트 `node_modules` 에는 `server-only`·`next`·`react` 가 없다. 대체 경로는 `@/node_modules/...` 꼴이고 `server-only` 는 앞 에픽처럼 두 줄을 건다.
- A5: `sqliteD1()` 은 jsdom 의 https 주소 아래에서 모듈을 읽는 순간 던진다(`test/acceptance/epic-20261102/support/shared.ts` 머리 주석). `result-world.ts` 는 `sqliteD1` 을 `await import` 로 늦게 불러오고 jsdom 쪽 `shared.ts` 에서 내보내지 않는다.
- A6: 문구 비교 대상은 TASK-0a 심볼이다. 시기 문장은 `TIMING_SENTENCES`(`packages/narrate/src/timing.ts`)이고 진입 문구는 `luckDeepEntryLabel(locale, priceLabel)`(`apps/web/components/result-layout/timing-messages.ts`)이다. 가격 자리는 ko 가 `products("ko")["luck-deep"].priceLabel` 이고 en 은 가격 없는 글이라 `null` 이다.
- A7: 자식 프로세스 환경에서 `VITEST*` 환경 값을 지운다. 부모 워커가 심은 값이 자식 vitest 의 동작을 바꾸지 않게 하려는 것이다.
- A8: `typecheck`·`lint` 는 인수 경로를 보지 않는다(`AGENTS.md`). 지원 모듈의 타입 오류는 시험을 돌릴 때 vitest 변환 단계에서만 드러난다. 그래서 `import type` 과 앞 에픽 지원 모듈의 시그니처를 그대로 따른다.

## 2. 영향 파일

신규 경로의 부모 디렉터리(`integration_test/acceptance/e2-e3-54-23/support`·`test/acceptance/e2-e3-54-23/support`)는 아직 없고 batch 1·3 이 만든다. 아래 재사용 대상은 모두 이 worktree 에서 Read 로 실재를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/e2-e3-54-23/support/fixtures.ts` | 신규 | P1~P6·`withoutGender`·`toFormBirth`·기준 시각 상수·`useFakeDate`·`restoreClock` | read |
| `integration_test/acceptance/e2-e3-54-23/support/keys.ts` | 신규 | Key 상수 열하나·기존 Key 셋·`TYPE_NAME_KEY`·`assertTimingUxKeysMatch` | read |
| `integration_test/acceptance/e2-e3-54-23/support/copy.ts` | 신규 | 문구 기대값 상수·`assertCopyEqualsAdrConstants`·`ALL_COPY` | read |
| `integration_test/acceptance/e2-e3-54-23/support/axes-access.ts` | 신규 | 패키지 상대 경로 동적 import·`findBandFixtures`·`bandFixturesB` | read |
| `integration_test/acceptance/e2-e3-54-23/env.test.ts` | 신규 | node `env:` 테스트(`// @vitest-environment node`). batch 1·2·4 가 나눠 채운다 | read |
| `integration_test/acceptance/e2-e3-54-23/support/module-holders.ts` | 신규 | `getNow`·`isPaidSaleOpen`·`@/lib/db` 대체 값 보관과 `...ModuleOf` | read |
| `integration_test/acceptance/e2-e3-54-23/support/result-world.ts` | 신규 | `sqliteD1()`·`submitBirthForm`·창작자/다른 브라우저 문맥·결과 HTML 렌더 | read |
| `integration_test/acceptance/e2-e3-54-23/support/purchase-doubles.ts` | 신규 | luck-deep 결제 확인 기록 (가)(나)(다)와 결제 흐름 대역 | read |
| `integration_test/acceptance/e2-e3-54-23/support/dom-order.ts` | 신규 | 「바로 다음 요소」 `TreeWalker` 함수 | read |
| `integration_test/acceptance/e2-e3-54-23/support/tz-runner.ts` | 신규 | `TZ` 를 준 자식 vitest 실행기 | read |
| `integration_test/acceptance/e2-e3-54-23/support/tz-vitest.config.ts` | 신규 | 자식 전용 vitest 설정(루트 설정 병합 + `include` 확장) | read |
| `integration_test/acceptance/e2-e3-54-23/support/tz-env-probe.ts` | 신규 | 실행기 확인용 probe(`new Date(0).getTimezoneOffset()` 를 출력 파일에 씀) | read |
| `test/acceptance/e2-e3-54-23/support/intersection-observer.ts` | 신규 | `IntersectionObserver` 대역(인스턴스·`observe` 대상·`threshold` 기록·`fire`) | read |
| `test/acceptance/e2-e3-54-23/support/ga4-probe.ts` | 신규 | `installGtagProbe` 설치·이벤트 세기·사용자 정의 매개변수 거르기·머리 단언 | read |
| `test/acceptance/e2-e3-54-23/support/reaction-double.ts` | 신규 | 반응 다리 조립·저장소 쓰기 오류 주입·오프라인 주입 | read |
| `test/acceptance/e2-e3-54-23/support/shared.ts` | 신규 | jsdom 쪽 한 경로 재노출(앞 에픽 `shared.ts` 와 같은 모양) | read |
| `test/acceptance/e2-e3-54-23/env.test.tsx` | 신규 | jsdom `env:` 테스트(`// @vitest-environment jsdom`) | read |
| `integration_test/acceptance/e2-e3-54-23/tmp-typecheck-probe.ts` | 신규(임시·커밋 안 함) | V3: 틀린 `expectTypeOf` 한 줄로 `typecheck` 가 보는지 확인 | read |

**재사용하는 앞 에픽 모듈**(import 만 한다. 수정 금지):
- `integration_test/acceptance/epic-20261102/support/`: `checkout-flow.ts`(`mountFlow`·`recordingOpener`·`newStore`·`newStartCalls`·`createEventLog`. `PAID_RESULT` 는 결제 id 가 달라 쓰지 않는다)·`tc-helpers.ts`(`renderStreamDocument`)·`copy.ts`(`flattenCopyStrings`)·`fixtures.ts`(`MEASUREMENT_ID`)
- `integration_test/acceptance/result-expectation-gap/support/`: `browser-context.ts`(`creatorContext`·`otherBrowserContexts`·`useBrowserContext`·`requestCookieModule`·`useOwnerSecret`·`restoreOwnerSecret`)·`english-context.ts`(`englishConfigModule`)
- `integration_test/acceptance/open-to-unlock/support/`: `sessions.ts`(`nextHeadersSessionModule`·`useSession`·`resetSession`·`sessionP`·`SESSION_O`)·`store-holder.ts`(`holderPurchaseStoreModule`·`useStore`)·`purchase-rows.ts`(`makePurchaseRecord`·`preOpenPurchase`·`openedPurchase`)·`times.ts`(`C`·`plus`)·`page-env.ts`(`navigationHooks`·`nextCacheModule`·`nextOgModule`)·`web-modules.ts`(`React`·`renderToHtml`)
- `integration_test/acceptance/global-launch/support/render.ts`(`nextServerConnection`)·`test/acceptance/result-expectation-gap/support/reaction-bridge.ts`(`createReactionBridge`)·`apps/web/lib/analytics/__tests__/gtag-probe.ts`(`installGtagProbe`)·`apps/web/lib/analytics/client.ts`(`trackEvent`·`resetAnalyticsForTest`)
- 시그니처만 본 apps/web: `components/start-intent/birth-flow.ts`(`submitBirthForm`)·`components/result-layout/result-page-element.ts`·`components/global-launch/__tests__/sale-screens.tsx`(`checkoutFlowScreenElement`)·`server/reactions/{handle-reaction,reaction-store}.ts`·`server/paid-sale/paid-sale-gate.ts`·`server/fortune-calendar/now-source.ts`·`test-support/timing-sample.ts`

**손대지 말 것**:
- `apps/web/**`·`packages/**`·`vitest.config.ts`·`package.json`·`.github/**`·lockfile·앞 에픽 지원 모듈과 인수 시험.
- `__golden__/` 과 TC 본문·실제 `tz-probe`(TASK-0b 몫).
- CIC-0001 의 `--exclude '**/acceptance/**'`. 새 파일은 모두 `acceptance` 경로 아래이고 지원 모듈 이름에 `.test.` 가 없다.

## 3. Commit 로드맵

각 batch 는 1 책임이고 파일 5개 이하다. `env.test.ts` 는 batch 1·2·4 가 `describe` 블록을 더하는 식으로 자란다(각 batch 가 자기 블록의 케이스만 더한다).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 픽스처·Key·문구·구간 픽스처 찾기(순수 상수와 함수) | `integration_test/acceptance/e2-e3-54-23/support/fixtures.ts`, `support/keys.ts`, `support/copy.ts`, `support/axes-access.ts`, `integration_test/acceptance/e2-e3-54-23/env.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/e2-e3-54-23 --only integration_test/acceptance/e2-e3-54-23/env.test.ts`. 새 시험 `integration_test/acceptance/e2-e3-54-23/env.test.ts` |
| 2 | 모듈 대체 보관·결과 만들기·구매·결제 흐름 대역·바로 다음 요소(node) | `integration_test/acceptance/e2-e3-54-23/support/module-holders.ts`, `support/result-world.ts`, `support/purchase-doubles.ts`, `support/dom-order.ts`, `integration_test/acceptance/e2-e3-54-23/env.test.ts` | 같은 `--only integration_test/acceptance/e2-e3-54-23/env.test.ts`. 새 시험 `integration_test/acceptance/e2-e3-54-23/env.test.ts` |
| 3 | jsdom 대역(관찰자·GA4·반응 요청)과 jsdom `env:` 테스트 | `test/acceptance/e2-e3-54-23/support/intersection-observer.ts`, `support/ga4-probe.ts`, `support/reaction-double.ts`, `support/shared.ts`, `test/acceptance/e2-e3-54-23/env.test.tsx` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/e2-e3-54-23 --only test/acceptance/e2-e3-54-23/env.test.tsx`. 새 시험 `test/acceptance/e2-e3-54-23/env.test.tsx` |
| 4 | 시간대 자식 프로세스 실행기와 전체 게이트·V3~V5 확인 | `integration_test/acceptance/e2-e3-54-23/support/tz-runner.ts`, `support/tz-vitest.config.ts`, `support/tz-env-probe.ts`, `integration_test/acceptance/e2-e3-54-23/env.test.ts` | `--only integration_test/acceptance/e2-e3-54-23/env.test.ts` 다음 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/e2-e3-54-23`(전체 게이트). 새 시험 `integration_test/acceptance/e2-e3-54-23/env.test.ts` |

**batch 1 내용**
- `fixtures.ts`: `P1`~`P6` 를 `BirthInput` 꼴(`date`·`time?`·`gender?`)로 둔다. P1 `1990-05-17`·`08:30`·`male` / P3 `1985-11-03`·시각 없음·`female` / P5 `2001-02-03`·`23:40`·`male` / P6 `1972-12-31`·`00:10`·`female`. `P2 = withoutGender(P1)`·`P4 = withoutGender(P3)`. `withoutGender` 는 구현을 쓰지 않고 `const { gender: _g, ...rest } = input; return rest;` 로 `gender` 키 자체를 지운다. `toFormBirth(input)` 는 `submitBirthForm` 이 받는 `{birthDate, birthTime?, gender?, birthPlace:"Seoul"}` 로 옮긴다. 시각 상수는 호출마다 새 `Date` 를 내는 함수 `R0()`(`2026-09-06T00:00:00+09:00`)·`T_2027_06_15()`·`T_2040_01_01()`·`T_2027_09_06()`·`T_2027_01_01()`(전부 `T00:00:00+09:00`)·`T1()`(`2026-12-31T14:59:59Z`)·`T2()`(`2026-12-31T15:00:00Z`)다. `useFakeDate(at)` 는 `vi.useFakeTimers({ toFake: ["Date"] })` 뒤 `vi.setSystemTime(at)`, `restoreClock()` 은 `vi.useRealTimers()` 다. `MEASUREMENT_ID` 는 epic-20261102 `fixtures.ts` 에서 다시 내보낸다.
- `keys.ts`: `EPIC_KEY_PREFIX = "ux.e2_e3_54_23."` 과 `EPIC_KEY_NAMES` 열하나(01: `timing_block`·`timing_text`·`luck_deep_entry` / 02: `timing_item`·`timing_item_text`·`timing_yes`·`timing_no`·`timing_saved`·`timing_clear_hint`·`timing_progress`·`timing_error`)를 `"01.timing_block"` 꼴로 두고 `EPIC_KEYS`(이름 → 전체 값)를 만든다. 기존 Key 셋은 `REACTION_LIST_KEY`(`ux.result_expectation_gap.03.reaction_list`)·`REACTION_ITEM_KEY`(`.03.reaction_item`)·`PAID_CHECKOUT_ENTRY_KEY`(`.01.paid_checkout_entry`)이고 `TYPE_NAME_KEY = "ux.result_expectation_gap.01.type_name"`(TASK-0a 대응표 26행)이다. `assertTimingUxKeysMatch()` 는 `timingUxKey` 를 동적 import 해 열하나 값과 비교하고 어긋난 목록을 모아 한 번에 단언한다. Key 읽기(`findByKey` 등)는 result-expectation-gap `html-reading.ts` 를 쓰므로 여기서 다시 만들지 않는다.
- `copy.ts`: brief 5.1·5.2절 문구를 글자 그대로 옮긴다. `TIMING_SENTENCES_EXPECTED = { ko: {early,mid,late}, en: {early,mid,late} }`·`ENTRY_LABEL_EXPECTED = { ko:"10년 단위 인생 흐름 상세 보기 (1,000원)", en:"See your life flow in 10-year steps" }`·`REACTION_COPY_EXPECTED = { ko:{yes, no, saved, clearHint, progress, errorServer, errorOffline}, en:{…} }`(brief 5.2절 표 문구 일곱씩). `ALL_COPY` 로 묶는다. `assertCopyEqualsAdrConstants()` 는 `loadNarrate()` 의 `TIMING_SENTENCES` 와 `luckDeepEntryLabel`(A6)을 상수와 견주고 어긋난 칸을 모아 한 번에 단언한다. `getTimingMessages().entryLabel` 은 `{price}` 틀이라 `luckDeepEntryLabel` 값으로 견준다.
- `axes-access.ts`: `loadAxes()`·`loadNarrate()`·`loadEngines()` 는 `await import("../../../../packages/<이름>/src/index")` 를 낸다(`support` 에서 저장소 루트까지 네 단계). `findBandFixtures(sample, bandOf, strip = withoutGender)` 는 표본을 차례로 훑어 성별 있음 집단(입력 그대로)과 없음 집단(`strip` 을 지난 입력)에서 `early`·`mid`·`late` 첫 사람을 하나씩 골라 `{ withGender, withoutGender, missing }` 을 낸다. `missing` 에는 못 찾은 칸 이름(`"withoutGender.late"`)을 담는다. `bandFixturesB()` 는 `loadAxes()` 의 `computeTimingIndicators`·`judgeE2` 와 `@/test-support/timing-sample` 의 `syntheticSample604()` 를 묶어 부르고 `missing` 이 비었는지 단언한다(스텁에서는 표본이 비어 실패하므로 `env:` 에서 부르지 않는다).
- `env.test.ts` 첫 블록 케이스(전부 `env:` 접두): (c) `new JSDOM(html).window.document` 로 `[data-ux-key="x"]` 를 찾는다 / (d) `useFakeDate(R0())` 아래 `setTimeout(…, 10)` 이 실제로 끝나고 `Date.now()` 가 `R0()` 와 같다 / `restoreClock()` 뒤에는 기준 시각에서 1초 넘게 벗어난다 / P2·P4 에 `gender` 키가 없고 P1·P3 은 그대로이며 `withoutGender` 가 입력을 바꾸지 않는다 / 시각 상수 일곱의 `toISOString()` 이 `2026-09-05T15:00:00.000Z`(R0)·`2027-06-14T15:00:00.000Z`·`2039-12-31T15:00:00.000Z`·`2027-09-05T15:00:00.000Z`·`2026-12-31T15:00:00.000Z`(2027-01-01)·`2026-12-31T14:59:59.000Z`(t1)·`2026-12-31T15:00:00.000Z`(t2)다 / **V4**: Key 열하나가 11개이고 중복 0·정규식 `^ux\.e2_e3_54_23\.0[12]\.[a-z_]+$` 이며 기존 Key 넷과 겹치지 않는다 / **V4**: `flattenCopyStrings(ALL_COPY)` 에 빈 문자열이 0개이고 시기 문장 여섯이 서로 다르다 / `findBandFixtures` 가 손으로 만든 표본(밴드는 입력에서 읽는 가짜 `bandOf`)에서 첫 사람을 고르고 못 찾은 칸을 `missing` 에 담는다 / `loadAxes()` 로 `SUB_AXIS_IDS` 길이 19 를 읽는다(상대 경로 길 실측. 같은 케이스 안에서 `import("@crossfate/axes")` 를 `try/catch` 로 한 번 불러 풀리는지 결과를 PR 본문에 적는다. 단언은 하지 않는다) / `expectTypeOf(1).toEqualTypeOf<string>()` 이 런타임에 던지지 않는다(V3 근거).
- revert-to-red: `findBandFixtures` 가 첫 사람 대신 마지막 사람을 고르게 바꾸면 해당 케이스가 red. `withoutGender` 가 `gender` 를 남기게 바꾸면 P2 케이스가 red. 되돌린 뒤 green.

**batch 2 내용**
- `module-holders.ts`: 보관값 셋(현재 시각·판매 여부·`@/lib/db` 저장소)과 `useNow(at)`·`useReferenceNow()`(= `R0()`)·`useSaleOpen(open: boolean | null)`·`useLibDbStore(store)`·`resetModuleHolders()` 를 둔다. `nowSourceModuleOf(original)` 은 `getNow: () => held` 이고 **시각을 정하지 않고 부르면 던진다**(거짓 통과 방지. fortune-calendar `holders.ts` 와 같은 이유). `paidSaleGateModuleOf(original)` 은 정한 값이 있으면 그 값을 내고 없으면 원래 `isPaidSaleOpen(locale, globalLaunch)` 로 간다. `libDbModuleOf(original)` 은 `store: () => held` 이고 정하지 않으면 던진다. `apps/web` 런타임 import 는 없다(`import type` 만).
- `result-world.ts`: `openResultWorld()` 는 `sqliteD1` 을 늦게 불러 `db` 를 만들고 `d1Store(db)` 를 `useLibDbStore` 로 보관한다. `createResult({ locale, birth })` 는 `submitBirthForm` 으로 `{ resultId, location }` 을 낸다. `countReadings(db)` 는 `select count(*) as n from readings` 로 센다. `useCreator(resultId)` 는 `useBrowserContext(creatorContext(id))`·`useSession(sessionP([id]))`·`useOwnerSecret()` 를 함께 건다. `useOtherBrowser(resultId, kind)` 는 `otherBrowserContexts(id)` 셋(`none`·`other-result`·`tampered`) 중 하나를 고르고 세션은 `SESSION_O` 다. `activeCookieHeader()` 는 반응 다리가 쓸 현재 쿠키를 낸다. `resetResultWorld()` 는 `restoreOwnerSecret()`·`resetSession()`·`resetModuleHolders()` 를 부른다. `renderResultDocument(locale, id)` 는 `resultPageElement` 를 동적 import 해 `renderStreamDocument` 로 `{ document, html, close }` 를 낸다. `assertEnglishEnabled()` 는 `enabledLocales()` 가 `en` 을 담는지 보는 머리 단언이다.
- `purchase-doubles.ts`: `seedPurchases(kind, resultId)` 는 `kind` 가 `"luck-deep-before-open"`(`preOpenPurchase({subjectId})`: 결제 확인·열기 전)·`"luck-deep-opened"`(`openedPurchase(plus(C,{hours:1}), {subjectId})`)·`"match-deep-only"`(`makePurchaseRecord({product:"match-deep", subjectId})`)·`"none"` 중 하나이고 `createMemoryPurchaseStore` 로 만든 저장소를 `useStore` 에 걸어 돌려준다. 이것이 TASK-0a 대응표 27행의 「`PurchaseStore` 에 기록 저장」 이다. `luckDeepFlowDouble(subjectId)` 는 epic-20261102 `checkout-flow.ts` 의 `newStore()`·`newStartCalls()`·`createEventLog()`·`recordingOpener([{ kind: "paid", paymentId: "pay-test" }], log)` 를 묶어 `{ store, opener, startCalls, log, element: () => mountFlow({ product:"luck-deep", subjectId, store, opener, startCalls }) }` 를 낸다. `element()` 는 서버 모듈을 끌어오므로 부르는 TC 파일이 `server-only` 대체를 둔다.
- `dom-order.ts`: `nextElementAfter(start)` 는 `start` 의 마지막 자손(`lastElementChild` 를 끝까지 따라감)에 `TreeWalker`(`document.createTreeWalker(document.body, 1)`; node 환경에 전역 `NodeFilter` 가 없어 `SHOW_ELEMENT` 를 숫자 1 로 쓴다)의 `currentNode` 를 놓고 `nextNode()` 를 낸다. 없으면 `null`. 「바로 다음 요소」 정의(테스트 계획 1절)를 그대로 옮긴 것이다.
- `env.test.ts` 둘째 블록 케이스: (a) `server-only` 대체 뒤 `@/server/result-view/result-reading` 의 `buildResultReading` 이 함수다 / (b) `useNow(R0())` 뒤 `getNow()` 가 `R0()` 이고 `resetModuleHolders()` 뒤에는 던진다 / `useCreator("r1")` 뒤 `readRequestCookieHeader()` 가 `own_r1=` 로 시작하고 `useOtherBrowser("r1","none")` 뒤에는 `null` 이며 `restoreOwnerSecret()` 뒤 `OWNER_SECRET` 이 처음 값이다 / 대체한 `enabledLocales()` 는 `en` 을 담고 `vi.importActual` 의 원래 값은 담지 않는다 / `useSaleOpen(false)` 뒤 `isPaidSaleOpen("ko")` 가 거짓이고 `resetModuleHolders()` 뒤 `ko` 는 참·`en` 은 거짓이다 / `createResult`(P1 `toFormBirth`)의 `resultId` 가 비지 않고 `countReadings` 가 1 이다 / `renderResultDocument("ko", id)` 문서에 `TYPE_NAME_KEY` 요소가 있고 `"en"` 도 던지지 않는다 / `seedPurchases` 셋이 `findBySubject("luck-deep", id)` 에서 각각 열기 전(`openedAt` null)·열림(비null)·`null` 이고 마지막은 `match-deep` 기록만 있다 / `nextElementAfter` 가 자손을 건너뛴 다음 요소·마지막 요소의 `null`·자손 없는 요소의 다음 형제를 낸다.
- revert-to-red: `useNow` 를 아무것도 안 하게 바꾸면 `getNow()` 케이스가 red(던짐). `nextElementAfter` 가 첫 자식을 돌려주게 바꾸면 순서 케이스가 red. 되돌린 뒤 green.

**batch 3 내용**
- `intersection-observer.ts`: `installIntersectionObserverStub()` 는 `globalThis.IntersectionObserver` 를 대역 클래스로 바꾸고(원래 값 보관) `{ instances, observed, restore }` 를 낸다. 인스턴스마다 `callback`·`options`(받은 그대로)·`threshold`(옵션의 `threshold`)·관찰 대상 목록을 기록한다. `fire(target, { isIntersecting, intersectionRatio })` 는 `target` 을 지금 관찰 중인 인스턴스의 콜백을 한 번씩 `[{ target, isIntersecting, intersectionRatio }]` 와 인스턴스로 부른다. `unobserve`·`disconnect` 한 대상에는 부르지 않는다. `resetIntersectionObserverStub()` 는 겹쳐 놓은 대역을 모두 걷는다(앞 에픽 `installResizeObserverStub` 와 같은 모양).
- `ga4-probe.ts`: `installGa4Probe()` 는 `resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 })` 를 놓는다. `eventCalls(probe)` 는 `calls` 가운데 `command === "event"` 만 낸다. `customParams(call)` 은 `page_location`·`page_referrer`·`page_title`·`event_callback`·`event_timeout`·`transport_type` 여섯을 뺀 객체를 낸다. `assertProbeAlive()` 는 파일 머리용이다: `trackEvent("result_section_view", { section: "timing" })` 가 1건인지 단언하고 대역을 다시 놓는다(스텁에서는 허용 값이 비어 실패하므로 `env:` 에서 부르지 않는다).
- `reaction-double.ts`: `createReactionDouble({ store, cookie, handler?, readings?, creators? })` 는 앞 에픽 `createReactionBridge` 를 감싸 `install()` 까지 해 준다. 오프라인은 다리의 `offline()`(`TypeError("Failed to fetch")` 로 reject)을 그대로 쓴다. `failingWrites(store, error = new Error("db down"))` 는 `saveReaction`·`clearReaction` 이 reject 하고 `listReactions`·`listReactionRows` 는 원본에 맡기는 저장소를 낸다. 처리기 기본값은 `handleReactionRequest` 다.
- `shared.ts`: epic-20261102 `shared.ts` 와 같은 모양으로 jsdom 쪽이 한 경로로 가져다 쓰게 `fixtures`·`keys`·`copy`·`axes-access`·`purchase-doubles`·`dom-order` 와 이 폴더의 세 대역과 `React`·`renderToHtml` 을 다시 내보낸다. `result-world`·`module-holders`·`tz-runner` 는 node 쪽 전용이라 내보내지 않는다(A5).
- `env.test.tsx` 케이스(전부 `env:` 접두): (e) `@testing-library/react` 로 버튼을 그려 누르면 처리기가 돌고 글이 바뀐다 / **V2** 관찰자: `new IntersectionObserver(cb, { threshold: 0.5 })` 에 `observe(target)` 한 뒤 `fire(target, { isIntersecting: true, intersectionRatio: 0.6 })` 를 주면 `cb` 가 정확히 한 번 불리고 인자가 그대로이며 `instances[0].threshold` 가 `0.5` 다 / 관찰하지 않는 대상은 0번 / `restore()` 뒤 `typeof IntersectionObserver` 가 `"undefined"` / GA4: `installGa4Probe()` 뒤 `trackEvent("home_view", { layout: "dashboard" })` 가 이벤트 1건이고 `customParams` 키가 `["layout"]` 이며 `window.gtag("config", …)` 는 세지 않는다 / **V2** 반응: 오프라인 주입 뒤 `fetch("/api/result-reactions", { method:"POST", … })` 가 `TypeError` 로 reject 하고 처리기가 0번 불린다 / `failingWrites` 저장소는 `saveReaction` 이 reject 하고 `listReactions` 는 원본 값을 낸다 / 처리기 대역이 받은 `deps.store` 가 주입한 저장소다 / 결제 흐름: `luckDeepFlowDouble("r1")` 의 `opener.open(...)` 이 `{ kind: "paid", paymentId: "pay-test" }` 를 내고 `store.findBySubject("luck-deep","r1")` 이 `null`·`startCalls.count` 가 0 이다 / jsdom 문서에서 `nextElementAfter` 가 동작한다.
- revert-to-red: 관찰자 대역의 `fire` 가 콜백을 안 부르게 바꾸면 V2 케이스가 red. 반응 대역에서 `offline()` 호출을 빼면 reject 케이스가 red. 되돌린 뒤 green.

**batch 4 내용**
- `tz-runner.ts`: `runInTimezone({ probe, tz, env? })` 는 `spawnSync(process.execPath, [vitestCli, "run", "--config", <tz-vitest.config.ts 절대 경로>, "--root", <저장소 루트>, <probe 상대 경로>], { cwd: 저장소 루트, env, timeout: 120_000, encoding: "utf8" })` 를 부른다. `vitestCli` 는 `createRequire(import.meta.url).resolve("vitest/package.json")` 의 폴더 + `vitest.mjs`, 저장소 루트는 `web-modules.ts` 처럼 `dirname(fileURLToPath(import.meta.url))` 로 계산한다. 자식 환경은 `{ ...process.env, TZ: tz, TZ_PROBE_OUT: <임시 파일>, NO_COLOR: "1" }` 에서 `VITEST*` 키를 지운 것이다. 종료 코드가 0 이 아니면 출력 끝 2KB 를 담아 던지고 0 이면 `TZ_PROBE_OUT` 의 JSON 을 읽어 돌려준 뒤 임시 폴더를 지운다.
- `tz-vitest.config.ts`: `mergeConfig(루트 vitest.config.ts 기본 export, { test: { include: ["integration_test/acceptance/e2-e3-54-23/**/*.ts"], reporters: ["dot"] } })`. 기본 `include` 는 `*.test.*` 만 집어서 `.test.` 없는 probe 를 못 돌린다. 자식은 probe 경로 위치 인자로 파일 하나만 돌리고 부모 실행은 이 설정을 읽지 않는다.
- `tz-env-probe.ts`: `// @vitest-environment node` 시험 파일이다. `it("tz probe")` 가 `{ offset: new Date(0).getTimezoneOffset(), tz: process.env.TZ ?? null }` 를 `TZ_PROBE_OUT` 경로에 쓴다. 그 값이 없으면 던진다.
- `env.test.ts` 셋째 블록: (f) `runInTimezone({ probe: <tz-env-probe 경로>, tz: "UTC" })` 의 `offset` 이 0 이고 `"Asia/Seoul"` 은 `-540` 이다. 두 실행에 `vi.setConfig({ testTimeout: 120_000 })` 를 건다. 실행기가 `TZ` 를 자식에 안 넘기면 두 값이 같아져 red 다.
- revert-to-red: 실행기 환경에서 `TZ` 를 빼면 두 offset 이 같아져 (f) 가 red. 되돌린 뒤 green.
- V3 절차(임시 파일, 커밋 안 함): `tmp-typecheck-probe.ts` 에 `import { expectTypeOf } from "vitest"; expectTypeOf(1).toEqualTypeOf<string>();` 한 줄만 두고 전체 게이트 래퍼를 돌려 `typecheck` 가 red 인지 본다. 예측은 green 이다(인수 경로는 어느 tsconfig 에도 없다. `AGENTS.md`). green 이면 PR 본문에 그 사실과 「`expectTypeOf` 는 런타임에 아무것도 안 해서 CIC-0002 도 못 잡는다(batch 1 `env:` 케이스)」 를 적고 TASK-0b 에 `vitest --typecheck` 로 도는 `*.test-d.ts` 에 두라고 적는다. red 면 그 사실을 적는다. 확인 뒤 임시 파일을 지운다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2, 4 | integration | node `env.test.ts` 의 (a) `server-only` 대체 뒤 `result-reading` import / (b) `getNow`·`readRequestCookieHeader`·`enabledLocales`·`isPaidSaleOpen` 대체와 되돌림 / (c) `JSDOM` 으로 `[data-ux-key="x"]` / (d) `Date` 만 바꾼 시계 아래 `setTimeout(…,10)` / (f) `TZ=UTC`·`Asia/Seoul` 자식 프로세스 offset 0·−540. 래퍼 `--only integration_test/acceptance/e2-e3-54-23/env.test.ts` 가 green | `corepack pnpm test test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23` 에서 `env:` 테스트가 모두 통과한다. 확인하는 것: (a) `vi.mock('server-only', () => ({}))` 뒤 `apps/web/server/result-view/result-reading` 을 import 할 수 있다, (b) `getNow()`·`readRequestCookieHeader()`·`enabledLocales()`·`isPaidSaleOpen` 을 `vi.mock` 으로 바꾸고 되돌릴 수 있다, (c) node 파일에서 `new JSDOM(html).window.document` 로 `[data-ux-key="x"]` 를 찾는다, (d) `vi.useFakeTimers({ toFake: ['Date'] })` 아래에서 `setTimeout(…, 10)` 이 실제로 끝난다, (e) jsdom 파일에서 `@testing-library/react` 로 버튼을 렌더하고 누름이 처리된다, (f) 자식 프로세스 실행기가 `TZ=UTC`·`TZ=Asia/Seoul` 로 돈 두 출력의 `new Date(0).getTimezoneOffset()` 이 각각 0·−540 이다. |
| V1 | 3 | widget | jsdom `env.test.tsx` 의 (e): `@testing-library/react` 로 버튼을 그려 `fireEvent.click` 하면 처리기가 돌고 바뀐 글이 그려진다. 래퍼 `--only test/acceptance/e2-e3-54-23/env.test.tsx` 가 green | `corepack pnpm test test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23` 에서 `env:` 테스트가 모두 통과한다. 확인하는 것: (a) `vi.mock('server-only', () => ({}))` 뒤 `apps/web/server/result-view/result-reading` 을 import 할 수 있다, (b) `getNow()`·`readRequestCookieHeader()`·`enabledLocales()`·`isPaidSaleOpen` 을 `vi.mock` 으로 바꾸고 되돌릴 수 있다, (c) node 파일에서 `new JSDOM(html).window.document` 로 `[data-ux-key="x"]` 를 찾는다, (d) `vi.useFakeTimers({ toFake: ['Date'] })` 아래에서 `setTimeout(…, 10)` 이 실제로 끝난다, (e) jsdom 파일에서 `@testing-library/react` 로 버튼을 렌더하고 누름이 처리된다, (f) 자식 프로세스 실행기가 `TZ=UTC`·`TZ=Asia/Seoul` 로 돈 두 출력의 `new Date(0).getTimezoneOffset()` 이 각각 0·−540 이다. |
| V2 | 3 | widget | `env.test.tsx`: `fire(target, { isIntersecting: true, intersectionRatio: 0.6 })` 한 번에 콜백 정확히 1회·기록된 `threshold` 반환 / 관찰하지 않는 대상은 0회 / 오프라인 주입 뒤 `fetch` 가 `TypeError` 로 reject·처리기 0회. 대역을 일부러 무동작으로 바꾸면 red(revert-to-red) | 지원 모듈 확인 테스트(`env:` 접두)가 관찰자 대역에 `fire(target, { isIntersecting: true, intersectionRatio: 0.6 })` 를 주면 등록한 콜백이 한 번 불리고 기록된 `threshold` 를 돌려주며, 반응 요청 대역이 오프라인 주입 때 `TypeError` 로 reject 하는 것을 단언하고 통과한다(대역이 늘 아무것도 하지 않아 거짓 통과하는 일을 막는다). |
| V3 | 4 | static | 임시 `tmp-typecheck-probe.ts`(틀린 `expectTypeOf` 한 줄)를 둔 채 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/e2-e3-54-23` 를 돌려 `typecheck` 의 red 여부를 기록한다. 예측은 green(인수 경로는 tsconfig 밖). 실측으로 확인하고 파일을 지운다 | TC-e2-e3-54-23-002 의 `expectTypeOf` 를 CIC-0001 의 `corepack pnpm typecheck` 가 보는지 확인한다. 인수 테스트 디렉터리에 틀린 `expectTypeOf(1).toEqualTypeOf<string>()` 한 줄을 둔 임시 파일로 typecheck 를 돌려 실패하는지 보고(파일은 커밋하지 않는다) 결과를 PR 본문에 적는다. 보지 않으면 TASK-0b 가 그 단언을 `vitest --typecheck` 로 도는 인수 파일에 두도록 PR 본문에 적는다. |
| V4 | 1 | integration | node `env.test.ts`: Key 열하나 11개 중복 0·기존 Key 넷과 겹침 0 / `flattenCopyStrings(ALL_COPY)` 의 빈 문자열 0 | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다. Key 상수 열하나에 중복이 0, 문구 기대값 상수에 빈 문자열이 0 인 것을 `env:` 테스트가 단언한다. |
| V4 | 4 | static | 전체 게이트 래퍼가 `GATE_VERIFY_RESULT=green` 이고 `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 의 이 task 파일이 전부 `acceptance` 경로 아래라서 `--exclude '**/acceptance/**'` 가 모두 뺀다. 지원 모듈 이름에 `.test.` 가 없는 것도 확인 | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다. Key 상수 열하나에 중복이 0, 문구 기대값 상수에 빈 문자열이 0 인 것을 `env:` 테스트가 단언한다. |
| V5 | 4 | static | `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 의 모든 경로가 `test/acceptance/e2-e3-54-23/`·`integration_test/acceptance/e2-e3-54-23/` 아래이거나 `.planning/epics/e2-e3-54-23/impl/TASK-0d.md` 인지 눈으로 대조한다. `tmp-typecheck-probe.ts` 가 남아 있지 않은 것도 본다 | `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/e2-e3-54-23/**`·`integration_test/acceptance/e2-e3-54-23/**` 와 이 task 의 구현 문서 밖의 경로를 담지 않는다. |

결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정) 가운데 이 task 가 새로 쓰는 판정은 `findBandFixtures` 의 「첫 사람·못 찾음(null 빈값)」 과 `nextElementAfter` 의 「문서 순서」 둘이다. 두 판정 모두 batch 1·2 의 `env.test.ts` 가 포함 파일이고 검증 칸에 적었다.

## 5. 리스크·트레이드오프

- 리스크: 자식 vitest 를 부모 안에서 `spawnSync` 로 돌리면 실행당 3~6초가 더 든다. 대응: 두 실행 케이스에만 `testTimeout: 120_000` 을 걸고 실행은 UTC·KST 두 번으로 끝낸다. (f) 가 offset 두 값으로 `TZ` 전달을 직접 확인한다.
- 리스크: 루트 시험 파일에서 `../../../../packages/<이름>/src/index` 동적 import 가 규칙과 어긋날 수 있다. 대응: 패키지는 TS 소스를 내보내고 안쪽 import 는 확장자가 없다. batch 1 의 `SUB_AXIS_IDS` 길이 19 케이스가 첫 실측이다. 실패하면 `axes-access.ts` 한 곳만 `@/test-support/*` 로 우회하도록 바꾼다.
- 리스크: batch 2 의 결과 렌더 케이스가 「스텁 위에서 기존 화면만 그려진다」 는 가정에 기댄다. 대응: 단언을 유형 이름 요소 하나로 좁혔다. 그래도 red 면 `createResult`·`countReadings` 까지로 줄이고 사유를 6절에 적는다.
- 리스크: 공용 심볼 fan-in. 이 task 는 export 된 apps/web·packages 심볼을 바꾸지 않고 신규 파일만 둔다(TASK-0b 가 import 할 곳은 아직 0). graphify skip 사유: worktree 에서 graphify MCP 가 hook 으로 막혔다. 앞 에픽 지원 모듈과 같은 이름이 `e2-e3-54-23` 폴더에 없음은 Read 로 확인했다. 앞 에픽 export 가 바뀌면 깨지므로 import 이름을 2절 목록으로 한정했다.
- 리스크: `customParams` 가 기본 칸 여섯만 빼므로 `home_view` 가 예상 밖 키를 더 내면 `["layout"]` 단언이 어긋난다. 대응: 그때는 「`layout` 을 담고 기본 칸을 담지 않는다」 로 좁힌다.

## 6. 자가검증 기록

<!-- 워커가 batch 마다 채운다. 비어 있으면 `_N/A_` 로 채우지 않는다. -->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 중 이 batch 몫 (c)(d) 충족 · integration `integration_test/acceptance/e2-e3-54-23/env.test.ts` (JSDOM `data-ux-key` 찾기, `Date` 만 바꾼 시계 아래 `setTimeout` 10ms 완료·`restoreClock` 뒤 1초 넘게 벗어남). (a)(b)(f) 는 batch 2·4 몫이라 V1 전체는 아직 not-yet<br>V4 이 batch 몫 충족 · integration 같은 파일 (Key 열하나 11개·중복 0·정규식·기존 Key 넷과 겹침 0, `flattenCopyStrings(ALL_COPY)` 22개에 빈 문자열 0·시기 문장 여섯 서로 다름). V4 static 몫은 batch 4<br>V3 근거 케이스(`expectTypeOf(1).toEqualTypeOf<string>()` 이 런타임에 던지지 않음) 충족<br>래퍼 `--only integration_test/acceptance/e2-e3-54-23/env.test.ts` 마지막 회차 `GATE_PARTIAL_RESULT=green checks=1 sha=fbeccb54 files=1` | skip: worktree 에서 graphify MCP 차단. 신규 파일만 두고 apps/web·packages 의 export 심볼은 바꾸지 않았다(caller 대상 0) | 4건 모두 red 확인 뒤 Edit 로 되돌려 green. (1) `findBandFixtures` 가 첫 사람 대신 마지막 사람을 고르게 바꾸면 "먼저 나온 사람" 케이스 red. (2) `withoutGender` 를 `{ ...input }` 로 바꿔 gender 를 남기면 P2·P4 키 없음 케이스·`toFormBirth` 키 생략 케이스·gender 키 지움 케이스·성별 없는 집단 구간 케이스 넷이 red. (1)(2)를 함께 걸고 돌린 회차는 6건 실패(위 다섯에 아래 (3)의 임시 단언 하나)였다. (3) 루트 `import("@crossfate/axes")` 케이스에 임시 단언을 걸어 실측값을 읽었다: `Cannot find package '@crossfate/axes' imported from .../integration_test/acceptance/e2-e3-54-23/env.test.ts`. 루트에서 이름으로는 풀리지 않고 `loadAxes()` 상대 경로 길은 `SUB_AXIS_IDS` 길이 19 케이스가 green 이라 풀린다. (4) 임시 케이스로 머리 단언 셋을 스텁 위에서 불러 모두 던지는 것을 확인했다: `assertTimingUxKeysMatch`(11칸 어긋남)·`assertCopyEqualsAdrConstants`(8칸 어긋남)·`bandFixturesB`(`missing` 비지 않음). 임시 케이스는 지웠다 | - 테스트: `integration_test/acceptance/e2-e3-54-23/env.test.ts` ← V1(c)(d)·V3 근거·V4 — 케이스 22개 / 경계값 0·단위 변환 1·판정 순서 2·null 빈값 5·화면 동작 0 (나머지 14개는 환경 사실·상수 확인이라 결함 종류에 대응하지 않는다)<br>- 테스트 이름: 제목 22개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 22개 = 케이스 22개, 모두 V 대응. 환경 사실·상수 확인 14개는 결함 종류 없이 `env:` 계약(task 2절)에 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 중 이 batch 몫 (a)(b) 충족 · integration `integration_test/acceptance/e2-e3-54-23/env.test.ts` ((a) `server-only` 대체 뒤 `result-reading` 의 `buildResultReading` 이 함수. (b) `getNow`·`readRequestCookieHeader`·`enabledLocales`·`isPaidSaleOpen` 대체와 `resetModuleHolders`·`resetResultWorld` 되돌림). (f) 는 batch 4 몫, (e) 는 batch 3 몫이라 V1 전체는 아직 not-yet<br>V1 (b) 의 결과 만들기·결과 화면 읽기·구매 기록 시드·바로 다음 요소 도우미도 같은 파일에서 확인(결과 1건 생성·ko/en 결과 화면에 `TYPE_NAME_KEY` 요소·시드 셋의 `findBySubject` 결과·`nextElementAfter` 넷)<br>래퍼 `--only integration_test/acceptance/e2-e3-54-23/env.test.ts` 마지막 회차 `GATE_PARTIAL_RESULT=green checks=1 sha=6923f8b4 files=1` (45건: batch 1 22건 + batch 2 23건) | skip: worktree 에서 graphify MCP 차단. 신규 파일만 두고 apps/web·packages 의 export 심볼은 바꾸지 않았다(caller 대상 0) | 4건 모두 red 확인 뒤 Edit 로 되돌려 green. (1) `useNow` 가 값을 보관하지 않게 바꾸고 `nextElementAfter` 가 마지막 자손 대신 첫 자식에서 걷게 바꾸면 5건 red(`useNow`·`useReferenceNow` 케이스, 결과 화면 ko·en 둘이 `getNow` 미지정으로 던짐, `nextElementAfter` 자손 건너뛰기가 `'c'` 대 `'d'`). (2) `paidSaleGateModuleOf` 가 `useSaleOpen` 값을 무시하게 바꾸고 `seedPurchases("luck-deep-opened")` 가 열기 전 기록을 넣게 바꾸면 3건 red(`useSaleOpen(false)`·`useSaleOpen(true)` 케이스 둘과 `luck-deep-opened` 케이스. 래퍼 출력에는 뒤 둘만 남았고 첫째는 `useSaleOpen(false)` 로 추정한다) | - 테스트: `integration_test/acceptance/e2-e3-54-23/env.test.ts` ← V1(a)(b) — 새 케이스 23개(파일 전체 45개) / 경계값 0·단위 변환 0·판정 순서 5·null 빈값 4·화면 동작 0 (나머지 14개는 환경 사실·대역 동작 확인이라 결함 종류에 대응하지 않는다)<br>- 테스트 이름: 제목 23개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 23개 = 케이스 23개, 모두 V 대응. 환경 사실·대역 확인 14개는 `env:` 계약(task 2절)에 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 중 이 batch 몫 (e) 충족 · widget `test/acceptance/e2-e3-54-23/env.test.tsx` (`@testing-library/react` 로 그린 버튼을 `fireEvent.click` 하면 처리기가 돌고 글이 `Pay now 1` 로 바뀜). (f) 는 batch 4 몫이라 V1 전체는 아직 not-yet<br>V2 충족 · widget 같은 파일 (`fire(target, { isIntersecting: true, intersectionRatio: 0.6 })` 한 번에 콜백 정확히 1회·인자 그대로·기록된 `threshold` 0.5 / 관찰하지 않는 대상은 0회 / `restore()` 뒤 `typeof IntersectionObserver` 가 `"undefined"` / 오프라인 주입 뒤 `fetch` 가 `TypeError("Failed to fetch")` 로 reject 하고 처리기 0회 / 같은 요청이 오프라인이 아니면 처리기에 닿아 응답을 받음 / 쓰기 오류 주입 저장소는 `saveReaction`·`clearReaction` 이 reject 하고 `listReactions` 는 원본 값을 냄 / 처리기가 받은 `deps.store` 가 주입한 저장소). GA4 대역(`config` 가 섞여도 `home_view` 1건만 이벤트로 셈·`customParams` 키 `["layout"]`)·결제 흐름 대역(`pay-test`·구매 기록 `null`·`startCalls` 0)·jsdom `nextElementAfter` 도 같은 파일에서 확인<br>래퍼 `--only test/acceptance/e2-e3-54-23/env.test.tsx --only integration_test/acceptance/e2-e3-54-23/env.test.ts` 마지막 회차 `GATE_PARTIAL_RESULT=green checks=1 sha=df3bf1c9 files=2` (jsdom 13건 + node 45건) | skip: worktree 에서 graphify MCP 차단. 신규 파일만 두고 apps/web·packages 의 export 심볼은 바꾸지 않았다(caller 대상 0) | 4건 모두 red 확인 뒤 Edit 로 되돌려 green. (1) 관찰자 대역 `fire` 가 콜백을 안 부르게 바꾸면 V2 관찰자 케이스 red. (2) `createReactionDouble` 이 `offline` 을 무동작으로 바꿔 돌려주면 오프라인 reject 케이스 red(1+2 함께 건 회차는 13건 중 2건 실패·11건 통과). (3) `customParams` 가 기본 칸을 거르지 않게 바꾸면 `["layout"]` 케이스 red. (4) `failingWrites` 의 `saveReaction` 이 원본을 부르게 바꾸면 쓰기 오류 케이스 red(3+4 함께 건 회차도 2건 실패·11건 통과) | - 테스트: `test/acceptance/e2-e3-54-23/env.test.tsx` ← V1(e)·V2 — 케이스 13개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1 (나머지 12개는 환경 사실·대역 동작 확인이라 결함 종류에 대응하지 않는다)<br>- 테스트 이름: 제목 13개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 13개 = 케이스 13개, 모두 V 대응. 환경 사실·대역 확인 12개는 `env:` 계약(task 2절)에 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

### 1. 이 task 가 정한 것(TASK-0b 가 읽는 계약)

- 머리 단언 함수 다섯(`assertCopyEqualsAdrConstants`·`assertTimingUxKeysMatch`·`assertProbeAlive`·`assertEnglishEnabled`·`bandFixturesB`)은 TC 파일 `beforeAll` 에서 부르고 TASK-0a 스텁 위에서는 실패하는 것이 정상이다.
- `TZ` 실행 계약: probe 는 `// @vitest-environment node` 를 둔 `integration_test/acceptance/e2-e3-54-23/**/*.ts` 시험 파일이고 결과 JSON 을 `process.env.TZ_PROBE_OUT` 경로에 쓴다. 이름에 `.test.` 를 넣지 않는다. 그래야 부모 실행이 probe 를 집지 않고 자식이 설정 `include` 로만 집는다. 실행은 `runInTimezone({ probe, tz })` 하나다. PR 본문에 방법(vitest 자식 프로세스)과 이유(루트 직접 의존 중 별칭·워크스페이스 해석까지 주는 실행 도구는 `vitest` 뿐이고 Node 22 기본 type stripping 은 확장자 없는 워크스페이스 import 를 못 푼다)를 적는다.

### 2. 복사할 `vi.mock` 줄(node TC 파일 머리. 상대 경로는 `integration_test/acceptance/e2-e3-54-23/` 바로 아래 파일 기준)

```
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../result-expectation-gap/support/english-context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../result-expectation-gap/support/browser-context")).requestCookieModule);
vi.mock("@/server/fortune-calendar/now-source", async (o) => (await import("./support/module-holders")).nowSourceModuleOf(await o<object>()));
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("./support/module-holders")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async (o) => (await import("./support/module-holders")).libDbModuleOf(await o<object>()));
vi.mock("@/server/purchases/purchase-store", async () => (await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule);
// 이어서 epic-20261102 start-intent.test.ts:39-61 의 next/headers·navigation·cache·og·server 와 @/app/actions 대체 줄을 그대로 복사한다.
afterEach(resetResultWorld);
afterAll(() => { vi.doUnmock("@/i18n/config"); vi.resetModules(); });
```

새 줄은 `now-source`·`paid-sale-gate`·`lib/db` 셋이고 나머지는 앞 에픽 줄이다. `isPaidSaleOpen` 은 `useSaleOpen(true|false)` 로 정하고 정하지 않으면 원래 판정이다.
