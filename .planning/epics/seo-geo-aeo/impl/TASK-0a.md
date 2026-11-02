<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: active
epic-key: seo-geo-aeo
task-id: TASK-0a
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0009·0010·0011·0021 6절의 새 모듈을 타입 기본값 스텁으로 두고 Source 대응을 대응표에 적는다

## 판정 요약

- 만드는 것: 새 파일 42개를 심볼 이름·인자·반환 꼴만 원문대로 두고 몸체는 타입 기본값으로 채운다. `i18n/config.ts` 는 새 export 7개를 더하고 `isEnabledLocale` 시그니처에 `env?` 만 더한다. Source 대응 조사는 N절 대응표(S1~S12, L1~L12)에 있다.
- 지금 판정할 것:
  - `splitPublicPath('/')` 의 `rest` 는 `''` 로 정한다(L6).
  - 체계 해설·비교는 ADR 와 다르다. `/system`·`/compare` 목록 경로가 없고 slug 페이지가 체계 4개 비교 6개다(S4).
  - 결제 화면 route 가 없다. `checkoutPagePath` 는 빈 문자열 스텁이다. `confirmPayment` 액션과 `/api/payment/return/...` GET 도 locale 을 받는 결제 진입점인데 ADR-0021 6절 가드 목록에 없다(S5).
  - `SUPPORTED_LOCALES` 는 narrate 의 `LOCALES` 를 가져오지 않고 리터럴 튜플로 쓴다(`next.config.ts` 가 이 파일을 읽는다). 기존 `DEFAULT_LOCALE` 은 타입이 `Locale` 이라 ADR 의 리터럴 `'ko'` 와 다르다. 건드리지 않는다(S3).
  - batch 6개 중 일부가 5파일을 넘는다. 책임 단위 분할이다(5절).
  - 라우트 스텁이 `/robots.txt`·`/sitemap.xml` 을 404 에서 200 으로 바꾼다. task N절이 밝힌 변화다.
- 남은 위험: (1) ADR-0011 6절 records 타입과 `GUIDE_SLUG_PATTERN` 등의 원문이 입력에 없어 TASK-0b 서술에서 추정했다. (2) 세 메타 라우트가 한국어 rewrite 보다 먼저 걸리는지 확인하지 못했다(빌드 산출물 없음). (3) 빈 `generateStaticParams` 빌드는 문서 근거만 있다. (4) V3 base 비교표를 래퍼가 못 내면 워커가 별도 worktree 로 만든다. (5) `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped`(task 「검증 기준」의 `- [ ] V1 [static]:` 꼴에서 V 를 못 읽음 `skipped_format=1`)를 냈다. 판정을 안 한 것이라 통과로 세지 않고 4절 V1~V5 의 배정과 게이트 값(static·integration·widget)을 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 체계 해설·비교 페이지 모양(목록 경로 없음 slug 10개) | INDEX N절 상류 확인 요청 1 | PO 가 공개 경로와 사이트맵 대상 수를 정하고 TASK-0b 의 `expectedPublicUrls` 를 맞춘다 |
| 결제 화면 route 없음 | INDEX N절 상류 확인 요청 2 | PO 가 영어 결제 404 를 가리킬 대상을 정한다(`confirmPayment`·return GET 포함). 답 전까지 스텁은 빈 값 |
| ADR-0011 6절 records 칸 이름 원문 미수신 | 사람(ADR-0011 대조) | `records.ts` 칸을 `RECORDS_OK` 서술에서 추정한다. 어긋나면 TASK-0b·8 이 타입 오류로 알린다 |
| `GUIDE_SLUG_PATTERN`·`SEO_GEO_AEO_UX_KEYS` 모양·`GuideAvailability` 세부 원문 미수신 | 사람(ADR-0010 대조) | 소문자 하이픈 패턴과 문자열 11개 배열로 두고 TASK-4·5 착수 전에 대조한다 |

## 1. 가정·전제

- A1: 새 파일과 `isEnabledLocale` 시그니처 한 줄만 건드린다(V4).
- A2: 이름·인자·반환 꼴은 `context/TASK-0a.md` 2절 원문이 정본이다. 원문에 없는 보조 타입은 컴파일되는 가장 좁은 꼴로 둔다.
- A3: 기본값은 task 2절 규칙을 따른다. `Record<키, ...>` 타입이라 빈 객체가 안 되는 `JSONLD_REQUIRED`(5개 키 `[]`)와 `GUIDE_UI_COPY`(ko·en 두 키 일곱 칸 `''`)는 키만 채운다.
- A4: 컴포넌트는 빈 `<div />`. `GET()` 은 404 `Response`. CLI 스텁은 직접 실행 시 종료 코드 1.
- A5: 스텁은 인자를 안 써 `no-unused-vars` 경고가 난다. 린트에 `--max-warnings` 가 없어 통과하지만 경고 수가 늘지 않게 스텁 파일 맨 위에 `/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */` 를 둔다. `isEnabledLocale` 은 시그니처 바로 위에 `// eslint-disable-next-line` 한 줄을 더한다(더하는 줄이라 V4 의 지운 줄 규칙과 무관).
- A6: `next.config.ts` 가 읽을 모듈(`guide-redirects.ts` 와 그 하위)은 상대 import 만 쓴다(L11).
- A7: `scripts/ops` 스텁은 `node apps/web/scripts/ops/<이름>.ts` 로 돈다(`tsx` 없음 L12). 상대 import 에 `.ts` 확장자를 붙이고 `@/`·`enum` 을 쓰지 않는다.
- A8: 새 화면 task 가 아니라 컨테이너 대안 비교는 해당 없다.

## 2. 영향 파일

기존 파일은 Read 로 확인했다. 새 파일의 부모 디렉토리는 `ls apps/web` 와 `ls apps/web/server`·`scripts/ops` 로 확인했고 같은 이름 파일이 없다. `apps/web/content`·`apps/web/test-support` 는 아직 없어 이 task 가 만든다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/i18n/config.ts` | 수정 | 새 export 7개(`SupportedLocale`·`SUPPORTED_LOCALES`·`ENABLED_LOCALES_ENV`·`EnabledLocalesError`·`parseEnabledLocales`·`enabledLocales`·`isSupportedLocale`)와 `isEnabledLocale` 의 `env?` | read |
| `apps/web/i18n/public-path.ts` | 신규 | `publicPath`·`splitPublicPath` | read |
| `apps/web/server/paid-sale/paid-sale-gate.ts` | 신규 | `isPaidSaleOpen`·`PAID_LOCALE_CLOSED`·`shouldOmitPaidOffer`·`paidCheckoutRejection` | read |
| `apps/web/server/paid-sale/paid-entry.ts` | 신규 | `PaidEntrySite`·`PAID_ENTRY_SITES`·`CHECKOUT_PAGE_PATTERNS`·`isCheckoutHref`·`checkoutPagePath`·`countPaidEntryPoints`. `PremiumProduct` 는 `@/server/purchases/purchase-store` 에서 `import type`(`purchase-store.ts:37`) | read |
| `apps/web/test-support/locale-flows.ts` | 신규 | `createFreeResultForTest`·`createMatchForTest`·`unlockReportFormForTest` | read |
| `apps/web/server/guides/guide-types.ts` | 신규 | `GuideLang`·`GUIDE_LANGS`·`isGuideLang`·`GuideCompareRow`·`GuideBlock`·`GuideArticle`·`GUIDE_SLUG_PATTERN` | read |
| `apps/web/server/guides/guide-source.ts` | 신규 | `getGuideArticles` 빈 배열 | read |
| `apps/web/server/guides/guide-validate.ts` | 신규 | `validateGuideArticles` | read |
| `apps/web/server/guides/guide-routing.ts` | 신규 | `guidePath`·`guideIndexPath`·`birthInputPath`·`GuideAvailability`·`guideAvailability`·`findGuide`·`guidesOf`·`GuideLocation`·`resolveGuideLocation` | read |
| `apps/web/server/guides/guide-redirects.ts` | 신규 | `GuideRedirectRule`·`buildGuideRedirects`·`guideRedirectsForConfig`·`guideRedirectFor` | read |
| `apps/web/server/guides/guide-ui-copy.ts` | 신규 | `GuideUiCopy`·`GUIDE_UI_COPY`(빈 값) | read |
| `apps/web/server/guides/guide-copy.ts` | 신규 | `CopyUnit`·`CopyViolation`·`CopyCheck`·`guideCopyUnits`·`uiCopyUnits`·`guideCopyViolations`·`conventionsCopyCheck` | read |
| `apps/web/content/guides/articles.ko.ts` | 신규 | `GUIDE_ARTICLES_KO` 빈 배열 | read |
| `apps/web/content/guides/articles.en.ts` | 신규 | `GUIDE_ARTICLES_EN` 빈 배열 | read |
| `apps/web/server/seo/site-origin.ts` | 신규 | `SiteOriginError`·`getSiteOrigin`·`absoluteUrl` | read |
| `apps/web/server/seo/locales.ts` | 신규 | `SiteLocale`·`SITE_LOCALES`·`X_DEFAULT_LOCALE`·`isSiteLocale`·`hreflangOf` | read |
| `apps/web/server/seo/public-pages.ts` | 신규 | `PublicPageKind`·`PublicPage`·`listPublicPages`·`findPublicPage`·`PRIVATE_PATH_SEGMENTS`·`isPrivatePath` | read |
| `apps/web/server/seo/alternates.ts` | 신규 | `PageAlternates`·`pageAlternates`·`alternatesMetadata`(`Metadata` 는 `next` 타입) | read |
| `apps/web/server/seo/release.ts` | 신규 | `SEO_INDEXING_ENV`·`isIndexingReleased` | read |
| `apps/web/server/seo/legacy.ts` | 신규 | `LEGACY_ROBOTS`·`LEGACY_SITEMAP`·`legacyAlternates`(`MetadataRoute` 는 `next` 타입) | read |
| `apps/web/server/seo/json-ld.ts` | 신규 | `JsonLdType`·`SCHEMA_ORG_CONTEXT`·`JSONLD_REQUIRED`·`organizationRef`·`websiteJsonLd`·`organizationJsonLd`·`FaqItem`·`faqPageJsonLd`·`articleJsonLd`·`webPageJsonLd`·`serializeJsonLd`·`missingJsonLdProperties` | read |
| `apps/web/server/seo/page-seo.ts` | 신규 | `homeDescription`·`publicPageTitle`·`publicPageHeading` | read |
| `apps/web/server/seo/verification.ts` | 신규 | `SITE_VERIFICATION_ENV`·`siteVerificationMetadata` | read |
| `apps/web/server/seo/sitemap-entries.ts` | 신규 | `buildSitemap` | read |
| `apps/web/server/seo/robots-rules.ts` | 신규 | `privateDisallowPaths`·`buildRobots` | read |
| `apps/web/server/seo/llms-txt.ts` | 신규 | `LLMS_TXT_CONTENT_TYPE`·`LLMS_TXT_SECTIONS`·`buildLlmsTxt` | read |
| `apps/web/server/seo-ops/measurement.ts` | 신규 | `IsoDate`·`measurementWeekStart`·`baselineWeeks`·`earliestIndexingDeploy`·`afterWeeks`·`weeklyAverage`·`Judgment`·`judge`·`judgeEnglish` | read |
| `apps/web/server/seo-ops/records.ts` | 신규 | `QueryResearchRow`·`parseQueryResearch`·`MetricId`·`Instrument`·`METRIC_ROWS`·`WeeklyValueRow`·`WeeklyAverageRow`·`AiCitationRow`·`FunnelRow`·`JudgmentRow`·`DeployRow`·`EnglishCheckRow`·`EnglishVisitRow`·`EnglishJudgmentRow`·`ToolRow`·`EdgeSettingRow`·`CrawlerCheckRow`·`SeoRecords`·`parseSeoRecords`·`RecordProblem`·`checkSeoRecords` | read |
| `apps/web/scripts/ops/seo-records-check.ts` | 신규 | CLI 스텁 | read |
| `apps/web/scripts/ops/seo-crawler-check.ts` | 신규 | CLI 스텁 | read |
| `apps/web/scripts/ops/seo-english-smoke.ts` | 신규 | CLI 스텁과 `englishSmokeTargets` | read |
| `apps/web/components/seo/JsonLdScript.tsx` | 신규 | `JsonLdScript` | read |
| `apps/web/components/guides/ux-key.ts` | 신규 | `SEO_GEO_AEO_UX_KEYS` 11개 | read |
| `apps/web/components/guides/GuideArticleView.tsx` | 신규 | 서버 컴포넌트 스텁 | read |
| `apps/web/components/guides/GuideCompareBlock.tsx` | 신규 | 서버 컴포넌트 스텁 | read |
| `apps/web/components/guides/GuideIndexList.tsx` | 신규 | 서버 컴포넌트 스텁 | read |
| `apps/web/components/guides/GuideIndexLink.tsx` | 신규 | 서버 컴포넌트 스텁 | read |
| `apps/web/app/sitemap.ts` | 신규 | 기본 export 가 `LEGACY_SITEMAP` 반환 | read |
| `apps/web/app/robots.ts` | 신규 | 기본 export 가 `LEGACY_ROBOTS` 반환 | read |
| `apps/web/app/llms.txt/route.ts` | 신규 | `dynamic = 'force-static'` 과 404 `GET` | read |
| `apps/web/app/[locale]/guides/page.tsx` | 신규 | 기본 export `notFound()` 와 빈 `generateStaticParams`·`dynamicParams = false` | read |
| `apps/web/app/[locale]/guides/[slug]/page.tsx` | 신규 | 위와 같음 | read |

**손대지 말 것**: 기존 페이지·레이아웃, `app/actions.ts`, `next.config.ts`, `worker.ts`, `lib/hostPolicy.ts`, `package.json`, `.github/workflows/`, 테스트 파일. `config.ts` 의 `DEFAULT_LOCALE`·`LOCALE_SETTINGS`·`ENABLED_LOCALES`·`localePath`·`defaultLocaleRewrites` 와 `isEnabledLocale` 몸체. 한국어 rewrite·꺼진 언어 404·비공개 페이지 noindex 는 회귀 대상이다.

## 3. Commit 로드맵

순서는 B1 → B2 → B3a → B3b → B4 → B5 → B6 이다. batch 마다 앞 batch 가 만든 심볼만 import 해서 `typecheck` 가 통과한다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 켜진 언어·공개 경로·유료 판매 막기 | `apps/web/i18n/config.ts` `apps/web/i18n/public-path.ts` `apps/web/server/paid-sale/paid-sale-gate.ts` `apps/web/server/paid-sale/paid-entry.ts` `apps/web/test-support/locale-flows.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/seo-geo-aeo`. 새 파일의 export 대조. `config.ts` diff 의 지운 줄이 시그니처 한 줄뿐 |
| 2 | 해설 글 서버 모듈·콘텐츠 | `apps/web/server/guides/guide-types.ts` `guide-source.ts` `guide-validate.ts` `guide-routing.ts` `guide-redirects.ts` `guide-ui-copy.ts` `guide-copy.ts` `apps/web/content/guides/articles.ko.ts` `articles.en.ts` | 위 래퍼와 export 대조 |
| 3a | SEO 기반(주소·언어·표지·옛 동작) | `apps/web/server/seo/site-origin.ts` `locales.ts` `public-pages.ts` `alternates.ts` `release.ts` `legacy.ts` | 위 래퍼와 export 대조. `legacy.ts` 값은 S11 |
| 3b | SEO 출력(JSON-LD·메타·사이트맵·robots·llms) | `apps/web/server/seo/json-ld.ts` `page-seo.ts` `verification.ts` `sitemap-entries.ts` `robots-rules.ts` `llms-txt.ts` | 위 래퍼와 export 대조 |
| 4 | 운영 기록·측정과 CLI | `apps/web/server/seo-ops/measurement.ts` `records.ts` `apps/web/scripts/ops/seo-records-check.ts` `seo-crawler-check.ts` `seo-english-smoke.ts` | 위 래퍼. CLI 셋을 `node` 로 실행해 종료 코드 1 확인 |
| 5 | JSON-LD·해설 글 컴포넌트 | `apps/web/components/seo/JsonLdScript.tsx` `apps/web/components/guides/ux-key.ts` `GuideArticleView.tsx` `GuideCompareBlock.tsx` `GuideIndexList.tsx` `GuideIndexLink.tsx` | 위 래퍼와 export 대조 |
| 6 | 라우트 스텁과 최종 게이트 | `apps/web/app/sitemap.ts` `apps/web/app/robots.ts` `apps/web/app/llms.txt/route.ts` `apps/web/app/[locale]/guides/page.tsx` `apps/web/app/[locale]/guides/[slug]/page.tsx` | 위 래퍼 전체. 빌드 출력의 라우트 목록 확인. V3 base 비교표 작성. PR 본문에 N절 대응표 이식 |

결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고치는 batch 는 없다. 스텁은 판정을 하지 않으므로 새 테스트 파일이 없다(테스트는 TASK-0b).

## 4. 검증 매핑

실행 수단은 모두 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/seo-geo-aeo` 하나다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~6 | static | batch 마다 새 파일의 `rg -o "^export (const|function|class|type|interface|default function) [A-Za-z_]+" <파일>` 출력을 context 2절 원문 이름과 대조해 빠진 이름 0개 | `context/TASK-0a.md` 2절 원문의 새 파일마다 그 파일에 적힌 export 이름이 모두 있다. PR 본문에 파일별 `rg -o "^export (const|function|class|type|interface|default function) [A-Za-z_]+" <파일>` 출력과 원문 목록 대조표가 있고 빠진 이름이 0개다. |
| V2 | 6 | static | 래퍼가 `corepack pnpm install --frozen-lockfile --prefer-offline` `corepack pnpm test --exclude '**/acceptance/**'` `corepack pnpm typecheck` `corepack pnpm --filter @crossfate/web lint` `corepack pnpm build` 를 이 순서로 실행해 모두 종료 코드 0. vitest 통과 수를 base 와 비교 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 머지 전후 vitest 요약 줄의 통과 수가 줄지 않았다(PR 본문에 적는다). |
| V3 | 6 | integration | `corepack pnpm test integration_test/acceptance` 를 base 와 PR 에서 돌려 TC 별 표를 만들고 base 통과 TC 가 PR 에서 실패하지 않음을 단언 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 의 base 와 이 PR 에서 돌린 TC 별 결과 표가 PR 본문에 있고 base 에서 통과하던 TC 가 이 PR 에서 하나도 실패하지 않는다. |
| V3 | 6 | widget | `corepack pnpm test test/acceptance`(위젯 `.test.tsx`)를 같은 방식으로 base 와 비교 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 의 base 와 이 PR 에서 돌린 TC 별 결과 표가 PR 본문에 있고 base 에서 통과하던 TC 가 이 PR 에서 하나도 실패하지 않는다. |
| V4 | 1~6 | static | `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 2절 새 파일·`config.ts`·이 문서 밖을 내지 않음. `config.ts` diff 의 `^-[^-]` 줄이 시그니처 한 줄. Product 저장소 쓰기 0개 | `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 2절 새 파일, `apps/web/i18n/config.ts`, `.planning/epics/seo-geo-aeo/impl/TASK-0a.md` 밖의 경로를 내지 않는다. `git diff origin/epic/seo-geo-aeo...HEAD -- apps/web/i18n/config.ts` 의 지운 줄이 `isEnabledLocale` 시그니처 한 줄뿐이다. 세션이 Product 저장소에 쓴 파일이 0개다. |
| V5 | 6 | static | N절 대응표를 PR 본문에 옮기고 `rg -c "^\| (S\|L)[0-9]+ "` 가 24인지 센다. `rg "ADR 와 다름"` 이 S4·S5 행에서 잡히는지 본다 | PR 본문 대응표에 `context/TASK-0a.md` 3절 표의 행마다 다시 확인한 값과 4절 목록의 항목마다 값·검색 명령·출력이 있다. 설계 가정과 다른 행(적어도 체계 해설·비교의 slug 수와 결제 화면 route 유무)은 "ADR 와 다름" 으로 표시하고 구현 task 가 따를 권고를 적는다. |

## 5. 리스크·트레이드오프

- 리스크 1(batch 크기): B2 9개 B3a 6개 B3b 6개 B5 6개가 5파일을 넘는다. 스킬 기준은 책임 단위가 우선이다. 이 task 는 20~40줄짜리 스텁이 한 타입 표면을 이룬다. 쪼개면 서로 import 하는 스텁이 중간 commit 에서 컴파일되지 않는다. batch 당 200줄을 넘기면 워커가 `guide-routing.ts`·`guide-redirects.ts` 를 떼어 낸다.
- 리스크 2(fan-in): `isEnabledLocale` 호출처가 7곳이다. `i18n/server.ts:10` `app/actions.ts:29,173` `app/api/payment/return/[locale]/[productId]/[targetId]/route.ts:24` `components/open-step/refund-policy-page.tsx:28` `components/open-step/messages.ts:46` `components/open-step/__tests__/premium-screens.tsx:44`. 5를 넘지만 선택 인자만 더하고 술어 타입과 몸체를 두므로 호환된다(`SupportedLocale` 은 `Locale` 별칭). graphify skip 사유: worktree 라 MCP 를 hook 이 막았고 신규 파일 위주다. 대신 grep 으로 셌다. 대조군으로 같은 질의의 `localePath` 가 30곳 넘게 잡혀 grep 이 호출처를 놓치지 않음을 확인했다.
- 리스크 3(런타임 import): `SUPPORTED_LOCALES` 를 `LOCALES` 로 만들면 `next.config.ts` 로딩 때 워크스페이스 TS 패키지를 transpile 전에 읽는다. 리터럴 튜플로 쓴다. 순서는 `LOCALE_SETTINGS` 키 순서와 같고 기존 `i18n.test.ts` 가 일치를 지킨다.
- 리스크 4(빈 정적 경로): Next 16 문서(`generate-static-params.md` 292·302·310줄)는 빈 배열을 허용하고 "하나 이상 필요" 오류는 Cache Components 를 켰을 때만이라 한다. `next.config.ts` 는 켜지 않았다. 빌드가 깨지면 두 스텁에서 `generateStaticParams`·`dynamicParams` 줄만 지운다(요청은 여전히 404). TASK-4·5 가 다시 더한다.
- 리스크 5(rewrite 선행): S1 참고. B6 에서 빌드 라우트 목록으로 보고 최종 방어는 TASK-7(TC-002)에 둔다.
- 리스크 6(응답 변화): 메타 라우트 둘이 404 에서 200 으로 바뀐다. `Allow: /` 와 빈 `urlset` 이라 크롤러 허용 범위는 404 와 같다. 비공개 경로는 페이지 noindex 가 막는다(S8). 운영 배포는 S5 뒤다.
- 대응(공통): 스텁이 TASK-0b 를 assertion 으로 실패시키는지는 TASK-0b 가 본다. 이 task 는 import 로 깨지지 않게만 보장한다. 린트 경고가 base 의 2건에서 늘면 A5 의 disable 줄이 빠진 파일을 찾는다.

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
| 1 | V1 충족 · static: 새 파일 4개와 config.ts 새 export 7개가 원문 이름과 일치(빠진 이름 0). V4 충족 · static: config.ts diff 지운 줄은 isEnabledLocale 시그니처 1줄. V2 는 batch 6 몫이라 래퍼(install·test·typecheck·lint·build)만 green | skip: worktree 라 graphify MCP 사용 불가. isEnabledLocale 은 선택 인자만 더해 호환(호출처 7곳은 N절 R2) | 해당 없음: 스텁이라 판정이 없어 되돌려 빨갛게 만들 대상이 없다 | 테스트: 새 테스트 없음 — 스텁이라 판정이 없고 테스트는 TASK-0b. 래퍼 GATE_VERIFY_RESULT=green(tests=unset)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static: guide-types·source·validate·routing·redirects·ui-copy·copy, articles.ko·en 의 export 가 원문 이름과 일치. GuideUiCopy 값은 A3 대로 빈 문자열(고정 문구는 TASK-4). 래퍼 green | skip: 신규 파일뿐이고 기존 export 변경 없음(worktree 라 graphify MCP 도 사용 불가) | 해당 없음: 스텁이라 판정이 없다 | 테스트: 새 테스트 없음 — 스텁이라 판정이 없고 테스트는 TASK-0b. 래퍼 green<br>주석 문체: 직역·의인화·자리 0건 |
| 3a | V1 충족 · static: site-origin·locales·public-pages·alternates·release·legacy 의 export 가 원문 이름과 일치. LEGACY_ROBOTS·LEGACY_SITEMAP 은 S11 값. 래퍼 green | skip: 신규 파일뿐(worktree 라 graphify MCP 사용 불가) | 해당 없음: 스텁이라 판정이 없다 | 테스트: 새 테스트 없음 — 스텁이라 판정이 없고 테스트는 TASK-0b. 래퍼 green<br>주석 문체: 직역·의인화·자리 0건 |
| 3b | V1 충족 · static: json-ld·page-seo·verification·sitemap-entries·robots-rules·llms-txt 의 export 가 원문 이름과 일치. 래퍼 green | skip: 신규 파일뿐(worktree 라 graphify MCP 사용 불가) | 해당 없음: 스텁이라 판정이 없다 | 테스트: 새 테스트 없음 — 스텁이라 판정이 없고 테스트는 TASK-0b. 래퍼 green<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · static: measurement·records 의 export 가 context 2.4 원문 이름과 일치, CLI 셋은 export 없이 `process.exitCode = 1`(seo-english-smoke 만 `englishSmokeTargets` export). 래퍼 green. 종료 코드 1 확인은 워커 환경이 `node` 직접 실행을 거부해 미실행(코드상 1) | skip: 신규 파일뿐(worktree 라 graphify MCP 사용 불가) | 해당 없음: 스텁이라 판정이 없다 | 테스트: 새 테스트 없음 — 스텁이라 판정이 없고 테스트는 TASK-0b. 래퍼 green<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족 · static: JsonLdScript, SEO_GEO_AEO_UX_KEYS(11개), 컴포넌트 넷의 export 가 원문 이름과 일치. 래퍼 green | skip: 신규 파일뿐(worktree 라 graphify MCP 사용 불가) | 해당 없음: 스텁이라 판정이 없다 | 테스트: 새 테스트 없음 — 스텁이라 판정이 없고 테스트는 TASK-0b. 래퍼 green<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 충족 · static: sitemap·robots 기본 export, llms.txt `dynamic`·`GET`, guides 두 페이지의 기본 export·`generateStaticParams`·`dynamicParams`·`generateMetadata` 일치. V2 충족 · static: 래퍼 install·test·typecheck·lint·build 모두 green(`GATE_VERIFY_RESULT=green`). V3 는 base 비교표 미작성(래퍼가 acceptance 비교를 내지 않음, 오케스트레이터 몫). V4·V5 는 오케스트레이터 몫(PR 본문) | skip: 신규 파일뿐(worktree 라 graphify MCP 사용 불가) | 해당 없음: 스텁이라 판정이 없다 | 테스트: 새 테스트 없음 — 스텁이라 판정이 없고 테스트는 TASK-0b. 래퍼 green(tests=unset)<br>주석 문체: 직역·의인화·자리 0건 |

### 6.1 오케스트레이터 검증 (2026-10-28, PR #164)

워커가 PR 생성에서 멈춰 오케스트레이터 세션이 PR 을 열고 batch 6 이 남긴 V2 전후 비교·V3·V4 를 돌렸다. base 는 `origin/epic/seo-geo-aeo` `0c49a83` 을 임시 detached worktree 로, PR 은 head `cbe4b46` 에서 돌렸다. V1·V5 의 파일별 `rg -o` 출력과 대응표 전문은 PR #164 본문에 있다.

- V2 충족. PR head 에서 CIC-0001 명령 다섯을 이 순서로 돌려 모두 종료 코드 0 이다(install 0 · test 0 · typecheck 0 · lint 0, 경고 2건은 기존과 같다 · build 0). vitest 요약 줄은 base `Tests  1252 passed (1252)`, PR `Tests  1252 passed (1252)` 라 통과 수가 줄지 않았다. 빌드 라우트 목록에 `/robots.txt`·`/sitemap.xml`·`/llms.txt`·guides 페이지가 나온다.
- V3 충족. CIC-0002 명령 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json` 을 base 와 PR 에서 각각 돌렸다. 둘 다 201 TC 가운데 199 통과·2 실패이고 한쪽에만 있는 TC 는 없다. base 에서 통과하던 TC 가운데 PR 에서 실패한 것은 0건이다. 실패 2건은 base 에서도 같게 실패하는 open-to-unlock 환경 점검이다(`support-ux-copy` "UXDR-0004 다섯 칸은 5.9 표의 고친 문장 칸과 168시간 표현 줄에 글자 그대로 들어 있다", `support-ux-registry` "UX Key 상수 48개는 brief.md 표의 uxkey 줄 48개와 순서까지 같다"). seo-geo-aeo 인수 시험은 아직 없다(TASK-0b 가 쓴다). 그래서 `/robots.txt`·`/sitemap.xml` 이 404 에서 200 으로 바뀌어도 기존 인수 TC 가 깨지지 않는다. 시간 상한(900초)에 걸린 실행은 없다. TC 하나하나의 표는 PR #164 본문 접힘 안에 있고 아래는 파일별로 묶은 표다.
- V4 충족. `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 낸 경로 43개는 모두 2절 새 파일·`apps/web/i18n/config.ts`·이 구현 문서다. `config.ts` 에서 지운 줄은 `isEnabledLocale` 시그니처 한 줄이다. Product 저장소의 seo-geo-aeo·decisions 미커밋 변경은 0줄이다.
- CLI 스텁 셋을 `node` 로 직접 실행해 모두 종료 코드 1 을 확인했다.

| 파일 | TC 수 | base 통과/실패 | PR 통과/실패 |
|---|---|---|---|
| `integration_test/acceptance/open-to-unlock/backfill.test.ts` | 1 | 1/0 | 1/0 |
| `integration_test/acceptance/open-to-unlock/consent-record.test.ts` | 1 | 1/0 | 1/0 |
| `integration_test/acceptance/open-to-unlock/env.test.ts` | 21 | 21/0 | 21/0 |
| `integration_test/acceptance/open-to-unlock/guarded-routes.test.ts` | 2 | 2/0 | 2/0 |
| `integration_test/acceptance/open-to-unlock/match-paid-items.test.ts` | 1 | 1/0 | 1/0 |
| `integration_test/acceptance/open-to-unlock/open-report-failure.test.ts` | 2 | 2/0 | 2/0 |
| `integration_test/acceptance/open-to-unlock/open-report-success.test.ts` | 2 | 2/0 | 2/0 |
| `integration_test/acceptance/open-to-unlock/open-two-sessions.test.ts` | 2 | 2/0 | 2/0 |
| `integration_test/acceptance/open-to-unlock/refund-after-open.test.ts` | 1 | 1/0 | 1/0 |
| `integration_test/acceptance/open-to-unlock/refund-before-deploy.test.ts` | 1 | 1/0 | 1/0 |
| `integration_test/acceptance/open-to-unlock/refund-inquiry.test.ts` | 5 | 5/0 | 5/0 |
| `integration_test/acceptance/open-to-unlock/refund-kst-window.test.ts` | 1 | 1/0 | 1/0 |
| `integration_test/acceptance/open-to-unlock/refund-output.test.ts` | 1 | 1/0 | 1/0 |
| `integration_test/acceptance/open-to-unlock/refund-ran-at.test.ts` | 1 | 1/0 | 1/0 |
| `integration_test/acceptance/open-to-unlock/refund-run.test.ts` | 5 | 5/0 | 5/0 |
| `integration_test/acceptance/open-to-unlock/report-pages.test.ts` | 5 | 5/0 | 5/0 |
| `integration_test/acceptance/open-to-unlock/report-view.test.ts` | 2 | 2/0 | 2/0 |
| `integration_test/acceptance/open-to-unlock/store-conditional-update.test.ts` | 3 | 3/0 | 3/0 |
| `integration_test/acceptance/open-to-unlock/support-dom.test.ts` | 13 | 13/0 | 13/0 |
| `integration_test/acceptance/open-to-unlock/support-match-paid.test.ts` | 15 | 15/0 | 15/0 |
| `integration_test/acceptance/open-to-unlock/support-owner-cookie.test.ts` | 4 | 4/0 | 4/0 |
| `integration_test/acceptance/open-to-unlock/support-phrases.test.ts` | 14 | 14/0 | 14/0 |
| `integration_test/acceptance/open-to-unlock/support-report.test.ts` | 9 | 9/0 | 9/0 |
| `integration_test/acceptance/open-to-unlock/support-seeds.test.ts` | 14 | 14/0 | 14/0 |
| `integration_test/acceptance/open-to-unlock/support-sessions.test.ts` | 17 | 17/0 | 17/0 |
| `integration_test/acceptance/open-to-unlock/support-store-rows.test.ts` | 2 | 2/0 | 2/0 |
| `integration_test/acceptance/open-to-unlock/support-store.test.ts` | 9 | 9/0 | 9/0 |
| `integration_test/acceptance/open-to-unlock/support-ux-copy.test.ts` | 3 | 2/1 | 2/1 |
| `integration_test/acceptance/open-to-unlock/support-ux-registry.test.ts` | 3 | 2/1 | 2/1 |
| `integration_test/acceptance/open-to-unlock/support-web.test.ts` | 8 | 8/0 | 8/0 |
| `integration_test/acceptance/open-to-unlock/unopened-rate.test.ts` | 3 | 3/0 | 3/0 |
| `test/acceptance/open-to-unlock/anyone-notice.test.tsx` | 1 | 1/0 | 1/0 |
| `test/acceptance/open-to-unlock/checkout-block.test.tsx` | 2 | 2/0 | 2/0 |
| `test/acceptance/open-to-unlock/checkout-screen.test.tsx` | 2 | 2/0 | 2/0 |
| `test/acceptance/open-to-unlock/contract-screen.test.tsx` | 1 | 1/0 | 1/0 |
| `test/acceptance/open-to-unlock/env.test.tsx` | 12 | 12/0 | 12/0 |
| `test/acceptance/open-to-unlock/legal-clause-sentence.test.tsx` | 1 | 1/0 | 1/0 |
| `test/acceptance/open-to-unlock/open-flow.test.tsx` | 2 | 2/0 | 2/0 |
| `test/acceptance/open-to-unlock/open-match-paid.test.tsx` | 1 | 1/0 | 1/0 |
| `test/acceptance/open-to-unlock/open-states.test.tsx` | 2 | 2/0 | 2/0 |
| `test/acceptance/open-to-unlock/refund-policy-page.test.tsx` | 2 | 2/0 | 2/0 |
| `test/acceptance/open-to-unlock/report-area.test.tsx` | 2 | 2/0 | 2/0 |
| `test/acceptance/open-to-unlock/terms-page.test.tsx` | 1 | 1/0 | 1/0 |
| `test/acceptance/open-to-unlock/terms-section.test.tsx` | 1 | 1/0 | 1/0 |

## N. Notes

### 스텁 값 결정

- `splitPublicPath('/')` 는 `{ locale: 'ko', rest: '' }` 이다. 스텁 주석에 적는다(L6).
- `LEGACY_ROBOTS = { rules: { userAgent: '*', allow: '/' } }` `LEGACY_SITEMAP = []`(S11). `legacyAlternates` 는 지금 동작인 "대체 주소 없음"이라 `undefined` 를 낸다(반환 꼴 원문 없음. 추정).
- `buildRobots()` 는 `{ rules: [] }` `buildSitemap()` 은 `[]` `buildLlmsTxt()` 는 `''` `isIndexingReleased()` 는 `false` `getSiteOrigin()` 은 `''` 다.
- `checkoutPagePath` 는 `''` 이고 주석에 "결제 화면 route 없음. ADR 와 다름. S5" 를 적는다.
- `GUIDE_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/` 와 `SEO_GEO_AEO_UX_KEYS`(`ux.seo_geo_aeo.01.page_title` 에서 `ux.seo_geo_aeo.03.guide_index_link` 까지 11개 문자열)는 추정이다. 형제 모듈 `components/open-step/ux-key.ts` 의 `ux.open_to_unlock.<NN>.<element>` 꼴과 TASK-0b 픽스처 slug(`fixture-pair` `q01`)를 따랐다.
- `records.ts` 칸 이름은 `RECORDS_OK` 서술에서만 뽑는다. 검색어 행 `slug lang targetQuery source researchedOn` 배포 행 `finishedAt indexing locales` 도구 행 `verifiedOn origin sitemapUrl sitemapStatus submittedOn` 주별 값 `measuredOn` AI 인용 `askedOn citedRef` 이어짐 `resultFromBirthInput screens` 판정 `judgedOn` 영어 판정 `afterAverage`. 서술에 없는 칸은 만들지 않는다.

### Source 대응표

방법: 2026-10-28 이 worktree(`origin/epic/seo-geo-aeo` 끝 `bd26cfa`)에서 Read·Grep·Glob 도구로 확인했다. 명령 열은 같은 결과를 내는 `rg` 꼴이다. 빌드와 시험은 돌리지 않았다.

#### S. context 3절 표 12행

| 행 | 값과 명령·출력 | 구현 task 권고 |
|---|---|---|
| S1 한국어 rewrite | 값: `next.config.ts` 의 `rewrites()` 가 `afterFiles: defaultLocaleRewrites()` 를 낸다. `worker.ts` 는 robots·sitemap 을 안 다룬다. 명령: `rg -n "afterFiles" apps/web/next.config.ts` 1건. `rg -n "robots\|sitemap" apps/web/worker.ts` 0건. 규칙 정규식은 `ko`·`en`·`_next`·`api`·`favicon.ico` 로 시작하는 첫 칸만 뺀다(`i18n.test.ts:13-17` `rewritten()` 으로 읽음). `/robots.txt` 는 걸린다. 파일시스템 라우트 우선 여부는 `.next` 가 없어 미확인 | TASK-7 이 `keep` 에 `robots\.txt` `sitemap\.xml` `llms\.txt` 를 더하고 `i18n.test.ts` 에 단언을 더한다(`favicon\.ico` 가 이미 keep 이고 OpenNext 차이 주석이 `config.ts:67-71` 에 있다) |
| S2 켜진 언어 | 값: `LOCALE_SETTINGS[l].enabled`(ko 만 true)와 `NEXT_PUBLIC_PREVIEW_LOCALES` 로 만든 `ENABLED_LOCALES`(`config.ts:46-48`). 명령: `rg -n "ENABLED_LOCALES\|isEnabledLocale\|localePath" apps/web`. 출력: `ENABLED_LOCALES` 는 `layout.tsx:5,15` `config.ts:46,73` `i18n.test.ts` `messages.test.ts:3,14,23`. `isEnabledLocale` 는 R2 의 7곳. `localePath` 는 30곳 넘음 | TASK-1 은 상수를 걷고 `enabledLocales()` 로 바꾸며 위 사용처를 함께 고친다. 환경값 이름 `ENABLED_LOCALES` 가 상수 이름과 같아 혼동하지 않는다. 미리보기 환경값 처리는 TASK-1 |
| S3 지원 언어 | 값: 9개 `ko en ja zh-hant zh-hans th vi id ar`(`packages/narrate/src/locale.ts:8-18`). `LOCALE_SETTINGS` 키 순서가 같다. `hreflangOf` 대응은 `LOCALE_SETTINGS[l].lang`: `ko en ja zh-Hant zh-Hans th vi id ar`. `DEFAULT_LOCALE` 은 `config.ts:15` 에 이미 있고 타입이 `Locale` 이라 리터럴 `'ko'` 가 아니다. 명령: `rg -n "lang:" apps/web/i18n/config.ts` 9줄 | `hreflangOf` 는 `LOCALE_SETTINGS` 를 읽는다. `config.ts` 는 narrate 값을 런타임에 가져오지 않는다(`config.ts:13` 헤더 주석). `SupportedLocale = Locale` |
| S4 체계 해설·비교 (ADR 와 다름) | 값: `system/` 과 `compare/` 아래에 `[slug]` 폴더뿐이라 `/system`·`/compare` 목록은 없다(`[...rest]` 가 404). 체계 slug 4개 `saju thai western numerology`(`lib/systemGuide.ts:36`). 비교 slug 6개 `saju-vs-thai saju-vs-western thai-vs-western saju-vs-numerology thai-vs-numerology western-vs-numerology`(`i18n/ko/compares.json:3,49,90,126,162,198`). 영어 JSON 도 4건 6건. 명령: `rg -c '"slug":' apps/web/i18n/{ko,en}/{systems,compares}.json` 4·6·4·6 | 등록표는 slug 페이지 10개를 올린다. 공개 경로는 `/system/<slug>` `/compare/<slug>`(영어 `/en/...`). 언어당 페이지 수는 ko 46(홈 1 체계 4 비교 6 유형 32 약관 3) en 43(약관 0). TASK-0b 의 `expectedPublicUrls` 를 같은 계산으로 고친다. 상류 확인 요청 1 의 답을 따른다 |
| S5 결제 화면 route (ADR 와 다름) | 값: `app/` 에 결제·계약 내용 화면 route 가 없다(`app/[locale]` 하위는 `[...rest] birth compare deleted invite legal match result system type`). 길 셋. (a) 결과·궁합의 `Paywall`(`result/[id]/page.tsx:191` `match/[id]/page.tsx:155`) 안 `CheckoutForm` 이 `unlockReport` 폼으로 제출한다. 폼에 `name="locale"` 숨김 칸(`CheckoutForm.tsx:184`)이 있고 앵커는 `#paywall`(`Paywall.tsx:55` `actions.ts:108`). (b) `PortOne.requestPayment`(`CheckoutForm.tsx:128`)가 대행사 창을 열고 모바일은 `redirectUrl=/api/payment/return/<locale>/<productId>/<targetId>`(`:138`)로 돌아와 GET 이 303 으로 `/result/<id>`·`/match/<id>` 에 보낸다. (c) 쿼리는 `?pay=failed` 하나뿐(`CheckoutForm.tsx:59`). 명령: `ls apps/web/app/[locale] apps/web/app/api`, `rg -n "redirectUrl\|requestPayment\|pay=" apps/web/components apps/web/app` | `checkoutPagePath` 는 `''` `CHECKOUT_PAGE_PATTERNS` 는 `[]`. TASK-6 은 결제 페이지를 지어내지 않는다. 가드 자리는 `unlockReport`(`actions.ts:134`) `confirmPayment`(`actions.ts:167` ADR 목록에 없음) return GET(`isEnabledLocale` 만 검사해 en 이 통과) 그리고 Paywall 렌더 두 곳이다. 상류 확인 요청 2 의 답을 따른다 |
| S6 생년월일 입력 | 값: `app/[locale]/birth/page.tsx` 있음. ko `/birth` en `/en/birth`. 명령: `rg -n 'localePath\(locale, "/birth"\)' apps/web/app` 3건 이상 | `birthInputPath(lang)` 는 `publicPath(lang, '/birth')` |
| S7 없는 경로 | 값: `[...rest]/page.tsx` 가 `notFound()` 를 부르고 `not-found.tsx`(클라이언트 컴포넌트)가 뜬다. 맨 위 제목은 `<h1>{t.title}</h1>`로 ko "찾는 화면이 없어요"(`i18n/ko/ui.json:405`). 그 위에 `<p>404</p>`. 판정 함수는 `isHTTPAccessFallbackError`(`next/dist/client/components/http-access-fallback/http-access-fallback.d.ts:17`). `isNotFoundError` 는 없다. 명령: `rg -n "isNotFoundError\|isHTTPAccessFallbackError" apps/web/node_modules/next/dist/client/components` | TASK-0b 의 404 판정은 `isHTTPAccessFallbackError` |
| S8 비공개 noindex | 값: 결과·궁합·초대·지운 결과 4곳이 `robots: { index: false, follow: false }`(`result/[id]/page.tsx:57` `match/[id]/page.tsx:50` `invite/[id]/page.tsx:19` `deleted/page.tsx:11`). 명령: `rg -n "robots: \{" apps/web/app` 4건 | 변경 없음. `deleted` 는 `PRIVATE_PATH_SEGMENTS`(result·match·invite) 밖이다. 사이트맵과 robots 에서 다루는 법은 TASK-7 이 정한다 |
| S9 운영 밖 호스트 | 값: `lib/hostPolicy.ts:9` 가 `PRODUCTION_HOSTS = {crossfate.app, www.crossfate.app}` 를 하드코딩한다. `NEXT_PUBLIC_SITE_URL` 을 읽지 않는다. 명령: `rg -c "NEXT_PUBLIC_SITE_URL" apps/web/lib/hostPolicy.ts` 0건 | 운영 호스트 판정과 `getSiteOrigin()` 이 출처가 다르다. 시험 `PROD_ORIGIN`(`https://crossfate.example`)은 hostPolicy 상 운영 밖이다. 맞출지는 TASK-7 이 정하고 `hostPolicy.ts` 수정은 별도 task 범위다 |
| S10 운영 주소 | 값: `.env.production` 이 `NEXT_PUBLIC_SITE_URL=https://crossfate.app`. `.env.example` 은 `https://crossfate.example.com`. `layout.tsx:19-21` 은 값이 없으면 `http://localhost:3000`. `next build` 가 `.env.production` 을 읽는 것은 Next 기본 동작이며 이 세션은 빌드를 돌리지 않아 출력으로는 미확인. CI(`ci.yml`)는 test·typecheck·lint 만 돈다 | ADR-0011 7절이 CI 에 build 를 더하면 `.env.production` 이 `getSiteOrigin()` 을 만족시킨다. 시험은 `process.env.NEXT_PUBLIC_SITE_URL` 을 정해 쓴다 |
| S11 기존 robots·sitemap | 값: `ls apps/web/public` 이 `_headers file.svg geo globe.svg next.svg types vercel.svg window.svg` 뿐이다. `robots.txt`·`sitemap.xml` 없음. `app/` 에도 `robots`·`sitemap`·`llms.txt` 없음 | `LEGACY_ROBOTS = { rules: { userAgent: '*', allow: '/' } }` `LEGACY_SITEMAP = []` |
| S12 CI | 값: `.github/workflows/ci.yml` 존재. job 내용은 TASK-0c 소유라 열어 비교하지 않았다 | 해당 없음 |

R2 호출처 7곳: `i18n/server.ts:10` `app/actions.ts:29,173` `app/api/payment/return/.../route.ts:24` `components/open-step/refund-policy-page.tsx:28` `components/open-step/messages.ts:46` `components/open-step/__tests__/premium-screens.tsx:44`.

#### L. context 4절 목록 12항목

| 행 | 값과 명령·출력 | 구현 task 권고 |
|---|---|---|
| L1 유형 slug·약관 경로·영어 문구·홈 설명 키 | 값: 유형 이름은 `@crossfate/narrate` 의 `typeNames(locale)`(`typeNames.ts:86`)이고 slug 함수 `toSlug` 는 `type/[slug]/page.tsx:16` 의 비공개 함수다. 32개는 다시 세지 않았다(테스트가 고정). `LEGAL_PATHS` `EN_HEADING_KEYS` 는 코드에 없다(`rg -c` 0건). 약관은 `lib/legal.ts:154` `LEGAL_SLUGS` 4개 중 live 판이 `KR/ko` 하나(`EDITIONS` 171줄). ko 문서 slug 는 `terms privacy refund`(`i18n/legal/KR.ko.json:3,209,592`). `editionFor('en')` 은 `undefined`. 홈 설명 메타 키는 `ui.home.metaDescription`(`app/[locale]/page.tsx:17-24`)이고 폴백은 `ui.meta.siteDescription` | TASK-2 가 `toSlug` 를 모듈로 꺼내 쓴다. 영어 약관은 404 라 사이트맵에서 빠진다. `LEGAL_PATHS` 는 TASK-0b 이름이며 구현은 `legalDocs` 로 만든다 |
| L2 `lib/faq.ts`·FAQ 선택자 | 값: **이미 있다.** `FaqItem {q, a}`(`faq.ts:13`) `getFaq` `faqJsonLd` 가 있고 홈이 `application/ld+json` 으로 싣는다(`page.tsx:55-58`). 홈 FAQ 는 ko·en 각 7문항(`rg -c '"q":' apps/web/i18n/{ko,en}/faq.json`). 요소는 `details > summary`(질문)와 `details > p`(답)(`page.tsx:157-167`). 공개 페이지 중 FAQ 가 보이는 곳은 홈뿐 | TASK-3 은 기존 `faqJsonLd` 를 `faqPageJsonLd` 로 바꿔 홈에 블록이 둘 생기지 않게 한다(TC-012). 새 `FaqItem {question, answer}` 는 `json-ld.ts` 에만 둔다 |
| L3 시험 대역·체계 비교 선택자·구매 저장소·대행사 대역 | 값: 대역은 `integration_test/acceptance/open-to-unlock/support/` 의 `store-holder.ts`(`useStore`) `temp-store.ts`(`createTempFileStore`) `page-env.ts`(`libDbModule` `renderPage`) `stubs.ts`(`purchaseStoreModule` `countingCanceller`). 구매 저장소는 `server/purchases/` 의 memory·file·d1. 대행사는 `lib/purchase.ts:186` `paymentAdapter()` 이고 개발용은 `settled` 거짓. 결과의 체계 비교는 `DomainSection.tsx:53` `<details>`. 궁합은 `MatchCard.tsx:52`. 명령: `rg -n "^export " <지원 파일>` `rg -n "<details" apps/web/components/{DomainSection,MatchCard}.tsx` | 결제 시험 대역은 이 지원 모듈을 재사용한다. 체계 비교 선택자는 `details`+`summary` 이고 data 속성이 없다 |
| L4 꺼진 언어 404·`<html lang>` | 값: 404 는 `i18n/server.ts:10` `pageLocale` 의 `notFound()`(`pageContext` 가 부름). `app/layout.tsx` 는 없다. `<html lang={setting.lang} dir={setting.dir}>` 는 `app/[locale]/layout.tsx` 에 있다. 명령: `ls apps/web/app`, `rg -n "<html" apps/web/app/[locale]/layout.tsx` | TASK-0b 의 "루트 레이아웃" 은 `[locale]/layout.tsx` 다. AGENTS.md 의 `app/layout.tsx` 언급은 실제와 다르다(갱신은 범위 밖) |
| L5 직렬화 함수 경로·not-found 판정 | 값: `resolveSitemap(data): string` `resolveRobots(data): string` 은 `next/dist/build/webpack/loaders/metadata/resolve-route-data`(`.d.ts` 2·3줄). not-found 판정은 S7. 명령: `rg -n "export declare function" apps/web/node_modules/next/dist/build/webpack/loaders/metadata/resolve-route-data.d.ts` | 비공개 경로라 Next 버전을 올리면 깨질 수 있다. 시험 도우미 한 곳에서만 import 한다 |
| L6 `splitPublicPath('/')` 의 `rest` | 값: **`''` 로 정한다.** 근거 셋. (1) `publicPath` 규칙이 "rest 는 `''` 이거나 `/` 로 시작" 이라 홈은 `''` 다. (2) 시험 도우미 `pp(l, '')` 가 홈이고 `expectedPublicUrls` 가 이것으로 홈을 만든다(`context/TASK-0b.md:28,34`). (3) 영어 홈 `/en` 이 `{en, ''}` 이므로 ko 홈도 같은 꼴이면 `publicPath(split(p))` 왕복이 닫힌다. 명령: `context/TASK-0a.md:49-50` 과 `context/TASK-0b.md:28,34` 를 읽음 | 스텁 주석에 "`splitPublicPath('/')` = `{ locale: 'ko', rest: '' }`" 를 적는다. TASK-0b 는 TC-054 표에 옮긴다. 끝 `/` 가 붙은 경로의 정규화는 TASK-1 |
| L7 conventions 7번 섹션 문구 검사·영어 AI 투 | 값: 7번 섹션(`docs/conventions.md:112-176`)은 한국어 규약뿐이다. 영어 AI 투 규칙은 **없다**(116줄이 한국어 단일 서비스라고 적음). 검사는 함수가 아니라 테스트다: `narrate.test.ts`(금지어·AI 투·쉼표) `faq.test.ts`(전문 용어). 재사용할 export 가 없다. 명령: `ls` 두 테스트 파일 | `conventionsCopyCheck` 는 TASK-4 가 금지어 표(124-134줄)에서 값을 뽑아 새로 만든다. 영어 글은 ADR-0010 규칙으로 한정한다. 영어 AI 투 규칙은 별도 결정으로 올린다 |
| L8 `unlockReport` 폼 `locale` 칸·`PAID_ENTRY_SITES`·`not_korean` 시험 | 값: `unlockReport` 를 부르는 폼은 `Paywall` → `CheckoutForm` 하나이고 `name="locale"` 칸이 있다(`CheckoutForm.tsx:184`). `readLocale`(`actions.ts:27-30`)은 꺼진 언어를 `ko` 로 본다. 다른 폼도 모두 locale 칸이 있다(`BirthForm.tsx:71` `GenderPick.tsx:64` `DeleteReading.tsx:32`). 구매 진입점은 결과 `section#paywall`(`Paywall.tsx:55`) 성별 구획 `[data-gender-pick]`(`GenderPick.tsx:37`) 궁합 `Paywall` 고정 구매 막대(`StickyBuyBar.tsx:62` 속성 없음). 홈·유형·체계에는 없다(`Paywall` 사용처 2곳). `not_korean` 은 `apps` `packages` `test` `integration_test` 에서 0건이라 기존 시험이 없다. 명령: `rg -n 'name="locale"' apps/web/components`, `rg -n "not_korean" apps packages test integration_test` | `PAID_ENTRY_SITES` 후보는 `section#paywall` 과 `[data-gender-pick]`. `StickyBuyBar` 는 `data-` 속성을 더해야 고를 수 있다(TASK-6). TC-062 가 가정한 `not_korean` 시험은 TASK-6 이 새로 쓴다 |
| L9 `locale-flows.ts` 몸체의 진입 함수 | 값: 서버 액션 `createReading`(`actions.ts:65`) `createMatch`(`actions.ts:194`)는 `redirect`·쿠키를 써서 Next 런타임 없이 못 부른다. 쓸 조각은 `parseBirthFields`·`checkAge`(`lib/parse.ts`) `saveReading`(`lib/store.ts:14`) `saveMatch`(`lib/store.ts:22`) `grantOwnership`(`lib/ownership`). 결제 폼 칸은 `productId` `targetId` `consent`(`"on"`) `locale`(`actions.ts:138-151`) | `createFreeResultForTest` 는 `parseBirthFields` 와 `saveReading`. `createMatchForTest` 는 `saveReading` 두 번과 `saveMatch`. `unlockReportFormForTest` 는 `locale: null` 이면 칸을 넣지 않는다. 몸체는 TASK-6. 스텁은 빈 값을 낸다 |
| L10 영어 문구 빈 키·한국어만 있는 자리 | 값: `i18n/en/*.json` 의 빈 문자열 값이 0건(`rg -c '"",?$' apps/web/i18n/en`). 빠진 키는 `Messages` 타입이 한국어 기준에서 나오므로 `typecheck` 가 잡는다(`i18n/messages.ts:44-50`). 한국어 하드코딩 의심: `type/[slug]/page.tsx:59-63` `DOMAIN_ORDER` 의 `positive: "발산"` 등과 `narrate/src/packs.ts` 의 `=== "ko"` 분기 1곳. narrate 본문의 한국어 전용 여부는 전수 검사하지 않았다(미확정) | 영어 열기 task 가 전수 검사한다. `DOMAIN_ORDER` 한국어 값이 영어 화면에 새는지는 영어 유형 페이지 렌더로 본다 |
| L11 `next.config.ts` 의 앱 TS import·`loading.tsx` | 값: 할 수 있다. `next.config.ts:3` 이 이미 `./i18n/config` 를 상대 경로로 읽는다. 조건은 그 모듈과 하위가 `@/` 별칭과 워크스페이스 런타임 import 를 쓰지 않는 것이다. `[locale]` 바로 아래 `loading.tsx` 는 없다. 있는 곳은 `invite/[id]` `match/[id]` `result/[id]` 셋. 명령: `Glob apps/web/app/**/loading.tsx` | `guide-redirects.ts` 와 하위(`content/guides/*` `guide-types` `guide-routing`)는 상대 import 만 쓴다. `server-only` 도 쓰지 않는다 |
| L12 `tsx` 의존성·기존 스크립트 실행법 | 값: 루트 `package.json` devDependencies 에 `tsx` 가 없고 `node_modules/.bin/tsx` 도 없다. 기존 운영 스크립트는 `node apps/web/scripts/ops/<이름>.ts` 로 돈다(`scripts/ops/ops-cli.ts:11-14`). Node 22 가 타입만 지우고 돌리므로 상대 import 에 `.ts` 를 붙이고 `@/`·`enum`·매개변수 속성·최상위 `await` 를 쓰지 않는다 | `seo-*.ts` 셋이 같은 규칙을 따른다. `package.json` 에 `tsx` 를 더하지 않는다 |

---

## 웨이브 2

S3 재승인(ADR-0009 `WebSite.url`·FAQ 표지 / ADR-0011 영어 확인 / ADR-0021 결제 화면 전용 주소 없음)으로 바뀐 6절을 스텁으로 더한다. 위 웨이브 1 본문(0~6절·N절)은 PR #164 로 머지된 기록이라 고치지 않는다. 입력은 `tasks/TASK-0a.md`(V1~V5)와 `context/TASK-0a.md` 2~5절이다. 2026-10-28 이 worktree(`origin/epic/seo-geo-aeo` 끝 `314753b`)에서 Read·Grep 으로 코드를 확인했다. 빌드와 시험은 돌리지 않았다.

### 웨이브 2 판정 요약

- 만드는 것: 새 파일 1개(`faq-items.ts`)와 기존 파일 6개를 고친다. 더하기만 하는 파일 넷(`public-pages.ts`·`site-origin.ts`·`paid-entry.ts`·`locale-flows.ts`)은 지운 줄이 0이다. `records.ts`·`seo-english-smoke.ts` 는 시그니처를 원문으로 바꾸므로 줄을 지운다. 새 함수 몸체는 타입 기본값이다. `FAQ_DOM_ATTRS` 는 원문 값이다. `publicPageSlugs` 만 기존 slug 목록을 기존 순서로 낸다.
- 지금 판정할 것(둘 다 task 3절이 허용한 "ADR 와 다름" 표기다. task V 를 바꾸지 않는다):
  - 결제 링크 표본이 `a[href]` 에 0건이다. ADR-0021 6절은 "결제 폼 자리 앵커 `#…` 와 그 자리를 여는 쿼리" 를 링크 꼴로 가정했다. 코드에서 `#paywall` 은 서버 액션 `redirect` 의 `Location`(`actions.ts:108`)이다. `?pay=failed` 는 결제 복귀 GET 의 303 `Location`(`route.ts:30`)이다. 둘 다 화면 링크로 나오지 않는다(C1). 스텁은 `[]` 로 두고 권고 패턴은 C1 에만 적는다.
  - `runUnlockReportForTest` 의 구매 기록 수를 ADR 대로 `createMemoryPurchaseStore(seed)` 로 셀 수 없다. 운영 `unlockReport` 는 개발용 어댑터가 `lib/purchase.ts` 의 `recordPurchase` 를 거쳐 `lib/db` 의 `store()` 에 쓴다. `server/purchases` 의 `PurchaseStore` 에는 구매를 만드는 메서드가 없다(C5). 스텁은 `purchasesCreated: 0` 이다. 세는 길은 TASK-6 이 C5 권고에서 고른다.
- 남은 위험:
  - 서버 액션 폼의 숨은 칸 이름(`$ACTION_*`)은 렌더 HTML 을 뽑아 보지 않았다. 폼 고르는 방법은 코드의 `productId`·`targetId` 숨은 칸에 근거한다(C2).
  - `records.ts` 타입이 바뀌어 `integration_test/acceptance/seo-geo-aeo/fixtures/records.ts` 의 옛 칸(`queryResearch`·`weeklyValues` 등)과 어긋난다. 그 폴더는 `apps/web/tsconfig.json` 의 `include`(`**/*.ts`, 기준이 `apps/web`) 밖이다. `typecheck` 는 막히지 않는다. vitest 는 타입을 보지 않아 런타임도 그대로다(5절 리스크 1). TASK-0b 가 픽스처를 맞춘다.
  - V4 base 비교표를 래퍼가 못 내면 웨이브 1 6.1 처럼 임시 worktree 로 만든다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

### 웨이브 2 · 1. 가정·전제

- B1: 새 심볼은 `context/TASK-0a.md` 2절 원문 이름·인자·반환 꼴이 정본이다. 원문과 다르면 원문이 이긴다.
- B2: `paid-entry.ts`·`locale-flows.ts` 는 맨 위 `eslint-disable` 가 이미 있어 그대로 쓴다. `public-pages.ts` 에는 없으므로 `countPublicPages` 시그니처 바로 위에 `// eslint-disable-next-line @typescript-eslint/no-unused-vars -- 스텁` 한 줄을 더한다(더하는 줄이다). `seo-english-smoke.ts` 의 `englishSmokeTargets(resultPath?)` 도 인자가 안 쓰이므로 그 함수 위에 같은 한 줄을 더한다. `records.ts` 는 맨 위 disable 가 이미 있다.
- B3: 더하기만 하는 네 파일의 import 는 기존 줄을 고치지 않고 새 줄로 더한다(V5). `locale-flows.ts` 는 `import type { FormState } from "@/app/actions";` 와 `import type { PurchaseRecord } from "@/server/purchases/purchase-store";` 를 기존 import 아래에 더한다. 같은 모듈 import 가 두 줄이 되지만 Next ESLint 설정에 `import/no-duplicates` 가 없다. 린트가 막으면 한 줄로 합치지 않는다. 합치면 지운 줄이 생긴다. 판정 요약에 올린다.
- B4: `seo-english-smoke.ts` 는 `node` 로 직접 도는 파일이다. 새 import 는 `import type { EnglishCheckRow } from "../../server/seo-ops/records.ts";` 한 줄뿐이다. 값 import 를 더하지 않는다.
- B5: UI 를 바꾸지 않는 task 라 컨테이너 대안 비교와 디자인 명세는 해당 없다. 결함 수정 task 도 아니다.

### 웨이브 2 · 2. 영향 파일

모든 경로를 Read 또는 Grep 으로 확인했다. 신규 `faq-items.ts` 는 부모 디렉토리 `apps/web/server/seo/` 가 있고 같은 이름 파일이 없다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/seo/faq-items.ts` | 신규 | `faqItemsFor`(null)·`listFaqPages`([])·`FAQ_DOM_ATTRS`(원문 값)·`normalizeFaqText`(''). `FaqItem` 은 `json-ld.ts:67` 에서 `import type` 으로 받는다. `PublicPage` 는 `public-pages.ts` 에서 `import type` 으로 받는다 | read |
| `apps/web/server/seo/site-origin.ts` | 더하기 | `siteRootUrl(): string` 이 `''` 를 낸다. TASK-9 가 `absoluteUrl('/')` 로 채운다 | read |
| `apps/web/server/seo/public-pages.ts` | 더하기 | `publicPageSlugs`(실제 몸체)와 `countPublicPages`(0). 이미 import 된 `SYSTEM_SLUGS`·`getMessages`·`typeNames`·`toSlug` 를 재사용한다. 새 import 가 없다 | read |
| `apps/web/server/paid-sale/paid-entry.ts` | 더하기 | `CHECKOUT_LINK_PATTERNS = []`. 옛 `CHECKOUT_PAGE_PATTERNS`(14줄)와 `checkoutPagePath`(21줄)에 `@deprecated` JSDoc 새 블록을 더한다. 옛 주석 줄은 그대로 둔다 | read |
| `apps/web/test-support/locale-flows.ts` | 더하기 | `UnlockReportObservation`·`runUnlockReportForTest`(타입 기본값) | read |
| `apps/web/scripts/ops/seo-english-smoke.ts` | 수정 | `englishSmokeTargets(resultPath?: string): readonly { check: EnglishCheckRow['check']; path: string; expectedHeading: string \| null }[]` 로 시그니처를 바꾸고 `[]` 를 낸다. 8~11줄이 바뀐다 | read |
| `apps/web/server/seo-ops/records.ts` | 수정 | 타입을 2.3 원문 칸으로 맞춘다. 함수 몸체는 스텁이다 | read |
| `.planning/epics/seo-geo-aeo/impl/TASK-0a.md` | 수정 | 이 절이다. 승인 뒤 6절 자가검증 기록만 워커가 덧붙인다 | read |

읽기만 한 파일(바꾸지 않음)은 다음과 같다. `apps/web/server/seo-ops/measurement.ts` 는 `records.ts` 에서 `DeployRow` 만 type import 하고 `IsoDate`·`Judgment` 를 내보낸다. 그 밖에 `apps/web/server/seo/json-ld.ts` `apps/web/app/actions.ts` `apps/web/lib/purchase.ts` 홈 `apps/web/app/[locale]/page.tsx` 와 결제 컴포넌트들이 있다.

**records.ts 바꿀 칸(지금 → 2.3 원문)**

| 타입 | 지금 | 원문 |
|---|---|---|
| `QueryResearchRow.lang` | `string` | `'ko' \| 'en'` |
| `MetricId`·`Instrument` | `string` | 문자열 리터럴 합집합 각 넷(2.3 원문) |
| `METRIC_ROWS` 원소 | `{ id; instrument }` | `{ metric: MetricId; instrument: Instrument }`. 값은 `[]` |
| `WeeklyValueRow` | `metric phase weekStart value measuredOn` | `instrument`·`weekEnd` 추가. `phase` 는 `'baseline' \| 'after'` |
| `WeeklyAverageRow` | `metric phase average` | `instrument` 추가 |
| `AiCitationRow` | `engine: string` `cited: string` | `phase` 추가. `engine: 'chatgpt' \| 'perplexity'` `cited: '예' \| '아니오'` |
| `FunnelRow` | `weekStart resultFromBirthInput screens` | `guideVisits`·`birthInputFromGuide` 추가. 셋 모두 `number \| '볼 수 없음'` |
| `JudgmentRow` | `metric judgment judgedOn` | `instrument`·`baselineAverage`·`afterAverage`·`note` 추가 |
| `DeployRow` | `finishedAt indexing locales` | `name`·`commit` 추가 |
| `EnglishCheckRow` | `item result checkedOn` | `check url status htmlLang headingMatched paidEntryCount by checkedOn` |
| `ToolRow` | `tool(string) verifiedOn status origin ...` | `tool` 합집합. `status` 자리에 `verification: '확인됨' \| '미확인'`. `submittedOn: IsoDate \| ''` |
| `EdgeSettingRow` | `item value checkedOn` | `setting value checkedOn` |
| `CrawlerCheckRow` | `userAgent page status(string) checkedOn` | `userAgent url status(number) titleFound checkedOn` |
| `SeoRecords` | `queryResearch weeklyValues weeklyAverages aiCitations crawlerChecks edgeSettings englishJudgments` 등 | `queries weekly averages citations crawler edge robotsMatch englishJudgment` 등 원문 14칸 |
| `parseSeoRecords` 인자 | `{ ops; metrics; queryResearch }` | `{ queryResearch; opsLog; metrics }`. 스텁은 14칸 모두 빈 값이고 `robotsMatch`·`englishJudgment` 는 `null` |
| `RecordProblem` | `ac message` | `file line ac message` |
| `checkSeoRecords` 옵션 | `stage: 'baseline' \| 'judged'` `firstCommitOf` 필수 | `stage` 에 `'deployed'` 추가. `firstCommitOf?` 선택 |

### 웨이브 2 · 3. Commit 로드맵

순서는 B1 → B2 → B3 이다. 앞 batch 가 만든 심볼만 import 하므로 batch 마다 `typecheck` 가 통과한다. 파일은 모두 5개 이하이고 줄 수는 각각 100줄 아래다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 공개 페이지 slug 목록과 FAQ 대조 스텁 | `apps/web/server/seo/faq-items.ts` `apps/web/server/seo/site-origin.ts` `apps/web/server/seo/public-pages.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/seo-geo-aeo`. 파일별 export 대조(V1). V2 탐침 출력(아래). 더하기 두 파일의 `git diff` 지운 줄 0 |
| 2 | 결제 링크 꼴과 결제 시작 시험 도움 스텁 | `apps/web/server/paid-sale/paid-entry.ts` `apps/web/test-support/locale-flows.ts` | 위 래퍼. export 대조. 두 파일의 지운 줄 0 |
| 3 | 운영 기록 타입과 영어 확인 대상 시그니처 | `apps/web/server/seo-ops/records.ts` `apps/web/scripts/ops/seo-english-smoke.ts` `.planning/epics/seo-geo-aeo/impl/TASK-0a.md` | 위 래퍼 전체. 2.3 원문 칸 이름 대조. 가져오는 쪽 확인(5절 리스크 1). V4 base 비교표. PR 본문에 아래 대응표(C1~C6) 이식 |

커밋 메시지 초안은 다음과 같다.

- B1: `feat: 공개 페이지 slug 목록과 FAQ 대조 스텁을 더함`
- B2: `feat: 결제 링크 꼴 상수와 결제 시작 시험 도움 스텁을 더함`
- B3: `feat: 운영 기록 타입과 영어 확인 대상 시그니처를 재승인 원문으로 맞춤`

결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고치는 batch 는 없다. `publicPageSlugs` 는 기존 목록을 읽기만 하는 몸체다. 새 판정이 아니라서 새 테스트 파일이 없다. 테스트 추가는 task non-goal 이라 확인은 아래 탐침으로 한다.

**V2 탐침 (커밋하지 않는다)**: 워커가 일회용 파일 `apps/web/server/seo/probe-slugs.test.ts` 를 만들어 출력을 PR 본문에 옮기고 지운다. `git status` 에 남기지 않는다. 비교 대상은 구현과 다른 출처 둘이다. 하나는 원 출처(`typeNames`+`toSlug` 등)이고 다른 하나는 등록표 `listPublicPages` 다.

```ts
import { typeNames } from "@crossfate/narrate";
import { it } from "vitest";
import { getMessages } from "@/i18n/messages";
import { SYSTEM_SLUGS } from "@/lib/systemGuide";
import { toSlug } from "@/lib/typeSlug";
import { listPublicPages, publicPageSlugs } from "@/server/seo/public-pages";

it("probe", () => {
  const reg = (kind: string) => listPublicPages({ ENABLED_LOCALES: "ko" }).filter((p) => p.kind === kind).map((p) => p.slug);
  const same = (a: readonly unknown[], b: readonly unknown[]) => JSON.stringify(a) === JSON.stringify(b);
  const t = publicPageSlugs("type");
  const s = publicPageSlugs("system");
  const c = publicPageSlugs("compare");
  console.log("PROBE", JSON.stringify({
    type: [t.length, same(t, Object.values(typeNames("ko")).map((x) => toSlug(x.name))), same(t, reg("type"))],
    system: [s.length, same(s, SYSTEM_SLUGS), same(s, reg("system"))],
    compare: [c.length, same(c, getMessages("ko").compares.map((x) => x.slug)), same(c, reg("compare"))],
  }));
});
```

기대 출력은 `type` 32·`true`·`true` / `system` 4·`true`·`true` / `compare` 6·`true`·`true` 다. 체계 4와 비교 6은 웨이브 1 S4 가 `lib/systemGuide.ts:36` 과 `i18n/ko/compares.json` 의 slug 줄 여섯으로 확인했다. 유형 32는 AGENTS.md 가 테스트로 고정한다. `node` 한 줄은 `@/` 별칭을 못 풀어 쓸 수 없다. 탐침은 저장소 루트 `vitest.config.ts` 의 별칭을 쓰는 일회 실행이며 검증 명령이 아니다. 길이 32·4·6 은 같은 출처를 읽는 비교에서 빠지는 오류를 잡기 위해 따로 대조한다.

### 웨이브 2 · 4. 검증 매핑

실행 수단은 모두 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/seo-geo-aeo` 한 줄이다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~3 | static | batch 마다 바꾼 파일의 `rg -n "^export (const\|function\|class\|type\|interface) [A-Za-z_]+" <파일>` 출력을 `context/TASK-0a.md` 2절 원문 이름과 대조해 빠진 이름 0개. `records.ts` 는 `SeoRecords`·`EnglishCheckRow` 칸 이름까지 2.3 원문과 대조 | `context/TASK-0a.md` 2절 원문의 심볼마다 그 파일에 있다. PR 본문에 파일별 `rg -n "^export (const\|function\|class\|type\|interface) [A-Za-z_]+" <파일>` 출력과 2절 목록 대조표가 있고 빠진 이름이 0개다. `records.ts` 의 `SeoRecords`·`EnglishCheckRow` 칸 이름이 2.3 원문과 같다. |
| V2 | 1~3 | static | `publicPageSlugs('type')`·`('system')`·`('compare')` 의 길이·차례를 위 탐침 출력으로 확인한다(32·4·6 과 비교 두 개 모두 `true`). 나머지 새 함수의 기본값은 파일을 읽어 대조한다: `countPublicPages` 0 / `faqItemsFor` null / `listFaqPages` [] / `normalizeFaqText` '' / `siteRootUrl` '' / `CHECKOUT_LINK_PATTERNS` [] / `englishSmokeTargets` [] | `publicPageSlugs('type')`·`('system')`·`('compare')` 의 길이·차례가 각각 `typeNames('ko')`+`toSlug`, `SYSTEM_SLUGS`, `getMessages('ko').compares` 의 slug 목록과 같다는 단위 테스트 출력이나 `node` 한 줄 실행 결과가 PR 본문에 있다(유형 32·체계 4·비교 6 으로 웨이브 1 확인 S4 와 같은지). 그 밖의 새 함수는 타입 기본값이다(`countPublicPages` 0, `faqItemsFor` `null`, `listFaqPages` `[]`, `normalizeFaqText` `''`, `siteRootUrl` `''`, `CHECKOUT_LINK_PATTERNS` `[]`, `englishSmokeTargets` `[]`). |
| V3 | 3 | static | 래퍼가 CIC-0001 다섯 명령을 이 순서로 모두 종료 코드 0 으로 통과한다. vitest 요약 줄 통과 수를 base 와 비교한다 | CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. 머지 전후 vitest 요약 줄의 통과 수가 줄지 않았다. |
| V4 | 3 | integration | CIC-0002 로 `integration_test/acceptance` 의 TC 별 결과를 base 와 PR 에서 만들어 표로 비교한다. base 통과 TC 가 PR 에서 실패하지 않음을 단언한다 | CIC-0002 명령 `corepack pnpm test test/acceptance integration_test/acceptance` 를 이 PR 의 base 와 이 PR 에서 돌린 TC 별 결과 표가 PR 본문에 있고 base 에서 통과하던 TC 가 이 PR 에서 하나도 실패하지 않는다. |
| V4 | 3 | widget | 같은 방식으로 `test/acceptance`(위젯 `.test.tsx`)를 base 와 PR 에서 비교한다 | 위 V4 와 같다. |
| V5 | 1~3 | static | `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 2절 파일과 이 문서 밖을 내지 않는다. 더하기 네 파일 `git diff` 의 `^-[^-]` 줄이 0이다. 대응표 C1~C6 이 context 5절 항목마다 값·검색 명령·출력을 가진다 | `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 2절 파일과 `.planning/epics/seo-geo-aeo/impl/TASK-0a.md` 밖을 내지 않는다. `git diff origin/epic/seo-geo-aeo...HEAD -- apps/web/server/seo/public-pages.ts apps/web/server/seo/site-origin.ts apps/web/server/paid-sale/paid-entry.ts apps/web/test-support/locale-flows.ts` 의 지운 줄이 0줄이다(더하기와 주석만). PR 본문 대응표에 `context/TASK-0a.md` 5절 항목마다 값·검색 명령·출력이 있다. |

V4 의 `golden` 은 이 task 에 golden 테스트가 없어 행을 두지 않는다. `checkoutPagePath` 를 쓰는 기존 `paid-block.test.ts`(108·109·181·182줄)는 옛 심볼을 지우지 않으므로 base 와 결과가 같다.

### 웨이브 2 · 5. 리스크·트레이드오프

- 리스크 1(가져오는 쪽): 바꾸는 `records.ts`·`seo-english-smoke.ts` 를 import 하는 곳을 `rg -n "seo-ops/records|seo-english-smoke" apps integration_test test` 로 확인한다. 웨이브 2 작성 때 나온 곳은 `apps/web/server/seo-ops/measurement.ts:3`(`DeployRow` type 만. 스텁이라 안전)과 `integration_test/acceptance/seo-geo-aeo/` 의 `records-baseline.test.ts`·`english-smoke-targets.test.ts`·`fixtures/records.ts`·`support/tc-helpers.ts`(10·233줄)다. 대조군으로 같은 질의의 `paid-entry` 는 5곳을 낸다(`english-smoke-targets`·`guide-components`·`paid-block` 등). 시험 쪽은 `apps/web/tsconfig.json` 의 `include` 에 안 걸려 `typecheck` 가 막히지 않는다. 런타임은 타입을 지운 채 스텁 빈 배열만 읽는다. `english-smoke-targets.test.ts` 의 `checkout_404` 단언(TC-062)은 base 에서도 `[]` 때문에 이미 red 라 새 실패가 아니다. 시험 파일은 고치지 못하는 범위(task 2절)라 TASK-0b 가 픽스처와 단언을 원문에 맞춘다. 워커는 `rg -n "queryResearch|weeklyValues|crawlerChecks|edgeSettings" integration_test` 로 어긋나는 칸을 쓰는 곳을 PR 본문에 적는다.
- 리스크 2(fan-in): 공용 타입 `SeoRecords`·`DeployRow` 의 호출처는 위 5곳이다. 모두 type 이나 스텁 호출이다. 기존 export(`isCheckoutHref`·`countPaidEntryPoints` 등)는 바꾸지 않는다. graphify skip 사유: worktree 라 graphify MCP 를 hook 이 막았다. 신규 심볼이 주이고 변경은 타입 칸뿐이라 grep 으로 셌다.
- 리스크 3(옛 심볼): `CHECKOUT_PAGE_PATTERNS`·`checkoutPagePath` 는 지우지 않는다. `paid-block.test.ts` 가 import 한다. `@deprecated` JSDoc 만 더한다. 지우는 일은 TASK-6 이다.
- 리스크 4(린트): `public-pages.ts` 에서 `no-unused-vars` 경고가 늘면 base 의 2건이 불어난다. `countPublicPages` 위 disable 한 줄이 있는지 확인한다.
- 리스크 5(노드 직접 실행): `seo-english-smoke.ts` 에 값 import 를 더하면 `node` 가 `@/` 별칭을 못 풀어 CLI 가 죽는다. `import type` 한 줄만 더한다. 타입은 Node 가 지운다.

### 웨이브 2 · 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static(export 대조: faq-items.ts 4개, site-origin.ts siteRootUrl, public-pages.ts publicPageSlugs·countPublicPages)<br>V2 충족 · static(탐침 PROBE type [32,true,true] system [4,true,true] compare [6,true,true]. 나머지 기본값은 파일 대조: faqItemsFor null / listFaqPages [] / normalizeFaqText '' / siteRootUrl '' / countPublicPages 0)<br>V5 batch 1 몫 충족 · site-origin.ts·public-pages.ts git diff 지운 줄 0(18줄 추가)<br>게이트: gate_verify.sh GATE_VERIFY_RESULT=green checks=5 | skip: 신규 심볼만 더함, 기존 export 변경 없음 | 해당 없음(판정을 새로 쓰거나 고치지 않음) | 테스트: 새 테스트 파일 없음(task non-goal). 일회 탐침 vitest 1건만 돌리고 지움<br>케이스 판단: 결함 종류 다섯 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static(export 대조: paid-entry.ts CHECKOUT_LINK_PATTERNS, locale-flows.ts UnlockReportObservation·runUnlockReportForTest)<br>V2 충족 · static(파일 대조: CHECKOUT_LINK_PATTERNS [] / runUnlockReportForTest 타입 기본값 0·0)<br>V5 batch 2 몫 충족 · paid-entry.ts·locale-flows.ts git diff 지운 줄 0(더하기만)<br>게이트: gate_verify.sh GATE_VERIFY_RESULT=green checks=5 | skip: 신규 심볼만 더함, 기존 export 변경 없음 | 해당 없음(판정을 새로 쓰거나 고치지 않음) | 테스트: 새 테스트 파일 없음(task non-goal)<br>케이스 판단: 결함 종류 다섯 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · static(export 대조: records.ts 원문 21개 이름 빠진 것 0, SeoRecords·EnglishCheckRow 칸을 2.3 원문과 대조, seo-english-smoke.ts englishSmokeTargets 시그니처 원문과 같음)<br>V2 충족 · static(파일 대조: englishSmokeTargets [] / parseSeoRecords 14칸 빈 값, robotsMatch·englishJudgment null)<br>V3 충족 · static(gate_verify.sh 다섯 명령 통과)<br>V4 미실행 — 이 워커는 CIC-0002 base 비교표를 만들지 않음(메인 몫)<br>V5 batch 3 몫 충족 · 변경 파일이 records.ts·seo-english-smoke.ts·이 문서뿐<br>게이트: gate_verify.sh GATE_VERIFY_RESULT=green checks=5 | skip: export 타입 칸 변경이나 호출처는 measurement.ts 의 DeployRow type import 하나뿐(grep 으로 셈). 시험 쪽 import 는 typecheck 대상 밖 | 해당 없음(판정을 새로 쓰거나 고치지 않음) | 테스트: 새 테스트 파일 없음(task non-goal)<br>케이스 판단: 결함 종류 다섯 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 최종(메인) | V1 보정 · `runUnlockReportForTest` 가 `export async function` 이라 V1 의 `rg` 패턴에 안 잡혀 async 를 떼고 `Promise.resolve` 로 같은 값을 낸다<br>V3 충족 · 단위 시험(`--exclude '**/acceptance/**'`) base 1400/1400 통과, 이 브랜치 1400/1400 통과<br>V4 충족 · CIC-0002 base 311건 중 277 통과·34 실패, 이 브랜치 277 통과·34 실패. 실패 34건의 이름 목록이 양쪽 같다(base 는 임시 detached worktree 에서 돌림)<br>V5 충족 · 더하기 네 파일 numstat 지운 줄 0(4/0, 13/0, 5/0, 16/0)<br>게이트: gate_verify.sh GATE_VERIFY_RESULT=green checks=5 | skip: 시그니처 변경 없음 | 해당 없음 | 테스트: 새 테스트 파일 없음. 비교용으로 vitest JSON 보고만 뽑음 |

### 웨이브 2 · N. Notes · Source 대응표

방법은 2026-10-28 이 worktree 에서 Read·Grep 으로 확인한 것이다. 명령 칸은 PR 본문에 그대로 옮길 수 있는 `rg -n` 꼴이고 출력은 직접 확인한 줄이다. 웨이브 1 표(S1~S12 / L1~L12)에 있는 행은 다시 확인하지 않았다. 아래 여섯 행만 새로 적는다. 웨이브 1 L8 이 적은 결제 폼 경로는 `apps/web/components/CheckoutForm.tsx` 가 아니라 `apps/web/components/premium/CheckoutForm.tsx` 다(Glob 으로 확인).

| 행 | 값과 명령·출력 | 구현 task 권고 |
|---|---|---|
| C1 결제 링크 표본 (ADR 와 다름) | 값: `a[href]` 로 나오는 결제 링크 표본이 0건이다. `#paywall` 은 `Paywall.tsx:55` 의 `<section id="paywall">` 의 id 이며 링크 `href` 가 아니다. 이 앵커를 URL 로 쓰는 곳은 `pickGender` 의 `redirect`(`actions.ts:108`)뿐이다. 응답 `Location` 헤더라 화면 HTML 의 `a[href]` 로 나오지 않는다. `?pay=failed` 는 결제 복귀 GET 이 만드는 303 `Location`(`route.ts:30`)이다. 화면은 읽기만 한다(`CheckoutForm.tsx:60`). 결제 복귀 주소 `/api/payment/return/<locale>/<productId>/<targetId>` 는 대행사 창 `redirectUrl` 문자열(`CheckoutForm.tsx:138`)로만 쓰인다. 결과 페이지의 `Link` 는 초대(`result/[id]/page.tsx:239`)뿐이다. 궁합 페이지는 결과 두 개로 가는 링크(`match/[id]/page.tsx:114` `:120`)뿐이다. 명령과 출력: `rg -n "#paywall" apps/web/app apps/web/components` → `actions.ts:84`(주석) / `actions.ts:108: redirect(\`${localePath(locale, \`/result/${result.id}\`)}#paywall\`);` / `Paywall.tsx:45`(주석) / `Paywall.tsx:48: if (window.location.hash !== "#paywall") return;`. `rg -n "pay=" apps/web/app apps/web/components` → `route.ts:7`(주석) / `route.ts:30: const failed = \`${base}?pay=failed\`;` / `CheckoutForm.tsx:59`(주석) / `CheckoutForm.tsx:60: const payFailedBack = useSearchParams().get("pay") === "failed" \|\| initialPhase === "failed";`. `rg -n "href=" apps/web/components/Paywall.tsx apps/web/components/StickyBuyBar.tsx` → 0건 | `CHECKOUT_LINK_PATTERNS` 스텁은 `[]` 다. TASK-6 권고 값은 방어용 세 개다: `/#paywall$/` / `/[?&]pay=failed(?:[&#]\|$)/` / `/\/api\/payment\/return\//`. 영어 응답에서 `countPaidEntryPoints` 는 0 이어야 한다. 앞으로 해설 글 등이 이 주소로 링크를 걸면 잡는다. TC-061 의 `CHECKOUT_HREF_SAMPLES` 는 지금 코드의 화면 `a[href]` 로 뽑을 수 없다. 위 세 꼴(`/ko/result/x#paywall` / `/result/x?pay=failed` / `/api/payment/return/ko/luck-deep/x`)을 입력 표본으로 직접 쓴다 |
| C2 `PAID_ENTRY_SITES` 권고 행과 `unlockReport` 폼 고르기 | 값: 구매 진입점은 셋이다. 결과 `section#paywall`(`Paywall.tsx:55` 사용처 `result/[id]/page.tsx:191`) / 결과의 성별 구획 `[data-gender-pick]`(`GenderPick.tsx:37` 사용처 `result/[id]/page.tsx:208`) / 궁합 `section#paywall`(`match/[id]/page.tsx:155`). 고정 구매 막대 `StickyBuyBar` 는 `<button type="button" onClick={goToPaywall}>`(`StickyBuyBar.tsx:69-71`)이며 `id`·`data-` 속성이 없다. 같은 `Paywall` 안에서 같이 나온다. 홈·유형·체계·비교·약관에는 `Paywall` 이 없다. 서버 액션 폼은 `CheckoutForm.tsx:177` 의 `<form action={formAction}>` 하나다. 숨은 칸이 `locale`(184) / `productId`(185) / `targetId`(186)이고 확인 칸은 `name="consent"`(200 `consentInputProps`)다. 다른 서버 액션 폼 `GenderPick.tsx:59` 는 `readingId`·`locale`(63~64)뿐이라 `productId` 가 없다. 명령: `rg -n 'name="(locale\|productId\|targetId)"' apps/web/components/premium/CheckoutForm.tsx apps/web/components/GenderPick.tsx` → `CheckoutForm.tsx:184` `:185` `:186` / `GenderPick.tsx:64`. `rg -n "<Paywall\|<GenderPick" "apps/web/app/[locale]/result/[id]/page.tsx" "apps/web/app/[locale]/match/[id]/page.tsx"` → 결과 `:191` `:208` / 궁합 `:155` | 권고 행: `{ page: 'result', module: 'apps/web/app/[locale]/result/[id]/page.tsx', selector: 'section#paywall' }` / `{ page: 'result', module: 같은 파일, selector: '[data-gender-pick]' }` / `{ page: 'match', module: 'apps/web/app/[locale]/match/[id]/page.tsx', selector: 'section#paywall' }`. `StickyBuyBar` 는 속성이 없어 고를 수 없다. 행에 넣지 않거나 TASK-6 이 `data-sticky-buy` 를 더한다. `unlockReport` form 은 action 속성이나 `$ACTION_*` 숨은 칸 이름으로 고르지 않는다. 서버 액션 참조 이름은 빌드마다 달라질 수 있고 이 세션이 렌더 출력으로 확인하지 못했다. 대신 `Array.from(root.querySelectorAll('form')).filter((f) => f.querySelector('input[type="hidden"][name="productId"]') && f.querySelector('input[type="hidden"][name="targetId"]'))` 로 고른다. `:has()` 는 쓰지 않는다 |
| C3 FAQ 를 보이는 공개 페이지 | 값: 홈뿐이다. 유형 페이지(`/type/<slug>`)를 포함한 나머지 공개 페이지 코드에 FAQ 렌더가 없다. 명령: `rg -l "getFaq\|faqJsonLd\|FaqItem" apps/web/app apps/web/components` → `apps/web/app/[locale]/page.tsx` 하나(components 는 0건). 따라서 FAQ 가 없는 대조 페이지 `F`(TC-012)는 유형 페이지 어느 것이든 된다. 홈 FAQ 는 ko·en 각 7문항이다: `rg -c '"q":' apps/web/i18n/ko/faq.json apps/web/i18n/en/faq.json` → 각 7. 답은 일반 문자열(`{item.a}`)을 `<p>` 에 그대로 넣어 마크업이 없다 | `faqItemsFor(home, locale)` 만 값을 내고 나머지 kind 는 `null` 이다. 대조 페이지는 `type` kind 의 첫 항목으로 잡는다 |
| C4 홈 FAQ 를 그리는 자리 | 값: `apps/web/app/[locale]/page.tsx` 에 인라인이다. JSON-LD 는 72~77줄 `homeJsonLdBlocks(locale, getFaq(locale).map(({ q, a }) => ({ question: q, answer: a })))` 이고 화면은 174~191줄 `<section>` 안 `getFaq(locale).map(... <details ...><summary>{item.q}</summary><p>{item.a}</p></details>)`(177~188)다. 별도 FAQ 컴포넌트는 없다. `components/` 아래 FAQ 파일은 0건이다. 명령: `rg -n "getFaq\|<details\|<summary" "apps/web/app/[locale]/page.tsx"` → `11`(import) / `74` / `177: {getFaq(locale).map((item) => (` / `178: <details` / `182: <summary className=...` | TASK-9 는 `apps/web/components/HomeFaq.tsx`(서버 컴포넌트)로 꺼내 `HomeFaq({ title: string; items: readonly FaqItem[] })` 로 받고 `FAQ_DOM_ATTRS` 의 속성 넷을 단다. `list` 는 바깥 `div`(176줄) / `item` 은 `details` / `question` 은 `summary` / `answer` 는 `p` 다. 이름을 `HomeFaq` 로 하는 까닭은 홈만 FAQ 를 보이기 때문이다. 페이지는 `faqItemsFor` 한 번의 반환을 JSON-LD 와 컴포넌트에 같이 넘긴다 |
| C5 `runUnlockReportForTest` 대역 자리와 구매 기록 수 세기 (ADR 와 다름) | 값: 결제 대행사 자리는 `lib/purchase.ts:186` `paymentAdapter()` 이다. `actions.ts:146` 이 `adapter: paymentAdapter` 로 넘기고 `unlockCore` 는 `deps.adapter()` 로 부른다(`lib/unlock.ts:61`). 개발용 어댑터의 `confirm` 은 `recordPurchase(...)`(`purchase.ts:125-133`)를 부른다. 이것은 `lib/db` 의 `store().recordPurchase`(`purchase.ts:47-55` / `lib/db/index.ts:34`)다. 반면 ADR 가 말한 `createMemoryPurchaseStore(seed)`(`server/purchases/memory-purchase-store.ts:32`)가 만드는 `PurchaseStore`(`purchase-store.ts:72`)는 `findBySubject`·`markOpened` 등 열어보기 쪽 메서드뿐이다. 구매를 만드는 메서드가 없어 그 저장소의 수 차이로는 `unlockReport` 가 만든 구매를 못 센다. 열어보기 시험은 `lib/db` 의 `store()` 를 `page-env.ts:113` `libDbModule` 로 바꿔 풀었다. 그 `recordPurchase` 는 기록을 저장하지 않는다. 명령: `rg -n "adapter: paymentAdapter\|async function unlockReport" apps/web/app/actions.ts` → `134` / `146: adapter: paymentAdapter,`. `rg -n "recordPurchase\|export function paymentAdapter" apps/web/lib/purchase.ts` → `47` / `126` / `186` | 스텁은 `{ result: {}, purchasesCreated: 0, providerCalls: 0 }` 다. TASK-6 몸체 권고는 다음과 같다. `vi.mock` 이나 `vi.spyOn` 으로 `@/lib/purchase` 의 `paymentAdapter` 를 같은 동작을 감싸는 대역으로 바꿔 `prepare`·`confirm` 호출 수를 `providerCalls` 로 센다. `@/lib/db` 의 `store()` 를 세는 대역 `Store` 로 바꿔 `recordPurchase` 호출 수를 `purchasesCreated` 로 잡는다. `seed` 의 `PurchaseRecord` 는 그 대역의 `findPurchase` 가 돌려준다. 이 시험 도움은 운영 코드가 import 하지 않는다. 시그니처는 원문 그대로 둔다 |
| C6 영어 locale 이 `confirmPayment`·결제 복귀 GET 에 닿는 길 (고치지 않고 사실만) | 값: `confirmPayment`(`actions.ts:167`)는 `input.locale` 을 `isEnabledLocale(input.locale) ? input.locale : DEFAULT_LOCALE`(173줄)로 정한다. `isEnabledLocale` 은 `enabledLocales()` 에 `en` 이 있을 때만 참이다(`i18n/config.ts:36-37`. 환경값 `ENABLED_LOCALES` 가 없으면 `ko` 만). 켜져 있으면 `findProduct(productId, 'en')`(174줄)을 지나 `paymentAdapter().confirm`(179줄)이 구매를 기록한다. 영어를 막는 판정이 `confirmPayment` 안에 없다. 결제 복귀 GET(`route.ts:19-42`)은 24줄 `if (!isEnabledLocale(locale)) return new Response(null, { status: 404 });` 로 꺼진 언어만 404 를 낸다. `en` 이 켜져 있으면 25줄 `findProduct` 를 거쳐 `adapter.confirm`(40줄)까지 간다. `unlockReport`(`actions.ts:134`)도 `readLocale`(138줄)이 같은 판정을 쓴다. 명령: `rg -n "isEnabledLocale" apps/web/app/actions.ts "apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts"` → `actions.ts:8` `:29` `:173` / `route.ts:12` `:24`. 이 task 는 이 길을 고치지 않는다. ADR-0021 은 결제 복귀 route 를 고치지 않는다고 적었고 `confirmPayment` 는 적지 않았다 | TASK-6 은 `unlockReport` 에 `paid_locale_closed` 가드를 둔다. `confirmPayment`·결제 복귀 GET 도 `isPaidSaleOpen` 으로 막을지는 웨이브 1 S5 의 상류 확인 요청 2 답에 맞춰 정한다. 막지 않으면 영어를 켠 환경에서 이 두 길로 영어 결제가 닿는다 |
