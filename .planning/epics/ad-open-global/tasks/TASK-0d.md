<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: ad-open-global
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-ad-open-global-001, TC-ad-open-global-002, TC-ad-open-global-003, TC-ad-open-global-004, TC-ad-open-global-005, TC-ad-open-global-006, TC-ad-open-global-007, TC-ad-open-global-008, TC-ad-open-global-009, TC-ad-open-global-010]
decided-by: [ADR-0037]
input-docs:
  - .planning/epics/ad-open-global/brief.md
  - .planning/epics/ad-open-global/context/TASK-0d.md
  - .planning/epics/ad-open-global/context/TASK-0a.md
  - .planning/epics/ad-open-global/context/TASK-1.md
  - .planning/epics/ad-open-global/context/TASK-2.md
  - .planning/epics/ad-open-global/context/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 테스트 계획의 자동 TC 열을 인수 테스트로 쓰고 시험 환경을 확인하는 env 시험을 두며, 이벤트 키 집합·해요체 출처·유료 안내 자리 값을 글자로 견주는 앞 에픽 인수 시험 기대값에 이 에픽 항목만 더한다

## 1. 목적

인수 시험 경로는 QA 소유다(Product `pipeline.yaml` `owns.qa.source`). 그래서 lite 에서 TASK-0a 가 맡던 인수 테스트 작성을 이 QA task 가 맡는다. 테스트 계획이 integration 층을 TC 여섯(001·003·005·006·008·010)에 배정했고(`plan-qa-05`) 공유 설정 파일을 두지 않는 저장소라 환경 확인 시험과 앞 에픽 인수 시험 맞춤(테스트 계획 5절)도 이 task 가 한다.

- 연결되는 brief 능력 (Capability): AC-ad-open-global-001~008 의 인수 테스트, 결제 모드 회귀 보존(테스트 계획 5절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 테스트 계획의 자동 TC 열이 시험 파일로 있고 TC-001 밖은 assertion 으로 red 다. 구현 task 가 이벤트·`PaidSlotContent` 값을 더할 때 앞 에픽 인수 시험이 그 변화를 결함으로 읽지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 인수 테스트(TC 원문은 `context/TASK-1.md`·`context/TASK-2.md`·`context/TASK-3.md` 의 TC 절, 공통 규칙·실행 환경은 `context/TASK-0d.md` 1·2절). 파일은 그 TC 를 `tested-by` 로 가진 구현 task 별로 나눈다(INDEX 「TC 와 파일 배치」 표). 테스트 이름 앞머리에 TC-ID 를 두고 저장소 셋을 도는 TC 는 끝에 `(d1)`·`(file)` 을 붙인다.
    - `integration_test/acceptance/ad-open-global/task1-reward-counts.test.ts`(TC-010, `// @vitest-environment node`)
    - `test/acceptance/ad-open-global/task2-panel.test.tsx`(TC-004·007, `// @vitest-environment jsdom`)
    - `test/acceptance/ad-open-global/task2-events.test.tsx`(TC-009, jsdom)
    - `integration_test/acceptance/ad-open-global/task3-pay-mode.test.ts`(TC-001, node, `baseline: green`. 이 에픽 새 모듈을 import 하지 않는다)
    - `integration_test/acceptance/ad-open-global/task3-screens.test.ts`(TC-003·005·006·008, node)
    - `test/acceptance/ad-open-global/task3-offer.test.tsx`(TC-002, jsdom)
    - 함께 쓰는 도우미(`adReq`·`ssv`·`openWithAd`·`clockAt`·`fakeAdServer`·`reveal`·`norm`·`bodyText`·`STORES`)는 `test/acceptance/ad-open-global/support/` 와 `integration_test/acceptance/ad-open-global/support/` 에 둔다. 도우미는 시험 대상 심볼만 부르고 상수를 견주지 않는다. 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채운 값만 견준다(`plan-qa-07`). 예: `task2-panel` 은 `ANALYTICS_EVENT_PARAMS` 를 견주지 않고, `task1-*`·`task3-*` 는 컴포넌트·이벤트 값을 견주지 않는다.
  - env 시험: `integration_test/acceptance/ad-open-global/env.test.ts`(node), `test/acceptance/ad-open-global/env.test.tsx`(jsdom). 이름 앞머리는 `env:` 다(TC-ID 를 쓰지 않는다). 보는 것: vitest 가 두 루트를 CIC-0002 명령으로 줍는다, `server-only` 대역이 선다, `sqliteD1()` 과 WebCrypto `crypto.subtle` 의 ECDSA P-256 을 node 환경에서 부를 수 있다, `createTestSsvSigner`·`fakeRewardedAdDriver`·`adModeEnv`·`createMemoryAdUnlockStore`·`renderWithConsent`·`installGtagProbe`·`resetAnalyticsForTest` 를 import 할 수 있다, `next/navigation` 대역이 선다, `IntersectionObserver`·`sessionStorage` 대역을 놓고 걷을 수 있다.
  - 앞 에픽 인수 시험 맞춤(테스트 계획 5절, 원문과 S4a 주는 `context/TASK-0d.md` 3절): `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 키 집합을 고정한 인수 시험 단언에 네 이벤트 이름(`reward_offer_view`·`reward_ad_start`·`reward_ad_granted`·`reward_ad_unavailable`)만, 해요체 출처 목록을 글자로 견주는 인수 시험에 `adUnlock.*` 만, `PaidSlotContent` 값 목록을 고정한 인수 시험에 `'reward_card'` 만 더한다. 어느 시험 파일인지는 TASK-0a 기록(`impl/TASK-0a.md` (자))을 따르고 없으면 `rg` 로 찾는다.
- 명시적 제외 (non-goals): 구현 코드와 시험 대역(`apps/web/**`, 엔지니어 소유. 결함이 보이면 고치지 않고 멈춘다). 앞 에픽 결제 화면·판매 분기·결과 화면 순서 인수 시험의 기대값(그대로 둔다). 골든 파일(이 계획에 없다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 시험의 결제 모드 기대값, 앞 에픽 GA4 시험, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(스텁·공용 값·메모리 저장소·요청 처리기·시험 대역과 확인 기록이 있어야 시험이 컴파일된다).
- 외부 자원·결정: 테스트 계획 1·2·4·5절. 원문은 `context/TASK-0d.md`, `context/TASK-1.md`·`context/TASK-2.md`·`context/TASK-3.md` 의 TC 절.

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance/ad-open-global integration_test/acceptance/ad-open-global` 에서 TC-ad-open-global-002~010 이 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. import 오류·타입 오류·`TypeError` 로 실패하는 TC 가 0개다. TC-ad-open-global-001 은 승인된 테스트 계획의 `baseline: green` 이라 통과다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 아홉이 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). 각 TC 의 머리 단언(TASK-0a 가 채운 고정 문구·상수·`adModeEnv`·`hasSettledPurchase`·`AD_REWARD_COUNT_COLUMNS`)은 통과하고 본문 단언에서 실패한다. 단 TC-009 의 `ANALYTICS_EVENT_PARAMS` 머리 단언은 그 TC 를 가진 TASK-2 가 채우는 값이라 그 단언에서 실패해도 된다. PR 본문에 TC 별 첫 실패 단언 한 줄씩을 적는다.
- [ ] V3: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 이 에픽 밖 시험의 실패가 이 PR 이 더한 기대값(네 이벤트 이름·`adUnlock.*`·`'reward_card'`)에서만 난다. 그 밖의 앞 에픽 시험 실패는 epic root 와 같은 수다(이 PR 이 늘리지 않는다). PR 본문에 새로 실패한 시험 이름과 첫 실패 단언을 한 줄씩 적는다.
- [ ] V4: `rg -o --no-filename "TC-ad-open-global-[0-9]{3}" test/acceptance/ad-open-global integration_test/acceptance/ad-open-global | sort -u` 의 집합이 frontmatter `authors` 열과 같다. `rg -n "server/ad-unlock|components/ad-unlock|test-support/ad-unlock" integration_test/acceptance/ad-open-global/task3-pay-mode.test.ts` 가 0줄이다. `git diff --stat epic/ad-open-global -- apps` 출력이 비어 있다.
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- 이 task 가 인수 테스트를 쓰는 까닭: lite 규칙은 TASK-0a(엔지니어)가 쓰게 하지만 이 저장소의 인수 시험 경로는 QA 소유다(INDEX N절). 자동 TC 가 열이라 TASK-0p 로 나누지 않는다(스물 이하).
- 이 task 가 앞 에픽 인수 시험 기대값을 먼저 바꾸는 까닭: 이벤트·`PaidSlotContent` 를 더하는 엔지니어 task(TASK-2)는 QA 소유 시험을 고칠 수 없다(sdlc-plan 처리 절차 4, 시험을 고치는 QA task 를 앞에 둔다). 진입 웨이브 동안 CIC-0002 는 비필수라 red 여도 막히지 않는다.
- 테스트 계획 N절 엔지니어 확인 요청 아홉의 답은 `context/TASK-0d.md` 4절이다. TASK-0a 기록을 따르는 항목은 그 기록이 나온 뒤 이 task 가 돈다(deps).
- 남은 위험: TASK-0a 기록에 시드 도우미·사이트 공통 틀 표지가 없으면(`impl/TASK-0a.md` (다)·(사)) Source 에서 찾아 쓰고 PR 본문에 적는다. Source 에도 없으면 `BLOCK_REASON=spec_gap` 으로 멈춘다.
