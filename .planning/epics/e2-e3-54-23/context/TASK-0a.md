# context TASK-0a — 공개 API 시그니처 원문과 Source 대응 목록

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0a 가 따르는 설계 원문의 사본이다. 원문과 다르면 원문이 이긴다. 다른 task 의 context 도 시그니처는 이 파일 2·3절을 본다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0026-birth-only-timing-axes.md | 7535d63be3fabdf057949a6b81c45fd45c1cfed7 | 2절(6절 원문), 4절 일부(N절) |
| decisions/adr/0027-timing-item-entry-and-events.md | be85e9dd68ffbe19f589a28653721db88b7913a7 | 3절(6절 원문), 4절 일부(N절) |
| decisions/adr/0028-deployment.md | 77dbe6f64809b452bab4b21d28f74d0b4b7d16c8 | 4절 일부(N절 가정) |
| epics/e2-e3-54-23/test-plan.md | 66ebdf2e754dd7841a4f5cb7e627923a9154e9fc | 4절 일부(N절 2) |

2026-11-06 S4a 재계획에서 새 판으로 고쳤다. TASK-0a 는 옛 판으로 이미 머지됐다(done). 이 파일은 구현 task 2~7 이 시그니처 정본으로 읽으므로 새 판 6절의 바뀐 주석 셋(`computeTimingIndicators` 의 `saju` 계약, `AxesResult.e2`·`e3` 필수, `ReactionListProps.timingItem?` 선택 칸)과 임시 ID `9002` → `0027` 을 옮겼다. 새 판 2.9·2.7 의 필수 칸 처리는 `context/TASK-5.md` 5절과 TASK-1·5·6 의 2절 「필수 칸」 이 맡는다. 5절(S4a 가 본 Source 값)은 옛 기록 그대로다.

## 2. ADR-0026 6절 공개 API 시그니처 (원문)

`packages/axes`·`packages/narrate` 의 진입 파일 이름과 기존 타입 이름(`BirthInput`, `SubAxisId`, `TypeKey`, 유형 계산 진입 함수)은 가정이다. TASK-0a 가 실제 이름으로 바꾸고 꼴(인자·반환)은 유지한다. `AppLocale` 은 ADR-0014 이다.

```text
packages/axes/src/time/kst.ts
  export const KST_OFFSET_MS = 32_400_000
  export function kstYear(at: Date): number   // new Date(at.getTime() + KST_OFFSET_MS).getUTCFullYear(). TZ 를 읽지 않는다. AC-e2-e3-54-23-010

packages/axes/src/timing/indicators.ts   // 시각을 읽지 않는 순수 함수
  export type LuckStartBand = 'early' | 'mid' | 'late'
  export type LuckDirection = 'forward' | 'backward'
  export const LUCK_START_BAND_AGE: Readonly<Record<LuckStartBand, number>>   // { early: 2, mid: 5, late: 8 }
  export const LUCK_PILLAR_COUNT = 8
  export function luckStartBandOf(luckStartAge: number): LuckStartBand   // 0~3 early, 4~6 mid, 7 이상 late
  export interface SajuTimingIndicators {
    luckStartAge: number          // 지금 엔진의 대운수 그대로
    luckStartBand: LuckStartBand
    luckDirection: LuckDirection
    pillarScores: readonly number[]   // 길이 LUCK_PILLAR_COUNT. 기존 대운 점수 함수
    goodLuckIndex: number         // 0~7. 최댓값 순번, 같으면 앞
    goodLuckCount: number         // 점수 > 0 인 대운 수
  }
  export type LifeCycles = readonly [number, number, number]   // reduce(생월), reduce(생일), reduce(생년). 각 1~9
  export interface TimingIndicators { saju: SajuTimingIndicators | null; lifeCycles: LifeCycles; peakCycle: 0 | 1 | 2 }   // saju 는 성별이 없으면 null
  export function lifeCyclesOf(birthDate: string): LifeCycles   // 'YYYY-MM-DD'
  export function computeTimingIndicators(input: BirthInput): TimingIndicators   // 기준 시각 인자 없음. 성별이 있으면 saju 는 null 이 아니다(Q-e2-e3-54-23-01). TASK-0a 스텁은 늘 saju: null

packages/axes/src/timing/judge.ts
  export type TimingBand = 'early' | 'mid' | 'late'
  export interface TimingBasis { luckStartBand?: LuckStartBand; luckDirection?: LuckDirection; goodLuckIndex?: number; goodLuckCount?: number; lifeCycles: LifeCycles }
    // 성별 없음이면 lifeCycles 만 있다. 세운·개인년·지금 대운 칸은 타입에 없다(AC-e2-e3-54-23-003·005)
  export interface E2Judgement { axis: 'E2'; value: number; band: TimingBand; score: number; basis: TimingBasis }   // value −2~+2(양수가 이름), score 는 시기 점수 s(0~1)
  export interface E3Judgement { axis: 'E3'; value: number; basis: TimingBasis }   // value −2~+2(양수가 갈수록 넓어지는 흐름)
  export function timingScore(indicators: TimingIndicators): number   // 2.2 의 s
  export function judgeE2(indicators: TimingIndicators): E2Judgement   // 인자는 이것 하나. AC-e2-e3-54-23-002
  export function judgeE3(indicators: TimingIndicators): E3Judgement

packages/axes/src/timing/spec.ts
  export interface TimingAxisSpec {
    inputs: { withGender: readonly ['luckStartBand', 'luckDirection', 'goodLuckIndex', 'goodLuckCount', 'lifeCycles']; withoutGender: readonly ['lifeCycles'] }
    luckStartBandAges: { early: readonly [0, 3]; mid: readonly [4, 6]; late: readonly [7, null] }
    bandCutsWithGender: readonly [number, number]   // TIMING_BAND_CUTS.withGender
    bandWithoutGender: 'peakCycle'
    scale: number   // E2_E3_SCALE
    weights: { saju: 0.75; numerology: 0.25 }
  }
  export const TIMING_BAND_CUTS: Readonly<{ withGender: readonly [number, number] }>   // 2.6 절차 2 의 값. 구현 첫 task 가 박는다
  export const E2_E3_SCALE: number   // 2.6 절차 3 의 값
  export const TIMING_AXIS_SPEC: TimingAxisSpec   // 설계 스펙 문서 표지 블록과 같아야 한다(AC-e2-e3-54-23-012)

packages/axes/src/index.ts   // 기존 진입. 바뀌는 것만
  export const SUB_AXIS_IDS: readonly SubAxisId[]   // 19개. 바꾸지 않는다(AC-e2-e3-54-23-007)
  export const TYPE_KEYS: readonly TypeKey[]   // 32개. 바꾸지 않는다
  export interface AxesResult { subAxes: Readonly<Record<SubAxisId, number>>; e2: E2Judgement; e3: E3Judgement; typeKey: TypeKey }   // e2·e3 는 새 필수 칸. 기존 통째 비교는 2.9 대로 고친다
  export function computeAxes(input: BirthInput): AxesResult   // 기준 시각 인자 없음. E2·E3 는 judgeE2·judgeE3 의 value

packages/narrate/src/timing.ts
  export type NarrateLocale = 'ko' | 'en'   // 지원 로캘이 늘면 넓힌다
  export const TIMING_SENTENCES: Readonly<Record<NarrateLocale, Readonly<Record<TimingBand, string>>>>   // UX-e2-e3-54-23-01 3절 값 그대로
  export function timingSentence(band: TimingBand, locale: NarrateLocale): string
  export const CURRENT_PHASE_WORDS: Readonly<Record<NarrateLocale, readonly string[]>>   // ko 현재·지금·올해·요즘·국면 / en now·current·this year·these days·phase
  export function findCurrentPhaseWords(text: string, locale: NarrateLocale): string[]   // en 은 대소문자 무시 낱말 경계. 걸린 낱말 목록
  export const E2_E3_TRAIT_SENTENCES: Readonly<Record<NarrateLocale, { e2: Readonly<Record<TimingBand, readonly string[]>>; e3: { positive: readonly string[]; negative: readonly string[] } }>>
  export const TIMING_TYPE_NAME_KEYS: readonly TypeKey[]   // 이름에 E2·E3 뜻을 담은 유형 키

packages/narrate/src/typeNames.ts   // 기존. 바뀌는 것만
  export function typeName(typeKey: TypeKey, locale: NarrateLocale): string   // 기준 시각 인자 없음

packages/narrate/src/year.ts   // 그해 값이 필요한 문장만. 이름은 TASK-0a 가 기존 함수에 맞춘다
  export function yearFortuneText(input: BirthInput, locale: NarrateLocale, referenceTime: Date): string   // 필수 인자. 연도는 kstYear(referenceTime)

apps/web/server/fortune-calendar/kst-period.ts   // ADR-0005. 바뀌는 것만
  export { kstYear } from '<packages/axes>/time/kst'   // 구현 하나

apps/web/server/results/timing-reading.ts   // 결과 읽기 어댑터 쪽(ADR-0016 result-reading.ts 가 부른다)
  export interface TimingReading { band: TimingBand; text: string; axis: 'E2'; judgement: E2Judgement }
  export function timingReadingOf(input: BirthInput, locale: AppLocale): TimingReading   // 기준 시각 인자 없음

apps/web/test-support/timing-sample.ts   // 시험 도움 모듈
  export const REFERENCE_TIME_2026_09_06: Date   // 2026-09-06T00:00:00+09:00. 기존 시험이 인자로 넘긴다
  export const BOUNDARY_REFERENCE_TIMES: readonly [Date, Date, Date]   // 2026-09-06·2027-01-01·2031-01-01 각 00:00 KST (NFR-e2-e3-54-23-01)
  export function syntheticSample604(): readonly { id: string; input: BirthInput }[]   // 2.6 절차 1. 표본 파일이 있으면 그것을 읽는다
  export function withoutGender(input: BirthInput): BirthInput
  export interface TypeSnapshot { typeKey: TypeKey; typeName: string; e2: E2Judgement; e3: E3Judgement }
  export function typeSnapshot(input: BirthInput, locale: AppLocale, referenceTime: Date): Promise<TypeSnapshot>
    // 운영 결과 읽기 경로(buildResultReading)를 그 기준 시각으로 돌려 유형 칸만 꺼낸다. 유형 칸이 기준 시각에 기대지 않는다는 것을 운영 경로로 본다
  export function countTypeChanges(sample: readonly { id: string; input: BirthInput }[], times: readonly Date[]): Promise<{ changed: readonly string[] }>   // AC-e2-e3-54-23-001·027
  export function distinctTypeKeys(sample: readonly { input: BirthInput }[]): Set<TypeKey>   // AC-e2-e3-54-23-028

apps/web/test-support/clock-scan.ts
  export interface ClockRead { file: string; line: number; kind: 'fixed_reference' | 'new_date_no_arg' | 'date_now' }
  export function findClockReads(rootDir: string): Promise<ClockRead[]>   // packages/ 아래 .ts·.tsx 에서 시험 파일(*.test.*, __tests__/) 밖. AC-e2-e3-54-23-008

apps/web/test-support/timing-spec-doc.ts
  export function readTimingSpecBlock(markdownPath: string): Promise<TimingAxisSpec | null>   // 표지 사이 JSON 블록. AC-e2-e3-54-23-012
  export const TIMING_SPEC_DOC_PATH: string   // 설계 스펙 문서 경로. TASK-0a 가 정한다

apps/web/scripts/calibrate-timing.ts   // 2.6 절차를 도는 CLI
  CLI 인자: --out <json 경로>   // { bandCutsWithGender, scale, typeCounts: { withGender: {..}, withoutGender: {..} } }. 종료 코드 0 성공, 1 다섯 후보 모두 실패
```

## 3. ADR-0027 6절 공개 API 시그니처 (원문)

경로 머리와 디렉터리 가정은 ADR-0016 6절과 같다. `ResultReading`·`SentenceSource`·`ReadingSentence`·`ResultBodyModel`·`assembleResultBody`·`resultPageElement` 는 ADR-0016, `ReactionList`·`ReactionValue`·`handleReactionRequest` 는 ADR-0017, `AnalyticsEventParamMap`·`trackEvent`·`TrackOnMount`·`installGtagProbe` 는 ADR-0024, `TimingBand`·`TypeKey`·`SUB_AXIS_IDS`·`TYPE_KEYS`·`timingReadingOf` 는 ADR-0026 이다. UX Key 는 `data-ux-key` 에 `ux.e2_e3_54_23.<NN>.<element>` 를 단다.

```text
apps/web/server/result-view/result-reading-source.ts   // ADR-0016. 바뀌는 것만
  export interface TimingSentence { band: TimingBand; text: string; source: SentenceSource }   // source = { system: 'axis_e2', verdict: band, slot: 0 }
  export interface ResultReading { /* 기존 칸 */ timing: TimingSentence; typeKey: TypeKey }   // typeKey 는 result_view 매개변수와 화면 유형이 같은 값
  export function isTimingAxisSource(source: SentenceSource): boolean   // 출처 판정이 E2·E3 면 true. personality.features 에서 뺀다

apps/web/server/result-view/timing-item.ts
  export const TIMING_ITEM_SYSTEM = 'axis_e2'
  export function timingItemKey(band: TimingBand): string   // itemKeyOf({ system: 'axis_e2', verdict: band, slot: 0 })
  export function reactionItemKeysOf(reading: ResultReading): readonly string[]   // pickReactionItems 의 키들 + 시기 항목 키. ADR-0017 처리 순서 3 이 쓴다
  export type TraitAxis = SubAxisId | 'type'
  export const TRAIT_AXES: readonly TraitAxis[]   // [...SUB_AXIS_IDS, 'type']
  export function traitAxisOfSource(source: SentenceSource): TraitAxis   // 시기 항목은 'E2'

apps/web/server/result-view/assemble.ts   // ADR-0016. 바뀌는 것만
  export interface ResultBodyModel { /* 기존 칸 */ timing: { band: TimingBand; text: string; itemKey: string; axis: 'E2' }; luckDeepEntryShown: boolean }
    // reactions: 창작자면 늘 객체(items 는 0개 또는 3~4개), 아니면 null
  export function assembleResultBody(input: { /* 기존 칸 */ luckDeepEntryShown: boolean }): ResultBodyModel
  export function luckDeepEntryShownFor(locale: AppLocale, purchased: boolean): boolean   // !purchased && isPaidSaleOpen(locale)

apps/web/components/result-layout/ux-key.ts   // ADR-0016. 바뀌는 것만
  export type TimingElement01 = 'timing_block' | 'timing_text' | 'luck_deep_entry'
  export type TimingElement02 = 'timing_item' | 'timing_item_text' | 'timing_yes' | 'timing_no' | 'timing_saved' | 'timing_clear_hint' | 'timing_progress' | 'timing_error'
  export function timingUxKey(screen: '01', element: TimingElement01): string
  export function timingUxKey(screen: '02', element: TimingElement02): string   // 'ux.e2_e3_54_23.<NN>.<element>'
  export const RESULT_BODY_CHUNK_ELEMENTS: readonly [ /* 기존 넷 */ 'ux.e2_e3_54_23.01.timing_block' ]

apps/web/components/result-layout/TimingBlock.tsx   // 서버 컴포넌트. 다른 브라우저 문맥
  export interface TimingBlockProps { text: string; entry: JSX.Element | null }
  export function TimingBlock(props: TimingBlockProps): JSX.Element
    // Key(01): timing_block(section) > TrackOnFirstView(event result_section_view) > timing_text(p) , 그 다음 형제 entry(있을 때만)

apps/web/components/result-layout/LuckDeepEntry.tsx   // 서버 컴포넌트
  export interface LuckDeepEntryProps { locale: AppLocale; resultId: string; label: string }
  export function LuckDeepEntry(props: LuckDeepEntryProps): JSX.Element
    // Key(01): luck_deep_entry. 목적지는 luckDeepCheckoutTarget. 글자 링크 모양, 높이 44px, 끝 화살표 없음

apps/web/components/result-layout/luck-deep-checkout-target.ts
  export type LuckDeepCheckoutTarget = { kind: 'link'; href: string } | { kind: 'form'; action: string; fields: Readonly<Record<string, string>> }
  export function luckDeepCheckoutTarget(locale: AppLocale, resultId: string): LuckDeepCheckoutTarget   // 기존 paid_checkout_entry 와 LuckDeepEntry 가 함께 쓴다. 꼴은 TASK-0a 가 기존 진입에 맞춘다

apps/web/components/result-layout/timing-messages.ts
  export interface TimingMessages { entryLabel: string }   // ko '10년 단위 인생 흐름 상세 보기 ({price})', en 'See your life flow in 10-year steps'
  export const TIMING_MESSAGES_KO: TimingMessages
  export const TIMING_MESSAGES_EN: TimingMessages
  export function getTimingMessages(locale: AppLocale): TimingMessages   // apps/web/i18n/<locale>/ 의 resultTiming.* 를 읽는다
  export function luckDeepEntryLabel(locale: AppLocale, priceLabel: string | null): string   // {price} 를 기존 가격 표기로 채운다. 틀에 {price} 가 없으면 그대로

apps/web/components/reactions/ReactionList.tsx   // ADR-0017. 바뀌는 것만
  export interface ReactionListItem { itemKey: string; text: string; axis: TraitAxis }
  export interface ReactionListProps { /* 기존 칸 */ items: readonly ReactionListItem[]; timingItem?: ReactionListItem; afterTiming?: React.ReactNode }
    // 성격 특징 항목(Key 03) 다음 시기 항목(Key 02: timing_item > TrackOnFirstView > timing_item_text, timing_yes, timing_no, …), 그 다음 afterTiming(진입)이 reaction_list 의 마지막 자식
    // timingItem·afterTiming 이 없으면 바꾸기 전 마크업 그대로(2.7). 결과 페이지는 늘 timingItem 을 넘긴다
    // 응답 status 'saved' 를 받아 상태를 바꾼 뒤 trackEvent('trait_feedback', { axis: item.axis, value }) 한 번. cleared·실패에는 보내지 않는다

apps/web/lib/analytics/events.ts   // ADR-0024. 바뀌는 것만
  export interface AnalyticsEventParamMap {
    /* 기존 넷 그대로 */
    result_view: { type_key: TypeKey; type_changed: 'true' | 'false' }
    result_section_view: { section: 'timing' }
    trait_feedback: { axis: TraitAxis; value: 'yes' | 'no' }
  }
  export const ANALYTICS_EVENT_PARAMS: Readonly<Record<AnalyticsEventName, readonly string[]>>   // 새 셋: ['type_key', 'type_changed'], ['section'], ['axis', 'value']
  export const ANALYTICS_PARAM_VALUES: Readonly<{ /* 기존 셋 */ type_key: readonly TypeKey[]; type_changed: readonly ['true', 'false']; section: readonly ['timing']; axis: readonly TraitAxis[]; value: readonly ['yes', 'no'] }>

apps/web/lib/analytics/type-change.ts   // 브라우저 안 견주기. 순수 함수 + 저장소 주입
  export const TYPE_SEEN_STORAGE_KEY = 'cf.resultTypeSeen'
  export const TYPE_SEEN_MAX_ENTRIES = 200
  export interface TypeSeenRecord { typeKey: TypeKey; kstYear: number }
  export interface TypeSeenStore { read(): Readonly<Record<string, TypeSeenRecord>> | null; write(records: Readonly<Record<string, TypeSeenRecord>>): void }   // 읽기·쓰기 실패는 null·무시. throw 하지 않는다
  export function resultPathKey(pathname: string): string   // 로캘 앞머리를 뗀 '/result/<id>'
  export function typeChangeFlag(input: { pathKey: string; typeKey: TypeKey; now: Date; store: TypeSeenStore }): 'true' | 'false'
    // 기록이 있고 기록.kstYear < kstYear(now) 이고 기록.typeKey !== typeKey 면 'true'. 그 밖 'false'. 견준 뒤 { typeKey, kstYear(now) } 로 덮고 오래된 것부터 200 개 넘는 기록을 지운다
  export function localStorageTypeSeenStore(): TypeSeenStore   // window.localStorage. 쓸 수 없으면 read 가 null

apps/web/components/analytics/ResultViewTracker.tsx   // 'use client'
  export interface ResultViewTrackerProps { typeKey: TypeKey; store?: TypeSeenStore; now?: () => Date }   // store·now 는 시험 주입용. 기본 localStorageTypeSeenStore·() => new Date()
  export function ResultViewTracker(props: ResultViewTrackerProps): null
    // 마운트마다 한 번. 동의가 granted 가 된 뒤에만 typeChangeFlag 를 부르고 trackEvent('result_view', { type_key, type_changed }) 한 번. denied 면 저장소를 건드리지 않는다

apps/web/components/analytics/TrackOnFirstView.tsx   // 'use client'
  export interface TrackOnFirstViewProps<E extends AnalyticsEventName> { event: E; params: AnalyticsEventParamMap[E]; threshold?: number; children: React.ReactElement }   // threshold 기본 TIMING_VIEW_THRESHOLD
  export const TIMING_VIEW_THRESHOLD = 0.5
  export function TrackOnFirstView<E extends AnalyticsEventName>(props: TrackOnFirstViewProps<E>): JSX.Element
    // children 하나를 감싸 IntersectionObserver 로 처음 threshold 이상 보일 때 trackEvent 한 번. 인스턴스마다 한 번. IntersectionObserver 가 없으면 보내지 않는다

apps/web/app/[locale]/result/[id]/page.tsx   // ADR-0016. 바뀌는 것만(시그니처 밖 자리)
  // luckDeepEntryShown = luckDeepEntryShownFor(locale, purchased)
  // <ResultViewTracker typeKey={reading.typeKey} /> 를 result_body 안에 둔다

apps/web/test-support/luck-deep-entry-flow.ts   // 시험 진입점(도움 모듈). 운영 코드가 import 하지 않는다
  export interface CheckoutScreenObservation { opened: boolean; product: string | null; subjectId: string | null }
  export function followLuckDeepEntryForTest(input: { locale: AppLocale; resultId: string; entry: 'timing' | 'paid_slot' }): Promise<CheckoutScreenObservation>
    // resultPageElement 를 렌더해 그 진입(luck_deep_entry 또는 paid_checkout_entry)의 목적지를 그대로 따라가 checkoutScreenElement(ADR-0004)가 그리는 운영 결제 화면의 상품·대상을 낸다
    // AC-e2-e3-54-23-016: opened true, product 'luck-deep', subjectId === resultId. AC-e2-e3-54-23-022: 두 진입 모두 결제 화면 렌더 때 checkout_view 1건(installGtagProbe 로 본다)

apps/web/test-support/legacy-results.ts   // 시험 도움 모듈
  export const LEGACY_RESULT_FIXTURES_PATH: string   // 바꾸기 전 커밋으로 만든 결과 행 덤프(JSON). epic root 가 갈라진 main 커밋에서 뽑는다
  export function seedLegacyResults(db: D1Database): Promise<readonly { resultId: string; input: BirthInput }[]>   // 덤프를 sqliteD1() 에 넣는다. AC-e2-e3-54-23-018
```

## 4. TASK-0a 가 확인해 적을 Source 대응 (원문 목록)

ADR-0026 N절 원문:

> - S4a TASK-0a 가 확인해 이 절에 적을 것: 엔진 고정 기준 시각 상수 이름과 자리, 패키지 안 `new Date()`·`Date.now()` 자리 전부, 지금 E2·E3 규칙이 쓰는 대운 점수 함수 이름과 그 인자(현재 나이·기준 시각을 읽는지), 대운수·순역행을 내는 기존 함수, 성별·출생 시각 없는 입력의 지금 처리, `SUB_AXIS_IDS`·`TYPE_KEYS` 의 실제 이름, 유형 이름 조각 가운데 E2·E3 뜻을 담은 것, 올해 운세 문장 함수가 E2·E3 값이나 유형 키를 읽는지(읽으면 CR), 604명 표본 파일이 있는지, 설계 스펙 문서 경로와 E3 정의가 코드와 어긋난 곳, 결과·그룹·궁합·OG 가 유형 키·이름·E2·E3 값을 저장하거나 그 저장 값을 화면이 읽는 곳, 2026-09-06 고정에 기대는 시험 파일 목록.

ADR-0027 N절 원문:

> - S4a TASK-0a 가 확인해 이 절에 적을 것: 기존 `paid_checkout_entry` 의 꼴(링크·폼, 목적지, 결과 아이디를 넘기는 길)과 결제 화면 route, luck-deep 가격 표기 함수, 특징 문장의 `system` 값과 소축 대응표(`traitAxisOfSource`), 바꾸기 전 반응 항목 앞 4개에 E2·E3 문장이 든 표본 인원, E2·E3 를 뺀 특징 수의 32 유형 최솟값, ADR-0024 구현의 실제 파일 경로와 `ANALYTICS_EVENT_PARAMS` 꼴, 결과 행 덤프를 뽑을 커밋.

ADR-0028 N절 원문:

> - Source 를 읽지 못해 가정으로 둔 것(S4a TASK-0a 가 확인한다): 체크리스트 경로, 뿌리 `vitest run`·`typecheck` 가 `packages/` 를 담는지, main 의 CIC-0002 에 리포트 단계가 있는지, epic-20261102 epic root 가 main 에 머지됐는지와 운영 배포 여부, 기존 인수 시험의 렌더 환경(jsdom 인지 실제 브라우저인지).

테스트 계획 N절 2 원문:

> 2. ADR 6절에 없거나 이름이 가정이라 S4a TASK-0a 가 확인해 ADR-0026·0027 N절에 적어야 TC 가 끝까지 닿는 것(엔지니어 확인 요청, 제안 표지 `[S3]`):
>    - ADR-0005 운세 달력 계산 함수의 이름과 기간 인자(TC-e2-e3-54-23-009·012). ADR-0026 6절은 `yearFortuneText` 만 적었다. 선택지: ADR-0026 6절에 달력 함수 시그니처(기준 시각 필수 인자)를 더한다 / ADR-0005 6절 함수를 그대로 쓴다고 N절에 적는다. 앞쪽을 권한다(AC-e2-e3-54-23-009·011 이 달력을 함께 본다).
>    - 결과 페이지의 유형 이름 요소 Key(이 문서의 `TYPE_NAME_KEY`). result-expectation-gap 레지스트리에서 읽는다.
>    - luck-deep 결제 확인 상태를 시험 저장소에 넣는 기존 경로와 `getReportView` 가 그것을 `pre_open`·`opened` 로 읽는지(TC-e2-e3-54-23-019).
>    - 결제 화면이 쓰는 luck-deep 가격 표기 함수 이름(TC-e2-e3-54-23-017 의 기대 문구).
>    - `handleReactionRequest` 의 요청·응답 꼴(ADR-0017)과 응답 상태 `saved`·`cleared`·`unknown_item` 의 실제 값(TC-e2-e3-54-23-016·026).
>    - `SUB_AXIS_IDS`·`TYPE_KEYS` 의 실제 이름과 골든 `axes-keys.json` 을 뽑을 그 커밋의 상수(TC-e2-e3-54-23-007 은 그 이름이 바꾸기 전에도 있어야 작성 직후 green 이다).
>    - 바꾸기 전 커밋에서 대운수·순역행을 내는 기존 함수(골든 `birth-time-default.json` 추출용. 테스트는 지금 판에서 `computeTimingIndicators` 만 부른다).

이 계획이 덧붙이는 행: 결과 화면이 보이는 유형 이름이 `typeNameFor(key, mixedCount, locale)` 의 앞말(mixedCount ≥ 5)을 붙이는지와 그때 ADR-0026 `typeName(typeKey, locale)` 이 무엇을 내야 TC-e2-e3-54-23-001·021 의 「`typeName(typeKey, locale)` 과 같다」 가 서는지. 대운 점수를 매길 대운 기둥 여덟을 기준 시각 없이 읽는 길(`luckPeriods`).

## 5. S4a 가 로컬에서 본 Source 값 (`epic/e2-e3-54-23` = `7734b7f6`, 원격에서 다시 확인)

| 항목 | 본 값 |
|---|---|
| 고정 기준 시각 상수 | `packages/engines/src/index.ts:64` `COMPUTE_ALL_REFERENCE_NOW_ISO = "2026-09-06T00:00:00.000Z"`, `computeAll(input, now = new Date(COMPUTE_ALL_REFERENCE_NOW_ISO))` |
| 인자 없는 `new Date()` 기본값 | `packages/engines/src/saju/index.ts:101` `computeSaju(input, now = new Date())`, `packages/engines/src/numerology/index.ts:113` `now: Date = new Date()` |
| 세운 해 | `computeSaju` 안 `now.getFullYear()`(실행 환경 시간대) |
| 지금 E2·E3 규칙 | 사주 `packages/axes/src/rules/saju.ts:179-217`(E2 는 `currentLuck` 의 십신 상승 `정재·편재·식신·상관·비견` +2, 지킴 `정인·편인·정관` −2 와 세운 ±1. 성별 없으면 세운만. E3 는 세운 십신), 수비학 `packages/axes/src/rules/numerology.ts:62-74`(개인년), 타이 `packages/axes/src/rules/thai.ts:110-123`(데차·깔라끼니, 웃사하. 시각을 읽지 않음) |
| 대운 | `packages/engines/src/saju/luck.ts` `luckDirection`·`luckStartAge`·`luckPeriods`·`currentLuck`. `computeSaju` 는 성별이 있을 때만 `luckPeriods(…, 8, offset)` 로 `luck` 을 채운다 |
| 소축 목록 | `packages/axes/src/definitions.ts` `AXES`(id 19), `SUB_AXIS_IDS` 이름은 없음 |
| 유형 키 | `packages/narrate/src/typeNames.ts:78` `TYPE_KEYS = Object.keys(TYPE_ART)`(32, 다섯 축 방향을 이은 키, 끝 조각 `만기`·`조기` 가 시기 축), `typeNameFor(key, mixedCount, locale)` |
| 결과 읽기 기준 시각 | `apps/web/server/result-view/result-reading-source.ts:56` `RESULT_READING_REFERENCE_TIME = new Date(COMPUTE_ALL_REFERENCE_NOW_ISO)`, `result-reading.ts:71-72` `computeAll(input, referenceTime)` |
| 기준 시각 없이 `computeAll` 을 부르는 운영 코드 | `apps/web/app/[locale]/result/[id]/page.tsx:191`, `…/result/[id]/opengraph-image.tsx:61`, `…/match/[id]/page.tsx:102-103`, `…/match/[id]/opengraph-image.tsx:76-77`, `apps/web/server/open-step/report-content-source.ts:51,69-70`, `apps/web/server/open-step/match-paid-items-source.ts:65-66` |
| 고정 상수를 쓰는 운영 코드 | `apps/web/server/fortune-calendar/person-source.ts:48`, `apps/web/server/fortune-calendar/person-sub-axes.ts:21`(소축 원값, `WORK_AXES` 는 A1·A2·A3·A4·B3·C2·D2·D4 로 E2·E3 를 쓰지 않음) |
| 고정 상수를 쓰는 시험 | `apps/web/server/fortune-calendar/person-source.subaxes.test.ts`, `apps/web/server/result-view/__tests__/result-reading-source.test.ts`, `packages/engines/src/__tests__/reference-now.test.ts`, 인수 지원 `integration_test/acceptance/fortune-calendar/support/b27-reading-source.ts:26,59` |
| 설계 스펙 문서 | `docs/superpowers/specs/2026-09-06-crossfate-design.md`(119-120행 「E2 현재 국면」·「E3 다음 변곡점」, 142-143행 E2·E3 체계별 입력 표) |
| ADR-0019 골든 | `apps/web/server/results/__fixtures__/selection-base.json` |
| ADR-0024 구현 | `apps/web/lib/analytics/{client,consent,consent-client,consent-server,events,measurement-id,settings}.ts`, `apps/web/components/analytics/{AnalyticsLoader,ConsentBanner,ConsentProvider,CookieSettingsButton,TrackOnMount}.tsx` |
| 결과 화면 | `apps/web/server/result-view/{assemble,reaction-items,result-reading,result-reading-source,sentence-sources,request-cookie,creator-check}.ts`, `apps/web/components/result-layout/{ResultBody,FoldedSectionList,result-page-element,ux-key}.ts(x)`, `apps/web/components/reactions/{ReactionList,ReactionItem,reaction-state}.ts(x)` |
| CI | `.github/workflows/ci.yml` CIC-0001·0002, `pull_request` 브랜치 필터 없음, CIC-0002 에 JSON 리포터와 `ultra-acceptance-report` 업로드 있음 |
| 뿌리 시험·타입 검사 | `package.json` `"test": "vitest run"`(뿌리 `vitest.config.ts` 는 `@` 별칭만, 기본 포함 규칙으로 `packages/` 를 담는다), `"typecheck": "tsc --build --force"`(참조 목록은 TASK-0a 가 확인) |
