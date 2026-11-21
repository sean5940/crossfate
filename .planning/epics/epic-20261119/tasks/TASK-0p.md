<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-20
last-reviewed: 2026-11-20
status: todo
epic-key: epic-20261119
task-id: TASK-0p
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: TC-epic-20261119-001, TC-epic-20261119-002, TC-epic-20261119-004, TC-epic-20261119-005, TC-epic-20261119-006, TC-epic-20261119-007, TC-epic-20261119-008, TC-epic-20261119-009, TC-epic-20261119-010, TC-epic-20261119-011, TC-epic-20261119-012, TC-epic-20261119-013, TC-epic-20261119-014, TC-epic-20261119-015, TC-epic-20261119-016, TC-epic-20261119-017
input-docs:
  - .planning/epics/epic-20261119/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0p: 인수 테스트 (QA)

## 1. 목적

테스트 계획의 자동 TC 열여섯(001·002·004~017)을 인수 테스트로 쓴다. `test/acceptance/` 는 qa 소유 경로라 엔지니어 task(TASK-0a)가 쓰지 못한다. 그래서 lite 경로의 「TASK-0a 가 인수 테스트를 함께 쓴다」 를 이 QA task 로 갈랐다. TASK-0b 는 만들지 않는다(lite).

- 연결되는 brief 능력: REQ-epic-20261119-001~006 의 시험 근거(AC-001·003~008)
- 끝나면: 인수 테스트가 TASK-0a 의 스텁 대상으로 컴파일되고 assertion 으로 실패한다(TC-006·TC-013 처럼 승인된 테스트 계획이 `baseline: green` 을 단 것은 green). 구현 task 가 그 TC 를 green 으로 만든다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 인수 시험: `test/acceptance/epic-20261119/` 아래(TC 열여섯, 파일은 TC 별로 나눠도 된다). 앞 증분 시험(`test/acceptance/omikuji-draw-i*/`)의 도우미를 읽기만 하고 재사용한다(import. 그 파일은 고치지 않는다).
  - 시험 도우미: `apps/web/test-support/omikuji.ts` 에 `rollFor`·`randomForRoll`·`stubMatchMedia` 를 더한다(머지본에 같은 일을 하는 것이 있으면 그것을 쓰고 새로 만들지 않는다. 기존 도우미는 바꾸지 않는다). 이 경로가 qa 소유가 아니면 `ITER`/PR 발견 목록에 적고 시험 파일 안에 도우미를 두어 풀며 `apps/web/` 앞 코드는 건드리지 않는다.
- 명시적 제외 (non-goals): 앱 코드(스텁 포함, TASK-0a 몫), 확률표 값·문턱·`drawOutcome`·패널·겉모습·Key 를 요소에 다는 일(구현 task 몫). 필수 게이트 시험 일곱(구현 task 가 쓴다). 실기기 TC(003·018·019).
- 건드리면 회귀 나는 것: 기존 시험 도우미의 시그니처. 새 도우미만 더한다.

## 3. 의존성

- 선행 task: TASK-0a(스텁이 있어야 인수 테스트가 컴파일된다)
- 외부 자원·결정: `context/TASK-0p.md`(TC 원문은 `context/TASK-0a.md` 2~4절을 가리킨다). 새 외부 도구·계정이 없다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm typecheck` 가 오류 0건이다. 인수 테스트가 스텁 대상으로 컴파일된다(gate 층: static).
- [ ] V2: 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 green 이다. 기존 시험이 모두 그대로 선다(게이트 층: unit).
- [ ] V3: `corepack pnpm test test/acceptance/epic-20261119` 를 돌리면 TC-001·002·004·005·007~012·014~017 이 assertion 으로 실패한다(red-first, 컴파일 오류·`import` 오류가 아니다). TC-006·TC-013 은 승인된 테스트 계획(`context/TASK-0a.md` 머리 해시 1acadae0 판)이 `baseline: green` 을 단 TC 라 green 이다(게이트 층: integration·widget). TC-013 은 앞 증분 `page_view` 동작(경로 `/omikuji`, 쿼리 제거, 동의 전 미전송)을 있는 그대로 단언하고 단언을 새 동작으로 바꾸지 않는다.
- [ ] V4: TC 열여섯의 `it` 이름이 모두 `TC-epic-20261119-<NNN>` 로 시작하고 `authors` 줄의 TC 와 일대일이다. 파일 머리 환경 주석은 integration TC(001·004·007·008)가 `node`, widget TC 가 `jsdom` 이다.
- [ ] V5: `grep -rn "ux.omikuji_draw_i" test/acceptance/epic-20261119` 가 0건이다(이 에픽 시험은 옛 Key 를 글자째 쓰지 않는다).
- [ ] V6: `git diff --name-only epic/epic-20261119` 의 경로가 `test/acceptance/epic-20261119/` 와 `apps/web/test-support/` 아래에만 있다(앱 코드 변경 없음).

## N. Notes

- stack_references: `~/.ai-config/references/ui-quality.md`
- 남은 위험: TC-015·017 도 앞 증분 동작을 보는 성격이지만 새 Key(`e.02.main_path`·`e.02.today_task`)를 레지스트리 글자째 찾아 쓰는 시점에 red 다. 그래도 green 이 나오는 TC 가 `baseline: green`(TC-006·013)밖에 있으면 task 글로 풀지 않고 `needs_human` 으로 멈춘다. 그 TC 를 고치는 일은 S3 테스트 계획 수정이다(검증기는 S3 승인본의 칸만 읽는다).
- 2026-11-20 재계획: 앞 실행이 TC-013 의 red-first 로 멈췄다(아래 blocked 사유). 테스트 계획 재생산 판이 TC-013 에 `baseline: green` 을 달아(Q-epic-20261119-03 선조치 답 (a)) 재개 조건이 풀렸다. 그래서 status 를 todo 로 되돌리고 V3 를 바꿨다. 사람 답이 (b)(단언을 새 동작에 걸어 red 로)로 오면 TC-013 의 `baseline` 칸을 빼는 S3 수정과 함께 이 V3 에서 TC-013 을 red 목록으로 옮긴다.

### blocked 사유 (2026-11-20)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: TC-013 이 `baseline: green` 이거나 단언이 바뀌면 TC-013 의 red-first 조건이 풀려 이 task 를 다시 돌릴 수 있다. · 세션 f8b30afa-6f2d-459a-b934-0d41cb582a76 · 기록: ultra_run_one (2026-11-20)
