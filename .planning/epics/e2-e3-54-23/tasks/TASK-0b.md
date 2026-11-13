<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: done
epic-key: e2-e3-54-23
task-id: TASK-0b
deps: [TASK-0a, TASK-0d]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-e2-e3-54-23-001, TC-e2-e3-54-23-002, TC-e2-e3-54-23-003, TC-e2-e3-54-23-004, TC-e2-e3-54-23-005, TC-e2-e3-54-23-006, TC-e2-e3-54-23-007, TC-e2-e3-54-23-008, TC-e2-e3-54-23-009, TC-e2-e3-54-23-011, TC-e2-e3-54-23-012, TC-e2-e3-54-23-013, TC-e2-e3-54-23-014, TC-e2-e3-54-23-015, TC-e2-e3-54-23-016, TC-e2-e3-54-23-017, TC-e2-e3-54-23-018, TC-e2-e3-54-23-019, TC-e2-e3-54-23-020, TC-e2-e3-54-23-021, TC-e2-e3-54-23-022, TC-e2-e3-54-23-023, TC-e2-e3-54-23-024, TC-e2-e3-54-23-025, TC-e2-e3-54-23-026, TC-e2-e3-54-23-027, TC-e2-e3-54-23-028, TC-e2-e3-54-23-029, TC-e2-e3-54-23-031, TC-e2-e3-54-23-032, TC-e2-e3-54-23-033, TC-e2-e3-54-23-034]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-0b.md
  - .planning/epics/e2-e3-54-23/context/TASK-0d.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-e2-e3-54-23-TASK-0b-4ab3e45f006e
---

# TASK-0b: 테스트 계획의 자동 TC 32개와 골든 파일 넷을 인수 테스트로 쓰고 TASK-0a 스텁 대상에서 baseline green 넷 밖은 assertion 으로 실패하는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 테스트 계획(Product `epics/e2-e3-54-23/test-plan.md`) 2·3절의 oracle integration(19)·widget(10)·golden(3) TC 전부와 1절 「골든 파일」 넷. TC 원문은 `context/TASK-0b.md` 2절 표가 가리키는 context 파일들에, 공통 규칙과 골든 파일·실행 환경 원문은 `context/TASK-0d.md` 에 있다. device_manual TC 둘(010·030)은 쓰지 않는다(사람 서명, TASK-4·7 의 V).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task 2~7 이 자기 `tested-by` TC 를 돌려 red 에서 green 으로 가는 것을 본다. CIC-0002 가 이 에픽 TC 를 돌고 배포 전제 TC(033·034)가 `ultra-acceptance-report` 에 남는다. 지표 이벤트 TC(`observes` 로 EVT 에 잇는 018·022·023·025·026·027)가 인수 테스트에 들어 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - widget·golden TC 열셋: `test/acceptance/e2-e3-54-23/*.test.tsx`, 파일 머리 `// @vitest-environment jsdom`. 골든 파일: `test/acceptance/e2-e3-54-23/__golden__/`(`axes-keys.json`·`birth-time-default.json`·`year-calendar.ko.json`·`year-calendar.en.json`과 `LEGACY_RESULT_FIXTURES_PATH` 가 가리키는 바꾸기 전 결과 덤프, 머리 칸 `source_commit`·`extracted_by`). 뽑기는 이 에픽 epic root 가 갈라진 main 커밋(`git merge-base origin/main origin/epic/e2-e3-54-23`)에서 그 커밋에 있는 심볼만으로 한다. 뽑는 스크립트도 같은 디렉터리(`__golden__/extract/`)에 커밋한다.
  - integration TC 열아홉: `integration_test/acceptance/e2-e3-54-23/*.test.ts(x)`, 파일 머리 `// @vitest-environment node`. `tz-probe` 도 이 디렉터리에 둔다.
  - 테스트 이름 문자열 앞머리에 TC-ID 를 둔다(`it('TC-e2-e3-54-23-001 …', …)`). 태그에는 두지 않는다. TC 하나에 테스트 여러 개를 두어도 되지만 TC 마다 1개 이상이고 그 수를 PR 본문 표에 적는다.
  - TASK-0d 의 지원 모듈(픽스처·Key·문구 상수와 머리 단언, 결과 만들기, 대역들, 자식 프로세스 실행기)을 가져다 쓴다.
  - 파일 나누기(`plan-qa-07`): TC 를 그 TC 를 `tested-by` 로 가진 task 별로 파일을 나눈다(INDEX 3절 표). 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 그 선행 task 가 채우는 값만 견준다. 특히 (ㄱ) 문구 머리 단언을 둘로 나눈다. 시기 특징 문장 단언(화면 명세 문구 = `TIMING_SENTENCES`)과 「지원하는 언어 판」 머리 단언은 TASK-3 이 채우므로 TASK-3 뒤의 TC(014~026·028·029) 파일에만 둔다. 진입 문구 단언(화면 명세 문구 = `getTimingMessages`)은 TASK-6 이 채우므로 TASK-6 뒤의 TC(017·018·019·022~026·028·029) 파일에만 둔다. TASK-2 의 TC(001~007·013·033·034)와 TASK-4 의 TC(008·009·011·012) 파일에는 문구 단언을 두지 않는다. (ㄴ) GA4 대역 머리 단언(`trackEvent('result_section_view', …)` 1건)은 TASK-7 의 TC 가운데 `baseline: green` 이 아닌 것(018·022·023·025·026·028·029) 파일에만 둔다. `baseline: green` 인 027·031·032 파일은 같은 거짓 통과 막기를 이미 허용된 이벤트 `trackEvent('checkout_view', { product: 'luck-deep' })` 1건으로 한다(`result_section_view` 는 TASK-7 전에는 허용 이름 밖이라 0건이어서 green 이 설 수 없다, INDEX N절 상류 확인 요청 4). TASK-2·3·4·5·6 의 TC 는 GA4 머리 단언을 부르지 않는다.
  - red-first: 테스트 계획이 `baseline: green` 을 단 TC-e2-e3-54-23-007·027·031·032 만 처음부터 green 이어도 된다. 나머지 28개 TC 는 스텁 위에서 컴파일되고 assertion 으로 실패해야 한다. 이 task 글로 다른 green 예외를 두지 않는다.
- 명시적 제외 (non-goals): device_manual TC, `packages/**`·`apps/web/**`(시험 도움 모듈 `apps/web/test-support/**` 포함, TASK-0a·구현 task 몫), 공유 설정 파일(`vitest.config.ts` 등, 테스트 계획 4절), `package.json` 의존성, 앞 에픽 인수 시험과 지원 모듈(TASK-1), Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 이 인수 테스트 경로를 돌리지 않는 것(`--exclude '**/acceptance/**'`), 앞 에픽 인수 테스트와 TASK-0d `env:` 테스트가 green 인 것.

## 3. 의존성

- 선행 task: TASK-0a(스텁 심볼·시험 도움 모듈·Source 대응표), TASK-0d(지원 모듈과 환경 확인)
- 외부 자원·결정: 스텁 위에서 assertion 실패가 아닌 다른 실패(컴파일·import·예외)로 깨지는 TC 가 나오면 TASK-0a 대응표를 보고 스텁 쪽 결함이면 TASK-0a PR 로 돌린다. 스텁에서 통과해 버리는 TC(007·027·031·032 밖)가 나오면 task 글로 풀지 않고 S3 테스트 계획을 고칠 상류 결함으로 PR 본문과 blocked 사유에 적는다(`plan-qa-04`). 007·027·031·032 가 스텁에서 red 면 TASK-0a 가 `SUB_AXIS_IDS`·`TYPE_KEYS` 값이나 결제 화면을 바꾼 것이니 그쪽을 먼저 본다.

## 4. 검증 기준

- [ ] V1 [integration·widget·golden]: `corepack pnpm test test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23` 의 결과에서 `TC-e2-e3-54-23-` 로 시작하는 테스트의 TC-ID 집합이 frontmatter `authors` 32개와 같다(빠진 것 0, 남는 것 0). 지표 이벤트 TC 018·022·023·025·026·027 이 그 안에 있다. TC 별 테스트 수 표와 파일 위치(widget·golden 은 `test/acceptance/e2-e3-54-23/`, integration 은 `integration_test/acceptance/e2-e3-54-23/`), 파일마다 그 TC 를 가진 task 가 PR 본문에 있다.
- [ ] V2 [integration·widget·golden]: 같은 실행에서 TC-e2-e3-54-23-007·027·031·032 의 테스트는 모두 통과하고, 나머지 28개 TC 의 테스트는 모두 실패하며 실패 사유가 모두 assertion(`AssertionError`·`expect(...)` 불일치)이다. 컴파일·import·`TypeError`·제한 시간 초과로 끝난 테스트가 0개다. TC 별 첫 실패 메시지 표가 PR 본문에 있다.
- [ ] V3 [golden]: 골든 파일이 `test/acceptance/e2-e3-54-23/__golden__/` 에 있고 각 파일의 `source_commit` 이 `git merge-base origin/main origin/epic/e2-e3-54-23` 와 같다. `extracted_by` 명령을 그 커밋을 checkout 한 작업 트리에서 두 번 돌려 두 출력이 서로 같고 커밋한 파일과 같다(재현성, PR 본문에 두 번의 해시를 적는다). 바꾸기 전 결과 덤프는 20행이고 성별 있음·없음을 모두 담는다. `year-calendar.<locale>.json` 의 입력이 P1~P6 이고 문장이 빈 문자열이 아니다.
- [ ] V4 [integration·widget]: 같은 명령을 base(epic root)와 이 PR 에서 `corepack pnpm test test/acceptance integration_test/acceptance` 로 돌려 앞 에픽 인수 테스트의 통과 수가 같고 TASK-0d `env:` 테스트가 통과한다. 파일 머리 공통 단언이 2절 「파일 나누기」 대로 놓였는지 `rg -n "result_section_view|TIMING_SENTENCES|getTimingMessages" test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23` 결과와 파일별 task 표를 PR 본문에 대조해 보인다.
- [ ] V5 [static]: `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다. `corepack pnpm typecheck` 가 종료 코드 0 이다. `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/e2-e3-54-23/**`·`integration_test/acceptance/e2-e3-54-23/**` 와 이 task 의 구현 문서 밖의 경로를 내지 않는다.

## N. Notes

- 골든이 기대는 base 가 에픽 중간에 크게 움직이면(main 이 epic root 에 다시 합쳐지는 경우) 골든의 `source_commit` 은 그대로 둔다. 테스트 계획이 정한 「바꾸기 전」 은 epic root 가 갈라진 커밋이다. 그 커밋에 없는 심볼로 다시 뽑지 않는다. 다시 뽑아야 할 사정(예: 결과 행 꼴 변경)이 생기면 다시 뽑는 커밋을 따로 두고 V3 재현성 확인을 다시 돈다.
- TC-e2-e3-54-23-012 는 골든과 같은 값을 보지만 새 심볼(`yearFortuneText` 의 필수 기준 시각)에 기대어 스텁에서 red 다. TC-e2-e3-54-23-006 도 `computeTimingIndicators` 에 기대어 red 다(테스트 계획 N절 7).
- TC-e2-e3-54-23-018 은 GA4 대역을 써서 TASK-7 에 둔다(진입 목적지만 보는 TC-017 이 TASK-6 의 V 다). 그래야 GA4 머리 단언이 TASK-6 단독 green 을 막지 않는다.
- 남은 위험: TC-e2-e3-54-23-004 의 쌍 찾기(테스트 계획 N절 5)와 TC-033·034 의 실행 시간은 구현이 들어와야 드러난다. 시간 제한은 파일 안에서 정하고 job 명령에 인자를 더하지 않는다.

### blocked 사유 (2026-11-05)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: TC-002 원문 단언이 스텁 위에서 통과함. task 3절대로 테스트 계획 수정(상류 결함)이 필요하고 draft PR https://github.com/sean5940/crossfate/pull/385 에 적어 둠 · 세션 4d3e39dc-5ae8-4965-bdad-3a473096a457 · 기록: ultra_run_one (2026-11-05)

### blocked 사유 (2026-11-05)

멈춘 이유: 인수 테스트가 assertion 실패로만 red 가 아니거나 테스트가 없는 TC 가 있거나 --exclude-tags acceptance 실행이 green 이 아니다 (`red_first_missing`)
재개 조건: 인수 테스트를 assertion 실패로 red 가 되게 고치고 나머지 테스트를 green 으로 맞춘 뒤 todo 로 되돌린다
근거: PR #385 · head a8070a5 · tests: {"counts": {"TC-e2-e3-54-23-001": 1, "TC-e2-e3-54-23-002": 1, "TC-e2-e3-54-23-003": 1, "TC-e2-e3-54-23-004": 1, "TC-e2-e3-54-23-005": 1, "TC-e2-e3-54-23-006": 1, "TC-e2-e3-54-23-007": 1, "TC-e2-e3-54-23-008": 1, "TC-e2-e3-54-23-009": 1, "TC-e2-e3-54-23-011": 1, "TC-e2-e3-54-23-012": 1, "TC-e2-e3-54-23-013": 1, "TC-e2-e3-54-23-014": 1, "TC-e2-e3-54-23-015": 1, "TC-e2-e3-54-23-016": 1, "TC-e2-e3-54-… · 검증: sdlc_task_verify (2026-11-05)
