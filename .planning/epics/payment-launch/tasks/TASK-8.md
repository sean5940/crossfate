<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-09
last-reviewed: 2026-10-09
status: done
epic-key: payment-launch
task-id: TASK-8
deps: []
input-docs:
  - .planning/epics/payment-launch/brief.md
related:
  - apps/web/lib/__tests__/sqliteD1.ts
  - AGENTS.md
supersedes: null
superseded-by: null
issue: 30
---

# TASK-8: Node 버전을 .nvmrc 와 engines 로 고정하고 문서의 Node 버전 TBD 를 지운다

## 1. 목적

- 연결되는 brief 능력 (Capability): 해당 없음(결제 작업 중 생긴 개발 환경 정리. 테스트가 `node:sqlite` 를 쓰게 되어 필요해졌다)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 새로 clone 한 사람이 `nvm use` 만으로 테스트가 도는 Node 버전을 얻고, 맞지 않는 Node 에서는 설치 단계에서 경고를 받는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 루트 `.nvmrc` 새 파일, 루트 `package.json` 의 `engines.node`. 하한은 `node:sqlite` 를 실험 플래그 없이 쓸 수 있는 최소 22.x 버전으로 정한다(Node 공식 문서 `sqlite` 항목의 변경 이력으로 확인. 22.5 에서 도입, 플래그 없이 쓰는 버전은 문서로 확인). `.nvmrc` 는 지금 쓰는 22 계열(이 저장소의 로컬은 v22.19.0)을 적는다.
  - `AGENTS.md` 「환경 설정」의 "Node 버전: TBD" 줄을 확정 값으로 바꾼다.
  - `docs/architecture.md` 1번 섹션의 "Node: TBD" 줄을 확정 값으로 바꾼다. 그 밖의 문단은 건드리지 않는다(TASK-9 가 이어서 고친다).
- 명시적 제외 (non-goals): Cloudflare Workers 런타임 설정 변경, 새 의존성 추가, CI 만들기, `@types/node` 올리기.
- 건드리면 회귀 나는 것: `corepack pnpm install --frozen-lockfile`(engines 가 pnpm 설치를 막지 않아야 한다), 기존 단위 테스트 전체.

## 3. 의존성

- 선행 task: _N/A_
- 외부 자원·결정: 없음. 하한 버전은 Node 문서로 정한다. 문서에서 확인할 수 없으면 추측하지 말고 PR 본문에 질문으로 남기고 `.nvmrc` 의 22 계열 고정까지만 한다.

## 4. 검증 기준

- [ ] V1: `cat .nvmrc` 가 22 계열 버전 한 줄이고 `node -p "require('./package.json').engines.node"` 가 같은 22 계열 하한(`>=22.x`)을 출력한다.
- [ ] V2: `grep -n "Node 버전: TBD" AGENTS.md` 와 `grep -n "Node: TBD" docs/architecture.md` 가 모두 0건이고, 두 파일 모두 `.nvmrc`·`engines` 의 값과 같은 숫자를 적고 있다.
- [ ] V3: `.nvmrc` 의 버전과 같은 major 의 Node 에서 `corepack pnpm install --frozen-lockfile` 과 `corepack pnpm test` 가 통과한다. 실행에 쓴 `node -v` 출력을 PR 본문에 붙인다.

## N. Notes

- 이 저장소는 `node:sqlite` 를 `apps/web/lib/__tests__/sqliteD1.ts`(D1 시험 도구)에서 쓴다.
- `AGENTS.md` 는 시점 박제 문서가 아니라 살아있는 문서라 in-place 로 고친다.
- 2026-10-09: repo-hygiene TASK-1 의 PR #1(`chore/repo-hygiene-task-1`)이 같은 일을 했다. `.nvmrc` 22, `engines.node` `>=22 <23`, AGENTS.md·`docs/architecture.md` 의 Node TBD 교체가 모두 들어 있다. 같은 파일을 두 번 고치지 않으려고 이 task 는 PR #1 로 대신하고 done 으로 둔다(사용자 결정). `node:sqlite` 무플래그 하한으로 좁히는 일이 필요하면 PR #1 머지 뒤 새 task 로 연다.
