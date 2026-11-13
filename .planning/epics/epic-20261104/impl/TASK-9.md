---
doc-type: impl
epic-key: epic-20261104
task-id: TASK-9
created: 2026-11-13
status: done
base: origin/feat/epic-20261104-TASK-3-r2 (264e77e758145dae1de7b29938a76c90e766ded3)
---

# TASK-9 구현 문서: TASK-3 을 막은 골든 열 개를 다시 뽑는다

## 1. 판정 요약

- 이 task 는 시험 수정 task 다(`test-fix-for: TASK-3`). 구현 코드는 읽지도 바꾸지도 않았다.
- 고친 것은 골든 HTML 열 개뿐이다. 파일마다 바뀐 곳은 결과 화면 유형 그림 주소 두 곳(`<link rel="preload" href>` 와 `<img src>`)이고 그 밖의 글자는 그대로다.
  - 옛 값 `/types/stone-bee.webp?v=1f5307ed7f` → 새 값 `/types/stone-bee.svg?v=bd99a8e23e`
- 지금 판정할 것: 없음. 테스트 계획과 원 task 명세가 같은 새 동작(결과 화면이 유형 그림 SVG 를 쓴다)을 말하므로 계획을 바꿀 일이 없다.
- 미결 사안: 없음.

## 2. 범위

| 파일 | TC |
|---|---|
| `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html` | TC-seo-geo-aeo-010 |
| `test/acceptance/fortune-calendar/__golden__/result-r-x.closed.html` | TC-fortune-calendar-025 |
| `test/acceptance/fortune-calendar/__golden__/{ar,en,id,ja,th,vi,zh-hans,zh-hant}.result.html` | TC-fortune-calendar-050 |
| (파일 변경 없음) `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts` | TC-fortune-calendar-051 — 위 fortune-calendar 골든과 견주므로 골든만 다시 뽑으면 통과한다 |

## 3. 방법

- worktree 를 `origin/feat/epic-20261104-TASK-3-r2`(TASK-3 PR #484 가지 끝, `264e77e7`)에서 잘랐다. task frontmatter `test-fix-base` 와 같다.
- 세 골든 시험은 `toMatchFileSnapshot` 으로 견준다(`test/acceptance/seo-geo-aeo/support/golden.ts` 머리 주석: 「만들 때는 시험 명령에 `-u` 를 붙인다」). 그래서 이 worktree 에서 아래 명령으로 다시 뽑았다.
  - `corepack pnpm exec vitest run -u test/acceptance/seo-geo-aeo/golden-private.test.ts test/acceptance/fortune-calendar/golden-closed-phase.test.tsx test/acceptance/fortune-calendar/golden-non-korean.test.tsx`
  - 결과: `Snapshots 10 updated`, `Test Files 3 passed (3)`.
- 뽑은 뒤 `git diff --word-diff=porcelain -U0` 의 바뀐 낱말 줄이 40개였다(파일 10개 × 주소 2곳 × 지운 쪽·더한 쪽). 그림 주소 밖의 글자는 바뀌지 않았다.

## 4. 커밋 로드맵

- 커밋 하나: 골든 열 개와 이 구현 문서.

## 5. 검증 매핑

| V | 방법 |
|---|---|
| V1 | 6절 「계획 원문 대조」 표 |
| V2 | 6절 게이트 래퍼 결과 줄 |
| V3 | `git diff --stat origin/feat/epic-20261104-TASK-3-r2` 가 2절 골든 열 개와 이 문서뿐 |

## 6. 자가검증 기록

### 계획 원문 대조 (V1)

| 바꾼 줄 | 따른 계획 원문 |
|---|---|
| 골든 열 개의 유형 그림 주소 두 곳(`stone-bee.webp?v=1f5307ed7f` → `stone-bee.svg?v=bd99a8e23e`) | `.planning/epics/epic-20261104/context/TASK-3.md` 2절(ADR-0029 2.10 원문) 「유형 그림. 32 유형마다 SVG 한 장(`typeEmblemPath(typeKey)`)이다. … 결과 화면·궁합 카드·유형 해설·공유 이미지가 같은 파일을 쓴다.」 |
| 같은 줄 | `.planning/epics/epic-20261104/tasks/TASK-3.md` 「연결되는 brief 능력: ADR-0029 2.10(토큰·유형 그림·공유 이미지)」 — 원 task 가 의도해 바꾼 동작이다 |

- 네 TC(TC-seo-geo-aeo-010·TC-fortune-calendar-025·050·051)는 「이 에픽 전 렌더와 같다」를 견주는 앞 에픽 골든 시험이다. 이 에픽이 결과 화면 그림 파일을 바꾸기로 했으므로(위 원문) 그림 주소만 새 값으로 다시 뽑는다. 시험 코드와 단언은 바꾸지 않았다.

### 테스트

| batch | 테스트 | 결과 |
|---|---|---|
| 1 | `test/acceptance/seo-geo-aeo/golden-private.test.ts` (TC-seo-geo-aeo-010) | 통과 |
| 1 | `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx` (TC-fortune-calendar-025) | 통과 |
| 1 | `test/acceptance/fortune-calendar/golden-non-korean.test.tsx` (TC-fortune-calendar-050) | 통과 |
| 1 | `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts` (TC-fortune-calendar-051) | 통과 |

### 게이트 래퍼 (V2)

- 부분: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-3-r2 --only test/acceptance/seo-geo-aeo/golden-private.test.ts --only test/acceptance/fortune-calendar/golden-closed-phase.test.tsx --only test/acceptance/fortune-calendar/golden-non-korean.test.tsx --only integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts`
  - 결과 줄: `GATE_PARTIAL_RESULT=green checks=1 sha=264e77e7 files=4`
- 전체: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-3-r2`
  - 결과 줄: `GATE_VERIFY_RESULT=green checks=5 sha=264e77e7 tree=17e19fb073edd226ca52ff62995d5f08289ef4da tests=unset`
  - 게이트는 인수 시험 경로를 빼고 돈다. 네 시험의 통과는 위 부분 실행이 보인다.
