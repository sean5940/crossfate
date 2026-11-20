<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-20
last-reviewed: 2026-11-20
status: draft
epic-key: epic-20261119
task-id: TASK-0p
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/tasks/TASK-0p.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0p 인수 테스트 (QA)

## 판정 요약

- 만드는 것: 테스트 계획의 자동 TC 열여섯을 `test/acceptance/epic-20261119/` 의 시험 파일 열네 개(TC 004·007·008 은 한 파일)와 공용 support 넷으로 쓴다. 시험 도우미 `rollFor`·`randomForRoll` 은 `test/acceptance/epic-20261119/support/roll.ts` 에 둔다. `apps/web/test-support/` 는 이 역할 소유 경로가 아니라서(범위 위반 지적) 거기는 고치지 않는다. 앱 코드는 건드리지 않는다.
- 이 판은 재계획 판(`-r2`)이다. 앞 판(브랜치 `feat/epic-20261119-TASK-0p`)은 TC-013 의 red-first 조건으로 멈췄고 TC-014·015·016 을 쓰기 전이었다. 앞 판 시험 열한 개와 support 셋은 옛 head `52c8b3d9` 에서 읽어 그대로 옮겼다(`git diff 52c8b3d9` 로 견줘 `omikuji.ts` 의 공백 한 줄만 다르다). TC-014·015·016 은 이 판에서 새로 썼다.
- 지금 판정할 것:
  1. TC-006 은 요소를 Key 대신 보이는 문구와 `role` 로 찾는다. 원문은 `e.01.hold_draw` 를 말하지만 스텁 패널의 Key 는 앞 증분 값이라 새 Key 로 찾으면 red 가 된다. task V3 가 TC-006 을 green 으로 정했으므로 이쪽을 택했다. 새 Key 의 존재는 TC-002·009 가 본다.
  2. TC-013 은 테스트 계획 재생산 판(1acadae0)이 `baseline: green` 을 달아 green 이 맞다. 앱이 `event/page_view` 대신 `config` 의 `page_location` 으로 경로를 알리는 것을 있는 그대로 단언한다.
  3. TC-014 의 「직접 복사 칸」은 옛 Key 를 쓸 수 없어 `textarea` 개수가 0 에서 1 로 느는지로 읽었다. TC-016 ② 의 공유 아이디는 사용자 정의 매개변수에 없다는 것만 단언한다. jsdom 주소가 공유 페이지로 바뀌지 않아 페이지 주소 칸은 보지 않는다. TC-016 ① 은 `input` 칸만 단계 이름 값 검사에서 뺀다. 허용 값 `shake` 가 단계 이름과 글자가 같아 원문 두 요구가 부딪히기 때문이고 `idle`·`pull`·`done` 은 그대로 걸러진다.
  4. task V1 은 「인수 테스트가 스텁 대상으로 컴파일된다」 고 말한다. 그러나 인수 경로는 어느 tsconfig 범위에도 없어 `typecheck` 는 이 PR 이 바꾼 파일을 하나도 보지 않는다. 인수 파일의 컴파일은 V3 의 「import 오류 0」 이 대신 본다.
- 남은 위험: TC-015 (나) 결제 화면 경우는 앞 증분 동작이라 스텁 위에서 통과한다. 같은 `it` 안에서 (가)·(다) 가 새 Key 부재로 실패하므로 TC 전체는 red 다. 연출 시각표(TC-009~011)는 가짜 시계 한 칸 차이로 어긋나기 쉬워 시험이 `t0` 를 `fetch` 호출 시각으로 직접 잰다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: TASK-0a 스텁이 머지된 `origin/epic/epic-20261119` 에서 자른 worktree 다. 스텁 export 이름은 context/TASK-0a.md 1절과 같다. 구현 본문은 읽지 않았다.
- A2: 쓰기 범위는 `test/acceptance/epic-20261119/` 뿐이다. 앞 증분 도우미와 `apps/web/test-support/` 는 import 만 하고 고치지 않는다. 앞 커밋이 `apps/web/test-support/omikuji.ts` 에 도우미를 더했다가 범위 위반으로 막혀, 이 경로를 되돌리고 도우미를 `support/roll.ts` 로 옮겼다.
- A3: `rollFor`·`randomForRoll` 만 새로 둔다. `stubMatchMedia` 는 앞 증분 `installMatchMedia({ reduceMotion })` 이 같은 일을 해 새로 만들지 않는다(task 2절 허용). 구간표는 `OMIKUJI_GRADE_WEIGHTS` 가 아니라 파일 안 독립 표다. 스텁의 가중치가 옛 값이라서다.
- A4: 시험 하나가 TC 하나이고 `it` 도 하나다. 관측 항목은 앞 증분 `runSteps` 로 묶어 부분 통과 `it` 을 만들지 않는다. user-event·skip·todo 는 쓰지 않는다.
- A5: `shakeStep` 은 첫 표본을 기준으로 삼고 이후 표본마다 `hypot` 차이에서 `SHAKE_NOISE_FLOOR`(3)를 뺀 양을 쌓는다. `feedShake(total)` 은 표본 `total + 1` 개를 보내 정확히 `total` 이 쌓이게 한다.
- A6: 연출 기준 `t0` 는 가짜 서버로 가는 첫 발급 `fetch` 가 불린 순간의 `Date.now()` 다. 시각 이동은 `advanceMs` 와 `advanceTo` 로 한다.
- A7: 새 Key 는 레지스트리 값을 시험 안 상수로 글자째 쓴다. 문자열 `ux.omikuji_draw_i` 는 이 에픽 시험 소스에 한 줄도 두지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `test/acceptance/epic-20261119/support/roll.ts` | 신규 | `rollFor`·`randomForRoll` 과 독립 구간표 | read |
| `test/acceptance/epic-20261119/support/constants.ts` | 신규 | 독립 상수: 시각·단계·확률표·구간표·레지스트리 32개·Key·문구 | read |
| `test/acceptance/epic-20261119/support/modules.ts` | 신규 | `vi.mock` 팩토리용 모듈 대역 | read |
| `test/acceptance/epic-20261119/support/kit.ts` | 신규 | jsdom 전용 도우미 묶음 | read |
| `test/acceptance/epic-20261119/tc-001-calm-source.test.ts` | 신규 | TC-001 (node) | read |
| `test/acceptance/epic-20261119/tc-004-007-008-odds-gauge.test.ts` | 신규 | TC-004·007·008 (node) | read |
| `test/acceptance/epic-20261119/tc-002-keys-render.test.tsx` | 신규 | TC-002 (jsdom) | read |
| `test/acceptance/epic-20261119/tc-005-shake-threshold.test.tsx` | 신규 | TC-005 (jsdom) | read |
| `test/acceptance/epic-20261119/tc-006-hold-baseline.test.tsx` | 신규 | TC-006 (jsdom, baseline green) | read |
| `test/acceptance/epic-20261119/tc-009-stage-timeline.test.tsx` | 신규 | TC-009 (jsdom) | read |
| `test/acceptance/epic-20261119/tc-010-reduced-motion.test.tsx` | 신규 | TC-010 (jsdom) | read |
| `test/acceptance/epic-20261119/tc-011-failure-retry.test.tsx` | 신규 | TC-011 (jsdom) | read |
| `test/acceptance/epic-20261119/tc-012-draw-event.test.tsx` | 신규 | TC-012 (jsdom) | read |
| `test/acceptance/epic-20261119/tc-013-page-view.test.tsx` | 신규 | TC-013 (jsdom, baseline green) | read |
| `test/acceptance/epic-20261119/tc-014-share-events.test.tsx` | 신규 | TC-014 (jsdom) | read |
| `test/acceptance/epic-20261119/tc-015-saju-cta.test.tsx` | 신규 | TC-015 (jsdom) | read |
| `test/acceptance/epic-20261119/tc-016-event-privacy.test.tsx` | 신규 | TC-016 (jsdom) | read |
| `test/acceptance/epic-20261119/tc-017-hyung-result.test.tsx` | 신규 | TC-017 (jsdom) | read |

**손대지 말 것**: 앞 증분 `test/acceptance/omikuji-draw*/` 전부와 `apps/web/test-support/` 전부. 앱 코드 전부.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 시험 도우미와 정적 TC(001·004·007·008) | `support/roll.ts`, `support/constants.ts`, `support/modules.ts`, `tc-001-calm-source.test.ts`, `tc-004-007-008-odds-gauge.test.ts` | 네 TC 가 assertion 으로 실패한다 |
| 2 | 화면 Key·흉 결과 TC(002·017)와 입력 TC(005·006) | `support/kit.ts`, `tc-002-keys-render.test.tsx`, `tc-017-hyung-result.test.tsx`, `tc-005-shake-threshold.test.tsx`, `tc-006-hold-baseline.test.tsx` | 005·002·017 은 red 이고 006 은 green 이다 |
| 3 | 연출 시각표·움직임 줄이기·실패 재시도(009·010·011) | 세 시험 파일 | assertion 실패만 난다 |
| 4 | 뽑기·페이지 이벤트(012·013) | 두 시험 파일 | 012 는 red 이고 013 은 green 이다 |
| 5 | 공유·본편 길·개인정보 이벤트(014·015·016) | 세 시험 파일 | assertion 실패만 난다 |

앞 판은 TC 군집 단위 커밋 셋으로 batch 1~4 까지 쓰다 멈췄다. 이 판은 위 표대로 batch 하나에 커밋 하나씩 다섯 개로 냈다. 시험 파일 길이는 TC 하나 단위라 줄 수 상한은 TC 군집 단위로 풀었다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 5 | static | `corepack pnpm typecheck` 가 오류 0건이다. 이 PR 은 `typecheck` 범위 밖 파일만 바꾸고 인수 파일 컴파일은 V3 의 import 오류 0 이 본다 | `corepack pnpm typecheck` 가 오류 0건이다. 인수 테스트가 스텁 대상으로 컴파일된다(gate 층: static). |
| V2 | 5 | unit | `corepack pnpm test --exclude '**/acceptance/**'` 가 green 이다 | 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 green 이다. 기존 시험이 모두 그대로 선다(게이트 층: unit). |
| V3 | 1~5 | integration·widget | 결과 JSON 을 testcase 이름으로 견준다. 열네 TC 가 `AssertionError` 로 실패하고 006·013 이 통과한다. 이름이 `TC-epic-20261119-` 로 시작하는 testcase 가 정확히 16 이다 | `corepack pnpm test test/acceptance/epic-20261119` 를 돌리면 TC-001·002·004·005·007~012·014~017 이 assertion 으로 실패한다(red-first). TC-006·TC-013 은 `baseline: green` 이라 green 이다. |
| V4 | 5 | static | 파일 머리 환경 주석을 Grep 으로 본다. 001·004·007·008 파일이 `node` 이고 나머지가 `jsdom` 이다. `it` 이름 열여섯이 `authors` 와 일대일이다 | TC 열여섯의 `it` 이름이 모두 `TC-epic-20261119-<NNN>` 로 시작하고 `authors` 줄의 TC 와 일대일이다. |
| V5 | 5 | static | `ux.omikuji_draw_i` 검색이 0건이다 | `grep -rn "ux.omikuji_draw_i" test/acceptance/epic-20261119` 가 0건이다. |
| V6 | 5 | static | `git diff --name-only epic/epic-20261119` 의 경로가 `test/acceptance/epic-20261119/` 와 이 문서뿐이다 | 경로가 `test/acceptance/epic-20261119/` 와 `apps/web/test-support/` 아래에만 있다(이 판은 앞 경로만 쓴다). |

## 5. 리스크·트레이드오프

- 리스크: `apps/web/test-support/omikuji.ts` 는 앞 증분 시험이 많이 부르는 공용 도우미이고 qa 소유 경로도 아니다. 대응: 고치지 않고 새 도우미는 `support/roll.ts` 에 둔다. graphify skip 사유: 시험 폴더에 파일을 더했을 뿐 앱 코드 변경이 없다. graphify MCP 는 worktree 에서 막힌다.
- 리스크: 가짜 시계 한 칸 차이로 `+1119`·`+1120` 경계가 흔들린다. 대응: `t0` 를 발급 `fetch` 시각으로 직접 재고 `advanceTo` 가 절대 시각으로 이동한다.
- 리스크: 가짜 서버에 500 모드가 없다. 대응: `scriptedFetch` 가 첫 발급만 500 으로 답하고 이후는 실제 가짜 서버로 넘긴다.
- 리스크: 요소를 Key 로 못 찾으면 `TypeError` 가 날 수 있다. 대응: 찾기는 `one()` 으로 해 예외가 아니라 단언 실패가 되게 한다.
- 리스크: TC-006 을 문구로 찾으므로 문구가 바뀌면 시험이 깨진다. 대응: UX 문구 표 값(「꾹 눌러서 뽑기」)을 시험 안 상수로 둔다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3(001·004·007·008) 충족 · integration 앞 판에서 두 파일을 돌려 네 TC 가 AssertionError 로 실패했다. 이 판은 옛 head `52c8b3d9` 에서 그대로 옮겼고 `git diff 52c8b3d9` 에 시험 파일 차이가 없다(`omikuji.ts` 의 공백 한 줄만 다르다)<br>V5 충족 · static `ux.omikuji_draw_i` 검색 0건 | skip: 시험 도우미 둘(`rollFor`·`randomForRoll`)을 `support/roll.ts` 에 새로 뒀다(앞 커밋은 `apps/web/test-support/omikuji.ts` 에 더했다가 범위 위반으로 막혀 옮겼다). graphify MCP 가 worktree 에서 막힌다 | 앞 판에서 `TC-epic-20261119-007` 의 기대 백분율 일곱 값과 `TC-epic-20261119-004` 의 `SHAKE_TARGET_FACTOR` 기대를 스텁 옛 값으로 임시 교체해 실패 사유가 옮겨 가는 것을 봤고 원복했다 | 테스트: `test/acceptance/epic-20261119/tc-001-calm-source.test.ts`·`tc-004-007-008-odds-gauge.test.ts` ← V3 — 케이스 4개 / 경계값 3·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (001 은 소스 규약 정적 검사)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3(002·017·005) 충족 · widget 앞 판 실행에서 세 TC 모두 AssertionError 로 실패했다. 이 판은 그대로 옮겼다. 006 은 통과한다(`baseline: green`)<br>V5 충족 · static 검색 0건 | skip: 시험 파일과 jsdom 도우미(`support/kit.ts`) 신규 추가뿐이고 앱 코드 변경이 없다 | 앞 판에서 새 Key 를 옛 Key 로 임시 교체해 실패 사유가 Key 부재에서 다음 단언으로 옮겨 가는 것을 봤고 원복했다 | 테스트: `test/acceptance/epic-20261119/tc-002-keys-render.test.tsx`·`tc-017-hyung-result.test.tsx`·`tc-005-shake-threshold.test.tsx`·`tc-006-hold-baseline.test.tsx` ← V3 — 케이스 4개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2 (005 는 문턱 2배의 99·100 경계, 006 은 누름 시간 경계)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V3(009·010·011) 충족 · widget 앞 판 실행에서 세 TC 모두 AssertionError 로 실패했다(시간 초과·import 오류 0건). 이 판은 그대로 옮겼다 | skip: 시험 파일 셋과 `support/kit.ts` 에 export 를 더했을 뿐 앱 코드 변경이 없다 | 앞 판에서 새 Key 를 옛 Key 로 임시 교체해 실패 사유가 시각표 단언으로 옮겨 가는 것을 봤고 원복했다 | 테스트: `test/acceptance/epic-20261119/tc-009-stage-timeline.test.tsx`·`tc-010-reduced-motion.test.tsx`·`tc-011-failure-retry.test.tsx` ← V3 — 케이스 3개 / 경계값 3·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (+1119·+1120, +299·+300, 1259·1260 경계)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V3(012) 충족 · widget 앞 판 실행에서 AssertionError 로 실패했다<br>V3(013) 충족 · widget 통과한다. 테스트 계획이 `baseline: green` 을 단 TC 라 통과가 정상이다. 앱은 `config` 의 `page_location` 으로 경로를 알리고 시험은 그것을 `/omikuji`(쿼리 없음)로 읽는다 | skip: 시험 파일 둘과 `support/kit.ts` 에 도우미를 더했을 뿐 앱 코드 변경이 없다 | 앞 판에서 012 는 새 Key 를 옛 Key 로 임시 교체해 실패가 매개변수 단언으로 옮겨 가는 것을 봤고 013 은 기대 경로를 `/omikuji-x` 로 바꿔 red 가 되는 것을 봤다. 원복했다 | 테스트: `test/acceptance/epic-20261119/tc-012-draw-event.test.tsx`·`tc-013-page-view.test.tsx` ← V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 1<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V3(014·015·016) 충족 · widget `gate_verify.sh --only` 세 파일을 하나씩 돌렸다. 014 는 `(가) 이미지 저장 버튼 (ux.epic_20261119.02.save_image) 개수: expected [] to have a length of 1 but got +0`, 015 는 `(가) 본편 길 (ux.epic_20261119.02.main_path) 개수: expected [] to have a length of 1 but got +0`, 016 은 `흔들기 시작 버튼 (ux.epic_20261119.01.shake_start) 개수: expected [] to have a length of 1 but got +0` 로 실패했다. 세 파일 모두 `Failed to resolve import`·`TypeError`·`is not a function`·시간 초과 0건이다<br>V3(전체) 충족 · integration·widget `corepack pnpm test test/acceptance/epic-20261119 --reporter=json` 결과 testcase 16(통과 2·실패 14·skip 0·todo 0)이고 실패 사유가 모두 AssertionError 다. 통과는 `TC-epic-20261119-006`·`TC-epic-20261119-013` 뿐이다. `Failed to resolve import`·`TypeError`·`is not a function`·`UnimplementedError`·시간 초과가 0건이다<br>V4 충족 · static 파일 머리 환경 주석이 001·004·007·008 은 `node` 이고 나머지 열두 TC 는 `jsdom` 이다<br>V5 충족 · static `ux.omikuji_draw_i` 검색 0건<br>V6 충족 · static 변경 경로가 `test/acceptance/epic-20261119/` 와 이 문서뿐이다(범위 위반 재작업 뒤 값은 아래 Notes) | skip: 시험 파일 셋 신규 추가뿐이고 앱 코드 변경이 없다 | `TC-epic-20261119-014`: 새 Key 넷을 스텁 결과 화면의 옛 Key 로 임시 교체했다. `TC-epic-20261119-015`: `E_MAIN` 만 옛 본편 길 Key 로 교체했다. `TC-epic-20261119-016`: 결과 화면 Key 셋과 패널 Key 둘을 교체했다. 셋 다 시험이 통과로 바뀌었다. 곧 red 사유는 새 Key 부재 하나뿐이고 새 Key 만 달리면 앞 증분 동작으로 green 이 된다는 뜻이다. 이벤트 값·순서가 틀렸을 때 red 가 되는지는 앱 코드를 고칠 수 없어 확인하지 못했다. 모두 원복했고 `ux.omikuji_draw` 검색이 0건이다 | 테스트: `test/acceptance/epic-20261119/tc-014-share-events.test.tsx`·`tc-015-saju-cta.test.tsx`·`tc-016-event-privacy.test.tsx` ← V3 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 17 (014 는 열 경우, 015 는 세 경우 중 판정 순서 하나, 016 은 네 항목)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V3 대응. 한 TC 가 한 `it` 이고 관측 경우는 `runSteps` 로 묶었다. 015 (나) 결제 화면 경우는 앞 증분 동작이라 스텁 위에서 통과하고 같은 `it` 의 (가)·(다) 가 red 를 만든다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- stack_references: `~/.ai-config/references/ui-quality.md`
- 확인 항목(context/TASK-0a.md 5절) 가운데 이 task 가 새로 확인한 것만 적는다.
  - 2번: `shakeStep` 은 첫 표본이 기준이고 이후는 `hypot` 차이에서 바닥 3 을 뺀다. `SHAKE_TARGET_FACTOR` 는 스텁에서 1 이다. 시험이 TC-004 머리에서 `shakeAmps(total)` 를 `shakeStep` 에 접어 총합이 `total` 인지 스스로 먼저 본다.
  - 3번: 가짜 타이머는 `Date`·`performance` 를 함께 올린다. 패널이 어느 시계를 읽는지는 구현 본문을 읽지 않아 확인하지 않는다. `t0` 를 `fetch` 시각의 `Date.now()` 로 재서 이 의존을 피한다.
  - 7번: `usePrefersReducedMotion` 이 이미 있다. `matchMedia` 대역은 앞 증분 `installMatchMedia` 를 쓰고 센서 문맥을 먼저 놓는다.
  - 1·4·6·8번: 구현 task 가 확인한다. TC-013 은 `event`·`config` 두 꼴을 모두 읽는다.
- 시험이 `vi.mock` 으로 대체해야 하는 모듈은 앞 증분 i5 `task1-events.test.tsx` 머리 줄과 같다(`server-only`·`sqliteD1`·`next/font/local`·`next/headers`·`next/navigation`, TC-015 는 결제 화면용 대체까지).
- 범위 위반 재작업: 앞 검증이 `apps/web/test-support/omikuji.ts` 를 qa 소유 밖 경로로 막았다. 이 파일을 epic 가지 상태로 되돌리고 `rollFor`·`randomForRoll` 을 `support/roll.ts` 로 옮겼다(task 2절이 허용한 길). `tc-004-007-008-odds-gauge.test.ts` 의 import 만 바뀌었다. 재작업 뒤 결과는 아래와 같다.
  - V6: `git diff --name-only origin/epic/epic-20261119` 경로가 `test/acceptance/epic-20261119/` 와 이 문서뿐이고 `apps/web/` 아래는 0건이다.
  - V3: `corepack pnpm test test/acceptance/epic-20261119 --reporter=json` 의 testcase 16 중 통과 2(`TC-epic-20261119-006`·`-013`) 실패 14다. `Failed to resolve import`·`TypeError`·`is not a function`·`UnimplementedError`·시간 초과가 0건이다.
  - V1·V2: 게이트 래퍼가 `GATE_VERIFY_RESULT=green` 이다(install·test·typecheck·lint·build 5개).
  - V5: `ux.omikuji_draw_i` 검색이 0건이다.
- 착수 지점: _N/A_
