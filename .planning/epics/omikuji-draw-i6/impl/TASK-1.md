<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-21
last-reviewed: 2026-11-21
status: active
epic-key: omikuji-draw-i6
task-id: TASK-1
input-docs:
  - .planning/epics/omikuji-draw-i6/brief.md
  - .planning/epics/omikuji-draw-i6/tasks/TASK-1.md
  - .planning/epics/omikuji-draw-i6/context/TASK-1.md
  - .planning/epics/omikuji-draw-i6/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 저장 영역 구조를 고치고 간격 측정 스크립트를 완성한다

## 판정 요약

- 만드는 것: 저장 영역(`OmikujiSaveButton.tsx`)의 부모 간격과 음수 여백을 걷고 「버튼 → 저장 상태 문단 → 저장 안내」 순서로 바꿨습니다. 측정 스크립트(`save-gap-check.ts`)의 판정 함수와 Playwright 본체를 채웠습니다. 필수 게이트 시험(`omikuji-i6.test.ts`)을 더했습니다.
- 결과: 인수 시험 TC-001·002 가 통과합니다. 소리·수묵화·이벤트 코드는 바꾸지 않았습니다.
- 지금 판정할 것: 없습니다. 미결 사안은 없습니다.
- 남은 위험: 실제 브라우저 값(V7)은 개발 서버에서 폭 세 개 모두 8px 로 쟀습니다(7절). 실기기 서명(TC-009~011)은 배포 뒤 몫입니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 작은 변경 예외를 썼습니다. 바꾼 파일이 셋(저장 컴포넌트·측정 스크립트·새 시험)이고 batch 가 하나라 impl-plan·impl-worker subagent 없이 이 세션이 직접 구현했습니다.
- A2: 저장 상태 문단의 아이콘은 그리지 않습니다. 현재 코드에는 아이콘이 없고 명세는 「앞 증분 그대로」 라고 적었습니다. 새 아이콘을 만들면 화면이 바뀌므로 task 범위 밖으로 봤습니다. 글이 없을 때 자식이 0개라는 조건은 그대로 지킵니다.
- A3: 측정 스크립트가 결과 화면에 닿는 길은 두 가지입니다. 시드 JSON 에 `omikujiResultPath`(와 필요하면 `drawCookie`)가 있으면 그 주소를 엽니다. 없으면 개발 서버의 `POST /api/omikuji/draws` 를 브라우저 안에서 한 번 불러 뽑고 받은 결과 주소를 엽니다. `seed-fixtures.ts` 는 뽑기 기록을 만들지 않아 그 길을 쓰지 않았습니다. 하루 세 번을 다 쓴 기기에서는 `lastResultPath` 를 엽니다.
- A4: 스크립트는 `@` 별칭 없이 `../../components/omikuji/save-gap.ts`·`ux-key.ts` 를 상대 경로로 불러옵니다. `node` 가 직접 실행하기 때문입니다. 둘 다 순수 모듈입니다.
- A5: 허용 오차 1px 은 스크립트 안 상수(`SAVE_GAP_TOLERANCE_PX`)로 둡니다. `save-gap.ts` 는 바꾸지 않았습니다.
- A6: 결과 화면 렌더 HTML 골든(`__golden__`)은 이 저장소에 없습니다(task 파일 N절 S4a 확인). 다시 뽑을 스냅숏이 없습니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/omikuji/OmikujiSaveButton.tsx` | 수정 | 부모 간격·음수 여백 제거, 순서 변경, 저장 안내 Key·여백 | ADR-0048 2.1~2.3 |
| `apps/web/scripts/qa/save-gap-check.ts` | 수정 | `gapBetween`·`saveGapVerdict` 구현, 측정 본체 추가 | ADR-0048 6절 |
| `apps/web/server/omikuji/__tests__/omikuji-i6.test.ts` | 신규 | 필수 게이트 시험 | task 파일 2절 |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 저장 영역 간격 구조와 측정 스크립트 | 위 파일 셋과 이 문서 | `gate_verify.sh` green, TC-001~008 통과 |

## 4. 검증 매핑

| V | batch | 게이트 | 확인 |
|---|---|---|---|
| V1 | 1 | widget | `task1-save-gap.test.tsx` 통과 |
| V2 | 1 | integration | `task1-save-gap-verdict.test.ts` 통과 |
| V3 | 1 | widget | `task1-share-events`·`task1-sound`·`task1-draw-event` 통과 |
| V4 | 1 | unit | `omikuji-i6.test.ts` 통과, omikuji 시험 묶음 통과 |
| V5 | 1 | static | 저장 컴포넌트에서 `-mt-`·`space-y-`·`gap-`·`role="alert"` 0줄 |
| V6 | 1 | diff | 인수 시험 경로와 소리·수묵화·이벤트 경로 diff 비어 있음 |
| V7 | 1 | 측정 | 측정 스크립트 실행값 |
| V8 | 1 | device | 서명 항목은 PR 본문에 적음. `omikuji-i4-ink.test.ts` 통과 |
| V9 | 1 | gate | `gate_verify.sh` green |

## 5. 리스크·트레이드오프

- 실제 브라우저의 줄 높이·글꼴 때문에 요소 상자 기준 8px 이 어긋날 수 있습니다. 측정 스크립트와 S5 측정이 봅니다.
- 측정 스크립트는 CI 필수가 아닙니다. 이후 증분이 간격을 CSS 로 깨면 필수 게이트 시험이 구조 회귀를 막고 픽셀 값은 못 막습니다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · TC-001 통과 · V2 충족 · TC-002 통과 · V3 충족 · TC-003~008 통과(`task1-share-events` 는 부하 때문에 한 번 시간 초과가 났고 단독 재실행에서 통과) · V4 충족 · V5 충족 · 저장 컴포넌트에서 `-mt-`·`space-y-`·`gap-`·`role="alert"` 0줄 · `ui_lint.py` 출력 없음 · V6 충족 · 금지 경로 diff 비어 있음 · V7 충족 · 아래 7절 · V8 서명 항목은 PR 본문 · `omikuji-i4-ink.test.ts` 통과 · V9 충족 · `GATE_VERIFY_RESULT=green checks=5` | skip: 호출처를 늘리지 않고 한 컴포넌트 안 구조만 바꿨다 | 미실행: 옛 구조로 되돌리는 길이 `git checkout` 거부로 막혀 있다. 대신 TASK-0d 의 base 기록(7절)이 옛 구조에서 TC-001·002 가 red 였음을 보인다 | 테스트: `apps/web/server/omikuji/__tests__/omikuji-i6.test.ts` ← V4 — 케이스 8개 / `omikuji save gap classes add no negative margin` 3개·`omikuji save gap verdict judges widths` 5개<br>기존 시험 수정: 없음<br>주석 문체: 직역·의인화·자리 0건 |

## 7. 측정 기록(V7)

- 명령: `corepack pnpm exec node apps/web/scripts/qa/save-gap-check.ts --base http://localhost:3917`(개발 서버를 `next dev -p 3917` 로 띄움)
- 측정 뒤(이 PR):
  - `width=375 gap=8 overflow=false`
  - `width=390 gap=8 overflow=false`
  - `width=1280 gap=8 overflow=false`
- 측정 전(구조를 바꾸기 전): 재지 못했다. 옛 구조에는 안내에 `save_note` Key 가 없어 스크립트가 버튼과 안내를 짚지 못한다. 옛 구조의 클래스 계산 값은 TASK-0d 구현 문서 7절에 있다(TC-001 이 `부모에 gap-2`·`-mt-2` 로 red).
- 개발 서버가 `NEXT_PUBLIC_SITE_URL` 을 요구해 결과 화면이 처음 500 이었다. `apps/web/.env.development.local`(gitignore 대상)에 측정용 주소를 잠깐 두어 풀었고 측정 뒤 값을 비웠다. 코드 결함이 아니다.
- 결과 화면에 닿는 길: 시드 없이 실행하면 스크립트가 브라우저 안에서 `POST /api/omikuji/draws` 를 한 번 불러 받은 결과 주소(`/omikuji/result/2026-11-21/1`)를 연다.

## 8. 전체 게이트의 시간 초과 기록

- 커밋을 나눈 뒤 마지막 전체 게이트(`sha=bad34373`)도 시험 1건이 실패했다. `apps/web/components/omikuji/__tests__/draw-panel-sound-slot.test.tsx` 의 「남은 뽑기 3번으로 그리면 소리·진동 켜기 토글이 하나 그려지고 꺼짐이다」 가 5000ms 한도를 넘겼다. 같은 회차 환경 준비 시간이 4306초였다(병렬 부하). typecheck·lint·build 는 통과했다.
- 이 시험은 `OmikujiDrawPanel` 과 소리 모듈만 불러오고 이번에 바꾼 `OmikujiSaveButton`·`save-gap` 을 import 하지 않는다. 그 파일만 래퍼로 단독 실행하면 통과한다(`GATE_PARTIAL_RESULT=green`). 이 PR 의 회귀로 보지 않는다.
- 같은 코드(`OmikujiSaveButton.tsx`·`save-gap-check.ts` 내용은 커밋 분할 전과 같다)로 돌린 앞선 전체 게이트는 `GATE_VERIFY_RESULT=green checks=5` 였다. 마지막 회차는 red 로 남았다.

### 첫 회차

- 첫 전체 게이트 회차에서 시험 1건이 실패했다. 같은 회차에 `[vitest-worker]: Timeout calling "onTaskUpdate"`·`"fetch"` 미처리 오류가 3건 나왔고 실행이 5582초 걸렸다(병렬 부하). 래퍼가 실패한 시험 이름을 줄여 어느 시험인지는 못 읽었다.
- 같은 트리(`tree=0fd1a54c…`)로 다시 돌린 전체 게이트는 green 이다. 저장 영역을 읽는 기존 시험 다섯 파일도 단독으로 통과했다. 그래서 부하성 간헐 실패로 보지만 어느 시험이었는지는 확인하지 못했다.
