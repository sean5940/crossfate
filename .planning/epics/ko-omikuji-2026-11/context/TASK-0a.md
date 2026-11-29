# context TASK-0a — ADR-0055 사본과 S4a 가 본 Source 사실

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0a 가 따르는 설계 원문 사본이다. 정본은 Product 쪽이고 아래 해시로 낡았는지 대조한다.

## 1. 출처

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0055-home-omikuji-entry-and-ga4-release.md | e78a672a94fa867a5e6c182b885b5e72d52e2aa5 |
| epics/ko-omikuji-2026-11/test-plan.md | 5f487794df3ab8ec82940ec947d623fbcbbdb150 |
| epics/ko-omikuji-2026-11/ux/keys.md | 5fe97f9d8af680a897a5b011bfefe65cfa827598 |

## 2. ADR-0055 결정 한 줄(원문)

> **결정**: `HomeDashboard` 가 `card_list` 바로 다음 형제로 새 컴포넌트 `HomeOmikujiEntry` 를 그리고, 이 컴포넌트는 `locale` 이 `ko` 일 때만 입구 안내 `p` 와 `HomeOmikujiEntryLink`(`<a href="/omikuji">`, 'use client') 하나를 내며, 링크는 수정 키 없는 누름에서 `trackEventThen('omikuji_entry_click', { placement: 'home' }, () => location.assign(href))` 로 넘긴 뒤 이동하고, 운영 빌드 진입 `release:build` 는 `GA4_MEASUREMENT_ID` 가 `measurementIdFromEnv` 꼴이 아니면 「빌드」 단계 실패로 멈춰 운영 판에 측정 ID 가 반드시 들게 한다.

## 3. ADR-0055 6절 공개 API 시그니처(원문)

```text
apps/web/components/home/omikuji-entry.ts   // 새 파일. 부수 효과 없음. 서버·클라이언트 공용
  export const HOME_OMIKUJI_ENTRY_LOCALES: readonly ['ko']
  export const HOME_OMIKUJI_ENTRY_UX_KEYS: Readonly<{ lead: 'ux.ko_omikuji_2026_11.01.omikuji_entry_lead'; link: 'ux.ko_omikuji_2026_11.01.omikuji_entry' }>
  export const HOME_OMIKUJI_ENTRY_PLACEMENT: 'home'
  export interface HomeOmikujiEntryCopy { lead: string; link: string }
  export const HOME_OMIKUJI_ENTRY_COPY_KO: HomeOmikujiEntryCopy
    // { lead: '생년월일 없이, 폰을 흔들어 하루 세 번 뽑는 오늘의 운세도 있어요.', link: '흔들어 오늘의 운세 뽑기' }. apps/web/i18n/ko/ 의 homeOmikujiEntry.* 와 같은 값
  export function homeOmikujiEntryHref(locale: AppLocale): string | null   // 'ko' → omikujiPath() ('/omikuji'), 그 밖 → null

apps/web/components/home/HomeOmikujiEntry.tsx   // 새 파일. 서버 컴포넌트(훅 없음)
  export interface HomeOmikujiEntryProps { locale: AppLocale; copy?: HomeOmikujiEntryCopy }   // copy 기본 HOME_OMIKUJI_ENTRY_COPY_KO
  export function HomeOmikujiEntry(props: HomeOmikujiEntryProps): JSX.Element | null
    // homeOmikujiEntryHref(locale) 가 null 이면 null.
    // 아니면 div(min-w-0) > p(data-ux-key=lead, 본문 14px muted keep-all) + HomeOmikujiEntryLink(href, data-ux-key=link) 텍스트 copy.link
    // 채움·테두리·그림자·화살표·아이콘·배지 없음. 높이 44 이상

apps/web/components/home/HomeOmikujiEntryLink.tsx   // 새 파일. 'use client'
  export interface HomeOmikujiEntryLinkProps { href: string; className?: string; children: React.ReactNode }
  export function HomeOmikujiEntryLink(props: HomeOmikujiEntryLinkProps): JSX.Element
    // <a href data-ux-key="ux.ko_omikuji_2026_11.01.omikuji_entry">. 왼쪽 단추·수정 키 없음이면 preventDefault 하고
    // trackEventThen('omikuji_entry_click', { placement: 'home' }, () => window.location.assign(href)). 넘기는 중 다시 누르면 무시.
    // 그 밖의 누름은 기본 동작(이벤트 없음). home_card_click 을 보내지 않는다

apps/web/components/home/HomeDashboard.tsx   // ADR-0023. 바뀌는 것만
  // 문서 순서 끝, card_list(ul) 바로 다음 형제로 <HomeOmikujiEntry locale={locale} /> 를 둔다. Props 는 그대로다

apps/web/lib/analytics/events.ts   // ADR-0024·0029·0035. 바뀌는 것만
  export interface AnalyticsEventParamMap { /* 기존 그대로 */
    omikuji_entry_click: { placement: 'home' } }
  ANALYTICS_EVENT_PARAMS: omikuji_entry_click → ['placement']
  ANALYTICS_EVENT_PARAM_VALUES: omikuji_entry_click.placement → ['home']

apps/web/lib/copy/haeyo.ts   // ADR-0019·0035. listKoreanScreenSentences 출처에 HOME_OMIKUJI_ENTRY_COPY_KO 두 문구를 더한다

apps/web/scripts/release/measurement-id-check.ts   // 새 파일. 순수(파일 읽기는 인자로 받은 경로만)
  export class ReleaseBuildEnvError extends Error { readonly variable: 'GA4_MEASUREMENT_ID'; readonly reason: 'missing' | 'malformed' | 'not_in_bundle' }   // message 에 값을 싣지 않는다
  export function assertReleaseMeasurementId(env: Readonly<Record<string, string | undefined>>): string
    // measurementIdFromEnv(env) 가 null 이면 throw ReleaseBuildEnvError(missing|malformed), 아니면 그 ID
  export function bundleHasMeasurementId(outputDir: string, measurementId: string): Promise<boolean>
    // outputDir 아래 클라이언트 정적 산출물(.js)에 그 문자열이 하나라도 있으면 참
  // release:build(ADR-0043 2.9)가 빌드 직전에 assertReleaseMeasurementId, 빌드 뒤에 bundleHasMeasurementId 를 부르고 거짓이면 throw ReleaseBuildEnvError(not_in_bundle). 실패 단계는 「빌드」
  // REQUIRED_BUILD_ENV 에 'GA4_MEASUREMENT_ID' 가 들어 있어야 한다(없으면 더한다)

integration_test/acceptance/ko-omikuji-2026-11/home-baseline.ts   // 시험 도움 모듈(테스트 파일 꼴이 아니다). QA 작성 task 소유
  export interface HomeBaseline {
    sourceCommit: string
    locales: Readonly<Record<AppLocale, { cards: readonly { key: string; text: string; href: string }[]; readingCountPresent: boolean; links: readonly string[] }>>
  }
  export function dumpHomeBaseline(locale: AppLocale): Promise<HomeBaseline['locales'][AppLocale]>   // homePageElement(locale) 렌더에서 뽑는다. 결과 수는 null 로 고정(vi.mock)
  export function readHomeBaseline(): HomeBaseline   // home-baseline.json

// 필수 게이트 시험(비인수, CIC-0001 의 pnpm test 안). 이름이 곧 시험 이름이다
//   it: 'omikuji entry event params are allowlisted'   // sanitizeEventParams('omikuji_entry_click', { placement: 'home' }) === { placement: 'home' }, 다른 값·다른 키는 null
//   it: 'omikuji entry only on korean home'            // homeOmikujiEntryHref('ko') === '/omikuji', 'en' → null
//   it: 'release build requires measurement id'        // assertReleaseMeasurementId 가 없음·꼴 틀림에 throw, 메시지에 값이 없음
```

## 4. 스텁 규칙(S4a 가 정함)

인수 시험이 import·렌더 오류가 아니라 assertion 으로 red 가 되게 하는 꼴이다(`plan-qa-07`).

| 심볼 | TASK-0a 에서의 상태 | 까닭 |
|---|---|---|
| `HOME_OMIKUJI_ENTRY_LOCALES`·`HOME_OMIKUJI_ENTRY_UX_KEYS`·`HOME_OMIKUJI_ENTRY_PLACEMENT`·`HomeOmikujiEntryCopy`·`HOME_OMIKUJI_ENTRY_COPY_KO` | 실제 값 | 승인된 문구·Key 그대로다. 시험은 독립 상수로 견주어 red 판정에 영향이 없다 |
| `homeOmikujiEntryHref` | 스텁: 늘 `null` | 입구가 생기는 것은 TASK-1 몫이다 |
| `HomeOmikujiEntry` | 스텁: 늘 `null`. `HomeDashboard` 에 아직 꽂지 않는다 | 첫 화면 렌더가 바뀌면 안 된다(TASK-0d 의 기준 파일과 TC-004 baseline) |
| `HomeOmikujiEntryLink` | 스텁: `onClick` 없이 `<a href data-ux-key={link Key} className>` 만 그린다 | 어디서도 그리지 않는다 |
| `ReleaseBuildEnvError` | 실제 클래스(`variable`·`reason` 칸) | 시험이 `instanceof` 로 본다 |
| `assertReleaseMeasurementId` | 스텁: 던지지 않고 `''` 을 돌려준다 | TC-008 의 `toThrow` 단언이 assertion 으로 실패한다 |
| `bundleHasMeasurementId` | 스텁: 늘 `false` | TC-008 (나) 첫 단언이 assertion 으로 실패한다 |
| `events.ts`·`haeyo.ts`·`HomeDashboard.tsx`·`REQUIRED_BUILD_ENV`·`release:build` | 바꾸지 않는다 | TASK-1 몫이다 |

## 5. ADR-0055 N절 「TASK-0a 확인 항목」(원문)과 S4a 가 먼저 본 것

원문:

> 1. 첫 화면에 기능 줄(`card_personal`)과 따로 `/birth` 로 가는 채운 주 버튼이 있는지. 있으면 그 Key 와 자리를 적고 입구를 그 버튼 묶음 다음으로 옮긴다(시그니처는 그대로, `HomeDashboard` 밖이면 대안 A 자리).
> 2. `/` 와 `/ko` 가 같은 `app/[locale]/page.tsx` 를 `ko` 로 그리는지(rewrite·`entryRedirectLocation`). 아니면 두 주소 각각에 입구가 하나씩 있게 붙이는 자리를 적는다.
> 3. UXDR-0021 의 보조 진입 링크 컴포넌트·클래스가 코드에 있는지와 그 이름. 있으면 `HomeOmikujiEntry` 가 그것을 쓴다.
> 4. ADR-0043 `REQUIRED_BUILD_ENV` 의 지금 값에 `GA4_MEASUREMENT_ID` 가 있는지, `release:build`·`release:dev` 가 같은 빌드 함수를 거치는지(검사 자리를 하나로).
> 5. 사이트 CSP 유무와 GA4 도메인 허용 여부(ADR-0024 2.1).
> 6. 인수 시험 실행 환경에 브라우저 실행기(Playwright 등)가 있는지. 있으면 AC-001·003 의 375·1280 폭 TC 를 그 실행기로 둔다.
> 7. 첫 화면 HTML 이나 이벤트 이름 목록을 글자로 견주는 기존 시험(2.4)의 파일과 이름.

S4a 세션이 2026-11-29 epic root(fe428a40)에서 읽은 것. TASK-0a 는 이것을 다시 확인하고 답을 `impl/TASK-0a.md` 「확인 기록」 에 적는다.

1. `apps/web/components/home/HomeDashboard.tsx` 는 `intro_title`·`intro_lead`·(`reading_count`)·`card_list` 만 그리고 따로 채운 버튼이 없다. `app/[locale]/page.tsx` 가 `HomeDashboard` 밖에 버튼을 그리는지는 보지 않았다.
2. 보지 않았다.
3. `apps/web/components/result-layout/LuckDeepEntry.tsx` 가 `entry-link` 꼴을 클래스 문자열로 쓴다: `inline-flex min-h-11 items-center self-start text-sm font-bold break-keep text-[var(--color-gold)] underline underline-offset-4`. 공용 컴포넌트·상수로 뽑혀 있지 않다.
4. `apps/web/scripts/release/run.ts:28` `REQUIRED_BUILD_ENV = ["NEXT_PUBLIC_SITE_URL"]` 이다(GA4 없음). `release:build` 는 `node scripts/release/build.mjs`(TS 없는 순수 Node, `install` 다음 `cf:build`)이고 `release:run`·`release:dev`·`release:promote` 는 `node --experimental-strip-types scripts/release/cli.ts` 다. `next.config.ts:15` 가 `GA4_MEASUREMENT_ID: process.env.GA4_MEASUREMENT_ID ?? ""` 를 빌드에 넣는다. `apps/web/lib/analytics/measurement-id.ts` 는 import 가 없는 파일이다.
5. `apps/web` 에서 `Content-Security-Policy` 글자를 찾지 못했다. 헤더 설정(`next.config` `headers`·`public/_headers`·worker 코드)을 다시 본다.
6. CIC-0002 에 `playwright install --with-deps chromium` 단계가 있다(커밋 cf2d5f49). 루트 `package.json` 에 `playwright` 개발 의존성이 있다. 첫 화면을 폭별로 잴 수 있는 기존 시험 도움(예: `apps/web/test-support/result-layout-browser.ts` 의 시험용 앱 서버)을 첫 화면 경로 `/` 에 쓸 수 있는지 적는다.
7. `apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts:113` 이 `ANALYTICS_EVENT_PARAM_VALUES` 를 `toEqual` 로 통째로 견준다. 이벤트를 더하면 이 시험이 깨지므로 TASK-1 이 같은 커밋에서 한 줄을 더한다. `integration_test/acceptance/epic-20261102/home-cards.test.ts` 는 기능 줄 Key 와 en 의 `/group/` 링크만 보고 링크 개수를 견주지 않는다. 그 밖의 파일을 찾아 적는다.

## 6. 확인 답에 따른 기본 갈래(멈추지 않는다)

- 1 이 「있음」: Key·자리·글자·`href` 를 적는다. 입구 자리는 그 버튼 묶음 다음이다(UXDR-0051 2절). TASK-1 이 그 자리에 꽂는다.
- 2 가 「다른 페이지」: 두 진입점 파일 경로를 적는다. TASK-1 이 두 곳에 하나씩 꽂고 TASK-0d 가 TC-001 (가)를 두 진입점으로 돈다(테스트 계획 TC-001 비고).
- 3: 공용 컴포넌트가 없으면 위 클래스 문자열을 TASK-1 이 `HomeOmikujiEntry` 에 그대로 쓴다(ADR-0055 2.1).
- 4: TASK-1 이 `REQUIRED_BUILD_ENV` 에 이름을 더하고 `build.mjs` 에 검사를 둔다. 검사 자리를 하나로 둘 방법을 적는다.
- 5: CSP 가 있고 GA4 도메인이 빠졌으면 그 파일 경로를 적는다. TASK-1 이 더한다(ADR-0055 2.3).
- 6: 쓸 수 있는 도움이 있으면 그 함수 이름과 인자 꼴을 적는다. TASK-0d 가 TC-003 에 폭 측정을 더한다. 없으면 「없음」 으로 적고 TC-003 은 클래스 낱말 검사만 둔다.
- 7: 파일·시험 이름·견주는 대상을 적는다. 엔지니어 소유 경로(`apps/`)의 시험은 TASK-1 이 고친다. QA 소유 경로(`test/acceptance/`·`integration_test/acceptance/`)의 시험이 깨질 것이면 그 목록을 TASK-0d 가 읽는다.
