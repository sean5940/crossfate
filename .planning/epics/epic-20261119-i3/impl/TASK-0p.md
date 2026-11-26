<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-27
last-reviewed: 2026-11-27
status: draft
epic-key: epic-20261119-i3
task-id: TASK-0p
input-docs:
  - .planning/epics/epic-20261119-i3/brief.md
  - .planning/epics/epic-20261119-i3/tasks/TASK-0p.md
  - .planning/epics/epic-20261119-i3/context/TASK-0p.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0p 인수 테스트 (QA)

## 판정 요약

- 만드는 것: 테스트 계획의 자동 TC 여덟을 `test/acceptance/epic-20261119-i3/` 에 TC 마다 파일 하나로 쓴다. 이 에픽에만 필요한 도우미는 같은 디렉터리 `support/` 에 둔다. 앞 증분 도우미는 import 로만 쓴다.
- 지금 판정할 것:
  1. TC-002 (나) 의 「그 앞머리로 시작하는 이름」 은 `includes` 로 견준다. TASK-0a 머지본의 `failedNames` 는 vitest `fullName` 이라 describe 이름이 앞에 붙는다(TASK-0a 구현 문서 판정 요약 4번). task N절 「값이 테스트 계획과 다르면 시험 쪽이 머지본을 따르되 관측 결과는 바꾸지 않는다」 를 따랐다.
  2. 발급 요청 본문은 `{ requestKey }` 하나이고 409 본문의 `lastResultPath` 는 접두 없는 `/omikuji/result/<날짜>/3` 이다(TASK-0a 구현 문서 N절 테스트 계획 5번). TC-005·006 은 끝 글자만 견준다.
- 남은 위험:
  - TC-007 은 쓰는 시점에 green 일 수 있다(task N절). `baseline: green` 표지가 없는 TC 가 green 으로 나오면 고치지 않고 `needs_human` 으로 멈춘다.
  - TC-001·002 는 자식 프로세스로 앞 증분 네 디렉터리씩 돌려 1분 안팎 걸린다(TASK-0a 기준 실행 49,926ms).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1. QA 역할이라 앱 구현 코드(`apps/web/components/**`·`apps/web/app/**`·`apps/web/server/**`)를 읽지 않는다. 입력은 context 사본(TC 원문·ADR-0052 6절 시그니처), TASK-0a 구현 문서 N절 확인 항목, 시험 진입점(`apps/web/test-support/`)과 앞 증분 시험 도우미다.
- A2. 앞 증분 공통 항목(「시험 세계」·「가짜 서버」·「이동」·「누르고 있기」·「GA4 대역」·「화면에 들어옴」·「움직임 줄이기 대역」·「결과 화면 렌더」 등)은 `test/acceptance/epic-20261119/support/kit.ts` 가 다시 내보내는 `omikuji-draw-i5/support/*` 도우미를 쓴다.
- A3. `stubAudio()` 는 `{ created, plays, restore }`, `stubVibrate()` 는 `{ calls: number[][], restore }` 다(TASK-0a N절 테스트 계획 3번). 소리 켜기를 켠 패널은 누를 때 소리 없는 재생을 하므로 앞 증분 TC-015 처럼 들리는 재생만 `audio.plays` 로 센다.
- A4. `renderSiteChrome` 은 page 를 `main` 으로 감싸지 않는다. 결과 화면이 이미 `main` 을 그린다(TASK-0a 판정 요약 1번).
- A5. 지난 날짜의 「오늘의 운세 뽑으러 가기」 Key 는 `ux.omikuji_draw_i4.02.redraw_past` 다. TC-008 은 원문대로 글로 찾는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `test/acceptance/epic-20261119-i3/tc-001-must-dirs.test.ts` | 신규 | TC-001 (node) | read |
| `test/acceptance/epic-20261119-i3/tc-002-should-dirs.test.ts` | 신규 | TC-002 (node) | read |
| `test/acceptance/epic-20261119-i3/tc-005-daily-limit.test.ts` | 신규 | TC-005 (node, sqlite·file) | read |
| `test/acceptance/epic-20261119-i3/tc-003-hyung-page.test.tsx` | 신규 | TC-003 (jsdom) | read |
| `test/acceptance/epic-20261119-i3/tc-004-main-path.test.tsx` | 신규 | TC-004 (jsdom) | read |
| `test/acceptance/epic-20261119-i3/tc-006-exhausted.test.tsx` | 신규 | TC-006 (jsdom) | read |
| `test/acceptance/epic-20261119-i3/tc-007-effects-order.test.tsx` | 신규 | TC-007 (jsdom) | read |
| `test/acceptance/epic-20261119-i3/tc-008-calm-controls.test.tsx` | 신규 | TC-008 (jsdom) | read |
| `test/acceptance/epic-20261119-i3/support/*.ts` | 신규 | 이 에픽만 쓰는 도우미(필요할 때만) | read |
| `.planning/epics/epic-20261119-i3/impl/TASK-0p.md` | 신규 | 이 문서 | read |

**손대지 말 것**: 앞 증분 시험 디렉터리 여덟과 그 `support/`(읽기만), `apps/web/**` 전부.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 자식 실행과 하루 한도 인수 시험 | `tc-001-must-dirs.test.ts`, `tc-002-should-dirs.test.ts`, `tc-005-daily-limit.test.ts` | `corepack pnpm test test/acceptance/epic-20261119-i3` JSON 리포트: 001·005 green, 002 assertion 실패 |
| 2 | 결과 화면 본편 길 인수 시험 | `tc-003-hyung-page.test.tsx`, `tc-004-main-path.test.tsx`, `support/` | 같은 명령: 003 assertion 실패, 004 green |
| 3 | 뽑기 패널 소진·효과 순서 인수 시험 | `tc-006-exhausted.test.tsx`, `tc-007-effects-order.test.tsx`, `support/` | 같은 명령: 006·007 assertion 실패 |
| 4 | calm 컨트롤 인수 시험 | `tc-008-calm-controls.test.tsx`, `support/` | 같은 명령: 008 assertion 실패. 마지막에 게이트 래퍼 전체 green |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 4 | static | 게이트 래퍼의 `corepack pnpm typecheck` 오류 0. 인수 시험은 tsconfig 범위 밖이라 vitest 로딩 오류 0건(리포트에 시험 없이 실패한 파일 0)으로 스텁 대상 컴파일을 함께 본다 | `corepack pnpm typecheck` 가 오류 0건이다. 인수 테스트가 스텁 대상으로 컴파일된다(게이트 층: static). |
| V2 | 4 | unit | 게이트 래퍼 green(`--exclude '**/acceptance/**'`) | 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 green 이다. 기존 시험이 그대로 선다(게이트 층: unit). |
| V3 | 1·2·3·4 | integration | `corepack pnpm test test/acceptance/epic-20261119-i3 --reporter=json` 리포트에서 001·002·005 의 상태와 실패 메시지 종류(AssertionError)를 센다 | `corepack pnpm test test/acceptance/epic-20261119-i3` 를 돌리면 TC-002·003·006·007·008 이 assertion 으로 실패한다(red-first, 컴파일·`import` 오류가 아니다). 승인된 테스트 계획이 `baseline: green` 을 단 TC-001·004·005 는 green 이어도 된다(게이트 층: integration·widget). |
| V3 | 2·3·4 | widget | 같은 리포트에서 003·004·006·007·008 | (위와 같음) |
| V4 | 4 | static | 리포트의 `fullName` 과 파일 첫 줄을 Grep 으로 본다 | TC 여덟의 `it` 이름이 모두 `TC-epic-20261119-i3-<NNN>` 로 시작하고 `authors` 줄의 TC 와 일대일이다. 파일 머리 환경 주석은 integration TC(001·002·005)가 `// @vitest-environment node`, widget TC(003·004·006·007·008)가 `// @vitest-environment jsdom` 이다. |
| V5 | 1 | static | 두 파일을 Grep: `330_000`/`330000`, `timeoutMs: 300000`, 인자 목록에 `epic-20261119-i3` 없음 | TC-001·002 파일이 `test/acceptance/epic-20261119-i3` 를 `runAcceptanceDirs` 인자로 넘기지 않고 시험 제한 시간 330000ms, `timeoutMs: 300000` 을 쓴다. |
| V6 | 4 | static | `git diff --name-only origin/epic/epic-20261119-i3`(이 문서 경로 하나만 예외) | `git diff --name-only epic/epic-20261119-i3` 의 경로가 모두 `test/acceptance/epic-20261119-i3/` 아래다. |

## 5. 리스크·트레이드오프

- 리스크: 이 task 구현 문서가 V6 의 경로 밖이다. 대응: QA 규칙이 이 문서 한 경로를 task 소유로 본다. PR 본문에 적는다.
- 리스크: 스텁 예외로 red 가 나면 `red_first_missing` 이다. 대응: 리포트의 실패 메시지가 모두 AssertionError 인지 센다.
- graphify skip 사유: 새 시험 파일만 더하고 공용 심볼을 바꾸지 않는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 충족 · integration: 001 green, 002 AssertionError(`epic-20261119` 의 failed 1, failedNames 에 `TC-epic-20261119-001`), 005 (sqlite)·(file) green<br>V5 충족 · static: 두 파일 모두 `timeoutMs: 300000`·시험 한도 `330000`, `runAcceptanceDirs` 인자에 `epic-20261119-i3` 없음 | skip: 새 시험 파일만 더했고 공용 심볼을 바꾸지 않았다 | 001: skipped 기대를 0 에서 1 로 잠시 바꿔 red(`expected +0 to be 1`) 확인 뒤 되돌림. 005: 네 번째 응답 기대를 409 에서 200 으로 잠시 바꿔 두 저장소 모두 red 확인 뒤 되돌림. 002: 스텁 위에서 이미 red | 테스트: `test/acceptance/epic-20261119-i3/tc-001-must-dirs.test.ts`·`tc-002-should-dirs.test.ts`·`tc-005-daily-limit.test.ts` ← V3·V5 — 케이스 4개(005 는 sqlite·file 두 it) / TC 원문과 일대일<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 충족 · widget: 003 AssertionError(daeun 의 새 Key G 0개·글 빔·main 밖·순서, 흉 셋의 견줄 G 글 빔). 흉 쪽 (0)~(4) 와 daeun 의 `E_MAIN`·`omikuji_saju_cta_view` 는 지금 green. 바닥 때문에 어긋난 곳은 없다. 004 green(baseline) | skip: 위와 같음 | 004: `MAIN_PATH_TEXT` 에 글을 덧붙인 변이로 AssertionError red 확인 뒤 되돌림. 003: 스텁 위에서 이미 red | 테스트: `tc-003-hyung-page.test.tsx`·`tc-004-main-path.test.tsx`·`support/result.ts` ← V3 — 케이스 2개 / 화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개. 경우는 `runSteps`·`softChecks` 로 묶음<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V3 충족 · widget: 006 AssertionError(소진 응답 뒤 `document.activeElement` 가 `BODY`. (가)의 나머지와 (나)(다)는 green). 007 AssertionError(이동 순간 `atReplace.remaining` 이 3, 기대 2. (가)(다) 둘 다. 이동 전 시각표와 (나)는 green) | skip: 위와 같음 | 해당 없음: 두 TC 모두 스텁 위에서 이미 red 이고 red 원인이 계획 N절 추정(포커스 스텁, 같은 틱 갱신)과 같다 | 테스트: `tc-006-exhausted.test.tsx`·`tc-007-effects-order.test.tsx`·`support/panel.ts` ← V3 — 케이스 2개 / 화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: TC 하나에 it 하나, (가)(나)(다)는 `runSteps`·`softChecks`<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 충족 · widget: 008 AssertionError(열한 상태 모두 `calmControlKind` null 과 `rounded-full`·`h-14` 낱말). 머리 단언(`CALM_CONTROL_PX` 값, 빈 글·`rounded-full` 이 null)은 green<br>V1 충족 · static 래퍼 `corepack pnpm typecheck` green. 인수 시험은 tsconfig 밖이라 vitest 로딩 오류 0건(리포트 `/tmp/tc0p-all.json`, 9건 모두 실행)으로 컴파일을 함께 봤다<br>V2 충족 · unit 래퍼 `GATE_VERIFY_RESULT=green checks=4`(task 모드: `vitest run --changed --exclude '**/acceptance/**'`·typecheck·lint. 전체 test·build 는 묶음 CI 몫)<br>V4 충족 · static: 리포트 `fullName` 9개가 모두 TC-ID 로 시작하고 TC 여덟과 일대일. 001·002·005 첫 줄 node, 003·004·006·007·008 첫 줄 jsdom<br>V6 충족 · static: `git status` 의 새 경로가 `test/acceptance/epic-20261119-i3/` 와 이 구현 문서뿐 | skip: 위와 같음 | 해당 없음: 스텁(`calmControlKind` 가 늘 null) 위에서 이미 red | 테스트: `tc-008-calm-controls.test.tsx` ← V3 — 케이스 1개 / 화면 동작 1(상태 열한 개를 `runSteps` 로 묶음)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: red-first 판정이 TC 단위라 it 하나<br>모킹: `server-only`·`next/font`·`next/headers`·`next/navigation` 은 앞 증분과 같은 대체<br>주석 문체: 직역·의인화·자리 0건 |

### 리뷰 기록 (2026-11-27, base origin/epic/epic-20261119-i3)

- 변경필요 0건, 확인필요 4건, 제안 5건이 나왔다. 코드는 고치지 않았다.
- 확인필요 1(소리·진동을 `t0` 뒤 증가분으로 센다): 앞 증분 TC-015 의 규약을 따랐다. 뽑기를 확정하기 전 게이지가 차는 동안의 흔들기 효과는 TC 가 보는 효과가 아니다. 절대 수로 견주면 그 효과 때문에 구현이 맞아도 red 가 된다.
- 확인필요 2(TC-008 이 센서 있는 기기 문맥을 고름): (1) 에서 `shake_start` 가 그려져야 원문의 컨트롤 셋을 볼 수 있어 골랐다.
- 확인필요 3(TC-008 (3) 의 붙잡힌 요청 1건 단언): 응답을 붙잡아 둔 화면인지 확인하는 전제 단언이다.
- 확인필요 4(V6 경로와 이 구현 문서): QA 규칙이 이 문서 경로를 task 소유로 본다. PR 본문에 적는다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`
- 작은 변경 예외 아님: 새 파일 여덟이라 batch 넷으로 나눴다.
- 이 에픽 인수 시험 전체 실행(`corepack pnpm test test/acceptance/epic-20261119-i3`, 리포트 `/tmp/tc0p-all.json`): 9건 중 통과 4(001, 004, 005 sqlite·file), 실패 5(002·003·006·007·008), 실패 메시지는 모두 AssertionError, pending·todo 0, 로딩 실패 0.
- TASK-2 에 알릴 것: TC-008 (2) 는 원문대로 소리 토글의 켜짐 상태 낱말 집합이 꺼짐 상태와 같아야 한다고 본다. 켜짐을 색 낱말로 바꾸면 이 단언이 red 다. (3) 응답을 붙잡은 화면에는 지금 `shake_start` 가 없고 `hold_draw` 만 남는다. 원문 「남아 있는」 대로 남은 것만 본다.
