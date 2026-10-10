<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-09-27
last-reviewed: 2026-09-27
status: done
epic-key: repo-hygiene
task-id: TASK-1
deps: []
input-docs:
  - .planning/epics/repo-hygiene/brief.md
related:
  - AGENTS.md
  - docs/architecture.md
supersedes: null
superseded-by: null
issue: 15
---

# TASK-1: Node 버전을 고정하고 문서의 TBD 값(Node·린트·프리뷰 주소)을 채운다

## 1. 목적

- 연결되는 brief 능력 (Capability): C1, C3
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 저장소를 받은 사람(새 worktree 포함)은 `.nvmrc` 가 가리키는 Node 로 설치하고 검사한다. AGENTS.md 를 읽는 에이전트는 Node 버전, 린트 상태, workerd 프리뷰 주소를 추측하지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 루트 `.nvmrc`(지금 쓰는 v22 계열), 루트 `package.json` 의 `engines.node`.
  - AGENTS.md 「환경 설정」의 Node 버전 TBD, 「검증」의 린트 통과 여부 TBD와 프리뷰 주소·포트 TBD.
  - `docs/architecture.md` 1절의 Node TBD.
  - 프리뷰 주소는 `cd apps/web && corepack pnpm cf:preview` 를 실제로 띄워 확인한 값을 적는다.
- 명시적 제외 (non-goals): 의존성 올리기(wrangler 4.141 등), CI(TASK-2).
- 건드리면 회귀 나는 것: `corepack pnpm install` 과 `pnpm@10.15.0` 고정(`packageManager`).

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: `.nvmrc` 의 주 버전과 `node -v` 의 주 버전이 같고 `engines.node` 범위가 그 버전을 받는다. 범위 밖 Node 로 `corepack pnpm install` 을 하면 경고나 오류가 나는 것을 한 번 확인해 적는다.
- [ ] V2: AGENTS.md 와 `docs/architecture.md` 에서 `grep -n "TBD"` 로 Node 버전·린트 통과 여부·프리뷰 주소 줄이 더는 나오지 않는다.
- [ ] V3: AGENTS.md 에 적은 프리뷰 주소로 `node scripts/smoke.mjs <그 주소>` 를 돌리면 통과한다.

## N. Notes

_N/A_
