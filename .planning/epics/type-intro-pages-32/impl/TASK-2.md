<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-15
last-reviewed: 2026-11-15
status: draft
epic-key: type-intro-pages-32
task-id: TASK-2
input-docs:
  - .planning/epics/type-intro-pages-32/brief.md
  - .planning/epics/type-intro-pages-32/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 한국어 유형 목록 허브 `/type` 을 공개 페이지 등록표 항목 `type_index` 로 더해 32 유형으로 잇고, 한국어 홈의 해설 글 모음 링크 바로 다음에 허브 링크를 둔다

## 판정 요약

- 만드는 것: 한국어 허브 `/type` 화면(제목·안내·32줄 한 열 링크 목록과 WebPage 블록)과 메타데이터, 등록표의 `type_index` 항목(사이트맵·대표 주소·대체 주소가 여기서 나온다), 한국어 홈 `GuideIndexLink` 바로 다음의 허브 링크 하나. 영어 허브는 없고 `/en/type` 은 404 다.
- 지금 판정할 것(task V·brief 와 다르게 가는 곳):
  1. `llms-txt.ts` 를 한 줄 고친다. task 2절은 "고치지 않아 허브가 llms.txt 에 들지 않는 것을 확인만 한다" 고 적었지만 현재 코드는 `kind !== "legal"` 로 거르는 방식이라(`llms-txt.ts:20`) 등록표에 허브를 넣으면 한국어 절에 허브 줄이 생긴다. 인수 시험 `robots-llms.test.ts:195-200` 이 한국어 절에 `/type` 링크 0개를 요구하므로 V2 가 빨개진다. 필터에 `type_index` 를 더한다. ADR-0032 2.4·6절의 뜻("허브를 llms.txt 에 담지 않는다")은 그대로이고 수단만 다르다. 근거 위치: task 2절 영향 모듈 넷째 줄, `context/TASK-2.md` 1절 2.4, TASK-0a 구현 문서 N절 TASK-2 줄.
  2. 홈 허브 링크의 높이를 brief 4.3 의 "높이 44" 가 아니라 이웃 `GuideIndexLink` 와 같은 52(`min-h-[52px]`)로 둔다. brief 4.3 은 "같은 꼴, 같은 너비" 와 "높이 44" 를 함께 적었는데 이웃의 실제 높이가 52 라 둘이 맞지 않는다(TASK-0a 확인 기록 「홈 `GuideIndexLink`」). 44 로 두면 두 링크가 서로 다른 높이로 붙는다. 간격은 brief 4.3 대로 12(`mt-3`)로 맞춘다(이웃의 `mt-4` 는 16). 클래스 나머지(`rounded-2xl`·`px-4`·`text-[15px]`)는 이웃과 같다.
  3. batch 를 셋으로 쪼갰다. 오케스트레이터 안내(하나 또는 둘)와 다르지만 둘로 하면 한 batch 가 파일 8개가 되어 5개 상한에 걸린다. V 에는 영향이 없다.
- 남은 위험: 이 task 가 TASK-1 보다 먼저 머지되면 seo-geo-aeo 한국어 유형 본문 골든 실패가 남는다(V2 문구가 허용한다). 홈 링크를 둔 뒤 앞 에픽 홈 시험이 빨개지면 기대값을 고치지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다(task N절). V5 의 화면 측정은 `web_shot.py` 가 개발 서버를 띄워 재는 값이라 색·간격의 시각 판단은 PR 본문 스크린샷을 사람이 본다.

미결 사안: 없음. 위 1·2 는 이 문서가 정한 결정이며 승인 때 함께 판정한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1 컨테이너: 허브는 새 라우트 `/type`(ko, 접두어 없음)이다. 홈 안 모달·바텀시트·화면 안 펼침은 배제한다. 검색 엔진이 사이트맵 주소를 열어 읽어야 하고 유형 페이지 바닥의 「32가지 유형 모두 보기」 가 문서 주소로 이동해야 하기 때문이다(ADR-0032 2.4, UXDR-0025). 시안 헤더 모양은 근거로 쓰지 않았다.
- A2 언어: 허브는 한국어만이다. 기본 export 와 `generateMetadata` 모두 `pageContext` 로 언어를 받아 `locale !== "ko"` 면 `notFound()` 를 던진다. 꺼진 언어(`pageContext` 안 `pageLocale`)도 같은 404 다. 영어 링크·영어 메타는 만들지 않는다.
- A3 줄 내용: 줄 순서는 `TYPE_KEYS`(`@crossfate/axes`, 32개) 그대로다. 줄마다 `Link`(`href={typePagePath(typeKey)}`, 키 `02.type_link`) 하나가 줄 전체이고 안에 유형 이름(`02.type_name`, `typePageHeading`)·한 줄 소개(`typeTagline(typeKey, "ko")`, 키 없음)·꺾쇠 SVG(`aria-hidden`)가 든다. 그림·묶음 제목·정렬·검색·쪽 나누기·주 버튼은 없다. 비어 있거나 실패하는 상태는 없다(`na: loading, empty, error, offline`, brief 4.2).
- A4 줄 모양: 홈 기능 줄(`HomeDashboard.tsx:23-26`)의 클래스를 복사해 쓴다(그 상수는 export 되지 않았고 홈 파일은 건드리지 않는다). 이름은 `font-display text-[17px] font-bold` 이고 소개는 `text-[13px] text-[var(--color-muted)]` 이며 줄 사이는 `border-[var(--color-line)]` 실선이다. `components/ui.ts` 의 `card` 계열 문자열은 쓰지 않는다(`uiTokens.test.ts` 가 잡는다). 이름과 소개는 flex 한 칸에 두려고 `span` 하나로 감싼다. ADR 6절의 `a > span + span + svg` 보다 한 겹 많지만 `data-ux-key` 와 접근 이름은 같다.
- A5 메타: `title` 은 허브 제목 그대로 `description` 은 `hubLead` 다(ADR-0032 2.4·6절. `publicPageTitle` 이 같은 값을 낸다). 꼬리(` - 교차운세`)는 붙이지 않는다. TASK-1 이 유형 페이지 제목에 꼬리를 붙이기로 정하면 허브도 그 쪽으로 맞추는 일은 별도 CR 이다(TASK-0a N절 TASK-2 줄).
- A6 JSON-LD: `webPageJsonLdBlock(findPublicPage("type_index"), "ko", hubLead)`(`page-json-ld.ts:28`)를 그대로 쓴다. `name` 은 `publicPageHeading` 이 내는 허브 제목이고 표지가 꺼지면 `null` 이라 블록이 없다. FAQ 는 없다(`faqItemsFor` 는 홈만 목록을 낸다).
- A7 등록표: 항목은 `{ key: "type_index", kind: "type_index", slug: null, paths: { ko → publicPath("ko", "/type") }, lastModified: null }` 이고 유형 32개 바로 앞에 낸다. 한국어가 꺼져 `paths` 가 비면 담지 않는다. `PublicPageKind` 합 타입은 TASK-0a 가 이미 `type_index` 를 더했다. ADR-0035 의 `omikuji` 가 먼저 들어오면 순서는 `type_index` → 유형 32개 → `omikuji` 이고 두 값을 다 남긴다(늦게 들어가는 쪽이 충돌을 푼다).
- A8 홈 자리: `app/[locale]/page.tsx` 의 `GuideIndexLink` 줄(101행) 바로 뒤 첫 `section`(103행) 앞이다. 한국어에만 둔다(`locale === "ko"`). 해설 글 링크가 없는 빌드(표지 꺼짐·한국어 글 0편)에서는 `HomeDashboard` 바로 뒤가 된다. 이 사이를 가리키는 앞 에픽 순서·형제 단언이 없음은 TASK-0a 확인 기록 (나) 가 확정했다. 홈 시험 여섯 파일(`HOME_TEST_FILES`)은 고치지 않는다.
- A9 시험 위치: 새 비인수 시험은 `apps/web` 아래 `__tests__` 에 둔다. 인수 시험 경로(`test/acceptance`·`integration_test/acceptance`)는 QA 소유라 쓰지 않는다.
- A10 사이트맵: 허브 항목의 대체 주소는 `{ ko: <운영 주소>/type, "x-default": <운영 주소>/type }` 둘이다(영어 경로가 없어 `pageAlternates` 가 경로 있는 언어만 담는다).

## 2. 영향 파일

모두 Read 로 실재를 확인했다. 화면 파일에는 「(화면)」 을 붙였다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/seo/public-pages.ts` | 수정 | `listPublicPages()` 가 유형 32개 `for` 앞(68행 위)에 `type_index` 항목을 낸다. 머리 주석의 순서 문장에 허브를 더한다 | read, qmd |
| `apps/web/server/seo/llms-txt.ts` | 수정 | 20행 필터에 `type_index` 제외를 더한다(판정 요약 1). 함수 주석 "약관은 싣지 않는다" 를 허브까지 말하게 고친다 | read, qmd |
| `apps/web/server/seo/__tests__/public-pages.test.ts` | 수정 | 종류별 개수·총수·경로 합(46→47 · 92→93 · ko 46→47)과 순서 시험 그리고 허브 항목 시험 | read, qmd |
| `apps/web/server/seo/__tests__/llms-txt.test.ts` | 수정 | 한국어 절에 허브 링크가 없고 유형 32개 링크는 그대로임을 단언 | read, qmd |
| `apps/web/server/seo/__tests__/sitemap-entries.test.ts` | 수정 | 허브 주소 1건과 대체 주소 둘 단언 | read, qmd |
| `apps/web/components/type-pages/TypeIndexList.tsx` | 수정 (화면) | TASK-0a 의 `null` 스텁을 `h1` + 안내 `p` + `ul`(32줄)로 채운다 | read |
| `apps/web/app/[locale]/type/page.tsx` | 수정 (화면) | TASK-0a 스텁(모든 언어 `notFound()` 와 빈 메타)을 한국어 화면·메타·WebPage 블록으로 채운다 | read |
| `apps/web/components/type-pages/__tests__/type-index-list.test.tsx` | 신규 | 목록 컴포넌트 시험(줄 32개·순서·경로·Key·꺾쇠) | read |
| `apps/web/app/__tests__/type-hub-page.test.tsx` | 신규 | 허브 라우트 시험(한국어 200·영어 404·메타·JSON-LD) | read |
| `apps/web/app/[locale]/page.tsx` | 수정 (화면) | 101행 바로 다음에 한국어 전용 `TypeIndexLink` 한 줄과 import 한 줄 | read, qmd |
| `apps/web/app/__tests__/home-hub-link.test.tsx` | 신규 | 홈 요소 트리에서 허브 링크 자리·한국어만·영어 없음 단언 | read |

참조만 하고 고치지 않는 것(실재 확인함): `apps/web/server/type-pages/type-page-content.ts`(`typePagePath`·`typeIndexPath`·`typePageHeading`·`typeTagline`), `apps/web/server/type-pages/ux-key.ts`, `apps/web/content/type-pages/type-pages.ko.ts`(`hubTitle`·`hubLead`), `apps/web/components/type-pages/TypeIndexLink.tsx`(`className` 을 주면 기본 클래스를 대체한다), `apps/web/server/seo/page-seo.ts`(`type_index` 갈래 있음), `apps/web/server/seo/page-json-ld.ts`, `apps/web/server/seo/alternates.ts`, `apps/web/components/seo/JsonLdScript.tsx`, `apps/web/components/guides/GuideIndexLink.tsx`.

**손대지 말 것**

- 등록표의 지금 항목과 순서(허브는 유형 앞에 끼울 뿐 다른 항목 위치를 안 바꾼다)와 영어 사이트맵·robots 와 `robots.ts`.
- 홈의 다른 요소 순서·Key(`ux.epic_20261102.01.*`)·FAQ·JSON-LD. 홈 시험 여섯 파일(`HOME_TEST_FILES`)과 `test/acceptance`·`integration_test/acceptance` 아래 모두.
- 유형 페이지 파일과 그 컴포넌트(TASK-1)와 `TypeIndexLink`·`type-page-content.ts`·`TYPE_PAGE_UI_COPY_KO`(TASK-0a)와 `faq-items.ts`와 `seo-english-smoke.ts`(영어 경로가 없는 허브는 `path === undefined` 로 건너뛴다).
- `apps/web/components/ui.ts` 공용 문자열 재사용 금지(A4).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 등록표에 `type_index` 를 더하고 llms.txt 에서 뺀다 | `server/seo/public-pages.ts` `server/seo/llms-txt.ts` `server/seo/__tests__/public-pages.test.ts` `server/seo/__tests__/llms-txt.test.ts` `server/seo/__tests__/sitemap-entries.test.ts` | `corepack pnpm exec vitest run apps/web/server/seo` 통과·건너뜀 0 그리고 `corepack pnpm typecheck` 그리고 `corepack pnpm test integration_test/acceptance/seo-geo-aeo/robots-llms.test.ts -t "TC-seo-geo-aeo-018"` |
| 2 | 허브 화면과 메타데이터 (화면) | `components/type-pages/TypeIndexList.tsx` `app/[locale]/type/page.tsx` `components/type-pages/__tests__/type-index-list.test.tsx` `app/__tests__/type-hub-page.test.tsx` | 두 새 시험 통과 그리고 `corepack pnpm typecheck` 그리고 `corepack pnpm --filter @crossfate/web lint` 그리고 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web/components/type-pages --stack nextjs` 그리고 `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo` |
| 3 | 한국어 홈 허브 링크 (화면) | `app/[locale]/page.tsx` `app/__tests__/home-hub-link.test.tsx` | 새 시험 통과 그리고 `corepack pnpm test integration_test/acceptance/type-intro-pages-32 -t "TC-type-intro-pages-32-00[56]"` 그리고 V3 의 `git diff --stat` 그리고 마지막에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/type-intro-pages-32` 와 `web_shot.py` |

batch 별 구현 규칙은 다음과 같다. 파일마다 모듈 머리에 이 task 가 채웠다는 한 줄 주석을 한국어로 두고 스텁 주석 "TASK-2 가 채운다" 는 지운다.

- 1: `public-pages.ts` 는 유형 `for` 앞에 아래 꼴로 더한다. 새 판정(한국어가 꺼지면 항목 없음과 순서)을 쓰므로 시험이 같은 batch 에 든다.
  ```ts
  const hubPaths = new Map<SiteLocale, string>();
  if (locales.includes("ko")) hubPaths.set("ko", publicPath("ko", "/type"));
  if (hubPaths.size > 0) pages.push(entry("type_index", "type_index", null, hubPaths));
  ```
  `llms-txt.ts` 는 `.filter((p) => p.kind !== "legal" && p.kind !== "type_index")` 로 바꾼다. 시험 변경은 다음과 같다. `public-pages.test.ts` 는 종류별 개수에 `type_index: 1` 을 더하고 총수 47 과 경로 합 93(한국어 47·영어 46)으로 고치며 `countPublicPages("ko")` 47 과 `("en")` 46 으로 고친다. 순서 시험에는 compare < type_index < type 을 더한다. 허브 항목 시험은 `slug` null 과 `paths` 가 `[["ko","/type"]]` 임과 영어 경로 없음을 본다. 한국어만 켠 환경에서도 허브가 한국어 경로 하나로 남는 시험을 더한다. 한국어를 끈 환경값에서 항목이 없는 시험도 더한다(`parseEnabledLocales` 가 받는 꼴을 확인해 쓴다. 한국어를 항상 켜는 구현이면 그 사실과 시험을 못 쓴 이유를 6절 자가검증에 적는다). `llms-txt.test.ts` 는 한국어 절 링크에 `](${ORIGIN}/type)` 가 없고 `/type/` 로 시작하는 줄이 32개임을 본다. `sitemap-entries.test.ts` 는 `url === ${ORIGIN}/type` 항목이 정확히 1건이고 `alternates.languages` 가 `{ ko: ${ORIGIN}/type, "x-default": ${ORIGIN}/type }` 이며 `${ORIGIN}/en/type` 항목이 없음을 본다.
- 2: `TypeIndexList` 는 서버 컴포넌트(props 없음)이고 아래 구조다. `h1`(`02.page_title` 에 글은 `hubTitle` 이고 클래스는 `GuideIndexList` 의 `font-display text-3xl font-bold leading-snug break-keep wrap-break-word sm:text-4xl`)이 먼저 온다. 다음은 안내 `p`(`mt-4 text-[15px] leading-relaxed text-[var(--color-muted)]` 에 글은 `hubLead`)다. 다음은 `ul`(`02.type_list` 에 `mt-8 border-t border-[var(--color-line)]`)이고 그 안에 `TYPE_KEYS.map` 으로 `li`(`border-b border-[var(--color-line)]`) > `Link`(`02.type_link` 에 A4 의 줄 클래스) > 이름·소개 `span` 묶음 + 꺾쇠 SVG(`GuideIndexLink.tsx:17-19` 와 같은 모양에 `aria-hidden`)를 둔다. 키는 `TYPE_INTRO_UX_KEYS` 상수로 쓴다.
  허브 `page.tsx` 는 아래 흐름이다. 공통 함수 `resolveKo(params)` 가 `pageContext` 로 `{ locale, ui }` 를 받고 `locale !== "ko"` 면 `notFound()` 를 던진다. `generateMetadata` 는 `resolveKo` 뒤에 `{ title: hubTitle, description: hubLead, alternates: page ? alternatesMetadata(page, "ko") : undefined }`(`page = findPublicPage("type_index")`)를 낸다. 기본 export 는 `resolveKo` 뒤에 `<main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">` 를 그리고 그 안에 JSON-LD(`ld && <JsonLdScript json={ld} />`)와 사이트 머리 링크(유형 페이지와 같은 `ui.meta.brand` 홈 링크 `font-display text-xs text-[var(--color-gold-soft)]`)와 `TypeIndexList` 를 이 순서로 둔다. `generateStaticParams` 는 두지 않는다(레이아웃의 `generateStaticParams` 가 켜진 언어를 만들고 영어는 404 로 굳는다. 스텁도 같은 모양으로 빌드를 통과했다). 줄 순서·경로 집합(판정 순서)과 한국어만 그리는 조건부 판정이 새로 생기므로 시험이 같은 batch 에 든다.
  `type-index-list.test.tsx`(jsdom 환경에서 `renderToStaticMarkup`)는 다음을 본다. `02.page_title` 1개와 그 글. `02.type_list` 안 `02.type_link` 32개. 링크 순서가 `TYPE_KEYS` 순서임. `href` 가 시험 안 독립 식(`/type/` + `encodeURIComponent(이름.replace(/\s+/g, "-"))`)과 같고 겹침 0 임. 링크마다 `02.type_name` 1개가 있고 그 글이 유형 이름임. 이름 뒤 소개 글이 `typeTagline` 과 같고 비어 있지 않음. 링크마다 `svg[aria-hidden="true"]` 1개. 목록 안 `img`·`button` 0개.
  `type-hub-page.test.tsx` 는 `ENABLED_LOCALES=ko,en`·`NEXT_PUBLIC_SITE_URL`·`SEO_GEO_AEO_INDEXING=on` 을 `vi.stubEnv` 로 정하고 `afterEach` 에서 `vi.unstubAllEnvs()` 로 되돌린다. 한국어 렌더는 던지지 않고 `main` 안에 목록이 있어야 한다. 영어와 꺼진 언어(`ja`)는 `notFound` 계열 오류(`digest` 가 `NEXT_HTTP_ERROR_FALLBACK;404`)를 던져야 한다. 메타는 `title`·`description`·`alternates.canonical`(`${ORIGIN}/type`)·`languages`(`ko`·`x-default`)가 위 값과 같고 영어 메타 호출은 던져야 한다. JSON-LD 는 `script[type="application/ld+json"]` 가 정확히 1개이고 파싱한 `@type` 이 `WebPage` 이며 `name` 이 허브 제목이고 `description` 이 `hubLead` 이며 `url` 이 `${ORIGIN}/type` 이다. 표지를 끈 환경(`SEO_GEO_AEO_INDEXING=off`)에서는 0개다. 파일 머리에 `vi.mock("server-only", () => ({}))` 를 둔다.
- 3: 홈 `page.tsx` 에는 import 한 줄(`import { TypeIndexLink } from "@/components/type-pages/TypeIndexLink";`)과 101행 바로 다음 한 줄만 더한다.
  ```tsx
  {locale === "ko" && (
    <TypeIndexLink
      uxKey="ux.type_intro_pages_32.03.hub_link"
      className="mt-3 flex min-h-[52px] items-center justify-between rounded-2xl border border-[var(--color-line)] px-4 text-[15px] font-semibold break-keep wrap-break-word"
    />
  )}
  ```
  `TypeIndexLink` 의 `uxKey` 타입이 `03.hub_link` 리터럴을 받는다(`TypeIndexLink.tsx:9`). 간격만 `mt-3` 이고 나머지는 `GuideIndexLink.tsx:14` 와 글자까지 같다. 해설 글 링크가 없을 때의 간격은 V5 스크린샷을 보고 어색하면 `mt-4` 로 맞춰도 된다(그 경우 6절에 적는다). `home-hub-link.test.tsx` 는 `Home({ params })` 가 돌려주는 요소 트리를 렌더하지 않고 훑는다. 파일 머리에 `server-only`·`next/server`(`connection` 을 즉시 끝나는 함수로)·`@/server/home/reading-count`(`getHomeReadingCount` 가 `null`)를 `vi.mock` 으로 대체한다. `next/server` 대체가 듣지 않으면 인수 시험 머리처럼 `@/node_modules/next/server.js` 경로로 대체한다. 단언은 다음과 같다. (a) 한국어에서 `uxKey` 가 `03.hub_link` 인 요소가 정확히 1개이고 `className` 에 `mt-3`·`min-h-[52px]`·`rounded-2xl` 이 있다. (b) 그 요소 바로 앞 형제는 `guideIndexLinkLang("ko", getGuideArticles())` 가 null 이 아니면 `GuideIndexLink` 이고 null 이면 `HomeDashboard` 이다. 바로 뒤 형제는 `section` 이다(표지를 켠 환경과 끈 환경 둘 다 본다). (c) 영어에서는 그 키를 가진 요소가 0개다. 이 batch 가 "한국어만 그리는 조건부 렌더" 판정을 새로 쓰므로 시험이 같은 batch 에 든다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3 | integration | `corepack pnpm test integration_test/acceptance/type-intro-pages-32 -t "TC-type-intro-pages-32-00[56]"`. TC-005 는 허브 한국어 200·`02.page_title` 글·`02.type_link` 32개와 경로 집합·`canonical`·영어 404·사이트맵 허브 1건·robots 셋 허용·유형 페이지마다 허브 링크를 본다. TC-006 은 홈 `03.hub_link` 1개·경로 `/type`·조상에 카드 목록 없음·허브 열림·홈 시험 blob 불변·자식 vitest 통과를 본다. 두 TC 가 쓰는 상수는 이 문서 N절에 옮겼다 | `corepack pnpm test integration_test/acceptance/type-intro-pages-32 -t "TC-type-intro-pages-32-00[56]"` 에서 TC-type-intro-pages-32-005·006 이 통과하고 건너뜀이 0 이다(integration). |
| V1 | 2, 3 | widget | `type-index-list.test.tsx`·`type-hub-page.test.tsx`·`home-hub-link.test.tsx` 가 줄 32개·순서·경로와 한국어 200·영어 404 와 홈 허브 링크가 한국어에만 있고 `GuideIndexLink` 바로 뒤·첫 `section` 앞임을 본다 | `corepack pnpm test integration_test/acceptance/type-intro-pages-32 -t "TC-type-intro-pages-32-00[56]"` 에서 TC-type-intro-pages-32-005·006 이 통과하고 건너뜀이 0 이다(integration). |
| V2 | 1, 2 | integration | `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo`. 등록표에 허브가 들면 사이트맵 수·공개 주소 수·`pageCall` 표 `/type`·JSON-LD `WebPage` 1개가 맞는다. llms.txt 한국어 절 링크 수는 필터 변경(batch 1)으로 맞는다 | `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo` 에서 사이트맵·공개 주소 수·llms.txt·robots 시험의 실패가 0 이다. 한국어 유형 본문 골든 실패는 TASK-1 몫이라 센다(TASK-1 이 먼저 머지됐으면 그 실패도 0 이다). |
| V2 | 1 | unit | `public-pages.test.ts`(47개·경로 93·순서·한국어 꺼짐 시 항목 없음)와 `llms-txt.test.ts`(허브 링크 없음)와 `sitemap-entries.test.ts`(허브 1건·대체 주소 둘) | `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo` 에서 사이트맵·공개 주소 수·llms.txt·robots 시험의 실패가 0 이다. 한국어 유형 본문 골든 실패는 TASK-1 몫이라 센다(TASK-1 이 먼저 머지됐으면 그 실패도 0 이다). |
| V3 | 3 | static | `git diff --stat origin/epic/type-intro-pages-32 -- test/acceptance/epic-20261102/consent-banner.test.tsx test/acceptance/epic-20261102/consent-persist.test.tsx test/acceptance/epic-20261102/consent-withdraw.test.tsx integration_test/acceptance/epic-20261102/home-cards.test.ts integration_test/acceptance/epic-20261102/reading-count.test.ts integration_test/acceptance/epic-20261102/reading-count-perf.test.ts` 출력이 빈다. 같은 사실을 TC-006 (3)의 blob 해시 단언이 한 번 더 막는다. 참조는 로컬에 없을 수 있는 `epic/type-intro-pages-32` 대신 `origin/` 접두를 쓴다(TASK-0a 와 같다) | TC-type-intro-pages-32-006 (3)이 쓰는 `HOME_TEST_FILES` 의 `git diff --stat epic/type-intro-pages-32 -- <그 파일들>` 출력이 비어 있다(홈 시험 기대값을 고치지 않았다). |
| V4 | 3 | static | 마지막 batch 에서 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/type-intro-pages-32`(install·test·typecheck·lint·build 다섯 개 green)와 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web/components/type-pages --stack nextjs` 위반 0 을 본다. batch 1·2 끝에도 같은 `ui_lint` 와 `typecheck` 를 돈다 | CIC-0001 다섯 명령이 green 이고(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`), `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web/components/type-pages --stack nextjs` 위반이 0 이다. |
| V5 | 3 | static | `python3 ~/.ai-config/scripts/ultra/web_shot.py --out <디렉토리> /type /` 를 돌려 375·1280 두 폭에서 가로 넘침 0·콘솔 오류 0 을 `WEB_SHOT_RESULT=ok` 로 확인한다(한국어 홈은 해설 글 링크가 개발 서버에서 보이는지에 따라 허브 링크가 한 줄이거나 두 줄이다) | 허브 `/type` 과 한국어 홈을 375·1280 폭으로 띄워(`python3 ~/.ai-config/scripts/ultra/web_shot.py`) 가로 넘침 0, 콘솔 오류 0, 허브 줄이 32개임을 PR 본문에 적는다. |
| V5 | 2 | widget | `type-index-list.test.tsx` 의 "`02.type_link` 32개" 단언이 허브 줄 32개를 센다. 이 수를 PR 본문에 옮겨 적는다 | 허브 `/type` 과 한국어 홈을 375·1280 폭으로 띄워(`python3 ~/.ai-config/scripts/ultra/web_shot.py`) 가로 넘침 0, 콘솔 오류 0, 허브 줄이 32개임을 PR 본문에 적는다. |

## 5. 리스크·트레이드오프

- 리스크: llms.txt 를 고치지 않으면 허브가 한국어 절에 들어간다(판정 요약 1). 대응: batch 1 에서 필터 한 줄과 시험으로 막는다. 인수 시험의 기대 개수 식(`expectedCount - 약관 - hubCount`)이 이 필터와 맞는다.
- 리스크: batch 1 머지 지점에서 사이트맵이 아직 404 인 허브 주소를 낸다(batch 2 가 화면을 채우기 전). 대응: 같은 PR 안의 중간 커밋일 뿐 배포되지 않는다. batch 1 과 2 를 따로 머지하지 말고 한 PR 로만 머지한다.
- 리스크: 홈 링크가 앞 에픽 홈 시험을 깨뜨릴 수 있다. 대응: 자리를 대조 밖 구간(TASK-0a 확인 기록 (나))에 두었고 V1 TC-006 (4)가 여섯 파일을 자식 vitest 로 돌려 잡는다. 빨개지면 기대값을 고치지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다.
- 리스크: `ENABLED_LOCALES` 가 꺼져 있는 개발 서버에서는 영어 허브 확인이 안 된다(AGENTS.md). 대응: 영어 404 는 `type-hub-page.test.tsx` 의 환경 대체와 TC-005 가 본다.
- 리스크: ADR-0035 `omikuji` 와 `public-pages.test.ts` 개수 줄이 겹칠 수 있다. 대응: 늦게 들어가는 쪽이 충돌을 풀고 두 값을 다 남긴다(A7).
- 공용 심볼 fan-in: graphify skip 사유는 이 워크트리에 `.planning/graphify-out/graph.json` 이 없고 훅이 메인 그래프 질의를 막기 때문이다. 대신 qmd lex 와 Read 로 셌다. `listPublicPages` 를 부르는 비시험 파일은 `sitemap-entries.ts`(허브를 그대로 낸다)·`llms-txt.ts`(고침)·`faq-items.ts`(홈이 아니면 목록 없음)·`seo-english-smoke.ts`(영어 경로 없는 항목은 건너뜀)·`public-pages.ts` 내부 함수 둘이다. 반환 항목 하나가 늘고 시그니처는 그대로라 호환된다. `PublicPageKind` 로 분기하는 `page-seo.ts` 둘은 TASK-0a 가 이미 `type_index` 갈래를 두었다. caller 5 초과인 `findPublicPage` 는 키로 찾는 함수라 항목 추가에 영향받지 않는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit 사유 {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다. 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2(unit) 충족 · unit `apps/web/server/seo/__tests__/public-pages.test.ts`·`llms-txt.test.ts`·`sitemap-entries.test.ts` (`gate_verify.sh --only` 세 파일 GATE_PARTIAL_RESULT=green). V2(integration) batch 1 몫 충족 · `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo` 에서 robots-llms 3건(TC-018 포함) 통과, 사이트맵 수 TC-001·env 60건 통과. 남은 실패 4건(TC-005·049·051·055)은 모두 `/type` 렌더가 아직 스텁 404 라 나며 batch 2 몫이다. typecheck 는 마지막 batch 의 전체 래퍼에서 돈다. 계획과 다른 점: 한국어는 `parseEnabledLocales` 가 늘 요구해(빠지면 던짐) "한국어를 끄면 항목 없음" 갈래와 그 시험은 닿을 수 없어 쓰지 않았고 허브 항목은 조건 없이 한국어 경로 하나로 낸다 | skip: export 시그니처·이름·상수 변경 없음(`listPublicPages` 반환 항목 하나 증가). graphify MCP 가 이 워커에서 막혀 있음. caller 는 계획 5절의 qmd·Read 셈(비시험 4파일)을 따름 | 허브 항목 줄을 주석 처리 → public-pages·sitemap-entries 6건 red. llms 필터를 `p.kind !== "legal"` 로 되돌림 → llms-txt 1건 red(한국어 절에 `/type)` 링크). 둘 다 복원 뒤 green | 테스트: `public-pages.test.ts`·`llms-txt.test.ts`·`sitemap-entries.test.ts` ← V2 — 케이스 7개(새 4·고침 3) / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 1·화면 동작 4<br>테스트 이름: 제목 6개 대조(새 4·고친 1·그대로 1), 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V2·결함 종류 대응. "한국어만 켜도 남는다" 는 영어가 켜졌을 때만 허브를 내는 변이를 물어 둠<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1(widget) batch 2 몫 충족 · widget `apps/web/components/type-pages/__tests__/type-index-list.test.tsx`·`apps/web/app/__tests__/type-hub-page.test.tsx` (`gate_verify.sh --only` 두 파일과 `type-index-link.test.tsx` 함께 GATE_PARTIAL_RESULT=green). V2(integration) 충족 · `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo --silent` 22파일 119건 통과 실패 0(batch 1 때 남은 TC-005·049·051·055 가 풀림. 한국어 유형 본문 골든 TC-015 도 통과). V5(widget) 충족 · 「목록을 그리면 유형 링크 32개가…」 가 32줄을 셈. V4 일부 · `ui_lint.py apps/web/components/type-pages --stack nextjs` 출력 없음(위반 0). typecheck·lint 는 마지막 batch 의 전체 래퍼에서 돈다. 계획과 다른 점: 머리 링크와 제목 사이 간격을 주려고 `TypeIndexList` 를 `mt-4` div 로 감쌌다(유형 페이지의 머리 링크 다음 간격과 같다) | skip: 새 export 없음. `TypeIndexList` 반환 타입을 `JSX.Element \| null` 에서 `JSX.Element` 로 좁혔고 props 는 그대로(부르는 곳은 허브 page.tsx 하나와 6절 심볼 시험) | 허브 page 의 `locale !== "ko"` 줄을 주석 처리 → 라우트 시험 영어 2건 red(ja 는 pageContext 가 막아 통과). 목록을 `[...TYPE_KEYS].reverse()` 로 → 목록 시험 2건 red. 복원 뒤 green | 테스트: `type-index-list.test.tsx` ← V1·V5, `type-hub-page.test.tsx` ← V1·V2 — 케이스 11개(목록 4·라우트 7, 언어 404 는 it.each 2) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 9<br>테스트 이름: 제목 10개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V·결함 종류 대응. 주소 기대값은 등록표 함수를 거치지 않고 이름에서 바로 만들어 구현과 출처를 나눔<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1(widget) batch 3 몫 충족 · widget `apps/web/app/__tests__/home-hub-link.test.tsx` (`gate_verify.sh --only` GATE_PARTIAL_RESULT=green). V1(integration) 미충족 · `corepack pnpm test integration_test/acceptance/type-intro-pages-32 -t "TC-type-intro-pages-32-00[56]"` 에서 TC-006 통과, TC-005 실패(건너뜀 0, 나머지 18건은 -t 로 빠짐). TC-005 실패 줄은 `task2-hub.test.ts:118` 「유형 링크의 경로 집합」이다. `support/render.ts` 의 `pathOf` 가 `decodeURI` 로 한글 경로를 내는데 기대값 `TYPE_SLUGS.ko` 는 퍼센트 인코딩 형이라 href 를 어떻게 내도 두 집합이 같아질 수 없다(받은 값 `/type/겨울-소나무-까치`, 기대 `/type/%EA%B2%A8...`). 링크 수 32·제목·목록 Key 단언은 그 앞에서 통과했다. 인수 시험은 QA 소유라 고치지 않았다. V3 충족 · static `git diff --stat origin/epic/type-intro-pages-32 -- <HOME_TEST_FILES 여섯>` 출력 없음, TC-006 의 blob·자식 vitest 단언도 통과. V5 충족 · static `web_shot.py --out <저장소 밖> /type /` WEB_SHOT_RESULT=ok shots=6(두 경로 375·1280·375 다크 모두 HTTP 200·넘침 0·scrollY 0·콘솔 0). 캡처를 열어 봤고 허브 32줄, 개발 서버 홈은 해설 글 링크가 꺼져 있어 허브 링크가 대시보드 바로 뒤에 12 간격으로 붙으며 어색하지 않아 `mt-3` 을 그대로 뒀다. V4 는 마지막 전체 래퍼 결과로 판정(보고서) | skip: export 변경 없음(홈 page.tsx 에 JSX 한 덩어리와 import 하나) | 홈의 `locale === "ko" &&` 를 `true &&` 로 바꾸고 해설 글 링크를 허브 링크 뒤로 옮김 → 영어 홈 1건과 표지 on 1건 red(off 는 해설 글 링크가 없어 그대로 통과, on 에서 해설 글 링크가 실제로 그려짐을 같이 확인). 복원 뒤 green | 테스트: `home-hub-link.test.tsx` ← V1 — 케이스 3개(한국어 표지 on·off 는 it.each 2, 영어 1) / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 0·화면 동작 1<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V1·결함 종류 대응. 앞 형제가 해설 글 링크인 경우와 대시보드인 경우가 다른 결과라 나눔<br>모킹: `connection`·`getHomeReadingCount` 둘(상한 3 미만, `server-only` 는 빌드 막이라 세지 않음)<br>주석 문체: 직역·의인화·자리 0건 |

### 마지막 전체 게이트

- `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/type-intro-pages-32` 첫 회차는 `usd-reference-pages.test.tsx` 1건이 `Unexpected end of JSON input` 으로 red 였다. 이 task 와 무관한 파일 저장소 시험이고 AGENTS.md 「검증」 에 적힌 간헐 실패다. 그 파일만 `--only` 로 다시 돌려 `GATE_PARTIAL_RESULT=green` 을 받았다.
- 다시 돈 전체 게이트는 `GATE_VERIFY_RESULT=green checks=5 sha=4c9177ba`(install·test·typecheck·lint·build) 다. V4 충족.

### 결정 기록: 인수 시험 TC-type-intro-pages-32-005 수정 요청

- 어느 시험: `integration_test/acceptance/type-intro-pages-32/task2-hub.test.ts:91`·`:118` 「유형 링크의 경로 집합」.
- 왜 계획과 다른가: 테스트 계획 TC-005 는 "`02.type_link` 의 `href` 를 `pathOf` 로 푼 집합이 `TYPE_PATHS` 와 같다" 고 적었다(`context/TASK-2.md` 3절). 시험의 `pathOf`(`support/render.ts:30-31`)는 `decodeURI` 로 한글 경로를 낸다. 기대값 `TYPE_PATHS` 는 `TYPE_SLUGS.ko`(`seo-geo-aeo/support/constants.ts:49-52`, `toSlug` = `encodeURIComponent`) 로 만든 퍼센트 인코딩 형이다. 그래서 링크 주소를 어떤 형으로 내도 두 집합이 같아질 수 없다. 계획의 뜻(허브 32줄이 32 유형 경로로 겹침 없이 잇는다)은 구현이 지킨다. 링크 주소는 `typePagePath(typeKey)` 이고 유형 페이지의 다른 유형 링크와 같은 형이다.
- 탐침: 91행을 `TYPE_SLUGS.ko.map((slug) => decodeURI(\`/type/${slug}\`))` 로 임시로 바꿔 `corepack pnpm test integration_test/acceptance/type-intro-pages-32 -t "TC-type-intro-pages-32-00[56]"` 를 돌렸다. TC-005·006 둘 다 통과, 건너뜀 0(나머지 18건은 `-t` 로 빠짐). 탐침은 Edit 로 되돌렸고 커밋하지 않았다.
- 처리: QA 소유 시험이라 고치지 않고 시험 수정을 요청한다(`needs_test_fix`). V1(integration) 은 그 수정 뒤에 충족된다.

- 결정 기록 (2026-11-15, 하네스): `integration_test/acceptance/type-intro-pages-32/task2-hub.test.ts` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-3(PR #577)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-3 -->

## N. Notes

후속 task 와 워커가 읽는 사실이다.

- 인수 시험이 기대하는 값(`integration_test/acceptance/type-intro-pages-32/task2-hub.test.ts`와 `support/`). `renderUrl(${PROD_ORIGIN}/type)` 이 `pageCall` 로 허브 모듈과 `{ locale: "ko" }` 를 받아 기본 export 를 부르고 `I18nProvider` 로 감싼다. 그래서 허브 기본 export 는 `params` 만 읽는다(`searchParams` 를 요구하지 않는다). 영어(`/en/type`)는 `notFound` 계열 오류가 나야 404 다. Key 는 `TYPE_INTRO_UX_KEYS` 의 `typeHubLink`·`hubTitle`·`hubList`·`hubTypeLink`·`hubTypeName`·`homeHubLink` 와 글자까지 같아야 한다. 고정 문구는 `TYPE_PAGE_UI_COPY_KO` 의 `hubLink`(`32가지 유형 모두 보기`)와 `hubTitle` 이다. TC-005 는 `canonical === ${PROD_ORIGIN}/type`·사이트맵 허브 1건·robots 셋 허용을 본다. TC-006 은 홈 `03.hub_link` 의 경로 `/type`·글·조상에 `ux.epic_20261102.01.card_list` 없음을 본 다음 허브 열림과 `HOME_TEST_FILES` 여섯 파일의 blob 해시·자식 vitest 결과를 본다.
- seo-geo-aeo 가 허브를 기대하는 곳(TASK-0d 가 이미 맞췄고 이 task 는 고치지 않는다): `support/public-urls.ts`(`hubCount`·`expectedCount`·`expectedPublicUrls`), `support/page-call.ts:33·65`(`TYPE_HUB_MODULE`), `env.test.ts:81-97·243-244`(한국어 47개·영어 46개), `robots-llms.test.ts:195-200`(llms 한국어 절에서 허브 제외), `sitemap.test.ts:62`, `json-ld-quality.test.ts:225`(`/type` 도 `WebPage` 1개). batch 1·2 가 끝나면 이 시험들의 허브 몫이 green 이다.
- TASK-1 과 맞출 것: 허브 제목에 사이트 꼬리를 붙일지는 TASK-1 이 유형 페이지 제목에서 정한 쪽을 따라 CR 로 맞춘다(A5). `publicPageTitle("type_index")` 와 `generateMetadata` 가 같은 값을 내므로 한쪽만 바꾸지 않는다.
- ADR-0034 의 착지 경로 묶음은 허브 `/type` 도 유형 페이지와 같은 `type` 묶음이라 이 task 는 그 표를 고치지 않는다(ADR-0032 2.4).
