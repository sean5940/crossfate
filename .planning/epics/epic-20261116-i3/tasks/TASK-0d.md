<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-21
last-reviewed: 2026-11-27
status: todo
epic-key: epic-20261116-i3
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-epic-20261116-i3-001, TC-epic-20261116-i3-002, TC-epic-20261116-i3-003, TC-epic-20261116-i3-004, TC-epic-20261116-i3-005, TC-epic-20261116-i3-006, TC-epic-20261116-i3-007, TC-epic-20261116-i3-008, TC-epic-20261116-i3-009, TC-epic-20261116-i3-010]
decided-by: [ADR-0049]
input-docs:
  - .planning/epics/epic-20261116-i3/brief.md
  - .planning/epics/epic-20261116-i3/context/TASK-0d.md
  - .planning/epics/epic-20261116-i3/context/TASK-0a.md
  - .planning/epics/epic-20261116-i3/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 테스트 계획의 TC 열을 인수 테스트로 쓰고, 이 증분이 기준 파일을 다시 뽑아 red 가 된 기존 인수 시험을 고친다(목록 행은 TASK-3 이 쓴다)

## 1. 목적

인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)는 QA 소유다. lite 는 TASK-0a 가 인수 테스트를 쓰게 하지만 엔지니어 PR 이 이 경로를 고치면 `foreign_owned` 라서 이 QA task 가 쓴다. 테스트 계획이 integration 층을 TC 넷(001·004·006·007)에 배정해 테스트 실행 환경 확인 시험도 이 task 가 둔다(`plan-qa-05`). 자동 TC 열 개가 모두 이 task 의 `authors` 다. 스무 개를 넘지 않아 TASK-0p 로 나누지 않는다.

- 연결되는 brief 능력 (Capability): AC-epic-20261116-i3-001~006 의 인수 테스트(테스트 계획 2절, 사본 `context/TASK-0d.md` 2·3절). 테스트 계획 5절 회귀 보존 가운데 이 증분이 기준 파일을 다시 뽑아 깨진 기존 인수 시험 고치기(ADR-0049 2.6 의 `i3-002` 갈래).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 자동 TC 열 개가 시험 파일로 있다. TC-001·004·007·008 은 assertion 으로 red 다. `baseline: green` 인 TC-002·003·005·009·010 은 green 이다. TC-006 은 이 task 가 고친 기존 시험이 목록에 아직 없다는 단언 하나로만 red 다(행은 TASK-3 이 쓴다, 4절 V1).

## 2. 범위

- 영향 모듈·디렉토리 (추정): TC 원문·공통 규칙은 `context/TASK-0d.md` 2·3절이다. TC 하나에 파일 하나이고 테스트 이름 앞머리에 TC-ID 를 둔다.
  - 인수 테스트(새 파일, 이 에픽 디렉터리 `epic-20261116-i3`):
    - `test/acceptance/epic-20261116-i3/regression.test.ts`(TC-002·003, node, 파일마다 `currentSubtypeRegression()` 한 번)
    - `test/acceptance/epic-20261116-i3/node-pin-and-share-hash.test.ts`(TC-005, node)
    - `integration_test/acceptance/epic-20261116-i3/changed-expectations.test.ts`(TC-006, node)
    - `test/acceptance/epic-20261116-i3/result-checkout-events.test.tsx`(TC-009, jsdom)
    - `test/acceptance/epic-20261116-i3/type-page-view-events.test.tsx`(TC-010, jsdom)
    - `integration_test/acceptance/epic-20261116-i3/type-page-overlap.test.ts`(TC-001, node)
    - `integration_test/acceptance/epic-20261116-i3/type-page-ux-key.test.ts`(TC-004, node)
    - `integration_test/acceptance/epic-20261116-i3/reaction-keys.test.ts`(TC-007, node)
    - `test/acceptance/epic-20261116-i3/calc-start.test.tsx`(TC-008, jsdom)
  - 공통 도움(새 파일): 두 루트의 `epic-20261116-i3/support/`. 픽스처 결과 F 도움, 표본 유형별 인원 셈, GA4 대역 머리 단언, `overlapGroups`, TC-004 의 레지스트리 상수 `REG`(값은 `context/TASK-0d.md` 3절. Product 레지스트리 파일을 시험이 읽지 않는다). 앞 증분 `epic-20261116-i2/support/` 의 같은 이름 도움을 읽어 새로 둔다. i2 디렉터리 파일은 아래 기존 시험 고치기 대상 말고 고치지 않는다.
  - env 시험: `integration_test/acceptance/epic-20261116-i3/env.test.ts`(node)와 `test/acceptance/epic-20261116-i3/env.test.tsx`(jsdom). 이름 앞머리는 `env:` 다. 보는 것: vitest 가 두 루트를 CIC-0002 명령으로 줍는다. `vi.mock('server-only', () => ({}))` 가 선다. `resultPageElement` 를 `sqliteD1()` 과 픽스처 결과 F 로 렌더할 수 있다. `installGtagProbe`·`checkoutPageElement`·`observeSubtypeScreen`·`birthPageElement`·`typePageUxKey`·`reactionKeysOfResult` 를 import 할 수 있다.
  - 기존 인수 시험 고치기(`context/TASK-0d.md` 4절 규칙): 대상은 TASK-0a 가 기준 파일을 다시 뽑아 새로 red 가 된 시험이다. `impl/TASK-0a.md` 6절 「인수 시험 재실행」 줄이 센 대상은 `integration_test/acceptance/epic-20261116-i2/reaction-slot.test.ts` 의 TC-epic-20261116-i2-001 하나다. 시작할 때 epic root 에서 인수 시험 전체를 돌려 `impl/TASK-0a.md` 6절 확인 6 의 B red 14건 밖 red 를 다시 센다. 그 목록만 고친다. 항목 수·묶음 모양·문구 단언은 바꾸지 않는다.
  - 고친 시험 목록: PR 본문에 `시험 파일 | 시험 이름 | B 와 달라진 기대값 | 갈래(i3-002) | 증거(비움)` 꼴로 한 줄씩 적는다. TASK-3 이 이 줄로 `acceptance-diff.md` 행을 쓴다.
- 명시적 제외 (non-goals):
  - `.planning/epics/epic-20261116-i3/acceptance-diff.md`(엔지니어 소유. 2026-11-23 PR #827 에서 이 파일 때문에 멈췄다. 행은 TASK-3 이 쓴다).
  - Product 저장소의 모든 파일(2026-11-23 PR #827 이 i2 ADR·화면 명세를 고쳐 `scope_violation` 이 났다. 레지스트리 값은 시험 안 상수로 둔다).
  - 앱·패키지 소스와 `apps/web/test-support/`(엔지니어 소유), 기준 파일·덤프 스크립트(TASK-0a 가 끝냈다).
  - B red 14건(`impl/TASK-0a.md` 6절 확인 6) 고치기. 그 시험은 그대로 두고 TASK-3 이 `pre-red` 행으로 올린다.
  - 아직 글이 바뀌지 않은 유형 페이지·세부형 문장 시험의 기대값. TASK-1·2·3 에서 새로 깨지면 그 task 가 `needs_test_fix` 로 멈춘다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 시험과 골든, e2-e3-54-23 배포 전제 TC, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(done. 스텁·시험 도움·새 기준 파일과 `acceptance-diff.md` 머리 줄이 epic root 에 있다).
- 외부 자원·결정: 테스트 계획 1·2·4·5절(사본 `context/TASK-0d.md`). TASK-0a 확인 기록 `impl/TASK-0a.md` 1절 「시험 작성 task 용 답」 과 6절 확인 1~8(`birthPageElement` 인자 꼴, `setConsent`, 메타 함수 `generateMetadata`, 영어 판에 없는 요소 목록, `zz` 읽기가 한국어로 물러남, probe 가 `page_view` 를 기록하지 않음). `impl/type-page-fix-targets.json`.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/epic-20261116-i3 integration_test/acceptance/epic-20261116-i3` 에서 TC-epic-20261116-i3-001·004·007·008 이 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. TC-002·003·005·009·010 은 통과한다. TC-006 은 이 task 가 기존 시험을 고쳤으면 「목록 밖에서 바뀐 경로」 단언 하나로만 실패하고 그 경로 집합이 이 task 가 고친 기존 시험 파일 집합과 같다. 고친 기존 시험이 없으면 통과한다. import 오류·타입 오류·`TypeError`·`ENOENT` 로 실패하는 TC 가 0개다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 가 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). 각 파일 머리 단언은 통과한다: TC-001 의 `overlapGroups` 거짓 통과 방지, TC-004 의 `REG`·21개 요소, TC-007 의 표본 604·`reactionKeysOfResult.length`, TC-008 의 `sanitizeEventParams`·GA4 대역 1건. 머리 단언이 다른 task 몫 값(`typePageUxKey` 출력, 새 문장, `acceptance-diff.md` 행)을 견주지 않는다. PR 본문에 TC 별 첫 실패 단언을 한 줄씩 적는다.
- [ ] V3: baseline TC 가 거짓 통과하지 않는다. TC-003 머리 단언 (마)(한 칸씩 바꾼 사본 열 가지에서 해당 diff 가 빈 목록이 아님), TC-006 머리 단언(`changedAcceptanceTests` 거짓 통과 사본 셋), TC-009·010 의 GA4 대역 머리 단언(`trackEvent('result_section_view', …)` 1건)이 그 파일에서 돈다. TC-001·003 의 `undivided`·`axis-only` 갈래 대조가 그 갈래 픽스처가 있을 때 실제로 견준다(갈래별로 견준 픽스처 수를 PR 본문에 적는다). TC-008 은 (가)~(바) 여섯 경우를 모두 담는다. TC-005 는 `process.platform` 이 `linux` 이면 해시 견줌을 건너뛰지 않고 CIC-0001 의 Node 판은 단언하지 않는다(테스트 계획 0a4aa2f 판).
- [ ] V4: 기존 인수 시험 고치기가 동작을 바꾸지 않는다. `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261116-i3/**'` 의 실패 목록이 `impl/TASK-0a.md` 6절 확인 6 의 B red 14건과 같다(새로 red 인 시험 0개). PR 본문에 고친 파일·줄과 고치기 전후 단언을 적는다. 2절 「고친 시험 목록」 의 파일 집합이 `git diff --name-only epic/epic-20261116-i3 -- test/acceptance integration_test/acceptance` 에서 이 에픽 디렉터리(`epic-20261116-i3`)를 뺀 목록과 같다. 고칠 곳이 없으면 「해당 없음」 이다.
- [ ] V5: 바뀐 파일이 `test/acceptance/`·`integration_test/acceptance/` 아래뿐이다(`git diff --stat epic/epic-20261116-i3` 출력). `git diff --stat epic/epic-20261116-i3 -- apps packages .github .planning` 출력이 비어 있다. Product 저장소에 이 task 의 커밋이 없다. CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- 테스트 계획 4절은 작성 순서를 baseline TC(002·003·005·006·009·010) 먼저, red TC(001·004·007·008) 나중으로 정했다. 한 PR 안에서 그 순서로 쓴다.
- TC-004·007·008 이 이 task 시점에 green 이면 TASK-0a 가 스텁이 아니라 실제를 넣은 것이다. TC-001 이 green 이면 겹침이 이미 없다(TASK-0a 확인 1 은 로캘마다 위치 420). 시험을 고치지 말고 `BLOCK_REASON=spec_gap` 으로 멈춘다.
- TC-006 이 이 task 에서 red 인 까닭: 테스트 계획은 「시험을 고치는 task 가 목록에 행을 더한다」 고 했으나 목록 파일 경로가 QA 소유가 아니다. 이 계획은 행 쓰기를 엔지니어 TASK-3 에 두었다. TC-006 은 TASK-3 의 `tested-by` 이고 TASK-3 이 행을 쓰면 green 이 된다. red-first 검증이 baseline TC 의 assertion red 를 받지 않으면 이 task 는 `BLOCK_REASON=needs_human` 으로 멈추고 사유에 그 사실을 적는다.
- 이어받기: PR #827(head a29f106)이 남아 있으면 그 가지에서 이어 쓴다. 먼저 Product 파일 변경과 `acceptance-diff.md` 변경을 PR 에서 뺀다.
- 남은 위험: TC-001·003 은 604명 표본을 여러 번 계산한다. TC-001·004 는 유형 페이지 64장을 렌더한다. TC-007 은 604 결과를 저장소에 넣어 세 문맥으로 반응 요청을 보낸다. vitest 기본 제한을 넘으면 그 파일 안에서 시간 제한을 정하고 job 명령은 바꾸지 않는다. 앞 증분 시험(i2 TC-005·007)과 이 증분 TC-001·005 가 같은 것을 두 번 본다. 앞 증분 시험은 B 에서 red 인 i2 TC-005 를 포함해 그대로 둔다.

### blocked 사유 (2026-11-23)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #827 · head a29f106 · scope: {"foreign": [{"evidence": "worker_split", "kind": "cross_epic", "path": "decisions/adr/0045-reaction-slot-and-type-page-overlap.md", "repo": "product"}, {"evidence": "worker_split", "kind": "cross_epic", "path": "epics/epic-20261116-i2/ux/analysis.md", "repo": "product"}, {"evidence": "worker_split", "kind": "cross_epic", "path": "epics/epic-20261116-i2/ux/screens/UX-epic-20261116-i2-01.md", "repo… · 검증: sdlc_task_verify (2026-11-23)

### blocked 사유 (2026-11-23)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 멈춘 이유: `acceptance-diff.md` 가 QA 소유 경로가 아니라 task 가 요구한 변경 목록 행 아홉 줄과 `reaction-slot.test.ts` 기대값 수정을 이 PR 에 둘 수 없다. task Notes 의 멈춤 조건대로 행을 쓸 역할(엔지니어 task 또는 QA 소유 경로 넓히기)을 사람이 정해야 한다. · 세션 26654cd2-6f57-47d1-bac5-cfbafe7b2dec · 기록: ultra_run_one (2026-11-23)

### 재계획 (2026-11-27, S4a 반복 1)

- 두 막힘에 대한 답: `acceptance-diff.md` 행은 엔지니어 TASK-3 이 쓴다. 이 task 는 고친 시험 목록을 PR 본문에만 적는다. Product 파일은 쓰지 않는다. `reaction-slot.test.ts` 기대값 수정은 이 task 범위에 남긴다(QA 소유, `i3-002`).
- 2026-11-23 워커가 적은 「행 아홉 줄」 가운데 `reaction-slot.test.ts` 밖 행은 B red(`pre-red`)로 보인다. 그 행도 TASK-3 이 쓴다.
