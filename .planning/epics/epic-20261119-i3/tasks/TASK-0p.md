<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-27
last-reviewed: 2026-11-27
status: done
epic-key: epic-20261119-i3
task-id: TASK-0p
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: TC-epic-20261119-i3-001, TC-epic-20261119-i3-002, TC-epic-20261119-i3-003, TC-epic-20261119-i3-004, TC-epic-20261119-i3-005, TC-epic-20261119-i3-006, TC-epic-20261119-i3-007, TC-epic-20261119-i3-008
input-docs:
  - .planning/epics/epic-20261119-i3/brief.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261119-i3-TASK-0p-0e560dabdacc
---

# TASK-0p: 인수 테스트 (QA)

## 1. 목적

테스트 계획의 자동 TC 여덟(001~008)을 `test/acceptance/epic-20261119-i3/` 에 인수 테스트로 쓴다. `test/acceptance/` 는 QA 소유라 엔지니어 task 가 쓰지 못해 lite 의 「TASK-0a 가 인수 테스트도 쓴다」 를 이 QA task 로 갈랐다(앞 증분 epic-20261119-i2 와 같은 갈래). TASK-0b 는 만들지 않는다. 앞 증분 시험을 고치는 일은 이 task 가 하지 않는다(ADR-0052 2.1: 같은 커밋이면 TC-001·002 가 쓰자마자 green 이 된다. TASK-1 몫).

- 연결되는 brief 능력: REQ-epic-20261119-i3-001~005 의 시험 근거(AC-001~008)
- 끝나면: 인수 테스트가 TASK-0a 스텁 대상으로 컴파일되고 assertion 으로 실패한다. 승인된 테스트 계획이 `baseline: green` 을 단 TC-001·004·005 는 green 이어도 된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `test/acceptance/epic-20261119-i3/` 아래(TC 여덟, 파일은 TC 별로 나눈다). 앞 증분 시험의 도우미(예: `test/acceptance/epic-20261119-i2/support/vibrate.ts` 의 `stubVibrate`)는 import 로 재사용하고 그 파일은 고치지 않는다. 이 에픽에만 필요한 도우미는 `test/acceptance/epic-20261119-i3/support/` 에 둔다.
- 명시적 제외 (non-goals): 앱 코드와 `apps/web/test-support/`(TASK-0a·2 몫), 앞 증분 여덟 디렉터리의 시험 고치기(TASK-1 몫), 필수 게이트 시험(엔지니어 몫).
- 건드리면 회귀 나는 것: 앞 증분 시험 파일과 그 도우미. 읽기만 한다.

## 3. 의존성

- 선행 task: TASK-0a(스텁과 시험 진입점이 있어야 인수 테스트가 컴파일된다)
- 외부 자원·결정: `context/TASK-0p.md`(TC 여덟 원문과 공통 규칙·실행 환경, 테스트 계획 git_blob 65631294). TASK-0a PR 본문의 확인 항목 값. 새 외부 도구·계정이 없다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm typecheck` 가 오류 0건이다. 인수 테스트가 스텁 대상으로 컴파일된다(게이트 층: static).
- [ ] V2: 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 green 이다. 기존 시험이 그대로 선다(게이트 층: unit).
- [ ] V3: `corepack pnpm test test/acceptance/epic-20261119-i3` 를 돌리면 TC-002·003·006·007·008 이 assertion 으로 실패한다(red-first, 컴파일·`import` 오류가 아니다). 승인된 테스트 계획이 `baseline: green` 을 단 TC-001·004·005 는 green 이어도 된다(게이트 층: integration·widget).
- [ ] V4: TC 여덟의 `it` 이름이 모두 `TC-epic-20261119-i3-<NNN>` 로 시작하고 `authors` 줄의 TC 와 일대일이다. 파일 머리 환경 주석은 integration TC(001·002·005)가 `// @vitest-environment node`, widget TC(003·004·006·007·008)가 `// @vitest-environment jsdom` 이다.
- [ ] V5: TC-001·002 파일이 `test/acceptance/epic-20261119-i3` 를 `runAcceptanceDirs` 인자로 넘기지 않고 시험 제한 시간 330000ms, `timeoutMs: 300000` 을 쓴다.
- [ ] V6: `git diff --name-only epic/epic-20261119-i3` 의 경로가 모두 `test/acceptance/epic-20261119-i3/` 아래다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`
- 남은 위험: TC-007 은 ADR-0052 2.4 가 「머지본이 이미 그 꼴이면 건드리지 않는다」 고 적어 쓰는 시점에 green 일 수 있다. `baseline: green` 표지가 없는 TC 가 green 으로 나오면 task 글로 풀지 않고 `needs_human` 으로 멈춘다(검증은 S3 승인본의 칸만 읽는다).
- TC-001·002 는 자식 프로세스로 앞 증분 여덟 디렉터리를 돌려 몇 분 걸린다. TC-002 는 기준 커밋에서 `TC-epic-20261119-001` 이 fail 이라 red 다(테스트 계획 N절).
- 테스트 계획 N절 「엔지니어 확인 요청」 다섯(이름 앞머리, Key 값, `stubAudio`·`stubVibrate` 모양, 바닥 요소, 409 본문)은 TASK-0a PR 본문의 값을 쓴다. 값이 테스트 계획과 다르면 시험 쪽이 머지본을 따르되 TC 의 관측 결과는 바꾸지 않는다.
