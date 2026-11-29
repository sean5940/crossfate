<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-29
last-reviewed: 2026-11-29
status: todo
epic-key: ko-omikuji-2026-11
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-ko-omikuji-2026-11-001, TC-ko-omikuji-2026-11-002, TC-ko-omikuji-2026-11-003, TC-ko-omikuji-2026-11-004, TC-ko-omikuji-2026-11-005, TC-ko-omikuji-2026-11-006, TC-ko-omikuji-2026-11-008, TC-ko-omikuji-2026-11-009]
decided-by: [ADR-0055]
input-docs:
  - .planning/epics/ko-omikuji-2026-11/brief.md
  - .planning/epics/ko-omikuji-2026-11/context/TASK-0d.md
  - .planning/epics/ko-omikuji-2026-11/context/TASK-0a.md
  - .planning/epics/ko-omikuji-2026-11/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 기준 파일을 B 에서 뽑고 테스트 계획의 자동 TC 여덟과 시험 실행 환경 확인을 인수 테스트로 쓴다

## 1. 목적

인수 시험 경로(`integration_test/acceptance/`)는 QA 소유다. lite 는 TASK-0a 가 인수 테스트를 쓰게 하지만 엔지니어 PR 이 이 경로를 고치면 `foreign_owned` 라 이 QA task 가 쓴다(앞 에픽 result-expectation-gap-2 TASK-0d 선례). 테스트 계획이 integration 층(TC-008·009)을 배정해 시험 실행 환경 확인 시험도 이 task 가 둔다(`plan-qa-05`).

- 연결되는 brief 능력 (Capability): AC-ko-omikuji-2026-11-001~007 의 자동 TC(사본 `context/TASK-0d.md` 2·3절). 기준 파일과 `home-baseline.ts`(ADR-0055 2.4·6절, 사본 `context/TASK-0a.md` 3절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. TC-001·002·003·005·006·008 은 assertion 으로 red 다. `baseline: green` 인 TC-004·009 는 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 모두 `integration_test/acceptance/ko-omikuji-2026-11/` 아래다. TC 하나에 파일 하나이고 테스트 이름 앞머리에 TC-ID 를 둔다. 파일 이름과 작성 규칙은 `context/TASK-0d.md` 6절이다.
  - 시험 도움 `home-baseline.ts`(6절 시그니처 그대로)와 기준 파일 `home-baseline.json`(B 에서 한 번 뽑는다).
  - TC-001·002·003·004·005·006(jsdom), TC-008·009(node).
  - env 시험 `env.test.ts`(node)·`env.test.tsx`(jsdom), 이름 앞머리 `env:`.
- 명시적 제외 (non-goals): 앱·패키지 소스와 `apps/web/test-support/`(엔지니어 소유, TASK-0a·TASK-1). TC-007(device_manual, 배포 뒤 사람 서명). 앞 에픽 인수 시험 고치기(이 증분은 깨지는 앞 시험이 없다고 본다. TASK-0a 확인 7 이 QA 소유 시험을 적었으면 N절 갈래를 따른다). Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 시험 전부(`test/acceptance/`·`integration_test/acceptance/` 의 다른 디렉터리), CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(6절 스텁 심볼과 확인 기록 `impl/TASK-0a.md`).
- 외부 자원·결정: 테스트 계획 1~5절(사본 `context/TASK-0d.md`). TASK-0a 확인 2(두 진입점 여부)·6(브라우저 측정 도움)·7(깨질 QA 시험).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test integration_test/acceptance/ko-omikuji-2026-11` 에서 TC-ko-omikuji-2026-11-001·002·003·005·006·008 이 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. TC-004·009 는 통과한다(승인된 테스트 계획의 `baseline: green`). import 오류·타입 오류·`TypeError`·`ENOENT` 로 서는 TC 가 0개다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 가 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). 기준 파일 머리 단언(`sourceCommit` 40자 hex, ko 카드 3·en 카드 2, `CARD_PERSONAL` → `/birth`)은 통과한다. 머리 단언이 다른 task 몫 값(입구 요소, `omikuji_entry_click`, `REQUIRED_BUILD_ENV` 의 새 이름)을 견주지 않는다. PR 본문에 TC 별 첫 실패 단언을 한 줄씩 적는다.
- [ ] V3: 기준 파일이 B 에서 뽑혔고 지금 판과 같다. `home-baseline.json` 의 `sourceCommit` 이 `git merge-base epic/ko-omikuji-2026-11 origin/main` 의 40자 sha 와 같다. 이 task 브랜치에서 `dumpHomeBaseline('ko')`·`dumpHomeBaseline('en')` 결과가 기준 파일 `locales` 와 깊게 같다(TASK-0a 는 첫 화면 렌더를 바꾸지 않았다). 그 결과를 PR 본문에 적는다.
- [ ] V4: 앞 에픽 인수 시험을 깨지 않았다. `git diff --name-only epic/ko-omikuji-2026-11` 이 `integration_test/acceptance/ko-omikuji-2026-11/`·`.planning/epics/ko-omikuji-2026-11/impl/` 아래만 낸다. `corepack pnpm test integration_test/acceptance/epic-20261102 integration_test/acceptance/epic-20261104` 의 실패 이름이 이 task 를 시작할 때 epic root 에서 같은 명령으로 얻은 실패 이름 집합 안에 있다(두 목록을 `impl/TASK-0d.md` 에 적는다).
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 이 디렉터리의 red 인수 시험을 필수 체크에서 뺀다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`
- TC-001·002·003·005·006·008 가운데 이 task 시점에 green 인 것이 있으면 그 TC 의 단언을 다시 읽어 독립 상수로 견주는지 본다. 그래도 green 이면 그 TC 이름과 까닭을 「판정 요약」 에 적고 진행한다(테스트 계획 N절 baseline 까닭). 시험을 비틀어 red 로 만들지 않는다.
- TC-004·009 가 red 면 시험을 비틀지 않는다. TC-004 는 기준 파일 덤프와 렌더가 같은 판에서 같은지 먼저 다시 본다. TC-009 가 red 면 실패 이름을 「판정 요약」 에 적고 진행한다. 검증은 S3 승인본의 `baseline: green` 칸만 읽으므로 그 TC 는 검증에서 막힌다. 앞 증분 시험의 red 는 이 증분 범위 밖이다(PRD 3절).
- TASK-0a 확인 2 가 「다른 페이지」 면 TC-001 (가)를 두 진입점으로 한 번씩 돈다. 확인 6 이 도움을 적었으면 TC-003 에 폭 측정을 더한다(`context/TASK-0d.md` 6절). 둘 다 테스트 계획이 허락한 갈래다.
- TASK-0a 확인 7 이 입구를 더하면 깨질 QA 소유 시험을 적었으면 그 시험은 고치지 않는다. 목록을 「판정 요약」 에 적는다. 그 시험은 TASK-1 V2 에서 드러나고 하네스가 시험 수정 task 를 만든다.
- TC-009 는 자식 vitest 를 띄워 300초까지 걸린다. 제한 시간 330000ms 를 그 TC 에만 준다.
- 남은 위험: 기준 파일 B 덤프와 TC 여덟을 한 세션(3600초)에 못 끝낼 수 있다. 기준 파일·env 시험·baseline TC 부터 커밋하고 이어받게 PR 에 적는다.
