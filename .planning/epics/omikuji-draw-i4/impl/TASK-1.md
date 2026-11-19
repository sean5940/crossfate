<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: omikuji-draw-i4
task-id: TASK-1
input-docs:
  - .planning/epics/omikuji-draw-i4/brief.md
  - .planning/epics/omikuji-draw-i4/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 결과 화면 한 묶음(robots·지난 날짜·수묵화 일곱 장·저장 이미지 2:1·Key 옮기기)

## 판정 요약

- 만드는 것: 개인 결과 주소와 404 본문에 `noindex, nofollow` 를 답니다. 지난 날짜 결과는 회차 줄에 뽑은 날짜를 붙이고 「오늘의 운세 뽑으러 가기」 링크로 바꿉니다. 수묵화 일곱 장을 2:1 틀로 그리고 저장 이미지에도 2:1 로 그립니다. 결과 화면 Key 여덟 개를 i4 로 옮깁니다.
- 지금 판정할 것: 수묵화 일곱 장은 손으로 쓴 SVG 라 먹 농담과 질감을 사람 눈이 봐야 합니다(S5·TC-012 서명). 코드로 정할 미결 사안은 없습니다.
- 남은 위험: 저장 실패 안내를 별도 `role="alert"` 띠에서 `02.save_status` 로 옮겼습니다(TC-004 가 실패 안내를 이 Key 에서 읽습니다).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 바꿀 파일이 셋을 넘지만 한 batch 로 묶어 이 세션이 직접 구현했습니다(impl-plan·impl-worker subagent 를 쓰지 않음). 변경이 서로 얽힌 한 묶음이라 나누면 같은 파일을 두 번 고칩니다.
- A2: 확장자는 TASK-0a 결정대로 `.webp` 입니다. `sharp` 가 설치돼 있어 `render.mts` 가 WebP 로 씁니다.
- A3: 404 본문의 robots 는 `<meta name="robots">` 를 본문 안에 두면 React 19 가 `head` 로 올립니다(React 19.2.8). 헤더 대안은 쓰지 않았습니다.
- A4: 저장 이미지 칸은 높이 360 안에 2:1 로 넣어 너비 720·높이 360 이 됩니다. 캔버스 1080×1350 과 다른 칸 배치는 그대로입니다.
- A5: `OmikujiResultNotFound` 의 안내 문단(`not_found_message`)은 task 가 옮길 Key 목록 밖이라 `uxKeyI3` 그대로 뒀습니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx` | 수정 | `generateMetadata` 가 `OMIKUJI_RESULT_ROBOTS` | read |
| `apps/web/components/omikuji/OmikujiResultNotFound.tsx` | 수정 | robots 메타·Key i4 | read |
| `apps/web/components/omikuji/OmikujiResult.tsx` | 수정 | 지난 날짜 회차 줄·`redraw_past`·2:1 틀·Key i4 | read |
| `apps/web/components/omikuji/OmikujiSaveButton.tsx` | 수정 | `save_image` Key i4·실패 안내를 `save_status` 로 | read |
| `apps/web/components/omikuji/copy.ts` | 수정 | `formatPastRoundLine` | read |
| `apps/web/components/omikuji/share-image.ts` | 수정 | 수묵화 2:1 그리기 | read |
| `apps/web/server/omikuji/result-view.ts` | 수정 | `isPast` 판정 | read |
| `apps/web/scripts/omikuji-ink/render.mts`·`sources/*.svg` | 신규 | 수묵화 만드는 스크립트와 원본 일곱 | read |
| `apps/web/public/omikuji/ink/*.webp` | 신규 | 수묵화 일곱 장 | read |
| `apps/web/package.json` | 수정 | `omikuji:ink` 스크립트 | read |
| 시험 여섯 파일 | 신규·수정 | 6절 | read |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 결과 화면 한 묶음 | 위 전부 | `gate_verify.sh` green, 인수 시험 두 파일 통과 |

## 4. 검증 매핑

| V | batch | 게이트 | 확인 |
|---|---|---|---|
| V1 | 1 | integration | `task1-result-server.test.ts` 5건 통과(sqlite·file) |
| V2 | 1 | widget | `task1-save-image.test.tsx` 통과 |
| V3 | 1 | unit | `omikuji-i4-ink.test.ts`·`components/omikuji/__tests__` 통과 |
| V4 | 1 | static | `ui_lint.py` 위반 0, 옛 Key·`border-dashed` 0줄 |
| V5 | 1 | diff | 인수 경로·다른 task 파일 diff 비어 있음 |
| V6 | - | device | S5 서명 몫. PR 본문에 서명자가 볼 것을 적음 |
| V7 | 1 | static | `GATE_VERIFY_RESULT=green checks=5` |

## 5. 리스크·트레이드오프

- 수묵화는 손으로 쓴 SVG 를 번지게 그린 것이라 붓 맛이 약합니다. 파일 규격은 시험이 보고 그림 자체는 사람이 봅니다.
- 지난 날짜 판정은 서버 렌더 시각 기준이라 열어 둔 화면은 자정을 넘겨도 새로고침 전까지 같습니다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · 인수 시험 5건 통과. V2 충족 · TC-004 통과(첫 회차는 실패 안내가 `save_status` 에 없어 red 였고 코드를 고쳐 green). V3 충족. V4 충족 · `ui_lint.py apps/web` 출력 없음. V5 충족 · diff 비어 있음. V7 충족 · `GATE_VERIFY_RESULT=green checks=5` | skip: worktree 에 graph.json 이 없다. 바뀐 export 는 칸·판정 추가와 Key 이름이라 호출처는 typecheck 와 인수 시험으로 확인 | 실행: 저장 실패 안내를 `save_status` 로 옮기기 전 TC-004 가 같은 단언에서 red 였다 | 테스트: `apps/web/server/omikuji/__tests__/omikuji-i4-ink.test.ts` ← V3 — 케이스 10개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·파일 규격 7·붓 점 결정론 3<br>테스트: `apps/web/server/omikuji/__tests__/result-view-past.test.ts` ← V1 — 케이스 4개 / 자정 경계 2·날짜 비교 1·재열기 1<br>테스트: `apps/web/components/omikuji/__tests__/share-image-render.test.ts` ← V2 — 케이스 2개 / 2:1 비율 1·가운데 놓기 1<br>테스트 이름: 신규 파일 셋이라 기존 제목과 겹침 없음<br>기존 시험 수정: `apps/web/components/omikuji/__tests__/omikuji-result.test.tsx`(Key 를 i4 로 옮기고 지난 날짜·2:1 틀 케이스 더함), `apps/web/components/omikuji/__tests__/omikuji-result-not-found.test.tsx`(Key 옮김), `apps/web/app/__tests__/omikuji-result-route.test.ts`(robots 기대값에 `follow: false`)<br>케이스 판단: 시나리오 대비 케이스 수 같음, 모두 V 문장에 대응<br>주석 문체: 직역·의인화·자리 0건 |

앞 증분 인수 시험 `test/acceptance/omikuji-draw-i3/task1-sound.test.tsx` 의 4건(소리 토글 Key)은 이 task 와 무관하게 epic root(`cc46811f`)에서도 같은 4건이 red 입니다. 소리 토글 Key 는 TASK-3 몫입니다.
