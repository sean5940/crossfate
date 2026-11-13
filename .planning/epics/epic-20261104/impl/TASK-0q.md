<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-13
last-reviewed: 2026-11-13
status: draft
epic-key: epic-20261104
task-id: TASK-0q
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/tasks/TASK-0q.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0q 파스텔·화면 문장·통합 흐름의 자동 TC 열하나와 골든 둘을 인수 테스트로 쓰고 앞 에픽 인수 시험의 문장 단언을 지금 판과 새 판 모두에서 서는 꼴로 먼저 고친다

## 판정 요약

- 만드는 것: 시험 파일 여섯(TC 열하나)과 골든 JSON 둘과 골든 추출 도구 다섯이다. 그 뒤 앞 에픽 인수 시험의 문장 기대값 줄을 운영 상수 import 로 고친다. 고치지 않는 줄(CR 대기·구현 뒤 고침)은 N절 3 의 표로 남긴다. 쓰기 범위는 두 acceptance 폴더와 이 문서뿐이다.
- 지금 판정할 것(task·context 원문과 다르게 가는 것):
  1. 문구 머리 단언(`assertLegalCopy`·`assertInviteCopy`·`assertResultCopy`·`assertGuideCardCopy`)을 `context/TASK-0q.md` 2절의 「파일 머리」가 아니라 그 TC `it` 첫 줄에서 부른다. TASK-0d `copy-heads.ts` 머리 주석과 TASK-0b 구현 문서가 같은 판단이다. 파일 머리에 두면 한 묶음이 어긋날 때 다른 TC 까지 함께 빨개진다.
  2. `context/TASK-0a.md` 에 「깨지는 다른 에픽 인수 시험」 대응표가 없다. 그래서 N절 3 의 대상은 `context/TASK-4.md` 3절 셋에 이 worktree 를 Grep 으로 훑어 찾은 open-to-unlock·골든 파일을 더해 넓혔다.
  3. 「CR 대기」 넷 가운데 AC-epic-20261102-015 를 보는 TC 를 이 worktree 에서 못 가린다. TC-epic-20261102-017·018 의 해당 줄을 후보로 잡았고 확실하지 않은 줄은 고치지 않는 쪽에 둔다.
  4. 골든 `sales-off.json` 의 모양을 이 task 가 정한다(N절 2). 읽는 쪽 TC-014 는 TASK-0p 소유다.
  5. `I0/open-to-unlock/support/ux-copy.ts` 는 고치지 않는다. 그 안 문장은 open-to-unlock AC 의 법정 문장 목록 자체이고 `support-ux-copy.test.ts` 가 brief 원문과 글자 대조를 한다. 화면 렌더 글을 견주는 줄만 고친다.
- 남은 위험: (1) 인수 경로는 typecheck·lint 밖이다. (2) 머리 단언이 스텁 위에서 먼저 빨개져 TC 본문이 처음에 실행되지 않는다(5절 대응). (3) fortune-calendar 시험 49파일 규모라 batch 가 많다. (4) 운영 상수를 정적 import 하면 모듈 대체가 없는 파일에서 깨질 수 있다. (5) `verify_gate_mapping.py` 가 `skipped` 를 낸다(task V 줄이 `V1 [..]:` 꼴이라 스크립트가 못 읽는다. 4절 배정은 손으로 대조했다).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `sales-off.json` 모양(N절 2)이 TC-014(TASK-0p)가 읽는 모양과 같은가 | TASK-0p 구현 문서·오케스트레이터 | 0p 가 읽는 칸이 다르면 batch 2 에서 모양을 맞춘다 |
| CR 넷 중 AC-epic-20261102-015 를 보는 TC 줄 확정 | 상류 확인 요청 5(INDEX N절) | 확정되면 N절 3 표 「CR 대기」 줄을 고친다. 그 전에는 후보 줄을 고치지 않는다 |
| TC-032 의 「결과 재물 구획 1개 이상·유료 리포트 재물 1개 이상」 구분 | TASK-4(`listMoneySentences` 의 `source` 이름) | 두 출처를 `source` 로 가를 수 있게 되면 판정을 강화한다. 지금은 서로 다른 `source` 가 둘 이상인지만 본다 |

## 1. 가정·전제

새 화면·뷰가 없는 시험 task 라 컨테이너 대안과 근본 원인 표는 해당 없음이다.

- A1: 구현 코드의 몸체는 오라클 근거로 읽지 않았다. 읽은 것은 TASK-0a 스텁의 시그니처·상수 이름과 앞 에픽 시험·지원 모듈과 `globals.css` 변수 이름과 골든 원본과 `dump-selection.ts` 다.
- A2: 골든 출처 커밋은 `7eb590993818c204759a955237370c9e41740fcd` 다. `git merge-base origin/main origin/epic/epic-20261104` 가 이 값을 냈고 epic root first-parent 위쪽 셋(67d90e96·91e6463b·d8dd8c90)은 origin/main 에 없다. TASK-0b 도 같은 값을 쓴다.
- A3: 추출은 TASK-0b 방식이다. `git worktree add --detach .worktrees/wt-epic-20261104-TASK-0q-src 7eb59099…` 로 원천 커밋만 꺼내 `.qextract.` 파일을 복사하고 거기서 vitest 를 돌린다(V3 base 용 `…-TASK-0q-base` 와 이름을 나눈다). 추출 스크립트는 그 커밋에 있는 심볼만 import 한다(`@/components/global-launch/__tests__/sale-screens` 의 `resultPageElement`·`matchPageElement` 와 `epic-20261102/support/tc-helpers` 의 `renderStreamDocument` 와 `@/i18n/messages` 의 `getMessages`).
- A4: TASK-0b 의 `__golden__/` 이름(`golden-write.ts`·`read-golden.ts`·`vitest.extract.config.ts`·`*.extract.ts(x)` 등)과 겹치지 않게 이 task 도구는 `q-` 접두와 `.qextract.` 이름을 쓴다. 0b 설정의 `include` 는 `*.extract.*` 라 `.qextract.` 를 잡지 않는다.
- A5: TC 몸체 규칙: `it` 이름 앞머리에 TC-ID. 요소·값 조회는 `expect(x).not.toBeNull()` 로 먼저 단언하고 던지는 도우미(`found`)를 쓰지 않는다(스텁이 빈 값을 내도 AssertionError 로 실패시키려는 것이다). 없는 파일은 던지지 않고 빈 값으로 받아 단언한다(`type-emblems.sha256.json` 은 아직 없다). skip·todo 금지. `vi.mock` 줄은 `impl/TASK-0d.md` N절 2 를 복사하고 jsdom 파일은 `jsdom-sqlite` 줄을 더한다.
- A6: TC-033 의 견줌 입력은 두 골든의 `snapshots` 맵이다. `referenceTime` 은 따로 견주고 `baseCommit` 은 견주지 않는다(`dump-selection` 이 다시 뽑을 때마다 HEAD 로 바뀐다). 「궁합 판정 기존 시험」은 CIC-0001 이 돌리고 `crossVerdicts` 는 diff `other` 0건이 덮는다. 그 시험 이름은 batch 3 에서 qmd 로 찾아 6절에 적는다.
- A7: `docs/conventions.md` 7절은 `## 7` 줄부터 다음 `## ` 줄 앞까지다(지금 117~204행이고 「섞어 쓴다」는 161행).
- A8: TC-036 의 CSS 변수 이름은 정규화해 견준다(앞 `--`·`color-` 를 떼고 `-` 를 지우고 소문자로). 지금 `--color-ink-soft` 와 열 이름 `inkSoft` 가 `inksoft` 로 만난다.
- A9: 골든 JSON(약 1.3MB)은 생성물이라 「한 batch 200줄」 상한에서 뺀다. 그 batch 는 JSON 둘만 담는다.
- A10: 앞 에픽 시험 고치기는 「운영 상수에서 값을 읽는 꼴」이다. 정적 import 를 먼저 쓰고 깨지면 해당 칸만 `async` 함수로 바꾼다. 판을 고르는 시각은 `new Date()` 다. 렌더가 같은 시계를 쓰므로 옛 판과 새 판 어느 쪽에서도 선다(`liveAt` 앞뒤 1분 안만 어긋날 수 있다).

## 2. 영향 파일

`I/` = `integration_test/acceptance/epic-20261104/` · `W/` = `test/acceptance/epic-20261104/` · `G/` = `W/__golden__/` · `I0/` = `integration_test/acceptance/` · `W0/` = `test/acceptance/` 다. 신규는 아직 없는 파일이다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `I/task3-pastel.test.ts` | 신규 | TC-036·037 (node) | read |
| `I/task4-copy.test.ts` | 신규 | TC-032·035 (node) | read |
| `W/task4-selection-golden.test.ts` | 신규 | TC-033 (node `baseline: green`) | read |
| `I/task6-copy-all.test.ts` | 신규 | TC-030·031 (node 머리 `assertLegalCopy`·`assertInviteCopy`) | read |
| `I/task6-loading.test.ts` | 신규 | TC-046 (node) | read |
| `W/task6-events.test.tsx` | 신규 | TC-043·044·045 (jsdom 머리 GA4 대역·`assertResultCopy`·`assertGuideCardCopy`) | read |
| `G/sales-off.json` | 신규 | 판매 꺼진 두 판의 `paid_slot` 자리와 판매 안내 문구 사전 키(TC-014 가 읽는다) | read |
| `G/selection-base.before.json` | 신규 | 원천 커밋 `selection-base.json` 사본에 머리 칸을 붙인 것 | read |
| `G/q-golden-write.ts` | 신규 | 머리 둘 쓰기와 원천 커밋 가드 | read |
| `G/q-read-golden.ts` | 신규 | 머리 둘 검증과 골든 읽기 | read |
| `G/vitest.extract-q.config.ts` | 신규 | 루트 설정 상속 후 `include` 를 `*.qextract.{ts,tsx}` 로 정한다 | read |
| `G/sales-off.qextract.tsx` | 신규 | 원천 커밋 렌더로 `sales-off.json` 추출 | read |
| `G/selection-before.qextract.ts` | 신규 | 원천 커밋 골든 사본에 머리를 붙여 추출 | read |
| 앞 에픽 인수 시험 열아홉 파일과 `I0/fortune-calendar/*.test.ts` 49파일 | 수정 | N절 3 표가 파일·줄·상태를 적는다 | read·qmd |
| `.planning/epics/epic-20261104/impl/TASK-0q.md` | 수정(6절) | 워커가 batch 마다 6절을 채운다 | read |

**손대지 말 것**: `apps/web/**`·`packages/**`·`scripts/**`·`package.json`·`.github/**` 와 지원 모듈 `I/support/**`·`W/support/**` 와 TASK-0b·0p 몫 TC 와 `I0/open-to-unlock/support/ux-copy.ts` 와 앞 에픽 TC 의 TC-ID 앞머리와 단언이 보는 AC 의 뜻과 `apps/web/test-support/copy-review-83.json` 이다.

## 3. Commit 로드맵

시험 실행은 `corepack pnpm test <파일> --reporter=json --outputFile=/tmp/epic-20261104-0q-bN.json` 이고 결과는 Grep 으로 읽는다(파이프·서브셸 금지). red-first 시험은 red 라 게이트 래퍼로 못 돌린다. 래퍼는 batch 5·6 에서 쓴다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 골든 추출 도구 | `G/q-golden-write.ts` `G/q-read-golden.ts` `G/vitest.extract-q.config.ts` `G/sales-off.qextract.tsx` `G/selection-before.qextract.ts` | `-src` 작업트리에서 두 추출이 성공한다. 일반 `corepack pnpm test test/acceptance/epic-20261104` 에 추출 파일이 안 잡히고 `env:` 시험이 green 이다. 커밋 `test: 인수 시험 골든 추출 도구를 둔다` |
| 2 | 골든 둘 | `G/sales-off.json` `G/selection-base.before.json` | 머리 칸 둘이 있고 `source_commit` 이 `git log origin/main --format=%H` 출력에 있다. 두 번 추출해 같은 JSON 이다. `snapshots` 키 수가 `SELECTION_FIXTURE_INPUTS` 와 같다(39) |
| 3 | task3·4 시험 | `I/task3-pastel.test.ts` `I/task4-copy.test.ts` `W/task4-selection-golden.test.ts` | json 리포트에서 TC-036·037·032·035 가 AssertionError 로 실패한다. TC-033 은 실제 diff `it` 이 green 이고 견본 `it` 만 스텁으로 실패한다. 경계값(7절 자르기)·null 빈값(없는 매니페스트)·판정 순서(견본 먼저)를 새로 쓰므로 이 파일들이 그 판정 시험이다 |
| 4 | task6 시험 | `I/task6-copy-all.test.ts` `I/task6-loading.test.ts` `W/task6-events.test.tsx` | TC-030·031·043~046 이 AssertionError 로 실패한다. 머리 단언 줄을 임시로 가린 실행에서도 본문이 AssertionError 로 끝나는지 본다(`git diff` 로 복원 확인) |
| 5a | 앞 에픽 문장: 20261102·rewg·e2e·open-to-unlock | `I0/epic-20261102/support/copy.ts` `I0/result-expectation-gap/support/copy.ts` `I0/result-expectation-gap/env.test.ts` `I0/e2-e3-54-23/support/copy.ts` `W0/open-to-unlock/checkout-screen.test.tsx` | 같은 파일들과 그것을 쓰는 시험이 epic root 에서 green 이다. 고친 줄마다 바꾸기 전·뒤·출처 상수를 N절 3 에 적는다. `I0/e2-e3-54-23/task5-timing-block.test.ts` 184행은 5a-2 로 나눠 커밋한다 |
| 5b | fortune-calendar 지원 모듈 | `I0/fortune-calendar/support/b08-week-deep.ts` `b11-deep-reading.ts` `b21-kept.ts` `W0/fortune-calendar/support/group-canonical.ts` | `corepack pnpm test integration_test/acceptance/fortune-calendar test/acceptance/fortune-calendar` 가 green 이다 |
| 5c | fortune-calendar 결제 문구 | `W0/fortune-calendar/checkout-screens.test.tsx` `I0/fortune-calendar/lotto-copy-ban.test.ts` | 두 파일 green |
| 5d | fortune-calendar 나머지 단언 | 첫 단계에서 Grep 으로 확정한 파일(5개씩 5d-1 5d-2 … 로 커밋) | 고친 파일 green. 줄이 코멘트나 `it` 이름뿐이면 고치지 않고 「해당 없음」으로 적는다 |
| 6 | 전체 확인과 기록 | `.planning/epics/epic-20261104/impl/TASK-0q.md`(6절·N절 3) | V1~V5 명령(4절). PR 본문 표 초안(V1·V3 결과와 N절 3)을 작성한다 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3, 4 | integration | `corepack pnpm test test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104 --reporter=json --outputFile=/tmp/epic-20261104-0q-v1.json` 의 node 시험(TC-030~032·035~037·046 과 TC-033)을 본다. `failureMessages` 가 AssertionError 인지 Grep 으로 보고 `Cannot find module`·`SyntaxError`·`TypeError`·`ReferenceError`·`timed out` 이 0건인지 본다 | `corepack pnpm test test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104` 를 돌린 결과 표가 PR 본문에 있다. 이 task 가 쓴 TC 열하나 가운데 `baseline: green` 이 아닌 열(030~032·035~037·043~046)이 모두 실패하고 실패 까닭이 assertion 실패(컴파일·import·모듈 없음·시간 초과가 아님)다. TC-033 은 통과하거나 실패하면 그 까닭이 `diffSelectionSnapshots` 스텁(빈 배열 때문에 견본 단언 실패)임을 적는다. |
| V1 | 4 | widget | 같은 명령의 jsdom 시험 TC-043·044·045 를 본다. `checkoutPageElement` 스텁이 빈 렌더라 `checkout_view` 1건 단언이 AssertionError 로 실패한다 | (같은 V1 문구) |
| V2 | 1, 2, 3, 4 | static | Grep(`-o` 패턴 `TC-epic-20261104-[0-9]{3}` glob `{I,W}/task{3,4,6}-*`)으로 모은 집합이 `authors` 열하나와 같다. 골든 둘의 두 칸을 Grep 으로 보고 `git log origin/main --format=%H` 출력(저장소 밖 파일로 받아 Grep)에 그 sha 가 있다 | `rg -o "TC-epic-20261104-[0-9]{3}" test/acceptance/epic-20261104/task{3,4,6}-* integration_test/acceptance/epic-20261104/task{3,4,6}-*` 로 모은 집합이 이 task 의 `authors` 열하나와 같다. 골든 둘에 `source_commit`·`extracted_by` 가 있고 `source_commit` 이 `git log origin/main --format=%H` 출력에 있다. |
| V3 | 5a~5d 6 | integration | `.worktrees/wt-epic-20261104-TASK-0q-base`(`git worktree add --detach origin/epic/epic-20261104`)와 이 PR 에서 `corepack pnpm test integration_test/acceptance --reporter=json` 을 각각 돌려 testcase 이름별 상태를 Grep 으로 견준다. base 통과 → PR 실패가 0건이어야 한다. 고친 줄마다 N절 3 「출처 상수」 칸을 채운다 | `corepack pnpm test test/acceptance integration_test/acceptance` 를 이 PR 의 base 와 이 PR 에서 돌린 결과 표가 PR 본문에 있고 base 에서 통과하던 앞 에픽 인수 테스트가 이 PR 에서 하나도 실패하지 않는다. 고친 앞 에픽 시험 줄마다 바꾸기 전·뒤 기대값의 출처(글자 → 어느 운영 상수)가 표에 있다. |
| V3 | 5a~5d 6 | widget | 같은 비교를 `test/acceptance` 쪽(jsdom 시험)에 한다 | (같은 V3 문구) |
| V4 | 6 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104` 가 `GATE_VERIFY_RESULT=green`(CIC-0001 테스트 명령 포함)이고 실행 파일 목록에 이 task 파일이 0줄이다 | `corepack pnpm test --exclude '**/acceptance/**'`(CIC-0001 테스트 명령)이 종료 코드 0 이고 실행 파일 목록에 이 task 가 더하거나 고친 파일이 0개다. |
| V5 | 6 | static | `git diff --name-only origin/epic/epic-20261104...HEAD` 의 각 줄이 `test/acceptance/`·`integration_test/acceptance/` 로 시작하거나 이 문서 경로다 | `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 와 이 task 의 구현 문서 밖의 경로를 담지 않는다. |

## 5. 리스크·트레이드오프

- 머리 단언이 본문을 가린다. 스텁에서 `assertLegalCopy` 등이 먼저 빨개져 본문의 import·타입 오류가 안 드러난다. 대응: batch 4 에서 머리 단언 줄을 임시로 가려 한 번 돌려 본문이 AssertionError 로 끝나는지 보고 되돌린다.
- 골든 추출은 비교용 작업트리에서 `corepack pnpm install --frozen-lockfile --prefer-offline` 이 필요하다. 대응: `q-golden-write.ts` 가드(HEAD 가 원천 커밋이거나 `apps/web`·`packages`·잠금 파일에 바뀌거나 지워진 추적 파일이 없을 때만 쓴다)로 거짓 출처 기재를 막는다.
- `sales-off.json` 의 「ko + 꺼진 나라」는 `sale-screens` 의 `salesOpen: false` 를 한국어 판에 못 쓴다(도우미가 던진다). 대응: `global-launch/sales-closed.test.ts` 120~150행처럼 `locale: 'ko'` 와 해외 `country` 와 `overseasSales: false` 로 그리고 쓴 매개변수를 `cases[].inputs` 에 적는다.
- 앞 에픽 시험 고치기가 크다. 대응: 지원 모듈을 먼저 고쳐(5b) 시험 파일은 상수 이름만 바꾸게 하고 5d 는 5파일 단위로 쪼갠다. 시간이 모자라면 5d 를 PR 본문 표에 「미처리」로 남긴다.
- 정적 import 가 `server-only` 대체 없는 시험을 깰 수 있다. 대응: 깨지면 칸만 `async` 로 바꾼다(A10).
- 트레이드오프: 문장 기대값을 운영 상수로 바꾸면 단언이 자기 자신과 견주는 꼴이 된다(ADR-0029 2.9 가 정한 대가다). 이 에픽이 안 바꾸는 칸은 글자로 둔다.
- graphify skip 사유: 영향 파일이 신규 시험 파일과 시험 지원 상수 파일뿐이고 export 되는 운영 hook·util·공용 type 을 바꾸지 않는다. QA 쓰기 범위 밖 구현 코드의 fan-in 은 근거로 쓰지 않는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 부분 충족 · static(원천 커밋 작업트리 추출 둘 성공, 일반 `corepack pnpm test test/acceptance/epic-20261104` 104건 통과·`qextract` 파일 0건 수집·`env:` 시험 전부 passed). V1·V3~V5 는 이 batch 배정 아님 | skip: 영향 파일이 신규 추출 도구뿐이고 export 되는 운영 심볼을 바꾸지 않는다. worktree 에서 graphify MCP 도 막힌다 | 판별자: 같은 추출 명령을 에픽 작업트리(HEAD 가 원천 커밋이 아님)에서 돌리면 `q-golden-write.ts` 가드가 "원천 커밋 뒤 바뀌거나 지워진 추적 파일 목록" 12개로 던지고 쓰기를 막았다(red). 원천 커밋 작업트리에서는 둘 다 통과(green) | 테스트: 미작성 — 이 batch 는 골든 추출 도구(`q-golden-write.ts`·`q-read-golden.ts`·`vitest.extract-q.config.ts`·`sales-off.qextract.tsx`·`selection-before.qextract.ts`)뿐이고 TC 가 아니다. 추출 파일은 일반 실행에 안 잡히는 `include` 를 써서 V 줄에 대응하는 시험이 없다. 판정은 추출 파일 안 단언(`snapshots` 키 39개와 `SELECTION_FIXTURE_INPUTS` id 일치, 판매 안내 글의 사전 경로 1개, 판매 안내 요소 1개 이하)과 쓰기 가드로 지킨다<br>테스트 이름: 제목 2개(`sales-off`·`selection-base.before`)와 주석 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개(골든 하나에 추출 `it` 하나), 모두 V2 의 골든 머리 칸 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 부분 충족 · static: `sales-off.json` 에 머리 칸 둘이 있고 두 번 추출해 `git diff --no-index` 차이 0. `selection-base.before.json`(1281310바이트)은 원천 커밋 작업트리 `-src` 에서만 만들어졌고 두 번 추출해 원천 골든과 `git diff --no-index --stat` 이 머리 두 줄 추가뿐이다. 에픽 작업트리로 복사는 `cp` 가 거부돼 못 했다(미충족). `source_commit` 은 `git merge-base --is-ancestor 7eb59099… origin/main` 종료 코드 0 | skip: 골든 JSON 이라 운영 심볼 변경 없음 | 해당 없음 — 생성물이라 되돌릴 코드가 없다. 같은 가드 판별은 batch 1 행 | 테스트: 미작성 — 골든 JSON 둘(`sales-off.json`·`selection-base.before.json`)이고 읽는 시험은 batch 3·4 및 TASK-0p 몫이다<br>테스트 이름: 해당 없음(제목 0개)<br>케이스 판단: 해당 없음(케이스 0개)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 부분 충족 · integration(node): `corepack pnpm test <batch 3 시험 셋> --reporter=json --outputFile=/tmp/epic-20261104-0q-b3.json` 결과 TC-036(6)·037(2)·032(2)·035(2)·033 견본(2) 14건 실패가 전부 AssertionError 이고 `Cannot find module`·SyntaxError·TypeError·ReferenceError·timed out 은 0건이다. TC-033 은 골든 둘을 견주는 `it` 1건이 통과(`baseline: green`)하고 견본 둘이 스텁 `diffSelectionSnapshots` 의 빈 배열 때문에 실패한다. V1 widget·V3~V5 는 이 batch 배정 아님. V2 부분 충족 · static(이 batch 가 쓴 TC-ID 는 030~037 중 032·033·035·036·037 이다) | skip: 영향 파일이 신규 시험 파일뿐이고 export 되는 운영 심볼을 바꾸지 않는다. worktree 에서 graphify MCP 도 막힌다 | 해당 없음 — 구현이 없는 TASK-0a 스텁 위에서 red 를 직접 확인했다(되돌릴 구현 코드 없음). 판별자: TC-032 둘째 `it` 의 견본 판정 줄을 가린 실행에서 본문이 `재물 문장 수: expected 0 to be greater than 0` 로 끝나 머리 단언이 본문을 가리지 않는다 | 테스트: integration_test/acceptance/epic-20261104/task3-pastel.test.ts·task4-copy.test.ts·test/acceptance/epic-20261104/task4-selection-golden.test.ts ← V1 — 케이스 15개 / 경계값 1(TC-035 7절 자르기)·단위 변환 0·판정 순서 0·null 빈값 1(TC-036 없는 매니페스트)·화면 동작 0. 나머지 13개는 task V 줄에 직접 답하는 인수 TC 라 다섯 종류에 들지 않는다(종류 합계 ≠ 케이스 수)<br>테스트 이름: 제목 15개 대조 후 직역 동사 2건(`가른다`) → `나눠 본다`·`나눠 부른다` 로 고침(주석)<br>케이스 판단: 시나리오 15개 = 케이스 15개. 모두 TC 원문 관측 결과 대응이다. 견본 판정과 목록 판정(TC-032)·문장 글 쌍과 유형 키 쌍(TC-033)은 결과가 달라 나눈 채 둔다<br>모킹: 상한 예외 쓰지 않음. task3-pastel 의 모듈 대체 줄은 앞 에픽 공통 줄(impl/TASK-0d N절 2)을 그대로 복사한 것이고 실제 협력자 대체를 쓰는 판정은 TC-037 응답 시험 하나뿐이다. TC-033 은 `server-only` 둘만 대체<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 부분 충족 · integration(node): TC-030(4)·031(1)·046(5) 10건 실패가 전부 AssertionError 이고 금지 오류(Cannot find module·SyntaxError·TypeError·ReferenceError·timed out) 0건이다. V1 부분 충족 · widget(jsdom): TC-043(3)·044(3)·045(1) 7건이 `assertResultCopy` 머리 단언에서 AssertionError 로 실패한다(`checkoutPageElement` 스텁은 빈 렌더라 `checkout_view` 1건 단언도 실패 대상). 전체 `corepack pnpm test integration_test/acceptance/epic-20261104 test/acceptance/epic-20261104` 는 136건 중 통과 105(`env:` 104 + TC-033 1)·실패 31(전부 AssertionError)이다. V2 부분 충족 · static(이 task 가 쓴 TC-ID 집합 030·031·032·033·035·036·037·043·044·045·046 은 `authors` 열 11개와 같다). V3~V5 는 이 batch 배정 아님 | skip: 영향 파일이 신규 시험 파일뿐이고 export 되는 운영 심볼을 바꾸지 않는다. worktree 에서 graphify MCP 도 막힌다 | 판별자: 머리 단언을 가린 실행(task6-events `head()`·task6-copy-all `headCopy()`·task4-copy TC-032 견본 줄)에서도 TC-030·031·032·043·044·045 본문이 AssertionError 로 끝난다. 이 실행에서 시험 결함 둘이 드러나 고쳤다: 결과 화면을 그리기 전 `IntersectionObserver` 대역 미설치(ReferenceError) · `fixtureDb().prepare().all` 이 없어 `group_concat` 로 바꿈(TypeError). 둘째로 TC-044 의 sanitize 견본 `it` 이 스텁 위에서 통과해(지금 `events.ts` 가 새 이벤트 이름을 이미 안다) 첫 흐름 `it` 끝으로 합쳤다. 가린 줄은 Grep 으로 0건 확인했다(파일이 untracked 라 `git diff` 로는 못 봄) | 테스트: integration_test/acceptance/epic-20261104/task6-copy-all.test.ts·task6-loading.test.ts·test/acceptance/epic-20261104/task6-events.test.tsx ← V1 — 케이스 17개(030×4·031×1·046×5·043×3·044×3·045×1) / 경계값 0·단위 변환 1(TC-046 첫 조각 시각 1000ms 미만)·판정 순서 2(TC-043 purchase_button_click 이 결제 대행 호출보다 먼저·TC-030 견본 먼저)·null 빈값 0·화면 동작 4(TC-043 결과 렌더·TC-044 거부 판·TC-045·TC-046 본문 끝내 그려짐). 나머지 케이스는 V 줄에 직접 답하는 인수 TC 라 다섯 종류에 들지 않는다<br>테스트 이름: 제목 17개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 17개 = 케이스 17개. TC-044 sanitize 견본 `it` 1개를 첫 흐름 `it` 로 합쳤다(스텁 위에서 통과해 red-first 위반)<br>모킹: 상한 예외 쓰지 않음. 모듈 대체 줄은 앞 에픽 공통 줄을 복사한 것이고 TC-043 의 결제 대행 대역(`paymentAdapter` spy 하나)이 TC 가 요구한 유일한 협력자 대체다<br>주석 문체: 직역·의인화·자리 0건 |
| 5a | V3 충족 · integration/widget(5a 와 5a-2 를 함께 돌림): `corepack pnpm test integration_test/acceptance/{epic-20261102,result-expectation-gap,e2-e3-54-23,open-to-unlock,fortune-calendar} test/acceptance/{같은 다섯} --reporter=json --outputFile=/tmp/epic-20261104-0q-b5.json` 결과 702건 전부 통과(실패 0). 나머지 두 디렉토리(global-launch·seo-geo-aeo 두 루트)도 228건 통과. 702+228+epic-20261104 `env:` 104 = base 1034 와 같다. 고친 줄은 N절 3 표에 출처 상수와 함께 적었다. 5a 파일: `I0/epic-20261102/support/copy.ts`·`I0/result-expectation-gap/support/copy.ts`·`I0/result-expectation-gap/env.test.ts`·`I0/e2-e3-54-23/support/copy.ts`·`W0/open-to-unlock/checkout-screen.test.tsx`. 5a-2 파일: `I0/e2-e3-54-23/task5-timing-block.test.ts`. CR 대기·구현 뒤 고침 행은 손대지 않았다 | skip: 인수 시험 지원 상수·시험 파일뿐이고 `apps/web` 심볼은 읽기만 한다(export 변경 0). worktree 에서 graphify MCP 도 막힌다 | 판별자: `W0/open-to-unlock/checkout-screen.test.tsx` 152행의 상수 식을 일부러 틀린 글자(`"일부러 틀린 제한 사실 문장"`)로 바꿔 돌리자 해당 시험 1건이 `expectContainsAll` 에서 실패했고(`numFailedTests` 1) 상수 식으로 되돌린 뒤 `git diff` 가 바뀐 줄 8개(import 2·인자 2·호출 2·기대값 2)만 보였다 | 테스트: 미작성 — 이 batch 는 앞 에픽 인수 시험의 문장 기대값 출처를 글자에서 운영 상수 import 로 바꾼 것이고 새 판정·케이스를 쓰거나 바꾸지 않았다. 단언이 보는 AC 의 뜻·TC-ID 앞머리·`it` 이름은 그대로다(`checkout-screen.test.tsx` 에 `expectOpenFlowElements` 인자 `product` 를 더한 것이 유일한 모양 변경)<br>테스트 이름: 제목 0개 변경(`it` 이름 문자열을 고치지 않았다)<br>케이스 판단: 시나리오 0개 추가·케이스 0개 추가. 기대값이 구현 상수에서 나오는 꼴은 ADR-0029 2.9 가 정한 대가이고 이 문서 5절 트레이드오프에 적었다<br>주석 문체: 직역·의인화·자리 0건(더한 주석은 `epic-20261102/support/copy.ts` 의 `KO_LEGAL_COPY` 한 줄뿐) |
| 5b | V3 충족 · integration/widget: 위 5a 와 같은 실행(fortune-calendar 두 루트 포함) 702건 통과, 실패 0. 5b 파일: `I0/fortune-calendar/support/b08-week-deep.ts`·`b11-deep-reading.ts`·`b21-kept.ts`·`W0/fortune-calendar/support/group-canonical.ts` | skip: 인수 시험 지원 모듈뿐이고 `apps/web` 심볼은 읽기만 한다 | 판별자: 5a 행의 한 줄 일부러 틀린 글자 실험으로 상수 식이 실제 단언에 쓰인다는 것을 확인했다. 이 batch 에서 따로 돌리지는 않았다 | 테스트: 미작성 — 정본 문구 상수의 출처만 바꿨고 새 판정·케이스가 없다<br>테스트 이름: 제목 0개 변경<br>케이스 판단: 시나리오 0개 추가·케이스 0개 추가<br>주석 문체: 직역·의인화·자리 0건(더한 주석은 `b08-week-deep.ts` 의 `WEEK_DEEP_NOW` 한 줄뿐) |
| 5c | V3 충족 · integration/widget: 위 5a 와 같은 실행 702건 통과, 실패 0. 5c 파일: `W0/fortune-calendar/checkout-screens.test.tsx`·`I0/fortune-calendar/lotto-copy-ban.test.ts`. 두 파일 모두 `periodCheckoutMessagesKo` 를 이미 import 하고 있었다 | skip: 인수 시험 파일뿐이고 `apps/web` 심볼은 읽기만 한다 | 판별자: 5a 행의 한 줄 일부러 틀린 글자 실험(5c 파일에서는 따로 돌리지 않음) | 테스트: 미작성 — 기대값 출처만 바꿨고 새 판정·케이스가 없다<br>테스트 이름: 제목 0개 변경<br>케이스 판단: 시나리오 0개 추가·케이스 0개 추가<br>주석 문체: 직역·의인화·자리 0건(더한 주석은 두 파일 머리의 출처 한 줄씩) |
| 5d | V3 충족 · integration/widget: `corepack pnpm test integration_test/acceptance/fortune-calendar test/acceptance/fortune-calendar --reporter=json --outputFile=/tmp/epic-20261104-0q-b5d.json` 222건 전부 통과(`numFailedTests` 0). 주석 정리 파일이 속한 디렉토리(epic-20261102·result-expectation-gap·e2-e3-54-23 두 루트) 278건도 통과(실패 0). 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104` 가 `GATE_VERIFY_RESULT=green checks=5`. 고친 파일 24개(`git diff --stat` 105줄 추가·74줄 삭제, 이 문서 제외)와 줄별 출처는 N절 3 표. 해당 없음 묶음과 확인 필요 셋은 같은 표 | skip: 인수 시험 파일뿐이고 `apps/web` 심볼은 읽기만 한다(export 변경 0). worktree 에서 graphify MCP 도 막힌다 | 판별자: `I0/fortune-calendar/kept-all-left.test.ts` 92행 `KEPT_TITLE` 을 일부러 틀린 글자로 바꿔 돌리자 해당 시험 1건이 실패했고(`numFailedTests` 1) 상수 식으로 되돌린 뒤 92행이 `KEPT_PANEL_MESSAGES_KO.title(2027)` 임을 Grep 으로 확인했다 | 테스트: 미작성 — 앞 에픽 인수 시험의 문장 기대값과 영역 고르는 제목 인자 출처를 글자에서 운영 상수 import 로 바꿨고 새 판정·케이스는 없다. 단언이 보는 AC 의 뜻·TC-ID 앞머리·`it` 이름은 그대로다. 기대값 출처를 바꾼 시험 파일(결함 종류: 문장 글자 고정): `integration_test/acceptance/fortune-calendar/group-deep-year-tips.test.ts`·`group-new-year-buy.test.ts`·`group-pre-open-refund.test.ts`·`group-solo-no-buy.test.ts`·`kept-after-delete.test.ts`·`kept-all-left.test.ts`·`kept-unopened-deleted.test.ts`·`luck-deep-kept.test.ts`·`non-korean-hidden.test.ts`·`period-return-notice.test.ts`·`week-duplicate-start.test.ts`·`week-past-weeks.test.ts`·`week-pre-open-refund.test.ts`·`week-restart-stores.test.ts`·`year-past-years.test.ts`·`year-pre-open-refund.test.ts`, `test/acceptance/fortune-calendar/period-open-area.test.tsx`<br>테스트 이름: 제목 0개 변경(`it`·`describe` 이름 문자열을 고치지 않았다)<br>케이스 판단: 시나리오 0개 추가·케이스 0개 추가. `group-new-year-buy` 의 「없어야 한다」 단언 둘만 값 출처를 상수로 바꿨고 뜻(새해 구매 버튼 없음)은 같다. 기대값이 구현 상수에서 나오는 꼴은 ADR-0029 2.9 가 정한 대가다<br>주석 문체: 직역·의인화·자리 0건(더한 주석은 상수 출처 한두 줄과 지원 모듈 머리 주석 정리 여섯 파일) |
| 6 | V1 충족 · integration/widget: `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json` (head 093c55cd) 에서 이 task 의 시험 32건 중 실패 31건이 모두 `AssertionError` 이고 `Cannot find module`·`SyntaxError`·`TypeError`·`ReferenceError`·`timed out` 실패는 0건(그 낱말은 통과한 `env:` 시험 이름에만 있다). TC-033 은 실제 골든 견줌 1건 통과, 견본 둘은 `diffSelectionSnapshots` 스텁 빈 배열로 실패<br>V2 충족 · static: Grep `TC-epic-20261104-[0-9]{3}` 를 `{test,integration_test}/acceptance/epic-20261104/task{3,4,6}-*` 에 돌린 집합이 030·031·032·033·035·036·037·043·044·045·046 으로 `authors` 와 같다. 골든 둘의 `source_commit` 7eb59099 는 `git merge-base --is-ancestor 7eb59099… origin/main` 종료 코드 0<br>V3 충족 · integration/widget: base(67d90e96, `.worktrees/wt-epic-20261104-TASK-0q-base`) 1034건 모두 통과 · head 1066건 = 1034 + 이 task 새 시험 32, 통과 1035 = base 통과 1034 + TC-033 1건. 실패 31건 이름이 모두 `TC-epic-20261104-` 로 시작해 앞 에픽 회귀 0<br>V4 충족 · static: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104` → `GATE_VERIFY_RESULT=green checks=5 sha=093c55cd`. 이 task 가 더하거나 고친 파일은 모두 `acceptance` 경로라 CIC-0001 테스트 명령의 `--exclude '**/acceptance/**'` 에 걸려 실행 목록에 없다<br>V5 충족 · static: `git diff --name-only origin/epic/epic-20261104...HEAD` 43줄이 모두 `test/acceptance/`·`integration_test/acceptance/` 또는 이 문서 | skip: 실행·기록 batch 라 코드 변경 없음 | 해당 없음(기록 batch) | 테스트: 미작성 — 확인 실행만 했다<br>테스트 이름: 제목 0개 변경<br>케이스 판단: 시나리오 0개 추가<br>주석 문체: 해당 없음 |

## N. Notes

### 1. TC 별 시험 설계 (실패 값은 지금 epic root 스텁 기준)

공통: 픽스처는 `I/support/fixtures.ts` 의 `createResult(P1)`·`createLockedMatch()`·`seedBoughtResult` 를 쓴다. 문맥은 `I/support/context.ts` 이고 시각은 `T_OLD()`·`T_NEW()` 이며 jsdom 은 `W/support/shared.ts` 다.

- TC-036 (`I/task3-pastel.test.ts`): (1) 견본 `svgPaintColors('<svg><rect fill="#B4475F"/><path stroke="none" style="fill:#000080"/><stop stop-color="rgb(0,0,0)"/><g fill="currentColor"/></svg>')` 를 정렬해 `['#000080','#b4475f','rgb(0,0,0)']` 와 견준다(스텁 `[]` 라 여기서 AssertionError). (2) `apps/web/app/globals.css` 를 `cssThemeTokens` 에 넣어 `PASTEL_TOKENS` 열마다 정규화한 이름(A8)의 값이 같은지 본다(스텁 `{}`). (3) `TYPE_KEYS` 32개와 `TYPE_EMBLEM_MANIFEST_PATH` 파일(없으면 `{}`)의 키 집합이 같은지 본다. (4) 유형마다 `typeEmblemPath` 경로가 서로 다르고 `apps/web/public` 아래 SVG 의 `svgPaintColors` 가 1개 이상이며 모두 `pastelTokenValues()` 안이고 sha256 이 매니페스트와 같은지 본다.
- TC-037 (같은 파일): (1) 시험 안 `findColorLiterals` 가 견본 `color: '#ffffff'` 와 `background: 'rgb(1,2,3)'` 를 각각 잡는지 먼저 본다(`#` 뒤 3·4·6·8 자리 16진과 `rgb(`·`rgba(`·`hsl(`·`hsla(` 와 `color|background|backgroundColor|borderColor|fill|stroke` 값의 CSS 이름 색). (2) `fetchOgImageForTest('result', 결과 id)` 와 `('match', 궁합 id)` 가 200·`image/png`·1200×630 인지 본다(스텁 `{status:0}`). (3) `apps/web/app/[locale]/{result,match}/[id]/opengraph-image.tsx` 두 파일에 색 리터럴 0개와 `PASTEL_TOKENS`·`typeEmblemPath` import 가 있는지 본다(지금 파일은 옛 색이라 실패).
- TC-032 (`I/task4-copy.test.ts`): `ADVICE_TERMS` 24개(context/TASK-4.md 4절 순서)를 시험 안에 둔다. 견본 넷을 `findInvestmentAdvice(..., INVESTMENT_ASSET_TERMS, ADVICE_TERMS)` 로 판정한다(스텁은 늘 false 라 첫 true 견본에서 실패). 이어 `listMoneySentences()` 가 비지 않고 서로 다른 `source` 가 둘 이상인지와 true 문장 0개인지 본다(미결 사안 3).
- TC-035 (같은 파일): `docs/conventions.md` 를 읽어 A7 대로 7절을 자르고 비지 않았는지와 「섞어 쓴다」 0번과 「화면」+「해요체」 줄과 「약관」+「합니다체」 줄을 본다. 7절 161행에 「섞어 쓴다」가 있어 둘째 단언에서 AssertionError 가 난다.
- TC-033 (`W/task4-selection-golden.test.ts` `it` 넷): (가) 견본 쌍 하나는 `texts` 글만 바꿔 `field: 'text'` 1건이어야 한다. (나) 다른 쌍은 `type32` 만 바꿔 `field: 'other'` 1건이어야 한다(스텁 `[]` 라 둘 다 실패). (다) 두 골든 `snapshots` 의 `other` 가 0건이고 결과 수와 `referenceTime` 이 같다(스텁에서도 green).
- TC-030 (`I/task6-copy-all.test.ts`): 첫 줄에서 `assertLegalCopy()`·`assertInviteCopy()` 를 부른다(스텁에서 여기서 실패). 본문은 견본 여섯(합쇼체 넷 1건씩 해요체 셋 0건)과 목록이 비지 않음과 법 고지 글이 목록에 있음과 `LEGAL_BODY_SOURCES` 가 목록에 없음과 허용 목록을 뺀 위반 0건과 허용 항목의 `reason`·옛 판 식별자를 본다. 식별 규칙은 가정이라 TASK-4 가 `source` 이름을 정하면 맞춘다.
- TC-031 (같은 파일 `vi.setConfig({ testTimeout: 120_000 })`): 가드로 `screenTextForTest('result', …)` 글에 `type_name` Key 글이 들어 있는지 먼저 본다(스텁 `''` 라 여기서 AssertionError). 이어 `loadCopyReview83()` 83행·`id` 중복 0·`before` 비지 않음·`screen` 유효를 보고 행마다 화면 글에 `before` 가 없는지 본다(있으면 `id` 를 메시지에). 픽스처는 result→P1 결과 · match→잠긴 궁합 · invite→초대 · receipt→`seedBoughtResult(…, null)` · 그 밖은 `route` 다.
- TC-046 (`I/task6-loading.test.ts` `vi.setConfig({ testTimeout: 15_000 })`): `streamRouteForTest({ …, storeDelayMs: 2000 })` 를 다섯 번 부른다(result·checkout luck-deep·checkout match-deep·invite·match). `firstChunkAtMs` 1000 미만과 첫 조각 `JSDOM` 의 로딩 Key 요소 `role="status"` 와 글 넷과 유형 이름·가격·결과 id 없음과 `fullHtml` 본문 Key 를 본다. 스텁은 시간 단언이 서고 로딩 Key 존재 단언에서 AssertionError 가 난다.
- TC-043 (`W/task6-events.test.tsx`): 머리에서 `assertGa4HeadAlive()` 후 `installGa4()`. 첫 줄 `assertResultCopy(); assertGuideCardCopy()`. 결과(`resultPageElement('ko', id)`)와 잠긴 궁합 렌더에서 `checkout_view` 0건 · `result_view` 1건. `03.guide_button` 의 `href` 로 `checkoutPageElement({ …, now: T_NEW() })` 를 렌더해 `checkout_view` 1건. 동의 후 `pay_button` 누름에서 `purchase_button_click` 이 결제 대행 대역보다 먼저(epic-20261102 `checkout-events.test.tsx` 189행 TC-025 방식). 스텁은 결제 화면이 빈 렌더라 `checkout_view` 단언에서 실패한다.
- TC-044 (같은 파일): P1 로 TASK-5 몫 TC-040·041·042 흐름을 다시 돈다. `granted` 판에서 새 이벤트 다섯이 각 1건 이상이고 사용자 정의 키가 `section|role|state|method` 안이다. 호출 `JSON.stringify` 에 생년월일·`08:30`·`서울`·`별빛테스트` 와 id 셋이 0번이다. `denied` 판은 이벤트와 gtag.js 요청 0건이다. `sanitizeEventParams` 견본 둘은 `{ role: 'guest' }` 와 null 이다. 스텁은 이벤트가 없어 1건 이상 단언에서 실패한다.
- TC-045 (같은 파일): `installGa4Blocked('throws')` 와 `installNetworkRecorder('fail')` 를 둔다. 차단 판이 gtag.js 요청 실패를 1건 이상 기록했는지 먼저 본다. 펼침 · 초대 제출 뒤 궁합 1건과 300ms 안 `location.assign` · `share_copy` 클립보드 · `03.guide_button` 뒤 `04.checkout_block` 을 본다. 스텁은 `04.checkout_block` 단언에서 실패한다.

### 2. 골든 모양과 추출

- `selection-base.before.json`: `{ "source_commit", "extracted_by", "baseCommit", "referenceTime", "snapshots": {…} }` 꼴이다. 앞 둘 밖은 원천 커밋 `selection-base.json` 그대로다(키 순서·2칸 들여쓰기·끝 개행). 추출은 `snapshots` 키가 `SELECTION_FIXTURE_INPUTS` id 39개와 같은지 확인한 뒤 쓴다. 원천 커밋 골든의 `baseCommit` 이 `3bb78658…` 인 것은 그 골든을 마지막으로 다시 뽑은 커밋이라 그대로 둔다.
- `sales-off.json`: `{ "source_commit", "extracted_by", "cases": [ { "edition": "en" | "ko-foreign", "screen": "result" | "match", "paidSlotPresent": boolean, "noticeKey": string | null, "noticeText": string | null, "inputs": {…} } ] }` 네 건이다. 처음에는 `renders`·`variant`·`slot_present` 모양으로 뽑았다가 TASK-0p 가 먼저 머지한 TC-014(`integration_test/acceptance/epic-20261104/task5-entry.test.ts`)가 `{ cases: [{ edition, screen, paidSlotPresent, noticeKey }] }` 를 읽는 것을 보고 그 모양으로 다시 뽑았다(값은 같다). `paidSlotPresent` 는 결과는 `ux.result_expectation_gap.01.paid_slot` 의 있음이고 궁합은 원천 커밋 결제 구획 자리 요소(`ux.global_launch.03.offer_area`)의 있음이다. `noticeKey` 는 안 문장과 글자가 같은 사전 값의 경로다. `getMessages(locale)` 값이면 점 경로 그대로, `i18n/sale.json` 값이면 `sale.<언어>.<경로>` 다.
- TC-014 와 어긋나는 점(미결): 판매 안내 문장 「지금 계신 나라에서는 유료 상품을 살 수 없어요…」 는 `getMessages(locale)` 에 없고 `i18n/sale.json` 의 `ko.unavailableNotice` 에만 있다. 그래서 `ko-foreign` 두 행의 `noticeKey` 는 `sale.ko.unavailableNotice` 다. TC-014 는 `noticeKey` 를 `getMessages(locale)` 안에서만 풀어 이 값을 못 찾는다(문자열 `undefined` 가 된다). 구현이 맞아도 `ko-foreign` 행에서 TC-014 가 실패하므로 TC-014 의 읽는 줄을 `sale.json` 경로도 풀게 고쳐야 한다. 그 파일은 TASK-0p 몫이라 이 task 는 고치지 않았다.

### 3. 앞 에픽 인수 시험 맞춤 표

「바꿀 꼴」의 `now` 는 `new Date()` 다(A10). 줄 번호는 epic root(2026-11-13) 기준이다. `I0/` = `integration_test/acceptance/` · `W0/` = `test/acceptance/` 다.

| 파일 | 줄 | 현재 단언 | 바꿀 꼴과 기대값 출처 상수 | 상태 |
|---|---|---|---|---|
| `I0/epic-20261102/support/copy.ts` | 19 · 24~26 | `HOME_COPY.ko` introTitle 과 카드 셋 name·desc 글자 | 고침(5a): `"생년월일 하나로 네 가지 운세를 겹쳐 봐요"`·카드 셋 name·desc → `@/components/home/messages` 의 `HOME_MESSAGES_KO.introTitle`·`HOME_MESSAGES_KO.cards.{personal,group,match}.{name,desc}` (정적 import 로 깨지지 않음) | 고침 |
| 같은 파일 | 65~67 | `FOLD_COPY` toggleClosed·toggleOpen·heading1 | 고침(5a): `"결제 전 안내 더 보기"`·`"결제 전 안내 접기"`·`"상품 제공 방법"` → `@/components/open-step/checkout-messages` 의 `CHECKOUT_FOLD_MESSAGES_KO.foldOpen`·`foldClose`·`deliveryMethodHeading` | 고침 |
| 같은 파일 | 68 · 74 | `FOLD_COPY` paragraph1·paragraph3 합쇼체 글자 | 고침(5a): 합쇼체 두 글 → `@/components/open-step/legal-editions` 의 `getCheckoutLegalMessages("ko", "luck-deep", new Date()).deliveryMethod`·`.anyoneOpensNotice`(파일 머리 `KO_LEGAL_COPY` 한 번 계산) | 고침 |
| 같은 파일 | 15 · 71 · 79 | `RESTRICTION_SENTENCE`·paragraph2·`CHECKOUT_CONSENT_LABEL` | 법정 문장 목록과 글자가 같다는 단언의 기대값(AC-epic-20261102-015 후보) | CR 대기 |
| `I0/epic-20261102/env.test.ts` | 151 | `RESTRICTION_SENTENCE` 글자 | 위 15행과 함께 둔다 | CR 대기 |
| `I0/epic-20261102/checkout-layout.test.ts` | 127 · 148~159 · 171~172 | 제한 사실 문장 글자와 `split.restriction` 일치(TC-017 후보) | 승인 뒤 `splitWithdrawalNotice(getCheckoutLegalMessages(…).withdrawalNotice).restriction` | CR 대기 |
| `W0/epic-20261102/golden-unchanged.test.tsx` | 63 · 93 | 제한 사실 글자와 동의 칸이 골든 `consent_label` 과 같음(TC-018 후보) | 승인 뒤 `getCheckoutLegalMessages(…).consentLabel` | CR 대기 |
| `I0/result-expectation-gap/support/copy.ts` | 19 · 20 · 22 | `LAYOUT_KO` fortuneSummaryTitle·personalityTitle·birthTimeNotice 글자 | 고침(5a): `"올해의 운세"`·`"성격 설명"`·`"출생 시각을 넣지 않아 …"` → `@/components/result-layout/messages` 의 `RESULT_LAYOUT_MESSAGES_KO.fortuneSummaryTitle`·`personalityTitle`·`birthTimeNotice`. `loading`(21행)은 대상 밖이라 글자로 둔다 | 고침 |
| 같은 파일 | 34~36 · 38 · 39 | `REACTION_KO` yes·no·saved·processing·errorServer 글자 | 고침(5a): `"맞다"`·`"아니다"`·`"저장됨"`·`"처리하는 중…"`·`"처리하지 못했어요. 다시 눌러 주세요."` → `@/components/reactions/messages` 의 `REACTION_MESSAGES_KO.yes`·`no`·`saved`·`processing`·`errorServer`. 지시문의 `REACTION_MESSAGES.ko` 는 이 저장소에 없고 이름은 `REACTION_MESSAGES_KO` 다 | 고침 |
| `I0/result-expectation-gap/env.test.ts` | 112~122 | `diffCopy` 시험이 `LAYOUT_KO` 글자를 기대 메시지로 쓴다 | 고침(5a): 기대 메시지의 `"올해의 운세"`·`"성격 설명"` → 템플릿 글자로 `LAYOUT_KO.fortuneSummaryTitle`·`LAYOUT_KO.personalityTitle`(위 `RESULT_LAYOUT_MESSAGES_KO`) 값을 끼운다. 실제 칸 `"성격"` 은 일부러 다른 값이라 글자 유지 | 고침 |
| `I0/e2-e3-54-23/support/copy.ts` | 73~75 · 77 · 78 | `REACTION_COPY_EXPECTED.ko` 글자 | 고침(5a): yes·no·saved·progress·errorServer 글자 → `REACTION_MESSAGES_KO.yes`·`no`·`saved`·`processing`(칸 이름 progress)·`errorServer`(`@/components/reactions/messages`) | 고침 |
| `I0/e2-e3-54-23/task5-timing-block.test.ts` | 184 | 반응 단추 글자 `"맞다"`·`"아니다"` | 고침(5a-2): `"맞다"`·`"아니다"` → `REACTION_COPY_EXPECTED.ko.yes`·`.no`(`./support/copy`, 위 행의 `REACTION_MESSAGES_KO` 값). import 한 줄에 `REACTION_COPY_EXPECTED` 를 더했다 | 고침 |
| `W0/open-to-unlock/checkout-screen.test.tsx` | 152 | 제한 사실 문장 글자 `…환불할 수 없습니다` | 고침(5a): `"열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다"` → `splitWithdrawalNotice`(`@/components/open-step/checkout-messages`)`(getCheckoutLegalMessages("ko", product, new Date()).withdrawalNotice).restriction`(`@/components/open-step/legal-editions`). 상품을 알아야 해서 `expectOpenFlowElements` 에 `product` 인자를 더하고 호출 한 곳(174행)을 맞췄다. 마침표를 포함한 문장으로 견주는 꼴이 되었고 지금 판에서 green 이다 | 고침 |
| `I0/fortune-calendar/support/b08-week-deep.ts` | 44 · 68~79 | 이번 주 상세 문구 글자 | 고침(5b): 44행 제목과 68~79행(title·intro·contents·buyButton·tocHeading·preOpenNotice·openNotice·openButton·opening·errorServer·errorOffline·paidNotice) → `@/components/fortune-calendar/messages` 의 `periodDeepMessagesKo("week-deep", "2026-10-12", true)`(`title`·`notBought.{intro,contents,buyButton}`·`preOpen.*`·`paidNotice`). 80~81행 `pastHeading`·`pastItem` 은 대상 줄 밖이라 글자로 둔다 | 고침 |
| `I0/fortune-calendar/support/b11-deep-reading.ts` | 150~158 · 164~172 | 이번 주·올해 상세 문구 글자 | 고침(5b): `WEEK_DEEP_CANON` 과 `yearDeepCanon(year)` 의 title·intro·buyButton·preOpenNotice·openNotice·errorServer·errorOffline·paidNotice → `periodDeepMessagesKo("week-deep", "2026-10-12", true)`·`periodDeepMessagesKo("year-deep", String(year), true)` 같은 칸. `COMMON_PRE_OPEN`(목차·열어보기·여는 중…)은 대상 밖이라 글자로 둔다 | 고침 |
| `I0/fortune-calendar/support/b21-kept.ts` | 43 · 46 · 47 · 54~57 | 그룹 상세 문구와 `KEPT_TOC` 「축별 점수」「축별 풀이」 | 고침(5b): 43행 title → `KEPT_PANEL_MESSAGES_KO.title(2027)`, 46·47행 → `KEPT_PANEL_MESSAGES_KO.reasonNotice("deleted"/"left")`(`group-messages`), 54~56행 → `periodDeepMessagesKo("group-deep", "2027", true)` 의 `paidNotice`·`preOpen.preOpenNotice`·`preOpen.openNotice`, 57행 「축별 점수」「축별 풀이」 → 같은 값의 `notBought.contents[0]`·`[1]`. 「같이 일하는 요령」은 대상 밖이라 글자로 둔다 | 고침 |
| `W0/fortune-calendar/support/group-canonical.ts` | 49 · 66 · 67 | `deepTitle`·`confirmKeptLeave`·`confirmKeptDelete` 글자 | 고침(5b): `"내 기준 그룹 상세"`·`"산 그룹 상세는 나간 때의 동료로 …"`·`"… 지운 때의 동료로 …"` → `@/components/fortune-calendar/group-messages` 의 `GROUP_PAGE_MESSAGES_KO.deepTitle`·`confirmKeptLeave`·`confirmKeptDelete` | 고침 |
| `W0/fortune-calendar/checkout-screens.test.tsx` | 129~130 · 142~210 | `WITHDRAWAL_NOTICE` 와 `CASES[].canonical` 의 productName·description·deliveryMethod·withdrawalNotice·openNotice·consentLabel 글자 | 고침(5c): `WITHDRAWAL_NOTICE` 상수를 없애고 `CASES[].canonical` 의 productName·description·deliveryMethod·withdrawalNotice·openNotice·consentLabel 글자 → 파일 머리 `WEEK_COPY`·`YEAR_COPY`·`GROUP_COPY`(`periodCheckoutMessagesKo("week-deep","2026-10-12")`·`("year-deep","2026")`·`("group-deep","2026")`, `@/components/fortune-calendar/messages`) 같은 칸. price·target·headings·payButton 은 글자 유지 | 고침 |
| `I0/fortune-calendar/lotto-copy-ban.test.ts` | 69~84 | `CHECKOUT_CANON` 열한 칸 글자 | 고침(5c): productName·description·deliveryMethod·withdrawalNotice·openNotice·consentLabel 여섯 칸 글자 → `WEEK_CHECKOUT_COPY = periodCheckoutMessagesKo("week-deep", "2026-10-12")` 같은 칸. target·price·deliveryMethodHeading·withdrawalHeading·payButton 다섯 칸은 글자 유지(위 checkout-screens 와 같은 기준) | 고침 |
| `I0/fortune-calendar/*.test.ts` | 54파일(Grep `상세\|축별\|내 기준` 286줄) | 「이번 주 상세」「올해 상세」「그룹 상세」「축별」 글자 | 아래 5d 행들. 줄 286개 가운데 단언 기대값·영역 고르는 제목 인자 약 40줄을 고쳤고 나머지는 해당 없음이다 | 고침(5d) |
| `I0/fortune-calendar/period-return-notice.test.ts` | 105 · 202 · 238 · 241 · 281 · 283 · 360 · 391 · 393 | 이번 주 결제 확인 문구·제목 둘(이번 주·10월 12일 주)·올해 상세 제목·올해 결제 확인 문구 글자 | 고침(5d): `WEEK_DEEP_CANON.paidNotice`·`.title`, `periodDeepMessagesKo("week-deep","2026-10-12",false).title`, `yearDeepCanon(2026).title`·`.paidNotice`(`support/b11-deep-reading`·`@/components/fortune-calendar/messages`). 파일 머리에 상수 넷(`WEEK_PAID_TEXT`·`WEEK_TITLE_NOW`·`WEEK_TITLE_PAST`·`YEAR_2026_CANON`)을 두고 import 한 줄 추가. 202행 기대값은 실제 값과 같은 상수라 자기 자신과 견주는 꼴이다(ADR-0029 2.9) | 고침 |
| `I0/fortune-calendar/non-korean-hidden.test.ts` | 222 · 248~253 | 이번 주 상세·올해 상세 제목(영역 고르는 인자 여섯과 기대값 둘) | 고침(5d): `WEEK_DEEP_CANON.title`·`yearDeepCanon(2026).title`(`weekTitle`·`yearTitle` 두 상수로 한 번 읽음). import 에 둘 추가 | 고침 |
| `I0/fortune-calendar/week-past-weeks.test.ts` | 62 · 63 | 제목 상수 `"이번 주 상세"`·`"10월 12일 주 상세"` | 고침(5d): `periodDeepMessagesKo("week-deep", WEEK, true/false).title`. 머리 주석의 「UXDR-0005 표의 글자 그대로다」도 사실대로 고침 | 고침 |
| `I0/fortune-calendar/week-{restart-stores,duplicate-start,pre-open-refund}.test.ts` | 151 · 234 · 132 | `deepAreaOf(..., "이번 주 상세")` 제목 인자 | 고침(5d): `WEEK_DEEP_CANON.title` (이미 import 한 정본) | 고침 |
| `I0/fortune-calendar/{luck-deep-kept,year-past-years,year-pre-open-refund}.test.ts` | 138·140 · 115·116·123·132·133 · 116·126 | `deepAreaOf`·`textsInDeepArea` 의 「<해>년 올해 상세」 제목 인자 | 고침(5d): `yearDeepCanon(<해>).title`(year-pre-open-refund 는 이미 있는 `CANON.title`) | 고침 |
| `I0/fortune-calendar/group-pre-open-refund.test.ts` | 81~84 | 제목·목차(축별 점수·축별 풀이)·열기 전 안내·열기 고지 글자 | 고침(5d): `GROUP_PAGE_MESSAGES_KO.deepTitle`, `periodDeepMessagesKo("group-deep","2027",true)` 의 `notBought.contents[0]`·`[1]`·`preOpen.preOpenNotice`·`.openNotice`. 「같이 일하는 요령」은 대상 밖이라 글자 | 고침 |
| `I0/fortune-calendar/kept-unopened-deleted.test.ts` | 91~94 | 열기 전 안내·열기 고지·목차·남은 판 제목 글자 | 고침(5d): 위 행과 같은 `GROUP_DEEP_2027` 칸과 `KEPT_PANEL_MESSAGES_KO.title(2027)` | 고침 |
| `I0/fortune-calendar/group-new-year-buy.test.ts` | 90 · 113 | 새해 그룹 상세 구매 버튼 글자(보이는 단언 하나와 없다는 단언 둘이 같은 상수를 씀)·남은 판 제목 | 고침(5d): `periodDeepMessagesKo("group-deep","2028",true).notBought.buyButton`, `KEPT_PANEL_MESSAGES_KO.title(2027)`. 「없어야 한다」 단언 둘(161·176행 `html.includes`)은 값만 상수로 바뀌고 뜻은 같아 고쳤다. 가격이 없던 글자 대신 가격 포함 버튼 글을 쓴다 | 고침(판단) |
| `I0/fortune-calendar/group-deep-year-tips.test.ts` | 87 · 147 | 그룹 상세 제목·2028 구매 버튼 글자 | 고침(5d): `GROUP_PAGE_MESSAGES_KO.deepTitle`, `periodDeepMessagesKo("group-deep","2028",true).notBought.buyButton` | 고침 |
| `I0/fortune-calendar/group-solo-no-buy.test.ts` | 70 | `BUY_LABEL` 그룹 상세 구매 버튼 글자 | 고침(5d): `periodDeepMessagesKo("group-deep","2027",true).notBought.buyButton` | 고침 |
| `I0/fortune-calendar/kept-all-left.test.ts` | 92 | 남은 판 제목 | 고침(5d): `KEPT_PANEL_MESSAGES_KO.title(2027)`. revert-to-red 로 쓴 파일(아래 6절) | 고침 |
| `I0/fortune-calendar/kept-after-delete.test.ts` | 91 · 93 · 124 | 남은 판 제목·까닭 문장 글자 | 고침(5d): `KEPT_PANEL_MESSAGES_KO.title(2027)`·`.reasonNotice("deleted")` | 고침 |
| `W0/fortune-calendar/period-open-area.test.tsx` | 75 · 79 · 83~84 · 113 · 117~118 · 137 · 141~142 · 145~146 | `CASES` 의 목차(이번 주·그룹 앞 둘)와 열기 전 안내·오류·열기 고지(그룹 상세 포함) 글자 | 고침(5d): `WEEK_DEEP`·`YEAR_DEEP`·`GROUP_DEEP`(`periodDeepMessagesKo` 기준 주·해) 의 `notBought.contents`·`preOpen.{preOpenNotice,openNotice,errorServer,errorOffline}`. 「올해의 큰 흐름」 목차와 목차 머리말·열어보기·여는 중은 글자 | 고침 |
| `W0/fortune-calendar/support/group-canonical.ts` | 48 | `peersHeading` 「내 기준 동료 궁합」(5b 가 49·66·67 만 고쳤다) | 고침(5d): `GROUP_PAGE_MESSAGES_KO.peersHeading`. 머리 주석의 「정본은 구현을 읽어 만든 값이 아니라」도 사실대로 고침 | 고침 |
| `I0/epic-20261102/support/copy.ts`·`I0/result-expectation-gap/support/copy.ts`·`I0/e2-e3-54-23/support/copy.ts`·`I0/fortune-calendar/support/{b08-week-deep,b11-deep-reading,b21-kept}.ts` | 머리 주석 | 「구현 상수를 읽어 만들지 않는다」「글자 그대로 옮겼다」 등 이제 사실이 아닌 문장 | 고침(5d, 주석만): 어느 칸이 운영 상수에서 읽고 어느 칸이 글자인지 적었다. 코드 줄은 건드리지 않았다 | 고침 |
| `I0/fortune-calendar/` 나머지 파일(`refunded-hidden`·`week-buy-state`·`week-leak-guard`·`support-*`·`kept-{peer-removed,left-peer-removed,leave-peer-removed,after-leave-*}`·`group-{leave,all-left,late-join-share,deep-viewer-scope,deep-leak-guard,deep-year-axes,non-member-view,store-failure,simple-year-line}` 등) | — | `it`·`describe` 이름, 머리·줄 주석, 진단 메시지 문자열, `buildPeriodForbidden("이번 주 상세", …)`·`orderName: "이번 주 상세"` 같은 시험 입력 이름표, `support-render` 의 env 픽스처 HTML, Key 이름 | 해당 없음(단언 기대값이 아님). `peerLabel(1)`·`KEPT_CANON.memberLabel1` 처럼 이미 지원 모듈 상수를 쓰는 줄도 해당 없음 | 해당 없음 |
| `W0/fortune-calendar/checkout-screens.test.tsx` | 193 | `target: "대상: 이 그룹의 내 기준 · 2026년"` | 5c 가 price·target·headings·payButton 은 글자로 두기로 했다. 5d 에서도 바꾸지 않았다 | 확인 필요(`target` 칸이 이 에픽에서 바뀌면 5c 판단과 함께 다시 본다) |
| `W0/fortune-calendar/support/group-canonical.ts` | 17·33·47 등 | 「직장 동료와 궁합 보기」「직장 그룹 궁합 초대」「우리 직장 그룹」(TASK-4 E7·G9 가 가리키는 그룹 기능 이름) | `상세\|축별\|내 기준` Grep 밖이라 5d 가 건드리지 않았다. 5b 도 이 줄은 목록에 없었다 | 확인 필요(G9 가 이 이름을 바꾸면 `GROUP_PAGE_MESSAGES_KO` 에서 읽는 꼴로 고쳐야 한다) |
| `I0/fortune-calendar/support/b08-week-deep.ts` | 83 | `pastHeading: "지난 주 상세"` | 5b 판단대로 글자 유지(대상 줄 밖) | 확인 필요(E4 가 「지난 주 상세」도 바꾸면 `WEEK_DEEP_NOW.pastHeading` 으로) |
| `I0/result-expectation-gap/page-order.test.ts` | 100 · 164 | TC-001(본문 첫 요소가 운세 요약)과 TC-003(처음 구획 제목만) | 새 순서·새 펼침(AC 뜻이 바뀐다) | CR 대기 |
| `I0/result-expectation-gap/page-paid-slot.test.ts` | 213 | TC-007(리포트 자리가 바뀌기 전과 같음) | 새 고지·요소(AC 뜻이 바뀐다) | CR 대기 |
| 같은 파일 | 128 · 191 · 255 · 271 | 옛 Key `01.paid_checkout_entry` 요소 수·읽기 | `03.guide_button` | 구현 뒤 고침 |
| `I0/result-expectation-gap/head-checks.ts` | 23 · 74 | 옛 Key 목록·이름 | `03.guide_button` | 구현 뒤 고침 |
| `I0/result-expectation-gap/page-render.ts` | 98 · 102 | 골든 비교 전 옛 Key 속성을 지운다 | 결제 구획이 걷히므로 그 줄 삭제 | 구현 뒤 고침 |
| `I0/e2-e3-54-23/support/keys.ts` | 42 · 46 | `PAID_CHECKOUT_ENTRY_KEY` 옛 Key | `ux.epic_20261104.03.guide_button` | 구현 뒤 고침 |
| `I0/e2-e3-54-23/task5-result-view.test.ts`와 `task5-timing-block.test.ts` | 확정 필요 | `timing_block` 이 결제 안내 뒤 바로 다음이라는 자리 단언 | 새 순서(접힌 구획 목록 뒤) | 구현 뒤 고침(줄은 5d 첫 단계에서 Grep) |
| `W0/epic-20261102/__golden__/checkout-{text,flow}.{luck,match}-deep.ko.json` 넷 · `W0/result-expectation-gap/__golden__/paid-slot.unpurchased.ko.html` · `W0/fortune-calendar/__golden__/result-r-x.closed.html` · `W0/seo-geo-aeo/__golden__/private-{result,match}.ko.html` 둘 | — | 바뀌기 전 화면의 글과 HTML 통째(읽는 시험 `golden-unchanged`·`golden-changed`·`paid-slot-golden` 포함) | 구현 뒤 결제·결과 화면에서 다시 뽑기 | 구현 뒤 고침 |
