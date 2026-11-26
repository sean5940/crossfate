<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-25
last-reviewed: 2026-11-25
status: todo
epic-key: epic-20261122
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: TC-epic-20261122-001, TC-epic-20261122-002, TC-epic-20261122-003, TC-epic-20261122-004, TC-epic-20261122-005, TC-epic-20261122-006, TC-epic-20261122-007, TC-epic-20261122-008, TC-epic-20261122-009, TC-epic-20261122-010, TC-epic-20261122-011, TC-epic-20261122-012
input-docs:
  - .planning/epics/epic-20261122/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 인수 테스트와 되돌리기 전 골든 (QA)

## 1. 목적

테스트 계획의 자동 TC 열둘을 인수 테스트로 쓰고, 되돌리기 전 커밋에서 골든 `pre-revert.json` 을 뽑고, 평면 그림을 글자로 기대하는 앞 에픽 인수 시험을 예전 일러스트 기준으로 먼저 맞춘다. `test/acceptance/`·`integration_test/acceptance/` 는 QA 소유 경로라 이 QA task 가 맡는다. 테스트 계획이 integration 층을 TC 일곱(001~004·007~009)에 배정해 시험 실행 환경도 이 task 가 정한다(공유 설정 파일 없이 파일 머리 주석으로). TASK-0b 는 만들지 않는다(lite). 자동 TC 가 스물을 넘지 않아 TASK-0p 로 나누지 않는다.

- 연결되는 brief 능력 (Capability): REQ-epic-20261122-001~007 의 시험 근거(AC-epic-20261122-001~008)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 인수 테스트가 TASK-0a 의 스텁과 진입점 대상으로 컴파일되고 assertion 으로 실패한다(승인된 테스트 계획이 `baseline: green` 을 단 다섯은 green). 구현 task 가 그 TC 를 green 으로 만든다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 인수 시험: `test/acceptance/epic-20261122/` 아래(TC 열둘. 파일은 TC 별로 나눠도 된다). TC 원문과 공통 규칙은 `context/TASK-0d.md` 1~3절이다.
  - 골든: `test/acceptance/epic-20261122/__golden__/pre-revert.json` 하나. 뽑는 코드는 같은 디렉터리의 `support/` 에 둔다.
  - 앞 에픽 인수 시험 맞춤(`context/TASK-0d.md` 4·6절이 적은 것만): `integration_test/acceptance/epic-20261104/task3-pastel.test.ts`(TC-epic-20261104-036 의 평면 그림 색·해시·매니페스트 단언과 옛 모듈 import 를 걷고 `PASTEL_TOKENS` 대 전역 CSS 견줌은 남긴다. TC-epic-20261104-037 의 옛 경로 함수 import 단언을 「둘 다 `typeArtDataUri` 를 쓴다」 로 바꾼다), `integration_test/acceptance/epic-20261116/support/regression-after.ts`(주석의 그림 주소 글을 고치고 `fetch` 대역의 응답 `content-type` 을 확장자에서 정한다).
- 명시적 제외 (non-goals): 앱 코드와 `apps/web/test-support/`(TASK-0a 몫. 진입점이 모자라면 고치지 않고 PR 발견 목록에 적는다), 그림 파일, 반입 스크립트, 필수 게이트 시험 다섯(구현 task 가 쓴다), 그림 주소가 든 앞 에픽 골든 HTML 다시 뽑기(TASK-2 가 화면을 고친 뒤 TASK-3 이 한다), 위에 적지 않은 앞 에픽 시험의 기대값.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `task3-pastel.test.ts` 의 1200×630·색 리터럴 0·`PASTEL_TOKENS` import 단언과 리터럴 검사 견본. `regression-after.ts` 의 대역이 `/types/` 밖 요청을 원래 `fetch` 로 보내는 동작. 앞 에픽 시험이 다른 이유로 red 이면 고치지 않고 발견 목록에 적는다.

## 3. 의존성

- 선행 task: TASK-0a(스텁과 시험 진입점이 있어야 인수 테스트가 컴파일된다)
- 외부 자원·결정: `context/TASK-0d.md`(테스트 계획 사본), `context/TASK-0a.md` 1·7절(6절 시그니처, 엔지니어 확인 요청과 답). git 기록에서 `e7968547^` 와 epic root 가 갈라진 main 커밋에 닿아야 한다. 새 외부 도구·계정이 없다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm typecheck` 가 오류 0건이다. 인수 테스트가 스텁 대상으로 컴파일된다(게이트 층: static).
- [ ] V2: 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 green 이다. 인수 테스트를 뺀 CI 필수 체크(CIC-0001 2번)와 같은 명령이다(게이트 층: unit).
- [ ] V3: `corepack pnpm test test/acceptance/epic-20261122` 를 돌리면 TC-001·002·003·004·005·008·009 가 assertion 으로 실패한다(red-first. 컴파일 오류·import 오류·git 오류가 아니다). TC-006·007·010·011·012 는 승인된 테스트 계획(`context/TASK-0d.md` 머리 해시 15f95e98 판)이 `baseline: green` 을 단 TC 라 green 이다(게이트 층: integration·widget·golden). 그 다섯 밖에서 green 이 나오면 task 글로 풀지 않고 `BLOCK_REASON=needs_human` 으로 멈춘다.
- [ ] V4: TC 열둘의 `it` 이름이 모두 `TC-epic-20261122-<NNN>` 로 시작하고 `authors` 줄의 TC 와 일대일이다. 파일 머리 환경 주석은 integration·golden TC(001~004·006~009)가 `node`, widget TC(005·010~012)가 `jsdom` 이다.
- [ ] V5: 골든 `pre-revert.json` 의 `source_commit` 이 40자 16진이고 epic root 가 갈라진 main 커밋과 같다. `art_version` 이 `apps/web/test-support/type-art.ts` 의 `SVG_ERA_ART_VERSION` 과 같다. `boxes` 는 `result` 1개·`typePage` 1개·`match` 2개이고 값이 모두 양의 정수 글이다. 뽑는 코드를 그 커밋에서 두 번 돌린 출력이 글자 그대로 같다(재현성). 뽑은 명령을 `extracted_by` 와 PR 본문에 적는다.
- [ ] V6: `grep -rnE "/types/[^ \"'<>)]*\.svg" test/acceptance/epic-20261122 integration_test/acceptance/epic-20261104/task3-pastel.test.ts integration_test/acceptance/epic-20261116/support/regression-after.ts` 가 0건이다(이 task 가 쓰거나 고친 파일에 평면 그림 주소 글이 없다. TC-009 의 훑기에 스스로 걸리지 않는다).
- [ ] V7: `grep -c "type-emblems" integration_test/acceptance/epic-20261104/task3-pastel.test.ts` 가 0 이다(옛 모듈 import 가 남지 않아 TASK-1 이 그 모듈을 걷어도 이 파일이 컴파일된다).
- [ ] V8: `git diff --name-only epic/epic-20261122` 의 경로가 `test/acceptance/epic-20261122/`, `integration_test/acceptance/epic-20261104/task3-pastel.test.ts`, `integration_test/acceptance/epic-20261116/support/regression-after.ts`, `.planning/epics/epic-20261122/impl/` 아래에만 있다(앱 코드 변경 없음).

## N. Notes

- stack_references: `~/.ai-config/references/ui-quality.md`
- 골든 뽑기: 테스트 계획은 「HEAD 가 그 커밋일 때만 쓴다」 고 정했다(`context/TASK-0d.md` 1절 「골든 파일」). 워커 브랜치의 HEAD 는 그 커밋이 아니다. 그래서 뽑는 코드는 `git rev-parse HEAD` 가 `source_commit` 과 같을 때만 파일을 쓰고, 그 커밋의 checkout(`git worktree add` 로 만든 임시 worktree)에 뽑는 코드만 옮겨 돌린다. 그 checkout 을 만들 수 없으면 값을 손으로 적지 않고 `BLOCK_REASON=needs_human` 으로 멈춘다. `context/TASK-0d.md` 6절의 예상 값(88·180·56, `bd99a8e23e`)은 대조용이다.
- 골든은 값 비교다. `boxes` 의 한 칸이 계획과 다른 값으로 박제되면 TC-006 의 머리 단언(개수와 양의 정수)과 TC-003 (4)(`art_version` 대 `SVG_ERA_ART_VERSION`)가 잡는다. 에픽 중간에 epic root 가 main 을 다시 받아 그림 자리나 `ART_VERSION` 이 바뀌면 같은 절차로 다시 뽑는다.
- TC-004 (1): `fetchOgImageForTest` 는 바이트를 돌려주지 않고 `{ status, contentType, width, height }` 를 낸다(너비·높이는 IHDR 에서 읽고 PNG 서명이 아니면 0 이다). 이 값으로 단언한다.
- TC-009 는 이 task 시점에 (가) 훑기에서 앞 에픽 골든 HTML 의 그림 주소로 red 다. 자식 실행은 길다(파일 안 시간 제한 20분). 워커가 batch 마다 전체를 돌리지 않게 V3 는 이 디렉터리만 돈다.
- 공통 머리(`beforeAll`·`beforeEach`)에서 새 Key 나 새 진입점의 값을 단언하지 않는다. TC 마다 자기 전제를 그 TC 안에서 본다(plan-qa-07).
- 남은 위험: 이 task 가 `task3-pastel.test.ts` 의 TC-037 을 「`typeArtDataUri` 를 쓴다」 로 바꾸면 TASK-1 이 머지될 때까지 그 TC 가 red 다. 인수 job(CIC-0002)은 필수 체크가 아니라 병합을 막지 않는다.
