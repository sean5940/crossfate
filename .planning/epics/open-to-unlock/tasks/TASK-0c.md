<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-10
status: blocked
epic-key: open-to-unlock
task-id: TASK-0c
deps: []
kind: scaffold
owner_function: infra
risk: medium
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0c: CI 를 CIC-0001 필수 job 과 CIC-0002 인수 테스트 job 으로 나누고 로컬 게이트도 인수 테스트를 뺀다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0003 7절 CI 체크(CIC-0001·CIC-0002)와 N절의 로컬 게이트 맞춤.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 진입 웨이브 동안 red 인 인수 테스트가 필수 체크와 무인 게이트를 막지 않는다. 인수 테스트 상태는 비필수 job 하나에서 따로 본다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `.github/workflows/ci.yml`: job id `cic-0001-local-gates`(이름 `CIC-0001 local gates`)가 기존 준비 단계(checkout `persist-credentials: false`, setup-node `.nvmrc`, `corepack enable`) 뒤 ADR-0003 7절의 다섯 명령을 그 순서로 한 job 에서 돈다. job id `cic-0002-acceptance`(이름 `CIC-0002 acceptance`)가 같은 준비 뒤 두 명령을 돈다. 기존 matrix job `check`(test·typecheck·lint)는 CIC-0001 이 대신하므로 없앤다. `permissions: contents: read`·`concurrency`·트리거는 그대로 두고 시크릿을 쓰지 않는다.
  - `ultra.config.json` `gates`: `corepack pnpm test` 를 `corepack pnpm test --exclude '**/acceptance/**'` 로 바꾼다. 다른 게이트 줄과 순서는 그대로다.
- 명시적 제외 (non-goals): 배포(CD) job, 운영 저장소 자격, 뿌리 `package.json` 의 `test` 스크립트(이미 `vitest run`), `vitest.config.ts`, 테스트 파일.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 단위 테스트·타입 검사·린트가 필수로 도는 것, main 푸시 때 커밋마다 검사 기록이 남는 `concurrency` 규칙, `ultra.config.json` 의 `allowlist`(`Bash(corepack pnpm test:*)` 가 새 게이트 명령도 덮는다).

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: GitHub 저장소의 필수 체크 목록(branch protection)은 저장소 파일 밖이다. 이 task 의 PR 이 머지되면 사람이 필수 체크를 `test`·`typecheck`·`lint` 에서 `CIC-0001 local gates` 로 바꾸고 `CIC-0002 acceptance` 는 넣지 않는다.

## 4. 검증 기준

- [ ] V1 [static]: `.github/workflows/ci.yml` 의 job `cic-0001-local-gates` 의 이름이 `CIC-0001 local gates` 이고, 준비 단계 뒤 실행 단계가 `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 를 이 순서로 글자 그대로 담는다(ADR-0003 7절 CIC-0001 명령). 이 job 은 이 PR 에서 green 이다.
- [ ] V2 [static]: `ultra.config.json` 의 `gates` 가 `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 이고 V1 의 CIC-0001 명령 목록과 줄마다 글자 그대로 같다(두 목록을 PR 본문에 나란히 싣는다).
- [ ] V3 [static]: job `cic-0002-acceptance` 의 이름이 `CIC-0002 acceptance` 이고 실행 단계가 `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test test/acceptance integration_test/acceptance` 두 줄이다. job id 와 이름에 `acceptance` 가 들어 필수 체크 판정에서 빠진다. 이 PR 시점에는 인수 테스트 파일이 없어 이 job 이 종료 코드 1 로 red 인 것이 정상이며 그 사실을 PR 본문에 적는다.
- [ ] V4 [static]: 로컬에서 `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 의 실행 파일 목록에 `acceptance` 가 든 경로가 0개이고, 같은 명령에서 `--exclude` 를 뺐을 때와 비인수 테스트 통과 수가 같다(두 요약 줄을 PR 본문에 싣는다).
- [ ] V5 [static]: `rg -n "secrets\.|permissions:" .github/workflows/ci.yml` 출력에 `secrets.` 이 없고 `permissions:` 아래가 `contents: read` 하나다.

## N. Notes

- 이 task 를 두는 이유: 대상 저장소에 CI 가 이미 있어 sdlc-plan 처리 절차 3의 "CI 가 없을 때만" 조건은 성립하지 않는다. 그러나 승인된 ADR-0003 7절이 지금 CI 와 다른 job 구성과 인수 테스트 제외를 정했고, 지금 `test` 체크와 `ultra.config.json` 게이트는 인수 테스트까지 돌아 TASK-0b 의 red 가 진입 웨이브를 막는다(plan-infra-05). CI 와 `ultra.config.json` 은 인프라 소유라 인프라 task 로 둔다.
- 필수 체크 이름을 바꾸기 전에 이 PR 을 머지하면 옛 필수 체크(`test` 등)가 보고되지 않아 다른 PR 이 대기에 걸릴 수 있다. 사람이 머지와 필수 체크 변경을 같은 때에 한다.

### blocked 사유 (2026-10-11)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #37 · head 22ac901 · scope: {"git_only": [], "own": [".planning/epics/open-to-unlock/impl/TASK-0c.md"], "partial": false, "paths": 2, "role": "infra", "violations": [{"kind": "read_only_wrote", "path": ".planning/epics/payment-launch/measurements/2026-10-11-task6-prod-gate.md", "repo": "source"}, {"kind": "read_only_wrote", "path": ".planning/ontology-tbox.md", "repo": "source"}, {"kind": "read_only_wrote", "path": "apps/web… · 검증: sdlc_task_verify (2026-10-11)
