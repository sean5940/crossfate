<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-22
last-reviewed: 2026-11-22
status: draft
epic-key: epic-20261119-i2
task-id: TASK-1
input-docs:
  - .planning/epics/epic-20261119-i2/brief.md
  - .planning/epics/epic-20261119-i2/tasks/TASK-1.md
  - .planning/epics/epic-20261119-i2/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 뽑기 화면 Key 이동·효과 시점·넘침 방지

## 판정 요약

- 만드는 것: 소리·진동·남은 횟수 갱신을 응답 도착이 아니라 연출 `done` 한 곳으로 옮기고, 뽑기 화면 Key 열두 개를 새 값으로 단다. 뽑기 화면 소스에서 넘침 위험 클래스를 뺀다.
- 지금 판정할 것: 없음.
- 남은 위험: 뽑기 화면의 주 버튼은 `buttonPrimary`(알약 모양)를 그대로 쓴다. 소스 검사(V5·TC-001)에는 걸리지 않고 `calm.ts` 머리 주석은 알약을 쓰지 않는다고 적는다. 모양을 `CALM_PRIMARY` 로 바꿀지는 이 task 의 명세에 없어 건드리지 않았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: 바꿀 파일이 여덟이라 작은 변경 예외를 쓰지 않았다. 구현은 전경 impl-worker 하나(opus·high)에 한 batch 로 맡겼고 이 세션이 diff 와 게이트를 직접 다시 확인했다.
- A2: qmd MCP 가 연결에 실패해 Read 와 단일 경로 Grep 으로 조사했다.
- A3: 응답 도착 시점에 소리·진동을 부르는 곳은 `OmikujiDrawPanel.tsx` 의 `gateRef.current?.onIssued()` 한 곳뿐이었다. 다른 파일은 `onIssued` 를 부르지 않는다.
- A4: `rememberFreshDraw` 는 `replay` 여부와 상관없이 지금처럼 `done` 에서 부른다. 앞 증분 규칙을 바꾸지 않는다.
- A5: TC-013(확률표·문턱)은 코드를 건드리지 않고 green 이다. `grades.ts`·`gauge.ts` 를 바꾸지 않았다.
- A6: 점 장식(`rounded-full`)은 `rounded-sm` 으로 바꿨다. V5 가 세 파일의 `rounded-full` 을 0건으로 요구한다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `apps/web/components/omikuji/draw-stage.ts` | 수정 | `resultEffectsDue` 를 실제 판정으로 채운다 |
| `apps/web/components/omikuji/OmikujiDrawPanel.tsx` | 수정 | 응답을 `pendingIssue` 에 담고 `done` 에서 효과를 한 번 낸다. Key 열두 개를 새 값으로 옮긴다. `CALM_WRAP`·`overflow-x-clip`을 적용한다 |
| `apps/web/components/omikuji/PullBucket.tsx` | 수정 | Key 둘(`bucket`·`pulled_stick`)을 새 값으로 옮기고 `CALM_WRAP`·`max-w-full` 을 단다 |
| `apps/web/components/omikuji/SoundToggle.tsx` | 수정 | Key 를 새 값으로 옮기고 `whitespace-nowrap` 을 뺀다 |
| `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i2.test.ts` | 추가 | 필수 게이트 시험 `omikuji result effects due once at done` |
| `apps/web/components/omikuji/__tests__/draw-panel-sound-slot.test.tsx`·`draw-panel-stage.test.tsx`·`sound-toggle.test.tsx` | 수정 | 옛 Key 이름을 새 값으로 바꾼다 |

## 3. 구현 순서

- batch 1 하나다. 순수 판정 함수 → 패널의 효과 한 곳 → Key 이동 → 넘침 방지 클래스 → 시험 이름 바꾸기 순으로 했다.

## 6. 자가검증 기록

| 기준 | 결과 | 근거 |
|---|---|---|
| V1 | 통과 | `corepack pnpm test test/acceptance/epic-20261119-i2` 에서 TC-004·013·014·015·016·017 이 green 이다. 같은 실행의 red 일곱은 이 task 의 `tested-by` 밖이다(TC-001·002·005·006·009 는 결과·공유 화면, TC-011·012 는 `ux-key.ts` 와 TASK-2 소관 시험, TC-008 은 `showsMainPath`) |
| V2 | 통과 | 래퍼의 `corepack pnpm test --exclude '**/acceptance/**'` 에 새 시험이 들어 있고 통과한다. `prev.stage !== "done"` 조건을 임시로 빼면 `done→done` 단언이 red 가 나는 것을 확인한 뒤 되돌렸다 |
| V3 | 통과 | `GATE_VERIFY_RESULT=green checks=5`(설치·단위 테스트·타입 검사·린트·빌드) |
| V4 | 통과 | 세 파일에서 `ux\.epic_20261119\.` 가 0건이다 |
| V5 | 통과 | 세 파일에서 `w-\[[0-9.]+px\]\|whitespace-nowrap\|rounded-full` 이 0건이다 |
| V6 | 통과 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력이 0줄이다 |
| V7 | 통과 | 변경 경로가 `apps/web/components/omikuji/`·`apps/web/server/omikuji/__tests__/` 와 이 문서뿐이고 `test/` 아래 변경이 없다 |

화면 확인(`web_shot.py`, `/omikuji`·`/ko/omikuji`): 375·1280·375 다크 여섯 장이 모두 가로 넘침 없음(`scrollWidth` 같음), 첫 로드 `scrollY` 0, 콘솔 오류 0 이다. `WEB_SHOT_RESULT=ok shots=6`. 키보드만 쓰는 확인은 하지 않았다.

테스트 칸(파일과 결함 종류):

- `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i2.test.ts`: `resultEffectsDue` 가 응답 시점이나 이미 낸 뒤나 `done→done` 에서 참을 내면 잡는다.
- `apps/web/components/omikuji/__tests__/draw-panel-stage.test.tsx`: 새 Key 로 산통 단계·다시 시도 시간표가 틀리면 잡는다(옛 Key 이름만 바꿨다).
- `apps/web/components/omikuji/__tests__/draw-panel-sound-slot.test.tsx`: 소리·진동 토글과 남은 횟수 줄이 새 Key 로 안 찾히면 잡는다(옛 Key 이름만 바꿨다).
- `apps/web/components/omikuji/__tests__/sound-toggle.test.tsx`: 토글의 Key 가 새 값이 아니면 잡는다(옛 Key 이름만 바꿨다).

게이트: `GATE_VERIFY_RESULT=green checks=5 sha=9b57488c`.

## 7. 발견 목록

- 뽑기 화면 주 버튼은 `buttonPrimary`(알약)다. `CALM_PRIMARY` 로 바꾸는 일은 이 task 범위 밖이다.
- 결과 화면 `OmikujiSaveButton.tsx` 의 `-mt-2`(음수 margin)가 TC-001 을 막는다. TASK-2 가 결과 화면에서 고친다.
- `ux-key.ts` 의 옛 함수·상수와 `omikuji-i5-exports.test.ts` 의 옛 문자열은 TC-011·012 가 요구한다. TASK-2 몫이다.
