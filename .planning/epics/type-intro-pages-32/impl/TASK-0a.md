<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-15
last-reviewed: 2026-11-15
status: draft
epic-key: type-intro-pages-32
task-id: TASK-0a
input-docs:
  - .planning/epics/type-intro-pages-32/brief.md
  - .planning/epics/type-intro-pages-32/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0032 6절 새 심볼을 스텁으로 두고 공용 값·허브 링크는 실제로 채우며 N절 확인 항목을 적는다

## 판정 요약

판정: `STOP` 아님. (가)에서 네 체계가 모두 유형 판정 입력에 들고 (나)에서 홈에 대조 밖 자리가 있다. 근거는 4절 「확인 기록」 의 (가)·(나) 행이다. `spec_gap` 이 아니다.

- 만드는 것: ADR-0032 6절 새 심볼 전부(서버 모듈 넷·생성 파일 틀·생성 스크립트·문구 파일·컴포넌트 일곱·허브 라우트)를 둔다. 공용 값(UX Key·체계 값 상수·프로필 상수·UI 고정 문구·slug 짝 함수·이벤트 둘·`type_index` 종류)은 실제 값이고 나머지는 스텁이다. 화면에 보이는 변화는 한국어 유형 페이지 바닥의 허브 링크 하나뿐이다.
- 지금 판정할 것: task V·brief와 다르게 가는 결정은 없다. batch 는 권장 2개 대신 8개로 쪼갰다(파일 5개·200줄 상한 때문이며 V 에는 영향이 없다).
- 남은 위험: 이 task 머지와 TASK-0d 머지 사이에 seo-geo-aeo 한국어 유형 본문 골든이 CIC-0002(비필수)에서 red 다. V5 는 답의 개수만 기계가 세므로 답이 사실인지는 사람이 근거 줄을 열어 확인한다. 후속 task 로 넘기는 사실 셋(제목 꼬리·llms 목록·링크 높이)은 N절에 있다.

미결 사안: 없음. 후속 task 몫인 사실은 N절에 적었다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1 컨테이너: 허브 링크는 유형 페이지 본문 끝의 링크 요소다. 허브 자체는 라우트 `/type`(UXDR-0025·ADR-0032)이라 이 task 는 라우트 스텁만 둔다. 모달·바텀시트·화면 안 펼침은 배제한다. 검색 크롤러가 따라갈 문서 주소와 정적 `<a href>` 가 필요하기 때문이다.
- A2 스텁 꼴: 함수는 타입 기본값(빈 문자열·빈 배열·`null`·빈 파일 객체)을 돌려주고 던지지 않는다. 던지면 TASK-0d 시험이 단언 실패 대신 예외로 끝나 어느 값이 비었는지 안 보인다. 컴포넌트는 `null` 을 돌려주고 허브 라우트 기본 export 는 모든 언어에서 `notFound()` 다(Next 16 문서상 `never` 를 돌려주므로 `return` 이 필요 없다). 스텁 매개변수는 `void props;` 로 받아 lint 경고를 늘리지 않는다.
- A3 새 `typePagePath(typeKey)`(`server/type-pages/type-page-content.ts`)와 기존 `typePagePath(locale, typeSlug)`(`apps/web/server/result-view/assemble.ts:201`)는 모듈이 다르다. 기존 쪽은 건드리지 않는다.
- A4 `type-system-profiles.generated.json` 은 `types: {}` 인 `TypeProfilesFile` 꼴이다. JSON import 는 `scan.from` 을 `string` 으로 넓혀 리터럴 타입과 맞지 않으므로 `getTypeProfiles()` 가 `as unknown as TypeProfilesFile` 로 읽는다.
- A5 새 `SystemId` 는 엔진 것(`engines/src/types.ts:9`)과 이름만 같다. 엔진 것을 import 하지 않고 4값 리터럴 합 타입을 따로 정의한다(순서가 `saju·western·numerology·thai` 로 다르다).
- A6 `type-index-link.test.tsx` 는 `// @vitest-environment jsdom` 과 `@testing-library/react` 로 렌더한다(`components/home/__tests__/home-dashboard.test.tsx` 와 같은 꼴). 유형 페이지는 `TypeArt` 가 `useI18n` 을 쓰므로 `I18nProvider`(`@/i18n/client`)로 감싼다. 영어 페이지는 `vi.stubEnv("ENABLED_LOCALES", "ko,en")` 을 걸고 `vi.unstubAllEnvs()` 로 되돌린다. `server-only` 가 필요하면 `docs/conventions.md` 5절대로 모듈 대체한다.
- A7 `TypeIndexLink` 기본 클래스는 DESIGN.md 의 테두리 버튼이다(높이 44 `min-h-11`·`rounded-full`·`border-[var(--color-line)]`). `components/ui.ts` 의 `card` 계열 문자열은 그대로 적지 않는다(`lib/__tests__/uiTokens.test.ts` 가 잡는다). `className` 을 주면 기본 클래스를 대체한다.
- A8 생성 스크립트는 `node apps/web/scripts/content/build-type-profiles.ts [--check]` 로 돈다. tsx 가 없다(확인 기록 참조).

## 2. 영향 파일

새 파일은 상위 디렉터리가 실재함을 확인했고 고치는 파일은 모두 Read 로 읽었다. 화면 파일에는 「(화면)」 을 붙였다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/type-pages/ux-key.ts` | 신규 | `TYPE_INTRO_UX_KEYS`·`TypeCtaPosition`·`TYPE_CTA_UX_KEY` 실제 값 | read |
| `apps/web/server/type-pages/system-values.ts` | 신규 | 상수 전부와 `allSystemValueLabelsKo` 는 실제 값이고 `systemValuesOf` 는 스텁 | read |
| `apps/web/server/type-pages/type-profiles.ts` | 신규 | 상수 여섯과 타입 넷은 실제 값이고 함수는 스텁 | read |
| `apps/web/server/type-pages/type-page-content.ts` | 신규 | 경로·slug·제목·소개 함수는 실제 값이고 나머지는 스텁 | read |
| `apps/web/content/type-pages/type-pages.ko.ts` | 신규 | `TYPE_PAGE_UI_COPY_KO` 실제 값과 `TYPE_PAGE_COPY_KO` 빈 객체 | read |
| `apps/web/content/type-pages/type-system-profiles.generated.json` | 신규 | 빈 `types` 틀 | read |
| `apps/web/scripts/content/build-type-profiles.ts` | 신규 | 아무것도 쓰지 않고 종료 0 인 스텁 | read |
| `apps/web/components/type-pages/TypeIndexLink.tsx` | 신규 (화면) | 허브 링크 실제 구현 | read |
| `apps/web/components/type-pages/TypeSystemsSection.tsx` | 신규 (화면) | `null` 스텁(서버) | read |
| `apps/web/components/type-pages/TypeSystemsCta.tsx` | 신규 (화면) | `null` 스텁(서버) | read |
| `apps/web/components/type-pages/TypeExamplesSection.tsx` | 신규 (화면) | `null` 스텁(서버) | read |
| `apps/web/components/type-pages/TypeFaqSection.tsx` | 신규 (화면) | `null` 스텁(서버) | read |
| `apps/web/components/type-pages/TypeCtaLink.tsx` | 신규 (화면) | `'use client'` `null` 스텁 | read |
| `apps/web/components/type-pages/TypeIndexList.tsx` | 신규 (화면) | `null` 스텁(서버) | read |
| `apps/web/app/[locale]/type/page.tsx` | 신규 (화면) | 허브 라우트 스텁(모든 언어 `notFound()`) | read |
| `apps/web/app/[locale]/type/[slug]/page.tsx` | 수정 (화면) | 다른 유형 링크 절(206행 `</section>`) 바로 뒤에 한국어에만 `TypeIndexLink` 한 줄 | read |
| `apps/web/components/type-pages/__tests__/type-index-link.test.tsx` | 신규 | V2·V3·V4 단언(batch 3·6·8 에서 나눠 쓴다) | read |
| `apps/web/lib/analytics/events.ts` | 수정 | 이벤트 둘(`AnalyticsEventParamMap`·`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES`) | read |
| `apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts` | 수정 | 76-81행이 `ANALYTICS_EVENT_PARAM_VALUES` 를 통째로 `toEqual` 로 고정해 두 이름을 더하지 않으면 CIC-0001 red | read |
| `apps/web/server/seo/public-pages.ts` | 수정 | `PublicPageKind` 에 `'type_index'` 만 더한다(`listPublicPages` 항목은 TASK-2) | read, qmd |
| `apps/web/server/seo/page-seo.ts` | 수정 | `publicPageTitle`(30행)과 `publicPageHeading`(69행) switch 에 `type_index` 갈래(기본 갈래가 던진다) | read, qmd |
| `apps/web/server/seo/__tests__/page-seo.test.ts` | 수정 | 새 갈래의 ko 제목과 영어 throw 시험 | qmd |

**손대지 말 것**

- 영어 유형 페이지 출력과 유형 slug·경로.
- `apps/web/server/result-view/assemble.ts` 의 기존 `typePagePath`.
- `listPublicPages()` 의 지금 항목과 순서(`public-pages.ts:41-89`).
- `faq-items.ts` `llms-txt.ts` `app/[locale]/page.tsx` `components/guides/GuideIndexLink.tsx` `lib/copy/haeyo.ts`(TASK-1·2 몫).
- `test/acceptance/` 와 `integration_test/acceptance/` 아래 모두.
- `.github/workflows/ci.yml` 과 `ultra.config.json`.
- `public-pages.test.ts` 52-54행의 개수 고정(TASK-2 몫).

## 3. Commit 로드맵

파일 5개·200줄 상한과 1 책임 1 commit 을 지켜 8개로 쪼갰다(권장 2개 구성은 파일이 11개와 10개가 된다). 화면 파일 batch 는 6·7·8 이다. 위젯과 그 배치는 6 에서 함께 간다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | UX Key 와 체계 값 상수 | `server/type-pages/ux-key.ts` `server/type-pages/system-values.ts` | `corepack pnpm typecheck` |
| 2 | 프로필 상수·타입·스텁과 생성 파일 틀 | `server/type-pages/type-profiles.ts` `content/type-pages/type-system-profiles.generated.json` `scripts/content/build-type-profiles.ts` | typecheck + `node apps/web/scripts/content/build-type-profiles.ts` 종료 0 이고 `git status` 에 생성 파일 변경 없음 |
| 3 | 한국어 문구 상수·경로 함수와 그 시험 | `content/type-pages/type-pages.ko.ts` `server/type-pages/type-page-content.ts` `components/type-pages/__tests__/type-index-link.test.tsx`(V4 describe 만) | `corepack pnpm exec vitest run apps/web/components/type-pages` 통과·건너뜀 0 + typecheck |
| 4 | 분석 이벤트 둘 | `lib/analytics/events.ts` `lib/analytics/__tests__/events-epic-20261104.test.ts` | `corepack pnpm exec vitest run apps/web/lib/analytics` + typecheck |
| 5 | `type_index` 종류 갈래 | `server/seo/public-pages.ts` `server/seo/page-seo.ts` `server/seo/__tests__/page-seo.test.ts` | `corepack pnpm exec vitest run apps/web/server/seo`(기존 `public-pages.test.ts` 46개·92경로 그대로) + typecheck |
| 6 | 허브 링크 컴포넌트와 유형 페이지 배치 (화면) | `components/type-pages/TypeIndexLink.tsx` `app/[locale]/type/[slug]/page.tsx` `components/type-pages/__tests__/type-index-link.test.tsx`(V2 describe 추가) | 같은 vitest + typecheck + `corepack pnpm --filter @crossfate/web lint` |
| 7 | 서버 컴포넌트 스텁 넷 (화면 파일이며 아직 안 보임) | `components/type-pages/TypeSystemsSection.tsx` `TypeSystemsCta.tsx` `TypeExamplesSection.tsx` `TypeFaqSection.tsx` | typecheck + lint |
| 8 | 클라이언트 스텁·허브 목록 스텁·허브 라우트 스텁과 export 점검 (화면 파일) | `components/type-pages/TypeCtaLink.tsx` `components/type-pages/TypeIndexList.tsx` `app/[locale]/type/page.tsx` `components/type-pages/__tests__/type-index-link.test.tsx`(V3 describe 추가) | 시험 통과 + typecheck + lint + 마지막에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 와 `git diff --stat epic/type-intro-pages-32 -- test/acceptance integration_test/acceptance` 빈 출력 |

batch 별 구현 규칙은 다음과 같다.

- 1: `ux-key.ts` 값은 `context/TASK-0a.md` 2절 원문 그대로 둔다(`as const` 객체. `TYPE_CTA_UX_KEY` 는 `top` `systems` `bottom` 을 `ctaTop` `ctaSystems` `ctaBottom` 에 잇는다). `system-values.ts` 는 아래 「체계 값 표」 대로 채우고 `allSystemValueLabelsKo(system)` 는 `SYSTEM_VALUE_IDS[system]` 순서로 `SYSTEM_VALUE_LABELS_KO` 를 푼다. `systemValuesOf` 는 모든 체계에 빈 문자열을 돌려준다.
- 2: 상수 값은 `context/TASK-0a.md` 2절의 ADR 6절 사본 그대로다. 스텁은 A2 대로 타입 기본값을 돌려준다(빈 파일 객체는 `version:1` `totalInputs:0` `maxLiftBySystem` 네 칸 0 `types:{}`). 스크립트는 import 가 없고 `--check` 도 종료 0 으로 받는다.
- 3: `TYPE_PAGE_UI_COPY_KO` 는 `context/TASK-0a.md` 4절 표를 글자까지 복사한다(칸 대응은 같은 절 아래 S4a 주). `typeKeyForSlug` 는 `typeNames("ko")` 로 만든 slug→키 맵에서 정확히 일치하는 것을 먼저 보고 없으면 `toSlug(fromSlug(slug))` 로 정규화해 다시 본다(`params.slug` 가 인코딩 형·디코딩 형 어느 쪽으로 올지 모르므로). 그래도 없으면 `null` 이다. `typePageSlug` 는 `toSlug(이름)`, `typePagePath` 는 `publicPath("ko", "/type/" + slug)`, `typeIndexPath` 는 `publicPath("ko", "/type")` 다. 제목 글과 소개는 `typeNames("ko")` 의 `name` 과 `blurb` 이고 키가 없으면 `""` 다. 나머지 일곱 함수는 6절 표의 스텁이다. 이 batch 가 `null`(빈 값) 판정을 새로 쓰므로 시험(V4)을 같은 batch 에 둔다.
- 4: `AnalyticsEventParamMap` 에 `type_page_view: { type_key: TypeKey }` 와 `type_cta_click: { type_key: TypeKey; cta_position: TypeCtaPosition }` 를 더한다(`TypeCtaPosition` 은 `@/server/type-pages/ux-key` 에서 `import type`). `ANALYTICS_EVENT_PARAMS` 에는 `["type_key"]` 와 `["type_key","cta_position"]` 을 더하고 `ANALYTICS_EVENT_PARAM_VALUES.type_cta_click` 은 `{ cta_position: ["top","systems","bottom"] }` 다. 기존 시험 76-81행 기대값에 같은 항목을 더한다. 같은 파일에 `sanitizeEventParams` 시험을 하나 더한다(`top` `systems` `bottom` 은 통과하고 `middle` 과 `TYPE_KEYS` 밖 `type_key` 는 `null` 이며 허용 값이 `Object.keys(TYPE_CTA_UX_KEY)` 와 같다).
- 5: `PublicPageKind` 에 `| "type_index"` 를 더하고 `publicPageTitle` 과 `publicPageHeading` 에 `case "type_index"` 를 더한다. `locale === "ko"` 면 `TYPE_PAGE_UI_COPY_KO.hubTitle` 을 내고 아니면 기존 `missing(page, locale)` 을 던진다(영어 허브는 없다). 시험은 ko 에서 `hubTitle` 이 나오고 en 에서 던지는지 본다.
- 6: `TypeIndexLink` 는 서버 컴포넌트다. `next/link` 의 `Link` 에 `href={typeIndexPath()}` 와 `data-ux-key={uxKey}` 를 달고 글은 `TYPE_PAGE_UI_COPY_KO.hubLink` 다. 오른쪽 끝에 장식 꺾쇠 SVG(`aria-hidden`)를 둔다(`GuideIndexLink.tsx:17-19` 와 같은 모양). 유형 페이지에는 import 한 줄과 `{locale === "ko" && <TypeIndexLink uxKey="ux.type_intro_pages_32.01.hub_link" />}` 한 줄만 더한다. 자리는 다른 유형 링크 절 `</section>` 바로 뒤 `</main>` 앞이다. 이 batch 가 조건부 렌더(ko 만) 판정을 새로 쓰므로 시험이 같은 batch 에 든다.
- 7·8: 스텁 컴포넌트는 ADR 6절 시그니처의 props 타입을 그대로 쓰고 반환형은 `JSX.Element | null` 로 둔다. `TypeCtaLink` 만 `'use client'` 다. 허브 라우트는 `export default async function TypeIndexPage(props: { params: Promise<{ locale: string }> }) { void props; notFound(); }` 꼴이다(`generateMetadata` 는 TASK-2). batch 8 의 V3 describe 는 모듈마다 동적 `import()` 로 6절 런타임 심볼 이름이 모두 있는지 본다. 타입은 시험 파일의 `import type` 이 typecheck 로 잡는다.

**체계 값 표**(batch 1 상수. 순서 그대로)

| 체계 | id 순서 | 라벨(`SYSTEM_VALUE_LABELS_KO`) | 짧은 이름(`SYSTEM_VALUE_SHORT_KO`) |
|---|---|---|---|
| `saju` | `gap eul byeong jeong mu gi gyeong sin im gye` | `일간 갑목` `일간 을목` `일간 병화` `일간 정화` `일간 무토` `일간 기토` `일간 경금` `일간 신금` `일간 임수` `일간 계수` | `갑목` 부터 `계수` 까지(라벨에서 `일간 ` 을 뗀 값) |
| `western` | `aries taurus gemini cancer leo virgo libra scorpio sagittarius capricorn aquarius pisces` | 엔진 `SIGNS[i].ko` 와 같은 `양자리 황소자리 쌍둥이자리 게자리 사자자리 처녀자리 천칭자리 전갈자리 사수자리 염소자리 물병자리 물고기자리` | 라벨과 같음 |
| `numerology` | `"1"` 부터 `"9"` 까지와 `"11"` `"22"` `"33"`(12개) | `생명수 1` 부터 `생명수 9` 까지와 `생명수 11` `생명수 22` `생명수 33` | `1` 부터 `9` 까지와 `11` `22` `33` |
| `thai` | `sun mon tue wed thu fri sat` | `일요일` 부터 `토요일` 까지 | 라벨과 같음 |

`SYSTEM_NAMES_KO` 는 `사주` `서양 점성술` `수비학` `태국 점성술` 이고 `SYSTEM_ORDER` 는 `['saju','western','numerology','thai']` 다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 4, 8 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 로 install·test·typecheck·lint·build 다섯 명령을 돌린다. 갱신한 `events-epic-20261104.test.ts` 와 기존 `public-pages.test.ts`·`uiTokens.test.ts`·`brand-link.test.ts` 가 그대로 통과해야 한다. 이어서 `git diff --stat epic/type-intro-pages-32 -- test/acceptance integration_test/acceptance` 출력이 비었는지 본다 | CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`). 이 PR 은 `test/acceptance/`·`integration_test/acceptance/` 아래 파일을 바꾸지 않는다(`git diff --stat epic/type-intro-pages-32 -- test/acceptance integration_test/acceptance` 출력이 비어 있다). |
| V2 | 6 | widget | `type-index-link.test.tsx` 에서 세 가지를 본다. (1) `TypeIndexLink` 를 렌더하면 `a` 하나에 `href` `/type` 이고 글이 `32가지 유형 모두 보기` 이며 `data-ux-key` 가 `ux.type_intro_pages_32.01.hub_link` 다. (2) 한국어 유형 페이지(`await TypePage({ params: Promise.resolve({ locale: "ko", slug }) })` 를 `I18nProvider` 로 감싸 렌더)에 그 키가 1개다. (3) 같은 키가 영어 유형 페이지에는 0개다 | `corepack pnpm test apps/web/components/type-pages` 에서 `type-index-link.test.tsx` 가 통과하고 건너뜀이 0 이다. 그 시험은 `TypeIndexLink` 의 `href` 가 `/type`, 글이 `32가지 유형 모두 보기` 이고, 한국어 유형 페이지 렌더에 `ux.type_intro_pages_32.01.hub_link` 가 1개, 영어 유형 페이지에 0개인지 단언한다. |<!-- style-exempt: task V 원문 인용 -->
| V3 | 1-8 | static | batch 마다 `corepack pnpm typecheck` 를 돌린다. 시험 파일의 `import type` 이 인터페이스·타입 심볼의 존재와 모양을 잡는다 | ADR-0032 6절 새 심볼이 모두 그 경로에서 export 된다. `corepack pnpm typecheck` 가 green 이고 PR 본문에 6절 심볼 목록과 각 상태(실제 값·스텁)를 한 줄씩 적는다. |
| V3 | 8 | unit | `it("6절 런타임 심볼이 모두 그 경로에서 export 된다")` 가 모듈 열세 개를 동적 import 해 심볼 이름 목록과 견준다 | ADR-0032 6절 새 심볼이 모두 그 경로에서 export 된다. `corepack pnpm typecheck` 가 green 이고 PR 본문에 6절 심볼 목록과 각 상태(실제 값·스텁)를 한 줄씩 적는다. |
| V4 | 3 | unit | 독립 상수(구현 목록을 읽지 않음)로 세 가지를 본다. (1) `TYPE_PAGE_UI_COPY_KO` 13칸 전부가 4절 표와 같은 글자인지(성별 둘은 ADR 6절 타입의 리터럴 `여성` `남성`). (2) `allSystemValueLabelsKo('saju')` 10개와 `('thai')` 7개가 ADR 2.1 표 이름과 같은지. `western` 12개는 엔진 `SIGNS` 와 같은지. `numerology` 는 `^생명수 [1-9][0-9]?$` 에 맞는지. (3) `TYPE_KEYS` 32개가 `typePageSlug` → `typeKeyForSlug` 로 되돌아오는지. 디코딩 형 slug 도 같은 키인지. 모르는 slug 와 빈 문자열은 `null` 인지 | 공용 값이 원문과 같다. `TYPE_PAGE_UI_COPY_KO` 의 각 칸이 `context/TASK-0a.md` 4절 표와 글자까지 같고, `allSystemValueLabelsKo('saju')`·`('thai')` 가 ADR-0032 2.1 표의 10·7 이름이며, `TYPE_KEYS` 32개가 모두 `typePageSlug` → `typeKeyForSlug` 로 되돌아온다. V2 의 단위 시험 파일 안에 이 세 단언을 함께 둔다. |<!-- style-exempt: task V 원문 인용 -->
| V5 | 8 | static | 이 문서 「확인 기록」 표에서 첫 칸이 `(가)` `(나)` `(다)` `(라)` `(마)` 로 시작하는 행이 모두 있고 나머지 항목 행에 빈 칸이 없는지 Grep 으로 센다. 같은 표를 PR 본문에 옮긴다. 답이 사실인지는 사람이 근거 줄을 열어 읽는다 | `impl/TASK-0a.md` 와 PR 본문에 ADR-0032 N절 확인 항목 전부의 답이 한 줄씩 있다. 그 가운데 (가) 네 체계 값(일간·태양 별자리·생명수·요일)이 각각 유형 판정 입력에 드는지와 근거 줄, (나) 홈 시험(epic-20261102·epic-20261104)에 링크 수·HTML 전체·Tab 횟수 단언이 있는지와 그 파일 목록, (다) `computeAxes` 한 번의 시간과 6만 5천여 입력 훑기 예상 시간, (라) 서양 별자리 열두 이름의 실제 표기(`사수자리`·`궁수자리`), (마) 한국어 레이아웃 `title.template` 자리와 재미용 고지가 렌더되는 범위가 있다. (가)에서 들지 않는 체계가 있거나 (나)에서 대조 밖 자리가 없으면 `BLOCK_REASON=spec_gap` 으로 멈춘다(ADR-0032 2.1·2.7). |<!-- style-exempt: task V 원문 인용 -->

### 확인 기록 (ADR-0032 N절. base `aef11e30`)

근거는 `파일:줄` 이며 모두 Read 로 직접 열어 확인했다.

| 항목 | 답 | 근거 |
|---|---|---|
| (가) 일간 | **듦.** 값은 `computeSajuBirth(input).raw.day.stem` 이다(타입 `Stem` 한글 `갑을병정무기경신임계`). 사주 규칙은 일간을 직접 읽지 않고 일간 기준 십신(`tenGods` `groups` `stages`)을 읽는다. 십신이 일간 오행·음양에서 나오므로 모든 사주 규칙에 든다 | `engines/src/saju/index.ts:117-130` `:137-149` `:182`; `axes/src/rules/saju.ts:49-178`; `axes/src/index.ts:51` |
| (가) 태양 별자리 | **듦.** 값은 `computeWestern(input).raw.sun.sign` 이다(`.index` 0~11 과 `.ko`). 서양 규칙 대부분이 태양과 달(상승이 있으면 상승)의 평균이고 D3 은 상승이 없으면 태양을 쓴다 | `engines/src/western/index.ts:77-98`; `axes/src/rules/western.ts:44-50` `:57-76` `:129`; `axes/src/index.ts:56` |
| (가) 생명수 | **듦.** 값은 `computeNumerologyBirth(input).raw.lifePath.n` 이다. `blend` 가 `lifePath.traits` 에 두 배 무게를 주고 B4·E1 은 마스터 수 여부를 판정한다 | `engines/src/numerology/index.ts:150-154`; `axes/src/rules/numerology.ts:20` `:39` `:55`; `axes/src/index.ts:59` |
| (가) 요일 | **듦.** 값은 `computeThai(input).raw.day.key` 다(`sun`~`sat`. 출생 시각을 비우면 `wedNight` 는 나오지 않는다). 태국 규칙은 모두 `r.day` `r.traits` `r.byHouse`(요일에서 파생)를 읽는다. `thaiBirthDay` 는 엔진 `index.ts` 가 내보내지 않아 `computeThai` 로 읽는다 | `engines/src/thai/index.ts:34-44` `:81-98`; `engines/src/index.ts:22`; `axes/src/rules/thai.ts:55-110`; `axes/src/index.ts:53` |
| (가) 판정 | 네 체계 모두 듦 → `spec_gap` 아님. 반증으로 65,745 입력 훑기에서 값별 유형 분포가 체계마다 다른지 봤다(한 값이 한 유형에 몰린 최대 배율은 사주 2.37 서양 5.79 수비학 6.00 태국 6.17 로 모두 1 초과이며 참고만 한다). 일간 id 는 엔진 천간에 `갑 gap` `을 eul` `병 byeong` `정 jeong` `무 mu` `기 gi` `경 gyeong` `신 sin` `임 im` `계 gye` 로 대응하고 오행 접미는 `갑을 목` `병정 화` `무기 토` `경신 금` `임계 수` 다. 별자리 id 는 `SIGNS` 인덱스 순서다. ADR-0033 `computePillars` 는 이 base 에 없다 | `engines/src/saju/ganzhi.ts:14-16` `:29-31`; 임시 `…TASK-0a.probe/scan.probe.test.ts` |
| (나) 홈을 렌더하는 시험 | `homePageElement` 를 부르는 곳은 epic-20261102 의 `consent-banner` `consent-persist` `consent-withdraw` `home-cards` `reading-count` `reading-count-perf` 다. 홈 URL 을 렌더하는 seo-geo-aeo 시험은 `guide-links` `private-release` `locale-paths` 다. 홈 기본 export 를 직접 부르는 `screens.ts`(epic-20261104)와 `locale-screens.tsx` 는 소비 시험이 이름 점검(`adr-0029-exports`)과 영어 한글 점검(`english-pages`)뿐이다. `homeDynamic.test.ts` 는 소스 글자만 본다. epic-20261104 시험은 홈을 렌더하지 않는다(`task6-copy-all.test.ts:149` 의 `home` 은 화면 id 문자열) | `consent-banner.test.tsx:115-116`; `consent-persist.test.tsx:141·207`; `consent-withdraw.test.tsx:124`; `home-cards.test.ts:69`; `reading-count.test.ts:97`; `reading-count-perf.test.ts:64`; `guide-links.test.ts:70-81`; `private-release.test.ts:151-156`; `locale-paths.test.ts:221`; `screens.ts:48`; `locale-screens.tsx:98` |
| (나) 단언 종류 | **링크 수·HTML 전체·Tab 횟수 정확값 단언 없음.** 링크는 영어 홈의 `/group/` 과 `start=group` 필터와 키로 센 `03.guide_index_link` 1개뿐이다. Tab 은 `tabPressesUntil(link) > 0` 과 그다음 정지점이 허용 단추인지만 본다. HTML 전체 비교와 스냅샷은 없다. `nextElementSibling` 단언은 결제·개인정보·시작 칸 안쪽에만 있다 | `home-cards.test.ts:139-141`; `guide-links.test.ts:72-75`; `consent-banner.test.tsx:244-246`; `notice-fold.test.tsx:126-127`; `consent-withdraw.test.tsx:268-269`; `checkout-layout.test.ts:124-125`; `start-intent.test.ts:155` |
| (나) 대조 밖 자리 | **있음.** `app/[locale]/page.tsx:101`(`GuideIndexLink`) 바로 뒤와 `:103`(소개 절 `<section className="mt-16">`) 앞 사이다. 표지가 꺼져 해설 링크가 없을 때도 `HomeDashboard`(`:94-99`) 뒤와 같은 절 앞으로 같은 자리다. 이 사이를 가리키는 순서·형제 단언이 없다. `spec_gap` 아님 | `app/[locale]/page.tsx:94-103` |
| (다) 시간 | **측정함(추정 아님).** 메인 체크아웃의 vitest 3.2.7 로 워크트리 소스를 alias 해 돌렸다. `computeAxes` 1회 평균 0.047ms(워밍업 100회 뒤 1000회). 1950-01-01~2009-12-31 × `[성별 없음 female male]` = 65,745 입력 전체를 `computeAxes` 와 네 체계 값 계산까지 돌려 3.7초다. `computeAxes` 만으로는 0.047ms × 65,745 ≈ 3.1초이고 첫 실행(훑기와 집계)은 5초 안쪽으로 본다. 32 유형이 전부 나오고 유형당 최소 입력은 59건이며 일간 10 별자리 12 요일 7 생명수 12종이 모두 나온다. vitest 위의 한 대 측정이라 맨 `node` 실행 시간은 TASK-1 이 다시 잰다 | 임시 파일 `…wt-type-intro-pages-32-TASK-0a.probe/vitest.config.mjs` 와 `scan.probe.test.ts` |
| (라) 서양 별자리 표기 | **`사수자리`**(`궁수자리` 아님). 열둘 전부는 3절 「체계 값 표」 의 `western` 라벨과 같다. 엔진 raw 는 id 가 아니라 `index` 0~11 과 `ko` 이므로 영어 id(aries 부터 pisces)는 이 task 가 `SYSTEM_VALUE_IDS` 에 정한다. 테스트 계획 `WESTERN_LABELS` 와 같아 고칠 것이 없다. `궁수자리` 는 저장소에 없다 | `engines/src/western/index.ts:30-43`(39행); `narrate/src/locales/ko/names.json:283` |
| (마) `title.template` | **없다.** 한국어 레이아웃은 `title` 을 문자열 `ui.meta.siteTitle` 로만 둔다. 각 페이지 `metaTitle` 이 꼬리를 문자열째 갖는다(한국어 유형 페이지는 `{name} - 교차운세 유형`). 꼬리 값은 `ui.meta.titleSuffix` = `" - 교차운세"` 다 | `app/[locale]/layout.tsx:46-50`; `i18n/ko/ui.json:4` `:5` `:351-352` |
| (마) 재미용 고지 | 레이아웃 푸터 `ui.footer.disclaimerLine1` 과 `disclaimerLine2` 를 `<br />` 로 이은 한 문단이다. ko 값은 `i18n/ko/ui.json:15-16` 두 줄이며 줄바꿈이라 `textContent` 에 공백이 없다. **`TypePage` 기본 export 렌더에는 들지 않는다.** `app/layout.tsx` 는 없고 실제 파일은 `app/[locale]/layout.tsx` 다. 레이아웃은 `children`(`main`) 다음에 푸터를 그리므로 허브 링크가 고지보다 앞인 것은 구조상 맞다. 순서를 시험으로 보려면 레이아웃 `children` 에 `TypePage` 를 넣어 렌더해야 한다(쿠키를 읽는 `next/headers` 모듈 대체가 필요하다) | `app/[locale]/layout.tsx:94-95` `:113-117`; `i18n/ko/ui.json:15-16`; `lib/analytics/consent-server.ts`; `seo-geo-aeo/support/page-call.ts:119-124` |
| 생명수 값 집합 | **마스터 수 있음.** `1~9` 와 `11` `22` `33` 으로 12개다. `reduceNumber` 는 11·22·33 에서 멈추고 훑기에서도 12종이 모두 나왔다. 라벨 `생명수 11` 도 `^생명수 [1-9][0-9]?$` 에 맞는다 | `engines/src/numerology/index.ts:38-87` `:90-101` |
| `BirthInput` | 성별 값은 `"male"` 과 `"female"` 이고 없으면 키를 생략한다. 출생 시각·출생지를 비운 꼴은 `{ date: "YYYY-MM-DD" }` 또는 `{ date, gender }` 다(`time` `lat` `lon` `tzOffsetMinutes` `dstMinutes` `place` 모두 선택). 시각을 비우면 12:00 과 KST 기본값을 쓴다 | `engines/src/types.ts:33-58` `:71-77`; `engines/src/julian.ts:25-43` |
| `computeAxes` `TYPE_KEYS` | `computeAxes(input: BirthInput): AxesResult` 가 `typeKey` 를 내고 기준 시각을 읽지 않는다. `TYPE_KEYS` 는 32개이고 `TypeKey = string` 이다. `@crossfate/narrate` 도 `TYPE_KEYS` 를 다시 내며 `typeNames(locale)` 는 같은 순서의 `Record<string, { name blurb scene art }>` 다 | `axes/src/index.ts:134-141`; `axes/src/keys.ts:15` `:21`; `narrate/src/typeNames.ts:81` `:139-147` |
| slug↔유형 키 | 짝을 만드는 기존 함수는 없다. 등록표가 `toSlug(typeNames("ko")[key].name)` 으로 만들고 `publicPageSlugs('type')` 가 같은 순서의 slug 목록을 낸다. 유형 페이지는 `fromSlug` 와 이름 검색을 로컬 함수 `findByName` 으로 한다. 영어 slug 는 영어 이름이라 `typeKeyForSlug` 는 한국어만 푼다 | `public-pages.ts:60-67` `:96-100`; `type/[slug]/page.tsx:26-33`; `lib/typeSlug.ts:2-8` |
| 지금 한국어 유형 페이지 | `h1` 은 `found.type.name`(131-133행)이고 한 줄 소개는 `found.type.blurb`(134행)이다. 「내 유형 확인하기」 자리는 다섯 절 뒤 `cardAccent` 안 `Link href={localePath(locale,"/birth")}`(172-182행)이고 글은 `ui.typePage.cta` = `무료로 내 운세 보기`(`ko/ui.json:355`)다. `data-ux-key` 는 없다. 다른 유형 링크 절(184-206행)이 `main` 의 마지막이다 | `app/[locale]/type/[slug]/page.tsx` |
| FAQ | 한국어 유형 페이지에 FAQ 는 없다. `faqItemsFor` 는 홈만 목록을 낸다. 기존 FAQ 컴포넌트는 `FaqList` 이고 `<details>` 와 `data-faq-*` 를 쓰며 홈만 부른다 | `server/seo/faq-items.ts:15`; `components/FaqList.tsx:4-21`; `app/[locale]/page.tsx:155` |
| 홈 `GuideIndexLink` | `app/[locale]/page.tsx:101` 의 `{guideLinkLang && <GuideIndexLink lang={guideLinkLang} />}` 이며 `HomeDashboard` 뒤 소개 절 앞이다. 표지가 켜지고 그 언어 글이 있을 때만 그린다(`:68`). 클래스는 `mt-4 flex min-h-[52px] items-center justify-between rounded-2xl border border-[var(--color-line)] px-4 text-[15px] font-semibold break-keep wrap-break-word` 와 꺾쇠 SVG 다. 높이는 UXDR 의 44 가 아니라 52 다 | `components/guides/GuideIndexLink.tsx:11-20` |
| `/type` | 라우트와 이동 규칙이 없다. `app/[locale]/type/` 아래는 `[slug]` 뿐이고 `redirects` 는 호스트 규칙과 해설 글 이동뿐이며 미들웨어는 없다. `defaultLocaleRewrites` 가 `/type` 을 `/ko/type` 으로 안쪽 이동한다 | `next.config.ts:40-54`; `i18n/config.ts:123-133` |
| `type_key` 허용 값 | `ANALYTICS_PARAM_VALUES.type_key` 는 `TYPE_KEYS` 다 | `lib/analytics/events.ts:60` |
| `conventionsCopyCheck` | `conventionsCopyCheck(): CopyCheck` 이고 `CopyCheck = (unit: { id text lang slug? }) => readonly string[]` 다. `docs/conventions.md` 를 `node:fs` 로 읽으므로 시험·스크립트 전용이다 | `server/guides/guide-copy.ts:8-22` `:97-109` |
| `PublicPageKind` 로 분기하는 코드 | `page-seo.ts:30`(`publicPageTitle` 기본 갈래가 던진다 `:61-62`) `page-seo.ts:69`(`publicPageHeading` `:92-93`) `llms-txt.ts:20`(`!== "legal"` 로 거른 뒤 `publicPageTitle` 호출 `:27`) `sitemap-entries.ts:24`(`=== "guide"`) `faq-items.ts:15`(`!== "home"`). `app/` 과 `lib/` 에는 없다 | 좌측 줄들 |
| 이벤트 집합을 고정한 비인수 시험 | `apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts:76-81` 하나다(`ANALYTICS_EVENT_PARAM_VALUES` 를 통째로 `toEqual`). `adr-0029-exports.test.ts:113-121` 은 이름만 본다. 인수 쪽은 항목별 비교라 새 이벤트가 깨지 않는다 | `ga4-privacy.test.tsx:224`; `task6-events.test.tsx:278-280` |
| seo-geo-aeo 에서 글자로 견주는 것 | 링크 목록은 `robots-llms.test.ts:195-208`(llms 링크 경로 집합과 개수)이고 개수는 `support/public-urls.ts:14-18` 이 `1+체계+비교+32+약관+해설` 로 고정한다. FAQ 페이지 집합은 `json-ld-pages.test.ts:185-228`(「FAQ 없는 한국어 유형 페이지」 대조 `:218`)이다. 종류 목록은 `private-release.test.ts:162` 다. 비인수는 `public-pages.test.ts:52-54`(종류별 개수 46 92)다 | 좌측 줄들 |
| epic-20261102 GA4 TC 실행기 | vitest 와 jsdom(`// @vitest-environment jsdom` 과 옵션 `{"url": "https://crossfate.app/"}`)이다. 도우미는 `renderWithConsent`(`test/acceptance/epic-20261102/support/consent-render.ts:27`)와 `installGtagProbe`(`apps/web/lib/analytics/__tests__/gtag-probe.ts:43`)다 | `ga4-failure.test.tsx:1-2`; `ga4-privacy.test.tsx:1-2` |
| CIC-0002 리포트 단계 | 있다. JSON 리포터와 artifact `ultra-acceptance-report` 업로드(`if: always()` `if-no-files-found: ignore`)가 이미 있다 | `.github/workflows/ci.yml:85-95` |
| 생성 스크립트 실행 꼴 | **`node apps/web/scripts/content/build-type-profiles.ts [--check]`** 로 정한다. tsx 가 없고(`apps/web/package.json`) 기존 CLI 가 모두 `node <파일>.ts` 이며 Node 22.23.4(`.nvmrc`)는 22.18 이상이라 플래그가 필요 없다. 이 task 의 스텁은 import 가 없어 그대로 돈다. TASK-1 이 워크스페이스와 `@/` 를 읽을 때는 `calibrate-timing.ts:12-14` 처럼 `register("./ops/alias-hook.mjs")` 뒤 동적 import 한다 | `scripts/calibrate-timing.ts:10-14`; `scripts/ops/alias-hook.mjs`; `scripts/ops/seo-english-smoke.ts:5` |
| 체크리스트 경로 | `.planning/epics/<에픽 키>/deploy-checklist.md`(기존 에픽 여덟 개에 있다). 이 에픽 것은 아직 없다. `apps/web/scripts/lib/launch-checklist.ts` 는 global-launch 전용이다 | `.planning/epics/*/deploy-checklist.md` |

6절 심볼 상태는 PR 본문용으로 아래 표를 그대로 옮긴다.

- 실제 값 `system-values.ts`: `SystemId` `SYSTEM_ORDER` `SYSTEM_NAMES_KO` `SystemValueId` `SYSTEM_VALUE_IDS` `SYSTEM_VALUE_LABELS_KO` `SYSTEM_VALUE_SHORT_KO` `allSystemValueLabelsKo`.
- 실제 값 `type-profiles.ts`: `TYPE_PROFILE_SCAN` `TYPE_EXAMPLE_SCAN_FIRST` `LEADING_LIFT_MIN` `LEADING_VALUE_MAX` `TYPE_EXAMPLE_MAX` `TYPE_PROFILES_PATH` 와 타입 넷.
- 실제 값 `type-pages.ko.ts`: `TypePageUiCopy` `TYPE_PAGE_UI_COPY_KO` `TypePageCopy`. 실제 값 `type-page-content.ts`: `typeKeyForSlug` `typePageSlug` `typePagePath` `typeIndexPath` `typePageHeading` `typeTagline` `TypeSystemRow`.
- 실제 값 `ux-key.ts`: `TYPE_INTRO_UX_KEYS` `TypeCtaPosition` `TYPE_CTA_UX_KEY`. 실제 값 컴포넌트: `TypeIndexLink`.
- 스텁 `system-values.ts`: `systemValuesOf`. 스텁 `type-profiles.ts`: `scanBirthInputs` `chooseLeading` `buildTypeProfiles` `serializeTypeProfiles` `getTypeProfiles` `typeProfile` `exampleBirthInput` `formatTypeExampleLine` `parseTypeExampleLine`.
- 스텁 `type-pages.ko.ts`: `TYPE_PAGE_COPY_KO`(빈 객체). 스텁 `type-page-content.ts`: `typeSystemRows` `typeSystemValueLine` `typeFaqItems` `typePageTitle` `typePageDescription` `validateTypePageCopy` `typePageCopyViolations`.
- 스텁 파일: `build-type-profiles.ts`(종료 0) `type-system-profiles.generated.json`(빈 `types`) 컴포넌트 여섯(`TypeSystemsSection` `TypeCtaLink` `TypeSystemsCta` `TypeExamplesSection` `TypeFaqSection` `TypeIndexList`) 허브 라우트 기본 export(`notFound()`)와 `generateMetadata`(빈 메타데이터. 채우는 것은 TASK-2).
- `getTypeProfiles` 는 생성 파일을 읽어 내는 실제 구현이다. 다만 생성 파일이 아직 빈 `types` 라 내는 값은 틀뿐이다.

## 5. 리스크·트레이드오프

- 리스크: 빈 값을 돌려주는 스텁(`validateTypePageCopy` 와 `typePageCopyViolations` 의 `[]`)은 TASK-1 의 「문구 유효」 TC 를 처음에는 빈 통과로 보이게 한다. 대응: 스텁마다 `// TASK-1 이 채운다` 주석을 달고 TASK-0d 의 TC 가 문구 32개 존재를 먼저 단언하게 한다.
- 리스크: 유형 페이지에 링크가 하나 더 들어가 seo-geo-aeo 의 한국어 유형 본문 골든 32개가 바뀐다. 대응: 인수 경로는 이 PR 이 건드리지 않으므로(V1) TASK-0d 가 다시 뽑는다. 그 사이 CIC-0002 는 red 이고 비필수다.
- 리스크: `/type` 스텁이 정적 생성 중 `notFound()` 를 던져 `next build` 가 멈출 수 있다. 기존 유형 페이지도 같은 방식으로 던져 가능성은 낮다. 대응: batch 8 의 `corepack pnpm build` 로 확인하고 막히면 스텁에 `export const dynamic = "force-dynamic"` 을 먼저 본다.
- 리스크: `TypeIndexLink` 클래스에 `components/ui.ts` 공용 문자열이 섞이면 `uiTokens.test.ts` 가 red 다. 대응: A7 대로 새 조합만 쓴다. 이벤트 시험 한 줄을 batch 4 에서 함께 고치지 않으면 CIC-0001 이 red 이므로 같은 batch 에 묶었다.
- 임시 측정 파일이 저장소 밖 `…wt-type-intro-pages-32-TASK-0a.probe/` 에 남았다(삭제 명령이 막혀 있다). 저장소에는 영향이 없다. 이 워크트리에는 `node_modules` 가 없어 첫 batch 전에 `corepack pnpm install --frozen-lockfile --prefer-offline` 을 돌린다.
- 공용 심볼 fan-in: graphify skip 사유는 `.planning/graphify-out/graph.json` 이 워크트리에 없기 때문이다. 대신 Grep 으로 셌다. `public-pages.ts` 를 import 하는 비시험 파일은 14개이고 `PublicPageKind` 로 분기하는 곳은 `page-seo.ts` 둘과 단일 종류 비교 셋이다. `'type_index'` 를 더해도 컴파일이 깨지지 않는다. `AnalyticsEventParamMap` 소비는 `client.ts` `TrackOnFirstView.tsx` `TrackOnMount.tsx` 셋이고 키를 더하는 변경이라 호환된다. 깨지는 caller 가 없어 batch 분할은 더 필요 없다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 충족 · static `gate_verify.sh --base origin/epic/type-intro-pages-32`(install·test·typecheck·lint·build 다섯 개 green). UX Key 상수·체계 값 상수가 ADR 6절 경로에서 export 된다. 값 원문 대조는 batch 3 의 V4 시험이 맡는다 | skip: 신규 파일만 추가했고 기존 export 를 바꾸지 않았다 | 해당 없음 — 시험 없는 상수 batch | 테스트: 미작성 — 상수 표만 두는 batch 라 결함 종류 다섯에 해당하는 판정이 없다. 값 대조 시험은 batch 3 이 쓴다 |
| 2 | V3 충족 · static `gate_verify.sh --base origin/epic/type-intro-pages-32` 다섯 개 green. `type-profiles.ts` 상수 여섯·타입 넷은 실제 값, 함수는 타입 기본값을 돌려주는 스텁이고 생성 JSON 은 빈 `types` 틀이다. 계획의 `node apps/web/scripts/content/build-type-profiles.ts` 직접 실행은 이 워커 권한에서 거부돼 못 돌렸다(스텁은 import 가 없고 파일에 쓰는 코드가 없다. 종료 코드 0 은 확인하지 못했다) | skip: 신규 파일만 추가했고 기존 export 를 바꾸지 않았다 | 해당 없음 — 시험 없는 상수·스텁 batch | 테스트: 미작성 — 상수와 타입 기본값 스텁뿐이라 결함 종류 다섯에 해당하는 판정이 없다. 판정을 채우는 TASK-1 이 시험을 쓴다 |
| 3 | V4 충족 · unit `apps/web/components/type-pages/__tests__/type-index-link.test.tsx`(고정 문구 13칸 원문·사주 10·태국 7·서양 12(엔진 SIGNS)·생명수 12 정규식·유형 키 32개 slug 왕복·디코딩 형·모르는 slug 와 빈 문자열 null). V3 static 은 `gate_verify.sh --base` 전체 다섯 개가 green 이었다(사주·태국 시험 케이스를 둘로 나누기 전 회차). 나눈 뒤에는 `--only` 로 시험 통과를 다시 확인했다 | skip: 신규 파일만 추가했다 | 구현을 임시로 틀리게 했다. `hubLink` 를 `32가지 유형 보기` 로 바꾸고 `typeKeyForSlug` 의 정규화 재조회를 뺐다. 결과 red 2건(고정 문구 열세 칸·디코딩 형 slug). 되돌린 뒤 green | 테스트: apps/web/components/type-pages/__tests__/type-index-link.test.tsx ← V4 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0. 나머지 8개는 V4 가 요구한 공용 값 원문 대조라 결함 종류 다섯에 들지 않는다<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개. 사주와 태국을 한 케이스에 두었다가 결과가 둘이라 둘로 나눔<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 부분 충족 · static 전체 게이트 중 갱신한 `events-epic-20261104.test.ts` 16건 통과, typecheck·lint·build green. 전체 테스트 단계는 첫 회차에 `en-paywall-pages.test.tsx` 1건이 `Unexpected end of JSON input`(파일 저장소 간헐 실패로 AGENTS.md 에 적힌 유형)으로 떨어졌고 그 파일 단독 재실행은 green 이었다. 최종 green 은 마지막 batch 의 전체 게이트로 확인한다. V3 static 은 typecheck green | 시도했으나 skip: 워크트리에 그래프가 없고 훅이 메인 그래프 질의를 막는다. 대신 Grep 으로 셌다(계획 5절). `AnalyticsEventParamMap` 소비는 `client.ts` `TrackOnFirstView.tsx` `TrackOnMount.tsx` 셋이고 키만 더해 호환된다 | 허용 위치 목록의 `bottom` 을 임시로 뺐다. 결과 red 3건(이벤트별 허용 값 표 통째 비교·허용 위치 목록과 UX Key 표 대조·세 위치 통과). 되돌린 뒤 green | 테스트: apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts ← V1 — 새 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0. 나머지 4개는 ADR-0032 2.6 이벤트 원문 대조라 결함 종류 다섯 밖이고 기존 통째 비교 1건은 두 이름을 더해 고쳤다<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족 · static `gate_verify.sh --base origin/epic/type-intro-pages-32` 다섯 개 모두 green(`GATE_VERIFY_RESULT=green`). 기존 `public-pages.test.ts`·`uiTokens.test.ts` 포함 전체 테스트 통과. V3 static 은 typecheck green. `git diff --stat origin/epic/type-intro-pages-32 -- test/acceptance integration_test/acceptance` 출력 비어 있음 | skip: 워크트리에 그래프가 없고 훅이 메인 그래프 질의를 막는다. 대신 Grep 으로 셌다(계획 5절). `PublicPageKind` 로 분기하는 곳은 `page-seo.ts` 둘과 단일 종류 비교 셋이고 값을 더해도 컴파일이 깨지지 않는다 | 한국어 제목 갈래에서 `locale !== "ko"` 던지기를 임시로 뺐다. 결과 red 1건(영어 판 던짐). 되돌린 뒤 green | 테스트: apps/web/server/seo/__tests__/page-seo.test.ts ← V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 허브 제목 문구 값 대조 1개와 영어 판 부재 시 던짐 1개이며 결함 종류 다섯 밖이다<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V2 충족 · widget `apps/web/components/type-pages/__tests__/type-index-link.test.tsx`(`TypeIndexLink` 의 a 하나·href `/type`·글 `32가지 유형 모두 보기`·`data-ux-key`, 한국어 유형 페이지 렌더에 키 1개, 영어 유형 페이지 렌더에 키 0개). A6 의 `@testing-library/react` 대신 `renderToStaticMarkup` 뒤 jsdom 요소에 넣어 셌다(서버 컴포넌트 기본 export 를 await 한 결과라 이벤트가 필요 없다). V3 static 은 `gate_verify.sh --base origin/epic/type-intro-pages-32` 다섯 개 green(첫 회차는 전역 `JSX` 이름공간이 없어 typecheck·build red, `import type { JSX } from "react"` 로 고쳤다) | skip: 신규 컴포넌트 하나와 유형 페이지 본문 한 줄만 더했고 기존 export 를 바꾸지 않았다 | 유형 페이지 조건을 `locale === "en"` 으로, 링크 href 를 `"/ko" + typeIndexPath()` 로 임시로 바꿨다. 결과 red 3건(href·한국어 1개·영어 0개). 되돌린 뒤 green | 테스트: apps/web/components/type-pages/__tests__/type-index-link.test.tsx ← V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3(이동 목적지 1·한국어만 그리는 조건부 렌더 2)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응. 영어 0개 단언에는 제목 h1 이 그 유형 이름인지 보는 양성 대조를 앞에 뒀다<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V3 충족 · static `gate_verify.sh --base origin/epic/type-intro-pages-32` 다섯 개 green(typecheck·lint 포함). `TypeSystemsSection` `TypeSystemsCta` `TypeExamplesSection` `TypeFaqSection` 이 ADR 6절 props 타입 그대로 export 되고 모두 `null` 을 돌려준다(반환형은 계획 7·8 규칙대로 `JSX.Element \| null`). 런타임 이름 대조는 batch 8 의 V3 unit 이 맡는다 | skip: 신규 파일만 추가했고 기존 export 를 바꾸지 않았다 | 해당 없음 — 시험 없는 스텁 batch | 테스트: 미작성 — `null` 만 돌려주는 스텁이라 결함 종류 다섯에 해당하는 판정이 없다. 렌더 판정을 채우는 TASK-1 이 시험을 쓴다<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 충족 · static `gate_verify.sh --base origin/epic/type-intro-pages-32` 다섯 개 green(`/type` 이 모든 언어에서 `notFound()` 를 던져도 `next build` 가 멈추지 않았다. `force-dynamic` 은 두지 않았다). `git diff --stat origin/epic/type-intro-pages-32 -- test/acceptance integration_test/acceptance` 출력 비어 있음. V3 충족 · unit `apps/web/components/type-pages/__tests__/type-index-link.test.tsx`(모듈 13개를 동적 import 해 런타임 이름 47개 대조, 타입 이름 10개는 같은 파일의 `import type` 과 `expectTypeOf` 로 typecheck 가 확인) + static typecheck green. V5 충족 · static Grep 으로 확인 기록 표에서 `(가)` 5행·`(나)` 3행·`(다)`·`(라)` 각 1행·`(마)` 2행을 셌고 나머지 항목 행에도 빈 칸이 없다. 답이 사실인지는 사람이 근거 줄을 열어 본다 | skip: 신규 파일만 추가했고 기존 export 를 바꾸지 않았다 | `TypeIndexList` 이름을 `TypeIndexListX` 로, 허브 라우트의 `export default` 를 이름 붙은 export 로 임시로 바꿨다. 결과 red 1건(빠진 이름 두 줄이 그대로 찍힘). 되돌린 뒤 green | 테스트: apps/web/components/type-pages/__tests__/type-index-link.test.tsx ← V3 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. V3 이 요구한 export 이름 대조라 결함 종류 다섯 밖이다<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V3 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V3·V4 보강 · 자율 리뷰의 확인필요·제안 셋을 고쳤다. (1) 허브 라우트에 6절이 적은 `generateMetadata` 를 빈 메타데이터 스텁으로 더하고 export 대조 목록에 넣었다 (2) `typeKeyForSlug` 가 깨진 퍼센트 인코딩에서 `URIError` 를 던지던 것을 `null` 로 돌린다 (3) slug 왕복 시험에 등록표 `publicPageSlugs('type')` 와 같은 집합인지 한 줄 더했다. `--only` 부분 게이트 green, 마지막 전체 게이트는 커밋 뒤 한 번 돌린다 | skip: 기존 export 시그니처를 바꾸지 않았다 | catch 안에서 다시 던지게 임시로 바꿨다. 결과 red 1건(`URI malformed`). 되돌린 뒤 green | 테스트: apps/web/components/type-pages/__tests__/type-index-link.test.tsx ← V4 — 새 케이스 1개(깨진 인코딩 slug 는 null) / null 빈값 1. 기존 왕복 케이스에 등록표 집합 단언 1줄<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

후속 task 와 TASK-0d 가 읽는 사실이다.

- TASK-1: ADR 2.3 의 「레이아웃 뒷붙이」 는 코드에 없다(`title.template` 없음. 확인 기록 (마)). `typePageTitle` 이 꼬리(` - 교차운세` 즉 `ui.meta.titleSuffix`)를 포함할지 `generateMetadata` 가 붙일지 TASK-1 이 정해야 한다. `publicPageTitle('type')`(`page-seo.ts:43-47`)이 같은 값을 내야 `llms.txt` 링크 글과 화면 제목이 맞는다. 네 체계 값은 확인 기록 (가) 의 엔진 호출 넷으로 읽고 요일은 `wedNight` 를 `wed` 로 접는다. `json-ld-pages.test.ts:218` 의 「FAQ 없는 한국어 유형 페이지」 대조는 TASK-1 뒤에 대상이 사라진다.
- TASK-2: `llms-txt.ts:20` 은 `legal` 만 거르므로 등록표에 `type_index` 를 넣으면 `llms.txt` 에 허브 줄이 생긴다(ADR 6절은 담지 않는다고 한다). `public-pages.test.ts:52-54` 와 `support/public-urls.ts` 의 개수 고정도 1씩 어긋난다. 홈 링크에 `GuideIndexLink` 클래스를 `className` 으로 넘기면 높이가 52 인데 UXDR 는 44 라고 적었다. 어느 쪽으로 맞출지는 TASK-2 가 정한다. 허브 `generateMetadata` 제목의 꼬리는 위 TASK-1 결정과 같은 쪽으로 맞춘다. `publicPageTitle('type_index','ko')` 는 지금 `hubTitle` 그대로다.
- TASK-0d: `FUN_NOTICE_KO` 는 `i18n/ko/ui.json:15-16` 의 두 줄이며 `TypePage` 렌더에는 들어 있지 않다(확인 기록 (마)). `WESTERN_LABELS` 는 `사수자리` 그대로 두면 된다. `TYPE_SLUGS.en` 은 영어 이름이라 `typeKeyForSlug` 로 풀리지 않는다. 홈 시험은 갱신할 것이 없다(링크 수·HTML·Tab 횟수 단언이 없다. 확인 기록 (나)).
