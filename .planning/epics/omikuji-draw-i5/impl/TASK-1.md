<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: omikuji-draw-i5
task-id: TASK-1
input-docs:
  - .planning/epics/omikuji-draw-i5/brief.md
  - .planning/epics/omikuji-draw-i5/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 옮긴 Key 목록·흉 끝맺음 기준·저장 상태 문단

## 판정 요약

- 만드는 것: `MOVED_UX_KEYS` 두 쌍을 채우고 `HYUNG_CLOSING_CLEAR_MAX` 를 0 으로 조였습니다. 저장 상태 문단을 `uxKeyI5("02","save_status")` 로 옮겨 `empty:hidden` 없이 늘 DOM 에 둡니다. 필수 게이트 시험 `omikuji-i5.test.ts` 를 새로 두었습니다.
- 지금 판정할 것: 없습니다.
- 남은 위험: 문단이 비었을 때 `-mt-2` 로 바깥 `gap-2` 를 되돌립니다. 375px 폭에서 버튼과 안내 글 사이가 달라지지 않는지는 S5 화면 확인이 봅니다. 이 세션은 바꾼 파일이 다섯이지만 batch 가 하나이고 변경이 작아 impl-plan·impl-worker subagent 없이 직접 구현했습니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 비었을 때 높이를 차지하지 않게 하려고 문단에 `-mt-2 min-h-0` 을 줍니다. 바깥 컨테이너의 `gap-2`(8px)와 상쇄됩니다.
- A2: `omikuji-i5-exports.test.ts` 의 스텁 단언(`toHaveLength(0)`)은 TASK-0a 가 스텁을 확인하려고 둔 것이라 채운 값에 맞춰 고쳤습니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/omikuji/ux-key.ts` | 수정 | `MOVED_UX_KEYS` 두 쌍(옛 문자열은 조각으로 이음) | read |
| `apps/web/components/omikuji/OmikujiSaveButton.tsx` | 수정 | Key 를 i5 로, `empty:hidden` 제거 | read |
| `apps/web/server/omikuji/verses.ts` | 수정 | `HYUNG_CLOSING_CLEAR_MAX` 2 → 0 | read |
| `apps/web/server/omikuji/__tests__/omikuji-i4.test.ts` | 수정 | 상수 단언 2 → 0 | read |
| `apps/web/test-support/__tests__/omikuji-i5-exports.test.ts` | 수정 | 스텁 단언을 채운 쌍으로 | read |
| `apps/web/server/omikuji/__tests__/omikuji-i5.test.ts` | 신규 | 소스 훑기·흉 끝맺음 양성 대조 | read |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | Key 목록·흉 기준·저장 상태 문단 | 위 여섯 파일 | `gate_verify.sh` 다섯 명령 green |

## 4. 검증 매핑

| V | batch | 게이트 | 확인 |
|---|---|---|---|
| V1 | 1 | integration | `task1-keys-verses.test.ts` 통과 |
| V2 | 1 | widget | `task1-save-status.test.tsx` 통과 |
| V3 | 1 | widget | `task1-events.test.tsx` 통과 |
| V4 | 1 | unit | `omikuji-i5.test.ts` 와 `apps/web/server/omikuji`·`apps/web/components/omikuji` 통과 |
| V5 | 1 | static | 저장 버튼 파일에 `empty:hidden`·옛 Key 호출 0건, 결과 화면 컴포넌트 다섯에 `role="alert"` 0건, `ui_lint` 위반 0건 |
| V6 | 1 | diff | 인수 시험 경로·TASK-2 파일·풀 글 diff 없음, `verses.ts` 는 상수 줄만 |
| V7 | - | device | S5 서명 몫. `omikuji-i4-ink.test.ts` 통과 |
| V8 | 1 | static | `gate_verify.sh` green |

## 5. 리스크·트레이드오프

- 소스 훑기 시험이 `apps/web`·`test/`·`integration_test/` 를 모두 읽습니다. 실행은 0.2초 안팎입니다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1~V4 충족 · 위 시험 통과. V5 충족 · 지정 파일 0건(`OmikujiDrawPanel.tsx:265` 의 `role="alert"` 와 `OmikujiResultActions.tsx` 의 `empty:hidden` 은 V5 지정 파일 밖). V8 충족 · `GATE_VERIFY_RESULT=green checks=5` | skip: worktree 에 graph.json 이 없다. 바뀐 것은 상수·클래스 변경이라 typecheck 로 확인 | 미실행: 시험 파일의 양성 대조(4편·걷혀요 1편)가 위반 풀에서 위반을 내는지 직접 단언한다 | 테스트: `apps/web/server/omikuji/__tests__/omikuji-i5.test.ts` ← V4 — 케이스 2개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·상수 값 0·대역 동작 0<br>테스트 이름: 신규 파일이라 기존 제목과 겹침 없음<br>기존 시험 수정: `omikuji-i4.test.ts` 상수 2 → 0, `omikuji-i5-exports.test.ts` 스텁 단언을 두 쌍으로<br>케이스 판단: 필수 게이트 `it` 둘 = 케이스 둘<br>주석 문체: 직역·의인화·자리 0건 |
