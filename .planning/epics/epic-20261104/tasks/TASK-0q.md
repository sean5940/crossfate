<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-12
last-reviewed: 2026-11-12
status: done
epic-key: epic-20261104
task-id: TASK-0q
deps: [TASK-0a, TASK-0d]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-epic-20261104-030, TC-epic-20261104-031, TC-epic-20261104-032, TC-epic-20261104-033, TC-epic-20261104-035, TC-epic-20261104-036, TC-epic-20261104-037, TC-epic-20261104-043, TC-epic-20261104-044, TC-epic-20261104-045, TC-epic-20261104-046]
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-0q.md
  - .planning/epics/epic-20261104/context/TASK-0d.md
  - .planning/epics/epic-20261104/context/TASK-3.md
  - .planning/epics/epic-20261104/context/TASK-4.md
  - .planning/epics/epic-20261104/context/TASK-6.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261104-TASK-0q-3fe0c0ee8400
---

# TASK-0q: 파스텔·화면 문장·통합 흐름의 자동 TC 열하나와 골든 둘을 인수 테스트로 쓰고, 앞 에픽 인수 시험의 문장 단언을 지금 판과 새 판 모두에서 서는 꼴로 먼저 고친다

## 1. 목적

- 연결되는 brief 능력 (Capability): 테스트 계획의 TC-epic-20261104-030~033·035~037·043~046(원문 사본 `context/TASK-3.md` 5절, `context/TASK-4.md` 4절, `context/TASK-6.md` 8절), 골든 `sales-off.json`·`selection-base.before.json`, ADR-0029 2.9 「다른 에픽 시험 맞추기」 의 인수 시험 부분(`context/TASK-0q.md` 3절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-3·4·6 이 자기 `tested-by` TC 파일만 green 으로 만들면 끝난다는 것을 시험이 판정한다. 앞 에픽 인수 시험이 화면 문장을 고치는 PR(TASK-1·4) 때문에 글자 비교로 깨지지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `context/TASK-0q.md` 2절 표의 시험 파일 여섯과 골든 둘(`test/acceptance/epic-20261104/__golden__/`), 앞 에픽 인수 시험 경로(`integration_test/acceptance/{epic-20261102,result-expectation-gap,fortune-calendar,open-to-unlock,e2-e3-54-23}/**`, `test/acceptance/` 의 같은 에픽 경로)의 문장 기대값 줄.
- 파일 나누기와 머리 단언: `context/TASK-0q.md` 2절 표대로 그 task 와 선행 task 가 채우는 상수만 견준다(`plan-qa-07`). TASK-6 은 모든 구현 task 뒤라 다섯 함수를 불러도 된다.
- 앞 에픽 인수 시험: `context/TASK-0q.md` 3절의 「바꿀 수 있는 것」 만 고치고 「바꾸지 않는 것」 은 PR 본문 표(파일·줄·단언·까닭·「CR 대기」 또는 「구현 뒤 고침」)로 남긴다.
- 명시적 제외 (non-goals): TASK-0b·0p 몫 TC, 지원 모듈(TASK-0d), `apps/web/**`·`packages/**`·`scripts/smoke.mjs`(엔지니어 소유. TASK-4·5 가 고친다), 앞 에픽 TC 의 뜻·TC-ID 앞머리, `package.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 테스트가 이 PR base(epic root)에서 green 인 것은 이 PR 에서도 green 이다. CIC-0001 이 인수 테스트 경로를 돌리지 않는 것.

## 3. 의존성

- 선행 task: TASK-0a, TASK-0d
- 외부 자원·결정: 테스트 계획 N절 3 의 CR 넷(INDEX N절 상류 확인 요청 5). 이 task 는 CR 을 기다리지 않고 그 줄을 남긴다.

## 4. 검증 기준

- [ ] V1 [integration·widget·golden]: `corepack pnpm test test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104` 를 돌린 결과 표가 PR 본문에 있다. 이 task 가 쓴 TC 열하나 가운데 `baseline: green` 이 아닌 열(030~032·035~037·043~046)이 모두 실패하고 실패 까닭이 assertion 실패(컴파일·import·모듈 없음·시간 초과가 아님)다. TC-033 은 통과하거나, 실패하면 그 까닭이 `diffSelectionSnapshots` 스텁(빈 배열 때문에 견본 단언 실패)임을 적는다.
- [ ] V2 [static]: `rg -o "TC-epic-20261104-[0-9]{3}" test/acceptance/epic-20261104/task{3,4,6}-* integration_test/acceptance/epic-20261104/task{3,4,6}-*` 로 모은 집합이 이 task 의 `authors` 열하나와 같다. 골든 둘에 `source_commit`·`extracted_by` 가 있고 `source_commit` 이 `git log origin/main --format=%H` 출력에 있다.
- [ ] V3 [integration·widget]: `corepack pnpm test test/acceptance integration_test/acceptance` 를 이 PR 의 base 와 이 PR 에서 돌린 결과 표가 PR 본문에 있고, base 에서 통과하던 앞 에픽 인수 테스트가 이 PR 에서 하나도 실패하지 않는다. 고친 앞 에픽 시험 줄마다 바꾸기 전·뒤 기대값의 출처(글자 → 어느 운영 상수)가 표에 있다.
- [ ] V4 [static]: `corepack pnpm test --exclude '**/acceptance/**'`(CIC-0001 테스트 명령)이 종료 코드 0 이고 실행 파일 목록에 이 task 가 더하거나 고친 파일이 0개다.
- [ ] V5 [static]: `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 와 이 task 의 구현 문서 밖의 경로를 담지 않는다.

## N. Notes

- TC-034(앞 에픽 인수 시험 묶음·smoke·골든 실패 0, device_manual)는 S5 에서 사람이 리포트를 읽고 서명한다. 이 task 의 3절 표가 그 서명의 근거 목록이 된다.
- TC-031 의 83건 목록은 TASK-0a 가 만든 `apps/web/test-support/copy-review-83.json` 이다. 이 task 는 그 파일을 고치지 않는다.

### blocked 사유 (2026-11-13)

멈춘 이유: 인수 테스트가 assertion 실패로만 red 가 아니거나 테스트가 없는 TC 가 있거나 --exclude-tags acceptance 실행이 green 이 아니다 (`red_first_missing`)
재개 조건: 인수 테스트를 assertion 실패로 red 가 되게 고치고 나머지 테스트를 green 으로 맞춘 뒤 todo 로 되돌린다
근거: PR #467 · head be98c9d · tests: {"counts": {"TC-epic-20261104-030": 4, "TC-epic-20261104-031": 1, "TC-epic-20261104-032": 2, "TC-epic-20261104-033": 3, "TC-epic-20261104-035": 2, "TC-epic-20261104-036": 6, "TC-epic-20261104-037": 2, "TC-epic-20261104-043": 3, "TC-epic-20261104-044": 3, "TC-epic-20261104-045": 1, "TC-epic-20261104-046": 5}, "exclude_green": true, "exclude_run": 3843, "load_errors": [], "mode": "red_first", "tcs":… · 검증: sdlc_task_verify (2026-11-13)

### blocked 사유 (2026-11-13)

멈춘 이유: 메인 루트 설정으로 다시 돌린 게이트가 red 다 (`gate_red`)
재개 조건: 게이트 red 원인을 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #467 (https://github.com/sean5940/crossfate/pull/467) · head cd7260d · 게이트: GATE_VERIFY_RESULT=red checks=5 sha=cd7260da tree=db5eb7cc57e05b263128bb20a734255890ca4507 tests=unset · 실패: gate: corepack pnpm test --exclude '**/acceptance/**' · 검증: ultra_verify (2026-11-13)
