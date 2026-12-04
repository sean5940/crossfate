<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-03
last-reviewed: 2026-11-03
status: done
epic-key: epic-20261102
task-id: TASK-0b
deps: [TASK-0a, TASK-0d]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-epic-20261102-001, TC-epic-20261102-002, TC-epic-20261102-003, TC-epic-20261102-004, TC-epic-20261102-005, TC-epic-20261102-006, TC-epic-20261102-008, TC-epic-20261102-009, TC-epic-20261102-010, TC-epic-20261102-011, TC-epic-20261102-012, TC-epic-20261102-013, TC-epic-20261102-014, TC-epic-20261102-015, TC-epic-20261102-016, TC-epic-20261102-017, TC-epic-20261102-018, TC-epic-20261102-019, TC-epic-20261102-020, TC-epic-20261102-022, TC-epic-20261102-023, TC-epic-20261102-024, TC-epic-20261102-025, TC-epic-20261102-026, TC-epic-20261102-027, TC-epic-20261102-029, TC-epic-20261102-030, TC-epic-20261102-031, TC-epic-20261102-032, TC-epic-20261102-033, TC-epic-20261102-034, TC-epic-20261102-035, TC-epic-20261102-036, TC-epic-20261102-038, TC-epic-20261102-039, TC-epic-20261102-040]
input-docs:
  - .planning/epics/epic-20261102/brief.md
  - .planning/epics/epic-20261102/context/TASK-0b.md
  - .planning/epics/epic-20261102/context/TASK-0d.md
  - .planning/epics/epic-20261102/context/TASK-1.md
  - .planning/epics/epic-20261102/context/TASK-0a.md
  - .planning/epics/epic-20261102/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261102-TASK-0b-7bb48e5d1d63
---

# TASK-0b: 테스트 계획의 자동 TC 36개와 골든 파일을 인수 테스트로 쓰고 open-to-unlock 결제 화면 인수 시험을 새 배치로 고쳐 TASK-0a 스텁 대상에서 assertion 으로 실패하는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 테스트 계획(Product `epics/epic-20261102/test-plan.md`, 원문 사본 `context/TASK-0b.md`·`context/TASK-0d.md`) 2·3절의 oracle integration(13)·widget(18)·golden(5) TC 전부와 1절 「골든 파일」 넷, 5절 첫 줄의 open-to-unlock 결제 화면 인수 시험 고침(REQ-epic-20261102-015). device_manual TC 넷(007·021·028·037)은 쓰지 않는다(사람 서명, TASK-3·4·6·8 의 V).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task 1~7 이 자기 `tested-by` TC 를 돌려 red 에서 green 으로 가는 것을 본다. CIC-0002 가 이 에픽 TC 를 돈다. 지표 이벤트 TC(`observes` 로 EVT 에 잇는 022·023·024·025·032·034)가 인수 테스트에 들어 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - widget·golden TC 스물셋: `test/acceptance/epic-20261102/*.test.tsx`, 파일 머리 `// @vitest-environment jsdom`. 골든 파일: `test/acceptance/epic-20261102/__golden__/`(`checkout-text.<product>.ko.json`·`legal-pages.<locale>.json`·`checkout-flow.<product>.ko.json`·`privacy-page.<locale>.json`, 머리 칸 `source_commit`·`extracted_by`). 뽑기는 이 에픽 epic root 가 갈라진 main 커밋에서 그 커밋에 있는 심볼만으로 한다.
  - integration TC 열셋: `integration_test/acceptance/epic-20261102/*.test.ts(x)`, 파일 머리 `// @vitest-environment node`.
  - 테스트 이름 문자열 앞머리에 TC-ID 를 둔다(`it('TC-epic-20261102-001 …', …)`). 태그에는 두지 않는다. TC 하나에 테스트 여러 개를 두어도 되지만 TC 마다 1개 이상이고 그 수를 PR 본문 표에 적는다.
  - TASK-0d 의 지원 모듈(Key·문구 상수와 머리 단언, 결과 수 원천 대역, GA4 세기, `renderWithConsent`, 결제 흐름 대역, 픽스처)을 가져다 쓴다. 테스트 계획 1절 공통 규칙의 머리 단언(영어 켬, GA4 대역 `home_view` 1건 대조, 동의 문맥의 허용 대조 (ㄱ) 1, 문구 상수 = ADR 상수, 골든 G 비어 있지 않음)은 각 파일 머리에 둔다.
  - open-to-unlock 결제 화면 인수 시험 고침(테스트 계획 5절 첫 줄): `test/acceptance/open-to-unlock/` 의 TC-open-to-unlock-050·051·053·059 테스트(지금 `checkout-block.test.tsx`·`checkout-screen.test.tsx`·`anyone-notice.test.tsx` 쪽으로 보인다. epic root 에서 다시 찾는다). 050 의 청약철회 안내 전체 대조를 `withdrawal_notice` 와 `04.restriction_sentence` 를 공백 하나로 이은 값으로 바꾸고 제한 사실 문장 포함 여부를 `04.restriction_sentence` 에서 본다. 051·053·059 의 단언은 바꾸지 않는다. 제한 사실 문장 요소가 있고 그 요소나 조상이 `hidden`·`aria-hidden="true"`·닫힌 `details` 가 아니라고 단언하는 시험을 하나 더한다(테스트 이름 앞머리는 그 묶음의 기존 TC-ID 를 쓴다). 이 고침은 PR 안에서 따로 된 커밋 하나에 담고 그 커밋 sha 를 PR 본문에 적는다(INDEX N절 상류 확인 요청 2, 접힘 되돌림 단위).
  - red-first: 테스트 계획이 `baseline: green` 을 단 TC-epic-20261102-018·019·020 만 처음부터 green 이어도 된다. 나머지 33개 TC 와 고친 open-to-unlock 050·더한 시험은 스텁 위에서 컴파일되고 assertion 으로 실패해야 한다. 이 task 글로 다른 green 예외를 두지 않는다.
- 명시적 제외 (non-goals): device_manual TC, `apps/web/**`(시험 진입점 포함, TASK-0a·구현 task 몫), 공유 설정 파일(`vitest.config.ts` 등, 테스트 계획 4절), `package.json` 의존성, open-to-unlock 의 다른 시험과 지원 모듈, Product 저장소(open-to-unlock `prd.md` 포함).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 이 인수 테스트 경로를 돌리지 않는 것(`--exclude '**/acceptance/**'`), open-to-unlock 의 고치지 않는 시험·global-launch·fortune-calendar·seo-geo-aeo 인수 테스트와 TASK-0d `env:` 테스트가 green 인 것.

## 3. 의존성

- 선행 task: TASK-0a(스텁 심볼·시험 진입점·`installGtagProbe`·Source 대응표), TASK-0d(지원 모듈과 환경 확인)
- 외부 자원·결정: 스텁 위에서 assertion 실패가 아닌 다른 실패(컴파일·import·예외)로 깨지는 TC 가 나오면 TASK-0a 대응표를 보고 스텁 쪽 결함이면 TASK-0a PR 로 돌린다. 스텁에서 통과해 버리는 TC(018·019·020 밖)가 나오면 task 글로 풀지 않고 S3 테스트 계획을 고칠 상류 결함으로 PR 본문과 blocked 사유에 적는다(`plan-qa-04`). 018·019·020 이 스텁에서 red 면 골든을 뽑은 커밋이나 TASK-0a 가 결제 화면을 바꾼 것이니 그쪽을 먼저 본다.

## 4. 검증 기준

- [ ] V1 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)의 결과에서 `TC-epic-20261102-` 로 시작하는 테스트의 TC-ID 집합이 frontmatter `authors` 36개와 같다(빠진 것 0, 남는 것 0). 지표 이벤트 TC 022·023·024·025·032·034 가 그 안에 있다. TC 별 테스트 수 표와 oracle 별 파일 위치(widget·golden 은 `test/acceptance/epic-20261102/`, integration 은 `integration_test/acceptance/epic-20261102/`)가 PR 본문에 있다.
- [ ] V2 [integration·widget·golden]: 같은 실행에서 TC-epic-20261102-018·019·020 의 테스트는 모두 통과하고, 나머지 33개 TC 의 테스트는 모두 실패하며 실패 사유가 모두 assertion(`AssertionError`·`expect(...)` 불일치)이다. 컴파일·import·`TypeError`·제한 시간 초과로 끝난 테스트가 0개다. TC 별 첫 실패 메시지 표가 PR 본문에 있다.
- [ ] V3 [golden]: 골든 파일 넷(상품·로케일별 파일 포함)이 `test/acceptance/epic-20261102/__golden__/` 에 있고 각 파일의 `source_commit` 이 `git merge-base origin/main origin/epic/epic-20261102` 와 같으며 `privacy-page.<locale>.json` 본문이 비어 있지 않고 `Google Analytics` 를 담지 않는다. `extracted_by` 명령을 그 커밋에서 다시 돌리면 같은 파일이 나온다(PR 본문에 다시 돌린 결과를 적는다).
- [ ] V4 [widget]: 같은 실행에서 open-to-unlock 묶음은 고친 TC-open-to-unlock-050 테스트와 더한 제한 사실 문장 시험만 assertion 으로 실패하고 나머지는 base(epic root)에서와 같이 통과한다. global-launch·fortune-calendar·seo-geo-aeo 인수 테스트와 TASK-0d `env:` 테스트도 base 와 같이 통과한다. 고침 커밋의 diff 가 테스트 계획 5절 첫 줄이 말한 단언 밖을 바꾸지 않았음을 PR 본문에 보인다.
- [ ] V5 [static]: `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다. `corepack pnpm typecheck` 가 종료 코드 0 이다. `git diff --name-only origin/epic/epic-20261102...HEAD` 가 `test/acceptance/epic-20261102/**`·`integration_test/acceptance/epic-20261102/**`·`test/acceptance/open-to-unlock/**`·`integration_test/acceptance/open-to-unlock/**` 와 이 task 의 구현 문서 밖의 경로를 내지 않는다.

## N. Notes

- 결제 버튼을 누르는 TC(019·020·024·025·027·030·032·035·036·038)는 `checkoutFlowScreenElement` 를 쓴다. TASK-0a 대응표가 그 진입점이 운영 `CheckoutPayFlow` 를 그리지 않는다고 적으면 그 대응표의 진입점으로 바꾸고 PR 본문에 적는다(테스트 계획 N절 2).
- TC-epic-20261102-014 와 017 은 골든과 같은 글을 보지만 새 Key·새 심볼에 기대어 스텁에서 red 다(테스트 계획 N절 6). 018·019·020 은 이 에픽 새 심볼을 쓰지 않아야 green 으로 선다. 그 셋에 새 심볼을 import 하지 않는다.
- open-to-unlock 시험 고침을 이 task 에 둔 까닭은 INDEX N절 상류 확인 요청 2 다. ADR-0023 2.4 와 ADR-0025 2절은 접힘 구현(TASK-4)과 이 고침을 한 PR 에 두라고 했지만 그 시험 파일은 QA 쓰기 범위(`test/acceptance/**`)이고 TASK-4 는 엔지니어 task 라 한 PR 에 담을 수 없다. 그래서 고침을 이 PR 의 따로 된 커밋 하나에 두어 접힘을 되돌릴 때 TASK-4 머지 커밋과 이 커밋을 함께 revert 하게 한다.

### blocked 사유 (2026-11-03)

멈춘 이유: 메인 루트 설정으로 다시 돌린 게이트가 red 다 (`gate_red`)
재개 조건: 게이트 red 원인을 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #337 (https://github.com/sean5940/crossfate/pull/337) · head 60c685f · 게이트: GATE_VERIFY_RESULT=red checks=5 sha=60c685f9 tree=ef6c77782f8ee5e1a2ae3ea4d0e9a63ec4e73d0a tests=unset · 검증: ultra_verify (2026-11-03)

### blocked 사유 (2026-11-03)

멈춘 이유: 메인 루트 설정으로 다시 돌린 게이트가 red 다 (`gate_red`)
재개 조건: 게이트 red 원인을 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #337 (https://github.com/sean5940/crossfate/pull/337) · head 60c685f · 게이트: GATE_VERIFY_RESULT=red checks=5 sha=60c685f9 tree=ef6c77782f8ee5e1a2ae3ea4d0e9a63ec4e73d0a tests=unset · 검증: ultra_verify (2026-11-03)

### blocked 사유 (2026-11-03)

멈춘 이유: 독립 검토의 차단 finding 이 반증에서 살아남았다 (`review_block`)
재개 조건: 원장 task_verify_blocked 행과 판정 캐시의 차단을 고친 커밋을 올린 뒤 todo 로 되돌린다
근거: PR #337 · head 60c685f · review: {"cached": false, "fallback": "same_runtime", "independence": "process-only", "manifest_sha": "df23e94b957f74c07b5684111b5c5b8086fa5a44da68bdc218b9ecdb1ff25986", "ok": false, "producer": "claude", "producer_source": "actual", "reason": "review_block", "risk": "medium", "runtime": "claude", "slots": ["review/build/s1", "refute/build/0b7276cc306a"], "survivors": ["TASK-epic-20261102-0b|build-enginee… · 검증: sdlc_task_verify (2026-11-03)
