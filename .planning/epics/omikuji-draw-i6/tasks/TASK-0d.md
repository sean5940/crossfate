<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-21
last-reviewed: 2026-11-21
status: done
epic-key: omikuji-draw-i6
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-omikuji-draw-i6-001, TC-omikuji-draw-i6-002, TC-omikuji-draw-i6-003, TC-omikuji-draw-i6-004, TC-omikuji-draw-i6-005, TC-omikuji-draw-i6-006, TC-omikuji-draw-i6-007, TC-omikuji-draw-i6-008]
decided-by: [ADR-0048]
input-docs:
  - .planning/epics/omikuji-draw-i6/brief.md
  - .planning/epics/omikuji-draw-i6/context/TASK-0d.md
  - .planning/epics/omikuji-draw-i6/context/TASK-0a.md
  - .planning/epics/omikuji-draw-i6/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
evidence: verify-omikuji-draw-i6-TASK-0d-bedfd9d93320
---

# TASK-0d: 테스트 계획의 자동 TC 여덟(001~008)을 인수 테스트로 쓰고 시험 환경을 확인하는 env 시험을 둔다

## 1. 목적

인수 시험 경로는 QA 소유다(Product `pipeline.yaml` `owns.qa.source`). 그래서 lite 에서 TASK-0a 가 맡던 인수 테스트 작성을 이 QA task 가 맡는다. 테스트 계획이 integration 층을 TC-002 에 배정했다(`plan-qa-05`). 공유 설정 파일을 두지 않는 저장소라 환경 확인 시험도 이 task 가 둔다.

- 연결되는 brief 능력 (Capability): AC-omikuji-draw-i6-001~004 의 자동 TC(테스트 계획 2절 TC-001~008).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 자동 TC 여덟이 시험 파일로 있고 `baseline: green` 여섯(003~008) 밖의 TC(001·002)는 assertion 으로 red 다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 인수 테스트(TC 원문과 공통 규칙은 `context/TASK-0d.md` 1·2·3절). 모두 `test/acceptance/omikuji-draw-i6/` 아래에 둔다(테스트 계획 4절). 테스트 이름 앞머리에 TC-ID 를 둔다. integration 파일은 `// @vitest-environment node`, widget 파일은 `// @vitest-environment jsdom` 을 머리에 둔다.
    - `task1-save-gap.test.tsx`(TC-001, jsdom), `task1-save-gap-verdict.test.ts`(TC-002, node)
    - `task1-share-events.test.tsx`(TC-003·007·008, jsdom), `task1-sound.test.tsx`(TC-004·005, jsdom), `task1-draw-event.test.tsx`(TC-006, jsdom)
    - 함께 쓰는 도우미(소리 대역·iOS 규칙 대역·센서 권한 대역·`pd`·`seed`·`sid`·`fakeServer`·`reveal`·GA4 대역·캔버스·내려받기·클립보드·시스템 공유 대역)와 테스트 안 독립 상수는 `test/acceptance/omikuji-draw-i6/support/` 에 둔다. 앞 증분 `test/acceptance/omikuji-draw-i5/support/` 에서 쓸 수 있는 것은 옮겨 쓴다. 도우미는 시험 대상 심볼만 부르고 상수를 견주지 않는다. 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 가 채우는 값만 견준다. 예: `task1-share-events`·`task1-sound`·`task1-draw-event` 는 `uxKeyI6`·`save-gap.ts` 를 견주지 않는다(`plan-qa-07`).
    - TC-005 는 (가)·(나)·(다)·(라)·(마) 를 각각 따로 `it` 으로 둔다. 이름 앞머리는 모두 `TC-omikuji-draw-i6-005` 이고 끝에 `(가)` 같은 표지를 붙인다. TC-001 도 단계 (1)~(4) 를 따로 `it` 으로 둘 수 있다.
    - 저장 영역 Key 후보 목록은 테스트 계획 1절 「Key 표기와 현재 Key」 를 따른다. 머지본의 실제 값은 TASK-0a 기록(`impl/TASK-0a.md`)이 정한다.
  - env 시험: `test/acceptance/omikuji-draw-i6/env.test.ts`(node), `env.test.tsx`(jsdom). 이름 앞머리는 `env:` 다(TC-ID 를 쓰지 않는다). 보는 것: vitest 가 그 디렉터리를 CIC-0002 명령으로 줍는다, `server-only`·`next/font/local` 대역이 선다, `createOmikujiTestWorld` 가 `memory` 세계를 만들고 걷을 수 있다, 소리 대역(`playLog`·`created`·iOS 규칙)을 놓고 되돌릴 수 있다, `installGtagProbe`·`resetAnalyticsForTest`·`renderWithConsent` 를 import 할 수 있다, `next/navigation` 대역이 선다, `IntersectionObserver`·`localStorage`·`sessionStorage`·캔버스·`navigator.clipboard` 대역을 놓고 걷을 수 있다. 앞 증분 `omikuji-draw-i5/env.test.ts·tsx` 를 옮겨 쓴다.
  - 앞 증분 인수 시험 정리: 저장 영역 여백 클래스를 글자로 단언하는 앞 시험은 없다(S4a 가 Source 에서 `-mt-2` 를 훑어 `OmikujiSaveButton.tsx` 한 줄뿐임을 확인했다). 이 task 는 앞 시험을 고치지 않는다. 새로 생긴 단언이 있으면 그 단언만 새 클래스로 바꾼다(ADR-0048 7절).
- 명시적 제외 (non-goals): 구현 코드와 시험 진입점(`apps/web/**`, 엔지니어 소유. 결함이 보이면 고치지 않고 멈춘다). device_manual TC(009·010·011)는 코드로 쓰지 않는다. 앞 증분 시험의 단언 내용. 골든 파일(이 계획에 없다). 측정 스크립트 실행(CI 에서 돌지 않는다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 증분 TC-omikuji-draw-i5-003~009 단언, 처리방침 시험, 앞 에픽 GA4 시험, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(`uxKeyI6`·`save-gap.ts`·`save-gap-check.ts` 두 함수가 있어야 시험이 컴파일되고 머리 단언이 선다).
- 외부 자원·결정: 테스트 계획 1·2·4·5절. 원문은 `context/TASK-0d.md`. TASK-0a 기록(`impl/TASK-0a.md`)의 확인 항목 답.

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance/omikuji-draw-i6` 에서 TC-omikuji-draw-i6-001·002 가 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. import 오류·타입 오류·`TypeError` 로 실패하는 TC 가 0개다. TC-003·004·005·006·007·008 은 승인된 테스트 계획의 `baseline: green` 이라 통과다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 둘이 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). TC-001 은 (1) 의 세 요소 개수 단언(저장 안내 Key 가 아직 DOM 에 없어 1개가 아니다)과 구조 단언(문서 순서 문단→안내, 부모 간격 규칙 없음, 음수 여백 없음)에서, TC-002 는 상수·여백 함수 확인 뒤 (1) `gapBetween(100, 108)` 과 (4) 빈 배열 판정에서 실패한다. PR 본문에 TC 별 첫 실패 단언을 한 줄씩 적는다.
- [ ] V3: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 이 에픽 밖 시험의 새 실패가 0개다. `git diff --stat epic/omikuji-draw-i6 -- test/acceptance/omikuji-draw test/acceptance/omikuji-draw-i2 test/acceptance/omikuji-draw-i3 test/acceptance/omikuji-draw-i4 test/acceptance/omikuji-draw-i5 test/acceptance/epic-20261119 integration_test/acceptance` 출력이 비어 있다.
- [ ] V4: `rg -o --no-filename "TC-omikuji-draw-i6-[0-9]{3}" test/acceptance/omikuji-draw-i6 | sort -u` 의 집합이 frontmatter `authors` 열(001~008)과 같다. `git diff --stat epic/omikuji-draw-i6 -- apps` 출력이 비어 있다.
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 이 에픽 시험 파일의 옛 Key 는 조각 이어 붙이기로만 적는다(`rg -n "ux\.omikuji_draw_i[345]\.0[12]\.[a-z_]+" test/acceptance/omikuji-draw-i6` 가 0줄).

## N. Notes

- stack_references: `~/.ai-config/references/infra/cloudflare-workers.md`
- 이 task 가 인수 테스트를 쓰는 까닭: lite 규칙은 TASK-0a(엔지니어)가 쓰게 하지만 이 저장소의 인수 시험 경로는 QA 소유다(앞 증분 omikuji-draw-i5 선례). 자동 TC 가 여덟이라 TASK-0p 로 나누지 않는다.
- red-first: 이 task 의 PR 에서 assertion 으로 실패하는 것은 TC-001·002 둘뿐이다(스텁 `saveGapVerdict`·`gapBetween` 과 아직 바뀌지 않은 `OmikujiSaveButton.tsx` 구조 때문). 나머지는 앞 증분이 머지한 동작이라 처음부터 green 이다. 앞 증분 TASK-0d 가 red-first 검사에서 두 번 막혔으니(`red_first_missing`) TC-001 이 요소를 못 찾아 `TypeError` 로 죽지 않게 요소 조회를 단언 안에서 한다.
- 남은 위험: TC-001 이 저장 안내를 찾는 Key(`ux.omikuji_draw_i6.02.save_note`)는 TASK-1 이 달기 전에는 DOM 에 없다. TASK-1 전에는 `expect(...).toHaveLength(1)` 단언으로 실패하게 쓴다(`querySelector` 결과 null 을 바로 쓰지 않는다).
