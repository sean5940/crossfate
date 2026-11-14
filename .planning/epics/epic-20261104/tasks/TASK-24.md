<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-14
last-reviewed: 2026-11-14
status: dropped
epic-key: epic-20261104
task-id: TASK-24
deps: [TASK-0m]
kind: scaffold
owner_function: qa
risk: low
authors: [TC-epic-20261104-039]
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-24.md
  - .planning/epics/epic-20261104/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-24: 홈 카드 파일의 raw_color·ai_tell_hex 판정 TC-039 를 인수 테스트로 쓴다

## 1. 목적

- 연결되는 brief 능력 (Capability): 2026-11-14 S3 재실행이 oracle 을 device_manual 에서 integration 으로 바꾼 TC-epic-20261104-039(AC-epic-20261104-036, 원문 사본 `context/TASK-24.md` 2절). `ui_lint` 는 CI checkout 에 없어 같은 두 규칙을 테스트 안 판정 함수로 홈 카드 파일 글에 건다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 홈 카드에 색 리터럴이 다시 들어오면 CIC-0002 가 잡는다. S5 사람 서명에서 이 TC 가 빠진다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `integration_test/acceptance/epic-20261104/home-card-lint.test.ts`(node 환경, TC-039 만). 판정 함수 `uiLintColorViolations(path, text)` 와 견본 단언, `HOME_CARD_FILES` 상수(`apps/web/components/home/HomeCardLink.tsx`·`apps/web/components/home/HomeDashboard.tsx`, TASK-0a 대응표 22행)를 이 파일 안에 둔다. 판정 규칙의 정본은 `context/TASK-24.md` 3절의 `ui_lint` 두 규칙 사본이다.
- 명시적 제외 (non-goals): 홈 카드 코드(엔지니어 소유), 다른 TC 시험 파일, `package.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 이 `**/acceptance/**` 를 돌리지 않는 것, 다른 epic-20261104 인수 시험 파일.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 테스트 계획에 TC-039 의 `baseline: green` 이 없다. 홈 카드는 TASK-3 이 이미 테마 변수만 쓰게 두어 지금 위반 0 이다(`impl/TASK-3.md` 판정 요약). 테스트 계획 N절 15 는 그때 이 사실을 올려 계획을 고친다고 적었다(INDEX N절 상류 확인 요청 7).

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104/home-card-lint` 를 돌린 결과가 PR 본문에 있다. 견본 판정 넷(0건·`raw_color` 1건·`raw_color`+`ai_tell_hex`·`rgb(` 1건)이 테스트 계획대로 나온다. 견본 단언이 판정 함수를 거짓 통과로 두지 않는지 보려고 판정 함수를 늘 0건을 내게 임시로 바꾸면 견본 단언이 실패하는 것을 확인하고 PR 본문에 적는다(커밋하지 않는다).
- [ ] V2 [integration]: 홈 카드 파일 전체 판정이 epic root 에서 위반 0 으로 통과하면, 테스트 계획에 `baseline: green` 이 없으므로 task 글로 풀지 않고 그 사실(파일·위반 수, `ui_lint` 실제 출력)을 PR 본문에 적은 뒤 `BLOCK_REASON=needs_human` 으로 끝낸다. 위반이 있어 assertion 으로 실패하면 그 줄 목록을 PR 본문에 적는다.
- [ ] V3 [static]: `rg -o "TC-epic-20261104-[0-9]{3}" integration_test/acceptance/epic-20261104/home-card-lint.test.ts` 로 모은 집합이 `TC-epic-20261104-039` 하나다. `corepack pnpm test --exclude '**/acceptance/**'` 가 종료 코드 0 이고, `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `integration_test/acceptance/epic-20261104/home-card-lint.test.ts` 와 이 task 의 구현 문서 밖의 경로를 내지 않는다.

## N. Notes

- 이 task 를 TASK-21 과 나눈 까닭: TC-039 는 작성 직후 green 일 것이 거의 확실해 red-first 검증에서 멈출 수 있다. 같은 task 에 두면 TC-049·034 작성까지 함께 멈춘다.
- 판정 함수가 실제 `ui_lint` 와 갈리면 판정 함수를 `ui_lint` 에 맞춘다(테스트 계획 TC-039).

### blocked 사유 (2026-11-14)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: TC-039 가 epic root 에서 이미 green(홈 카드 위반 0, 실제 ui_lint 출력 []) 인데 테스트 계획에 baseline: green 이 없어 PO 판단 필요(task V2), draft PR https://github.com/sean5940/crossfate/pull/529 · 세션 38dc513f-636c-47a0-a0c0-e8c48a6fdcb9 · 기록: ultra_run_one (2026-11-14)
