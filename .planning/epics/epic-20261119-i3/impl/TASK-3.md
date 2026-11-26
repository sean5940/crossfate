---
doc-type: impl
epic-key: epic-20261119-i3
task-id: TASK-3
created: 2026-11-27
status: done
input-docs:
  - .planning/epics/epic-20261119-i3/brief.md
  - .planning/epics/epic-20261119-i3/tasks/TASK-3.md
---

# Impl: TASK-3 TASK-2 을 막은 QA 소유 시험 고치기

## 판정 요약

- 만드는 것: 앞 증분 인수 시험 둘이 이번 증분의 본편 안내 문단 Key(`ux.epic_20261119_i3.02.main_path_guide`)를 알게 고친다.
- 지금 판정할 것: 없음. 두 시험 모두 계획 원문이 말한 관측(흉 Key 집합, 본편 안내 문단 글)을 그대로 두고 Key 를 읽는 방법만 바꿨다.
- 작은 변경 예외: 바꾼 파일이 시험 둘뿐이고 batch 가 하나라 impl-plan·impl-worker subagent 없이 이 세션이 직접 고쳤다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- worktree 는 `origin/feat/epic-20261119-i3-TASK-2`(647fe48b)에서 잘랐다. task frontmatter `test-fix-base` 를 따른다.
- 구현 코드는 읽지 않았다. 새 Key 의 자리는 brief 「UX 요지」(레지스트리 287줄, UXDR-0045 결정 3·4)에서 읽었다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `test/acceptance/epic-20261119/tc-017-hyung-result.test.tsx` | 수정 | 흉 Key 집합을 대운 Key 집합에서 본편 길 묶음 Key 둘(`E_MAIN`·본편 안내 문단 Key)을 뺀 것과 견준다 |
| `test/acceptance/epic-20261119-i2/tc-009-hyung-result.test.tsx` | 수정 | 본편 안내 문단을 새 Key 로 먼저 찾고 Key 가 없을 때만 옛 방법(Key 없는 `p`)으로 물러선다 |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 두 흉 결과 시험이 본편 안내 문단 Key 를 안다 | 2절 두 파일 | `gate_verify.sh --only` 두 시험 green, 마지막 전체 게이트 green |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 |
|---|---|---|---|
| V1 | 1 | static | 6절에 바꾼 줄마다 따른 계획 원문 줄을 적는다 |
| V2 | 1 | integration | 이 worktree 에서 `--only` 로 두 시험 green |
| V3 | 1 | static | `git diff --stat origin/feat/epic-20261119-i3-TASK-2` 가 2절 두 파일과 이 문서뿐이다 |

## 5. 리스크·트레이드오프

- TC-i2-009 의 물러서는 길(Key 없는 `p`)은 남겼다. 이 Key 가 없는 앞 판에서 시험을 돌려도 옛 동작대로 찾게 하려는 것이다.

## 6. 자가검증 기록

### 바꾼 줄과 따른 계획 원문

| 시험 줄 | 따른 계획 원문 |
|---|---|
| tc-017: `E_MAIN_GUIDE`·`MAIN_PATH_GROUP` 상수를 더하고 Key 집합 단언을 `reference.keys.filter((key) => !MAIN_PATH_GROUP.includes(key))` 로 바꿈 | 앞 계획 `epic-20261119/context/TASK-0a.md` 237줄 TC-017 (5) 「흉 결과 화면의 화면 요소 Key 집합이 `daeun` 결과와 같다」. 이번 brief 287줄 레지스트리 「대운·중운·소운·보통 결과에만 1개이고 소흉·중흉·대흉 결과에는 0개다」, 377줄 UXDR-0045 결정 (3) 「흉 결과에는 셋 모두 없다」. 원 task `TASK-2.md` 30줄 「흉 결과에는 본편 안내 문단도 없고」 |
| tc-009: `E_MAIN_GUIDE` 상수와 `guideTexts(root)` 를 더하고 `guideTexts` 칸이 그것을 부름 | 앞 계획 `epic-20261119-i2/context/TASK-0p.md` 90줄 TC-i2-009 (4) 「본편 안내 문단이 없다(`daeun` 결과 화면에 있는 본편 안내 문단의 글이 흉 화면에 없다)」, 「`daeun` 결과 화면에서는 … 본편 안내 문단이 있다」. 이번 brief 378줄 UXDR-0045 결정 (4) 「Key 가 없던 본편 안내 문단(`main_path_guide`) 하나만 올린다」, 원 task `TASK-2.md` 38줄 「본편 안내 문단 `data-ux-key={UX_KEY_MAIN_PATH_GUIDE}`」 |

계획 자체를 바꾼 곳은 없다. 두 관측의 뜻은 그대로이고 Key 를 읽는 방법만 바꿨다.

### batch 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · 위 표<br>V2 충족 · `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261119-i3-TASK-2 --only test/acceptance/epic-20261119/tc-017-hyung-result.test.tsx --only test/acceptance/epic-20261119-i2/tc-009-hyung-result.test.tsx` → `GATE_PARTIAL_RESULT=green checks=1 sha=647fe48b files=2`<br>V3 충족 · 커밋 뒤 `git diff --stat` 로 확인 | skip: 시험 파일만 바꿨다 | Edit 로 두 호출부를 옛 판으로 잠깐 되돌려 같은 명령을 돌림 → `GATE_PARTIAL_RESULT=red`. tc-017 은 흉 셋에서 「expected [ …(16) ] to deeply equal [ …(17) ]」, tc-009 는 흉 셋에서 「흉 화면에 남은 대운 본편 안내 문단 글: expected [ '교차운세', '오늘 첫 번째 뽑기', …(1) ]」. 고친 판으로 되돌린 뒤 green | 테스트: `test/acceptance/epic-20261119/tc-017-hyung-result.test.tsx`, `test/acceptance/epic-20261119-i2/tc-009-hyung-result.test.tsx` |

- 골든: 두 시험은 골든 파일을 쓰지 않아 다시 뽑을 것이 없다.
