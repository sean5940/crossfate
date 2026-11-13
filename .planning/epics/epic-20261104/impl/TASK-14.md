---
doc-type: impl
epic-key: epic-20261104
task-id: TASK-14
created: 2026-11-13
status: done
---

# TASK-14 구현 문서: TASK-1 가지 위에서 비공개 결과 골든을 다시 뽑는다

## 판정 요약

- 이 task 는 시험 수정 task 다(`test-fix-for: TASK-1`, `test-fix-base: feat/epic-20261104-TASK-1`). worktree 는 `origin/feat/epic-20261104-TASK-1`(aaa646d1)에서 잘랐고 PR base 도 그 가지다.
- 고친 파일은 골든 하나 `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html` 뿐이다. 시험 코드(`golden-private.test.ts`)는 그대로 두었다.
- 지금 판정할 것: 없음. 미결 사안: 없음.

## 1. 원인

- TASK-1 가지가 epic root 따라잡기 병합(dbd51f36)에서 이 골든의 충돌을 epic root 판으로 받았다.
- epic root 판 골든은 TASK-1 이 바꾸기 전의 결제 안내 클래스(제한 문장 왼쪽 줄 `border-l-4 …` 세 곳·접힘 안 띠 칸·동의 칸 상자)를 담고 있어 이 가지 렌더와 어긋났다.
- 이 차이는 TASK-1 이 의도해 바꾼 동작이다. TASK-1 V5 원문이 `notice-style.ts` 의 `border-l-4` 를 0줄로 요구한다.

## 6. 자가검증 기록

| 항목 | 기록 |
|---|---|
| V1 따른 계획 원문 | (1) TASK-1 V5: "`rg -n \"border-l-4\|border-l-\\[4px\\]\" apps/web/components/open-step/notice-style.ts` 가 0줄이다" <!-- style-exempt: 원문 인용 --> (2) `context/TASK-6.md` TC-epic-20261104-034: "고친 단언은 문장·순서·Key 기대값만 바뀌었고 TC-ID 앞머리와 단언이 보는 AC 는 그대로이며" <!-- style-exempt: 원문 인용 --> (3) TC-seo-geo-aeo-010 시험 머리 주석: "골든은 … `ko` 렌더한 HTML 이다. 만들 때는 명령에 `-u` 를 붙인다" <!-- style-exempt: 원문 인용 --> |
| 바꾼 줄 | 골든 HTML 한 줄(파일 전체가 한 줄). 새 판에서 `border-l-4` 는 0곳(옛 판 3곳). TC-ID·단언·시험 파일은 바꾸지 않았다 |
| V2 재추출 명령 | `corepack pnpm exec vitest run test/acceptance/seo-geo-aeo/golden-private.test.ts -u` → `Snapshots 1 updated`, `Tests 1 passed (1)` |
| V2 확인 명령 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-1 --only test/acceptance/seo-geo-aeo/golden-private.test.ts` → `GATE_PARTIAL_RESULT=green checks=1` |
| 전체 게이트 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-1` → `GATE_VERIFY_RESULT=green checks=5`(설치·test·typecheck·lint·build) |
| V3 | 바뀐 경로는 골든 하나와 이 문서뿐이다(`git status --short` 로 확인) |
| 테스트 | 새로 쓴 시험 없음. 골든 기대값만 다시 뽑았다 |
