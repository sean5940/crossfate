<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-07
last-reviewed: 2026-11-07
status: done
epic-key: e2-e3-54-23
task-id: TASK-14
deps: [TASK-0m]
kind: scaffold
owner_function: engineer
risk: low
decided-by: [ADR-0026]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-14.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-e2-e3-54-23-TASK-14-f4a24784d23c
---

# TASK-14: ADR-0026 2.11·6절이 새로 더한 화면 유형 이름(앞말)·갈림 수·운세 달력 묶음 심볼을 타입 기본값 스텁으로 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): Q-e2-e3-54-23-03 답 「시험 고치기」 를 받은 ADR-0026 새 판의 2.11(화면에 보이는 유형 이름과 앞말)·2.4 끝 줄(운세 달력 묶음)과 6절에 더해진 `TYPE_NAME_PREFIX_MIN_SPLITS`·`TYPE_NAME_PREFIXES`·`typeNamePrefix`·`shownTypeName`(`packages/narrate/src/typeNames.ts`), `splitCountOf`(`packages/axes/src/splits.ts`), `TypeSnapshot.shownTypeName`·`YearCalendarSnapshot`·`yearCalendarSnapshot`(`apps/web/test-support/timing-sample.ts`)(원문 사본 `context/TASK-14.md`). 이 심볼들은 TASK-0a·9 가 머지된 뒤 ADR 에 생겨 스텁이 없다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: QA(TASK-15)가 새 판 TC-e2-e3-54-23-001·009·012·015·020·021·033 을 구현 없이 컴파일·실행해 assertion 으로 실패시킬 수 있다(심볼이 없어 import·타입 검사로 깨지지 않는다). 구현 task(TASK-16)가 이름·인자·반환 꼴을 바꾸지 않고 몸체만 채운다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `packages/narrate/src/typeNames.ts` 와 그 패키지 진입(`packages/narrate/src/index.ts`): ADR 값이 정해진 상수 `TYPE_NAME_PREFIX_MIN_SPLITS = 5` 는 ADR 값을 둔다. `TYPE_NAME_PREFIXES` 는 지원 로캘 키마다 빈 배열(`{ ko: [], en: [] }`), `typeNamePrefix(splitCount, locale)` 는 `null`, `shownTypeName(typeKey, splitCount, locale)` 는 `''` 를 돌려준다. 기존 `typeName`·`typeNames`·`typeNameFor` 와 그 동작은 바꾸지 않는다.
  - `packages/axes/src/splits.ts`(새 파일)와 `packages/axes/src/index.ts` 진입: `splitCountOf(input: BirthInput): number` 가 `0` 을 돌려준다. 인자는 출생 입력 하나다(기준 시각 인자 없음, `splitCountOf.length === 1`).
  - `apps/web/test-support/timing-sample.ts`: `TypeSnapshot` 에 `shownTypeName: string` 칸을 더하고 `typeSnapshot` 은 그 칸에 `''` 를 넣는다(다른 칸의 지금 몸체는 그대로). `YearCalendarSnapshot { yearText: string; week: WeekKey; weeklyLine: string; days: readonly DayEnergy[] }` 와 `yearCalendarSnapshot(input: { person: BirthInput; pair: FortunePair }, locale: AppLocale, referenceTime: Date): YearCalendarSnapshot` 를 더하고 스텁은 `{ yearText: '', week: '', weeklyLine: '', days: [] }` 다. `WeekKey`·`DayEnergy`·`FortunePair` 는 `apps/web/server/fortune-calendar/` 의 기존 타입을 `import type` 으로만 가져온다(값 import 는 `server-only` 모듈을 인수 테스트에 싣는다).
  - 쓰지 않는 인자는 이름 앞에 `_` 를 붙여 lint 를 지킨다.
- 명시적 제외 (non-goals): 앞말·갈림 수·운세 달력 묶음의 실제 셈과 결과 읽기의 유형 이름 칸(TASK-16), `countTypeChanges` 몸체(TASK-16), 결과 화면·반응·이벤트(TASK-17·6·7), 테스트 파일과 `test/acceptance/**`·`integration_test/acceptance/**`(TASK-15), Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 vitest 단위 테스트 전부, `corepack pnpm build`, 결과 화면의 지금 유형 이름(앞말 포함) 표시, 이 에픽과 앞 에픽 인수 테스트의 지금 통과·실패 상태.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 심볼 이름·인자·반환 꼴을 그대로 둘 수 없는 Source 사정(예: `NarrateLocale` 밖 로캘, `FortunePair` 가 서버 전용 모듈 밖에서 타입으로도 읽히지 않음)이 나오면 그 심볼을 적고 blocked 로 두어 S3 ADR 로 돌린다.

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. diff 기준은 에픽 루트다.

- [ ] V1 [static]: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다.
- [ ] V2 [static]: `rg -n "export (type|interface|const|function)[^;]*\b(TYPE_NAME_PREFIX_MIN_SPLITS|TYPE_NAME_PREFIXES|typeNamePrefix|shownTypeName)\b" packages/narrate/src/typeNames.ts` 가 네 이름마다 한 줄 이상, `rg -n "export function splitCountOf\(" packages/axes/src/splits.ts` 와 `rg -n "export (interface|function) (YearCalendarSnapshot|yearCalendarSnapshot)\b|shownTypeName" apps/web/test-support/timing-sample.ts` 가 각 이름마다 한 줄 이상을 낸다(PR 본문에 출력). 패키지 진입에서 다섯 이름을 import 할 수 있다(`corepack pnpm typecheck` 가 그 import 를 담은 파일을 보거나 PR 본문의 import 줄로 보인다).
- [ ] V3 [static]: `rg -n "referenceTime|new Date|Date\.now" packages/axes/src/splits.ts` 가 0줄이고 `TYPE_NAME_PREFIX_MIN_SPLITS` 의 값이 5 다.
- [ ] V4 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 테스트 명령)를 base(epic root)와 이 PR 에서 돌린 테스트별 통과·실패 표가 PR 본문에 있고 두 표가 같다.
- [ ] V5 [static]: `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `packages/narrate/src/typeNames.ts`·`packages/narrate/src/index.ts`·`packages/axes/src/splits.ts`·`packages/axes/src/index.ts`·`apps/web/test-support/timing-sample.ts` 와 이 task 의 구현 문서 `.planning/epics/e2-e3-54-23/impl/TASK-14.md` 밖의 경로를 내지 않는다.

## N. Notes

- 2026-11-07 S4a 재계획에서 새로 두었다(INDEX N절). TASK-5 가 「유형 이름 앞말을 화면에서 지울지, TC-020·021 을 앞말 없는 입력으로 한정할지」 로 `needs_human` 에 막혔고 Q-e2-e3-54-23-03 답 「시험 고치기」 로 ADR-0026(2.4·2.11·6절)·테스트 계획(TC-001·009·012·015·020·021·033)이 다시 승인됐다. 새 판 TC 를 red-first 로 쓰려면 새 심볼 스텁이 먼저 있어야 해서 TASK-0m 뒤 첫 task 로 둔다. 같은 꼴의 앞선 task 는 TASK-9 다.
- 스텁 기본값은 새 판 TC 가 assertion 으로 실패하게 하는 값이다: 화면 유형 이름 머리 단언(`typeNamePrefix(TYPE_NAME_PREFIX_MIN_SPLITS, locale)` 이 빈 글이 아님)이 `null` 에서, TC-015 의 「`TYPE_NAME_PREFIXES[locale]` 가 비어 있지 않음」 이 빈 배열에서, TC-009·012 의 `yearText` 대조가 `''` 에서 실패한다. ADR 이 값을 정한 `TYPE_NAME_PREFIX_MIN_SPLITS` 말고는 기대값을 넣지 않는다.
- S4a 가 본 Source(epic root `5d3cb744`): 앞말은 지금 `typeNameFor(key, mixedCount, locale)`(`packages/narrate/src/typeNames.ts:114-132`)가 `mixedCount < 5` 면 붙이지 않고 아니면 `pack(locale).types.mixedPrefixes[mixedCount % 길이]` 를 `mixedName` 틀로 잇는다. 결과 읽기(`apps/web/server/result-view/result-reading.ts:71-74`)는 `crossRead(computeAll(input, referenceTime))` 의 `splits.length` 로 그것을 부른다. 몸체를 이 규칙으로 채우는 일은 TASK-16 이다.

### blocked 사유 (2026-11-07)

멈춘 이유: 메인 루트 설정으로 다시 돌린 게이트가 red 다 (`gate_red`)
재개 조건: 게이트 red 원인을 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #422 (https://github.com/sean5940/crossfate/pull/422) · head f4a2478 · 게이트: GATE_VERIFY_RESULT=red checks=5 sha=f4a24784 tree=9598c06bf5d3f50f69bfce31cf4cb735e466533a tests=unset · 실패: gate: corepack pnpm test --exclude '**/acceptance/**' · 검증: ultra_verify (2026-11-07)

### blocked 사유 (2026-11-07)

멈춘 이유: 독립 검토의 차단 finding 이 반증에서 살아남았다 (`review_block`)
재개 조건: 원장 task_verify_blocked 행과 판정 캐시의 차단을 고친 커밋을 올린 뒤 todo 로 되돌린다
근거: PR #422 · head f4a2478 · review: {"cached": false, "fallback": "same_runtime", "independence": "process-only", "manifest_sha": "7ac6b279b88a5948d3846dd3260d3165349f86d4ea82aa4d7df9109ed2b84523", "ok": false, "producer": "claude", "producer_source": "actual", "reason": "review_block", "risk": "low", "runtime": "claude", "slots": ["review/build/s1", "refute/build/2dae1a97d445"], "survivors": ["TASK-e2-e3-54-23-14|build-engineer-01"… · 검증: sdlc_task_verify (2026-11-07)
