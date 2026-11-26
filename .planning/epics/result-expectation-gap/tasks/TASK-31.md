<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-25
last-reviewed: 2026-11-25
status: blocked
epic-key: result-expectation-gap
task-id: TASK-31
deps: [TASK-0m]
kind: scaffold
owner_function: qa
risk: low
tested-by: [TC-result-expectation-gap-008]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-31.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-22.md
  - .planning/epics/result-expectation-gap/tasks/TASK-29.md
supersedes: null
superseded-by: null
---

# TASK-31: 유료 안내 자리 골든 셋의 기준 커밋을 지금 merge-base 와 대조하고 다르면 그 커밋에서 다시 뽑아 본문이 그대로인지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): AC-result-expectation-gap-007(자리 안 표시가 바뀌기 전과 같다)의 골든과 2026-11-25 판 테스트 계획 TC-008(원문은 `context/TASK-31.md` 2절). 그 글이 「커밋된 골든의 sha 가 지금 기준 커밋과 다르면 이 에픽 task 가 지금 기준 커밋에서 다시 뽑는다」 고 했고 N절 24 가 그 확인을 TASK 에 맡겼다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. S5 가 TC-008 을 판정할 때 골든 머리 주석의 sha 가 epic root 가 마지막으로 받아들인 main 커밋이라는 근거가 구현 문서에 남는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `test/acceptance/result-expectation-gap/__golden__/paid-slot.unpurchased.ko.html`·`paid-slot.locked.ko.html`·`paid-slot.opened.ko.html`(QA 소유 경로). 기준 커밋이 다를 때만 바뀐다.
  - 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-31.md`.
- 하는 일:
  - `git merge-base origin/main origin/epic/result-expectation-gap` 의 sha 와 세 골든 머리 주석의 sha 를 적는다.
  - 같으면 골든을 바꾸지 않는다. 구현 문서에 두 값과 「같음」 을 적고 TC-008 실행 결과만 남긴다.
  - 다르면 그 기준 커밋에서 세 조각을 다시 뽑는다(절차는 `impl/TASK-22.md` 의 앞 절차). 같은 커밋에서 두 번 뽑아 두 결과가 글자 그대로 같은지 본다. 머리 주석 sha 줄을 뺀 본문이 커밋된 골든과 글자 그대로 같은지 본다.
- 명시적 제외 (non-goals): `paid-slot-golden.test.ts` 와 다른 시험 파일의 단언, `apps/web/**`(자리 안 마크업), epic-20261104 의 결제 화면 골든, `en` 골든 만들기, TC-006·007 시험 다시 쓰기(테스트 계획 N절 24: 새로 쓰라는 뜻이 아니다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TC-result-expectation-gap-006·007·008 의 지금 결과, epic-20261104 가 이 골든을 읽는 시험이 있으면 그 결과.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정:
  - `git merge-base` 가 허용 목록에 없어 거부되면 다시 뽑지 않고 거부 줄을 PR 본문에 적어 `BLOCK_REASON=needs_human` 으로 멈춘다(사람이 sha 를 준다).
  - 다시 뽑은 본문이 커밋된 골든 본문과 다르면 골든을 바꾸지 않는다. 다른 줄을 PR 본문에 적고 `needs_human` 으로 멈춘다. 자리 안이 main 과 epic root 사이에서 바뀐 것이라 S3 몫이다.
  - 두 번 뽑은 결과가 서로 다르거나 조각 안에 뽑은 시각으로 갈리는 글이 보이면 골든을 바꾸지 않고 그 줄을 적어 멈춘다(테스트 계획 N절 24: 시각 고정 방식을 정하고 계획을 고친다).
  - 착수 때 TC-008 이 base(epic root)에서 red 면 골든을 맞춰 green 을 만들지 않는다. 실패 메시지 첫 줄을 적어 멈춘다.
  - TASK-29·TASK-27 과 서로 기대지 않는다(파일이 다르다).

## 4. 검증 기준

- [ ] V1 [static]: 구현 문서 6절과 PR 본문 확인 기록에 `git merge-base origin/main origin/epic/result-expectation-gap` 의 출력 sha 와 세 골든 머리 주석의 sha, 두 값이 같은지를 적는다.
- [ ] V2 [golden]: `corepack pnpm test test/acceptance/result-expectation-gap/paid-slot-golden.test.ts` 에서 TC-result-expectation-gap-008 이 실행 1·skip 0 으로 통과한다. 골든을 다시 뽑았으면 뽑은 뒤의 결과다.
- [ ] V3 [golden]: 다시 뽑았을 때만 본다. 같은 기준 커밋에서 두 번 뽑은 세 조각이 글자 그대로 같다는 대조 출력과, 머리 주석 sha 줄을 뺀 본문이 뽑기 전 골든과 같다는 `git diff origin/epic/result-expectation-gap...HEAD -- test/acceptance/result-expectation-gap/__golden__` 출력(바뀐 줄이 파일마다 sha 줄 하나)을 PR 본문에 싣는다. 다시 뽑지 않았으면 「해당 없음(V1 같음)」 이라고 적는다.
- [ ] V4 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 2절의 골든 세 파일과 `.planning/epics/result-expectation-gap/impl/TASK-31.md` 밖의 경로를 담지 않는다.
- [ ] V5 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)의 통과·실패 시험 목록이 base(epic root)와 같다. 두 목록을 PR 본문에 싣는다.

## N. Notes

- `tested-by` 로 둔 까닭: TC-008 의 단언을 다시 쓰지 않는다. 골든의 출처만 맞추고 TC 가 green 인지 본다(TASK-22 와 같은 꼴).
- 골든 파일은 QA 소유라 엔지니어 task 로 두지 않았다. 이 에픽은 자리 안을 바꾸지 않아 엔지니어 PR 이 이 골든을 다시 뽑을 일이 없다.
- 남은 위험: 자리 안 문구가 날짜로 갈리는지는 한 날 두 번 뽑아서는 드러나지 않는다. 조각 안에 날짜·시행 시각에 기대는 글이 보이는지 눈으로 보고 구현 문서에 적는다. 기계 검사는 두지 않았다.
- stack_references: ~/.ai-config/references/test-conventions.md

### blocked 사유 (2026-11-27)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 사지 않음 골든 본문이 기준 커밋 렌더(안내 카드)와 달라 task 멈춤 조건으로 골든을 바꾸지 않음. 안내 카드 판으로 바꿀지와 시험의 `<form` 단언·CR 대기 갈래 처리를 사람이 정해야 함 · 세션 794d90ac-34f2-476c-a40b-e86f49b6f3a5 · 기록: ultra_run_one (2026-11-27)
