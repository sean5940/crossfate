<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-20
last-reviewed: 2026-11-20
status: done
epic-key: epic-20261119
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
input-docs:
  - .planning/epics/epic-20261119/brief.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261119-TASK-0a-06ebd504be48
---

# TASK-0a: 인터페이스 스텁

## 1. 목적

ADR-0047 6절 시그니처의 앱 코드 쪽 새 심볼을 스텁으로 먼저 세운다. 인수 테스트는 이 task 가 아니라 QA 소유 경로(`test/acceptance/`)를 쓸 수 있는 TASK-0p 가 쓴다. lite 경로는 TASK-0a 가 인수 테스트까지 맡지만 이 저장소는 `test/acceptance/` 가 qa 소유라 S4b 검증이 `foreign_owned` 로 막는다(S4a 게이트 `task_owns_check` 지적). 그래서 인수 테스트를 qa task 로 옮겼다.

- 연결되는 brief 능력: REQ-epic-20261119-001~006 의 시험이 import 할 새 심볼
- 끝나면: 새 심볼이 컴파일되고 기존 동작·기존 시험이 그대로 green 이다. TASK-0p 의 인수 테스트가 이 스텁을 import 해 컴파일된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 스텁: `apps/web/server/omikuji/grades.ts`(`OMIKUJI_WEIGHT_TOTAL`·`OMIKUJI_GRADE_PERCENT`·`gradeForRoll`·`validateGradeWeights` 를 더한다), `apps/web/components/omikuji/gauge.ts`(`SHAKE_TARGET_BASE`·`SHAKE_TARGET_FACTOR` 를 더한다), 새 파일 `apps/web/components/omikuji/draw-stage.ts`·`use-reduced-motion.ts`·`PullBucket.tsx`.
  - 실제 값으로 쓰는 것: `apps/web/components/omikuji/ux-key.ts`(`uxKeyE20261119`·`EPIC_20261119_KEYS` 32개·`MOVED_UX_KEYS`. `MOVED_UX_KEYS` 는 `MOVED_SCREEN_01`·`MOVED_SCREEN_02_03` 두 빈 배열을 펼쳐 만들고 기존 ADR-0046 의 둘은 그대로 둔다), `apps/web/components/omikuji/calm.ts`(`CALM_PRIMARY`·`CALM_OUTLINE`·`CALM_TOGGLE` 클래스 묶음 상수. 색 리터럴·`rounded-full`·px 고정 폭 없음).
- 명시적 제외 (non-goals): 확률표 값·문턱·`drawOutcome`·패널·화면 겉모습·Key 를 요소에 다는 일(구현 task 몫). 인수 테스트와 `apps/web/test-support/` 도우미(`rollFor`·`randomForRoll`·`stubMatchMedia`, TASK-0p 몫). 필수 게이트 시험 일곱. 실기기 TC(003·018·019). `test/` 아래 어떤 파일도 쓰지 않는다.
- 건드리면 회귀 나는 것: 스텁이 기존 가중치·`SHAKE_TARGET` 값·`drawOutcome` 동작을 바꾸면 앞 증분 필수 게이트 시험이 red 가 된다. 새 심볼만 더하고 기존 값은 그대로 둔다.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: `context/TASK-0a.md` 1절(ADR 6절 사본과 스텁 규칙). 머지본 값 확인 항목은 ADR-0047 N절 「첫 task 확인 항목」 이고 이 task 가 앱 코드 쪽 항목(1·3·4·5·6·7)을 확인해 이 task N절에 적는다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm typecheck` 가 오류 0건이다. 새 심볼(`gradeForRoll`·`validateGradeWeights`·`SHAKE_TARGET_BASE`·`drawStageReducer`·`PullBucket`·`uxKeyE20261119`·`CALM_PRIMARY` 등)이 6절 시그니처대로 import 된다(gate 층: static).
- [ ] V2: 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 green 이다. 기존 시험이 모두 그대로 선다(게이트 층: unit).
- [ ] V3: `git diff epic/epic-20261119 -- apps/web/server/omikuji/grades.ts apps/web/components/omikuji/gauge.ts` 에서 기존 `OMIKUJI_GRADE_WEIGHTS`·`SHAKE_TARGET` 의 값 줄이 바뀌지 않았다(새 심볼 추가뿐).
- [ ] V4: `git diff --name-only epic/epic-20261119` 의 경로가 모두 `apps/web/` 아래다(`test/` 아래와 `apps/web/test-support/` 변경 없음).
- [ ] V5: `grep -c "EPIC_20261119_KEYS" apps/web/components/omikuji/ux-key.ts` 가 1 이상이고 같은 파일의 레지스트리 값이 `ux.epic_20261119.` 로 시작하는 서른둘이다(`grep -c "ux\.epic_20261119\." apps/web/components/omikuji/ux-key.ts` 로 센 줄이 32 이상).

## N. Notes

- stack_references: `~/.ai-config/references/ui-quality.md`, `~/.ai-config/stacks/nextjs/ui-guidelines.md`
- 남은 위험: 스텁이 기존 시험이 쓰는 이름과 겹치면 import 가 흔들릴 수 있다. 새 이름만 더한다.
