<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: done
epic-key: e2-e3-54-23
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0026, ADR-0027]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-e2-e3-54-23-TASK-0a-eafb982a9432
---

# TASK-0a: ADR-0026·0027 6절의 새 심볼과 시험 도움 모듈을 타입 기본값 스텁으로 두고 ADR N절이 TASK-0a 에 맡긴 Source 대응을 적는다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 ADR-0026 6절과 ADR-0027 6절(원문 사본 `context/TASK-0a.md` 2·3절)의 공개 API 시그니처 전부. 이 에픽 진입 웨이브의 인터페이스 스텁이다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: QA(TASK-0d·0b)가 테스트 계획의 자동 TC 32개를 구현 없이 컴파일·실행해 assertion 으로 실패시킬 수 있다(모듈이 없어 import 로 깨지지 않는다). 구현 task 2~7 이 심볼 이름·인자·반환 꼴을 바꾸지 않고 몸체만 채운다. ADR-0026·0027·0028 N절과 테스트 계획 N절 2 가 TASK-0a 에 맡긴 Source 사실이 한 표에 모인다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 모듈(스텁): `packages/axes/src/time/kst.ts`, `packages/axes/src/timing/{indicators,judge,spec}.ts`, `packages/narrate/src/timing.ts`, `packages/narrate/src/year.ts`(기존 올해 운세 문장 함수가 있으면 그 이름을 그대로 두고 ADR 이름을 별칭 export 로 더한다), `apps/web/server/results/timing-reading.ts`, `apps/web/server/result-view/timing-item.ts`, `apps/web/components/result-layout/{TimingBlock.tsx,LuckDeepEntry.tsx,luck-deep-checkout-target.ts,timing-messages.ts}`, `apps/web/lib/analytics/type-change.ts`, `apps/web/components/analytics/{ResultViewTracker.tsx,TrackOnFirstView.tsx}`, `apps/web/test-support/{timing-sample,clock-scan,timing-spec-doc,luck-deep-entry-flow,legacy-results}.ts`, `apps/web/scripts/calibrate-timing.ts`(인자를 읽고 종료 코드 1 로 끝나는 껍데기).
  - 기존 모듈에 시그니처만 더함: `packages/axes/src/index.ts`(`SUB_AXIS_IDS`·`TYPE_KEYS`·`AxesResult`·`computeAxes` 와 새 모듈 re-export), `packages/narrate/src/typeNames.ts`(`typeName`), `apps/web/server/result-view/result-reading-source.ts`(`TimingSentence`·`isTimingAxisSource`, `ResultReading` 의 `timing`·`typeKey` 칸 타입), `apps/web/server/result-view/assemble.ts`(`ResultBodyModel` 의 `timing`·`luckDeepEntryShown`, `luckDeepEntryShownFor`), `apps/web/components/result-layout/ux-key.ts`(`TimingElement01`·`TimingElement02`·`timingUxKey`), `apps/web/components/reactions/ReactionList.tsx`(`ReactionListItem.axis`, `timingItem`·`afterTiming` 를 받기만 함), `apps/web/lib/analytics/events.ts`(`AnalyticsEventParamMap` 의 새 셋 타입, `ANALYTICS_EVENT_PARAMS` 값 타입 `readonly string[]`), `apps/web/server/fortune-calendar/kst-period.ts`(바꾸지 않는다. 다시 내보내기는 TASK-4).
  - 스텁 값 규칙: 함수는 타입 기본값(`0`·`''`·`false`·`null`·빈 배열·빈 객체·`'false'`)을 돌려준다. `computeTimingIndicators` 스텁은 `{ saju: null, lifeCycles: [0, 0, 0], peakCycle: 0 }`, `judgeE2`·`judgeE3` 스텁은 `value: 0`·`band: 'early'`·`score: 0`·`basis: { lifeCycles: [0, 0, 0] }`, 시험 도움 `syntheticSample604` 는 빈 배열, `countTypeChanges` 는 `{ changed: ['stub'] }`, `distinctTypeKeys` 는 빈 `Set`, `findClockReads` 는 빈 배열, `readTimingSpecBlock` 은 null, `followLuckDeepEntryForTest` 는 `{ opened: false, product: null, subjectId: null }` 이다. 컴포넌트 `TimingBlock`·`LuckDeepEntry` 는 `null` 을, `ResultViewTracker` 는 `null` 을, `TrackOnFirstView` 는 `children` 을 그대로 그린다(이벤트 없음).
  - ADR 이 값을 숫자·문자로 정한 상수는 ADR 값을 둔다: `KST_OFFSET_MS`, `LUCK_START_BAND_AGE`, `LUCK_PILLAR_COUNT`, `TIMING_ITEM_SYSTEM`, `TIMING_VIEW_THRESHOLD`, `TYPE_SEEN_STORAGE_KEY`, `TYPE_SEEN_MAX_ENTRIES`, `REFERENCE_TIME_2026_09_06`, `BOUNDARY_REFERENCE_TIMES`, `LEGACY_RESULT_FIXTURES_PATH`, `TIMING_SPEC_DOC_PATH`. 표본으로 정할 상수(`TIMING_BAND_CUTS`·`E2_E3_SCALE`)는 `[0, 0]`·`0` 이고 `TIMING_AXIS_SPEC` 는 그 값을 담는다. 목록·문구 상수(`TIMING_SENTENCES`·`CURRENT_PHASE_WORDS`·`E2_E3_TRAIT_SENTENCES`·`TIMING_TYPE_NAME_KEYS`·`TIMING_MESSAGES_*`·`TRAIT_AXES`·`ANALYTICS_PARAM_VALUES` 의 새 셋)는 빈 문자열·빈 배열로 둔다.
  - `SUB_AXIS_IDS`·`TYPE_KEYS` 는 스텁이 아니다. 지금 판의 소축 19개(`AXES` 의 id)와 유형 키 32개(`packages/narrate/src/typeNames.ts` 의 `TYPE_KEYS`)와 같은 값을 `packages/axes` 에서 내보낸다(TC-e2-e3-54-23-007 이 `baseline: green` 이다). 의존 방향 때문에 axes 가 narrate 를 import 할 수 없으면 axes 에 같은 32개 목록을 두고 narrate 의 `TYPE_KEYS` 를 axes 에서 읽게 바꾼다. 그 경우 두 목록이 같은지 단위 시험 하나를 더한다.
  - Source 대응 기록: `context/TASK-0a.md` 4절의 행마다 epic root 에서 확인한 값과 검색 명령·출력을 PR 본문 대응표와 구현 문서에 적는다. ADR 가정과 다른 행은 권고 처리와 함께 적는다.
- 명시적 제외 (non-goals): 어떤 계산·렌더·응답·이벤트 동작도 바꾸지 않는다. `computeAll`·`computeSaju`·`computeNumerology` 의 인자 기본값과 `COMPUTE_ALL_REFERENCE_NOW_ISO`(TASK-4), 소축 규칙(`packages/axes/src/rules/**`, TASK-2), 문장·유형 이름 사전(`packages/narrate/src/locales/**`, TASK-3), `selection-base.json`, 페이지·레이아웃(`apps/web/app/**`), `.github/**`, 테스트 파일(`*.test.*`)·`test/acceptance/**`·`integration_test/acceptance/**`, `package.json` 의존성, Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 vitest 단위 테스트 전부, ADR-0019 골든 시험과 문체 시험, epic root 의 앞 에픽 인수 테스트 전부, `corepack pnpm build`, 결과 페이지·결제 화면 마크업(TC-e2-e3-54-23-027·031·032 가 `baseline: green` 이다).

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 심볼 이름·인자·반환 꼴을 그대로 둘 수 없는 Source 사정이 나오면 그 심볼을 적고 이 task 를 blocked 로 두어 S3 ADR 로 돌린다. 디렉터리만 다른 것은 실제 배치로 옮기고 대응표에 적는다(ADR-0026 6절 머리, ADR-0027 6절 머리).

## 4. 검증 기준

- [ ] V1 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 머지 전후 vitest 요약 줄의 통과 수가 줄지 않았다(PR 본문에 적는다).
- [ ] V2 [static]: ADR-0026·0027 6절의 export 이름마다 `rg -n "export (type|interface|const|function|async function|\{)[^;]*\b<이름>\b" packages apps/web` 가 한 줄 이상을 낸 표가 PR 본문에 있고 빠진 이름이 0개다. 2절 「ADR 이 값을 정한 상수」 열하나의 값이 ADR 6절·테스트 계획 1절과 같다(`BOUNDARY_REFERENCE_TIMES` 의 `toISOString()` 셋이 `2026-09-05T15:00:00.000Z`·`2026-12-31T15:00:00.000Z`·`2030-12-31T15:00:00.000Z`).
- [ ] V3 [static]: 지금 판에서 `SUB_AXIS_IDS` 가 길이 19 이고 `AXES.map((a) => a.id)` 와 같은 집합이며, `TYPE_KEYS`(axes 쪽)가 길이 32 이고 narrate 의 `TYPE_KEYS` 와 같은 집합이다. 이 둘을 보는 단위 시험이 `packages/axes/src/__tests__/` 에 있고 통과한다.
- [ ] V4 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 테스트 명령)를 이 PR 의 base(epic root)와 이 PR 에서 돌린 결과 표가 PR 본문에 있고 base 에서 통과하던 테스트가 이 PR 에서 하나도 실패하지 않는다.
- [ ] V5 [static]: PR 본문 대응표에 `context/TASK-0a.md` 4절 행마다 확인한 값과 검색 명령·출력이 있다. `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `packages/**`·`apps/web/**`(2절 제외 목록 밖)와 이 task 의 구현 문서 `.planning/epics/e2-e3-54-23/impl/TASK-0a.md` 밖의 경로를 내지 않는다.

## N. Notes

- 스텁 기본값은 TASK-0b 의 TC 가 assertion 으로 실패하게 하는 값이다. 예: `syntheticSample604` 가 빈 배열이면 TC-e2-e3-54-23-033·034 첫 단언(길이 604)에서, `countTypeChanges` 가 `['stub']` 를 내면 빈 목록 단언에서, `kstYear` 가 0 이면 TC-e2-e3-54-23-011 에서, `TIMING_SENTENCES` 가 빈 문자열이면 테스트 계획 1절 「문구」 머리 단언에서 실패한다. 스텁이 실수로 기대값을 맞히지 않게 ADR 이 정한 숫자·이름 상수 말고는 기대값을 넣지 않는다.
- `baseline: green` TC 는 007·027·031·032 넷이다. 007 은 위 `SUB_AXIS_IDS`·`TYPE_KEYS` 가 지금 값이어야, 027·031·032 는 결제 화면·결제 흐름·태그가 이 에픽 전과 같아야 green 이다. 그래서 이 task 는 결제 화면과 루트 레이아웃을 건드리지 않는다.
- ADR N절의 「TASK-0a 가 이 절에 적는다」 는 Product ADR 에 쓰라는 뜻이지만 S4b 는 Product 를 쓰지 못한다. 대응표는 PR 본문과 구현 문서에 남기고 ADR N절로 옮기는 일은 PO·사람 몫이다(INDEX N절 상류 확인 요청 1).
- ADR-0026 N절의 조건부 상류 확인(올해 운세 문장·운세 달력이 E2·E3 원값이나 유형 키를 읽는가)과 ADR-0027 N절의 조건부 셈(바꾸기 전 반응 항목 앞 4개에 E2·E3 문장이 든 표본 인원, E2·E3 를 뺀 특징 수의 32 유형 최솟값)은 이 task 의 대응표가 답한다. 읽는다고 나오면 이 task 를 blocked 로 두고 사유에 적는다(CR 대상).
- S4a 세션이 로컬에서 본 Source 값은 `context/TASK-0a.md` 5절이다. 원격 epic root 에서 다시 확인한다.
