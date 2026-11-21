<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-20
last-reviewed: 2026-11-20
status: draft
epic-key: epic-20261119
task-id: TASK-0a
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 인터페이스 스텁

## 판정 요약

- 만드는 것: ADR-0047 6절 시그니처의 새 심볼을 컴파일되게 세운다. 확률표 판정 넷(`gradeForRoll` 등)·문턱 상수 둘·연출 reducer·`PullBucket` 은 스텁이다. `ux-key.ts` 레지스트리 32개와 `calm.ts` 상수는 실제 값이다. 기존 가중치·`SHAKE_TARGET`(300)·`drawOutcome` 은 값과 동작을 바꾸지 않는다.
- 지금 판정할 것: 없다. 스텁 값(`gradeForRoll` 은 고정 단계, `validateGradeWeights` 는 빈 배열, 지연 함수 둘은 0)은 task 명세와 context 1절의 「스텁 규칙」을 그대로 따른 것이다. task V 와 다르게 가는 결정도 없다.
- 남은 위험: (1) `MOVED_UX_KEYS` 에 이번 짝을 지금 넣으면 `test-support/__tests__/omikuji-i5-exports.test.ts` 가 `to` 목록을 둘로 고정해 red 가 된다. 그래서 빈 배열 둘만 둔다. (2) ADR-0047 N절 항목 가운데 가짜 타이머가 `performance.now()` 를 올리는지는 이 task 에서 닫지 못했다(5절 표의 3번).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 이 task 는 새 심볼만 더한다. `OMIKUJI_GRADE_WEIGHTS`(만분율 1000·1500·2500·3000·1200·600·200)·`SHAKE_TARGET`(300)·`drawOutcome` 의 값과 동작은 바꾸지 않는다(V3).
- A2: `SHAKE_TARGET_BASE = 300`, `SHAKE_TARGET_FACTOR = 1` 이다. `SHAKE_TARGET` 줄(`= 300`)은 V3 가 값 줄 변경을 막아 글자 그대로 둔다. 곱으로 잇는 일은 구현 task 가 한다. `shakeStep` 의 계산식은 그대로 `SHAKE_TARGET` 을 쓴다.
- A3: 판정 스텁의 값은 새 표와 달라도 된다. 시그니처만 context 1절과 같다. 쓰지 않는 인자는 `void 인자;` 한 줄로 읽어 lint 경고를 막는다.
- A4: 스텁 값은 아래로 정한다. `OMIKUJI_WEIGHT_TOTAL = 100000`, `OMIKUJI_GRADE_PERCENT` 는 기존 만분율 표를 100 으로 나눈 값(10·15·25·30·12·6·2), `gradeForRoll` 은 `"botong"` 고정, `validateGradeWeights` 는 `[]`, `shakeEndDelayMs`·`pullDurationMs` 는 0.
- A5: `MOVED_UX_KEYS` 는 기존 ADR-0046 의 두 짝에 `MOVED_SCREEN_01`·`MOVED_SCREEN_02_03` 두 빈 배열을 펼쳐 만든다. 옛 Key 문자열은 소스에 글자째 적지 않는다. 소스 훑기 시험이 `apps/web`·`test`·`integration_test` 를 모두 훑는다.
- A6: `usePrefersReducedMotion` 은 머지본에 없다. 인라인 `matchMedia` 가 `StickyBuyBar.tsx`·`StartSlotFocus.tsx` 에 있을 뿐 훅이 아니다. 새 파일로 만든다.
- A7: 쓰기 범위는 `apps/web/` 아래뿐이다. `test/` 와 `apps/web/test-support/` 는 쓰지 않는다(V4). 이 task 에 새 화면이나 새 뷰가 없어 컨테이너 대안 판정은 해당 없다. 결함 수정 task 도 아니라 근본 원인 표를 뺀다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/omikuji/grades.ts` | 수정 | `OMIKUJI_WEIGHT_TOTAL`·`OMIKUJI_GRADE_PERCENT`·`gradeForRoll`·`validateGradeWeights` 를 더한다. 기존 줄은 그대로 | read |
| `apps/web/components/omikuji/gauge.ts` | 수정 | `SHAKE_TARGET_BASE`·`SHAKE_TARGET_FACTOR` 를 새 줄로만 더한다. `SHAKE_TARGET = 300` 줄은 그대로 둔다(V3) | read |
| `apps/web/components/omikuji/ux-key.ts` | 수정 | `EpicKeyScreen`·`EpicKeyElement`·`uxKeyE20261119`·`EPIC_20261119_KEYS`·`MOVED_SCREEN_*` 를 더하고 `MOVED_UX_KEYS` 에 빈 배열 둘을 펼친다 | read |
| `apps/web/components/omikuji/calm.ts` | 신규 | `CALM_PRIMARY`·`CALM_OUTLINE`·`CALM_TOGGLE` 클래스 묶음 상수 | read |
| `apps/web/components/omikuji/draw-stage.ts` | 신규 | 연출 타입·`STAGE_MOTION`·`PULL_EASING` 실제 값, reducer·지연 함수는 스텁 | read |
| `apps/web/components/omikuji/use-reduced-motion.ts` | 신규 | `usePrefersReducedMotion` 훅. 머지본에 같은 훅이 없다 | read |
| `apps/web/components/omikuji/PullBucket.tsx` | 신규 | `'use client'`. 래퍼 요소만 그리는 스텁 | read |

수정 세 경로는 Read 로 실재를 확인했다. 신규 네 경로가 들어갈 `apps/web/components/omikuji/` 디렉터리에는 같은 이름 파일이 지금 없다(Glob 확인). qmd MCP 가 연결에 실패해 Glob·Grep 으로 보완했다.

**손대지 말 것**:

- `apps/web/server/omikuji/random.ts` 의 `drawOutcome`(`OMIKUJI_GRADE_WEIGHTS` 를 누적해 단계를 고른다). 새 상수를 쓰도록 바꾸는 일은 구현 task 몫이다.
- `grades.ts` 의 `OMIKUJI_GRADE_WEIGHTS` 값 줄과 `gauge.ts` 의 `shakeStep`·`holdGauge`·`HOLD_DURATION_MS`·`SHAKE_NOISE_FLOOR`·`SENSOR_SILENCE_MS`.
- `ux-key.ts` 의 `uxKeyI2`~`uxKeyI5` 와 기존 두 `MOVED_UX_KEYS` 짝.
- `apps/web/components/omikuji/OmikujiDrawPanel.tsx`·`apps/web/components/ui.ts`·테마 파일·`apps/web/test-support/`·`test/` 전체. 패널에 Key 를 다는 일과 테마 토큰은 구현 task 몫이다.
- `apps/web/server/omikuji/__tests__/exports.test.ts` 의 표. 새 심볼은 표에 넣지 않는다(기존 이름 존재만 본다).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 서버·게이지 상수 스텁, Key 레지스트리, calm 상수 | `apps/web/server/omikuji/grades.ts`, `apps/web/components/omikuji/gauge.ts`, `apps/web/components/omikuji/ux-key.ts`, `apps/web/components/omikuji/calm.ts` | `corepack pnpm typecheck`, V3·V5 의 git diff·grep. 새 테스트 파일은 없다(5절 근거) |
| 2 | 연출 단계 스텁, 움직임 줄이기 훅, 통 래퍼 | `apps/web/components/omikuji/draw-stage.ts`, `apps/web/components/omikuji/use-reduced-motion.ts`, `apps/web/components/omikuji/PullBucket.tsx` | batch 2 뒤 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119` 로 V1·V2·V4 를 한 번에 본다 |

batch 1 은 파일 넷이고 바뀌는 줄이 거의 모두 새 심볼 추가라 200줄 안이다. batch 2 는 파일 셋이다. 어느 batch 도 화면에 배치되지 않아 위젯 신설과 배치를 가르는 문제가 없다.

batch 1 상세:

1. `grades.ts` 에 더한다. `OMIKUJI_WEIGHT_TOTAL = 100000`(스텁 주석을 붙인다). `OMIKUJI_GRADE_PERCENT: Readonly<Record<OmikujiGrade, number>>` 는 `OMIKUJI_GRADE_WEIGHTS` 를 100 으로 나눈 값을 `OMIKUJI_GRADES` 순회로 만든다. `gradeForRoll(roll: number): OmikujiGrade` 는 `void roll; return "botong";`. `validateGradeWeights(weights: Readonly<Record<OmikujiGrade, number>> = OMIKUJI_GRADE_WEIGHTS): readonly string[]` 는 `void weights; return [];`. 모두 `export const|function` 한 줄 머리로 쓴다.
2. `gauge.ts` 에 `export const SHAKE_TARGET_BASE = 300`, `export const SHAKE_TARGET_FACTOR = 1` 을 새 줄로 더한다. 기존 `export const SHAKE_TARGET = 300;` 줄은 글자 그대로 둔다(V3 가 값 줄 변경을 막는다. 5절 리스크 1 참조).
3. `ux-key.ts` 에 더한다. `EpicKeyScreen`·`EpicKeyElement<S>` 는 context 1절 타입 그대로. `uxKeyE20261119` 는 `` `ux.epic_20261119.${screen}.${element}` `` 를 낸다. `EPIC_20261119_KEYS` 는 brief 레지스트리 32개(화면 01 열두 개·02 열세 개·03 일곱 개)를 글자째 한 줄씩 적는다. `MOVED_SCREEN_01`·`MOVED_SCREEN_02_03` 는 `readonly { readonly from: string; readonly to: string }[]` 빈 배열이다. `MOVED_UX_KEYS` 는 기존 둘 뒤에 두 배열을 펼친다.
4. `calm.ts` 는 `ui.ts` 의 `buttonPrimary` 가 쓰는 `var(--color-*)` 토큰 클래스를 참고해 만들되 `rounded-full` 대신 `rounded-md` 를 쓴다. 색 리터럴(`#hex`·`rgb(`·`hsl(`·`oklch(`)과 `w-[Npx]`·`min-w-[Npx]`·`max-w-[Npx]` 를 쓰지 않는다. 토큰 `calm` 은 구현 task 가 테마에 더하므로 이 task 는 쓰지 않는다. 겉모습은 구현 task 몫이다.

batch 2 상세:

1. `draw-stage.ts` 는 context 1절 타입 일곱 개와 `STAGE_MOTION`(`as const` 로 값 고정: 8·280·2·4·52·560·700)·`PULL_EASING`('cubic-bezier(0.2, 0.7, 0.2, 1)')을 실제 값으로 쓴다. `initialDrawStage()` 는 `{ stage: 'idle', motion: 'full', responded: false }`. `drawStageReducer(state, event)` 는 상태를 그대로 돌려준다(`event` 는 `void event;`). `shakeEndDelayMs`·`pullDurationMs` 는 0 을 돌려준다.
2. `use-reduced-motion.ts` 는 `'use client'`. `useState(false)` 로 서버 렌더를 false 로 두고 `useEffect` 에서 `window.matchMedia('(prefers-reduced-motion: reduce)')` 를 읽고 `change` 이벤트를 듣고 정리 함수로 끊는다. `matchMedia` 가 함수가 아니면(jsdom) false 를 유지한다.
3. `PullBucket.tsx` 는 `'use client'`. `PullBucket({ stage, motion })` 는 `<div data-ux-key={uxKeyE20261119('01','bucket')} aria-hidden="true" data-stage={stage} data-motion={motion} />` 만 그린다. 막대·SVG·`video`·`img` 를 넣지 않는다. 반환형은 저장소 관례대로 `JSX.Element`.

## 4. 검증 매핑

모든 V 는 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119` 하나로 돈다. 래퍼가 못 보는 줄(V3·V4·V5 의 git diff·grep)은 시나리오 칸의 명령을 따로 돌려 자가검증 기록에 적는다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2 | static | `corepack pnpm typecheck` 가 오류 0건. 새 심볼이 context 1절 시그니처대로 컴파일된다(batch 마다 한 번, 끝에 래퍼) | `corepack pnpm typecheck` 가 오류 0건이다. 새 심볼(`gradeForRoll`·`validateGradeWeights`·`SHAKE_TARGET_BASE`·`drawStageReducer`·`PullBucket`·`uxKeyE20261119`·`CALM_PRIMARY` 등)이 6절 시그니처대로 import 된다(gate 층: static). |
| V2 | 2 | unit | `corepack pnpm test --exclude '**/acceptance/**'` 전체. 기존 `gauge.test.ts`(SHAKE_TARGET 300 비교)·`omikuji.test.ts`(가중치·`SHAKE_TARGET`)·`omikuji-i5.test.ts`(소스 훑기)·`omikuji-i5-exports.test.ts`(`to` 둘)가 그대로 선다 | 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 green 이다. 기존 시험이 모두 그대로 선다(게이트 층: unit). |
| V3 | 1 | static | `git diff origin/epic/epic-20261119 -- apps/web/server/omikuji/grades.ts apps/web/components/omikuji/gauge.ts` 에서 `OMIKUJI_GRADE_WEIGHTS` 값 일곱 줄이 안 바뀌었고 `SHAKE_TARGET` 의 결과 값이 300 으로 같다(`gauge.test.ts` 와 `omikuji.test.ts:588` 이 300 을 견준다) | `git diff epic/epic-20261119 -- apps/web/server/omikuji/grades.ts apps/web/components/omikuji/gauge.ts` 에서 기존 `OMIKUJI_GRADE_WEIGHTS`·`SHAKE_TARGET` 의 값 줄이 바뀌지 않았다(새 심볼 추가뿐). |
| V4 | 1, 2 | static | `git diff --name-only origin/epic/epic-20261119` 의 모든 줄이 `apps/web/` 로 시작한다. 구현 문서(`.planning/`)는 이 문서를 승인한 쪽이 따로 커밋하므로 diff 에 들면 제외한다 | `git diff --name-only epic/epic-20261119` 의 경로가 모두 `apps/web/` 아래다(`test/` 아래와 `apps/web/test-support/` 변경 없음). |
| V5 | 1 | static | `grep -c "EPIC_20261119_KEYS" apps/web/components/omikuji/ux-key.ts` 가 1 이상, `grep -c "ux\.epic_20261119\." apps/web/components/omikuji/ux-key.ts` 가 32 이상 | `grep -c "EPIC_20261119_KEYS" apps/web/components/omikuji/ux-key.ts` 가 1 이상이고 같은 파일의 레지스트리 값이 `ux.epic_20261119.` 로 시작하는 서른둘이다(`grep -c "ux\.epic_20261119\." apps/web/components/omikuji/ux-key.ts` 로 센 줄이 32 이상). |

## 5. 리스크·트레이드오프

- 리스크 1(V3 문구): `SHAKE_TARGET` 을 곱으로 바꾸면 값 줄 텍스트가 바뀌어 V3 의 「값 줄이 바뀌지 않았다」를 어긴다. 그래서 `SHAKE_TARGET = 300` 줄은 그대로 두고 `SHAKE_TARGET_BASE = 300` 을 따로 더했다. 둘을 곱으로 잇는 일은 구현 task 가 한다(context 1절 시그니처 `BASE * FACTOR` 는 그때 맞춘다).
- 리스크 2(이름 겹침): 기존 시험이 쓰는 이름과 새 이름이 겹치지 않는다. 새 이름은 `ux-key.ts` 의 `uxKeyE20261119`·`EPIC_20261119_KEYS`·`MOVED_SCREEN_*` 이고 기존은 `uxKeyI2`~`I5` 뿐이다. `exports.test.ts` 는 "표의 이름이 서로 겹치지 않는다" 만 보고 새 심볼을 요구하지 않는다.
- 리스크 3(소스 훑기 시험): `ux-key.ts` 의 새 레지스트리 문자열은 `ux.epic_20261119.` 로 시작하므로 앞 증분 옛 Key 와 겹치지 않는다. 옛 Key 문자열을 어느 새 파일에도 글자째 적지 않는다.
- 리스크 4(빈 `MOVED_UX_KEYS` 펼침): 짝을 넣으면 `omikuji-i5-exports.test.ts` 의 `to` 목록 단언이 깨진다. 이 task 는 빈 배열만 둔다. 짝은 Key 를 요소에 다는 구현 task 가 이 시험과 함께 고친다.
- 리스크 5(스텁 red): 스텁 값은 TC-004·007·008 을 red 로 둔다. 이 task 의 게이트는 `--exclude '**/acceptance/**'` 라 영향이 없다. 인수 테스트는 TASK-0p 가 쓴다.
- 대응: 두 batch 모두 기존 심볼의 값·줄을 읽기만 하고 새 줄만 더한다. 래퍼를 batch 2 뒤에 한 번 돌려 V1~V5 를 닫는다.
- 공용 심볼 fan-in: graphify skip 사유 — `.planning/graphify-out/graph.json` 이 없다(`get_neighbors` 가 `graph.json not found`). 대조 호출은 못 했고 Grep 으로 호출자를 셌다. `SHAKE_TARGET` 은 `gauge.ts` 안(`shakeStep`)과 시험 5곳이 쓴다(`gauge.test.ts`·`omikuji.test.ts`·`test/acceptance/omikuji-draw-i3/task2-draw-panel.test.tsx`·`test/acceptance/omikuji-draw-i5/support/tc4to9.ts`·`test/acceptance/omikuji-draw/task1-draw-panel.test.tsx`). `OMIKUJI_GRADE_WEIGHTS` 는 `random.ts` 와 시험 3곳이 쓴다. 값이 안 바뀌므로 호환성 전략은 값 유지 하나다. `MOVED_UX_KEYS` 는 시험 4곳(`omikuji-i5.test.ts`·`omikuji-i5-exports.test.ts`·`test/acceptance/omikuji-draw-i5/env.test.ts`·`task1-keys-verses.test.ts`)이 쓴다. 계약은 값 유지와 길이 2 유지다.
- 결함 종류 다섯: 이 task 는 경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정을 새로 쓰거나 고치지 않는다. 판정 스텁은 판정을 하지 않는 고정 값이다. 그래서 batch 에 새 테스트 파일을 두지 않는다. 판정 시험은 구현 task 와 TASK-0p 가 쓴다.

### 첫 task 확인 항목 (ADR-0047 N절, 앱 코드 쪽)

번호는 context 5절 「엔지니어 확인 요청」 순서다. `확인됨` 은 지금 코드에서 읽은 사실이다. `미확정`·`부분 확인` 은 이 조사에서 닫지 못한 칸이다.

| 번호 | 확인할 것 | 현재 코드에서 확인된 사실 | 상태 |
|---|---|---|---|
| 1 | `page_view` 전송 경로와 경로 값에서 쿼리를 빼는 곳 | `components/analytics/AnalyticsLoader.tsx:48` 이 `send_page_view: false` 로 자동 전송을 끈다. `lib/analytics/events.ts` 의 이벤트 이름 표에는 `page_view` 가 없고 `type_page_view` 만 있다. 직접 전송 호출과 쿼리 제거 위치는 이 조사에서 못 찾았다 | 미확정 |
| 2 | `shakeStep` 의 첫 표본·크기 계산, `SHAKE_NOISE_FLOOR`·`SHAKE_TARGET` 머지본 값 | 첫 표본은 비교 기준(`last`)만 정한다. 크기는 `Math.hypot` 벡터 크기다(성분별 합 아님). 크기가 `SHAKE_NOISE_FLOOR` 보다 클 때만 `크기 - 바닥` 을 쌓는다. 세 축이 모두 null 이면 표본을 세지 않는다. `SHAKE_NOISE_FLOOR = 3`, `SHAKE_TARGET = 300` | 확인됨 |
| 3 | 가짜 타이머가 `Date.now()`·`performance.now()` 를 둘 다 올리는지, 패널 `t0` 가 읽는 시계 | 게이지 100 에 닿는 쪽은 `performance.now()` 를 읽는다(`OmikujiDrawPanel.tsx:104`, `use-hold-press.ts:41·44`). `components/omikuji` 안에 `Date.now` 호출은 없다. vitest 3.2.4 의 가짜 타이머가 `performance` 를 올리는지는 코드로 못 닫는다 | 미확정 (TASK-0p 가 가짜 시계로 확인) |
| 4 | 「흔들기 시작」·「꾹 눌러서 뽑기」 Key 이동, `e.02.main_path` 가 가리키는 주소 | 「흔들기 시작」 은 `const UX = "ux.omikuji_draw.01."` 에 `shake_start` 를 붙여 달린다(`OmikujiDrawPanel.tsx:50·236`). 「꾹 눌러서 뽑기」 는 `uxKeyI4("01", "hold_draw")`(`:281`). 본편 길 링크는 `OmikujiSajuCta.tsx:40` 이 `uxKeyI3("02", "saju_cta")` 와 `href={sajuHref}` 로 달고 주소는 `OmikujiResult.tsx:103` 이 넘긴다. `sajuHref` 의 값은 열지 않았다. 옛 Key 짝은 구현 task 가 `MOVED_SCREEN_01`·`MOVED_SCREEN_02_03` 에 채운다 | 부분 확인 |
| 5 | 브라우저 자동화 유무 | 루트 `package.json` devDependencies 에 `playwright ^1.63.0`·`@axe-core/playwright ^4.14.0`·`vitest ^3.2.4`·`jsdom ^30.1.2` 가 있다. 브라우저 바이너리 설치와 CI 실행 여부는 보지 않았다 | 부분 확인 |
| 6 | 진입점 이름과 `OmikujiDrawTracker` 의 `omikuji_draw` 전송 시점 | 뽑기 페이지 기본 export `OmikujiPage`, 결과 페이지 기본 export `OmikujiResultPage`, 공유 페이지는 이름 있는 export `renderOmikujiSharedPage`(`s/[shareId]/page.tsx:50`)와 기본 export `OmikujiSharedPage`. 패널은 `OmikujiDrawPanel`. 트래커는 `OmikujiDrawTracker.tsx:28` 에서 `trackEvent("omikuji_draw", ...)` 를 부른다. 어느 렌더 시점에 나가는지는 열지 않았다 | 부분 확인 |
| 7 | 머지본에 `usePrefersReducedMotion` 류 훅과 `matchMedia` 대역 | 같은 일을 하는 훅은 없다. 인라인 `matchMedia("(prefers-reduced-motion: reduce)")` 가 `components/StickyBuyBar.tsx:59`·`components/start-intent/StartSlotFocus.tsx:21` 에 있고 CSS 는 `app/globals.css:165` 에 있다. `apps/web/test-support/omikuji.ts` 는 `HOLD_ADVANCE_MS`·`createOmikujiTestWorld`·`seedOmikujiDraw`·`omikujiPageDeps`·`stubAudio`·`hyungPoolWithClosings`·`stubMonetizationMode` 를 내고 `stubMatchMedia`·`stubGtag` 는 없다(TASK-0p 몫). `draw-panel-sound-slot.test.tsx` 는 `vi.stubGlobal("matchMedia", ...)` 으로 시험 안에서 직접 대신한다 | 확인됨 |

`미확정`·`부분 확인` 칸은 worker 가 batch 를 끝낸 뒤 `N. Notes` 에 확정값을 덧붙인다. context 5절 8번(가중치 단위 등 ADR 의 나머지 항목)은 이 task 가 앱 코드 쪽만 맡으므로 비웠다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static `corepack pnpm typecheck`(래퍼 안에서 오류 0건)<br>V3 충족 · static `git diff origin/epic/epic-20261119 -- grades.ts gauge.ts` 에 삭제 줄 `-` 0건, 기존 `OMIKUJI_GRADE_WEIGHTS` 값 줄·`SHAKE_TARGET = 300` 줄은 글자 그대로(결정: 곱으로 바꾸지 않고 `SHAKE_TARGET_BASE`·`SHAKE_TARGET_FACTOR` 새 줄만 더함. 리스크 1 의 후자 안)<br>V4 충족 · static `git diff --name-only` 와 `git status --porcelain` 이 `apps/web/` 와 `.planning/epics/epic-20261119/impl/` 뿐<br>V5 충족 · static Grep 으로 `EPIC_20261119_KEYS` 1회 이상, `ux\.epic_20261119\.` 줄 33개(레지스트리 32 + 템플릿 리터럴 1) | skip: `.planning/graphify-out/graph.json` 이 없다(구현 문서 5절과 같은 사유). 기존 심볼은 값·시그니처를 안 바꾸고 새 심볼만 더했다. `MOVED_UX_KEYS` 는 길이 2 유지(빈 배열 둘 펼침) | 안 돌림: 판정을 바꾸는 task 가 아니라 스텁이라 대상 시험이 없다 | 테스트: 없음(스텁, 기존 시험 green 유지)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static 래퍼 `typecheck` ok<br>V2 충족 · unit 래퍼 `corepack pnpm test --exclude '**/acceptance/**'` ok(기존 `gauge.test.ts`·`omikuji.test.ts`·`omikuji-i5.test.ts`·`omikuji-i5-exports.test.ts` 포함)<br>V4 충족 · static batch 1 과 같다<br>래퍼 마지막 줄: `GATE_VERIFY_RESULT=green checks=5 sha=ab9ecf02 tree=f1646c05d893d430e90533e7b14606267450e06f tests=unset`(install·test·typecheck·lint·build 전부 ok) | skip: 새 파일만 더했고 기존 export 변경이 없다. graph.json 도 없다 | 안 돌림: 스텁이라 대상 시험이 없다 | 테스트: 없음(스텁, 기존 시험 green 유지)<br>주석 문체: 직역·의인화·자리 0건<br>메모: 첫 래퍼 회차는 `JSX` 네임스페이스 누락(typecheck)과 `react-hooks/set-state-in-effect`(lint)로 red 였다. `PullBucket.tsx` 에 `import type { JSX } from "react"` 를 더하고 `usePrefersReducedMotion` 을 `useSyncExternalStore` 로 바꿔 두 번째 회차에서 green |

## N. Notes

- stack_references: `~/.ai-config/references/ui-quality.md`, `~/.ai-config/stacks/nextjs/ui-guidelines.md`
- 게이트 명령: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119`(`~` 를 글자 그대로 쓴다).
- `OMIKUJI_GRADE_PERCENT` 스텁은 기존 만분율 표를 100 으로 나눈 값이라 새 표(십만분율 / 1000)와 다르다. 값이 다른 것은 의도다. 구현 task 가 표와 함께 바꾼다.
