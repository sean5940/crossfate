# context/TASK-2: 앞 증분 인수 시험 고침 대상과 규칙

S4b 워커가 읽는 정본 사본이다. 워커는 Product 저장소를 읽지 못한다. 2절은 승인본 원문이고 3·4절은 S4a 가 Source 를 읽고 정리한 것이다. TC-011 원문은 `context/TASK-0d.md` 3절이다.

## 1. 출처

| 사본 절 | 원본(Product 경로) | git_blob |
|---|---|---|
| 2 | `decisions/adr/0057-three-bucket-lazy-scene.md` 7절 「앞 증분 시험」 | cc67dd6b8034d7aab9d47d2822c78ba458201dc2 |
| 2 | `epics/three-js-bucket/test-plan.md` 5절, N절 상류 확인 요청 첫째 | 9fa0621d5d2c11e8564361cb435e63fb53b4b978 |
| 3 | S4a 가 epic root(`epic/three-js-bucket`, 2026-12-01)에서 찾은 줄(원문 아님) | - |

## 2. 원문

ADR-0057 7절 「앞 증분 시험」:

- 앞 증분 시험: 바뀌는 기대값은 셋뿐이다. (1) `omikuji motion adds no dependency`(ADR-0056)의 금지 이름 목록에서 `three` 하나를 뺀다(나머지 lottie·rive·gsap·framer-motion 등은 그대로). (2) `omikuji_draw` 매개변수 키 집합을 단언하는 곳(ADR-0035·0056 의 게이트 시험과 앞 증분 인수 시험의 「넷 안」 단언)에 `render` 를 더한다. (3) `rememberFreshDraw` 를 부르는 시험이 entry 에 `render` 를 싣는다. 같은 커밋에서 바꾸고 그 밖 단언을 지우거나 느슨하게 하지 않는다. 셋으로 고칠 수 없으면 고치지 않고 발견 목록에 적는다.

테스트 계획 5절 첫 줄:

- 뽑기 계보 앞 증분 인수 시험(`test/acceptance/epic-20261119*`·`svg-css-8-280ms`·`omikuji-draw*`): 바뀌는 기대값은 ADR-0057 7절의 셋뿐이다. (1) 게이트 시험 `omikuji motion adds no dependency` 의 금지 이름 목록에서 `three` 하나를 뺀다. (2) `omikuji_draw` 키 집합 단언에 `render` 를 더한다. (3) `rememberFreshDraw` 를 부르는 시험이 entry 에 `render` 를 싣는다. 그 밖 단언(막대 수, 효과·이동 순서, 움직임 줄이기, 요청 수, 이벤트 키·값, 연출 시간)은 지우거나 느슨하게 하지 않는다. TC-011 이 그 가운데 판정 이벤트 시험 디렉터리를 돌린다.

테스트 계획 N절 상류 확인 요청 첫째:

- 앞 증분 시험의 이벤트 총수 단언: 이 증분부터 뽑기 화면을 열 때마다 `omikuji_render` 가 나간다(jsdom 에서도 `svg_only` 한 번). 앞 증분 인수 시험이 뽑기 화면의 GA4 이벤트 목록 전체나 개수(예: 「`page_view` 하나만」, 「이벤트가 `omikuji_draw` 한 건」)를 단언하면 ADR-0057 7절의 「바뀌는 기대값 셋」 밖의 넷째 변경이 든다. 그러면 TC-011 이 구현 task 뒤 red 다. 선택지: (a) TASK-0a 가 머지본에서 그런 단언을 찾아 ADR N절에 적고, 있으면 「`omikuji_render` 를 목록에서 빼고 견준다」 를 넷째 허용 변경으로 7절에 더한다(권고). (b) 그런 단언이 없으면 그대로 둔다. 제안 표지: `[S3]`(어느 답이든 ADR 7절과 구현 task 범위만 바뀌고 이 계획의 TC 관측은 그대로다).

## 3. 고칠 대상(S4a 가 찾은 것)

줄 번호는 S4a 시점 epic root 기준이다. 머지본에서 줄이 밀렸으면 같은 단언을 찾아 고친다. 이 표 밖에서도 같은 꼴의 단언을 `git grep -nE "draw_index.*visit|'visit'.*'input'|\"visit\".*\"input\"|events\(\)" -- test/acceptance/epic-20261119 test/acceptance/epic-20261119-i2 test/acceptance/epic-20261119-i3 test/acceptance/svg-css-8-280ms` 로 더 찾는다.

| 파일 | 줄 | 꼴 | 갈래 |
|---|---|---|---|
| `test/acceptance/epic-20261119-i2/tc-003-draw-event.test.tsx` | 87, 99 | `omikuji_draw` 실은 값 키 집합이 정확히 넷 | (2) |
| `test/acceptance/epic-20261119-i2/tc-006-event-privacy.test.tsx` | 126 | `omikuji_draw` 키 집합 넷 | (2) |
| `test/acceptance/epic-20261119/tc-012-draw-event.test.tsx` | 88, 100 | `omikuji_draw` 키 집합 넷 | (2) |
| `test/acceptance/epic-20261119/tc-016-event-privacy.test.tsx` | 121 | `omikuji_draw` 키 집합 넷 | (2) |
| `test/acceptance/epic-20261119-i3/tc-007-effects-order.test.tsx` | 95, 190 | 시험 안 상수 키 넷과 실은 값 대조 | (2) |
| `test/acceptance/epic-20261119-i3/tc-006-exhausted.test.tsx` | 194 | `run.ga4.events()` 가 0건 | (4) |
| `test/acceptance/epic-20261119-i2/tc-003-draw-event.test.tsx` | `baseAll`·`seenAll` 쓰는 줄 | 연출 중 늘어난 GA4 이벤트 수 | (4) |
| `test/acceptance/epic-20261119/tc-012-draw-event.test.tsx` | `baseAll`·`seenAll` 쓰는 줄 | 연출 중 늘어난 GA4 이벤트 수 | (4) |

- `rememberFreshDraw` 를 부르는 인수 시험은 S4a 시점에 없다. 갈래 (3) 은 머지본에서 새로 보일 때만 쓴다.
- `svg-css-8-280ms` 디렉터리는 S4a 시점 키 넷 단언이 보이지 않았다. TC-svg-css-8-280ms-002 의 라이브러리 요청 패턴(`three` 를 담는다)은 고치지 않는다(테스트 계획 5절 둘째 줄).
- (4) 꼴 단언이 실제로 red 인지는 TASK-1 머지본에서 시험을 돌려 확인한다. jsdom 에서는 `omikuji_render`(`svg_only`)가 패널 마운트 때 한 번 나가고 동의가 `granted` 인 시험의 GA4 대역에만 보인다. red 가 아니면 고치지 않는다.

## 4. 고침 규칙

- (2) 키 집합: 기대 배열이나 집합에 `"render"` 하나만 더한다. 다른 키를 더하거나 빼지 않는다. 정렬 비교면 정렬 위치에 넣는다. 「키 수가 4」 꼴이면 5 로 바꾼다. `render` 값까지 단언하지 않는다(이 에픽 TC-007 이 본다).
- (3) `rememberFreshDraw` entry: 시험이 직접 만드는 entry 에 `render: 'svg_only'` 를 싣는다(jsdom 의 판과 같다). 그 밖 칸은 그대로다.
- (4) 이벤트 목록·개수: 견주기 전에 `omikuji_render` 이름의 이벤트만 걸러 뺀다(예: `events().filter((e) => e.name !== 'omikuji_render')`). 다른 이름은 거르지 않는다. 기대 수·기대 목록은 그대로 둔다. 거르는 줄 바로 위에 `// three-js-bucket: omikuji_render 는 뽑기 화면 열 때마다 나간다(ADR-0057 2.3). 테스트 계획 N절 권고 (a)` 한 줄 주석을 단다.
- 공통: `expect` 줄을 지우지 않는다. 기대값을 느슨하게(`toContain`·`>=`) 바꾸지 않는다. 시험 이름·TC-ID 를 바꾸지 않는다. 세 갈래 밖 변경이 필요하면 고치지 않고 「판정 요약」 발견 목록에 파일·시험 이름·실패 단언을 적는다(TASK-2 N절).
- PR 본문에 바뀐 줄마다 「파일:줄 / 갈래 (2)·(3)·(4) / 바꾸기 전 → 뒤」 표를 단다(TASK-2 V3).
