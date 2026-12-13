# context TASK-0a — 대조 task·기준 task 가 따르는 원문 사본

워커는 Product 저장소를 읽지 못한다. 아래 사본은 S4a 입력 매니페스트의 승인본에서 글자 그대로 옮겼다. 낡았는지는 원본 경로와 `git_blob` 으로 대조한다.

| 원본 | git_blob |
|---|---|
| Product `decisions/adr/0063-saju-judgment-value.md` | 0b4bbd4b1d3b537c08d2b5573d9d306d6d6643b5 |
| Product `epics/epic-20261115-i3-redo/test-plan.md` | 668902c064297b868a9c7d8d361f65859e5270a4 |
| Product `epics/epic-20261115-i3-redo/prd.md` | 3e815c69a024694c9b3ea0bf0f598183fa89bebb |
| Product `decisions/uxdr/0058-target-judgment-source-line.md` | f382dd37b014e15593a629400a5f62897da23f1f |

## 1. ADR-0063 2.1·2.2·2.4·2.5 사본

원본: Product `decisions/adr/0063-saju-judgment-value.md` (git_blob 0b4bbd4b1d3b537c08d2b5573d9d306d6d6643b5)

### 2.1 사주 판정 값(REQ-epic-20261115-i3-redo-001·002, PRD N절 용어집)

- 정의: 범위 안 행 하나에 대해 그 행 소축의 사주 점수(`rules/saju.ts` 의 그 소축 규칙이 낸 값. `scoresFor` 가 네 체계 점수를 모을 때 쓰는 사주 몫과 같은 값)를 지금 화면 판정 값을 정하는 점수→판정 값 함수(평균 점수에 쓰는 것과 같은 경계·같은 값 이름)에 그대로 넣은 값이다. 판정 값 이름 집합은 그 행 `values` 와 같다. 새 경계나 새 값 이름을 만들지 않는다.
- 재물·사업 행이 영역 행(`domain:D` 처럼 소축 여럿을 읽는 판정)이면 그 행의 사주 판정 값은 「그 판정이 읽는 소축 점수 자리에 각 소축의 사주 점수를 넣고 같은 판정 함수를 돌린 값」 이다. 사주 몫이 없는 범위 안 행(사주 규칙을 하나도 읽지 않는 판정)이 나오면 AC-epic-20261115-i3-redo-006 을 지킬 수 없으므로 대조 task 가 그 행을 바꾸지 않고 S4 를 멈춘다(N절 상류 확인 요청).
- 계산은 `packages/narrate/src/audit/saju-judgment.ts` 의 순수 함수 `sajuJudgmentValueOf` 한 곳에서만 한다(6절). 시계를 읽지 않는다(ADR-0026 2.4). 운영 결과 화면은 이 함수를 부르지 않는다. 화면은 지금처럼 평균 점수로 판정한다(PRD N절 가정 1).
- 화면 판정 값은 사주 점수가 평균에 들어가 바뀌는 만큼만 바뀐다. 사주 몫이 평균을 뒤집지 못해 화면이 그대로인 고친 판정이 남을 수 있다(venture-brief 반증 2, 3절 Risks).

### 2.2 대조표와 판정 규칙(ADR-0040 2.2 를 바꾼다)

- 정본은 그대로 Source `packages/narrate/src/audit/` 의 `JUDGMENT_AUDIT` 이고 행 열쇠·칸 이름(`source`·`nameEn`·`codeRule`·`values`·`inputsFrom` 등)도 그대로다.
- 문헌 고르기는 ADR-0040 2.1 규칙 그대로다(직접 읽은 문헌만, 영역마다 되도록 한 문헌, 「규칙을 적었다」 는 그 대목만으로 같은 출생 입력의 **사주 판정 값** 을 손으로 셀 수 있다는 뜻). 바뀌는 것은 견주는 값이 사주 판정 값이라는 것뿐이다. 성격 쪽은 오행을 발산·수렴으로 가르고 십성 작용이 오행·음양에 따라 달라진다고 적은 공개 논문(venture-brief A-epic-20261115-i3-redo-01, https://db.koreascholar.com/Article/Detail/395125)부터 본다. 대조 task 가 그 원문(초록 밖 본문)을 직접 읽지 못하면 고르지 않는다.
- `source.kind` 가 `literature` 인 행(대상 판정)은 출처 규칙과 사주 규칙이 같은 출생 입력에 다른 사주 판정 값을 낼 수 있으면 `mismatch`, 아니면 `match` 다. `none` 이면 `unverifiable` 이다(그대로).
- 고친 판정(`FIXED_SYSTEMS`)을 넓힌다: 대상 판정 가운데 `verdict` 가 `mismatch` 이거나, `match` 라도 그 판정 값에 매인 문장 가운데 `opposite` 가 하나라도 있는 행이다(PRD N절 「고친 판정 정의」). 그래서 ADR-0040 2.2 의 「`match` 행에 `opposite` 문장이 있으면 S4 를 멈춘다」 와 대조표 꼴 시험의 같은 실패 조건을 없앤다. 그런 행은 문장을 `after` 로 고치고 회귀 비교에서 뺀다.
- 범위 안 행의 `codeRule.file` 은 모두 `packages/axes/src/rules/saju.ts` 이고 `symbols` 는 그 행 사주 점수를 내는 규칙 함수와 그것이 부르는 같은 파일 안 도움 함수다(REQ-epic-20261115-i3-redo-006). 집계 함수(`scoresFor`·`crossRead`)와 점수→판정 값 함수는 넣지 않는다. 영역 행은 그 판정이 읽는 소축들의 사주 규칙 심볼을 모두 적는다. 기둥 행은 범위 밖이라 `codeRule` 이 `null` 이다(그대로).
- 대조표는 대조 task PR 이 S4b task 검토를 받는다. 검토자는 행마다 `edition`·`locator` 를 열어 `sourceRule`·`gist` 가 그 대목을 바르게 옮겼는지 본다(ADR-0040 2.2 그대로).

### 2.4 끌어내는 목록(ADR-0040 2.3 을 잇는다)

- `IN_SCOPE_SYSTEMS`·`TARGET_SYSTEMS`·`DEPENDENT_SYSTEMS`·`TARGET_TRAIT_AXES` 의 식은 ADR-0040 2.3 그대로다. `FIXED_SYSTEMS` 만 2.2 의 넓힌 정의로 바꾼다(`fixedSystems` 한 곳).
- `DEPENDENT_SYSTEMS` 는 `inputsFrom` 에 고친 판정이 든 행이다. 평균 식 때문에 고친 소축의 화면 점수를 읽는 판정(유형 키·유형 이름 포함)이 여기 든다. 대조 task 는 행마다 `inputsFrom` 을 「그 판정이 읽는 소축 점수」 기준으로 다시 확인하고 N절에 적는다.
- `TARGET_TRAIT_AXES` 는 S3 지표 이벤트 명세가 가리키는 「대상 판정 소축 ID 목록」 이다(REQ-epic-20261115-i3-redo-007, analytics-spec 1절). 값은 대조 task 뒤에 정해지고 배포한 커밋의 값을 판정 기간 동안 바꾸지 않는다.

### 2.5 골든·바꾸기 전 기준·기준 덤프 가드(AC-epic-20261115-i3-redo-001·002·003·005·006)

- 판정 골든(`judgment-golden.json`): 대조 task 가 대상 판정마다 판정 값 하나에 픽스처 하나 이상과 규칙 경계 앞뒤 픽스처를 `sourceRule` 로 손으로 센 **사주 판정 값** 을 적는다. 경우마다 `basis: 'saju'` 를 단다. 2증분 골든(화면 판정 값 기준, `basis` 없음)은 지운다. 시험은 `basis` 가 `saju` 가 아닌 경우가 있으면 실패한다. 코드를 돌려 기대값을 만들지 않는다.
- 바꾸기 전 커밋: 이 증분 epic root 다(`JUDGMENT_BASE_COMMIT` 을 그 값으로 바꾼다). 2증분 기준 파일은 쓰지 않고 이 커밋에서 다시 뽑는다.
  - 회귀 기준(`judgment-regression-base.json`): 픽스처마다 `RegressionSnapshot`(ADR-0033·0040 꼴)과 **`REGRESSION_PAIRS` 짝마다 `CompatSnapshot`(궁합 6축 값과 문장)** 을 함께 담는다(REQ-epic-20261115-i3-redo-005). 꼴은 6절 `RegressionBase`. `compat` 칸이 비거나 6축이 아니면 시험이 실패한다.
  - 문장표 기준(`sentence-table-base.json`), 바꾸기 전 결과(픽스처 L, `LEGACY_JUDGMENT_RESULTS_PATH`): ADR-0040 2.5 꼴 그대로 이 커밋에서 다시 뽑는다. 픽스처 L 에는 고친 판정이 있으면 화면 판정 값이 바뀌는 골든 픽스처를 하나 이상 넣는다(AC-epic-20261115-i3-redo-003). 대조표가 있어야 골라지므로 대조 task 뒤에 뽑는다.
  - 규칙 원문 기준(`judgment-rule-source-base.json`): 범위 안 행마다 새 `codeRule`(`rules/saju.ts` 심볼)의 선언 원문을 이은 글. 시험이 TypeScript 구문 트리에서 같은 심볼을 찾아 견준다(`ruleSourceText`, 그대로).
- 기준 덤프 가드: `dump-judgment-base` 는 판정 코드 경로 `JUDGMENT_CODE_PATHS` = `packages/engines`·`packages/axes`·**`packages/match`**·`packages/narrate`(`src/audit/` 밖)의 내용 해시가 `JUDGMENT_BASE_COMMIT` 의 해시와 같을 때만 쓰고 다르면 종료 코드 1로 멈춘다. 대조 task 는 판정 코드를 바꾸지 않으므로(대조표·골든·도움 모듈만) 대조 task 가 들어간 커밋에서 뽑는다. 판정을 고치는 task 뒤에 다시 뽑지 않는다.
- 규칙 원문 기준이 사주 규칙 변경을 잡는지(AC-epic-20261115-i3-redo-006): 시험 도움 `ruleSourceDiff(rootDir)` 가 `rootDir` 의 저장소 사본에서 범위 안 행마다 `ruleSourceText` 를 다시 만들어 기준과 다른 행 열쇠를 낸다. 인수 시험은 임시 디렉터리에 `packages/axes/src/rules/saju.ts` 와 대조표를 복사하고, 출처 없음 행 하나의 `codeRule.symbols` 첫 심볼 본문 한 글자를 바꾼 뒤 `ruleSourceDiff` 가 그 행 열쇠를 내는지 본다. 원본 작업 트리는 건드리지 않는다. 같은 함수를 필수 게이트 시험(`'rule source of unverifiable rows equals base'`)이 실제 트리에 돌려, 출처 없음 행의 사주 규칙이 바뀌면 병합이 막힌다.
- 출처 없음 판정의 기대값: `DEPENDENT_SYSTEMS` 밖이면 사주 판정 값·화면 판정 값·문장이 회귀 기준과 같다. 안이면 ADR-0040 2.5 의 세 조건(규칙 원문이 기준과 같다, 입력 판정 값이 바뀌지 않은 픽스처에서 값이 같다, 그 값의 문장이 문장표 기준과 같다)으로 본다.

## 2. ADR-0063 6절 사본(공개 API 시그니처)

원본: 같은 ADR (git_blob 0b4bbd4b1d3b537c08d2b5573d9d306d6d6643b5)

ADR-0033·0040 6절을 잇고 바뀌거나 새로 생기는 것만 적는다. 거기서 바뀌지 않는 심볼(`inScopeSystems`·`targetSystems`·`auditRowOf`·`dependentSystems`·`oppositeSentences`·`fieldItemOf`·`sentenceGroupRuns`·`SectionSentences`·`sourceNotesFor`·`SourceNote`·`sourceNoteUxKey`·`AUDIT_SYSTEM_ATTR`·`readJudgmentGolden`·`judgmentValueOf`·`sentencesForValue`·`findOppositeSentences`·`regressionSnapshot`·`compatSnapshot`·`diffOutsideFixed`·`REGRESSION_FIXTURE_INPUTS`·`REGRESSION_PAIRS`·`seedLegacyResults`·`observeFixedJudgmentScreen`·`observeSourceNotes`·`fixtureShowingSystem`·`ruleSourceText`·`baseSentencesForValue`·`baseJudgmentValue`)은 다시 적지 않는다. 2증분이 실제 코드에서 다른 이름을 썼으면 대조 task 가 지금 이름에 맞추되 꼴(인자·반환)은 지킨다. UX Key 는 2증분 `ux.epic_20261115_i2.01.<element>` 그대로다.

```text
packages/narrate/src/audit/saju-judgment.ts   // 새 파일. 운영 결과 화면은 import 하지 않는다
  export function sajuJudgmentValueOf(system: string, input: BirthInput): string | null
    // 2.1. 범위 안 행이면 그 행 소축(영역 행이면 그 판정이 읽는 소축들)의 사주 점수(rules/saju.ts 규칙 값)를
    // 화면 판정 값과 같은 점수→판정 값 함수에 넣은 값. 반환 값은 그 행 values 의 값 이름 가운데 하나. 범위 밖·기둥 행은 null. 시계를 읽지 않는다
  export function sajuScoresOf(input: BirthInput): Readonly<Record<SubAxisId, number>>
    // 소축마다 사주 몫 점수. scoresFor 가 평균에 넣는 사주 점수와 같은 값

packages/narrate/src/audit/judgment-audit.ts   // 칸 꼴은 그대로, 뜻과 규칙만 바뀐다
  // codeRule: 범위 안 행은 { file: 'packages/axes/src/rules/saju.ts', symbols: [그 행 사주 규칙 함수와 같은 파일 안 도움 함수] }
  // verdict: source.kind 'literature' 면 sajuJudgmentValueOf 기준 'match' | 'mismatch'
  export function fixedSystems(audit?: readonly JudgmentAuditRow[]): readonly string[]
    // 대상 판정 가운데 verdict 'mismatch' 이거나 values 의 문장에 opposite 가 하나라도 있는 행(2.2 넓힌 정의)

apps/web/test-support/judgment-golden.ts   // 바뀌는 것만
  export interface JudgmentGoldenCase {   // ADR-0033 꼴에 더한다
    // …system, inputId, input, expected, boundary, handComputation 그대로. expected 는 사주 판정 값
    basis: 'saju'
  }

apps/web/scripts/dump-judgment-base.ts   // ADR-0040 CLI 그대로, 바뀌는 것만
  CLI 인자: --out-dir <apps/web/test-support/__fixtures__> --base-commit <JUDGMENT_BASE_COMMIT>
    // JUDGMENT_CODE_PATHS(packages/match 포함)의 내용 해시가 base-commit 과 다르면 쓰지 않고 종료 코드 1
    // judgment-regression-base.json 은 RegressionBase 꼴(픽스처별 RegressionSnapshot + 짝별 CompatSnapshot)

apps/web/test-support/judgment-base.ts   // 바뀌는 것만
  export const JUDGMENT_BASE_COMMIT: string        // 이 증분 epic root 커밋(40자)
  export const JUDGMENT_CODE_PATHS: readonly string[]
    // ['packages/engines', 'packages/axes', 'packages/match', 'packages/narrate'] 이고 packages/narrate/src/audit/ 는 뺀다
  export function ruleSourceDiff(rootDir: string): Promise<readonly string[]>
    // rootDir 저장소 사본에서 범위 안 행마다 ruleSourceText(codeRule) 를 다시 만들어 judgment-rule-source-base.json 과 다른 행 열쇠 목록
  export function baseSajuJudgmentValue(system: string, inputId: string): Promise<string | null>
    // 바꾸기 전 커밋에서 뽑은 사주 판정 값(회귀 기준의 sajuJudgments)

apps/web/test-support/judgment-regression.ts   // 바뀌는 것만
  export interface RegressionBase {
    fixtures: Readonly<Record<string, RegressionSnapshot & { sajuJudgments: Readonly<Record<string, string | null>> }>>
      // 픽스처 id → 스냅숏. judgments(화면 판정 값, ADR-0040)에 더해 sajuJudgments(행 열쇠 → 사주 판정 값)
    compat: Readonly<Record<string, CompatSnapshot>>   // REGRESSION_PAIRS id → 궁합 6축
  }
  export function readRegressionBase(path?: string): Promise<RegressionBase>   // 기본 REGRESSION_BASE_PATH
  export function diffCompat(before: CompatSnapshot, after: CompatSnapshot): readonly string[]
    // 축 id·값·문장이 다른 자리의 경로 목록. 축 수가 6이 아니면 ['axes.length']

apps/web/test-support/source-note-screen.ts   // 바뀌는 것만
  export function fixtureWithTargetReaction(): { inputId: string; input: BirthInput; axis: TraitAxis } | null
    // 골든 픽스처 가운데 결과를 만든 브라우저의 반응 항목에 TARGET_TRAIT_AXES 축 항목이 든 첫 픽스처. 없으면 null(AC-epic-20261115-i3-redo-007)

시험(비인수, 필수 게이트 CIC-0001 에서 돈다)
  it: 'judgment audit rows are well formed'
    // ADR-0040 검사에서 「match 행에 opposite 문장이 있으면 실패」 를 빼고 더한다:
    // 범위 안 행의 codeRule.file 은 'packages/axes/src/rules/saju.ts', symbols 가 비지 않고 scoresFor·crossRead 를 담지 않음
  it: 'judgment golden cases are saju based'   // 모든 경우 basis 가 'saju'
  it: 'rule source of unverifiable rows equals base'   // ruleSourceDiff(저장소 루트) 가운데 FIXED_SYSTEMS 밖 행이 0개
  it: 'sentence data equals audit after'               // 그대로
  it: 'source note copy passes korean sentence guard'  // 그대로
```

## 3. 픽스처 L 고르는 조건과 기준 시각(테스트 계획 1절 사본)

원본: Product `epics/epic-20261115-i3-redo/test-plan.md` (git_blob 668902c064297b868a9c7d8d361f65859e5270a4) 1절 「공통 규칙」 가운데 둘.

- 기준 시각: `R0 = new Date('2026-12-13T00:00:00+09:00')`. 기준 시각을 받는 함수에는 늘 인자로 넘긴다. 기준 task 는 회귀 기준을 `referenceTime` R0 로 뽑는다. 사주 판정 값은 시계를 읽지 않으므로(ADR-0063 2.1) 골든 셈은 기준 시각에 기대지 않는다. 테스트는 `TZ` 를 정하지 않는다(ADR-0063 7절).
- 바꾸기 전 결과 픽스처 L: `seedLegacyResults(db, LEGACY_JUDGMENT_RESULTS_PATH)` 가 넣은 결과들이다. 기준 task 가 `JUDGMENT_BASE_COMMIT`(이 증분 epic root) 판정 코드로 `judgment-golden.json` 케이스 가운데 골라 결과를 만들고 행을 덤프한다(ADR-0063 2.5). 덤프 행마다 `goldenCaseId`·`system`·`beforeValue`(그 커밋의 화면 판정 값)를 함께 적는다. 고르는 조건: (가) 고친 판정이 있으면 `FIXED_SYSTEMS` 의 행마다 바꾼 판에서 화면 판정 값이 바뀔 것으로 대조표·골든이 가리키는 케이스 하나 이상(AC-epic-20261115-i3-redo-003 「화면 판정 값이 바뀌는 픽스처 하나 이상」), (나) 결과를 만든 브라우저의 반응 항목에 `TARGET_TRAIT_AXES` 축 항목이 드는 케이스가 골든에 있으면 그 가운데 하나 이상, (다) 재물·사업 대상 판정이 있으면 그 케이스 하나 이상.

테스트 계획 N절이 ADR-0063 6절에 더한 꼴(사본): L 덤프 행 칸(`goldenCaseId`·`system`·`beforeValue`)과 L 고르는 조건 (가)~(다), 회귀 기준 `referenceTime` 을 R0(2026-12-13)로 두는 것, `REGRESSION_FIXTURE_INPUTS` 가 `judgment-golden.json` 입력을 모두 담는 것(출처 없음 소축을 골든 픽스처에서도 바꾸기 전 사주 판정 값과 견주려고), `axes-keys.json`, TC-006 이 `ruleSourceDiff` 가 읽는 세 파일을 임시 디렉터리에 복사하는 것.

TC-006 이 임시 디렉터리에 복사하는 세 파일(테스트 계획 TC-006 전제 사본): `packages/axes/src/rules/saju.ts`, 대조표 `packages/narrate/src/audit/` 의 `JUDGMENT_AUDIT` 정의 파일, `judgment-rule-source-base.json`. 그래서 `ruleSourceDiff(rootDir)` 는 대조표 값을 `rootDir` 사본이 아니라 import 한 `JUDGMENT_AUDIT` 에서 읽어도 되고, 규칙 원문과 기준 파일은 `rootDir` 아래에서 읽는다. 행 파일(`rows-*.ts`)까지 읽어야 하면 TC-006 복사 목록과 어긋나므로 import 한 대조표를 쓰는 쪽으로 진행한다.

## 4. 확인 기록에 적을 것(ADR-0063 N절 사본)

원본: 같은 ADR N절.

- 대조 task 가 확인해 이 절에 적을 것: 범위 안 행 목록과 각 행이 소축 행인지 영역 행인지, 점수→판정 값 함수의 지금 이름, `rules/saju.ts` 에서 행마다 고른 심볼, 행마다 고른 문헌과 판본 또는 `none` 이유, `match`·`mismatch` 수, `TARGET_SYSTEMS`·`FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS`·`TARGET_TRAIT_AXES`, 궁합·올해·이번 주·다른 분야 판정의 `inputsFrom` 에 고친 판정이 드는지, 2증분 시험 도움 모듈의 실제 이름과 6절 이름의 대응, `JUDGMENT_BASE_COMMIT` 값.
- 확인 항목(S4a 첫 task 가 Source 에서 확인해 이 절에 적는다): `ci.yml` CIC-0001 에 `release:build` 단계가 있는지, 그 단계가 운영 측정 ID·소유 확인 값(ADR-0055 2.3·ADR-0064)을 job 환경에 두지 않고 어디서 받아 도는지. ADR-0066 N절 확인 항목 6 이 같은 것을 먼저 확인했으면 그 기록을 옮긴다. 6 이 CI 에 없으면 ADR-0066 확인 결과대로 더하되 운영 값을 workflow 에 적지 않는다.
- ADR-0063 7절 사본(이 확인이 견줄 명령): CIC-0001 은 이 순서로 여섯 명령이다. 1 `corepack pnpm install --frozen-lockfile --prefer-offline`, 2 `corepack pnpm test --exclude '**/acceptance/**'`, 3 `corepack pnpm typecheck`, 4 `corepack pnpm --filter @crossfate/web lint`, 5 `corepack pnpm build`, 6 `corepack pnpm --filter @crossfate/web release:build`. 「로컬 게이트와 차이: 없다. 입력 사본 `settings/local-gates.json` 의 `gates` 여섯과 같은 명령·같은 순서다(출처는 Source `ultra.config.json`, 템플릿이 아니다).」 「`GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 CIC-0002 환경에 넣지 않는다. 운영 측정 ID 값을 workflow 에 적지 않는다. CIC-0001 의 6 이 빌드 값을 어디서 받는지(저장소 `.env.production` 이나 게이트 실행기)는 이 에픽이 바꾸지 않고 N절 확인 항목대로 앞 에픽 설정을 그대로 쓴다. CI 를 green 으로 만들려고 키나 자리값을 새로 넣지 않는다.」
- 대상 판정 0개일 때(PRD N절, hypothesis 3절 조기 중단 셋째): 대조 task 가 한 영역(성격 또는 재물·사업)에 문헌을 하나도 정하지 못하면 그 영역 AC(001 또는 002)는 설 수 없고, 성격이 0개이거나 반응 항목을 내는 대상 판정이 없으면 AC-epic-20261115-i3-redo-007 도 설 수 없으며 판정 기간을 시작하지 않는다. 대조 task 는 이 절에 그 사실을 적고 허브에 알린다. PRD 가 이 경우 질문을 열지 않기로 했으므로 여기서도 열지 않는다. 출처 줄·회귀·대조 장치(AC-epic-20261115-i3-redo-003~006)는 그래도 선다.
- 상류 확인 요청(조건부): (PO, 범위 안 행 가운데 사주 규칙을 하나도 읽지 않는 판정이 있을 때) 그 행은 사주 판정 값이 없어 REQ·AC-epic-20261115-i3-redo-006(`codeRule` 이 `rules/saju.ts` 안)을 지킬 수 없다. 선택지: (a) 그 행을 「범위 안 소축」 정의에서 빼고 출처 줄도 두지 않는다 / (b) 그 행을 범위 안에 두고 `codeRule` 을 그 판정 규칙 파일로 두며 REQ-epic-20261115-i3-redo-006 을 「사주 몫이 있는 행」 으로 좁힌다. 제안: (b). 제안 표지: `[S2]`.

워커는 Product ADR 을 고칠 수 없다. 위 항목의 답은 `impl/TASK-0a.md` 와 PR 본문에 적고 Product 쪽 옮김은 허브가 한다.

## 5. S4a 가 본 Source 값(2026-12-13, epic 브랜치 HEAD `92f6902a`)

- epic root: 이 에픽 브랜치 `epic/epic-20261115-i3-redo` 의 첫 커밋은 main 머지 커밋 `92f6902a`(Merge pull request #994)다. `JUDGMENT_BASE_COMMIT` 의 후보다. 지금 값은 2증분 `80fa60607fa6aa78bce6471148ce53bc44e4c267`.
- `packages/axes/src/rules/saju.ts`: 도움 함수 `diff`·`countOf`·`term`·`list`·`vs`(모두 최상위 `function`)와 최상위 `export const SAJU_RULES: Partial<Record<AxisId, Rule>> = { A1: (r) => ({...}), A2, A3, A4, B1, B2, B3, B4, C1…C4, D1…D4, E1 }`. 소축 규칙은 최상위 선언이 아니라 객체 리터럴 속성이다. `diff` 만 점수를 내고(`clampScore(positive - negative)`), `term`·`list`·`vs` 는 근거(`basis`) 글을 만든다. 행 `symbols` 는 `['SAJU_RULES.A1', 'diff']` 처럼 속성 하나와 그 속성이 부르는 점수 도움 함수로 적는 것을 기본으로 한다. 근거 함수(`term`·`list`·`vs`·`countOf`)를 넣으면 근거 글 변경도 규칙 변경으로 잡힌다. 점수에 쓰이지 않으면 넣지 않고 판정 요약에 적는다. B4 와 E1 은 블록 본문(`{ ... return ... }`)이다.
- 점수→판정 값: 소축 행 `codeRuleBefore` 는 「`packages/axes/src/index.ts:44-73` `scoresFor` 가 체계별 점수를 내고 `judge` 가 평균 방향을 정한다」 고 적었다. 영역 행은 「`packages/narrate/src/profile.ts:257-294` `domainCopy(영역, 소축 평균 >= 0)`, `packages/axes/src/keys.ts:56` `domainAverage`」 다. 지금 이름을 확인해 확인 기록에 적는다.
- `packages/narrate/src/audit/row-builders.ts`: `AXIS_CODE_RULE = { file: "packages/axes/src/index.ts", symbols: ["scoresFor", "crossRead"] }`, `DOMAIN_CODE_RULE = { file: "packages/narrate/src/domainCopy.ts", symbols: ["domainCopy", "domainNuance"] }`. `axisRow` 의 값은 `<id>_positive`·`<id>_negative`, `inputsFrom` 은 빈 목록. `domainRow` 의 값은 `<D>_positive`·`<D>_negative`·`<D>_nuance`, `inputsFrom` 은 그 영역 소축 행. 모든 행이 `unverifiableRow` 로 `verdict: 'unverifiable'`·`sourceRef: ''`·`evidence: []` 다.
- 범위 안 15행: `axis:A1`~`A4`·`domain:A`(성격), `axis:B1`~`B4`·`domain:B`(재물), `axis:D1`~`D4`·`domain:D`(사업). 기둥 행 `pillars` 하나를 더해 16행.
- `judgment-audit.ts` 의 `fixedSystems` 는 지금 `verdict === 'mismatch'` 만 본다. `CodeRuleRef` 주석은 「최상위 선언 이름」 이다(속성 꼴을 받게 주석을 고친다).
- `packages/narrate/src/__tests__/judgment-audit.test.ts`: describe `judgment audit rows are well formed`(240행)에 「범위 안 행의 코드 규칙 심볼은 그 파일에 최상위 선언으로 있다」(348행), describe `대조표 문장 옮김` 에 「뜻이 반대가 아닌 모든 문장이 문장 데이터와 같다」(438행), describe `대조표 행 구성` 에 「모두 unverifiable 이다」 단언 넷(444~483행). 6절 시험 이름 `judgment golden cases are saju based`·`rule source of unverifiable rows equals base`·`sentence data equals audit after` 는 지금 저장소에 없다. 앞 둘은 이 task 가 둔다. 셋째는 문장 데이터를 고친 뒤에야 green 이라 TASK-1 이 둔다.
- `apps/web/test-support/`:
  - `judgment-base.ts`: `JUDGMENT_BASE_COMMIT`, `REGRESSION_BASE_PATH`·`SENTENCE_TABLE_BASE_PATH`·`RULE_SOURCE_BASE_PATH`(모두 `apps/web/test-support/__fixtures__/`), `ruleSourceText(ref)`(TypeScript 구문 트리에서 최상위 선언 이름만 찾는다), `baseRuleSourceText`, `baseJudgmentValue`.
  - `judgment-regression.ts`: `REGRESSION_REFERENCE_TEXT = "2026-11-17T00:00:00+09:00"`, `REGRESSION_FIXTURE_INPUTS`(골든 입력 g01… 과 r01~r10), `REGRESSION_PAIRS`(p01~p04), `RegressionSnapshot { pillars, subAxes, typeKey, typeName, yearFortune, weekly, sections, timing, judgments }`, `CompatSnapshot { axes: { id, value, text }[] }`, `regressionSnapshot`, `compatSnapshot`, `diffOutsideFixed`. `RegressionBase`·`readRegressionBase`·`diffCompat` 는 없다.
  - `judgment-golden.ts`: `JudgmentGoldenCase { id, system, input, expectedValue, boundary: 'none'|'below'|'above', handComputation }`(6절의 `inputId`·`expected` 대신 `id`·`expectedValue`), `readJudgmentGolden`, `judgmentValueOf`(문장 출처로 화면 판정 값을 읽어 null 일 수 있다), `sentencesForValue`.
  - `source-note-screen.ts`: `observeSourceNotes`·`observeSourceNotesHtml`·`fixtureShowingSystem`. `fixtureWithTargetReaction` 은 없다.
  - 시험: `__tests__/adr-0040-exports.test.ts`·`judgment-base.test.ts`(「기준 파일 넷의 머리」·「규칙 원문 기준」·「판정 골든」 등)·`source-note-copy.test.ts`(`source note copy passes korean sentence guard`)·`target-trait-axes.test.ts`.
- `apps/web/scripts/dump-judgment-base.ts`: 가드 경로 `JUDGMENT_CODE_PATHSPECS` 가 `packages/engines`·`packages/axes`·`packages/narrate`(`packages/narrate/src/audit`·`**/__tests__/**`·`*.test.ts` 제외)이고 `packages/match` 가 없다. 회귀 기준 꼴은 `{ baseCommit, referenceTime, snapshots: { <id>: { <locale>: RegressionSnapshot } }, compat: { <pair>: { <locale>: CompatSnapshot } } }` 로 궁합은 이미 로캘별로 담는다. L 행은 `{ id, input, createdAt, goldenCaseId, system, beforeValue }`.
- `apps/web/server/result-view/fixed-judgments.ts`: `IN_SCOPE_SYSTEMS`·`TARGET_SYSTEMS`·`FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS`·`TARGET_TRAIT_AXES`(성격 대상 행의 `subAxis`, 없으면 `'type'`, `TRAIT_AXES` 순서, `E2`·`E3` 제외)·`fieldItemOf`. 모두 대조표에서 끌어낸다.
- `.github/workflows/ci.yml`(S4a 가 2026-12-13 epic 브랜치에서 읽음): `cic-0001-local-gates` 의 `run:` 단계는 install·test·typecheck·lint·build 다섯이고(45~55행) `release:build` 단계가 없다. `apps/web/scripts/release/build-env.mjs`·`measurement-id-check.ts` 가 `release:build` 앞에서 도는 검사다. three-js-bucket `impl/TASK-0a.md` 6번은 로컬에서 `release:build` 가 「빌드 실패: GA4_MEASUREMENT_ID 가 비었다」 로 멈췄다고 적었다. 그 경우 같은 묶기를 `cf:build` 로 돌려 확인했다.
- 출처 줄은 2증분 PR #684 로 운영 코드에 있다(`sourceNotesFor`·`SourceNote`·`sourceNoteUxKey`·`AUDIT_SYSTEM_ATTR`). 대상 판정 행의 `source` 가 문헌이면 코드 변경 없이 문헌 이름·요지를 보인다(UXDR-0058).
