<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-13
last-reviewed: 2026-11-13
status: done
epic-key: result-expectation-gap
task-id: TASK-22
deps: [TASK-0m]
kind: scaffold
owner_function: qa
risk: medium
tested-by: [TC-result-expectation-gap-001, TC-result-expectation-gap-003, TC-result-expectation-gap-004, TC-result-expectation-gap-005, TC-result-expectation-gap-006, TC-result-expectation-gap-007, TC-result-expectation-gap-008, TC-result-expectation-gap-009, TC-result-expectation-gap-035]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-22.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-17.md
  - .planning/epics/result-expectation-gap/tasks/TASK-19.md
supersedes: .planning/epics/result-expectation-gap/tasks/TASK-19.md
superseded-by: null
evidence: verify-result-expectation-gap-TASK-22-da4ddd280dcb
---

# TASK-22: 결과 페이지 인수 시험을 epic root 기준 2026-11-13 판 글로 맞춘다 — ADR-0027 의 시기 특징 덩어리를 받아들이고 AC 가 정하지 않은 상대 순서 단언을 걷으며 유료 안내 자리 골든을 지금 merge-base 에서 다시 뽑는다

## 1. 목적

- 연결되는 brief 능력 (Capability): 2026-11-13 S4b 수리 정정 뒤 S3 재진입 판 테스트 계획(원문 N절 19, 1절 「기준 코드」·Key 줄·widget 행, TC-result-expectation-gap-001·003·004·005·006·007·008·009·035, 5절 e2-e3-54-23·epic-20261104 줄)과 ADR-0016 2절 「ADR-0029 와의 관계」(`context/TASK-22.md` 사본). AC-result-expectation-gap-001·003·004·005·006·007·008·023·026, NFR-result-expectation-gap-04 의 인수 테스트다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: epic root 의 지금 코드(main 과 ADR-0026·0027, ADR-0029 없음)에서 이 에픽 결과 페이지 인수 시험이 승인된 테스트 계획 새 판의 글과 같은 것을 단언하고 green 이다. TASK-17 판 글과 견준 차이는 `context/TASK-22.md` 2.4 다. 요점: 다른 브라우저 문맥의 `TIMING_BLOCK`(`ux.e2_e3_54_23.01.timing_block`)을 결과 본문 직계 자식으로 받음, AC 가 정하지 않은 상대 순서(유형·반응 묶음·시기 덩어리·접힌 구획 목록 사이) 단언을 걷음, 구획 제목을 원소·개수로 견줌, 반응 묶음 안 시기 항목을 `03.reaction_item` 으로 세지 않음, 덩어리 셈 (3)(4) 와 다섯 이름·다른 브라우저 4, 골든 기준 커밋을 지금 `git merge-base`.
- 이 task 는 TASK-19(ADR-0029 코드가 main 에 들었다는 틀린 전제로 짠 task, 걷음)를 대신한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `integration_test/acceptance/result-expectation-gap/**`, `test/acceptance/result-expectation-gap/**`(지원 모듈과 `__golden__/` 포함). TC 파일은 `rg -l "TC-result-expectation-gap-0(0[1345679]|08|35)" test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 로 찾는다(TASK-17 때는 `page-order.test.ts`·`page-paid-slot.test.ts`·`page-chunks.test.ts`·`head-checks.ts`·`page-render.ts`, `paid-slot-golden.test.ts`, 접힘 widget 시험 파일). TC 마다 `context/TASK-22.md` 2.2 원문대로 고친다.
  - 공통: `TIMING_BLOCK` 상수를 결정의 문자열 그대로 지원 모듈에 둔다. ADR-0029 심볼·Key·prop(`GUIDE_CARD`·`GUIDE_BUTTON`·`section_group`·`groups`·`RESULT_BODY_CHILD_ORDER`·`initiallyOpenSectionKeys`)을 찾거나 상수로 두지 않는다.
  - TC-001: 직계 자식 허용 목록에 `TIMING_BLOCK` 을 더하고 같은 Key 둘 이상 없음, 창작자는 `03.reaction_list` 있음·`TIMING_BLOCK` 없음, 다른 브라우저는 `03.reaction_list` 없음. 유형·첫 성격 설명 구획이 운세 요약(과 자리가 있으면 자리)보다 뒤라는 단언만 두고 그 밖 상대 순서 단언을 걷는다.
  - TC-003: 구획 제목 목록을 원소·개수로 견주고 첫째가 `personalityTitle`. 기대 목록은 결과 읽기에서 만든다. 성격 설명 본문도 처음 숨음 단언은 그대로.
  - TC-004·005: `sections: [A, B, C]` prop, `window.gtag` 를 두지 않음. 펼침 이벤트 단언이 있으면 걷는다.
  - TC-006: `ko` 의 `01.paid_slot` 안 `01.paid_checkout_entry` 정확히 하나·숨지 않음·페이지 전체 하나, 「진입을 누른 결과」 는 `submitPaidCheckoutEntryForTest` 반환 단언(`R_SECOND` 대조 포함). `en` 세 구매 상태는 직계 자식이 TC-001 Key 목록 가운데 것뿐이고 `01.fortune_summary` 다음 형제가 그 목록 가운데 하나라는 단언으로(다음 형제가 `01.type_block` 이라는 단언을 걷는다).
  - TC-007: 산 결과 `01.paid_checkout_entry` 0개. 나머지 그대로.
  - TC-008: 골든 셋(`paid-slot.<상태>.ko.html`)을 `git merge-base origin/main origin/epic/result-expectation-gap` 커밋에서 다시 뽑는다. 조각은 기존 리포트 자리 전체를 담는 가장 작은 공통 조상의 자식 HTML. 머리 주석에 커밋 sha·선택자. 지금 판 조각에서 `paid_checkout_entry` Key 속성 하나만 지우고 견주며 지우기 전 사지 않음 1개·산 결과 0개를 본다. 기준 커밋의 골든이 지금 골든과 바이트가 같으면 다시 쓰지 않고 그 사실을 PR 본문에 적는다.
  - TC-009: `03.reaction_list` 안 시기 항목(`ux.e2_e3_54_23.02.*`)·진입 링크를 `03.reaction_item` 으로 세지 않는다.
  - TC-035: `RESULT_BODY_CHUNK_ELEMENTS` 다섯 이름(`TIMING_BLOCK` 포함) 확인, (3) `result_body` 밖 본문 덩어리 묶음 수, (4) 숨은 조상 없는 `02.section_body` 수, 기준값(창작자 4·다른 브라우저 4, `en` 사지 않음 3·3, (2)=0, (4)=0, n ≤ 5). 덩어리 수 줄 출력.
- 명시적 제외 (non-goals): `apps/web/**`·`packages/**`·CI·`vitest.config.ts`·공유 설정 파일(구현을 시험에 맞추지 않는다). 다른 TC(TC-002·010~034 는 같은 파일에 있어도 글자를 바꾸지 않는다). 다른 에픽 인수 시험(e2-e3-54-23·epic-20261104·fortune-calendar 등). `isPaidSaleOpen`·`shouldOmitPaidOffer` 대체, job 환경 값으로 영어 켜기, `process.env.ENABLED_LOCALES` 대입.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 이 에픽 다른 인수 TC(TC-002·010~034)와 앞 에픽·e2-e3-54-23 인수 TC 결과(base 와 같아야 한다), `selection-base.json`(TC-024·026 이 읽기만 한다), 영어가 꺼진 지금 운영 동작을 보는 global-launch 시험.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정:
  - 기준 코드는 착수 때 원격 epic root `origin/epic/result-expectation-gap` 이다. ADR-0029 코드를 기다리지 않는다. 착수 때 `rg -n "RESULT_BODY_CHILD_ORDER|guide_button|PurchaseGuideCard" apps/web` 가 1줄 이상이면(ADR-0029 코드가 epic root 에 듦) 이 판 TC 가 기준 코드와 맞지 않으니 고치지 말고 `needs_human` 으로 멈춘다(테스트 계획 5절 epic-20261104 줄 「그때 이 계획을 다시 S3 에서 고친다」).
  - 테스트 계획 새 판 글대로 고친 TC 가 epic root 코드에서 red 이고 그 까닭이 시험이 아니라 코드(예: `RESULT_BODY_CHUNK_ELEMENTS` 에 `TIMING_BLOCK` 이 없음, 결과 본문 직계 자식이 허용 목록 밖, 처음 펼친 구획)이면 코드를 고치지 않고 TC 별 실패 메시지 첫 줄과 원인 파일·줄을 PR 본문에 적어 `needs_human` 으로 멈춘다. 재계획이 엔지니어 task 를 둔다.

## 4. 검증 기준

- [ ] V1 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `test/acceptance/result-expectation-gap/**`·`integration_test/acceptance/result-expectation-gap/**`·이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-22.md` 밖의 경로를 담지 않는다. 같은 diff 에서 TC-002·010~034 의 `it` 블록 줄이 바뀌지 않았다는 확인(diff hunk 목록)을 PR 본문에 적는다.
- [ ] V2 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-001·003·004·005·006·007·008·009·035 가 각각 실행 1·skip 0·통과다. 다른 TC 와 다른 에픽 인수 시험의 통과·실패 수는 base(epic root)와 같다. vitest 요약과 TC-035 의 `접힘 밖 덩어리:` 출력 열네 줄을 PR 본문에 싣는다.
- [ ] V3 [static]: 두 폴더에서 `rg -n "\.skip|\.todo|\.only" test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 가 0줄, `rg -n "process\.env\.ENABLED_LOCALES\s*=" test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 가 0줄, `rg -n "guide_card|guide_button|section_group|RESULT_BODY_CHILD_ORDER|initiallyOpenSectionKeys" test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 가 0줄이다. `rg -n "ux\.e2_e3_54_23\.01\.timing_block" test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 가 상수 정의 줄을 보여 준다. 출력 넷을 PR 본문에 싣는다.
- [ ] V4 [golden]: `test/acceptance/result-expectation-gap/__golden__/paid-slot.*.ko.html` 셋의 머리 주석 커밋 sha 가 `git merge-base origin/main origin/epic/result-expectation-gap` 출력과 같다(그 명령과 출력, 골든 머리 주석을 PR 본문에 싣는다). 사지 않음 골든에 `paid_checkout_entry` 가 0건이다(속성을 지운 조각이다, `rg -c` 출력).
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 이 task 의 TC 는 `authors` 가 아니라 `tested-by` 다. 이 TC 들의 작성 task 는 TASK-0b·15·17 이고(그 `authors`) 구현(TASK-5·14·18)은 이미 done 이다. 이 task 는 새 동작을 시험하는 red-first 작성이 아니라 승인된 테스트 계획 새 판의 글에 시험 글을 맞추는 일이라 끝 상태가 green 이다. TASK-16(다른 에픽 시험 맞추기)과 같은 꼴이다. 검증이 이 task 를 작성 task 로 읽어 red-first 를 요구하면 테스트 계획에 `baseline: green` 이 없어 설 수 없다. 그때는 QA 가 S3 테스트 계획에서 이 아홉 TC 에 `baseline: green` 을 달지 정한다(상류).
- TC-001·003 은 epic root 코드(이 에픽 순서, 처음 모두 접힘)에서 green 이어야 한다. ADR-0016 이 순서·처음 펼침 상류 확인 요청을 거뒀다.
- ADR-0029 코드가 나중에 main 에 들어 이 시험이 깨지면 고치는 일은 ADR-0029 2.9 대로 epic-20261104 몫이다. 이 task 는 그 일을 미리 하지 않는다.
- TASK-15·17 은 done 이라 다시 열지 않는다. TC 마다 지금처럼 `it` 하나로 두어 얼린 TC 별 테스트 수를 바꾸지 않는다.
- stack_references: ~/.ai-config/references/test-conventions.md
