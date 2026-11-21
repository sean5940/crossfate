<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: omikuji-draw-i4
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-omikuji-draw-i4-001, TC-omikuji-draw-i4-002, TC-omikuji-draw-i4-003, TC-omikuji-draw-i4-004, TC-omikuji-draw-i4-005, TC-omikuji-draw-i4-006, TC-omikuji-draw-i4-007, TC-omikuji-draw-i4-008, TC-omikuji-draw-i4-009, TC-omikuji-draw-i4-010]
decided-by: [ADR-0044]
derived: true
derived-reason: ADR-0044 2.6 의 앞 증분 인수 시험 정리(Key 이름 바꾸기·기대값 확인)는 새 요구가 아니라 앞 증분 시험의 유지 작업이다
input-docs:
  - .planning/epics/omikuji-draw-i4/brief.md
  - .planning/epics/omikuji-draw-i4/context/TASK-0d.md
  - .planning/epics/omikuji-draw-i4/context/TASK-0a.md
  - .planning/epics/omikuji-draw-i4/context/TASK-1.md
  - .planning/epics/omikuji-draw-i4/context/TASK-2.md
  - .planning/epics/omikuji-draw-i4/context/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 테스트 계획의 자동 TC 열을 인수 테스트로 쓰고 시험 환경을 확인하는 env 시험을 두며, 앞 증분 인수 시험의 옮겨 간 Key 이름을 바꾸고 기대값 정리(ADR-0044 2.6 ①②)를 한다

## 1. 목적

인수 시험 경로는 QA 소유다(Product `pipeline.yaml` `owns.qa.source`). 그래서 lite 에서 TASK-0a 가 맡던 인수 테스트 작성을 이 QA task 가 맡는다. 테스트 계획이 integration 층을 TC 다섯(001·002·003·005·006)에 배정했다(`plan-qa-05`). 공유 설정 파일을 두지 않는 저장소라 환경 확인 시험도 이 task 가 둔다. ADR-0044 2.6 의 앞 증분 시험 정리(`derived: true`)도 QA 소유 경로라 이 task 로 모았다.

- 연결되는 brief 능력 (Capability): AC-omikuji-draw-i4-001~006 의 인수 테스트, 앞 증분 인수 시험의 Key 이름 옮기기와 기대값 정리(테스트 계획 5절, ADR-0044 2.6).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 테스트 계획의 자동 TC 열(001~010)이 시험 파일로 있고 `baseline: green` 둘(009·010) 밖은 assertion 으로 red 다. 앞 증분 인수 시험은 옮겨 간 Key 를 i4 이름으로 찾는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 인수 테스트(TC 원문은 `context/TASK-1.md`·`context/TASK-2.md`·`context/TASK-3.md` 의 「TC 원문」 절, 공통 규칙·실행 환경은 `context/TASK-0d.md` 1·2절). 모두 `test/acceptance/omikuji-draw-i4/` 아래에 둔다(테스트 계획 4절). 파일은 그 TC 를 `tested-by` 로 가진 구현 task 별로 나눈다(INDEX 「TC 와 파일 배치」 표). 테스트 이름 앞머리에 TC-ID 를 두고 저장소 둘을 도는 TC(001·002)는 끝에 `(sqlite)`·`(file)` 을 붙인다. integration 파일은 `// @vitest-environment node`, widget 파일은 `// @vitest-environment jsdom` 을 머리에 둔다.
    - `task1-result-server.test.ts`(TC-001·002·003, node), `task1-save-image.test.tsx`(TC-004, jsdom)
    - `task2-verses.test.ts`(TC-005·006, node), `task2-shared-events.test.tsx`(TC-009, jsdom)
    - `task3-sound.test.tsx`(TC-007, jsdom), `task3-events.test.tsx`(TC-008·010, jsdom)
    - 함께 쓰는 도우미(`pd`·`seed`·`sid`·`drawReq`·`fakeServer`·`reveal`·`norm`·`pathOf`·`leaks`·`firstSentence`·`imageSize`·`endWordOf`·GA4 대역·캔버스·내려받기·클립보드·시스템 공유 대역)와 테스트 안 독립 상수는 `test/acceptance/omikuji-draw-i4/support/` 에 둔다. 앞 증분 `test/acceptance/omikuji-draw-i3/support/` 에서 쓸 수 있는 것은 옮겨 쓴다. 도우미는 시험 대상 심볼만 부르고 상수를 견주지 않는다. 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채우는 값만 견준다(`plan-qa-07`). 예: `task2-*` 는 `OMIKUJI_RESULT_COPY_KO.redrawPast`·`inkArtSrc` 확장자·소리 상수를 견주지 않고, `task1-*` 는 소리 상수·`HYUNG_CLOSING_*` 를 견주지 않는다.
    - TC-005 의 `HYUNG_BEFORE` 세 숫자는 이 task 를 쓰는 시점 epic root 의 `apps/web/content/omikuji/verses.ko.ts` 에서 소흉·중흉·대흉의 `retired` 가 아닌 글을 세어 테스트 안 숫자로 적는다(TASK-2 가 풀을 고치기 전 값이다). 세 값이 5 미만이면 계획의 「5 이상」 전제가 깨졌으니 `BLOCK_REASON=spec_gap` 으로 멈춘다.
    - TC-003 의 `INK_EXT` 는 TASK-0a 기록(`impl/TASK-0a.md`)의 확장자 결정을 따른다. 시험은 `inkArtSrc('daeun')` 의 확장자를 읽어 일곱 모두 같은지 본다.
  - env 시험: `test/acceptance/omikuji-draw-i4/env.test.ts`(node), `env.test.tsx`(jsdom). 이름 앞머리는 `env:` 다(TC-ID 를 쓰지 않는다). 보는 것: vitest 가 그 디렉터리를 CIC-0002 명령으로 줍는다, `server-only`·`next/font/local` 대역이 선다, `sqliteD1()` 가 `omikuji_draw_shares` 표를 가진다, `createOmikujiTestWorld` 세 `db` 를 만들고 걷을 수 있다, `stubAudio` 를 놓고 걷을 수 있다, `renderWithConsent`·`installGtagProbe`·`resetAnalyticsForTest` 를 import 할 수 있다, `next/navigation` 대역이 선다, `IntersectionObserver`·`localStorage`·`sessionStorage`·캔버스·`navigator.clipboard`·`navigator.vibrate` 대역을 놓고 걷을 수 있다.
  - 앞 증분 인수 시험 정리(ADR-0044 2.6, 테스트 계획 5절). 단언 내용은 고치지 않는다.
    - Key 이름 바꾸기: `test/acceptance/omikuji-draw-i3/` 에서 keys.md N절이 i4 로 옮긴 열두 Key(`ux.omikuji_draw_i3.01.sound_toggle`, `ux.omikuji_draw_i3.02.{grade_name,result_art,ink_art,reading,save_image,redraw,not_found_title,not_found_link}`)를 찾는 문자열을 `ux.omikuji_draw_i4.*` 로 바꾼다(`rg -n "omikuji_draw_i3\.0[12]\.(sound_toggle|grade_name|result_art|ink_art|reading|save_image|redraw|not_found)|uxKeyI3\('0[12]', '(sound_toggle|grade_name|result_art|ink_art|reading|save_image|redraw|not_found)" test/acceptance` 로 찾는다). 앞 증분 TC-002·003·005·006·007·010·014 가 영향을 받을 수 있다. 이 바꾸기로 그 시험은 구현(TASK-1·TASK-3)이 Key 를 옮기기 전까지 CIC-0002 에서 red 가 된다(비필수, 정상).
    - 소리 시험(앞 증분 TC-014): 화면 열림 때 `new Audio` 구성을 기대하는 줄이 있으면 그 줄만 소리 켜짐을 먼저 켠 뒤 세도록 바꾼다(ADR Risks 넷째 줄).
    - ① `TC-ad-open-global-009`·`TC-omikuji-draw-i2-020` 이 지금 red 면 기대값을 ADR-0042 2.1 (라) 대로 되돌린다. 이미 green 이면 건드리지 않는다. ② `test/acceptance/omikuji-draw-i3/task3-share.test.tsx` 의 TC-006·007 과 `task3-events.test.tsx` 의 TC-010 뒤쪽 단언(저장 버튼·링크 상자)이 결과 화면이 머지된 지금 실제로 도는지 실행해 확인하고 계속 첫 단언에서 멈추면 그 단언이 기대하는 렌더 진입점만 맞춘다. 시험 밖(구현) 코드가 원인이면 고치지 않고 `impl/TASK-0d.md` 에 적는다. ③ 처리방침 시험은 바꾸지 않는다.
- 명시적 제외 (non-goals): 구현 코드와 시험 진입점(`apps/web/**`, 엔지니어 소유. 결함이 보이면 고치지 않고 멈춘다). device_manual TC(011·012)는 코드로 쓰지 않는다. 앞 증분 시험의 단언 내용. seo-geo-aeo·type-intro-pages-32 사이트맵·llms.txt·등록표 시험의 기대값. 골든 파일(이 계획에 없다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 증분 TC-omikuji-draw-i3-001·004·008·009·011·012·013·015·016 시험(Key 이름과 무관한 것), TC-omikuji-draw-i2-007·013, 처리방침 시험, 앞 에픽 GA4 시험, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(스텁·공용 값·`stubAudio`·확장자 결정이 있어야 시험이 컴파일되고 머리 단언이 선다).
- 외부 자원·결정: 테스트 계획 1·2·4·5절. 원문은 `context/TASK-0d.md`, `context/TASK-1.md`~`context/TASK-3.md` 의 TC 절. 확인 요청 여덟의 답은 `context/TASK-0d.md` 3절.

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance/omikuji-draw-i4` 에서 TC-omikuji-draw-i4-001·002·003·004·005·006·007·008 이 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. import 오류·타입 오류·`TypeError` 로 실패하는 TC 가 0개다. TC-009·010 은 승인된 테스트 계획의 `baseline: green` 이라 통과다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 여덟이 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). 각 TC 의 머리 단언 가운데 TASK-0a 가 채운 값(`redrawPast`·`notFoundTitle`·`notFoundLink`·`OMIKUJI_RESULT_ROBOTS`·`HYUNG_CLOSING_*`·`stubAudio`·`SOUND_PREF_KEY`·`OMIKUJI_SOUND_SRC`)은 통과하고 본문 단언에서 실패한다. PR 본문에 TC 별 첫 실패 단언을 한 줄씩 적는다.
- [ ] V3: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 이 에픽 밖 시험의 새 실패는 옮겨 간 Key 를 찾는 앞 증분 시험(TC-omikuji-draw-i3-002·003·005·006·007·010·014 가운데 해당하는 것)뿐이다. PR 본문에 새로 실패한 시험 이름과 첫 실패 단언을 적고 모두 i4 Key 단언이어야 한다. `git diff epic/omikuji-draw-i4 -- test/acceptance/omikuji-draw-i3` 의 변경 줄이 Key 문자열·`new Audio` 대역 줄·2.6 ①② 대상 줄뿐이다.
- [ ] V4: `rg -o --no-filename "TC-omikuji-draw-i4-[0-9]{3}" test/acceptance/omikuji-draw-i4 | sort -u` 의 집합이 frontmatter `authors` 열과 같다. `git diff --stat epic/omikuji-draw-i4 -- apps` 출력이 비어 있다.
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- 이 task 가 인수 테스트를 쓰는 까닭: lite 규칙은 TASK-0a(엔지니어)가 쓰게 하지만 이 저장소의 인수 시험 경로는 QA 소유다. 자동 TC 가 열이라 TASK-0p 로 나누지 않는다.
- 옛 시험 정리를 이 task 가 하는 까닭: TASK-1·TASK-3 이 Key 를 옮기면 앞 증분 인수 시험이 깨지는데 엔지니어 task 는 QA 소유 시험을 고칠 수 없다(sdlc-plan 처리 절차 4, 시험을 고치는 QA task 를 앞에 둔다). ADR 2.6 은 「같은 커밋」 이라 적었지만 소유 경로 때문에 앞 task 로 옮겼다.
- 남은 위험: TC-008 (다)가 `reveal` 로 쓰는 진입점과 TC-010 의 `checkoutFlowScreenElement` 는 앞 증분 시험 도우미가 쓰던 꼴을 옮긴다. Source 에 없으면 `BLOCK_REASON=spec_gap` 으로 멈춘다.
