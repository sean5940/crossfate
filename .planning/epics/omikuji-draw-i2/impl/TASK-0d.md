<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: omikuji-draw-i2
task-id: TASK-0d
input-docs:
  - .planning/epics/omikuji-draw-i2/brief.md
  - .planning/epics/omikuji-draw-i2/tasks/TASK-0d.md
  - .planning/epics/omikuji-draw-i2/context/TASK-0d.md
  - .planning/epics/omikuji-draw-i2/context/TASK-0a.md
  - .planning/epics/omikuji-draw-i2/context/TASK-1.md
  - .planning/epics/omikuji-draw-i2/context/TASK-2.md
  - .planning/epics/omikuji-draw-i2/context/TASK-3.md
related:
  - .planning/epics/omikuji-draw-i2/impl/TASK-0a.md
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 자동 TC 스물의 인수 시험, env 시험, 앞 증분 미룬 AC 시험 걷기, 앞 에픽 인수 시험 기대값 맞춤

## 판정 요약

- 만드는 것: 화면 변화 없음. `test/acceptance/omikuji-draw-i2/` 아래에 TC 파일 여덟과 env 시험 둘, 도우미 `support/` 를 둔다. 앞 증분 미룬 AC 시험(TC-omikuji-draw-005·006·008~015)을 걷고 이벤트 값 표·해요체 출처·처리방침 판 목록을 글자로 견주는 앞 에픽 인수 시험에 이 에픽 항목만 더한다.
- 지금 판정할 것: 없음. task V·테스트 계획과 다르게 가는 결정이 없다.
- 남은 위험: (1) 이 PR 머지부터 TASK-1 머지까지 앞 에픽 인수 시험의 이벤트 값 표·처리방침 판 목록 단언이 CIC-0002 에서 red 다(task INDEX N절 남은 위험, 비필수 job). (2) QA 규칙상 구현 코드를 읽지 않고 시그니처(`context/TASK-0a.md` 3절)와 시험 세계(`apps/web/test-support/omikuji.ts`)만 본다. 스텁이 시그니처와 달라 import 가 깨지면 시험이 아니라 스텁 쪽 문제로 적는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: worktree 는 `origin/epic/omikuji-draw-i2`(`6eb92f8a`)에서 잘랐다. 선행 TASK-0a 는 PR #676 으로 머지됐다.
- A2: 인수 시험 실행은 CIC-0002 명령의 경로 인자판(`corepack pnpm test test/acceptance/omikuji-draw-i2`)에 `--reporter=json --outputFile=<저장소 밖>` 을 붙여 받고 결과는 Grep 으로 센다. 게이트 래퍼는 인수 경로를 빼고 돈다.
- A3: 「테스트 안 독립 상수」(단계·흉 문구 기준·공유 주소 꼴·시각)는 `support/constants.ts` 에 두고 시험 대상 심볼에서 끌어오지 않는다. 도우미는 시험 대상 심볼만 부른다.
- A4: 머리 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채우는 값만 견준다(INDEX 「TC 와 파일 배치」 표).
- A5: TC-019 의 `checkoutFlowScreenElement` 는 Source 에 있다(`test/acceptance/epic-20261102/golden-unchanged.test.tsx`). task N절 멈춤 조건은 성립하지 않는다.
- A6: 이 task 는 `apps/**` 를 고치지 않는다(V4).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `test/acceptance/omikuji-draw-i2/support/*` | 신규 | 공통 상수·도우미·대역 |
| `test/acceptance/omikuji-draw-i2/env.test.ts`·`env.test.tsx` | 신규 | 실행 환경 확인 |
| `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts`·`task1-events.test.tsx` | 신규 | TC-004·007·013·020 / 016·017·019 |
| `test/acceptance/omikuji-draw-i2/task2-draw-server.test.ts`·`task2-draw-panel.test.tsx`·`task2-result.test.tsx`·`task2-events.test.tsx` | 신규 | TC-001·006·018 / 002·012 / 003·005 / 014·015 |
| `test/acceptance/omikuji-draw-i2/task3-burn-server.test.ts`·`task3-burn-ui.test.tsx` | 신규 | TC-008 / 009·010·011 |
| `test/acceptance/omikuji-draw/**`·`integration_test/acceptance/omikuji-draw/**` | 수정·삭제 | 미룬 AC 시험 걷기(context 3절 배치) |
| 앞 에픽 인수 시험(이벤트 값 표·해요체 출처·처리방침 판 목록) | 수정 | 이 에픽 항목만 더함 |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 공통 도우미와 env 시험 | `support/*`·`env.test.ts`·`env.test.tsx` | env 시험 실패 0·건너뜀 0 |
| 2 | TASK-1 몫 TC 파일 | `task1-*` | 각 TC assertion red, TC-019 green |
| 3 | TASK-2 몫 TC 파일 | `task2-*` | 각 TC assertion red, TC-018 green |
| 4 | TASK-3 몫 TC 파일 | `task3-*` | 각 TC assertion red |
| 5 | 옛 미룬 AC 시험 걷기와 앞 에픽 기대값 맞춤 | `omikuji-draw/**`·앞 에픽 인수 시험 | V3·V4 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 |
|---|---|---|---|
| V1 | 1~4 | acceptance | `corepack pnpm test test/acceptance/omikuji-draw-i2` JSON 리포트에서 TC 열여덟 assertion 실패, TC-018·019 통과, `env:` 실패 0 |
| V2 | 2~4 | acceptance | TC 별 첫 실패 단언이 TASK-0a 값 머리 단언이 아니다 |
| V3 | 5 | acceptance | `corepack pnpm test test/acceptance integration_test/acceptance` 실패 이름을 base 리포트와 견줌 |
| V4 | 5 | static | TC-ID 집합·옛 TC 줄 수·`git diff --stat -- apps` 빈 출력 |
| V5 | 끝 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/omikuji-draw-i2` green |

## 5. 리스크·트레이드오프

- 옛 시험 도우미 `test/acceptance/omikuji-draw/support/browser-doubles.ts` 는 TC-omikuji-draw-001~004 가 쓰므로 고치지 않고 import 해 쓴다.
- 인수 경로는 typecheck·lint 범위 밖이라 타입 오류가 게이트에 걸리지 않는다. red 사유가 `TypeError` 가 아닌지는 JSON 리포트로 본다.

## 6. 자가검증 기록

| Batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 중 env 부분 충족 · acceptance `corepack pnpm test test/acceptance/omikuji-draw-i2` (66개 통과·실패 0·건너뜀 0·수집 오류 0). V1 의 TC 열여덟 red·TC-018·019 green 은 batch 2~4 몫이라 이 batch 에서는 대기 | skip: 이 batch 는 `apps/**` 를 바꾸지 않고 export 심볼 변경이 없다(`git diff --stat origin/epic/omikuji-draw-i2 -- apps` 빈 출력) | 안 돌림: 환경 확인 시험이라 되돌릴 판정 코드가 없다. 도우미 성질 단언(`pathOf`·`shareIdOf`·`pngSize`·fakeServer hold/offline 등)을 깨뜨려 보는 일은 하지 않았다 | 테스트: `test/acceptance/omikuji-draw-i2/env.test.ts`·`test/acceptance/omikuji-draw-i2/env.test.tsx` ← V1 — 케이스 66개(node 39·jsdom 27) / 결함 종류 다섯에는 해당하지 않는 환경 확인 시험<br>테스트 이름: 제목 66개 대조, 걸린 것 없음(`붙잡는다`·`가른다` 를 `보류한다`·`낸다` 로 고침)<br>케이스 판단: 시나리오 66개 = 케이스 66개, 모두 시험 환경·도우미 성질 확인으로 V1 env 항목에 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1·V2 이 batch 몫 충족 · acceptance `task1-shared-page.test.ts`(integration)·`task1-events.test.tsx`(widget) 34건: TC-019 1건 통과, 33건 모두 `AssertionError` 로 실패(TypeError·수집 오류 0). 첫 실패는 TC-007·013·016·020 이 본문 단언, TC-004 는 TASK-1 몫 머리(`단계마다 글 하한: expected 3 to be 5`), TC-017 값 표 시험은 `reward_*` 머리(허용) | skip: 시험 파일·도우미만 더했고 `apps` export 변경 없음 | 해당 없음: red-first 시험이라 스텁 위 assertion 실패가 판별이다 | 테스트: `task1-shared-page.test.ts`·`task1-events.test.tsx` ← V1·V2 — 케이스 34개 / 경계값 1(글 하한 5편)·단위 변환 0·판정 순서 0·null 빈값 5(없는 ID 404·없는 ID 메타·없는 시행일 404·`findPastEdition` null·찾을 수 없음 화면 이벤트)·화면 동작 28<br>테스트 이름: 제목 34개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 34개 = 케이스 34개. TC-007 은 관측별로 여섯 시험, TC-013 은 `legalEditionHref` 머리를 따로 뺐다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1·V2 이 batch 몫 충족 · acceptance `task2-draw-server.test.ts`(integration)·`task2-draw-panel`·`task2-result`·`task2-events.test.tsx`(widget) 33건: TC-018 3건 통과, 30건 모두 `AssertionError`. 첫 실패가 모두 본문 단언(머리 `REQUEST_KEY_PATTERN`·`SHARE_ID_*`·문구 상수·`SOUND_PREF_KEY`·`OMIKUJI_SOUND_SRC`·`FRESH_DRAW_KEY` 통과) | skip: 시험 파일·도우미만 더했다 | 해당 없음: red-first 시험이다 | 테스트: `task2-draw-server.test.ts` ← V1 — 케이스 7개 / 경계값 3·판정 순서 2·화면 동작 2. `task2-draw-panel.test.tsx` ← V1 — 케이스 8개 / null 빈값 1·화면 동작 7. `task2-result.test.tsx` ← V1 — 케이스 12개 / 화면 동작 12. `test/acceptance/omikuji-draw-i2/task2-events.test.tsx` ← V1 — 케이스 6개 / 화면 동작 6<br>테스트 이름: 제목 33개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 33개 = 케이스 33개. 부정 단언 갈래(TC-014 (다)·TC-015 (7)(8)·TC-012 (마))는 양성 대조를 앞에 뒀다<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1·V2 이 batch 몫 충족 · acceptance `task3-burn-server.test.ts`(integration, sqlite·file 각 13)·`task3-burn-ui.test.tsx`(widget 18) 44건 모두 `AssertionError`(SQL 예외·TypeError 0). 첫 실패는 본문 단언이고 TC-011 확인 이벤트 시험 하나만 TASK-1 몫 `reward_ad_granted` 머리에서 멈춘다(허용) | skip: 시험 파일·도우미만 더했다 | 해당 없음: red-first 시험이다 | 테스트: `task3-burn-server.test.ts` ← V1·V2 — 케이스 13개(실행 26) / 판정 순서 4·null 빈값 2·화면 동작 7. `task3-burn-ui.test.tsx` ← V1·V2 — 케이스 18개 / 경계값 2·단위 변환 1·판정 순서 3·화면 동작 12<br>테스트 이름: 제목 31개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 31개 = 케이스 31개<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V3 충족 · acceptance 전체 `corepack pnpm test test/acceptance integration_test/acceptance`: base 1455건 중 실패 32 → head 1597건 중 실패 117. 이 에픽 밖 실패는 base 와 같은 이름 6건(TC-epic-20261104-034·TC-epic-20261115-002·003·004·007·TC-result-expectation-gap-035)과 새 4건(`TC-ad-open-global-009` 넷, 첫 실패 `ANALYTICS_EVENT_PARAMS.reward_ad_granted: expected ['product','locale'] to deeply equal ['product','surface','locale']`, TASK-1 머지 전 red 정상)뿐이다. 걷은 옛 TC 실패 26건은 사라졌다. V4 충족 · static: `TC-omikuji-draw-0(05\|06\|08~15)` 옛 디렉터리 0줄, `TC-omikuji-draw-00[1-47]` 줄 수 12 → 12, `git diff --stat origin/epic/omikuji-draw-i2 -- apps` 빈 출력, i2 TC-ID 집합 001~020 이 `authors` 와 같다. V5 충족 · `gate_verify.sh --base origin/epic/omikuji-draw-i2` → `GATE_VERIFY_RESULT=green checks=5` | skip: `apps` 변경 없음. 지운 인수 도우미 export(`renderResult` 등)는 Grep 으로 인수 경로 참조 0 을 확인했다 | 해당 없음: 시험을 걷는 변경이다 | 테스트: `test/acceptance/ad-open-global/task2-events.test.tsx` 머리 단언 한 곳에 `reward_ad_granted.surface` 를 더했다. 걷기 외에 새로 쓴 테스트는 없다. 걷기로 고친 옛 파일: `integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts`(TC-013 `describe` 와 쓰지 않게 된 import), `test/acceptance/omikuji-draw/task1-draw-panel.test.tsx`(TC-006 `it` 셋과 그 도우미), `test/acceptance/omikuji-draw/env.test.tsx`(`loadResultView` 스텁이 던지는 것을 기대하던 `it` 하나). 해요체 출처 목록·처리방침 판 목록을 글자로 고정한 인수 단언은 찾지 못해 바꾸지 않았다<br>테스트 이름: 기존 이름 그대로<br>케이스 판단: 해당 없음(기대값 한 칸)<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | 독립 리뷰 차단 1건과 확인필요·제안 일부를 고쳤다. 고친 뒤 `corepack pnpm test test/acceptance/omikuji-draw-i2` 177건 중 통과 70(env 66·TC-018 3·TC-019 1)·실패 107이다. 실패는 모두 `AssertionError` 로 고치기 전과 같다. `ad-open-global/task2-events.test.tsx` 는 4건 모두 같은 머리 단언에서 실패한다(의도) | skip: 시험만 고쳤다 | 해당 없음 | 테스트: `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts` TC-020 보기 키 집합을 양쪽 정렬로 견줌(차단: `gradeName`·`grade` 정렬 차례가 달라 구현이 맞아도 red 로 남을 뻔했다). 같은 파일 TC-007 에 시조 세 줄이 화선지 판 안에 있고 수묵화가 초장 앞인지 더함(원문 「`03.result_art` 안에 … 이 차례로」). `test/acceptance/omikuji-draw-i2/task2-draw-panel.test.tsx` TC-002 다시 시도 전 30초를 앞당겨 자동 재전송이 없는지 봄. `test/acceptance/omikuji-draw-i2/task2-events.test.tsx` TC-014 (다) 가짜 서버 뒤 GA4 fetch 를 `watchGa4Fetch` 로 더 셈. `test/acceptance/omikuji-draw-i2/task3-burn-server.test.ts` TC-008 `setCookie` 를 칸 존재가 아니라 null 여부로 봄. `test/acceptance/omikuji-draw-i2/task3-burn-ui.test.tsx` TC-011 공유 ID 를 새로 만들지 않고 저장소 행에서 읽음. `test/acceptance/ad-open-global/task2-events.test.tsx` 머리 단언을 키 순서와 무관하게 정렬해 견줌<br>반박: 리뷰의 「TC-013 처리방침 화면을 그리는 줄이 한 번도 실행되지 않았다」 는 틀렸다. 지금 판 시행일 2026-11-25 가 이전 판 2026-11-06 보다 늦어 앞 단언은 통과한다. 실제 실패 메시지 `첫머리 글: expected '교차운세개인정보처리방침마지막 개정 2026-11-25…' to contain '뽑기'` 가 렌더된 화면 글을 보여 준다. 그래서 고치지 않았다<br>남긴 제안: TC-018 이 옛 TC-013 보다 좁다는 지적은 테스트 계획 5절 대응(013 → TC-018)과 TC-018 원문대로라 넓히지 않았다 |

