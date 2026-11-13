<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-05
last-reviewed: 2026-11-05
status: draft
epic-key: e2-e3-54-23
task-id: TASK-0a
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0026·0027 6절의 새 심볼과 시험 도움 모듈을 타입 기본값 스텁으로 두고 ADR N절이 TASK-0a 에 맡긴 Source 대응을 적는다

## 판정 요약

**CR/blocked 판정: 해당 없음. 이 task 는 진행할 수 있다.** ADR-0026 N절의 조건부 확인 (가)는 **올해 운세 문장 함수·운세 달력이 E2·E3 원값이나 유형 키를 읽지 않는다**로 나왔다. `thisYearLine` 은 세운 십신과 해만 읽고 달력은 `year` 인자와 `WORK_AXES` 소축 여덟(E 영역 없음)만 읽는다(N절 1번 표 8행). ADR-0027 이 가정한 "결제 화면"이 Source 에 없다는 점은 상류 확인 후보다(판정 3).

- 만드는 것: ADR-0026·0027 6절 공개 API 전부를 타입 기본값 스텁으로 둔다(새 코드 파일 22개·새 단위 시험 2개·시그니처만 더하는 기존 파일 8개). `SUB_AXIS_IDS`(19)·`TYPE_KEYS`(32)는 스텁이 아니라 지금 판의 실제 값이다. 동작은 바뀌지 않는다.
- 지금 판정할 것(ADR·task 와 다르게 가는 결정):
  1. `RESULT_BODY_CHUNK_ELEMENTS` 에 다섯째 Key 를 **더하지 않는다**(ADR-0027 6절 `ux-key.ts` 줄). base 인수 시험 둘(`integration_test/acceptance/result-expectation-gap/head-checks.ts:88`·`page-chunks.test.ts:87`)이 길이 4 를 고정해 더하면 V4 가 깨진다. 그 시험을 고치는 task 가 함께 더한다.
  2. 기존 타입에 새 칸을 더하는 곳은 전부 **선택 칸(`?`)** 이다: `ResultReading.timing`·`typeKey`, `ResultBodyModel.timing`·`luckDeepEntryShown`, `assembleResultBody` 입력의 `luckDeepEntryShown`, `ReactionListProps.timingItem`·`afterTiming`, `ReactionListItem.axis`. ADR 은 필수 칸인데 필수로 두면 `assemble.test.ts`·`ResultBody.test.tsx` 의 객체 리터럴과 `page.tsx:292` 호출이 `typecheck` 에서 깨진다(시험·`app/**` 수정 금지, `apps/web/tsconfig.json` 이 시험 파일도 본다). 필수 전환은 칸을 채우는 task 가 시험과 함께 한다.
  3. **결제 진입 형태가 ADR-0027 가정과 다르다.** ADR 은 `luck_deep_entry` 가 `checkoutScreenElement(ADR-0004)` 의 별도 결제 화면으로 간다고 쓴다. Source 에는 그 함수가 없고 luck-deep 은 결과 페이지 안 결제 구획(`#paywall` → `Paywall` → `SaleCheckoutForm`)에서 판다. `checkout_view` 도 그 구획이 마운트될 때 나간다(`SaleCheckoutForm.tsx:165`). 그래서 ADR 시그니처의 상위 집합을 둔다. (a) `luckDeepCheckoutTarget(locale, resultId, render?)` 의 선택 셋째 인자 `render?: { paywallRendered: boolean; genderPickRendered?: boolean }`(기본 `paywallRendered: true`)와 `LuckDeepEntryProps.render?`. 목적지가 페이지 상태(`#paywall`·`#gender-pick`·`/birth`)에 달렸다. (b) `luckDeepEntryShownFor(locale, purchased, globalLaunch = false)`. 실제 `isPaidSaleOpen(locale, globalLaunch)` 는 영어 판매를 이 스위치로 가르는데 ADR 식은 인자를 빼서 스위치가 켜진 영어 화면에서 틀린다. (c) `CheckoutScreenObservation` 은 `test-support/paid-entry-flow.ts` 의 `PaidEntryCheckoutObservation` 과 일대일이라 꼴은 두고 구현 task 가 채운다. S3 에 확인을 요청한다.
  4. `yearFortuneText` 는 `thisYearLine` 의 별칭이 아니라 **새 함수**다. 기존 `thisYearLine(readings: AllReadings, locale)` 은 인자 꼴이 달라 별칭이 안 된다. `year.ts` 에 ADR 시그니처로 새로 두고 `thisYearLine` 은 그대로 둔다(task 2절 "별칭 export" 지침을 바꿈).
  5. `TypeKey` 는 `string` 별칭이다(리터럴 합집합 아님). Source 에 `TypeKey` 타입이 없고 스텁 기본값 `''` 도 합집합이면 못 쓴다. `TYPE_KEYS` 의 32개 값과 순서는 단위 시험이 고정한다.
  6. `calibrate-timing.ts` 는 ADR 경로를 지키고 `ops-cli.ts` 의 `runAsEntry` 관례를 따른다. `getTimingMessages` 사전은 ADR 의 `i18n/<locale>/resultTiming.*` 대신 `i18n/result-layout.json` 같은 로캘 키 JSON 모양을 따라야 하며 이 task 는 빈 문구 상수만 둔다.
- 남은 위험: (a) 필수 전환 때 시험 리터럴을 함께 고쳐야 한다. (b) batch 3·4 의 파일 수가 5개를 넘는다(스텁은 평균 15줄이라 줄 수는 200줄 안쪽이고 "batch 2~4개" 지시와 맞바꿨다). (c) 대응표 17행(특징 수 32유형 최솟값)은 셈 코드를 돌리지 못해 방법만 적었다. E2·E3 문장이 구조상 특징에 들 수 없어 결론은 같다. (d) V3 문구는 시험을 axes 에 두라고 하나 axes 는 narrate 를 import 할 수 없어 동일성 비교는 narrate 쪽 시험이 맡는다. (e) `verify_gate_mapping.py` 가 task 의 `V1 [static]:` 꼴을 읽지 못해 `GATE_MAPPING=skipped`(형식 밖)로 끝났다. 통과로 세지 않고 4절을 손으로 대조했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `ResultReading.typeKey`·`result_view.type_key` 값 표현. 한국어 5방향 키(`발산-순환-속전-확장-만기`)인가 결과 읽기가 쓰는 영문 코드 `type32`(`out-cir-fast-exp-late`)인가 | S3 담당과 값을 채우는 task | 한 표현을 정한다. 한국어 키면 `buildProfile` 의 `key` 를 밖으로 내야 하고 영문 코드면 `TypeKey` 정의가 바뀐다 |
| `lifeCyclesOf` 의 "각 1~9" 와 엔진 `reduceNumber`(`numerology/index.ts:92`)의 11·22·33 정지 규칙(월 11 일 11·22 입력이 있다). 엔진 index 에 export 도 없다 | 지표 구현 task | 단순 자릿수 합을 새로 짤지 마스터 수를 받을지 정한다 |
| 다섯째 Key 의 추가 시점(판정 1)과 결제 진입 가정 차이(판정 3) | QA(TASK-0b·0d)와 S3 ADR 소유자 | 인수 시험 둘의 4 를 5 로 고치는 task 지정. AC-016·022 관찰 지점을 결제 구획으로 읽는지 확인 |
| `TIMING_SPEC_DOC_PATH` 의 설계 스펙은 `AGENTS.md` 가 시점 박제(고치지 않음)로 적은 문서인데 AC-012 는 그 문서의 표지 JSON 블록을 요구한다 | PO·사람 | 박제 문서에 넣을지 살아 있는 문서로 옮길지 정한다. 이 task 는 경로 상수만 둔다 |
| 화면 유형 이름은 갈림 5개 이상이면 앞말이 붙는다(`typeNameFor` mixedCount ≥ 5). `typeName(typeKey, locale)` 이 기본 이름이면 TC-001·021 의 "같다"가 그 입력에서 서지 않는다 | 테스트 계획 담당 | "같다"를 앞말 없는 입력으로 한정하거나 `typeName` 이 mixedCount 를 받게 한다 |

## 1. 가정·전제

- A1: 의존 방향(`engines → axes → match → narrate → apps/web`)상 axes 는 narrate 를 import 하지 못한다(`packages/axes/package.json` 의존은 engines 뿐이고 narrate 가 이미 axes 에 의존한다). 그래서 `TypeKey`·`TYPE_KEYS`(32)는 axes 에 두고 narrate 의 `TYPE_KEYS` 가 axes 에서 읽는다(task 2절 지시). 순서는 `typeNames.ts:42-75` 의 `TYPE_ART` 삽입 순서와 같다.
- A2: `SubAxisId = AxisId`(`types.ts:15`)이고 `SUB_AXIS_IDS = AXES.map((a) => a.id)`(`definitions.ts:28`)다. ADR 가정 이름의 실제 대응은 N절 2번이다.
- A3: ADR 이 숫자·문자로 정한 상수만 값을 갖고 나머지는 task 2절 기본값을 쓴다. 규칙 함수도 구현하지 않는다(`luckStartBandOf` 는 `'early'`). 새 서버 모듈은 `import "server-only"` 를 넣지 않는다(`person-sub-axes.ts:8` 선례).
- A4: 새 시험 둘(`packages/axes/src/__tests__/keys.test.ts`·`packages/narrate/src/__tests__/typeKeys.test.ts`)은 V3 와 task 2절 `TYPE_KEYS` 항이 직접 요구한다. task 2절의 `*.test.*` 금지는 기존 시험 수정으로 읽는다. 새 화면은 띄우지 않는다(컴포넌트는 `null` 스텁).

## 2. 영향 파일

신규 경로의 부모 디렉터리는 실재한다(`packages/axes/src/time`·`timing` 은 이 task 가 만든다). 기존 파일은 Read 로 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `packages/axes/src/keys.ts` | 신규 | 소축 id·유형 키 상수 | read |
| `packages/axes/src/time/kst.ts` | 신규 | `kstYear` 스텁 | read |
| `packages/axes/src/timing/indicators.ts` | 신규 | 지표 타입·함수 스텁 | read |
| `packages/axes/src/timing/judge.ts` | 신규 | 판정 타입·함수 스텁 | read |
| `packages/axes/src/timing/spec.ts` | 신규 | 스펙 상수 | read |
| `packages/axes/src/index.ts` | 수정 | re-export·`computeAxes` 스텁 | read |
| `packages/axes/src/__tests__/keys.test.ts` | 신규 | V3 키 목록 고정 | read |
| `packages/narrate/src/timing.ts` | 신규 | 시기 문구 상수·함수 스텁 | read |
| `packages/narrate/src/year.ts` | 신규 | `yearFortuneText` 스텁 | read |
| `packages/narrate/src/typeNames.ts` | 수정 | `TYPE_KEYS` 출처 변경·`typeName` 스텁 | read |
| `packages/narrate/src/index.ts` | 수정 | re-export 두 줄 | read |
| `packages/narrate/src/__tests__/typeKeys.test.ts` | 신규 | 두 `TYPE_KEYS` 동일성 | read |
| `apps/web/server/results/timing-reading.ts` | 신규 | `timingReadingOf` 스텁 | read |
| `apps/web/server/result-view/timing-item.ts` | 신규 | 시기 항목 키·축 스텁 | read |
| `apps/web/server/result-view/result-reading-source.ts` | 수정 | 타입 추가·선택 칸 | read |
| `apps/web/server/result-view/assemble.ts` | 수정 | 선택 칸·`luckDeepEntryShownFor` 스텁 | read |
| `apps/web/lib/analytics/events.ts` | 수정 | 이벤트 셋·제약 넓힘 | read |
| `apps/web/lib/analytics/type-change.ts` | 신규 | 유형 변경 판정 스텁 | read |
| `apps/web/components/analytics/ResultViewTracker.tsx` | 신규 | `null` 스텁 | read |
| `apps/web/components/analytics/TrackOnFirstView.tsx` | 신규 | `children` 반환 스텁 | read |
| `apps/web/components/reactions/ReactionList.tsx` | 수정 | props 타입만 추가 | read |
| `apps/web/components/result-layout/ux-key.ts` | 수정 | 타입·`timingUxKey` 스텁 | read |
| `apps/web/components/result-layout/TimingBlock.tsx` | 신규 | `null` 스텁 | read |
| `apps/web/components/result-layout/LuckDeepEntry.tsx` | 신규 | `null` 스텁 | read |
| `apps/web/components/result-layout/luck-deep-checkout-target.ts` | 신규 | 목적지 스텁 | read |
| `apps/web/components/result-layout/timing-messages.ts` | 신규 | 빈 문구 상수·함수 스텁 | read |
| `apps/web/test-support/timing-sample.ts` | 신규 | 상수·표본 함수 스텁 | read |
| `apps/web/test-support/clock-scan.ts` | 신규 | `findClockReads` 스텁 | read |
| `apps/web/test-support/timing-spec-doc.ts` | 신규 | 스펙 블록 읽기 스텁 | read |
| `apps/web/test-support/luck-deep-entry-flow.ts` | 신규 | 진입 따라가기 스텁 | read |
| `apps/web/test-support/legacy-results.ts` | 신규 | 옛 결과 시드 스텁 | read |
| `apps/web/scripts/calibrate-timing.ts` | 신규 | 종료 코드 1 껍데기 | read |

**손대지 말 것**:
- `computeAll`·`computeSaju`·`computeNumerology` 인자 기본값과 `COMPUTE_ALL_REFERENCE_NOW_ISO`(TASK-4). 엔진 `index.ts` 에 `luckPeriods`·`reduceNumber` 를 export 하는 일도 포함한다.
- `packages/axes/src/rules/**`(TASK-2)·`packages/narrate/src/{locales/**,fortune.ts,profile.ts}`(TASK-3)·`selection-base.json`.
- `apps/web/app/**`·결제 화면·`Paywall`·`SaleCheckoutForm`·루트 레이아웃(TC-027·031·032 가 `baseline: green`).
- `result-view/result-reading.ts`(선택 칸이라 채울 필요 없음)·`fortune-calendar/kst-period.ts`(TASK-4)·`RESULT_BODY_CHUNK_ELEMENTS`·`ANALYTICS_EVENT_PARAMS` 기존 네 이벤트 값·`sanitizeEventParams` 본문.
- 기존 `*.test.*`·`test/acceptance/**`·`integration_test/acceptance/**`·`.github/**`·`package.json`·`apps/web/i18n/**`.

## 3. Commit 로드맵

파일 5개 규칙과 batch 2~4개 지시가 부딪혀 4개로 묶었다. batch 3·4 는 파일이 5개를 넘지만 한 책임이고 줄 수는 200줄 안쪽이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | axes 시각·시기 지표·판정·스펙 스텁과 소축·유형 키 상수 | `packages/axes/src/keys.ts`, `time/kst.ts`, `timing/indicators.ts`, `timing/judge.ts`, `timing/spec.ts`, `index.ts`, `__tests__/keys.test.ts` | `vitest run packages/axes`와 `typecheck`. 새 시험 `packages/axes/src/__tests__/keys.test.ts` |
| 2 | narrate 시기 문구·올해 문장 스텁과 유형 키를 axes 에서 읽기 | `packages/narrate/src/timing.ts`, `year.ts`, `typeNames.ts`, `index.ts`, `__tests__/typeKeys.test.ts` | `vitest run packages/narrate`(기존 `narrate.test.ts` 포함)와 `typecheck`. 새 시험 `packages/narrate/src/__tests__/typeKeys.test.ts` |
| 3 | apps/web 서버·분석·반응 목록 계약 스텁 | `apps/web/server/results/timing-reading.ts`, `server/result-view/timing-item.ts`, `server/result-view/result-reading-source.ts`, `server/result-view/assemble.ts`, `lib/analytics/events.ts`, `lib/analytics/type-change.ts`, `components/analytics/ResultViewTracker.tsx`, `components/analytics/TrackOnFirstView.tsx`, `components/reactions/ReactionList.tsx` | `typecheck`와 `vitest run apps/web/server apps/web/lib/analytics apps/web/components`(기존 `assemble.test.ts`·`ResultBody.test.tsx`·`client.test.ts` 통과) |
| 4 | 결과 화면 컴포넌트·시험 도움 모듈·보정 스크립트 스텁과 전체 게이트 | `apps/web/components/result-layout/ux-key.ts`, `TimingBlock.tsx`, `LuckDeepEntry.tsx`, `luck-deep-checkout-target.ts`, `timing-messages.ts`, `apps/web/test-support/timing-sample.ts`, `clock-scan.ts`, `timing-spec-doc.ts`, `luck-deep-entry-flow.ts`, `legacy-results.ts`, `apps/web/scripts/calibrate-timing.ts` | CIC-0001 다섯 명령(V1)과 V2 표와 V4 base 대 PR 비교와 V5 `git diff --name-only` |

위 명령의 `vitest`·`typecheck` 는 `corepack pnpm exec vitest`·`corepack pnpm typecheck` 다.

**batch 1 시작 전에** base(`a1106df9`)에서 (1) `corepack pnpm test --exclude '**/acceptance/**'` 요약 줄과 (2) `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json --outputFile.json=/tmp/acc-base-e2e3-0a.json`(V4 기준)을 기록한다.

세부 지침(task 2절에 없는 것만):
- batch 1: `computeAxes` 스텁은 `{ subAxes: {} as Record<SubAxisId, number>, e2: judgeE2(ind), e3: judgeE3(ind), typeKey: '' }` 이다. `keys.test.ts` 는 `SUB_AXIS_IDS` 길이 19·집합이 `AXES.map((a) => a.id)` 와 같음과 `TYPE_KEYS` 길이 32·중복 0·`-` 로 나눈 다섯 조각이 각자 자리의 허용 값(`발산|축적` `순환|축적` `속전|만전` `확장|심화` `만기|조기`)임을 단언한다.
- batch 2: `typeNames.ts` 는 `import { TYPE_KEYS as AXES_TYPE_KEYS, type TypeKey } from "@crossfate/axes"` 후 `export const TYPE_KEYS: readonly TypeKey[] = AXES_TYPE_KEYS` 로 바꾸고 `TYPE_ART: Record<TypeKey, string>` 로 타입만 좁힌다. `typeKeys.test.ts` 는 두 `TYPE_KEYS` 의 `toEqual`(순서까지)과 `Object.keys(typeNames("ko"))` 와의 집합 일치를 단언한다.
- batch 3: `assemble.ts` 는 입력 타입에 `luckDeepEntryShown?: boolean` 만 더하고 **반환 객체에 새 키를 넣지 않는다**(모델 전체를 `toEqual` 로 보는 시험이 있을 수 있다). `events.ts` 는 세 이벤트를 `AnalyticsEventParamMap`·`ANALYTICS_EVENT_PARAMS` 에 더하고 제약을 `satisfies Readonly<Record<AnalyticsEventName, readonly string[]>>` 로 넓히며 `ANALYTICS_PARAM_VALUES` 에 `type_key`·`type_changed`·`section`·`axis`·`value` 를 빈 배열로 더한다(`as const` 유지).
- batch 4: `TimingBlock`·`LuckDeepEntry` 의 반환 타입은 `JSX.Element | null` 이다(구현 task 가 좁힌다). 시각 상수는 `new Date('2026-09-06T00:00:00+09:00')` 꼴이고 `withoutGender` 스텁은 입력을 그대로 돌려준다. `LEGACY_RESULT_FIXTURES_PATH='apps/web/test-support/__fixtures__/legacy-results.json'`(덤프는 만들지 않는다). `TIMING_SPEC_DOC_PATH='docs/superpowers/specs/2026-09-06-crossfate-design.md'`. `calibrate-timing.ts` 는 `./ops/ops-cli.ts` 의 `runAsEntry` 로 `main` 을 등록하고 `parseArgs` 로 `--out` 을 읽어 `{ exitCode: 1, lines: [...] }` 를 돌려준다(`ops/dump-selection.ts` 와 같은 모양).

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 4 | static | CIC-0001 다섯 명령을 이 순서로 돌려 종료 코드 0. 착수 전과 batch 4 뒤의 통과 수를 PR 본문에 적는다(줄면 안 된다) | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 머지 전후 vitest 요약 줄의 통과 수가 줄지 않았다(PR 본문에 적는다). |
| V2 | 4 | static | N절 3번 이름마다 아래 `rg` 를 돌려 빠진 이름 0. 상수는 `rg -n "00:00:00\+09:00" apps/web/test-support/timing-sample.ts` 3줄과 `node -e` 로 세 시각의 `toISOString()` 확인 | ADR-0026·0027 6절의 export 이름마다 `rg -n "export (type\|interface\|const\|function\|async function\|\{)[^;]*\b<이름>\b" packages apps/web` 가 한 줄 이상을 낸 표가 PR 본문에 있고 빠진 이름이 0개다. 2절 「ADR 이 값을 정한 상수」 열하나의 값이 ADR 6절·테스트 계획 1절과 같다(`BOUNDARY_REFERENCE_TIMES` 의 `toISOString()` 셋이 `2026-09-05T15:00:00.000Z`·`2026-12-31T15:00:00.000Z`·`2030-12-31T15:00:00.000Z`). |
| V3 | 1, 2 | unit | `keys.test.ts` 가 `SUB_AXIS_IDS` 길이 19·집합 일치와 `TYPE_KEYS` 길이 32·중복 0·형태를 단언한다. 동일성은 narrate 쪽 `typeKeys.test.ts` 가 값·순서 일치로 단언한다 | 지금 판에서 `SUB_AXIS_IDS` 가 길이 19 이고 `AXES.map((a) => a.id)` 와 같은 집합이며, `TYPE_KEYS`(axes 쪽)가 길이 32 이고 narrate 의 `TYPE_KEYS` 와 같은 집합이다. 이 둘을 보는 단위 시험이 `packages/axes/src/__tests__/` 에 있고 통과한다. <!-- style-exempt: V 원문 인용 --> |
| V4 | 4 | integration | batch 4 뒤 인수 시험을 `--reporter=json --outputFile.json=/tmp/acc-pr-e2e3-0a.json` 으로 돌려 base 결과와 테스트 이름별로 비교한다. base 에서 이미 red 인 시험(open-to-unlock brief 대조 2건 등)은 회귀로 세지 않는다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 테스트 명령)를 이 PR 의 base(epic root)와 이 PR 에서 돌린 결과 표가 PR 본문에 있고 base 에서 통과하던 테스트가 이 PR 에서 하나도 실패하지 않는다. |
| V4 | 4 | widget | 같은 실행의 jsdom 인수 시험 가운데 `reaction-*.test.tsx`(ReactionList)·`ga4-privacy.test.tsx`·`head-checks.ts`·`page-chunks.test.ts`(길이 4)가 base 와 같은지 이름으로 확인 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 테스트 명령)를 이 PR 의 base(epic root)와 이 PR 에서 돌린 결과 표가 PR 본문에 있고 base 에서 통과하던 테스트가 이 PR 에서 하나도 실패하지 않는다. |
| V5 | 4 | static | N절 1번 표를 PR 본문에 싣는다. `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `packages/**`·`apps/web/**`·이 문서뿐이고 `apps/web/app/**`·기존 `*.test.*`·인수 경로·`.github/**`·`package.json`·`rules/**`·`locales/**` 는 0줄 | PR 본문 대응표에 `context/TASK-0a.md` 4절 행마다 확인한 값과 검색 명령·출력이 있다. `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `packages/**`·`apps/web/**`(2절 제외 목록 밖)와 이 task 의 구현 문서 `.planning/epics/e2-e3-54-23/impl/TASK-0a.md` 밖의 경로를 내지 않는다. |

결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작)을 새로 쓰는 batch 는 없다. 두 새 시험은 고정 목록만 확인한다.

## 5. 리스크·트레이드오프

- `ANALYTICS_EVENT_PARAMS` 는 `as const satisfies …readonly string[]` 라 ADR 선언보다 좁은 리터럴 튜플이지만 `readonly string[]` 에 대입되므로 ADR 사용처가 컴파일된다. `sanitizeEventParams` 의 `[0]` 이 첫 키를 리터럴로 받아야 `ANALYTICS_PARAM_VALUES[key]` 인덱싱이 `noUncheckedIndexedAccess` 아래서 통한다.
- `sanitizeEventParams` 는 첫 키 하나만 검사·전송한다(`events.ts:37-51`). 키가 둘인 `result_view`·`trait_feedback` 을 이 함수로 보내면 둘째 키가 빠진다. 이 task 는 이벤트를 보내지 않아 영향이 없고 분석 이벤트 구현 task 가 일반화해야 한다.
- `TrackOnFirstView.tsx` 는 `'use client'` 인데 `TIMING_VIEW_THRESHOLD` 를 같이 내보낸다(ADR 위치). 서버 모듈은 클라이언트 모듈의 비컴포넌트 export 를 값으로 쓸 수 없어 이 상수는 같은 파일 안에서만 읽는다. `type-change.ts` 가 나중에 `kstYear` 를 `@crossfate/axes` 에서 가져오면 엔진·규칙이 클라이언트 번들에 따라온다.
- `luckPeriods`·`luckDirection`·`luckStartAge`·`reduceNumber` 는 엔진 `index.ts` 가 export 하지 않는다(대응표 3·4·33행). 구현 task 는 `computeSaju(input, 임의 now).raw.luck`(시각 무관)을 읽거나 엔진 index export 를 더해야 한다.
- 공용 심볼 fan-in: graphify skip 사유는 worktree 에서 graphify MCP 가 hook 으로 막힌 것이다. `Grep` 으로 호출처를 셌다. `ResultReading` 은 `result-reading.ts`·`sentence-sources.ts`·`assemble.ts`·`handle-reaction.ts` 와 시험 4개 이상이라 5개를 넘어 선택 칸으로 호환한다. `ResultBodyModel`·`ReactionListProps`·`assembleResultBody`·`ANALYTICS_*` 도 호출처가 실제로 잡혔다.
- 대응: batch 마다 `typecheck` 를 먼저 돌려 시험 리터럴과의 충돌을 조기에 잡는다. 기존 시험이 깨지면 그 칸을 선택으로 되돌리고 N절 4번에 한 줄을 덧붙인다.

## 6. 자가검증 기록

<!-- 워커가 batch 마다 채운다. 비어 있으면 `_N/A_` 로 채우지 않는다. -->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 axes 쪽 충족 · unit packages/axes/src/__tests__/keys.test.ts (소축 id 19개와 `AXES.map` 일치, `TYPE_KEYS` 32개·중복 0·다섯 칸 허용 값). narrate `TYPE_KEYS` 와의 동일성은 batch 2 로 이월. V1·V2·V4·V5 는 batch 4 몫 | 공용 심볼 신규 export 만 더했고 기존 export 의 시그니처·값은 그대로다. skip: worktree 에서 graphify MCP 가 막혀 Grep 으로 대신했다(`kstYear` 등 새 이름은 packages 안 caller 0, 이름 충돌 없음을 `typecheck` 로 확인) | `TYPE_KEYS` 마지막 키 끝 글자를 지워 `--only` 로 돌리니 "모든 키가 … 허용된 값만 쓴다" 1건이 red, 되돌린 뒤 green | 테스트: packages/axes/src/__tests__/keys.test.ts ← V3 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (고정 목록 확인이라 다섯 종류 밖. task 가 목록 고정을 직접 요구해 씀)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V3 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 narrate 쪽 충족 · unit packages/narrate/src/__tests__/typeKeys.test.ts (narrate `TYPE_KEYS` 와 axes `TYPE_KEYS` 의 값·순서 일치, 유형 이름 표 키 집합과 일치). 기존 `narrate.test.ts` 포함 전체 게이트 `GATE_VERIFY_RESULT=green checks=5` | 공용 심볼 `TYPE_KEYS`(narrate)의 타입이 `string[]` 에서 `readonly string[]` 로 바뀜. Grep 으로 사용처 2곳(`typeNames.ts` 자체, `narrate.test.ts`)을 세어 읽기만 해서 호환. 값·순서는 그대로. skip: worktree 에서 graphify MCP 차단 | `TYPE_KEYS` 를 `AXES_TYPE_KEYS.slice(1)` 로 바꿔 `--only` 로 돌리니 길이 32 단언이 red(31), 되돌린 뒤 green | 테스트: packages/narrate/src/__tests__/typeKeys.test.ts ← V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (고정 목록 확인)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V3 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | 이 batch 에 배정된 V 는 없다(4절). 검증 열의 `typecheck` 와 기존 시험(`assemble.test.ts`·`ResultBody.test.tsx`·`client.test.ts` 포함)은 래퍼 전체 게이트로 확인했다: `GATE_VERIFY_RESULT=green checks=5 sha=a54ebcae tree=49c1c803`. 새 칸은 모두 선택 칸이고 `assembleResultBody` 반환 객체에 새 키를 넣지 않았다 | 공용 심볼 변경: `ResultReading`(선택 칸 `timing`·`typeKey`), `ResultBodyModel`(선택 칸 `timing`·`luckDeepEntryShown`), `assembleResultBody` 입력(선택 칸), `ReactionListProps`(`items` 를 `ReactionListItem[]` 로 넓히고 선택 칸 `timingItem`·`afterTiming`), `AnalyticsEventParamMap`·`AnalyticsEventName`(이벤트 셋 추가), `ANALYTICS_EVENT_PARAMS`(제약을 `readonly string[]` 로 넓힘)·`ANALYTICS_PARAM_VALUES`(빈 배열 키 다섯). skip: worktree 에서 graphify MCP 가 막히고 worktree 그래프가 없다. Grep 으로 앞 다섯 이름을 쓰는 파일을 세니 정의 파일 밖 17개(시험·인수 시험 포함)라 5개를 넘는다. 시그니처는 선택 칸·넓힘뿐이고 기본값을 바꾸지 않아 호출부를 고치지 않았다(코드 주석에 호환 사유를 적음). 분석 상수는 `events.ts`·`client.ts`·`TrackOnMount.tsx`·인수 시험 `ga4-privacy.test.tsx` 가 쓴다 | 돌리지 않음. 이 batch 는 새 시험이 없고 판정 몸체도 없는 스텁이라 되돌려 볼 판별자가 없다 | 테스트: 미작성 — 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다(모두 타입 기본값을 돌려주는 스텁과 선택 칸 추가). 4절도 이 batch 에 V 를 배정하지 않았다<br>테스트 이름: 새 제목 0개<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: `events.ts` 의 "sanitizeEventParams 가 그 이벤트를 보내지 않는다"(함수를 주어로 세움) → "허용 값이 비어 있는 동안은 그 이벤트를 보내지 않는다" 로 고침. 그 밖 직역·의인화·자리 0건 |
| 4 | V1 충족 · static 래퍼 전체 게이트(CIC-0001 다섯 명령) `GATE_VERIFY_RESULT=green checks=5 sha=a54ebcae tree=709b9a06`(주석 한 줄을 고친 뒤 마지막 회차). 착수 전·후 통과 수 비교는 래퍼가 수를 세지 않아(`tests=unset`) PR 본문 몫으로 남김<br>V2 충족 · static Grep 으로 N절 3번 이름 전부(axes·narrate 38개, web 62개)에 `export …\b<이름>\b` 가 한 줄 이상, 빠진 이름 0. `timing-sample.ts` 의 `00:00:00+09:00` 은 3줄(`REFERENCE_TIME_2026_09_06`, 2027-01-01, 2031-01-01. 첫 경계 시각은 앞 상수를 다시 씀). `toISOString()` 은 무인 워커에서 `node -e` 가 막혀 손셈으로 대조했다(한국 0시 = 전날 15:00Z 라 `2026-09-05T15:00:00.000Z`·`2026-12-31T15:00:00.000Z`·`2030-12-31T15:00:00.000Z`). `calibrate-timing.ts` 는 파일이 있고 `parseArgs` 로 `out` 을 읽는다<br>V4 충족 · integration·widget 인수 시험 226파일 전부(`git ls-files` 의 `test/acceptance`·`integration_test/acceptance` 시험 파일 전체)를 래퍼 `--only` 다섯 묶음(43·96·42·42·3)으로 이 작업트리에서 돌려 모두 `GATE_PARTIAL_RESULT=green`. 실패 0건이라 base 에서 통과하던 시험이 실패한 것도 0건이다. `reaction-*`·`ga4-privacy`·`page-chunks`(길이 4) 포함. base 쪽 실행과 이름별 표는 커밋 없이 base 를 돌릴 수 없어 PR 본문 몫으로 남김<br>V5 충족 · static `git diff --name-only origin/epic/e2-e3-54-23` 가 `packages/**` 12줄과 `apps/web/**` 5줄이고 새 파일 15개도 모두 `apps/web/**` 다. `apps/web/app/**`·기존 `*.test.*`·인수 경로·`.github/**`·`package.json`·`rules/**`·`locales/**` 0줄. 대응표는 N절 1번 | 공용 심볼 변경: `RESULT_BODY_CHUNK_ELEMENTS` 는 그대로 두고 `ux-key.ts` 에 새 타입·함수만 더함. 나머지는 새 파일의 새 export 라 호출자 0. skip: batch 3 과 같은 사유(graphify MCP 차단·worktree 그래프 없음) | 돌리지 않음. 새 시험이 없고 스텁만 더해 판별자가 없다 | 테스트: 미작성 — 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다(컴포넌트는 `null`·children, 시험 도움 모듈과 보정 CLI 는 기본값 스텁). V 는 기존 게이트·인수 시험·Grep 으로 확인했다<br>테스트 이름: 새 제목 0개<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V3 보강 · 리뷰가 `typeKeys.test.ts` 의 `toEqual(AXES_TYPE_KEYS)` 는 같은 참조라 늘 참이라고 짚었다. 키마다 고른 그림을 늘어놓은 순서가 `TYPE_ART_FILES`(옮기기 전 목록의 원천인 그림 표 삽입 순서)와 같은지 보는 단언을 더했다. 인수 시험은 base(a1106df9)와 이 브랜치 모두 226파일 821건 통과, 단위 시험은 base 315파일 3,428건 → 이 브랜치 317파일 3,433건 | 공용 심볼 변경 없음(시험만 고침) | axes `TYPE_KEYS` 앞 두 키 순서를 바꿔 `--only` 로 돌리니 새 단언 1건이 red(`dawn-swallow.webp` 와 `bright-falcon.webp` 자리 바뀜), 되돌림 | 테스트: packages/narrate/src/__tests__/typeKeys.test.ts ← V3 — 케이스 3개(1개 더함) / 판정 순서 1(키 순서)<br>테스트 이름: 새 제목 1개 대조, 걸린 것 없음<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

### 1. Source 대응표 (`context/TASK-0a.md` 4절 전 행)

확인 위치는 이 worktree(epic root `a1106df9`)다. `git diff --stat 7734b7f6 a1106df9` 가 `.planning/` 26파일뿐이라 코드는 S4a 가 본 `7734b7f6` 와 같다. 명령은 `rg` 꼴로 적는다. 마지막 열이 비어 있으면 ADR 가정과 같다.

| # | 항목 | 확인한 값 | 명령 | ADR 가정과 다름 |
|---|---|---|---|---|
| 1 | 엔진 고정 기준 시각 상수 | `engines/src/index.ts:64` `COMPUTE_ALL_REFERENCE_NOW_ISO = "2026-09-06T00:00:00.000Z"`, `computeAll(input, now = new Date(COMPUTE_ALL_REFERENCE_NOW_ISO))`(:66) | `rg -n "COMPUTE_ALL_REFERENCE_NOW_ISO" packages` | `REFERENCE_TIME_2026_09_06` 은 ADR 이 `+09:00`(`2026-09-05T15:00Z`)이라 이 상수와 9시간 다르나 같은 해다 |
| 2 | 패키지 안 `new Date()`·`Date.now()` | 비시험 코드의 인자 없는 `new Date()` 는 `saju/index.ts:101`·`numerology/index.ts:113` 둘뿐이고 `Date.now()` 는 0건이다. 시각을 읽는 곳은 `now.getFullYear()` 3곳(`saju/index.ts:144,176`·`numerology/index.ts:124`) | `rg -n "new Date\(\)\|Date\.now\(\)" packages` | |
| 3 | E2·E3 규칙의 대운 점수 함수 | **이름 있는 함수가 없다.** 점수는 `axes/src/rules/saju.ts:179-217` 안 인라인이다(`rising` +2 `holding` −2 세운 ±1). 대운은 `r.currentLuck` 이 있을 때만 반영되고 그 나이는 `now.getFullYear() - civil.year + 1` 이다(`saju/index.ts:176`). 수비학은 `rules/numerology.ts:62-74` 개인년이고 타이 `rules/thai.ts:110-123` 은 시각을 읽지 않는다 | Read `saju.ts:165-218` | ADR `pillarScores` 의 "기존 대운 점수 함수"가 없다. 구현 task 가 `raw.luck[i].tenGod` 으로 새로 계산한다 |
| 4 | 대운수·순역행 기존 함수 | `engines/src/saju/luck.ts` 의 `luckDirection`(:29)·`luckStartAge`(:44)·`luckPeriods`(:68)·`currentLuck`(:97). **엔진 `index.ts` 는 이 넷을 export 하지 않는다**(:13). `SajuRaw` 에 시작 나이·방향 칸도 없다 | `rg -n "luckPeriods\|luckDirection" packages/engines/src` | 지표 구현에 엔진 index export 가 필요하다(이 task 밖). 대안은 `raw.luck[0].fromAge`(=`luckStartAge`) |
| 5 | 성별·출생 시각 없는 입력 | 성별 없음: `luck=null`·`currentLuck=null`(`saju/index.ts:153-179`)이라 E2 는 세운만(`saju.ts:196-206`). 시각 없음: `hasHour=false`·시주 `null`·계산용 시각 `DEFAULT_HOUR=12`(`engines/types.ts:71`) | Read `saju/index.ts` | |
| 6 | `SUB_AXIS_IDS`·`TYPE_KEYS` 실제 이름 | **`SUB_AXIS_IDS` 가 없다.** 소축 목록은 `AXES`(`definitions.ts:28` 19개)이고 타입은 `AxisId`. 유형은 `TYPE_KEYS`(`narrate/src/typeNames.ts:78` 32개 한국어 5방향 키)이고 `TypeKey` 타입은 없다(`string`) | `rg -n "SUB_AXIS_IDS\|TypeKey\|TYPE_KEYS" packages apps/web` → `TYPE_KEYS` 만 | `SUB_AXIS_IDS`·`TypeKey` 는 이 task 가 새로 둔다 |
| 7 | 유형 이름 조각 중 E2·E3 뜻 | 이름은 32개 고유 이름이다(`locales/ko/types.json:4-159`). 조각 구조는 키에 있고 다섯째 조각 `조기·만기` 가 E 영역 평균(E1·E2·E3)의 부호다(`profile.ts:200`). 이름 문자열에서 E2·E3 만의 낱말은 가려낼 수 없다 | Read `profile.ts:195-206` | 이름 단위 "조각"이 없다. 확정은 TASK-3 이고 `TIMING_TYPE_NAME_KEYS` 는 `[]`. E2·E3 값이 바뀌면 키 다섯째 조각이 바뀔 수 있다 |
| 8 | **(가)** 올해 운세 문장·달력이 E2·E3 원값·유형 키를 읽는가 | **읽지 않는다. CR 불필요.** `thisYearLine`(`narrate/src/fortune.ts:196-203`)은 `readings.saju.raw.currentYear.{tenGod,year}` 만 읽는다(`result-reading.ts:95-98` 도 같다). 달력 `yearFortune`·`yearDeepSections`(`fortune-calendar/year-content.ts:44,51`)는 `person`·`year` 인자만 쓴다. `person-sub-axes.ts` 는 `crossRead` 를 부르나 소축이 `WORK_AXES` 여덟(A2·D4·A3·D2·A4·C2·A1·B3 `groups/work-axes.ts:27-30`)뿐이다 | `rg -n "E2\|E3\|typeKey\|type32" apps/web/server/fortune-calendar` → 소축 파일 3개뿐 | |
| 9 | 604명 표본 파일 | **없다.** `__fixtures__` 는 `selection-base.json` 하나이고 입력 39개(스냅샷 78 = 입력 × ko·en)다 | Glob `**/__fixtures__/**`, `rg -c '"type32"' selection-base.json` → 78 | `syntheticSample604` 는 합성으로 짓는다(TASK-0b·보정) |
| 10 | 설계 스펙 경로와 E3 정의 어긋남 | 경로 `docs/superpowers/specs/2026-09-06-crossfate-design.md`(`AGENTS.md` 가 시점 박제로 적음). 스펙 119-120행 E3 「다음 변곡점: 연도」, 142-143행 E3 사주 `대운 전환`. 코드는 `definitions.ts:55-56` E3 `확장 국면`(−2~2 점수)이고 `saju.ts:209-217` 은 세운 십신, `numerology.ts:71-74` 는 개인년 `mobility` | Read 스펙 100-143 | 스펙 E3 는 연도 값이고 코드 E3 는 점수다. 박제 문서 충돌은 판정 요약 미결 |
| 11 | 결과·그룹·궁합·OG 의 유형 키·이름·E2·E3 저장·읽기 | **저장하는 곳이 없다.** `StoredReading`·`StoredMatch`(`lib/db/types.ts:14-26`)는 `input` 만 담고 이관 표(0001·0006·0008)에도 유형·점수 칸이 없다. 읽는 쪽은 요청마다 `crossRead(computeAll(...))`+`buildProfile` 로 계산한다: 결과 OG(`opengraph-image.tsx:61`)·궁합 페이지와 OG(`match/[id]/page.tsx:104`·`opengraph-image.tsx:76`)·유료 본문(`open-step/report-content-source.ts:71`·`match-paid-items-source.ts:65`) | `rg -n "buildProfile\|crossRead" apps/web` | 기준 시각 없이 `computeAll` 을 부르는 곳이 위 6곳이다(TASK-4) |
| 12 | 2026-09-06 고정에 기대는 시험 | 37파일(`rg -l` 결과)이다. 시험은 `packages` 의 narrate·match·engines·axes 시험 8개, `apps/web` 의 `year-fortune-texts`·`selection-golden`·`result-reading(-source)`·`person-source(.subaxes)`·`day-pillar-crosscheck`·`calendar-math`·`thaiZodiacLine`·`result-page-element`, 인수 `result-expectation-gap` 5개와 지원 3개 | `rg -l "COMPUTE_ALL_REFERENCE_NOW_ISO\|2026-09-06"` | |
| 13 | `paid_checkout_entry` 꼴·목적지·결과 아이디 경로·결제 화면 route | 키 `ux.result_expectation_gap.01.paid_checkout_entry` 는 결제 구획 폼(`Paywall` 의 `entryUxKey` → `SaleCheckoutForm.tsx:164`)에 붙는다. **링크가 아니라 폼**이고 제출은 서버 액션 `unlockReport`, 대상 아이디는 `Paywall.props.targetId` 다. 앞 단계 링크는 `offerCheckoutHref`(`offer-href.ts:25`)로 `#paywall`·`#gender-pick`·`/birth` 중 하나다. **결제 화면 route 는 없다**(`/result/[id]/checkout` 은 year-deep 전용. `offer-href.ts:20-23`). `checkoutScreenElement` 는 `apps/web` 에 없다 | `rg -n "paid_checkout_entry\|checkoutScreenElement\|checkout_view" apps/web` | ADR 의 "결제 화면"이 없다. 판정 요약 3 |
| 14 | luck-deep 가격 표기 함수 | `products(locale)["luck-deep"].priceLabel`(`narrate/src/products.ts:54`)과 `formatPrice`(`server/global-launch/sale-offer.ts:209`)·`formatPriceLine`(:159 국내 가격이면 `null`). 결제 구획은 `formatPriceLine(sale, appLocale) ?? product.priceLabel`(`SaleCheckoutForm.tsx:154`) | `rg -n "priceLabel\|formatPriceLine" apps/web` | |
| 15 | 특징 문장 `system` 값과 소축 대응표 | 특징은 **성격 영역(A) 구획에서만** 온다(`result-reading.ts:83-89`). 출처는 `{system:"axis", verdict:"<A1..A4>_positive\|negative", slot:0~1}`(`profile.ts:276-278`)와 `{system:"domain", verdict:"A_positive\|negative", slot:2+}`(:281-284)다. `traitAxisOfSource` 는 `"axis"` 면 `verdict.split("_")[0]` 이 소축 id 이고 `"domain"` 이면 `'type'` 이 자연스럽다(구현 task 확정) | Read `profile.ts:257-296` | ADR 은 특징에 E2·E3 문장이 섞일 수 있다고 보나 지금은 섞이지 않는다(16행). `isTimingAxisSource` 의 "특징에서 뺀다"는 지금 판에서 무동작이다 |
| 16 | 바꾸기 전 반응 항목 앞 4개에 E2·E3 문장이 든 표본 인원 | **0명(구조상).** 반응 항목은 `pickReactionItems(features)` 의 앞 4개(`reaction-items.ts:17-23`)이고 `features` 는 A 영역 구획에서 온다. 그 문장 출처는 소축 A1~A4(`profile.ts:269-280`)와 영역 문장뿐이라 E 영역의 E2·E3 문장이 들 수 없다 | Read `profile.ts:257-296` (코드 읽기로 확정. 셈 불필요) | ADR N절은 이 인원이 0 보다 클 수 있다고 가정했다 |
| 17 | E2·E3 를 뺀 특징 수의 32유형 최솟값 | **셈 코드를 이 task 에서 돌리지 못함. 방법만 적는다.** 구조상 E2·E3 가 특징에 없어(16행) 뺀 수 = 지금 수다. ko A 영역 `points` 는 최소 4줄(`locales/ko/domains.json:8-12`)이다. 방법: 일회용 스크립트(커밋 금지)가 `syntheticSample604` 의 모든 입력에 `buildReadingBundle(input, "ko", REFERENCE).reading.personality.features.length` 를 구해 `type32` 별 최솟값을 낸다. 3 미만이면 `REACTION_ITEMS_MIN=3` 때문에 반응 묶음이 사라진다 | Read `domains.json:1-60` | 셈 보류. task 2절이 이 task 에 계산 동작을 금지하므로 방법만 적는 것이 허용된다 |
| 18 | ADR-0024 구현 경로와 `ANALYTICS_EVENT_PARAMS` 꼴 | 경로는 S4a 목록과 같다(`lib/analytics/` 7개와 `components/analytics/` 5개). 꼴은 `{home_view:["layout"],…} as const satisfies Record<AnalyticsEventName, readonly ["layout"]\|readonly ["card"]\|readonly ["product"]>`(`events.ts:19-29`)이고 `sanitizeEventParams` 는 `[0]` 첫 키 하나만 검사·전송한다(:37-51) | `rg -n "ANALYTICS_EVENT_PARAMS\|ANALYTICS_PARAM_VALUES"` 4파일 | 제약이 단일 키 튜플 합집합이고 함수가 첫 키만 다룬다. 이 task 는 제약만 넓히고 함수는 그대로(5절) |
| 19 | 결과 행 덤프를 뽑을 커밋 | `git merge-base origin/epic/e2-e3-54-23 origin/main` = **`7734b7f6a19685e34d3bdad4f0d56bcdd0e89255`**(현재 `origin/main` 선두) | `git merge-base …` | |
| 20 | 체크리스트 경로(ADR-0028) | CI 체크 목록 파일은 Source 에서 찾지 못했다. `docs/legal-launch-checklist.md`·`scripts/lib/launch-checklist.ts` 는 출시 점검이라 용도가 다르다. CI 정의는 `.github/workflows/ci.yml` | Glob `docs/**/*checklist*` | 불명. Product 쪽 문서일 가능성이 크다 |
| 21 | 뿌리 `vitest run`·`typecheck` 가 `packages/` 를 담는가 | 담는다. 루트 `vitest.config.ts` 는 `@` 별칭만 두어 기본 포함 규칙이 `packages/**/*.test.ts` 도 돈다. `typecheck` = `tsc --build --force` 이고 루트 references 가 패키지 넷과 `apps/web` 다섯이다. 패키지 tsconfig 는 `src/**/*.ts`(시험 포함)다. eslint 는 `apps/web` 만 본다 | Read 각 tsconfig | |
| 22 | main 의 CIC-0002 리포트 단계 | 있다. `ci.yml:84-94` JSON 리포터와 `if: always()` artifact `ultra-acceptance-report` 업로드. `pull_request` 브랜치 필터는 없다(:7) | Read `.github/workflows/ci.yml` | |
| 23 | epic-20261102 epic root 의 main 머지·운영 배포 | 머지됨: `83ce67a3 Merge pull request #351 from sean5940/epic/epic-20261102` 가 `origin/main` 이력에 있다. 운영 배포 여부는 git 이력으로 가릴 수 없다 | `git log --oneline --all --grep="epic-20261102"` | 배포 여부는 미확정 |
| 24 | 기존 인수 시험의 렌더 환경 | jsdom 이다(`test/acceptance/**` 70파일에 `@vitest-environment jsdom` 계열 지시 156건). 실제 브라우저 시험은 `scripts/smoke.mjs` | `rg -c "jsdom\|@vitest-environment" test/acceptance` | |
| 25 | ADR-0005 운세 달력 계산 함수 이름·기간 인자 | `yearFortune(person, year: number)`·`yearDeepSections(person, year)`(`year-content.ts:44,51`), `weeklyLine(basis)`·`weeklyDeepSections(pair, matchId, week)`(`weekly-content.ts:33,83`), `personalYearNumber(birth, year)`(`calendar-math.ts:124`), `kstYear(at)`(`kst-period.ts:45`). 기간은 호출부가 `kstYear(now)` 로 정한 `year` 인자다 | `rg -n "^export (async )?function" fortune-calendar/year-content.ts` 등 | 테스트 계획의 둘째 선택지(ADR-0005 함수를 그대로 쓴다고 N절에 적음)에 해당한다. 해가 이미 필수 인자라 새 시그니처를 더하지 않는다 |
| 26 | 유형 이름 요소 Key(`TYPE_NAME_KEY`) | `ux.result_expectation_gap.01.type_name`(`ResultBody.tsx:90`). 레지스트리 파일은 Product 에 있어 이 조합만 확인했다 | Read `ux-key.ts:3-14` | 레지스트리 본문은 미확인 |
| 27 | luck-deep 결제 확인 상태의 시험 저장소 경로와 `getReportView` | `getReportView(product, subjectId, deps?, locale?)`(`open-step/report-view.ts:67`)가 `deps.store`(없으면 `getPurchaseStore()`)의 `findBySubject` 로 구매를 읽고 `viewKindOf` 가 `unconfirmed\|pre_open\|opened\|unchanged` 를 낸다. 시험은 `PurchaseStore`(`purchase-store.ts` 세 구현)에 기록을 저장해 넣는다 | Read `report-view.ts:40-102` | |
| 28 | luck-deep 가격 표기 함수 이름 | 14행과 같다 | | |
| 29 | `handleReactionRequest` 요청·응답 꼴과 상태값 | `handleReactionRequest(request, deps?)`(`server/reactions/handle-reaction.ts:60`). 요청 JSON `{resultId,itemKey,op:"save",value:"yes"\|"no"}` 또는 `{…,op:"clear"}`. 결과 `{status:"saved",…}`·`{status:"cleared",itemKey}`·`{status:"error",code}`이고 코드는 `unknown_item` 등 여섯 가지다. 항목 키 검증은 `pickReactionItems(reading.personality.features)` 에 있는지로 한다(:85) | Read `handle-reaction.ts:18-112` | 시기 항목 키를 받으려면 구현 task 가 :85 를 `reactionItemKeysOf` 로 바꿔야 한다 |
| 30 | `SUB_AXIS_IDS`·`TYPE_KEYS` 실제 이름과 골든 `axes-keys.json` 커밋 상수 | 6행과 같다. `SUB_AXIS_IDS` 가 base(`7734b7f6`)에 **없으므로** TC-007 의 "바꾸기 전에도 그 이름이 있어야 green"은 이 task 가 이름을 새로 두어야 선다. base 골든은 이름 대신 값(`AXES.map(a => a.id)`·narrate `TYPE_KEYS`)으로 뽑아야 한다 | | base 에 `SUB_AXIS_IDS` 가 없다 |
| 31 | 바꾸기 전 커밋의 대운수·순역행 함수(골든 `birth-time-default.json` 추출용) | 4행의 함수들이다. 엔진 index export 가 없어 `luck.ts` 를 상대 경로로 import 하거나 `computeSaju(input).raw.luck[0].fromAge` 로 읽는다 | | 4행과 같음 |
| 32 | 화면 유형 이름과 `typeName(typeKey, locale)` | 화면 이름은 `typeNameFor(key, cross.splits.length, locale)`(`profile.ts:205`)이고 `mixedCount ≥ 5` 면 앞말을 붙인다(`typeNames.ts:108-117`). `typeName` 이 기본 이름이면 갈림 5개 이상 입력에서 TC-001·021 의 "같다"가 서지 않는다 | Read `typeNames.ts:96-119` | 판정 요약 미결 마지막 줄 |
| 33 | 대운 기둥 여덟을 기준 시각 없이 읽는 길 | `luckPeriods` 는 시각 인자가 없다. 성별이 있으면 `computeSaju` 가 `raw.luck`(여덟 십신 포함)으로 낸다(`saju/index.ts:156-173`). `raw.luck` 은 `now` 와 무관하고 `currentLuck` 만 `now` 에 의존한다. 밖에서 직접 부르려면 엔진 index export 가 필요하다 | Read `luck.ts:68-94` | 4행과 같음 |

### 2. ADR 가정 이름의 실제 대응

- 같은 이름: `BirthInput`(`engines/src/types.ts:35`), `SentenceSource`(`result-view/result-reading-source.ts:11`), `AnalyticsEventName`(`lib/analytics/events.ts:17`), `D1Database`(`lib/db/d1.ts:34`), `buildResultReading`(`result-view/result-reading.ts:194`, 인자 4개). 별칭: `AppLocale` = narrate `Locale`(`locale.ts:20`, 9개 언어).
- 이 task 가 새로 둠: `SubAxisId = AxisId`·`SUB_AXIS_IDS`·`TypeKey = string`·`NarrateLocale = 'ko' | 'en'`. `TYPE_KEYS` 는 narrate 상수를 `packages/axes/src/keys.ts` 로 옮기고 narrate 가 다시 내보낸다.
- 유형 계산 진입 함수는 따로 없고 `buildProfile` 안의 지역 변수 `key`(`profile.ts:184-203`)다. 축 쪽 `computeAxes` 로 옮기는 일은 TASK-2·3 이 한다.

### 3. V2 이름 목록

ADR-0026·0027 6절(`context/TASK-0a.md` 2·3절)의 export 이름이다. 이미 있는 `kstYear`(`kst-period.ts`)·`ResultReading`·`ResultBodyModel`·`assembleResultBody`·`RESULT_BODY_CHUNK_ELEMENTS`(길이 4 유지)도 확인한다.
- axes: KST_OFFSET_MS, kstYear, LuckStartBand, LuckDirection, LUCK_START_BAND_AGE, LUCK_PILLAR_COUNT, luckStartBandOf, SajuTimingIndicators, LifeCycles, TimingIndicators, lifeCyclesOf, computeTimingIndicators, TimingBand, TimingBasis, E2Judgement, E3Judgement, timingScore, judgeE2, judgeE3, TimingAxisSpec, TIMING_BAND_CUTS, E2_E3_SCALE, TIMING_AXIS_SPEC, SUB_AXIS_IDS, TYPE_KEYS, SubAxisId, TypeKey, AxesResult, computeAxes
- narrate: NarrateLocale, TIMING_SENTENCES, timingSentence, CURRENT_PHASE_WORDS, findCurrentPhaseWords, E2_E3_TRAIT_SENTENCES, TIMING_TYPE_NAME_KEYS, typeName, yearFortuneText
- web 서버: TimingReading, timingReadingOf, TimingSentence, isTimingAxisSource, TIMING_ITEM_SYSTEM, timingItemKey, reactionItemKeysOf, TraitAxis, TRAIT_AXES, traitAxisOfSource, luckDeepEntryShownFor
- web 시험 도움: REFERENCE_TIME_2026_09_06, BOUNDARY_REFERENCE_TIMES, syntheticSample604, withoutGender, TypeSnapshot, typeSnapshot, countTypeChanges, distinctTypeKeys, ClockRead, findClockReads, readTimingSpecBlock, TIMING_SPEC_DOC_PATH, CheckoutScreenObservation, followLuckDeepEntryForTest, LEGACY_RESULT_FIXTURES_PATH, seedLegacyResults
- web 화면·분석: TimingElement01, TimingElement02, timingUxKey, TimingBlockProps, TimingBlock, LuckDeepEntryProps, LuckDeepEntry, LuckDeepCheckoutTarget, luckDeepCheckoutTarget, TimingMessages, TIMING_MESSAGES_KO, TIMING_MESSAGES_EN, getTimingMessages, luckDeepEntryLabel, ReactionListItem, ReactionListProps, AnalyticsEventParamMap, ANALYTICS_EVENT_PARAMS, ANALYTICS_PARAM_VALUES, TYPE_SEEN_STORAGE_KEY, TYPE_SEEN_MAX_ENTRIES, TypeSeenRecord, TypeSeenStore, resultPathKey, typeChangeFlag, localStorageTypeSeenStore, ResultViewTrackerProps, ResultViewTracker, TrackOnFirstViewProps, TIMING_VIEW_THRESHOLD, TrackOnFirstView
- `calibrate-timing.ts` 는 export 가 없는 CLI 라 파일 존재(`ls`)와 `--out` 처리(`rg -n '"out"'`)로 확인한다.

### 4. 기타

- `TypeKey` 가 `string` 이라 `Record<TypeKey, string>` 의 컴파일 보증은 약하고 두 `TYPE_KEYS` 의 동일성은 narrate 쪽 `typeKeys.test.ts` 가 맡는다. `scripts/import-type-art.mjs:63` 은 정규식 `art: "…"` 로 `typeNames.ts` 를 읽지만 `TYPE_ART` 표 모양과 맞지 않아 이미 0건이다. 이 task 의 변경은 새 영향을 주지 않는다.
