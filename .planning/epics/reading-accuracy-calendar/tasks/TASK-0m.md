<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: reading-accuracy-calendar
task-id: TASK-0m
deps: [TASK-0a, TASK-0d]
kind: gate
owner_function: null
risk: low
implements: []
tested-by: []
authors: []
input-docs:
  - .planning/epics/reading-accuracy-calendar/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0m: 진입 웨이브 머지 게이트

## 1. 목적

진입 웨이브(TASK-0a·TASK-0d)가 에픽 브랜치에 모두 머지됐는지 확인하는 게이트다. 워커가 claim 하지 않고 L0 가 머지를 확인해 done 을 쓴다(ADR-0009 2.3).

- 연결되는 brief 능력: 없음(순서 게이트).
- 끝나면: 구현 task 가 스텁·시험 도움·인수 시험·바꾸기 전 덤프 위에서 시작한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음.
- 명시적 제외: 코드·문서 변경 전부.
- 건드리면 회귀 나는 것: 없음.

## 3. 의존성

- 선행 task: TASK-0a, TASK-0d.
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: TASK-0a·TASK-0d 의 PR 이 `epic/reading-accuracy-calendar` 에 머지됐다(`gh pr list --base epic/reading-accuracy-calendar --state merged` 에 두 task 의 PR 이 있다).
- [ ] V2: 에픽 브랜치 머리에 `test/acceptance/reading-accuracy-calendar/fixtures/base-dump.json` 이 있고 그 `baseCommit` 이 에픽 브랜치 조상이다(`git merge-base --is-ancestor <baseCommit> epic/reading-accuracy-calendar` 종료 코드 0).

## N. Notes

_N/A_
