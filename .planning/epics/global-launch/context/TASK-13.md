# TASK-13 정본 사본

TASK-13 워커가 읽는 설계 원문 사본이다. 워커는 Product 저장소를 읽지 못한다. 원문과 다르면 원문이 이긴다. 사본마다 원본 경로와 S4a 입력 매니페스트의 `git_blob` 을 적었다.

## 1. ADR-0014 2절 해당 줄

원본: Product `decisions/adr/0014-english-locale-and-common-legal-edition.md`(git_blob `563cea94c4b8835ceafcb213f9ef76a2267cddfb`)

```
**결정**: 켜진 언어는 ADR-0021 `enabledLocales(env)` 하나만 읽고, 영어판 스위치 `isGlobalLaunchEnabled(env)` 는 `GLOBAL_LAUNCH === 'on'` 이고 en 이 켜진 언어일 때만 참이며, 진입 미들웨어는 그 스위치가 켜져 있을 때 로케일 없는 경로에서 `pickEntryLocale(acceptLanguage)` 가 `en` 을 고를 때만 같은 페이지의 `/en` 경로로 보내고(ko 는 이동 없음, ADR-0022), 약관 페이지는 로케일 en 이면 판 `GLOBAL.en` 을 고르고, 리포트·궁합 유료 항목·무료 결과 문장 원천은 끝 인자 `locale`(기본 `'ko'`)을 받는다.

- 로케일 켜기: `AppLocale = 'ko' | 'en'`. 켜진 언어 목록은 ADR-0021 `enabledLocales(env)`(환경값 `ENABLED_LOCALES`)만 정하고 이 ADR 은 다른 목록을 두지 않는다. 운영은 `ENABLED_LOCALES=ko,en` 이다. `isLocaleEnabled(locale, env?)` 는 `AppLocale` 이면서 ADR-0021 `isEnabledLocale` 이 참인지다.
- 스위치 둘: 영어판 스위치 `GLOBAL_LAUNCH`(값 `'on'`)는 첫 진입의 en 이동을 켜고, 판매 스위치 `GLOBAL_SALES`(값 `'on'`)는 접속 나라 판매·EU·영국 막기·엑심베이 결제를 켠다(ADR-0012 2절). 운영은 2026-11-01 부터 `GLOBAL_LAUNCH=on` 이고(ADR-0022) `GLOBAL_SALES` 를 켜는 배포가 엑심베이 채널 결제를 여는 배포다(ADR-0015 2절 6). `isGlobalLaunchEnabled(env)` 는 `GLOBAL_LAUNCH === 'on'` 이고 `enabledLocales(env)` 에 en 이 있을 때 참, `isGlobalSalesOpen(env)` 는 `GLOBAL_SALES === 'on'` 이고 `isGlobalLaunchEnabled(env)` 가 참일 때 참이다. 그래서 요청 처리 중에는 틀린 조합이 예외 없이 "꺼짐" 으로 읽힌다. 틀린 조합(`GLOBAL_LAUNCH=on` 인데 en 이 꺼짐, `GLOBAL_SALES=on` 인데 영어판 스위치가 꺼짐)은 `assertGlobalLaunchConfig(env)` 가 `GlobalLaunchConfigError` 로 던지고, ADR-0021 `parseEnabledLocales` 가 빌드에서 불리는 자리(`[locale]` 의 `generateStaticParams`)가 함께 부른다. 그래서 틀린 값으로는 빌드가 실패하고 운영에 나가지 않는다. 결제 진입 링크가 있는 정적 페이지가 판매 스위치를 읽으므로(ADR-0012 `paidEntryOpenForLocale`) 두 스위치는 빌드와 실행에 같은 값으로 넣는다(ADR-0015).
- 영어 화면 자체(문구·약관·리포트 로케일)는 en 이 켜진 언어이면 스위치와 상관없이 이 ADR 대로 그린다. 영어판 스위치를 꺼도 영어 화면은 ADR-0021 의 켜진 언어로 남고 첫 진입 이동만 꺼진다.
- 첫 진입 언어(`pickEntryLocale`, 순수 함수): 1) 헤더가 없거나 앞뒤 공백을 뗀 값이 빈 문자열이면 `ko` 2) 쉼표로 나눈 항목마다 언어 태그와 `q`(없으면 1, 0~1 밖이나 숫자가 아니면 그 항목을 버림)를 읽고 `q = 0` 항목은 버린다 3) 남은 항목이 없으면 브라우저 언어가 없는 것으로 보고 `ko` 4) `q` 가 가장 높은 항목, 같으면 헤더에 먼저 나온 항목이 브라우저 언어다 5) 그 태그의 첫 조각을 소문자로 바꿔 `ko` 이면 `ko`, 아니면 `en`.
- 진입 미들웨어(ADR-0022 결정을 이 ADR 이 받는다): 경로 첫 조각이 `ko` 도 켜진 로케일도 아닌 요청(로케일 없는 경로)에서 `pickEntryLocale` 이 `en` 을 고를 때만 `/en<경로>` 로 보낸다. 질의 문자열은 그대로 붙인다. 이동 응답에 `Vary: Accept-Language` 와 `Cache-Control: private, no-store` 를 단다. `ko` 를 고르면(브라우저 언어가 없거나 빈 값 포함) 이동하지 않고 요청을 그대로 넘겨 한국어 공개 주소가 rewrite 로 한국어 화면을 200 으로 그린다. 로케일이 있는 경로(`/en…`·`/ko…`)는 Accept-Language 를 보지 않고 그대로 넘긴다. 영어판 스위치가 꺼져 있으면 `pickEntryLocale` 을 부르지 않고 이동하지 않는다. en 이동 상태 코드는 ADR-0022 구현(main `f8a2b4f`)의 값 그대로다. 막는 나라 판정은 이 미들웨어보다 앞(Worker 진입점)이라 로케일 en 요청도 같은 차단 응답이다.
```

1절 제약: 한국어 공개 주소는 접두어 없는 경로이고 rewrite 가 안에서 `ko` 로 그린다(ADR-0021 2절 공개 경로, ADR-0022).

## 2. ADR-0014 6절 해당 시그니처

```text
apps/web/i18n/config.ts
  export type SwitchEnv = Readonly<Record<string, string | undefined>>   // 기본 process.env
  export function isLocaleEnabled(locale: string, env?: SwitchEnv): locale is AppLocale
  export function isGlobalLaunchEnabled(env?: SwitchEnv): boolean
  export function isGlobalSalesOpen(env?: SwitchEnv): boolean
  export class GlobalLaunchConfigError extends Error {}
  export function assertGlobalLaunchConfig(env?: SwitchEnv): void

apps/web/i18n/entry-locale.ts   // ADR-0022 구현(main f8a2b4f)이 있는 파일
  export function pickEntryLocale(acceptLanguage: string | null | undefined): AppLocale
  export function entryRedirectLocation(url: URL, acceptLanguage: string | null | undefined, globalLaunch: boolean): string | null
    // globalLaunch 가 false 면 null. 경로 첫 조각이 'ko' 이거나 켜진 로케일이면 null. pickEntryLocale 이 'ko' 면 null(ADR-0022). 'en' 이면 '/en' + 경로 + 질의 문자열
    // 호출부는 globalLaunch 에 isGlobalLaunchEnabled() 를 넘긴다
  export const ENTRY_REDIRECT_HEADERS   // { Vary: 'Accept-Language', 'Cache-Control': 'private, no-store' }

apps/web/components/global-launch/__tests__/locale-screens.tsx
  export interface LocalePageInput { page; locale; country; params?; salesOpen?: boolean }   // en 은 늘 켜진 언어로 렌더한다
  export interface EntryRequestInput { url: string; acceptLanguage?: string | null; cfCountry?: string; globalLaunch?: boolean }   // globalLaunch 기본 true
  export function entryResponseForTest(input: EntryRequestInput): Promise<Response | 'pass'>
    // 운영 Worker 진입점과 같은 순서로 막는 나라 판정 → withAccessCountryHeader → 진입 미들웨어(entryRedirectLocation)
```

N절: 지난 판 `enabledLocales()` 가 이 파일에 따로 있으면 걷고 ADR-0021 의 것만 남긴다.

## 3. ADR-0022 2절

원본: Product `decisions/adr/0022-korean-entry-no-redirect.md`(git_blob `f39cb17ad8a05ec3c74182c7e2cb8e69890bb39b`)

```
- `entryRedirectLocation`(`apps/web/i18n/entry-locale.ts`)은 `pickEntryLocale` 이 `ko` 를 고르면 `null` 을 낸다. 이동하지 않는다. 브라우저 언어가 없거나 비었을 때도 `ko` 라 이동하지 않는다.
- `en` 을 고른 접속만 지금처럼 `/en{경로}{질의}` 로 이동하고 응답 머리에 `Vary: Accept-Language` 와 `Cache-Control: private, no-store` 를 단다.
- 구현은 PR #273(main `f8a2b4f`)이고 2026-11-01 21:52 KST 운영 버전 fc5ddc44 로 나갔다.
```

## 4. ADR-0015 7절 job 환경 전제(요지)

원본: Product `decisions/adr/0015-global-launch-deployment.md`(git_blob `522e583dd740a6301a7dd494d8b967a2117a3ea1`). `ENABLED_LOCALES`·`GLOBAL_LAUNCH`·`GLOBAL_SALES`·`ALLOW_TEST_COUNTRY` 는 두 CI job 환경에 넣지 않는다. 그래서 CI 빌드는 en 이 꺼진 판(ADR-0021 기본 `['ko']`)이고 `assertGlobalLaunchConfig` 를 통과한다. 셋 가운데 일부만 넣으면 빌드가 실패한다. 시험은 env 객체를 넘기거나 `vi.stubEnv` 로 정하고 끝에서 되돌린다.

## 5. 테스트 계획 TC-global-launch-053

원본: Product `epics/global-launch/test-plan.md`(git_blob `9f5bd88ad4745a11f03224078e72ec9722f38c1f`). 전문은 `context/TASK-0e.md` 4절. TC-026·035·041 원문은 같은 파일 5절.

## 6. 이 세션이 Source(로컬 `epic/global-launch`, `92f0efe7`)에서 읽은 것

- `config.ts` `enabledLocales(env)`: `GLOBAL_LAUNCH=on` 이면 `ENABLED_LOCALES` 와 상관없이 en 을 더한다. `enabledLocalesBuildEnv` 는 `ENABLED_LOCALES` 와 켜졌을 때의 `GLOBAL_LAUNCH` 를 싣는다. `localePath` 는 스위치가 켜지면 ko 에 `/ko` 를 붙인다.
- `entry-locale.ts:53`: `enabledLocales({ GLOBAL_LAUNCH: "on" })` 로 켜진 로케일을 정한다. ko 에도 `/ko…` 를 낸다(main `f8a2b4f` 전 꼴).
- `lib/geo/entry-gate.ts:42`: `env.GLOBAL_LAUNCH === "on" && isDocumentRequest(request)` 일 때만 이동하고 상태 307.
- `enabledLocales()` 를 읽는 곳: `app/[locale]/layout.tsx:15`(`generateStaticParams`), 가이드 두 페이지, `server/seo/llms-txt.ts`·`sitemap-entries.ts`·`public-pages.ts`·`robots-rules.ts`, `server/guides/guide-redirects.ts`, `i18n/public-path.ts`.
