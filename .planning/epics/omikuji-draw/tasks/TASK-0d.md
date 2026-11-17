<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: omikuji-draw
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-omikuji-draw-001, TC-omikuji-draw-002, TC-omikuji-draw-003, TC-omikuji-draw-004, TC-omikuji-draw-005, TC-omikuji-draw-006, TC-omikuji-draw-007, TC-omikuji-draw-008, TC-omikuji-draw-009, TC-omikuji-draw-010, TC-omikuji-draw-011, TC-omikuji-draw-012, TC-omikuji-draw-013, TC-omikuji-draw-014, TC-omikuji-draw-015]
decided-by: [ADR-0035]
input-docs:
  - .planning/epics/omikuji-draw/brief.md
  - .planning/epics/omikuji-draw/context/TASK-0d.md
  - .planning/epics/omikuji-draw/context/TASK-0a.md
  - .planning/epics/omikuji-draw/context/TASK-1.md
  - .planning/epics/omikuji-draw/context/TASK-2.md
  - .planning/epics/omikuji-draw/context/TASK-3.md
related: []
supersedes: null
superseded-by: null
evidence: verify-omikuji-draw-TASK-0d-045c90f1953b
---

# TASK-0d: 테스트 계획의 자동 TC 열다섯을 인수 테스트로 쓰고 시험 환경을 확인하는 env 시험을 두며, 뽑기 화면 등록표 항목으로 바뀔 seo-geo-aeo 공개 주소 기대값을 맞춘다

## 1. 목적

인수 시험 경로는 QA 소유다(Product `pipeline.yaml` `owns.qa.source`). 그래서 lite 에서 TASK-0a 가 맡던 인수 테스트 작성을 이 QA task 가 맡는다. 테스트 계획이 integration 층을 TC 넷(003·005·007·013)에 배정했고(`plan-qa-05`) 공유 설정 파일을 두지 않는 저장소라(테스트 계획 4절) 환경 확인 시험과 앞 에픽 인수 시험 맞춤(테스트 계획 5절)도 이 task 가 한다.

- 연결되는 brief 능력 (Capability): AC-omikuji-draw-001~008 의 인수 테스트, PRD 5절 SEO 의 회귀 보존(테스트 계획 5절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 테스트 계획의 자동 TC 열다섯이 시험 파일로 있고 TC-015 밖은 assertion 으로 red 다. TASK-1 이 `/omikuji` 를 등록표에 넣을 때 seo-geo-aeo 시험이 그 변화를 결함으로 읽지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 인수 테스트(TC 원문은 `context/TASK-1.md`·`context/TASK-2.md`·`context/TASK-3.md` 의 TC 절, 공통 규칙·실행 환경은 `context/TASK-0d.md` 1·2절). 파일은 그 TC 를 `tested-by` 로 가진 구현 task 별로 나눈다(INDEX 「TC 와 파일 배치」 표). 테스트 이름 앞머리에 TC-ID 를 두고 저장소 셋을 도는 TC 는 끝에 `(d1)`·`(file)` 을 붙인다.
    - `integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts`(TC-003·007·013, `// @vitest-environment node`)
    - `test/acceptance/omikuji-draw/task1-draw-panel.test.tsx`(TC-001·002·004·006, `// @vitest-environment jsdom`)
    - `test/acceptance/omikuji-draw/task2-result.test.tsx`(TC-008·009, jsdom)
    - `test/acceptance/omikuji-draw/task2-events.test.tsx`(TC-011·012·014, jsdom)
    - `test/acceptance/omikuji-draw/task2-prior-events.test.tsx`(TC-015, jsdom, `baseline: green`)
    - `integration_test/acceptance/omikuji-draw/task3-result-route.test.ts`(TC-005, node)
    - `test/acceptance/omikuji-draw/task3-draw-event.test.tsx`(TC-010, jsdom)
    - 함께 쓰는 도우미(`fakeDrawServer`·`installMotion`·`seedRecord`·`drawReq`·`clockAt`·`norm`·`pathOf`·`reveal`)는 `test/acceptance/omikuji-draw/support/` 와 `integration_test/acceptance/omikuji-draw/support/` 에 둔다. 도우미는 시험 대상 심볼만 부르고 상수를 견주지 않는다. 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채운 값만 견준다(`plan-qa-07`). 예: `task1-*` 파일은 `ANALYTICS_EVENT_PARAMS` 를 견주지 않는다(이벤트는 TASK-2 가 더한다).
  - env 시험: `integration_test/acceptance/omikuji-draw/env.test.ts`(node), `test/acceptance/omikuji-draw/env.test.tsx`(jsdom). 이름 앞머리는 `env:` 다(TC-ID 를 쓰지 않는다). 보는 것: vitest 가 두 루트를 CIC-0002 명령으로 줍는다, `server-only` 대역이 선다, `sqliteD1()` 을 node 환경에서 부를 수 있다, `renderWithConsent`·`installGtagProbe`·`resetAnalyticsForTest`·`checkoutFlowScreenElement` 를 import 할 수 있다(자리는 `context/TASK-0a.md` 5절), `vi.mock('next/font/google')`·`next/navigation`·`next/headers` 대역이 선다(seo-geo-aeo 시험의 `@/node_modules/next/*.js` 대체 꼴), `IntersectionObserver`·캔버스·`DeviceMotionEvent` 대역을 놓고 걷을 수 있다.
  - seo-geo-aeo 시험 지원(`integration_test/acceptance/seo-geo-aeo/support/public-urls.ts`·`support/page-call.ts`와 등록표 종류·한국어 공개 주소를 글자로 견주는 시험 파일). 맞출 것(테스트 계획 5절, 원문 `context/TASK-0d.md` 3절):
    - 한국어 공개 주소 기대 목록·수에 `pp('ko', '/omikuji')` 하나를 더한다(유형 항목 바로 뒤). `pageCall` 표에 `/omikuji` → `app/[locale]/omikuji/page.tsx` 를 더한다. 영어 수와 다른 종류의 기대값, robots `Disallow` 목록, llms.txt 목록, 본문 골든은 그대로다. 등록표에 항목이 들기 전(TASK-1 전)에는 그 수를 견주는 seo-geo-aeo 시험이 red 다.
    - `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 키 집합을 고정한 인수 시험 단언이 있으면 다섯 이벤트 이름만 더한다.
    - 처리방침 판 목록·문단을 글자로 견주는 인수 시험이 있으면(TASK-0a 기록 V5 (다)) 새 항목만 기대값에 더한다. 옛 판 기대값은 고치지 않는다.
- 명시적 제외 (non-goals): 구현 코드(`apps/web/**`, 엔지니어 소유). device_manual TC(016·017)는 코드로 쓰지 않는다. 앞 에픽의 GA4 시험·홈 시험·본문 골든은 고치지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): seo-geo-aeo 의 영어 기대값·골든, 다른 종류 기대값, 앞 에픽 GA4 시험, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(스텁·공용 값·메모리 저장소·라우트 스텁과 확인 기록이 있어야 시험이 컴파일된다).
- 외부 자원·결정: 테스트 계획 1·2·4·5절. 원문은 `context/TASK-0d.md`, `context/TASK-1.md`·`context/TASK-2.md`·`context/TASK-3.md` 의 TC 절.

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance/omikuji-draw integration_test/acceptance/omikuji-draw` 에서 TC-omikuji-draw-001~014 가 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. import 오류·타입 오류·`TypeError` 로 실패하는 TC 가 0개다. TC-omikuji-draw-015 는 승인된 테스트 계획의 `baseline: green` 이라 통과다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 열넷이 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). 각 TC 의 머리 단언(TASK-0a 가 채운 고정 문구·상수·경로·토큰 상수·문구 풀 성질)은 통과하고 본문 단언에서 실패한다. 단 TC-010·011·012·014 의 `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 머리 단언은 그 TC 를 가진 task(TASK-2·TASK-3, TASK-3 은 TASK-2 에 기댄다)가 채우는 값이라 그 단언에서 실패해도 된다. PR 본문에 TC 별 첫 실패 단언 한 줄씩을 적는다.
- [ ] V3: `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo` 의 실패 시험이 모두 「한국어 `/omikuji` 1건이 등록표·사이트맵·대표 주소에 없다」 는 단언에서만 난다. 본문 골든·영어 기대값·robots·llms.txt 단언의 실패는 0개다. PR 본문에 실패 시험 이름과 첫 실패 단언을 한 줄씩 적는다.
- [ ] V4: `rg -o --no-filename "TC-omikuji-draw-[0-9]{3}" test/acceptance/omikuji-draw integration_test/acceptance/omikuji-draw | sort -u` 의 집합이 frontmatter `authors` 열다섯과 같고 016·017 은 0건이다. `git diff --stat epic/omikuji-draw -- apps` 출력이 비어 있다.
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- 이 task 가 인수 테스트를 쓰는 까닭: lite 규칙은 TASK-0a(엔지니어)가 쓰게 하지만 이 저장소의 인수 시험 경로는 QA 소유다(INDEX N절). 자동 TC 가 열다섯이라 TASK-0p 로 나누지 않는다(스물 이하).
- 이 task 가 seo-geo-aeo 기대값을 먼저 바꾸는 까닭: 등록표에 `/omikuji` 를 넣는 엔지니어 task(TASK-1)는 QA 소유 시험을 고칠 수 없다(sdlc-plan 처리 절차 4, 시험을 고치는 QA task 를 앞에 둔다). 진입 웨이브 동안 CIC-0002 는 비필수라 red 여도 막히지 않는다.
- 테스트 계획 N절 엔지니어 확인 요청 다섯의 답은 `context/TASK-0d.md` 4절이다. 1·2·3 은 구현 task 가 그 꼴을 지키게 각 task 2절에 적었다.
- 남은 위험: 페이지 기본 export 를 `vi.mock`(`next/headers`·`getDrawStore`)과 `vi.setSystemTime` 으로 부를 수 없으면(TC-003 (6)·TC-005 (4)) `BLOCK_REASON=spec_gap` 으로 멈추지 말고 TC 원문의 대체 진입점 문장을 따라 TASK-0a 기록에 적힌 진입점을 쓴다. 기록에 없으면 멈춘다.
