<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-25
last-reviewed: 2026-11-25
status: done
epic-key: result-expectation-gap
task-id: TASK-29
deps: [TASK-0m]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-result-expectation-gap-003, TC-result-expectation-gap-004]
tested-by: [TC-result-expectation-gap-005]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-29.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-28.md
  - .planning/epics/result-expectation-gap/tasks/TASK-27.md
  - .planning/epics/result-expectation-gap/tasks/TASK-30.md
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-29-32500618f16e
---

# TASK-29: TC-result-expectation-gap-003·004 를 Q-40 뒤 판 글(구획 3개 이상이고 성격 설명 구획이 있으면 그 한 구획만 처음부터 펼침)로 다시 쓰고 TC-005 의 전제를 같은 묶음으로 옮긴다

## 1. 목적

- 연결되는 brief 능력 (Capability): 재승인된 AC-result-expectation-gap-003(성격 설명 한 구획만 처음부터 본문이 보인다)·AC-result-expectation-gap-004(처음부터 펼친 구획도 제목을 누르면 접힌다)·AC-result-expectation-gap-005 와 2026-11-25 S3 재진입 판 테스트 계획의 TC-003·004·005(원문은 `context/TASK-29.md` 2절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. S5 가 AC-003·004 를 재승인된 AC 글로 판정한다. 지금 epic root 의 TC-003 은 앞 판 글(조건 없이 모두 접힘, TASK-28)이라 red 이고 이 task 뒤 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `integration_test/acceptance/result-expectation-gap/page-order.test.ts` 의 TC-003 `it` 블록 하나와 그 블록이 쓰는 파일 안 도우미(`R_OPEN` 고르기, 변형 넷, t·o 세는 함수).
    - `R_OPEN` 을 `context/TASK-29.md` 2.2 의 (ㄱ)·(ㄴ)·(ㄷ) 로 고르고 `withReading` 으로 `R_THREE`·`R_TWO_SECTIONS`·`R_NO_PERSONALITY`·`R_ALL_REACTED` 를 만든다. 조건을 채우는 결과가 없으면 조건을 풀지 않는다(3절).
    - 다섯 픽스처 × 로캘 둘 × 문맥 둘 스무 렌더와 `R_OPEN` 의 `ko` 창작자 문맥 열기 전·연 구매 두 렌더를 돈다. 렌더마다 t·o 를 한 함수로 세고 `처음 펼침: t=<t> o=<o> (<픽스처> <로캘> <문맥>)` 한 줄을 출력한다.
    - 펼침 갈래와 모두 접힘 갈래는 2.3 의 목록대로 픽스처와 문맥으로 미리 정한다. 렌더를 보고 갈래를 고르는 분기를 두지 않는다.
    - `initiallyOpenSectionKeys` 를 0·1·2·3·4·15 로 부르는 단언, `en` 과 `ko` 의 t·o 가 같다는 단언, 빈 구획 변형(`R_OPEN` 바탕, `ko` 두 문맥, o = 1), 기대 구획 목록(성격 설명 제목은 그 문맥의 본문 문장이 1개 이상일 때만)을 둔다.
    - TASK-28 이 둔 「펼친 수 0」·모든 토글 `aria-expanded="false"`·모든 본문 `hidden`·모든 문장 숨김 단언은 갈래별 단언으로 바꾼다.
  - `test/acceptance/result-expectation-gap/folded-sections.test.tsx` 의 TC-004·005 두 `it` 과 픽스처.
    - `sections` 호출을 `groups`(묶음 둘, 구획 P·A·B, `sectionKey`·`initiallyOpen` 포함, 2.4 전제)로 바꾼다.
    - TC-004 는 첫 마운트 다섯 누름과 둘째 마운트(P 의 `initiallyOpen` 만 false)를 2.4 관측 결과대로 단언한다. 누를 때마다 초점, 세 `02.section_body` 요소가 DOM 에 남음, 묶음 소제목 글이 늘 보임을 포함한다.
    - TC-005 는 전제(첫 마운트 묶음)만 바꾸고 단언은 그대로 둔다.
  - 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-29.md`.
- 명시적 제외 (non-goals): `apps/web/**`·`packages/**`(운영 코드와 `FoldedSectionList` 의 옛 `sections` 갈래는 TASK-30), TC-001 의 `it` 블록과 그 안 「CR 대기」 줄(순서 답 전에는 고치지 않는다), `page-chunks.test.ts`(TC-035, TASK-27), 유료 안내 자리 골든(TASK-31), epic-20261104 시험과 그 골든·목록 파일, `head-checks.ts`·`support/**` 의 기존 export 바꾸기, `it` 수·TC-ID 앞머리 바꾸기, `skip`·`todo`·`only`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TC-001 결과, `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts` 가 읽는 두 파일의 TC-ID·시험 수 2·skip 0, 이 에픽 다른 인수 TC 결과.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정:
  - 운영 코드는 이미 이 판 동작이다(`context/TASK-29.md` 5절 표). 그래서 세 TC 는 고친 뒤 green 이어야 한다. 승인된 테스트 계획이 TC-003·004 에 `baseline: green` 을 달았다. TC-005 는 작성 TC 가 아니라 `tested-by` 다(단언이 그대로다).
  - 고친 뒤 어느 TC 가 red 면 시험 조건을 풀지 않는다. 실패 메시지 첫 줄과 픽스처·로캘·문맥을 PR 본문에 적고 `BLOCK_REASON=needs_human` 으로 멈춘다. 멈추는 경우의 예: `R_OPEN` 조건을 채우는 결과가 `READINGS` 에 없다, `R_THREE` 의 t 가 3 이 아니다(결과 읽기 밖에서 구획이 더 든다), `R_NO_PERSONALITY`·`R_ALL_REACTED` 에서 렌더가 던진다, 펼침 갈래에서 o 가 1 이 아니다.
  - `it` 이름은 TC-ID 앞머리를 그대로 두고 뒷글만 새 판 제목으로 바꾼다. 그 때문에 `prior-acceptance.test.ts` 가 red 가 되면 뒷글을 되돌리고 그 사실을 PR 본문에 적는다.
  - TASK-27·TASK-31 과 서로 기대지 않는다(파일이 다르다). TASK-30 이 이 task 에 기댄다.

## 4. 검증 기준

- [ ] V1 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `integration_test/acceptance/result-expectation-gap/page-order.test.ts`, `test/acceptance/result-expectation-gap/folded-sections.test.tsx`, `.planning/epics/result-expectation-gap/impl/TASK-29.md` 밖의 경로를 담지 않는다. `page-order.test.ts` 의 hunk 가운데 TC-001 `it` 블록 안 줄이 0이다(hunk 머리 목록을 PR 본문에 싣는다).
- [ ] V2 [integration, baseline green]: `corepack pnpm test integration_test/acceptance/result-expectation-gap/page-order.test.ts` 에서 TC-result-expectation-gap-003 이 실행 1·skip 0 으로 통과한다. 출력의 `처음 펼침:` 줄 스물둘을 PR 본문에 싣고, 펼침 갈래 열두 줄(`R_OPEN` 넷과 구매 상태 둘, `R_THREE` 넷, `R_ALL_REACTED` 다른 브라우저 둘)이 o=1, 모두 접힘 갈래 열 줄이 o=0, `R_THREE` 가 t=3, `R_TWO_SECTIONS` 가 t=2 임을 그 줄로 보인다. 같은 실행의 TC-result-expectation-gap-001 결과가 base(epic root)와 같다.
- [ ] V3 [widget, baseline green]: `corepack pnpm test test/acceptance/result-expectation-gap/folded-sections.test.tsx` 에서 TC-result-expectation-gap-004·005 가 실행 2·skip 0 으로 통과한다. TC-004 안에 첫 마운트 직후 P 보임·A·B 숨김 단언과 둘째 마운트 직후 세 본문 숨김 단언이 둘 다 있다(해당 줄 번호를 PR 본문에 싣는다).
- [ ] V4 [static]: `rg -n "sections=\{" test/acceptance/result-expectation-gap/folded-sections.test.tsx` 가 0줄이다. `rg -n "\.skip|\.todo|\.only" integration_test/acceptance/result-expectation-gap/page-order.test.ts test/acceptance/result-expectation-gap/folded-sections.test.tsx` 가 0줄이다. `rg -c "it\(\"TC-result-expectation-gap-00[1345]" integration_test/acceptance/result-expectation-gap/page-order.test.ts test/acceptance/result-expectation-gap/folded-sections.test.tsx` 가 파일마다 2다. 출력을 PR 본문에 싣는다.
- [ ] V5 [static]: `R_OPEN` 으로 골라진 결과 id 와 그것이 `R_MAIN` 과 같은지, 반응 항목 수 n, 변형 넷의 t 를 구현 문서 6절과 PR 본문 확인 기록에 적는다(테스트 계획 N절 24 가 TASK 에 맡긴 확인).
- [ ] V6 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)의 통과·실패 시험 목록이 TC-result-expectation-gap-003 하나(red → green)를 빼고 base(epic root)와 같다. `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts` 의 결과를 base 와 견준 줄을 따로 적는다. 두 목록을 PR 본문에 싣는다.
- [ ] V7 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- `authors` 를 TC-003·004 로 둔 까닭: 두 TC 의 단언을 새 AC 글로 다시 쓰는 작성 task 다. 승인된 테스트 계획이 두 TC 에 `baseline: green` 을 달아 red-first 가 green 을 받는다. TC-005 는 전제 한 줄만 바뀌고 `baseline: green` 이 없어 `authors` 에 넣지 않고 `tested-by` 로 green 을 본다.
- TC-003 을 `tested-by` 하는 구현 task 는 TASK-5(done)다. 처음 펼침 코드는 epic-20261104 가 지었고 이 에픽은 그 운영 코드를 바꾸지 않는다.
- 남은 위험:
  - `R_THREE`·`R_TWO_SECTIONS` 는 결과 읽기의 `sections` 만 줄인다. 페이지가 결과 읽기 밖에서 구획을 더하면(fortune-calendar 자리 같은) t 가 계획 값과 달라진다. 그때는 3절대로 멈춘다(S3 몫).
  - V6 의 base 대조에서 TC-result-expectation-gap-035 는 epic root 에서 red 일 수 있다(궁합 버튼 아래 안내를 세는 앞 판 글, TASK-27 이 TASK-25 가지 위에서 고친다). 그 red 는 이 task 몫이 아니고 base 와 같으면 된다.
  - 계획 글로는 TC-001 의 순서 단언이 red 여야 하지만 시험 파일은 지금 코드 순서로 적혀 green 이다. 이 task 는 그 줄을 건드리지 않는다.
- stack_references: ~/.ai-config/references/test-conventions.md
