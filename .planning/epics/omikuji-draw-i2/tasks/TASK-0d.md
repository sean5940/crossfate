<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: omikuji-draw-i2
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-omikuji-draw-i2-001, TC-omikuji-draw-i2-002, TC-omikuji-draw-i2-003, TC-omikuji-draw-i2-004, TC-omikuji-draw-i2-005, TC-omikuji-draw-i2-006, TC-omikuji-draw-i2-007, TC-omikuji-draw-i2-008, TC-omikuji-draw-i2-009, TC-omikuji-draw-i2-010, TC-omikuji-draw-i2-011, TC-omikuji-draw-i2-012, TC-omikuji-draw-i2-013, TC-omikuji-draw-i2-014, TC-omikuji-draw-i2-015, TC-omikuji-draw-i2-016, TC-omikuji-draw-i2-017, TC-omikuji-draw-i2-018, TC-omikuji-draw-i2-019, TC-omikuji-draw-i2-020]
decided-by: [ADR-0041]
input-docs:
  - .planning/epics/omikuji-draw-i2/brief.md
  - .planning/epics/omikuji-draw-i2/context/TASK-0d.md
  - .planning/epics/omikuji-draw-i2/context/TASK-0a.md
  - .planning/epics/omikuji-draw-i2/context/TASK-1.md
  - .planning/epics/omikuji-draw-i2/context/TASK-2.md
  - .planning/epics/omikuji-draw-i2/context/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 테스트 계획의 자동 TC 스물을 인수 테스트로 쓰고 시험 환경을 확인하는 env 시험을 두며, 앞 증분이 미룬 AC 의 옛 인수 시험을 걷고 이벤트 키 집합을 글자로 견주는 앞 에픽 인수 시험 기대값에 이 에픽 항목만 더한다

## 1. 목적

인수 시험 경로는 QA 소유다(Product `pipeline.yaml` `owns.qa.source`). 그래서 lite 에서 TASK-0a 가 맡던 인수 테스트 작성을 이 QA task 가 맡는다. 테스트 계획이 integration 층을 TC 여덟(001·004·006·007·008·013·018·020)에 배정했고(`plan-qa-05`) 공유 설정 파일을 두지 않는 저장소라 환경 확인 시험과 회귀 보존(테스트 계획 5절)의 시험 옮기기도 이 task 가 한다.

- 연결되는 brief 능력 (Capability): AC-omikuji-draw-i2-001~008 의 인수 테스트, 앞 증분 미룬 AC 시험 이어받기와 회귀 보존(테스트 계획 5절, ADR-0041 2.10).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 테스트 계획의 자동 TC 스물이 시험 파일로 있고 TC-018·019 밖은 assertion 으로 red 다. 앞 증분이 미룬 AC 의 옛 시험(TC-omikuji-draw-005·006·008~015)은 이 계획 TC 로 옮겨져 옛 파일에 없다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 인수 테스트(TC 원문은 `context/TASK-1.md`·`context/TASK-2.md`·`context/TASK-3.md` 의 TC 절, 공통 규칙·실행 환경은 `context/TASK-0d.md` 1·2절). 모두 `test/acceptance/omikuji-draw-i2/` 아래에 둔다(테스트 계획 4절). 파일은 그 TC 를 `tested-by` 로 가진 구현 task 별로 나눈다(INDEX 「TC 와 파일 배치」 표). 테스트 이름 앞머리에 TC-ID 를 두고 저장소 둘을 도는 TC 는 끝에 `(sqlite)`·`(file)` 을 붙인다. integration 파일은 `// @vitest-environment node`, widget 파일은 `// @vitest-environment jsdom` 을 머리에 둔다.
    - `task1-shared-page.test.ts`(TC-004·007·013·020, node), `task1-events.test.tsx`(TC-016·017·019, jsdom)
    - `task2-draw-server.test.ts`(TC-001·006·018, node), `task2-draw-panel.test.tsx`(TC-002·012, jsdom), `task2-result.test.tsx`(TC-003·005, jsdom), `task2-events.test.tsx`(TC-014·015, jsdom)
    - `task3-burn-server.test.ts`(TC-008, node), `task3-burn-ui.test.tsx`(TC-009·010·011, jsdom)
    - 함께 쓰는 도우미(`pd`·`drawReq`·`burnReq`·`fakeServer`·`reveal`·`norm`·`pathOf`·`shareIdOf`·`leaks`·`firstSentence`·`pngSize`·오디오·진동·캔버스·GPT 대역)와 테스트 안 독립 상수(1절 「단계」·「흉 문구 기준」·「공유 주소 꼴」 등)는 `test/acceptance/omikuji-draw-i2/support/` 에 둔다. 도우미는 시험 대상 심볼만 부르고 상수를 견주지 않는다. 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채우는 값만 견준다(`plan-qa-07`). 예: `task2-*` 는 `OMIKUJI_MIN_VERSES_PER_GRADE`·`reward_*` 확장을 견주지 않고, `task1-*` 는 `SoundToggle`·저장 이미지 값을 견주지 않는다.
  - env 시험: `test/acceptance/omikuji-draw-i2/env.test.ts`(node), `env.test.tsx`(jsdom). 이름 앞머리는 `env:` 다(TC-ID 를 쓰지 않는다). 보는 것: vitest 가 그 디렉터리를 CIC-0002 명령으로 줍는다, `server-only`·`next/font` 대역이 선다, `sqliteD1()` 가 `omikuji_draw_shares` 표를 가진다, `createOmikujiTestWorld` 세 `db` 를 만들고 걷을 수 있다, `createTestSsvSigner`·`fakeRewardedAdDriver`·`adModeEnv`·`renderWithConsent`·`installGtagProbe`·`resetAnalyticsForTest` 를 import 할 수 있다, `next/navigation`·`next/headers` 대역이 선다, `IntersectionObserver`·`matchMedia`·`sessionStorage`·`localStorage`·`HTMLMediaElement.prototype.play`·`navigator.vibrate` 대역을 놓고 걷을 수 있다.
  - 앞 증분 미룬 AC 시험 옮기기(테스트 계획 5절 둘째 불릿, ADR-0041 2.10): `test/acceptance/omikuji-draw/`·`integration_test/acceptance/omikuji-draw/` 에서 TC-omikuji-draw-005·006·008·009·010·011·012·013·014·015 를 담은 `it`·`describe` 를 걷고, 그 TC 만 담은 파일과 그 TC 만 쓰던 도우미는 지운다. TC-omikuji-draw-001~004·007 의 시험·도우미·옛 Key 는 고치지 않는다(S4a 가 본 배치는 `context/TASK-0d.md` 3절).
  - 앞 에픽 인수 시험 맞춤(테스트 계획 5절 셋째 불릿): `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 의 키·값 전체 집합을 고정한 인수 시험 단언(ad-open-global·epic-20261102 등)에 이 에픽 항목(뽑기 이벤트 일곱, `reward_*` 의 `omikuji_burn`·`omikuji_result`, `reward_ad_granted.surface`)만 더한다. 해요체 출처 목록을 글자로 견주는 인수 시험에 `OMIKUJI_BURN_COPY_KO`·`OMIKUJI_SHARED_COPY_KO`·`soundToggle` 만 더한다. 처리방침 판 목록·개정일을 고정한 인수 시험에 새 판과 2026-11-06 지난 판만 더한다. 어느 파일인지는 TASK-0a 기록(`impl/TASK-0a.md` (차))을 따르고 없으면 `rg` 로 찾는다.
- 명시적 제외 (non-goals): 구현 코드와 시험 진입점(`apps/web/**`, 엔지니어 소유. 결함이 보이면 고치지 않고 멈춘다). device_manual TC(021·022·023)는 코드로 쓰지 않는다. seo-geo-aeo·type-intro-pages-32 사이트맵·llms.txt·등록표 시험과 ADR-0034 `tagShareUrl` 시험의 기대값(그대로 둔다). 골든 파일(이 계획에 없다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TC-omikuji-draw-001~004·007 시험, ad-open-global 인수 시험의 32자 hex SSV 갈래와 상세 풀이 이벤트 기대값, 앞 에픽 GA4 시험, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(스텁·공용 값·공유 기록 저장소·메모리 불태우기 저장소·이벤트 표·시험 세계와 확인 기록이 있어야 시험이 컴파일되고 머리 단언이 선다).
- 외부 자원·결정: 테스트 계획 1·2·4·5절. 원문은 `context/TASK-0d.md`, `context/TASK-1.md`·`context/TASK-2.md`·`context/TASK-3.md` 의 TC 절. 테스트 계획 N절 엔지니어 확인 요청 여섯의 답은 `context/TASK-0d.md` 4절.

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance/omikuji-draw-i2` 에서 TC-omikuji-draw-i2-001~017·020 이 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. import 오류·타입 오류·`TypeError` 로 실패하는 TC 가 0개다. TC-018·019 는 승인된 테스트 계획의 `baseline: green` 이라 통과다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 열여덟이 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). 각 TC 의 머리 단언 가운데 TASK-0a 가 채운 값(문구 상수·`SHARE_ID_LENGTH`·`SHARE_ID_PATTERN`·`BURN_*`·`formatDrawDateKo`·`OMIKUJI_PREVIEW_SIZE`·`SOUND_PREF_KEY`·`OMIKUJI_SOUND_SRC`·`OMIKUJI_BURN_DURATION_MS`·`ANALYTICS_EVENT_PARAMS` 의 뽑기 이벤트)은 통과하고 본문 단언에서 실패한다. 그 TC 를 가진 task 가 채우는 값의 머리 단언(TC-004 의 `OMIKUJI_MIN_VERSES_PER_GRADE`·`HYUNG_FORBIDDEN_TERMS`, TC-011·017 의 `reward_*` 확장)은 거기서 실패해도 된다. PR 본문에 TC 별 첫 실패 단언 한 줄씩을 적는다.
- [ ] V3: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 이 에픽 밖 시험의 실패가 이 PR 이 더한 기대값(`reward_*` 확장·처리방침 새 판)에서만 난다. 그 밖의 앞 에픽 시험 실패는 epic root 와 같은 수이거나 적다(이 PR 이 늘리지 않는다). PR 본문에 새로 실패한 시험 이름과 첫 실패 단언을 한 줄씩 적는다.
- [ ] V4: `rg -o --no-filename "TC-omikuji-draw-i2-[0-9]{3}" test/acceptance/omikuji-draw-i2 | sort -u` 의 집합이 frontmatter `authors` 열과 같다. `rg -n "TC-omikuji-draw-0(05|06|08|09|10|11|12|13|14|15)" test/acceptance/omikuji-draw integration_test/acceptance/omikuji-draw` 가 0줄이고 `rg -c "TC-omikuji-draw-00[1-47]" test/acceptance/omikuji-draw integration_test/acceptance/omikuji-draw` 의 합이 epic root 와 같다. `git diff --stat epic/omikuji-draw-i2 -- apps` 출력이 비어 있다.
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- 이 task 가 인수 테스트를 쓰는 까닭: lite 규칙은 TASK-0a(엔지니어)가 쓰게 하지만 이 저장소의 인수 시험 경로는 QA 소유다(INDEX N절). 자동 TC 가 스물이라 TASK-0p 로 나누지 않는다(스물을 넘을 때만 나눈다).
- 옛 시험 걷기를 이 task 가 하는 까닭: TASK-2 가 결과 화면 Key·`omikujiShareUrl` 꼴을 바꾸면 옛 미룬 AC 시험이 깨지는데 엔지니어 task 는 QA 소유 시험을 고칠 수 없다(sdlc-plan 처리 절차 4, 시험을 고치는 QA task 를 앞에 둔다). 옛 TC 의 대응은 테스트 계획 5절이다.
- 남은 위험: TASK-0a 기록에 이벤트 키 집합을 고정한 앞 에픽 시험 위치가 없으면 Source 에서 찾아 쓰고 PR 본문에 적는다. TC-019 가 쓰는 `checkoutFlowScreenElement` 가 Source 에 없으면 `BLOCK_REASON=spec_gap` 으로 멈춘다.
