<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-13
last-reviewed: 2026-11-13
status: dropped
epic-key: result-expectation-gap
task-id: TASK-20
deps: [TASK-0m, TASK-19]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-result-expectation-gap-004, REQ-result-expectation-gap-005, REQ-result-expectation-gap-006, REQ-result-expectation-gap-007, NFR-result-expectation-gap-04, UX-result-expectation-gap-01, UX-result-expectation-gap-02]
tested-by: [TC-result-expectation-gap-004, TC-result-expectation-gap-005, TC-result-expectation-gap-006, TC-result-expectation-gap-007, TC-result-expectation-gap-008, TC-result-expectation-gap-009, TC-result-expectation-gap-035]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-20.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-19.md
  - .planning/epics/result-expectation-gap/tasks/TASK-5.md
  - .planning/epics/result-expectation-gap/tasks/TASK-18.md
supersedes: null
superseded-by: null
---

# TASK-20: main(ADR-0027·0029)을 들인 epic root 에서 결제 진입 관측 도우미를 안내 카드 링크 → 결제 화면 길로 옮기고, 결과 페이지가 2026-11-13 판 TC 를 지키게 맞추되 결과 본문 순서와 처음 펼침은 바꾸지 않는다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0016 2절 「ADR-0029 와의 관계」(맞서지 않는 것은 ADR-0029 가 정본, 맞서는 순서·처음 펼침은 답 전 구현 지시가 아님)·「결제 진입」 끝 문장(도우미는 `guide_button` 링크가 여는 결제 화면의 `CheckoutOpenStepBlock` 을 제출해 같은 값을 관측)·6절 `submitPaidCheckoutEntryForTest` 주석(`context/TASK-20.md` 사본). REQ-result-expectation-gap-004·005·006·007, NFR-result-expectation-gap-04 의 이 판 TC 를 green 으로 만든다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영 모양(ADR-0029)을 그대로 둔 결과 페이지에서 운세 요약 바로 뒤 유료 안내 자리, 안내 카드 링크로 열리는 결제 화면의 결제창 요청에 그 결과와 luck-deep 이 실림, 접힌 구획의 펼침·오프라인 펼침, 반응 항목 3~4개, 접힘 밖 덩어리 5개 이하가 이 에픽 TC 로 확인된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/test-support/paid-entry-flow.ts`: `submitPaidCheckoutEntryForTest` 의 진입 찾기를 결과 화면 `01.paid_slot` 안 `GUIDE_BUTTON`(`ux.epic_20261104.03.guide_button`) 링크의 `href` → 그 결제 화면(ADR-0004 `checkoutScreenElement` 또는 main 의 결제 화면 시험 진입점)을 렌더 → 그 화면의 `CheckoutOpenStepBlock` 폼이 제출하는 값(숨은 칸·묶인 인자·요청 문맥 가운데 main 코드가 쓰는 길)을 모아 `runUnlockReportForTest`(결제창 갈래)로 운영 `unlockReport` 를 한 번 부르는 길로 바꾼다. 반환 칸(`checkoutOpened`·`productId`·`targetId`·`error`)과 export 이름은 그대로다. 시험 입력 `resultId` 를 FormData 에 바로 넣지 않는다. 진입(안내 카드 링크)을 찾지 못하면 결과 id 가 든 오류로 throw 한다. main 머지로 이 파일이 이미 그 길이면 자가 시험만 맞춘다. 자가 시험 `apps/web/test-support/__tests__/paid-entry-flow.test.ts` 를 같은 길로 고친다.
  - 결과 페이지 쪽(`apps/web/components/result-layout/**`, `apps/web/server/result-view/**`, `apps/web/app/[locale]/result/[id]/**`): main 머지 뒤 이 판 TC(위 `tested-by`)가 red 인 곳만 고친다. 예: ADR-0016 이 정한 것이 머지에서 빠짐(빈 구획 빼기, `birth_time_notice` 자리, 다른 브라우저 응답에서 반응 묶음 빼기, `RESULT_BODY_CHUNK_ELEMENTS` 다섯 이름), `FoldedSectionList` 의 오프라인 펼침이 `fetch`·라우터를 부름, `01.paid_slot` 이 `01.fortune_summary` 바로 다음이 아님.
- 명시적 제외 (non-goals):
  - ADR-0029 `RESULT_BODY_CHILD_ORDER`(결과 본문 직계 자식 순서)와 `initiallyOpenSectionKeys`(처음 펼친 성격 설명) 바꾸기. ADR-0016 2절 「ADR-0029 와의 관계」 대로 상류 확인 요청 「결과 본문 순서와 처음 펼침」 답 전에는 구현 지시가 아니다. 그래서 TC-result-expectation-gap-001·003 은 이 task 의 판정 대상이 아니고 red 로 남는다.
  - 유료 안내 자리 안(`paidSlotContent`·`PurchaseGuideCard`·`ReportArea`)과 결제 화면 폼(`CheckoutOpenStepBlock`)·`unlockReport`·결제 어댑터 바꾸기(REQ-result-expectation-gap-006, AC-result-expectation-gap-007, Q-result-expectation-gap-36). 골든 TC-008 이 red 면 고치지 말고 멈춘다.
  - 인수 시험 파일·골든(`test/acceptance/**`·`integration_test/acceptance/**`, TASK-19), epic-20261104·e2-e3-54-23 쪽 Key·이벤트·시기 특징 덩어리 동작.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): epic-20261104·e2-e3-54-23 인수 시험 결과(base 와 같아야 한다), 반응 저장·지우기(TC-010~018·027·033·034), 운세 요약(TC-002), 다른 브라우저 응답(TC-028), 처리방침(TC-029), 결제 시작·확인 흐름, `runUnlockReportForTest` 를 쓰는 seo-geo-aeo 인수 시험.

## 3. 의존성

- 선행 task: TASK-0m, TASK-19(이 task 가 판정받는 2026-11-13 판 TC 와 골든)
- 외부 자원·결정: TASK-19 와 같은 착수 조건(ADR-0026·0027·0029 판 main 이 epic root 에 듦). `tested-by` TC 가운데 순서·처음 펼침을 바꾸지 않고는 green 이 될 수 없는 것이 있으면(예: TC-035 (4) 가 처음 펼친 성격 설명 때문에 1) 그 TC 를 고치지 않고 PR 본문에 근거를 적어 멈춘다(`needs_human`, ADR-0016 N절 상류 확인 요청 「결과 본문 순서와 처음 펼침」). 도우미가 받은 결제창 요청 값의 대상 id 가 그 결과 id 가 아니거나 비면 운영 코드를 고치지 않고 멈춘다(ADR-0016 N절 상류 확인 요청 「AC-result-expectation-gap-006 관측」).

## 4. 검증 기준

- [ ] V1 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-004·005·006·007·008·009·035 가 각각 실행 1·skip 0·통과다. TC-001·003 의 결과는 base(TASK-19 머지 뒤 epic root)와 같고 그 실패 메시지 첫 줄을 PR 본문에 싣는다. 그 밖의 TC 와 다른 에픽 인수 시험의 통과·실패 수가 base 와 같거나 통과가 늘었다.
- [ ] V2 [static]: `git diff origin/epic/result-expectation-gap...HEAD -- apps/web` 에 `RESULT_BODY_CHILD_ORDER`·`initiallyOpenSectionKeys`·`PurchaseGuideCard`·`CheckoutOpenStepBlock`·`unlockReport` 정의 줄의 변경이 0줄이다(`git diff ... | rg "^[+-].*(RESULT_BODY_CHILD_ORDER|initiallyOpenSectionKeys|PurchaseGuideCard|CheckoutOpenStepBlock|function unlockReport)"` 출력이 빈 것을 PR 본문에 싣는다). `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `apps/web/**` 와 `.planning/epics/result-expectation-gap/impl/TASK-20.md` 밖을 담지 않는다. `rg -n "test-support" apps/web --glob '!apps/web/test-support/**' --glob '!**/__tests__/**'` 가 0줄이다.
- [ ] V3 [integration]: 자가 시험이 `ko` 사지 않은 결과 둘 A·B 로 `submitPaidCheckoutEntryForTest` 가 `{ checkoutOpened: true, productId: 'luck-deep', targetId: A, error: null }`·`targetId: B` 를 내고, 산 결과로 부르면 결과 id 가 든 오류로 throw 한다. `corepack pnpm test --exclude '**/acceptance/**'` 출력에서 이 시험이 실행·통과한 줄과, 도우미가 탄 길(링크 `href` → 결제 화면 시험 진입점 → 폼 칸 이름)을 PR 본문에 표로 적는다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 의 위반 수가 base 와 같거나 적다.

## N. Notes

- ADR-0029 6절 시그니처(`ResultBodyModel.sectionGroups`, `FoldedSectionListProps.groups`, `paidSlotContent`, `PurchaseGuideCard`)는 이 계획 입력 사본에 없다. main 머지 뒤 Source 의 그 파일 export 와 `docs/adr`·Product 사본이 아니라 코드가 기준이다. ADR-0016 6절의 같은 줄은 옛 판이다(`context/TASK-20.md` 6절 머리).
- TASK-5·18 은 done 이라 다시 열지 않는다. TASK-5 의 `tested-by` 에 있는 TC-001·003 은 상류 답 전까지 red 다. 답이 (b)(이 에픽 모양을 지킴)면 순서·처음 펼침을 되돌리는 엔지니어 task 를, (a)·(c) 면 AC CR 과 TC 다시 쓰기 task 를 재계획에서 둔다.
- 결과 화면 쪽 고칠 것이 없고 도우미만 바뀌면 그대로 끝낸다. 고친 파일과 까닭을 PR 본문에 TC 별로 적는다.
- stack_references: ~/.ai-config/stacks/nextjs/ui-guidelines.md, ~/.ai-config/references/ui-quality.md

### 재계획 (2026-11-13, 걷음)

- 이 task 를 `dropped` 로 둔다. 일 전체가 ADR-0029 코드(안내 카드 링크 `guide_button`, `RESULT_BODY_CHILD_ORDER`, `initiallyOpenSectionKeys`)가 main 을 거쳐 epic root 에 들었다는 전제 위에 있었고 그 전제가 틀렸다(ADR-0016 N절 2026-11-13 S4b 수리 정정). 새 판 ADR-0016 2절 「ADR-0029 와의 관계」 는 이 에픽이 ADR-0029 의 것을 짓지 않고, 도우미 `submitPaidCheckoutEntryForTest` 의 진입 길을 안내 카드로 옮기는 일은 ADR-0029 코드가 들 때 epic-20261104 몫이라고 정했다. 도우미는 TASK-18 판(결과 화면 안 `Paywall` 폼) 그대로다.
- 새 판 TC 를 epic root 코드에서 맞추는 일은 TASK-22(QA)가 맡는다. 그 TC 가 코드 때문에 red 로 드러나면 재계획이 엔지니어 task 를 새로 둔다.
