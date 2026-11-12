# context TASK-14 — ADR-0026 2.11·2.4 끝 줄과 6절 새 심볼 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-14·16 이 따르는 설계 원문의 사본이다. 원문과 다르면 원문이 이긴다. 6절의 나머지 시그니처는 `context/TASK-0a.md` 3절, 시험 도움 모듈 유형 분포 심볼은 `context/TASK-9.md` 3절이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0026-birth-only-timing-axes.md | f2c326d518d77e9ed613e6e786a653363521d5d1 | 2절(1절 Context 앞말 문단), 3절(2.4 끝 두 줄), 4절(2.11), 5절(6절 발췌), 6절(N절 2026-11-07 줄) |

2026-11-07 S4a 재계획에서 새로 썼다. ADR-0026 의 이 판은 Q-e2-e3-54-23-03 답 「시험 고치기」 를 받아 1절 앞말 문단, 2.4 의 운세 달력 줄, 2.11, 3절 Risks 두 줄, 6절 새 심볼을 더한 판이다. 시기 지표·E2·E3 식·경계 절차·KST 연도·유형 분포 결정은 앞 판과 같아 `context/TASK-0a.md`·`TASK-9.md`·`TASK-11.md` 의 발췌가 그대로 맞다.

## 2. ADR-0026 1절 Context (앞말 문단 원문)

결과 화면의 유형 이름은 지금 규칙대로 갈림이 5개 이상이면 앞말(예: 「그때그때 다른 구름을 딛는」)을 붙인다. Q-e2-e3-54-23-03 답 「시험 고치기」 대로 이 에픽은 앞말을 지우지 않고, 「같은 유형 이름」 은 앞말까지 포함한 화면에 보이는 이름을 뜻한다(UX-e2-e3-54-23-01 default, UXDR-0021 N절).

## 3. ADR-0026 2.4 (끝 두 줄 원문)

- 운세 달력 계산(ADR-0005 `computeWeeklyBasis(pair, week)`·`weeklyLine`·`yearFortune(person, year)`)은 이미 기간 키와 연도를 인자로 받아 시각을 읽지 않는다. 그래서 이 함수들의 시그니처는 그대로 두고, 앱과 시험이 기간 키를 `kstWeekKey(referenceTime)`, 연도를 `kstYear(referenceTime)` 로 만들어 넘긴다. 시험은 이 묶음을 `yearCalendarSnapshot`(6절) 하나로 부른다(AC-e2-e3-54-23-009·011).
- 기존 시험이 2026-09-06 고정에 기대던 곳은 시험 쪽에서 `REFERENCE_TIME_2026_09_06`(시험 도움 상수, 2026-09-06T00:00:00+09:00)을 인자로 넘겨 고친다(AC-e2-e3-54-23-009). 패키지 소스에는 이 날짜를 두지 않는다.

## 4. ADR-0026 2.11 (원문)

### 2.11 화면에 보이는 유형 이름과 앞말(Q-e2-e3-54-23-03 답 「시험 고치기」, REQ-e2-e3-54-23-001·011·014)

- 화면에 보이는 유형 이름 `shownTypeName` 은 앞말과 유형 이름을 지금 결과 화면이 잇는 꼴 그대로 이은 글이다. 앞말은 갈림 수가 `TYPE_NAME_PREFIX_MIN_SPLITS`(5) 이상일 때만 붙는다. 앞말 문장과 잇는 꼴은 바꾸지 않는다. 이 에픽은 앞말을 지우지 않는다(답 (b)).
- REQ-e2-e3-54-23-001·AC-e2-e3-54-23-001 의 「같은 유형 이름」 과 AC-e2-e3-54-23-018·019 의 화면 유형 이름은 `shownTypeName` 이다. 시험은 결과 페이지 `ux.result_expectation_gap.01.type_name` 요소 글을 `typeName(typeKey, locale)` 이 아니라 `shownTypeName` 과 견주고, 세 기준 시각 사이에서도 `shownTypeName` 을 견준다. 그 TC 의 관측 결과를 고치는 일은 QA 트랙 몫이다.
- 그래서 앞말을 붙일지 정하는 갈림 수도 기준 시각을 읽지 않는다. 갈림 수는 `splitCountOf(input: BirthInput)` 하나가 세고 기준 시각 인자가 없다. 셈 대상은 출생 입력만으로 나온 판정(유형·소축·성격 설명의 체계 사이 판정)이다. E2·E3 는 2.2·2.3 대로 기준 시각을 읽지 않으므로 그대로 센다. 지금 갈림 수가 올해 값(세운·개인년·지금 대운)으로 정해지는 판정을 함께 세고 있으면 그 판정은 세지 않는다. 그 판정을 세면 같은 출생 입력의 앞말이 해마다 붙었다 떨어져 REQ-e2-e3-54-23-001 이 서지 못한다. 기존 이용자가 없어 같은 기준 시각에서 앞말이 달라지는 결과를 이미 본 사람은 없다(PRD 5절).
- 앞말도 유형 이름의 일부라 2.5 의 금지 낱말을 따른다(UXDR-0021 N절). `TYPE_NAME_PREFIXES[locale]`(지원 로캘마다 쓰는 앞말 글 전체)가 `CURRENT_PHASE_WORDS` 에 0번 걸려야 하고 AC-e2-e3-54-23-014 의 검사 대상에 넣는다. 걸리는 앞말은 뜻을 지키며 다시 쓴다. 지금 ko 예 「그때그때 다른 구름을 딛는」 은 걸리지 않는다.
- 결과 읽기(ADR-0016 `buildResultReading`)는 화면 `type_name` 에 `shownTypeName` 을 그대로 그린다. 앞말을 화면 컴포넌트 안에서 따로 붙이는 곳이 있으면 이 함수 하나로 모은다. 유형 페이지·OG 이미지·궁합 결과가 앞말을 붙이는지는 지금 규칙 그대로이고 이 에픽이 바꾸지 않는다.
- 배포 전제 시험(AC-e2-e3-54-23-027)의 「유형 이름이 다른 사람」 도 `shownTypeName` 으로 센다(`countTypeChanges`). 앞말이 기준 시각에 따라 바뀌면 그 시험이 잡는다.

## 5. ADR-0026 6절 (새로 더해지거나 바뀐 심볼 발췌)

```text
packages/narrate/src/typeNames.ts   // 기존. 바뀌는 것만
  export function typeName(typeKey: TypeKey, locale: NarrateLocale): string   // 기준 시각 인자 없음. 앞말 없는 유형 이름
  export const TYPE_NAME_PREFIX_MIN_SPLITS = 5   // 갈림 수가 이 값 이상이면 앞말을 붙인다(지금 규칙 그대로)
  export const TYPE_NAME_PREFIXES: Readonly<Record<NarrateLocale, readonly string[]>>   // 로캘마다 쓰는 앞말 글 전체. AC-e2-e3-54-23-014 검사 대상
  export function typeNamePrefix(splitCount: number, locale: NarrateLocale): string | null   // splitCount < TYPE_NAME_PREFIX_MIN_SPLITS 면 null
  export function shownTypeName(typeKey: TypeKey, splitCount: number, locale: NarrateLocale): string
    // 결과 화면 type_name 요소 글. 앞말이 있으면 지금 화면이 잇는 꼴 그대로 앞말 + typeName, 없으면 typeName. 2.11

packages/axes/src/splits.ts   // 이름과 자리는 TASK-0a 가 지금 갈림 수 계산에 맞춘다
  export function splitCountOf(input: BirthInput): number   // 기준 시각 인자 없음. 출생 입력만으로 나온 판정의 체계 사이 갈림 수. 올해 값 판정을 세지 않는다. 2.11

apps/web/test-support/timing-sample.ts   // 시험 도움 모듈
  export interface TypeSnapshot { typeKey: TypeKey; typeName: string; shownTypeName: string; e2: E2Judgement; e3: E3Judgement }
    // typeName 은 앞말 없는 이름, shownTypeName 은 결과 화면 type_name 요소에 그리는 글(앞말 포함, 2.11)
  export function typeSnapshot(input: BirthInput, locale: AppLocale, referenceTime: Date): Promise<TypeSnapshot>
    // 운영 결과 읽기 경로(buildResultReading)를 그 기준 시각으로 돌려 유형 칸만 꺼낸다. 유형 칸이 기준 시각에 기대지 않는다는 것을 운영 경로로 본다
  export function countTypeChanges(sample: readonly { id: string; input: BirthInput }[], times: readonly Date[]): Promise<{ changed: readonly string[] }>
    // AC-e2-e3-54-23-001·027. 기준 시각 사이에 typeKey 나 shownTypeName 이 하나라도 다른 id 목록
  export interface YearCalendarSnapshot { yearText: string; week: WeekKey; weeklyLine: string; days: readonly DayEnergy[] }
  export function yearCalendarSnapshot(input: { person: BirthInput; pair: FortunePair }, locale: AppLocale, referenceTime: Date): YearCalendarSnapshot
    // AC-e2-e3-54-23-009·011. yearText = yearFortuneText(person, locale, referenceTime),
    // week = kstWeekKey(referenceTime), weeklyLine·days = ADR-0005 weeklyLine(computeWeeklyBasis(pair, week)) 와 그 days. 운세 달력 함수(ADR-0005)는 기간 키를 받아 시각을 읽지 않으므로 고치지 않는다
```

ADR-0027 6절 `ResultReading` 의 같은 판 주석 한 줄(blob 31054c6c314e17f3db0144ddbb12459267f0c0dd):

```text
  // 기존 유형 이름 칸(화면 type_name 이 그리는 글)은 ADR-0026 shownTypeName(typeKey, splitCountOf(input), locale) 값이다(앞말 포함, ADR-0026 2.11). 칸을 새로 더하지 않는다
```

## 6. ADR-0026 N절 TASK-0a 확인 목록에 더해진 것과 S4a 가 본 Source

- 원문 끝 부분: 「결과 화면 유형 이름 앞말을 붙이는 자리와 갈림 수를 세는 함수·그 입력(올해 값 판정을 세는지)과 앞말 글 전체(`TYPE_NAME_PREFIXES`), 앞말과 이름을 잇는 꼴.」 TASK-0a 는 이 줄이 생기기 전 판으로 머지됐다. 아래는 S4a 가 epic root `5d3cb744` 작업 트리에서 본 값이고 워커가 다시 확인한다.

| 항목 | S4a 가 본 값 |
|---|---|
| 앞말을 붙이는 자리 | `packages/narrate/src/typeNames.ts` `typeNameFor(key, mixedCount, locale)`(114-132행). `mixedCount < 5` 면 기본 이름 그대로 |
| 앞말 글 전체 | `pack(locale).types.mixedPrefixes`(언어별 `locales/<언어>/types.json`), 고르는 식은 `mixedPrefixes[mixedCount % mixedPrefixes.length]` |
| 잇는 꼴 | `fmt(pack(locale).types.mixedName, { prefix, name: base.name })` |
| 결과 읽기의 갈림 수 | `apps/web/server/result-view/result-reading.ts:71-74` `crossRead(computeAll(input, referenceTime))` 의 `splits.length` 를 `buildProfile` 이 받는다(`packages/narrate/src/profile.ts:198-199` `manySplits`·`typeNameFor(key, cross.splits.length, locale)`). `computeAll` 은 기준 시각의 올해 값을 담는 읽기다 |
| 기준 시각을 읽지 않는 읽기 | `computeBirthReadings(input)`(`packages/engines/src/index.ts:82`, 시기 필드를 뺀 출생 읽기). `computeAxes` 가 `crossRead(computeBirthReadings(input))` 를 쓴다(`packages/axes/src/index.ts:133-140`) |
| E2·E3 verdict | `crossRead` 가 `timingVerdict` 로 만든다. `kind` 가 `consensus`·`none` 뿐이라 갈림으로 세이지 않는다 |
| `FortunePair` | `apps/web/server/fortune-calendar/person-source.ts:28`(파일 머리 `import "server-only"`). `FortunePerson` 은 `{ birth, dayMaster }` 이고 운영 `toPerson` 은 `computeSajuBirth(input).raw.dayStem` 으로 일간을 읽는다 |
| 운세 달력 함수 | `computeWeeklyBasis(pair, week)`(`weekly-basis.ts:46`), `weeklyLine(basis)`(`weekly-content.ts:33`), `kstWeekKey(at)`(`kst-period.ts:45`), `yearFortuneText(input, locale, referenceTime)`(`packages/narrate/src/year.ts:13`) |
