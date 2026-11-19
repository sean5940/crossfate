<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: auto-deploy-s6
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-auto-deploy-s6-001, TC-auto-deploy-s6-002, TC-auto-deploy-s6-003, TC-auto-deploy-s6-004, TC-auto-deploy-s6-005, TC-auto-deploy-s6-006, TC-auto-deploy-s6-007, TC-auto-deploy-s6-008, TC-auto-deploy-s6-009, TC-auto-deploy-s6-010, TC-auto-deploy-s6-011, TC-auto-deploy-s6-012, TC-auto-deploy-s6-013]
decided-by: [ADR-0043]
input-docs:
  - .planning/epics/auto-deploy-s6/brief.md
  - .planning/epics/auto-deploy-s6/context/TASK-0d.md
  - .planning/epics/auto-deploy-s6/context/TASK-0a.md
  - .planning/epics/auto-deploy-s6/context/TASK-1.md
  - .planning/epics/auto-deploy-s6/context/TASK-2.md
  - .planning/epics/auto-deploy-s6/context/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 테스트 계획의 자동 TC 열셋을 인수 테스트로 쓰고 시험 환경을 확인하는 env 시험을 둔다

## 1. 목적

인수 시험 경로는 QA 소유다(Product `pipeline.yaml` `owns.qa.source`). 그래서 lite 에서 TASK-0a 가 맡던 인수 테스트 작성을 이 QA task 가 맡는다. 테스트 계획이 integration 층을 TC 열둘에 배정했고(`plan-qa-05`) 공유 설정 파일을 두지 않는 저장소라 환경 확인 시험도 이 task 가 한다. 자동 TC 가 열셋이라 TASK-0p 로 나누지 않는다(스물을 넘을 때만 나눈다).

- 연결되는 brief 능력 (Capability): AC-auto-deploy-s6-001~008 의 인수 테스트와 참고 지표 이벤트 회귀(테스트 계획 5절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 자동 TC 열셋이 시험 파일로 있고 `baseline: green` 하나(013) 밖은 assertion 으로 red 다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 모두 `test/acceptance/auto-deploy-s6/` 아래다. 파일 배치는 `context/TASK-0d.md` 4절 표를 따른다. TC 원문은 `context/TASK-1.md`(008~012)·`context/TASK-2.md`(001~007)·`context/TASK-3.md`(013) 의 TC 절이고 공통 규칙은 `context/TASK-0d.md` 1·2절이다.
  - `task1-pure.test.ts`(TC-009·010·011·012, node), `task1-agents.test.ts`(TC-008, node), `task2-run.test.ts`(TC-001~007, node), `task3-checkout.test.tsx`(TC-013, jsdom). integration 파일은 `// @vitest-environment node`, widget 파일은 `// @vitest-environment jsdom` 을 머리에 둔다. 테스트 이름 앞머리에 TC-ID 를 둔다.
  - 도우미(`runWorld`·`reportValue`·`recordLines`)는 `test/acceptance/auto-deploy-s6/support/` 에 둔다. 도우미는 시험 대상 심볼만 부르고 상수를 견주지 않는다. 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채우는 값만 견준다(`plan-qa-07`). 예: `task1-*` 는 `runRelease` 를, `task2-*` 는 AGENTS.md 를 견주지 않는다.
  - TC-008 의 AGENTS.md 는 `new URL('../../../AGENTS.md', import.meta.url)` 로 읽는다. 테스트 파일 위치가 `test/acceptance/auto-deploy-s6/` 면 저장소 루트까지 `../../../` 다(위치가 다르면 맞춘다).
  - env 시험: `env.test.ts`(node), `env.test.tsx`(jsdom). 이름 앞머리는 `env:` 다. 보는 것: vitest 가 그 디렉터리를 CIC-0002 명령으로 줍는다, `createReleaseTestWorld` 를 import 해 만들 수 있다, jsdom 환경에서 `renderWithConsent`·`installGtagProbe`·`resetAnalyticsForTest` 류 앞 증분 시험 도우미를 import 할 수 있다(TC-013 이 쓰는 것만).
- 명시적 제외 (non-goals): 구현 코드와 시험 진입점(`apps/web/**`, 엔지니어 소유. 결함이 보이면 고치지 않고 멈춘다). device_manual TC(014)는 코드로 쓰지 않는다. 앞 에픽 인수 시험(고치지 않는다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 시험 전부, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(스텁·시험 세계가 있어야 시험이 컴파일되고 머리 단언이 선다).
- 외부 자원·결정: 테스트 계획 1·2·4·5절(원문 사본 `context/TASK-0d.md` 와 TC 절).

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance/auto-deploy-s6` 에서 TC-auto-deploy-s6-001~012 가 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. import 오류·타입 오류·`TypeError` 로 실패하는 TC 가 0개다. TC-013 은 승인된 테스트 계획의 `baseline: green` 이라 통과다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 열둘이 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). 각 TC 의 머리 단언 가운데 TASK-0a 가 채운 값(라벨·`WATCH_*`·`ON_TIME_LIMIT_SECONDS`·`AGENTS_*` 상수)은 통과하고 본문 단언에서 실패한다. PR 본문에 TC 별 첫 실패 단언을 한 줄씩 적는다.
- [ ] V3: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 이 에픽 밖 시험의 새 실패가 0개다(`git stash` 없이 이 PR 전후 실패 목록을 PR 본문에 견준다).
- [ ] V4: `rg -o --no-filename "TC-auto-deploy-s6-[0-9]{3}" test/acceptance/auto-deploy-s6 | sort -u` 의 집합이 frontmatter `authors` 열과 같다. `git diff --stat epic/auto-deploy-s6 -- apps` 출력이 비어 있다.
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- 이 task 가 인수 테스트를 쓰는 까닭: lite 규칙은 TASK-0a(엔지니어)가 쓰게 하지만 이 저장소의 인수 시험 경로는 QA 소유다.
- 인수 경로는 `tsconfig` 밖이라 이 PR 과 구현 task 사이에 CIC-0001 은 영향을 받지 않는다. 그 사이 CIC-0002(비필수)가 red 인 것은 정상이다.
- 남은 위험: TC-013 이 쓰는 `checkoutFlowScreenElement` 진입점은 앞 증분 시험(`rg "checkoutFlowScreenElement" test/acceptance`)이 쓰던 꼴을 옮긴다. Source 에 없으면 `BLOCK_REASON=spec_gap` 으로 멈춘다.
