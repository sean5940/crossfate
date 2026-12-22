# TASK-0a 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-0a 가 따르는 설계·시험 원문의 사본이다. 사본마다 원본 경로와 입력 매니페스트의 `git_blob` 을 적었다.

## 1. ADR-0072 2절 Decision 전문

원본: product/decisions/adr/0072-tojeong-ddi-calc-and-texts.md (git_blob 521a8de6e43751b6e231519070ba5a5950efa057)

**결정**: 토정비결 괘 셈과 띠·삼재 셈을 `packages/engines` 의 새 디렉토리 `newyear/` 에 입력을 받아 결과만 돌려주는 순수 함수로 두고, 음양력 표와 간지·세 수 표와 1,872+ 조각 글을 코드 안 상수로 커밋하며, 잘못된 입력은 예외 대신 `{ ok: false }` 결과로 낸다.

부연:

1. 음력 표. 지원하는 해의 음력 달 머리(양력 날짜)·달 크기(29·30)·윤달 번호를 `LUNAR_YEAR_TABLE` 로 커밋한다. 지원하는 해는 1940~2030 이다(`SUPPORTED_YEAR_RANGE`). 2027 을 담고 AC-newyear-tojeong-ddi-005 의 1950~2027 출생과 AC-newyear-tojeong-ddi-002 의 1,000개 출생일을 담는다. 첫 구현 task 가 Source 에 음력 변환이 이미 있는지 먼저 본다(PRD N절 「음력 변환 한 벌」). 있으면 그것을 이 표의 출처로 쓰고 새 표를 만들지 않으며 범위가 모자라면 그 표를 넓힌다. 형제 에픽 manse-daily-taekil 도 같은 표를 쓰게 공개 이름을 `packages/engines/src/calendar/lunar.ts` 에 둔다. 표 값은 한국천문연구원 음양력 자료에서 한 번 옮겨 커밋하고 옮긴 날짜와 출처를 파일 머리에 적는다. 표를 만드는 스크립트가 KASI 를 부르면 등록부의 기존 키 `KASI_SERVICE_KEY` 를 쓰고 CI·운영에서는 부르지 않는다.
2. 간지. 해 간지는 보려는 해의 음력 해(설 기준)로 (해 − 4) mod 60 이다. 월건은 보려는 해 음력 달 번호의 월건 간지(갑·기년 병인월 시작 오호둔), 일진은 보려는 해 달력에서 그 음력 달·날에 대응하는 양력 날의 일진이다. 일진은 기준일 1900-01-31(갑진일)에서 날 수로 셈하고 시험이 공개 기준값의 일진과 견준다.
3. 세 수 표. 태세수·월건수·일진수는 천간수와 지지수를 더하는 꼴로 둔다(`TAESE_NUMBER`·`WOLGEON_NUMBER`·`ILJIN_NUMBER` 를 60 간지 키 상수로 펼쳐 커밋). 두 출처 이상으로 맞추는 일은 첫 구현 task 의 일이고 맞춘 출처 이름과 어긋난 간지와 고른 쪽을 표 파일 머리 주석과 테스트 계획(QA 몫)에 적는다. 세계일보 공개 예시(https://www.segye.com/newsView/20060927000592)는 기준 표본 하나로 둔다. 출처가 셋 이상의 간지에서 다르게 갈려 하나를 고를 근거가 없으면 N절 「상류 확인 요청」 1 로 멈춘다.
4. 괘 셈. 상괘 (세는 나이 + 태세수) mod 8, 중괘 (생월 날수 + 월건수) mod 6, 하괘 (생일 + 일진수) mod 3, 나머지 0 은 8·6·3 이다. 세는 나이는 보려는 해 − 음력 출생 해 + 1 이다. 양력 입력은 음력으로 바꾼 뒤 셈하고 바꾼 음력 날짜를 셈 근거에 담는다. 윤달 출생은 같은 번호의 평달로, 보려는 해의 그 달이 작은달이라 30일이 없으면 29일로 셈하고 대신 쓴 값을 `substitutions` 에 담는다(AC-newyear-tojeong-ddi-003). 보려는 해에 그 번호의 달이 윤달로만 있는 경우는 없다(평달은 늘 있다).
5. 입력 오류. 없는 날짜(양력 2월 30일·음력 13월·그해에 없는 음력 30일 출생이나 그해에 없는 윤달 출생), 보려는 해보다 늦은 출생, 지원하는 해 밖의 해는 괘 없이 `{ ok: false, error }` 를 낸다. 함수는 어떤 입력에도 던지지 않는다. 출생일이 출생 해의 음력 표에 없는 날이면 오류이고 보려는 해에 없는 날이면 대신 쓴다(4번)는 점이 다르다.
6. 띠 셈. 입춘 기준은 `SOLAR_TERM_TABLE` 의 입춘(입춘 절입 시각, KST) 이상이면 새 해 띠다. 출생 시각이 없고 입춘 당일이면 새 해 띠로 셈하고 `timeCheckNeeded: true` 를 단다. 설 기준은 출생일의 음력 해가 띠의 해다. 두 띠가 다르면 `split: true` 다. 삼재 단계는 기준마다 `SAMJAE_TABLE`(삼합 무리 넷 × 들·눌·날 해의 지지)로 셈한다. 2027(정미년)은 해묘미 띠만 날삼재다(A-newyear-tojeong-ddi-03).
7. 글. 글은 `packages/narrate/src/newyear/` 에 ko 상수로 둔다. `TOJEONG_READINGS` 는 144괘 키(`"811"` 꼴 세 자리)마다 총평 하나(150자 이상)와 달 글 열둘(1월~12월 달 이름이 들어가고 80자 이상)이다. `DDI_YEAR_READINGS` 는 2027 띠 열두 개 글이고 글마다 그 띠 이름과 「2027」 이 든다. `SAMJAE_STAGE_TEXTS` 넷은 저마다 단계 이름이 든다. `BASIS_SPLIT_TEXT` 는 「입춘」 과 「설」 이 든다. 기준 설명 글(`TOJEONG_BASIS_TEXT`·`DDI_BASIS_TEXT`)과 참고용 문장(`NEWYEAR_DISCLAIMER`)은 결과마다 붙는다. 2027 밖의 해에 띠 글을 요청하면 `{ ok: false, error: 'no_text_for_year' }` 다(PRD N절 「띠 글의 해」). 글은 원문·해설본·다른 서비스 글을 입력으로 주지 않고 새로 짓는다. 길어 파일을 괘 상괘별 여덟 파일로 나눈다.
8. 수집. 함수는 입력을 저장하지 않고 D1·GA4·네트워크를 건드리지 않는다. 지표 이벤트는 이번 증분에 보내지 않고 이름만 analytics-spec 에 확정한다(PRD 4절).

ADR-0072 N절 「상류 확인 요청」 1(원문): 태세수·월건수·일진수 표를 두 출처 이상으로 맞출 때 출처들이 셋 이상의 간지에서 서로 다르게 갈려 고를 근거가 없으면 어느 쪽으로 할까. 선택지: (가) 공개 예시(세계일보)와 맞는 쪽을 고르고 테스트 계획에 적는다, (나) 기준 표본에서 갈리는 간지가 든 표본을 빼고 AC-newyear-tojeong-ddi-001 의 「두 출처 이상으로 맞춘」 문장을 고친다. 제안 표지: `[S2]`(나는 AC 문장을 바꾼다).

## 2. ADR-0072 6절 공개 API 시그니처 전문

원본: product/decisions/adr/0072-tojeong-ddi-calc-and-texts.md (git_blob 521a8de6e43751b6e231519070ba5a5950efa057)

```text
packages/engines/src/calendar/lunar.ts
  export const SUPPORTED_YEAR_RANGE: { readonly min: 1940; readonly max: 2030 }
  export type LunarDate = { year: number; month: number; day: number; leap: boolean }
  export type SolarDate = { year: number; month: number; day: number }
  export type LunarMonthInfo = { month: number; leap: boolean; days: 29 | 30; start: SolarDate }
  export const LUNAR_YEAR_TABLE: Readonly<Record<number, readonly LunarMonthInfo[]>>
  export function solarToLunar(date: SolarDate): LunarDate | null        // 범위 밖·없는 날이면 null, 던지지 않는다
  export function lunarToSolar(date: LunarDate): SolarDate | null
  export function lunarMonthDays(year: number, month: number, leap: boolean): 29 | 30 | null

packages/engines/src/calendar/ganji.ts
  export type Ganji = { stem: number; branch: number; label: string }     // stem 0~9(갑~계), branch 0~11(자~해), label 「정미」 꼴
  export function yearGanji(lunarYear: number): Ganji
  export function monthGanji(lunarYear: number, lunarMonth: number): Ganji
  export function dayGanji(date: SolarDate): Ganji

packages/engines/src/newyear/tojeong.ts
  export type CalendarInput = 'lunar' | 'solar'
  export type TojeongInput =
    | { calendar: 'lunar'; birth: LunarDate; targetYear: number }
    | { calendar: 'solar'; birth: SolarDate; targetYear: number }
  export type GuaNumber = { upper: 1|2|3|4|5|6|7|8; middle: 1|2|3|4|5|6; lower: 1|2|3; key: string }  // key 는 「811」 꼴
  export type GuaBasis = {
    koreanAge: number
    lunarBirth: LunarDate                  // 양력 입력이면 바꾼 음력 날짜
    convertedFromSolar: boolean
    taese: { ganji: Ganji; number: number }
    wolgeon: { ganji: Ganji; number: number }
    iljin: { ganji: Ganji; number: number; solarDate: SolarDate }
    birthMonthDays: 29 | 30
    birthDay: number
  }
  export type TojeongSubstitution =
    | { kind: 'leap_month_as_regular'; month: number }
    | { kind: 'missing_day_as_last_day'; month: number; from: 30; to: 29 }
  export type TojeongError = 'invalid_date' | 'birth_after_target' | 'year_out_of_range'
  export type TojeongResult =
    | { ok: true; gua: GuaNumber; basis: GuaBasis; substitutions: readonly TojeongSubstitution[] }
    | { ok: false; error: TojeongError }
  export const TAESE_NUMBER: Readonly<Record<string, number>>             // 키는 간지 label 60개
  export const WOLGEON_NUMBER: Readonly<Record<string, number>>
  export const ILJIN_NUMBER: Readonly<Record<string, number>>
  export const ALL_GUA_KEYS: readonly string[]                            // 144개
  export function computeTojeongGua(input: TojeongInput): TojeongResult   // 던지지 않는다

packages/engines/src/newyear/ddi.ts
  export type DdiInput = {
    birth: SolarDate | (LunarDate & { calendar: 'lunar' })
    birthTime?: { hour: number; minute: number }                          // KST
    targetYear: number
  }
  export type Ddi = { branch: number; name: string }                      // 「토끼」 꼴
  export type SamjaeStage = 'none' | 'deul' | 'nul' | 'nal'
  export type DdiError = 'invalid_date' | 'birth_after_target' | 'year_out_of_range'
  export type DdiResult =
    | { ok: true
        ipchun: { ddi: Ddi; samjae: SamjaeStage }
        seol: { ddi: Ddi; samjae: SamjaeStage }
        split: boolean
        timeCheckNeeded: boolean }
    | { ok: false; error: DdiError }
  export const DDI_NAMES: readonly string[]                               // 자부터 해까지 12개
  export const SAMJAE_TABLE: Readonly<Record<number, Readonly<Record<number, SamjaeStage>>>>  // [띠 지지][해 지지]
  export function samjaeStage(ddiBranch: number, yearBranch: number): SamjaeStage
  export function computeDdi(input: DdiInput): DdiResult                  // 던지지 않는다

packages/engines/src/index.ts
  export * from './calendar/lunar'; export * from './calendar/ganji'; export * from './newyear/tojeong'; export * from './newyear/ddi'

packages/narrate/src/newyear/readings.ts
  export type TojeongReading = { overview: string; months: readonly [string, string, string, string, string, string, string, string, string, string, string, string] }
  export const TOJEONG_READINGS: Readonly<Record<string, TojeongReading>> // 키 144개, 상괘별 파일 tojeong-1.ts ~ tojeong-8.ts 를 모은다
  export const DDI_YEAR_READINGS: Readonly<Record<number, readonly string[]>>  // 이번 증분은 2027 하나, 띠 지지 순 12개
  export const SAMJAE_STAGE_TEXTS: Readonly<Record<SamjaeStage, string>>
  export const BASIS_SPLIT_TEXT: string
  export const TOJEONG_BASIS_TEXT: string
  export const DDI_BASIS_TEXT: string
  export const NEWYEAR_DISCLAIMER: string
  export type NewyearTextError = 'no_text_for_year' | 'unknown_gua'
  export function tojeongReading(guaKey: string):
    { ok: true; reading: TojeongReading; basisText: string; disclaimer: string } | { ok: false; error: NewyearTextError }
  export function ddiYearReading(ddiBranch: number, year: number, stage: SamjaeStage, split: boolean):
    { ok: true; yearText: string; samjaeText: string; splitText: string | null; basisText: string; disclaimer: string }
    | { ok: false; error: NewyearTextError }
  export function listNewyearTexts(): readonly string[]                   // 겹침·금지 낱말 시험이 모든 글을 꺼낸다

packages/narrate/src/index.ts
  export * from './newyear/readings'

시험(비인수, 필수 게이트 CIC-0001 에서 돈다)
  packages/engines/test/calendar/lunar.test.ts
    it('달 머리 날 수 합이 다음 해 설까지의 날 수와 같다')
  packages/engines/test/newyear/no-clock.test.ts
    it('newyear 와 calendar 모듈은 시계를 읽지 않는다')          // ADR-0026 findClockReads

인수 시험(QA 가 test-plan 으로 정하고 TASK-0b 가 쓴다. CIC-0002 에서 돈다)
  packages/engines/test/acceptance/newyear-*.test.ts
  packages/narrate/test/acceptance/newyear-*.test.ts
  기준 표본 고정값: packages/engines/test/acceptance/fixtures/newyear-reference.ts   // 공개 기준값을 옮긴 상수, 네트워크 없음
```

인수 시험 위치는 테스트 계획 4절이 `test/acceptance/newyear-tojeong-ddi/` 로 옮겼다(INDEX N절). 인수 시험은 TASK-0d(QA)가 쓴다.

## 3. ADR-0072 7절 CI 체크(요지 사본)

원본: product/decisions/adr/0072-tojeong-ddi-calc-and-texts.md (git_blob 521a8de6e43751b6e231519070ba5a5950efa057)

- CIC-0001(필수, job `.github/workflows/ci.yml#cic-0001-local-gates`): `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`.
- CIC-0002(비필수, job `.github/workflows/ci.yml#cic-0002-acceptance`): `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`.
- 시험은 네트워크·KASI·GA4·D1 을 부르지 않고 시계를 읽지 않는다.

## 4. 테스트 계획 1절 세 수 표 규칙 원문

원본: product/epics/newyear-tojeong-ddi/test-plan.md (git_blob 7359b36357d1044f3952ffe0093cc1d27171fd05)

세 수 표(태세수·월건수·일진수)의 기준 자료와 출처가 어긋날 때 고르는 쪽(PRD N절, ADR-0072 2절 3):

1. 고정값 파일의 세 수는 출처 둘 이상에서 옮기고 출처 이름을 파일 머리에 적는다. 엔진 표(`TAESE_NUMBER` 등)를 만드는 구현 task 도 같은 규칙으로 고른다. 두 쪽이 같은 규칙을 따라 같은 값에 닿게 하려는 것이다.
2. 출처가 어긋나는 간지는 세계일보 공개 예시(https://www.segye.com/newsView/20060927000592)의 셈과 맞는 쪽을 고른다.
3. 공개 예시가 그 간지를 쓰지 않아 가를 수 없으면 출처 가운데 많은 쪽을 고른다.
4. 같은 수로 갈려 고를 수 없는 간지가 셋 이상이면 ADR-0072 N절 「상류 확인 요청」 1 로 멈춘다. 둘 이하면 고른 쪽과 그 까닭을 고정값 파일 머리 주석에 적는다.

## 5. 계획 시점에 본 Source 사실(ADR-0072 N절 (1)~(3))

S4a 계획 세션이 2026-12-22 에 에픽 worktree(base a508ddb4)를 읽고 적었다. 워커는 작업 전에 다시 확인한다.

- 음력 변환이 이미 있다: `packages/engines/src/lunar/index.ts`. 계산식이고 `solarToLunar`·`lunarToSolar` 가 범위 밖에서 던진다. `LunarDate`·`SolarDate`·`jdnToSolar`·`hasLeapMonth`·`lunarCalendarOffset` 을 내보낸다. 새 `calendar/lunar.ts` 는 이것을 감싸 null 을 돌려주는 함수로 두고, `LUNAR_YEAR_TABLE` 의 출처로 쓴다(ADR 2절 1 「있으면 그것을 이 표의 출처로」).
- `packages/engines/src/index.ts` 가 이미 `export * from "./lunar"` 를 한다. ADR 6절대로 `export * from './calendar/lunar'` 를 더하면 `solarToLunar`·`lunarToSolar`·`LunarDate`·`SolarDate` 이름이 겹친다. 기본 갈래는 TASK-0a N절이다.
- 같은 index 가 `saju/ganzhi` 의 Stem·Branch 타입도 내보낸다. `ganji.ts` 의 이름이 겹치는지 컴파일로 확인한다.
- `SOLAR_TERM_TABLE`(`packages/engines/src/solar-term-table.generated.ts`, KASI)은 선언 범위 1900~2100 이지만 `missingYears` 가 1900~1919·2028~2100 이라 값이 있는 해는 1920~2027 이다. 항목 꼴은 `{ year, term: "ipchun", kst: "1920-02-05T11:26" }`. `solarTerms.ts` 의 `jieEntry(year, term)` 이 표가 없으면 계산값으로 물러선다(`basis` 칸으로 표시).
- `listYearFortuneTexts(locale)` 는 `apps/web/server/results/korean-sentences.ts` 에 있고 `{ key, text }[]` 를 돌려준다.
- `findClockReads` 는 `apps/web/test-support/clock-scan.ts` 에 있다.
- 내보내기 시험 선례: `apps/web/test-support/__tests__/adr-0033-exports.test.ts`.
- `packages/narrate` 는 `@crossfate/engines` 에 의존한다. `src/` 에 `newyear/` 디렉토리는 아직 없다.
- 기존 engines 단위 시험은 `src/**/__tests__/` 에 있다.
