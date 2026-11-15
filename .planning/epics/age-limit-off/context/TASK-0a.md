# TASK-0a 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0a 가 따르는 승인본 원문을 옮긴 사본이고, TASK-0d·1·2 도 공통 절(2·3·4·5절)을 이 파일에서 읽는다. 인용 줄(`> `)은 원문 그대로다. 화면 문구·시각 값은 `brief.md` 4절(화면 명세·UXDR·DESIGN.md 사본)이 정본이다.

2026-11-15 S4a 재계획(CR d89091a 반영, PRD 재승인 4d4884f): 원본 해시를 새 승인본으로 바꾸고 결제 시작 행 관련 줄(1절 표, 2절 `PAYMENT_START_*`, 4절 표, 5절 ADR 표와 (자))만 새 원문으로 고쳤다. 다른 절의 인용은 두 승인본 사이에 글자가 같다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0036-age-gate-switch.md | 257b8fe1ab902b46f3a94df77fce4a7f9f783fa9 |
| epics/age-limit-off/test-plan.md | 349f8f58d34b8abb8a60d5305e9f534567b0c191 |
| epics/age-limit-off/ux/keys.md | a2a923ff15a858cff06c3491c6118dc9fdbeae81 |
| epics/age-limit-off/prd.md | 4d4884faff32445cb94d234d936de3da4baaeec6 |

## 1. 이 task 가 실제 값으로 채우는 것과 스텁으로 두는 것

S4a 가 정한 나눔이다(INDEX N절 「공용 값」). 여러 task 의 TC 머리 단언과 두 구현 task 가 함께 쓰는 값은 이 task 가 실제 값으로 둔다(`plan-qa-07`). 나머지 6절 심볼은 타입 기본값을 돌려주는 스텁이다.

| 파일 | 실제 값 | 스텁 |
|---|---|---|
| `apps/web/server/age-gate/age.ts` | `IsoDate`, `FEB29_BIRTHDAY`, `ageOnKst`, `isUnderMinAge` | `birthDateInputBounds`(`{ min: '', max: '' }`) |
| `apps/web/server/age-gate/age-gate-config.ts` | 타입·상수 전부(`AGE_GATE_ENV_NAMES`·`AGE_GATE_DEFAULTS`·`LEGACY_MIN_AGE`·`MIN_AGE_RANGE`) | `parseMinAge`(`{ value: 'default', invalid: false }`), `ageGateConfigFrom`(기본값·빈 invalid), `minAgeFor`(`null`) |
| `apps/web/server/age-gate/age-gate-source.ts` | - | `getAgeGateConfig`(`{ ko: null, en: 13 }` 고정, env 를 읽지 않는다) |
| `apps/web/server/age-gate/check.ts` | `BirthAgeCheck` 타입, `AGE_GATE_CHECKPOINTS`(5절 S4a 값을 확인해 채운다) | `checkBirthAge`(`{ ok: true }`). 이 task 는 어느 서버 경로에도 연결하지 않는다 |
| `apps/web/server/age-gate/notice.ts` | `UnderAgeMessages` 타입 | `underAgeNoticeText`(`''`) |
| `apps/web/server/age-gate/ux-key.ts` | `AGE_LIMIT_OFF_UX_KEYS` 전부 | - |
| `apps/web/server/legal/age-clause.ts` | `LEGAL_AGE_CLAUSE_EN`, `LEGAL_AGE_PHRASES`(5절 (사) 원문에서 뽑는다) | - |
| `apps/web/components/checkout/minor-notice.ts` | `MINOR_CANCEL_NOTICE_KO`(ko `ui.json` `paywall.minorsNote` 를 가리킨다) | `periodCheckoutMinorNotice`(`null`) |
| `apps/web/server/metrics/judgment-tally-source.ts` | `JUDGMENT_TALLY_READ_COLUMNS`(실제 칸 이름), 행 타입·포트 타입 | `getJudgmentTallySource`·`createD1JudgmentTallySource`·`createFileJudgmentTallySource`(빈 배열·빈 Set) |
| `apps/web/server/metrics/judgment-tally.ts` | `CHILD_AGE_LIMIT`, `PAYMENT_START_ROW_PRODUCTS`, `PAYMENT_START_MEASURABLE`(`false`), `JudgmentTallyResult` | `computeJudgmentTally`(기간과 0·0·0), `formatJudgmentTally`(`[]`) |
| `apps/web/scripts/ops/age-judgment-tally.ts` | - | 인자를 읽지 않고 종료 1 |
| `apps/web/lib/analytics/age-signal.ts` | `AGE_SIGNAL_PARAM_DENYLIST` | `ageSignalParamKeys`(`[]`) |

## 2. ADR-0036 6절 공개 API 시그니처

원본: ADR-0036 6절 (git_blob `257b8fe1ab902b46f3a94df77fce4a7f9f783fa9`)

> 경로 머리와 디렉터리 가정은 ADR-0016 6절과 같다. `AppLocale` 은 ADR-0014, `Clock`·`parseIsoWithOffset`·`formatKst` 는 ADR-0001, `kstDateKey` 는 ADR-0005, `Period`·`parsePeriod` 는 ADR-0018, `SmokeMarkerStore` 는 ADR-0031, `D1Database`·`sqliteD1()` 은 ADR-0001, `PeriodProduct`·`PeriodCheckoutBlockProps` 는 ADR-0006, `CheckoutScreenProps` 는 ADR-0029 6절이다. UX Key 는 `data-ux-key` 에 `ux.age_limit_off.<NN>.<element>` 를 단다.

```text
apps/web/server/age-gate/age.ts   // 순수. 서버·클라이언트 공용
  export type IsoDate = string   // 'YYYY-MM-DD'
  export const FEB29_BIRTHDAY: 'mar1'
  export function ageOnKst(birthDate: IsoDate, at: Date): number   // at 의 KST 날짜 기준 만 나이. 2월 29일 출생은 평년 3월 1일에 한 살
  export function isUnderMinAge(birthDate: IsoDate, minAge: number | null, at: Date): boolean   // minAge null 이면 false
  export function birthDateInputBounds(minAge: number | null, todayKst: IsoDate): { min: IsoDate; max: IsoDate }   // null 이면 max = todayKst. 숫자면 지금 규칙(14 자리에 minAge). 14 일 때 이 에픽 전 값과 같다

apps/web/server/age-gate/age-gate-config.ts   // 순수
  export type AgeGateLocale = 'ko' | 'en'
  export type MinAge = number | null   // null = 기준 나이 없음
  export interface AgeGateConfig { ko: MinAge; en: MinAge }
  export const AGE_GATE_ENV_NAMES: { readonly ko: 'AGE_GATE_KO'; readonly en: 'AGE_GATE_EN' }
  export const AGE_GATE_DEFAULTS: { readonly ko: null; readonly en: 13 }
  export const LEGACY_MIN_AGE = 14   // 이 에픽 전 기준. 꼴이 틀린 값과 ko·en 밖 언어판이 쓴다
  export const MIN_AGE_RANGE: { readonly min: 1; readonly max: 19 }
  export function parseMinAge(raw: string | undefined): { value: MinAge | 'default'; invalid: boolean }   // undefined·'' → 'default'(호출부가 AGE_GATE_DEFAULTS), 'off' → null, 1~19 정수 → 수, 그 밖 → { value: 14, invalid: true }
  export function ageGateConfigFrom(env: Readonly<Record<string, string | undefined>>): { config: AgeGateConfig; invalid: readonly ('AGE_GATE_KO' | 'AGE_GATE_EN')[] }
  export function minAgeFor(locale: AppLocale, config: AgeGateConfig): MinAge   // ko·en 은 config, 그 밖 LEGACY_MIN_AGE

apps/web/server/age-gate/age-gate-source.ts   // import 'server-only'. 시험의 모듈 대체 지점
  export function getAgeGateConfig(): AgeGateConfig   // process.env 를 요청마다 읽는다. invalid 이름마다 console.error('age_gate_invalid <이름>') 한 줄(값 없이)

apps/web/server/age-gate/check.ts   // import 'server-only'
  export type BirthAgeCheck = { ok: true } | { ok: false; reason: 'under_age'; minAge: number }
  export function checkBirthAge(input: { birthDate: IsoDate; locale: AppLocale; at: Date }, config?: AgeGateConfig): BirthAgeCheck   // config 를 빼면 getAgeGateConfig()
  export const AGE_GATE_CHECKPOINTS: readonly string[]   // 생년월일을 받는 서버 경로의 모듈 경로(개인 결과·궁합 초대 상대·그룹 참여). TASK-0a 가 모두 채운다. 각 경로는 이 함수만으로 나이를 판정한다

apps/web/server/age-gate/notice.ts   // 순수
  export interface UnderAgeMessages { underAge: string; underAgeMin: string }   // ui.json 의 그 언어판 값. underAgeMin 은 '{minAge}' 자리표시를 담는다
  export function underAgeNoticeText(minAge: number, messages: UnderAgeMessages): string   // minAge === 14 면 messages.underAge 그대로, 아니면 underAgeMin 에 숫자를 넣은 값

apps/web/server/age-gate/ux-key.ts
  export const AGE_LIMIT_OFF_UX_KEYS: {
    readonly underAgeNotice: 'ux.age_limit_off.01.under_age_notice'
    readonly ageClause: 'ux.age_limit_off.02.age_clause'
    readonly minorCancelNotice: 'ux.age_limit_off.03.minor_cancel_notice'
  }

apps/web/i18n/ko/ui.json · apps/web/i18n/en/ui.json   // 경로는 TASK-0a. 기존 underAge 키는 지우지 않는다
  underAgeMin   // ko '만 {minAge}세 이상만 결과를 볼 수 있어요. 생년월일을 다시 확인해 주세요.' / en 'Readings are only available for people aged {minAge} or older. Please check the date of birth.'

// 생년월일 폼 세 개(개인 결과 입력·궁합 초대 상대 입력·그룹 참여 입력, 컴포넌트 이름은 TASK-0a)
  props 에 minAge: number | null 을 더한다   // 서버 컴포넌트가 minAgeFor(locale, getAgeGateConfig()) 를 넘긴다. 날짜 칸 범위는 birthDateInputBounds, 브라우저 쪽 확인이 있으면 isUnderMinAge
  // 거절 안내 요소: 지금 underAge 요소 그대로 + data-ux-key=AGE_LIMIT_OFF_UX_KEYS.underAgeNotice, role="alert". 생년월일 칸 aria-invalid="true"

apps/web/server/legal/age-clause.ts   // 순수
  export const LEGAL_AGE_CLAUSE_EN = 'Children under 13 may not use this service.'
  export const LEGAL_AGE_PHRASES: { readonly ko: { forbidden: readonly string[] }; readonly en: { forbidden: readonly string[]; required: readonly string[] } }   // forbidden 은 TASK-0a 가 이 에픽 전 문서의 지우는·바꾸는 문장에서 뽑는다. en.required = ['under 13']
apps/web/i18n/legal/KR.ko.json   // 2.5 대로 나이 문장 삭제(ko 가 고를 수 있는 다른 판도 같다)
apps/web/i18n/legal/GLOBAL.en.json   // 2.5 대로 LEGAL_AGE_CLAUSE_EN. 그 문장 요소에 data-ux-key=AGE_LIMIT_OFF_UX_KEYS.ageClause

apps/web/components/checkout/minor-notice.ts   // 순수
  export const MINOR_CANCEL_NOTICE_KO: string   // luck-deep 결제 화면의 지금 미성년자 안내 글자 그대로
  export function periodCheckoutMinorNotice(product: PeriodProduct): string | null   // 'year-deep' 이면 MINOR_CANCEL_NOTICE_KO, 아니면 null
apps/web/components/checkout/CheckoutScreen.tsx   // CheckoutScreenProps 그대로. ko 의 minorNotice 값은 MINOR_CANCEL_NOTICE_KO. 그 요소에 data-ux-key=AGE_LIMIT_OFF_UX_KEYS.minorCancelNotice
apps/web/components/fortune-calendar/PeriodCheckoutBlock.tsx
  export interface PeriodCheckoutBlockProps { /* ADR-0006 칸 그대로 */ minorNotice?: string | null }   // 값이 있으면 description 바로 뒤, deliveryMethod 앞에 p(data-ux-key=minorCancelNotice, 본문 크기 muted)

apps/web/server/metrics/judgment-tally-source.ts
  export const JUDGMENT_TALLY_READ_COLUMNS: { results: readonly ['id', 'created_at', 'birth_date']; purchases: readonly ['product_id', 'target_id']; smoke_markers: readonly ['result_id'] }   // 칸 이름은 TASK-0a 가 실제 이름으로. 이 밖의 칸을 고르지 않는다
  export interface PersonalResultBirthRow { id: string; createdAt: Date; birthDate: IsoDate }
  export interface PaymentStartRow { product: string; targetId: string }
  export interface JudgmentTallySource {
    listPersonalResultBirths(): Promise<PersonalResultBirthRow[]>   // ADR-0018 listPersonalResults 와 같은 집합(궁합·그룹 상대 입력 없음)
    listPaymentStartRows(products: readonly string[]): Promise<PaymentStartRow[]>   // 그 상품의 구매 행 전부(결제 확인 전·환불 포함)
    listMarkedResultIds(): Promise<ReadonlySet<string>>   // ADR-0031 SmokeMarkerStore 와 같은 값
  }   // select 만. 쓰기 메서드가 없다
  export function getJudgmentTallySource(): JudgmentTallySource   // apps/web/lib/db/index.ts 의 store() 위
  export function createD1JudgmentTallySource(db: D1Database): JudgmentTallySource   // 시험은 sqliteD1()
  export function createFileJudgmentTallySource(dir: string): JudgmentTallySource

apps/web/server/metrics/judgment-tally.ts   // 순수
  export const CHILD_AGE_LIMIT = 14
  export const PAYMENT_START_ROW_PRODUCTS: readonly string[]   // ['luck-deep', 'year-deep']. luck-deep 은 결제 확인 전 행을 만들지 않는다(2026-11-15 TASK-0a 확인, PAYMENT_START_MEASURABLE)
  export const PAYMENT_START_MEASURABLE: boolean   // false. luck-deep 이 결제 확인 전 행을 만들지 않는다(2026-11-15 TASK-0a 확인, 2.8 CR). 판정 집계 명령이 paymentStartMeasurable 로 넘긴다
  export interface JudgmentTallyResult { period: Period; personalResults: number; childResults: number; childResultsWithPaymentStart: number | null }   // null = 잴 수 없음
  export function computeJudgmentTally(input: { results: readonly PersonalResultBirthRow[]; paymentStarts: readonly PaymentStartRow[]; marked: ReadonlySet<string>; paymentStartMeasurable: boolean }, period: Period): JudgmentTallyResult
  export function formatJudgmentTally(result: JudgmentTallyResult): string[]   // 2.8 의 넷 줄 + JSON 한 줄(record 'judgment_tally'). 생년월일·아이디·닉네임·표지 수 없음

apps/web/scripts/ops/age-judgment-tally.ts
  CLI 인자: --from <ISO 8601 + 오프셋> --to <ISO 8601 + 오프셋>   // 둘 다 필수. 출력 formatJudgmentTally. 종료 코드 0 성공, 1 실패

apps/web/lib/analytics/age-signal.ts   // 순수
  export const AGE_SIGNAL_PARAM_DENYLIST: readonly string[]   // 'birth_date' | 'birth_year' | 'age' | 'age_band' | 'under_age' | 'min_age'
  export function ageSignalParamKeys(params: Readonly<Record<string, readonly string[]>>): readonly string[]   // ANALYTICS_EVENT_PARAMS 가운데 denylist 낱말을 품은 키

scripts/smoke.mjs   // 기존 연기 시험. 한국어 만 14세 미만 거절 단계를 영어판 단계(2.4)로 바꾼다
  인자 --age-gate-en <off|N>   // 기본 13. off 면 영어판 거절 단계를 건너뛴다

// 시험(비인수, 필수 게이트)
apps/web/server/age-gate/__tests__/age-gate.test.ts
  it: 'age on kst birthday boundary' · it: 'age on kst feb29' · it: 'age gate config parse' · it: 'age gate invalid falls back to 14' · it: 'under age notice keeps legacy text at 14' · it: 'birth date bounds max today when off'
apps/web/server/metrics/__tests__/judgment-tally.test.ts
  it: 'judgment tally counts' · it: 'judgment tally output has period and three numbers only' · it: 'judgment tally source is read only'
apps/web/lib/analytics/__tests__/age-signal.test.ts
  it: 'analytics params carry no age key'
```

## 3. ADR-0036 2.1 나이 계산

원본: ADR-0036 2.1 (git_blob `257b8fe1ab902b46f3a94df77fce4a7f9f783fa9`)

> - 「만 N세」 는 생일 당일에 한 살 오른다. `ageOnKst(birthDate, at)` 는 `at` 의 KST 달력 날짜(ADR-0005 `kstDateKey` 와 같은 날짜)와 생년월일 `YYYY-MM-DD` 로 센 만 나이다. 실행기 시간대와 상관없다.
> - 2월 29일 출생은 윤년이 아닌 해에 3월 1일을 생일로 센다(`FEB29_BIRTHDAY = 'mar1'`). 민법 160조 3항(해당 날이 없으면 그 달 말일에 기간이 끝난다)대로 2월 28일이 끝난 다음 날 한 살 오른다. 2월 28일로 세는 것보다 하루 늦게 기준 나이에 닿아 거절 쪽으로 엄격하다. AC 픽스처는 2월 29일을 쓰지 않고 단위 시험 `age on kst feb29` 가 이 규칙을 본다.
> - 입력 검증의 `at` 은 제출을 받은 서버 시각(`Clock`, ADR-0001)이고 판정 집계의 `at` 은 결과의 만든 시각이다(PRD 2절 머리).
> - 미래 생년월일은 나이 판정 앞에서 지금 검증 그대로 거절한다. 나이 판정은 그 뒤에만 돈다.

## 4. 고정 문구와 Key

원본: ux/keys.md 2절 (git_blob `a2a923ff15a858cff06c3491c6118dc9fdbeae81`), ADR-0036 2.3·2.5·2.6.

| 상수 | 값 |
|---|---|
| `AGE_LIMIT_OFF_UX_KEYS.underAgeNotice` | `ux.age_limit_off.01.under_age_notice` |
| `AGE_LIMIT_OFF_UX_KEYS.ageClause` | `ux.age_limit_off.02.age_clause` |
| `AGE_LIMIT_OFF_UX_KEYS.minorCancelNotice` | `ux.age_limit_off.03.minor_cancel_notice` |
| `LEGAL_AGE_CLAUSE_EN` | `Children under 13 may not use this service.` |
| `LEGAL_AGE_PHRASES.en.required` | `['under 13']` |
| `MINOR_CANCEL_NOTICE_KO` | ko `ui.json` 의 `paywall.minorsNote` 값(S4a 가 본 글자: `만 19세 미만이 법정대리인 동의 없이 결제하면 본인이나 법정대리인이 계약을 취소할 수 있어요.`). 코드 글자가 정본이다(ADR-0036 2.6). 상수는 그 JSON 값을 import 해 두 글이 따로 바뀌지 않게 한다 |
| `CHILD_AGE_LIMIT` | `14` |
| `PAYMENT_START_ROW_PRODUCTS` | `['luck-deep', 'year-deep']`(상품 목록은 CR 뒤에도 그대로, ADR-0036 2.8) |
| `PAYMENT_START_MEASURABLE` | `false`(5절 (자), ADR-0036 2.8 CR 결과) |
| `AGE_SIGNAL_PARAM_DENYLIST` | `['birth_date', 'birth_year', 'age', 'age_band', 'under_age', 'min_age']` |

## 5. TASK-0a 확인 항목과 S4a 가 이미 본 Source 값

원본: ADR-0036 N절 「Source 를 읽지 못해 가정으로 둔 것」 표 (git_blob `257b8fe1ab902b46f3a94df77fce4a7f9f783fa9`)

> | PRD N절 확인 사항 | 이 ADR 의 자리 | TASK-0a 가 적을 것 |
> |---|---|---|
> | 만 14세 미만 거절 위치(브라우저·서버, 궁합·그룹 경로) | 2.3 `AGE_GATE_CHECKPOINTS` | 거절 지점 모듈 목록, 브라우저 쪽 확인 유무, 지금 오류 코드 |
> | 영어판 지금 기준 나이와 `underAge` 문구 | 2.3 `underAgeNoticeText` | ko·en `underAge` 지금 글자, `ui.json` 실제 경로 |
> | 연도 범위 끝 | 2.3 `birthDateInputBounds` | 지금 범위 규칙과 14 일 때 값 |
> | KST·2월 29일 | 2.1 | 지금 나이 계산 함수(있으면 대체) |
> | 스위치를 둘 곳·재배포 필요 여부 | 2.2 | 지금 런타임 값을 넣는 방법, 시크릿이 배포에 남는지, 폼 페이지 셋의 렌더 방식 |
> | `scripts/smoke.mjs` 거절 문구 | 2.4 | 지금 단계의 위치와 인자 꼴 |
> | 약관 판 번호·개정 공지·`legal-sentences.ts` | 2.5 | ko 가 고를 수 있는 판 파일 목록, 시행일 줄과 개정 공지 장치 유무, 지울 문장 원문과 `LEGAL_AGE_PHRASES.forbidden`, `legal-sentences.ts` 가 나이 문장을 담는지 |
> | 개인 결과 표의 생년월일·만든 시각, 상대 입력 저장 위치 | 2.8 | 칸 이름, 상대 입력이 결과 표에 섞이는지 |
> | luck-deep·year-deep 결제 시작 행 | 2.8 `PAYMENT_START_ROW_PRODUCTS`·`PAYMENT_START_MEASURABLE` | 확인됨(2026-11-15 TASK-0a): luck-deep 은 결제 확인 전 행을 만들지 않고 year-deep 은 만든다. 2.8 CR 결과대로 셋째 숫자는 잴 수 없음 |
> | `purchase_button_click` 이름·매개변수 | 2.7 | 운영 코드의 이름과 `product` 값(analytics-spec 과 다르면 명세를 고친다) |
> | 제출 뒤 주소에 생년월일이 실리는지 | 2.7 | 이동 주소 경로 조각 |
>
> 그 밖에: 이 에픽 전 만 14세 미만 거절 시험의 파일 목록(2.4), luck-deep `minorNotice` 의 지금 글자와 원천(2.6), year-deep 결제 화면을 통째로 견주는 fortune-calendar 시험 유무(2.6), 결과 화면에 만 14세 미만 문장이 있는지(2.3), main 의 CIC-0002 에 리포트 단계가 있는지(7절), 체크리스트 경로(2.9).

S4a 가 2026-11-15 epic root(`bf5ee444`)에서 본 값. TASK-0a 는 다시 확인해 `impl/TASK-0a.md` 와 PR 본문에 적고, 다르면 그 차이를 적는다.

- (가) 거절 지점. 나이 판정은 `apps/web/lib/parse.ts` 의 `MIN_AGE = 14`(97행)·`checkAge(date, today)`(105행) 하나다. `checkAge` 는 UTC 날짜(`getUTCFullYear` 등)로 센다(KST 가 아니다). 부르는 곳은 둘이다.
  - `apps/web/lib/birth-submit.ts` 의 `readForm`(25행). `submitReading`(56행, 개인 결과)·`submitMatch`(78행, 궁합 초대 상대)가 이 함수를 지난다. 거절이면 `{ ok: false, error: ui.errors.underAge 문구, errorField: 'date' }` 다.
  - `apps/web/server/groups/result-creator.ts` 의 `parseJoinInput`(51행, 그룹 참여). 거절이면 `null` 이고 `server/groups/group-actions.ts:147-148` 이 `{ status: 'error', code: 'invalid_input' }` 로 돌려준다. 그룹 참여 폼(`components/fortune-calendar/JoinForm.tsx`)은 그 오류에 `underAge` 문구가 아니라 서버 오류 문구(`06.join_error`)를 보인다.
  - 그래서 `AGE_GATE_CHECKPOINTS` 후보는 `apps/web/lib/birth-submit.ts#submitReading`·`apps/web/lib/birth-submit.ts#submitMatch`·`apps/web/server/groups/result-creator.ts#parseJoinInput` 셋이다(꼴은 `apps/web/test-support/smoke-marker.ts:140` 의 `경로#함수` 와 같다). `app/actions.ts` 의 `createReading` 등 서버 액션이 이 함수들을 감싸는지 확인한다. 브라우저 쪽 나이 확인은 S4a 가 찾지 못했다.
- (나) `underAge` 문구. ko `apps/web/i18n/ko/ui.json:379` 「만 14세 미만은 이용할 수 없어요. 보호자 동의를 확인할 방법이 없어서 만 14세 미만의 정보는 받지 않아요.」, en `apps/web/i18n/en/ui.json:379` 「This service isn't available to anyone under 14. We don't accept information from anyone under 14 without a way to confirm a guardian's consent.」. 둘 다 `errors.underAge` 키다. 다른 일곱 언어판에도 같은 키가 있다.
- (다) 날짜 칸. 개인·궁합 폼은 `apps/web/components/BirthForm.tsx` 하나이고 생년월일 칸은 숫자 글 칸(`maxLength={14}`, 110행)이라 `max`·연도 고르기가 S4a 가 본 범위에 없다. 그룹 참여는 `JoinForm.tsx`(91행 같은 꼴). 범위 규칙이 정말 없으면 `birthDateInputBounds` 는 값을 내기만 하고 폼에 쓸 자리가 없다고 적는다.
- (라) 오류 요소. `BirthForm.tsx:277-284` 의 `p#birth-error` 하나가 모든 오류를 그린다. `data-ux-key={uxKeys?.error}`, `role` 은 `uxKeys.error` 가 있을 때만 `alert` 다. 개인 결과 페이지(`app/[locale]/birth/page.tsx`)는 `uxKeys.error` 를 넘기지 않고, 궁합 초대 페이지(`app/[locale]/invite/[id]/page.tsx:93`)는 `ux.global_launch.03.partner_error` 를 넘긴다. 생년월일 칸은 이미 `aria-invalid={state.errorField === 'date'}` 다.
- (마) 연기 시험. `scripts/smoke.mjs:463-468` 이 `20150101` 을 넣고 `koUi.errors.underAge` 글을 찾는다. 인자 해석은 `scripts/smoke-lib.mjs` 의 `parseSmokeArgs` 다.
- (바) 이 에픽 전 만 14세 미만 거절 시험. `apps/web/lib/__tests__/parse.test.ts:27-39`(`checkAge` 를 `today = 2026-09-25T00:00:00Z` 로 부른다) 하나다. 인수 시험 경로에는 `underAge` 를 찾는 시험이 없고, `test/acceptance/epic-20261104/__golden__/form-errors.json` 은 `badDate` 만 담는다.
- (사) 약관 원문. 한국어 `apps/web/i18n/legal/KR.ko.json`(판이 여럿 들어 있다: 21·122행 「만 14세 미만은 이용할 수 없습니다. 만 14세 미만의 생년월일로는 결과를 만들지 않습니다.」, 241·385·512·638행 소제목 「만 14세 미만 아동」 과 그 아래 「만 14세 미만의 생년월일로는 결과를 만들지 않고 저장하지도 않습니다.」, 315·451·577·701행 「만 14세 미만 아동의 법정대리인도 같은 권리를 행사할 수 있습니다.」). 영어 `apps/web/i18n/legal/GLOBAL.en.json`(21행 「You must be at least 14 years old to use the service. We do not create results from the date of birth of anyone under 14.」, 134행 소제목 「Children under 14」 와 136행 「We do not create or store a result from the date of birth of anyone under 14.」, 207행 「The legal guardian of a child under 14 can use the same rights.」). 결제 취소 문장(KR 39·138·763·822행, GLOBAL 39·261행 「… without the consent of a legal guardian …」)은 나이 제한 문장이 아니라 남긴다. 판 고르기는 `apps/web/i18n/legal/editions.ts`, 영어 조항 사본 `global-en-clauses.json` 도 확인한다. `test/acceptance/open-to-unlock/support/legal-sentences.ts` 는 S4a 가 grep 한 범위에서 나이 문장을 담지 않았다.
- (아) 결과 표. `readings(id, nickname, input, created_at)`(`apps/web/migrations/0001_init.sql:12`)이고 생년월일은 `input` JSON 안이다. 궁합 상대(`submitMatch`)와 그룹 참여(`getResultCreator().create`)도 `saveReading` 으로 같은 `readings` 표에 행을 만든다. ADR-0018 `CONVERSION_SQL.results`(`server/metrics/conversion-source.ts:21`)는 `select id, created_at from readings` 라 상대 입력을 빼지 않는다. 그래서 판정 집계는 `matches.reading_b`(궁합 상대)와 그룹 참여로 들어온 결과를 따로 빼야 AC-age-limit-off-006 의 기대값(개인 결과 5)이 선다. 그룹 멤버 표 이름과 「그룹을 만든 사람」 과 「들어온 사람」 을 가르는 칸을 확인해 적는다. `JUDGMENT_TALLY_READ_COLUMNS.results` 는 `['id', 'created_at', 'input']` 꼴이 되고 SQL 은 `json_extract(input, '$.date')` 처럼 생년월일만 고른다(정확한 JSON 경로를 적는다).
- (자) 결제 시작 행. 확인됨, 멈추지 않는다. year-deep 은 `server/fortune-calendar/start-purchase.ts:111` 이 `createPendingPeriodPurchase` 로 결제 확인 전 행을 만든다. luck-deep 은 결제 확인 전 행을 만들지 않는다(2026-11-15 TASK-0a 첫 워커 확인: `server/global-launch/unlock-checkout.ts:4-6` 국내 갈래는 구매 기록을 만들지 않고, `lib/purchase.ts:153` 포트원 `prepare` 는 결제 아이디만 내며, `start-checkout.ts:50` `createPending` 은 엑심베이 갈래뿐이다). 이 사실로 CR(Product d89091a)이 ADR-0036 2.8·6절과 AC-age-limit-off-006·TC-age-limit-off-006 을 고쳤다: `PAYMENT_START_MEASURABLE = false` 를 두고 셋째 숫자는 「잴 수 없음」(`null`)이다. 결제 코드는 바꾸지 않는다. TASK-0a 는 이 확인을 `impl/TASK-0a.md` 에 그대로 옮겨 적기만 한다.
- (차) 결제 화면 미성년자 안내. `components/checkout/CheckoutScreen.tsx:53` 이 `minorNotice` 를 `p` 로 그리고 `components/checkout/checkout-page.tsx:196` 이 `ui.paywall.minorsNote` 를 넘긴다. year-deep 은 `components/fortune-calendar/PeriodCheckoutBlock.tsx`(지금 `minorNotice` 칸 없음). year-deep 결제 화면 문장·Key 순서를 통째로 견주는 fortune-calendar 시험이 있는지 확인한다.
- (카) CI. `.github/workflows/ci.yml` CIC-0002 에 JSON 리포터와 `ultra-acceptance-report` 업로드가 이미 있다(`if-no-files-found: ignore`, `retention-days: 14`). ADR-0036 7절대로 workflow 는 바꾸지 않는다.

## 6. 테스트 계획 1절 공통 규칙(요약 없이 필요한 줄)

원본: test-plan.md 1절 (git_blob `349f8f58d34b8abb8a60d5305e9f534567b0c191`). 전문은 `context/TASK-0d.md` 1절이다.

> - 머리 단언: 각 TC 가 쓰는 6절 상수는 그 TC 안에서 먼저 확인한다. 공통 머리에서 다른 task 가 채울 상수를 견주지 않는다.
> - 생년월일 픽스처(T0 기준): `B0` = `2026-10-21`(30일 전, 만 0세), `B13k` = `2012-11-21`(14번째 생일 하루 전, 만 13세), `B14` = `2012-11-20`(14번째 생일 당일, 만 14세), `B12e` = `2013-11-21`(13번째 생일 하루 전, 만 12세), `B13e` = `2013-11-20`(13번째 생일 당일, 만 13세), `B10` = `2016-05-17`(만 10세), `B30` = `1996-05-17`(만 30세), `BT` = `2026-11-20`(시험일 당일). … TC 는 쓰는 픽스처마다 `ageOnKst(픽스처, T0)` 가 위 나이인지 먼저 단언한다.

S4a 주: TC 머리 단언이 `ageOnKst` 를 부르고 TASK-1·TASK-2 가 함께 쓰므로 `ageOnKst`·`isUnderMinAge` 는 이 task 가 실제로 채운다.
