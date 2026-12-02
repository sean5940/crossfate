<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-29
last-reviewed: 2026-11-29
status: draft
epic-key: svg-css-8-280ms
task-id: TASK-2
input-docs:
  - .planning/epics/svg-css-8-280ms/brief.md
  - .planning/epics/svg-css-8-280ms/tasks/TASK-2.md
  - .planning/epics/svg-css-8-280ms/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 앞 증분 인수 시험의 연출 시간 값을 새 값에 맞춘다 (QA)

## 판정 요약

- 만드는 것: 앞 증분 인수 시험 일곱 파일의 연출 시간 값(최소 흔들림 4→2번, 막대 상승 560→660ms, 머묾 700→160ms)과 거기서 나온 시각표 숫자·주석·머리 단언을 ADR-0056 6절 값으로 고친다. 시험 밖 독립 상수 꼴은 그대로 둔다.
- 지금 판정할 것: `TC-epic-20261119-010` 이 시간 값 밖의 이유로 red 다. task N절 규칙대로 그 단언은 고치지 않았다(발견 목록 1번). 사람이 시험 쪽(QA)과 ADR 쪽 가운데 무엇을 고칠지 정한다.
- 남은 위험: 발견 1번이 풀리기 전까지 `TC-epic-20261119-i3-002`(앞 증분 디렉터리를 자식 실행으로 도는 시험)도 같은 이름 하나 때문에 red 다. 이 에픽의 `TC-svg-css-8-280ms-010` 은 `epic-20261119-i2` 만 돌아 green 이다.
- 시험 이름 문자열 `TC-epic-20261119-009 … 적어도 네 번 흔들린 뒤 …` 는 앞 증분 TC 원문이라 바꾸지 않았다. 파일 머리 주석에서 새 값(두 번)과 근거를 밝혔다.
- `tc-010-reduced-motion` 의 머리 단언은 context 5절 표대로 `STAGE_MOTION.PULL_HOLD_MS` 에서 `STAGE_MOTION.REDUCED_HOLD_MS` 로 바꿨다(값 700 그대로). 이 고침 전에는 머리 단언이 먼저 던져 아래 발견이 가려져 있었다.

### 발견 목록 (여섯 갈래로 고칠 수 없어 고치지 않은 것)

1. `test/acceptance/epic-20261119/tc-010-reduced-motion.test.tsx`
   - 시험: `TC-epic-20261119-010 움직임 줄이기에서는 이동 애니메이션이 없고 응답이 오면 바로 막대 하나가 보이다 결과 화면으로 간다`
   - 단언: `expect(seen.movers, "… 이동 애니메이션을 가진 요소 수").toBe(0)`(`expectSeen`). `movers` 는 통 요소와 후손 가운데 인라인 `style` 이 `/(^|;)\s*(animation|transition|transform)[\w-]*\s*:/i` 에 걸리는 요소 수다.
   - 실측: 움직임 줄이기에서 `t0+0`·`t0+299` 에 1개, 막대가 나온 `t0+300` 부터 2개다(경우 (가)·(나) 모두).
   - 원인 추정(구현 코드는 읽지 않았다. 설계 사본으로 견줬다): ADR-0056 2.1·2.3 은 산통 Key 요소에 인라인 `transform-origin: 50% 92%` 를 두고, 움직임 줄이기 막대에는 끝 위치 `translateY(-52px)` 를 인라인 `transform` 으로 두라고 정했다(`context/TASK-1.md` 24·39줄, 이 에픽 TC-005 관측 (3)). 둘 다 움직이지 않는 정지 스타일인데 옛 시험의 정규식은 `transform-origin:`·`transform:` 을 이동 애니메이션으로 센다.
   - 시간 값(여섯째 갈래)이 아니라 「이동 애니메이션」 판정 정의의 문제라 이 task 가 고칠 수 없다. 선택지: (a) QA 가 `movers` 판정을 `animation`·`transition` 선언과 `animate-` 클래스로 좁히는 시험 수정을 승인한다(정지 `transform` 은 ADR-0056 이 요구한 것). (b) 정지 위치를 인라인 스타일 말고 다른 수단으로 두도록 ADR-0056 을 개정한다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 커밋 1 | V1 충족 · integration `corepack pnpm test test/acceptance/svg-css-8-280ms -t "TC-svg-css-8-280ms-010"` 1 통과<br>V2 미충족 · 세 디렉터리 42건 중 40 통과, 실패 `TC-epic-20261119-010`·`TC-epic-20261119-i3-002` 둘(기준선 목록은 「없음」). 옛 값 검색(`4 * 280`·`560 + 700`·`toBe(1120)`·`toBe(1260)`)은 0건<br>V3 충족 · 더한 줄에 `.skip(`·`.todo(`·`skipIf(`·`it.only(` 0건, 지운 `expect(` 수 = 더한 `expect(` 수<br>V4 충족 · 바꾼 경로는 `test/acceptance/epic-20261119*/` 와 이 문서뿐<br>V5 충족 · `gate_verify.sh --base origin/epic/svg-css-8-280ms` → `GATE_VERIFY_RESULT=green`(task 모드 4 checks) | 사용 안 함(qmd 연결 실패, 대상이 context 5절 표로 정해짐) | 고치기 전 epic root(a0e821a9)에서 세 디렉터리 실행: 42건 중 7 실패(TC-epic-20261119-009·010·011, i2-014·015, i3-002·007). 모두 시간 값 머리 단언·시각표 실패 | 테스트: `test/acceptance/epic-20261119/tc-009-stage-timeline.test.tsx`, `test/acceptance/epic-20261119/tc-010-reduced-motion.test.tsx`, `test/acceptance/epic-20261119/tc-011-failure-retry.test.tsx`, `test/acceptance/epic-20261119-i2/tc-014-stage-timeline.test.tsx`, `test/acceptance/epic-20261119-i2/tc-015-effects-at-done.test.tsx`, `test/acceptance/epic-20261119-i2/tc-016-effects-off-failure.test.tsx`, `test/acceptance/epic-20261119-i3/tc-007-effects-order.test.tsx`<br>테스트 이름: 바꾸지 않았다<br>케이스 판단: 시간 값 상수(`MIN_SHAKE = 2 * 280`, `PULL_TOTAL = 660 + 160`)와 머리 단언(560·820, `SHAKE_MIN_CYCLES` 2·`PULL_RISE_MS` 660·`PULL_HOLD_MS` 160), 느린 응답 식 `max(2, …)`, 주석 시각표만 바꿨다. 막대 수·순서·움직임 줄이기 700ms·요청 수·이벤트 단언은 그대로다. `tc-017-reduced-motion-effects` 는 머리가 독립 상수 700 만 견줘 바꿀 곳이 없었다<br>모킹: 바꾸지 않았다<br>주석 문체: 한국어 평서문 |

## N. Notes

- `integration_test/acceptance/` 와 `omikuji-draw*` 에는 시간 값 단언이 없다(같은 검색 0건).
- 이 에픽 `test/acceptance/svg-css-8-280ms/` 는 건드리지 않았다.
