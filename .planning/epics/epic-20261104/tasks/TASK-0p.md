<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-12
last-reviewed: 2026-11-12
status: done
epic-key: epic-20261104
task-id: TASK-0p
deps: [TASK-0a, TASK-0d]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-epic-20261104-001, TC-epic-20261104-002, TC-epic-20261104-004, TC-epic-20261104-005, TC-epic-20261104-006, TC-epic-20261104-007, TC-epic-20261104-008, TC-epic-20261104-009, TC-epic-20261104-010, TC-epic-20261104-011, TC-epic-20261104-013, TC-epic-20261104-014, TC-epic-20261104-028, TC-epic-20261104-029, TC-epic-20261104-040, TC-epic-20261104-042]
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-0p.md
  - .planning/epics/epic-20261104/context/TASK-0d.md
  - .planning/epics/epic-20261104/context/TASK-5.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261104-TASK-0p-232cf562a001
---

# TASK-0p: 결과 화면 새 순서·묶음·진입과 잠긴 궁합 화면·보내기 상자의 자동 TC 열여섯을 인수 테스트로 쓰고 TASK-0a 스텁 위에서 모두 assertion 으로 실패하는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 테스트 계획의 TC-epic-20261104-001·002·004~011·013·014·028·029·040·042(원문 사본 `context/TASK-5.md` 6절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-5 가 자기 `tested-by` TC 파일만 green 으로 만들면 끝난다는 것을 시험이 판정한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `context/TASK-0p.md` 2절 표의 시험 파일 넷.
- 파일 나누기와 머리 단언: `context/TASK-0p.md` 2절 표대로 그 task(TASK-5)와 선행(TASK-1)이 채우는 상수만 견준다(`plan-qa-07`).
- 명시적 제외 (non-goals): TASK-0b·0q 몫 TC, 골든 `sales-off.json`(TASK-0q), 지원 모듈(TASK-0d), `apps/web/**`, 앞 에픽 인수 시험, `package.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 테스트와 `env:` 테스트가 green 인 것, CIC-0001 이 인수 테스트 경로를 돌리지 않는 것.

## 3. 의존성

- 선행 task: TASK-0a, TASK-0d
- 외부 자원·결정: 없음. TASK-0b·0q 와 나란히 돈다.

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance/epic-20261104/task5- integration_test/acceptance/epic-20261104/task5-` 를 돌린 결과 표가 PR 본문에 있고 이 task 가 쓴 TC 열여섯이 모두 실패하며 실패 까닭이 assertion 실패(컴파일·import·모듈 없음·시간 초과가 아님)다. 이 열여섯에는 `baseline: green` 이 없다.
- [ ] V2 [static]: `rg -o "TC-epic-20261104-[0-9]{3}" test/acceptance/epic-20261104/task5-* integration_test/acceptance/epic-20261104/task5-*` 로 모은 집합이 이 task 의 `authors` 열여섯과 같다.
- [ ] V3 [static]: 이 task 의 파일 머리에서 견주는 운영 상수가 `getResultSectionGroupMessages`·`getGuideCardMessages` 와 GA4 대역 머리 단언 밖에 없다(`rg -n "beforeAll|beforeEach" test/acceptance/epic-20261104/task5-* integration_test/acceptance/epic-20261104/task5-*` 출력과 그 몸체를 PR 본문에 붙인다).
- [ ] V4 [static]: `corepack pnpm test --exclude '**/acceptance/**'`(CIC-0001 테스트 명령)이 종료 코드 0 이고 실행 파일 목록에 이 task 가 더한 파일이 0개다.
- [ ] V5 [static]: `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `test/acceptance/epic-20261104/**`·`integration_test/acceptance/epic-20261104/**` 와 이 task 의 구현 문서 밖의 경로를 담지 않는다.

## N. Notes

- 이 task 가 쓰는 파일은 `task5-` 로 시작하고 TASK-0b(`task1-`·`task2-`)·TASK-0q(`task3-`·`task4-`·`task6-`)와 겹치지 않는다.
