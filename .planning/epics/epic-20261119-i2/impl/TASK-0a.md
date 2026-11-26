<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-21
last-reviewed: 2026-11-21
status: draft
epic-key: epic-20261119-i2
task-id: TASK-0a
input-docs:
  - .planning/epics/epic-20261119-i2/brief.md
  - .planning/epics/epic-20261119-i2/tasks/TASK-0a.md
  - .planning/epics/epic-20261119-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 인터페이스 스텁

## 판정 요약

- 만드는 것: ADR-0050 6절 시그니처의 새 심볼 일곱을 더한다. `uxKeyE20261119I2`·`EPIC_20261119_I2_KEYS`·`CALM_WRAP`·`CALM_URL_LINE`·`CALM_CAPTURE_HOLDER` 는 실제 값이고 `showsMainPath`(true)·`resultEffectsDue`(false)는 스텁이다.
- 지금 판정할 것: 없다. 스텁 값은 task 2절과 context 2절 그대로다. task V 와 다르게 가는 결정이 없다.
- 남은 위험: 이번 머지본에서 못 닫은 확인 항목이 둘 있다. 6번(사이트 머리·바닥의 가격·구매 링크)과 8번의 화면 밖 틀 요소 위치다. 5절 표에 근거와 함께 적었다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 새 이름만 더한다. 기존 `OMIKUJI_GRADE_WEIGHTS`·`SHAKE_TARGET`·옛 Key 함수·`MOVED_UX_KEYS` 는 바꾸지 않는다. `gauge.ts` 는 변경 없다.
- A2: 쓰지 않는 스텁 인자는 `void 인자;` 로 읽어 lint 경고를 막는다.
- A3: 바꿀 파일이 넷이고 batch 가 하나라 impl-plan·impl-worker subagent 없이 이 세션이 직접 구현했다(작은 변경 예외).
- A4: qmd MCP 가 연결에 실패해 확인 항목은 Read·단일 파일 Grep 으로 읽었다.
- A5: 확인 항목 결과는 task 파일 N절 대신 이 문서 5절에 적었다. 루트 task 파일은 오케스트레이터 몫이고 V4 가 변경 경로를 두 디렉터리로 묶기 때문이다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `apps/web/components/omikuji/ux-key.ts` | 수정 | `uxKeyE20261119I2`·`EPIC_20261119_I2_KEYS`(32개) 추가 |
| `apps/web/components/omikuji/calm.ts` | 수정 | `CALM_WRAP`·`CALM_URL_LINE`·`CALM_CAPTURE_HOLDER` 추가 |
| `apps/web/server/omikuji/grades.ts` | 수정 | `showsMainPath` 스텁 추가 |
| `apps/web/components/omikuji/draw-stage.ts` | 수정 | `resultEffectsDue` 스텁 추가 |

## 5. 첫 task 확인 항목 (ADR-0050 N절 앱 코드 쪽)

| 번호 | 확인한 사실 | 근거 |
|---|---|---|
| 1 | `SHAKE_TARGET_FACTOR = 2`, `SHAKE_TARGET = SHAKE_TARGET_BASE * SHAKE_TARGET_FACTOR`. 확률표는 십만분율 3750·5625·9375·11250·42000·21000·7000(합 100000, 흉 셋 합 70000). `STAGE_MOTION` 은 각도 8·주기 280ms·최소 4주기·막대 올라옴 560ms·머무름 700ms. `drawStageReducer` 는 `response_ok` 가 흔들기 중이면 `responded` 만 켜고(움직임 줄이기는 바로 `pull`) `shake_end`→`pull`, `pull_end`→`done` 이다 | `gauge.ts:8-9`, `grades.ts:24-32`, `draw-stage.ts:9-17,43-60` |
| 3 | 응답 시점에 소리·진동·남은 횟수를 부르는 줄은 둘이다. 남은 횟수는 `dispatch({ event: { type: "issued", remaining } })`, 소리·진동은 `gateRef.current?.onIssued()` 다. 둘 다 `postDraw` 의 `issued` 분기 안에서 `response_ok` 앞에 붙어 있어 연출 끝(`done`)을 기다리지 않는다. 결과로 가는 `router.replace` 만 `done` 효과에 있다 | `OmikujiDrawPanel.tsx:149-157,180-185` |
| 4 | 켜짐 상태는 `soundOnRef.current`(저장 키 `omikuji:sound`, `readSoundPreference`)이고 게이트가 `enabled: () => soundOnRef.current` 로 읽는다. 진동은 `sound.ts` 의 `vibrate()` 를 게이트가 부른다. 흔들 때 `SHAKE_VIBRATION_MS`(30), 발급 때 `OPEN_VIBRATION_PATTERN`([60,40,60]). 확인만 했고 고치지 않았다 | `OmikujiDrawPanel.tsx:127-137`, `sound.ts:7,19-20,129,144-163` |
| 5 | 옛→새 짝의 머지본 실제 값: `ux.omikuji_draw_i4.01.hold_draw`→`ux.epic_20261119.01.hold_draw`, `ux.omikuji_draw.01.exhausted_message`→`ux.epic_20261119.01.sold_out_message`. 앞 증분 짝 둘은 `hold_button`→`ux.omikuji_draw_i4.01.hold_draw`, `ux.omikuji_draw_i3.02.save_status`→`ux.omikuji_draw_i5.02.save_status`. 옛 `uxKeyE20261119` 호출처는 `apps/web` 에 8파일이다(`ux-key.ts` 포함 58건) | `ux-key.ts` 의 `MOVED_SCREEN_01`·`MOVED_UX_KEYS`, 위 파일 Grep |
| 6 | 미확정. `app/[locale]/layout.tsx` 에는 「원」 문자열이 없다. 사이트 머리·바닥 컴포넌트 파일을 이 세션에서 찾지 못해(`components/Site*·Header*·Footer*·Nav*` Glob 0건) 그 안의 가격·구매 링크 유무는 보지 못했다 | `layout.tsx` Grep, Glob |
| 7 | 문구 풀은 `server/omikuji/verses.ts` 의 `OMIKUJI_VERSES_KO`(단계마다 5편 이상)이고 한 편의 칸은 `chojang`·`jungjang`·`jongjang`·`reading`·`todo` 다. 「오늘 해 볼 일」 칸 이름은 `todo`(화면이 `copy.todoPrefix` 를 앞에 붙인다). 흉 문구 점검은 `HYUNG_FORBIDDEN_TERMS`·`PRICE_PATTERN` 이다. 발견 목록용이라 고치지 않았다 | `verses.ts:22,44,48`, `OmikujiResult.tsx:86-88` |
| 8 | 링크 상자 주소 줄은 `OmikujiShareBox.tsx:95` 의 `<p data-ux-key=…share_url… className="break-all …">` 이고 직접 복사용 읽기 전용 입력이 `:114` 에 있다. 저장 이미지는 `OmikujiResult.tsx` 가 `buildShareImageSpec` 으로 spec 만 만들어 `OmikujiResultActions`(`:21`)로 넘긴다. 그 화면 밖 틀 요소의 위치는 `OmikujiResultActions` 아래에서 확인하지 못했다. `OmikujiResult.tsx:65` 의 `aria-hidden` 은 낙관 장식이다 | 위 파일들 |
| 9 | main 쪽 `ci.yml` 에 CIC-0002 리포트 단계가 있다. 주석(84줄)과 artifact 이름 `ultra-acceptance-report`(92줄)가 그대로다. 고치지 않았다 | `.github/workflows/ci.yml:84,92` |

## 6. 자가검증 기록

| 기준 | 결과 | 근거 |
|---|---|---|
| V1 | 통과 | 게이트 래퍼의 `corepack pnpm typecheck` 가 ok |
| V2 | 통과 | 래퍼의 `corepack pnpm test --exclude '**/acceptance/**'` 가 ok |
| V3 | 통과 | `git diff origin/epic/epic-20261119-i2` 에서 `grades.ts` 는 추가 9줄뿐이고 `gauge.ts` 는 변경 없다 |
| V4 | 통과 | 변경 경로가 `apps/web/components/omikuji/` 와 `apps/web/server/omikuji/` 뿐이다(이 문서 제외) |
| V5 | 통과 | `ux.epic_20261119_i2.` 가 `ux-key.ts` 에 33줄, `EPIC_20261119_I2_KEYS` 가 선언에 나온다 |

게이트: `GATE_VERIFY_RESULT=green checks=5 sha=00e9ca7f`(설치·단위 테스트·타입 검사·린트·빌드).

신규 테스트는 쓰지 않았다. 새 심볼의 인수 테스트는 TASK-0p 가 쓴다.
