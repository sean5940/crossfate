<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-28
last-reviewed: 2026-11-28
status: draft
epic-key: result-expectation-gap
task-id: TASK-31
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-31.md
  - .planning/epics/result-expectation-gap/context/TASK-31.md
related:
  - .planning/epics/result-expectation-gap/impl/TASK-22.md
supersedes: null
superseded-by: null
---

# Impl: TASK-31 유료 안내 자리 골든 셋의 기준 커밋을 지금 merge-base 와 대조한다

## 판정 요약

- 결과: 멈춤. 골든 세 파일을 바꾸지 않았다. 이 PR 은 이 문서 하나만 담는다.
- 멈춘 까닭: 기준 커밋에서 다시 뽑은 사지 않음 조각 본문이 커밋된 골든 본문과 다르다. task 3절 「다시 뽑은 본문이 커밋된 골든 본문과 다르면 골든을 바꾸지 않는다」 에 걸린다.
- 지금 판정할 것: 사지 않음 골든을 기준 커밋의 안내 카드 렌더로 바꿀지 정해야 한다. 바꾸면 지금 시험의 `env:` 케이스(사지 않음 본문에 `<form` 이 있다)가 red 가 된다. 그 단언은 이 task 의 non-goal(시험 단언 고치지 않음)이라 S3 가 계획과 시험을 함께 정해야 한다.

## 1. 가정·전제

- A1: 「다시 뽑기」 는 지금 `paid-slot-golden.test.ts` 가 견주는 범위를 따랐다. `01.paid_slot` 의 `innerHTML` 에 기준 커밋의 `normalizeSlotHtml` 을 적용했다(테스트 계획 TC-008 「조각은 그 렌더의 `01.paid_slot` 자식 HTML」).
- A2: 렌더 문맥은 지금 시험과 같다. 로캘 `ko`·창작자 문맥·결과 id `R_MAIN ?? GOLDEN_RESULT_ID`(= `r-reg-t01`)·세 구매 상태다.

## 2. 영향 파일

| 파일 | 변경 | 내용 |
|---|---|---|
| `.planning/epics/result-expectation-gap/impl/TASK-31.md` | 새로 | 이 문서 |

골든 세 파일은 멈춤 조건 때문에 바꾸지 않았다.

## 3. Commit 로드맵

| batch | 내용 | 파일 |
|---|---|---|
| 1 | 대조 기록 | 이 문서 |

## 4. 검증 매핑

| V | 결과 |
|---|---|
| V1 | merge-base `99e420bb2fda942d60730c855a8b73548e1e376f`. 골든 머리 sha 는 사지 않음 `f1855dba363e7a9102f04e9bf3a2452fedcb1f1d`, 열기 전·연 구매 `46a3e55ffa6d9cf6e6c52a985138b98c675f1205`. 세 파일 모두 다르다 |
| V2 | epic root `6482d2b1` 에서 `corepack pnpm test test/acceptance/result-expectation-gap/paid-slot-golden.test.ts` 2건 통과(TC-008 실행 1·skip 0). 골든을 다시 뽑지 않아 이 값이 끝 값이다 |
| V3 | 다시 뽑았지만 본문이 달라 골든을 바꾸지 않았다. 두 회차 대조와 다른 줄은 6절 |
| V4 | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 는 이 문서 한 줄 |
| V5 | 시험·골든·구현 파일을 바꾸지 않아 head 와 base 의 인수 시험 트리가 같다. 전체 인수 시험은 따로 돌리지 않았다 |

## 5. 리스크·트레이드오프

- 사지 않음 골든은 지금 어떤 시험도 본문을 견주지 않는다. 지금 시험은 사지 않음 상태를 「CR 대기」 갈래로 돌려 안내 카드 모양과 결제 화면 주소만 본다. 그래서 TC-008 이 green 이어도 사지 않음 골든은 판정에 쓰이지 않는다.
- 테스트 계획 TC-008(2026-11-25 판)은 사지 않음 조각을 골든과 글자 그대로 견주라고 한다. 지금 시험은 그 글과 다르다. 이 차이도 S3·QA 가 함께 볼 일이다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 다름. V2 충족 · TC-008 통과. V3 멈춤 조건 성립. V4 충족 · 이 문서뿐 | skip: 문서만 | 안 돌림 — 코드·시험 변경 없음 | - 테스트: 새로 쓴 시험 없음. 일회성 추출 시험은 커밋하지 않고 지웠다 |

### 착수 확인

- `git fetch origin main epic/result-expectation-gap` 뒤 `git merge-base origin/main origin/epic/result-expectation-gap` 출력은 `99e420bb2fda942d60730c855a8b73548e1e376f` 다. 그 커밋은 2026-11-21 `Merge pull request #786 from sean5940/epic/epic-20261116-i2` 다.
- epic root `6482d2b1` 에서 TC-008 은 착수 때 green 이었다(`Tests 2 passed`).

### 다시 뽑은 절차(일회성, 커밋 안 함)

- 기준 커밋 `99e420bb` 를 `--detach` worktree 로 받아 설치했다.
- 그 트리의 `paid-slot-golden.test.ts` 와 같은 모듈 대체 머리로 추출 시험을 썼다. 세 상태를 렌더해 `01.paid_slot` 의 `innerHTML` 에 `normalizeSlotHtml` 을 적용한 결과를 저장소 밖에 썼다.
- 같은 명령을 두 번 따로 돌렸다. 추출 로그는 두 회차 모두 같다.
  - `EXTRACT unpurchased slots=1 guide_card=1 entry=0`
  - `EXTRACT locked slots=1 guide_card=0 entry=0`
  - `EXTRACT opened slots=1 guide_card=0 entry=0`
- 추출 시험은 `git add` 뒤 `git rm -f` 로 지웠고 비교 worktree 도 지웠다.

### 두 회차 대조

- 사지 않음 조각은 두 회차 본문이 글자 그대로 같다(파일을 나란히 읽어 견줌). `git diff --no-index` 는 허용 목록 밖이라 거부됐다.
- 열기 전 조각은 1회차 본문이 커밋된 골든 본문(머리 주석 뒤 11행)과 같다. 눈으로 견줬고 기계 대조는 못 했다.
- 연 구매 조각은 기계로도 눈으로도 견주지 않았다. 사지 않음에서 멈춤 조건이 이미 성립했다.

### 커밋된 골든과 다른 줄(사지 않음)

- 커밋된 골든 본문은 옛 결제 구획이다. `<section id="paywall" …>` 로 시작하고 결제 폼(`<form novalidate="">`)·동의 칸·`결제하기` 제출 버튼·하단 고정 구매 바를 담는다.
- 기준 커밋 렌더는 안내 카드다. 본문 전체가 아래 한 줄이다.

```html
<div id="result-guide-card"><section data-ux-key="ux.epic_20261104.03.guide_card" class="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5"><h2 class="break-keep font-display text-xl text-[var(--color-gold-soft)]">인생 흐름 상세 리포트</h2><p class="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">10년 단위 구간마다 어떤 일이 생기고 무엇을 해야 하는지</p><ul class="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-[var(--color-text)]"><li>여덟 구간을 하나씩 푼 해설</li><li>구간마다 관계, 일, 재물이 어떻게 달라지는지</li><li>운이 크게 바뀌는 나이</li><li>지금 구간에서 해야 할 것과 피할 것</li></ul><p data-ux-key="ux.epic_20261104.03.guide_price" class="mt-4 text-base font-bold text-[var(--color-text)]">1,000원 (부가세 포함)</p><a href="/result/__RESULT_ID__/checkout" data-ux-key="ux.epic_20261104.03.guide_button" class="mt-4 flex min-h-11 w-full items-center justify-center rounded-full border border-[var(--color-gold)] px-5 text-sm font-semibold text-[var(--color-gold-soft)] break-keep">미리보기 보고 열기</a></section></div>
```

- 까닭: 자리 안이 main 에서 바뀌었다. epic-20261104(ADR-0029)가 결제 구획을 걷고 안내 카드를 넣었다. 그 판이 기준 커밋에 들어 있다. 테스트 계획 TC-008 전제도 기준 커밋의 사지 않음 자리 안을 `GUIDE_CARD` 로 적었다.

### 시각으로 갈리는 글

- 세 조각 안에 뽑은 날짜·시각에 기대는 글은 보이지 않았다. 열기 전 조각의 `결제 시각 2026-11-02 10:00` 은 픽스처가 고정한 값이다. 커밋된 골든에도 같은 값이 있다.

## N. Notes

- 작은 변경 예외: 문서 하나라 impl-plan·impl-worker subagent 없이 워커 세션이 직접 썼다.
- 사람이 정할 것: 사지 않음 골든을 안내 카드 렌더로 바꿀지와 그때 `env:` 케이스의 `<form` 단언·「CR 대기」 갈래를 어떻게 할지. 둘 다 이 task 의 non-goal 이다.
