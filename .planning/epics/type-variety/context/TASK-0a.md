# TASK-0a 문맥 사본

원본에서 옮긴 사본이다. 원본이 바뀌면 아래 해시와 견주어 낡았는지 본다.

- ADR-0079: `product/decisions/adr/0079-median-cuts-birth-cell.md`, git_blob `cb769b0b3b306751aeb715005553821f0004339f`(2.1·2.2·2.7·2.8·6절)
- 테스트 계획: `product/epics/type-variety/test-plan.md`, git_blob `8c0e7541f67edbc4f0f45d83df98a48730d3f64b`. 가르는 값 규칙의 셈(1.4)과 덤프가 읽는 표본 규칙(1.1, TC-011·012 전제)은 `context/TASK-0d.md` 에 있다.

## 1. 실제 이름 대응표

계획 세션이 에픽 시작 커밋 `3454320c` 의 코드를 읽고 적었다. ADR 6절과 다르면 이 표를 따르고 인자·반환의 뜻은 유지한다.

| ADR 의 이름 | 실제 | 비고 |
|---|---|---|
| `typeKeyOf(subAxes, cuts?)` | `packages/axes/src/keys.ts` `typeKeyOf(verdicts: readonly AxisVerdict[])` | 첫 인자는 판정 배열 그대로 둔다. 둘째 인자 `cuts?: DomainCuts` 만 더한다 |
| `domainValuesOf` 의 영역 셈 | `keys.ts` `domainAverage(verdicts, domain)` | A~D 는 소축 넷의 평균, E 는 `alignedTimingValue(subAxisValuesOf(items))`. ADR 2.1 과 같다 |
| 유형 키 글자 | `keys.ts` | 0 이상: A 발산, B 순환, C 속전, D 확장. 음: A 축적, B 축적, C 만전, D 심화. E 는 만기·조기 |
| `DomainId` | `packages/axes/src/types.ts` 에 이미 있다 | 새로 정의하지 않고 그것을 쓴다 |
| `TIMING_DOMAIN_SUB_AXES`·`alignedSubAxis`·`alignedTimingValue`·`TimingDirection` | `packages/axes/src/timing/sign.ts` | `subAxisValuesOf`·`timingDirectionOf` 도 여기 있다 |
| `computeAxes` | `packages/axes/src/index.ts` | `axesOfReadings(readings)` → `typeKeyOf(cross.verdicts)`. 반환 `{ subAxes, e2, e3, typeKey }` |
| `ddi.ts` 의 입춘 셈 | `packages/engines/src/newyear/ddi.ts` 비공개 `ipchunYear(solar, birthTime)` + `yearGanji(year).branch` + `DDI_NAMES` | 입력 검사는 `resolveBirth`. 표 밖 해는 `jieEntry` 가 태양 황경으로 셈한다 |
| `SolarDate` | `packages/engines/src/calendar/lunar` 의 타입 | `BirthInput` 은 `{ date: "YYYY-MM-DD", time?: "HH:MM", gender, lat, lon, tzOffsetMinutes, … }` 다 |
| 유형 묶음 컴포넌트 | `apps/web/components/result-layout/ResultBody.tsx` 의 `type_block` | 운영에서 그리는 곳은 `apps/web/app/[locale]/result/[id]/page.tsx` 하나다 |
| 결과 페이지 렌더 도움 | `apps/web/test-support/reading-calendar.ts` `renderPersonalResultHtml(input, locale)` | 시험용 로컬 D1 에 결과를 넣고 페이지를 그린다 |
| 옛 공유 행 만들기 | `apps/web/scripts/dump-reading-base.ts` 의 `share()`·`planShares()` | 비공개 함수다. 무작위 id 와 `created_at` 을 고정값으로 바꾸는 방식까지 같게 한다 |
| 시험 도움(앞 에픽) | `apps/web/test-support/reading-accuracy.ts` | `auditSample`·`resultSentences`·`readingFingerprintWith`·`blockNetwork`·`seedLegacyShares`·`openSharedResult`·`regenerateTwice` |
| `dump-readings.ts --sample` | 지금은 `audit` 만 받는다 | `type-variety-b` 를 더한다 |
| `tsx <경로>` | `node <경로>` | 저장소에 `tsx` 가 없다. TS import 경로에 `.js` 를 붙이지 않는다 |

패키지 의존은 한 방향이다: `engines` → `axes` → `match` → `narrate` → `apps/web`.

## 2. ADR-0079 원문

### 2.1 가르는 값(REQ-type-variety-001)

- 영역 값은 지금 유형 키 규칙 그대로다. A·B·C·D 는 그 영역 소축 넷의 산술 평균이고 E 는 ADR-0073 2.1 의 `alignedTimingValue` 다(dist.py 의 `dom` 묶음). 영역을 이루는 소축과 글자 문자열은 바꾸지 않는다. 함수 `domainValuesOf(subAxes)` 하나가 다섯 값을 낸다. 유형 키를 정하는 곳과 재생성 스크립트가 이 함수를 함께 쓴다.
- 가르는 값은 영역마다 두 칸이다.
  - `cut`: 글자를 가르는 문턱. 아래 「가르는 값 규칙의 셈」 이 끝났을 때의 값이다. 소수 열째 자리에서 반올림한 수다(ADR-0073 3절 Risks 의 기계 간 부동소수 끝자리 문제를 피한다).
  - `tieTo`: 영역 값이 `cut` 과 같을 때(차이 절댓값 1e-9 이하) 받는 쪽 `'positive' | 'negative'`. 어떤 `cut` 이든 점검 표본 A 의 그 영역 글자를 두 쪽 모두로 셈해(A~D 는 아래 글자 규칙, E 는 2.2 전체) 작은 글자 비율이 0.5 에 더 가까운 쪽을 고른다. 같으면 `'positive'` 다(지금 규칙 「0 이상이 양 글자」 와 같은 쪽). 출발 중앙값은 표본 값과 겹칠 수 있어 이 칸이 뜻을 가진다(영역 값이 소축 점수의 계단 값이다). 옮긴 값은 이웃한 두 값의 가운데라 점검 표본 A 에 같은 값이 없고, 두 쪽 비율이 같아 늘 `'positive'` 가 된다.
- 가르는 값 규칙의 셈(`deriveDomainCuts`, PRD 2절 「가르는 값 규칙」 과 같다). 점검 표본 A(2.8) 1,200건만 읽는다.
  1. 출발: 영역마다 `cut = roundCut(medianOf(값))` 이다. 중앙값은 정렬한 값의 가운데 둘(짝수 개)의 산술 평균이다. `tieTo` 는 위 규칙으로 정한다. 다섯 영역의 출발값을 모두 정한 뒤 2 로 간다.
  2. 차례: A→B→C→D→E 로 한 영역씩 본다. 다른 네 영역은 그 시점의 `cut`·`tieTo` 로 둔다. 앞 영역이 이 바퀴에서 옮겼으면 옮긴 값이다.
  3. 후보: 그 영역 값을 정렬해 이웃한 두 값의 차이가 1e-9 보다 클 때마다 `roundCut((작은 값 + 큰 값) / 2)` 를 후보로 둔다. 1e-9 이하 차이는 부동소수 끝자리로 보고 같은 값으로 친다. 후보마다 `tieTo` 를 위 규칙으로 정한다.
  4. 거르기: 그 후보를 넣은 상태에서 다섯 영역 모두 작은 쪽 글자의 비율이 0.45 이상(1,200건이면 540건 이상)인 후보만 남긴다. 건수로 견준다.
  5. 고르기: 지금 상태의 실효 유형 수를 `best` 로 두고 후보를 작은 값부터 본다. 후보의 실효 유형 수가 `best + 1e-9` 보다 크면 그 후보를 고르고 `best` 를 바꾼다. 끝까지 보고 고른 후보가 있으면 그 값으로 옮기고 없으면 그대로 둔다. 그래서 1e-9 넘게 늘리는 후보 가운데 가장 크게 하는 값이 뽑히고, 차이가 1e-9 이하면 같은 것으로 쳐 작은 값이 남는다.
  6. 끝: 한 바퀴 동안 옮긴 영역이 없으면 끝낸다. 옮길 때마다 실효 유형 수가 1e-9 넘게 늘고 후보가 유한해 반드시 끝난다.
- 실효 유형 수는 다섯 글자의 짝으로 센 2^H 다. 합하는 차례가 끝자리를 바꾸지 않게 유형 키를 정렬한 차례로 더한다. E 글자는 2.2 의 순서 전체로 정한다.
- 미리 잰 값(Q-type-variety-01 에 적힌 값이고 이 세션이 다시 재지 않았다): A 0.34375, B 0.1666666667, C 0.1770833333, D 0.28125, E -0.1232638889. 점검 표본 B 에서 가장 큰 유형 11.75%, 실효 유형 수 23.10, 작은 글자 비율 최저 42.7%, 32유형 모두 나옴. 구현은 이 숫자를 옮겨 적지 않고 규칙을 돌려 얻는다. 나온 값이 이와 다르면 셈이 이 절과 다른지부터 본다.
- 이 규칙의 한계는 둘이다. 3절 Risks 와 N절 「배포 뒤 사람이 확인할 것」 에도 둔다.
  - 여유가 거의 없다. 1920~2029년을 고르게 뽑은 12,000건에서는 가장 큰 유형이 12.01% 로 12% 를 조금 넘는다(중앙값이면 12.2%). AC-type-variety-001 은 점검 표본 B 1,200건으로만 판정한다.
  - 규칙과 0.45 하한을 고를 때 점검 표본 B 결과도 보았다. 하한이 0.46 이면 점검 표본 B 에서 12.17% 로 못 넘는다. 값은 A 로만 셈하지만 B 통과를 새 표본에서도 지켜진다는 증거로 읽지 않는다.
- 글자 규칙(A·B·C·D): 영역 값 `v` 가 `cut` 보다 크면 양 글자, 작으면 음 글자, 같으면 `tieTo` 쪽이다. 양 글자는 지금 「0 이상」 이 받는 글자다.
- 가르는 값은 생성 파일 `packages/axes/src/type-cuts.generated.ts` 의 상수 `TYPE_DOMAIN_CUTS` 에만 있다. 이 파일은 재생성 스크립트만 쓴다. 실행 코드는 표본을 읽지 않는다. 그래서 「실행 때 다시 재지 않는다」 가 코드 꼴로 선다.
- `typeKeyOf(subAxes, cuts = TYPE_DOMAIN_CUTS)` 는 둘째 인자를 받는다. 재생성 스크립트는 갓 잰 값을 이 인자로 넘기고 생성 파일을 읽지 않는다. 그래서 스크립트 출력이 커밋된 생성 파일에 기대지 않고 두 번 돌려도 같다(AC-type-variety-002).
- 바꾸기 전 규칙은 `ZERO_DOMAIN_CUTS`(모든 영역 `cut: 0`, `tieTo: 'positive'`)로 남긴다. 2.4 의 시기 보정 32 조건과 시험이 「옛 규칙」 을 이름으로 부를 때만 쓴다. 결과 화면이 쓰는 판은 하나다(REQ-type-variety-007).

### 2.2 시기 영역 글자(앞 에픽과의 맞춤)

- E 글자를 문턱으로만 가르면 앞 에픽의 두 약속과 부딪힌다. 문턱이 0 이 아니면 맞춘 소축이 모두 한쪽인데 평균이 문턱 반대편이라 반대 글자를 받는 사람이 생긴다. 문턱이 0 보다 작으면 모두 일찍 핌 쪽(0 미만)인데 만기형 글자를 받고, 0 보다 크면 그 거꾸로다(AC-reading-accuracy-fix-001 위반). 시기 제목이 0 을 기준으로 하고 유형 키가 다른 문턱을 기준으로 하면 유형 이름의 시기 조각과 시기 영역 머리말이 갈린다(ADR-0073 2.2 위반).
- 그래서 E 글자는 다음 순서로 정한다. 함수 `timingLetterDirection(subAxes, cut)` 하나다.
  1. `TIMING_DOMAIN_SUB_AXES` 의 맞춘 소축(`alignedSubAxis`)이 모두 0 이상이면 `'late'`.
  2. 모두 0 미만이면 `'early'`.
  3. 그 밖(부호가 섞임)은 `alignedTimingValue` 를 E 의 `cut`·`tieTo` 로 2.1 글자 규칙대로 가른다.
- 시기 제목 방향(ADR-0073 6절 `timingTitleDirection`)도 이 함수를 `TYPE_DOMAIN_CUTS.E` 로 부른다. 그래서 유형 키의 E 글자와 시기 제목과 시기 문장 맞추기(`reconcileTimingSentence`)가 늘 같은 값을 읽는다. 기존 `timingDirectionOf(aligned)` 는 지우지 않지만 제목·글자는 더 부르지 않는다.
- 부호가 섞인 사람만 문턱으로 갈리므로 E 의 실제 나뉨은 문턱만 쓸 때와 다르다. 그래서 2.1 의 셈도 E 의 비율·`tieTo`·실효 유형 수를 이 규칙 전체로 센다. PRD 2절 「가르는 값 규칙」 이 이 절을 그대로 가리킨다. E 의 작은 글자 비율이 40% 를 못 넘으면 AC-type-variety-001 이 서지 못하고 2.9 의 CR 길로 간다.

### 2.7 바꾸기 전 덤프

- 「바꾸기 전 빌드」 의 값은 이 에픽 epic root 커밋에서 한 번 뽑아 `test/acceptance/type-variety/fixtures/base-dump.json` 으로 커밋한다(ADR-0073 2.7 과 같은 방식). 뽑는 코드는 기존 공개 함수만 부르는 도움 모듈 `apps/web/test-support/type-variety-base.ts` 와 그것을 부르는 `apps/web/scripts/dump-type-variety-base.test.ts` 다. 이 시험 파일은 환경 변수 `TYPE_VARIETY_CAPTURE_BASE=1` 일 때만 돌고(`describe.skipIf`) 평소 게이트에서는 건너뛴다. TASK-0a 가 두 파일을 먼저 머지하고 epic root 커밋 worktree 에 두 파일만 옮겨 돌린다.
- 담는 것:
  - 점검 표본 B 마다 유형 키.
  - 사이트맵 주소 목록과 유형 페이지 주소 목록.
  - AC-type-variety-006 표본마다 개인 결과 페이지의 구획 이름 목록(순서대로)과, 모든 구획을 펼치고 반응 하나를 저장했을 때 `trackEvent` 가 받은 이벤트마다 이름과 매개변수 이름 묶음.
  - AC-type-variety-007 표본: 개인·그룹·궁합 공유 행(만들기 경로가 결과 저장소에 쓴 행 그대로).
- 표본 목록(6·7 의 입력)은 S3 QA 가 시험 계획에 고정하고 덤프 도움이 그 목록을 읽는다.

### 2.8 점검 표본 A·B

- B 는 ADR-0073 2.8 의 `auditSample()` 1,200건 그대로다. 같은 규칙이라 앞 에픽 덤프와 견줄 수 있다.
- A 는 새 규칙 `auditSampleA()` 1,200건이다.
  - 날짜: j = 0…1199 마다 `1920-01-01 + floor(j × 40177 / 1200) + 17` 일. B 의 날짜 간격이 33·34일이라 17일 밀면 A 와 B 의 날짜가 하나도 겹치지 않는다.
  - 성별: j 짝수는 `female`, 홀수는 `male`.
  - 출생 시각: j mod 4 가 1 이면 없음, 아니면 `((j × 11 + 5) mod 24)` 시 `((j × 17 + 3) mod 60)` 분. 시각을 아는 것 900건·모르는 것 300건이다.
  - 출생지: B 와 같은 서울.
- A 는 가르는 값을 정하는 데만, B 는 판정과 영향 보고에만 쓴다(PRD 2절). S3 QA 는 두 규칙을 시험 계획에 고정한다. 시험 도움 `auditSamplesDisjoint()` 이 겹침 0건을 본다.

## 3. ADR-0079 6절 공개 API 시그니처 원문

경로와 기존 이름은 앞 ADR 문서를 따랐다. TASK-0a 가 실제 이름으로 바꾸고 꼴(인자·반환)은 유지한다(N절). 기존 함수의 반환 타입에 필수 칸을 더하지 않는다. `typeKeyOf` 는 기본값이 있는 둘째 인자만 더해 기존 호출이 그대로 컴파일된다. 값이 바뀌어 깨지는 기대값은 재생성과 골든이 받는다(design-engineer-03). HTTP 응답 타입은 바꾸지 않는다.

```text
packages/axes/src/type-cuts.ts   // 새 파일. 순수 함수
  export type DomainId = 'A' | 'B' | 'C' | 'D' | 'E'
  export type DomainCut = { cut: number; tieTo: 'positive' | 'negative' }
  export type DomainCuts = Readonly<Record<DomainId, DomainCut>>
  export const DOMAIN_SUB_AXES: Readonly<Record<DomainId, readonly SubAxisId[]>>   // A1~A4, B1~B4, C1~C4, D1~D4, E 는 TIMING_DOMAIN_SUB_AXES
  export const ZERO_DOMAIN_CUTS: DomainCuts   // 모든 영역 { cut: 0, tieTo: 'positive' }. 옛 규칙
  export const CUT_TIE_EPSILON = 1e-9    // 같은 영역 값으로 치는 차이
  export const CUT_GAIN_EPSILON = 1e-9   // 실효 유형 수가 이보다 크게 늘어야 옮긴다
  export const CUT_MIN_MINOR_SHARE = 0.45   // 점검 표본 A 에서 다섯 영역 모두 지킬 작은 글자 비율
  export function domainValuesOf(subAxes: Readonly<Record<SubAxisId, number>>): Readonly<Record<DomainId, number>>   // A~D 평균, E 는 alignedTimingValue
  export function domainSideOf(value: number, cut: DomainCut): 'positive' | 'negative'   // 2.1 글자 규칙
  export function timingLetterDirection(subAxes: Readonly<Record<SubAxisId, number>>, cut: DomainCut): TimingDirection   // 2.2 순서
  export function medianOf(values: readonly number[]): number   // 짝수 개는 가운데 둘의 평균
  export function roundCut(value: number): number   // 소수 열째 자리 반올림
  export function deriveDomainCuts(sampleSubAxes: readonly Readonly<Record<SubAxisId, number>>[]): DomainCuts   // 2.1 가르는 값 규칙의 셈(중앙값에서 출발해 A→E 로 옮긴다). 인자·반환 꼴은 그대로다. 재생성 스크립트와 시험만 부른다
  export function domainLetterShares(keys: readonly TypeKey[]): Readonly<Record<DomainId, Readonly<Record<string, number>>>>   // 영역마다 글자별 비율
  export function effectiveTypeCount(keys: readonly TypeKey[]): number   // 2^H. 키를 정렬한 차례로 더한다

packages/axes/src/type-cuts.generated.ts   // 새 생성 파일. 재생성 스크립트만 쓴다
  export const TYPE_DOMAIN_CUTS: DomainCuts

packages/axes/src/keys.ts   // 기존. 바뀌는 것만
  export function typeKeyOf(subAxes: Readonly<Record<SubAxisId, number>>, cuts?: DomainCuts): TypeKey   // 기본값 TYPE_DOMAIN_CUTS. A~D 는 domainSideOf, E 는 timingLetterDirection

packages/axes/src/index.ts   // 기존. 다시 내보내기만 더한다
  export * from './type-cuts'; export * from './type-cuts.generated'
  export function computeAxes(input: BirthInput): AxesResult   // 그대로. typeKey 가 TYPE_DOMAIN_CUTS 를 따른다

packages/narrate/src/timing-reconcile.ts   // 기존(ADR-0073). 바뀌는 것만
  export function timingTitleDirection(axes: AxesResult): TimingDirection   // timingLetterDirection(axes.subAxes, TYPE_DOMAIN_CUTS.E)

packages/engines/src/newyear/ddi.ts   // 기존(ADR-0072). 더하는 것만
  export function ipchunDdiOf(birth: SolarDate, birthTime?: { hour: number; minute: number }): Ddi | null   // 입춘 기준 띠. 표 밖이면 null. computeDdi 의 ipchun.ddi 가 이 함수를 부른다

packages/engines/src/birth-cell.ts   // 새 파일. packages/axes 는 가져오지 않는다
  export const BIRTH_CELL_COUNT = 4392
  export const UNREACHABLE_BIRTH_CELLS: readonly number[]   // 2월 29일의 쥐·용·원숭이 밖 9칸 번호
  export type BirthCell = { month: number; day: number; dateIndex: number; ddiBranch: number; index: number }
  export function dateIndexOf(month: number, day: number): number   // 1/1 → 0, 2/29 → 59, 12/31 → 365. 없는 날이면 -1
  export function cellIndexOf(dateIndex: number, ddiBranch: number): number   // dateIndex × 12 + ddiBranch
  export function birthCellOf(birth: SolarDate, birthTime?: { hour: number; minute: number }): BirthCell | null
  export function allBirthCells(): readonly BirthCell[]   // 4,392칸, index 순. 2월 29일의 칸은 month 2·day 29

packages/engines/src/index.ts   // 기존
  export * from './birth-cell'

packages/narrate/src/birth-cell/index.ts   // 새 파일
  export type DateProfile = { prefix: string; sentence: string }
  export type DdiProfile = { suffix: string; sentence: string }
  export const DATE_PROFILES: readonly DateProfile[]   // 366, dateIndex 순. date-profiles/m01.ts ~ m12.ts 를 모은다
  export const DDI_PROFILES: readonly DdiProfile[]     // 12, 자부터 해까지
  export const CELL_BRIDGES: readonly (readonly string[])[]   // [month-1][ddiBranch], 12 × 12
  export const CELL_BASIS_TEXT: string    // 「이 유형은 태어난 날과 띠만으로 정한 것입니다.」
  export const CELL_IPCHUN_TEXT: string   // 「1월·2월에 태어난 분의 띠는 입춘을 기준으로 셈했습니다.」
  export const BIRTH_CELL_FORBIDDEN_WORDS: readonly string[]   // 사주·태국·별자리·수비학·네 체계·교차·입춘
  export type BirthCellText = { name: string; text: string }
  export function birthCellText(cell: Pick<BirthCell, 'month' | 'dateIndex' | 'ddiBranch'>): BirthCellText   // 2.4 엮기
  export type BirthCellView = { index: number; name: string; text: string; basis: readonly string[] }   // basis 는 [CELL_BASIS_TEXT] 또는 [CELL_BASIS_TEXT, CELL_IPCHUN_TEXT]
  export function birthCellView(input: BirthInput, locale: NarrateLocale): BirthCellView | null   // ko 밖이나 칸을 못 셀 때 null
  export function longestCommonRun(a: string, b: string): number   // 두 글의 가장 긴 같은 연속 구간 글자 수(Array.from 기준)

packages/narrate/src/index.ts   // 기존
  export * from './birth-cell'

apps/web/<유형 묶음 컴포넌트>.tsx   // 기존. 경로·이름은 TASK-0a(ADR-0016 type_block 을 그리는 것)
  // props 에 선택 칸 하나만 더한다: birthCell?: BirthCellView | null
  // 있으면 type_name 뒤에 p[data-birth-cell=name], p[data-birth-cell=text], p[data-birth-cell=basis], (1·2월) p[data-birth-cell=ipchun]
  // trackEvent 를 부르는 컴포넌트에는 넘기지 않는다

apps/web/<개인 결과 서버 페이지>   // 기존. 저장된 출생 입력으로 birthCellView(input, locale) 를 셈해 위 prop 으로 넘긴다

apps/web/scripts/regenerate-reading-data.ts   // 기존(ADR-0073 2.6). 바뀌는 것만
  CLI: tsx apps/web/scripts/regenerate-reading-data.ts [--check] [--report <json>] [--out-dir <디렉토리>] [--type-variety-base <json>] [--type-variety-report <json>]
    // 종료 코드는 그대로(0 성공, 1 --check 불일치, 2 시기 보정 32 조건 실패)
    // 표준 출력에 'TYPE_VARIETY_IMPACT sample=<n> typeKeyChanged=<r> letterChanged=A:<r>,B:<r>,C:<r>,D:<r>,E:<r> effectiveBefore=<x> effectiveAfter=<y> unreachableCells=9' 한 줄을 더한다
  export interface TypeVarietyImpact {
    sampleSize: number
    typeKeyChangedRatio: number
    letterChangedRatio: Readonly<Record<DomainId, number>>
    effectiveBefore: number
    effectiveAfter: number
    unreachableCells: number
    cuts: DomainCuts
    sitemapPathsUnchanged: boolean
    typePagePathsUnchanged: boolean
  }
  export function formatTypeVarietyImpactLine(impact: TypeVarietyImpact): string
  // READING_REGEN_OUTPUTS 에 'packages/axes/src/type-cuts.generated.ts' 를 더한다
  // regenerateReadingData 의 반환에 선택 칸 typeVariety?: TypeVarietyImpact 를 더한다(기존 칸은 그대로)

apps/web/scripts/dump-readings.ts   // 기존(ADR-0073 2.9). --sample 값 'type-variety-b' 를 더한다
  CLI: tsx apps/web/scripts/dump-readings.ts --sample type-variety-b --out <json>   // auditSample() 마다 typeVarietyFingerprint

apps/web/scripts/dump-type-variety-base.test.ts   // 2.7. TYPE_VARIETY_CAPTURE_BASE=1 일 때만 돈다
  // 쓰는 파일: test/acceptance/type-variety/fixtures/base-dump.json. baseCommit 칸은 환경 변수 TYPE_VARIETY_BASE_COMMIT 값

apps/web/test-support/type-variety-base.ts   // 2.7. 기존 공개 함수만 부른다(epic root 커밋에서 컴파일돼야 한다)
  export interface TypeVarietyBaseDump {
    baseCommit: string
    sampleB: readonly { id: string; typeKey: TypeKey }[]
    sitemapPaths: readonly string[]
    typePagePaths: readonly string[]
    resultPages: readonly { id: string; sections: readonly string[]; events: readonly { name: string; paramNames: readonly string[] }[] }[]
    legacyShares: readonly { kind: 'personal' | 'group' | 'compat'; id: string; rows: Readonly<Record<string, unknown>>[] }[]
  }
  export function resultPageObservation(input: BirthInput, locale: AppLocale): Promise<{ sections: readonly string[]; events: readonly { name: string; params: Readonly<Record<string, unknown>> }[]; html: string }>
    // 기존 시험의 결과 페이지 렌더 도움으로 그리고, 구획을 모두 펼치고 반응 하나를 저장하며 trackEvent 호출을 모은다
  export function sitemapPaths(): Promise<readonly string[]>
  export function typePagePaths(): Promise<readonly string[]>

apps/web/test-support/type-variety.ts   // 새 API 를 쓰는 시험 도움
  export const AUDIT_SAMPLE_A_SIZE = 1200
  export function auditSampleA(): readonly { id: string; input: BirthInput }[]   // 2.8 규칙
  export function auditSamplesDisjoint(): number   // A·B 사이 같은 입력 수. 0 이어야 한다
  export function loadTypeVarietyBaseDump(): Promise<TypeVarietyBaseDump>
  export function typeKeyWithoutBirthCell(input: BirthInput): TypeKey   // computeAxes(input).typeKey
  export function typeKeyFromResult(input: BirthInput): Promise<TypeKey>   // 운영 결과 읽기 경로(buildResultReading)의 유형 키
  export function findAxesImportsOfBirthCell(rootDir: string): Promise<readonly { file: string; specifier: string }[]>   // packages/axes/src 에서 birth-cell 을 가져오는 줄
  export function typeVarietyFingerprint(input: BirthInput): Promise<string>   // 유형 키·문장 코드·자기 칸 index·name·text 의 정렬 JSON
  export function birthCellOutput(input: BirthInput): BirthCellView | null   // birthCellView(input, 'ko')
  export function openSharedResult(kind: 'personal' | 'group' | 'compat', id: string, locale: AppLocale): Promise<{ typeKeys: readonly TypeKey[]; sentenceCodes: readonly string[]; birthCell: BirthCellView | null }>   // ADR-0073 같은 이름 함수에 birthCell 을 더한 판. 개인만 값이 있다
  // auditSample()·seedLegacyShares()·blockNetwork()·regenerateTwice() 는 ADR-0073 의 reading-accuracy.ts 것을 그대로 쓴다

test/acceptance/type-variety/fixtures/
  base-dump.json   // TypeVarietyBaseDump
```

`BirthInput`·`SubAxisId`·`TypeKey`·`AxesResult`·`TimingDirection`·`TIMING_DOMAIN_SUB_AXES`·`alignedSubAxis`·`alignedTimingValue`·`NarrateLocale`·`AppLocale`·`SolarDate`·`Ddi`·`buildResultReading` 은 기존 이름이다(ADR-0016·0026·0072·0073).

## 4. ADR-0079 N절에서 TASK-0a 로 넘어온 확인(원문)

- `keys.ts` 의 유형 키 함수 이름과 영역 묶음(A~D 소축 넷의 평균, E 는 `alignedTimingValue`)이 2.1 과 같은지. 다르면 `DOMAIN_SUB_AXES` 와 `domainValuesOf` 를 지금 셈에 맞춘다. 결정의 꼴(영역 값을 2.1 규칙의 문턱으로 가른다)은 그대로다.
- 시기 보정 단계(ADR-0026 2.6)의 32 유형 조건이 유형 키 함수를 부르는 곳. 2.6 대로 `ZERO_DOMAIN_CUTS` 를 넘기게 한다.
- `ddi.ts` 의 입춘 셈 자리와 `SOLAR_TERM_TABLE` 의 연도 범위(2.3).
- `type_block` 을 그리는 컴포넌트와 개인 결과 서버 페이지의 경로(ADR-0070·0078 뒤의 꼴). 결과 페이지 렌더 시험 도움의 이름.
- 사이트맵 주소 목록을 함수로 꺼내는 길(ADR-0032·0064).
- 결과·그룹·궁합 표와 OG 이미지 캐시에 유형 키·유형 이름을 저장하는 칸이 남았는지(ADR-0073 2.9 확인 결과를 다시 본다).

앞 다섯 가운데 넷은 1절 표가 답한다. 남은 것은 `SOLAR_TERM_TABLE` 의 연도 범위, 사이트맵 목록을 꺼내는 길, 유형 키·이름을 저장하는 칸이다. 32 유형 조건이 유형 키 함수를 부르는 곳은 `apps/web/scripts/calibrate-timing.ts` 의 `keysAt` 이고 TASK-1 이 고친다.
