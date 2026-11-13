<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-07
last-reviewed: 2026-11-07
status: draft
epic-key: e2-e3-54-23
task-id: TASK-14
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-14.md
  - .planning/epics/e2-e3-54-23/context/TASK-14.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-14 화면 유형 이름(앞말)·갈림 수·운세 달력 묶음 심볼을 스텁으로 둔다

## 판정 요약

**CR/blocked 판정: 해당 없음. 이 task 는 진행할 수 있다.**

- 만드는 것: ADR-0026 2.11·2.4·6절의 새 심볼을 시그니처 그대로 스텁으로 둔다.
  - `packages/narrate/src/typeNames.ts`: `TYPE_NAME_PREFIX_MIN_SPLITS = 5`(ADR 값), `TYPE_NAME_PREFIXES = { ko: [], en: [] }`, `typeNamePrefix` 는 `null`, `shownTypeName` 은 `''`.
  - `packages/axes/src/splits.ts`(새 파일): `splitCountOf(input: BirthInput): number` 가 `0`. 진입 `packages/axes/src/index.ts` 에 `export * from "./splits"` 를 더했다.
  - `apps/web/test-support/timing-sample.ts`: `TypeSnapshot.shownTypeName`(스텁 `''`), `YearCalendarSnapshot`, `yearCalendarSnapshot`(모든 칸 빈 값). `WeekKey`·`FortunePair`·`DayEnergy` 는 `import type` 으로만 가져온다.
- 지금 판정할 것: 없다. task·ADR 과 다르게 가는 결정이 없다.
- 확인한 것: `NarrateLocale` 은 `"ko" | "en"` 이라 6절 꼴 그대로 둘 수 있다. `FortunePair` 는 `server-only` 모듈에 있지만 `import type` 은 런타임에 지워져 인수 시험에 실리지 않는다. `packages/narrate/src/index.ts` 는 이미 `export * from "./typeNames"` 라 고치지 않았다.
- 남은 위험: 없음. 기존 `typeName`·`typeNames`·`typeNameFor` 와 `typeSnapshot` 의 다른 칸은 손대지 않았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: 쓰지 않는 인자는 이름 앞에 `_` 를 붙여 린트를 지킨다(task 2절).
- A2: `splitCountOf.length === 1` 이 되도록 인자는 하나만 둔다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `packages/narrate/src/typeNames.ts` | 수정 | 상수 둘·함수 둘 스텁 추가 | read |
| `packages/axes/src/splits.ts` | 새 파일 | `splitCountOf` 스텁 | ADR 6절 |
| `packages/axes/src/index.ts` | 수정 | 새 모듈 내보내기 | read |
| `apps/web/test-support/timing-sample.ts` | 수정 | `shownTypeName` 칸, 운세 달력 묶음 스텁 | read |

**손대지 말 것**: 시험 파일과 인수 시험 경로, 결과 읽기, 운세 달력 서버 모듈.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 앞말·갈림 수·운세 달력 묶음 스텁 | 위 네 파일, 이 문서 | V1~V5 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 래퍼 전체 게이트 | CIC-0001 다섯 명령이 모두 종료 코드 0 |
| V2 | 1 | static | 이름마다 `export` 줄 검색 | 이름마다 한 줄 이상 |
| V3 | 1 | static | `splits.ts` 에서 시각 읽기 검색, 상수 값 | 0줄, 값 5 |
| V4 | 1 | integration | base 와 PR 인수 시험 JSON 리포트를 시험 이름으로 견줌 | 두 표가 같다 |
| V5 | 1 | static | `git diff --name-only origin/epic/e2-e3-54-23...HEAD` | 허용 경로뿐 |

## 5. 리스크·트레이드오프

- 스텁이라 동작이 없다. TASK-15 의 TC 일곱은 이 스텁 위에서 assertion 으로 실패해야 하고 TASK-16 이 몸체를 채운다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static 래퍼 전체 게이트 `GATE_VERIFY_RESULT=green`(첫 회차)<br>V2 충족 · static 다섯 이름과 `shownTypeName` 칸의 `export` 줄 확인<br>V3 충족 · static `splits.ts` 시각 읽기 0줄, `TYPE_NAME_PREFIX_MIN_SPLITS = 5`<br>V4 충족 · integration base(epic root `19652220`, 별도 worktree)와 PR 모두 918건 중 903 통과·15 실패, 실패 시험 이름 집합 같음<br>V5 충족 · static 허용 경로뿐 | 공용 심볼 변경 없음. 새 export 만 더했고 호출자 0(TASK-15 가 처음 쓴다). `typeSnapshot` 반환에 칸 하나가 늘었고 그 반환을 통째로 견주는 시험은 V4 표에서 상태가 바뀌지 않았다 | 돌리지 않음. 새 시험이 없고 스텁만 더해 판별자가 없다 | 테스트: 미작성 — 새로 쓰거나 고친 판정이 없다(모두 타입 기본값 스텁). 시험은 TASK-15 몫이다<br>테스트 이름: 새 제목 0개<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 이 task 는 파일 네 개의 타입 기본값 스텁이라 계획 작성과 구현을 subagent 에 나누지 않고 워커 세션이 직접 했다.
