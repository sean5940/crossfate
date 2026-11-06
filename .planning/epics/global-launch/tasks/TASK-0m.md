<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-29
last-reviewed: 2026-11-06
status: done
epic-key: global-launch
task-id: TASK-0m
deps: [TASK-0a, TASK-0b, TASK-0d, TASK-0e, TASK-0f]
kind: gate
owner_function: null
risk: low
input-docs:
  - .planning/epics/global-launch/brief.md
related: []
supersedes: null
superseded-by: null
evidence: gate-global-launch-TASK-0m
---

# TASK-0m: 진입 웨이브(스텁·인수 테스트·테스트 환경)가 epic root 에 머지된 것을 확인하는 머지 게이트

## 1. 목적

- 연결되는 brief 능력 (Capability): 진입 웨이브에서 구현 웨이브로 넘어가는 머지 게이트(ADR-0009 2.3).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task 12~15 가 새 스텁(TASK-0f)과 고친 인수 테스트(TASK-0e)가 있는 epic root `epic/global-launch` 위에서 시작한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음. 워커가 claim 하지 않고 L0 가 머지를 확인해 done 을 쓴다.
- 명시적 제외 (non-goals): 코드·문서 변경.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): _N/A_

## 3. 의존성

- 선행 task: TASK-0a, TASK-0b, TASK-0d, TASK-0e, TASK-0f
- 외부 자원·결정: 사람의 PR 머지. epic root 가 main 을 담는 머지(TASK-0f 3절)도 사람 몫이다. TASK-0c 는 만들지 않았다(CI 가 이미 CIC-0001·0002 두 job 을 가진다, INDEX N절).

## 4. 검증 기준

- [ ] V1 [static]: TASK-0a·0b·0d·0e·0f 의 PR 이 모두 epic root 에 머지됐다(`gh pr view <번호> --json state,baseRefName` 가 `MERGED`·`epic/global-launch`). TASK-0a·0b·0d 는 첫 웨이브에서 머지됐으므로 이번 웨이브에서 새로 볼 PR 은 TASK-0f·0e 둘이다.
- [ ] V2 [static]: TASK-0e 머지 뒤 epic root 커밋에서 `CIC-0001 local gates` 가 green 이고, `CIC-0002 acceptance` 는 이 에픽 TC 가운데 TC-global-launch-007·029·052·053·054 만 assertion 실패이며 나머지 이 에픽 TC 와 앞 에픽 인수 테스트·`env:` 테스트는 green 이다.

## N. Notes

- 2026-11-06 S4a 재계획(S3 재실행 반영): 진입 웨이브에 TASK-0f(엔지니어 스텁)와 넓힌 TASK-0e(QA)를 넣고 상태를 todo 로 되돌리며 `evidence` 를 지웠다(sdlc-plan 처리 절차 3, pipeline.md 진입 웨이브 해제 불릿, _conventions.md 6절). 첫 웨이브 기록(`status: done`, `evidence: gate-global-launch-TASK-0m`)이 다시 보이면 L0·사람이 todo 로 두고 TASK-0e·0f 머지 뒤 V1·V2 로 done 을 쓴다.
- 이 상태와 상관없이 거짓 ready 는 생기지 않는다. 이번 웨이브의 구현 task 12~15 가 모두 deps 에 TASK-0e 를 직접 가진다(INDEX N절).
- 잠금 해시는 TASK-0e·0f 머지 뒤 다시 계산해 연다. 첫 웨이브 때 V2 기대(이 에픽 TC 45개 assertion 실패)는 첫 웨이브 기록이고 이번 웨이브 기대는 위 V2 다.
