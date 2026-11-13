<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-06
last-reviewed: 2026-11-06
status: done
epic-key: e2-e3-54-23
task-id: TASK-10
deps: [TASK-0m, TASK-9]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-e2-e3-54-23-034, TC-e2-e3-54-23-035]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-10.md
  - .planning/epics/e2-e3-54-23/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
evidence: verify-e2-e3-54-23-TASK-10-2dbfe4e85125
---

# TASK-10: 새 판 테스트 계획대로 TC-e2-e3-54-23-034 를 성별을 넣은 집단과 합친 표본 기준으로 고쳐 쓰고 TC-e2-e3-54-23-035 를 새로 써서 TASK-9 스텁 위에서 assertion 으로 실패하는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 다시 승인된 테스트 계획 3절의 TC-e2-e3-54-23-034(기준이 「성별을 넣은 집단과 지운 집단 각 32」 에서 「성별을 넣은 집단과 두 집단을 합친 표본 각 32」 로 바뀜)와 새 TC-e2-e3-54-23-035(AC-e2-e3-54-23-029, 성별을 지운 집단의 수와 빠진 유형 키를 시험 결과에 남기고 그 수만 모자라도 통과), 4절 테스트 루트·시험 시간 줄(원문 사본 `context/TASK-10.md`).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-11 이 새 배포 전제(성별을 넣은 집단과 합친 표본 각 32)를 red 에서 green 으로 가는 것을 본다. 성별을 지운 집단만 31 이하인 판이 배포 전제 시험을 막지 않고, 그 수와 빠진 유형 키가 CIC-0002 job 로그에 기록 줄로 남는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `integration_test/acceptance/e2-e3-54-23/task2-deploy-precondition.test.ts`: TC-e2-e3-54-23-034 테스트를 새 원문대로 고쳐 쓴다(표본 전제 단언, `typeKeyCoverage`·`typeCoveragePasses`·`distinctTypeKeys` 대조, `coverage` 를 견주는 단언보다 먼저 `console.log(formatTypeCoverageRecord(coverage))` 와 `await writeTypeCoverageRecord(coverage)`, 유형 키별 인원 세 묶음 출력, `withoutGender.size` 는 단언하지 않음). 같은 파일의 TC-e2-e3-54-23-033 테스트는 바꾸지 않는다. 파일 이름의 `task2` 는 그대로 둔다(그 TC 를 가진 task 는 TASK-11 이다).
  - TC-e2-e3-54-23-035: 같은 파일이나 같은 디렉터리의 새 파일(`task11-type-coverage.test.ts` 류, 머리 `// @vitest-environment node`)에 판정 규칙·실제 표본·기록 파일 셋을 테스트로 둔다. 테스트 이름 앞머리에 TC-ID 를 둔다.
  - 파일 머리 공통 단언은 기존 파일이 쓰는 기준 시각 셋 ISO 값(TASK-0a 상수)만 쓴다. 새 TC 의 파일 머리에 TASK-11 이 채울 값(경계 상수, 표본)을 견주지 않는다(`plan-qa-07`).
  - red-first 가 assertion 실패로만 나게 쓴다. TC-035 기록 파일 테스트는 임시 디렉터리 경로를 읽기 전에 `expect(existsSync(path)).toBe(true)` 로 먼저 단언해 스텁(아무것도 쓰지 않음)에서 `ENOENT` 예외가 아니라 assertion 으로 실패하게 한다. 실제 표본 테스트는 기록 줄 정규식 일치가 null 이 아닌지 먼저 단언한다. 표준 오류 「한 줄」 은 `process.stderr.write` 호출과 `console.error` 호출을 합쳐 센다(어느 쪽으로 쓰는지는 구현이 정한다).
  - TC-035 의 테스트는 저마다 스텁에서 실패하는 단언을 하나 이상 품게 묶는다(V1 「모두 실패」 와 맞추려는 규칙). 스텁의 `typeCoveragePasses` 는 늘 `false` 라 (다)·(라)(기대 false)만 따로 둔 테스트는 스텁에서 통과해 버린다. 그래서 판정 규칙 (가)~(라) 는 한 테스트에 두고 (가)(기대 true)부터 견준다. ADR 값이 이미 든 `TIMING_COVERAGE_RECORD_PATH` 단언은 따로 두지 않고 기록 파일 테스트 안 파일 존재 단언 뒤에 둔다. 쓸 수 없는 경로 호출(표준 오류 한 줄)은 기록 파일 테스트에 함께 두거나 따로 두어도 된다(스텁은 아무것도 쓰지 않아 0줄이라 실패한다).
  - 공통 규칙·지원 모듈은 TASK-0d 의 `integration_test/acceptance/e2-e3-54-23/support/**` 를 가져다 쓰고, 필요하면 같은 디렉터리 안에서 넓힌다.
- 명시적 제외 (non-goals): TC-e2-e3-54-23-033 과 다른 이 에픽 TC 의 단언, `apps/web/**`(시험 도움 모듈 포함, TASK-9·11 몫), `packages/**`, 공유 설정 파일, 앞 에픽 인수 시험, Product 저장소. 실제 표본의 성별을 지운 집단 수(S3 표본 값 31)를 기준값으로 박지 않는다(테스트 계획 N절 12).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 이 인수 테스트 경로를 돌리지 않는 것, 이 에픽과 앞 에픽 인수 테스트의 다른 TC 의 지금 통과·실패 상태, TASK-0d `env:` 테스트.

## 3. 의존성

- 선행 task: TASK-0m, TASK-9(새 시험 도움 심볼 스텁)
- 외부 자원·결정: 스텁 위에서 assertion 이 아닌 다른 실패(import·타입·예외)로 깨지는 테스트가 나오면 TASK-9 스텁 쪽 결함인지 먼저 본다. 스텁에서 통과해 버리는 TC-034·035 테스트가 나오면 task 글로 풀지 않고 S3 테스트 계획을 고칠 상류 결함으로 PR 본문과 blocked 사유에 적는다(`plan-qa-04`).

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. diff 기준은 에픽 루트다.

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 결과에서 이름이 `TC-e2-e3-54-23-034` 와 `TC-e2-e3-54-23-035` 로 시작하는 테스트가 각각 하나 이상 있고 모두 실패하며 실패 사유가 모두 assertion(`AssertionError`·`expect(...)` 불일치)이다. `ENOENT`·`TypeError`·import 실패·제한 시간 초과로 끝난 테스트가 0개다. TC 별 테스트 수와 첫 실패 메시지 표가 PR 본문에 있다.
- [ ] V2 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 를 base(epic root)와 이 PR 에서 돌린 테스트별 통과·실패 표가 PR 본문에 있고, TC-034·035 테스트 밖의 모든 테스트가 base 와 같은 결과다(TC-e2-e3-54-23-007·027·031·032 통과, 앞 에픽 인수 테스트와 `env:` 테스트 통과).
- [ ] V3 [static]: TC-034 테스트 몸체 전문이 PR 본문에 있고, 그 안에서 `formatTypeCoverageRecord` 출력과 `writeTypeCoverageRecord` 호출이 `coverage` 를 견주는 첫 단언(유형 키 수·집합·`typeCoveragePasses`·`distinctTypeKeys` 대조)보다 앞이다. 표본 길이·id·성별 칸 전제 단언은 테스트 계획 원문대로 그보다 먼저 둔다. 그 몸체에 `coverage.withoutGender.size` 를 기대값과 견주는 단언이 0개다(성별을 지운 집단 크기는 TC-035 의 「크기 + 빠진 키 수 = 32」 대조로만 본다).
- [ ] V4 [static]: `corepack pnpm test --exclude '**/acceptance/**'` 와 `corepack pnpm typecheck` 가 종료 코드 0 이다.
- [ ] V5 [static]: `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `integration_test/acceptance/e2-e3-54-23/**` 와 이 task 의 구현 문서 `.planning/epics/e2-e3-54-23/impl/TASK-10.md` 밖의 경로를 내지 않는다.

## N. Notes

- 2026-11-06 재계획에서 새로 두었다(INDEX N절). TC-e2-e3-54-23-034 는 TASK-0b 가 옛 기준으로 썼고 TASK-2 가 그 기준(성별을 지운 집단 32)에 막혀 Q-e2-e3-54-23-02 가 올라갔다. TASK-0b 는 done 이라 다시 열지 않고 이 task 가 새 원문으로 고쳐 쓴다. TC-034 를 `tested-by` 로 가진 엔지니어 task(TASK-11·8)는 모두 이 task 뒤에 온다(TASK-11 deps). dropped 된 TASK-2 는 claim 되지 않는다.
- TC-035 판정 규칙 테스트는 `TYPE_KEYS` 로 `TypeKeyCoverage` 를 테스트 안에서 만들어 부르므로 표본 계산과 상관없이 빠르다. 실제 표본 테스트와 TC-034 는 604명을 여러 번 셈하므로 시간 제한을 파일 안에서 정한다(테스트 계획 4절). job 명령에 인자를 더하지 않는다.
- 남은 위험: TC-034 의 「기록 줄이 단언보다 먼저 나온다」 는 스텁 위에서는 빈 줄이라 출력으로 확인할 수 없다. V3 의 코드 순서로 보고, 실제 줄은 TASK-11 V2 가 실행 출력에서 확인한다.
