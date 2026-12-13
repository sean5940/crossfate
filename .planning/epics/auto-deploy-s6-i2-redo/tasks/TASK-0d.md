<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-01
last-reviewed: 2026-12-01
status: done
epic-key: auto-deploy-s6-i2-redo
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-auto-deploy-s6-i2-redo-001, TC-auto-deploy-s6-i2-redo-002, TC-auto-deploy-s6-i2-redo-003, TC-auto-deploy-s6-i2-redo-004, TC-auto-deploy-s6-i2-redo-005, TC-auto-deploy-s6-i2-redo-006, TC-auto-deploy-s6-i2-redo-007, TC-auto-deploy-s6-i2-redo-009, TC-auto-deploy-s6-i2-redo-010, TC-auto-deploy-s6-i2-redo-011, TC-auto-deploy-s6-i2-redo-012, TC-auto-deploy-s6-i2-redo-013, TC-auto-deploy-s6-i2-redo-014, TC-auto-deploy-s6-i2-redo-015]
decided-by: [ADR-0058]
input-docs:
  - .planning/epics/auto-deploy-s6-i2-redo/brief.md
  - .planning/epics/auto-deploy-s6-i2-redo/context/TASK-0d.md
  - .planning/epics/auto-deploy-s6-i2-redo/context/TASK-0a.md
  - .planning/epics/auto-deploy-s6-i2-redo/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
evidence: verify-auto-deploy-s6-i2-redo-TASK-0d-47c04c683bc3
---

# TASK-0d: 테스트 계획의 자동 TC 열넷을 인수 테스트로 쓰고 env 시험을 두며 앞 증분 인수 TC 둘의 깨질 단언을 미리 푼다

## 1. 목적

인수 시험 경로는 QA 소유다(Product `pipeline.yaml` `owns.qa.source`). 그래서 TASK-0a 가 맡는 인수 테스트 작성을 이 QA task 가 맡는다. 테스트 계획이 integration 층을 TC 열셋에 배정했고(`plan-qa-05`) 공유 설정 파일을 두지 않는 저장소라 환경 확인 시험도 이 task 가 둔다. 자동 TC 가 열넷이라 TASK-0p 로 나누지 않는다.

- 연결되는 brief 능력 (Capability): AC-auto-deploy-s6-i2-redo-001~007 의 인수 테스트와 참고 지표 이벤트 회귀(테스트 계획 5절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 자동 TC 열넷이 시험 파일로 있고 `baseline: green` 하나(015) 밖은 assertion 으로 red 다. 앞 증분 인수 TC 둘이 이 에픽 구현 전후 모두에서 선다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 디렉토리 `test/acceptance/auto-deploy-s6-i2-redo/`. 파일 배치는 `context/TASK-0d.md` 5절 표를 따른다: `modules.test.ts`(009·011·012·013·014, node), `checkout.test.tsx`(015, jsdom), `run.test.ts`(001~007, node), `finish.test.ts`(010, node), `support/`, `env.test.ts`·`env.test.tsx`.
  - TC 원문은 `context/TASK-1.md` 10절(001~007·009~015)이다. 공통 규칙은 `context/TASK-0d.md` 2·3절이다.
  - integration 파일 머리에 `// @vitest-environment node`, widget 파일 머리에 `// @vitest-environment jsdom` 을 둔다. 테스트 이름 앞머리에 TC-ID 를 둔다.
  - 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채운 값만 견준다(`plan-qa-07`, `context/TASK-0d.md` 5절 표 오른쪽 칸). `WATCH_REQUEST_TIMEOUT_MS` 는 TC-014 안에서만 견준다.
  - 앞 증분 인수 시험 두 곳: `test/acceptance/auto-deploy-s6/task1-pure.test.ts`(TC-auto-deploy-s6-011)와 `task2-run.test.ts`(TC-auto-deploy-s6-001). 고칠 내용은 `context/TASK-0d.md` 4절 「S4a 결정」 그대로다. 다른 앞 증분 TC 는 고치지 않는다.
- 명시적 제외 (non-goals):
  - 구현 코드와 시험 진입점(`apps/web/**`, 엔지니어 소유). 시험 세계가 TC 에 필요한 옵션을 주지 않으면 고치지 않고 4절 V 의 기본 갈래를 따른다.
  - device_manual TC(008·016)는 코드로 쓰지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 시험 전부, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(스텁·상수·시험 세계가 있어야 시험이 컴파일되고 머리 단언이 선다).
- 외부 자원·결정: 테스트 계획 1·2·4·5절(원문 사본 `context/TASK-0d.md` 와 TC 절).

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance/auto-deploy-s6-i2-redo` 에서 TC-001~007·009~014 가 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. import 오류·타입 오류·`TypeError` 로 실패하는 TC 가 0개다. TC-015 는 승인된 테스트 계획의 `baseline: green` 이라 통과다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 열셋이 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). 머리 단언 가운데 TASK-0a 가 채운 값(`MEASUREMENT_*`·`HYPOTHESIS_PARAMS`·`SECRET_ENV_NAMES`·`RELEASE_CONDITION_PATH`)은 통과하고 본문 단언에서 실패한다. PR 본문에 TC 별 첫 실패 단언을 한 줄씩 적는다.
- [ ] V3: `corepack pnpm test test/acceptance/auto-deploy-s6` 에서 TC-auto-deploy-s6-001 과 TC-auto-deploy-s6-011 이 통과한다. 두 TC 의 기대값(빠진 이름과 그 순서, 기록 줄 내용)은 바뀌지 않았다. 고친 줄을 PR 본문에 적는다.
- [ ] V4: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 이 에픽 밖 시험의 새 실패가 0개다. 이 PR 전후 실패 목록을 PR 본문에 견준다. `rg -o --no-filename "TC-auto-deploy-s6-i2-redo-[0-9]{3}" test/acceptance/auto-deploy-s6-i2-redo | sort -u` 의 집합이 frontmatter `authors` 열과 같다.
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `git diff --stat epic/auto-deploy-s6-i2-redo -- apps` 출력이 비어 있다.

## N. Notes

- 이 task 가 인수 테스트를 쓰는 까닭: sdlc-plan 규칙은 TASK-0a(엔지니어)가 쓰게 하지만 이 저장소의 인수 시험 경로는 QA 소유다(앞 증분 auto-deploy-s6 와 같은 구성).
- 앞 증분 TC 둘을 고치는 까닭: 테스트 계획 5절은 「그 동작을 바꾸는 task 가 같은 PR 에서 기대값을 고친다」 고 적었지만 그 task 는 엔지니어라 QA 소유 경로를 고치면 `scope_violation` 이다. 그래서 바뀐 동작 전후 모두에서 서는 꼴로 이 task 가 먼저 고친다. 두 TC 는 앞 에픽 것이라 이 task 의 `authors` 에 넣지 않는다(red-first 판정 대상이 아니다).
- 시험 세계가 TC 가 쓰는 옵션(`failRewindPoint`·`failMigration`·`smoke`·`prodStatus`·`whoami`·`configAccountId` 등)을 받지 않으면 진행한다. 그 TC 는 assertion 으로 red 가 되게 쓰고, 빠진 옵션을 PR 본문 「엔지니어 후속」 에 적는다(테스트 계획 1절 표가 정한 심볼 범위).
- 남은 위험: TC-015 가 쓰는 결제 화면 진입점은 앞 증분 `test/acceptance/auto-deploy-s6/task3-checkout.test.tsx` 가 쓰던 꼴을 옮긴다. 진입점이 바뀌었으면 지금 Source 에서 같은 화면을 그리는 진입점을 쓰고 「판정 요약」 에 적는다.

### blocked 사유 (2026-12-01)

멈춘 이유: 워커가 런타임 도구(SDK·네트워크·권한)를 쓰지 못했거나 risk:high 검토에 필요한 교차 런타임을 쓸 수 없다 (`runtime_unavailable`)
재개 조건: 런타임 환경을 고친 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=runtime_unavailable · 워커가 적은 이유: - green이 나오면 같은 브랜치로 PR을 엽니다. 본문은 구현 기록의 Notes 표를 쓰고 `Refs: TASK-auto-deploy-s6-i2-redo-0d` 줄을 둡니다. · 세션 3140d841-80bd-4c53-851d-9aa53305135b · 기록: ultra_run_one (2026-12-01)
