---
doc-type: impl
epic-key: epic-20261104
task-id: TASK-25
created: 2026-11-14
status: done
---

# TASK-25 구현 문서: 결과 화면 「공유」 단추 글자색에 맞춰 앞 에픽 골든 10개를 다시 뽑는다

## 판정 요약

- 네 시험이 red 인 까닭은 하나였다. 결과 공유 상자의 보조 버튼 「공유」 클래스가 TASK-1 가지에서 `text-[var(--color-gold)]` → `text-[var(--color-gold-soft)]` 로 바뀌었는데 골든 10개가 옛 값을 담고 있었다.
- 이 변화는 테스트 계획과 화면 명세가 요구한 것이다. 에픽 `brief.md:213` 이 「결과 공유 상자의 보조 버튼 「공유」 글자는 gold-soft 다(보조 버튼 면 위 6.08:1). gold 글자를 그 면에 얹으면 4.24:1 로 본문 4.5:1 에 못 미쳐 NFR-epic-20261104-01 을 어긴다」 라고 적었고 S5 기기 서명 TC-epic-20261104-047(`context/TASK-6.md:143-147`, 결과 화면을 포함한 아홉 화면 대비 미달 0개)이 이것을 fail 로 짚어 TASK-1 을 다시 열었다.
- 시험 코드(`*.test.ts(x)`)는 고치지 않았다. 단언·기대값은 그대로이고 각 시험의 골든 파일만 `-u` 로 다시 뽑았다. 다시 뽑은 골든은 TASK-1 엔지니어 커밋(`f6afef6e`)이 뽑았다가 검토 지적으로 되돌린 판과 글자까지 같다(`git diff --stat f6afef6e -- test/acceptance integration_test/acceptance` 빈 출력).
- 계획 문서를 바꿔야 맞출 일이 아니어서 `needs_human` 이 아니다.

## 1. 바꾼 파일

| 파일 | 바꾼 것 | 따르는 시험 |
|---|---|---|
| `test/acceptance/fortune-calendar/__golden__/result-r-x.closed.html` | 「공유」 단추 클래스 `text-[var(--color-gold)]` → `text-[var(--color-gold-soft)]` 한 곳 | `golden-closed-phase.test.tsx`(TC-fortune-calendar-025) |
| `test/acceptance/fortune-calendar/__golden__/{ar,en,id,ja,th,vi,zh-hans,zh-hant}.result.html` | 같은 변경, 파일마다 한 곳 | `golden-non-korean.test.tsx`(TC-fortune-calendar-050), `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts`(TC-fortune-calendar-051, 같은 골든과 견줌) |
| `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html` | 같은 변경 한 곳 | `golden-private.test.ts`(TC-seo-geo-aeo-010) |

- 골든 파일은 task 2절 목록에 이름으로 적히지 않았지만 그 시험의 기대값 파일이고 V2 가 「골든은 이 worktree 에서 다시 뽑는다」 라고 정했다. 변경 파일은 2절 시험들의 골든과 이 문서뿐이다.

## 6. 자가검증 기록

| 항목 | 테스트 | 명령 | 결과 |
|---|---|---|---|
| V1 계획 원문 대조 | `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx` | 계획 원문 `.planning/epics/fortune-calendar/context/TASK-0b.md:288` 「TC-fortune-calendar-025 단계를 닫은 궁합·결과 페이지는 기준 시각과 상관없이 이 에픽 전 렌더와 같다」(oracle: golden) + 바뀐 값의 근거 `brief.md:213`(「공유」 글자는 gold-soft) | 시험 단언은 그대로다. 골든 `result-r-x.closed.html` 의 「공유」 클래스만 바뀌었다 |
| V1 계획 원문 대조 | `test/acceptance/fortune-calendar/golden-non-korean.test.tsx` | 계획 원문 `.planning/epics/fortune-calendar/context/TASK-0b.md:465` 「TC-fortune-calendar-050 한국어가 아닌 궁합·결과 페이지는 단계를 열어도 이 에픽 전 렌더와 같다」 + `brief.md:213` | 골든 8개(로캘마다)의 「공유」 클래스만 바뀌었다 |
| V1 계획 원문 대조 | `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts` | 계획 원문 `.planning/epics/fortune-calendar/context/TASK-0b.md:472-475` 「TC-fortune-calendar-051 … TC-fortune-calendar-050 의 골든」 | 시험 파일은 바꾸지 않았다. 위 골든 8개를 다시 뽑아 (다)·(라) 16건 어긋남이 사라졌다 |
| V1 계획 원문 대조 | `test/acceptance/seo-geo-aeo/golden-private.test.ts` | 계획 원문 `.planning/epics/seo-geo-aeo/tasks/TASK-6.md:49` 「TC-seo-geo-aeo-010 … 한국어 비공개 페이지 HTML 이 이 에픽 전과 같다」 + `brief.md:213` | 골든 `private-result.ko.html` 의 「공유」 클래스만 바뀌었다 |
| 변경 전 red | 네 파일 | `corepack pnpm exec vitest run <네 파일> --reporter=dot` | 4 실패. 025·050·010 은 스냅숏 불일치, 051 은 「(다)·(라) 골든과 다르다」 16건 |
| 골든 다시 뽑기 | 골든 시험 세 파일 | `corepack pnpm exec vitest run test/acceptance/fortune-calendar/golden-closed-phase.test.tsx test/acceptance/fortune-calendar/golden-non-korean.test.tsx test/acceptance/seo-geo-aeo/golden-private.test.ts -u --reporter=dot` | `Snapshots 10 updated`, 3 통과 |
| 바뀐 내용 확인 | 골든 10개 | `git diff -U0` 에서 `color-gold-soft)]">공유` 줄 수 | 10(파일마다 한 곳). 그 밖의 글자 변화 없음 |
| V2 고친 시험 통과 | 네 파일 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-1-r3 --only test/acceptance/fortune-calendar/golden-closed-phase.test.tsx --only test/acceptance/fortune-calendar/golden-non-korean.test.tsx --only integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts --only test/acceptance/seo-geo-aeo/golden-private.test.ts` | `GATE_PARTIAL_RESULT=green checks=1 sha=3fa59260 files=4` |
| V2 전체 게이트 | - | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-1-r3` | `GATE_VERIFY_RESULT=green checks=5 sha=3fa59260` |
| V3 변경 범위 | - | `git diff --name-only origin/feat/epic-20261104-TASK-1-r3` | 골든 10개와 이 문서뿐 |
