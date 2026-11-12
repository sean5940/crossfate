<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-06
last-reviewed: 2026-11-06
status: draft
epic-key: e2-e3-54-23
task-id: TASK-9
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-9.md
  - .planning/epics/e2-e3-54-23/context/TASK-9.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-9 유형 분포 시험 도움 심볼 여섯을 스텁으로 두고 기록 줄이 걸러지지 않는지 확인한다

## 판정 요약

**CR/blocked 판정: 해당 없음. 이 task 는 진행할 수 있다.**

- 만드는 것: `apps/web/test-support/timing-sample.ts` 끝에 ADR-0026 6절 새 판 심볼 여섯(`TypeKeyCoverage`·`typeKeyCoverage`·`typeCoveragePasses`·`formatTypeCoverageRecord`·`TIMING_COVERAGE_RECORD_PATH`·`writeTypeCoverageRecord`)을 시그니처 그대로 더한다. 값은 task 2절의 스텁 기본값이고 ADR 이 정한 경로 상수만 실제 값이다.
- 지금 판정할 것: 없다. task·ADR 과 다르게 가는 결정이 없다.
- 확인한 것: 뿌리 `vitest.config.ts` 에 `silent`·`onConsoleLog` 가 없고 `package.json` 의 `test` 스크립트도 `vitest run` 그대로라 기록 줄이 표준 출력에서 걸러지지 않는다(V4).
- 남은 위험: 없음. 기존 다섯 스텁과 시각 상수는 손대지 않았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: `TypeKey` 는 TASK-0a 가 `@crossfate/axes` 에 둔 `string` 별칭이고 이 파일이 이미 import 한다. 새 import 는 없다.
- A2: 스텁 함수는 기존 스텁처럼 인자를 `void` 문으로 한 번 읽어 린트의 미사용 인자 경고를 피한다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/test-support/timing-sample.ts` | 수정 | 심볼 여섯 추가 | read |

**손대지 말 것**: 같은 파일의 기존 스텁 다섯과 시각 상수, `vitest.config.ts`·`package.json`·`.gitignore`, 시험 파일과 인수 시험 경로.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 유형 분포 시험 도움 심볼 스텁 | `apps/web/test-support/timing-sample.ts`, 이 문서 | CIC-0001 다섯 명령(V1), V2 검색, V3 base 대 PR 인수 시험 비교, V4 검색, V5 diff 경로 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 래퍼 전체 게이트 | CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다 |
| V2 | 1 | static | 이름 여섯마다 `export …\b<이름>\b` 검색 | 여섯 이름마다 한 줄 이상, 경로 상수 값이 `apps/web/test-results/timing-type-coverage.json` |
| V3 | 1 | integration | 바꾸기 전과 뒤에 인수 시험을 JSON 리포트로 돌려 시험별 상태를 견준다 | 두 표가 같다 |
| V4 | 1 | static | `vitest.config.ts` 에서 `silent`·`onConsoleLog` 검색 | 0줄 |
| V5 | 1 | static | `git diff --name-only origin/epic/e2-e3-54-23...HEAD` | 위 두 경로뿐 |

## 5. 리스크·트레이드오프

- 스텁이라 판정 동작이 없다. TASK-10 의 TC-034·035 는 이 스텁 위에서 assertion 으로 실패해야 하고 TASK-11 이 몸체를 채운다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static 래퍼 전체 게이트 `GATE_VERIFY_RESULT=green`(첫 회차에 이번 변경과 무관한 `sale-checkout-form.test.tsx` 1건이 부하 중 실패했고 단독 재실행 green)<br>V2 충족 · static Grep 으로 여섯 이름 모두 `export` 줄 확인, 경로 상수 값 일치<br>V3 충족 · integration 바꾸기 전(epic root `fd763f1f`)과 뒤의 인수 시험 JSON 리포트를 시험 이름별로 견줘 같음(PR 본문 표)<br>V4 충족 · static 0줄<br>V5 충족 · static 두 경로뿐 | 공용 심볼 변경 없음. 새 export 만 더했고 호출자 0(TASK-10 이 처음 쓴다) | 돌리지 않음. 새 시험이 없고 스텁만 더해 판별자가 없다 | 테스트: 미작성 — 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다(모두 타입 기본값 스텁). 시험은 TASK-10 몫이다<br>테스트 이름: 새 제목 0개<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 인수 시험 base 기록은 코드를 고치기 전 같은 worktree(epic root `fd763f1f`)에서 받았다. 바꾼 것은 새 export 추가뿐이라 그 실행이 base 실행이다.
