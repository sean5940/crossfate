<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-01
last-reviewed: 2026-12-01
status: done
epic-key: auto-deploy-s6-i2-redo
task-id: TASK-0m
deps: [TASK-0a, TASK-0d]
kind: gate
owner_function: null
risk: low
input-docs:
  - .planning/epics/auto-deploy-s6-i2-redo/brief.md
related: []
supersedes: null
superseded-by: null
evidence: gate-auto-deploy-s6-i2-redo-TASK-0m
---

# TASK-0m: 진입 웨이브(스텁·시험 세계·인수 테스트)가 epic root 에 머지된 것을 확인하는 머지 게이트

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

- [ ] V1: TASK-0a·TASK-0d 의 PR 이 `epic/auto-deploy-s6-i2-redo` 에 머지되었다(`gh pr list --base epic/auto-deploy-s6-i2-redo --state merged` 에 두 task 의 PR 이 있다).
- [ ] V2: 머지된 epic root 에서 CIC-0001 이 green 이다. 이 에픽 인수 테스트(`corepack pnpm test test/acceptance/auto-deploy-s6-i2-redo`)에서 `baseline: green`(TC-auto-deploy-s6-i2-redo-015)과 env 시험만 통과하고 나머지 자동 TC 열셋이 assertion 으로 red 다.

## N. Notes

_N/A_
