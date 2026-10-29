<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: draft
epic-key: fortune-calendar
task-id: TASK-22
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-22.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-22 `PersonSource.subAxes` 몸체를 기존 결과 계산의 개인 소축 원값에 붙여 운영 경로에서 그룹 점수가 나오게 한다

## 판정 요약

- 만드는 것: `getPersonSource().subAxes(resultId)` 가 저장된 결과의 입력으로 `crossRead(computeAll(input, 고정 기준 시각))` 를 돌립니다. `WORK_AXES` 가 묶는 소축 8개의 원값(`AxisVerdict.average`, -2~+2)을 그대로 냅니다. 결과가 없으면 null 입니다. 이 계산은 `server-only` 를 import 하지 않는 새 순수 모듈에 두고 그 모듈의 단위 테스트(모듈 대체 0)를 더합니다. 머리 주석과 `SubAxisValues` 주석도 고칩니다. 영향 파일 4개(수정 2 신규 2)와 이 문서 그리고 batch 1개입니다.
- 지금 판정할 것:
  - 시험을 `vi.mock` 없이 하려고 계산을 `person-source.ts` 밖의 새 파일 `person-sub-axes.ts` 로 뺍니다. `person-source.ts` 는 첫 줄이 `import "server-only"` 입니다. 기존 시험은 모두 `vi.mock("@/node_modules/server-only/index.js")` 로 막아야 import 됩니다(`person-source.test.ts` 3행 등). 이 줄도 모듈 대체라서 V2 의 "vi.mock 없이" 를 지키려면 `server-only` 를 끌어오지 않는 모듈에 계산을 둘 수밖에 없습니다. task 2절은 "`person-source.ts` 의 몸체를 채운다" 라고만 적어 파일 분리는 원문 밖의 선택입니다.
  - 묶인 소축 id 에 판정이 없으면 던집니다(`MissingSubAxisError` 재사용). 빈 값이나 부분 값을 돌려주면 그룹 점수가 거짓으로 나옵니다. 호출처 셋(`group-view.ts`·`group-deep-content.ts`·`group-deep-open.ts`)은 이 던짐을 잡지 않아 계산이 실패하면 그룹 페이지가 오류가 됩니다. 엔진은 소축 19개 판정을 항상 내므로 도달하지 않는 경로라는 판단입니다. task 가 이 경우를 정하지 않아 기본안으로 정했습니다.
  - 반환은 소축 19개 전부가 아니라 `WORK_AXES` 묶음 8개뿐입니다. TC-fortune-calendar-088 이 `Object.keys(subAxes).sort()` 와 묶음 id 가 정확히 같기를 요구합니다.
  - 2월 29일생 픽스처 날짜(2000-02-29)는 task 가 지정하지 않아 제가 고른 값입니다. 그룹 픽스처 A·B·C 생년월일은 `integration_test/acceptance/fortune-calendar/support/groups.ts` 의 값을 복사해 적습니다(apps/web 단위 테스트는 integration_test 를 import 하지 않습니다).
- 남은 위험: 이 task 가 머지되면 운영의 `subAxes` 가 null 에서 값으로 바뀝니다. `group-deep-open.ts` 56행은 `subAxes !== null` 을 심층 열기 조건으로 쓰므로 그룹 심층 보기가 열리는 조건도 이 task 로 달라집니다. 그룹 단계 표지가 닫혀 있는 동안은 닿지 않습니다. 표지를 열기 전에 확인해야 합니다(task N절 운영 공개 순서). TC-fortune-calendar-088 의 렌더 단언은 TASK-15 와 TASK-11 이 머지된 기반에서만 끝까지 돕니다. 게이트 배정 검사(`verify_gate_mapping.py`)는 task 「검증 기준」에서 V 항목을 못 읽어 `GATE_MAPPING=skipped`(형식 밖)였습니다. V1~V4 배정은 손으로 확인했습니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 행 27 의 함수는 `crossRead(computeAll(input, new Date(COMPUTE_ALL_REFERENCE_NOW_ISO)))` 의 `verdicts[i].axis.id` 와 `verdicts[i].average` 입니다. TASK-21 impl N절과 인수 도우미 `legacyRawSubAxes`(`integration_test/acceptance/fortune-calendar/support/b27-reading-source.ts`)가 같은 조합입니다. TASK-21 PR 본문과 어긋나면 task 3절대로 blocked 로 두고 두 PR 을 맞춥니다.
- A2: 입력은 저장된 `StoredReading.input` 을 그대로 `computeAll` 에 넘깁니다. `legacyRawSubAxes` 는 `{ date }` 만 씁니다. 저장 입력에 시각이나 장소 칸이 있으면 두 값이 다를 수 있습니다. 인수 대역은 날짜만 채우므로 인수 시험은 같은 입력을 봅니다(TASK-21 리스크 4와 같은 조건).
- A3: 기준 시각은 `new Date(COMPUTE_ALL_REFERENCE_NOW_ISO)` 고정입니다. `computeAll` 의 기본 인수도 같은 값입니다. `toPerson` 과 같게 명시해 넘겨 현재 시각 읽기가 없음을 코드에서 보입니다. `Date.now` 와 `new Date()` 는 쓰지 않습니다(V3).
- A4: 계산 모듈 `person-sub-axes.ts` 는 `server-only` 를 import 하지 않고 순수 함수 `subAxesOfReading(reading: StoredReading | null): SubAxisValues | null` 하나를 냅니다. `null` 이면 null 을 냅니다. 아니면 `WORK_AXES` 묶음 소축마다 `verdict.average` 를 모아 냅니다. `person-source.ts` 는 `subAxes: async (id) => subAxesOfReading(await getReading(id))` 로 얇게 부릅니다. 모듈 순환은 없습니다. `work-axes.ts` 가 `person-source` 에서 가져오는 것은 타입뿐(`import type`)이라 런타임에 지워집니다. `person-sub-axes.ts` 의 `SubAxisValues` import 도 `import type` 입니다.
- A5: 값은 자르거나 옮기지 않습니다. 범위(-2~+2)는 `subAxisPercent` 가 던져 지킵니다. 어댑터 안에서 `SUB_AXIS_RAW_MIN/MAX` 를 다시 검사하지 않습니다(옮기기와 범위 판정은 `work-axes.ts` 한 곳).
- A6: 단위 테스트는 모듈 대체 0 입니다. 결과 저장도 대체하지 않습니다. `subAxesOfReading` 가 `StoredReading` 값을 인자로 받으므로 시험이 손으로 만든 `{ id, input: { date }, createdAt }` 를 넣습니다(꼴은 `apps/web/lib/db/types.ts` 의 `StoredReading`). "없는 결과 id" 는 저장 조회가 null 을 돌려준 경우입니다. 그래서 `subAxesOfReading(null)` 이 null 인지로 봅니다. `person-source.ts` 가 `getReading` 결과를 그대로 넘기는 연결은 `vi.mock("@/lib/store")` 가 이미 있는 기존 `person-source.test.ts` 에 두 건을 더해 봅니다. 모듈 대체 없이 실제 저장과 만나는 연결은 V1(TC-fortune-calendar-088)이 봅니다.
- A7: 새 화면이나 뷰가 없고 결함 수정 task 도 아니라서 컨테이너 대안과 근본 원인 표는 없습니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/fortune-calendar/person-source.ts` | 수정 | `subAxes` 몸체를 `subAxesOfReading(await getReading(id))` 로 채웁니다. 머리 주석 6~7행("아직 채우지 않고 null")과 12행("식이 미정")을 소축 원값의 출처 함수·모듈(`crossRead`·`computeAll`·`AxisVerdict.average`)과 범위 -2~+2 로 고칩니다. 31행 `SubAxisValues` 주석 "0~100" 을 "개인 소축 id -> 원값(-2~+2) 옮기기는 `subAxisPercent` 한 곳" 으로 고칩니다 | read |
| `apps/web/server/fortune-calendar/person-sub-axes.ts` | 신규 | `server-only` 없는 순수 계산. `crossRead`(`@crossfate/axes`)와 `computeAll`·`COMPUTE_ALL_REFERENCE_NOW_ISO`(`@crossfate/engines`)를 부르고 `WORK_AXES` 묶음 소축만 모읍니다. 판정이 없으면 `MissingSubAxisError` 를 던집니다 | read |
| `apps/web/server/fortune-calendar/person-source.subaxes.test.ts` | 신규 | ADR-0007 3절 리스크 어댑터 시험(V2). 모듈 대체 0. 같은 디렉토리의 `*.test.ts` 평면 배치 관례(`person-source.test.ts` 등)를 따릅니다 | read,qmd |
| `apps/web/server/fortune-calendar/person-source.test.ts` | 수정 | 기존 `vi.mock("@/lib/store")` 안에서 `subAxes` 가 저장 결과를 `subAxesOfReading` 에 넘기는지 두 건을 더합니다(있는 결과는 비null 없는 결과는 null). 기존 5건은 그대로 둡니다 | read |

실재 확인한 참고 경로(변경 없음): `apps/web/server/groups/work-axes.ts`(`WORK_AXES`·`MissingSubAxisError`·`subAxisPercent`·`SUB_AXIS_RAW_MIN/MAX`) · `apps/web/lib/store.ts`(`getReading`) · `apps/web/app/[locale]/result/[id]/page.tsx`(`crossRead`·`computeAll` import 선례) · `packages/engines/src/index.ts`(`COMPUTE_ALL_REFERENCE_NOW_ISO`·`computeAll`) · `packages/axes/src/index.ts`와 `types.ts`(`crossRead`·`AxisVerdict.average`) · `integration_test/acceptance/fortune-calendar/sub-axes-real-source.test.ts`와 `support/b27-reading-source.ts`·`support/groups.ts`(읽기만 합니다) · `vitest.config.ts`(`@` 별칭).

**손대지 말 것**: `person`·`pair` 의 일간과 생년월일 값(`toPerson`·`readPerson`). `work-axes.ts` 의 옮기기와 축 계산(TASK-11). 인수 테스트와 그 지원 모듈(TASK-21). `packages/**` 의 계산식. `person-source` 를 `vi.mock` 하는 기존 시험(`deep-content.test.ts`·`match-week-view.test.ts`·`result-year-view.test.ts` 와 인수 테스트)과 짝 픽스처의 `subAxes` null 단언(`support-dates-pairs.test.ts`).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | `subAxes` 를 기존 결과 계산의 소축 원값에 붙인다 | `apps/web/server/fortune-calendar/person-sub-axes.ts` · `apps/web/server/fortune-calendar/person-source.ts` · `apps/web/server/fortune-calendar/person-source.subaxes.test.ts` · `apps/web/server/fortune-calendar/person-source.test.ts` (네 파일 약 150줄) | 새 시험을 먼저 돌려 `subAxesOfReading` 이 없어 실패하는 것을 본 뒤 구현합니다(red-first). 이어서 `corepack pnpm exec vitest run apps/web/server/fortune-calendar/person-source.subaxes.test.ts apps/web/server/fortune-calendar/person-source.test.ts` 가 green. V3 의 `rg` 두 줄. 마지막에 래퍼 한 줄 |

이 batch 는 결함 종류 다섯 중 null 빈값(없는 결과·판정 없음)과 경계값(-2~+2 범위)을 새로 씁니다. 그래서 검증 칸에 새 테스트 파일이 있고 포함 파일에도 들어 있습니다. 파일이 네 개이고 책임이 하나("`subAxes` 몸체와 그 시험")라 나누지 않습니다. 이 impl 문서의 커밋은 코드 커밋과 따로 둡니다.

세부 지침(워커용):

- `person-sub-axes.ts`: 머리 주석에 출처(행 27: `crossRead(computeAll(input 고정 기준 시각))` 의 `verdicts[].axis.id` 와 `average`)와 범위(-2~+2)를 적습니다. 옮기지 않는다는 것(`subAxisPercent` 한 곳)과 `server-only` 를 일부러 끌어오지 않는 이유(시험이 모듈 대체 없이 부르려는 것)도 적습니다. 코드 모양:
  - `export function subAxesOfReading(reading: StoredReading | null): SubAxisValues | null`
  - `reading === null` 이면 null. 아니면 `crossRead(computeAll(reading.input, new Date(COMPUTE_ALL_REFERENCE_NOW_ISO)))` 를 한 번 부른 뒤 `WORK_AXES` 의 `subAxes` 를 돌며 `verdicts.find(v => v.axis.id === id)` 의 `average` 를 모읍니다. 판정이 없으면 `throw new MissingSubAxisError(id)`.
  - import 는 이름으로 합니다: `@crossfate/axes` · `@crossfate/engines` · `@/server/groups/work-axes`. 타입은 `@/lib/db/types` 의 `StoredReading` 과 `./person-source` 의 `SubAxisValues` 를 `import type` 으로 가져옵니다. `.js` 확장자를 붙이지 않습니다.
- `person-source.ts`: `import { subAxesOfReading } from "./person-sub-axes";` 를 더하고 `subAxes` 한 줄을 바꿉니다. `computeSaju` 쪽은 건드리지 않습니다.
- `person-source.subaxes.test.ts`: 한국어 문장 이름. 케이스는 아래와 같습니다.
  1. 픽스처 네 날짜(A `1990-05-17` · B `1988-11-02` · C `1993-02-21` · 2월 29일생 `2000-02-29`)마다 `subAxesOfReading` 결과가 null 이 아니고 `Object.keys(...).sort()` 가 `WORK_AXES.flatMap(a => a.subAxes).sort()` 와 같습니다(`it.each`).
  2. 같은 네 날짜에서 모든 값이 `Number.isFinite` 이고 `SUB_AXIS_RAW_MIN` 이상 `SUB_AXIS_RAW_MAX` 이하입니다.
  3. 같은 네 날짜에서 모든 소축 값으로 `subAxisPercent` 를 불러도 던지지 않습니다. `WORK_AXES` 마다 `workAxisValue` 를 불러도 던지지 않습니다.
  4. 같은 결과를 두 번 부르면 `toEqual` 로 같습니다.
  5. 기대 원값 대조: 시험 안에서 `crossRead(computeAll({ date }, new Date(COMPUTE_ALL_REFERENCE_NOW_ISO)))` 의 `verdicts` 를 독립으로 읽어 묶음 소축마다 `average` 와 어댑터 값이 `toBe` 로 같습니다. 이 대조는 어댑터가 출처 함수를 바르게 부른다는 것을 보입니다. 계산식 자체를 시험하는 것은 아닙니다.
  6. `subAxesOfReading(null)` 은 null 입니다.
  7. 현재 시각을 읽지 않음은 `vi.useFakeTimers` 와 `vi.setSystemTime` 으로 시각을 두 값으로 바꿔 부른 결과가 같은지로 봅니다(`vi.useFakeTimers` 는 모듈 대체가 아닙니다). 이 케이스가 흔들리면 4번 시험으로 대신하고 남은 위험에 적습니다.
- `person-source.test.ts`: 기존 `store`·`reading` 도우미를 그대로 씁니다. (가) `store.getReading.mockResolvedValue(reading("r1", "1990-05-17"))` 이면 `getPersonSource().subAxes("r1")` 가 null 이 아니고 키가 8개입니다. (나) `store.getReading.mockResolvedValue(null)` 이면 null 입니다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002)에서 `sub-axes-real-source.test.ts` 의 TC-fortune-calendar-088 이 green 입니다. 사람 출처를 대체하지 않는 `subAxes` 가 r-a·r-b·r-c 모두 null 이 아닙니다. 키가 묶음 id 와 같고 값이 유한하며 -2~2 이고 `legacyRawSubAxes` 와 같습니다. 점수 호출은 오류 없이 0~100 정수입니다. 두 기준 시각 렌더의 카드 종합 점수가 `overallWorkScore` 와 같고 두 시각에서 같습니다. 없는 결과와 지운 결과는 null 입니다. 렌더 단언은 TASK-15 와 TASK-11 이 머지된 기반에서만 끝까지 돕니다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-088 이 통과한다. 모듈 대체 없는 `subAxes` 가 세 결과 모두 null 이 아니고 `WORK_AXES` 의 묶인 id 를 모두 키로 가지며 값이 유한하고 −2~2 이고 기존 결과 계산의 원값과 같다, 점수 호출이 오류 없이 0~100 정수, 두 기준 시각 렌더의 카드 종합 점수가 `overallWorkScore` 와 같고 두 시각에서 같다, 없는 결과·지운 결과는 null. |
| V2 | 1 | unit | `person-source.subaxes.test.ts` 가 green 입니다. 픽스처 네 날짜마다 키가 `WORK_AXES` 묶음과 같고 값이 -2~+2 의 유한한 수입니다. `subAxisPercent` 가 던지지 않고 두 번 불러도 같은 값이며 null 입력은 null 입니다. 기존 `person-source.test.ts` 도 green | 새 비인수 단위 테스트가 `vi.mock` 없이 기존 결과 계산으로 만든 결과(그룹 픽스처 A·B·C 생년월일, 2월 29일생 하나)마다 `subAxes` 가 `WORK_AXES.flatMap(a => a.subAxes)` 의 id 를 모두 담고 값이 `SUB_AXIS_RAW_MIN` 이상 `SUB_AXIS_RAW_MAX` 이하의 유한한 수이며 `subAxisPercent` 가 던지지 않는다는 것, 같은 결과를 두 번 부르면 같은 값이라는 것, 없는 결과 id 는 null 이라는 것을 확인하고 통과한다(ADR-0007 3절 리스크 두 줄). |
| V2 | 1 | static | `rg -n "vi\.mock" apps/web/server/fortune-calendar/person-source.subaxes.test.ts` 가 0줄입니다. 시험 파일이 `person-source.ts` 가 아니라 `person-sub-axes.ts` 를 import 합니다 | 새 비인수 단위 테스트가 `vi.mock` 없이 기존 결과 계산으로 만든 결과마다 확인하고 통과한다(`vi.mock` 줄 0) |
| V3 | 1 | static | `rg -n "subAxes: async \(_resultId\) => null\|0~100" apps/web/server/fortune-calendar/person-source.ts` 0줄. `rg -n "Date\.now\|new Date\(\)" apps/web/server/fortune-calendar/person-source.ts` 0줄(`person-sub-axes.ts` 도 같은 패턴 0줄). 머리 주석에 출처 함수·모듈(`crossRead`·`computeAll`)과 원값 범위(-2~+2)가 있습니다 | `rg -n "subAxes: async \(_resultId\) => null\|0~100" apps/web/server/fortune-calendar/person-source.ts` 출력이 0줄이다. `rg -n "Date\.now\|new Date\(\)" apps/web/server/fortune-calendar/person-source.ts` 출력이 0줄이다(현재 시각을 읽지 않는다). 머리 주석에 소축 값의 출처 함수·모듈과 원값 범위가 적혀 있다. |
| V4 | 1 | static | `corepack pnpm install --frozen-lockfile --prefer-offline` · `corepack pnpm test --exclude '**/acceptance/**'` · `corepack pnpm typecheck` · `corepack pnpm --filter @crossfate/web lint` · `corepack pnpm build` 를 이 순서로 돌려 모두 종료 코드 0 입니다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

게이트 래퍼 한 줄(전 batch 끝 최종): `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar`

## 5. 리스크·트레이드오프

- 리스크 1(운영 동작이 바뀝니다): `subAxes` 가 null 에서 값으로 바뀌면 호출처 셋이 달라집니다. `apps/web/server/groups/group-view.ts` 85행(카드 점수) · `group-deep-content.ts` 157행(심층 본문) · `group-deep-open.ts` 56행(심층 열기 조건 `subAxes !== null`). 대응: 그룹 단계 표지가 닫혀 있는 동안 운영에는 노출되지 않습니다. 표지를 여는 배포는 이 task 머지 뒤로 둡니다(task N절 ADR-0008). 호출처 시험은 `person-source` 를 대체하므로 이 변경의 영향을 받지 않습니다.
- 리스크 2(던짐이 페이지 오류가 됩니다): 묶인 소축 판정이 없으면 `MissingSubAxisError` 가 호출처까지 올라가 그룹 페이지가 실패합니다. 대응: 엔진이 소축 19개 판정을 항상 내므로 도달하지 않습니다. 시험 1·2번이 네 날짜에서 이를 확인합니다. 빈 값으로 조용히 넘어가는 것보다 던지는 편이 거짓 점수를 막는다는 판단입니다.
- 리스크 3(비용): `computeAll` 은 체계 전체 계산이고 `toPerson` 은 `computeSaju` 만 부릅니다. 그룹 페이지가 동료 수만큼 `subAxes` 를 부르면 계산이 늘어납니다. 대응: 순수 동기 계산이라 Workers `limits.cpu_ms: 30000` 안에 듭니다. 동료가 많은 그룹에서 느리면 호출처에서 한 번만 부르도록 고칩니다(이 task 범위 밖).
- 리스크 4(입력 어긋남): 저장 입력에 시각이나 장소가 있으면 `legacyRawSubAxes({ date })` 와 어댑터 값이 다를 수 있습니다. 인수 대역은 날짜만 채우므로 지금은 같습니다. 저장 입력을 그대로 계산에 넘기는 쪽이 운영에 맞습니다. 인수 도우미를 바꿀 일이 생기면 TASK-21 쪽을 함께 봅니다.
- 리스크 5(파일 분리): task 가 "person-source 몸체를 채운다" 로만 적었는데 새 파일을 둡니다. 대응: `person-source.ts` 는 한 줄로 부르기만 하고 export 시그니처는 그대로입니다. `person-sub-axes.ts` 를 import 하는 곳은 `person-source.ts` 와 새 시험뿐입니다.
- 공용 심볼 fan-in: 수정하는 export 는 `getPersonSource().subAxes` 의 몸체뿐입니다. 시그니처와 `PersonSource` 타입은 그대로입니다. `.subAxes(` 호출처는 위 세 곳(`group-deep-open.ts` · `group-view.ts` · `group-deep-content.ts`)이고 5 이하라 batch 분할은 필요 없습니다. `SubAxisValues` 는 주석만 바뀝니다. graphify skip 사유: worktree 에 `.planning/graphify-out/graph.json` 이 없습니다. 호출처는 `Grep` 으로 직접 확인했습니다.
- 대응(공통): batch 끝에서 위 래퍼 한 줄을 돌려 직전 결과와 비교합니다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족 · unit person-source.subaxes.test.ts(vi.mock 0줄)와 person-source.test.ts, 래퍼 green. V3 충족 · static rg 두 줄 0줄(person-source.ts), 머리 주석에 crossRead·computeAll·-2~+2. V4 충족 · 래퍼 5개 게이트 green. V1 대기 · integration TC-fortune-calendar-088 은 래퍼가 acceptance 를 빼서 미실행(메인이 따로 봄), legacyRawSubAxes 와 같은 조합을 코드로 대조함 | skip: worktree 에 graph.json 없음. 시그니처 불변, `.subAxes(` 호출처 3곳 | 미실행: 래퍼만 허용돼 구현 되돌려 돌릴 수 없음. red-first 도 같은 사유로 못 봄 | 테스트: apps/web/server/fortune-calendar/person-source.subaxes.test.ts ← V2 — 케이스 7개(it.each 포함) / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (나머지 5개는 키 집합·throw 없음·출처 대조·결정론·시각 비의존으로 V2 요구 직접 대응)<br>테스트: person-source.test.ts ← V2 — 케이스 2개 / null 빈값 2<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 행 27 확정값(작성 시점 Source 확인): 소축 한 칸의 원값은 `AxisVerdict.average`(`packages/axes/src/types.ts` 79행)입니다. `crossRead`(`packages/axes/src/index.ts` 70행)가 내는 `CrossReading.verdicts` 에서 `axis.id` 로 찾습니다. 기준 시각 상수는 `packages/engines/src/index.ts` 64행 `COMPUTE_ALL_REFERENCE_NOW_ISO` 입니다. apps/web 은 `crossRead` 를 `@crossfate/axes` 에서 `computeAll` 을 `@crossfate/engines` 에서 이름으로 가져옵니다(`apps/web/app/[locale]/result/[id]/page.tsx` 7~8행). 인수 테스트 도우미의 상대 경로 import 는 루트에서 이름이 안 풀리는 사정이라 apps/web 에는 해당 없습니다.
- 단위 테스트 방식 근거: `server-only` 를 막는 기존 방식은 `vi.mock("@/node_modules/server-only/index.js", () => ({}))` 한 줄입니다(`person-source.test.ts` 3행과 `open-step/__tests__/open-route.test.ts` 9행 등). V2 가 `vi.mock` 을 허용하지 않아 같은 줄을 쓸 수 없습니다. 별칭은 `vitest.config.ts` 의 `@` 하나뿐이고 `server-only` 를 비워 주는 설정은 없습니다. 그래서 `server-only` 가 없는 계산 모듈을 따로 둡니다.
- 구현 문서 분량: task 명세 약 5.5KB 기준 5배와 40KB 상한 안에서 작성했습니다.
