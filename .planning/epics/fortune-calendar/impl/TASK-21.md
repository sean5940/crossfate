<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: active
epic-key: fortune-calendar
task-id: TASK-21
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-21.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-21 Q-fortune-calendar-59 답대로 고친 테스트 계획에 맞춰 그룹 픽스처를 소축 원값으로 바꾸고 TC-fortune-calendar-032 를 고치며 TC-fortune-calendar-088 을 쓴다

## 판정 요약

- 만드는 것: 그룹 픽스처 네 사람의 소축 원값(-2~+2) 칸 추가, 도우미 시험 고침, TC-fortune-calendar-032 다시 쓰기, `person-source` 를 대체하지 않는 새 TC-fortune-calendar-088. 영향 파일 7개(수정 5, 신규 2)와 이 문서, batch 3개.
- 지금 판정할 것:
  - 행 27 의 "기존 결과 계산이 소축 원값을 내는 함수" 는 Source 에 이름 붙은 단일 함수가 없다. 결과 하나의 원값은 `crossRead(computeAll(input, now))` 의 `verdicts[i].axis.id` 와 `verdicts[i].average` 다(`packages/axes/src/index.ts` 의 `crossRead`, `packages/engines/src/index.ts` 의 `computeAll`). 이 조합을 행 27 의 함수로 적는다. TASK-22 가 같은 조합으로 `subAxes` 몸체를 채워야 한다. 근거 위치는 `context/TASK-0a.md` 5절 행 27 과 `person-source.ts` 머리 주석(`AxisVerdict.average`)이다.
  - TC-fortune-calendar-088 기대값(원값)은 테스트 계획 원문대로 "기존 결과 계산이 낸 값" 에서 얻는다. 그 계산을 부르려고 `integration_test` 에서 `packages/axes`·`packages/engines` 소스를 상대 경로로 import 한다(`@crossfate/*` 는 루트 `node_modules` 에 없어 이름으로 풀리지 않는다). 계획 원문(`context/TASK-0b.md` TC-fortune-calendar-088 동작)에 import 방식 지정은 없다.
  - 기존 결과 저장 대역 자리는 `@/lib/db` 의 `store()` 를 `vi.mock` 으로 바꾸는 자리(기존 `support/target-seed.ts` 와 같은 쪽)로 잡았다. TC-fortune-calendar-088 원문 "기존 결과 저장의 시험 대역 자리(N절 4)" 의 해석이다.
- 남은 위험: 그룹 페이지 렌더(`getGroupView`)는 지금 스텁이라 렌더 단언이 끝까지 닿는지는 TASK-11·22 머지 뒤에야 알 수 있다. 렌더 부분의 기대값이 TASK-11 의 `group-view` 몸체와 어긋나면 그 task 에서 맞춘다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 행 27 함수를 TASK-22 가 같은 조합(`crossRead`+`computeAll`)으로 쓰는지 | TASK-22 impl 작성 | TASK-22 가 다른 함수를 고르면 blocked 로 두고 맞춘다(`context/TASK-0a.md` 5절 행 27 메모) |

## 1. 가정·전제

- A1: 그룹 픽스처의 기존 `axes` 칸은 옮긴 축 값(A 80·35·60·50 등)을 그대로 두어 기대값 상수 구실을 한다. 이 칸을 쓰는 다른 TC 의 단언(`GROUP_AXIS_EXPECTED` 의 75·45·100·91 등)이 숫자 한 자도 안 바뀌게 하려는 선택이다. 원값은 새 칸 `subAxisRaw` 에 둔다. task 2절 "지금 이름(`axes` 칸 등)을 바꾸면 …함께 고친다" 의 가장 작은 변경 쪽이다(원문이 이름까지 지정하지 않아 관습적 선택).
- A2: `subAxisValuesOf` 는 원값 칸(`subAxisRaw`)을 받아 `WORK_AXES` 의 묶인 소축 id 마다 그 원값을 채운다. 호출처 셋(`work-axis-scores.test.ts`·`support/b17-group-env.ts`·`group-deep-year-axes.test.ts`)은 `.axes` 대신 `.subAxisRaw` 를 넘기도록 맞춘다.
- A3: 원값 표는 1절 표 열여섯 칸 그대로다. A 1.2·−0.6·0.4·0, B 0.2·1.6·0.4·−0.36, C −1.2·0·1·0.64, D −0.2 넷. 기대 옮긴 값은 `(원값 + 2) × 25` 를 `Math.round` 한 값이 `axes` 칸과 같다는 것을 도우미 시험이 산술 한 번으로 대조한다(구현 함수를 부르지 않는다).
- A4: TC-fortune-calendar-088 은 `person-source` 만 대체하지 않는다. `now-source`·`release`·`purchase-store`·`group-store`·`weekly-views`·`result-creator`·`payment-requester`·`next/headers` 는 기존 그룹 TC(`group-peer-cards.test.ts`)와 같은 줄로 대체한다. `vi.mock("@/server/fortune-calendar/person-source", ...)` 줄은 이 파일에 쓰지 않는다(V2 가 0줄을 본다).
- A5: 기존 결과 저장 대역은 생년월일 칸만 채운 `StoredReading`(`{ id, input: { date }, createdAt }`)을 내는 `store()` 다. 세 결과(`r-a`·`r-b`·`r-c`)만 값을 내고 나머지 id 와 지운 결과(시험이 id 를 대역에서 빼서 만든다)는 null 이다. 그룹 저장소는 `memoryGroupWorld`(`support/b15-groups.ts`)로 멤버 A·B·C 그룹 G 를 seed 한다.
- A6: 기준 시각 두 개(2026-12-31 23:59:59 KST·2027-01-01 00:00:00 KST)는 `useNow` 로 정하고(`support/module-mocks.ts`) 단계 표지는 `useReleased(["week","year","group"])` 로 연다. 보는 사람은 B 의 소유 쿠키 세션(`sessionOf("B")`, `support/b17-group-env.ts`)이고 렌더는 `settleRender("group-page", ...)`(`support/observe.ts`)다.
- A7: red-first 설계. 스텁 `subAxes` 는 null 을 낸다. `work-axes.ts` 스텁은 `subAxisPercent`·`SubAxisRangeError`·`SUB_AXIS_RAW_MIN`·`SUB_AXIS_RAW_MAX` 를 export 하지 않는다(export 시그니처만 확인했고 몸체 로직은 근거로 쓰지 않았다). 그래서 TC-fortune-calendar-032 는 모듈 네임스페이스 import 로 읽고 네 심볼 존재 `expect` 를 맨 앞에 둔다. 스텁이 던지는 호출은 `settle` 로 감싸 값 비교로 실패시킨다. TC-fortune-calendar-088 은 `subAxes` 가 null 이 아니라는 `expect` 가 맨 앞이다. skip·`todo` 는 쓰지 않는다.
- A8: 새 화면·뷰가 없고 결함 수정 task 가 아니므로 컨테이너 대안과 근본 원인 표는 없다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/fortune-calendar/support/groups.ts` | 수정 | `GroupResult` 에 `subAxisRaw` 추가(열여섯 칸 원값). `subAxisValuesOf` 가 원값 칸을 받아 묶인 소축 id 마다 채운다. `groupPersonSource` 가 원값으로 `extraSubAxes` 를 만든다. 머리 주석을 원값 꼴로 고친다 | read |
| `integration_test/acceptance/fortune-calendar/support-groups.test.ts` | 수정 | 입력 표 단언을 원값 열여섯 칸 + 범위 −2~2 + 옮긴 값 대조로 바꾼다. 소축 값 만들기 시험이 묶인 id 마다 원값이 들어가는지 본다. 기존 `axes`(옮긴 값) 표 단언과 손계산 시험은 유지 | read |
| `integration_test/acceptance/fortune-calendar/work-axis-scores.test.ts` | 수정 | TC-fortune-calendar-032 를 원문 동작·관측 결과대로 다시 쓴다(네 사람 축 값, `subAxisPercent` 다섯 값·범위 밖 넷, `SUB_AXIS_RAW_MIN/MAX`, 0.016·0.016·0.056 시험 축 51, 소축 뺌, 원값 2.5, 75·45·100·91·78, 대칭). 0~100 시험값(80·81, 10·10·11)을 뺀다 | read |
| `integration_test/acceptance/fortune-calendar/support/b17-group-env.ts` | 수정 | 202 줄 `subAxisValuesOf(GROUP_RESULTS[key].axes)` 를 `.subAxisRaw` 로 맞춘다. 이름 맞춤 한 줄뿐 | qmd,read |
| `integration_test/acceptance/fortune-calendar/group-deep-year-axes.test.ts` | 수정 | 31 줄 `partyOf` 의 `subAxisValuesOf(GROUP_RESULTS[key].axes)` 를 `.subAxisRaw` 로 맞춘다. 기대값 숫자 변경 없음 | qmd,read |
| `integration_test/acceptance/fortune-calendar/support/b27-reading-source.ts` | 신규 | TC-fortune-calendar-088 도우미. (1) `@/lib/db` 모듈 대체 값을 내는 `readingStoreModule`(결과 id → 생년월일, 지운 id 는 null) (2) 기존 결과 계산이 낸 소축 원값을 읽는 `legacyRawSubAxes(birth)`(`crossRead(computeAll(...))` 의 `verdicts` 에서 `axis.id`→`average`) (3) 그룹 픽스처 A·B·C 의 세 결과 seed | read |
| `integration_test/acceptance/fortune-calendar/sub-axes-real-source.test.ts` | 신규 | TC-fortune-calendar-088. `// @vitest-environment node`. 이름 앞머리 `TC-fortune-calendar-088`. `person-source` 모듈 대체 없음 | read |
| `.planning/epics/fortune-calendar/impl/TASK-21.md` | 신규 | 이 문서 | read |

추가 확인한 경로(변경 없음, 실재 확인): `integration_test/acceptance/fortune-calendar/support/{b15-groups,b17-group-env,module-mocks,observe,stubs,target-seed,dates,pairs}.ts`, `integration_test/acceptance/open-to-unlock/support/page-env.ts`(`libDbModule`·`savedReading` 꼴), `apps/web/server/fortune-calendar/person-source.ts`(export 시그니처만), `apps/web/server/groups/work-axes.ts`(export 시그니처와 `WORK_AXES` 묶음만), `packages/axes/src/index.ts`(`crossRead`), `packages/engines/src/index.ts`(`computeAll`·`COMPUTE_ALL_REFERENCE_NOW_ISO`).

**손대지 말 것**: `apps/web/**`·`packages/**`·`vitest.config.ts`·`scripts/**`·CI·`ultra.config.json`(non-goal). `support-dates-pairs.test.ts` 의 `subAxes` null 단언(짝 픽스처는 소축을 내지 않는다). `GROUP_AXIS_EXPECTED` 의 숫자(78·71·82·74 와 축 점수). TASK-0d·18·19·20 의 도우미 시험. open-to-unlock 인수 테스트와 지원 모듈(읽기만 한다). 그룹 픽스처를 쓰는 다른 TC 파일은 `axes` 칸을 읽는 한 건드리지 않는다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 그룹 픽스처에 소축 원값 칸을 더하고 도우미 시험·호출처를 맞춘다 | `support/groups.ts`, `support-groups.test.ts`, `support/b17-group-env.ts`, `group-deep-year-axes.test.ts` (모두 `integration_test/acceptance/fortune-calendar/` 아래, 네 파일, 약 80줄) | `corepack pnpm exec vitest run integration_test/acceptance/fortune-calendar/support-groups.test.ts` green. 이어서 `group-deep-year-axes.test.ts` 가 이 batch 앞과 같은 결과(둘 다 red 면 같은 사유)인지 비교 |
| 2 | TC-fortune-calendar-032 를 바뀐 원문대로 다시 쓴다 | `work-axis-scores.test.ts`(한 파일, 약 110줄) | `corepack pnpm exec vitest run integration_test/acceptance/fortune-calendar/work-axis-scores.test.ts` 가 assertion 실패(첫 줄은 새 심볼 존재 단언)이고 import·수집·`TypeError` 가 0건 |
| 3 | TC-fortune-calendar-088 과 그 도우미를 쓴다 | `support/b27-reading-source.ts`, `sub-axes-real-source.test.ts`(두 파일, 약 170줄) | `corepack pnpm exec vitest run integration_test/acceptance/fortune-calendar/sub-axes-real-source.test.ts` 가 `subAxes` null 아님 단언으로 실패. 이어서 V1~V4 명령 전체 |

batch 2 는 batch 1 의 값을 쓰는 순서다. 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정) 중 하나를 새로 쓰거나 고치는 운영 코드 변경은 없다(QA task 라 시험 파일만 쓴다). 각 batch 의 새 시험 파일은 위 포함 파일에 이미 들어 있다.

세부 지침(워커용):

- batch 1 `groups.ts`: `GroupResult` 에 `subAxisRaw: GroupAxes` 를 더한다. `GroupAxes` 꼴(`Record<WorkAxisId, number>`)을 그대로 쓴다. 값은 A `{pace:1.2, structure:-0.6, communication:0.4, decision:0}`, B `{0.2, 1.6, 0.4, -0.36}`, C `{-1.2, 0, 1, 0.64}`, D `{-0.2 ×4}`. 축 값이 빠지면 축 이름을 밝혀 던지는 기존 규칙과 소축이 하나도 없으면 던지는 규칙은 그대로 둔다. `groupPersonSource` 는 `subAxisValuesOf(GROUP_RESULTS[key].subAxisRaw)` 를 쓴다.
- batch 1 `support-groups.test.ts`: (가) 원값 열여섯 칸이 표와 같다. (나) 열여섯 값이 모두 `>= -2 && <= 2`. (다) 각 칸의 `Math.round((raw + 2) * 25)` 가 `axes` 같은 칸과 같다(산술은 시험 안에서 한 번 하고 구현 함수는 부르지 않는다). (라) `subAxisValuesOf(B.subAxisRaw)` 가 묶인 id 마다 `B.subAxisRaw[axis.id]` 를 채우고 키 수가 묶인 소축 총수와 같다. (마) 축 값이 하나 빠지면 `decision` 을 밝혀 던진다(기존 단언 유지). (바) `groupPersonSource` 의 `subAxes("r-b")` 가 `subAxisValuesOf(B.subAxisRaw)` 와 같다.
- batch 2: 단언 순서는 아래와 같다. 파일 머리 주석을 원값 꼴로 고친다(B 0.2·1.6·0.4·−0.36 과 A 1.2·−0.6·0.4·0 에서 옮긴 값 55·90·60·41 과 80·35·60·50 을 거쳐 `100 - |차이|`). 네 심볼은 `import * as workAxes from "@/server/groups/work-axes"` 로 읽는다. 기존 named import 는 스텁에 있는 것(`MissingSubAxisError`·`ROMANCE_AXIS_LABELS_KO`·`WORK_AXES`·`overallWorkScore`·`workAxisScores`·`workAxisValue`)만 남긴다.
  1. 새 심볼 넷의 존재 `expect`(`typeof workAxes.subAxisPercent === "function"` 등, `SUB_AXIS_RAW_MIN`·`SUB_AXIS_RAW_MAX` 는 −2 와 2).
  2. 네 사람(A·B·C·D)의 `WORK_AXES` 마다 `workAxisValue(subAxisValuesOf(subAxisRaw), axis)` 가 `axes` 칸(A 80·35·60·50, B 55·90·60·41, C 20·50·75·66, D 45 넷)과 같다.
  3. 축 id·label 차례와 `ROMANCE_AXIS_LABELS_KO` 길이 6·겹침 없음(기존 단언 유지).
  4. `workAxisScores(B, A)` 점수 75·45·100·91, 종합 78.
  5. `subAxisPercent('s', raw)` 가 −2·0·2·0.5·−1.25 에서 0·50·100·62.5·18.75. −2.01·2.01·`NaN`·`Infinity` 는 `SubAxisRangeError` 이고 `subAxis` 가 `'s'`, `value` 가 넣은 값이다(`Object.is` 로 `NaN` 도 같다).
  6. 시험용 축(소축 `t1`·`t2`·`t3` 원값 0.016·0.016·0.056)의 `workAxisValue` 가 51.
  7. 묶인 소축 하나를 뺀 값은 `MissingSubAxisError` 와 뺀 id, 원값 2.5 로 바꾼 값은 `SubAxisRangeError` 와 그 id.
  8. `workAxisScores(A, B)` 점수도 75·45·100·91(대칭).
- batch 3 도우미는 세 가지만 둔다. 다른 TC 에서 쓸 일반 도구로 키우지 않는다.
  - `readingStoreModule({ births, removed })`: `store: () => ({ ...libDbModule.store(), getReading: async (id) => ... })` 꼴. `births` 에 있고 `removed` 에 없는 id 만 `{ id, input: { date: births[id] }, createdAt: "2026-11-02T01:00:00.000Z" }` 를 내고 나머지는 null. 기반은 open-to-unlock `libDbModule`(`page-env.ts`)이고 `unlockTargetsModule`(`support/target-seed.ts`)과 같은 얹는 방식이다. 파일 머리에 시험 파일이 복사할 `vi.mock("@/lib/db", ...)` 줄을 적는다.
  - `legacyRawSubAxes(birth)`: `crossRead(computeAll({ date: birth }, new Date(COMPUTE_ALL_REFERENCE_NOW_ISO)))` 의 `verdicts` 에서 `WORK_AXES` 가 묶는 소축 id 마다 `verdict.axis.id` 와 `verdict.average` 를 모아 `SubAxisValues` 로 낸다. import 는 `../../../../packages/axes/src/index` 와 `../../../../packages/engines/src/index`(상대 경로). 묶인 id 에 해당하는 verdict 가 없으면 던진다(빈 입력 거짓 통과 방지).
  - 그룹 픽스처 A·B·C 의 `births`(`GROUP_RESULTS[k].resultId` → `GROUP_RESULTS[k].birth`) 상수.
- batch 3 시험 본문:
  1. 세 결과마다 실제 `getPersonSource().subAxes(id)` 가 null 이 아니다. 이것이 맨 앞 `expect` 다.
  2. `WORK_AXES` 의 모든 소축 id 를 키로 가진다(키 수는 묶음 총수). 모든 값이 유한하고 −2 이상 2 이하이다. `legacyRawSubAxes(birth)` 의 같은 id 값과 같다(`toBe`. 같은 입력의 같은 계산이라 같은 부동소수다).
  3. `workAxisScores(B, A)`·`workAxisScores(B, C)`·`overallWorkScore` 를 어댑터 값으로 부르면 `SubAxisRangeError`·`MissingSubAxisError` 없이 끝나고 점수마다 0 이상 100 이하 정수다. 호출은 `settle` 로 받는다.
  4. 두 기준 시각(`kstAt("2026-12-31","23:59:59")`·`kstAt("2027-01-01","00:00:00")`)마다 B 쿠키 세션으로 그룹 페이지(`ko`)를 그려 A·C 카드마다 `overall_score` 가 보인다. 값은 `GROUP_PAGE_MESSAGES_KO.overallScore(3 에서 얻은 overallWorkScore)` 와 같고 두 시각에서 같다. 기대 종합 점수는 어댑터 원값으로 부른 `overallWorkScore` 값이다(원문 관측 결과가 "같은 두 사람의 `overallWorkScore`" 다).
  5. 대역에 없는 id(`r-none`)와 지운 결과(대역에서 `r-c` 를 뺀 새 세계)의 `subAxes` 는 null.
- 호출 격리: 시각마다·지운 경우마다 메모리 그룹 저장소와 구매 저장소를 새로 만든다(계획 1절 호출 격리). `afterEach(resetFortuneCalendar)`.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2, 3 | integration | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002)를 착수 커밋 위에서 이 task 의 고침을 얹어 돌린다. 수집·import·변환 오류 0 이고 TC-fortune-calendar-032·088 실패 사유가 `AssertionError` 다. 032 첫 실패 줄은 새 심볼 존재 단언, 088 은 `subAxes` null 아님 단언이다. 두 TC 에 `baseline: green` 이 없어 green 은 받지 않는다 | red-first: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 task 의 착수 커밋(TASK-11·22 머지 전 epic root) 위에서 이 task 의 고침을 얹어 돌리면 모듈 import·수집·변환 오류가 0건이고, TC-fortune-calendar-032·088 이 실패하며 그 사유가 assertion 실패(`AssertionError`·`expect` 불일치)다. 승인된 테스트 계획은 두 TC 에 `baseline: green` 을 달지 않았으므로 green 은 받지 않는다. vitest 요약과 두 TC 의 첫 실패 줄을 PR 본문에 싣는다(TC-fortune-calendar-032 는 새 심볼 존재 단언이나 축 값 단언, TC-fortune-calendar-088 은 `subAxes` 가 null 이 아니라는 단언이어야 한다) <!-- style-exempt: V 원문 인용 --> |
| V2 | 1 | unit | `support-groups.test.ts` 를 돌려 green: 원값 열여섯 칸이 1절 표와 같고 모두 −2 이상 2 이하이며 옮긴 값 대조와 묶인 id 채우기가 맞다 | `support/groups.ts` 의 소축 원값이 1절 표 열여섯 칸과 같다는 것을 `support-groups.test.ts` 가 단언하고 그 파일이 green 이다. 모두 −2 이상 2 이하 |
| V2 | 2, 3 | static | `rg -n "subAxisPercent\|SubAxisRangeError\|SUB_AXIS_RAW_M(IN\|AX)" integration_test/acceptance/fortune-calendar/work-axis-scores.test.ts` 가 네 심볼 모두 출력한다. `rg -n "vi.mock\(.*person-source" integration_test/acceptance/fortune-calendar/sub-axes-real-source.test.ts` 가 0줄이다. 두 파일 테스트 이름 앞머리에 각 TC-ID 가 있다. 결과를 PR 본문에 싣는다 | `rg -n "subAxisPercent\|SubAxisRangeError\|SUB_AXIS_RAW_M(IN\|AX)" integration_test/acceptance/fortune-calendar/work-axis-scores.test.ts` 와 `rg -n "vi.mock\(.*person-source" integration_test/acceptance/fortune-calendar/sub-axes-real-source.test.ts` 결과를 PR 본문에 싣는다. 앞 것은 네 심볼이 모두 나오고 뒤 것은 0줄이다. 두 파일의 테스트 이름 앞머리에 각 TC-ID 가 있다 |
| V3 | 1, 2, 3 | static | 바뀐 원문 문장(그룹 픽스처 문단·표, 032 동작·관측 결과, 088 전제·동작·관측 결과)과 고친 단언을 한 줄씩 견준 대조표를 PR 본문에 싣는다. `git diff epic/fortune-calendar -- integration_test/acceptance/fortune-calendar/` 에서 `b17-group-env.ts`·`group-deep-year-axes.test.ts` 의 바뀐 줄이 호출 맞춤뿐이고 기대값 숫자 변경 0 이다. 행 27 함수와 대역 자리를 PR 본문에 적는다 | 바뀐 원문 문장(1절 그룹 픽스처 문단·표, TC-fortune-calendar-032 동작·관측 결과, TC-fortune-calendar-088 전제·동작·관측 결과)과 고친 단언을 한 줄씩 견준 대조표를 PR 본문에 싣는다. `git diff epic/fortune-calendar -- integration_test/acceptance/fortune-calendar/` 에서 그룹 픽스처를 쓰는 다른 TC 파일의 바뀐 줄이 픽스처 이름·꼴 맞춤뿐이고 기대값 숫자 변경이 0이다. 행 27 의 함수·모듈과 결과 저장 대역 자리를 PR 본문에 적는다 |
| V4 | 1, 2, 3 | static | `git diff --name-only epic/fortune-calendar` 가 `test/acceptance/fortune-calendar/**`·`integration_test/acceptance/fortune-calendar/**`(와 이 impl 문서 경로) 밖을 담지 않는다. `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 종료 코드 0 이고 실행 파일 목록에 acceptance 경로 0개다. `corepack pnpm typecheck` 종료 코드 0 이다 | `git diff --name-only epic/fortune-calendar` 가 `test/acceptance/fortune-calendar/**`·`integration_test/acceptance/fortune-calendar/**` 밖의 경로를 담지 않는다. `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 `acceptance` 가 든 경로가 0개이고 종료 코드 0 이며, `corepack pnpm typecheck` 가 종료 코드 0 이다 <!-- style-exempt: V 원문 인용 --> |
| V4 | 1, 2, 3 | integration | 같은 CIC-0002 실행에서 착수 커밋과 이 task 머리의 통과 TC 목록을 나란히 비교해 줄지 않았는지 본다. 목록을 PR 본문에 싣는다. 착수 전 green 이던 TC 가 red 가 되면 그 TC 와 사유를 적는다 | 같은 CIC-0002 실행에서 이 task 가 손대기 전 green 이던 TC 수가 줄지 않는다(착수 커밋과 이 task 머리의 통과 TC 목록을 PR 본문에 나란히 싣는다) |

게이트 래퍼 한 줄(전 batch 끝, 최종): `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar`. `python3 ~/.ai-config/scripts/verify_gate_mapping.py fortune-calendar TASK-21` 는 `GATE_MAPPING=green` 을 받아야 한다.

## 5. 리스크·트레이드오프

- 리스크 1(상대 경로 import): 루트 `node_modules` 에 `@crossfate/*` 가 없어 도우미가 `packages/axes/src`·`packages/engines/src` 를 상대 경로로 import 한다. `packages/axes` 안의 `@crossfate/engines` 는 `import type` 이라 런타임에 풀 필요가 없다는 것을 `rules/saju.ts` 에서 확인했다. 다른 rules 파일은 열지 않았다. 대응: batch 3 첫 실행에서 수집 오류가 나면 그 파일 하나를 읽어 런타임 import 가 있는지 보고 있으면 PR 본문에 적어 `blocked` 로 돌린다. `integration_test` 는 어느 `tsconfig` 에도 들지 않아 `typecheck` 는 영향이 없다.
- 리스크 2(원값 부동소수): 원값 `1.2`·`−0.36`·`0.64` 가 2진 부동소수라 `(raw + 2) × 25` 가 정수에서 미세하게 벗어난다(예 −0.36 은 40.99999…). 이것이 `workAxisValue` 의 `Math.round` 가 필요한 이유다. 시험 쪽은 옮긴 값을 `Math.round` 로 산술해 대조하고 `subAxisPercent` 의 직접 값(0·50·100·62.5·18.75)은 정확한 이진 분수만 골라 `toBe` 로 본다.
- 리스크 3(088 이 구현 몸체에 기대는 곳): 렌더 단언은 `group-view`·카드 몸체(TASK-11)가 서야 끝까지 닿는다. 지금은 스텁이라 `subAxes` null 단언에서 먼저 실패하며 그것이 red-first 의 의도다. 몸체가 선 뒤 렌더 기대값이 어긋나면 기대 종합 점수 쪽(어댑터 원값으로 부른 `overallWorkScore`)을 원문 그대로 두고 구현을 고친다.
- 리스크 4(대역이 실제 결과 저장과 어긋남): 대역 `getReading` 이 낸 `{ id, input: { date }, createdAt }` 는 `StoredReading`(`apps/web/lib/db/types.ts`)과 같은 꼴이다. `input.date` 만 채운 입력으로 `computeSaju`·`computeAll` 이 돌아야 하며 `person-source.ts` 의 `toPerson` 이 이미 같은 입력으로 `computeSaju` 를 부른다. 시각·장소 칸을 넣지 않는 것이 `legacyRawSubAxes` 와 어댑터가 같은 입력을 보게 하는 조건이다. TASK-22 가 입력에 시각 칸을 더하면 두 쪽을 함께 바꾼다.
- 리스크 5(회귀): 그룹 픽스처를 쓰는 다른 TC 는 `axes` 칸을 그대로 쓰므로 기대값 변동이 없다. 호출처 변경(b17-group-env.ts·group-deep-year-axes.test.ts)은 `subAxes` 에 원값이 들어가는 것뿐이다. 그룹 TC 는 TASK-11 머지 전 모두 red 라 green 에서 red 로 바뀌는 TC 는 없어야 한다(task N절). 바뀌면 PR 본문에 TC 와 사유를 적는다.
- 공용 심볼 fan-in: `groups.ts` 의 `GROUP_RESULTS`·`subAxisValuesOf` 는 acceptance 지원 모듈의 export 다. `subAxisValuesOf` 호출은 5곳이다(`work-axis-scores.test.ts`·`support-groups.test.ts`·`b17-group-env.ts`·`group-deep-year-axes.test.ts`·`groups.ts` 자신). `GROUP_RESULTS` 는 20여 파일이 읽지만 `axes` 칸을 읽는 곳은 `support-groups.test.ts` 와 위 호출처뿐이다. 이 task 는 `axes` 의 이름과 값을 바꾸지 않고 새 칸만 더한다(호환). 호출처 5 이하라 batch 분할은 필요 없다. graphify skip 사유: worktree 에서 graphify MCP 가 막혀 있고 변경 대상이 acceptance 지원 모듈과 시험 파일이라 운영 export 가 아니다.
- 대응(공통): 각 batch 끝에서 위 단일 명령을 돌려 직전 결과와 비교한다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2(unit) 충족 · integration_test/acceptance/fortune-calendar/support-groups.test.ts 13건 green(변경 전 10건). V3 batch 1 몫 충족(static): b17-group-env.ts·group-deep-year-axes.test.ts 의 바뀐 줄은 `.axes` → `.subAxisRaw` 한 줄씩이고 기대값 숫자 변경 0. group-deep-year-axes.test.ts 는 변경 전후 같은 사유로 red(TC-fortune-calendar-081, 그룹 저장소 스텁의 assertion, 수집·import 오류 0) | skip: worktree MCP 차단 | 미실행 — 새 칸 `subAxisRaw` 를 되돌리면 원값 단언 세 건이 undefined 읽기로 실패하는 것이 자명해 되돌려 돌리지 않았다 | 테스트: integration_test/acceptance/fortune-calendar/support-groups.test.ts ← V2 — 추가 3개·수정 3개 / 경계값 1·단위 변환 1·판정 순서 0·null 빈값 0·화면 동작 0 (원값 표 대조 1건은 도우미 입력 표 확인)<br>테스트 이름: 제목 13개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응 (표 대조는 종류 없는 픽스처 확인이라 합계 불일치)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 일부(integration): work-axis-scores.test.ts 9건 모두 AssertionError 로 실패(수집·import 오류 0, 첫 실패 줄이 새 심볼 존재 단언 `subAxisPercent 가 함수로 있음`). 전체 CIC-0002 실행은 batch 3 몫. V2 앞 rg(static) 는 네 심볼이 파일에 모두 있어 충족, 뒤 rg 는 batch 3 몫. 0~100 시험값 80·81·10·10·11 과 기대값 81·10 제거 | skip: worktree MCP 차단, 시험 파일만 바꿨고 운영 export 변경 없음 | 미실행 — QA task 라 운영 코드가 없고 스텁 위 red 자체가 판별 결과(새 심볼 존재 단언 실패) | 테스트: integration_test/acceptance/fortune-calendar/work-axis-scores.test.ts ← V1, V2 — 케이스 9개 / 경계값 3·단위 변환 2·판정 순서 0·null 빈값 1·화면 동작 0 (축 이름 겹침 확인 1·점수 대칭 1은 종류 없는 TC 관측 결과 확인이라 합계 불일치)<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 원문 관측 결과 하나씩에 대응(원래 한 it 이 여럿을 보던 것을 나눔)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 일부(integration): sub-axes-real-source.test.ts 7건 모두 AssertionError 로 실패(수집·import 오류 0, 첫 실패가 `subAxes` null 아님 단언 `r-a 의 소축 ... expected null not to be null`). 전체 CIC-0002 실행은 PR 몫. V2 뒤 rg(static): 시험 파일에 `vi.mock(` 과 `person-source` 가 한 줄에 같이 나오는 줄 0. 테스트 이름 앞머리 TC-fortune-calendar-088 7건. 래퍼 `GATE_VERIFY_RESULT=green`. 도우미 `legacyRawSubAxes` 는 임시 시험으로 한 번 돌려 8개 소축 원값을 내는 것을 확인(상대 경로 import 수집 오류 없음, 리스크 1 해소) | skip: worktree MCP 차단, 시험 파일만 더했고 운영 export 변경 없음 | 미실행 — QA task 라 운영 코드가 없고 스텁 위 red 자체가 판별 결과(`subAxes` null 아님 단언 실패) | 테스트: integration_test/acceptance/fortune-calendar/sub-axes-real-source.test.ts ← V1, V2 — 케이스 7개 / 경계값 1·단위 변환 1·판정 순서 0·null 빈값 2·화면 동작 1 (점수 범위 확인 1은 종류 없는 TC 관측 결과 확인이라 합계 불일치)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 원문 관측 결과 하나씩에 대응(두 기준 시각은 같은 시나리오의 전제만 달라 it.each 로 둠)<br>모킹: 사람 출처는 대체하지 않음. 대체한 것은 결과 저장(`@/lib/db`) 하나와 기존 그룹 TC 와 같은 시각·단계·구매·그룹·조회 수·결과 생성·결제 요청 줄(상한 예외 아님, 원문이 정한 대체 자리)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 행 27 확정값(작성 시점 Source 확인): 기존 결과 계산은 `computeAll(input, now)`(`packages/engines/src/index.ts`) 뒤 `crossRead(readings)`(`packages/axes/src/index.ts`)가 내는 `CrossReading.verdicts` 다. 소축 한 칸의 값은 `AxisVerdict.average`(-2~+2, `packages/axes/src/types.ts` 79 줄)다. `apps/web` 에는 결과 하나를 소축 원값으로 풀어 주는 이름 붙은 함수가 아직 없다(`crossRead` 호출처는 결과·궁합 페이지와 `open-step` 소스 두 곳으로 모두 다른 목적). 따라서 TASK-22 도 같은 조합으로 `subAxes` 를 채운다. 소축 id 는 `A1~A4 B1~B4 C1~C4 D1~D4 E1~E3` 열아홉이고 `WORK_AXES` 는 pace A2·D4, structure A3·D2, communication A4·C2, decision A1·B3 을 묶는다(`apps/web/server/groups/work-axes.ts` 27~30 줄, 시그니처 확인용 열람).
- 결과 저장 대역 자리 확정값: `apps/web/lib/store.ts` 의 `getReading` 이 `./db` 의 `store()` 를 부르므로 시험은 `@/lib/db` 모듈의 `store` 를 `vi.mock` 으로 바꾼다. 기존 선례는 `integration_test/acceptance/fortune-calendar/support/target-seed.ts` 의 `unlockTargetsModule` 과 open-to-unlock `support/page-env.ts` 의 `libDbModule` 이다. 이 task 의 도우미 심볼은 `support/b27-reading-source.ts` 의 `readingStoreModule` 이다.
- 이전 그룹 픽스처 꼴: `GROUP_RESULTS.<A|B|C|D>.axes = { pace: 80, structure: 35, communication: 60, decision: 50 }` 등 0~100 축 값 하나로 `subAxisValuesOf(axes)` 가 묶인 소축 id 전부에 같은 값을 채웠다. 바꿀 꼴: 같은 객체에 `subAxisRaw`(원값) 칸을 더하고 `subAxisValuesOf(subAxisRaw)` 가 소축 id 마다 그 축의 원값을 채운다. `axes`(옮긴 값)는 기대값 상수로 남는다.
- 구현 문서 분량: task 명세 9532 바이트 기준 5배와 40KB 상한 안에서 작성했다.
