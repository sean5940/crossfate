<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-28
last-reviewed: 2026-11-28
status: done
epic-key: result-expectation-gap-2
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-result-expectation-gap-2-001, TC-result-expectation-gap-2-002, TC-result-expectation-gap-2-003, TC-result-expectation-gap-2-004, TC-result-expectation-gap-2-005, TC-result-expectation-gap-2-007, TC-result-expectation-gap-2-009]
decided-by: [ADR-0054]
input-docs:
  - .planning/epics/result-expectation-gap-2/brief.md
  - .planning/epics/result-expectation-gap-2/context/TASK-0d.md
  - .planning/epics/result-expectation-gap-2/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-2-TASK-0d-55c28ce19947
---

# TASK-0d: 테스트 계획의 자동 TC 일곱을 인수 테스트로 쓰고, 결과 본문 순서·두 단에 기대는 기존 인수 시험을 순서 상수와 Key 로 고친다

## 1. 목적

인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)는 QA 소유다. lite 는 TASK-0a 가 인수 테스트를 쓰게 하지만 엔지니어 PR 이 이 경로를 고치면 `foreign_owned` 라 이 QA task 가 쓴다. 테스트 계획이 integration 층을 배정해 테스트 실행 환경 확인 시험도 이 task 가 둔다(`plan-qa-05`). 두 가지 일이다. (가) TC-001·002·003·004·005·007·009 를 쓴다. (나) TASK-2 가 순서·두 단 판정을 바꿔도 뜻이 같은 기존 시험이 green 으로 남게 미리 고친다(ADR-0054 2.6).

- 연결되는 brief 능력 (Capability): AC-result-expectation-gap-2-001~005·007 의 인수 테스트(사본 `context/TASK-0d.md` 1~3절). ADR-0054 2.6 기존 시험 맞추기(같은 파일 4절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. TC-001·004·005·009 는 assertion 으로 red 다. `baseline: green` 인 TC-002·003·007 은 green 이다. 고친 기존 시험은 지금 판에서 green 이고 TASK-2 뒤에도 같은 뜻으로 선다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). TC 하나에 파일 하나이고 테스트 이름 앞머리에 TC-ID 를 둔다. 작성 순서는 테스트 계획 4절대로 baseline TC 먼저다.
  - `test/acceptance/result-expectation-gap-2/paid-slot-entry.test.ts`(TC-002, node)
  - `test/acceptance/result-expectation-gap-2/paid-slot-golden.test.ts`(TC-003, node)
  - `test/acceptance/result-expectation-gap-2/events.test.tsx`(TC-007, jsdom)
  - `test/acceptance/result-expectation-gap-2/body-order.test.ts`(TC-001, node)
  - `test/acceptance/result-expectation-gap-2/service-name-line.test.ts`(TC-005, node)
  - `integration_test/acceptance/result-expectation-gap-2/wide-layout.test.ts`(TC-004, node, 실제 브라우저)
  - `integration_test/acceptance/result-expectation-gap-2/fortune-top.test.ts`(TC-009, node, 실제 브라우저)
  - 공통 도움: 두 루트의 `result-expectation-gap-2/support/`(픽스처 P1·P2, 브라우저 문맥, 언어 판 대체, GA4 대역 머리 단언, 「접힌 영역」 판정, Key 상수). 인자 꼴과 자리는 TASK-0a 확인 9·10 이다.
  - env 시험: `integration_test/acceptance/result-expectation-gap-2/env.test.ts`(node)와 `test/acceptance/result-expectation-gap-2/env.test.tsx`(jsdom). 이름 앞머리는 `env:` 다. vitest 가 두 루트를 CIC-0002 명령으로 줍는지, `vi.mock('server-only', () => ({}))` 가 서는지, 6절 심볼·`installGtagProbe`·`checkoutPageElement`·`streamRouteForTest`·`seedPurchaseForTest` 를 import 할 수 있는지 본다. integration 쪽 env 시험은 `measureResultLayoutForTest` 를 한 번 불러 Chromium 과 시험용 앱 서버가 서는지 본다(TC-004·009 가 브라우저 기동 실패로 서지 않게).
  - 기존 시험 맞추기(`context/TASK-0d.md` 4절 규칙): TASK-0a 확인 7 목록에서 출발한다. 순서 단언은 `RESULT_BODY_CHILD_ORDER` 를, 두 단 기대값은 `resultBodyLayout` 을 import 해 계산한다. 통째 마크업 단언은 Key 로 찾아 견준다. 옛 TC-035 (3)은 `countFoldedOutChunks` 로 다시 쓴다. TC-global-launch-023 은 이 에픽 `data-ux-key` 를 떼지 않는다. 고친 목록은 `test/acceptance/result-expectation-gap-2/legacy-rewrites.md` 에 쓴다.
- 명시적 제외 (non-goals): 앱·패키지 소스와 `apps/web/test-support/`(엔지니어 소유, TASK-0a·2). 골든 파일과 덤프 스크립트(TASK-0a). TC-006(TASK-3, `context/TASK-3.md` 2절). 시험 이름·주석이 앞 에픽 AC 의 「유형 먼저」·「열람 결과는 한 단」 을 문장으로 박은 기존 시험(고치지 않고 목록에 남긴다). `impl/baseline-red.json` 에 든 epic root 의 red 고치기. Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 유료 안내 자리 안·결제 화면·고정 구매 막대·반응 항목·시기 특징·궁합·그룹·공유·GA4 동의 시험(기대값을 고치지 않는다), 옛 골든 `test/acceptance/result-expectation-gap/__golden__/`, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(6절 심볼·시험 도움·골든·확인 기록·`impl/baseline-red.json`).
- 외부 자원·결정: 테스트 계획 1·2·4·5절과 ADR-0054 2.6(사본 `context/TASK-0d.md`). TASK-0a 확인 기록 `impl/TASK-0a.md`(B, 확인 7·9·10·11). 워커 머신의 Playwright Chromium.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/result-expectation-gap-2 integration_test/acceptance/result-expectation-gap-2` 에서 TC-result-expectation-gap-2-001·004·005·009 가 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. TC-002·003·007 은 통과한다(승인된 테스트 계획의 `baseline: green`). import 오류·타입 오류·`TypeError`·`ENOENT`·브라우저 기동 실패로 서는 TC 가 0개다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 가 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). 각 파일 머리 단언은 통과한다: Key 상수와 `ux-key-2.ts` 의 일치, TC-005 의 `getResultServiceName` 두 판 빈 문자열 아님과 지연 조각의 `loading_indicator`, TC-004·009 의 첫 측정 rect null 아님. 머리 단언이 다른 task 몫 값(바뀐 순서, `resultBodyGridRows` 값, 서비스 이름 줄 요소)을 견주지 않는다. PR 본문에 TC 별 첫 실패 단언을 한 줄씩 적는다.
- [ ] V3: baseline TC 가 거짓 통과하지 않는다. TC-001 의 손 조각(`type_block` 이 첫 자식이면 판정 함수가 실패를 냄), TC-003 의 `normalizePaidSlotMarkup` 거짓 통과 방지 둘과 `sourceCommit` 대조(B 는 `impl/TASK-0a.md` 값), TC-007 의 GA4 대역 머리 단언(`result_section_open` 1건)이 그 파일에서 돈다. TC-002·003 이 P1·P2 와 두 문맥을 실제로 렌더한다(렌더 수를 PR 본문에 적는다).
- [ ] V4: 기존 시험 맞추기가 동작을 바꾸지 않는다. `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/result-expectation-gap-2/**'` 의 실패 이름이 모두 `.planning/epics/result-expectation-gap-2/impl/baseline-red.json` 의 `failures` 안에 있다(새로 red 인 시험 0개). `git diff --name-only epic/result-expectation-gap-2 -- test/acceptance integration_test/acceptance` 에서 이 에픽 디렉터리를 뺀 파일 집합이 `legacy-rewrites.md` 의 `시험 파일` 칸 집합에 든다. 고친 순서 단언 파일마다 `RESULT_BODY_CHILD_ORDER` import 줄이 있다(PR 본문에 파일별로 적는다). 「고치지 않음(상류 확인)」 행이 있으면 PR 본문 첫머리에 그 목록을 적는다.
- [ ] V5: 바뀐 파일이 `test/acceptance/`·`integration_test/acceptance/` 아래뿐이다. `git diff --stat epic/result-expectation-gap-2 -- apps packages .github .planning` 출력이 비어 있다. CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- TC-001·004·005·009 가 이 task 시점에 green 이면 시험을 고치지 말고 `BLOCK_REASON=spec_gap` 으로 멈춘다. TC-004 는 폭 1023·375 순서 단언에서, TC-009 는 폭 375 에서 red 여야 한다(옛 TASK-25 두 단 배치가 폭 1024 이상에서는 보이는 순서를 이미 요약 먼저로 바꿨을 수 있다). TC-009 가 폭 375 에서도 green 이면 같은 사유로 멈춘다.
- TC-002·003·007 이 red 면 시험을 비틀지 말고 `BLOCK_REASON=spec_gap` 으로 멈춘다. 검증은 S3 승인본의 `baseline: green` 칸만 읽는다.
- TC-003 의 B 상수는 `impl/TASK-0a.md` 「확인 기록」 의 B 를 옮긴다. 골든 파일 첫 줄과 같아야 한다.
- TC-004·009 는 실제 브라우저를 띄운다. 시험 시간이 기본 제한을 넘으면 그 파일 안에서 정하고 job 명령은 바꾸지 않는다.
- 기존 시험 가운데 시험 이름·주석이 앞 에픽 AC 의 「유형 먼저」 를 문장으로 박은 것은 멈추지 않고 목록에 남긴다. 그 시험은 TASK-2 뒤 red 가 된다. ADR-0054 상류 확인 요청 「앞 에픽 AC 의 유형 먼저 문장」 은 사람이 연다(INDEX N절 사람 대기 3).
- 남은 위험: TC 일곱과 기존 시험 맞추기를 한 세션(3600초)에 못 끝낼 수 있다. baseline TC 와 env 시험부터 커밋하고 이어받게 PR 에 적는다.

### 검토 지적 재작업 (2026-11-28)

무슨 일: 독립 검토의 차단 finding 이 반증에서 살아남았다. 막지 않고 task 를 todo 로 되돌렸다(재작업 1/2회째)
다음: 이 task 를 집은 워커가 열린 PR #906 가지를 이어 받아 아래 지적을 고친 커밋을 push 한다. 지적이 구현 문서·PR 본문의 기록과 실제가 어긋난다는 것이면 기록을 사실대로 고친다. 지적이 틀렸다고 판단하면 코드를 바꾸지 말고 구현 문서 6절에 반박 근거(파일·줄·명령 출력)를 적은 커밋을 push 한다
근거: PR #906 · head 6dedf8c · 검증: sdlc_task_verify (2026-11-28)
- F1 · build-engineer-01 · 차단 · 문서결함
  V3 는 이렇게 요구한다: 「TC-002·003 이 P1·P2 와 두 문맥을 실제로 렌더한다」. 그런데 test/acceptance/result-expectation-gap-2/paid-slot-golden.test.ts:1301-1308 은 `const { p1 } = await loadFixtures();` 다음에 `renderResult(locale, p1, purchase, "creator")` 만 돈다. 실제 렌더는 언어 판 2 × 상태 3 = 6이다(1344 `toBe(6)`). P2(R_SECOND)와 다른 브라우저 문맥은 한 번도 렌더하지 않는다. impl/TASK-0d.md 「task 와 다르게 간 결정」 은 P1·P2 를 다른 픽스처로 갈음한 이유만 적었다. TC-003 이 P2 와 두 문맥을 빼고 대표 결과·창작자 문맥 하나로 줄인 이유는 적지 않았다. 그래서 다른 문맥이나 P2 에서 유료 안내 자리 안쪽 마크업이 바뀌어도 이 시험은 잡지 못한다.

### blocked 사유 (2026-11-28)

멈춘 이유: 인수 테스트가 assertion 실패로만 red 가 아니거나 테스트가 없는 TC 가 있거나 --exclude-tags acceptance 실행이 green 이 아니다 (`red_first_missing`)
재개 조건: 인수 테스트를 assertion 실패로 red 가 되게 고치고 나머지 테스트를 green 으로 맞춘 뒤 todo 로 되돌린다
근거: PR #906 · head f0c3788 · tests: {"counts": {"TC-result-expectation-gap-2-001": 1, "TC-result-expectation-gap-2-002": 1, "TC-result-expectation-gap-2-003": 1, "TC-result-expectation-gap-2-004": 1, "TC-result-expectation-gap-2-005": 1, "TC-result-expectation-gap-2-007": 1, "TC-result-expectation-gap-2-009": 1}, "exclude_green": true, "exclude_run": 6308, "load_errors": [], "mode": "red_first", "preserved": ["TC-result-expectation-… · 검증: sdlc_task_verify (2026-11-28)
