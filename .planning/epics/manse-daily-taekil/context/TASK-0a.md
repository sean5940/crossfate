# TASK-0a 정본 사본

워커는 Product 를 읽지 못한다. 아래는 이 task 가 따르는 원문 사본과 S4a 계획 세션이 Source 에서 본 값이다. 사본마다 원본 경로와 입력 매니페스트 `git_blob` 을 적는다.

## 1. ADR-0071 6절 공개 API 시그니처(원문)

원본: product/decisions/adr/0071-manse-iljin-taekil-engines.md (git_blob 51eb644eafb8c2e68920755a51eaba8784716db1). 경로와 기존 타입 이름은 ADR 문서 기준이다. 실제 이름은 3절 표가 정본이고 이름은 그대로 둔 채 경로·타입만 맞춘다.

```text
packages/engines/src/lunar/types.ts
  export type DateKey = string  // 'YYYY-MM-DD'. 기존 DateKey 가 있으면 그것을 다시 내보낸다
  export interface LunarDate { year: number; month: number; day: number; leap: boolean }

packages/engines/src/lunar/solar-to-lunar.ts
  export const LUNAR_TABLE_RANGE: { readonly from: DateKey; readonly to: DateKey }  // 1900-01-31 ~ 2100-12-31
  export function solarToLunar(date: DateKey): LunarDate | null  // 범위 밖·없는 날짜는 null
  export function isSonFreeDay(lunar: LunarDate): boolean        // day % 10 === 9 || day % 10 === 0

packages/engines/src/lunar/lunar-table.generated.ts
  export const LUNAR_MONTH_TABLE: readonly { startJdn: number; year: number; month: number; leap: boolean; days: 29 | 30 }[]

scripts/gen-lunar-table.mjs
  node scripts/gen-lunar-table.mjs <고정 원천 파일> > packages/engines/src/lunar/lunar-table.generated.ts

packages/engines/src/manse/types.ts
  export type ManseError = 'invalid_date' | 'out_of_range'
  export type Element = 'wood' | 'fire' | 'earth' | 'metal' | 'water'  // 기존 오행 타입이 있으면 그것을 쓴다
  export interface HiddenStem { stem: Stem; tenGod: TenGod }
  export interface ManseColumn {
    pillar: Pillar
    stemTenGod: TenGod | 'day_master'
    branchTenGod: TenGod
    hiddenStems: readonly HiddenStem[]   // 여기·중기·정기 순, 1~3개
  }
  export interface DaewoonRow { index: number; startAge: number; pillar: Pillar }
  export interface ManseTable {
    ok: true
    year: ManseColumn; month: ManseColumn; day: ManseColumn
    hour: ManseColumn | null             // 출생 시각 없음이면 null
    dayMaster: Stem
    elements: Record<Element, number>    // hour 가 null 이면 세 기둥으로 센다
    daewoon: { direction: 'forward' | 'backward'; rows: readonly DaewoonRow[] } | null  // rows 는 정확히 10
    daewoonMissingReason: 'no_gender' | null
    rules: string                        // 서머타임·경도 보정·야자시 처리 설명
    disclaimer: string                   // 오락·참고용 문장
  }
  export type ManseResult = ManseTable | { ok: false; error: ManseError }

packages/engines/src/manse/table.ts
  export const HIDDEN_STEMS: Readonly<Record<Branch, readonly Stem[]>>
  export function computeManseTable(input: BirthInput): ManseResult

packages/engines/src/iljin/daily.ts
  export const TEN_GOD_LABEL_KO: Readonly<Record<TenGod, string>>  // 비견·겁재·식신·상관·편재·정재·편관·정관·편인·정인
  export function todayKst(nowMs: number): DateKey                  // Asia/Seoul 자정 경계
  export interface DailyIljin {
    ok: true
    date: DateKey
    iljin: Pillar
    dayMaster: Stem
    relation: TenGod
    relationLabel: string
    text: string                         // DAILY_TEXTS[dayMaster][iljin.stem], relationLabel 을 포함한다
    disclaimer: string
  }
  export type DailyIljinResult = DailyIljin | { ok: false; error: ManseError }
  export function dailyIljin(input: BirthInput, date: DateKey): DailyIljinResult

packages/engines/src/taekil/pick.ts
  export type TaekilPurpose = 'move' | 'marriage' | 'opening' | 'contract'
  export type YearMonth = string         // 'YYYY-MM'
  export const TAEKIL_MAX_PICKS = 5
  export const TAEKIL_RULES: Readonly<Record<TaekilPurpose, { favored: readonly TenGod[]; sonFree: 'required' | 'preferred' }>>
  export interface TaekilDay { date: DateKey; lunar: LunarDate; sonFree: boolean; iljin: Pillar; relation: TenGod }
  export interface TaekilPick extends TaekilDay { relationLabel: string; reason: string }
  export interface TaekilMonth {
    ok: true
    purpose: TaekilPurpose
    month: YearMonth
    days: readonly TaekilDay[]           // 그 달의 모든 날
    picks: readonly TaekilPick[]         // 0~TAEKIL_MAX_PICKS, 모두 month 안
    emptyReason: 'no_pick' | null        // picks 가 비면 'no_pick'
    rules: string
    disclaimer: string
  }
  export type TaekilResult = TaekilMonth | { ok: false; error: ManseError | 'invalid_month' }
  export function pickTaekil(input: BirthInput, purpose: TaekilPurpose, month: YearMonth): TaekilResult

packages/engines/src/manse-texts/index.ts
  export const DAILY_TEXTS: Readonly<Record<Stem, Readonly<Record<Stem, string>>>>  // 100칸
  export const TAEKIL_REASON_TEMPLATES: Readonly<Record<TaekilPurpose, Readonly<Partial<Record<TenGod, { sonFree: string; plain: string }>>>>>
  export const MANSE_RULES_TEXT: string
  export const TAEKIL_RULES_TEXT: string
  export const DISCLAIMER_TEXT: string
  export function listAllTextTemplates(): readonly string[]

packages/engines/src/date-tools.ts
  export * from './lunar/solar-to-lunar'; export * from './manse/table'; export * from './iljin/daily'; export * from './taekil/pick'; export { listAllTextTemplates } from './manse-texts'
  export const MANSE_DAILY_TAEKIL_NEW_PATHS: readonly string[]   // 이 에픽이 더한 packages/engines 아래 경로

packages/engines/package.json
  "exports": { "./date-tools": "./src/date-tools.ts" } 한 줄 추가(2절 7)
```

> `Stem`·`Branch`·`Pillar`·`TenGod`·`tenGod`·`dayPillar`·`BirthInput`·`computePillars` 는 기존 이름을 불러 쓴다. `Stem`·`Pillar`·`TenGod` 가 `apps/web/server/fortune-calendar/` 에만 있고 패키지에 없으면 엔진 쪽 같은 뜻의 타입을 쓴다. 엔진에도 없으면 `packages/engines/src/manse/types.ts` 에 같은 이름으로 새로 둔다. apps 쪽 파일은 고치지 않는다.

## 2. ADR-0071 2절 중 TASK-0a 가 지키는 문단(원문 발췌)

원본 같은 파일(git_blob 51eb644eafb8c2e68920755a51eaba8784716db1).

> 1. 공용 음력 변환(`lunar/`). ... TASK-0a 가 기존 엔진에 음력 변환이 이미 있음을 확인하면 이 디렉토리는 그것을 다시 내보내는 얇은 층이 된다. 그때 새 표를 만들지 않는다(N절).

> 6. 기존 파일 불변. 새로 더하는 경로를 상수 `MANSE_DAILY_TAEKIL_NEW_PATHS` 에 적는다.

> 7. 내보내기. 네 모듈은 `packages/engines` 의 공개 진입점에서 새 이름으로 내보낸다. 진입점 파일에 export 줄만 더하는 것은 기존 파일을 고치는 일이라 하지 않는다. 대신 새 하위 경로 `@crossfate/engines/date-tools`(새 파일 `packages/engines/src/date-tools.ts`)를 package.json `exports` 에 더한다. package.json 의 `exports` 한 줄은 파일 목록 불변의 예외로 `MANSE_DAILY_TAEKIL_NEW_PATHS` 옆 주석에 적는다.

ADR N절 「TASK-0a 확인」 원문:

> - 기존 엔진이나 공용 파일에 음력 변환이 이미 있는지 확인한다. 있으면 `lunar/` 는 그것을 다시 내보내는 층이고 `lunar-table.generated.ts`·`scripts/gen-lunar-table.mjs` 는 만들지 않는다. 이 결과를 newyear-tojeong-ddi S3 엔지니어도 쓴다.
> - `computePillars`·`BirthInput`·대운 계산 함수의 실제 이름과 경로, 대운이 열 줄을 내는지, 지장간 표가 있는지 확인한다.
> - `Stem`·`Branch`·`Pillar`·`TenGod`·`tenGod`·`dayPillar` 가 `packages/engines` 에 있는지, apps 쪽 `calendar-math.ts` 에만 있는지 확인한다(6절 끝 문단).
> - `packages/engines/package.json` 이 `exports` 를 쓰는지 확인한다(2절 7).
> - 출생 입력의 기존 지원 범위(연도 하한·상한)를 확인해 `out_of_range` 경계로 쓴다.

## 3. S4a 가 Source(epic root 작업 트리)에서 본 값

TASK-0a 는 아래를 epic root 에서 다시 확인하고 `impl/TASK-0a.md` 확인 표에 그대로 옮기거나 다른 값으로 고쳐 적는다. 이 표가 테스트 계획 N절 「엔지니어 확인 요청」 1~6 의 답이 된다(TASK-0d 가 읽는다).

| 항목 | S4a 가 본 값 | 이 에픽의 쓰임 |
|---|---|---|
| 음력 변환 | `packages/engines/src/lunar/index.ts` 에 `solarToLunar(date: SolarDate, offset = 540): LunarDate`(계산식, 표 없음, 범위 밖이면 예외)·`LunarDate { year; month; day; leap }`·`jdnToSolar` 가 있고 루트 `index.ts` 가 `export * from "./lunar"` 로 내보낸다 | `lunar/solar-to-lunar.ts` 는 이 함수를 감싸는 얇은 층이다. `DateKey` 를 쪼개 넘기고 예외·범위 밖·없는 날짜는 `null` 로 바꾼다. `lunar-table.generated.ts`·`scripts/gen-lunar-table.mjs` 는 만들지 않는다. `lunar/types.ts` 의 `LunarDate` 는 `./index` 의 것을 다시 내보낸다 |
| `DateKey` | 패키지에 없다. `apps/web/server/fortune-calendar/kst-period.ts` 에만 있다 | `lunar/types.ts` 에 새로 둔다 |
| `BirthInput` | `packages/engines/src/types.ts`. 칸은 `date`('YYYY-MM-DD')·`time?`('HH:mm')·`gender?`('male' \| 'female')·`lat?`·`lon?`·`tzOffsetMinutes?`·`dstMinutes?`·`place?`. 시각 없음·성별 없음은 칸을 생략한다 | 테스트 계획 `birth(date, time?, gender?)` 의 칸 이름 |
| 기둥 계산 | `packages/engines/src/pillars.ts` 의 `computePillars(input): SajuPillars`(간지 글자 `'갑자'` 꼴, `hour: string \| null`)와 `sajuBirthPillars(input): SajuBirthPillars`(`Pillar` 꼴) | 만세력 네 기둥은 `sajuBirthPillars` 값을 옮긴다 |
| 보정 규칙 | 서머타임은 입력의 `dstMinutes` 만큼 걷는다(`julian.ts` `standardCivil`·`standardOffset`). 날짜로 서머타임 기간을 찾는 표는 없다. 경도 보정은 하지 않는다. `ZI_HOUR_RULE = "day_changes_at_00"`(23시대도 그날 일주, 시주는 그날 일간에서 자시) | `MANSE_RULES_TEXT` 가 이 셋을 밝힌다. 테스트 계획 `birth()` 는 `dstMinutes` 를 넣지 않으므로 보정 시각은 입력 시각 그대로다 |
| 간지 타입 | `packages/engines/src/saju/ganzhi.ts`: `STEMS`·`BRANCHES`(한글 글자 배열), `Stem`·`Branch` 는 글자 유니온(`'갑'`·`'자'`), `Pillar { stem: Stem; branch: Branch }`, `Element = '목' \| '화' \| '토' \| '금' \| '수'`, `stemElement`·`stemPolarity`·`branchElement`·`branchPolarity`, `dayPillar(year, month, day)`, `hourPillar(dayStem, hour)` | ADR 의 숫자 번호(0~9) 대신 글자 유니온을 그대로 쓴다. `Element` 는 기존 한글 유니온을 쓴다 |
| 십신 | `packages/engines/src/saju/tenGods.ts`: `TenGod` 는 한글 유니온(`'비견'`…`'편인'`), `tenGod(dayElement, dayPolarity, targetElement, targetPolarity)` | 새 모듈은 천간 두 개를 받는 내부 도우미로 감싼다. `TEN_GOD_LABEL_KO` 는 값이 키와 같은 한글 이름이다 |
| 대운 | `packages/engines/src/saju/luck.ts` 의 `luckPeriods(year, month, day, gender, { year, month }, count = 8, offset?)`(`fromAge`·`toAge`·`pillar`), `luckDirection(yearStem, gender): 1 \| -1`. `computeSajuBirth(input).raw.luck` 은 8줄, `raw.luckDirection` 은 `'forward' \| 'backward' \| null` | 기존 계산은 8줄을 낸다. 10줄은 `luckPeriods(..., 10, offset)` 으로 받거나 8줄 뒤를 60갑자로 이어 채운다(ADR 2절 2) |
| 지장간 표 | 엔진에 없다(`HIDDEN`·`지장간` 검색 0건) | `HIDDEN_STEMS` 를 테스트 계획 1절 `HIDDEN_STEMS_REF` 값으로 새로 둔다 |
| 오행 분포 | `computeSajuBirth(input).raw.elements`(`ElementCount`). 천간 오행과 지지 오행(`branchElement`, 본기 오행과 같다)을 센다. 합은 시각 있음 8, 없음 6 | 만세력 `elements` 는 이 값과 같아야 한다 |
| `package.json` exports | `"exports": { ".": "./src/index.ts" }` 를 쓴다 | `"./date-tools": "./src/date-tools.ts"` 한 줄을 더한다 |
| 지원 범위 | 엔진에는 연도 범위가 없다. 출생 입력 폼 `apps/web/lib/parse.ts` 51행이 1900~2100 해만 받는다 | `RANGE_FROM = '1900-01-01'`, `RANGE_TO = '2100-12-31'`. 이 밖은 `out_of_range` |
| 인수 시험의 엔진 import | 앞 에픽 인수 시험은 상대 경로(`../../../packages/engines/src/...`)로 부른다. 루트 `package.json` 에 `@crossfate/engines` 의존이 없다 | 인수 시험은 `packages/engines/src/date-tools` 를 상대 경로로 부른다 |
| KASI 키와 스크립트 | `apps/web/scripts/fetch-kasi-solar-terms.ts` 가 환경 변수 `KASI_SERVICE_KEY` 로 특일 정보 API 를 부른다. 키는 Keychain `ai-config/KASI_SERVICE_KEY` 에 있다 | 같은 자리에 음력 날짜 수집 스크립트를 더한다(4절) |
| 앞 시험의 export 확인 자리 | `apps/web/test-support/__tests__/adr-0033-exports.test.ts` 꼴 | 이 에픽은 새 경로 안에 둔다: `packages/engines/src/manse/__tests__/date-tools-exports.test.ts`(`MANSE_DAILY_TAEKIL_NEW_PATHS` 에 든다) |

## 4. KASI 음력 날짜 수집 스크립트

공개 기준값 고정 파일(테스트 계획 1절 `KASI_2027` 와 기준 표본의 일진·세차)을 사람이 받게 하는 스크립트다. 운영 코드·빌드·CI 는 부르지 않는다(ADR-0071 2절, 5절 References).

- 자리: `apps/web/scripts/fetch-kasi-lunar-days.ts`. 앞 스크립트 `fetch-kasi-solar-terms.ts` 와 같은 방식(환경 변수 `KASI_SERVICE_KEY`, `node` 로 실행)이다.
- 부르는 곳: 공공데이터포털 음양력 정보 `https://apis.data.go.kr/B090041/openapi/service/LrsrCldInfoService/getLunCalInfo`(양력 → 음력). 날마다 `solYear`·`solMonth`·`solDay` 로 한 번 부른다. 응답 칸 이름(`lunYear`·`lunMonth`·`lunDay`·`lunLeapmonth`·`lunIljin`·`lunSecha`·`lunWolgeon` 으로 알려져 있다)은 실제 응답으로 확인하고 다르면 `impl/TASK-0a.md` 에 적는다.
- 인자: `--months <YYYY-MM>[,<YYYY-MM>...]`(쉼표 목록, `YYYY-MM..YYYY-MM` 범위 허용)와 `--out <경로>`.
- 출력: JSON 배열. 날짜 차례로 한 줄에 `{ "date": "YYYY-MM-DD", "lunar": { "year", "month", "day", "leap" }, "iljin": "갑자", "secha": "갑자", "wolgeon": "갑자" }`. 간지는 한자를 뺀 한글 두 글자다(`갑자(甲子)` → `갑자`). 파일 머리 객체가 아니라 배열이고 출처는 각 줄이 아니라 함께 쓰는 `<out>.source.json`(`{ "source": "kasi-lrsr-getLunCalInfo", "fetchedAt": "<ISO>", "months": [...] }`)에 둔다.
- 시험: 응답 본문을 줄로 바꾸는 순수 함수(파서)를 따로 내보내고 네트워크 없이 그 함수를 시험한다(고정 응답 문자열 하나, 윤달 하나, 한자 괄호 떼기).
- 사람이 돌릴 명령은 INDEX 「사람 대기」 에 있다. 워커는 키를 읽지 않고 스크립트를 돌리지 않는다.

## 5. 테스트 계획 N절 「엔지니어 확인 요청」(원문)

원본: product/epics/manse-daily-taekil/test-plan.md (git_blob dc701e176a83341942bcd2b0d59fea6f4d3ffe7c).

> 1. `BirthInput` 의 날짜·시각·성별 칸 이름과 「시각 없음」·「성별 없음」 표기(1절 `birth`).
> 2. 기존 보정 규칙의 문서상 정의: 서머타임 기간 표, 경도 보정을 하는지와 그 분, `ZI_HOUR_RULE` 이 23시대의 일주·시주를 어떻게 정하는지. 고정 파일의 `corrected`·`expected` 가 이것으로 만들어진다.
> 3. 기존 대운 계산 함수 이름과 그것이 내는 줄 수, 기존 지장간 표와 오행 분포 값이 있는지(TC-002 가 무엇과 견줄지 정한다).
> 4. 기존 출생 입력의 지원 범위 `RANGE_FROM`·`RANGE_TO`(TC-003).
> 5. `@crossfate/engines/date-tools` 하위 경로를 쓸 수 있는지, 아니면 파일 경로로 import 하는지(1절 표).
> 6. `ganji` 가 기대는 `Pillar` 의 칸 이름(`stem`·`branch`)과 번호 차례(갑=0, 자=0)가 ADR-0005 와 같은지.

## 6. 스텁 기본값

스텁은 아래 값을 돌려준다. 인수 시험이 컴파일되고 assertion 으로 실패한다(red-first). ADR 이 값을 정한 상수는 처음부터 ADR 값이다.

| 심볼 | 스텁 |
|---|---|
| `computeManseTable`·`dailyIljin` | `{ ok: false, error: 'invalid_date' }` |
| `pickTaekil` | `{ ok: false, error: 'invalid_month' }` |
| `solarToLunar` | `null` |
| `isSonFreeDay` | `false` |
| `todayKst` | `''` |
| `listAllTextTemplates` | `[]` |
| `DAILY_TEXTS` | 100칸 모두 `''` |
| `TAEKIL_REASON_TEMPLATES` | 목적 넷 모두 `{}` |
| `MANSE_RULES_TEXT`·`TAEKIL_RULES_TEXT`·`DISCLAIMER_TEXT` | `''` |
| `MANSE_DAILY_TAEKIL_NEW_PATHS` | 이 task 가 더한 `packages/engines` 아래 경로 |
| `LUNAR_TABLE_RANGE` | `{ from: '1900-01-31', to: '2100-12-31' }` |
| `HIDDEN_STEMS` | 테스트 계획 1절 `HIDDEN_STEMS_REF` 값(아래) |
| `TEN_GOD_LABEL_KO` | 열 개 모두 키와 같은 한글 이름 |
| `TAEKIL_MAX_PICKS` | `5` |
| `TAEKIL_RULES` | 아래 ADR 2절 4 표 |

`HIDDEN_STEMS`(여기·중기·정기 순, 테스트 계획 1절 원문): 자 [임,계], 축 [계,신,기], 인 [무,병,갑], 묘 [갑,을], 진 [을,계,무], 사 [무,경,병], 오 [병,기,정], 미 [정,을,기], 신 [무,임,경], 유 [경,신], 술 [신,정,무], 해 [무,갑,임].

`TAEKIL_RULES`(ADR-0071 2절 4 원문 표):

> | 목적 | 좋게 보는 십신 | 손 없는 날 |
> |---|---|---|
> | move(이사) | 정인·편인·정재·식신 | 필수 |
> | marriage(혼인) | 정재·정관·정인 | 우선 |
> | opening(개업) | 식신·정재·편재 | 우선 |
> | contract(계약) | 정관·정인·정재 | 우선 |
