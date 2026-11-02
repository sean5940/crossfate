<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-23
status: done
epic-key: fortune-calendar
task-id: TASK-0m
deps: [TASK-0a, TASK-0b, TASK-0d]
kind: gate
owner_function: null
risk: low
input-docs:
  - .planning/epics/fortune-calendar/brief.md
related: []
supersedes: null
superseded-by: null
evidence: gate-fortune-calendar-TASK-0m
---

# TASK-0m: 진입 웨이브(스텁·인수 테스트·테스트 환경)가 epic root 에 머지된 것을 확인하는 머지 게이트

## 1. 목적

- 연결되는 brief 능력 (Capability): 진입 웨이브에서 구현 웨이브로 넘어가는 사람 머지 게이트.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task(TASK-1~17)가 스텁·이관 0006·인수 테스트·공통 픽스처가 모두 있는 `epic/fortune-calendar` 위에서 시작한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음. 워커가 claim 하지 않고 L0 가 머지를 확인해 done 을 쓴다.
- 명시적 제외 (non-goals): 코드·문서 변경.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): _N/A_

## 3. 의존성

- 선행 task: TASK-0a, TASK-0b, TASK-0d
- 외부 자원·결정: 사람의 PR 머지. TASK-0a 의 전제(open-to-unlock 이 든 main 을 epic root 에 머지)가 먼저다.

## 4. 검증 기준

- [ ] V1 [static]: TASK-0a·0b·0d 의 PR 이 모두 `epic/fortune-calendar` 에 머지됐다(`gh pr view <번호> --json state,baseRefName` 이 `MERGED`·`epic/fortune-calendar`).
- [ ] V2 [static]: 셋이 머지된 epic root 커밋에서 `CIC-0001 local gates` 가 green 이고, `CIC-0002 acceptance` 는 TASK-0b V2 와 같이 `baseline: green` 인 TC-fortune-calendar-025·050 만 green, 나머지 81개 TC 가 assertion 실패로 red 이며 `env:` 테스트와 open-to-unlock 인수 테스트의 결과가 TASK-0a 착수 전과 같다.

## N. Notes

_N/A_
