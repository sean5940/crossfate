<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-12
last-reviewed: 2026-11-12
status: done
epic-key: epic-20261104
task-id: TASK-0b
deps: [TASK-0a, TASK-0d]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-epic-20261104-012, TC-epic-20261104-015, TC-epic-20261104-016, TC-epic-20261104-017, TC-epic-20261104-018, TC-epic-20261104-019, TC-epic-20261104-020, TC-epic-20261104-021, TC-epic-20261104-022, TC-epic-20261104-023, TC-epic-20261104-024, TC-epic-20261104-025, TC-epic-20261104-026, TC-epic-20261104-027, TC-epic-20261104-041]
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-0b.md
  - .planning/epics/epic-20261104/context/TASK-0d.md
  - .planning/epics/epic-20261104/context/TASK-1.md
  - .planning/epics/epic-20261104/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261104-TASK-0b-304e253bc2a0
---

# TASK-0b: 결제 화면·법 고지·영수증과 생년월일·초대 폼의 자동 TC 열다섯과 골든 넷을 인수 테스트로 쓰고 TASK-0a 스텁 위에서 baseline green 넷 밖은 assertion 으로 실패하는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 테스트 계획의 TC-epic-20261104-012·015~027·041(원문 사본 `context/TASK-1.md` 6절, `context/TASK-2.md` 4절)과 골든 파일 넷(`context/TASK-0d.md` 2절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-1·2 가 자기 `tested-by` TC 파일만 green 으로 만들면 끝난다는 것을 시험이 판정한다. 바꾸기 전 결제 요청·결제 상태 표시·폼 칸·폼 오류가 epic root 가 갈라진 main 커밋 값으로 박제된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `context/TASK-0b.md` 2절 표의 시험 파일 여섯과 `test/acceptance/epic-20261104/__golden__/{checkout-request,checkout-status,form-fields,form-errors}.json`, 골든을 뽑는 스크립트(`test/acceptance/epic-20261104/__golden__/extract-*.ts`, 테스트 이름에 `.test.` 를 쓰지 않는다).
- 파일 나누기: TC 를 그 TC 를 `tested-by` 로 가진 task 별 파일에 둔다. 파일 머리 공통 단언은 `context/TASK-0b.md` 2절 표대로 그 task 가 채우는 상수만 견준다(`plan-qa-07`).
- 골든: `context/TASK-0b.md` 3절 규칙으로 epic root 가 갈라진 main 커밋에서 뽑는다. 파일마다 `source_commit`·`extracted_by` 머리 칸이 있다. 대상 아이디는 `<subject>` 로 바꿔 적는다.
- 명시적 제외 (non-goals): TASK-0p·0q 몫 TC, 지원 모듈(TASK-0d, 고칠 것이 있으면 이 PR 본문에 적고 TASK-0d 경로 안에서만 더한다), `apps/web/**`, 앞 에픽 인수 시험(TASK-0q), `package.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 테스트와 `env:` 테스트가 green 인 것, CIC-0001 이 인수 테스트 경로를 돌리지 않는 것.

## 3. 의존성

- 선행 task: TASK-0a(스텁·실제로 둔 픽스처·분석 상수), TASK-0d(지원 모듈·대역·문구 상수)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1 [integration·widget·golden]: `corepack pnpm test test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104` 를 돌린 결과 표가 PR 본문에 있다. 이 task 가 쓴 TC 열다섯 가운데 `baseline: green` 이 아닌 열하나(012·015~019·022~025·041)가 모두 실패하고, 실패 까닭이 assertion 실패(컴파일·import·모듈 없음·시간 초과가 아님)다. `baseline: green` 넷(020·021·026·027)은 통과하거나, 실패하면 그 까닭이 TASK-0a 스텁(`checkoutPageElement`·`birthPageElement`·`invitePageElement` 빈 렌더) 때문임을 TC 별로 적는다.
- [ ] V2 [static]: 테스트 이름 앞머리 TC-ID 를 `rg -o "TC-epic-20261104-[0-9]{3}" test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104 --glob '*.test.*'` 로 모은 집합이 이 task 의 `authors` 열다섯과 같다(TASK-0p·0q 가 먼저 머지됐으면 그 몫을 뺀 집합으로 본다).
- [ ] V3 [golden]: 골든 넷에 `source_commit`·`extracted_by` 가 있고 `source_commit` 이 `git log origin/main --format=%H` 출력에 있다. 상품 둘(`luck-deep`·`match-deep`) 모두의 값이 있다.
- [ ] V4 [static]: `corepack pnpm test --exclude '**/acceptance/**'`(CIC-0001 테스트 명령)이 종료 코드 0 이고 실행 파일 목록에 이 task 가 더한 파일이 0개다.
- [ ] V5 [static]: `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `test/acceptance/epic-20261104/**`·`integration_test/acceptance/epic-20261104/**` 와 이 task 의 구현 문서 밖의 경로를 담지 않는다.

## N. Notes

- 테스트 계획의 자동 TC 가 42개라 TASK-0b·0p·0q 셋이 나눠 쓴다(sdlc-plan 처리 절차 3). 세 task 는 서로 기대지 않고 같은 선행(TASK-0a·0d)에 기대 나란히 돈다. 파일이 겹치지 않는다.
- TC-012 는 `StickyBuyBar` 컴포넌트를 직접 렌더한다(TASK-1 몫). TC-022 의 상자 판정 `isBoxedElement` 는 TASK-0a 가 실제로 둔 것이라 그 단언만으로는 실패하지 않지만 `invitePageElement` 스텁 때문에 `form_title` 단언에서 실패한다.

### blocked 사유 (2026-11-13)

멈춘 이유: 인수 테스트가 assertion 실패로만 red 가 아니거나 테스트가 없는 TC 가 있거나 --exclude-tags acceptance 실행이 green 이 아니다 (`red_first_missing`)
재개 조건: 인수 테스트를 assertion 실패로 red 가 되게 고치고 나머지 테스트를 green 으로 맞춘 뒤 todo 로 되돌린다
근거: PR #465 · head a58ba53 · tests: {"counts": {"TC-epic-20261104-012": 2, "TC-epic-20261104-015": 4, "TC-epic-20261104-016": 4, "TC-epic-20261104-017": 8, "TC-epic-20261104-018": 4, "TC-epic-20261104-019": 2, "TC-epic-20261104-020": 4, "TC-epic-20261104-021": 4, "TC-epic-20261104-022": 2, "TC-epic-20261104-023": 2, "TC-epic-20261104-024": 6, "TC-epic-20261104-025": 4, "TC-epic-20261104-026": 7, "TC-epic-20261104-027": 10, "TC-epic-… · 검증: sdlc_task_verify (2026-11-13)
