<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-01
last-reviewed: 2026-12-01
status: draft
epic-key: auto-deploy-s6-i2-redo
task-id: TASK-0d
input-docs:
  - .planning/epics/auto-deploy-s6-i2-redo/brief.md
  - .planning/epics/auto-deploy-s6-i2-redo/tasks/TASK-0d.md
  - .planning/epics/auto-deploy-s6-i2-redo/context/TASK-0d.md
  - .planning/epics/auto-deploy-s6-i2-redo/context/TASK-1.md
  - .planning/epics/auto-deploy-s6-i2-redo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 자동 TC 열넷 인수 시험·env 시험·앞 증분 TC 둘 풀기

## 판정 요약

- 만드는 것: `test/acceptance/auto-deploy-s6-i2-redo/` 에 자동 TC 열넷(001~007·009~015)의 인수 시험과 env 시험 둘, 도우미 하나를 둔다. 앞 증분 TC-auto-deploy-s6-011·001 의 깨질 단언을 테스트 계획 5절 S4a 결정대로 푼다.
- 지금 판정할 것:
  - TC 하나에 `it` 하나를 둔다. 대조·경우 나누기(가~마)는 그 `it` 안에서 돈다. red-first 규칙(통과한 시험은 env·baseline 뿐)을 지키려면 지금 맞게 도는 대조 경우(TC-006 (마) 등)가 따로 통과하면 안 되기 때문이다. 그래서 TC 별 시험 수는 모두 1이다.
  - TC-003·004·005·006 의 「리포트」 는 에픽 리포트(`res.epics[0].report`)로 읽었다(테스트 계획 1절 「에픽 리포트 줄」).
  - TC-009 의 `testDeployed` 는 `env` 만이 아니라 `epic` 도 `test-only-epic` 으로 바꿔 몸통에서 알아보게 했다. 판정은 `env` 로 한다.
  - TC-010 의 (나) `rollback_failed` 기록은 `failedStep` 을 정하지 않았다(테스트 계획에 값이 없다). 단언하지 않는다.
  - TC-015 는 앞 증분 `task3-checkout.test.tsx` 의 진입점(`mountFlow`, luck-deep, `PAID_RESULT` opener)과 모듈 대체를 그대로 옮겼다. 진입점은 바뀌지 않았다.
- 남은 위험: 엔지니어 후속으로 넘길 시험 세계 옵션 빠짐은 없다. TC 가 쓰는 옵션(`failRewindPoint`·`failMigration`·`smoke`·`prodStatus`·`whoami`·`configAccountId`·`permissions`·`merges`·`migrationSql`)이 모두 `createReleaseTestWorld` 에 있다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 (인수 시험·앞 증분 두 TC) | V1 충족 · integration·widget `corepack pnpm exec vitest run test/acceptance/auto-deploy-s6-i2-redo` — TC 열셋 failed(모두 `AssertionError`), TC-015 passed, env 4 passed, skip 0<br>V2 충족 · 첫 실패 자리 여덟 갈래(아래 Notes 표). 머리 단언(`MEASUREMENT_*`·`HYPOTHESIS_PARAMS`·`SECRET_ENV_NAMES`·`RELEASE_CONDITION_PATH`·`WATCH_*`)은 통과하고 본문에서 실패<br>V3 충족 · `vitest run test/acceptance/auto-deploy-s6/` 55/55 통과(TC-auto-deploy-s6-001·011 포함)<br>V4 충족 · 아래 Notes 「인수 시험 전체」. 고정 판으로 base 와 testcase 이름을 견줘 에픽 밖 새 실패 0건<br>V5 충족 · `gate_verify.sh` 가 `GATE_VERIFY_RESULT=green checks=4 sha=2731a6b6` 를 냈다. `git diff --stat origin/epic/auto-deploy-s6-i2-redo HEAD -- apps` 는 비어 있다. 빌드 게이트가 작업트리의 `apps/web/tsconfig.json` 을 다시 쓰지만 커밋하지 않았다 | 인수 시험 경로는 graphify 그래프 밖(어느 tsconfig 에도 들지 않음). 영향은 새 디렉터리와 앞 증분 두 파일뿐 | 스텁 위 red 가 곧 red-first 다(구현 전 상태). 구현 코드를 바꾸지 않았다 | 테스트: test/acceptance/auto-deploy-s6-i2-redo/run.test.ts, test/acceptance/auto-deploy-s6-i2-redo/modules.test.ts, test/acceptance/auto-deploy-s6-i2-redo/finish.test.ts, test/acceptance/auto-deploy-s6-i2-redo/checkout.test.tsx, test/acceptance/auto-deploy-s6-i2-redo/env.test.ts, test/acceptance/auto-deploy-s6-i2-redo/env.test.tsx, test/acceptance/auto-deploy-s6/task1-pure.test.ts, test/acceptance/auto-deploy-s6/task2-run.test.ts<br>테스트 이름: TC-ID 앞머리 + 테스트 계획 TC 제목. TC-002 제목만 문체 훅에 걸려 「적용 전 이관」 으로 바꿔 썼다<br>케이스 판단: 테스트 계획 TC 원문의 경우·대조를 빠짐없이 옮김<br>주석 문체: 한국어 통제 문장 |

## N. Notes

### TC 별 첫 실패 단언 (스텁 위, 2026-12-01)

| TC | 첫 실패 단언 |
|---|---|
| 001 | 에픽 기록 순서: `[]` ≠ `['carried-a','dated-b']` |
| 002 | 에픽 기록 수가 1 이상이다: 0 |
| 003 | 에픽 기록 수가 1 이상이다: 0 |
| 004 | 에픽 기록 수가 1 이상이다: 0 |
| 005 | 에픽 기록 수가 1 이상이다: 0 |
| 006 | 에픽 기록 수가 1 이상이다: 0 |
| 007 | 스냅샷 release_deployed: 0 ≠ 2 |
| 009 | (1) toOutcome: `['failed',…]` ≠ `['live','self_rollback',…]` |
| 010 | (가) 에픽 기록: `[]` ≠ `['carried-a','dated-b']` |
| 011 | 제목에서 읽은 에픽: `[null,…]` ≠ `['auto-deploy-s6-i2-redo',…]` |
| 012 | 참 기대 일곱: `[false,…]` ≠ `[true,…]` |
| 013 | (2) 측정 비밀 없음: 줄 `['deploy_doctor ok']` ≠ warn 줄 포함 |
| 014 | 전제: 감시 요청 시간 제한 0 ≠ 10000 |

### 인수 시험 전체 (V4, 2026-12-02 고정 판 22.23.4 로 다시 돌림)

- 첫 판(2026-12-01)은 실행기가 Node 23.1.0 이라 `node:sqlite` 가 없어 348건이 실패했다. 그 숫자는 버린다.
- 명령: `corepack pnpm exec vitest run test/acceptance integration_test/acceptance --exclude '.worktrees/**' --exclude '**/node_modules/**' --reporter=json`
- head(a88da915) 결과: 2071건 가운데 통과 2023, 실패 48. 실패 가운데 13건이 이 에픽 TC(모두 `AssertionError`)다.
- 에픽 밖 실패는 35건, 시험 파일 29개다.
- base(`origin/epic/auto-deploy-s6-i2-redo` 4ac1a867)의 detach worktree 에서 같은 29개 파일을 돌렸다. 실패 35건이고 testcase 이름 집합이 head 와 같다.
- 그래서 이 task 가 만든 에픽 밖 새 실패는 0건이다. 29개 파일은 base 부터 red 다.
- 게이트 래퍼: `GATE_VERIFY_RESULT=green checks=4 sha=a88da915`. TC 미리보기: `TC_PREVIEW=green tcs=14`(015 만 green, 나머지 열셋 assertion red).

### 자율 리뷰 반영 (2026-12-02)

- 고침: TC-001(`run.test.ts`)과 TC-010 (가)(`finish.test.ts`)의 「함께 실림」 단언을 `toContain("merge")` 에서 낱말 경계 정규식으로 바꿨다. 자기 병합 `merge-a` 의 부분 글자로 통과하던 구멍이다.
- 고침: TC-009 (3)(`modules.test.ts`)에 몸통에 실린 운영 기록 이름 목록이 `release_deployed`·`release_migration_applied` 와 같다는 단언을 더했다. 이벤트가 비어도 통과하던 구멍이다.
- 고침: TC-005(`run.test.ts`) 「돌린 시각」 같음 비교 앞에 유한한 값인지 본다. NaN 끼리 `toBe` 가 통과하기 때문이다. `support/run-world.ts` 의 `ms` 주석도 이에 맞췄다.
- 고치지 않음: TC-auto-deploy-s6-011 의 `config.d1.preview`(`crossfate-preview-db`)와 `previewDatabaseId`(`d1-preview-0001`)를 맞추라는 지적. `context/TASK-2.md` 29행이 `previewDatabaseId` 를 `wrangler.jsonc` `env.preview` 의 `database_id` 로 정의한다. `d1.preview` 는 DB 이름이라 다른 값이 맞다. `context/TASK-0d.md` 49행도 `'d1-preview-0001'` 을 그대로 쓰라고 적었다.
- 엔지니어 후속: `watchProduction` 에 주입 타이머 칸이 생기면 선택 칸이어야 한다. TC-014 와 앞 증분 TC-010 이 `{origin, clock, sleep, probe}` 넷만 준다.
- 다시 돌린 결과: `vitest run test/acceptance/auto-deploy-s6-i2-redo test/acceptance/auto-deploy-s6` 73건 가운데 통과 60, 실패 13(모두 `AssertionError`, 첫 실패 단언은 위 표와 같다).

### 막힘 풀린 뒤 다시 확인 (2026-12-02)

- 앞 워커는 로그인 셸이 Node 23.1.0 을 잡아 멈췄다. 이번 세션은 `node --version` 이 `v22.23.4` 다.
- 게이트 래퍼: `GATE_VERIFY_RESULT=green checks=4 sha=ac771ba7`.
- TC 미리보기: `TC_PREVIEW=green tcs=14`. 001~007·009~014 는 `assertion_red` 이고 015 는 green 이다.
- 보고 대조: `REPORTED_TESTS=green diff=8 missing=0`.
- 빌드 게이트가 다시 쓴 `apps/web/tsconfig.json` 은 커밋 판으로 되돌렸다. `apps` 아래 변경은 없다.

### 앞 증분 두 TC 에서 고친 줄

- `test/acceptance/auto-deploy-s6/task1-pure.test.ts` TC-auto-deploy-s6-011: `deps` 에 `checkPermissions`(둘 다 참)·`config`(시험 세계 기본 설정과 같은 꼴)·`previewDatabaseId: 'd1-preview-0001'` 를 더하고 `env` 에 `GA4_MP_API_SECRET` 고정 값을 더했다. 결과 비교를 `toEqual` 에서 `toMatchObject({ ok, missing })` 로 바꿨다. `lines` 는 그대로 `toEqual` 이다. 빠진 이름과 그 순서는 바꾸지 않았다.
- `test/acceptance/auto-deploy-s6/task2-run.test.ts` TC-auto-deploy-s6-001: 「마지막 log 줄」 단언 한 줄을 뺐다. 기록 줄이 정확히 하나이고 `formatRecordLine(d)` 와 같다는 단언은 남았다.
