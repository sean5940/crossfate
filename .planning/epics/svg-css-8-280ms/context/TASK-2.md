# context TASK-2 — 앞 증분 인수 시험의 시간 값 고침에 쓰는 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-2 가 따르는 원문 사본이다. 정본은 Product 쪽이고 아래 해시로 낡았는지 대조한다.

## 1. 출처

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0056-draw-motion-waapi.md | 51ac65810f4089fd51583c80d0e66b25a14a50c4 |
| epics/svg-css-8-280ms/test-plan.md | 900ccb1a20d4371a810ebba50f4e1b8fa596002d |

2026-12-01 S4a 재계획: 위 해시 판에서 ADR-0056 7절과 테스트 계획 5절은 바뀌지 않았다(TC-011 `phase: post_deploy` 와 ADR N절 한 줄만 다르다). TASK-2 는 2026-11-30 시간 상자로 dropped 다(AC-svg-css-8-280ms-007 을 다음 증분으로 미뤘다). 이 사본은 기록으로 남긴다.

## 2. ADR-0056 7절 「앞 증분 시험」(원문)

> - 앞 증분 시험: 바뀌는 기대값은 ADR-0052 2.1 의 다섯 갈래에 여섯째 「연출 길이·횟수 값」 하나를 더한 것뿐이다. `omikuji shake end delay`(ADR-0047, `shakeEndDelayMs(0)=1120` 등)와 `omikuji draw stage reducer` 의 시간 단언, 최소 4번·머묾 700ms·상승 560ms 를 단언하던 곳을 같은 커밋에서 이 ADR 6절 값으로 바꾼다. 응답 직후 이동을 가짜 타이머 5000ms 로 앞당기던 시험은 그대로 통과한다(새 합이 더 짧다). 그 밖 단언을 지우거나 느슨하게 하지 않는다. 여섯 갈래로 고칠 수 없으면 고치지 않고 발견 목록에 적는다.

## 3. ADR-0056 6절 새 값(원문 발췌)

```text
  export const STAGE_MOTION: {
    readonly SHAKE_ANGLE_DEG: 8; readonly SHAKE_PERIOD_MS: 280; readonly SHAKE_JOLT_PX: 2
    readonly SHAKE_MIN_CYCLES: 2                                       // 앞 판 4
    readonly PULL_PEEK_PX: 18; readonly PULL_PEEK_MS: 140; readonly PULL_PAUSE_MS: 200
    readonly PULL_POP_PX: 58; readonly PULL_POP_MS: 240; readonly PULL_SETTLE_MS: 80
    readonly PULL_RISE_PX: 52                                          // 선 자리. 앞 판과 같다
    readonly PULL_RISE_MS: 660                                         // 앞 판 560. = PEEK + PAUSE + POP + SETTLE
    readonly PULL_HOLD_MS: 160                                         // 앞 판 700
    readonly REDUCED_HOLD_MS: 700 }
  export function shakeEndDelayMs(elapsedMs: number): number   // 식 그대로: max(SHAKE_MIN_CYCLES, ceil(elapsed / 280)) × 280 − elapsed. (0)=560, (1)=559, (560)=0, (561)=279, (1000)=120
  export function pullDurationMs(motion: StageMotion): number  // full: PULL_RISE_MS + PULL_HOLD_MS(820), reduced: REDUCED_HOLD_MS(700)
```

## 4. TC-010(원문)과 테스트 계획 5절 첫 줄

TC-010 전체 원문은 `context/TASK-0d.md` 3절이다. 링크 줄과 관측 결과:

> verifies: AC-svg-css-8-280ms-007; oracle: integration; observes: EVT-svg-css-8-280ms-01, EVT-svg-css-8-280ms-03, EVT-svg-css-8-280ms-04, EVT-svg-css-8-280ms-05, EVT-svg-css-8-280ms-06, EVT-svg-css-8-280ms-07; baseline: green
>
> 관측 결과: (가) `run.perDir` 의 키가 정확히 `DIRS` 이고 `failed` 0, `failedFiles` 0 이며 `total` 이 `OMIKUJI_ACCEPTANCE_BASELINE` 의 그 디렉터리 값 이상이다. `run.failedNames` 가 빈 배열이다. (나) `WATCH` 의 각 앞머리가 파일 텍스트에 1번 이상 나오고 `run.failedNames`·`run.skippedNames` 에 그 앞머리로 시작하는 이름이 0개다. 어긋나면 실패 메시지에 `failedNames`·`skippedNames` 를 낸다.

> - 뽑기 계보 앞 증분 인수 시험(`test/acceptance/epic-20261119*`·`omikuji-draw*`): 연출 시간 값을 단언하던 곳(`MIN_SHAKE = 1120`, `PULL_TOTAL = 1260`, 머묾 700ms, 상승 560ms)만 값을 바꾸는 구현 task 가 같은 커밋에서 ADR-0056 6절 값으로 고친다. 그 밖 단언(막대 수, 효과·이동 순서, 움직임 줄이기 700ms, 요청 수, 이벤트 키·값)은 지우거나 느슨하게 하지 않는다(ADR-0056 7절). TC-010 이 그 가운데 판정 이벤트 시험 디렉터리를 돌린다.

## 5. S4a 가 찾은 대상(2026-11-29 epic root `d18a17a0`)

QA 소유라 엔지니어 TASK-1 이 고치지 못한다. TASK-1 머지 뒤 이 파일들이 red 가 된다.

| 파일 | 지금 단언 | 새 값 |
|---|---|---|
| `test/acceptance/epic-20261119/tc-009-stage-timeline.test.tsx` | `MIN_SHAKE = 4 * 280`, `PULL_TOTAL = 560 + 700`, `STAGE_MOTION.SHAKE_MIN_CYCLES` 4·`PULL_RISE_MS` 560·`PULL_HOLD_MS` 700 머리 단언 | `2 * 280`, `660 + 160`, 2·660·160 |
| `test/acceptance/epic-20261119/tc-010-reduced-motion.test.tsx` | `PULL_HOLD = 700` 과 `STAGE_MOTION.PULL_HOLD_MS` 머리 단언 | 700 은 그대로다. 머리 단언 대상을 `STAGE_MOTION.REDUCED_HOLD_MS` 로 바꾼다(움직임 줄이기 머묾이 그 칸으로 옮겼다) |
| `test/acceptance/epic-20261119/tc-011-failure-retry.test.tsx` | 560·1260 류 | TASK-2 가 읽고 같은 규칙으로 고친다 |
| `test/acceptance/epic-20261119-i2/tc-014-stage-timeline.test.tsx` | `MIN_SHAKE = 4 * 280`, `PULL_TOTAL = 560 + 700`, 머리 단언 1120·1260 | 560·820 |
| `test/acceptance/epic-20261119-i2/tc-015-effects-at-done.test.tsx` | 같음(주석의 `+1119`·`+1120` 포함) | 같음 |
| `test/acceptance/epic-20261119-i2/tc-016-effects-off-failure.test.tsx` | 같음 | 같음 |
| `test/acceptance/epic-20261119-i3/tc-007-effects-order.test.tsx` | 같음 | 같음 |
| `test/acceptance/epic-20261119-i2/tc-017-reduced-motion-effects.test.tsx` | 머리 `PULL_REDUCED` 700(`:89`·`:263`). TASK-0a 확인 기록이 더 찾은 파일이다 | 700 은 그대로다. 머리 단언이 `STAGE_MOTION.PULL_HOLD_MS` 를 견주면 `REDUCED_HOLD_MS` 로 바꾼다 |

TASK-0a 확인 기록(`impl/TASK-0a.md` 「시간 값을 글자로 단언하는 시험」 QA 소유 표)이 이 표의 정본이다. 줄 번호는 그 기록에 있다.

`integration_test/acceptance/` 와 `omikuji-draw*` 디렉터리에는 S4a 가 찾은 시간 값 단언이 없다. TASK-2 는 같은 검색(`git grep -nE "\b(560|700|1120|1260)\b|SHAKE_MIN_CYCLES|PULL_HOLD_MS|PULL_RISE_MS" -- test/acceptance integration_test/acceptance`)을 다시 돌려 확인한다.

## 6. 고침 규칙(여섯째 갈래)

- 바꾸는 것은 연출 길이·횟수 값과 그 값에서 나온 시각표 숫자·주석·머리 단언뿐이다.
- 막대 수, 효과·이동 순서, 움직임 줄이기 700ms, 요청 수, 이벤트 키·값 단언은 그대로 둔다.
- `.skip`·`.todo`·`skipIf`·`it.only` 를 더하지 않는다. 단언을 지우지 않는다.
- 새 값은 시험 안 독립 상수로 적는다(구현 상수를 import 해 기대값으로 쓰지 않는다). 머리 단언이 이미 구현 상수를 독립 상수와 견주는 꼴이면 그 꼴을 그대로 둔다.
- 여섯째 갈래로 고칠 수 없는 실패(앱 동작이 승인된 동작과 다른 것)는 고치지 않는다. 파일·시험 이름·단언을 「판정 요약」 발견 목록에 적고 `needs_human` 으로 끝낸다.
