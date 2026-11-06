<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-06
last-reviewed: 2026-11-06
status: draft
epic-key: e2-e3-54-23
task-id: TASK-10
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-10.md
related:
  - .planning/epics/e2-e3-54-23/context/TASK-10.md
  - .planning/epics/e2-e3-54-23/context/TASK-9.md
supersedes: null
superseded-by: null
---

# Impl: TASK-10 TC-034 를 새 기준으로 고쳐 쓰고 TC-035 를 새로 쓴다

## 판정 요약

- 만드는 것: `task2-deploy-precondition.test.ts` 의 TC-034 를 「성별을 넣은 집단과 합친 표본 각 32」 기준으로 고쳐 쓰고 새 파일 `task11-type-coverage.test.ts` 에 TC-035 시험 셋(판정 규칙·실제 표본·기록 파일)을 둔다. TC-033 은 그대로다.
- 지금 판정할 것: TC-035 판정 규칙 (나) 는 성별을 지운 집합을 `TYPE_KEYS[3]`·`[0]`·`[7]` 순서로 빼서 만들고 `missingWithoutGender` 칸은 ADR-0026 6절 계약대로 `TYPE_KEYS` 순서(`[0],[3],[7]`)로 넣는다. 기록 줄도 그 순서를 기대한다. 처음에는 칸에 뺀 순서를 넣어 `formatTypeCoverageRecord` 의 재정렬까지 보게 썼다. 리뷰에서 계약을 지킨 구현(받은 목록을 그대로 잇기)이 red 가 된다는 지적을 받아 바꿨다. 테스트 계획 원문은 (나) 의 칸 값을 적지 않았다.
- 남은 위험: TC-034 의 「기록 줄이 단언보다 먼저 나온다」 는 스텁 위에서는 표본 길이 전제 단언에서 먼저 멈춰 출력으로 볼 수 없다. 코드 순서(V3)로 보고 실제 줄은 TASK-11 V2 가 본다(task N절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: `TypeKeyCoverage` 를 시험 안에서 만들 때 `scale` 은 `@crossfate/axes` 의 `E2_E3_SCALE` 을 `loadAxes()` 로 읽는다(기존 TC-005 시험과 같은 길).
- A2: 표준 오류 「한 줄」 은 `process.stderr.write` 와 `console.error` 로 쓴 글을 합쳐 비어 있지 않은 줄이 1 인 것으로 본다(task 2절).
- A3: 실제 표본 coverage 는 무거워 파일 안 `once` 로 한 번만 셈해 실제 표본·기록 파일 두 시험이 함께 쓴다.
- A4: TC-034 의 유형 키별 인원은 기존처럼 운영 결과 읽기 경로(`typeSnapshot`, 기준 시각 R0)로 세고 합친 표본은 두 집단 수를 더해 낸다.
- 구현 코드는 읽지 않았다. 입력은 `context/TASK-10.md`(TC 원문)·`context/TASK-9.md`(시그니처)·기존 시험과 지원 모듈이다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/e2-e3-54-23/task2-deploy-precondition.test.ts` | 수정 | TC-034 몸체·제목·파일 머리 주석을 새 원문대로 | read |
| `integration_test/acceptance/e2-e3-54-23/task11-type-coverage.test.ts` | 신규 | TC-035 시험 셋 | - |

**손대지 말 것**: TC-033 과 이 에픽 다른 TC, `apps/web/**`, `packages/**`, 공유 설정, 앞 에픽 인수 시험.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | TC-034 고쳐 쓰기·TC-035 새로 쓰기 | 2절 두 파일 + 이 문서 | 이 에픽 인수 시험 JSON 리포트, CIC-0002 전체 base·head 대조, 게이트 래퍼 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | 이 에픽 인수 시험을 JSON 리포트로 받아 TC-034·035 상태와 실패 메시지를 본다 | TC-034 1건·TC-035 3건이 모두 AssertionError 로 실패 |
| V2 | 1 | integration | CIC-0002 명령 범위를 base·head 에서 JSON 으로 받아 실패 집합을 이름으로 견준다 | TC-034·035 밖 실패 집합과 통과 수가 같다 |
| V3 | 1 | static | TC-034 몸체 순서 | 기록 줄·기록 파일이 coverage 첫 단언보다 앞, `withoutGender.size` 단언 0개 |
| V4 | 1 | static | 게이트 래퍼 | `GATE_VERIFY_RESULT=green` |
| V5 | 1 | static | `git diff --name-only origin/epic/e2-e3-54-23...HEAD` | 두 시험 파일과 이 문서뿐 |

## 5. 리스크·트레이드오프

- 리스크: (나) 에서 칸을 계약 순서로 넣었으므로 `formatTypeCoverageRecord` 가 순서를 다시 맞추는지는 이 시험이 보지 않는다. 빠진 키를 `TYPE_KEYS` 순서로 만드는 일은 실제 표본 시험의 `missingWithoutGender` 대조가 `typeKeyCoverage` 쪽에서 본다.
- 표준 오류 「한 줄」 은 `process.stderr.write` 와 `console.error` 로 쓴 글을 이어 비어 있지 않은 줄 수로 센다. 한 줄을 두 번에 나눠 쓴 구현이 거짓 실패하지 않게 리뷰 권고를 따랐다.
- graphify skip 사유: 인수 시험 경로만 고쳤고 공용 심볼을 바꾸지 않았다.
- 이 task 는 시험 파일 둘이라 impl-plan·impl-worker subagent 없이 메인 세션이 직접 썼다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · `vitest run integration_test/acceptance/e2-e3-54-23` JSON 리포트(69건 중 실패 22, 실패 메시지 22개 모두 `AssertionError`, `TypeError`·`ENOENT`·`Failed to`·시간 초과 0건). TC-034 1건 실패 「합성 표본 인원: expected +0 to be 604」, TC-035 3건 실패. V2 충족 · base 915건 중 실패 29, head 918건 중 실패 32, 통과 886 같음. 실패 집합 차이는 TC-034 제목 변경과 TC-035 새 3건뿐. `TC-epic-20261102-040` 은 base 부터 red. V3 충족 · 몸체 순서 확인. V4·V5 게이트 래퍼와 diff 로 확인 | skip(인수 시험 경로만) | 해당 없음 · 시험만 쓰는 QA task 이고 스텁 위 red 가 red-first 증거다 | 테스트: `integration_test/acceptance/e2-e3-54-23/task2-deploy-precondition.test.ts`(TC-e2-e3-54-23-034 고쳐 씀), `integration_test/acceptance/e2-e3-54-23/task11-type-coverage.test.ts`(TC-e2-e3-54-23-035 판정 규칙·실제 표본·기록 파일 3건, 신규)<br>케이스 판단: 판정 규칙은 (가)~(라) 와 기록 줄 셋, 실제 표본은 줄 꼴·네 칸·빠진 키 순서·합 32·배율, 기록 파일은 JSON 칸·경로 상수·쓸 수 없는 경로<br>주석 문체: 행위자와 까닭을 적은 평서문 |

## N. Notes

- 테스트 이름 앞머리에 TC-ID 를 두었다. TC-034 의 describe 이름(「TASK-2 배포 전제 604명 표본」)은 TC-033 과 함께 쓰므로 바꾸지 않았다.
