---
doc-type: impl
epic-key: epic-20261104
task-id: TASK-10
created: 2026-11-13
status: done
base: origin/feat/epic-20261104-TASK-1 (f1855dba)
---

# TASK-10 구현 문서 — base 따라잡기 뒤 TASK-1 가지 렌더로 앞 에픽 골든 셋을 다시 뽑는다

## 판정 요약

- 지금 판정할 것: 없음. 세 골든 모두 TASK-1 이 의도해 바꾼 결제 고지 모양(접힘 안 띠 칸 제거, 고지 띠 왼쪽 줄 제거, 동의 칸 상자 제거)의 옛 기대값이었다. 계획 원문이 새 모양을 말하므로 골든만 다시 뽑았다.
- 미결 사안: 없음.
- 다시 뽑은 비공개 골든 둘(`private-{result,match}.ko.html`)은 a25a1c4e 병합이 엔지니어 가지에서 뽑았던 판과 바이트까지 같다(`git diff a25a1c4e -- test/acceptance/seo-geo-aeo/__golden__` 빈 출력). 사지 않음 골든도 본문은 같고 머리 주석만 다르다. 이번에는 QA 소유 task 가 이 가지 위에서 뽑았다는 점만 다르다.

## 1. 가정·전제

- worktree 는 task frontmatter `test-fix-base` 대로 `origin/feat/epic-20261104-TASK-1`(f1855dba, 파스텔 토큰 epic root 5cde7402 병합 포함)에서 잘랐고 PR base 도 그 가지다.
- QA 규칙대로 구현 코드는 읽지 않았다. 골든은 렌더 결과를 그대로 뽑았고 새 모양의 근거는 테스트 계획 원문(brief·context)에서 찾았다.

## 2. 영향 파일

| 파일 | 바꾼 것 |
|---|---|
| `test/acceptance/result-expectation-gap/__golden__/paid-slot.unpurchased.ko.html` | 렌더와 다른 클래스 다섯 곳을 렌더대로 고치고 머리 주석의 뽑은 커밋 sha·렌더한 작업트리 줄을 고침 |
| `test/acceptance/seo-geo-aeo/__golden__/private-{result,match}.ko.html` | `golden-private.test.ts` 의 `toMatchFileSnapshot` 을 `-u` 로 다시 씀(클래스만 바뀜) |

시험 코드(`paid-slot-golden.test.ts`·`golden-private.test.ts`)는 바꾸지 않았다.

## 3. Commit 로드맵

1. 골든 셋을 다시 뽑고 이 구현 문서를 더한다(커밋 하나).

## 4. 검증 매핑

| V | 방법 |
|---|---|
| V1 | 6절 「계획 원문 대조」 표 |
| V2 | 게이트 래퍼 `--only` 로 두 시험 통과, 마지막에 전체 게이트 |
| V3 | `git diff --stat origin/feat/epic-20261104-TASK-1` 가 2절 파일과 이 문서뿐 |

## 5. 리스크·트레이드오프

- 골든을 TASK-1 가지 렌더로 뽑았으므로 그 가지나 epic root 가 이 자리 마크업을 또 바꾸면 다시 뽑아야 한다.
- 사지 않음 골든의 결제 전 안내 문장은 아직 합니다체다. `paid-slot-golden.test.ts` 가 시스템 시각을 고정하지 않아 해요체 판 시작 시각 전의 렌더를 뽑은 것이다(TASK-8 구현 문서 5절과 같은 위험). 판 시작 시각이 지나거나 앞당겨지면 이 골든은 red 가 된다.

## 6. 자가검증 기록

### 계획 원문 대조 (V1)

| 바꾼 줄 | 따른 계획 원문 |
|---|---|
| `paid-slot.unpurchased` 와 `private-{result,match}` 골든의 접힘 안 `delivery_method` 문단 `text-[12px] … text-[var(--color-muted)]` → `text-base font-normal … text-[var(--color-text)]` | brief 326줄 「소제목 셋 … 각 문장을 본문 크기 16px 400 text 로 둔다」, 622줄, 800줄(U-11 「결제 화면 전달 방법 안내가 12px … 개선 대상」) |
| 같은 골든의 접힘 안 `withdrawal_notice`·`anyone_opens_notice` 띠 칸 클래스(`rounded-r-xl border-l-4 … px-4 py-3.5 … font-bold … break-keep`) → `text-base font-normal leading-relaxed text-[var(--color-text)]` | brief 326줄 「지금의 굵은 띠 칸 둘은 걷어 이 화면의 띠 칸 모양은 접힘 밖 제한 사실 문장 하나에만 남긴다」, 622줄 |
| 같은 골든의 `restriction_sentence` 띠 `rounded-r-xl border-l-4 border-[var(--color-gold)]` → `rounded-xl` | brief 623줄 「띠 칸 왼쪽 4px 장밋빛 줄(DESIGN.md U-13)을 두지 않는다」, 877줄 U-13, context/TASK-1.md 31줄(면·반경·굵은 본문 크기 글은 그대로) |
| 같은 골든의 `consent_label` 상자 클래스(`rounded-xl border … bg-[var(--color-ink-soft)] px-4 py-3`) → `min-h-11 … py-2` | brief 624줄 「동의 칸은 테두리·바탕 없는 체크 칸 + 문구다」 |
| `paid-slot.unpurchased` 머리 주석 sha·작업트리 줄 | `paid-slot-golden.test.ts` 「골든 모양」 env 시험이 요구하는 머리 주석 형식(뽑은 커밋 sha 40자리) |

세 골든 모두 낱말 단위 diff(`git diff --word-diff=porcelain`)에서 바뀐 토큰은 위 클래스 토큰과 머리 주석뿐이다. 글자(문장) 차이는 0 이다. 계획 자체를 바꿔야 맞출 수 있는 줄은 없었다.

### 실행 기록 (V2)

| batch | 결과 | 테스트 |
|---|---|---|
| 1 | 고치기 전: `corepack pnpm exec vitest run test/acceptance/result-expectation-gap/paid-slot-golden.test.ts test/acceptance/seo-geo-aeo/golden-private.test.ts` → 2 failed(TC-result-expectation-gap-008 「골든과 다른 경우: unpurchased ko」, TC-seo-geo-aeo-010 스냅숏 불일치), env 1건 통과<br>골든 다시 뽑기: `golden-private` 는 `corepack pnpm exec vitest run test/acceptance/seo-geo-aeo/golden-private.test.ts -u`(Snapshots 2 updated). `paid-slot` 사지 않음은 커밋하지 않는 임시 탐침 시험이 `paid-slot-golden.test.ts` 와 같은 모듈 대체·렌더·`normalizeSlotHtml` 로 조각을 저장소 밖(`/tmp/task10-probe/`)에 쓰게 하고 그 조각과 다른 클래스 다섯 곳을 골든에 옮겼다. 탐침 파일은 `git add` 뒤 `git rm -f` 로 지웠다<br>고친 뒤: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-1 --only test/acceptance/result-expectation-gap/paid-slot-golden.test.ts --only test/acceptance/seo-geo-aeo/golden-private.test.ts` → `GATE_PARTIAL_RESULT=green checks=1 sha=f1855dba files=2` | 테스트: `test/acceptance/result-expectation-gap/paid-slot-golden.test.ts`(TC-result-expectation-gap-008, env 1건), `test/acceptance/seo-geo-aeo/golden-private.test.ts`(TC-seo-geo-aeo-010) ← V2. 새로 쓴 시험 0, 골든만 다시 뽑은 시험 2 |

마지막 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-1` → `GATE_VERIFY_RESULT=green checks=5 sha=f1855dba`(설치·인수 제외 단위 시험·타입 검사·린트·빌드). 인수 시험은 게이트 밖이라 위 `--only` 실행이 V2 의 근거다.

### 범위 (V3)

- 바꾼 파일은 2절 표의 골든 셋과 이 문서다. 구현 코드·테스트 계획 문서·목록 밖 TC 기대값은 건드리지 않았다.
