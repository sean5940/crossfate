<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-02
last-reviewed: 2026-11-02
status: draft
epic-key: result-expectation-gap
task-id: TASK-15
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-15.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-15 결과 페이지 인수 시험을 Q-30~33 뒤 판 글로 다시 쓰고 영어 문맥·읽기 변형 도우미를 두며 유료 안내 자리 골든을 지금 main 판 `ko` 세 상태로 다시 뽑는다

## 판정 요약

- 만드는 것: 지원 모듈 셋(영어 문맥 도우미 신규 · 읽기 변형 `withReading` 추가 · 머리 단언 Key 30개 맞춤)과 확인 시험. 아홉 TC(001·002·003·006·007·008·009·028·035)의 새 판 글. 유료 안내 자리 `ko` 골든 세 개(`en` 셋은 지움). 쓰기 범위는 `test/acceptance/result-expectation-gap/**`와 `integration_test/acceptance/result-expectation-gap/**`와 이 문서뿐이다.
- 지금 판정할 것: (1) 영어 문맥 도우미가 `isGlobalLaunchEnabled` 를 true 로 대체하느냐. task 2절 글은 "있으면 true" 인데 이 계획은 결과 페이지 시험에서 켜지 않는 쪽으로 간다. task 글과 다르게 가는 결정이라 승인이 필요하다(근거는 1절 A3). (2) TC-008 골든을 epic root 작업트리에서 뽑는 것. 유료 안내 자리 경로 diff 가 비었다는 사실은 메인이 확인했다. 다만 `page.tsx` 는 그 경로 밖이라 조각 바깥 형제가 달라졌는지는 batch 3 에서 따로 확인한다.
- 남은 위험: 아홉 TC 중 green 이 나오면 task N절대로 멈춘다. 영어 렌더가 404 로 끝나 엉뚱한 사유로 red 가 되는 일을 막으려고 TC 마다 첫 실패 메시지를 본다. 골든 조각 바깥 형제가 merge-base 와 달라졌으면 골든이 틀릴 수 있어 batch 3 에서 대조하고 어긋나면 멈춘다. `verify_gate_mapping.py` 는 task 4절의 V 줄 형식(`V2 [integration] red-first:` 꼴)을 못 읽어 `GATE_MAPPING=skipped` 를 냈다. 배정은 손으로 확인했다(V1·V3·V4 static / V2 integration).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 영어 문맥에서 `isGlobalLaunchEnabled` 를 true 로 대체할지(task 2절과 테스트 계획 1절은 "있으면 true" / 이 계획은 결과 페이지 시험에서 false 유지) | 승인자 | 1절 A3 근거로 승인한다. 거부하면 도우미 옵션 `globalLaunch: true` 로 바꾼다. 그 뒤 batch 1 probe 에서 `ko` 진입 요소 값과 `en` 빈 자리가 깨지는지 보고 깨지면 멈춰 PR 에 적는다 |
| 영어 화면 유료 안내 자리 상류 확인(ADR-0016 N절) | 사용자(상류 확인 요청) | 답이 (b) 면 TC-001·006·007·035 의 `en` 기대값이 바뀌는 `[S2]` CR 이라 이 task 를 다시 연다. 답 전에는 제안 (a)(빈 `paid_slot`) 그대로 쓴다 |

## 1. 가정·전제

- A1: 구현 코드 본문은 기대값 근거로 쓰지 않았다. import 경로와 export 이름만 확인했다(`@/server/result-view/fortune-summary` 의 `splitFortuneSentences`·`pickFortuneSummary`·`FORTUNE_SUMMARY_LINES` / `@/server/result-view/result-reading-source` 의 `ResultReading` / `@/components/result-layout/ux-key` 의 `birth_time_notice` / `@/server/paid-sale/paid-sale-gate` 의 `isPaidSaleOpen`). 기대값은 테스트 계획 사본(`context/TASK-0b.md` 2절)과 ADR 사본(`context/TASK-0a.md` 2절 시그니처)에서만 가져온다.
- A2: 모든 TC 는 지금처럼 `it` 하나다. TC-035 의 열네 경우와 TC-002 의 경계 사례는 그 `it` 안에서 돈다. 이름 앞머리는 `TC-result-expectation-gap-NNN` 그대로 두고 제목 글은 테스트 계획 2절 제목과 같게 맞춘다. TC-002 제목은 `운세 요약 줄은 그 결과 올해 운세 글을 문장으로 나눈 앞쪽 문장을 순서대로 최대 3개 담는다` 로 바뀐다.
- A3: 영어 문맥은 `@/i18n/config` 를 파일 안에서 `vi.mock` 해 연다. 결과 페이지의 404 는 `apps/web/i18n/server.ts` 의 `isEnabledLocale(value)` 한 곳이 낸다(읽어서 확인함). 그래서 `enabledLocales`·`isEnabledLocale`·`isLocaleEnabled` 셋을 ko·en 켬으로 바꾸면 영어 렌더가 열린다. `isGlobalLaunchEnabled` 는 켜지 않는다. 켜면 두 가지가 어긋난다. 하나는 `localePath` 가 `ko` 에도 `/ko` 접두어를 붙여 TC-006 의 `ko` 진입 요소 값이 골든(스위치 끔 렌더)과 달라지는 것이다. 다른 하나는 `page.tsx` 의 `getSaleContext().globalLaunch` 가 참이 돼 `isPaidSaleOpen("en", true)` 가 참이므로 `en` 빈 `paid_slot` 기대값(ADR-0021 영어 유료 판매 닫힘)과 부딪히는 것이다. 도우미는 `globalLaunch` 옵션(기본 false)을 둬서 privacy-item 처럼 켜야 하는 파일은 고르게 한다. `isPaidSaleOpen` 은 대체하지 않는다.
- A4: `en` 이 404 로 끝나지 않는지는 batch 1 의 probe 로 먼저 본다. probe 에서 404 가 나오면 A3 이 틀린 것이다. `globalLaunch: true` 로 바꾸기 전에 멈춰 보고한다.
- A5: 골든 `ko` 셋의 조각 규칙은 기존 골든 머리 주석의 선택자를 그대로 쓴다. 사지 않음은 `section#paywall` 부터 시작한다. 열기 전과 연 구매는 `[data-ux-key="ux.open_to_unlock.01.report_area"]` 부터 시작한다. 둘 다 그 뒤 첫 `DETAILS` 형제 직전까지 연속 형제 `outerHTML` 을 잇는다. 정규화는 `page-render.ts` 의 `normalizeSlotHtml` 을 그대로 쓴다(시험과 같은 함수라 어긋날 수 없다). 렌더하는 결과 id 는 TC-008 시험과 같은 `R_MAIN ?? GOLDEN_RESULT_ID` 다.
- A6: 머리 주석 sha 는 두 줄 모두 merge-base `5a7e733f596673699158f032936b8dd89c65b29d` 를 적는다(`뽑은 커밋 sha` 와 `epic root 가 갈라진 main 커밋`). 실제 렌더한 곳은 epic root `da04cae` 작업트리다. 그래서 `렌더한 작업트리: da04cae` 한 줄과 경로 diff 가 비었다는 근거를 머리 주석에 더 적는다. V3 의 sha 비교에는 영향이 없다.
- A7: `support/copy.ts` 는 이미 새 값(`올해의 운세`·`birthTimeNotice`)이라 바꾸지 않는다. `test/acceptance/result-expectation-gap/env.test.tsx` 와 `test/.../support/*.ts` 는 `monthFortune`·옛 제목을 담지 않아 바꾸지 않는다(읽어서 확인함). batch 1 에서 V3 명령으로 한 번 더 본다.

## 2. 영향 파일

모든 경로를 worktree 에서 존재 확인했다(`git ls-files` 와 Read). 신규는 1개뿐이다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/result-expectation-gap/support/english-context.ts` | 신규 | `vi.mock("@/i18n/config", …)` 에 넘길 영어 켬 대체 공장 한 곳. `enabledLocales`·`isEnabledLocale`·`isLocaleEnabled` 를 ko·en 켬으로 바꾼다. `globalLaunch` 옵션이 참일 때만 `isGlobalLaunchEnabled` 를 true 로 둔다 | read |
| `integration_test/acceptance/result-expectation-gap/support/reading-fixture.ts` | 수정 | `withReading(id, patch)` 와 `resetReadingVariants()` 추가. `createReadingSource` 가 변형 id 를 먼저 푼다. 기존 export 는 그대로 | read |
| `integration_test/acceptance/result-expectation-gap/head-checks.ts` | 수정 | 레지스트리 상수 29 에서 30개로(`01.birth_time_notice` 추가 / brief 5절 레지스트리 30줄과 같게). `ELEMENTS_01` 에 `birth_time_notice` 를 더하고 개수 단언을 30 으로 | read |
| `integration_test/acceptance/result-expectation-gap/page-render.ts` | 수정 | 머리 주석의 `NEXT_PUBLIC_PREVIEW_LOCALES` 안내를 영어 문맥 도우미 안내로 바꾼다(코드 줄은 그대로) | read |
| `integration_test/acceptance/result-expectation-gap/env.test.ts` | 수정 | `stubReading` 을 새 `ResultReading`(`monthFortune` 없음 / `birthTimeKnown`)으로 맞춘다. 문구 상수 확인 기대 문자열을 새 값으로 바꾼다. `withReading`·영어 문맥 확인 시험을 더한다 | read |
| `integration_test/acceptance/result-expectation-gap/page-order.test.ts` | 수정 | TC-001·003 새 판 글과 영어 문맥 도우미 | read, qmd |
| `integration_test/acceptance/result-expectation-gap/page-content.test.ts` | 수정 | TC-002 새로 쓰기. TC-009 는 글 그대로에 영어 문맥만 | read, qmd |
| `integration_test/acceptance/result-expectation-gap/page-paid-slot.test.ts` | 수정 | TC-006·007 의 `en` 은 빈 자리. `ko` 만 골든. 영어 문맥 | read, qmd |
| `integration_test/acceptance/result-expectation-gap/page-creator-only.test.ts` | 수정 | TC-028 영어 문맥(글 그대로). TC-033 `it` 블록은 글자를 바꾸지 않는다(파일 머리 선언부 공유분만 바뀐다) | read, qmd |
| `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts` | 수정 | TC-035 열네 경우. `en` 빈 `paid_slot` 을 빼는 기준값. 출생 시각 없음 두 경우 | read, qmd |
| `test/acceptance/result-expectation-gap/paid-slot-golden.test.ts` | 수정 | TC-008 을 `ko` 세 경우로 줄인다. `env:` 골든 모양 시험을 세 파일과 `en` 파일 없음으로 바꾼다 | read |
| `test/acceptance/result-expectation-gap/__golden__/paid-slot.unpurchased.ko.html` | 수정(다시 뽑음) | 지금 main 결제 화면(`CheckoutOpenStepBlock`) 판 | read |
| `test/acceptance/result-expectation-gap/__golden__/paid-slot.locked.ko.html` | 수정(다시 뽑음) | 같은 규칙으로 다시 뽑음 | read |
| `test/acceptance/result-expectation-gap/__golden__/paid-slot.opened.ko.html` | 수정(다시 뽑음) | 같은 규칙으로 다시 뽑음 | read |
| `test/acceptance/result-expectation-gap/__golden__/paid-slot.unpurchased.en.html` | 삭제 | `en` 은 유료 판매가 닫혀 골든을 두지 않는다(테스트 계획 TC-008 전제) | read |
| `test/acceptance/result-expectation-gap/__golden__/paid-slot.locked.en.html` | 삭제 | 같음 | read |
| `test/acceptance/result-expectation-gap/__golden__/paid-slot.opened.en.html` | 삭제 | 같음 | read |
| `.planning/epics/result-expectation-gap/impl/TASK-15.md` | 수정(자가검증 기록) | 워커가 6절을 채운다 | read |

**손대지 말 것**: `integration_test/acceptance/result-expectation-gap/privacy-item.test.ts`(영어 문맥 본보기 / TC-029 는 TASK-10 판이 이미 맞다). `support/copy.ts`·`support/browser-context.ts`·`support/store-swap.ts`·`support/html-reading.ts`·`report-source-ids.ts`. `test/acceptance/result-expectation-gap/env.test.tsx`·`test/.../support/*`. `selection-golden.test.ts` 와 `apps/web/server/results/__fixtures__/selection-base.json`. 같은 파일 안의 TC-004·005·010~027·029·033·034 `it` 블록. `apps/web/**`·`packages/**`·설정 파일. `process.env.ENABLED_LOCALES`·`process.env.GLOBAL_LAUNCH` 대입과 `isPaidSaleOpen` 대체와 `.skip/.todo/.only` 도 쓰지 않는다. 골든 뽑기용 임시 파일은 커밋하지 않는다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 지원 모듈: 영어 문맥 도우미 · 읽기 변형 · 머리 단언 30개 · 확인 시험 | `support/english-context.ts`(신규) / `support/reading-fixture.ts` / `head-checks.ts` / `page-render.ts`(주석만) / `env.test.ts` | `corepack pnpm exec vitest run integration_test/acceptance/result-expectation-gap/env.test.ts` 통과(확인 시험은 green 이어야 한다). `corepack pnpm exec vitest run test/acceptance/result-expectation-gap/env.test.tsx` 도 그대로 통과. probe(임시 / 커밋 안 함): 임시 시험 파일 하나가 `englishConfigModule` 대체를 걸고 `renderResultHtml("en", R_MAIN)` 을 돌려 404 가 아닌지 본다 |
| 2 | TC-001·003·002·009 새 판 글 | `page-order.test.ts` / `page-content.test.ts` | 두 파일 실행 시 `it` 4개(001·003·002·009)가 각각 실행 1·skip 0·assertion 실패. 첫 실패 메시지가 `렌더:`(404·예외)로 시작하지 않음 |
| 3 | TC-008 골든 `ko` 셋 다시 뽑기와 시험 | `__golden__/paid-slot.{unpurchased,locked,opened}.ko.html`(다시 뽑음) / `__golden__/paid-slot.{unpurchased,locked,opened}.en.html`(삭제) / `paid-slot-golden.test.ts` | `paid-slot-golden.test.ts` 실행 시 `env:` 모양 시험 green. TC-008 은 실행 1·assertion 실패(`01.paid_slot` 요소 수 기대 1 실제 0). 임시 추출 시험 파일을 지우고 `git status` 에 없음을 확인 |
| 4 | TC-006·007·028·035 새 판 글 | `page-paid-slot.test.ts` / `page-creator-only.test.ts` / `page-chunks.test.ts` | 세 파일 실행 시 TC-006·007·028·035 가 각각 실행 1·assertion 실패. TC-033 은 base 와 같은 결과 |

순서는 1 → 2 → 3 → 4 다. 3 이 4 보다 먼저인 이유는 TC-006 이 새 골든을 읽기 때문이다. 2 는 3 과 독립이지만 지원 모듈에 기대 1 뒤에 둔다. 각 batch 는 한 책임이다. batch 1 이 200줄을 넘으면 `env.test.ts` 확인 시험 추가분을 batch 1b 로 따로 커밋한다.

### batch 1 세부

- `english-context.ts`: `englishConfigModule(original, options = { globalLaunch: false })` 가 `{ ...original, enabledLocales: () => original.SUPPORTED_LOCALES.filter(on), isEnabledLocale: on, isLocaleEnabled: on }` 를 내고 `options.globalLaunch` 가 참이면 `isGlobalLaunchEnabled: () => true` 를 더한다(`on` 은 `ko`·`en` 만 참). 시험 파일은 `vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/english-context")).englishConfigModule(await importOriginal()))` 한 줄과 `afterAll(() => { vi.doUnmock("@/i18n/config"); vi.resetModules(); })` 를 둔다. privacy-item 의 같은 대체를 본보기로 한다.
- `withReading(baseId, patch)`: 새 id(`${baseId}-v<n>`)를 돌려준다. `patch` 는 `Partial<ResultReading>` 이거나 `(base: ResultReading, locale) => Partial<ResultReading>` 이다. 변형 id 는 모듈 안 맵에 `{ baseId, patch }` 로 두고 `createReadingSource().reading(variantId, locale)` 가 맵을 먼저 본다. 그 뒤 base 읽기(실제 `buildResultReading`)를 만들어 `{ ...base, ...patch, resultId: variantId }` 를 낸다. `resetReadingVariants()` 로 비운다(TC 안에서 `finally` 로 부른다). 모르는 base 면 null 을 낸다.
- `head-checks.ts`: `RESULT_UX_REGISTRY` 에 `ux.result_expectation_gap.01.birth_time_notice` 한 줄을 `fortune_summary_line` 다음에 더한다. 개수 단언을 30 으로 바꾼다. 다른 로직은 그대로다.
- `env.test.ts` 새 확인 네 가지. (가) `withReading` 이 변형 id 에 patch 한 칸만 바꾸고 나머지는 base 와 같다. `resultId` 는 변형 id 다. (나) 함수 patch 가 base 를 받는다. (다) 모르는 base 는 null 이다. (라) `englishConfigModule` 이 `enabledLocales()` 에 `en` 을 담는다. `globalLaunch` 기본에서는 `isGlobalLaunchEnabled` 가 원래 값을 내고 옵션 참에서는 true 를 낸다. `process.env.ENABLED_LOCALES`·`GLOBAL_LAUNCH` 대입은 쓰지 않는다. `diffCopy` 확인의 기대 문자열은 `fortuneSummaryTitle: 기대 "올해의 운세" 실제 (없음)` 로 바꾼다. `stubReading` 은 `monthFortune` 을 빼고 `birthTimeKnown: true` 를 넣는다.

### batch 2 세부 (TC-001·003·002·009)

공통: 각 파일 머리의 `vi.hoisted(... NEXT_PUBLIC_PREVIEW_LOCALES ...)` 블록을 지우고 영어 문맥 mock 한 줄과 `afterAll` 을 더한다. `headChecks` 는 그대로 쓴다(Key 30 단언은 새 head-checks 로 바뀐다).

- TC-001(`page-order.test.ts`): 경우는 `ko`·`en` 과 창작자·다른 브라우저 (가)를 곱한 네 개 그대로다. `01.result_body` 는 하나다. 직계 자식 Key 목록은 창작자가 `[fortune_summary, paid_slot, type_block, reaction_list, section_list]` 이고 다른 브라우저가 `[fortune_summary, paid_slot, type_block, section_list]` 와 정확히 같다(직계 자식은 이 Key 요소뿐이라 `toEqual`). `type_name`·`type_image`·첫 `section_toggle`·첫 `section_body` 는 `fortune_summary`·`paid_slot` 보다 뒤다. `fortune_summary_title` 텍스트는 그 로캘 `fortuneSummaryTitle` 이다. `type_name` 텍스트는 읽기의 `typeBlock.name` 이다. `en` 은 `paid_slot` 이 `data-empty="true"` 이고 자식 요소 0개에 공백 밖 텍스트 0 이다.
- TC-003(`page-order.test.ts`): 기존 단언은 유지한다. 구획 제목 차례 · 토글 button 과 `aria-expanded="false"` · `aria-controls` 대상이 `section_body` · 본문 `hidden` · 문장이 숨은 본문 안 · 성격 설명 본문 문장 순서 · 접힘 밖 덩어리에 `hidden` 없음이다. 빈 구획 단언을 더한다. `R_EMPTY_SECTION` 은 R_MAIN `sections` 에서 `kind === "sentences"` 이고 `id !== PERSONALITY_SECTION_ID` 인 첫 구획이다. `withReading(R_MAIN, (base) => ({ sections: base.sections.map((s) => s.id === emptyId && s.kind === "sentences" ? { ...s, sentences: [] } : s) }))` 로 변형을 만든다. 그 변형을 렌더하고 `assembleResultBody` 도 부른다. 단언은 다섯이다. 그 구획 id 가 `sections` 에 없다. 같은 제목의 `02.section_toggle` 이 0개다. 빈 `02.section_body` 가 0개다. 나머지 구획 수와 차례가 원래 `sections` 에서 그 구획 하나만 뺀 것과 같다. `kind: "custom"` 구획은 하나도 빠지지 않는다. `READINGS` 전부 렌더에서 `section_sentence` 가 0개인 문장 구획 본문이 없다.
- TC-002(`page-content.test.ts`): 옛 단언(3줄 고정 · `monthFortune` · `short`)을 전부 지우고 아래로 바꾼다. 기대 목록은 코드 안 상수로 사람이 적는다. `splitFortuneSentences` 로 만들지 않는다.
  - `R_FOUR` 는 `withReading` 으로 `yearFortune` 한 항목 `상반기에는 일이 많이 몰려요. 7월쯤 1.5배 바빠져요! 쉬는 날을 먼저 정해 두세요. "올해는 거절도 일이에요."` 를 준다. `source` 는 `base.yearFortune[0]` 의 것을 재사용한다. `HUMAN_FOUR` 는 `상반기에는 일이 많이 몰려요.` / `7월쯤 1.5배 바빠져요!` / `쉬는 날을 먼저 정해 두세요.` / `"올해는 거절도 일이에요."` 넷이다.
  - `R_TWO` 는 `yearFortune` 두 항목 `돈이 들어오는 길이 넓어져요.` 와 `다만 큰 지출은 가을 뒤로 미루세요` 를 준다. `HUMAN_TWO` 는 같은 두 글이다.
  - 렌더(ko / 사지 않음 / 창작자)의 `fortune_summary_line` 텍스트가 `R_FOUR` 는 `HUMAN_FOUR` 앞 3개와 순서까지 같다. `R_TWO` 는 `HUMAN_TWO` 와 같다. 빈 `li` 와 채움 글은 없다. `HUMAN_*` 에 없는 줄은 0개다.
  - `READINGS` 전부(ko)는 줄 수 1 이상 3 이하다. 줄마다 그 읽기 `yearFortune` 텍스트를 이은 글 안에 그대로 있고 위치가 줄 순서대로 늘어난다. 첫 줄은 이은 글의 앞 공백을 걷은 처음에서 시작한다(`joined.trimStart().startsWith(lines[0])`).
  - `pickFortuneSummary` 에 `R_FOUR` 의 `yearFortune` 을 넘기면 `lines` 가 `HUMAN_FOUR` 앞 3개이고 `sentenceCount` 가 4 다. `R_TWO` 는 `HUMAN_TWO` 와 2 다. `FORTUNE_SUMMARY_LINES` 는 3 이다.
  - 경계 사례는 `splitFortuneSentences` 를 직접 부른다. (가) `첫째 문장이에요.\n둘째 줄은 부호가 없어요` 는 두 문장이다. (나) `그럴까요? 그렇죠!` 는 `그럴까요?` 와 `그렇죠!` 다. (다) `숫자 3.5는 끊지 않아요. 끝.` 는 `숫자 3.5는 끊지 않아요.` 와 `끝.` 이다. (라) `말끝을 흐려요… 그래도 한 문장이에요.` 는 한 문장이다. (마) 공백만 든 글은 빈 목록이다.
  - 출생 시각 없음은 `R_TWO` 에 `birthTimeKnown: false` 를 준 변형으로 본다. `01.birth_time_notice` 가 정확히 하나다. `fortune_summary` 안에 있고 같은 요소의 `ul` 뒤에 온다. `li` 안이 아니다. `fortune_summary_line` Key 를 갖지 않는다. 텍스트는 `LAYOUT_KO.birthTimeNotice` 다. 요약 줄은 여전히 2개다. `birthTimeKnown` 이 참인 `R_TWO` 에는 `birth_time_notice` 가 0개다.
  - 판정은 `expect.soft` 로 모은다. 변형 렌더가 던지면 `settle` 로 감싸 assertion 으로 끝나게 한다.
- TC-009(`page-content.test.ts`): 글은 그대로 두고 영어 문맥만 건다. 이 TC 는 `ko` 렌더가 끝난 뒤 `en` 렌더에서 `렌더:` 단언이 걸리므로 영어 문맥이 닫히면 엉뚱한 사유로 red 가 된다. 첫 실패 메시지가 `어긋난 결과` 목록인지 확인한다.

### batch 3 세부 (TC-008 골든)

1. 전제 명령(출력은 PR 본문에 붙인다): `git merge-base origin/main origin/epic/result-expectation-gap` 이 `5a7e733f596673699158f032936b8dd89c65b29d` 인지 본다. `git diff --stat 5a7e733f596673699158f032936b8dd89c65b29d origin/epic/result-expectation-gap -- apps/web/components/open-step apps/web/components/premium apps/web/components/Paywall.tsx apps/web/components/PremiumReports.tsx apps/web/components/global-launch apps/web/server/open-step` 가 출력 없음인지 본다. 출력이 있으면 뽑지 말고 멈춰 그 diff 목록을 PR 본문에 적는다.
2. 조각 바깥 형제 확인: `git diff 5a7e733f596673699158f032936b8dd89c65b29d origin/epic/result-expectation-gap -- 'apps/web/app/[locale]/result/[id]/page.tsx'` 에서 `#paywall`·`ReportArea`·`PurchaseReceipt` 주변 형제 JSX(결제 구획 뒤 `DETAILS` 직전까지)가 바뀐 hunk 가 있는지 본다. 이 구간이 바뀌었으면 epic root 렌더로는 merge-base 판을 얻지 못한다. 뽑지 말고 멈춰 PR 에 적는다.
3. `.en.html` 셋을 `rm` 으로 지운다.
4. 일회성 추출 시험을 만든다. 경로는 `test/acceptance/result-expectation-gap/__extract__/extract-golden.test.ts` 이고 untracked 이며 커밋하지 않는다. `paid-slot-golden.test.ts` 와 같은 `vi.mock` 머리를 복사한다(영어 문맥 없이 `ko` 만 렌더). 세 상태마다 `useStore(purchaseStoreFor(PURCHASE_OF[state], resultId))` 와 `useRenderContext(creatorContext(resultId), resultId)` 로 `renderResultHtml("ko", resultId)` 를 돌려 `parseHtml` 한다. 시작 요소는 사지 않음이 `section#paywall` 이고 나머지는 `[data-ux-key="ux.open_to_unlock.01.report_area"]` 다. 시작 요소부터 `nextElementSibling` 을 따라 `outerHTML` 을 이어 붙이다가 `DETAILS` 형제를 만나면 멈춘다. 이은 글에 `normalizeSlotHtml(joined, resultId)` 를 적용하고 아래 머리 주석을 붙여 `__golden__/paid-slot.<상태>.ko.html` 로 `writeFileSync` 한다. 실행은 `corepack pnpm exec vitest run test/acceptance/result-expectation-gap/__extract__/extract-golden.test.ts` 다. 이 시험 이름에는 TC-ID 를 붙이지 않는다. 끝나면 파일과 `__extract__` 폴더를 지운다.
5. 머리 주석 형식은 기존 골든과 같은 줄 구성에 한 줄을 더한다.
   ```
   <!--
   뽑은 커밋 sha: 5a7e733f596673699158f032936b8dd89c65b29d
   epic root 가 갈라진 main 커밋: 5a7e733f596673699158f032936b8dd89c65b29d
   렌더한 작업트리: da04cae (유료 안내 자리 경로 diff 5a7e733..epic root 비어 있음)
   선택자: <상태별 선택자> 부터 그 뒤 첫 DETAILS 형제 직전까지 연속 형제 outerHTML 이음
   결과 id: <뽑을 때 쓴 id> (골든 안에서는 __RESULT_ID__)
   상태: <state> 로캘: ko
   뽑는 코드: .planning/epics/result-expectation-gap/impl/TASK-15.md 3절 batch 3
   -->
   ```
6. 새 골든을 기존 골든(`git show HEAD:<경로>`)과 견준다. `locked` 와 `opened` 는 같거나 `ux.open_to_unlock.*` 와 계약 내용 상자 안 차이만 있어야 한다. `unpurchased` 는 결제 화면 마크업이 바뀐 차이만 있어야 한다. 새 조각에 `ux.open_to_unlock.*`·`paywall`·계약 내용 상자 밖 요소(올해·그룹·전환 안내 구획 같은 것)가 섞였으면 멈춘다.
7. `paid-slot-golden.test.ts` 를 고친다. `vi.hoisted` PREVIEW 블록을 지운다. 렌더 로캘을 `["ko"]` 로 줄인다. `goldenPath` 의 locale 타입을 `"ko"` 로 줄인다. `env:` 시험은 `.ko.html` 셋의 머리 주석(`뽑은 커밋 sha` 와 `갈라진 main 커밋` 40자 16진 · `선택자` · `결과 id`)과 본문 길이와 폼/열기 키를 보고 `.en.html` 셋이 없음(`existsSync` 거짓)도 단언한다. TC-008 본문은 머리 단언(두 로캘 문구 상수 확인)을 유지한다. `ko` 세 경우는 `01.paid_slot` 자식 HTML 에서 `paid_checkout_entry` Key 속성 하나만 지운 정규화 값과 골든 본문의 글자 일치로 견준다. 골든 한 글자를 바꾼 사본이 다르다는 대조도 그대로 둔다.
8. red 판정: 이 base 의 `page.tsx` 에는 `01.paid_slot` 이 없다. TC-008 은 `01.paid_slot` 요소 수 단언에서 red 다. 골든을 다시 뽑아도 green 이 될 길이 없다. green 이 나오면 task N절대로 멈춰 PR 에 적는다.

### batch 4 세부 (TC-006·007·028·035)

- 공통: PREVIEW 블록을 지우고 영어 문맥 mock 과 `afterAll` 을 더한다. `page-creator-only.test.ts` 의 TC-033 `it` 블록은 글자를 바꾸지 않는다. diff 에서 해당 줄이 안 바뀐 것을 확인한다.
- TC-006: `unpurchasedGolden("ko")` 만 읽는다(`en` 골든 읽기는 지운다). `ko` 는 기존 단언을 유지한다. 운세 요약의 다음 형제 · 접힘 밖 · 숨김 없음 · `paid_checkout_entry` 정확히 하나 · 글이 골든과 같음 · 진입 값이 골든과 같고 `__RESULT_ID__` 를 담음이다. `en` 은 `isPaidSaleOpen("en")` 이 거짓임을 본다(대체 없이 `@/server/paid-sale/paid-sale-gate` 를 부름). `01.paid_slot` 이 `fortune_summary` 의 다음 형제이고 `data-empty="true"` 이며 자식 요소가 0개이고 공백 밖 텍스트가 0이며 `paid_checkout_entry` 가 페이지에 0개다.
- TC-007: `ko` 단언은 그대로다. 열기 전은 `toc`·`pre_open_notice`·`open_button` 이 있고 금지 문장이 0건이다. 연 구매는 `open_button` 이 0개이고 `section_body` 가 있으며 금지 문장 대조가 0보다 크다. 두 결과 모두 `paid_slot` 밖 `ux.open_to_unlock.01.*` 가 0개다. `en` 은 두 결과 모두 `paid_slot` 이 `data-empty="true"` 빈 요소다. `ux.open_to_unlock.01.` 접두 Key 요소가 페이지에 0개다. HTML 원문의 `leakedFragments` 가 빈 목록이다. 연 구매 `en` 에는 "금지 문장이 보인다" 대조를 걸지 않는다.
- TC-028: 글 그대로 두고 영어 문맥만 건다. 첫 실패가 `렌더:` 로 시작하지 않는지 확인한다.
- TC-035: 12경우(구매 3 × 로캘 2 × 문맥 2)에 출생 시각 없음 2경우(사지 않음 × `ko` × 두 문맥 / `withReading(R_MAIN, { birthTimeKnown: false })`)를 더해 열네 경우다. 경우마다 메모리 저장소를 새로 seed 한다. 세는 법은 셋이다. (1) `result_body` 직계 자식 중 Key 가 `RESULT_BODY_CHUNK_ELEMENTS` 에 있고 `data-empty="true"` 가 아닌 수. (2) 직계 자식 중 그 넷과 `section_list` 밖 수. (3) `main` 안에서 `result_body` 밖이고 숨은 조상 없는 `p`·`li`·`blockquote`·`article` 수. 기준값은 모든 경우 (1)+(2)+(3) 이 5 이하이고 (2) 가 0 이다. `ko` 는 창작자 (1)=4 다른 브라우저 (1)=3 이다. `en` 은 각각 3과 2 다. 출생 시각 없음 변형의 (1)·(2)·(3) 은 같은 문맥의 `ko` 사지 않음 일반 경우와 같다. 머리에서 `RESULT_BODY_CHUNK_ELEMENTS` 가 네 Key(`fortune_summary`·`paid_slot`·`type_block`·`reaction_list`)인지 본다. 대조로 연 구매 `ko` 창작자의 `paid_slot` 안 `li`·`p` 수가 1 이상이어야 한다. 경우마다 `접힘 밖 덩어리: <n> (<경우>)` 를 `console.log` 로 낸다.

## 4. 검증 매핑

task 4절 V1~V4 의 마지막 열은 task 원문을 글자 그대로 옮긴 것이다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~4 | static | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 결과를 허용 경로 3종과 대조해 밖 경로가 0개인지 본다. 허용 경로는 `test/acceptance/result-expectation-gap/**` · `integration_test/acceptance/result-expectation-gap/**` · `.planning/epics/result-expectation-gap/impl/TASK-15.md` 다. `apps/web`·`packages` 가 diff 에 없어야 한다. 같은 diff 의 `git diff -U0` hunk 가 TC-004·005·010~027·029·033·034 `it` 블록 줄 범위 밖임을 PR 본문에 적는다 | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `test/acceptance/result-expectation-gap/**`·`integration_test/acceptance/result-expectation-gap/**`·이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-15.md` 밖의 경로를 담지 않고, 세션이 Product 저장소에 쓴 파일이 0개다. 같은 diff 에서 TC-004·005·010~027·029·033·034 의 `it` 블록 줄이 바뀌지 않았다는 확인을 PR 본문에 적는다. <!-- style-exempt: task V1 원문 인용 --> |
| V2 | 2, 3, 4 | integration | base 에서 `corepack pnpm test test/acceptance integration_test/acceptance` 를 돌려 TC-001·002·003·006·007·008·009·028·035 가 각각 실행 1·skip 0 이고 실패 사유가 assertion 인지 TC 별 첫 실패 메시지로 확인한다. import 오류 · `notFound()`/404 · `ENOENT`(골든 파일 없음)로 끝난 TC 가 없어야 한다. 다른 TC 결과가 base 와 같은지 본다(비교용으로 변경 전 상태의 같은 명령 결과를 batch 1 시작 전에 한 번 저장해 둔다). vitest 요약과 TC 별 첫 실패 메시지 첫 줄을 PR 본문에 적는다. 다른 worktree 사본이 섞이면 경로 인자로 좁힌다 | base 의 epic root 는 TASK-5 가 머지되지 않아 결과 본문 조립이 스텁이다. `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-001·002·003·006·007·008·009·028·035 가 각각 실행 1·skip 0 이고 실패 사유가 assertion 실패다. 모듈 import 오류·`notFound()`/404 로 끝난 렌더·`ENOENT` 로 끝나면 assertion 실패가 아니다. 다른 TC 의 결과는 base 와 같다. vitest 요약과 TC 별 실패 메시지 첫 줄이 PR 본문에 있다. <!-- style-exempt: task V2 원문 인용 --> |
| V3 | 1~4 | static | 여섯 가지를 본다. (1) `rg -n "monthFortune\|\.short\b\|올해와 이달\|year and month ahead" test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 가 0줄. (2) `rg -n "process\.env\.(ENABLED_LOCALES\|GLOBAL_LAUNCH)\s*=" test/acceptance integration_test/acceptance` 가 0줄. (3) 두 디렉터리에서 `rg -n "\.skip\|\.todo\|\.only"` 가 0줄. (4) `ls test/acceptance/result-expectation-gap/__golden__/` 에 `.en.html` 이 없다. (5) `.ko.html` 셋 머리 주석의 sha 두 줄이 `git merge-base origin/main origin/epic/result-expectation-gap` 과 같다. (6) 유료 안내 자리 경로 diff 가 비었다는 명령 출력을 PR 본문에 붙인다 | `rg -n "monthFortune|\.short\b|올해와 이달|year and month ahead" test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 가 0줄, `rg -n "process\.env\.(ENABLED_LOCALES|GLOBAL_LAUNCH)\s*=" test/acceptance integration_test/acceptance` 가 0줄, 두 디렉터리에서 `rg -n "\.skip|\.todo|\.only"` 가 0줄이다. `ls test/acceptance/result-expectation-gap/__golden__/` 에 `.en.html` 이 없고 `.ko.html` 셋의 머리 주석 sha 가 `git merge-base origin/main origin/epic/result-expectation-gap` 과 같다. 2절의 유료 안내 자리 경로 diff 가 비었다는 명령 출력이 PR 본문에 있다. <!-- style-exempt: task V3 원문 인용 --> |
| V4 | 1~4 | static | 순서대로 `corepack pnpm install --frozen-lockfile --prefer-offline` · `corepack pnpm test --exclude '**/acceptance/**'`(`--reporter=verbose` 의 실행 파일 목록에 `acceptance` 가 든 경로 0개 확인) · `corepack pnpm typecheck` · `corepack pnpm --filter @crossfate/web lint` · `corepack pnpm build` 를 돌려 모두 종료 코드 0 인지 본다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이고(CIC-0001 명령), 두 번째 명령의 실행 파일 목록(`--reporter=verbose`)에 `acceptance` 가 든 경로가 0개다. <!-- style-exempt: task V4 원문 인용 --> |

검증 한 줄(전 batch 뒤 게이트 래퍼): `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap`. red-first 확인: `corepack pnpm test test/acceptance integration_test/acceptance`. 다른 worktree 사본이 섞이면 `test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 로 좁힌다. 이 인수 시험은 red 가 정상이다. 게이트 래퍼가 acceptance 를 red 로 보고하면 그 요약과 TC 별 첫 실패 메시지를 PR 본문에 적는다. `typecheck` 가 실패하면 import 타입 오류부터 고친다.

## 5. 리스크·트레이드오프

- 리스크: 영어 렌더가 404 로 끝나 엉뚱한 사유로 red 가 된다. 대응: batch 1 probe 와 TC 별 첫 실패 메시지 확인. TC-001·003·035 는 `ko` 가 먼저 실패해 `en` 까지 닿지 않으므로 probe 가 유일한 방어선이다.
- 리스크: `isGlobalLaunchEnabled` 를 켜면 `ko` 링크가 `/ko` 로 바뀌고 `en` 유료 안내가 열린다(A3). 대응: 기본 false 로 두고 켜야 하는 파일만 옵션을 쓴다. 승인자가 task 글대로를 원하면 미결 표 첫 행 절차를 따른다.
- 리스크: 골든을 epic root 작업트리에서 뽑으면 `page.tsx` 쪽 변경(fortune-calendar · global-launch)이 조각 형제에 섞일 수 있다. 대응: batch 3 의 2단계와 6단계(page.tsx diff 확인 / 새 조각을 기존 골든과 견줌 / 조각 밖 요소가 섞이면 멈춤).
- 리스크: `head-checks.ts` 의 30개 단언이 같은 headChecks 를 쓰는 다른 TC 파일(TC-033 등)의 첫 실패 위치를 바꾼다. 대응: 새 Key 는 이미 `ux-key.ts` 에 있어 통과한다. batch 4 에서 TC-033 결과가 base 와 같은지 견준다.
- 리스크: `withReading` 변형 id 가 `r-reg-` 접두를 따라 `createReadingSource` 의 기존 id 찾기에 가려질 수 있다. 대응: 변형 맵을 먼저 보고 `env.test.ts` 확인 시험 (가)와 (다)가 막는다.
- 리스크: `ResultReading` 타입이 바뀌면 `tsc` 가 깨진다. 대응: V4 `typecheck` 에서 걸린다.
- 공용 심볼 fan-in: 수정하는 export(`createReadingSource` · `loadReadings` · `pickRepresentatives` · `RESULT_UX_REGISTRY` · `expectKeysMatchRegistry`)는 이 에픽 인수 시험 지원 모듈이다. 호출처는 `integration_test/acceptance/result-expectation-gap/**` 와 `test/acceptance/result-expectation-gap/**` 안뿐이다(`page-*.test.ts` 다섯 파일 · `env.test.ts` · `paid-slot-golden.test.ts`). 기존 시그니처는 바꾸지 않고 추가만 한다. graphify skip 사유: 시험 지원 코드 변경이고 `apps/web` export 를 건드리지 않는다. 호출 관계는 위 두 디렉터리 안 import 로 이미 확인했다.
- 대응 요약: 모든 단언은 TC 의 `it` 하나 안에서 `expect.soft` 와 `settle` 로 assertion 으로만 끝나게 한다. 오라클은 테스트 계획 사본의 문자열과 사람이 적은 목록이다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit / {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static (batch 1 변경은 허용 경로 안 파일뿐, probe 는 `git add` 뒤 `git rm -f` 로 지움) / V2 이 batch 몫 없음(batch 2~4) / V3 부분 · static (batch 1 파일에서 `monthFortune`·`.short`·옛 제목·환경 값 대입·skip 0줄. 남은 `page-content.test.ts` 의 `monthFortune`·`short` 는 batch 2 몫) / V4 충족 · static `gate_verify.sh` install·test·typecheck·lint·build 5/5 (`GATE_VERIFY_RESULT=green checks=5 sha=da04cae`). 확인 시험 `env.test.ts` 20개 통과. probe(`renderResultHtml("en", GOLDEN_RESULT_ID)`, 영어 문맥 `globalLaunch` 기본)가 404 없이 `main` 까지 렌더됨 → A3 확인 | skip: 시험 지원 코드 변경이고 `apps/web` export 를 건드리지 않음. 기존 시그니처는 그대로고 `withReading`·`resetReadingVariants`·`englishConfigModule` 이 추가뿐 | 해당 없음: 새 지원 도우미라 되돌릴 판정 코드가 없다. 확인 시험이 도우미의 동작 자체를 본다 | 테스트: `integration_test/acceptance/result-expectation-gap/env.test.ts` ← V2·V3 지원 — 신규 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 2<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응 (변형 patch 한 칸만 바뀜 / 함수 patch 가 base 를 받음 / 모르는 base 는 null / 영어 문맥 켬과 globalLaunch 옵션). 기존 `diffCopy` 기대 문자열과 `stubReading` 은 새 `ResultReading` 모양으로 맞춤<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static (batch 2 변경은 `page-order.test.ts`·`page-content.test.ts` 둘뿐, `apps/web`·`packages` 변경 없음) / V2 이 batch 몫 충족 · integration `corepack pnpm exec vitest run integration_test/acceptance/result-expectation-gap/page-order.test.ts integration_test/acceptance/result-expectation-gap/page-content.test.ts`: TC-001·003·002·009 각각 실행 1·skip 0·assertion 실패. 첫 실패 줄 — TC-001 `ko 창작자 의 01.result_body 요소 수: expected +0 to be 1` / TC-003 `ko 창작자 의 구획 수: expected 0 to be greater than or equal to 1` / TC-002 `R_FOUR 요약 줄: expected [] to deeply equal [ '상반기에는 일이 많이 몰려요.', …(2) ]` / TC-009 `어긋난 결과: expected [ …(156) ] to deeply equal []`. 렌더 던짐·404·import 오류로 끝난 TC 없음 / V3 이 batch 파일 충족 · static (두 파일에서 `monthFortune`·`.short`·옛 제목·환경 값 대입·skip/todo/only 0줄) / V4 충족 · static `gate_verify.sh` 5/5 (`GATE_VERIFY_RESULT=green checks=5 sha=186a2b6`). 첫 실행은 `en-paywall-pages.test.tsx` 한 건이 `Unexpected end of JSON input` 으로 red 였고 같은 명령 재실행에서 통과해 이 batch 변경과 무관한 흔들림으로 본다 | skip: 시험 파일만 바꾸고 `apps/web` export 를 건드리지 않음. `withReading`·`englishConfigModule` 은 batch 1 에서 추가분만 | 해당 없음: 이 batch 는 base 에서 red 여야 하는 인수 시험이라 red 확인이 그 증거다. 구현 코드가 없어 되돌릴 대상이 없다 | 테스트: `integration_test/acceptance/result-expectation-gap/page-order.test.ts`, `page-content.test.ts` ← V2 — 케이스 4개(TC-001·003·002·009) / 경계값 1·단위 변환 0·판정 순서 2·null 빈값 2·화면 동작 4 (한 케이스가 둘 이상에 걸쳐 합계가 케이스 수보다 큼)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음. TC-002 제목만 테스트 계획 2절 새 제목으로 바꿈 (`TC-result-expectation-gap-001 결과 본문 첫 덩어리가 운세 요약이고 유형 이름·성격 설명은 유료 안내 자리 뒤에 온다` / `TC-result-expectation-gap-003 처음 렌더에서 나머지 구획은 제목만 보이고 본문은 숨어 있다` / `TC-result-expectation-gap-002 운세 요약 줄은 그 결과 올해 운세 글을 문장으로 나눈 앞쪽 문장을 순서대로 최대 3개 담는다` / `TC-result-expectation-gap-009 반응 항목은 성격 설명 앞에서부터 이어진 특징 문장 3~4개이고 항목마다 선택지 둘이 있다`)<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응. TC 하나가 `it` 하나이고 경계 사례·빈 구획·출생 시각 없음은 그 `it` 안에서 돈다 (테스트 계획 2절 규칙). TC-002 문장 경계 기대값은 사람이 적은 목록이고 `splitFortuneSentences` 로 만들지 않음<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · static (batch 3 변경은 `__golden__` ko 셋 수정·en 셋 삭제·`paid-slot-golden.test.ts` 뿐, `apps/web`·`packages` 변경 없음) / V2 이 batch 몫 충족 · integration `corepack pnpm exec vitest run test/acceptance/result-expectation-gap/paid-slot-golden.test.ts`: `env:` 모양 시험 green, TC-008 실행 1·skip 0·assertion 실패. 첫 실패 줄 `unpurchased ko 의 01.paid_slot 요소 수: expected +0 to be 1`. 404·import 오류·ENOENT 아님 / V3 충족 · static (`.en.html` 0개, ko 셋 머리 주석 sha 두 줄이 `git merge-base origin/main origin/epic/result-expectation-gap` = `5a7e733f596673699158f032936b8dd89c65b29d` 와 같음. 유료 안내 자리 경로 diff 와 `page.tsx` diff 모두 출력 없음. `test/acceptance` 전체 패턴 검색에서 이 에픽 밖 `fortune-calendar/golden-non-korean.test.tsx` 1건만 걸림) / V4 충족 · static `gate_verify.sh` 5/5 (`GATE_VERIFY_RESULT=green checks=5 sha=dcaca8b`). 골든 견줌: locked·opened 는 머리 주석 줄만 바뀜, unpurchased 는 결제 화면 마크업(`ux.global_launch.04.*` Key 추가·form 속성)만 바뀜, 조각 밖 요소 섞임 없음. 추출용 임시 시험은 `git add` 뒤 `git rm -f` 로 지움 | skip: 시험 파일과 골든만 바꾸고 `apps/web` export 를 건드리지 않음 | 해당 없음: 인수 시험이라 base 에서 red 여야 하고 red 확인이 그 증거다 | 테스트: `test/acceptance/result-expectation-gap/paid-slot-golden.test.ts` ← V2 — 케이스 2개(env 모양 1·TC-008 1) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 1<br>테스트 이름: 제목 2개 대조, 걸린 것 없음. env 제목을 ko 세 파일과 en 파일 없음으로 바꿈<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응. 로캘 줄임으로 TC-008 `it` 은 하나 그대로<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · static (batch 4 변경은 `page-paid-slot.test.ts`·`page-creator-only.test.ts`·`page-chunks.test.ts` 셋뿐, `apps/web`·`packages` 변경 없음. `page-creator-only.test.ts` 의 diff hunk 는 줄 9·33~35·55 뿐이라 TC-033 `it` 블록 글자는 그대로) / V2 충족 · integration `corepack pnpm exec vitest run test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap`: 아홉 TC(001·002·003·006·007·008·009·028·035) 각각 실행 1·skip 0·assertion 실패. 첫 실패 줄 — TC-001 `ko 창작자 의 01.result_body 요소 수: expected +0 to be 1` / TC-002 `R_FOUR 요약 줄: expected [] to deeply equal [ ... ]` / TC-003 `ko 창작자 의 구획 수: expected 0 to be greater than or equal to 1` / TC-006 `ko 창작자 의 01.fortune_summary 수: expected +0 to be 1` / TC-007 `ko 창작자 열기 전 의 01.fortune_summary 수: expected +0 to be 1` / TC-008 `unpurchased ko 의 01.paid_slot 요소 수: expected +0 to be 1` / TC-009 `어긋난 결과: expected [ ...(156) ] to deeply equal []` / TC-028 `ko 창작자 렌더의 03.reaction_list 수: expected +0 to be 1` / TC-035 `사지 않음 ko 창작자 의 01.result_body 수: expected +0 to be 1`. 404·import 오류·ENOENT·렌더 던짐으로 끝난 TC 없음. 이 batch 세 파일 실행 요약 `Test Files 3 failed (3) / Tests 5 failed (5)` (TC-006·007·028·033·035). 다른 TC: 029(`result-reaction-privacy.json` 없음)·033(`반응 항목 수: expected 0 to be >= 3`)·034(`aria-pressed` undefined)는 이 에픽의 기존 red 이고 이 batch 변경 줄과 무관하다. 나머지는 green. 전체 실행에서 red 인 파일은 8개(page-chunks·page-paid-slot·page-order·page-content·page-creator-only·paid-slot-golden + 기존 red 인 privacy-item·reaction-reopen)이고 요약 줄 숫자는 head 로 잘려 적지 못했다 / V3 이 batch 파일 충족 · static (세 파일에서 `monthFortune`·`.short`·옛 제목·환경 값 대입·skip/todo/only 0줄) / V4 충족 · static `gate_verify.sh` 5/5 (`GATE_VERIFY_RESULT=green checks=5 sha=f5f7413`) | skip: 시험 파일만 바꾸고 `apps/web` export 를 건드리지 않음. `isPaidSaleOpen` 은 import 만 하고 대체하지 않음 | 해당 없음: 인수 시험이라 base 에서 red 여야 하고 red 확인이 그 증거다 | 테스트: `integration_test/acceptance/result-expectation-gap/page-paid-slot.test.ts`, `page-creator-only.test.ts`, `page-chunks.test.ts` ← V2 — 케이스 4개(TC-006·007·028·035) / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 2·화면 동작 4 (한 케이스가 둘 이상에 걸쳐 합계가 케이스 수보다 큼)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음 (제목은 기존 그대로, 테스트 계획 2절 제목과 같음)<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응. TC-035 의 열네 경우와 TC-006·007 의 ko·en 분기는 `it` 하나 안에서 돈다. en 기대값은 빈 `paid_slot` 이고 ko 진입 값은 골든과 견줌<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 아홉 TC 중 green 인 것이 나오면 task 글로 풀지 않고 PR 본문에 적어 멈춘다(`plan-qa-04` / task N절). TC-008 은 `01.paid_slot` Key 를 기대해 base 에서 red 로 판단한다.
- TC-002 의 문장 경계 기대값은 사람이 적은 목록이다. `splitFortuneSentences` 는 경계 사례 호출의 대상일 뿐 기대값 생성에 쓰지 않는다.
- TASK-5 는 이 task 뒤에 아홉 TC 로 검증한다(TASK-5 deps).
- 이 문서를 쓰는 동안 `fortune-summary.ts` 본문이 눈에 들어왔다(export 이름과 시그니처 확인 목적). 기대값은 그 본문이 아니라 테스트 계획 사본의 사람이 적은 목록에서 가져왔다.
