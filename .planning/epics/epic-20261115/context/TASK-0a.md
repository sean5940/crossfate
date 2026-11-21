# TASK-0a 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0a 가 따르는 승인본 원문을 옮긴 사본이다. 인용 줄(`> `)은 원문 그대로다. TASK-0d·TASK-1·TASK-2 도 2절(6절 시그니처)과 4절(테스트 계획 공통 규칙)을 이 파일에서 읽는다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0033-judgment-audit-and-solar-terms.md | c52af5fa6089dfda7a3feb1dc91cf3774764df41 |
| epics/epic-20261115/test-plan.md | 1818edaa9cbb5cf6df2c1a66df14fec23f050c39 |
| epics/epic-20261115/prd.md | e46d16f2f561fe9eb7bdb7c84fd387966d219d23 |

## 1. ADR-0033 2.2·2.4·2.7·2.8 (대조 task 몫)

원본: ADR-0033 2.2 자시 규칙 (git_blob `c52af5fa6089dfda7a3feb1dc91cf3774764df41`)

> - 이 증분은 자시(23:00~00:59) 동작을 바꾸지 않는다(PRD N절 용어집 `zi_hour_rule`). 대조 task 가 지금 엔진이 23:00~23:59 출생의 일주를 다음 날로 넘기는지 그날로 두는지 읽어 `ZI_HOUR_RULE` 을 `day_changes_at_23`(조자시 꼴, 23시에 날이 바뀜) 이나 `day_changes_at_00`(야자시 꼴, 자정에 날이 바뀜) 가운데 그 동작의 이름으로 정한다. 일주·시주 계산은 이 상수를 읽는 꼴로만 고치고 결과 값은 바꾸지 않는다.
> - 근거 보기가 자시 규칙을 적고 있고 그 글이 `ZI_HOUR_RULE` 과 다르면 근거 보기 글을 `ZI_HOUR_RULE` 에 맞춘다(PRD N절 「근거 보기 문장이 실제로 쓴 규칙과 다르게 말하면」). 대조표의 기둥 행 `evidence` 에 적는다.

원본: ADR-0033 2.4 대조표 (같은 git_blob)

> - 정본은 Source `packages/narrate/src/audit/judgment-audit.ts` 의 타입 있는 상수 `JUDGMENT_AUDIT` 다. 행 하나가 판정 하나이고 판정은 문장 출처의 `system` 값으로 가리킨다. 칸은 PRD N절이 정한 일곱(판정 이름, 근거 보기 출처, 출처 규칙, 바꾸기 전 코드 규칙, 일치·불일치·대조 불가, 판정 값마다 매인 문장과 그 값의 출처 뜻, 문장 뜻이 반대인지)에 판정 영역(`area`)·소축 ID·입력으로 읽는 판정(`inputsFrom`)·근거 보기 문장을 더한 것이다(6절 `JudgmentAuditRow`).
> - 범위 안 행: 성격 설명 특징 문장을 내는 판정 전부(소축 판정과 유형 판정, 단 E2·E3 는 뺀다. E2·E3 는 e2-e3-54-23 이 다시 정의한 시기 판정이고 AC-epic-20261115-006 이 바뀌지 않음을 본다), 개인 운세 재물 항목과 사업 항목의 문장을 내는 판정 전부. 결과 화면 구획으로는 성격 설명(`personality`)과 재물(`money`)·직업(`work`) 구획에 그 문장이 있다고 보고(ADR-0029 구획 키), 대조 task 가 실제 구획을 N절에 적는다.
> - 대조 task 가 칸을 채우는 규칙:
>   - 출처 규칙은 근거 보기가 가리키는 출처의 글만 쓴다. 출처 이름·장절(또는 주소)과 옮겨 적은 규칙 문장을 남긴다. 운영자 체감, 반응 비율, 다른 서비스 결과로 규칙을 정하지 않는다(PRD N절 「틀림의 기준」).
>   - 바꾸기 전 코드 규칙은 파일·줄과 식을 적는다.
>   - 출처에 그 판정의 규칙이 적혀 있지 않거나 근거 보기가 출처를 가리키지 않으면 `unverifiable` 이고 코드 규칙을 바꾸지 않는다.
>   - 출처 규칙과 코드 규칙이 같은 출생 입력에 다른 판정 값을 낼 수 있으면 `mismatch`, 아니면 `match` 다.
>   - 판정 값마다 그 값에 매인 한국어·영어 문장을 모두 적고 문장마다 그 값의 출처 뜻과 반대인지(`opposite`)를 적는다. 반대인 문장은 같은 판정 값의 맞는 문장(`after`)을 적는다. 반대가 아닌 문장은 `after` 가 `before` 와 같다.
>   - 운영자가 허브를 거쳐 짚은 구체 문장이 들어오면 그 문장을 낸 판정 행을 먼저 채운다(PRD N절).
> - 고친 판정 목록(`FIXED_SYSTEMS`)은 `mismatch` 행의 `system` 이다. 「그 값을 입력으로 쓰는 판정」(`dependentSystems`)은 `inputsFrom` 에 고친 판정이 든 행이다(유형 등). 둘은 함수로 끌어내고 손으로 따로 적지 않는다.
> - 운영 D1 반응 집계(ADR-0018 `reaction-tally`)를 읽을 수 있으면 대조 task 가 항목 키별 맞다·아니다 건수를 N절이 아니라 대조표 옆 기록(배포 체크리스트)에 적는다. 첫 증분 대상을 바꾸는 근거로는 쓰지 않는다(PRD N절).
> - 대조표의 사람 검토: 표를 커밋하는 PR 이 S4b task 검토를 받는다. 표가 고친 문장 목록(한국어·영어)의 정본이다(UX-epic-20261115-01 3절은 그 정본을 「엔지니어 트랙 ADR 의 대조표」 로 적었다. 이 세션이 Source 를 읽지 못해 표를 Source 상수로 두었다. N절).

원본: ADR-0033 2.7 (같은 git_blob)

> - 결정성과 32 유형: ADR-0026 의 `countTypeChanges(syntheticSample604(), BOUNDARY_REFERENCE_TIMES)` 와 `typeKeyCoverage`·`typeCoveragePasses` 를 바꾼 판에서 그대로 돌린다(AC-epic-20261115-005). 판정 규칙을 고쳐 성별을 넣은 집단이나 합친 표본에서 나오지 않는 유형이 생기면 S4 를 멈추고 CR 로 돌린다(PRD N절).
> - 구조: 바꾸기 전 커밋에서 뽑은 `SUB_AXIS_IDS`·`TYPE_KEYS` 목록과 바꾼 판을 견준다. 반응 항목 키는 모두 `ITEM_KEY_PATTERN` 에 맞는다.
> - 고치지 않은 판정: `regressionSnapshot(input, locale, referenceTime)` 이 기둥·소축 값·유형 키·올해 운세 글·이번 주 운세 줄·구획마다 고른 문장(출처 자리와 글)·E2·E3 판정을 한 객체로 내고, `compatSnapshot(a, b, …)` 이 궁합 6축 값과 문장을 낸다. 대조 task 다음의 시험 작성 task 가 epic root 가 갈라진 main 커밋에서 `dump-judgment-regression` 으로 픽스처마다 이 둘을 뽑아 커밋한다(ADR-0019 골든 순서와 같다). 픽스처는 성별 있음·없음과 출생 시각 있음·없음을 섞고 궁합은 그 가운데 둘씩 짝짓는다.
> - 시험은 바꾼 판의 값과 견주되 기둥이 같은 픽스처에서 `FIXED_SYSTEMS` 와 `dependentSystems` 의 문장·값, 그리고 그 두 목록에서 나온 유형 키·유형 이름만 빼고 다른 것이 0개여야 한다(`diffOutsideFixed`). 기둥이 다른 픽스처는 이 비교에서 뺀다.
> - 궁합 6축·올해·이번 주 운세·재물·사업 밖 분야 항목·E2·E3 가 고친 판정의 값을 입력으로 읽으면 REQ-epic-20261115-006 은 그것을 빼라고 하지만 AC-epic-20261115-006 은 그 판정을 견주라고 적었다. 대조 task 가 `inputsFrom` 에서 그런 판정을 찾으면 S4 를 멈추고 CR 로 돌린다(N절 상류 확인 요청).

S4a 주: 「시험 작성 task 가 뽑아 커밋한다」 는 회귀 기준의 6절 경로(`apps/web/test-support/__fixtures__/`)가 엔지니어 소유라 TASK-0a 가 뽑는다. TASK-0a 는 판정 코드를 바꾸지 않으므로 그 판이 epic root 가 갈라진 main 커밋 `bf5ee444` 의 판정과 같다.

원본: ADR-0033 2.8 고친 판정 축 (같은 git_blob)

> - 고친 판정의 축 값 목록은 `FIXED_TRAIT_AXES` 다: `mismatch` 인 성격 행의 축 값(소축이면 소축 ID, 유형 판정이면 `type`)에, 고친 소축을 `inputsFrom` 에 둔 유형 행이 있으면 `type` 을 더한 집합이다. 유형 특징 문장은 유형 판정이 고친 소축 값으로 다시 내는 문장이라 그 반응도 고친 판정의 결과를 잰다(PRD N절 「`axis`=`type` 이면 고친 판정 축 값 목록에 `type` 이 들어간다」). E2·E3 는 들지 않는다. 목록 밖 축(E2 포함)이 MET-epic-20261115-01 의 견줌 값이다.
> - 목록의 값은 대조 task 뒤에 정해진다. 지표 이벤트 명세와 판정 기준은 이 상수를 가리키고(analytics-spec 1절, criteria.json), 배포 체크리스트가 배포한 커밋의 값을 그대로 옮겨 적는다(2.10). 판정 기간 중에 목록을 바꾸지 않는다.
> - AC-epic-20261115-007 시험은 AC-epic-20261115-004 픽스처 가운데 반응 항목에 `FIXED_TRAIT_AXES` 축의 항목이 든 결과를 골라 맞다를 누른다. 그런 픽스처가 하나도 없으면(반응 항목을 내는 성격 판정이 하나도 고쳐지지 않았으면) PRD N절대로 그 사실을 이 ADR N절에 적고 허브에 알린다. 그때 AC-epic-20261115-007 은 설 수 없어 N절 상류 확인 요청을 연다.

## 2. ADR-0033 6절 공개 API 시그니처 (전문)

원본: ADR-0033 6절 (같은 git_blob)

> 경로 머리와 디렉터리 가정은 ADR-0016 6절과 같다. `BirthInput`·`SubAxisId`·`TypeKey`·`SUB_AXIS_IDS`·`TYPE_KEYS`·`computeAxes`·`E2Judgement`·`E3Judgement`·`NarrateLocale`·`syntheticSample604`·`countTypeChanges`·`BOUNDARY_REFERENCE_TIMES`·`typeKeyCoverage` 는 ADR-0026 6절, `SentenceSource`·`ReadingSentence`·`buildResultReading`·`FoldedSectionModel`·`assembleResultBody`·`ITEM_KEY_PATTERN`·`itemKeyOf`·`pickReactionItems` 는 ADR-0016 6절, `TraitAxis`·`TRAIT_AXES`·`traitAxisOfSource`·`seedLegacyResults` 는 ADR-0027 6절, `resultPageElement` 는 ADR-0012, `installGtagProbe`·`trackEvent` 는 ADR-0024, `WeekKey` 는 ADR-0005, `AppLocale` 은 ADR-0014 다. 엔진 파일 이름(`pillars.ts`)과 기둥 함수 이름은 가정이고 대조 task 가 지금 이름으로 바꾸되 꼴(인자·반환)은 지킨다. UX Key 는 `data-ux-key` 에 `ux.epic_20261115.01.<element>` 를 단다.

```text
packages/engines/src/solar-term-table.generated.ts   // fetch-kasi-solar-terms 가 만든다. 손으로 고치지 않는다
  export type JieTermId = 'ipchun' | 'gyeongchip' | 'cheongmyeong' | 'ipha' | 'mangjong' | 'soseo' | 'ipchu' | 'baengno' | 'hallo' | 'ipdong' | 'daeseol' | 'sohan'
    // 12 절(節). ipchun 이 연 경계, 각 절이 그달 월 경계
  export interface SolarTermEntry { year: number; term: JieTermId; kst: string }   // kst 'YYYY-MM-DDTHH:mm', KASI 응답의 한국 표준시 시각 그대로
  export interface SolarTermTable { source: 'kasi-special-day-24divisions'; fetchedAt: string; fromYear: number; toYear: number; missingYears: readonly number[]; entries: readonly SolarTermEntry[] }
  export const SOLAR_TERM_TABLE: SolarTermTable

packages/engines/src/solarTerms.ts   // 기존. 바뀌는 것만
  export type SolarTermBasis = 'kasi' | 'computed'
  export function jieEntry(year: number, term: JieTermId): { at: Date; basis: SolarTermBasis }
    // 표에 있으면 그 시각(basis 'kasi'), 표 범위 밖 해·missingYears 면 지금 계산(basis 'computed'). 시계를 읽지 않는다
  export function solarTermDriftMinutes(year: number, term: JieTermId): number | null
    // 지금 계산 시각 − 표 시각(분). 표에 없으면 null. 대조 task 가 N절에 범위별 최대 차이를 적을 때 쓴다

packages/engines/src/pillars.ts   // 이름·자리는 대조 task 가 지금 기둥 계산에 맞춘다
  export type ZiHourRule = 'day_changes_at_23' | 'day_changes_at_00'
  export const ZI_HOUR_RULE: ZiHourRule   // 지금 동작의 이름. 이 증분은 동작을 바꾸지 않는다
  export interface SajuPillars { year: string; month: string; day: string; hour: string | null }   // 간지 표기는 지금 엔진 그대로. 출생 시각이 없으면 hour null
  export interface PillarBasis { year: SolarTermBasis; month: SolarTermBasis }
  export function computePillars(input: BirthInput): SajuPillars
    // 연주는 jieEntry(y, 'ipchun'), 월주는 그달 절의 jieEntry 시각부터 바뀐다(같은 분이면 바뀐 뒤). 일주·시주는 ZI_HOUR_RULE
    // computeAxes 와 개인 운세 판정(올해·이번 주·분야별 항목)이 이 함수 하나를 부른다
  export function pillarBasisOf(input: BirthInput): PillarBasis

packages/narrate/src/audit/judgment-audit.ts   // 대조표 정본. 대조 task 가 채운다
  export type AuditArea = 'personality' | 'wealth' | 'business'   // 재물과 사업을 함께 말하는 판정은 'wealth'
  export type AuditVerdict = 'match' | 'mismatch' | 'unverifiable'
  export interface AuditSentence { locale: NarrateLocale; slot: number; before: string; opposite: boolean; after: string }   // opposite 가 false 면 after === before
  export interface AuditValue { value: string; sourceMeaning: string; sentences: readonly AuditSentence[] }   // value 는 SentenceSource.verdict 와 같다
  export interface AuditEvidence { locale: NarrateLocale; before: string; after: string }   // 근거 보기 문장. 고친 규칙과 같게 말하면 after === before
  export interface JudgmentAuditRow {
    system: string                 // SentenceSource.system. 표 안에서 하나뿐. 기둥 행은 'pillars'
    area: AuditArea | 'pillars'
    subAxis: SubAxisId | null      // 소축 판정이면 그 ID, 유형·분야·기둥이면 null
    name: string                   // 사람이 읽는 판정 이름
    sourceRef: string              // 근거 보기가 가리키는 출처(책·장절이나 주소). 없으면 ''
    sourceRule: string             // 출처에 적힌 규칙(옮겨 적은 문장과 쪽)
    codeRuleBefore: string         // 바꾸기 전 코드 규칙(파일:줄과 식)
    verdict: AuditVerdict
    inputsFrom: readonly string[]  // 이 판정이 값을 읽는 다른 판정의 system
    values: readonly AuditValue[]
    evidence: readonly AuditEvidence[]
  }
  export const JUDGMENT_AUDIT: readonly JudgmentAuditRow[]
  export function fixedSystems(audit?: readonly JudgmentAuditRow[]): readonly string[]       // verdict 'mismatch' 인 system
  export function dependentSystems(audit?: readonly JudgmentAuditRow[]): readonly string[]   // inputsFrom 에 고친 system 이 든 행의 system(고친 판정 자신은 빼고)
  export function oppositeSentences(audit?: readonly JudgmentAuditRow[]): readonly { system: string; value: string; sentence: AuditSentence }[]

apps/web/server/result-view/fixed-judgments.ts
  export const FIXED_SYSTEMS: readonly string[]          // fixedSystems(JUDGMENT_AUDIT)
  export const DEPENDENT_SYSTEMS: readonly string[]      // dependentSystems(JUDGMENT_AUDIT)
  export const FIXED_TRAIT_AXES: readonly TraitAxis[]
    // area 'personality' 이고 verdict 'mismatch' 인 행의 축(subAxis 가 있으면 그 ID, 없으면 'type')
    //   ∪ (area 'personality'·subAxis null 인 행의 inputsFrom 에 고친 소축이 있으면 'type'). TRAIT_AXES 순서. 'E2'·'E3' 는 들지 않는다
  export type FieldItemId = 'wealth' | 'business'
  export function fieldItemOf(source: SentenceSource): FieldItemId | null   // 대조표 area 가 wealth·business 인 행의 system 이면 그 값, 아니면 null

apps/web/server/result-view/assemble.ts   // ADR-0016·0027. 바뀌는 것만
  export type FixedJudgmentGroup = 'personality_traits' | 'wealth_text' | 'business_text'
  export interface SentenceGroupRun { group: FixedJudgmentGroup; start: number; end: number }   // sentences[start, end) 연속 구간
  // FoldedSectionModel 의 kind 'sentences' 갈래에 groupRuns?: readonly SentenceGroupRun[] 를 더한다(선택 칸, 2.9)
  //   성격 설명 구획: 본문에 남은 features 의 연속 구간 하나(personality_traits). 남은 features 가 0 이면 칸을 넣지 않는다
  //   그 밖 문장 구획: fieldItemOf 가 wealth·business 인 문장의 연속 구간마다 하나. 없으면 칸을 넣지 않는다
  export function sentenceGroupRuns(sentences: readonly ReadingSentence[], options: { personalityFeatureCount: number }): readonly SentenceGroupRun[]
    // 순수 함수. assembleResultBody 가 구획마다 부른다. personalityFeatureCount 는 성격 설명 구획 앞쪽 특징 문장 수(그 밖 구획은 0)

apps/web/components/result-layout/ux-key.ts   // ADR-0016. 바뀌는 것만
  export function fixedJudgmentUxKey(element: FixedJudgmentGroup): string   // 'ux.epic_20261115.01.<element>'

apps/web/components/result-layout/SectionSentences.tsx   // 서버 컴포넌트. 이름은 대조 task 가 지금 구획 본문 컴포넌트에 맞춘다
  export interface SectionSentencesProps { sentences: readonly string[]; groupRuns?: readonly SentenceGroupRun[] }
  export function SectionSentences(props: SectionSentencesProps): JSX.Element
    // groupRuns 구간을 <div data-ux-key={fixedJudgmentUxKey(group)} className="contents"> 로 감싼다. 안의 p(section_sentence)·순서·글은 그대로
    // groupRuns 가 없으면 바꾸기 전 마크업 그대로

apps/web/scripts/fetch-kasi-solar-terms.ts   // 사람이 한 번 돌린다. CI·시험은 부르지 않는다
  CLI 인자: --from <해> --to <해> --out <packages/engines/src/solar-term-table.generated.ts>
    // 환경 변수 KASI_SERVICE_KEY. 해마다 24절기 응답에서 12 절의 절입 시각(분)을 고른다. 응답에 시각이 없는 해는 missingYears
    // 종료 코드 0 성공, 1 키 없음·응답 오류, 2 범위 안 모든 해가 missing. 키 값을 출력하지 않는다

apps/web/scripts/dump-judgment-regression.ts   // 시험 작성 task 가 epic root 가 갈라진 main 커밋에서 돌린다
  CLI 인자: --out <apps/web/test-support/__fixtures__/judgment-regression-base.json>
    // { baseCommit, referenceTime, snapshots: { [inputId]: { [locale]: RegressionSnapshot } }, compat: { [pairId]: { [locale]: CompatSnapshot } } }

apps/web/test-support/pillar-golden.ts   // 시험 도움 모듈. 운영 코드가 import 하지 않는다
  export const PILLAR_GOLDEN_PATH: string   // 'apps/web/test-support/__fixtures__/pillar-golden.json'. 대조 task 가 손으로 계산해 쓴다
  export type PillarGoldenKind = 'jie_minus_1m' | 'jie_plus_1m' | 'new_year_minus' | 'new_year_plus' | 'zi_hour'
  export interface PillarGoldenCase {
    id: string; kind: PillarGoldenKind; input: BirthInput
    term: JieTermId | null; entryKst: string | null   // jie_* 일 때 그 절과 표 시각
    expected: SajuPillars
    handComputation: string   // 코드를 돌리지 않고 표 시각·60갑자 순환·ZI_HOUR_RULE 로 낸 셈 과정
  }
  export function readPillarGolden(): Promise<readonly PillarGoldenCase[]>
  export function pillarsSeenByJudgments(input: BirthInput): Promise<{ personality: SajuPillars; fortune: SajuPillars }>
    // computeAxes 경로와 개인 운세 판정 경로에 감시 대역을 끼워 실제로 받은 기둥. AC-epic-20261115-001

apps/web/test-support/judgment-golden.ts
  export const JUDGMENT_GOLDEN_PATH: string   // 'apps/web/test-support/__fixtures__/judgment-golden.json'. 대조 task 가 출처 규칙으로 손으로 계산해 쓴다
  export interface JudgmentGoldenCase {
    id: string; system: string; input: BirthInput
    expectedValue: string                  // 출처 규칙이 그 입력에 주는 판정 값(SentenceSource.verdict)
    boundary: 'none' | 'below' | 'above'   // 규칙 경계 앞뒤 픽스처인가
    handComputation: string
  }
  export function readJudgmentGolden(): Promise<readonly JudgmentGoldenCase[]>
  export function judgmentValueOf(system: string, input: BirthInput, locale: AppLocale, referenceTime: Date): Promise<string | null>
    // buildResultReading 결과에서 그 system 을 출처로 한 문장의 verdict. 그 system 문장이 없으면 null
  export function sentencesForValue(system: string, value: string, locale: NarrateLocale): readonly string[]   // 문장 데이터가 그 판정 값에 매긴 글 전부(slot 순)
  export function unverifiableBaseline(system: string, input: BirthInput): Promise<string | null>
    // judgment-regression-base.json 의 바꾸기 전 값. unverifiable 행이 바꾸기 전과 같은지 볼 때 쓴다(AC-epic-20261115-002)

apps/web/test-support/opposite-sentence-scan.ts
  export interface OppositeHit { file: string; line: number; system: string; value: string; locale: NarrateLocale; text: string }
  export function findOppositeSentences(rootDir: string): Promise<readonly OppositeHit[]>
    // oppositeSentences(JUDGMENT_AUDIT) 의 before 글을 packages/narrate·apps/web 의 문구 파일(.ts·.tsx·.json, 시험·audit·__fixtures__ 밖)에서 찾는다

apps/web/test-support/judgment-regression.ts
  export const REGRESSION_BASE_PATH: string   // dump-judgment-regression 출력
  export const REGRESSION_FIXTURE_INPUTS: readonly { id: string; input: BirthInput }[]   // 성별·출생 시각 있음·없음을 섞는다
  export const REGRESSION_PAIRS: readonly { id: string; a: string; b: string }[]          // 궁합 짝(REGRESSION_FIXTURE_INPUTS 의 id)
  export interface RegressionSnapshot {
    pillars: SajuPillars; subAxes: Readonly<Record<SubAxisId, number>>; typeKey: TypeKey; typeName: string
    yearFortune: string; weekly: { week: WeekKey; line: string }
    sections: Readonly<Record<string, readonly { system: string; verdict: string; slot: number; text: string }[]>>   // 구획 id 마다 고른 문장. 성격 설명 포함
    timing: { e2: E2Judgement; e3: E3Judgement }
  }
  export function regressionSnapshot(input: BirthInput, locale: AppLocale, referenceTime: Date): Promise<RegressionSnapshot>
  export interface CompatSnapshot { axes: readonly { id: string; value: string; text: string }[] }   // 궁합 6축
  export function compatSnapshot(a: BirthInput, b: BirthInput, locale: AppLocale, referenceTime: Date): Promise<CompatSnapshot>
  export function diffOutsideFixed(before: RegressionSnapshot, after: RegressionSnapshot, excluded: readonly string[]): readonly string[]
    // excluded(FIXED_SYSTEMS ∪ DEPENDENT_SYSTEMS)의 문장과 그 목록에서 나온 typeKey·typeName·subAxes 칸을 빼고 다른 자리의 경로 목록. 기둥이 다르면 ['pillars']

apps/web/test-support/legacy-results.ts   // ADR-0027. 바뀌는 것만
  export function seedLegacyResults(db: D1Database, path?: string): Promise<readonly { resultId: string; input: BirthInput }[]>   // path 기본 LEGACY_RESULT_FIXTURES_PATH
  export const LEGACY_JUDGMENT_RESULTS_PATH: string   // 바꾸기 전 커밋에서 만든 AC-epic-20261115-004 픽스처 결과 행 덤프

apps/web/test-support/fixed-judgment-screen.ts
  export interface FixedJudgmentScreenObservation {
    personalityTraits: readonly string[]   // [data-ux-key="ux.epic_20261115.01.personality_traits"] 안 section_sentence 글(묶음 전부, 문서 순서)
    wealthTexts: readonly string[]; businessTexts: readonly string[]
    reactionItems: readonly { itemKey: string; text: string; axis: TraitAxis }[]   // ux.result_expectation_gap.03.reaction_text 글과 그 항목 키·축. 다른 브라우저면 []
  }
  export function observeFixedJudgmentScreen(input: { resultId: string; locale: AppLocale; creator: boolean }): Promise<FixedJudgmentScreenObservation>
    // resultPageElement 를 렌더해 접힌 구획 본문(처음 HTML 에 담긴 hidden 본문)까지 읽는다. AC-epic-20261115-004·007

시험(비인수, 필수 게이트 CIC-0001 에서 돈다)
  it: 'judgment audit rows are well formed'   // system 중복 없음, mismatch 행은 sourceRef·sourceRule 이 비지 않음, opposite 문장은 after !== before, FIXED_TRAIT_AXES ⊆ TRAIT_AXES 이고 E2·E3 없음
  it: 'sentence data equals audit after'       // 대조표 values 의 after 가 sentencesForValue 와 같다
  it: 'solar term table is well formed'        // 해마다 12 절, 시각 오름차순, fromYear..toYear 밖 항목 없음
  it: 'zi hour rule matches engine behavior'   // 23:30 출생의 일주가 ZI_HOUR_RULE 의 정의대로다
```

S4a 주(이 계획의 배정):

- TASK-0a 가 실제로 채우는 것: 대조표와 끌어내는 함수, `fixed-judgments.ts` 전부, `ZI_HOUR_RULE`, `fixedJudgmentUxKey`, 두 스크립트, `judgment-golden.ts`·`opposite-sentence-scan.ts`·`judgment-regression.ts`·`fixed-judgment-screen.ts`·`legacy-results.ts`(경로 상수와 선택 인자), `readPillarGolden`, `judgment-golden.json`, `judgment-regression-base.json`. 스텁은 절기 표(빈 `entries`)·`jieEntry`·`solarTermDriftMinutes`·`computePillars`·`pillarBasisOf`·`pillarsSeenByJudgments`·`sentenceGroupRuns`·`pillar-golden.json`(`[]`).
- `LEGACY_JUDGMENT_RESULTS_PATH` 는 `'test/acceptance/epic-20261115/__golden__/legacy-judgment-results.json'` 이다(선례 `LEGACY_RESULT_FIXTURES_PATH` 와 같은 QA 경로). 파일은 TASK-0d 가 쓴다.
- 6절 단위 시험 넷 가운데 `judgment audit rows are well formed`·`zi hour rule matches engine behavior` 는 TASK-0a, `solar term table is well formed` 는 TASK-1, `sentence data equals audit after` 는 TASK-2 가 둔다(그 값을 채우거나 바꾸는 task 가 둔다. 앞서 두면 CIC-0001 이 red 다).
- `SectionSentences` 는 이름 가정이다. 지금 구획 본문을 그리는 자리는 `apps/web/components/result-layout/FoldedSectionList.tsx` 로 보인다. TASK-0a 가 이름을 확인해 적는다.

## 3. ADR-0033 N절 가운데 대조 task 몫

원본: ADR-0033 N절 (같은 git_blob)

> - 대조 task 가 확인해 이 절에 적을 것: 출생 입력 폼의 해 범위와 출생 시각 단위, KASI 응답의 시각 칸 이름과 분 단위 여부·1950~2010 응답 범위(`missingYears`), 해마다 `solarTermDriftMinutes` 최대값, 지금 기둥 계산 자리 전부와 `computePillars` 로 모을 꼴, 지금 자시 동작과 `ZI_HOUR_RULE` 값, 근거 보기가 자시를 적는지, 성격 설명 특징 문장을 내는 `system` 목록과 판정 단위(소축·유형), 재물·사업 문장을 내는 `system` 과 구획 id, 근거 보기 출처 목록(행마다 `sourceRef`), 대조표 행 수와 `mismatch`·`match`·`unverifiable` 수, `FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS`·`FIXED_TRAIT_AXES`, 고친 문장 수(ko·en), 궁합·올해·이번 주·다른 분야 판정의 `inputsFrom` 에 고친 판정이 드는지, 구획 본문 컴포넌트 이름, 성격 설명 구획 모델을 통째로 견주는 기존 시험 파일, 유형 페이지 문구가 고친 문장을 쓰는지, 체크리스트 경로.

S4a 주: S4b 는 Product ADR 을 쓰지 못한다. 답은 `impl/TASK-0a.md` 와 PR 본문에 적는다. KASI 응답·`missingYears`·drift·기둥 계산 자리는 TASK-1 이 같은 꼴로 적는다.

> - 상류 확인 요청(모두 조건부. 대조 task 가 그 사실을 확인할 때만 묻는다):
>   - (PO, 반응 항목을 내는 성격 판정이 하나도 고쳐지지 않을 때) `FIXED_TRAIT_AXES` 가 비거나 AC-epic-20261115-004 픽스처의 반응 항목에 그 축이 하나도 없으면 MET-epic-20261115-01 은 바뀌지 않은 판정을 재고 AC-epic-20261115-007 은 설 수 없다(A-epic-20261115-01·05). PRD N절대로 허브에 알리고 묻는다. 선택지: (a) 이번 증분은 계산 수리(기둥·재물·사업)만 배포하고 REQ-epic-20261115-007·AC-epic-20261115-007 을 범위 밖으로 돌린다 / (b) MET-epic-20261115-01 을 고친 재물·사업 항목에 대한 운영자·지인 재확인 결과로 재도록 가설을 고친다. 제안: (a). 제안 표지: `[S0]`. (a) 만 보면 PRD 를 고치는 `[S2]` 지만 (b) 는 얼린 hypothesis 의 North Star 측정 방법을 바꾸므로 가장 이른 단계인 S0 다.
>   - (PO, KASI 범위) 스크립트가 1950~2010 가운데 입춘과 다른 절의 분 단위 시각이 있는 해를 10개 받지 못하면 AC-epic-20261115-001 픽스처를 만들 수 없다. 선택지: (a) KASI 가 펴낸 역서(인쇄본)의 절입 시각을 사람이 옮겨 그 해를 표에 더한다(출처를 표 `source` 와 해마다 적는다) / (b) AC-epic-20261115-001 의 해 범위를 KASI 응답이 있는 해로 고친다. 제안: (a). 제안 표지: `[S2]`. (a) 만 보면 `[S3]` 이지만 (b) 는 AC 문장을 바꾼다.
>   - (PO, 고친 판정을 읽는 다른 판정) 궁합 6축·올해·이번 주 운세·재물·사업 밖 분야 항목·E2·E3 가운데 고친 판정의 값을 입력으로 읽는 것이 있으면 REQ-epic-20261115-006(그 판정은 빼고 같게)과 AC-epic-20261115-006(그 판정을 견줌)이 맞선다. 선택지: (a) AC-epic-20261115-006 의 견주는 목록에서 그 판정을 뺀다 / (b) 그 판정이 고친 값 대신 바꾸기 전 규칙 값을 읽게 따로 둔다(판정이 같은 사람에게 두 값을 갖게 된다). 제안: (a). 제안 표지: `[S2]`. (b) 만 보면 `[S3]` 이지만 (a) 는 AC 문장을 바꾼다.
>   - (PO, 고칠 판정이 없을 때) 대조표에 `mismatch` 가 하나도 없으면(출처가 규칙을 적지 않거나 코드가 출처와 같으면) 운영자가 짚은 틀림이 계산·규칙 쪽이 아니라는 뜻이라 A-epic-20261115-01 이 틀린다(venture-brief 8절 「A-epic-20261115-01 이 틀리면 kill」). 선택지: (a) 기둥 수리만 배포하고 이 증분을 닫은 뒤 다음 증분에서 해석 문장 쪽을 본다 / (b) S0 판정을 다시 연다. 제안: (b). 제안 표지: `[S0]`.

## 4. 테스트 계획 1절 공통 규칙 (모든 TC 가 따른다)

원본: test-plan.md 1절 (git_blob `1818edaa9cbb5cf6df2c1a66df14fec23f050c39`)

> | oracle | 이 계획에서의 뜻 |
> |---|---|
> | golden | 커밋한 JSON(대조 task 가 손으로 계산한 `pillar-golden.json`·`judgment-golden.json`, 시험 작성 task 가 epic root 가 갈라진 main 커밋에서 뽑은 `judgment-regression-base.json`·`axes-keys.json`)과 지금 판의 값을 그대로 견준다. 픽셀 비교는 하지 않는다 |
> | integration | Node 환경에서 엔진 함수·시험 도움 모듈·결과 페이지 시험 진입점을 부르고 반환값과 서버 렌더 HTML(`jsdom` 으로 읽어 `[data-ux-key="..."]` 로 찾음)을 본다 |
> | widget | jsdom 에서 결과 화면·결제 화면을 `@testing-library/react` 로 렌더하고 누른 뒤 `[data-ux-key="..."]` 와 GA4 대역 호출 목록을 본다 |
>
> 공통 규칙:
>
> - Key: 이 에픽 Key 는 `ux.epic_20261115.01.personality_traits`·`wealth_text`·`business_text` 셋이다. 테스트는 레지스트리 값(`uxkey:` 를 뗀 값)을 상수로 두고, 이 Key 로 묶음을 찾는 TC(TC-epic-20261115-004)의 파일 머리에서만 `fixedJudgmentUxKey('personality_traits')` 등 셋이 같은 문자열을 내는지 먼저 단언한다. `fixedJudgmentUxKey` 는 묶음을 다는 task 가 채우는 함수라 `baseline: green` TC(005~009)의 파일에는 이 단언을 두지 않는다(그 TC 들은 이 Key 를 찾지 않는다). 기존 요소는 원래 Key 를 쓴다: 반응 항목 글 `ux.result_expectation_gap.03.reaction_text`, 맞다 `…03.reaction_yes`, 저장됨 `…03.reaction_saved`, 결제 진입 `ux.epic_20261104.03.guide_button`, 결제 화면 상품 이름 `ux.epic_20261104.04.product_name`, 결제 버튼 `ux.open_to_unlock.04.pay_button`(keys.md N절, UX-epic-20261115-02 4절).
> - 대조표와 목록: 「성격 행」 은 `JUDGMENT_AUDIT` 에서 `area === 'personality'` 인 행, 「재물·사업 행」 은 `area` 가 `wealth`·`business` 인 행, 「기둥 행」 은 `area === 'pillars'` 인 행이다(ADR-0033 6절 `JudgmentAuditRow`, 그 `system` 은 `'pillars'`). 「고친 판정」 은 `FIXED_SYSTEMS`, 「그 값을 입력으로 쓰는 판정」 은 `DEPENDENT_SYSTEMS` 다(ADR-0033 2.4·6절). 테스트는 목록을 손으로 적지 않고 이 상수에서 읽는다. 파일 머리에서 `FIXED_SYSTEMS` 가 `fixedSystems(JUDGMENT_AUDIT)` 와, `DEPENDENT_SYSTEMS` 가 `dependentSystems(JUDGMENT_AUDIT)` 와 같은지, 기둥 행이 많아야 하나이고 그 행의 `system` 이 `'pillars'` 인지 먼저 단언한다.
> - 기둥 행과 고친 판정: REQ-epic-20261115-001 이 절기 계산을 공개 표로 바꾸므로 기둥 행은 `mismatch` 일 수 있고 그러면 `FIXED_SYSTEMS` 에 `'pillars'` 가 든다. 정상이다. 기둥 행은 문장 출처가 아니라 판정 골든·문장·결과 화면 묶음으로 볼 것이 없고 기둥 변화는 TC-epic-20261115-001 이 본다. 그래서 판정 골든과 결과 화면을 보는 자리(아래 픽스처 L, TC-epic-20261115-004·007)의 「고친 판정 행」 은 `FIXED_JUDGMENT_SYSTEMS = FIXED_SYSTEMS.filter(s => s !== 'pillars')` 다. 고치지 않은 판정의 회귀(TC-epic-20261115-006)는 기둥 행을 뺀 대조표로 제외 범위를 다시 셈한다(그 TC 의 (마)).
> - 지원 언어 판: `ko`·`en`. `en` 결과 화면이 필요한 TC 는 `enabledLocales()`(ADR-0021)가 `['ko', 'en']` 을 내게 모듈 대체하고 끝에서 되돌린다(e2-e3-54-23 테스트 계획 1절과 같다).
> - 기준 시각: `R0 = new Date('2026-11-15T00:00:00+09:00')`. 기준 시각을 받는 함수에는 늘 인자로 넘긴다. 테스트는 `TZ` 를 정하지 않는다.
> - 결과 화면 문맥: 결과 페이지는 ADR-0012 시험 진입점 `resultPageElement({ locale, country: 'KR', salesOpen: true, store: createMemoryPurchaseStore([]), id })` 로 렌더한다. 「결과를 만든 브라우저」 는 ADR-0016 `request-cookie` 모듈 대체로 `readRequestCookieHeader()` 가 `creatorCookieHeader([id])` 를 내게 한 문맥, 「다른 브라우저」 는 null 을 내게 한 문맥이다. 저장소는 기존 대역 `sqliteD1()` 이다. `server-only` 는 `vi.mock('server-only', () => ({}))` 로 비운다.
> - 바꾸기 전 결과 픽스처 L: `seedLegacyResults(db, LEGACY_JUDGMENT_RESULTS_PATH)`(ADR-0033 6절)가 넣은 결과들이다. 시험 작성 task 가 epic root 가 갈라진 main 커밋에서 `judgment-golden.json` 의 고친 판정 행(`FIXED_JUDGMENT_SYSTEMS`) 케이스 가운데 그 커밋 판정 값이 `expectedValue` 와 다른 것을 고친 판정마다 하나 이상(재물·사업 행이 고쳐졌으면 그 행 것도 하나 이상) 골라 결과를 만들고 행을 덤프한다. 덤프 행마다 `goldenCaseId`·`system`·`beforeValue`(그 커밋 판정 값)를 함께 적는다.
> - GA4 대역: 이벤트를 보는 widget TC 는 `resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent: 'granted', measurementId: 'G-TEST1234', callbackDelayMs: 0 })` 를 놓고 끝에서 `restore()` 한다. 대역이 늘 0건을 내 거짓 통과하지 않게 파일 머리에서 `trackEvent('result_section_view', { section: 'timing' })` 를 한 번 불러 1건인지 먼저 단언하고 대역을 다시 놓는다. `calls` 가운데 `command === 'event'` 를 이벤트로 센다. GA4 기본 칸(`page_location`·`page_referrer`·`page_title`·`event_callback`·`event_timeout`·`transport_type`)을 뺀 키가 「사용자 정의 매개변수」 다(ADR-0024).
> - 반응 요청: 반응을 누르는 TC 는 전역 `fetch` 를 `POST /api/result-reactions` 를 ADR-0017 `handleReactionRequest` 로 넘기는 대역으로 바꾼다(저장소 `sqliteD1()`, 결과를 만든 브라우저 쿠키).
> - 실패 메시지: 목록이 비어 TC 를 세울 수 없을 때(예: 고친 판정 0개, 고친 축 반응 항목 0개)는 건너뛰지 않고 실패하며 메시지에 그 사실을 싣는다. 그 실패는 ADR-0033 N절 상류 확인 요청의 신호다.

S4a 주: 「시험 작성 task」 는 이 계획에서 TASK-0d(QA)다. `judgment-regression-base.json` 만 경로 소유 때문에 TASK-0a 가 뽑는다.

## 5. S4a 가 본 Source 값 (epic root `bf5ee444`)

- 절기: `packages/engines/src/solarTerms.ts` 는 태양 황경으로 절입 순간을 셈한 뒤 `termJdn` 이 그날의 율리우스일만 돌려준다. `solarTermIndexAt`·`sajuYearAt` 은 날짜(시각 없음)로 견준다. 절입일에 태어나면 시각과 상관없이 절입 뒤로 본다.
- 기둥: `packages/engines/src/saju/index.ts` 의 `computeSajuBirth` 가 `standardCivil(input)`·`standardOffset(input)`(서머타임을 걷은 표준시)로 `yearPillar`·`monthPillar`·`dayPillar`·`hourPillar`(`saju/ganzhi.ts`)를 부른다. `dayPillar` 는 날짜만 받는다(23시대 출생의 일주를 넘기지 않는 꼴로 보인다. TASK-0a 가 확인한다).
- 결과 화면: `apps/web/server/result-view/assemble.ts` 의 `FoldedSectionModel` 은 문장 글(`sentences: readonly string[]`)만 담고 출처를 잃는다. `PERSONALITY_SECTION_ID` 는 `"personality_features"` 다. 반응 항목은 `pickReactionItems(reading.personality.features)` 다.
- 시험 도움 모듈 `apps/web/test-support/legacy-results.ts` 의 `seedLegacyResults(db)` 는 `LEGACY_RESULT_FIXTURES_PATH`(QA 경로)를 읽는다.
- 스크립트는 `node apps/web/scripts/<이름>.ts` 꼴로 돈다(선례 `apps/web/scripts/ops/dump-selection.ts`).
