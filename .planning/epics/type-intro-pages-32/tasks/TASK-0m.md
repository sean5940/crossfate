<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: type-intro-pages-32
task-id: TASK-0m
deps: [TASK-0a, TASK-0d]
kind: gate
owner_function: null
risk: low
input-docs:
  - .planning/epics/type-intro-pages-32/brief.md
related: []
supersedes: null
superseded-by: null
evidence: gate-type-intro-pages-32-TASK-0m
---

# TASK-0m: 진입 웨이브(스텁·인수 테스트·시험 환경과 앞 에픽 시험 맞춤)가 epic root 에 머지된 것을 확인하는 머지 게이트

## 1. 목적

워커가 claim 하지 않는다. L0 가 진입 웨이브 PR 의 머지를 확인해 done 을 쓴다(ADR-0009 2.3).

- 연결되는 brief 능력 (Capability): _N/A_
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task(TASK-1·TASK-2)가 스텁과 인수 테스트 위에서 동시에 시작한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음.
- 명시적 제외 (non-goals): 코드와 문서 변경.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): _N/A_

## 3. 의존성

- 선행 task: TASK-0a, TASK-0d
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: TASK-0a·TASK-0d 의 PR 이 `epic/type-intro-pages-32` 에 머지되었다(`gh pr list --base epic/type-intro-pages-32 --state merged` 에 두 task 의 PR 이 있다).
- [ ] V2: 머지된 epic root 에서 CIC-0001 이 green 이고, 이 에픽 인수 테스트(`corepack pnpm test test/acceptance/type-intro-pages-32 integration_test/acceptance/type-intro-pages-32`)에서 TC-type-intro-pages-32-009 와 env 시험만 통과하고 TC-001~008 이 assertion 으로 red 다(인수 테스트는 TASK-0d 가 썼다).

## N. Notes

_N/A_
