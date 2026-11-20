<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-20
status: draft
epic-key: auto-deploy-s6
task-id: TASK-2
input-docs:
  - .planning/epics/auto-deploy-s6/brief.md
  - .planning/epics/auto-deploy-s6/tasks/TASK-2.md
  - .planning/epics/auto-deploy-s6/context/TASK-2.md
  - .planning/epics/auto-deploy-s6/context/TASK-0a.md
  - .planning/epics/auto-deploy-s6/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 배포 차례 `runRelease` 와 이관 단계 `runMigrateStep`

## 판정 요약

BLOCKER 없음. TASK-0a 스텁 둘을 ADR-0043 2.2·2.4~2.7 대로 채웠다.

- 바꿀 파일이 둘(`run.ts`, 새 시험 파일)이고 batch 가 하나라 impl-plan·impl-worker subagent 없이 이 세션이 직접 구현했다(작은 변경 예외).
- 지금 판정할 것: 없음.
- 알아 둘 것: 같은 병합 커밋으로 다시 돌다가 감시가 상한을 넘으면 되돌릴 배포 전 판을 알 수 없어 `rollback_failed`(종료 코드 4)로 끝낸다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: 빌드 필수 값(`REQUIRED_BUILD_ENV`)은 저장소 `apps/web/.env.production` 을 읽어 `deps.env` 와 합친 뒤 검사한다. 시험 세계 기본 `env` 에 `NEXT_PUBLIC_SITE_URL` 이 없어서다(task 재계획 메모 확인 1). 값이 있으면 `deps.env` 가 앞선다. 시험 세계는 고치지 않았다.
- A2: `activeDeployment()` 는 사전 점검이 통과한 뒤 한 번 부른다. 그 값이 `commit` 이 병합 커밋과 같으면 2~4·7 을 건너뛴다. `commit` 이 null 인 옛 판은 같은 커밋으로 보지 않는다(확인 2).
- A3: 실패한 단계는 `steps` 에 넣지 않는다. 실패 단계는 `failedStep` 표지로만 남는다.
- A4: `declaredCount` 는 `declaredMigrations` 의 길이이고 `declared` 는 그 길이가 0 보다 크면 yes 다.
- A5: 미리보기 D1 에 적용할 이관이 있을 때만 `applyMigrations('preview')` 를 부른다. 미리보기 이관이 실패하면 실패 단계는 「미리보기 배포」다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `apps/web/scripts/release/run.ts` | 수정 | `runRelease`·`runMigrateStep`(내부 `migrateCore` 를 같이 쓴다) |
| `apps/web/scripts/release/__tests__/release-run.test.ts` | 신규 | 비인수 필수 시험 하나 |
| `.planning/epics/auto-deploy-s6/impl/TASK-2.md` | 신규 | 이 문서 |

## 3. 시험 구성

- 인수 시험 `task2-run`(TC-001~007)은 TASK-0d 가 썼다. 고치지 않았다.
- 비인수 필수 시험 `release never applies migrations without a rewind point`: `recordRewindPoint` 가 throw 하면 운영 `applyMigrations`·`promote` 호출이 0 이고 이관이 그대로 남는다.

## 4. 검증 매핑

| V | 확인 |
|---|---|
| V1 | 6절 게이트 래퍼 결과 |
| V2 | 6절 인수 시험 결과 |
| V3 | 6절 단위 시험 결과 |
| V4 | `run.ts` 에서 운영 D1 을 되감는 호출이 없다. 변경 파일이 소유 범위 안이다. |

## 5. 확인 항목

- 운영 D1 을 되감는 메서드는 `ReleaseTarget` 에 없고 `run.ts` 도 부르지 않는다.

## 6. 자가검증 기록

| batch | 테스트 | 결과 |
|---|---|---|
| 1 | `test/acceptance/auto-deploy-s6/task2-run.test.ts` (15건: TC-001 2건, TC-002 2건, TC-003 1건, TC-004 1건, TC-005 4건, TC-006 2건, TC-007 3건) | 통과 15 실패 0 건너뜀 0 |
| 1 | `apps/web/scripts/release/__tests__/release-run.test.ts` (1건: `release never applies migrations without a rewind point`) | 통과 1 실패 0 건너뜀 0 |
| 1 | 게이트 래퍼 `gate_verify.sh --base origin/epic/auto-deploy-s6` | `GATE_VERIFY_RESULT=green checks=5` |
