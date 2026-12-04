<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: epic-20261104
task-id: TASK-28
deps: [TASK-0m]
kind: scaffold
owner_function: qa
risk: low
authors: [TC-epic-20261104-039]
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-28.md
  - .planning/epics/epic-20261104/context/TASK-24.md
  - .planning/epics/epic-20261104/context/TASK-0d.md
related: []
supersedes: .planning/epics/epic-20261104/tasks/TASK-24.md
superseded-by: null
evidence: verify-epic-20261104-TASK-28-6ee0b2dbb310
---

# TASK-28: 홈 카드 파일의 raw_color·ai_tell_hex 판정 TC-039 를 baseline green 인수 테스트로 쓴다

## 1. 목적

- 연결되는 brief 능력 (Capability): TC-epic-20261104-039(AC-epic-20261104-036). 2026-11-14 S3 재실행(이번 실행)이 이 TC 에 `baseline: green` 을 달았다(테스트 계획 N절 9). 홈 카드가 TASK-3 에서 이미 테마 변수만 쓰게 돼 작성 직후 green 이 정상이다. 원문은 `context/TASK-28.md` 2·3절이고 `ui_lint` 두 규칙 사본은 `context/TASK-24.md` 3절이다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 홈 카드에 색 리터럴이 다시 들어오면 CIC-0002 가 잡는다.
- TASK-24 를 대신한다. TASK-24 의 V2 는 TC-039 가 green 이면 멈추라고 적은 옛 판이라 dropped 로 두었다(INDEX N절 「2026-11-15 재계획」).

## 2. 범위

- 영향 모듈·디렉토리 (추정): `integration_test/acceptance/epic-20261104/home-card-lint.test.ts`(node 환경, TC-039 만). 판정 함수 `uiLintColorViolations(path, text)` 와 견본 단언, `HOME_CARD_FILES` 상수(`apps/web/components/home/HomeCardLink.tsx`·`apps/web/components/home/HomeDashboard.tsx`)를 이 파일 안에 둔다. TASK-24 의 draft PR #529 에 같은 파일 초안이 있으면 그 글을 출발점으로 써도 된다(가지는 이 task 것으로 새로 만든다).
- 명시적 제외 (non-goals): 홈 카드 코드(엔지니어 소유), 다른 TC 시험 파일, `package.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 이 `**/acceptance/**` 를 돌리지 않는 것, 다른 epic-20261104 인수 시험 파일.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104/home-card-lint` 에서 TC-epic-20261104-039 가 통과한다(`baseline: green`). 견본 판정 넷(0건·`raw_color` 1건·`raw_color`+`ai_tell_hex`·`rgb(` 1건)이 테스트 계획대로 나온다. 판정 함수를 늘 0건을 내게 임시로 바꾸면 견본 단언이 실패하는 것을 확인해 PR 본문에 적는다(커밋하지 않는다).
- [ ] V2 [static]: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에서 `HOME_CARD_FILES` 두 파일의 `raw_color`·`ai_tell_hex` 줄 수가 0 이고 V1 의 파일별 판정 수와 같다. 출력 줄과 견준 결과를 PR 본문에 적는다. 갈리면 판정 함수를 `ui_lint` 에 맞춘다.
- [ ] V3 [static]: `rg -o "TC-epic-20261104-[0-9]{3}" integration_test/acceptance/epic-20261104/home-card-lint.test.ts` 로 모은 집합이 `TC-epic-20261104-039` 하나다. `corepack pnpm test --exclude '**/acceptance/**'` 가 종료 코드 0 이고, `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `integration_test/acceptance/epic-20261104/home-card-lint.test.ts` 와 이 task 의 구현 문서 밖의 경로를 내지 않는다.

## N. Notes

- 이 task 는 진입 웨이브가 아니다. TASK-21·24 와 같은 꼴(QA, scaffold)이다. TC-039 를 `tested-by` 로 가진 구현 task 는 없다(홈 카드는 TASK-3 이 이미 고쳤다).
- TASK-24 의 draft PR #529 를 닫는 일은 사람 몫이다(INDEX N절 사람 대기).
