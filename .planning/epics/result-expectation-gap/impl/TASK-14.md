<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-02
last-reviewed: 2026-11-02
status: draft
epic-key: result-expectation-gap
task-id: TASK-14
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-14.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related:
  - .planning/epics/result-expectation-gap/impl/TASK-3.md
  - .planning/epics/result-expectation-gap/impl/TASK-8.md
supersedes: null
superseded-by: null
---

# Impl: TASK-14 운세 요약을 올해 운세 글 문장 나누기로 바꾸고 결과 읽기·결과 문구·조립 모델의 꼴을 ADR-0016 새 판에 맞추며 올해 운세 글 문장 수와 기존 정확도 안내를 센다

## 판정 요약

- 만드는 것
  - `splitFortuneSentences`·`FORTUNE_SENTENCE_END`·`FORTUNE_SENTENCE_CLOSERS` 와 `pickFortuneSummary(year)` 의 `{ lines, sentenceCount }`.
  - `ResultReading` 에서 `monthFortune` 을 빼고 `birthTimeKnown` 을 더한다. 읽는 곳도 걷어낸다. 선택 스냅숏은 빈 `month_fortune` 구획을 계속 낸다.
  - `listYearFortuneTexts(locale)` 와 문장 수 단위 시험.
  - `ResultLayoutMessages.birthTimeNotice` 와 새 제목 값. `ResultElement01` 의 `birth_time_notice`. `ResultBodyModel` 의 `fortuneSummary.birthTimeNotice`·`paidSaleOpen` 꼴(스텁 기본값).
  - batch 는 여섯 개다.
- 지금 판정할 것
  1. task V2 와 task 2절이 서로 부딪칩니다. 2절·V4 는 `ResultReading.monthFortune` 을 없애라 합니다. V2 는 `test/acceptance/**` 를 고치지 않은 채 TC-026 이 통과하라 합니다. 그런데 `test/acceptance/result-expectation-gap/selection-golden.test.ts:144` 가 `buildResultReading` 이 낸 객체에서 `...read.monthFortune` 을 펼칩니다. 필드가 없으면 `[...undefined]` 로 TypeError 가 나서 TC-026 이 던집니다. TC-024 는 `dumpSelection` 만 써서 영향이 없습니다. 이 문서는 task 본문(2절·V4)을 따라 필드를 빼고 TC-026 이 batch 3 에서 깨진다고 봅니다. 풀 길은 아래 미결 사안 1 입니다.
  2. 문구 파일 경로. task 2절은 `apps/web/i18n/{ko,en}/` 이라 했습니다. 실제 `resultLayout` 문구는 TASK-3 이 `apps/web/i18n/result-layout.json`({ko, en})에 두었습니다. 이 task 는 그 파일을 고칩니다. ko·en 밖 로캘은 지금처럼 한국어로 돕니다(`getResultLayoutMessages` 의 대체 규칙).
  3. `yearFortune` 의 fortune-calendar 올해 단계 분기는 `buildResultReading` 에 넣지 않습니다(5절 판정). task 2절이 허용한 갈래이고 TASK-5 가 페이지에서 맞춥니다.
  4. `ResultLoadingIndicator.tsx` 는 고치지 않습니다. 지금 자리표시는 이미 운세 요약 칸 하나(줄 없음)와 유료 안내 칸과 구획 줄 셋이라 ADR-0016 2절 불러오는 중 꼴과 같습니다. 시험으로 이 꼴을 고정만 합니다(batch 5).
  5. 조건부 사전 수정(줄임표로 맺은 ko 올해 운세 값)은 batch 를 두지 않습니다. 소스를 읽어 센 결과 ko·en 모두 `…` 가 0개입니다(3.3). batch 4 의 단위 시험이 확정 셈을 냅니다. 줄임표 값이 나오면 그 값만 고치는 batch 를 뒤에 끼웁니다.
- 남은 위험
  - 미결 1 이 풀리기 전에는 TC-026 이 red 입니다.
  - 옛 인수 시험 `page-content.test.ts`·`page-order.test.ts`·`env.test.ts`·`support/copy.ts` 가 옛 `pickFortuneSummary(year, month)`·옛 제목·`monthFortune` 을 씁니다. 이 task 의 `tested-by` 가 아니고 TASK-15 가 다시 쓰므로 batch 1·3·5 뒤 red 인 것이 예상입니다(task N절).
  - fortune-calendar `yearFortune` 의 문장 수는 이 task 가 세지 않습니다. 분기를 TASK-5 로 넘겼기 때문입니다.
  - 게이트 배정 검사 스크립트가 `skipped` 였습니다(task 「검증 기준」의 `V{n} [게이트]:` 줄 형식을 못 읽음). 판정을 안 한 것이라 V1~V5 가 4절 표에 모두 있고 게이트 값이 unit·widget·integration·static 뿐임을 손으로 확인했습니다. task 의 `[golden]` 은 선례(TASK-8 V2)대로 `integration` 으로 배정했습니다.

- 미결 1 해소(2026-11-02 대화 세션): 그 한 줄은 이 PR 이 아니라 QA 쪽 별도 PR #308 로 epic root 에 먼저 넣었다(엔지니어 PR 이 인수 시험을 고치면 scope_violation 이라서다). 제목 문구 기대값도 #309 로 먼저 넣었다. epic root 를 이 브랜치에 합친 head(`fb84c4e`)에서 `git diff --stat origin/epic/result-expectation-gap...HEAD -- test integration_test` 가 비어 있고(V2 의 「인수 시험을 고치지 않음」), `selection-golden.test.ts`·`korean-style.test.ts` 3 tests passed 로 TC-024·025·026 이 green 이다. `corepack pnpm typecheck` 종료 코드 0(V5, 인수 시험은 tsc 범위 밖). 남은 red(TC-001·002·003·006·007·009·028·029·033·035, env.test 의 문구 상수 견주기)는 TASK-5·7·15 의 몫이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-026 이 `test/acceptance/.../selection-golden.test.ts:144` 의 `...read.monthFortune` 때문에 `monthFortune` 을 뺀 뒤 던진다. V2 의 "인수 시험을 고치지 않음"과 2절·V4 의 "필드를 뺀다"가 함께 서지 못한다 | 사람 또는 오케스트레이터(task 수정 권한) | 셋 중 하나를 고른다. (A 권장) 그 한 줄을 지우는 편집만 이 PR 에 허용한다. 인수 시험의 뜻(en 문장이 골든에 있다)은 그대로다. (B) TC-026 수리를 TASK-15 에 넘기고 이 task 의 V2 에서 TC-026 을 뺀다. (C) 필드를 살린 채 V4 의 0줄 기준을 푼다(2절과 반대라 비권장). 답이 없으면 worker 는 batch 3 까지 구현하고 batch 3 끝 게이트의 TC-026 red 를 PR 본문에 적어 draft 로 보낸다 |

## 1. 가정·전제

- A1: 이 worktree 는 `origin/epic/result-expectation-gap` 에서 갈라졌습니다. TASK-1(결과 읽기·고르기·선택 골든)과 TASK-3(문구·불러오는 중)과 TASK-8(ko 사전 다시 쓰기)이 이미 들어와 있습니다. 아래 사전 값은 TASK-8 뒤 값입니다.
- A2: fortune-calendar 에픽의 `yearFortuneLine` 이름은 코드에 없습니다. 같은 일을 하는 심볼은 `apps/web/server/fortune-calendar/year-content.ts` 의 `yearFortune(person, year)` 입니다. 결과 페이지가 `getResultYearView` 로 부르고 `result-year-view.ts` 가 `fortune` 칸에 담아 `YearArea` 가 그립니다. ADR 문장의 `yearFortuneLine` 을 이 심볼로 읽습니다.
- A3: 문장 경계 규칙은 `context/TASK-0a.md` 2.1 의 「문장 경계」 그대로입니다. ADR 이 제외하는 것은 줄임표 `…`(U+2026) 하나뿐입니다. ASCII `...` 는 `.` 연속이라 끝 부호 연속으로 봅니다. 이 선택을 시험으로 고정합니다(`...` 뒤가 공백이면 끊김). 지금 사전에 ASCII 세 점은 없습니다.
- A4: `listYearFortuneTexts` 의 `{ key, text }` 에서 `key` 는 `fortune.stages.<십신>` 또는 `fortune.plain` 입니다. `text` 는 `fmt(thisYear 틀, { year, headline, body })` 로 만든 완성 글입니다. `year` 는 `SELECTION_REFERENCE_TIME` 의 연도(2026)를 씁니다. 이 식은 `thisYearLine`(`packages/narrate/src/fortune.ts:196`)과 같아야 합니다. 그래서 시험이 선택 픽스처 39개의 실제 `yearFortune[0].text` 가 이 목록 안에 있는지 대조합니다.
- A5: `birthTimeKnown` 은 `Boolean(input.time)` 입니다. 결과 페이지가 지금 쓰는 판정 `!stored.input.time` 의 부정과 같습니다. `00:00` 은 글자가 있으므로 알려진 시각입니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/result-view/fortune-summary.ts` | 수정 | `FORTUNE_SENTENCE_END`·`FORTUNE_SENTENCE_CLOSERS`·`splitFortuneSentences` 추가. `pickFortuneSummary(year)` 를 `{ lines: string[], sentenceCount }` 로 바꿈. 이달 인자와 번갈아 모으기와 옛 짧음 표지 삭제. `FORTUNE_SUMMARY_LINES` 는 유지 | read |
| `apps/web/server/result-view/__tests__/fortune-summary.test.ts` | 수정 | 옛 이달·번갈아·짧음 시험을 새 판으로. 경계 사례 (가)~(마)와 `R_FOUR`·`R_TWO` 와 `pickFortuneSummary` | read |
| `apps/web/server/result-view/sentence-sources.ts` | 수정 | `assertSourcesValid` 의 `...reading.monthFortune` 한 줄 삭제 | read |
| `apps/web/server/results/selection-snapshot.ts` | 수정 | `section("month_fortune", reading.monthFortune)` 를 빈 목록 `section("month_fortune", [])` 로. 구획 id 목록과 순서는 골든과 같게 둔다(TC-024) | read |
| `apps/web/server/results/korean-sentences.ts` | 수정 | 렌더 문장 수집에서 `["month_fortune", reading.monthFortune]` 항목 삭제(항상 빈 목록이었다). `listYearFortuneTexts(locale)` 추가 | read |
| `apps/web/server/results/__tests__/year-fortune-texts.test.ts` | 신규 | ko·en 값마다 문장 수 1 이상. 값 수와 최소와 1문장·2문장·0문장 수. 줄임표 맺음 없음. 픽스처 실제 글이 목록 안 | read |
| `apps/web/server/result-view/result-reading-source.ts` | 수정 | `ResultReading` 에서 `monthFortune` 삭제. `birthTimeKnown: boolean` 추가 | read |
| `apps/web/server/result-view/result-reading.ts` | 수정 | 반환 객체에서 `monthFortune: []` 삭제. `birthTimeKnown: Boolean(input.time)` 추가 | read |
| `apps/web/server/result-view/__tests__/result-reading.test.ts` | 수정 | `allSentences` 의 `monthFortune` 펼침과 "이달 운세 문장은 없고" 시험을 새 판으로. `birthTimeKnown` 시험 추가 | read |
| `apps/web/components/result-layout/messages.ts` | 수정 | `ResultLayoutMessages` 에 `birthTimeNotice` 추가(JSON 이 값을 준다) | read |
| `apps/web/i18n/result-layout.json` | 수정 | ko `fortuneSummaryTitle` 을 `올해의 운세` 로. en 은 `Your year ahead` 로. 두 로캘에 `birthTimeNotice` 추가 | read |
| `apps/web/components/result-layout/__tests__/messages.test.ts` | 수정 | ko·en 기대 객체를 네 칸으로. 새 제목과 새 안내 값 | read |
| `apps/web/components/result-layout/__tests__/ResultLoadingIndicator.test.tsx` | 수정 | `messages` 를 직접 넘기는 줄의 객체에 `birthTimeNotice` 추가. 자리표시 꼴 시험 추가 | read |
| `apps/web/components/result-layout/ux-key.ts` | 수정 | `ResultElement01` 에 `birth_time_notice` | read |
| `apps/web/server/result-view/assemble.ts` | 수정 | `ResultBodyModel.fortuneSummary` 에 `birthTimeNotice: string \| null`. 모델에 `paidSaleOpen: boolean`. `assembleResultBody` 입력에 `paidSaleOpen`. 스텁이 `null`·`false` 를 낸다 | read |

**손대지 말 것**
- `apps/web/server/results/__fixtures__/**`(골든 `selection-base.json` 을 다시 뽑지 않음), `test/acceptance/**`, `integration_test/acceptance/**`(V2). 미결 1 의 (A)가 선택되면 `selection-golden.test.ts:144` 한 줄만 예외입니다.
- `apps/web/components/result-layout/ResultLoadingIndicator.tsx`: 읽어 확인한 결과 변경이 없습니다(판정 4).
- `apps/web/app/[locale]/result/[id]/page.tsx`: 시각 없음 안내(`t.noTime`, 264행)와 올해 칸 분기를 그대로 둡니다(TASK-5). `ui.json` 의 `result.noTime` 키도 남깁니다.
- `apps/web/server/reactions/handle-reaction.ts`·`reaction-items.ts`: `ResultReading.personality` 만 읽어 영향이 없습니다.
- `packages/narrate/**` 사전과 고르기 함수. `apps/web/server/fortune-calendar/**`.

## 3. Commit 로드맵

각 batch 끝에 그 batch 시험 파일을 `corepack pnpm exec vitest run --exclude '.worktrees/**' --exclude '**/node_modules/**' <파일>` 로 돌리고 `corepack pnpm typecheck` 를 돌립니다. 마지막 batch 끝에 V5 전체를 돌립니다. 경계값(문장 끝 판정)과 null 빈값(`time` 없음)과 판정 순서(줄바꿈 먼저, 끝 부호 뒤 닫는 부호)를 새로 쓰므로 해당 batch 에 새 시험을 둡니다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 운세 요약을 올해 운세 글 문장 나누기로 바꾼다 | `apps/web/server/result-view/fortune-summary.ts` `apps/web/server/result-view/__tests__/fortune-summary.test.ts` | 새 시험 `fortune-summary.test.ts`. 경계 사례 (가)~(마)와 끝 부호 연속·닫는 부호·앞뒤 공백·빈 조각과 `R_FOUR`·`R_TWO` 와 `lines`·`sentenceCount` |
| 2 | `monthFortune` 을 읽는 곳을 걷어낸다(필드는 아직 둔다) | `apps/web/server/result-view/sentence-sources.ts` `apps/web/server/results/selection-snapshot.ts` `apps/web/server/results/korean-sentences.ts` | 새 판정 없음. 기존 `selection-golden.test.ts`(비인수)와 `korean-style.test.ts` 가 그대로 green 이고 `dumpSelection` 의 구획 id 목록이 batch 전과 같다 |
| 3 | `ResultReading` 꼴을 새 판으로: `monthFortune` 삭제와 `birthTimeKnown` 추가 | `apps/web/server/result-view/result-reading-source.ts` `apps/web/server/result-view/result-reading.ts` `apps/web/server/result-view/__tests__/result-reading.test.ts` | 새 시험 `result-reading.test.ts`: `time` 있음·`00:00`·없음·빈 문자열의 `birthTimeKnown`. 반환 객체에 `monthFortune` 키 없음. 선택 골든 단위 시험 green. 미결 1 영향으로 TC-026 red 가능 |
| 4 | `listYearFortuneTexts` 와 올해 운세 글 문장 수 시험 | `apps/web/server/results/korean-sentences.ts` `apps/web/server/results/__tests__/year-fortune-texts.test.ts` | 새 시험 `year-fortune-texts.test.ts`. 0문장 값이 있으면 멈추고 CR(task 3절) |
| 5 | 결과 화면 문구에 `birthTimeNotice` 를 더하고 요약 제목을 새 판으로 | `apps/web/components/result-layout/messages.ts` `apps/web/i18n/result-layout.json` `apps/web/components/result-layout/__tests__/messages.test.ts` `apps/web/components/result-layout/__tests__/ResultLoadingIndicator.test.tsx` | 새 시험 `messages.test.ts`(ko·en 네 칸 값)와 `ResultLoadingIndicator.test.tsx`(자리표시 꼴) |
| 6 | `birth_time_notice` Key 와 조립 모델 꼴(`paidSaleOpen`·`birthTimeNotice`) | `apps/web/components/result-layout/ux-key.ts` `apps/web/server/result-view/assemble.ts` | 새 판정 없음(꼴만). 타입 검사와 V4 grep. 이 batch 끝에 V5 다섯 명령 전부 |

순서 이유는 이렇습니다.
- 1 은 의존이 없습니다.
- 2 를 3 앞에 두면 필드를 빼는 batch 3 이 한 번에 green 입니다. 읽는 곳이 먼저 필드를 안 봅니다.
- 4 는 3 뒤입니다. `korean-sentences.ts` 가 `monthFortune` 을 이미 안 읽는 상태에서 함수를 더합니다.
- 5 가 `messages.ts` 타입에 칸을 더하므로 `ResultLoadingIndicator.test.tsx` 의 객체 리터럴도 같은 batch 에서 고칩니다(typecheck).
- 6 의 `assemble.ts` 가 `ResultLayoutMessages` 를 쓰므로 5 뒤입니다.

### batch 별 구현 메모

- batch 1 알고리즘
  - 입력을 줄바꿈(`\r\n`·`\n`·`\r`)으로 먼저 나누어 각 줄을 따로 훑습니다.
  - 줄 안에서 `FORTUNE_SENTENCE_END` 글자를 하나 이상 연속으로 먹습니다. 이어 `FORTUNE_SENTENCE_CLOSERS` 를 0개 이상 먹습니다. 다음 글자가 공백이거나 줄 끝일 때만 끊습니다.
  - 끊은 조각은 `trim()` 해서 빈 조각을 버립니다. 글자는 바꾸지 않습니다. `…` 는 END 에 넣지 않습니다.
  - 상수는 ADR 6절 꼴(`readonly [...]` 튜플)로 이 파일에만 둡니다.
  - 이 파일에 영어 낱말 `short` 를 쓰지 않습니다(V4. 주석 포함).
  - `pickFortuneSummary(year: readonly ReadingSentence[])` 는 항목마다 `splitFortuneSentences(item.text)` 를 이어 붙입니다.
- batch 1 시험 이름(제안)
  - `줄바꿈은 끝 부호가 없어도 문장 경계다`
  - `물음표와 느낌표로 끝난 두 문장을 둘로 나눈다`
  - `마침표 바로 뒤에 글자가 붙은 소수점에서는 끊지 않는다`
  - `줄임표는 끝 부호가 아니라 한 문장으로 남는다`
  - `공백만 있는 글은 빈 목록이다`
  - `닫는 따옴표는 앞 문장에 붙는다`
  - `R_FOUR 한 항목은 사람이 적은 네 문장으로 나뉜다`
  - `R_TWO 두 항목은 이어 붙여 두 문장이다`
  - `문장이 4개여도 요약 줄은 앞 3개이고 sentenceCount 는 4 다`
  - `문장이 2개면 줄도 2개이고 빈 줄 자리가 없다`
  - `올해 글이 비면 lines 는 빈 배열이고 sentenceCount 는 0 이다`
  - `줄 수 상수는 3이다`
- batch 1 기대값은 TC-002(`context/TASK-0b.md` 95~97행)의 사람이 적은 목록을 글자 그대로 옮깁니다.
  - (가) `첫째 문장이에요.\n둘째 줄은 부호가 없어요` 는 [`첫째 문장이에요.` / `둘째 줄은 부호가 없어요`].
  - (나) `그럴까요? 그렇죠!` 는 [`그럴까요?` / `그렇죠!`].
  - (다) `숫자 3.5는 끊지 않아요. 끝.` 는 [`숫자 3.5는 끊지 않아요.` / `끝.`].
  - (라) `말끝을 흐려요… 그래도 한 문장이에요.` 는 글 전체 한 문장.
  - (마) 공백 두 칸은 [].
  - `R_FOUR` 는 항목 하나 `상반기에는 일이 많이 몰려요. 7월쯤 1.5배 바빠져요! 쉬는 날을 먼저 정해 두세요. "올해는 거절도 일이에요."` 이고 네 문장 목록은 TC-002 원문 그대로입니다. `R_TWO` 는 두 항목 `돈이 들어오는 길이 넓어져요.` 와 `다만 큰 지출은 가을 뒤로 미루세요` 이고 두 문장입니다.
- batch 2: 세 파일 모두 한 줄씩 지우거나 바꿉니다. `selection-snapshot.ts` 는 `section("month_fortune", [])` 로 순서(두 번째 구획)를 유지합니다.
- batch 3: `result-reading.ts` 의 `buildReadingBundle` 반환 `reading` 에 `birthTimeKnown: Boolean(input.time)` 을 더합니다. `BirthFixtureInput` 은 `BirthInput` 이라 `time?: string` 입니다.
- batch 4: 구현은 `const f = pack(locale).fortune` 으로 시작합니다. 값 목록은 `Object.entries(f.stages)` 의 `[십신 meaning]` 쌍과 `["plain" f.plain]` 쌍입니다. `fmt` 는 `@crossfate/narrate` 에서 가져옵니다. 모양은 `{ key: "fortune.stages.비견", text }` 입니다. 시험은 `splitFortuneSentences` 로 값마다 센 수를 모읍니다. 값 수와 최소와 1문장 수와 2문장 수와 0문장 수를 ko·en 에서 단언하고 `…` 를 포함한 값이 없음을 단언합니다. 기대 수는 3.3 표를 쓰되 확정은 이 batch 의 시험이 합니다.
- batch 5 값
  - ko `fortuneSummaryTitle` `올해의 운세`.
  - en `fortuneSummaryTitle` `Your year ahead`.
  - ko `birthTimeNotice` `출생 시각을 넣지 않아 시간에 따라 달라지는 풀이는 빼고 봤어요.`
  - en `birthTimeNotice` `You left out your birth time, so readings that depend on the hour are not included.`
  - 출처는 `context/TASK-0a.md` 159~160행입니다. `personalityTitle`·`loading` 은 그대로입니다.
  - `ResultLoadingIndicator.test.tsx` 에 "자리표시 첫 칸은 줄을 그리지 않은 빈 칸 하나이고 구획 줄은 셋이다"를 더합니다. `aria-hidden` 컨테이너의 첫 자식 `children.length === 0` 과 셋째 자식 아래 자식 3개를 단언합니다.
- batch 6: `ResultBodyModel` 은 `fortuneSummary: { title: string; lines: readonly string[]; birthTimeNotice: string | null }` 와 `paidSaleOpen: boolean` 입니다. 스텁은 빈 제목과 빈 줄 목록과 `birthTimeNotice: null` 과 `paidSaleOpen: false` 를 냅니다. `assembleResultBody` 입력에 `paidSaleOpen: boolean` 을 더합니다(ADR 6절). 몸체는 채우지 않습니다(TASK-5).

### 3.3 `listYearFortuneTexts` 가 고를 수 있는 사전 값 범위(소스 읽기 판단)

- 올해 운세 글의 유일한 출처는 `thisYearLine`(`packages/narrate/src/fortune.ts:196`)입니다. `result-reading.ts` 가 이것을 `yearFortune` 한 항목으로 냅니다. 글은 `fmt(thisYear 틀 ...)` 로 만들며 채우는 값은 `year`·`headline`·`body` 입니다. `headline`·`body` 는 `meaningOf(currentYear.tenGod)` 의 `headline`·`year` 입니다. `meaningOf` 는 `stages[십신]` 이 없으면 `plain` 을 씁니다.
- 고를 수 있는 값은 `stages` 의 십신 10개(비견·겁재·식신·상관·정재·편재·정관·편관·정인·편인)와 `plain` 1개입니다. 로캘마다 11개입니다. 연도 숫자만 해마다 달라지고 문장 수는 같습니다.
- 틀은 ko `{year}년에는 {headline} {body}` 이고 en `In {year}: {headline} {body}` 입니다. 틀 안에 끝 부호가 없습니다. `headline` 은 항상 끝 부호로 끝나므로 headline 이 1문장이고 body(`year` 칸)가 그 뒤입니다.

| 로캘 | 값 수 | 문장 수 최소 | 1문장 값 | 2문장 값 | 3문장 값 | 0문장 값 | `…` 로 맺은 값 |
|---|---|---|---|---|---|---|---|
| ko | 11 | 2 | 0 | 2 (`편재`·`plain`) | 9 | 0 | 0 |
| en | 11 | 2 | 0 | 2 (`편재`·`plain`) | 9 | 0 | 0 |

- 근거: `packages/narrate/src/locales/ko/fortune.json` 과 `en/fortune.json` 을 읽어 값마다 headline 1문장에 `year` 칸 문장 수를 더해 셌습니다. `편재` 의 body(ko `쓰기 전에 모을 몫부터 챙기는 습관을 이번 해에 들이세요.` / en `This is the year to build the habit of setting money aside before you spend.`)와 `plain` 의 body(ko `하던 일을 차분히 이어 가세요.` / en `Keep calmly doing what you've been doing.`)는 1문장이라 합이 2입니다. 나머지 아홉은 body 가 2문장입니다. 두 파일에 `…` 가 하나도 없고 소수점도 ASCII 세 점도 없습니다. 이 셈은 소스 읽기 판단이고 확정 셈은 batch 4 의 시험이 냅니다.
- 결론: 0문장 값이 없으므로 task 3절의 blocked 조건은 해당하지 않습니다. 요약 줄은 올해 한 항목만으로 늘 2~3줄입니다(`sentenceCount` 2 또는 3).
- fortune-calendar 올해 단계의 `yearFortune`(`year-content.ts`의 `YEAR_FORTUNE_LINES`)은 `listYearFortuneTexts` 에 넣지 않습니다(5절 판정이 분기를 넣지 않기 때문입니다). `year-dictionary.ts` 에도 `…` 는 0개이지만 문장 수는 세지 않았습니다. 남은 위험에 올렸습니다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `fortune-summary.test.ts`: `splitFortuneSentences` 를 경계 사례 (가)~(마)와 `R_FOUR`(4문장)·`R_TWO`(2문장) 글에 불러 사람이 적은 목록과 `toEqual`. `pickFortuneSummary` 의 `lines`·`sentenceCount`. 함수를 오라클로 쓰지 않는다 | 2절의 비인수 단위 시험이 `corepack pnpm test --exclude '**/acceptance/**'` 에서 돌아 통과한다. `splitFortuneSentences` 시험이 경계 사례 다섯과 `R_FOUR`(4문장)·`R_TWO`(2문장) 글을 사람이 적은 목록과 글자 그대로 견준다는 것을 시험 파일 줄로 PR 본문에 옮긴다. |
| V1 | 3 | unit | `result-reading.test.ts`: `birthTimeKnown` 이 `time` 있음·`00:00` 에서 참이고 없음·빈 문자열에서 거짓. 반환 객체에 `monthFortune` 키가 없음. 성격 특징 5개와 출처 키 꼴은 기존 시험 그대로 | 위와 같음 |
| V1 | 4 | unit | `year-fortune-texts.test.ts`: ko·en 값마다 `splitFortuneSentences(text).length >= 1`. 값 수와 최소와 1문장·2문장·0문장 수. 선택 픽스처 39개의 실제 `yearFortune[0].text` 가 목록 텍스트 안에 있음 | 위와 같음 |
| V1 | 5 | unit | `messages.test.ts`: ko·en 네 칸 값과 한국어 대체 | 위와 같음 |
| V1 | 5 | widget | `ResultLoadingIndicator.test.tsx`(jsdom): 렌더 뒤 `aria-hidden` 컨테이너 첫 칸에 자식이 없고 구획 줄이 셋 | 위와 같음 |
| V2 | 1~6 | integration | 각 batch 끝에 `corepack pnpm test test/acceptance integration_test/acceptance -t "TC-result-expectation-gap-02[456]"` 가 선택 골든을 실제 파일로 읽어 TC-024·025 통과. TC-026 은 미결 1 에 따름. `git diff --name-only origin/epic/result-expectation-gap...HEAD -- apps/web/server/results/__fixtures__ test/acceptance integration_test/acceptance` 가 비어 있음(미결 1 의 A 면 `selection-golden.test.ts` 한 줄 예외) | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-024·025·026 이 통과하고, `git diff --name-only origin/epic/result-expectation-gap...HEAD -- apps/web/server/results/__fixtures__ test/acceptance integration_test/acceptance` 가 비어 있다(골든과 인수 시험을 고치지 않음). <!-- style-exempt: task V 원문 인용 --> |
| V3 | 4 | unit | `year-fortune-texts.test.ts` 가 표 (1)의 수치를 단언하고 `…` 로 맺은 값이 0임을 단언한다(표 (3)의 0). 시험이 내는 값이 PR 본문 표 (1)·(3)의 원천 | PR 본문에 표 셋을 싣는다. (1) `listYearFortuneTexts` 의 `ko`·`en` 값 수, `splitFortuneSentences` 문장 수 최소값, 1문장·2문장 값 수, 0문장 값 수(0 이어야 진행). (2) `birthTimeKnown` 을 읽는 저장 칸과 지금 결과 페이지의 시각 없음 안내 문구·자리, 그 문구와 `RESULT_LAYOUT_MESSAGES_KO.birthTimeNotice` 의 글 비교(다르면 남는 옛 문구 키를 계속 쓰는 곳). (3) 줄임표로 맺은 `ko` 올해 운세 값을 고쳤으면 그 키와 앞뒤 글, 없으면 0. 그리고 `yearFortune` 이 fortune-calendar 올해 단계를 따르는 분기를 어디에 두었는지(또는 TASK-5 로 넘긴 까닭) 한 줄. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 6 | static | 표 (2)와 분기 한 줄은 아래 4.1 과 5절 판정을 PR 본문에 옮긴다. 검사: `git diff --name-only origin/epic/result-expectation-gap...HEAD -- packages/narrate` 가 비어 있음(사전 수정 없음은 표 (3)의 0) | 위와 같음 |
| V4 | 6 | static | `rg -n "monthFortune" apps/web --glob '!**/__fixtures__/**'` 0줄 / `rg -n "short" apps/web/server/result-view/fortune-summary.ts` 0줄 / `rg -n "올해와 이달\|year and month ahead" apps/web` 0줄 / `rg -n "birth_time_notice" apps/web/components/result-layout/ux-key.ts` 1줄 이상 | `rg -n "monthFortune" apps/web --glob '!**/__fixtures__/**'` 결과가 0줄, `rg -n "short" apps/web/server/result-view/fortune-summary.ts` 가 0줄, `rg -n "올해와 이달\|year and month ahead" apps/web` 가 0줄, `rg -n "birth_time_notice" apps/web/components/result-layout/ux-key.ts` 가 1줄 이상이다. <!-- style-exempt: task V 원문 인용 --> |
| V5 | 6 | static | 게이트 한 줄이 `corepack pnpm install --frozen-lockfile --prefer-offline` 과 `corepack pnpm test --exclude '**/acceptance/**'` 와 `corepack pnpm typecheck` 와 `corepack pnpm --filter @crossfate/web lint` 와 `corepack pnpm build` 를 이 순서로 돈다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). <!-- style-exempt: task V 원문 인용 --> |

### 4.1 `birthTimeKnown` 저장 칸과 지금 시각 없음 안내(V3 표 (2) 원천)

| 항목 | 지금 코드 | 근거 |
|---|---|---|
| 읽을 저장 칸 | `StoredReading.input.time`(`BirthInput.time?: string`, `packages/engines/src/types.ts:39`). 값이 없거나 빈 문자열이면 출생 시각 없음 | `apps/web/lib/parse.ts` 의 `parseBirthFields` 는 `unknownTime` 이 참이거나 시각 칸이 비면 `time` 을 입력에 넣지 않는다 |
| `birthTimeKnown` | `Boolean(input.time)`. 결과 읽기가 받는 `BirthFixtureInput`(= `BirthInput`)의 같은 칸이라 저장 칸을 따로 더하지 않는다 | `buildResultReading(input ...)` 인자 |
| 지금 페이지의 안내 | `app/[locale]/result/[id]/page.tsx:264-268`: `!stored.input.time` 이면 `ProfileHero` 바로 뒤 `StatBoard` 앞에 테두리 상자 `p` 한 줄로 `t.noTime`(`ui.result.noTime`)을 그린다. 계산 근거 `details`(접힘) 안이 아니라 접힘 밖이다. 아홉 로캘 모두 | `page.tsx`, `i18n/<locale>/ui.json` 134행 |
| 지금 문구 ko | `태어난 시간을 넣지 않아서 일부 풀이가 대략적으로 나와요. 시간을 알면 더 자세해져요.` | `i18n/ko/ui.json:134` |
| 지금 문구 en | `You didn't enter a time of birth, so parts of the reading are approximate. Adding the time makes it more detailed.` | `i18n/en/ui.json:134` |
| 새 문구 ko (`birthTimeNotice`) | `출생 시각을 넣지 않아 시간에 따라 달라지는 풀이는 빼고 봤어요.` | `context/TASK-0a.md` 159행 |
| 새 문구 en | `You left out your birth time, so readings that depend on the hour are not included.` | `context/TASK-0a.md` 160행 |
| 비교 | 글이 다르다. 옛 문구는 "대략적으로 나와요"라 정확도가 낮아진다고 말한다. 새 문구는 "빼고 봤어요"라 시각에 걸린 풀이를 뺐다고 말한다. 이 에픽 ADR 은 화면 명세 문구를 쓴다(`context/TASK-0a.md` 56행). 시각이 없을 때 시주와 상승궁을 빼고 결과를 낸다는 안내 글(`content/guides/articles.ko.ts` 33행)이 새 문구 쪽과 맞는다 | 두 문구 원문 |
| 옛 키 `result.noTime` | TASK-5 가 `page.tsx` 에서 쓰는 곳을 걷어낸 뒤에야 지울 수 있다. 이 task 안에서는 `page.tsx` 가 계속 쓰므로 남긴다. ko·en 밖 7개 로캘(ar·id·ja·th·vi·zh-hans·zh-hant)도 같은 키를 쓴다. 새 `birthTimeNotice` 는 ko·en 만 있다 | 판정 요약 2 |

## 5. 리스크·트레이드오프

- 판정: `yearFortune` 의 fortune-calendar 올해 단계 분기를 `buildResultReading` 인자만으로 정할 수 있는가. **정할 수 없습니다. 분기를 넣지 않습니다.**
  - 근거 1: 분기 조건은 `isKoreanLocale(locale) && isPhaseReleased("year")` 입니다(`page.tsx:96`). `locale` 은 인자에 있습니다. 그러나 `isPhaseReleased` 는 `FORTUNE_CALENDAR_PHASES` 환경값을 Cloudflare 컨텍스트나 `process.env` 에서 요청마다 읽습니다(`server/fortune-calendar/release.ts`). `(input, locale, referenceTime)` 에 없는 입력이고 `buildResultReading` 은 순수 함수여야 합니다.
  - 근거 2: 분기 결과 글은 `yearFortune(person, year)`(`year-content.ts:44`)입니다. `person` 은 `getPersonSource()` 로 저장소를 읽어 만듭니다. 입력에서 만들 수는 있습니다. 하지만 `buildReadingBundle` 을 골든과 문체 목록이 함께 씁니다(`selection-snapshot.ts`·`korean-sentences.ts`). 그 안에 단계 환경값을 읽는 분기를 넣으면 골든이 환경에 따라 달라져 TC-024·026 이 흔들립니다.
  - 근거 3: 올해 연도도 페이지는 `getNow()`(`now-source.ts`)로 정하고 읽기 어댑터는 `new Date()` 를 넘깁니다. 서로 다른 시계를 한 곳으로 합치는 일은 TASK-5(페이지 조립)에 속합니다.
  - 처리: PR 본문에 한 줄을 적습니다. 내용은 "yearFortune 의 fortune-calendar 분기는 어댑터에 두지 않았다. 단계 표지(isPhaseReleased)가 buildResultReading 인자(입력·로캘·기준 시각)에 없고 골든 결정론을 깨기 때문이다. 페이지 쪽 자리는 page.tsx 의 getResultYearView 결과(yearView.fortune)이고 TASK-5 가 yearView 가 있을 때 그 글을 yearFortune 으로 넘긴다" 입니다.
  - TASK-5 가 그 글을 `ReadingSentence` 로 감쌀 때 `source` 값이 필요합니다. 이 task 는 정하지 않습니다. TASK-5 impl 이 정합니다.
- R1: `monthFortune` 소비자 fan-in. graphify skip 사유는 `.planning/graphify-out/graph.json` 이 이 worktree 에 없기 때문입니다. 대신 단일 파일 검색으로 읽는 곳을 셌습니다. 앱 코드 4곳(`sentence-sources.ts`·`selection-snapshot.ts`·`korean-sentences.ts`·`result-reading.ts`)과 타입 정의 1곳과 앱 시험 1파일과 인수 시험 3파일(`test/acceptance/.../selection-golden.test.ts`·`integration_test/acceptance/.../page-content.test.ts`·`env.test.ts`)입니다. 앱 코드는 caller 5 이하이고 읽는 쪽을 먼저(batch 2) 걷어내는 순서로 호환을 지켰습니다. 인수 시험 3파일은 고치지 않는 범위라 미결 1 과 남은 위험에 올렸습니다. `ResultReading` 타입의 다른 소비자 `handle-reaction.ts` 와 `reaction-items.ts` 는 `personality` 만 읽어 영향이 없습니다.
- R2: `pickFortuneSummary` 의 반환 꼴이 바뀝니다. 앱 코드 caller 는 0 입니다(페이지가 아직 안 부릅니다). 인수 시험 `page-content.test.ts` 만 옛 꼴로 부릅니다. TASK-15 가 새 꼴로 다시 씁니다(red-first, task N절).
- R3: 문장 경계 규칙이 사전 값을 이상하게 끊을 수 있습니다. 대응은 batch 4 시험이 값 22개(ko·en)의 문장 수를 단언하고 픽스처 실제 글과 목록을 대조하는 것입니다. 영어 아포스트로피(`people's`)는 끝 부호 뒤에 오지 않으므로 닫는 부호로 먹히지 않습니다.
- R4: 요약이 늘 2~3줄이라 "3줄 미만이면 있는 줄만" 경로가 사실상 모든 결과의 정상 경로입니다. `편재` 와 `plain` 은 2줄입니다. 화면 배치는 TASK-5 몫이고 이 task 의 `lines` 는 있는 만큼만 냅니다.
- R5: `birthTimeNotice` 가 ko·en 만 있어 다른 7개 로캘 결과 페이지는 한국어 안내가 나올 수 있습니다. 새 안내를 그리는 곳은 TASK-5 이고 이 task 는 값만 둡니다.
- 공통 대응: 각 batch 끝 게이트가 TC-024·025 와 비인수 단위 시험을 돌려 골든과 문체 회귀를 바로 잡습니다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · unit apps/web/server/result-view/__tests__/fortune-summary.test.ts 13건 통과(경계 사례 다섯은 25·32·36·43·49행, R_FOUR 61행, R_TWO 65행) | skip: graphify-out/graph.json 이 worktree 에 없음. pickFortuneSummary 앱 caller 0, 인수 시험 page-content.test.ts 만 옛 꼴로 부름 | 안 돌림: 새 판정을 처음 쓴 batch 라 되돌릴 옛 판정이 없음 | - 테스트: apps/web/server/result-view/__tests__/fortune-summary.test.ts ← V1 — 케이스 13개 / 경계값 8·단위 변환 0·판정 순서 1·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 13개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 13개 = 케이스 13개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족 · integration apps/web/server/results/__tests__/selection-golden.test.ts 7건 통과(구획 id 목록 그대로). 읽는 곳 세 파일의 monthFortune 줄만 걷음 | skip: graphify-out/graph.json 이 worktree 에 없음. export 시그니처 변경 없음 | 안 돌림: 판정 변경 없이 읽는 줄만 걷음 | - 테스트: 미작성 — 새 판정이 없고 기존 selection-golden.test.ts·korean-style.test.ts 가 그대로 통과<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · unit apps/web/server/result-view/__tests__/result-reading.test.ts 8건 통과. V2 TC-026 은 미결 1 의 메인 결정대로 red 가능(selection-golden.test.ts:144 의 펼침), 래퍼 결과는 마지막 batch 에 적음 | skip: graphify-out/graph.json 이 worktree 에 없음. ResultReading 타입 변경: 앱 코드 읽는 곳은 batch 2 에서 걷었고 소비자 handle-reaction·reaction-items 는 personality 만 읽음(단일 파일 검색으로 셈) | 안 돌림: 필드 추가·삭제라 되돌릴 판정이 없음 | - 테스트: apps/web/server/result-view/__tests__/result-reading.test.ts ← V1 — 케이스 3개 추가·1개 수정 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 3개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응(시각 있음·00:00 은 참, 없음·빈 문자열은 거짓, 키 목록)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · unit apps/web/server/results/__tests__/year-fortune-texts.test.ts 10건 통과. V3 충족 · 같은 시험이 ko·en 값 11개, 문장 수 최소 2, 1문장 0, 2문장 2(편재·대체), 3문장 9, 0문장 0, 줄임표 맺음 0을 단언 | skip: graphify-out/graph.json 이 worktree 에 없음. 새 export listYearFortuneTexts 하나만 더함, 기존 export 변경 없음 | 안 돌림: 새 목록 함수라 되돌릴 옛 판정이 없음 | - 테스트: apps/web/server/results/__tests__/year-fortune-texts.test.ts ← V1·V3 — 케이스 10개 / 경계값 8·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0 (시나리오 다섯 × 로캘 둘)<br>- 테스트 이름: 제목 5개(로캘별 반복 10건) 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개(로캘 둘 반복), 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족 · unit apps/web/components/result-layout/__tests__/messages.test.ts(5건)와 widget apps/web/components/result-layout/__tests__/ResultLoadingIndicator.test.tsx(6건) 통과 | skip: graphify-out/graph.json 이 worktree 에 없음. ResultLayoutMessages 에 필수 칸 추가: 객체 리터럴로 만드는 곳은 ResultLoadingIndicator.test.tsx 한 곳(같은 batch 에서 고침), 나머지는 JSON 에서 읽음(단일 파일 검색으로 셈) | 안 돌림: 문구 값 교체라 판정 변경 없음 | - 테스트: apps/web/components/result-layout/__tests__/messages.test.ts ← V1 — 케이스 2개 수정 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0<br>- 테스트: apps/web/components/result-layout/__tests__/ResultLoadingIndicator.test.tsx ← V1 — 케이스 1개 추가 / 화면 동작 1<br>- 테스트 이름: 제목 3개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | V4 충족 · static: monthFortune(apps/web, __fixtures__ 제외) 0줄, fortune-summary.ts 의 short 0줄, 올해와 이달|year and month ahead 0줄, ux-key.ts 의 birth_time_notice 1줄. V5·V2 는 래퍼 결과를 최종 보고에 적음 | skip: graphify-out/graph.json 이 worktree 에 없음. assembleResultBody·ResultBodyModel 앱 코드 caller 0(단일 파일 검색), ResultElement01 은 유니언 멤버 추가라 호환 | 안 돌림: 꼴만 바꾸는 batch | - 테스트: 미작성 — 새 판정이 없고 꼴(타입·유니언·스텁 기본값)만 바꿈<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 이 task 가 만드는 새 심볼은 TASK-5(페이지 조립)와 TASK-15(다시 쓰는 인수 시험)가 import 합니다. 목록은 `splitFortuneSentences`, `pickFortuneSummary(year)` 의 `{ lines, sentenceCount }`, `ResultReading.birthTimeKnown`, `ResultLayoutMessages.birthTimeNotice`, `birth_time_notice` Key, `ResultBodyModel.paidSaleOpen`, `listYearFortuneTexts` 입니다.
- 인수 시험이 읽는 심볼 꼴: `integration_test/acceptance/result-expectation-gap/support/copy.ts` 의 `LAYOUT_KO`·`LAYOUT_EN` 은 옛 제목(`올해와 이달의 운세`)과 세 칸입니다. `head-checks.ts` 가 `getResultLayoutMessages` 와 견주므로 batch 5 뒤 그 견줌은 red 가 됩니다. TASK-15 가 새 판으로 고칩니다.
- 조건부 사전 수정(task 2절 마지막 줄): 이 문서 작성 시점 소스 읽기로는 대상이 0입니다. batch 4 시험이 `…` 로 맺은 ko 값을 찾으면 `packages/narrate/src/locales/ko/fortune.json` 의 그 값 글만 끝 부호로 맺게 고치는 batch 를 추가하고 PR 본문 표 (3)에 키와 앞뒤 글을 적습니다. 키·배열 길이·순서는 건드리지 않습니다.
- 선택 골든 `selection-base.json` 에는 `month_fortune` 구획이 빈 목록으로 들어 있습니다. batch 2 가 이 구획을 빈 출처와 빈 글로 계속 내므로 골든을 다시 뽑지 않습니다.
- worker 는 최종 보고 전 모든 응답에 tool call 을 포함합니다.
