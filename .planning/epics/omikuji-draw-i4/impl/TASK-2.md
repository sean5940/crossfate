<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: omikuji-draw-i4
task-id: TASK-2
input-docs:
  - .planning/epics/omikuji-draw-i4/brief.md
  - .planning/epics/omikuji-draw-i4/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 흉 풀이 끝맺음 기준 시험과 공유 페이지 풀이 요약 Key 이동

## 판정 요약

- 만드는 것: `lastWordOf`·`hyungClosingViolations`·`HYUNG_POOL_FLOOR` 를 채우고 `validateOmikujiVerses` 가 끝맺음 위반을 포함하게 합니다. 공유 페이지 풀이 요약 Key 를 `uxKeyI4('03','reading_summary')` 로 옮깁니다. 필수 게이트 시험 파일을 새로 둡니다. 이 task 는 바꿀 파일이 셋을 넘지만 batch 하나라 subagent 없이 이 세션이 직접 구현했습니다.
- 지금 판정할 것: 없음.
- 남은 위험: 고치기 전 풀이가 이미 기준(같은 마지막 어절 3편 이하·걷혀요 0편)을 지켰습니다. 「와요」 3편이 상한에 닿아 있어 풀이 두 편(소흉 2·중흉 3)의 마지막 문장만 다시 썼습니다. 틀 여섯을 전부 돌려 쓰는 재작성은 하지 않았습니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 고치기 전 편수 `HYUNG_POOL_FLOOR` 는 단계마다 5 입니다(TASK-0d 의 `HYUNG_BEFORE` 와 같음).
- A2: 풀이 요약이 첫 문장이라 마지막 문장만 고친 번호는 미리보기 그림이 바뀌지 않습니다. `omikuji:previews` 를 돌린 결과 그림 35장과 manifest 가 그대로였습니다.
- A3: `validateOmikujiVerses` 에 끝맺음 위반을 넣으면 기존 합성 풀 시험(`omikuji.test.ts`)의 픽스처가 걸려 번호마다 마지막 어절을 달리하도록 고쳤습니다(단언 내용은 그대로).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/omikuji/verses.ts` | 수정 | 스텁 구현과 상수·검사 연결 | read |
| `apps/web/content/omikuji/verses.ko.ts` | 수정 | 소흉 2·중흉 3 풀이의 마지막 문장 | read |
| `apps/web/components/omikuji/OmikujiShared.tsx` | 수정 | 풀이 요약 Key 이동 | read |
| `apps/web/components/omikuji/__tests__/shared-view.test.tsx` | 수정 | Key 찾기 | read |
| `apps/web/server/omikuji/__tests__/omikuji.test.ts` | 수정 | 합성 풀 픽스처 | read |
| `apps/web/server/omikuji/__tests__/omikuji-i4-verses.test.ts` | 신규 | 필수 게이트 시험 | read |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 끝맺음 검사·Key 이동 | 위 여섯 줄과 이 문서 | 게이트 green |

## 4. 검증 매핑

| V | batch | 게이트 | 확인 |
|---|---|---|---|
| V1 | 1 | integration | `task2-verses.test.ts` 통과 |
| V2 | 1 | widget | `task2-shared-events.test.tsx` 통과 |
| V3 | 1 | unit | `omikuji-i4-verses.test.ts` 와 `apps/web/server/omikuji`·`shared-view.test.tsx` 통과 |
| V4 | 1 | static | 6절 |
| V5 | 1 | static | `gate_verify.sh` green |

## 5. 리스크·트레이드오프

- 마지막 어절 수 시험은 뜻이 같은 다른 어절을 세지 못합니다(UXDR-0036 Negative).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · V2 충족 · V3 충족(18파일 258건) · V4 충족 · V5 충족 `GATE_VERIFY_RESULT=green checks=5` | skip: 공개 export 추가만 있고 호출처 없음 | 미실행: 인수 시험이 구현 전에 이미 red 였음(TASK-0d 기록) | 테스트: `apps/web/server/omikuji/__tests__/omikuji-i4-verses.test.ts` ← V3<br>기존 시험 수정: `apps/web/server/omikuji/__tests__/omikuji.test.ts` 픽스처 풀이 끝맺음, `apps/web/components/omikuji/__tests__/shared-view.test.tsx` Key 머리 |

고친 풀이의 마지막 어절 분포(흉 15편): 보세요 2, 나머지 열세 어절(맑아져요·두세요·있어요·넉넉해요·와요·않아요·중이에요·찾아요·나와요·지나가요·날씨예요·잦아들어요·따뜻해져요)은 1편씩이고 걷혀요는 0편입니다. 고치기 전에는 「와요」 3편이 상한이었습니다.

결정 기록(시험 수정 요청): `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts:184` 의 TC-omikuji-draw-i2-007(sqlite·file 두 건)이 옛 Key `ux.omikuji_draw_i2.03.reading_summary` 로 풀이 요약을 찾아 red 입니다. 이 task 가 ADR-0044 2.6 에 따라 Key 를 i4 로 옮긴 것이 원인이고 계획 원문(TASK-2 범위 「공유 페이지 Key」)과 어긋나는 쪽은 시험입니다. 탐침으로 그 한 줄만 `ux.omikuji_draw_i4.03.reading_summary` 로 바꾸면 파일 24건이 모두 통과함을 확인했고 탐침은 원복했습니다. QA 소유 경로라 `needs_test_fix` 로 넘깁니다.

- 결정 기록 (2026-11-19, 하네스): `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-4(PR #736)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-4 -->
