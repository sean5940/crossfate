<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-09-27
last-reviewed: 2026-09-27
status: done
epic-key: repo-hygiene
task-id: TASK-2
deps: [TASK-1]
input-docs:
  - .planning/epics/repo-hygiene/brief.md
related: []
supersedes: null
superseded-by: null
issue: 16
---

# TASK-2: main 에 푸시하거나 PR 을 올리면 GitHub Actions 가 테스트·타입 검사·린트를 돌린다

## 1. 목적

- 연결되는 brief 능력 (Capability): C2
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자와 하네스 세션은 PR 화면에서 테스트·타입 검사·린트 결과를 보고 빨간불이면 머지하지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `.github/workflows/` 아래 워크플로 하나. `push`(main)와 `pull_request` 에서 돈다. Node 는 `.nvmrc` 에서 읽고 `corepack` 으로 `pnpm@10.15.0` 을 켠다. `pnpm install --frozen-lockfile` 뒤 `corepack pnpm test`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`.
  - AGENTS.md 「검증」 절에 CI 가 무엇을 돌리는지 한 줄.
- 명시적 제외 (non-goals): 배포, 연기 테스트, `next build`(brief Option B).
- 건드리면 회귀 나는 것: 비밀값이 없어도 도는 지금 테스트. 워크플로에 Cloudflare 비밀값을 넣지 않는다.

## 3. 의존성

- 선행 task: TASK-1(`.nvmrc`)
- 외부 자원·결정: GitHub 저장소 `sean5940/crossfate` 에 Actions 가 켜져 있어야 한다.

## 4. 검증 기준

- [ ] V1: 워크플로를 담은 PR 에서 `gh pr checks <번호>` 가 세 검사 모두 통과로 나온다.
- [ ] V2: 일부러 실패하는 테스트를 넣은 임시 브랜치의 PR 에서 검사가 실패로 나오는 것을 `gh run view` 로 확인하고 그 브랜치와 PR 을 지운다.
- [ ] V3: AGENTS.md 「검증」 절에 CI 설명이 있고 로컬 명령과 CI 명령이 같다.

## N. Notes

_N/A_
