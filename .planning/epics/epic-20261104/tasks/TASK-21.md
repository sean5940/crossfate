<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-14
last-reviewed: 2026-11-14
status: done
epic-key: epic-20261104
task-id: TASK-21
deps: [TASK-0m]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-epic-20261104-034, TC-epic-20261104-049]
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-21.md
  - .planning/epics/epic-20261104/context/TASK-0d.md
  - .planning/epics/epic-20261104/context/TASK-0b.md
related:
  - .planning/epics/epic-20261104/tasks/TASK-22.md
  - .planning/epics/epic-20261104/tasks/TASK-23.md
supersedes: null
superseded-by: null
evidence: verify-epic-20261104-TASK-21-4ad88b2f6899
---

# TASK-21: 결제 미리보기 카드 투명도 가드 TC-049 와 앞 에픽 시험 묶음 자식 실행 TC-034 를 인수 테스트로 쓰고 골든 prior-acceptance-inventory.json 을 뽑는다

## 1. 목적

- 연결되는 brief 능력 (Capability): 2026-11-14 S3 재실행이 테스트 계획에 더하거나 바꾼 TC 둘. 새 TC-epic-20261104-049(NFR-epic-20261104-01, 결제 미리보기 카드 글에 투명도·가림 클래스가 없다)와 oracle 을 device_manual 에서 integration·`baseline: green` 으로 바꾼 TC-epic-20261104-034(AC-epic-20261104-032, 앞 에픽 인수 시험 묶음·smoke·결과 문장 골든 시험이 실패 0). 원문은 `context/TASK-21.md` 2~4절이다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-22(미리보기 카드 글)와 TASK-23(결과 공유 보조 버튼 글자)이 자기 `tested-by` 파일만 green 으로 만들면 끝난다는 것을 시험이 판정한다. 앞 에픽 시험이 지금처럼 통과하는지를 S5 사람 서명 대신 CIC-0002 리포트가 본다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `integration_test/acceptance/epic-20261104/task22-preview-opacity.test.ts`(node 환경, TC-049 만). 판정 함수(class 토큰·`style` 위반 판정)와 견본 단언을 이 파일 안에 둔다.
  - `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts`(node 환경, TC-034 만). 1절 「시험 자식 실행」 도움 함수를 이 파일에 두거나 `integration_test/acceptance/epic-20261104/support/` 에 새 파일로 둔다(TC-017 이 이미 쓰는 도움이 있으면 그것을 import 한다).
  - 골든 `test/acceptance/epic-20261104/__golden__/prior-acceptance-inventory.json`. 칸과 뽑는 커밋 규칙은 `context/TASK-21.md` 3절이다. 출처 커밋 찾기는 `context/TASK-0b.md` 의 골든 출처 커밋 규칙과 같다(epic root 가 갈라진 main 커밋).
- 명시적 제외 (non-goals): 구현 코드(`apps/**`·`packages/**`·`scripts/**`), 다른 TC 의 시험 파일, 앞 에픽 인수 시험 본문, TC-039(TASK-24 몫), `package.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 이 `**/acceptance/**` 를 돌리지 않는 것, 앞 에픽 인수 시험이 epic root 에서 green 인 것, 다른 epic-20261104 인수 시험 파일.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브와 지원 모듈 `checkoutPageElement`·픽스처가 epic root 에 있다)
- 외부 자원·결정: 테스트 계획 N절 3 의 앞 에픽 AC CR 넷(INDEX N절 상류 확인 요청 5). CR 이 필요한 단언을 앞서 하네스 시험 수정 task 가 이미 고쳤다면 TC-034 는 지금 green 이고, 그 단언이 아직 red 면 TC-034 도 red 다. 어느 쪽이든 이 task 는 시험을 고치지 않고 결과를 PR 본문에 적는다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104/task22-preview-opacity` 에서 TC-epic-20261104-049 가 assertion 으로 실패하고(epic root 의 `LuckChapterCard`·`MatchAxisCard` 미리보기 글에 `/80`·`/85`·`/70` 색 투명도 클래스가 있다) 견본 판정 단언은 통과한다. 실패 메시지에 위반 요소 경로와 토큰이 실린다. 작성 시점에 TC-049 가 통과하면(다른 PR 이 미리보기 글을 이미 고쳐 머지했으면) 테스트 계획에 `baseline: green` 이 없으므로 task 글로 풀지 않고 그 사실과 커밋을 PR 본문에 적은 뒤 `BLOCK_REASON=needs_human` 으로 끝낸다.
- [ ] V2 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104/prior-acceptance` 를 돌린 결과(자식 리포트의 `numTotalTests`·`numFailedTests`, 골든 대비 빠진 TC ID·skip 증가 목록)가 PR 본문에 있다. TC-034 는 `baseline: green` 이라 통과가 기대값이다. 실패하면 실패 파일·시험 이름을 PR 본문에 적고 고치지 않는다.
- [ ] V3 [static]: `rg -o "TC-epic-20261104-0(34|49)" integration_test/acceptance/epic-20261104/task22-preview-opacity.test.ts integration_test/acceptance/epic-20261104/prior-acceptance.test.ts` 로 모은 집합이 이 task 의 `authors` 둘과 같다. 골든에 `source_commit`·`extracted_by` 가 있고 `source_commit` 이 `git log origin/main --format=%H` 출력에 있다. 골든 `paths` 에 `epic-20261104` 가 든 경로가 없다.
- [ ] V4 [static]: `corepack pnpm test --exclude '**/acceptance/**'`(CIC-0001 테스트 명령)이 종료 코드 0 이고, `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `integration_test/acceptance/epic-20261104/**`·`test/acceptance/epic-20261104/__golden__/**` 와 이 task 의 구현 문서 밖의 경로를 내지 않는다.

## N. Notes

- 이 task 는 진입 웨이브가 아니다. 진입 웨이브 번호(0a·0b·0c·0d·0p·0q)는 모두 쓰였거나(0c 는 CI 골격 몫) 끝났고, 테스트 계획이 S4b 도중에 TC 를 더했다. 그래서 하네스 시험 수정 task 와 같은 꼴(QA, scaffold)로 두고 이 TC 를 쓰는 엔지니어 task(TASK-22·23)가 이 task 에 기댄다.
- 파일 이름 `task22-…` 는 TC-049 를 `tested-by` 로 가진 task 를 따랐다. TC-034 는 TASK-22·23 이 함께 가져 이름에 task 번호를 넣지 않았다.
- 자식 실행 시간 제한은 파일 안에서 10분으로 둔다. job 명령에 인자를 더하지 않는다(테스트 계획 4절).
- 남은 위험: 골든 `tc_ids` 는 epic root 가 갈라진 main 커밋의 통과 시험 이름에서 뽑는다. 그 뒤 하네스 시험 수정 task(TASK-7~20)가 앞 에픽 시험 이름의 TC ID 앞머리를 바꿨으면 TC-034 가 「빠진 TC ID」 로 red 가 된다. 그때는 시험을 고치지 않고 빠진 ID 와 바꾼 PR 을 PR 본문에 적는다.

### blocked 사유 (2026-11-14)

멈춘 이유: 인수 테스트가 assertion 실패로만 red 가 아니거나 테스트가 없는 TC 가 있거나 --exclude-tags acceptance 실행이 green 이 아니다 (`red_first_missing`)
재개 조건: 인수 테스트를 assertion 실패로 red 가 되게 고치고 나머지 테스트를 green 으로 맞춘 뒤 todo 로 되돌린다
근거: PR #528 · head e5e354f · tests: {"counts": {"TC-epic-20261104-034": 1, "TC-epic-20261104-049": 2}, "exclude_green": true, "exclude_run": 4012, "load_errors": [], "mode": "red_first", "preserved": ["TC-epic-20261104-034"], "tcs": {"TC-epic-20261104-034": "green", "TC-epic-20261104-049": "exception_red"}, "test_kinds": {"TC-epic-20261104-034": {"앞 에픽 시험 묶음 TC-epic-20261104-034 앞 에픽 인수 시험 묶음·smoke·결과 문장 골든 시험이 새 판에서 실패 0 이고 골든의 TC … · 검증: sdlc_task_verify (2026-11-14)

### blocked 사유 (2026-11-15)

멈춘 이유: 인수 테스트가 assertion 실패로만 red 가 아니거나 테스트가 없는 TC 가 있거나 --exclude-tags acceptance 실행이 green 이 아니다 (`red_first_missing`)
재개 조건: 인수 테스트를 assertion 실패로 red 가 되게 고치고 나머지 테스트를 green 으로 맞춘 뒤 todo 로 되돌린다
근거: PR #528 · head 7c08330 · tests: {"counts": {"TC-epic-20261104-034": 1, "TC-epic-20261104-049": 2}, "exclude_green": true, "exclude_run": 4014, "load_errors": [], "mode": "red_first", "tcs": {"TC-epic-20261104-034": "assertion_red", "TC-epic-20261104-049": "green"}, "test_kinds": {"TC-epic-20261104-034": {"앞 에픽 시험 묶음 TC-epic-20261104-034 앞 에픽 인수 시험 묶음·smoke·결과 문장 골든 시험이 새 판에서 실패 0 이고 골든의 TC 를 모두 통과한다": "assertion_red"}, "TC-epic-… · 검증: sdlc_task_verify (2026-11-15)
