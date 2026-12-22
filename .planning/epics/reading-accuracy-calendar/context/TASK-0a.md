# TASK-0a 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0a 가 따르는 원문 사본과 S4a 가 Source 에서 확인한 값이다. TASK-1·TASK-0d 도 이 파일의 1절·3절·4절을 함께 읽는다.

| 사본 | 원본 경로(Product) | git_blob |
|---|---|---|
| ADR | decisions/adr/0080-birth-clock-lunar-ut-thai-sources.md | 3c3d065c912920e76106dd7d91787adcdcc4c1fb |
| 테스트 계획 | epics/reading-accuracy-calendar/test-plan.md | 363f9fa03c7a73711c740fbd659a57e2e6849741 |
| PRD | epics/reading-accuracy-calendar/prd.md | 584670e9998338d305ae1834f0e2158dd728e2a8 |

에픽 시작 커밋: `b1dddedb`(S4a 계획 시점 `epic/reading-accuracy-calendar` 머리).

## 1. S4a 가 Source 에서 확인한 이름과 바꾸기 전 동작

ADR-0080 은 Source 를 읽지 못한 세션이 썼다(ADR 1절 끝). 아래가 S4a 세션이 읽은 실제 자리다. ADR 6절 이름과 다르면 실제 이름을 쓰고 꼴은 유지한다.

| ADR 이 부른 것 | 실제 자리(2026-12-22 확인) | 바꾸기 전 동작 |
|---|---|---|
| `BirthInput` | `packages/engines/src/types.ts` `BirthInput { date, time?, gender?, lat?, lon?, tzOffsetMinutes?, dstMinutes?, place?: BirthPlace }`, `BirthPlace { country(ISO2), city(GeoNames id), name, tz(IANA) }` | `DEFAULT_LAT 37.5665`, `DEFAULT_LON 126.978`, `DEFAULT_TZ_OFFSET 540` |
| 입력 해석 | `apps/web/lib/parse.ts` `parseBirthFields` | 모든 입력이 `{ date, time?, ...SEOUL }`(`SEOUL = { lat: 37.5665, lon: 126.978, tzOffsetMinutes: 540 }`)로 시작한다. 출생지를 고르면 lat·lon 을 그 곳으로, `tzOffsetMinutes`·`dstMinutes` 를 `zoneOffsets(place.tz, date, time)` 로 두고 `input.place` 를 싣는다 |
| 시간대 오프셋 | `apps/web/lib/geo/zone.ts` `zoneOffsets` | Intl tz 자료. 한국 1948~88 서머타임과 1954~61 UTC+8:30 이 이미 들어 있다. 서머타임은 ±182일과 견줘 잡는다 |
| 출생지 판정 | 새 `birthplaceClassOf` | `input.place?.country === 'KR'` 이면 `'korea'`, `input.place` 가 없으면 `'empty'`(lat·lon 이 서울 기본값이어도), 그 밖은 `'foreign'` |
| 한국 출생지 목록 | `apps/web/public/geo/base/KR.json`(행 `[id, lat, lon, tzIdx, adminIdx, name, oldName?]`), 읽는 곳 `apps/web/lib/geo/place.ts` | 서울 `1835848`(37.5665, 126.978), 부산 `1838524`(35.102, 129.03), 제주시 `1846261`(33.456, 126.539) |
| `computePillars`·`ZI_HOUR_RULE` | `packages/engines/src/pillars.ts` `sajuBirthPillars(input)` | `ZI_HOUR_RULE = "day_changes_at_00"` 이미. 일주 `dayPillar(y,m,d)` 는 `standardCivil(input)`(입력 시계 − `dstMinutes`) 날짜, 시주 `hourPillar(day.stem, civil.hour)` 로 23시대 천간도 그날 일간이다(곧 지금 동작은 `'same_day'`). 연주·월주는 `Date.UTC(civil…) − standardOffset × 60000` 순간을 `jieEntry(year, term).at` 과 견준다 |
| 간지 표기 | `SajuPillars { year, month, day, hour: string \| null }` | 한글 간지(예 「갑자」). 테스트 계획 표는 한자다 |
| 오프셋 도움 | `packages/engines/src/julian.ts` | `standardOffset = (tzOffsetMinutes ?? 540) − (dstMinutes ?? 0)`, `standardCivil` 이 `dstMinutes` 를 뺀다, `julianDayUtc` 는 실제 `tzOffsetMinutes` 를 쓴다(서양 점성술 순간), `parseBirth` 는 시각이 없으면 12:00 |
| 음력 변환 | 세 진입점: `packages/engines/src/lunar/index.ts`(`solarToLunar(date: SolarDate, offset=540)`, `lunarToSolar`, `lunarCalendarOffset` 한국 540·중국 480·베트남 420/480), `packages/engines/src/lunar/solar-to-lunar.ts`(`solarToLunar(date: DateKey)`, 캐시, 1900-01-31~2100-12-31), `packages/engines/src/calendar/lunar.ts`(`lunar-year-table.generated.ts` 표, 1940~2030, 없으면 null) | 삭은 `newMoon.ts` `newMoonJde(k)`(TT, ΔT 없음)를 `toLocalMidnight(…, offset)` 로 날짜로 바꾼다. 중기는 `solarLongitudeTime`(저정밀 태양식)이고 `SOLAR_TERM_TABLE` 이 아니다. 생성 표를 만드는 스크립트는 grep 으로 찾지 못했다 |
| 태국 값 | `packages/engines/src/thai/data.ts` `THAI_DAYS[key]`, `ThaiDayKey = "sun"\|"mon"\|"tue"\|"wed"\|"wedNight"\|"thu"\|"fri"\|"sat"` | 화 북서·노랑, 수 남서·분홍, 수요일 밤 정서·밝은 초록(행운 방향·피할 색, 한국어 글). 깔라끼니는 같은 파일의 house 키다(같은 표를 읽는지 미확인) |
| ADR 요일 키 | `tuesday`·`wednesday`·`wednesday_night` | 실제 키 `tue`·`wed`·`wedNight` 로 쓴다 |
| 개인 결과 화면 | `apps/web/app/[locale]/result/[id]/page.tsx` | `apps/web/components/result/` 는 아직 없다(새로 만든다) |
| 재생성 스크립트 | `apps/web/scripts/regenerate-reading-data.ts` | 인자 `[--check] [--report] [--out-dir]`, 종료 코드 0/1/2, `READING_REGEN_IMPACT` 줄. 실행은 `node apps/web/scripts/…​.ts`(저장소에 tsx 가 없다) |
| 시험 도움 | `apps/web/test-support/reading-accuracy.ts` | `ReferenceSet`·`loadReferenceSet`·`readingFingerprint`·`blockNetwork`·`regenerateTwice`·`auditSample` 등이 있다 |
| 골든 | `apps/web/test-support/__fixtures__/pillar-golden.json`(`PILLAR_GOLDEN_PATH`, 엔지니어 소유), 읽는 QA 시험 `test/acceptance/epic-20261115/pillars.test.ts` | |
| CI | `.github/workflows/ci.yml` CIC-0001·CIC-0002 | CIC-0002 에 `reading-regen-impact` artifact 단계가 없다(INDEX 사람 대기) |

## 2. ADR-0080 2.7 마지막 줄의 바꾸기 전 코드 기준(S4a 판단)

ADR-0080 2.7 은 「바꾸기 전 코드의 기둥 시각이 입력 시계 시각이 아니면 마지막 줄을 그 시각으로 정의를 바꾼다」 고 적었다. 1절 확인대로 바꾸기 전 기둥 시각은 `standardCivil` 이다. 그래서 두 갈래를 끈 줄은 다음이다.

- 출생 순간 = 입력 시계 − `tzOffsetMinutes`(`julianDayUtc` 와 같다).
- 기둥 시계(네 기둥) = 순간 + (`tzOffsetMinutes` − `dstMinutes`) = `standardCivil`.
- `clock_history` 를 끈 다른 줄의 「입력 `tzOffsetMinutes`」 는 기둥 쪽에서 위 입력 표준 오프셋(`tzOffsetMinutes − dstMinutes`)이다.

TASK-0a 스텁은 모든 갈래 조합에서 이 동작을 돌려준다. V3 가 표본 1,200건으로 `computePillarsWith(input, NO_CORRECTIONS) = computePillars(input)` 를 본다.

## 3. 시험 도움 입력 명세

`calendarInput(spec)` 은 아래 명세를 운영 입력 해석과 같은 길로 `BirthInput` 으로 바꾼다. 덤프·점검 표본·경계 표가 모두 이 함수를 쓴다.

```text
type CalendarInputSpec = {
  id: string                    // cal-0000, kcb-01, lzb-01
  date: string                  // YYYY-MM-DD
  time: string | null           // HH:MM, 없음은 null
  gender: 'male' | 'female'
  birthplace: { country: string; city: string } | null   // null 은 빈 출생지
}
calendarInput(spec): BirthInput   // birthplace 가 있으면 KR.json(또는 그 나라 목록) 행으로 place·lat·lon 을 채우고 zoneOffsets 로 tzOffsetMinutes·dstMinutes 를 채운다. null 이면 parseBirthFields 의 SEOUL 기본값
```

- 점검 표본 출생지 `KOREAN_BIRTHPLACES[floor(i / 5) mod n]` 의 순서는 `KR.json` 파일 행 순서다.
- `dump-calendar-base.ts --extra-inputs <json>` 의 json 은 `CalendarInputSpec[]` 이다. TASK-0d 가 테스트 계획 1.4·1.5 의 45행으로 만든다.

## 4. ADR-0080 6절 사본(공개 API 시그니처)

원본 git_blob 3c3d065c912920e76106dd7d91787adcdcc4c1fb. 1절 표의 실제 이름으로 바꿔 쓴다.

- 기존 공개 함수의 시그니처는 바꾸지 않는다.
- 기존 반환 타입에 필수 칸을 더하지 않는다. 새 칸은 모두 새 함수의 반환이나 선택 칸이다.
- HTTP 응답 타입은 바꾸지 않는다.

```text
packages/engines/src/time/korea-clock.ts   // 새 파일. 순수 함수
  export interface KoreaClockTransition { startsAtWall: string; utcOffsetMinutes: number; standardOffsetMinutes: number; dst: boolean }   // 'YYYY-MM-DDTHH:MM'
  export const KOREA_CLOCK_HISTORY: readonly KoreaClockTransition[]   // 2.2 표. 시작 오름차순
  export const KOREA_CLOCK_HISTORY_SOURCE: { name: string; url: string; checkedAt: string }
  export interface KoreaClockReading { utcMs: number; utcOffsetMinutes: number; standardOffsetMinutes: number; dst: boolean; gap: boolean; overlap: boolean }
  export function koreaClockAt(date: string, time: string): KoreaClockReading   // 전환 앞뒤는 직전 시기로 읽는다

packages/engines/src/time/birthplace.ts   // 새 파일
  export interface KoreanBirthplace { id: string; lat: number; lon: number }
  export const KOREAN_BIRTHPLACES: readonly KoreanBirthplace[]   // S4a: test-support 가 KR.json 으로 만든다(TASK-0a N절 기본 갈래)
  export type BirthplaceClass = 'korea' | 'empty' | 'foreign'
  export function koreanBirthplaceOf(input: BirthInput): KoreanBirthplace | null
  export function birthplaceClassOf(input: BirthInput): BirthplaceClass

packages/engines/src/time/birth-instant.ts   // 새 파일
  export interface BirthInstant { utcMs: number; utcOffsetMinutes: number; basis: 'korea_history' | 'input_offset'; dst: boolean; gap: boolean; overlap: boolean }
  export function birthInstant(input: BirthInput): BirthInstant | null   // 시각 모름이면 null. 해외는 input_offset

packages/engines/src/time/pillar-clock.ts   // 새 파일
  export const PILLAR_CLOCK_MINUTES_PER_DEGREE = 4
  export const LATE_ZI_HOUR_STEM: 'next_day' | 'same_day'   // TASK-0a 'same_day'(지금 동작), TASK-1 'next_day'
  export interface PillarClock { date: string; time: string; seconds: number; basis: 'mean_solar' | 'standard' | 'legacy'; correctionMinutes: number }
  export function pillarClock(input: BirthInput): PillarClock | null

packages/engines/src/pillars.ts   // 기존
  export const ZI_HOUR_RULE: 'day_changes_at_23' | 'day_changes_at_00'   // 이미 'day_changes_at_00'
  export function computePillars(input: BirthInput): SajuPillars   // 시그니처 그대로

packages/engines/src/lunar/newMoon.ts, packages/engines/src/lunar/index.ts   // 기존. 음력 계산은 여기서만 고친다
packages/engines/src/calendar/lunar-year-table.generated.ts   // 기존. lunar/ 계산에서 뽑은 표라 계산을 고친 뒤 다시 뽑는다
  export function deltaTSeconds(year: number): number            // Espenak·Meeus 다항식. year 는 소수 해
  export function newMoonUtMs(k: number): number                 // newMoonTt − ΔT. 유닉스 밀리초
  export const LUNAR_DAY_OFFSET_HISTORY: readonly { from: string; offsetMinutes: number }[]   // [{ from: '1900-01-01', offsetMinutes: 540 }]
  export function lunarDayOffsetMinutes(utcMs: number): number
  export function solarToLunar(date: SolarDate | DateKey): LunarDate | null   // 시그니처 그대로
  export function lunarToSolar(date: LunarDate): SolarDate | null              // 시그니처 그대로

packages/engines/src/thai/source-table.ts   // 새 파일
  export type ThaiSource = { name: string; url: string; checkedAt: string } | 'none'
  export interface ThaiSourcedValue<T> { value: T; source: ThaiSource }
  export type ThaiSourcedDay = 'tue' | 'wed' | 'wedNight'   // ADR 의 tuesday·wednesday·wednesday_night
  export const THAI_DAY_SOURCE_TABLE: Readonly<Record<ThaiSourcedDay, { direction: ThaiSourcedValue<string>; avoidColor: ThaiSourcedValue<string> }>>
  export function thaiSourceGaps(): readonly { day: ThaiSourcedDay; field: 'direction' | 'avoidColor' }[]
packages/engines/src/thai/index.ts   // 기존
  export function computeThai(input: { date: string; time?: string }): ThaiReading   // 시그니처 그대로

packages/engines/src/internal/corrections.ts   // 새 파일. 하위 경로 '@crossfate/engines/internal/corrections' 로만 내보낸다
  export type CalcCorrection = 'thai_source' | 'lunar_ut' | 'clock_history' | 'longitude' | 'late_zi_rule'
  export const CALC_CORRECTIONS: readonly CalcCorrection[]
  export const ALL_CORRECTIONS: ReadonlySet<CalcCorrection>
  export const NO_CORRECTIONS: ReadonlySet<CalcCorrection>
  export function computeBirthReadingsWith(input: BirthInput, corrections: ReadonlySet<CalcCorrection>): BirthReadings
  export function computePillarsWith(input: BirthInput, corrections: ReadonlySet<CalcCorrection>): SajuPillars
  export function solarToLunarWith(date: SolarDate | DateKey, corrections: ReadonlySet<CalcCorrection>): LunarDate | null
packages/engines/package.json   // exports 에 "./internal/corrections" 한 줄

packages/engines/src/index.ts   // 다시 내보내기만 더한다
  export * from './time/korea-clock'; export * from './time/birthplace'; export * from './time/birth-instant'; export * from './time/pillar-clock'; export * from './thai/source-table'

packages/axes/src/index.ts
  export function computeAxesWith(input: BirthInput, corrections: ReadonlySet<CalcCorrection>): AxesResult   // '@crossfate/axes/internal/corrections'

packages/narrate/src/calculation-basis.ts   // 새 파일
  export type CalculationBasisItemId = 'day_boundary' | 'late_zi_hour' | 'longitude' | 'clock_history' | 'lunar' | 'thai_source'
  export const CALCULATION_BASIS_ITEM_IDS: readonly CalculationBasisItemId[]
  export interface CalculationBasisNoticeData { title: string; items: readonly { id: CalculationBasisItemId; text: string }[] }
  export function calculationBasisNotice(locale: AppLocale): CalculationBasisNoticeData

apps/web/components/result/CalculationBasisNotice.tsx   // 새 파일. 서버 컴포넌트
  export function CalculationBasisNotice(props: { locale: AppLocale }): JSX.Element   // <section data-calc-basis> 안에 <li data-basis-item={id}> 여섯

apps/web/scripts/regenerate-reading-data.ts   // 기존
  CLI: node apps/web/scripts/regenerate-reading-data.ts [--check] [--report <json>] [--out-dir <dir>] [--base <base-dump>]
    // 종료 코드 0 성공, 1 --check 불일치, 2 시기 보정 32 조건 실패, 3 NO_CORRECTIONS 가 바꾸기 전 덤프와 다름
    // 'READING_REGEN_BRANCHES sample=<n> all=<r>/<r> thai_source=<r>/<r> lunar_ut=<r>/<r> clock_history=<r>/<r> longitude=<r>/<r> late_zi_rule=<r>/<r>'
  export interface BranchImpact { resultChanged: number; typeKeyChanged: number }
  export interface ReadingRegenImpact { sampleSize; typeKeyChangedRatio; axisFlippedRatio; typePagePathsUnchanged; total?: BranchImpact; branches?: Readonly<Record<CalcCorrection, BranchImpact>> }
  export function formatBranchLine(impact: ReadingRegenImpact): string

apps/web/scripts/dump-calendar-base.ts
  CLI: node apps/web/scripts/dump-calendar-base.ts --out <json> --base-commit <sha> [--extra-inputs <CalendarInputSpec[] json>]

apps/web/test-support/reading-calendar.ts
  export const CALENDAR_AUDIT_SAMPLE_SIZE = 1200
  export function calendarAuditSample(): readonly { id: string; input: BirthInput }[]
  export interface CalendarBaseDump {
    baseCommit: string
    samples: readonly { id: string; typeKey: TypeKey; fingerprint: string; pillars: SajuPillars; instantUtcMs: number | null; numerology: unknown; thaiDayKey: ThaiDayKey }[]
    thaiDays: Readonly<Record<ThaiDayKey, { direction: string; avoidColor: string }>>
    lunarMonths: readonly { lunarYear: number; lunarMonth: number; leap: boolean; solarStart: string; via: 'solarToLunar' | 'lunarToSolar' }[]
    inputFields: Readonly<Record<AppLocale, readonly { name: string; label: string }[]>>
    typePagePaths: readonly string[]
  }
  export function loadCalendarBaseDump(): Promise<CalendarBaseDump>
  export function loadCalendarReferenceSet<T>(name: 'thai-source-table' | 'kasi-lunar-months' | 'korea-clock-boundaries' | 'longitude-zi-boundaries'): Promise<ReferenceSet<T>>
  export function lunarMonthStarts(fromYear: number, toYear: number): readonly { lunarYear; lunarMonth; leap; solarStart; via }[]
  export function renderPersonalResultHtml(input: BirthInput, locale: AppLocale): Promise<string>
  export function renderBirthInputFields(locale: AppLocale): Promise<readonly { name: string; label: string }[]>
  export function regenerateTwiceWithReport(outDirA: string, outDirB: string): Promise<{ identical: boolean; diff: readonly string[]; stdout: string; report: ReadingRegenImpact }>
  export function findInternalCorrectionImports(rootDir: string): Promise<readonly { file: string; line: number }[]>   // apps/web/app·server·components
  // S4a 추가: KOREAN_BIRTHPLACES, CalendarInputSpec, calendarInput(3절)

test/acceptance/reading-accuracy-calendar/fixtures/   // TASK-0d
  base-dump.json, thai-source-table.json, kasi-lunar-months.json, korea-clock-boundaries.json, longitude-zi-boundaries.json
```

## 5. ADR-0080 2.2 사본(한국 시계 이력 표와 전환 규칙)

| startsAtWall | UTC 오프셋 | 표준 오프셋 | 서머타임 |
|---|---|---|---|
| 1912-01-01T00:00 | +09:00 | +09:00 | 아님 |
| 1948-06-01T00:00 | +10:00 | +09:00 | 예 |
| 1948-09-13T00:00 | +09:00 | +09:00 | 아님 |
| 1949-04-03T00:00 | +10:00 | +09:00 | 예 |
| 1949-09-11T00:00 | +09:00 | +09:00 | 아님 |
| 1950-04-01T00:00 | +10:00 | +09:00 | 예 |
| 1950-09-10T00:00 | +09:00 | +09:00 | 아님 |
| 1951-05-06T00:00 | +10:00 | +09:00 | 예 |
| 1951-09-09T00:00 | +09:00 | +09:00 | 아님 |
| 1954-03-21T00:00 | +08:30 | +08:30 | 아님 |
| 1955-05-05T00:00 | +09:30 | +08:30 | 예 |
| 1955-09-09T00:00 | +08:30 | +08:30 | 아님 |
| 1956-05-20T00:00 | +09:30 | +08:30 | 예 |
| 1956-09-30T00:00 | +08:30 | +08:30 | 아님 |
| 1957-05-05T00:00 | +09:30 | +08:30 | 예 |
| 1957-09-22T00:00 | +08:30 | +08:30 | 아님 |
| 1958-05-04T00:00 | +09:30 | +08:30 | 예 |
| 1958-09-21T00:00 | +08:30 | +08:30 | 아님 |
| 1959-05-03T00:00 | +09:30 | +08:30 | 예 |
| 1959-09-20T00:00 | +08:30 | +08:30 | 아님 |
| 1960-05-01T00:00 | +09:30 | +08:30 | 예 |
| 1960-09-18T00:00 | +08:30 | +08:30 | 아님 |
| 1961-08-10T00:00 | +09:00 | +09:00 | 아님 |
| 1987-05-10T02:00 | +10:00 | +09:00 | 예 |
| 1987-10-11T03:00 | +09:00 | +09:00 | 아님 |
| 1988-05-08T02:00 | +10:00 | +09:00 | 예 |
| 1988-10-09T03:00 | +09:00 | +09:00 | 아님 |

- 출처: IANA tz database `asia` 파일 `Zone Asia/Seoul`·`Rule ROK`(https://data.iana.org/time-zones/tzdb/asia).
- `koreaClockAt(date, time)` 은 그 벽시계 시각에 맞는 행을 찾아 `utc = wall − utcOffset` 로 셈한다.
- 시계가 앞으로 가서 없는 시각(예 1987-05-10 02:00~02:59, 1961-08-10 00:00~00:29)은 전환 직전 시기의 오프셋으로 읽고 `gap: true` 다.
- 시계가 뒤로 가서 두 번 있는 시각(예 1987-10-11 02:00~02:59, 1954-03-20 23:30~23:59, 서머타임이 끝나는 날 23:00~23:59)도 전환 직전 시기의 오프셋으로 읽고(앞의 순간) `overlap: true` 다.

## 6. ADR-0080 2.9·2.10 사본(바꾸기 전 덤프와 점검 표본)

2.9 바꾸기 전 덤프. 담는 것:
- 점검 표본마다: 유형 키, `readingFingerprint`, 네 기둥, 출생 순간(UT 밀리초, 시각 모름은 null), 수비학 값, 태국 요일 키.
- 여덟 요일의 행운 방향·피할 색.
- 1920~2030 음력 달마다 초하루 양력 날짜와 윤달 여부: 양력→음력과 음력→양력 두 방향으로 뽑는다.
- 언어마다 생년월일 입력 화면의 입력 칸 목록(칸 `name` 과 보이는 이름표).
- 유형 페이지 주소 목록.
- 부동소수 값은 1e-9 한도 비교, 정수·글자 값은 완전 일치다(ADR-0073 2.12).
- 테스트 계획 1절: `samples` 에는 점검 표본 1,200건과 함께 1.4·1.5 경계 표의 행 입력(`kcb-NN`·`lzb-NN`)도 넣는다.

2.10 점검 표본. `calendarAuditSample()` 은 i = 0…1199 마다:
- id `cal-<i 네 자리>`.
- 날짜: `1920-01-01 + floor(i × 40543 / 1200)` 일.
- 성별: i 짝수 `male`, 홀수 `female`.
- 출생 시각: i mod 4 가 3 이면 없음, 아니면 `k = i − floor(i / 4)` 로 두고 `((k × 7) mod 24)` 시 `((i × 13) mod 60)` 분.
- 출생지: i mod 5 가 4 이면 빈 출생지, 아니면 `KOREAN_BIRTHPLACES[floor(i / 5) mod KOREAN_BIRTHPLACES.length]`.
- 시각 아는 것 900·모르는 것 300·빈 출생지 240.

## 7. ADR-0080 2.4 사본 일부(ΔT)

- `deltaTSeconds` 는 Espenak·Meeus 다항식(NASA 일식 누리집 「Polynomial Expressions for Delta T」)이다. 1920~2030 구간 식만 쓰고 결과는 초 단위 실수다. 시계·네트워크를 읽지 않는 순수 함수다.
- `newMoonUt(k) = newMoonTt(k) − deltaTSeconds(year)`.
- 초하루 날짜는 `floor((newMoonUt + lunarDayOffsetMinutes(newMoonUt)) / 1일)` 의 날짜다.
