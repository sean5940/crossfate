<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-21
last-reviewed: 2026-11-21
status: done
epic-key: result-expectation-gap
task-id: TASK-24
deps: [TASK-0m, TASK-23]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-result-expectation-gap-036]
tested-by: [TC-result-expectation-gap-035]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-23.md
  - .planning/epics/result-expectation-gap/context/TASK-22.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-23.md
  - .planning/epics/result-expectation-gap/tasks/TASK-25.md
  - .planning/epics/result-expectation-gap/tasks/TASK-22.md
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-24-83b46dd78183
---

# TASK-24: TC-result-expectation-gap-036(폭 1024 이상 배치 마크업 계약)을 스텁 대상으로 assertion 실패하게 쓰고 TC-035 (3) 을 틀 요소 기준으로 고쳐 지금 판에서도 green 으로 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): 2026-11-21 S3 재진입 판 테스트 계획 TC-036 신설과 TC-035 (3) 수정(원문은 `context/TASK-23.md` 4절, 1절 폭 줄·4절 실행 환경 줄 포함). AC-result-expectation-gap-001·006·026 의 마크업 계약이다. ADR-0016 N절 「폭 실측 판정의 자리」 와 ADR-0020 7절이 권한 범위다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-25 가 두 단 배치를 구현했을 때 구매 상태 판정 값·`data-result-layout`·`data-result-part`·직계 자식 수와 순서 불변·오른쪽 단은 `paid_slot` 하나뿐이라는 것을 인수 시험이 잡는다. 칸 폭·위치는 이 시험이 보지 않는다(S5 실측).

## 2. 범위

- 영향 모듈·디렉토리 (추정): `integration_test/acceptance/result-expectation-gap/**`(TC-036 을 새 파일 `wide-layout.test.ts` 로 둔다. TC-035 가 든 기존 파일 `page-chunks.test.ts` 를 고친다. TC 파일은 `rg -l "TC-result-expectation-gap-035" integration_test/acceptance test/acceptance` 로 찾는다)와 같은 경로의 `support/` 지원 모듈(필요한 만큼). 모두 QA 소유 경로(`test/acceptance/**`·`integration_test/acceptance/**`)다.
  - TC-036: `context/TASK-23.md` 4절 원문대로 `it` 하나. 파일 머리 `// @vitest-environment node`. (가) 순수 함수 표, (나) `resultPageElement` 서버 렌더 스무 경우(`ko`·`en` × 구매 상태 다섯 × 두 문맥)의 속성·직계 자식·클래스 토큰 단언과 폭 390·1280 `vi.stubGlobal` 렌더 비교, (다) `ResultPageFrame` 틀 렌더. 오른쪽 단 클래스 단언은 토큰 이름을 적지 않고 `split` 에서만 더해지는 토큰 집합 차로 본다. 폭을 stub 한 값은 시험 끝에서 되돌린다. 구매 상태 다섯 가운데 「결제 확인 전 행만」「환불 시각이 있는 행만」 의 seed 는 기존 지원 모듈의 구매 저장소 도우미로 만든다. 결제 확인 대기(`unconfirmed`) 페이지 렌더는 만드는 길이 없으면 (가)의 값 판정만 두고 PR 본문에 적는다.
  - TC-035: `context/TASK-23.md` 4절의 바뀐 (3) 줄과 끝 문장대로 (3) 의 덩어리 단위를 고친다. 지금 판(틀 없음)에서도 같은 경우 수·기준값으로 green 이어야 한다. `data-result-part` 요소가 없으면 `main` 직계 자식 각각을 덩어리 단위로 세는 갈래가 이미 문장에 있으므로 두 갈래를 모두 구현한다. (1)~(4)·기준값·경우 수·덩어리 수 출력 줄은 바꾸지 않는다.
- 명시적 제외 (non-goals): `apps/web/**`·`packages/**`·CI·공유 설정 파일(구현을 시험에 맞추지 않는다), 다른 TC(TC-001~034 는 같은 파일에 있어도 `it` 글자를 바꾸지 않는다), 다른 에픽 인수 시험(TASK-26), `wide-layout-check.ts` 와 폭 실측(TC 가 아니다), 새 UX Key, `process.env.ENABLED_LOCALES` 대입(영어 문맥은 이 에픽 지원 모듈의 기존 `vi.mock` 방식을 쓴다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TC-035 의 열네 경우 기대값(창작자 4·다른 브라우저 4, `en` 사지 않음 3·3), 이 에픽 다른 인수 TC 와 다른 에픽 인수 시험의 결과, 골든 파일.

## 3. 의존성

- 선행 task: TASK-0m, TASK-23(스텁이 먼저 있어야 TC-036 이 import 오류가 아니라 assertion 으로 실패한다)
- 외부 자원·결정:
  - 지금 epic root 는 ADR-0029 코드를 담고 있다(`context/TASK-23.md` 5절). TC-035 를 고친 뒤 지금 판에서 red 이고 까닭이 시험이 아니라 코드(예: 접힘 밖 덩어리 수가 5 를 넘음)이면 코드를 고치지 않고 TC 별 실패 메시지 첫 줄과 원인 파일·줄을 PR 본문에 적어 `needs_human` 으로 멈춘다. TC-035 가 이 task 와 무관한 까닭으로 이미 red 이면(TASK-24 시작 때 base 에서 돌려 본다) 이 task 가 그 red 를 고치지 않고 base 실패 목록을 PR 본문에 적는다.
  - TC-036 (나)의 기대값(`ko` 사지 않음·결제 확인 전·환불·열기 전이 `split`, 연 구매 `single`, `en` 사지 않음 계열 `single`)은 판매·광고 갈래(`sales_off`·`reward_card`)가 켜지지 않는 기본 시험 문맥에서의 값이다. 시험 문맥에서 판매 갈래가 `guide_card`·`report_area` 밖으로 나오면 TC 글을 바꾸지 않고 PR 본문에 그 경우와 실제 `data-result-layout` 을 적어 `needs_human` 으로 멈춘다.

## 4. 검증 기준

- [ ] V1 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `integration_test/acceptance/result-expectation-gap/**`·`test/acceptance/result-expectation-gap/**` 와 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-24.md` 밖의 경로를 담지 않는다. 같은 diff 에서 TC-001~034 의 `it` 블록 줄이 바뀌지 않았다는 확인(diff hunk 목록)을 PR 본문에 적는다.
- [ ] V2 [integration, red-first]: TASK-23 스텁 위에서 `corepack pnpm test integration_test/acceptance/result-expectation-gap` 의 TC-result-expectation-gap-036 이 컴파일되고(import 오류·타입 오류 0) 실행 1·skip 0 이며 assertion 으로 실패한다. 실패 메시지 첫 줄(예: `data-result-layout` 요소 수 기대 2, 실제 0)을 PR 본문에 싣는다. 같은 실행에서 TC-result-expectation-gap-035 는 실행 1·skip 0·통과다(열네 경우의 `접힘 밖 덩어리:` 출력 줄을 PR 본문에 싣는다).
- [ ] V3 [static]: 두 폴더에서 `rg -n "\.skip|\.todo|\.only" test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 가 0줄, `rg -n "process\.env\.ENABLED_LOCALES\s*=" test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 가 0줄이다. 새 TC 의 `it` 이름이 `TC-result-expectation-gap-036` 으로 시작하고 같은 ID 가 시험 이름에 정확히 한 번 나온다(`rg -c "TC-result-expectation-gap-036" integration_test/acceptance/result-expectation-gap`). 출력을 PR 본문에 싣는다.
- [ ] V4 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)의 TC-036 을 뺀 통과·실패 시험 목록이 base(epic root)와 같다(두 목록을 PR 본문에 싣는다). `rg -n "vi\.stubGlobal" integration_test/acceptance/result-expectation-gap/wide-layout.test.ts` 가 `innerWidth`·`matchMedia` 를 바꾸는 줄을 보이고 같은 파일에 `unstubAllGlobals` 가 있다.
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- TC-036 은 `authors`, TC-035 는 `tested-by` 다. TC-035 는 TASK-0b 가 쓰고 TASK-15·22 가 맞춘 시험이고 이 task 는 (3) 의 틀 요소 갈래만 더한다. 지금 판(틀 없음)에서 green 이어야 하므로 red-first 대상이 아니다. 검증이 TC-035 도 작성 task 로 읽어 red-first 를 요구하면 테스트 계획에 `baseline: green` 이 없어 설 수 없다. 그때는 QA 가 S3 테스트 계획에서 TC-035 에 `baseline: green` 을 달지 정한다(상류).
- TC-036 은 `it` 하나다(얼린 TC 별 테스트 수 1). 경우마다 서로 다른 단언은 같은 `it` 안에서 순서대로 돌리되 경우 이름을 실패 메시지에 싣는다.
- 테스트 계획 N절 21: 오른쪽 단 단언이 `RIGHT` 토큰 집합 차로 서지 않으면(구현이 클래스 대신 속성 선택자만 씀) ADR-0016 6절 `ResultPageFrame` 주석을 먼저 고칠 상류 일이다. TASK-25 가 그렇게 지어 TC 가 red 로 남으면 TASK-25 가 멈춘다.
- stack_references: ~/.ai-config/references/test-conventions.md

### blocked 사유 (2026-11-22)

멈춘 이유: 인수 테스트가 assertion 실패로만 red 가 아니거나 테스트가 없는 TC 가 있거나 --exclude-tags acceptance 실행이 green 이 아니다 (`red_first_missing`)
재개 조건: 인수 테스트를 assertion 실패로 red 가 되게 고치고 나머지 테스트를 green 으로 맞춘 뒤 todo 로 되돌린다
근거: PR #820 · head 83b46dd · tests: {"counts": {"TC-result-expectation-gap-036": 1}, "exclude_failed": ["바꾸기 전 기준 파일 개인 반응 항목마다 variant 칸이 있고 세부형 코드이거나 null 이다", "결제 확인 문구 결제 복귀 주소로 그리면 문구가 알림 영역에 나오고 주소에서 paid 인자만 사라져 week 인자는 남는다", "CheckoutNoticeFold 처음에는 본문이 숨겨지고 단추가 펼치기 글과 aria-expanded 거짓을 낸다", "type profiles generated file 실제 계산 결과에 끌림이 약한 체계가 없고 생성 파일과 같은 바이트다", "반응 항목 키 세부형의 대유형 키는 화면 유형 키와 같다"], "exclude_green": false, "ex… · 검증: sdlc_task_verify (2026-11-22)
