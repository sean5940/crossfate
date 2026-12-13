<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-13
last-reviewed: 2026-12-13
status: todo
epic-key: epic-20261115-i3-redo
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: high
decided-by: [ADR-0063, UXDR-0058]
input-docs:
  - .planning/epics/epic-20261115-i3-redo/brief.md
  - .planning/epics/epic-20261115-i3-redo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0063 6절 심볼을 두고, 대조표를 사주 판정 값 기준으로 다시 대조하며(대조 task), 사주 기준 골든과 바꾸기 전 기준 넷을 뽑는다(기준 task)

## 1. 목적

진입 웨이브의 첫 task 다. ADR-0063 N절 「S4a 계획에 남기는 것」 의 대조 task 와 기준 task 를 이 task 하나에 차례로 둔다. 시험 작성 task(TASK-0d)가 둘의 결과를 모두 읽어야 하고, 진입 웨이브 번호 밖 task 는 진입 웨이브로 세지 않기 때문이다(2증분 TASK-0a 선례). 이 task 는 판정 코드(`JUDGMENT_CODE_PATHS` 안)를 바꾸지 않는다.

- 연결되는 brief 능력 (Capability): ADR-0063 2.1(사주 판정 값)·2.2(대조표와 판정 규칙)·2.4(끌어내는 목록)·2.5(골든·바꾸기 전 기준·기준 덤프 가드)·6절 시그니처. REQ-epic-20261115-i3-redo-001·002·005·006 의 인터페이스와 데이터.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다(판정·문장·화면 그대로). TASK-0d 는 6절 심볼을 import 해 컴파일할 수 있다. 대조표가 범위 안 판정마다 따른 문헌(또는 자체 해석)과 사주 판정 값 기준 일치·불일치를 말하고, `codeRule` 이 `packages/axes/src/rules/saju.ts` 의 그 소축 규칙을 가리킨다. 시험이 견줄 목록과 바꾸기 전 기준 파일(궁합 6축 포함)이 실제 값으로 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 경로와 지금 이름은 `context/TASK-0a.md` 5절(S4a 가 본 Source 값)을 먼저 본다.
  - 사주 판정 값(실제, ADR-0063 2.1): 새 파일 `packages/narrate/src/audit/saju-judgment.ts` 의 `sajuJudgmentValueOf`·`sajuScoresOf`. 소축 행은 그 소축 사주 점수를 화면 판정 값과 같은 점수→판정 값 함수(같은 경계·같은 값 이름 `<id>_positive`·`<id>_negative`)에 넣는다. 영역 행은 그 판정이 읽는 소축 점수 자리에 사주 점수를 넣고 같은 영역 판정 함수를 돈다. 운영 결과 화면 코드는 이 파일을 import 하지 않는다. 시계를 읽지 않는다.
  - 대조표(실제, ADR-0063 2.2): `packages/narrate/src/audit/` 의 행 파일(`rows-personality.ts`·`rows-wealth.ts`·`rows-business.ts`)과 `row-builders.ts`. 범위 안 15행의 `codeRule` 을 `{ file: 'packages/axes/src/rules/saju.ts', symbols: [...] }` 로 바꾼다(심볼 꼴은 `context/TASK-0a.md` 5절). 문헌을 정한 행은 `source`·`sourceRef`·`sourceRule`·`verdict`(`sajuJudgmentValueOf` 기준 `match`·`mismatch`)·값마다 `sourceMeaning`·문장마다 `opposite`·`after`·`evidence` 를 채운다. 문헌 고르는 규칙은 `context/TASK-0a.md` 1절 그대로다. `fixedSystems` 를 넓힌 정의로 바꾼다(`mismatch` 이거나 `opposite` 문장이 있는 대상 판정).
  - 규칙 원문(실제): `apps/web/test-support/judgment-base.ts` 의 `ruleSourceText` 가 `<최상위 선언>.<속성>` 꼴 심볼(예 `SAJU_RULES.A1`)을 그 객체 리터럴 속성의 원문으로 풀게 넓힌다. `JUDGMENT_CODE_PATHS`(`packages/match` 더함), `ruleSourceDiff(rootDir)`, `baseSajuJudgmentValue`, `JUDGMENT_BASE_COMMIT` 을 이 에픽 epic root 로 바꾼다.
  - 회귀 도움(실제, ADR-0063 6절): `apps/web/test-support/judgment-regression.ts` 의 `RegressionBase`·`readRegressionBase`·`diffCompat`, 기준 시각 R0 `2026-12-13T00:00:00+09:00`. 골든 도움 `judgment-golden.ts` 의 `JudgmentGoldenCase` 에 `basis: 'saju'` 를 더한다. `source-note-screen.ts` 에 `fixtureWithTargetReaction` 을 더한다.
  - 기준 덤프(실제): `apps/web/scripts/dump-judgment-base.ts` 의 가드 경로에 `packages/match` 를 넣고 회귀 기준 스냅숏마다 `sajuJudgments` 를 담는다.
  - 판정 골든(실제, ADR-0063 2.5): `apps/web/test-support/__fixtures__/judgment-golden.json` 을 사주 판정 값 기준으로 다시 쓴다. 2증분 케이스는 지운다. 대상 판정마다 값 하나에 케이스 하나 이상과 규칙 경계 앞뒤 케이스를 `sourceRule` 로 손으로 센다. 코드를 돌려 기대값을 만들지 않는다.
  - 바꾸기 전 기준(실제): 위 스크립트로 `judgment-regression-base.json`(`compat` 포함)·`sentence-table-base.json`·`judgment-rule-source-base.json`·`legacy-judgment-results.json`(픽스처 L)을 이 커밋에서 다시 뽑는다. L 고르는 조건 (가)~(다)는 `context/TASK-0a.md` 3절이다.
  - 비인수 단위 시험(CIC-0001 에서 돈다): `packages/narrate/src/__tests__/judgment-audit.test.ts` 의 `judgment audit rows are well formed`(「`match` 행에 `opposite` 문장이 있으면 실패」 를 빼고 `codeRule` 단언을 더함, 「최상위 선언으로 있다」 단언은 `SAJU_RULES.<id>` 꼴을 받게 고침, 「열여섯 행이 모두 unverifiable」 류 행 구성 단언은 새 대조 결과로 고침). 새 describe·it 이름 `judgment golden cases are saju based`·`rule source of unverifiable rows equals base`(지금 저장소에 없다. `apps/web/test-support/__tests__/` 에 이 이름으로 둔다). `source note copy passes korean sentence guard`(있음, 그대로 green). 6절 export 표 시험 `apps/web/test-support/__tests__/adr-0063-exports.test.ts`. 기존 엔지니어 시험(`adr-0040-exports.test.ts`·`judgment-base.test.ts`·`target-trait-axes.test.ts` 등)이 바뀐 상수·꼴을 단언하면 같은 커밋에서 새 값으로 고친다(ADR-0063 2.7).
  - 확인 기록: `.planning/epics/epic-20261115-i3-redo/impl/TASK-0a.md` 와 PR 본문에 ADR-0063 N절 「대조 task 가 확인해 이 절에 적을 것」 의 답을 한 줄씩 적는다(`context/TASK-0a.md` 4절 목록).
- 명시적 제외 (non-goals): 사주 규칙과 문장 데이터 고치기(TASK-1), 평균 식(`scoresFor`·`crossRead`)과 점수→판정 값 함수, 다른 세 체계 규칙, 인수 시험·`axes-keys.json`·2증분 인수 시험 정리(TASK-0d, QA 소유 경로 `test/acceptance/`·`integration_test/acceptance/`), 새 시험 `sentence data equals audit after`(문장 데이터를 고치기 전이라 `opposite` 문장이 있으면 red 다. TASK-1 이 둔다. 이 task 는 지금 「대조표 문장 옮김」 점검(반대가 아닌 문장이 데이터와 같다)을 green 으로 둔다), 출처 줄 렌더 코드(2증분에 있다). `ultra.config.json`·CI workflow 는 고치지 않는다. 운영 D1 반응 집계·운영자 체감으로 문헌이나 대상을 고르지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 모든 판정 값과 결과 화면 HTML, ADR-0019 `apps/web/server/results/__fixtures__/selection-base.json`, 2증분 출처 줄(`sourceNotesFor`·`SourceNote`), CIC-0001 여섯 명령.

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0063 2.1~2.5·6절·N절(사본 `context/TASK-0a.md`). 문헌 공개 원문과 공개 논문 본문을 웹에서 직접 읽어야 한다. 책을 새로 사야만 읽을 수 있는 문헌은 고르지 않는다(A-epic-20261115-i3-redo-08).

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 green 이다(ADR-0063 7절 CIC-0001 여섯 명령, 여섯째가 운영 빌드 `corepack pnpm --filter @crossfate/web release:build`. 테스트 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 시험을 CI 필수 체크에서 뺀다, `plan-infra-07`). `git diff --name-only epic/epic-20261115-i3-redo...HEAD -- test/acceptance integration_test/acceptance .github` 출력이 비어 있다.
- [ ] V2: 판정이 바뀌지 않았다. `git diff --name-only epic/epic-20261115-i3-redo...HEAD -- packages/engines packages/axes packages/match packages/narrate/src/locales packages/narrate/src/profile.ts packages/narrate/src/domainCopy.ts apps/web/server/results` 출력이 비어 있고 `corepack pnpm test apps/web/server/results` 가 `selection-base.json` 을 고치지 않고 통과한다. ADR-0063 6절 새 심볼이 모두 그 경로에서 export 된다(`corepack pnpm test apps/web/test-support/__tests__/adr-0063-exports.test.ts` 통과). PR 본문에 심볼마다 실제·스텁을 한 줄씩 적는다(이 task 는 모두 실제다).
- [ ] V3: `corepack pnpm test packages/narrate/src/__tests__/judgment-audit.test.ts apps/web/test-support/__tests__` 가 통과하고 건너뜀이 0 이다. 그 시험은 (가) 범위 안 행마다 `codeRule.file` 이 `packages/axes/src/rules/saju.ts` 이고 `symbols` 가 비지 않으며 `scoresFor`·`crossRead` 를 담지 않고 `ruleSourceText` 가 모든 심볼을 찾는다, (나) `source.kind` `none` ⇔ `verdict` `unverifiable`, (다) `literature` 면 `title`·`locator`·`gist` 의 ko·en 과 `edition` 이 비지 않는다, (라) 모든 골든 케이스의 `basis` 가 `'saju'` 이고 대상 판정마다 값마다 케이스 하나 이상·`boundary` `below`·`above` 각 하나 이상·`handComputation` 비지 않음, (마) `fixedSystems` 가 `mismatch` 행과 `opposite` 문장이 있는 대상 행의 합집합, (바) `ruleSourceDiff(저장소 루트)` 가운데 `FIXED_SYSTEMS` 밖 행이 0개, (사) `diffCompat` 가 축 수 6 이 아니면 `['axes.length']` 를 담는다를 단언한다.
- [ ] V4: 바꾸기 전 기준이 epic root 판정 코드에서 나왔다. `JUDGMENT_BASE_COMMIT` 은 epic root 커밋 `92f6902a`(이 에픽 브랜치가 main 에서 갈라진 커밋)의 40자 sha 다(`git log --oneline -1 92f6902a` 로 확인하고 확인 기록에 적는다. 다르면 `git log --oneline -3 epic/epic-20261115-i3-redo` 로 고른 epic root 와 그 까닭을 적는다). `node apps/web/scripts/dump-judgment-base.ts --out-dir apps/web/test-support/__fixtures__ --base-commit <그 sha>` 를 두 번 돌려(두 번째는 임시 디렉터리) 출력이 같다. `packages/match` 아래 파일 한 줄을 바꾼 작업 사본에서 같은 명령이 종료 코드 1 로 멈춘다(확인 뒤 되돌린다). 회귀 기준의 `baseCommit`·`referenceTime`(`2026-12-13T00:00:00+09:00`)이 맞고 `compat` 열쇠 집합이 `REGRESSION_PAIRS` id 와 같고 짝마다 축이 6개다. L 이 비어 있지 않고 고르는 조건 (가)~(다)를 채운다. PR 본문에 L 행마다 케이스 id·`system`·`beforeValue`·골든 `expectedValue` 를 한 줄씩 적는다.
- [ ] V5: 확인 기록(`impl/TASK-0a.md`·PR 본문)에 대조표 요약(범위 안 행 수, 문헌을 정한 행 수와 쓴 문헌(서명·판본), `none` 행 수와 이유, `match`·`mismatch` 수, `TARGET_SYSTEMS`·`FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS`·`TARGET_TRAIT_AXES` 값, 고칠 규칙 수와 고칠 문장 수 ko·en, 골든 픽스처 가운데 화면 판정 값이 바뀔 픽스처 수)과 `context/TASK-0a.md` 4절 항목의 답이 한 줄씩 있다. 4절 「확인 항목」 의 답(`.github/workflows/ci.yml` CIC-0001 에 `release:build` 단계가 있는지, 그 단계나 게이트 실행기가 `GA4_MEASUREMENT_ID` 를 어디서 받는지)이 `ci.yml` 행 번호와 `apps/web/scripts/release/build-env.mjs` 근거와 함께 있다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`
- 대조 task 와 기준 task 를 한 task 로 둔 까닭: 테스트 계획 N절은 `baseline: green` 인 TC-004~009 가 작성 시점에 대조표 값과 바꾸기 전 기준을 읽어야 선다고 적었다. 그래서 둘 다 TASK-0d 앞에 있어야 한다. 대조표 커밋 → 골든 커밋 → 기준 덤프 커밋 순서로 batch 를 나눈다. 대조표(`packages/narrate/src/audit/`)·`saju-judgment.ts`·시험 도움은 판정 코드 경로 해시에서 빠져 같은 PR 안에서 기준을 뽑아도 가드가 선다(ADR-0063 2.5).
- 기본 갈래(규칙 원문 단위): `SAJU_RULES` 는 최상위 상수 하나이고 소축 규칙은 그 객체의 속성이다. 지금 `ruleSourceText` 는 최상위 선언만 찾아 소축 하나를 고치면 모든 행이 기준과 달라진다. 그래서 `ruleSourceText` 를 `SAJU_RULES.<id>` 꼴 심볼로 넓히고 `saju.ts` 는 고치지 않는다(판정 코드 경로라 기준 덤프 전에 바꾸면 가드가 멈춘다). 구현 문서 「판정 요약」 에 적는다. 근거 ADR-0063 2.2 넷째 줄(「그 행 사주 점수를 내는 규칙 함수와 그것이 부르는 같은 파일 안 도움 함수」)과 2.5.
- 기본 갈래(기준 파일 꼴): ADR-0063 6절 `RegressionBase` 는 로캘 층을 적지 않았다. 지금 기준 파일은 `snapshots[id][locale]`·`compat[pair][locale]` 꼴이고 TC-005 가 로캘마다 견준다. 로캘 층을 두고 스냅숏마다 `sajuJudgments` 를 더하는 꼴로 진행하고 판정 요약에 적는다. 근거 ADR-0063 6절 머리 문단(「꼴(인자·반환)은 지킨다」, 이름은 지금 것에 맞춘다).
- 기본 갈래(골든 칸 이름): 지금 `JudgmentGoldenCase` 는 `id`·`expectedValue` 를 쓴다. 이름은 그대로 두고 `basis` 만 더한다. 근거 ADR-0063 6절 머리 문단.
- 기본 갈래(문헌을 못 정함): 한 영역의 문헌을 못 정하면 그 영역 행은 `none` 으로 두고 사유를 `reason` 에 적고 진행한다. 대상 판정 0개의 뜻(AC 001·002·007 이 설 수 없음)은 확인 기록과 ADR-0063 N절 대응 줄에 적는다. 근거 ADR-0063 N절 「대상 판정 0개일 때」(질문을 열지 않는다).
- 기본 갈래(CI 의 운영 빌드 단계): S4a 가 본 `ci.yml` CIC-0001 에는 `release:build` 단계가 없다(`context/TASK-0a.md` 5절). 이 task 는 `ci.yml` 을 고치지 않는다(인프라 소유 경로이고 운영 측정 ID 없이 돌면 빌드가 멈춘다). 확인 결과와 「CIC-0001 에 6 이 없다」 는 사실을 확인 기록에 적고 진행한다. 더할지는 허브가 ADR-0066 확인 결과로 정한다. 근거 ADR-0063 7절 「CI 를 green 으로 만들려고 키나 자리값을 새로 넣지 않는다」 와 N절 확인 항목.
- 멈춤(세 범주·CR 신호만): 대조표와 기준을 커밋한 채 멈추고 사유에 항목을 적는다. (1) 궁합·올해·이번 주·재물·사업 밖 분야 판정의 `inputsFrom` 에 고친 판정이 듦 → `BLOCK_REASON=spec_gap`(PRD N절 CR). (2) 범위 안 행 가운데 사주 규칙을 하나도 읽지 않는 판정이 있음 → `BLOCK_REASON=spec_gap`(ADR-0063 N절 상류 확인 요청 `[S2]`). (3) 웹 판본을 읽을 수 없어 어떤 문헌도 직접 읽지 못함 → `BLOCK_REASON=needs_human`(지어낸 대조는 법적·신뢰 리스크다).
- 남은 위험: 문헌 대조·골든 손셈·기준 덤프·시험 도움을 한 워커 세션에 다 못 끝낼 수 있다. 못 끝내면 batch 단위로 끊어 보고한다. 대조표 해석의 정확성은 시험이 보지 못한다. S4b 검토가 행마다 `edition` 주소의 `locator` 쪽을 열어 본다(ADR-0063 2.2).
