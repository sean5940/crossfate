<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: omikuji-draw-i3
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-omikuji-draw-i3-001, TC-omikuji-draw-i3-002, TC-omikuji-draw-i3-003, TC-omikuji-draw-i3-004, TC-omikuji-draw-i3-005, TC-omikuji-draw-i3-006, TC-omikuji-draw-i3-007, TC-omikuji-draw-i3-008, TC-omikuji-draw-i3-009, TC-omikuji-draw-i3-010, TC-omikuji-draw-i3-011, TC-omikuji-draw-i3-012, TC-omikuji-draw-i3-013, TC-omikuji-draw-i3-014, TC-omikuji-draw-i3-015, TC-omikuji-draw-i3-016]
decided-by: [ADR-0042]
input-docs:
  - .planning/epics/omikuji-draw-i3/brief.md
  - .planning/epics/omikuji-draw-i3/context/TASK-0d.md
  - .planning/epics/omikuji-draw-i3/context/TASK-0a.md
  - .planning/epics/omikuji-draw-i3/context/TASK-1.md
  - .planning/epics/omikuji-draw-i3/context/TASK-2.md
  - .planning/epics/omikuji-draw-i3/context/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 테스트 계획의 자동 TC 열여섯을 인수 테스트로 쓰고 시험 환경을 확인하는 env 시험을 두며, 앞 증분이 미룬 AC 와 불태우기의 옛 인수 시험을 걷고 남기는 시험에서 불태우기 줄을 빼며 ad-open-global TC-009 기대값을 되돌린다

## 1. 목적

인수 시험 경로는 QA 소유다(Product `pipeline.yaml` `owns.qa.source`). 그래서 lite 에서 TASK-0a 가 맡던 인수 테스트 작성을 이 QA task 가 맡는다. 테스트 계획이 integration 층을 TC 일곱(001·004·005·008·012·015·016)에 배정했고(`plan-qa-05`) 공유 설정 파일을 두지 않는 저장소라 환경 확인 시험과 회귀 보존(테스트 계획 5절)의 시험 옮기기도 이 task 가 한다.

- 연결되는 brief 능력 (Capability): AC-omikuji-draw-i3-001~006 의 인수 테스트, 앞 증분 미룬 AC 시험 이어받기와 회귀 보존(테스트 계획 5절, ADR-0042 2.1 (라)·2.9).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 테스트 계획의 자동 TC 열여섯이 시험 파일로 있고 `baseline: green` 여섯(004·011·012·013·015·016) 밖은 assertion 으로 red 다. 앞 증분 인수 시험에는 끝낸 AC 의 TC(i2-007·013·020)만 남고 불태우기 심볼을 쓰지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 인수 테스트(TC 원문은 `context/TASK-1.md`·`context/TASK-2.md`·`context/TASK-3.md` 의 「TC 원문」 절, 공통 규칙·실행 환경은 `context/TASK-0d.md` 1·2절). 모두 `test/acceptance/omikuji-draw-i3/` 아래에 둔다(테스트 계획 4절). 파일은 그 TC 를 `tested-by` 로 가진 구현 task 별로 나눈다(INDEX 「TC 와 파일 배치」 표). 테스트 이름 앞머리에 TC-ID 를 두고 저장소 둘을 도는 TC 는 끝에 `(sqlite)`·`(file)` 을 붙인다. integration 파일은 `// @vitest-environment node`, widget 파일은 `// @vitest-environment jsdom` 을 머리에 둔다.
    - `task1-server.test.ts`(TC-004·008·012, node), `task1-events.test.tsx`(TC-011·013, jsdom), `task1-sound.test.tsx`(TC-014, jsdom)
    - `task2-result-server.test.ts`(TC-001·005, node), `task2-result.test.tsx`(TC-003, jsdom), `task2-draw-panel.test.tsx`(TC-002·009, jsdom)
    - `task3-share.test.tsx`(TC-006·007, jsdom), `task3-events.test.tsx`(TC-010, jsdom), `task3-legal.test.ts`(TC-015·016, node)
    - 함께 쓰는 도우미(`pd`·`drawReq`·`fakeServer`·`reveal`·`norm`·`squash`·`pathOf`·`shareIdOf`·`leaks`·`firstSentence`·광고 요청 감시·오디오·진동·캔버스·클립보드·시스템 공유 대역)와 테스트 안 독립 상수는 `test/acceptance/omikuji-draw-i3/support/` 에 둔다. 앞 증분 `test/acceptance/omikuji-draw-i2/support/` 에서 쓸 수 있는 것은 옮겨 쓴다. 도우미는 시험 대상 심볼만 부르고 상수를 견주지 않는다. 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채우는 값만 견준다(`plan-qa-07`). 예: `task2-*` 는 소리 상수·`ANALYTICS_EVENT_PARAMS` 의 `reward_*` 를 견주지 않고, `task1-*` 는 저장 이미지 값을 견주지 않는다.
    - TC-016 의 `MINOR_SENTENCE` 는 TASK-0a 기록(`impl/TASK-0a.md` (나))의 글자를 테스트 안 상수로 그대로 둔다. 기록이 「확인 못함」 이면 `git log -p -1 8714abcb -- apps/web/i18n/legal` 의 지워진 줄에서 옮긴다.
  - env 시험: `test/acceptance/omikuji-draw-i3/env.test.ts`(node), `env.test.tsx`(jsdom). 이름 앞머리는 `env:` 다(TC-ID 를 쓰지 않는다). 보는 것: vitest 가 그 디렉터리를 CIC-0002 명령으로 줍는다, `server-only`·`next/font/local` 대역이 선다, `sqliteD1()` 가 `omikuji_draw_shares` 표를 가진다, `createOmikujiTestWorld` 세 `db` 를 만들고 걷을 수 있다, `stubMonetizationMode`·`renderWithConsent`·`installGtagProbe`·`resetAnalyticsForTest` 를 import 할 수 있다, `next/navigation`·`next/headers` 대역이 선다, `IntersectionObserver`·`localStorage`·`sessionStorage`·`HTMLMediaElement.prototype.play`·`navigator.vibrate`·`navigator.clipboard`·`navigator.share`·캔버스 대역을 놓고 걷을 수 있다.
  - 앞 증분 인수 시험 정리(테스트 계획 5절 첫째·둘째 불릿, S4a 가 본 배치는 `context/TASK-0d.md` 3절).
    - `test/acceptance/omikuji-draw-i2/` 에서 지운다: `task2-draw-panel.test.tsx`·`task2-draw-server.test.ts`·`task2-events.test.tsx`·`task2-result.test.tsx`(i2 TC-001·002·003·005·006·012·014·015·018), `task3-burn-server.test.ts`·`task3-burn-ui.test.tsx`(i2 TC-008~011), `task1-events.test.tsx`(i2 TC-016·017·019. 이 계획 TC-011·010 (8)·013 이 이어받는다), 그리고 남는 시험이 쓰지 않게 된 `support/` 파일.
    - `task1-shared-page.test.ts` 에서 i2 TC-004 의 `it` 를 걷고(이 계획 TC-004 가 이어받는다) TC-007·013·020 은 남긴다. 남긴 시험과 `env.test.ts`·`env.test.tsx`·`support/` 에서 불태우기 심볼(`seedOmikujiBurn`·`world.burns`·`burned`·`OMIKUJI_BURNED_PREVIEW_PATH`·`mode` 인자)을 쓰는 줄만 뺀다. TC-020 의 view 키 집합 단언은 `burned` 를 뺀 여덟 칸으로 바꾼다. 그 밖의 단언은 고치지 않는다.
    - 첫 증분(`test/acceptance/omikuji-draw/`·`integration_test/acceptance/omikuji-draw/`)의 TC-omikuji-draw-001~004·007 은 고치지 않는다. 결과 화면 `redirect` 를 기대하는 단언이 남아 있으면 걷는다.
  - ad-open-global TC-009(ADR 2.1 (라)): `test/acceptance/ad-open-global/task2-events.test.tsx` 의 `HEAD_ALLOWED_KEYS` 가 `reward_ad_granted` 허용 키에 `surface` 를 더한 줄(앞 증분 PR #679 의 hunk)과 그 주석을 PR #679 이전 꼴(`REWARD_EVENT_PARAMS` 를 그대로 견줌)로 되돌린다. 그 파일의 다른 `surface` 줄(상세 풀이 갈래의 `reward_offer_view`·`reward_ad_start`)은 고치지 않는다.
  - 이벤트 값 표·해요체 출처 목록·처리방침 판 목록을 글자로 견주는 다른 인수 시험이 있으면 이 증분 항목(불태우기 값·`OMIKUJI_BURN_COPY_KO` 빼기)만 바꾼다. 어느 파일인지는 TASK-0a 기록 (자)를 따르고 없으면 `rg` 로 찾는다.
- 명시적 제외 (non-goals): 구현 코드와 시험 진입점(`apps/web/**`, 엔지니어 소유. 결함이 보이면 고치지 않고 멈춘다). device_manual TC(017·018)는 코드로 쓰지 않는다. seo-geo-aeo·type-intro-pages-32 사이트맵·llms.txt·등록표 시험의 기대값(그대로 둔다). 골든 파일(이 계획에 없다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TC-omikuji-draw-001~004·007 시험, TC-omikuji-draw-i2-007·013·020 의 불태우기 밖 단언, ad-open-global 인수 시험의 상세 풀이 이벤트와 SSV 갈래 기대값, 앞 에픽 GA4 시험, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(스텁·공용 값·시험 세계와 확인 기록이 있어야 시험이 컴파일되고 머리 단언이 선다).
- 외부 자원·결정: 테스트 계획 1·2·4·5절. 원문은 `context/TASK-0d.md`, `context/TASK-1.md`·`context/TASK-2.md`·`context/TASK-3.md` 의 TC 절. 테스트 계획 N절 엔지니어 확인 요청 여덟의 답은 `context/TASK-0d.md` 4절.

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance/omikuji-draw-i3` 에서 TC-omikuji-draw-i3-001·002·003·005·006·007·008·009·010·014 가 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. import 오류·타입 오류·`TypeError` 로 실패하는 TC 가 0개다. TC-004·011·012·013·015·016 은 승인된 테스트 계획의 `baseline: green` 이라 통과다(TC-016 이 red 면 지금 판에 지운 문장이 남은 것이고 그것도 받는다. PR 본문에 남은 문장과 자리를 적는다). env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 열이 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). 각 TC 의 머리 단언 가운데 TASK-0a 가 채운 값(새 문구 다섯·`SHARE_ID_MAX_ATTEMPTS`·`OMIKUJI_SHARE_QUERY`·`SOUND_PREF_KEY`·`OMIKUJI_SOUND_SRC`·기존 문구 상수·`ANALYTICS_EVENT_PARAMS` 의 뽑기 이벤트)은 통과하고 본문 단언에서 실패한다. PR 본문에 TC 별 첫 실패 단언을 한 줄씩 적는다.
- [ ] V3: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 이 에픽 밖 시험의 새 실패가 둘뿐이다. ad-open-global TC-009 의 머리 단언(되돌린 기대값)과 TC-omikuji-draw-i2-020 의 view 키 집합 단언(`burned` 를 뺀 여덟 칸)이다. 둘 다 TASK-1 이 `surface` 키와 `burned` 칸을 걷으면 green 이 된다. TC-omikuji-draw-001~004·007 과 TC-omikuji-draw-i2-007·013, TC-020 의 나머지 단언은 통과한다. PR 본문에 새로 실패한 시험 이름과 첫 실패 단언을 적는다.
- [ ] V4: `rg -o --no-filename "TC-omikuji-draw-i3-[0-9]{3}" test/acceptance/omikuji-draw-i3 | sort -u` 의 집합이 frontmatter `authors` 열과 같다. `rg -n "TC-omikuji-draw-i2-0(0[1-6]|08|09|1[0-2]|1[4-9])" test/acceptance/omikuji-draw-i2` 가 0줄이고 `rg -n "seedOmikujiBurn|OMIKUJI_BURNED_PREVIEW_PATH|world\.burns" test/acceptance/omikuji-draw-i2` 가 0줄이다. `git diff --stat epic/omikuji-draw-i3 -- apps` 출력이 비어 있다.
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- 이 task 가 인수 테스트를 쓰는 까닭: lite 규칙은 TASK-0a(엔지니어)가 쓰게 하지만 이 저장소의 인수 시험 경로는 QA 소유다(INDEX N절). 자동 TC 가 열여섯이라 TASK-0p 로 나누지 않는다(스물을 넘을 때만 나눈다).
- 옛 시험 정리를 이 task 가 하는 까닭: TASK-1 이 불태우기 심볼을, TASK-2 가 결과 라우트 진입점을 바꾸면 옛 시험이 깨지는데 엔지니어 task 는 QA 소유 시험을 고칠 수 없다(sdlc-plan 처리 절차 4). 인수 경로는 `tsconfig` 밖이라 이 PR 과 TASK-1 사이에 CIC-0001 은 영향을 받지 않는다.
- V3 의 새 실패 둘(ad-open-global TC-009, i2 TC-020 의 키 집합)은 TASK-1 이 닫는다. 그 사이 CIC-0002(비필수)가 red 인 것은 정상이다.
- 남은 위험: TC-013 이 쓰는 `checkoutFlowScreenElement` 진입점은 앞 증분 `task1-events.test.tsx` 의 TC-019 가 쓰던 꼴을 옮긴다. Source 에 없으면 `BLOCK_REASON=spec_gap` 으로 멈춘다.
