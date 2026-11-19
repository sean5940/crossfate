<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: dropped
epic-key: auto-deploy-s6
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-auto-deploy-s6-001, REQ-auto-deploy-s6-002, REQ-auto-deploy-s6-003, REQ-auto-deploy-s6-005]
tested-by: [TC-auto-deploy-s6-001, TC-auto-deploy-s6-002, TC-auto-deploy-s6-003, TC-auto-deploy-s6-004, TC-auto-deploy-s6-005, TC-auto-deploy-s6-006, TC-auto-deploy-s6-007]
decided-by: [ADR-0043]
input-docs:
  - .planning/epics/auto-deploy-s6/brief.md
  - .planning/epics/auto-deploy-s6/context/TASK-2.md
  - .planning/epics/auto-deploy-s6/context/TASK-0a.md
  - .planning/epics/auto-deploy-s6/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 배포 차례 `runRelease` 와 이관 단계 `runMigrateStep` 을 채워 사전 점검 → 빌드 → 미리보기 → 스모크 → 되감기 지점 → 이관 → 운영 반영 → 감시 → 스스로 되돌림 순서와 멈춤 규칙을 세운다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-auto-deploy-s6-001(차례)·002(북마크 뒤·코드 앞 이관)·003(실패하면 멈춤)·005(감시 상한 뒤 코드만 되돌림). 원문 사본은 `context/TASK-2.md`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 시험 세계에서 배포 차례를 끝까지 돌려 순서·멈춤·되돌림이 정한 대로 서는 것을 볼 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/scripts/release/run.ts` 만 고친다(TASK-0a 스텁을 채운다). `REQUIRED_BUILD_ENV` 는 TASK-0a 값 그대로다.
  - `runMigrateStep`: 2.5 만(미적용 0건 → `exitCode 0`·`migration null`, 되감기 지점 기록 실패·이관 적용 실패 → `exitCode 1`). `release_migration_applied` 기록 줄을 이관 단계 끝에 `log` 로 낸다.
  - `runRelease`: 2.2 차례 전부. 같은 병합 커밋 재실행 규칙, 어느 꼴이든 `release_deployed` 기록 줄을 맨 끝에 한 번, 모든 글에 `redactSecrets`. 종료 코드 0·1·2·3·4. 운영 D1 을 되감는 호출이 코드에 없다. throw 하지 않는다(대역이 던져도 `halted` 로 끝낸다).
  - 비인수 필수 게이트 시험 하나: `apps/web/scripts/release/__tests__/release-run.test.ts`(`release never applies migrations without a rewind point`: `recordRewindPoint` 가 throw 면 `applyMigrations` 호출 0).
- 명시적 제외 (non-goals): 순수 함수 안(TASK-1 이 채운 것을 부르기만 한다). wrangler 어댑터·CLI·빌드 진입(TASK-3). 인수 테스트. 방침·운영자 표기 페이지를 만들거나 바꾸는 단계(두지 않는다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-1 의 함수 시그니처, `test-support/release.ts`(고치지 않는다), CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`evaluateSmoke`·`watchProduction`·`checkDeployCredentials`·`formatDoctor`·`onTime`·`migrationSequence`·`renderReleaseReport`·`formatRecordLine`·`redactSecrets` 가 실제로 동작해야 TC-001~007 이 green 이 된다).
- 외부 자원·결정: ADR-0043 2.2·2.4~2.7(`context/TASK-2.md`), 시그니처 `context/TASK-0a.md` 3절.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).
- [ ] V2 [integration]: `corepack pnpm test test/acceptance/auto-deploy-s6/task2-run.test.ts` 에서 TC-auto-deploy-s6-001~007 이 각각 통과하고 건너뜀이 0 이다(인수 경로라 CIC-0001 둘째 명령은 빼므로 이 명령으로 따로 돈다).
- [ ] V3 [unit]: `corepack pnpm test apps/web/scripts/release/__tests__/release-run.test.ts` 의 `release never applies migrations without a rewind point` 가 통과한다.
- [ ] V4: `rg -n "rewind|timeTravel|time-travel" apps/web/scripts/release/run.ts` 에서 되감기를 부르는 줄이 0줄이다(북마크 기록 호출 `recordRewindPoint` 와 리포트 문구만 나온다). `git diff --stat epic/auto-deploy-s6 -- apps/web/scripts/release/run.ts apps/web/scripts/release/__tests__/release-run.test.ts` 밖의 파일이 이 PR 에 없다(소유 범위).

## N. Notes

- stack_references: `~/.ai-config/references/infra/cloudflare-workers.md`
- 인수 시험(TC-001~007)은 TASK-0d 가 쓴다. 이 task 는 그 시험을 green 으로 만들 뿐 고치지 않는다(QA 소유). 시험이 ADR 과 어긋나 보이면 멈춘다(`BLOCK_REASON=spec_gap`).
- 미리보기 스모크에서 멈춘 차례는 이관 단계가 시작되지 않아 `release_migration_applied` 기록이 없다(TC-005).
- 남은 위험: TC-006 이 `WATCH_MIN_REQUESTS` 이상 요청 뒤에 상한을 넘는다. 시험 세계의 `sleep` 이 시계를 앞으로 보내므로 실제로 기다리지 않는다. 감시가 시험 세계에서 멈추지 않으면 `runRelease` 가 `watchProduction` 결과의 `breached` 로 끝나는지 먼저 본다.
