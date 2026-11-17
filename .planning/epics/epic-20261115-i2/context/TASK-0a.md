# context/TASK-0a — 워커가 읽는 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0a 가 따르는 ADR·테스트 계획 절을 옮긴 사본이다. 원본이 바뀌었는지는 아래 git blob 해시로 대조한다.

| 원본(Product) | git blob |
|---|---|
| decisions/adr/0040-literature-source-audit.md | 7365fecac4ff221cfe2e8c607ad6843b67383ed2 |
| epics/epic-20261115-i2/test-plan.md | 759ea19966f0968b159eaadfd594a08985ee88e3 |
| epics/epic-20261115-i2/ux/screens/UX-epic-20261115-i2-01.md | 9e457a00ea5a331e5718fa59400b6b4ed6d78e9f |
| epics/epic-20261115-i2/prd.md | 6c4bc19410773a2bae71dc6f036a6128835abb1c |

용어(PRD 2절): 「범위 안 판정」 은 성격 판정과 재물·사업 판정이다(대조표에서 기둥 행을 뺀 성격·재물·사업 행). 「대상 판정」 은 범위 안 판정 가운데 이 증분이 문헌 출처를 정하고 그 출처 규칙으로 대조를 마친 판정이다(일치·불일치 행). 「고친 판정」 은 대상 판정 가운데 코드 규칙이 출처 규칙과 달라 이 증분이 바꾼 판정이다(불일치 행). 「바꾸기 전 커밋」 은 이 증분의 epic root 커밋이다(1증분 기둥 수정이 들어간 main).

## 1. ADR-0040 2.1 문헌 고르기 (사본)

- 대조 task 는 행마다 아래 후보를 순서대로 보고 그 판정의 규칙(어떤 사주 조건에서 어떤 판정 값인가)을 적은 첫 문헌을 고른다. 한 영역 안에서는 그 영역 행을 가장 많이 덮는 문헌 하나를 먼저 정하고 그 문헌이 규칙을 적지 않은 행만 다음 후보로 간다(A-epic-20261115-i2-03, 학파 섞임 줄이기).
  - 재물·사업 행: (1) 『자평진전(子平眞詮)』 재(財)·재격 관련 장 (2) 『적천수(滴天髓)』 와 그 주석본 『적천수천미』 의 부귀·재 관련 장. 두 책은 저작권이 끝난 고전이라 공개 원문(예: ctext.org, 위키문헌)의 판본 주소를 `edition` 에 적는다(A-epic-20261115-i2-01 근거 논문 https://koreascience.kr/article/JAKO202123861770326.page).
  - 성격 행: (1) 『적천수』 성정(性情) 관련 장(오행·일간 균형으로 성정을 말하는 판정에 한해) (2) 십성의 성격 작용을 적은 공개 학술 논문(KoreaScience·RISS 원문 공개본, 저자·연도·쪽) (3) 십성 작용을 설명한 현대 명리 서적(사람이 그 쪽을 열어 확인한 경우만). 고전은 십성을 대부분 육친으로만 다뤄(https://koreascience.kr/article/JAKO202209059084683.page?lang=en) 성격 행은 (2)·(3) 이 주로 쓰일 것으로 본다(추론).
- 대조 task 가 그 쪽을 직접 읽지 못한 문헌은 고르지 않는다. 다른 글이 그 문헌을 인용한 것만 보고 적지 않는다. 책을 새로 사야만 읽을 수 있으면 고르지 않고 다음 후보로 간다(새 비용 0, A-epic-20261115-i2-08).
- 어느 후보도 그 판정의 규칙을 적지 않았으면 `source` 를 `{ kind: 'none', reason }` 으로 적는다(자체 해석). 이유는 「후보 (1)·(2) 를 읽었으나 이 판정 조건을 적은 대목이 없다」 처럼 본 문헌을 적는다.
- 「규칙을 적었다」 는 그 대목만으로 같은 출생 입력에 판정 값을 손으로 셀 수 있다는 뜻이다. 뜻풀이만 있고 조건이 없으면 규칙이 아니다. 골든(2.5)을 손으로 셀 수 없는 문헌은 고르지 않는다.
- `sourceRule` 칸에는 대조 task 가 읽은 규칙을 위치와 함께 적는다. 고전은 원문 구절을 짧게 옮겨도 되고, 현대 문헌은 자기 말로 바꿔 적는다. 근거 보기에 나가는 것은 `gist`(자기 말 요지)뿐이다.
- 기둥 행(`pillars`)은 범위 밖이다. `source` 칸을 채우지 않고 출처 줄도 두지 않는다(PRD 2절 「범위 안 판정」).
- 문헌을 고르는 기준으로 운영자 체감, 반응 비율, 다른 서비스 결과를 쓰지 않는다(PRD N절). 근거 보기에는 서명과 자기 말로 쓴 요지만 두고 문헌 본문을 옮기지 않는다(A-epic-20261115-i2-07).
- 규칙 요지(`gist`)는 해요체로 쓰고 「~라고 본다」 처럼 그 문헌이 그렇게 본다는 꼴로 쓴다. 문헌 본문을 따옴표로 옮기지 않는다. 재물 요지는 특정 자산(주식·코인·부동산·펀드·채권)을 사거나 팔라고 권하지 않는다(UX-epic-20261115-i2-01 3절).

## 2. ADR-0040 2.2·2.3 대조표 칸·판정 규칙·끌어내는 목록 (사본)

2.2:

- 정본은 1증분과 같은 Source `packages/narrate/src/audit/` 의 `JUDGMENT_AUDIT` 다. 행 열쇠는 1증분 그대로 `auditSystemOf(source)` 가 낸 `<system>:<판정 id>` 다(6절 `JudgmentAuditRow`). 1증분 칸은 그대로 두고 아래를 더한다.
  - `nameEn`: 판정 이름 영어(출처 줄 영어 판). 1증분 `name` 은 한국어 이름이다.
  - `source`: `{ kind: 'literature', title, locator, edition, gist }` 또는 `{ kind: 'none', reason }`. `title`·`locator`·`gist` 는 한국어·영어 둘. 한국어 `title` 은 서명을 『』 로 묶고 영어는 로마자 서명이나 널리 쓰는 영어 이름이다(UXDR-0032 부연).
- 판정 규칙(1증분 2.4 를 바꾼다):
  - `source.kind` 가 `none` 이면 `verdict` 는 `unverifiable` 이다(자체 해석). 코드 규칙과 문장을 바꾸지 않는다.
  - `source.kind` 가 `literature` 이면 그 행이 대상 판정이다. 출처 규칙과 코드 규칙이 같은 출생 입력에 다른 판정 값을 낼 수 있으면 `mismatch`(고친 판정), 아니면 `match` 다.
  - 대상 판정의 판정 값마다 그 값에 매인 한국어·영어 문장을 모두 적고 문장마다 그 값의 출처 뜻과 반대인지(`opposite`)와 맞는 문장(`after`)을 적는다(1증분 칸 그대로).
  - `match` 행에서 `opposite` 문장이 나오면 REQ-epic-20261115-i2-002·003(반대 문장을 없앤다)과 REQ-epic-20261115-i2-006(고친 판정이 아닌 판정의 문장은 그대로)이 함께 설 수 없다. 대조 task 는 그 행을 바꾸지 않고 S4 를 멈춘다(N절 상류 확인 요청).
- 운영 D1 반응 집계로 문헌이나 대상을 고르지 않는다.
- 대조표는 대조 task PR 이 S4b task 검토를 받는다. 검토자는 행마다 `edition` 주소나 판본에서 `locator` 쪽을 열어 `sourceRule` 과 `gist` 가 그 대목을 바르게 옮겼는지 본다.

2.3 함수로만 끌어내고 손으로 따로 적지 않는다(6절 `fixed-judgments.ts`).

- `TARGET_SYSTEMS`: `source.kind` 가 `literature` 인 범위 안 행의 열쇠(대상 판정).
- `FIXED_SYSTEMS`: `verdict` 가 `mismatch` 인 행(고친 판정). 1증분 식 그대로다.
- `DEPENDENT_SYSTEMS`: `inputsFrom` 에 고친 판정이 든 행(고친 판정 자신은 빼고). 1증분 식 그대로다.
- `TARGET_TRAIT_AXES`: 대상 판정 가운데 `area` 가 `personality` 인 행의 축 값(소축이면 소축 ID, 유형 판정이면 `type`). `TRAIT_AXES` 순서이고 `E2`·`E3` 는 들지 않는다. 의존으로 `type` 을 더하지 않는다. 1증분 `FIXED_TRAIT_AXES` 는 그대로 두되 이 증분 지표는 쓰지 않는다.
- 범위 안 판정 목록(`IN_SCOPE_SYSTEMS`): `area` 가 `personality`·`wealth`·`business` 인 행. 출처 줄과 AC-epic-20261115-i2-001 시험이 이 목록을 돈다.

## 3. ADR-0040 2.5 골든과 바꾸기 전 기준 (사본) + 테스트 계획 1절의 L 정의

- 판정 골든: 대조 task 가 대상 판정마다 판정 값 하나에 픽스처 하나 이상과 규칙 경계 앞뒤 픽스처를 `sourceRule` 로 손으로 셈해 `judgment-golden.json` 에 쓴다. 셈 과정(`handComputation`)에 쓴 문헌 위치를 적는다. 코드를 돌려 기대값을 만들지 않는다.
- 바꾸기 전 기준은 모두 이 증분 epic root(바꾸기 전 커밋, `JUDGMENT_BASE_COMMIT`)의 판정 코드로 뽑는다. 1증분 기준 파일(기둥 수정 앞에서 뽑은 것)은 쓰지 않는다.
  - 회귀 기준(`judgment-regression-base.json`): 1증분 `regressionSnapshot` 꼴에 행 열쇠별 판정 값(`judgments`)을 더해 다시 뽑는다.
  - 문장표 기준(`sentence-table-base.json`): 범위 안 행의 판정 값마다 매인 한국어·영어 문장(slot 순).
  - 규칙 원문 기준(`judgment-rule-source-base.json`): 범위 안 행마다 대조표 `codeRule` 칸이 가리키는 파일·심볼(규칙 함수와 그것이 부르는 판정 도움 함수)의 원문 글. 시험이 TypeScript 구문 트리에서 같은 심볼을 찾아 견준다.
  - 바꾸기 전 결과(픽스처 L, `LEGACY_JUDGMENT_RESULTS_PATH`): AC-epic-20261115-i2-004 픽스처로 만든 결과 행 덤프. 고친 판정이 있으면 그 값이 바뀌는 픽스처를 하나 이상 넣는다.
- 뽑는 자리: 대조 task 는 판정 코드를 바꾸지 않으므로(대조표·도움 모듈만 더한다) 대조 task 가 들어간 커밋에서 뽑는다. 1증분 `golden-write.ts` 의 가드를 이어 쓴다: 판정 코드 경로(`packages/engines`·`packages/axes`·`packages/narrate` 의 `audit/` 밖)의 내용 해시가 `JUDGMENT_BASE_COMMIT` 의 해시와 같을 때만 쓰고, 다르면 종료 코드 1로 멈춘다. 가드의 기준 커밋을 bf5ee444 에서 `JUDGMENT_BASE_COMMIT` 으로 바꾼다. 판정을 고치는 task 뒤에 다시 뽑지 않는다.
- 출처 없음 판정의 기대값: `DEPENDENT_SYSTEMS` 밖이면 판정 값과 문장이 회귀 기준과 같다. 안이면 규칙 원문이 규칙 원문 기준과 글자까지 같고, 입력 판정 값이 바뀌지 않은 픽스처에서는 값이 회귀 기준과 같으며, 그 값에 매인 문장이 문장표 기준과 같다.

테스트 계획 1절(사본):

- 기준 시각: `R0 = new Date('2026-11-17T00:00:00+09:00')`. 기준 task 는 회귀 기준을 `referenceTime` R0 로 뽑고, 대조 task 의 판정 골든 셈이 기준 시각에 기대면 R0 로 셈한다. 시험은 `TZ` 를 정하지 않는다.
- 바꾸기 전 결과 픽스처 L: `seedLegacyResults(db, LEGACY_JUDGMENT_RESULTS_PATH)` 가 넣은 결과들이다. 기준 task 가 `JUDGMENT_BASE_COMMIT` 판정 코드로 `judgment-golden.json` 케이스 가운데 골라 결과를 만들고 행을 덤프한다. 덤프 행마다 `goldenCaseId`·`system`·`beforeValue`(그 커밋 판정 값)를 함께 적는다. 고르는 조건: (가) `FIXED_SYSTEMS` 의 범위 안 행마다 `beforeValue` 가 `expectedValue` 와 다른 케이스 하나 이상(고친 판정이 0이면 이 조건은 없다), (나) 결과를 만든 브라우저의 반응 항목에 `TARGET_TRAIT_AXES` 축의 항목이 드는 케이스가 골든에 있으면 그 가운데 하나 이상, (다) 재물·사업 대상 판정이 있으면 그 케이스 하나 이상.
- 회귀 기준(TC-006 머리 단언이 보는 것): `baseCommit` 이 `JUDGMENT_BASE_COMMIT` 과 같고 `referenceTime` 이 R0 와 같다. `REGRESSION_FIXTURE_INPUTS` 가 성별 있음·없음과 출생 시각 있음·없음의 네 조합을 각각 하나 이상 담고 `judgment-golden.json` 의 입력을 모두 담는다. `REGRESSION_PAIRS` 가 셋 이상이다.
- 대조표와 목록: 시험은 목록을 손으로 적지 않고 상수에서 읽고, 쓰는 파일 머리에서 그 상수가 끌어내는 함수(`inScopeSystems`·`targetSystems`·`fixedSystems`·`dependentSystems`)를 `JUDGMENT_AUDIT` 에 적용한 값과 같은지 먼저 단언한다. 그래서 이 값들은 스텁이 아니라 대조표에서 실제 값을 내야 한다(테스트 계획 N절).
- TC-001 머리 단언(이 task 가 채울 값이 서야 하는 것): 범위 안 행마다 `source` 와 `codeRule` 이 null 이 아니고 출처 칸이 빈 행이 0개(`literature` 면 `title`·`locator`·`gist` 의 `ko`·`en` 과 `edition` 이 빈 글이 아니고 `title.ko` 가 『 와 』 를 담음, `none` 이면 `reason` 이 빈 글이 아님), 기둥 행의 `source` 가 null, 범위 안 행마다 `fixtureShowingSystem(system)` 이 null 이 아님.
- TC-007 머리 단언: `TARGET_TRAIT_AXES` 가 비어 있지 않고 `TRAIT_AXES` 의 부분집합이며 `E2`·`E3` 를 담지 않고, `TARGET_SYSTEMS` 가운데 성격 행의 축(`subAxis` 가 있으면 그 ID, 없으면 `'type'`)을 `TRAIT_AXES` 순서로 늘어놓은 목록과 같다.

## 4. ADR-0040 N절 확인 항목과 멈춤 조건 (사본)

대조 task 가 확인해 기록할 것: 범위 안 행 목록(1증분 16행에서 기둥을 뺀 15행이 맞는지, 성격 행의 판정 단위가 소축·유형 어느 쪽인지), 사업 행을 영역 D(일)로 본 1증분 가정이 맞는지, 행마다 고른 문헌과 판본, `none` 행과 그 이유, `match`·`mismatch` 수, `TARGET_SYSTEMS`·`FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS`·`TARGET_TRAIT_AXES`, 범위 밖 판정의 `inputsFrom` 에 고친 판정이 드는지, 근거 보기의 단위와 컴포넌트 이름, 근거 보기 모델을 통째로 견주는 기존 시험 파일, 1증분이 실제로 만든 시험 도움 모듈 이름과 6절 이름의 대응, 유형 페이지 문구가 고친 문장을 쓰는지, `JUDGMENT_BASE_COMMIT` 값, 체크리스트 경로.

- 대상 판정 0개일 때: 대조 task 가 성격 행에 문헌을 하나도 정하지 못하거나 반응 항목을 내는 대상 판정이 없으면 그 사실을 적고 허브에 알린다. 그때 판정 기간을 시작하지 않고 AC-epic-20261115-i2-007 은 설 수 없다. 질문을 열지 않는다. 출처 줄과 자체 해석 표기(AC-epic-20261115-i2-001)는 그래도 선다.
- 상류 확인 요청(조건부): (PO, `match` 행에 뜻이 반대인 문장이 있을 때) 선택지 (a) 「고친 판정」 정의를 「코드 규칙이나 문장을 바꾼 대상 판정」 으로 넓혀 그 행을 회귀 비교에서 뺀다 / (b) 그 문장을 그대로 두고 REQ-epic-20261115-i2-002·003 의 반대 문장 금지를 `mismatch` 행으로 좁힌다. 제안 (a), 표지 `[S2]`.
- 범위 밖 판정이 고친 판정 값을 읽거나 판정을 고쳐 어떤 유형이 표본에서 빠지는 경우는 PRD N절이 CR 로 돌리라고 정했다.

## 5. S4a 가 Source 에서 본 값 (2026-11-18, epic root 80fa6060)

- 1증분이 만든 파일: 대조표 `packages/narrate/src/audit/judgment-audit.ts`·`row-builders.ts`·`rows-pillars.ts`·`rows-personality.ts`·`rows-wealth.ts`·`rows-business.ts`, `apps/web/server/result-view/fixed-judgments.ts`, `assemble.ts` 의 `FixedJudgmentGroup`·`SentenceGroupRun`·`sentenceGroupRuns`(스텁, 빈 배열), 시험 도움 `apps/web/test-support/judgment-golden.ts`·`opposite-sentence-scan.ts`·`judgment-regression.ts`(`REGRESSION_BASE_COMMIT = "bf5ee444"`)·`fixed-judgment-screen.ts`·`legacy-results.ts`(`LEGACY_JUDGMENT_RESULTS_PATH` = `test/acceptance/epic-20261115/__golden__/legacy-judgment-results.json`)·`pillar-golden.ts`, 픽스처 `__fixtures__/judgment-golden.json`(`[]`)·`judgment-regression-base.json`(`baseCommit: "bf5ee444"`)·`pillar-golden.json`, 스크립트 `apps/web/scripts/dump-judgment-regression.ts`, 엔지니어 시험 `apps/web/test-support/__tests__/adr-0033-exports.test.ts`(181행이 `LEGACY_JUDGMENT_RESULTS_PATH` 값을 단언)·`judgment-fixtures.test.ts`(462행이 `baseCommit === REGRESSION_BASE_COMMIT` 을 단언).
- 1증분 대조표 결정(1증분 `impl/TASK-0a.md`): 행 열쇠 `auditSystemOf(source)` = `` `${source.system}:${source.verdict.split('_')[0]}` ``. 성격 행 `axis:A1`~`axis:A4`·`domain:A`, 재물 행 `axis:B1`~`axis:B4`·`domain:B`, 사업 행 `axis:D1`~`axis:D4`·`domain:D`(가정), 기둥 행 `pillars`. 영역 행의 `inputsFrom` 은 그 영역 소축 넷이다. 유형 판정은 특징 문장을 내지 않아 행이 없었다. `traitAxisOfSource` 가 영역 문장을 `type` 으로 옮기므로 `domain:A` 가 대상 판정이면 `TARGET_TRAIT_AXES` 에 `type` 이 든다. `judgmentValueOf` 는 문장의 출처를 읽어 그 판정 문장이 안 나오는 입력에서 null 이다.
- 근거 보기: 결과 화면(`apps/web/app/[locale]/result/[id]/page.tsx`)의 근거 보기는 접힌 구획 `cross_compare`(`result-reading.ts` 의 `custom("cross_compare", ui.result.howSummary)`) 하나이고, 본문은 `customSectionBodies.cross_compare`(근거 글 `howBody`·출생지 줄·계산 체계 요약)다. 화면에 근거 보기가 하나인 꼴이다(UX-epic-20261115-i2-01 1-2절 셋째 갈래). 구획 id: 성격 `personality_features`(`PERSONALITY_SECTION_ID`), 직업 `domain_d`, 재물 `domain_b`.
- 1증분 L·`axes-keys.json`·골든 쓰기 가드(`golden-write.ts`)는 QA 경로 `test/acceptance/epic-20261115/__golden__/` 에 있다. 이 task 는 그 경로를 고치지 않는다.
- epic root 커밋은 `80fa6060`(main 의 Merge pull request #662)이다. 40자 sha 는 워커가 `git log` 로 확인한다.

## 6. ADR-0040 6절 공개 API 시그니처 (사본)

경로 머리와 이름은 ADR-0033 6절을 잇는다. 1증분이 실제 코드에서 다른 이름을 썼으면 대조 task 가 지금 이름에 맞추되 꼴(인자·반환)은 지킨다. ADR-0033 6절에서 바뀌지 않는 심볼(`fixedSystems`·`dependentSystems`·`oppositeSentences`·`fieldItemOf`·`sentenceGroupRuns`·`SectionSentences`·`readJudgmentGolden`·`judgmentValueOf`·`sentencesForValue`·`findOppositeSentences`·`regressionSnapshot`·`compatSnapshot`·`REGRESSION_FIXTURE_INPUTS`·`REGRESSION_PAIRS`·`seedLegacyResults`·`observeFixedJudgmentScreen`)은 다시 적지 않는다. UX Key 는 `data-ux-key` 에 `ux.epic_20261115_i2.01.<element>` 를 단다.

```text
packages/narrate/src/audit/judgment-audit.ts   // 대조표 정본. 바뀌는 것만
  export interface LocalizedText { ko: string; en: string }
  export type AuditSource =
    | { kind: 'literature'; title: LocalizedText; locator: LocalizedText; edition: string; gist: LocalizedText }
        // title 한국어는 『서명』, locator 는 장·절이나 쪽, edition 은 읽은 판본(공개 원문 주소나 서지), gist 는 자기 말 요지 한두 문장(해요체)
    | { kind: 'none'; reason: string }   // 본 후보 문헌과 규칙을 찾지 못한 까닭
  export interface CodeRuleRef { file: string; symbols: readonly string[] }   // 규칙 함수와 그것이 부르는 판정 도움 함수. 규칙 원문 기준이 이 심볼을 뽑는다
  export interface JudgmentAuditRow {   // 1증분 칸에 더한다
    // …1증분 칸(system, area, subAxis, name, sourceRef, sourceRule, codeRuleBefore, verdict, inputsFrom, values, evidence) 그대로
    nameEn: string
    source: AuditSource | null   // 범위 안 행(area personality·wealth·business)은 null 이 아니다. 기둥 행은 null
    codeRule: CodeRuleRef | null // 범위 안 행은 null 이 아니다
  }
  // verdict 규칙: source.kind 'none' ⇔ verdict 'unverifiable'. source.kind 'literature' 면 'match' | 'mismatch'
  export function inScopeSystems(audit?: readonly JudgmentAuditRow[]): readonly string[]   // area 가 personality·wealth·business 인 행
  export function targetSystems(audit?: readonly JudgmentAuditRow[]): readonly string[]    // 범위 안이고 source.kind 'literature'
  export function auditRowOf(system: string, audit?: readonly JudgmentAuditRow[]): JudgmentAuditRow | null

apps/web/server/result-view/fixed-judgments.ts   // 바뀌는 것만
  export const IN_SCOPE_SYSTEMS: readonly string[]   // inScopeSystems(JUDGMENT_AUDIT)
  export const TARGET_SYSTEMS: readonly string[]     // targetSystems(JUDGMENT_AUDIT)
  export const TARGET_TRAIT_AXES: readonly TraitAxis[]
    // TARGET_SYSTEMS 가운데 area 'personality' 인 행의 축(subAxis 가 있으면 그 ID, 없으면 'type'). TRAIT_AXES 순서. 'E2'·'E3' 는 들지 않는다. 의존으로 더하지 않는다
  // FIXED_SYSTEMS·DEPENDENT_SYSTEMS·FIXED_TRAIT_AXES·fieldItemOf 는 1증분 그대로

apps/web/server/result-view/source-notes.ts
  export type SourceNoteModel =
    | { system: string; judgmentName: string | null; kind: 'literature'; title: string; gist: string }
    | { system: string; judgmentName: string | null; kind: 'none' }
    // 글은 locale 판. judgmentName 은 showJudgmentName 이 false 면 null. 자체 해석 문장·라벨은 i18n 고정 문구라 모델에 넣지 않는다
  export function sourceNotesFor(
    sentences: readonly ReadingSentence[], locale: AppLocale,
    options: { showJudgmentName: boolean; sectionOrder?: readonly string[] }
  ): readonly SourceNoteModel[]
    // 순수 함수. sentences 의 출처 가운데 IN_SCOPE_SYSTEMS 인 판정마다 하나, 성격 설명 → 직업 → 재물 구획, 구획 안 첫 문장 순. 범위 밖·기둥은 내지 않는다
  // 근거 보기 본문 모델(지금 이름은 대조 task 가 맞춘다)에 sourceNotes?: readonly SourceNoteModel[] 를 더한다(선택 칸, 2.8)

apps/web/components/result-layout/ux-key.ts   // 바뀌는 것만
  export function fixedJudgmentUxKey(element: FixedJudgmentGroup): string   // 'ux.epic_20261115_i2.01.<element>'(1증분 문자열을 바꾼다)
  export type SourceNoteElement = 'source_note' | 'source_judgment' | 'source_title' | 'source_gist' | 'self_interpretation'
  export function sourceNoteUxKey(element: SourceNoteElement): string       // 'ux.epic_20261115_i2.01.<element>'
  export const AUDIT_SYSTEM_ATTR: 'data-audit-system'

apps/web/components/result-layout/SourceNote.tsx   // 서버 컴포넌트
  export interface SourceNoteProps { note: SourceNoteModel; locale: AppLocale }
  export function SourceNote(props: SourceNoteProps): JSX.Element
    // 바깥 요소 data-ux-key=source_note, data-audit-system=note.system
    // 안: judgmentName 이 있으면 source_judgment, literature 면 라벨(Key 없음)·source_title·source_gist, none 이면 self_interpretation(i18n 고정 문구)

apps/web/scripts/dump-judgment-base.ts   // 대조 task 다음 기준 task 가 돌린다. 1증분 dump-judgment-regression 을 잇는다
  CLI 인자: --out-dir <apps/web/test-support/__fixtures__> --base-commit <JUDGMENT_BASE_COMMIT>
    // judgment-regression-base.json(RegressionSnapshot 에 judgments 칸 더함), sentence-table-base.json, judgment-rule-source-base.json, 픽스처 L 결과 덤프를 쓴다
    // 판정 코드 경로 해시가 base-commit 과 다르면 쓰지 않고 종료 코드 1. 2.5

apps/web/test-support/judgment-base.ts   // 시험 도움 모듈. 운영 코드가 import 하지 않는다
  export const JUDGMENT_BASE_COMMIT: string                // 이 증분 epic root 커밋(40자)
  export const SENTENCE_TABLE_BASE_PATH: string
  export const RULE_SOURCE_BASE_PATH: string
  export function baseSentencesForValue(system: string, value: string, locale: NarrateLocale): Promise<readonly string[]>
  export function ruleSourceText(ref: CodeRuleRef): Promise<string>
    // TypeScript 구문 트리에서 ref.file 의 ref.symbols 선언 원문을 이 순서로 이은 글
  export function baseRuleSourceText(system: string): Promise<string>
  export function baseJudgmentValue(system: string, inputId: string, locale: AppLocale): Promise<string | null>
  // RegressionSnapshot(1증분)에 judgments: Readonly<Record<string, string | null>> 를 더한다(행 열쇠 → 판정 값)

apps/web/test-support/source-note-screen.ts
  export interface SourceNoteObservation {
    system: string                   // data-audit-system
    judgmentName: string | null      // source_judgment 글
    title: string | null; gist: string | null   // source_title·source_gist 글
    selfInterpretation: string | null           // self_interpretation 글
  }
  export function observeSourceNotes(input: { resultId: string; locale: AppLocale; creator: boolean }): Promise<readonly SourceNoteObservation[]>
    // resultPageElement 를 렌더해 근거 보기 본문(처음 HTML 의 hidden 본문 포함)의 출처 줄을 문서 순서로 읽는다. AC-epic-20261115-i2-001·004
  export function fixtureShowingSystem(system: string): { inputId: string; input: BirthInput } | null
    // judgment-golden·회귀 픽스처 가운데 그 판정의 문장이 결과에 나오는 첫 픽스처

시험(비인수, 필수 게이트 CIC-0001 에서 돈다)
  it: 'judgment audit rows are well formed'
    // 1증분 검사에 더해: 범위 안 행은 source·codeRule 이 null 이 아님, source.kind 'none' ⇔ verdict 'unverifiable',
    // literature 면 title·locator·edition·gist 의 ko·en 이 비지 않음, nameEn 이 비지 않음, TARGET_TRAIT_AXES ⊆ TRAIT_AXES 이고 E2·E3 없음,
    // match 행에 opposite 문장이 있으면 실패(2.2)
  it: 'sentence data equals audit after'   // 1증분 그대로 (이 계획에서는 TASK-2 가 둔다)
  it: 'source note copy passes korean sentence guard'   // 한국어 gist 와 자체 해석 문장이 ADR-0019 해요체·금지 표현 검사를 지난다
```

## 7. 출처 줄 고정 문구 (UX-epic-20261115-i2-01 3절 사본)

| 자리 | 문구 |
|---|---|
| 출처 줄 라벨(한국어) | 따른 문헌 |
| 출처 줄 라벨(영어) | Source |
| 자체 해석 문장(한국어) | 이 풀이는 이름 있는 명리 문헌에서 규칙을 찾지 못해 교차운세 자체 해석을 따랐어요. |
| 자체 해석 문장(영어) | We couldn't find a rule for this reading in a named saju text, so it follows Crossfate's own interpretation. |

- 자체 해석 문장은 해요체 한 문장이다. 겸양이나 약속을 붙이지 않는다. 시험은 한국어 판에서 「교차운세 자체 해석」, 영어 판에서 「Crossfate's own interpretation」 이 든 문장으로 자체 해석 표기를 찾는다.

## 8. ADR-0040 7절 CI 체크 (사본, 요지)

- CIC-0001 로컬 게이트(필수): `corepack pnpm install --frozen-lockfile --prefer-offline` → `corepack pnpm test --exclude '**/acceptance/**'` → `corepack pnpm typecheck` → `corepack pnpm --filter @crossfate/web lint` → `corepack pnpm build`. 로컬 게이트(`ultra.config.json` `gates`)와 순서·글자가 같다. 6절 비인수 시험 셋이 둘째 명령에서 돈다.
- CIC-0002 인수 테스트(비필수): `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`.
- 시험은 네트워크·운영 GA4·운영 D1·문헌 웹 판본을 쓰지 않는다. 대조표·골든·바꾸기 전 기준은 커밋한 파일만 읽는다. `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 job 환경에 넣지 않는다.
