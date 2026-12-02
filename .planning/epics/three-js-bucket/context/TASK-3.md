# context/TASK-3: 앞 증분 인수 시험 일곱 갈래 고침과 TC-011 다시 쓰기

S4b 워커가 읽는 정본 사본이다. 워커는 Product 저장소를 읽지 못한다. 2·3절은 승인본 원문이고 4·5절은 S4a 가 Source 를 읽고 정리한 것이다.

## 1. 출처

| 사본 절 | 원본(Product 경로) | git_blob |
|---|---|---|
| 2 | `decisions/adr/0057-three-bucket-lazy-scene.md` 7절 CIC-0001 「앞 증분 시험」 | 5fe04d4e968e9d274af7a399ff63ff09e82380c1 |
| 3 | `epics/three-js-bucket/test-plan.md` 2절 TC-three-js-bucket-011, 5절 「회귀 보존」 | 872561df9a6562622066f47b8b0106c17e1c4741 |
| 4·5 | S4a 가 epic root(`epic/three-js-bucket`, bdfcdfe0)에서 찾은 줄과 고침 규칙(원문 아님) | - |

## 2. ADR-0057 7절 「앞 증분 시험」(원문)

- 앞 증분 시험: 바뀌는 기대값은 일곱뿐이다(Q-three-js-bucket-01 답대로 (4)~(7) 을 더했다).
  1. `omikuji motion adds no dependency`(ADR-0056)의 금지 이름 목록에서 `three` 하나를 뺀다(나머지 lottie·rive·gsap·framer-motion 등은 그대로).
  2. `omikuji_draw` 매개변수 키 집합을 단언하는 곳(ADR-0035·0056 의 게이트 시험과 앞 증분 인수 시험의 「넷 안」 단언)에 `render` 를 더한다.
  3. `rememberFreshDraw` 를 부르는 시험이 entry 에 `render` 를 싣는다.
  4. 보낸 이벤트 목록이나 개수를 단언하는 앞 증분 시험은 `omikuji_render` 를 걸러 낸 뒤 견준다. 뽑기 화면을 여는 시험마다 이 증분이 `omikuji_render` 를 한 번 더 보내기 때문이다. 다른 이벤트의 순서·개수 기대는 그대로다.
  5. 앞 증분 이벤트 개인정보 시험(TC-epic-20261119-016·TC-epic-20261119-i2-006·TC-omikuji-draw-i5-008·TC-omikuji-draw-i6-007)의 허용 값 표 `ALLOWED_VALUES` 에 `render: ["webgl", "fallback", "svg_control", "svg_only"]` 한 줄을 더한다. 값은 2.3 `OMIKUJI_RENDERS` 넷과 같다. 다른 칸의 허용 값과 「표 밖 값이면 실패」 규칙은 그대로다.
  6. `trackEvent("omikuji_draw", …)` 를 직접 부르는 시험(TC-omikuji-draw-i3-010 과 그 자식 실행 TC-epic-20261119-i3-001)은 인자와 기대 묶음에 `render: "svg_only"` 를 싣는다. 매개변수 거르기가 `render` 없는 호출을 지금처럼 떨어뜨리는 것(필수 칸)은 바꾸지 않는다.
  7. 앞 증분 소스 검사 TC-epic-20261119-i2-001 의 「`components/omikuji` 아래 색 리터럴 0」 에서 `components/omikuji/bucket-3d/palette.ts` 한 파일만 뺀다. 그 파일의 색은 CIC-0001 4 의 `design_color_drift` 와 6절 `omikuji 3d palette from design tokens` 가 DESIGN.md 와 대조한다. 다른 파일과 `bucket-3d/` 의 다른 파일은 지금처럼 검사한다.
  - 같은 커밋에서 바꾸고 그 밖 단언을 지우거나 느슨하게 하지 않는다. 일곱으로 고칠 수 없는 red 는 고치지 않고 발견 목록에 적는다.

## 3. 테스트 계획(원문)

### TC-three-js-bucket-011 뽑기 계보 앞 증분 인수 시험 디렉터리를 한 번 돌리면 실패가 이 에픽 전부터 red 인 연출 시각 시험 둘 안에만 있고 로딩 실패가 0건이며 판정 지표가 기대는 뽑기·본편·결제 이벤트 시험이 통과한 쪽에 있다
verifies: AC-three-js-bucket-007; oracle: integration; observes: EVT-three-js-bucket-02, EVT-three-js-bucket-03, EVT-three-js-bucket-04, EVT-three-js-bucket-05; baseline: green

- 전제: Node 환경. ADR-0052 acceptance-run.ts 에서 `runAcceptanceDirs`·`OMIKUJI_ACCEPTANCE_BASELINE` 을 import 한다. `DIRS = ['test/acceptance/epic-20261119-i2']`(테스트 안 독립 상수). 이벤트 시험 앞머리 `WATCH = ['TC-epic-20261119-i2-003', 'TC-epic-20261119-i2-007', 'TC-epic-20261119-i2-010']`(앞 증분 계획에서 차례로 `omikuji_draw`, `checkout_view`·`purchase_button_click`, `omikuji_saju_cta_view` 가 정해진 키·값으로 나는지 보는 TC 다). 이 에픽 전 main 부터 red 인 앞머리 `KNOWN_RED = ['TC-epic-20261119-i2-014', 'TC-epic-20261119-i2-015']`(테스트 안 독립 상수, Q-three-js-bucket-02 답대로. TASK-0d 「앞 증분 기준선」 가운데 main 에서도 red 인 연출 시각 시험 둘이다. svg-css-8-280ms 의 시간 값 고침 PR #935 가 머지되지 않아 red 다). 먼저 `process.env.OMIKUJI_NESTED_RUN` 이 비어 있고 `OMIKUJI_ACCEPTANCE_BASELINE` 에 `DIRS` 의 키가 있으며 값이 1 이상의 정수인지, `KNOWN_RED` 와 `WATCH` 가 겹치지 않는지 본다. 시험 제한 시간은 330000ms 다. `node:fs` 로 저장소 루트의 `test/acceptance/epic-20261119-i2/` 아래 `.ts`·`.tsx` 파일 텍스트를 읽는다.
- 동작: (가) `run = await runAcceptanceDirs(DIRS, { timeoutMs: 300000 })` 를 한 번 부른다. (나) 읽은 파일 텍스트에서 `WATCH` 의 각 앞머리가 나오는 횟수를 센다.
- 관측 결과: (가) `run.perDir` 의 키가 정확히 `DIRS` 이고 `failedFiles` 0 이며 `total` 이 `OMIKUJI_ACCEPTANCE_BASELINE` 의 그 디렉터리 값 이상이다. `run.failedNames` 의 모든 이름이 `KNOWN_RED` 의 어느 앞머리로 시작한다(그 밖의 실패 0건). `failed` 가 `run.failedNames` 의 길이와 같다. (나) `WATCH` 의 각 앞머리가 파일 텍스트에 1번 이상 나오고 `run.failedNames`·`run.skippedNames` 에 그 앞머리로 시작하는 이름이 0개다. 어긋나면 실패 메시지에 `failedNames`·`skippedNames` 를 낸다.
- 비고: 이 증분은 `omikuji_draw` 에 `render` 를 더하고 뽑기 화면마다 `omikuji_render` 를 한 번 보내며 `bucket-3d/palette.ts` 에 색을 둔다. 그래서 바뀌는 앞 증분 기대값은 ADR-0057 7절 「앞 증분 시험」 의 일곱이고(Q-three-js-bucket-01 답대로) 그것을 고치는 task 가 같은 커밋에서 고친다. 그 일곱이 고치는 시험(값 표 `ALLOWED_VALUES` 를 쓰는 TC-epic-20261119-i2-006, 색 리터럴 검사 TC-epic-20261119-i2-001, 이벤트 목록·개수 단언)은 `KNOWN_RED` 에 넣지 않는다. 이 에픽이 새로 만든 red 는 이 TC 를 실패시킨다. `KNOWN_RED` 의 둘이 나중에 green 이 되어도 이 TC 는 그대로 통과한다(허용이지 요구가 아니다). jsdom 에는 `WebGL2RenderingContext` 가 없어 앞 증분 시험의 뽑기 화면은 `svg_only` SVG 판 그대로 그려진다.

### 5절 「회귀 보존」 머리 둘

- 뽑기 계보 앞 증분 인수 시험(`test/acceptance/epic-20261119*`·`svg-css-8-280ms`·`omikuji-draw*`): 바뀌는 기대값은 ADR-0057 7절 「앞 증분 시험」 의 일곱뿐이다(Q-three-js-bucket-01 답대로). (1) 게이트 시험 `omikuji motion adds no dependency` 의 금지 이름 목록에서 `three` 하나를 뺀다. (2) `omikuji_draw` 키 집합 단언에 `render` 를 더한다. (3) `rememberFreshDraw` 를 부르는 시험이 entry 에 `render` 를 싣는다. (4) 보낸 이벤트 목록·개수 단언은 `omikuji_render` 를 걸러 견준다. (5) 이벤트 개인정보 시험 넷의 값 표 `ALLOWED_VALUES` 에 `render` 값 넷 한 줄을 더한다. (6) `omikuji_draw` 를 직접 부르는 시험(TC-omikuji-draw-i3-010 과 자식 실행 TC-epic-20261119-i3-001)이 `render: "svg_only"` 를 싣는다. (7) 색 리터럴 검사(TC-epic-20261119-i2-001)에서 `bucket-3d/palette.ts` 한 파일만 뺀다. 그 밖 단언(막대 수, 효과·이동 순서, 움직임 줄이기, 요청 수, 다른 이벤트의 키·값, 연출 시간)은 지우거나 느슨하게 하지 않는다. TC-011 이 그 가운데 판정 이벤트 시험 디렉터리를 돌린다.
- 이 에픽 밖에서 이미 red 인 시험: `epic-20261119-i2` 의 TC-epic-20261119-i2-014·015(연출 시각)는 svg-css-8-280ms 의 시간 값 고침(PR #935)이 머지되지 않아 이 에픽 전 main 부터 red 다. 이 에픽은 고치지 않고 TC-011 이 그 둘만 허용한다(Q-three-js-bucket-02 답대로). 그 둘을 green 으로 만드는 일은 svg-css-8-280ms 의 몫이다.

## 4. 고칠 대상(S4a 가 찾은 것)

줄 번호는 S4a 시점 epic root(bdfcdfe0) 기준이다. 머지본에서 줄이 밀렸으면 같은 단언을 찾아 고친다. 표 밖에서도 같은 꼴을 `git grep -nE "ALLOWED_VALUES|events\(\)|trackEvent\(\"omikuji_draw\"|COLOR_LITERAL" -- test/acceptance/epic-20261119 test/acceptance/epic-20261119-i2 test/acceptance/epic-20261119-i3 test/acceptance/svg-css-8-280ms test/acceptance/omikuji-draw-i3 test/acceptance/omikuji-draw-i5 test/acceptance/omikuji-draw-i6` 로 더 찾는다. 갈래 (1) 은 TASK-0a, 갈래 (2)·(3) 의 `apps/` 아래 시험은 TASK-1 이 이미 고쳤다.

| 파일 | 줄 | 꼴 | 갈래 |
|---|---|---|---|
| `test/acceptance/three-js-bucket/tc-011-prior-acceptance.test.ts` | 전체 | 3절 TC-011 새 본문(`KNOWN_RED`)으로 다시 쓴다 | TC-011 |
| `test/acceptance/epic-20261119-i2/tc-003-draw-event.test.tsx` | 87, 99 | `omikuji_draw` 실은 값 키 집합이 정확히 넷 | (2) |
| `test/acceptance/epic-20261119-i2/tc-003-draw-event.test.tsx` | `baseAll`·`seenAll` 쓰는 줄 | 연출 중 늘어난 GA4 이벤트 수 | (4) |
| `test/acceptance/epic-20261119-i2/tc-006-event-privacy.test.tsx` | 126 | `omikuji_draw` 키 집합 넷 | (2) |
| `test/acceptance/epic-20261119-i2/tc-006-event-privacy.test.tsx` | 131~137 | `ALLOWED_VALUES` 에 `render` 칸 없음 | (5) |
| `test/acceptance/epic-20261119-i2/tc-001-calm-source.test.ts` | 100~102, 145~148 | `components/omikuji` 아래 색 리터럴 0건 | (7) |
| `test/acceptance/epic-20261119/tc-012-draw-event.test.tsx` | 88, 100 | `omikuji_draw` 키 집합 넷 | (2) |
| `test/acceptance/epic-20261119/tc-012-draw-event.test.tsx` | `baseAll`·`seenAll` 쓰는 줄 | 연출 중 늘어난 GA4 이벤트 수 | (4) |
| `test/acceptance/epic-20261119/tc-016-event-privacy.test.tsx` | 121, 126~ | 키 집합 넷, `ALLOWED_VALUES` | (2)·(5) |
| `test/acceptance/epic-20261119-i3/tc-007-effects-order.test.tsx` | 95, 190 | 시험 안 상수 키 넷과 실은 값 대조 | (2) |
| `test/acceptance/epic-20261119-i3/tc-006-exhausted.test.tsx` | 194 | `run.ga4.events()` 가 0건 | (4) |
| `test/acceptance/omikuji-draw-i3/task3-events.test.tsx` | 317~318, 331 | `trackEvent("omikuji_draw", …)` 직접 호출과 기대 묶음(TC-omikuji-draw-i3-010) | (6) |
| `test/acceptance/omikuji-draw-i5/task1-events.test.tsx` | 361~ | `ALLOWED_VALUES`(TC-omikuji-draw-i5-008) | (5) |
| `test/acceptance/omikuji-draw-i6/task1-share-events.test.tsx` | 361~ | `ALLOWED_VALUES`(TC-omikuji-draw-i6-007) | (5) |

- `rememberFreshDraw` 를 부르는 인수 시험은 S4a 시점에 없다. 갈래 (3) 은 머지본에서 새로 보일 때만 쓴다.
- TC-epic-20261119-i3-001 은 `omikuji-draw-i3` 를 자식으로 돌리는 시험이다. 그 파일은 고치지 않고 (6) 으로 자식이 green 이 되면 따라 green 이다.
- `test/acceptance/epic-20261119/tc-001-calm-source.test.ts`(TC-epic-20261119-001)도 같은 색 리터럴 검사를 한다. ADR 7절 (7) 은 TC-epic-20261119-i2-001 만 이름으로 적었고 TC-epic-20261119-001 은 이 에픽 전 epic root 기준선에서 이미 red 다(`impl/TASK-0d.md` 「앞 증분 기준선」). 그 파일은 고치지 않는다.
- draft PR #971(TASK-2 워커)이 같은 파일 일부를 이미 고쳤다. 참고만 하고 이 task 브랜치는 epic root 에서 새로 낸다.
- (4) 꼴 단언이 실제로 red 인지는 머지본에서 시험을 돌려 확인한다. red 가 아니면 고치지 않는다.

## 5. 고침 규칙

- (2) 키 집합: 기대 배열이나 집합에 `"render"` 하나만 더한다. 정렬 비교면 정렬 위치에 넣는다. 「키 수가 4」 꼴이면 5 로 바꾼다. `render` 값까지 단언하지 않는다(이 에픽 TC-007 이 본다).
- (3) `rememberFreshDraw` entry: 시험이 직접 만드는 entry 에 `render: 'svg_only'` 를 싣는다.
- (4) 이벤트 목록·개수: 견주기 전에 `omikuji_render` 이름의 이벤트만 걸러 뺀다(예: `events().filter((e) => e.name !== 'omikuji_render')`). 다른 이름은 거르지 않는다. 기대 수·기대 목록은 그대로 둔다. 거르는 줄 바로 위에 `// three-js-bucket: omikuji_render 는 뽑기 화면 열 때마다 나간다(ADR-0057 7절 (4))` 한 줄 주석을 단다.
- (5) 값 표: `render: ["webgl", "fallback", "svg_control", "svg_only"]` 한 줄만 더한다. 다른 칸은 그대로다.
- (6) 직접 호출: 맞는 값 호출과 그 기대 묶음(`once("omikuji_draw", …)`)에 `render: "svg_only"` 를 싣는다. 값 표 밖 값 호출(`visit: TOKEN_A`)에도 같은 `render` 를 실어 그 호출이 `visit` 때문에 떨어지는지 그대로 보게 한다.
- (7) 색 리터럴: 검사 대상 목록에서 `apps/web/components/omikuji/bucket-3d/palette.ts` 한 파일만 거른다(경로 끝 글자 그대로 견준다). 거르는 줄 바로 위에 `// three-js-bucket: palette.ts 색은 design_color_drift 와 게이트 시험이 DESIGN.md 와 대조한다(ADR-0057 7절 (7))` 주석을 단다. 다른 검사((1)~(4))의 대상 목록은 바꾸지 않는다.
- TC-011: 3절 본문을 그대로 옮긴다. `KNOWN_RED` 와 `WATCH` 는 시험 안 독립 상수다. 시험 이름의 앞머리 `TC-three-js-bucket-011` 은 그대로 둔다. 이름 문장은 3절 제목으로 바꾼다.
- 공통: TC-011 파일 밖에서 `expect` 줄을 지우지 않는다. 기대값을 느슨하게(`toContain`·`>=`) 바꾸지 않는다. 시험 이름·TC-ID 를 바꾸지 않는다. 일곱 갈래 밖 변경이 필요하면 고치지 않고 「판정 요약」 발견 목록에 파일·시험 이름·실패 단언을 적는다.
- PR 본문에 바뀐 줄마다 「파일:줄 / 갈래 (2)~(7)·TC-011 / 바꾸기 전 → 뒤」 표를 단다.
