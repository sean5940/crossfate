<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: done
epic-key: omikuji-draw-i5
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-omikuji-draw-i5-001, TC-omikuji-draw-i5-002, TC-omikuji-draw-i5-003, TC-omikuji-draw-i5-004, TC-omikuji-draw-i5-005, TC-omikuji-draw-i5-006, TC-omikuji-draw-i5-007, TC-omikuji-draw-i5-008, TC-omikuji-draw-i5-009]
decided-by: [ADR-0046]
derived: true
derived-reason: ADR-0046 2.1 의 앞 증분 인수 시험 정리(저장 상태 문단 Key 이름 바꾸기)는 새 요구가 아니라 앞 증분 시험의 유지 작업이다
input-docs:
  - .planning/epics/omikuji-draw-i5/brief.md
  - .planning/epics/omikuji-draw-i5/context/TASK-0d.md
  - .planning/epics/omikuji-draw-i5/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-omikuji-draw-i5-TASK-0d-51f40bbfa3a1
---

# TASK-0d: 테스트 계획의 자동 TC 열을 인수 테스트로 쓰고 시험 환경을 확인하는 env 시험을 두며, 앞 증분 인수 시험의 저장 상태 문단 Key 이름을 i5 로 바꾼다

## 1. 목적

인수 시험 경로는 QA 소유다(Product `pipeline.yaml` `owns.qa.source`). 그래서 lite 에서 TASK-0a 가 맡던 인수 테스트 작성을 이 QA task 가 맡는다. 테스트 계획이 integration 층을 TC 둘(001·002)에 배정했다(`plan-qa-05`). 공유 설정 파일을 두지 않는 저장소라 환경 확인 시험도 이 task 가 둔다. ADR-0046 2.1 의 이름 바꾸기도 QA 소유 경로라 구현 task 앞에서 이 task 가 한다.

- 연결되는 brief 능력 (Capability): AC-omikuji-draw-i5-001~008 의 인수 테스트, 앞 증분 인수 시험의 저장 상태 문단 Key 이름 바꾸기(테스트 계획 5절, ADR-0046 2.1).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 테스트 계획의 자동 TC 열(001~009)이 시험 파일로 있고 `baseline: green` 다섯(004·006·007·008·009) 밖의 TC(001·002·003·005)는 assertion 으로 red 다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 인수 테스트(TC 원문과 공통 규칙은 `context/TASK-0d.md` 1·2·3절). 모두 `test/acceptance/omikuji-draw-i5/` 아래에 둔다(테스트 계획 4절). 파일은 그 TC 를 `tested-by` 로 가진 구현 task 별로 나눈다(INDEX 「TC 와 파일 배치」 표). 테스트 이름 앞머리에 TC-ID 를 둔다. integration 파일은 `// @vitest-environment node`, widget 파일은 `// @vitest-environment jsdom` 을 머리에 둔다.
    - `task1-keys-verses.test.ts`(TC-001·002, node), `task1-save-status.test.tsx`(TC-003, jsdom), `task1-events.test.tsx`(TC-007·008·009, jsdom)
    - `task2-sound.test.tsx`(TC-004·005, jsdom), `task2-draw-event.test.tsx`(TC-006, jsdom)
    - TC-005 는 (가)·(나)·(다)·(라)·(마) 를 각각 따로 `it` 으로 둔다(앞 단계가 막혀도 나머지가 돈다). 이름 앞머리는 모두 `TC-omikuji-draw-i5-005` 이고 끝에 `(가)` 같은 표지를 붙인다.
    - 함께 쓰는 도우미(소리 대역·iOS 규칙 대역·센서 권한 대역·`pd`·`seed`·`sid`·`fakeServer`·`reveal`·`norm`·`pathOf`·GA4 대역·캔버스·내려받기·클립보드·시스템 공유 대역·`endWordOf`)와 테스트 안 독립 상수는 `test/acceptance/omikuji-draw-i5/support/` 에 둔다. 앞 증분 `test/acceptance/omikuji-draw-i4/support/`·`omikuji-draw-i3/support/` 에서 쓸 수 있는 것은 옮겨 쓴다. 도우미는 시험 대상 심볼만 부르고 상수를 견주지 않는다. 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채우는 값만 견준다(`plan-qa-07`). 예: `task2-*` 는 `HYUNG_CLOSING_*`·`MOVED_UX_KEYS`·`uxKeyI5` 를 견주지 않고, `task1-*` 는 소리 대역 성질을 견주지 않는다.
    - TC-001 (2) 의 대상 범위는 `context/TASK-0d.md` 2절 S4a 주를 따른다.
  - env 시험: `test/acceptance/omikuji-draw-i5/env.test.ts`(node), `env.test.tsx`(jsdom). 이름 앞머리는 `env:` 다(TC-ID 를 쓰지 않는다). 보는 것: vitest 가 그 디렉터리를 CIC-0002 명령으로 줍는다, `server-only`·`next/font/local` 대역이 선다, `createOmikujiTestWorld` 가 `memory` 세계를 만들고 걷을 수 있다, 소리 대역(`playLog`·`created`·iOS 규칙)을 놓고 되돌릴 수 있다, `installGtagProbe`·`resetAnalyticsForTest`·`renderWithConsent` 를 import 할 수 있다, `next/navigation` 대역이 선다, `IntersectionObserver`·`localStorage`·`sessionStorage`·캔버스·`navigator.clipboard` 대역을 놓고 걷을 수 있다, `hyungPoolWithClosings(["있어요","좋아요"])` 가 풀을 낸다.
  - 앞 증분 인수 시험 이름 바꾸기(`context/TASK-0d.md` 5절). 단언 내용은 고치지 않는다. 대상은 저장 상태 문단 Key 를 읽는 곳(`omikuji-draw-i3/task3-share.test.tsx`·`omikuji-draw-i4/task1-save-image.test.tsx`)이다. 이 바꾸기로 그 시험은 TASK-1 이 Key 를 옮기기 전까지 CIC-0002 에서 red 가 된다(비필수, 정상).
- 명시적 제외 (non-goals): 구현 코드와 시험 진입점(`apps/web/**`, 엔지니어 소유. 결함이 보이면 고치지 않고 멈춘다). device_manual TC(010·011·012)는 코드로 쓰지 않는다. 앞 증분 시험의 단언 내용. 골든 파일(이 계획에 없다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 증분 TC-omikuji-draw-i4-004·007·008·009·010 단언, 처리방침 시험, 앞 에픽 GA4 시험, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(`uxKeyI5`·`MOVED_UX_KEYS`·`hyungPoolWithClosings` 가 있어야 시험이 컴파일되고 머리 단언이 선다).
- 외부 자원·결정: 테스트 계획 1·2·4·5절. 원문은 `context/TASK-0d.md`. TASK-0a 기록(`impl/TASK-0a.md`)의 확인 항목 답.

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance/omikuji-draw-i5` 에서 TC-omikuji-draw-i5-001·002·003 이 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. TC-005 는 (다) 가 assertion 으로 실패한다(나머지 `it` 은 통과해도 된다). import 오류·타입 오류·`TypeError` 로 실패하는 TC 가 0개다. TC-004·006·007·008·009 는 승인된 테스트 계획의 `baseline: green` 이라 통과다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 넷이 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). TC-001 은 (1)(2) 가, TC-002 는 상수 확인 뒤 (1)(5) 가 통과하고 TC-001 (3)·TC-002 (2)(4)·TC-003·TC-005 (다) 의 본문 단언에서 실패한다. PR 본문에 TC 별 첫 실패 단언을 한 줄씩 적는다.
- [ ] V3: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 이 에픽 밖 시험의 새 실패는 저장 상태 문단 Key 를 읽는 앞 증분 시험(`omikuji-draw-i3/task3-share`·`omikuji-draw-i4/task1-save-image` 의 해당 `it`)뿐이다. PR 본문에 새로 실패한 시험 이름과 첫 실패 단언을 적고 모두 `save_status` Key 단언이어야 한다. `git diff epic/omikuji-draw-i5 -- test/acceptance/omikuji-draw-i3 test/acceptance/omikuji-draw-i4 integration_test/acceptance` 의 변경 줄이 `save_status` Key 문자열뿐이다.
- [ ] V4: `rg -o --no-filename "TC-omikuji-draw-i5-[0-9]{3}" test/acceptance/omikuji-draw-i5 | sort -u` 의 집합이 frontmatter `authors` 열과 같다. `git diff --stat epic/omikuji-draw-i5 -- apps` 출력이 비어 있다.
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 이 에픽 시험 파일(옛 Key 를 조각 이어 붙이기로만 적는다)은 TASK-1 의 소스 훑기 시험이 훑는 대상에서 스스로 걸리지 않는다(`rg -n "ux\.omikuji_draw_i3\.02\.save_status|ux\.omikuji_draw\.01\.hold_button" test integration_test` 가 0줄).

## N. Notes

- stack_references: `~/.ai-config/references/infra/cloudflare-workers.md`
- 이 task 가 인수 테스트를 쓰는 까닭: lite 규칙은 TASK-0a(엔지니어)가 쓰게 하지만 이 저장소의 인수 시험 경로는 QA 소유다. 자동 TC 가 아홉이라 TASK-0p 로 나누지 않는다.
- 이름 바꾸기를 이 task 가 하는 까닭: TASK-1 이 Key 를 옮기면 앞 증분 인수 시험이 깨지는데 엔지니어 task 는 QA 소유 시험을 고칠 수 없다. ADR 2.1 은 「같은 변경」 이라 적었지만 소유 경로 때문에 앞 task 로 옮겼다(sdlc-plan 처리 절차 4).
- 남은 위험: TC-003 의 저장 실패 진입점(`toBlob` 이 `null`)과 TC-009 의 `checkoutFlowScreenElement` 는 앞 증분 시험 도우미가 쓰던 꼴을 옮긴다. Source 에 없으면 `BLOCK_REASON=spec_gap` 으로 멈춘다. TC-001 (2) 는 S4a 주대로 범위를 넓힌다.

### blocked 사유 (2026-11-19)

멈춘 이유: 인수 테스트가 assertion 실패로만 red 가 아니거나 테스트가 없는 TC 가 있거나 --exclude-tags acceptance 실행이 green 이 아니다 (`red_first_missing`)
재개 조건: 인수 테스트를 assertion 실패로 red 가 되게 고치고 나머지 테스트를 green 으로 맞춘 뒤 todo 로 되돌린다
근거: PR #760 · head c8314f7 · tests: {"counts": {"TC-omikuji-draw-i5-001": 3, "TC-omikuji-draw-i5-002": 6, "TC-omikuji-draw-i5-003": 1, "TC-omikuji-draw-i5-004": 1, "TC-omikuji-draw-i5-005": 5, "TC-omikuji-draw-i5-006": 3, "TC-omikuji-draw-i5-007": 6, "TC-omikuji-draw-i5-008": 2, "TC-omikuji-draw-i5-009": 3}, "exclude_green": true, "exclude_run": 5556, "load_errors": [], "mode": "red_first", "preserved": ["TC-omikuji-draw-i5-004", "T… · 검증: sdlc_task_verify (2026-11-19)

### blocked 사유 (2026-11-19)

멈춘 이유: 메인 루트 설정으로 다시 돌린 게이트가 red 다 (`gate_red`)
재개 조건: 게이트 red 원인을 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #760 (https://github.com/sean5940/crossfate/pull/760) · head 51f40bb · 게이트: GATE_VERIFY_RESULT=red checks=5 sha=51f40bbf tree=f6879d913d882a855bacebeb31f87c1447047191 tests=unset · 실패: gate: corepack pnpm build · 검증: ultra_verify (2026-11-19)

### blocked 사유 (2026-11-19)

멈춘 이유: 워커가 런타임 도구(SDK·네트워크·권한)를 쓰지 못했거나 risk:high 검토에 필요한 교차 런타임을 쓸 수 없다 (`runtime_unavailable`)
재개 조건: 런타임 환경을 고친 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=runtime_unavailable · 워커가 적은 이유: 마지막 줄 직전 이유: 게이트 `build` 단계가 asdf 심의 `pnpm` 부재(nodejs 22.23.4 설치본)로 실패하며, 코드나 QA 소유 범위로 고칠 수 없다. · 세션 8a07deb1-257f-4414-a2d5-84ce3a250822 · 기록: ultra_run_one (2026-11-19)
