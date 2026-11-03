<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: draft
epic-key: seo-geo-aeo
task-id: TASK-2
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 운영 주소·표지·지금 동작 값·공개 페이지 등록표를 두고 공개 페이지에 대표 주소·대체 주소와 홈 소유 확인 메타를 단다

## 판정 요약

- 만드는 것: TASK-0a 스텁 다섯(`site-origin`·`locales`·`verification`·`public-pages`·`alternates`)과 `page-seo` 의 몸체를 채웁니다. 홈·유형·체계 해설·비교·약관의 `generateMetadata` 가 등록표를 거쳐 대표 주소와 언어별 대체 주소를 냅니다. 홈은 표지와 상관없이 환경값이 있으면 구글·네이버 소유 확인 메타를 냅니다. 표지가 꺼지면 `legacyAlternates(pathname)` 를 내고 `getSiteOrigin()` 을 부르지 않습니다. 유형 slug 변환은 `lib/typeSlug.ts` 로 꺼내 등록표와 유형 페이지가 같은 함수를 씁니다.
- 지금 판정할 것:
  - `SITE_LOCALES` 를 켜진 언어와 별개로 `['ko','en']` 상수로 고정합니다. 스텁이 상수 배열 타입이고 UXDR-0010·0018 이 "한국어·영어 밖 언어가 켜져도 영어판에 머문다"고 정했기 때문입니다. 등록표 경로는 `SITE_LOCALES` 와 `enabledLocales(env)` 의 교집합입니다. ADR-0009 2절 「언어와 hreflang」 원문은 brief 에 없어 대조하지 못했습니다.
  - `release.ts` 몸체는 채우지 않습니다. 스텁 머리말이 TASK-7 몫이라 했고 task 2절도 `release`·`legacy` 는 TASK-0a 값을 유지하라 했습니다. 그래서 이 task 머지 직후 실제 환경의 `isIndexingReleased()` 는 항상 거짓이고 페이지는 늘 `legacyAlternates` 쪽을 탑니다. 표지가 켜진 분기는 인수 시험이 `release` 를 대체해야만 닿습니다.
  - 체계 해설·비교 등록표 키는 `system:<slug>`·`compare:<slug>` 입니다(INDEX N절 1 권고이고 상류 답은 아직 없음). 답이 다르면 이 task 를 blocked 로 돌립니다.
  - 유형 항목의 키는 `type:<축 조합 키>` 이고 `slug` 는 한국어판 slug 입니다. 유형 slug 는 언어마다 달라서(이름을 주소에 넣음) 언어별 경로는 `paths` 가 들고 있습니다.
  - 해설 글 목록 항목은 표지가 켜져 있고 그 언어 글이 1편 이상일 때만 만듭니다. 글 0편이면 항목이 없습니다(V4 의 "해설 글·목록 0"). 한쪽 언어 글만 있으면 그 언어 경로만 `paths` 에 둡니다.
  - 약관 영어판은 없습니다(live 판이 KR/ko 하나). 약관 항목의 `paths` 는 한국어만이고 대체 주소는 `ko`·`x-default` 둘입니다.
  - `page-seo` 의 해설 글 갈래(`guide`·`guide_index`)는 던집니다. 그 제목은 TASK-4 의 해설 글 문구 파일 몫입니다.
- 남은 위험:
  - `release` 가 스텁이라 표지가 켜진 실제 동작은 이 task 에서 인수 시험의 대체로만 보입니다. TASK-7 이 몸체를 채운 뒤 TC-033 이 실제 경로를 닫습니다.
  - TC-005·007·008·050 은 이 task 몫이 아니라 red 로 남아도 됩니다(4절 설명).
  - 이 worktree 에는 `apps/web/node_modules` 가 없어 Next 16 metadata 문서를 읽지 못했습니다. 워커가 설치 뒤 4절 첫 항목의 문서를 확인합니다.
  - 이 세션에서 Bash 가 막혀 `verify_gate_mapping.py`·`ls`·테스트 실행을 하지 못했습니다. 경로 실재는 Read·Glob·Grep 으로 확인했습니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 체계 해설·비교 페이지가 slug 여럿인 것에 대한 상류 답(INDEX N절 1) | 상류 PO·QA(대화 세션이 전달) | 권고대로 `system:<slug>`·`compare:<slug>` 를 확정하거나 다른 답이 오면 TASK-2 를 다시 엽니다 |

## 1. 가정·전제

- A1: 등록표 순서는 홈 → 체계 해설(`SYSTEM_SLUGS` 순서 4개) → 비교(`getMessages('ko').compares` 순서 6개) → 유형 32개(한국어 `typeNames` 순서) → 약관(`LEGAL_SLUGS` 순서에서 그 언어에 문서가 있는 것) → 해설 글 목록 → 해설 글(`getGuideArticles()` 첫 등장 순서)입니다.
- A2: 항목의 언어별 경로는 `publicPath(locale, rest)` 로만 만듭니다. 한국어 접두어 문자열을 `server/seo` 에 쓰지 않습니다(V2). 체계·비교는 언어별로 `findGuide`(`lib/systemGuide`)·`findCompare`(`lib/compareGuide`)가 그 slug 를 알 때만 그 언어 경로를 넣습니다.
- A3: `pageAlternates(page, locale)` 는 `canonical` 을 그 언어 경로의 절대 주소로 만듭니다. `languages` 는 `SITE_LOCALES` 순서로 `hreflangOf(l)` 를 키로 절대 주소를 담습니다. `x-default` 는 `X_DEFAULT_LOCALE`(`ko`) 경로가 있을 때만 더합니다(TC-007 은 영어 전용 글에 `en` 하나만 기대). `page.paths` 에 없는 언어를 부르면 일반 `Error` 를 던집니다. 페이지가 그 언어로 렌더되지 않으므로 정상 흐름에는 오지 않습니다.
- A4: `alternatesMetadata(page, locale)` 는 `isIndexingReleased()` 가 거짓이면 `legacyAlternates(그 언어 경로) ?? {}` 를 냅니다. 이때 `getSiteOrigin()` 을 부르지 않습니다. 참이면 `{ canonical, languages }` 를 냅니다. 빈 `{}` 는 Next 가 아무 태그도 내지 않아 기존 화면이 변하지 않습니다.
- A5: `getSiteOrigin()` 은 `process.env.NEXT_PUBLIC_SITE_URL` 을 글자 그대로 호출 때마다 읽습니다(빌드 치환 대상이고 시험이 `vi.stubEnv` 로 바꿈). 없음·빈 값·`new URL` 실패·`http:`/`https:` 아님은 `SiteOriginError` 입니다. 통과하면 `url.origin` 을 냅니다. 요청 헤더를 읽지 않습니다. `absoluteUrl(path)` 는 `origin + path` 이고 홈 `/` 는 끝 `/` 를 지킵니다(TC-005 가 `.../` 와 같음을 단언). 슬래시로 시작하지 않는 입력은 `Error` 를 던집니다.
- A6: `siteVerificationMetadata(env?)` 는 `env ?? process.env` 에서 두 이름을 읽어 앞뒤 공백을 자르고 비면 뺍니다. 구글은 `{ google }` 이고 네이버는 `{ other: { 'naver-site-verification': 값 } }` 입니다. 둘 다 비면 `undefined` 입니다. 홈 페이지만 호출합니다. 홈은 `connection()` 으로 요청 때 그려져 런타임 값을 읽습니다. 값을 배포 환경에 넣는 일은 TASK-8 운영 절차입니다.
- A7: `page-seo` 는 페이지가 이미 쓰는 메시지 키를 함수로 꺼내기만 합니다. `homeDescription` 은 `ui.home.metaDescription` 입니다. `publicPageTitle` 은 각 페이지 `generateMetadata` 의 `title` 과 같은 값입니다. `publicPageHeading` 은 `h1` 텍스트입니다(홈은 `ui.home.title` 이고 비교는 `titlePair` 뒤 `titleQuestion` 을 한 칸 띄움). 홈 `h1` 은 부제 `span` 이 안에 있어 어느 쪽이 맞는지는 TASK-3 의 JSON-LD 시험이 가립니다. 이 task 는 첫 글을 정한 것이며 추정입니다.
- A8: 비-UI 메타 task 입니다. UX-seo-geo-aeo-04 는 모든 상태가 `na:` 라 화면 명세 표가 없습니다. 컨테이너 대안 비교와 근본 원인 표는 해당 없습니다.
- A9: `isPrivatePath(pathname)` 은 첫 칸이 지원 언어 접두어(`SUPPORTED_LOCALES` 전체이고 켜짐 여부 무관)면 떼어 냅니다. 그다음 칸이 `PRIVATE_PATH_SEGMENTS` 에 있으면 참입니다. 꺼진 언어의 비공개 주소도 참으로 둡니다(보수 쪽).

## 2. 영향 파일

아래 경로는 Read·Glob·Grep 으로 실재를 확인했습니다. 신규 파일은 같은 이름이 없음을 Glob 으로 확인했습니다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/seo/site-origin.ts` | 수정 | 스텁 몸체 `getSiteOrigin`·`absoluteUrl`·`SiteOriginError` | read |
| `apps/web/server/seo/locales.ts` | 수정 | `SITE_LOCALES`·`isSiteLocale`·`hreflangOf` 몸체 | read |
| `apps/web/server/seo/verification.ts` | 수정 | `siteVerificationMetadata` 몸체 | read |
| `apps/web/server/seo/public-pages.ts` | 수정 | 등록표 `listPublicPages`·`findPublicPage`·`isPrivatePath` | read |
| `apps/web/server/seo/page-seo.ts` | 수정 | `homeDescription`·`publicPageTitle`·`publicPageHeading` | read |
| `apps/web/server/seo/alternates.ts` | 수정 | `pageAlternates`·`alternatesMetadata` | read |
| `apps/web/server/seo/__tests__/site-basics.test.ts` | 신규 | 운영 주소·언어 상수·소유 확인 메타 단위 시험 | read |
| `apps/web/server/seo/__tests__/public-pages.test.ts` | 신규 | 등록표 개수·순서·경로·표지 꺼짐·글 픽스처·비공개 판정과 V4 한 줄 출력 | read |
| `apps/web/server/seo/__tests__/alternates.test.ts` | 신규 | 대표·대체 주소와 표지 꺼짐 분기(주소 원천을 부르지 않음) | read |
| `apps/web/lib/typeSlug.ts` | 신규 | 유형 이름과 slug 변환(`toSlug`·`fromSlug`)을 페이지에서 꺼냄 | read |
| `apps/web/app/[locale]/page.tsx` | 수정 | 홈 `generateMetadata` 에 alternates·verification 을 달고 description 을 `homeDescription` 으로 | read |
| `apps/web/app/[locale]/type/[slug]/page.tsx` | 수정 | 지역 `toSlug`·`fromSlug` 를 `lib/typeSlug` 로 바꾸고 `generateMetadata` 에 alternates | read |
| `apps/web/app/[locale]/system/[slug]/page.tsx` | 수정 | `generateMetadata` 에 alternates | read |
| `apps/web/app/[locale]/compare/[slug]/page.tsx` | 수정 | `generateMetadata` 에 alternates | read |
| `apps/web/app/[locale]/legal/[slug]/page.tsx` | 수정 | `generateMetadata` 에 alternates(문서를 찾은 뒤에만) | read |

읽기만 하고 고치지 않는 의존: `apps/web/i18n/config.ts`·`i18n/public-path.ts`(TASK-1 결과), `apps/web/lib/legal.ts`(`legalDocs`·`LEGAL_SLUGS`), `lib/systemGuide.ts`(`SYSTEM_SLUGS`·`findGuide`), `lib/compareGuide.ts`(`findCompare`·`compareNames`), `server/guides/guide-source.ts`(`getGuideArticles` 는 스텁이라 지금 0편), `server/seo/legacy.ts`, `server/seo/release.ts`.

**손대지 말 것**: `release.ts`·`legacy.ts` 전체(값과 스텁 그대로). `json-ld.ts`·`llms-txt.ts`·`robots-rules.ts`·`sitemap-entries.ts`(TASK-3·7). 해설 글 페이지와 목록 페이지(`guides/`, TASK-4). 비공개 페이지 메타와 `lib/hostPolicy.ts`. 화면 문구와 본문 렌더. `app/[locale]/layout.tsx` 의 `metadataBase`. `integration_test/acceptance/**`·`test/acceptance/**` 와 골든 파일. 결과·궁합·초대 페이지.

**주석 주의(V2)**: `server/seo` 아래 어느 파일에도 주석을 포함해 `next/headers`·`headers()`·`x-forwarded-host` 글자를 적지 않습니다. 따옴표나 백틱으로 시작하는 한국어 접두어 경로 리터럴도 적지 않습니다. 지금 `apps/web/server/seo` 의 해당 글자는 0건임을 Grep 으로 확인했습니다.

## 3. Commit 로드맵

순서는 B1 → B2 → B3 → B4 입니다. B1~B2 는 호출처 없는 모듈이라 화면이 변하지 않습니다. B3 에서 홈이 처음 바뀌고 B4 가 나머지 네 갈래를 잇습니다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 운영 주소·언어 상수·소유 확인 메타 몸체 | `apps/web/server/seo/site-origin.ts` `apps/web/server/seo/locales.ts` `apps/web/server/seo/verification.ts` `apps/web/server/seo/__tests__/site-basics.test.ts` | 경계값(주소 형태)과 null 빈값(소유 확인 값이 비어 있음)을 새로 씁니다. 새 단위 시험이 받습니다. 래퍼 게이트. 커밋 메시지 초안: `feat: 운영 주소·언어 상수·소유 확인 메타 몸체를 채움` |
| 2 | 공개 페이지 등록표와 페이지 제목 함수 | `apps/web/server/seo/public-pages.ts` `apps/web/server/seo/page-seo.ts` `apps/web/lib/typeSlug.ts` `apps/web/server/seo/__tests__/public-pages.test.ts` | 판정 순서(표지 꺼짐이 글을 거르고 켜진 언어가 경로를 거름)와 null 빈값(글 0편)을 새로 씁니다. 새 단위 시험이 받습니다. 래퍼 게이트. 커밋 메시지 초안: `feat: 공개 페이지 등록표와 페이지 제목 함수를 채움` |
| 3 | 홈에 대표 주소·대체 주소·소유 확인 메타를 단다 | `apps/web/server/seo/alternates.ts` `apps/web/app/[locale]/page.tsx` `apps/web/server/seo/__tests__/alternates.test.ts` | 판정 순서(표지 꺼짐이면 주소 원천을 부르지 않음)와 null 빈값(`x-default` 생략)을 새로 씁니다. 새 단위 시험이 받습니다. 래퍼 게이트와 TC-032. 커밋 메시지 초안: `feat: 홈에 대표 주소·대체 주소와 소유 확인 메타를 단다` |
| 4 | 유형·체계 해설·비교·약관에 대표 주소·대체 주소를 단다 | `apps/web/app/[locale]/type/[slug]/page.tsx` `apps/web/app/[locale]/system/[slug]/page.tsx` `apps/web/app/[locale]/compare/[slug]/page.tsx` `apps/web/app/[locale]/legal/[slug]/page.tsx` | 새 판정이 없고 B3 의 함수를 잇는 연결이라 새 시험은 없습니다. TC-006 이 받습니다. 래퍼 게이트와 TC-006·010·015. 커밋 메시지 초안: `feat: 유형·체계 해설·비교·약관에 대표 주소와 대체 주소를 단다` |

`typeSlug.ts` 는 B2 에서 만들고 유형 페이지의 지역 함수 둘은 B4 에서 걷습니다. 그 사이 같은 변환이 두 곳에 잠시 있습니다. B2 단위 시험이 한국어·영어 32개씩 `encodeURIComponent(이름의 공백을 하이픈으로 바꾼 값)` 과 같은지 대조해 두 벌이 어긋나지 않게 합니다.

## 4. 검증 매핑

구현 쪽 게이트는 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/seo-geo-aeo` 하나입니다. 안에서 CIC-0001 다섯 명령이 돕니다. 인수 TC 는 CIC-0002 의 두 번째 명령 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 이 정의입니다(`context/TASK-0c.md` 1절). 이 task 는 그 명령의 대상 파일과 이름을 좁혀 돌립니다.

- Next 16 metadata 의 `alternates`·`verification` 필드 형은 설치 뒤 `apps/web/node_modules/next/dist/docs/` 의 generate-metadata 안내에서 먼저 확인합니다.
- 인수: `corepack pnpm test integration_test/acceptance/seo-geo-aeo/canonical-alternates.test.ts integration_test/acceptance/seo-geo-aeo/origin-verification.test.ts -t "TC-seo-geo-aeo-006|TC-seo-geo-aeo-032"`
- 골든: `corepack pnpm test test/acceptance/seo-geo-aeo/golden-body-text.test.ts test/acceptance/seo-geo-aeo/golden-private.test.ts -t "TC-seo-geo-aeo-010|TC-seo-geo-aeo-015"`

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3~4 | integration | 위 인수 명령에서 TC-seo-geo-aeo-006(유형 한국어·영어판 `languages` 동일이고 `{ko, en, x-default}` 정확 일치이며 꺼진 언어 주소 없음)과 TC-seo-geo-aeo-032(홈 두 언어판이 값 있을 때만이고 유형 페이지 `verification` 없음이며 부분 값과 `SITE_VERIFICATION_ENV` 일치) 통과 | TC-seo-geo-aeo-006·032 가 CIC-0002 명령에서 통과한다. |
| V1 | 1~3 | unit | `site-basics.test.ts`: `getSiteOrigin`(없음·빈 값·`ftp://x`·쓰레기 문자열은 `SiteOriginError` 이고 경로·쿼리·끝 슬래시가 붙은 값은 origin 만), `absoluteUrl('/')`·`('/en')`·슬래시 없는 입력, `hreflangOf` 아홉 언어(`zh-hant` 는 `zh-Hant`), `isSiteLocale('ja')` 거짓, `siteVerificationMetadata`(둘 다·구글만·네이버만·빈 문자열·공백·둘 다 없음). `alternates.test.ts`: 한국어·영어 짝 페이지의 `languages` 정확 일치, 영어 전용 경로는 `x-default` 없음, 한국어 전용은 `ko`·`x-default` | TC-seo-geo-aeo-006·032 가 CIC-0002 명령에서 통과한다. |
| V1 | 3 | unit | `alternates.test.ts`: `release` 를 거짓으로 대체하고 `NEXT_PUBLIC_SITE_URL` 을 비운 채 `alternatesMetadata` 를 불러도 던지지 않고 `getSiteOrigin` 호출이 0회(대체 감시)이며 결과가 `legacyAlternates` 결과(또는 `{}`)다. 참으로 대체하고 값을 비우면 `SiteOriginError` | TC-seo-geo-aeo-006·032 가 CIC-0002 명령에서 통과한다. |
| V2 | 1~4 | static | 래퍼 뒤에 `rg -n "next/headers\|headers\(\)\|x-forwarded-host" apps/web/server/seo` 0건과 ``rg -n "'/ko\|\"/ko\|`/ko" apps/web/server/seo`` 0건(두 출력을 PR 본문에 첨부). 주석 포함 | `rg -n "next/headers|headers\(\)|x-forwarded-host" apps/web/server/seo` 결과가 0건이다(요청 호스트를 읽지 않는다). `rg -n "'/ko|\"/ko|\`/ko" apps/web/server/seo` 결과가 0건이다. |
| V3 | 3~4 | integration | 골든 명령으로 TC-seo-geo-aeo-010·015(본문 텍스트·비공개 골든)가 base 와 PR 에서 모두 통과. 골든은 인수 시험으로 돌아 integration 에 둡니다(게이트 다섯에 golden 이 없음). base·PR 결과 표를 PR 본문에 둡니다 | TC-seo-geo-aeo-010·015 가 이 PR 에서도 통과한다(base·PR 결과 표를 PR 본문에 둔다). |
| V4 | 1~4 | static | 래퍼 안의 CIC-0001 다섯 명령이 종료 코드 0. 표지가 꺼진 채 `NEXT_PUBLIC_SITE_URL` 이 없는 래퍼 빌드(CI 와 같은 환경)가 통과 | CIC-0001 다섯 명령이 종료 코드 0 이다. |
| V4 | 2 | unit | `public-pages.test.ts` 가 `listPublicPages({ ENABLED_LOCALES: 'ko,en' })` 의 kind 별 항목 수(home 1·system 4·compare 6·type 32·legal 3·guide_index 0·guide 0 으로 합 46)와 `paths` 크기 합(2+8+12+64+3 으로 89)을 단언하고 `console.info` 로 한 줄을 출력한다. `corepack pnpm exec vitest run apps/web/server/seo/__tests__/public-pages.test.ts` 의 출력을 PR 본문에 적는다 | PR 본문에 `listPublicPages({ ENABLED_LOCALES: 'ko,en' })` 의 kind 별 항목 수와 `paths` 크기 합을 출력한 한 줄을 적는다(유형 32, 해설 글·목록 0). |

**red 로 남아도 되는 TC**: TC-005 는 `/guides` 와 글 주소가 기대 주소에 들어 있어 해설 글 페이지와 목록 페이지(TASK-4)가 있어야 닫힙니다. TC-007 은 해설 글 페이지의 메타(TASK-4·5)입니다. TC-008 은 뒷부분이 `app/llms.txt/route` 라 TASK-7 몫입니다. 앞부분인 홈·`/en`·유형의 대표·대체 주소와 `getSiteOrigin` 오류 종류 단언은 이 task 로 통과해야 합니다. TC-050 은 `app/sitemap` 이 TASK-7 몫입니다. 근거는 각 TC 본문이 그 페이지·모듈을 부르는 줄입니다. 워커는 이 넷이 red 인 사유가 위 이유(모듈·페이지 부재)인지 실패 메시지로 확인합니다. 다른 사유로 red 면 멈추고 보고합니다.

## 5. 리스크·트레이드오프

- 리스크 1(release 스텁): 몸체를 TASK-7 에 두면 이 task 머지 뒤에도 실제 환경은 늘 `legacyAlternates` 쪽입니다. 지금 채우면 ADR-0011 의 켜는 값과 Workers 빌드 치환 방식(TASK-1 의 `env` 박기와 같은 문제)을 이 task 가 정해야 합니다. 원문이 없어 닫지 않았고 인수 시험이 `release` 를 대체해 켜진 분기를 덮습니다.
- 리스크 2(fan-in): `server/seo` 여섯 모듈은 지금 서로 타입 import 만 하고 `app/sitemap.ts`·`app/robots.ts` 가 `legacy` 만 가져다 씁니다. 몸체를 바꾸는 심볼의 caller 는 모두 이 task 안이거나 0입니다. 대조군으로 `LEGACY_SITEMAP` 이 `app/sitemap.ts` 에서 잡혀 검색이 호출처를 놓치지 않음을 보았습니다. 유형 페이지의 지역 `toSlug`·`fromSlug` 는 파일 안에서만 쓰입니다. graphify skip 사유: worktree 라 MCP 를 쓰지 않았고 CLI 는 Bash 거부로 못 돌렸습니다. Grep 전수로 대신했습니다.
- 리스크 3(유형 키 일치): 등록표는 `typeNames('ko')` 의 키로 영어 이름을 찾습니다. 두 언어의 키 집합이 같다는 전제입니다. `public-pages.test.ts` 가 키 집합 동일과 32개를 단언합니다. 어긋나면 그 유형은 영어 경로가 없는 항목이 되어 대체 주소가 줄어듭니다.
- 리스크 4(약관 국가 판): 약관 페이지는 방문 국가로 판을 고릅니다. 등록표는 국가 없이 `legalDocs(locale)` 를 부르므로 live 판이 하나인 지금만 맞습니다. 판이 늘면 등록표 규칙을 다시 정합니다.
- 리스크 5(`alternates: {}` 키): 표지가 꺼지면 빈 객체가 메타에 들어갑니다. 렌더 HTML 은 같습니다. 메타 객체를 `toEqual` 로 비교하는 기존 시험이 있으면 CIC-0001 에서 드러납니다. 그때는 페이지에서 `alternates` 키를 조건부로 펼칩니다.
- 리스크 6(성능): 메타 호출마다 `listPublicPages` 가 유형 64개와 약관을 다시 계산합니다. 비용이 작고 환경값 시험 때문에 캐시하지 않습니다.
- 리스크 7(소유 확인 값 런타임): 값은 요청 때 `process.env` 에서 읽습니다. 홈이 정적으로 굳으면 빌드 때 값이 박힙니다. 지금 홈은 `connection()` 으로 요청마다 그려집니다. 그 호출을 걷지 않습니다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1(1~3 unit) 충족 · unit apps/web/server/seo/__tests__/site-basics.test.ts 13건 통과. V1(1~4 integration) TC-006·032 는 B3·B4 에서 닫음. V2 충족 · static 단일 디렉토리 Grep 0건. V4 충족 · 래퍼 GATE_VERIFY_RESULT=green | skip: 스텁 몸체만 채움, 시그니처·export 이름 변경 없음 | 안 돌림: 스텁 몸체는 빈 문자열·빈 배열이라 시험이 빨개지는 것이 자명 | 테스트: apps/web/server/seo/__tests__/site-basics.test.ts ← V1 — 케이스 13개 / 경계값 6·단위 변환 0·판정 순서 0·null 빈값 7·화면 동작 0<br>테스트 이름: 제목 13개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 13개 = 케이스 13개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V4(2 unit) 충족 · unit apps/web/server/seo/__tests__/public-pages.test.ts 18건 통과, 출력 `listPublicPages ko,en: home 1, system 4, compare 6, type 32, legal 3, guide_index 0, guide 0, 합 46, paths 합 89`(예상과 같음). V2 충족 · static 단일 디렉토리 Grep 0건. V4(1~4 static) 충족 · 래퍼 GATE_VERIFY_RESULT=green | skip: 시그니처·이름 변경 없음(스텁 몸체 채움, typeSlug.ts 는 신규 파일이고 유형 페이지 지역 함수는 B4 에서 걷음) | 안 돌림: 스텁은 빈 배열·null·거짓을 내서 시험이 빨개지는 것이 자명 | 테스트: apps/web/server/seo/__tests__/public-pages.test.ts ← V4 — 케이스 18개 / 경계값 7·단위 변환 1·판정 순서 4·null 빈값 6·화면 동작 0<br>테스트 이름: 제목 12개(it.each 한 제목이 7건) 대조, 걸린 것 없음<br>케이스 판단: 시나리오 18개 = 케이스 18개, 모두 V·결함 종류 대응<br>모킹: release ← V4, guide-source ← V4 (둘 다 떼어낼 분기가 없는 외부 입력, 합계 2개라 상한 안)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1(3 unit) 충족 · unit apps/web/server/seo/__tests__/alternates.test.ts 9건 통과(표지 꺼짐이면 운영 주소가 비어도 던지지 않고 `{}`, 켜짐이면 SiteOriginError). V1(integration) TC-032 통과(canonical-alternates·origin-verification 대상 명령), TC-006 은 유형 페이지가 B4 라 아직 red(유형 페이지 alternates 없음). V2 충족 · static 단일 디렉토리 Grep 0건. V4 충족 · 래퍼 GATE_VERIFY_RESULT=green | skip: export 시그니처 변경 없음(스텁 몸체 채움) | 안 돌림: 스텁은 빈 객체를 내서 시험이 빨개지는 것이 자명 | 테스트: apps/web/server/seo/__tests__/alternates.test.ts ← V1 — 케이스 9개 / 경계값 1·단위 변환 0·판정 순서 3·null 빈값 3·화면 동작 2<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응<br>모킹: release ← V1 (한 개)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1(integration) 충족 · TC-006·032 통과(canonical-alternates·origin-verification 대상 명령). V3(integration) 충족 · TC-010·015 통과(골든 명령. base 쪽 실행은 하지 않았고 PR 에서 확인할 몫). V2 충족 · static 단일 디렉토리 Grep 0건. V4 충족 · 래퍼 GATE_VERIFY_RESULT=green. red 로 남은 TC 는 이유가 4절과 같음: TC-005 `/guides`·`/en/guides` 목록 페이지가 없어 canonical 이 문자열이 아니고 등록표에도 없음(6건, 나머지 홈·체계·비교·유형·약관은 통과), TC-007 해설 글 페이지 메타 없음, TC-008 홈·`/en`·유형은 통과하고 llms.txt 링크 0건에서 멈춤, TC-050 사이트맵 항목 0 | skip: 페이지 네 곳은 `generateMetadata` 내부만 바꿨고 export 시그니처 변경 없음. 유형 페이지 지역 `toSlug`·`fromSlug` 는 파일 안에서만 쓰여 caller 가 파일 밖에 없음(파일 내용 확인) | 안 돌림: 새 시험 없음. 대신 TC-006 이 B3 시점 red(유형 페이지 alternates 없음) 에서 B4 반영 뒤 green 으로 바뀐 것을 두 번 실행해 확인 | 테스트: 미작성 — 새 판정 없이 B3 의 alternatesMetadata 를 페이지에 잇는 연결이고 인수 TC-006 이 받음(분기 없음, 결함 종류 해당 없음)<br>테스트 이름: 해당 없음(새 제목 0개)<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건(주석 변경 없음) |
| 5(리뷰 반영) | V1(unit) 충족 · 표지가 켜진 채 등록표에 경로가 없는 언어판(한국어·영어 밖 언어가 켜진 경우)의 메타를 만들면 `pageAlternates` 가 던져 페이지가 500 이 되던 것을 `alternatesMetadata` 가 빈 객체를 내도록 고침. alternates.test.ts 10건 통과. V4 충족 · 래퍼 GATE_VERIFY_RESULT=green | skip: export 시그니처 변경 없음(함수 몸체만) | 돌림 갈음: 고치기 전 코드는 경로가 없으면 `pageAlternates` 의 throw 갈래를 타므로 새 시험이 red | 테스트: apps/web/server/seo/__tests__/alternates.test.ts 「표지가 켜져 있어도 등록표에 없는 언어판이면 던지지 않고 빈 객체를 낸다」 ← V1 — 케이스 1개 / null 빈값 1 |

## N. Notes

- 구현 꼴 참고(이름은 정본 시그니처를 따른다):
  - `locales.ts`: `SITE_LOCALES = ['ko','en']` 이고 `X_DEFAULT_LOCALE = 'ko'` 이며 `hreflangOf = (l) => LOCALE_SETTINGS[l].lang` 입니다.
  - `public-pages.ts` 의 한 항목: `{ key: 'type:<축 키>', kind: 'type', slug: '<한국어판 slug>', paths: new Map([['ko', publicPath('ko', '/type/<ko slug>')], ['en', publicPath('en', '/type/<en slug>')]]), lastModified: null }`. 홈 키는 `home` 이고 목록 키는 `guide_index` 이며 글 키는 `guide:<slug>` 입니다.
  - 페이지 쪽 연결 꼴: `const page = findPublicPage('system:' + slug)` 를 얻어 `alternates: page ? alternatesMetadata(page, locale) : undefined` 로 답니다. 문서나 유형을 못 찾아 일찍 돌려보내는 갈래에는 alternates 를 붙이지 않습니다.
  - 홈 `generateMetadata`: `verification` 은 `siteVerificationMetadata()` 결과가 있을 때만 키를 펼칩니다.
- `lastModified` 는 이 task 에서 모든 항목을 `null` 로 둡니다. 사이트맵 `lastmod` 는 글의 언어판마다 `dateModified` 가 다를 수 있어 한 칸 필드로는 모호합니다. 쓰는 방식은 TASK-7 이 정하고 필요하면 그때 이 필드를 채웁니다.
- 새 단위 시험은 `vi.mock('../release', ...)` 로 표지를 정하고 `vi.stubEnv` 로 `ENABLED_LOCALES`·`NEXT_PUBLIC_SITE_URL` 을 바꾼 뒤 `vi.unstubAllEnvs()` 로 되돌립니다. 해설 글 갈래는 `vi.mock('../../guides/guide-source', ...)` 로 글 둘(한국어 전용 하나와 짝 하나)을 넣어 시험합니다. `GuideArticle` 꼴은 `server/guides/guide-types.ts` 에 있습니다.
- ADR-0009 2절 본문(운영 주소·언어와 hreflang·공개 경로·등록표)은 brief 에서 찾지 못했습니다. brief 에는 상류 승인 목록과 UX 요지만 있습니다. 위 판정은 task 원문과 TASK-0a 시그니처 사본과 인수 시험 코드를 근거로 했습니다. 원문과 다르면 원문이 이깁니다.
