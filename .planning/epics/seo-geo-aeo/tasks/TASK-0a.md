<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: todo
epic-key: seo-geo-aeo
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0009·0010·0011·0021 6절의 새 모듈을 타입 기본값 스텁으로 두고 Source 대응을 대응표에 적는다

## 1. 목적

- 연결되는 brief 능력 (Capability): S3 승인 ADR 넷의 6절 공개 API(`context/TASK-0a.md` 2절)와 ADR N절·테스트 계획 N절 3 이 S4a TASK-0a 에 맡긴 Source 확인(`context/TASK-0a.md` 3·4절). 진입 웨이브의 인터페이스 스텁이다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: QA(TASK-0b)가 테스트 계획의 자동 TC 56개를 구현 없이 컴파일·실행해 assertion 으로 실패시킬 수 있다(모듈이 없어 import 로 깨지지 않는다). 구현 task 가 쓸 기존 라우트·문구 키·대역·선택자 대응이 PR 본문 한 곳에 적힌다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 파일(심볼 이름·인자·반환 꼴은 `context/TASK-0a.md` 2절 원문 그대로, 몸체는 타입 기본값): `apps/web/i18n/public-path.ts`, `apps/web/server/seo/`(`site-origin.ts`·`locales.ts`·`public-pages.ts`·`alternates.ts`·`json-ld.ts`·`page-seo.ts`·`verification.ts`·`sitemap-entries.ts`·`robots-rules.ts`·`llms-txt.ts`·`release.ts`·`legacy.ts`), `apps/web/server/seo-ops/`(`measurement.ts`·`records.ts`), `apps/web/server/guides/`(`guide-types.ts`·`guide-source.ts`·`guide-validate.ts`·`guide-routing.ts`·`guide-redirects.ts`·`guide-ui-copy.ts`·`guide-copy.ts`), `apps/web/content/guides/articles.ko.ts`·`articles.en.ts`(빈 배열), `apps/web/server/paid-sale/`(`paid-sale-gate.ts`·`paid-entry.ts`), `apps/web/components/seo/JsonLdScript.tsx`, `apps/web/components/guides/`(`ux-key.ts`·`GuideArticleView.tsx`·`GuideCompareBlock.tsx`·`GuideIndexList.tsx`·`GuideIndexLink.tsx`), `apps/web/test-support/locale-flows.ts`, `apps/web/scripts/ops/`(`seo-records-check.ts`·`seo-crawler-check.ts`·`seo-english-smoke.ts`).
  - 새 라우트 스텁: `apps/web/app/sitemap.ts`(`LEGACY_SITEMAP` 를 낸다), `apps/web/app/robots.ts`(`LEGACY_ROBOTS` 를 낸다), `apps/web/app/llms.txt/route.ts`(`GET` 이 404), `apps/web/app/[locale]/guides/page.tsx`·`[slug]/page.tsx`(기본 export 가 `notFound()`, `generateStaticParams` 가 빈 배열, `dynamicParams = false`).
  - `apps/web/i18n/config.ts` 에는 ADR-0021 6절 새 export(`SupportedLocale`·`SUPPORTED_LOCALES`·`ENABLED_LOCALES_ENV`·`EnabledLocalesError`·`parseEnabledLocales`·`enabledLocales`·`isSupportedLocale`)를 더하기만 한다. 기존 `ENABLED_LOCALES`·`isEnabledLocale`·`localePath`·`defaultLocaleRewrites` 의 몸체와 동작은 바꾸지 않는다. 기존 `isEnabledLocale` 가 이미 같은 이름이라 두 번째 인자 `env?` 를 받게 시그니처만 넓히고 몸체는 그대로 둔다.
  - 스텁 기본값 규칙: 상수 중 값이 설계에 글자로 정해진 것(`SUPPORTED_LOCALES`·`DEFAULT_LOCALE`·`ENABLED_LOCALES_ENV`·`SEO_INDEXING_ENV`·`SITE_VERIFICATION_ENV`·`SCHEMA_ORG_CONTEXT`·`LLMS_TXT_CONTENT_TYPE`·`LLMS_TXT_SECTIONS`·`PRIVATE_PATH_SEGMENTS`·`PAID_LOCALE_CLOSED`·`SEO_GEO_AEO_UX_KEYS`·`GUIDE_SLUG_PATTERN`·`GUIDE_LANGS`)은 그 값, `LEGACY_*` 는 `context/TASK-0a.md` 3절 "기존 robots·sitemap" 행대로 지금 동작, 나머지는 빈 문자열·빈 배열·`false`·`null`·0 이다. `GUIDE_UI_COPY`·`JSONLD_REQUIRED`·`METRIC_ROWS`·`PAID_ENTRY_SITES`·`CHECKOUT_PAGE_PATTERNS` 는 빈 값으로 둔다(값이 맞으면 TASK-0b 의 머리 단언이 기준에서 green 이 된다). 컴포넌트는 빈 `<div />` 를 낸다. CLI 스텁은 실행하면 종료 코드 1 이다.
  - Source 대응 기록: `context/TASK-0a.md` 3절 표의 행마다 원격 epic root 에서 다시 확인하고, 4절 목록을 채워 PR 본문 대응표와 `.planning/epics/seo-geo-aeo/impl/TASK-0a.md` 에 적는다.
- 명시적 제외 (non-goals): 기존 페이지·레이아웃·`actions.ts`·`next.config.ts`·`worker.ts`·`lib/hostPolicy.ts` 수정, 켜진 언어 판정 바꾸기(TASK-1), 해설 글 본문(TASK-5), `.github/workflows/`(TASK-0c, 인프라 소유), 테스트 파일, `package.json` 의존성, Product 저장소와 `context/` 쓰기.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 vitest 단위 테스트 전부, 이전 에픽의 인수 TC, `corepack pnpm build`, 한국어 rewrite(`defaultLocaleRewrites`)와 꺼진 언어 404, 비공개 페이지 noindex.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 심볼 이름·인자·반환 꼴을 원문대로 둘 수 없으면(예: 결제 화면 route 가 없어 `checkoutPagePath` 가 가리킬 경로가 없다) 스텁은 시그니처대로 두고 그 사실을 대응표에 "ADR 와 다름" 으로 적는다. 판단은 INDEX N절 상류 확인 요청 1·2 의 답을 따른다.

## 4. 검증 기준

- [ ] V1 [static]: `context/TASK-0a.md` 2절 원문의 새 파일마다 그 파일에 적힌 export 이름이 모두 있다. PR 본문에 파일별 `rg -o "^export (const|function|class|type|interface|default function) [A-Za-z_]+" <파일>` 출력과 원문 목록 대조표가 있고 빠진 이름이 0개다.
- [ ] V2 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 머지 전후 vitest 요약 줄의 통과 수가 줄지 않았다(PR 본문에 적는다).
- [ ] V3 [integration·widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 의 base 와 이 PR 에서 돌린 TC 별 결과 표가 PR 본문에 있고 base 에서 통과하던 TC 가 이 PR 에서 하나도 실패하지 않는다.
- [ ] V4 [static]: `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 2절 새 파일, `apps/web/i18n/config.ts`, `.planning/epics/seo-geo-aeo/impl/TASK-0a.md` 밖의 경로를 내지 않는다. `git diff origin/epic/seo-geo-aeo...HEAD -- apps/web/i18n/config.ts` 의 지운 줄이 `isEnabledLocale` 시그니처 한 줄뿐이다. 세션이 Product 저장소에 쓴 파일이 0개다.
- [ ] V5 [static]: PR 본문 대응표에 `context/TASK-0a.md` 3절 표의 행마다 다시 확인한 값과 4절 목록의 항목마다 값·검색 명령·출력이 있다. 설계 가정과 다른 행(적어도 체계 해설·비교의 slug 수와 결제 화면 route 유무)은 "ADR 와 다름" 으로 표시하고 구현 task 가 따를 권고를 적는다.

## N. Notes

- 스텁 기본값은 TASK-0b 의 새 판정이 assertion 으로 실패하게 하는 값이다. `LEGACY_*` 만 지금 동작이라 TC-seo-geo-aeo-033 의 "사이트맵 반환이 `LEGACY_SITEMAP`" 단언은 기준에서 통과하고, 그 TC 는 홈 `verification` 단언으로 red 다.
- 새 라우트 스텁 둘(`app/robots.ts`·`app/sitemap.ts`)은 `/robots.txt`·`/sitemap.xml` 응답을 404 에서 지금 동작 값으로 바꾼다. ADR-0011 2절 표의 꺼짐 열이 그 값이고 epic root 는 S5 뒤에만 운영에 나간다.
- `splitPublicPath('/')` 의 `rest` 꼴은 이 task 가 정해 스텁 주석에 적는다. TASK-0b 가 TC-seo-geo-aeo-054 의 테스트 표에 그 값을 옮긴다.
