<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-02
last-reviewed: 2026-12-02
status: draft
epic-key: three-js-bucket
task-id: TASK-2
input-docs:
  - .planning/epics/three-js-bucket/brief.md
  - .planning/epics/three-js-bucket/tasks/TASK-2.md
  - .planning/epics/three-js-bucket/context/TASK-2.md
  - .planning/epics/three-js-bucket/impl/TASK-0d.md
related:
  - .planning/epics/three-js-bucket/impl/TASK-1.md
supersedes: null
superseded-by: null
---

# Impl: TASK-2 앞 증분 인수 시험의 omikuji_draw 키 집합에 render 를 더한다

## 판정 요약

- 만든 것: 앞 증분 인수 시험 13파일에서 `omikuji_draw` 키 집합 단언에 `render` 를 더하고(갈래 2) 이벤트 수 단언에서 `omikuji_render` 를 빼고 견준다(갈래 4). 갈래 3(`rememberFreshDraw` entry)을 쓰는 인수 시험은 머지본에도 없다.
- 지금 판정할 것:
  1. TC-011 은 이 task 만으로 green 이 되지 않는다(V1 미충족). `epic-20261119-i2` 안의 i2-001·i2-014·i2-015 가 TASK-1 전 epic root 기준선부터 red 이고 세 갈래로 고칠 수 없다. i2-006 은 아래 발견 1 때문에 red 다. task N절 「발견이 TC-011 DIRS 안이면 needs_human」 에 따라 멈춘다.
  2. 값 표에 `render` 값을 더할지 정한다(발견 1). 넷째·다섯째 허용 변경으로 ADR-0057 7절에 더하는 결정이 필요하다.
  3. V4 와 다르게 갔다. V4 는 바꿀 파일을 `epic-20261119*`·`svg-css-8-280ms` 로 묶는다. V2 의 `TC-epic-20261119-i3-001` 이 `omikuji-draw-i2`~`i5` 를 자식으로 돌린다. 테스트 계획 5절과 task 2절 범위도 `omikuji-draw*` 를 같은 고침 대상으로 적었다. 그래서 `omikuji-draw-i3`·`i4`·`i5`·`i6` 의 같은 키 집합 단언도 갈래 2 로 고쳤다. 모두 QA 소유 경로다.
  4. 정확한 매개변수 객체 비교(`toEqual({ grade, draw_index, input, visit })`)도 키 집합을 단언하는 곳으로 보고 갈래 2 로 고쳤다. `render: expect.any(String)` 만 더해 키가 있는 것만 보고 값은 단언하지 않는다(4절 「render 값까지 단언하지 않는다」).
- 남은 위험: 발견 1·2 가 풀리기 전까지 CIC-0002 의 이 시험들은 red 다. 필수 CIC-0001 은 인수 시험을 돌리지 않아 영향이 없다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-011 디렉터리의 기준선 red 셋(i2-001·i2-014·i2-015) | 사람(엔지니어 task 또는 ADR) | 앱 코드의 색 리터럴(`bucket-3d/palette.ts` `#ffffff`)과 연출 시각 어긋남을 엔지니어 쪽에서 고치거나 TC-011 기대를 다시 정한다 |
| 값 표·직접 호출에 `render` 넣기(발견 1·2) | 사람(ADR-0057 7절 개정) | 허용 변경을 넓힐지 정한 뒤 QA task 로 고친다 |

### 발견 목록 (세 갈래로 고칠 수 없는 red)

1. 값 표에 `render` 값이 없다. 시험이 실은 값마다 `ALLOWED_VALUES[key]` 에 드는지 본다. 키 표에 `render` 를 더하자 `render: "svg_only"` 가 값 표에서 빈 배열과 견줘져 떨어진다(`① omikuji_draw.render 값: expected [] to include 'svg_only'`).
   - `test/acceptance/epic-20261119/tc-016-event-privacy.test.tsx` (TC-epic-20261119-016)
   - `test/acceptance/epic-20261119-i2/tc-006-event-privacy.test.tsx` (TC-epic-20261119-i2-006, TC-011 DIRS 안)
   - `test/acceptance/omikuji-draw-i5/task1-events.test.tsx` (TC-omikuji-draw-i5-008)
   - `test/acceptance/omikuji-draw-i6/task1-share-events.test.tsx` (TC-omikuji-draw-i6-007)
   - 제안: `ALLOWED_VALUES` 에 `render: ["webgl", "fallback", "svg_control", "svg_only"]` 한 줄. 이벤트 값 표를 넓히는 일이라 세 갈래 밖이다.
2. `test/acceptance/omikuji-draw-i3/task3-events.test.tsx:317-318,331` (TC-omikuji-draw-i3-010). 시험이 `trackEvent("omikuji_draw", …)` 를 키 넷으로 직접 부르고 같은 넷 묶음이 한 번 나갔는지 본다. 머지본에서는 0건이다(`맞는 omikuji_draw: expected +0 to be 1`). 고치려면 호출 인자와 기대 묶음에 `render` 값을 넣어야 한다. 갈래 3 은 `rememberFreshDraw` entry 만 말하므로 밖이다. 이 red 때문에 `TC-epic-20261119-i3-001`(omikuji-draw-i2~i5 자식 실행)도 red 다.
3. 기준선부터 red 이고 키 집합과 무관한 것: TC-epic-20261119-001·009·010·011, i2-001(`bucket-3d/palette.ts` 의 `#ffffff`), i2-014·i2-015·i3-007(연출 시각), i3-002, svg-css-8-280ms-003·010. 모두 `impl/TASK-0d.md` 「앞 증분 기준선」 목록 안이다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 (커밋 1) | V1 미충족(위 판정 1). V2 새 실패 셋(016·i2-006·i3-001, 발견 1·2). V3 표는 아래. V4 는 판정 3 대로 `omikuji-draw-i3`~`i6` 이 더해졌다. V5 래퍼 green | 쓰지 않음(QA 시험 상수만 고침) | 고치기 전 실행이 red 였다(아래 「고치기 전」) | 테스트: 새로 쓴 시험 없음. 기존 인수 시험 13파일의 기대값만 고침<br>테스트 이름: 바꾸지 않음<br>케이스 판단: 지운 `expect` 0, 느슨하게 바꾼 기대 0<br>주석 문체: 갈래 4 주석은 `context/TASK-2.md` 4절 문구 그대로 |

### 실행 기록

- 고치기 전: `corepack pnpm exec vitest run test/acceptance/epic-20261119 test/acceptance/epic-20261119-i2 test/acceptance/epic-20261119-i3 test/acceptance/svg-css-8-280ms` 실패 18건. 기준선 11건 밖 새 실패는 012·016·i2-003·i2-006·i3-001·i3-006·svg-css-8-280ms-007 일곱이다.
- `omikuji-draw-i2`~`i5` 단독: i3-009(4건)·i3-010·i4-008(4건)·i5-006(3건)·i5-008 이 모두 키 집합 넷 단언으로 red 였다.
- 고친 뒤: 위 네 디렉터리에 `omikuji-draw-i2`~`i6` 을 더해 431건 가운데 414 통과, 17 실패. 실패는 기준선 11건과 발견 1·2 의 여섯(016·i2-006·i3-001·i3-010·i5-008·i6-007)이다.
- `epic-20261119-i2` 단독(TC-011 대상): 고치기 전 i2-001·003·006·014·015 실패. 고친 뒤 i2-003 은 통과하고 i2-006 은 발견 1 로 남는다.
- 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/three-js-bucket` → `GATE_VERIFY_RESULT=green checks=4`.

### V3 줄별 갈래

| 파일:줄 | 갈래 | 바꾸기 전 → 뒤 |
|---|---|---|
| `epic-20261119-i2/tc-003-draw-event.test.tsx:87` | (2) | `DRAW_KEYS` 넷 → `render` 더함 |
| `epic-20261119-i2/tc-003-draw-event.test.tsx:123-124,131-132` | (4) | `ga4.events().length` → `omikuji_render` 를 걸러 센다 |
| `epic-20261119-i2/tc-003-draw-event.test.tsx:212` | (2) | 정확한 객체 비교에 `render: expect.any(String)` |
| `epic-20261119-i2/tc-006-event-privacy.test.tsx:126` | (2) | `ALLOWED_KEYS.omikuji_draw` 에 `render` |
| `epic-20261119-i3/tc-006-exhausted.test.tsx:194-195` | (4) | 모든 이벤트 0건 → `omikuji_render` 를 걸러 0건 |
| `epic-20261119-i3/tc-007-effects-order.test.tsx:95,190` | (2) | `DRAW_KEYS` 와 그 머리 단언에 `render` |
| `epic-20261119/tc-012-draw-event.test.tsx:88` | (2) | `DRAW_KEYS` 에 `render` |
| `epic-20261119/tc-012-draw-event.test.tsx:123-124,131-132` | (4) | 이벤트 수에서 `omikuji_render` 를 뺌 |
| `epic-20261119/tc-012-draw-event.test.tsx:229` | (2) | 정확한 객체 비교에 `render: expect.any(String)` |
| `epic-20261119/tc-016-event-privacy.test.tsx:121` | (2) | `ALLOWED_KEYS.omikuji_draw` 에 `render` |
| `svg-css-8-280ms/tc-007-sensor-privacy.test.tsx:71` | (2) | `DRAW_ALLOWED` 에 `render` |
| `svg-css-8-280ms/tc-007-sensor-privacy.test.tsx:156` | (2) | 필수 밖 키 `["visit"]` → `["visit", "render"]` |
| `omikuji-draw-i3/task2-draw-panel.test.tsx:241` | (2) | 머리 키 표에 `render` |
| `omikuji-draw-i3/task2-draw-panel.test.tsx:326,358,406` | (2) | 정확한 객체 비교에 `render: expect.any(String)` |
| `omikuji-draw-i4/task3-events.test.tsx:97` | (2) | 머리 키 표에 `render` |
| `omikuji-draw-i4/task3-events.test.tsx:186,203` | (2) | 정확한 객체 비교에 `render: expect.any(String)` |
| `omikuji-draw-i5/task1-events.test.tsx:356` | (2) | `ALLOWED_KEYS.omikuji_draw` 에 `render` |
| `omikuji-draw-i5/task2-draw-event.test.tsx:76` | (2) | `DRAW_KEYS` 에 `render` |
| `omikuji-draw-i5/task2-draw-event.test.tsx:154,168` | (2) | 정확한 객체 비교에 `render: expect.any(String)` |
| `omikuji-draw-i6/task1-draw-event.test.tsx:82` | (2) | `DRAW_KEYS` 에 `render` |
| `omikuji-draw-i6/task1-draw-event.test.tsx:154,168` | (2) | 정확한 객체 비교에 `render: expect.any(String)` |
| `omikuji-draw-i6/task1-share-events.test.tsx:356` | (2) | `ALLOWED_KEYS.omikuji_draw` 에 `render` |

## N. Notes

- 키 순서는 TASK-0a 사본의 `ANALYTICS_EVENT_PARAMS.omikuji_draw → ['grade', 'draw_index', 'input', 'visit', 'render']` 를 따라 끝에 넣었다.
- 구현 코드는 읽지 않았다. 실패 메시지와 ADR 사본만으로 판단했다.
- JSON 리포트는 저장소 밖 `.worktrees/wt-three-js-bucket-TASK-2.{before,od,i2,after1,after2}.json` 에 있다. `.worktrees/` 바로 아래라 지우지 못했다.
