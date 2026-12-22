# TASK-1 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-1 이 따르는 설계·시험 원문의 사본이다. 계획 시점 Source 사실은 `context/TASK-0a.md` 5절에 있다.

## 1. ADR-0072 2절 부연 1~6 원문

원본: product/decisions/adr/0072-tojeong-ddi-calc-and-texts.md (git_blob 521a8de6e43751b6e231519070ba5a5950efa057)

1. 음력 표. 지원하는 해의 음력 달 머리(양력 날짜)·달 크기(29·30)·윤달 번호를 `LUNAR_YEAR_TABLE` 로 커밋한다. 지원하는 해는 1940~2030 이다(`SUPPORTED_YEAR_RANGE`). 2027 을 담고 AC-newyear-tojeong-ddi-005 의 1950~2027 출생과 AC-newyear-tojeong-ddi-002 의 1,000개 출생일을 담는다. 첫 구현 task 가 Source 에 음력 변환이 이미 있는지 먼저 본다(PRD N절 「음력 변환 한 벌」). 있으면 그것을 이 표의 출처로 쓰고 새 표를 만들지 않으며 범위가 모자라면 그 표를 넓힌다. 형제 에픽 manse-daily-taekil 도 같은 표를 쓰게 공개 이름을 `packages/engines/src/calendar/lunar.ts` 에 둔다. 표 값은 한국천문연구원 음양력 자료에서 한 번 옮겨 커밋하고 옮긴 날짜와 출처를 파일 머리에 적는다. 표를 만드는 스크립트가 KASI 를 부르면 등록부의 기존 키 `KASI_SERVICE_KEY` 를 쓰고 CI·운영에서는 부르지 않는다.
2. 간지. 해 간지는 보려는 해의 음력 해(설 기준)로 (해 − 4) mod 60 이다. 월건은 보려는 해 음력 달 번호의 월건 간지(갑·기년 병인월 시작 오호둔), 일진은 보려는 해 달력에서 그 음력 달·날에 대응하는 양력 날의 일진이다. 일진은 기준일 1900-01-31(갑진일)에서 날 수로 셈하고 시험이 공개 기준값의 일진과 견준다.
3. 세 수 표. 태세수·월건수·일진수는 천간수와 지지수를 더하는 꼴로 둔다(`TAESE_NUMBER`·`WOLGEON_NUMBER`·`ILJIN_NUMBER` 를 60 간지 키 상수로 펼쳐 커밋). 두 출처 이상으로 맞추는 일은 첫 구현 task 의 일이고 맞춘 출처 이름과 어긋난 간지와 고른 쪽을 표 파일 머리 주석과 테스트 계획(QA 몫)에 적는다. 세계일보 공개 예시(https://www.segye.com/newsView/20060927000592)는 기준 표본 하나로 둔다. 출처가 셋 이상의 간지에서 다르게 갈려 하나를 고를 근거가 없으면 N절 「상류 확인 요청」 1 로 멈춘다.
4. 괘 셈. 상괘 (세는 나이 + 태세수) mod 8, 중괘 (생월 날수 + 월건수) mod 6, 하괘 (생일 + 일진수) mod 3, 나머지 0 은 8·6·3 이다. 세는 나이는 보려는 해 − 음력 출생 해 + 1 이다. 양력 입력은 음력으로 바꾼 뒤 셈하고 바꾼 음력 날짜를 셈 근거에 담는다. 윤달 출생은 같은 번호의 평달로, 보려는 해의 그 달이 작은달이라 30일이 없으면 29일로 셈하고 대신 쓴 값을 `substitutions` 에 담는다(AC-newyear-tojeong-ddi-003). 보려는 해에 그 번호의 달이 윤달로만 있는 경우는 없다(평달은 늘 있다).
5. 입력 오류. 없는 날짜(양력 2월 30일·음력 13월·그해에 없는 음력 30일 출생이나 그해에 없는 윤달 출생), 보려는 해보다 늦은 출생, 지원하는 해 밖의 해는 괘 없이 `{ ok: false, error }` 를 낸다. 함수는 어떤 입력에도 던지지 않는다. 출생일이 출생 해의 음력 표에 없는 날이면 오류이고 보려는 해에 없는 날이면 대신 쓴다(4번)는 점이 다르다.
6. 띠 셈. 입춘 기준은 `SOLAR_TERM_TABLE` 의 입춘(입춘 절입 시각, KST) 이상이면 새 해 띠다. 출생 시각이 없고 입춘 당일이면 새 해 띠로 셈하고 `timeCheckNeeded: true` 를 단다. 설 기준은 출생일의 음력 해가 띠의 해다. 두 띠가 다르면 `split: true` 다. 삼재 단계는 기준마다 `SAMJAE_TABLE`(삼합 무리 넷 × 들·눌·날 해의 지지)로 셈한다. 2027(정미년)은 해묘미 띠만 날삼재다(A-newyear-tojeong-ddi-03).

ADR-0072 2절 8(원문): 수집. 함수는 입력을 저장하지 않고 D1·GA4·네트워크를 건드리지 않는다. 지표 이벤트는 이번 증분에 보내지 않고 이름만 analytics-spec 에 확정한다(PRD 4절).

## 2. ADR-0072 6절 engines 시그니처 원문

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

시험(비인수, 필수 게이트 CIC-0001 에서 돈다)
  packages/engines/test/calendar/lunar.test.ts
    it('달 머리 날 수 합이 다음 해 설까지의 날 수와 같다')
  packages/engines/test/newyear/no-clock.test.ts
    it('newyear 와 calendar 모듈은 시계를 읽지 않는다')          // ADR-0026 findClockReads
```

비인수 시험 위치는 저장소 관례대로 `packages/engines/src/calendar/__tests__/`·`packages/engines/src/newyear/__tests__/` 로 둔다(TASK-0a·TASK-1 N절).

## 3. ADR-0072 7절 CI 체크(요지 사본)

- CIC-0001(필수): `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`.
- CIC-0002(비필수): `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`.

## 4. 테스트 계획 TC 원문(TASK-1 tested-by)

원본: product/epics/newyear-tojeong-ddi/test-plan.md (git_blob 7359b36357d1044f3952ffe0093cc1d27171fd05)

공통 규칙(1절 발췌): 시험은 네트워크·KASI·GA4·D1 을 부르지 않고 시계를 읽지 않는다. 「던지지 않는다」 는 `expect(() => f(x)).not.toThrow()` 로 보고 반환 값을 따로 단언한다. 기준 표본 고정값은 `test/acceptance/newyear-tojeong-ddi/fixtures/newyear-reference.ts` 에 있다.

### TC-newyear-tojeong-ddi-001 기준 표본 30개 이상의 괘 번호와 셈 근거가 손으로 셈한 고정값과 표본마다 모두 같다
verifies: AC-newyear-tojeong-ddi-001; oracle: widget

- 전제: 고정값 파일의 `TOJEONG_REFERENCE_SAMPLES` 가 30개 이상이다. 표본은 아래를 모두 담는다. 세계일보 공개 예시 하나(그 기사의 보려는 해로, 지원하는 해 1940~2030 안), 양력 입력 10개 이상, 음력 입력 10개 이상, 보려는 해 달력에서 생월이 큰달(30일)인 표본 5개 이상과 작은달(29일)인 표본 5개 이상, 상괘 나머지가 0 인 표본·중괘 나머지가 0 인 표본·하괘 나머지가 0 인 표본 하나 이상씩. 표본 대부분은 보려는 해 2027 이고 2027 밖의 해를 둘 이상 담는다. 표본마다 입력과, 손으로 셈한 기대값(괘 상·중·하와 `key`, 세는 나이, 음력 출생 날짜, 양력에서 바꿨는지, 태세·월건·일진 간지 이름과 수, 일진의 양력 날짜, 생월 날수, 생일)을 담는다.
- 동작: 표본마다 `computeTojeongGua(input)` 을 부른다. 따로, 표본마다 기대값의 셈 근거 수로 PRD 2절 식(상 (나이+태세수) mod 8, 중 (생월 날수+월건수) mod 6, 하 (생일+일진수) mod 3, 0 은 8·6·3)을 시험 안에서 다시 셈한다.
- 관측 결과: 모든 표본이 `ok: true` 이고 `gua.upper`·`gua.middle`·`gua.lower`·`gua.key` 가 기대값과 같다. `basis.koreanAge`, `basis.lunarBirth`(year·month·day·leap), `basis.convertedFromSolar`, `basis.taese.ganji.label`·`basis.taese.number`, `basis.wolgeon.ganji.label`·`basis.wolgeon.number`, `basis.iljin.ganji.label`·`basis.iljin.number`·`basis.iljin.solarDate`, `basis.birthMonthDays`, `basis.birthDay` 가 표본마다 기대값과 같다. 다시 셈한 괘가 기대값의 괘와 같다(고정값 자체의 손셈 오류를 잡는다). 어긋난 표본은 표본 이름과 칸 이름을 실패 메시지에 낸다.

### TC-newyear-tojeong-ddi-002 출생일 2,000개 이상을 2027 로 두 번씩 셈하면 결과가 글자까지 같고 괘가 늘 144괘 안이며 셈 근거 칸이 비지 않는다
verifies: AC-newyear-tojeong-ddi-002; oracle: widget

- 전제: 출생일 두 묶음을 시험 안에서 정해진 규칙으로 만든다. 양력 묶음은 1941-01-01 부터 27일 간격으로 2026-12-31 이하인 날 전부(1,100개 남짓)다. 음력 묶음은 음력 해 1941~2026, 평달 1~12, 날 1~29 의 조합(29,928개)을 해·달·날 순으로 늘어놓고 첫 조합부터 29개마다 하나씩 고른 1,032개다. 날을 29 이하로 두어 모든 음력 달에 있는 날만 고른다. 난수를 쓰지 않는다.
- 동작: 출생일마다 `computeTojeongGua({ calendar, birth, targetYear: 2027 })` 을 두 번 부른다.
- 관측 결과: 두 결과의 `JSON.stringify` 가 출생일마다 같다. 모든 결과가 `ok: true` 다. `gua.upper` 는 1~8, `gua.middle` 은 1~6, `gua.lower` 는 1~3 의 정수이고 `gua.key` 는 `${upper}${middle}${lower}` 와 같으며 `ALL_GUA_KEYS` 에 든다. `ALL_GUA_KEYS` 는 겹치지 않는 144개이고 상 1~8·중 1~6·하 1~3 조합 전부와 같다. 결과마다 `basis` 의 모든 칸이 `null`·`undefined` 가 아니고, 수 칸은 유한한 정수이며, 간지 `label` 은 빈 문자열이 아니다.

### TC-newyear-tojeong-ddi-003 윤달 출생·없는 30일·없는 날짜·늦은 출생·범위 밖 해에 예외 없이 대신 쓴 값 표지나 입력 오류 표지가 나온다
verifies: AC-newyear-tojeong-ddi-003; oracle: widget

- 전제: 고정값 파일에 공개 기준값으로 고른 두 표본이 있다(AC-newyear-tojeong-ddi-003, ADR-0072 2절 4). 윤달 표본은 실제로 윤달이 있던 해(예: 2020 윤4월, 2023 윤2월)의 윤달 날 출생이다. 없는 30일 표본은 출생 해에는 큰달이고 2027 에는 작은달인 음력 달의 30일 출생이다. 두 표본 모두 음력 입력 하나와, 같은 날을 양력으로 넣은 입력 하나를 둔다.
- 동작: 아래 다섯 묶음의 입력마다 `computeTojeongGua` 를 부른다(보려는 해는 따로 적지 않으면 2027, AC-newyear-tojeong-ddi-003, ADR-0072 2절 5). (가) 윤달 표본의 음력·양력 입력. (나) 없는 30일 표본의 음력·양력 입력. (다) 양력 2월 30일, 음력 13월 1일, 출생 해의 그 달이 작은달인데 30일로 넣은 음력 출생, 그해에 없는 윤달 번호로 넣은 음력 출생, 달 0·날 0. (라) 보려는 해보다 늦은 출생인 양력 2028-03-01 과 음력 2028-01-01. (마) 지원하는 해 밖인 보려는 해 2031 과 1939(출생은 1990-05-05), 출생 해 1930(양력 1930-05-05).
- 관측 결과(AC-newyear-tojeong-ddi-003, ADR-0072 6절 `TojeongResult`): 어느 호출도 던지지 않는다. (가)는 `ok: true` 이고 `substitutions` 에 `{ kind: 'leap_month_as_regular', month: <그 달 번호> }` 가 있으며 `basis.birthMonthDays` 가 2027 의 같은 번호 평달 날수다. (나)는 `ok: true` 이고 `substitutions` 에 `{ kind: 'missing_day_as_last_day', month: <그 달>, from: 30, to: 29 }` 가 있으며 하괘가 29일과 그 날의 일진수로 셈한 값이다. (다)는 `{ ok: false, error: 'invalid_date' }`, (라)는 `{ ok: false, error: 'birth_after_target' }`, (마)는 `{ ok: false, error: 'year_out_of_range' }` 이고 (다)~(마)의 결과에는 `gua` 칸이 없다. 오류가 없는 표본(TC-001 의 표본 하나)은 `substitutions` 가 빈 배열이다.

### TC-newyear-tojeong-ddi-005 1950~2027 해마다 입춘·설 앞뒤 출생의 두 기준 띠가 공개 기준값으로 정한 띠와 같고 갈림·시각 확인 표지가 맞는 표본에만 붙는다
verifies: AC-newyear-tojeong-ddi-005; oracle: widget

- 전제: 고정값 파일의 `IPCHUN_SEOL_REFERENCE` 가 1950~2027 해마다 입춘 날짜와 절입 시각(한국 시각, 분 단위)과 설의 양력 날짜를 담는다. 입춘 시각의 시간대 규칙은 ADR-0033 `SOLAR_TERM_TABLE` 과 같게 옮기고 그 규칙을 파일 머리에 적는다.
- 동작: 해마다 아래 표본을 만들어 `computeDdi({ birth, birthTime?, targetYear: 2027 })` 을 부른다. 입춘 전날·입춘 다음 날(시각 없음), 입춘 당일 시각 없음, 입춘 당일 절입 시각 1분 전, 입춘 당일 절입 시각 그대로, 설 전날, 설 당일(양력 입력). 설 전날과 설 당일은 음력 입력(전해 12월 마지막 날, 1월 1일)으로도 한 번씩 넣는다. 2027 은 위 표본에 더해 2027-02-04·2027-02-05·2027-02-06 출생을 시각 없음으로 넣는다. 기대 띠는 시험 안에서 고정값으로만 정한다. 입춘 기준은 출생 시각(시각이 없고 입춘 당일이면 입춘 날짜)이 절입 시각 이상이면 그 해, 아니면 전해의 지지다. 설 기준은 출생 양력 날짜가 설 이상이면 그 해, 아니면 전해의 지지다. 지지는 `(해 − 4) mod 12` 다.
- 관측 결과: 모든 표본이 `ok: true` 이고 `ipchun.ddi.branch`·`seol.ddi.branch` 가 기대 띠와 같으며 `ddi.name` 이 `DDI_NAMES[branch]` 와 같다. `split` 은 두 기대 띠가 다른 표본에서만 `true` 다. `timeCheckNeeded` 는 입춘 당일이고 시각이 없는 표본에서만 `true` 다. 2027-02-04~2027-02-06 출생은 입춘 기준 양띠(지지 7), 설 기준 말띠(지지 6), `split: true` 다(입춘 2027-02-04, 설 2027-02-07, A-newyear-tojeong-ddi-04). 입춘 당일 1분 전 표본은 전해 띠, 절입 시각 그대로인 표본은 그 해 띠다.

### TC-newyear-tojeong-ddi-006 띠 12개와 해 지지 12개 조합 144개의 삼재 단계가 삼합 규칙 표와 같고 2027 에는 토끼·양·돼지띠만 날삼재다
verifies: AC-newyear-tojeong-ddi-006; oracle: widget

- 전제: 시험 안에 삼합 규칙 표를 따로 적는다(지지 번호 자 0 ~ 해 11). 신자진(8·0·4) 띠는 인(2) 들·묘(3) 눌·진(4) 날, 사유축(5·9·1) 띠는 해(11) 들·자(0) 눌·축(1) 날, 인오술(2·6·10) 띠는 신(8) 들·유(9) 눌·술(10) 날, 해묘미(11·3·7) 띠는 사(5) 들·오(6) 눌·미(7) 날이고 나머지는 `none` 이다.
- 동작: 띠 지지 0~11 과 해 지지 0~11 의 144 조합마다 `samjaeStage(d, y)` 와 `SAMJAE_TABLE[d][y]` 를 읽는다. 따로, 양력 2015-07-01 ~ 2026-07-01 해마다 7월 1일 출생(띠 열둘이 한 번씩, 입춘·설 기준 띠가 같다)을 `computeDdi({ birth, targetYear: 2027 })` 에 넣는다.
- 관측 결과: 144 조합 모두 두 값이 시험 안 표와 같다. 2027 계산에서는 띠 지지 3(토끼)·7(양)·11(돼지)만 `ipchun.samjae`·`seol.samjae` 가 `nal` 이고 나머지 아홉 띠는 `none` 이다. `DDI_NAMES[3]`·`DDI_NAMES[7]`·`DDI_NAMES[11]` 에 각각 「토끼」·「양」·「돼지」 가 든다.

## 5. 테스트 계획 5절 회귀 보존 원문

- fortune-calendar 의 기존 시험(올해 운세 글과 `listYearFortuneTexts`)이 그대로 green 이어야 한다.
- ADR-0033 `SOLAR_TERM_TABLE` 을 쓰는 기존 시험이 그대로 green 이어야 한다. 입춘 범위를 1940~2030 으로 넓히면(ADR-0072 N절 (2)) 기존 칸의 값은 바꾸지 않는다.
- 기존 음력 변환이 Source 에 있어 `calendar/lunar.ts` 가 그것을 다시 내보내면(ADR-0072 2절 1), 그 함수의 기존 시험이 그대로 green 이어야 한다.
- 이번 증분은 화면을 바꾸지 않아 기존 화면 시험과 첫 화면 스모크(`/`)가 그대로다.
