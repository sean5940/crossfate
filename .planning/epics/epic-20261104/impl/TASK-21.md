<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-14
last-reviewed: 2026-11-14
status: draft
epic-key: epic-20261104
task-id: TASK-21
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/tasks/TASK-21.md
  - .planning/epics/epic-20261104/context/TASK-21.md
  - .planning/epics/epic-20261104/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-21 결제 미리보기 카드 투명도 가드 TC-049 와 앞 에픽 시험 묶음 자식 실행 TC-034 를 인수 테스트로 쓰고 골든 prior-acceptance-inventory.json 을 뽑는다

## 판정 요약

- 만드는 것: 인수 시험 파일 둘(TC-049·TC-034), 시험 자식 실행 도움 모듈 하나, 골든 JSON 하나와 그 추출 파일 하나다. 쓰기 범위는 두 acceptance 폴더와 이 문서뿐이다.
- TC-049 는 epic root 에서 assertion 으로 실패한다(red-first). 두 렌더를 한 시험에서 판정한다. 지금 epic root 에서는 luck-deep 이 `text-[var(--color-gold)]/80`·`text-[var(--color-text)]/85`(세 줄씩)를 위반으로 싣는다. match-deep 의 `text-[var(--color-gold)]/70` 은 PR #520 이 이미 뺐다. 견본 판정 단언은 같은 시험 첫머리에서 통과한다.
- TC-034 는 `baseline: green` 이고 epic root 에서 통과한다. 자식 리포트는 747건·실패 0 이고 골든 대비 빠진 TC ID·skip 증가가 없다.
- 지금 판정할 것: 골든 `paths` 의 「smoke 문자열을 단언하는 시험」 과 「ADR-0019 골든 시험」 을 워커가 고른 것. ADR-0019 원문을 못 읽어 result-expectation-gap 구현 문서가 ADR-0019 몫이라 적은 단위 시험 둘(`selection-golden.test.ts`·`korean-style.test.ts`)을 넣었다. smoke 는 `scripts/smoke-lib.test.mjs` 와 seo-geo-aeo 의 `english-smoke-targets.test.ts` 를 넣었다.
- `legal_list` 는 open-to-unlock 테스트 계획과 대조하지 못했다(워커가 Product 를 못 읽음). open-to-unlock 인수 시험 가운데 `OPEN_STEP_` 상수나 「법정」 을 글에 담은 파일의 통과 TC ID 로 채웠다(골든 `note` 칸에 적음).

| 미결 사안 | 누가 | 어떻게 풀리나 |
|---|---|---|
| 골든 `paths` 의 smoke·ADR-0019 시험 고르기가 테스트 계획 의도와 같은가 | 테스트 계획 소유자 | 다르면 골든을 다시 뽑는다(추출 파일의 `PRIOR_PATHS` 만 고침) |
| `legal_list` 가 open-to-unlock 테스트 계획의 법정 문장 목록 TC 와 같은가 | 테스트 계획 소유자 | 계획과 대조해 줄을 더하거나 뺀다. TC-034 는 이 칸을 읽지 않는다 |

## 1. 가정·전제

- 새 화면·뷰가 없는 시험 task 라 컨테이너 대안과 근본 원인 표는 해당 없음이다.
- 출처 커밋은 `context/TASK-0b.md` 3절 규칙대로 `git log --first-parent origin/epic/epic-20261104 --not origin/main` 의 맨 아래 커밋(`d8dd8c90`)의 부모 `7eb590993818c204759a955237370c9e41740fcd` 다. `git merge-base --is-ancestor 7eb59099… origin/main` 종료 코드 0.
- 자식 실행은 테스트 계획 1절대로 `corepack pnpm test <경로…> --reporter=json --outputFile.json=<임시 파일>` 이다. 부모 vitest 가 남긴 `VITEST*` 환경 변수도 함께 지운다(자식 vitest 가 작업자로 오인하지 않게 한 가정).
- TC-017 이 쓰는 자식 실행 도움이 epic root 에 없어서(지금 TC-017 은 법 고지 글을 렌더로 본다) `support/child-run.ts` 를 새로 뒀다.

## 2. 영향 파일

`I/` = `integration_test/acceptance/epic-20261104/` · `G/` = `test/acceptance/epic-20261104/__golden__/` 다. 모두 신규다.

| 파일 | 내용 |
|---|---|
| `I/task22-preview-opacity.test.ts` | TC-049(node). 판정 함수 `classViolation`·`styleViolations` 와 견본 단언을 파일 안에 둔다 |
| `I/prior-acceptance.test.ts` | TC-034(node). 골든을 읽어 자식 실행으로 견준다. 시간 제한 10분 + 1분 |
| `I/support/child-run.ts` | 시험 자식 실행과 거짓 통과 막는 리포트 단언 |
| `G/prior-acceptance-inventory.json` | 골든(`source_commit`·`extracted_by`·`paths`·`files`·`legal_list`·`numFailedTests`) |
| `G/prior-acceptance.extract.ts` | 골든 추출 파일. 기존 `G/vitest.extract.config.ts` 로 돈다 |

## 3. Commit 로드맵

| batch | 범위 | 파일 | 확인 |
|---|---|---|---|
| 1 | TC-049 시험 | `I/task22-preview-opacity.test.ts` | epic root 에서 두 시험 모두 assertion 실패, 위반 경로·토큰이 메시지에 실림 |
| 2 | 골든과 TC-034 | `G/prior-acceptance.extract.ts` `G/prior-acceptance-inventory.json` `I/support/child-run.ts` `I/prior-acceptance.test.ts` | 출처 커밋 일회 worktree 에서 추출 성공(747건·실패 0), epic root 에서 TC-034 통과 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 |
|---|---|---|---|
| V1 | 1 | integration | `corepack pnpm test integration_test/acceptance/epic-20261104/task22-preview-opacity` 에서 TC-049 두 시험이 AssertionError 로 실패하고 견본 단언은 통과 |
| V2 | 2 | integration | `corepack pnpm test integration_test/acceptance/epic-20261104/prior-acceptance` 통과, 자식 리포트 수치를 PR 본문에 |
| V3 | 1·2 | static | 두 파일의 TC ID 집합이 034·049, 골든 머리 칸과 `source_commit` 이 main 에 있음, `paths` 에 `epic-20261104` 없음 |
| V4 | 2 | static | 게이트 래퍼 green, 바뀐 파일이 두 acceptance 경로와 이 문서뿐 |

## 5. 리스크·트레이드오프

- TC-034 가 앞 에픽 시험 747건을 한 번 더 돌려 CIC-0002 job 이 약 1분 는다(테스트 계획 4절이 받아들인 대가).
- 하네스 시험 수정 task 가 앞 에픽 시험 이름의 TC ID 앞머리를 바꾸면 TC-034 가 「빠진 TC ID」 로 red 가 된다. 그때는 시험을 고치지 않고 빠진 ID 와 바꾼 PR 을 적는다(task N절).
- 판정 함수의 색 투명도 꼴은 색을 받는 유틸리티 머리 목록으로 거른다. `w-1/2` 같은 분수 크기는 위반이 아니다(견본 단언으로 고정).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration: `corepack pnpm test integration_test/acceptance/epic-20261104/task22-preview-opacity` 2 failed(AssertionError, 견본 단언 통과 뒤 위반 목록 단언에서 실패). luck-deep 6건(`text-[var(--color-gold)]/80`·`text-[var(--color-text)]/85` × 3줄), match-deep 1건(`text-[var(--color-gold)]/70`). V3 부분 충족(TC ID 049 만) | skip: 시험 파일만 더했고 운영 심볼을 바꾸지 않는다 | 해당 없음 — red-first 시험이라 epic root 에서 이미 red 다. 판별자는 견본 단언(위반 7개·비위반 4개·임의 값 괄호·분수 크기)이다 | 테스트: `integration_test/acceptance/epic-20261104/task22-preview-opacity.test.ts` 신규 2건<br>테스트 이름: `TC-epic-20261104-049 결과 리포트(P1 결과) 결제 화면의 미리보기 카드 글에 투명도·가림 클래스와 style 이 없다`, `TC-epic-20261104-049 궁합 리포트(잠긴 궁합) 결제 화면의 미리보기 카드 글에 투명도·가림 클래스와 style 이 없다`<br>케이스 판단: 테스트 계획의 두 렌더(luck-deep·match-deep) = 케이스 2개<br>주석 문체: 직역·의인화 0건 |
| 2 | V2 충족 · integration: `corepack pnpm test integration_test/acceptance/epic-20261104/prior-acceptance` 1 passed. 같은 경로를 직접 돌린 리포트 `numTotalTests` 747·`numFailedTests` 0·pending 0·todo 0. 골든 대비 빠진 TC ID 0·skip 증가 0. 출처 커밋 추출도 747건·실패 0·종료 코드 0. V3 충족: 골든 `source_commit` 7eb59099…(main 조상), `paths` 14개에 `epic-20261104` 없음 | skip: 시험·골든만 더했다 | 해당 없음 — `baseline: green` TC 라 통과가 기대값이다. 판별자는 리포트 머리 수와 status 를 센 값의 대조, 종료 코드와 실패 수의 대조다 | 테스트: `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts` 신규 1건<br>테스트 이름: `TC-epic-20261104-034 앞 에픽 인수 시험 묶음·smoke·결과 문장 골든 시험이 새 판에서 실패 0 이고 골든의 TC 를 모두 통과한다`<br>케이스 판단: TC 하나 = 자식 실행 한 번 = 케이스 1개<br>주석 문체: 직역·의인화 0건 |

| 3 | 리뷰 반영 · V1·V2 다시 확인: TC-049 다시 돌려 견본 단언 통과 뒤 같은 위반 7건(luck-deep 6·match-deep 1)으로 AssertionError, TC-034 1 passed. 고친 것: 판정 함수가 임의 값 그라데이션 배경·임의 속성(`[opacity:.6]`·`[mask-image:…]`·`[color:rgba(…)]`)·v3 `*-opacity-N`·긴 색 머리(`inset-ring`·`drop-shadow`)를 위반으로 잡고 `text-sm/6` 줄높이 약식과 `/100` 알파는 위반에서 뺀다. 추출 파일은 출처 실행이 실패하면 골든을 쓰지 않는다. 자식 리포트 대조 실패 메시지에 파일 수준 실패 원인을 싣는다 | skip: 시험 파일만 고쳤다 | 판별자: 새 견본 13개(위반 8·비위반 5)를 같은 시험 첫머리에서 단언한다 | 테스트: 위 두 파일 수정(새 시험 없음)<br>테스트 이름: 바뀌지 않음<br>케이스 판단: 견본 단언만 늘었다<br>주석 문체: 직역·의인화 0건 |

| 4 | red-first 막힘 재작업(2026-11-15) · 검증이 TC-049 를 `exception_red` 로 봐서 막혔다. 지금 판(6dfdf3a, epic root 병합 뒤)은 단독 실행과 `corepack pnpm test test/acceptance integration_test/acceptance` 전체 실행 모두 TC-049 두 시험이 `AssertionError` 로 실패하고 TC-034 는 통과했다(JSON 리포트 `failureMessages` 확인). 막힌 실행의 예외 본문은 원장에 잘려 있어 재현하지 못했다. 그래서 assertion 밖으로 떨어질 수 있는 길을 막았다. (1) `hookTimeout` 을 60초로 올렸다(기본 10초). (2) `beforeEach` 의 `resetFixtureWorld` 와 머리 단언 `assertSalesOpenHead`(일반 `Error` 를 던짐)를 `settle` 로 받아 `prepared.ok` 단언으로 판정한다. (3) 결과·궁합 픽스처 생성과 지원 모듈 import 를 렌더와 같은 `settle` 안에 넣었다. 고친 뒤 TC-049 두 시험 다시 `AssertionError`(위반 luck-deep 6·match-deep 1). 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5` | skip: 시험 파일만 고쳤다 | 해당 없음 — 시험 구조만 바꿨고 위반 판정은 그대로다 | 테스트: `integration_test/acceptance/epic-20261104/task22-preview-opacity.test.ts` 수정(새 시험 없음)<br>테스트 이름: 바뀌지 않음<br>케이스 판단: 그대로 2개<br>주석 문체: 직역·의인화 0건 |

| 5 | red-first 막힘 재작업 2회차(2026-11-15) · 검증이 TC-049 를 `green` 으로 봐서 막혔다. 원인: PR #520(TASK-1-r3, 커밋 `c5793272`)이 `MatchAxisCard` 축 종류 글의 70% 투명도를 빼 epic root 에 들어왔다. 그 뒤 궁합 리포트 렌더 시험이 통과해 TC-049 안에 기준 커밋에서 red 였던 green 시험이 섞였다. 결과 리포트 렌더는 여전히 위반 6건이다. 테스트 계획 TC-049 기준값이 「두 렌더 모두 … 위반 0건」 하나라서(context/TASK-21.md 25행) 두 렌더를 한 시험에서 판정하도록 합쳤다. 위반 줄 앞에 렌더 이름을 붙여 어느 카드인지 실패 메시지에 남긴다. 고친 판(0526801e 위)에서 TC-049 1건 `AssertionError`(두 렌더 위반 6건, 모두 결과 리포트), TC-034 1건 통과. 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=0526801e` | skip: 시험 파일만 고쳤다 | 해당 없음 — 판정 함수와 견본 단언은 그대로다. 궁합 렌더는 이미 고쳐진 판이라 이 시험으로 되돌려 볼 수 없고 견본 `text-[var(--color-gold)]/80` 단언이 같은 꼴을 지킨다 | 테스트: `integration_test/acceptance/epic-20261104/task22-preview-opacity.test.ts` 수정(시험 2건을 1건으로 합침)<br>테스트 이름: `TC-epic-20261104-049 결과 리포트·궁합 리포트 결제 화면의 미리보기 카드 글에 투명도·가림 클래스와 style 이 없다`<br>케이스 판단: 기준값 하나 = 시험 1개, 렌더 2개를 안에서 돈다<br>주석 문체: 직역·의인화 0건 |

## N. Notes

- 리뷰가 남긴 것: 골든 `tc_ids` 가 빈 파일 36개(smoke·ADR-0019 단위 시험 포함)는 시험을 지워 통과시키는 경우를 TC-034 가 못 잡는다. 테스트 계획 원문은 `tc_ids`·`skipped` 만 견주라고 해서 `total` 하한은 걸지 않았다. 그 시험을 고친 task PR 의 검토가 diff 로 본다(테스트 계획 N절 15).

- 출처 커밋 일회 worktree(`.worktrees/wt-epic-20261104-TASK-21-base`)에 추출 파일과 설정을 Write 로 옮겨 `corepack pnpm exec vitest run --config test/acceptance/epic-20261104/__golden__/vitest.extract.config.ts prior-acceptance` 로 뽑았다. `node <파일>` 이 무인 권한에서 거부돼 저장소 관례(추출 파일을 vitest 로 돌림)를 따랐다. 일회 worktree 는 끝난 뒤 지웠다.
