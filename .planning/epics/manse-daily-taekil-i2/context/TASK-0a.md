# TASK-0a 정본 사본

S4a 가 Product 정본에서 옮긴 사본이다. 정본이 바뀌면 이 사본이 낡는다. 아래 해시로 대조한다.

| 원본(Product) | git_blob |
|---|---|
| `decisions/adr/0081-date-tool-screens.md` 2.1·2.2·2.7·6·7절, N절 | `0c013a0137cf4e37d4a935547a292478e60a6350` |
| `epics/manse-daily-taekil-i2/analytics-spec.md` 1절 | `2631969a0cf0672587321b6485958b501457363b` |
| `epics/manse-daily-taekil-i2/test-plan.md` N절 | `9d2871b44b0242a6b0d95b05f2149d023c88d90f` |

## 1. ADR-0081 6절 공개 API 시그니처(원문)

경로는 앞 ADR 의 문서 기준이다. TASK-0a 가 실제 폴더에 맞추고 이름은 그대로 둔다. 기존 응답 타입에 필수 칸을 더하지 않으므로 응답을 통째로 견주는 기존 인수 시험은 깨지지 않는다.

```text
packages/engines/src/taekil/pick.ts   (고침)
  export interface TaekilOptions { from?: DateKey }   // 이 날보다 앞선 날을 고르지 않는다
  export function pickTaekil(input: BirthInput, purpose: TaekilPurpose, month: YearMonth, options?: TaekilOptions): TaekilResult
    // options 나 from 이 없으면 지금 결과와 같다. from 이 그 달보다 뒤면 picks 는 [] 이고 emptyReason 은 'no_pick'. from 이 없는 날짜면 { ok: false, error: 'invalid_month' }
  export function taekilMonthOptions(today: DateKey): readonly YearMonth[]   // 이번 달부터 열두 달 뒤까지 13개

packages/engines/src/manse-texts/index.ts   (고침)
  export interface RuleLine<K extends string> { key: K; text: string }
  export const MANSE_RULE_LINES: readonly RuleLine<'dst' | 'longitude' | 'midnight'>[]   // 이 순서로 3개
  export const MANSE_RULES_TEXT: string   // MANSE_RULE_LINES 의 text 를 ' ' 로 이은 값
  export function taekilRuleLines(purpose: TaekilPurpose): readonly RuleLine<'son' | 'purpose' | 'scope'>[]   // 이 순서로 3개
  export const TAEKIL_RULES_TEXT: string   // 목적 넷의 taekilRuleLines text 를 모두 담는다

packages/engines/src/date-tools.ts   (고침)
  // 기존 내보내기에 더한다: MANSE_RULE_LINES, taekilRuleLines, RuleLine, TaekilOptions, taekilMonthOptions

apps/web/lib/date-tools/entries.ts   (새 파일, 순수)
  export type DateTool = 'manse' | 'iljin' | 'taekil'
  export type DateToolPlace = 'home' | 'result'
  export const DATE_TOOL_ENTRIES: readonly { tool: DateTool; path: '/manse' | '/iljin' | '/taekil'; name: string; description: string }[]   // 만세력·오늘의 일진·택일 순
  export function dateToolHref(tool: DateTool): string   // publicPath('ko', path)
  export function koreanOnlyPath(pathname: string): boolean   // 접두어 없는 세 주소면 true. 진입 규칙이 이동 전에 본다

apps/web/lib/date-tools/birth.ts   (새 파일, 순수)
  export interface DateToolBirthDraft { year: string; month: string; day: string; time: string; place: string; gender: '' | 'female' | 'male' }   // 고르지 않은 값은 ''
  export type BirthDraftError = 'empty' | 'invalid_date' | 'future' | 'out_of_range'
  export function checkBirthDraft(draft: DateToolBirthDraft, today: DateKey): { ok: true; input: BirthInput } | { ok: false; error: Exclude<BirthDraftError, 'out_of_range'>; field: 'year' | 'month' | 'day' }
  export const DATE_TOOL_BIRTH_STORAGE_KEY = 'crossfate:date-tools:birth:v1'
  export function readStoredBirth(storage: Pick<Storage, 'getItem'> | null): DateToolBirthDraft | null   // 꼴이 틀리거나 예외면 null
  export function storeBirth(storage: Pick<Storage, 'setItem'> | null, draft: DateToolBirthDraft): void   // 예외를 던지지 않는다

apps/web/lib/date-tools/load.ts   (새 파일)
  export function loadDateTools(): Promise<typeof import('@crossfate/engines/date-tools')>   // 동적 import. 실패를 기억하지 않는다

apps/web/components/date-tools/DateToolScreen.tsx   (새 파일, 'use client')
  export type DateToolStatus = 'input' | 'loading' | 'input_error' | 'failed' | 'offline' | 'result'
  export function DateToolScreen(props: { tool: DateTool }): JSX.Element
    // 바깥 요소에 data-date-tool={tool} 과 data-status={DateToolStatus}. UX Key 는 화면 명세 4절의 ux.manse_daily_taekil_i2.01·02·03.* 를 단다

apps/web/components/date-tools/DateToolEntryList.tsx   (새 파일)
  export function DateToolEntryList(props: { locale: AppLocale; place: DateToolPlace }): JSX.Element | null   // ko 가 아니면 null. 입구마다 <a href data-date-tool-entry={tool}>
apps/web/components/date-tools/DateToolEntryTracker.tsx   (새 파일, 'use client')
  export function DateToolEntryTracker(props: { place: DateToolPlace }): null   // 같은 화면의 [data-date-tool-entry] 를 보고 두 입구 이벤트를 보낸다

apps/web/app/[locale]/manse/page.tsx · iljin/page.tsx · taekil/page.tsx   (새 파일)
  export function generateMetadata(props): Promise<Metadata>   // title·description·openGraph·alternates.canonical. alternates.languages 없음
  export default function Page(props): Promise<JSX.Element>    // locale 이 ko 가 아니면 notFound()

apps/web/server/seo/public-pages.ts   (고침)
  export type PublicPageKind = … | 'date_tool'   // key 는 date_tool:manse·date_tool:iljin·date_tool:taekil
  PAGE_KIND_LOCALES.date_tool = ['ko']

apps/web/lib/home/feature-entries.ts · apps/web/lib/i18n/language-links.ts   (고침, ADR-0078 이 들어온 빌드)
  FEATURE_ENTRIES 의 manseryeok·iljin·taekil: path '/manse'·'/iljin'·'/taekil', uxKey 'ux.crossfate_s3_design_md.01.feature_manseryeok'·'…feature_iljin'·'…feature_taekil'
  LOCALE_ROUTE_TABLE.ko 에 세 경로를 더한다

apps/web/lib/analytics/events.ts   (고침)
  AnalyticsEventParamMap 에 더한다:
    date_tool_open: { tool: DateTool }
    date_tool_result: { tool: DateTool }
    taekil_reason_view: {}
    taekil_reason_open: { purpose: 'move' | 'marriage' | 'opening' | 'contract' }
    date_tool_entry_view: { place: DateToolPlace }
    date_tool_entry_click: { place: DateToolPlace; tool: DateTool }

apps/web/test-support/manse-daily-taekil-i2.ts   (새 파일. 시험만 부른다)
  export function toBirthInput(draft: DateToolBirthDraft): BirthInput   // 화면과 같은 변환. 기대값을 엔진으로 직접 셈할 때 쓴다
  export function personalResultBranchTenGods(input: BirthInput): { year: TenGod; month: TenGod; day: TenGod; hour: TenGod | null }   // 기존 결과 계산을 불러 얻은 값
```

브라우저 시험은 시계 고정, 분석 요청 가로채기, 끊김, `/_next/static/` 스크립트 막기로 상태를 만든다. 화면을 연 뒤 스크립트를 막고 처음 「결과 보기」 를 누르면 `failed` 다. 끊고 누르면 `offline` 이다.

## 2. ADR-0081 2절 가운데 스텁이 지킬 것(원문)

2.1 주소와 언어:

- 공개 주소는 `publicPath('ko', …)` 가 내는 `/manse`·`/iljin`·`/taekil` 이다(ADR-0009·0021). PRD 와 UX 의 `/ko/manse` 표기는 한국어판 화면을 뜻한다. `/ko/manse` 로 들어온 요청도 같은 화면을 그리고 대표 주소는 `/manse` 다. 입구·사이트맵·대표 주소는 모두 접두어 없는 주소를 쓴다.
- 영어를 비롯한 다른 언어의 라우트는 없다. `/en/manse` 는 404 다. 화면의 「English」 링크는 `/en` 이다.
- 진입 규칙은 접두어 없는 주소를 영어 브라우저나 영어를 고른 쿠키에서 `/en{path}` 로 307 한다(ADR-0074 2.4). 그대로 두면 이 세 주소가 404 로 간다. 그래서 `koreanOnlyPath(pathname)` 이 참인 세 주소는 어느 언어 신호에서도 이동하지 않는다. 다른 경로의 규칙은 바꾸지 않는다.

2.2 입력과 계산(묶음 관련):

- 계산 묶음은 첫 화면 묶음에 넣지 않고 미리 받지도 않는다. 결과를 그리려 할 때 처음 받고, 받은 뒤에는 그 화면에서 다시 받지 않는다.
- 태어난 해의 하한과 상한을 화면에 따로 두지 않는다. 엔진의 판정이 정본이다.

## 3. 이벤트 여섯(analytics-spec 1절)

값은 셋뿐이다. `tool` 은 manse·iljin·taekil, `place` 는 home·result, `purpose` 는 move·marriage·opening·contract 다. 어느 이벤트에도 생년월일·태어난 시각·성별·출생지·고른 달·고른 날짜를 싣지 않는다.

| EVT | event-name | 매개변수 |
|---|---|---|
| EVT-manse-daily-taekil-i2-01 | `date_tool_open` | `tool` |
| EVT-manse-daily-taekil-i2-02 | `date_tool_result` | `tool` |
| EVT-manse-daily-taekil-i2-03 | `taekil_reason_view` | 없음 |
| EVT-manse-daily-taekil-i2-04 | `taekil_reason_open` | `purpose` |
| EVT-manse-daily-taekil-i2-05 | `date_tool_entry_view` | `place` |
| EVT-manse-daily-taekil-i2-06 | `date_tool_entry_click` | `place`, `tool` |

## 4. ADR-0081 7절 CI 체크(원문)

- CIC-0001 로컬 게이트(job `.github/workflows/ci.yml#cic-0001-local-gates`), 필수. 명령(로컬 게이트 `gates` 와 같은 순서·문자열):
  1. `corepack pnpm install --frozen-lockfile --prefer-offline`
  2. `corepack pnpm test --exclude '**/acceptance/**'`
  3. `corepack pnpm typecheck`
  4. `corepack pnpm --filter @crossfate/web lint`
  5. `corepack pnpm build`
- CIC-0002 인수 테스트(job `.github/workflows/ci.yml#cic-0002-acceptance`), 비필수. 명령: `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`

이 에픽은 새 CI 체크를 만들지 않고 workflow 도 바꾸지 않는다.

## 5. TASK-0a 가 확인할 것

ADR-0081 N절(원문):

1. `@crossfate/engines/date-tools` 를 클라이언트에서 지을 수 있는지와 그 묶음의 압축 크기.
2. 지지 십신 함수의 실제 이름과 ADR-0071 `computeManseTable` 이 그것을 부르는지.
3. 개인 운세 입력의 시간·곳·성별 값 꼴과 기존 검사 함수. 쓸 수 있으면 `checkBirthDraft` 가 부른다. `DateToolBirthDraft` 의 `time`·`place` 값은 그 입력의 선택지 값이다.
4. 진입 규칙 `entryRedirectLocation`·`resolveLocaleRoute` 가 있는 자리(`koreanOnlyPath` 를 둘 곳).
5. ADR-0076·0078·0080 의 코드가 시작 커밋에 있는지. `PAGE_KIND_LOCALES` 가 없으면 등록표 항목의 `paths` 에 한국어만 넣는다.
6. `MANSE_RULES_TEXT`·`TAEKIL_RULES_TEXT` 의 지금 글과 그것을 글자 그대로 보는 이전 증분 시험. 글이 바뀌면 화면 명세 3절의 규칙 글도 맞춘다.
7. `TrackOnFirstView`(ADR-0027)를 까닭 버튼과 입구에 쓸 수 있는지.

test-plan N절(원문): 스텁 task 가 개인 결과를 여는 고정 기록의 꼴(한국어·영어), 언어 쿠키 이름, 출생지 칸이 받는 값(서울·부산)을 시험 지원 파일에 적는다. QA 는 구현 코드를 보지 않아 이 셋을 확인하지 못했다.

## 6. S4a 가 Source 에서 이미 본 것(커밋 3454320c)

정본이 아니라 찾는 자리를 줄이려는 메모다. 코드로 다시 확인한다.

- `packages/engines/src/saju/ganzhi.ts:74` `branchTenGod(dayMaster, branch)` 의 음양은 정기 천간에서 온다(`branchPolarity`, 69행). `manse/table.ts:46` 은 정기 천간의 십신을 따로 셈한다. 뜻은 같고 함수가 둘이다.
- 언어 쿠키 이름은 `cf_locale` 이다(`apps/web/i18n/locale-route.ts`, `LOCALE_PREF_COOKIE`).
- `BirthInput` 은 `packages/engines/src/types.ts:35` 다. `place` 는 표시용이고 계산은 `lat`·`lon`·`tzOffsetMinutes`·`dstMinutes` 를 쓴다. 출생지 값은 나라 두 글자와 GeoNames 도시 아이디다.
- `apps/web/lib/parse.ts` 의 `parseBirthFields` 는 출생지가 없으면 서울 기준값을 넣는다. `parseDate` 는 1900~2100 밖을 null 로 낸다.
- ADR-0076·0077·0078·0080 의 코드는 시작 커밋에 있다.
