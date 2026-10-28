<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: draft
epic-key: seo-geo-aeo
task-id: TASK-4
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/tasks/TASK-4.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-4 해설 글 출처·검사·언어판 이동 판정·영구 이동 규칙·문구 테스트와 글·목록 페이지·홈 링크를 둔다

## 판정 요약

- 만드는 것: TASK-0a 스텁 일곱 모듈(`server/guides/*`)과 컴포넌트 넷, 글·목록 라우트 둘의 몸체. 홈의 해설 글 목록 링크. `next.config.ts` 의 `redirects()` 끝에 언어판 이동 규칙을 잇는 한 줄. 새 단위 테스트 다섯 파일. 글 데이터 배열은 비워 둔다(TASK-5).
- 지금 판정할 것:
  1. (2026-10-28 닫힘, 아래 미결 사안 1행과 6.1 참조) TC-seo-geo-aeo-026 은 이 task 로 닫히지 않는다. `docs/conventions.md` 7번 섹션에 영어 AI 투 규칙이 없고(`impl/TASK-0a.md` L7) 인수 테스트 `EN_AITONE_PHRASES` 가 빈 배열이라 첫 단언에서 red 다. task V2 는 026 을 포함하므로 task V 와 다르게 가는 결정이다(원문: `tasks/TASK-4.md` 3절 외부 자원, 4절 V2). 검사 함수에는 영어 AI 투 표현 목록 상수를 한 곳(`EN_AI_TONE_PHRASES`, 빈 배열)에 두고 규칙이 생기면 그것만 채운다. 표현은 지어내지 않는다.
  2. 한국어 금지어 범위. 7번 섹션 금지어 표(126-133줄)를 글에 그대로 쓰면 고정 문구 `체계별 비교`(UXDR-0010, 인수 테스트 `FIXED_COPY`)가 `체계` 에 걸리고, 글이 이름으로 말해야 하는 `사주는`·`수비학` 도 걸린다. 그래서 `conventionsCopyCheck` 는 표 첫 행(개인 결과 유형 한 줄 행)의 낱말 가운데 체계 이름인 `사주는`·`수비학` 을 뺀 `체계`·`갈림`·`일치`·`축 가운데` 를 "금지어"로, AI 투 행의 낱말을 "AI 투"로 쓴다. 고정 문구 `체계별 비교` 한 줄만 검사 전에 지운다. 쉼표 행(연결어미 뒤 쉼표)은 결과 겉면 전용이라 글에 쓰지 않는다. 이 범위는 TASK-5 글 20편이 지킬 선이라 사람이 확인한다. 인수 테스트가 보장하는 것은 `체계` 가 걸리는 것(`copy-fixture-violation`)뿐이다.
  3. 글 출처 검사 규칙(`validateGuideArticles`). ADR-0010 2절 원문을 이 세션이 읽지 못했다(Product 접근 없음, `context/TASK-0a.md` 는 시그니처만). 규칙은 타입·픽스처·인수 테스트에서 도출했다(A3). 원문과 다르면 원문이 이긴다.
  4. 목록 페이지 `description` 메타는 두지 않는다. 목록용 고정 문구가 UXDR-0010 에 없다(`GuideUiCopy` 에 칸 없음). 문구를 지어내지 않는다. 제목만 단다.
  5. UX 대조(brief 5.1~5.3)에서 어긋난 곳은 없다. 두 가지는 brief 에 없는 구현 선택이다. 홈 링크의 방향 표시는 글자가 아니라 SVG 로 둔다(인수 테스트가 링크 `textContent` 를 `homeLink` 와 같게 요구). 홈 링크는 표지가 켜지고 그 언어 글이 1편 이상일 때만 낸다(없는 목록으로 보내지 않기, 브리프 5.3 은 조건을 적지 않음).
- 남은 위험: 영어 AI 투 규칙이 정해지기 전까지 TC-026 red(CIC-0002 는 필수 체크가 아님). 이동 규칙이 `next.config.ts` 를 거쳐 빌드 때 굳으므로 `corepack pnpm build` 에서 `./server/guides/*` 상대 import 체인이 풀리는지 한 번 확인해야 한다(A5). 글 데이터가 비어 있어 라우트·이동 규칙은 픽스처 시험으로만 닿고 실제 20편은 TASK-5 에서 처음 닿는다. `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped`(task 「검증 기준」에서 V 항목을 못 읽음, `tasks=0`)로 끝나 판정이 안 됐다. V1~V5 가 모두 표에 있고 게이트 칸이 다섯 값뿐임은 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| (2026-10-28 닫힘) 영어 AI 투 규칙이 없어 TC-seo-geo-aeo-026 이 닫히지 않고 task V2 가 충족되지 않는다 | 닫힘 | (가)로 닫았다. 오케스트레이터가 (가)를 골랐고(비용·법·되돌릴 수 없는 해가 없어 모델 판단, ADR-0024) 에픽 브랜치 `ad04159` 가 `docs/conventions.md` 7번 섹션 표에 영어 해설 글 줄과 금지 구절 10개를 더하고 인수 테스트 `EN_AITONE_PHRASES` 를 같은 목록으로 채웠다. 이 브랜치 `0b33a72` 가 `EN_AI_TONE_PHRASES` 를 같은 목록으로 채웠다. 아래 6.1 의 실행에서 TC-026 이 통과한다 |
| 한국어 금지어에서 `사주는`·`수비학` 을 빼고 `체계별 비교` 를 예외로 두는 범위 | 사람(PO) | 승인 또는 다른 범위 지시. 달라지면 `GUIDE_BANNED_EXEMPT`(guide-copy.ts) 한 곳만 고친다 |
| 글 출처 검사 규칙 목록이 ADR-0010 2절 원문과 같은지 | 사람(상류 ADR 접근자) | 원문 대조 후 `guide-validate.ts` 규칙 표 수정 |

## 1. 가정·전제

- A1: 컴포넌트 props 는 인수 테스트가 정한 모양을 따른다. `GuideArticleView({ article, copy })`, `GuideIndexList({ lang, articles, copy })`, `GuideIndexLink({ lang })`(문구는 `GUIDE_UI_COPY[lang]` 을 안에서 읽음). 스텁의 추정 props(`GuideArticleView({article})`, `GuideCompareBlock({lang, rows})`)는 바꾼다. `GuideCompareBlock` 은 `{ copy, rows }` 로 한다. `copy` 는 `GuideUiCopy` 다.
- A2: 컨테이너 대안. 새 화면이지만 라우트가 맞다. 글은 검색으로 직접 들어오는 주소여야 하고(REQ-017·020), 모달·바텀시트·화면 안 요소는 주소가 없어 canonical·사이트맵에 오를 수 없다. brief 5.1~5.2 도 라우트 두 개(`/guides`, `/guides/<slug>`)를 전제한다.
- A3: `validateGuideArticles` 규칙(원문 미확인, 도출 근거): slug 가 `GUIDE_SLUG_PATTERN`(스텁 값 유지, 픽스처 `fixture-pair`·`copy-fixture-clean` 이 통과) / `lang` 이 `isGuideLang` / `(lang, slug)` 중복 없음 / title·summary·shortAnswer·targetQuery 비어 있지 않음 / title 이 targetQuery 를 담음(TC-023 이 h1 에서 대조) / `datePublished`·`dateModified` 가 실제 달력의 `YYYY-MM-DD` 이고 modified >= published / 같은 언어 안에서 title·summary 중복 없음(TC-027) / 본문에 문단이 1개 이상(시작 안내가 끝 문단 뒤에 옴, TC-024) / compare 블록은 글당 0 또는 1개이고 행이 1개 이상, 행의 세 칸이 비어 있지 않음 / heading·paragraph 텍스트가 비어 있지 않음. 반환은 문제 문장 배열(`"<lang>/<slug>: 이유"`), 정상이면 빈 배열.
- A4: 언어판 판정 `resolveGuideLocation(locale, slug|null, availability, enabled)`(TC-044 표에서 도출). 켜지지 않은 locale 은 `not_found`. 켜진 `ko`·`en`: 그 언어판이 있으면 `render`. 없고 다른 한국어·영어 언어판이 켜져 있으면 그쪽 경로로 `redirect`(`/ko` 로 시작하지 않음), 아니면 `not_found`. 켜진 그 밖 언어(예 `ja`): slug 가 있으면 영어판이 있을 때 영어, 없으면 한국어판으로 `redirect`, 둘 다 없으면 `not_found`. 목록(slug null)은 그 언어에 글이 있으면 `render`(ko·en), 그 밖 언어는 영어 목록(없으면 한국어 목록)으로 `redirect`. 글이 한 편도 없는 언어의 목록 판정은 인수 테스트가 보지 않는다. 위 규칙대로 다른 언어 목록으로 보내되 어느 쪽에도 글이 없으면 `not_found` 로 한다. redirect 판정 수와 `buildGuideRedirects` 규칙 수는 설정별 `[0, 2, 6]` 로 맞아야 한다.
- A5: `next.config.ts` 는 앱 TS 를 import 할 수 있다(`impl/TASK-0a.md` L11: 이미 `./i18n/config` 를 상대 경로로 읽음). 조건은 `guide-redirects.ts` 와 하위(`guide-routing`·`guide-source`·`guide-types`·`content/guides/*`·`../seo/release`·`../../i18n/config`·`../../i18n/public-path`)가 `@/` 별칭, 워크스페이스 런타임 import, `server-only` 를 쓰지 않는 것이다. 따라서 ADR-0010 3절의 빌드 전 JSON 갈래는 쓰지 않는다. 대신 `next.config` 의 `redirects()` 결과가 `guideRedirectsForConfig()` 와 같은지 보는 단위 테스트를 둔다. 상대 import 체인이 Next 의 설정 로더에서 풀리지 않으면(확인은 `corepack pnpm build`) 이 단위 테스트를 "빌드 전 JSON 생성본과 같음" 으로 바꾸고 멈춰 보고한다.
- A6: 이동 규칙의 `source` 는 공개 경로다(한국어는 접두어 없음, 영어는 `/en`). `afterFiles` rewrite 보다 `redirects` 가 먼저라 한국어 경로 규칙이 맞는다(task N절). `worker.ts` 는 건드리지 않는다. 표지가 꺼지면(`isIndexingReleased()` 거짓) `guideRedirectsForConfig`·`guideRedirectFor` 는 빈 배열·`null` 이다. 규칙 `source` 는 쿼리·끝 빗금 없는 정확 일치이고 `guideRedirectFor` 는 입력 끝 빗금을 한 번 떼고 찾는다.
- A7: 표지가 꺼지면 두 라우트는 `notFound()`, `generateStaticParams` 는 빈 배열, 홈 링크는 없다. 켜지면 `generateStaticParams` 는 켜진 언어 중 `ko`·`en` 의 글(목록은 글이 있는 언어)만 낸다. `dynamicParams = false`.
- A8: 글 페이지 `generateMetadata` 는 `title: article.title`(루트 레이아웃 템플릿이 접미를 붙임, TC-027 이 템플릿 적용 후 포함을 봄), `description: article.summary`, `alternates: alternatesMetadata(findPublicPage('guide:<slug>'), lang)` 이다. 본문 `Article` JSON-LD 의 canonical 은 `pageAlternates(page, lang).canonical` 이다. 등록표에 항목이 없으면(표지 꺼짐 등) 두 페이지는 이미 `notFound()` 라 닿지 않는다.
- A9: 시작 링크 `href` 는 `birthInputPath(lang)`(한국어 `/birth`, 영어 `/en/birth`, `context/TASK-0a.md` 3절). 목록·홈 링크는 `guidePath`·`guideIndexPath` 로 `publicPath` 를 거친다. 한국어 href 에 `/ko` 를 쓰지 않는다.
- A10: Key 는 `data-ux-key` 하나만 단다. 다른 `data-*` 속성을 달지 않는다(TC-024 이 검사). `ux-key.ts` 는 스텁이 이미 인수 테스트의 11개와 같아 몸체를 고치지 않는다(첫 batch 의 컴포넌트가 import 해서 쓴다).
- A11: 이 worktree 에는 `apps/web/node_modules` 가 없어 Next 16 안내(`apps/web/node_modules/next/dist/docs/`)를 이 세션이 읽지 못했다. 워커는 batch 5 를 쓰기 전 `corepack pnpm install --frozen-lockfile --prefer-offline` 후 `generateStaticParams`·`dynamicParams`·`redirects` 안내를 읽는다. 쓰는 API 는 기존 `system/[slug]/page.tsx` 가 이미 쓰는 것(`generateStaticParams`·`generateMetadata`·`notFound`·`params: Promise`)뿐이라 새 API 는 없다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/guides/guide-types.ts` | 수정 | `isGuideLang` 몸체(스텁은 항상 false). 나머지 타입·`GUIDE_SLUG_PATTERN` 은 유지 | read |
| `apps/web/server/guides/guide-ui-copy.ts` | 수정 | `GUIDE_UI_COPY` 에 ko·en 고정 문구 일곱 칸(`context/TASK-0a.md` 2.3 글자 그대로) | read |
| `apps/web/server/guides/guide-source.ts` | 수정 | `getGuideArticles()` = `[...GUIDE_ARTICLES_KO, ...GUIDE_ARTICLES_EN]`(상대 import) | read |
| `apps/web/server/guides/guide-validate.ts` | 수정 | A3 규칙 | read |
| `apps/web/server/guides/guide-routing.ts` | 수정 | `guidePath`·`guideIndexPath`·`birthInputPath`·`guideAvailability`·`findGuide`·`guidesOf`·`resolveGuideLocation` 몸체와 홈 링크 판정 `guideIndexLinkLang` | read |
| `apps/web/server/guides/guide-redirects.ts` | 수정 | `buildGuideRedirects`·`guideRedirectsForConfig`·`guideRedirectFor` | read |
| `apps/web/server/guides/guide-copy.ts` | 수정 | `guideCopyUnits`·`uiCopyUnits`·`guideCopyViolations`·`conventionsCopyCheck`(금지어 표 파싱) | read |
| `apps/web/next.config.ts` | 수정 | `redirects()` 반환 끝에 `...guideRedirectsForConfig()` | read |
| `apps/web/components/guides/GuideArticleView.tsx` | 수정 | 글 화면 몸체 | read |
| `apps/web/components/guides/GuideCompareBlock.tsx` | 수정 | 접힘 없는 체계 비교 구획 | read |
| `apps/web/components/guides/GuideIndexList.tsx` | 수정 | 글 목록 | read |
| `apps/web/components/guides/GuideIndexLink.tsx` | 수정 | 홈의 목록 링크 | read |
| `apps/web/app/[locale]/guides/[slug]/page.tsx` | 수정 | 글 페이지(스텁은 항상 404) | read |
| `apps/web/app/[locale]/guides/page.tsx` | 수정 | 목록 페이지 | read |
| `apps/web/app/[locale]/page.tsx` | 수정 | 주 동작 구획 바로 아래 `GuideIndexLink`(ko·en·표지 켜짐·글 있음) | read |
| `apps/web/server/guides/__tests__/guide-validate.test.ts` | 신규 | 테스트 이름 `guide articles are valid` + 규칙별 위반 케이스 | qmd |
| `apps/web/server/guides/__tests__/guide-routing.test.ts` | 신규 | `resolveGuideLocation` 판정 표·`guideIndexLinkLang` | qmd |
| `apps/web/server/guides/__tests__/guide-redirects.test.ts` | 신규 | 규칙 생성·`guideRedirectFor`·표지 닫힘·`next.config` 의 `redirects()` 와 같음 | qmd |
| `apps/web/server/guides/__tests__/guide-copy.test.ts` | 신규 | 테스트 이름 `guide copy <lang>/<slug>`·`guide copy target count`·`guide copy ui <lang>`. 인수 테스트 TC-026·052 가 자식 vitest 로 부름 | read |
| `apps/web/server/guides/__tests__/guide-copy-check.test.ts` | 신규 | 표 파싱·검사 함수 단위(이름이 `guide copy ` 로 시작하지 않아 자식 실행 집계에 섞이지 않음) | read |

실재 확인: 위 수정 대상 열다섯 파일은 모두 이 worktree 에서 Read 로 열어 스텁임을 확인했다. 신규 다섯은 `apps/web/server/guides/__tests__/` 가 아직 없다(디렉터리째 신규, 같은 위치의 `apps/web/server/seo/__tests__/` 가 선례). 읽기만 하는 의존: `i18n/config.ts`(`enabledLocales`·`isEnabledLocale`·`localePath`)·`i18n/public-path.ts`(`publicPath`)·`i18n/server.ts`(`pageContext`·`pageLocale`)·`server/seo/{alternates,public-pages,release,json-ld}.ts`·`components/seo/JsonLdScript.tsx`·`server/paid-sale/paid-entry.ts`·`docs/conventions.md`(검사 함수가 읽음).

**손대지 말 것**: `app/[locale]/result/**`·`match/**`·`invite/**` 와 결과 쪽 체계 비교 컴포넌트, `apps/web/i18n/*/*.json`, `server/seo/*`(release·page-seo·public-pages 포함. `publicPageTitle`·`publicPageHeading` 은 guide 갈래에서 던지는 채로 두고 글 페이지는 제목을 직접 만든다), 인수 테스트·지원 모듈·픽스처(`test/acceptance/**`·`integration_test/acceptance/**`), `worker.ts`, 미들웨어, `content/guides/articles.{ko,en}.ts`(TASK-5), 기존 `rewrites()`·www·workers.dev 이동 규칙. `components/guides` 에 `<details>`·`<summary>` 를 쓰지 않는다.

## 3. Commit 로드맵

각 batch 는 독립으로 typecheck·lint 가 통과해야 한다. 테스트 러너는 `gate_verify.sh` 래퍼로만 돌린다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 글 출처·고정 문구·검사 | `server/guides/guide-types.ts` `guide-ui-copy.ts` `guide-source.ts` `guide-validate.ts` `__tests__/guide-validate.test.ts` | 새 테스트 `guide-validate.test.ts`(판정 순서·null 빈값·경계값: 날짜 달력·modified<published·중복·빈 칸 케이스. 이름 `guide articles are valid` 포함). `gate_verify.sh` |
| 2 | 언어판 판정·경로 | `server/guides/guide-routing.ts` `__tests__/guide-routing.test.ts` | 새 테스트 `guide-routing.test.ts`(판정 순서: 인수 테스트 044 의 설정 3 × 언어 9 × slug 5 표를 같은 기대로 단위 재현 + 목록 한 편도 없는 언어 + `guideIndexLinkLang`). 인수 `guide-redirects.test.ts` 의 TC-044 앞 절반 |
| 3 | 영구 이동 규칙·next.config | `server/guides/guide-redirects.ts` `next.config.ts` `__tests__/guide-redirects.test.ts` | 새 테스트 `guide-redirects.test.ts`(규칙 수 `[0,2,6]`·source 중복 없음·끝 빗금·`/type/x`·`/guides/a/b` null·표지 닫힘·`next.config` `redirects()` 의 앞쪽 www·workers.dev 규칙 보존과 끝 규칙 일치). 인수 `guide-redirects.test.ts` TC-044 전체. `corepack pnpm build` 로 설정 로더 확인(A5) |
| 4 | 문구 검사와 문구 테스트 | `server/guides/guide-copy.ts` `__tests__/guide-copy.test.ts` `__tests__/guide-copy-check.test.ts` | 새 테스트 둘(표 파싱 낱말 수 > 0, 금지어·AI 투 라벨, 예외 낱말 `체계별 비교`·`사주는`, `EN_AI_TONE_PHRASES` 빈 배열일 때 영어 글 위반 0, 같은 입력 같은 결과). 인수 `copy-check.test.ts` 가 자식 vitest 로 부르는 `guide-copy.test.ts` 확인(TC-026 의 `EN_AITONE_PHRASES` 단언은 red 로 남는 것이 정상, 나머지 (나)(다)는 같은 파일 안 다른 단언이므로 실패 사유가 첫 단언임을 메시지로 확인) |
| 5 | 글·목록·홈 링크 컴포넌트 | `components/guides/GuideArticleView.tsx` `GuideCompareBlock.tsx` `GuideIndexList.tsx` `GuideIndexLink.tsx` | 인수 `guide-components.test.tsx` TC-017·024·029(widget). 새 단위 테스트는 두지 않는다: 판정은 batch 1·2 에 이미 있고 이 batch 는 렌더만 한다(`test-conventions.md` 「쓰지 않는 것」) |
| 6 | 글·목록 라우트와 홈 링크 | `app/[locale]/guides/[slug]/page.tsx` `app/[locale]/guides/page.tsx` `app/[locale]/page.tsx` | 인수 `guide-pages.test.ts` 의 TC-025(픽스처), `canonical-alternates.test.ts` TC-007, `guide-redirects.test.ts` TC-043·044 의 렌더 단언. 홈은 표지 꺼짐에서 골든 TC-010·015 불변(`test/acceptance/seo-geo-aeo/golden-*.test.ts`). 마지막에 V3 의 시험용 금지어 글 확인(커밋하지 않음) |

batch 크기 점검: 1(5파일 약 150줄), 2(2파일 약 130줄), 3(3파일 약 110줄), 4(3파일 약 190줄 — 표 파싱 때문에 상한 근처이므로 190줄을 넘으면 `guide-copy-check.test.ts` 를 5번으로 옮기지 말고 파싱 함수를 `guide-copy-rules.ts` 로 갈라 batch 4a/4b 로 나눈다), 5(4파일 약 170줄), 6(3파일 약 140줄).

batch 5 구현 요점(brief 5.1~5.3 대조):
- `GuideArticleView`: `<article>` 안에 `h1`(01.page_title) 바로 다음 형제로 `p`(01.short_answer, 본문보다 한 단계 큰 굵은 글씨). 이어서 `div`(01.body)의 직계 자식이 block 순서대로 `h2`·`p`·`section`(compare). `section` 안에 `h2`(01.compare_heading, 텍스트는 `copy.compareHeading`)와 행마다 `dl` 하나(`dt` 체계 이름, `dd` `copy.compareBasedOn` + basedOn, `dd` `copy.compareLooksAt` + looksAt). `section` 에 01.compare_block, 테두리 구획. 본문 뒤에 위에 가는 선을 둔 구획에 `p`(01.start_lead)와 `a`(01.start_link, 버튼 모양, `birthInputPath(article.lang)`). 구매 버튼·결제 링크 없음.
- `GuideIndexList`: `h1`(02.page_title = `copy.indexTitle`), `ul`(02.article_list), `li` 하나에 `a`(02.article_link) 하나, 줄 전체가 링크이고 높이 56px 이상(`min-h-14`), 글 출처 순서 그대로, 요약·짧은 답 없음.
- `GuideIndexLink`: `a`(03.guide_index_link, href `guideIndexPath(lang)`), 테두리 한 줄 칸 52px 이상, 채움 없음, 오른쪽 SVG 방향 표시.
- 서버 컴포넌트다. 훅·`"use client"` 없음. 날짜·난수·`Date.now` 를 쓰지 않는다(TC-017 하이드레이션).

batch 6 구현 요점:
- 글 페이지 본문은 `<main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">` 안에 `JsonLdScript`(articleJsonLd)와 `GuideArticleView`. 홈 링크 위치는 홈의 `t.ctaNote` 단락 바로 뒤, `whyTitle` 구획 앞이다. 조건은 `isIndexingReleased() && guideIndexLinkLang(locale, getGuideArticles()) !== null`.
- 두 페이지 첫 줄에서 `isIndexingReleased()` 가 거짓이면 `notFound()`. 이어서 `pageLocale` 로 켜진 언어 확인, `isGuideLang` 아니면 `notFound()`, 글 없으면 `notFound()`.

## 4. 검증 매핑

CIC-0002 명령은 `.github/workflows/ci.yml` 83줄 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 이다. 워커는 파일 하나씩 `corepack pnpm exec vitest run <파일>` 맨 명령으로 돌린다. 게이트·전체 테스트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/seo-geo-aeo` 래퍼로만 돌린다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 5 | widget | `test/acceptance/seo-geo-aeo/guide-components.test.tsx` TC-017(JSON-LD 와 글 화면 시각이 바뀐 뒤 하이드레이트에 불일치 경고 없음)·TC-024(Key 순서·고정 문구·접힘과 결제 진입점 0)·TC-029(목록·홈 링크 Key·문구·`/ko` 없는 href). 서버 HTML 을 DOM 으로 읽어 단언 | TC-seo-geo-aeo-017·024·029 가 CIC-0002 명령에서 통과한다. |
| V2 | 6 | integration | `guide-pages.test.ts` TC-025(체계 비교 접힘 없음, 픽스처 `G_PAIR`), `canonical-alternates.test.ts` TC-007(한쪽 언어판만 있는 글의 대체 주소) | TC-seo-geo-aeo-007·025·026·044 가 CIC-0002 명령에서 통과한다. |
| V2 | 3 | integration | `guide-redirects.test.ts` TC-044(언어판 판정 표 전 조합·규칙 수 `[0,2,6]`·표지 닫힘). 판정은 batch 2, 규칙은 batch 3 | TC-seo-geo-aeo-007·025·026·044 가 CIC-0002 명령에서 통과한다. |
| V2 | 4 | integration | `copy-check.test.ts` TC-026. `EN_AITONE_PHRASES` 가 빈 배열이라 첫 단언에서 red 로 남는다(미결 사안 1). 이 파일의 TC-052 는 TASK-5 몫이다 | TC-seo-geo-aeo-007·025·026·044 가 CIC-0002 명령에서 통과한다. |
| V2 | 2 | unit | `guide-routing.test.ts` 판정 표 재현. 원인 분리용: 단위가 green 인데 044 가 red 면 규칙 생성 쪽 | TC-seo-geo-aeo-007·025·026·044 가 CIC-0002 명령에서 통과한다. |
| V3 | 4 | static | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 출력에서 `guide copy target count`·`guide copy ui ko`·`guide copy ui en`·`guide articles are valid` 통과와 종료 코드 0 확인. 시험용 금지어 글 하나를 `articles.ko.ts` 에 잠시 더해 같은 명령에서 `guide copy ko/<그 slug>` 실패·종료 코드 0 아님 확인 후 되돌림(PR 본문에 출력, 커밋 제외). 시험 글은 slug 패턴·title 에 targetQuery·`체계` 를 본문에 둔다 | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 출력에 `guide copy target count`·`guide copy ui ko`·`guide copy ui en`·`guide articles are valid` 가 통과로 있고 종료 코드 0 이다. 시험용 금지어 글 하나를 `articles.ko.ts` 에 잠시 더해 같은 명령을 돌리면 `guide copy ko/<그 slug>` 가 실패하고 종료 코드가 0 이 아니다(PR 본문에 출력, 커밋에는 넣지 않는다). |
| V4 | 6 | static | `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 에서 `app/[locale]/result/`·`match/`·`invite/`·TASK-0a 대응표의 결과 쪽 체계 비교 컴포넌트·`apps/web/i18n/` 하위 `*.json` 이 0건. `rg -n "<details\|<summary" apps/web/components/guides` 0건. 일회성 명령이라 지속 검사가 아니므로 `guide-components.test.tsx` TC-024 의 details·summary 0 단언이 상시 보강 | `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 에 결과 페이지 파일(`app/[locale]/result/**`·`match/**`·`invite/**`)과 그 페이지가 쓰는 체계 비교 컴포넌트(TASK-0a 대응표)가 없고 `apps/web/i18n/*/*.json` 이 없다. `rg -n "<details\|<summary" apps/web/components/guides` 결과가 0건이다. |
| V5 | 6 | static | CIC-0001 다섯 명령(install `--frozen-lockfile`·`test --exclude '**/acceptance/**'`·`typecheck`·`--filter @crossfate/web lint`·`build`)이 종료 코드 0. 골든 TC-seo-geo-aeo-010·015(`test/acceptance/seo-geo-aeo/golden-body-text.test.ts`·`golden-private.test.ts`)가 통과. `gate_verify.sh` 가 앞 넷을 돌리고 build 는 batch 3 과 6 끝에 맨 명령으로 돈다 | CIC-0001 다섯 명령이 종료 코드 0 이고 골든 TC-seo-geo-aeo-010·015 가 이 PR 에서도 통과한다. |

## 5. 리스크·트레이드오프

- 리스크 1: `next.config.ts` 가 읽는 모듈 체인에 `@/` 별칭이나 값 import 가 한 줄이라도 들어오면 빌드 설정 로드가 깨진다. 대응: batch 3 의 `corepack pnpm build` 와 `guide-redirects.test.ts` 에서 확인. 체인 파일 머리 주석에 "상대 import 만" 을 남기고 `guide-types.ts` 스텁 머리 주석을 유지한다. 풀리지 않으면 A5 의 JSON 갈래로 멈추고 보고한다.
- 리스크 2: 공용 심볼 fan-in. `getGuideArticles` 는 `server/seo/public-pages.ts` 가 호출하고(등록표 해설 글 갈래) 테스트 mock 이 다섯 곳 있다(`public-pages.test.ts`, 인수 테스트 `guide-pages`·`guide-redirects`·`canonical-alternates` 의 `vi.mock`, `copy-fixture.setup.ts`). `GuideArticle` 타입은 `server/seo/json-ld.ts` 와 두 시험이 읽는다. 모두 시그니처를 바꾸지 않으므로(몸체만 채움, caller 5 이하) 분할·호환 전략은 필요 없다. 몸체가 비어 있다가 찰 때 `listPublicPages` 결과가 바뀌는데 표지가 꺼진 기본 환경에서는 해설 글 갈래가 아예 만들어지지 않으니 기존 시험은 영향이 없다. graphify skip 사유: 이 worktree 에 `graphify-out/graph.json` 이 없다(`graphify explain` 이 파일 없음 오류). 호출자는 `apps/web/server/seo` 의 단일 파일 Grep 으로 확인했다(`public-pages.ts:10`, `json-ld.ts:2`, 시험 둘). 대조군(호출되는 걸로 아는 심볼로 같은 질의)은 graph 부재로 돌리지 못했다.
- 리스크 3: 홈은 TASK-2·3 이 이미 고친 파일이다. 같은 파일에 한 군데(`ctaNote` 뒤)만 더하고 `homeJsonLdBlocks`·`alternatesMetadata` 줄은 건드리지 않는다. 표지 꺼짐에서 골든 본문 텍스트가 같아야 하므로 링크는 조건 안에서만 렌더한다.
- 리스크 4: 문구 검사가 `docs/conventions.md` 를 `node:fs` 로 읽는다. `guide-copy.ts` 는 테스트와 자식 vitest 에서만 import 되고 앱 코드(`app/`·`components/`)는 import 하지 않는다. 앱이 import 하면 Workers 에서 `fs` 가 없다(AGENTS.md 런타임 규칙). 대응: `guide-copy-check.test.ts` 에 "앱 코드가 `guide-copy` 를 import 하지 않음" 단언은 두지 않고(소스 읽기 검사는 과하다) 파일 머리 주석에 못 박는다. 문서가 바뀌어 표 낱말을 못 뽑으면 낱말 수 0 을 검사 오류로 던져 조용히 통과하지 않게 한다.
- 리스크 5: 한국어 금지어 범위(판정 2)가 TASK-5 의 글 20편 문장 선을 정한다. 달라지면 TASK-5 가 다시 써야 하므로 TASK-5 착수 전에 확인이 낫다.
- 리스크 6: 시험용 금지어 글(V3)을 `articles.ko.ts` 에 더했다가 되돌리는 일은 커밋 전에 `git diff` 로 파일이 원복됐음을 확인한다.
- 트레이드오프: 영어 글 검사를 "비어 있는 표현 목록" 한 곳으로 두면 규칙이 생기기 전까지 영어는 사실상 검사하지 않는다. 표현을 지어내는 것보다 낫다고 보고 미결 사안에 올렸다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 일부 충족 · unit apps/web/server/guides/__tests__/guide-validate.test.ts (`guide articles are valid` 통과. V3 의 나머지 `guide copy *` 와 시험 금지어 글은 batch 4 몫). V2·V5 는 이 batch 에 매핑 없음. `gate_verify.sh` 5단계(install·test·typecheck·lint·build) 모두 ok. GATE_VERIFY_RESULT=green | skip: 몸체만 채웠고 시그니처 변경 없음(`isGuideLang`·`getGuideArticles`·`validateGuideArticles`·`GUIDE_UI_COPY`). graphify-out 없음. 호출자는 impl 5절 리스크 2 의 단일 파일 Grep 결과(caller 5 이하) | `guide-validate.ts` 의 수정일 비교 `<` 를 `>` 로 바꾸자 11개 중 9개 실패(수정일이 앞선 입력이 통과하고 정상 날짜가 오류로 잡힘). 복구 뒤 green | 테스트: guide-validate.test.ts ← V3 — 케이스 11개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 4 (실제 글 0편 통과·공백 shortAnswer·문단 없음·compare 빈 칸). 나머지 5개는 중복·언어 구분·targetQuery 포함 판정<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개. 중복 규칙 셋은 판정 규칙 검증이라 결함 종류 합계와 다름<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 일부 충족 · unit apps/web/server/guides/__tests__/guide-routing.test.ts (인수 044 의 설정 3 × 언어 9 × slug 5 표를 같은 기대로 재현해 통과). 인수 TC-044 전체는 규칙 생성이 batch 3 이라 이 batch 에서 돌리지 않음. `gate_verify.sh` 5단계 모두 ok. GATE_VERIFY_RESULT=green | skip: 스텁 시그니처를 유지했고 `guideIndexLinkLang` 만 신규 export 이다. graphify-out 없음. 호출자는 인수 테스트와 batch 3·5·6 의 예정 사용처뿐(현재 caller 0 이라 판정 불가가 아니라 신규 사용처 없음) | `guide-routing.ts` 의 일본어 이동 순서 `["en","ko"]` 를 `["ko","en"]` 으로 바꾸자 10개 중 1개 실패(`ja pair: /guides/pair (기대 /en/guides/pair)`). 복구 뒤 green | 테스트: guide-routing.test.ts ← V2 — 케이스 10개 / 경계값 0·단위 변환 0·판정 순서 7(켜진 언어 표 3·영어 없음·목록 없는 언어 이동·글 없음·영어 미개방 ja)·null 빈값 0·화면 동작 0. 나머지 3개는 주소 꼴·글 찾기·홈 링크 언어 판정<br>테스트 이름: 제목 10개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 10개 = 케이스 10개. 설정별 표 셋은 켜진 언어 설정이 달라 나누어 둠<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 일부 충족 · integration integration_test/acceptance/seo-geo-aeo/guide-redirects.test.ts TC-044 통과(설정별 규칙 수 [0,2,6]·표지 닫힘 포함). 같은 파일 TC-040(실제 글 0편이라 첫 단언 red, TASK-5 몫)·TC-043(규칙 단언은 통과, 글 페이지 렌더에서 not_found, batch 6 몫)은 이 batch 에서 닫히지 않음. V2 의 TC-007·025·026 은 batch 4·6 몫. V5 일부 · `gate_verify.sh` 5단계(install·test·typecheck·lint·build) 모두 ok, build 가 `next.config` 의 상대 import 체인을 풀어 A5 확인. GATE_VERIFY_RESULT=green | skip: 스텁 시그니처 유지, 몸체만 채움(`buildGuideRedirects`·`guideRedirectsForConfig`·`guideRedirectFor`). graphify-out 없음. 호출자는 `next.config.ts` 와 인수 테스트뿐 | `guideRedirectFor` 의 끝 빗금 판정 `endsWith("/")` 를 `endsWith("//")` 로 바꾸자 7개 중 1개 실패(`/ja/guides/pair/` 가 이동하지 않음). 복구 뒤 green | 테스트: guide-redirects.test.ts ← V2 — 케이스 7개 / 경계값 1(끝 빗금)·단위 변환 0·판정 순서 1(호스트 규칙 뒤에 글 규칙)·null 빈값 2(규칙 없는 주소 null·표지 닫힘 빈 배열)·화면 동작 0. 나머지 3개는 규칙 수·도착지 꼴·source 중복 판정<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개. 규칙 수와 도착지는 결과가 달라 나눔<br>모킹: 표지 판정(`seo/release`) ← V2, 글 출처(`guide-source`) ← V2 (둘, 상한 안)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 일부 충족 · unit apps/web/server/guides/__tests__/guide-copy.test.ts (`guide copy target count`·`guide copy ui ko`·`guide copy ui en` 통과, 글 0편이라 글별 테스트는 0개). 시험 금지어 글을 articles.ko.ts 에 더해 보는 확인은 batch 6 마지막 몫. V2 일부 · TC-026 은 인수 테스트의 `EN_AITONE_PHRASES` 가 빈 배열이라 첫 단언에서 red(미결 사안 1, 의도된 상태). TC-052 는 TASK-5 몫(대상 0). 임시 탐침 테스트로 TC-026 의 (가) 한국어 지목·(나) 픽스처 자식 실행(`guide copy ko/copy-fixture-violation` 하나만 실패, 메시지에 금지어)·(다) 기본 자식 실행(글별 테스트 수 = 글 수, target count 통과)이 통과함을 확인하고 탐침은 지움. (가)의 영어 부분(`en/fixture-ai-tone` 지목)은 영어 표현 목록이 비어 있는 한 어떤 구현도 못 채움. `gate_verify.sh` 5단계 모두 ok. GATE_VERIFY_RESULT=green | skip: 신규 export 만 추가했고(`EN_AI_TONE_PHRASES`·`parseConventionsWords`) 기존 시그니처에서 `CopyUnit` 에 `lang` 이 필수로 붙고 `CopyViolation` 에서 변경 없음. caller 는 인수 테스트와 batch 4 테스트뿐. graphify-out 없음 | `GUIDE_BANNED_EXEMPT` 를 `[]` 로 바꾸자 8개 중 2개 실패(`사주는`·`수비학` 이 금지어로 잡히고 표 파싱 결과에 남음). 복구 뒤 green | 테스트: guide-copy-check.test.ts ← V2·V3 — 케이스 8개 / 경계값 0·단위 변환 0·판정 순서 1(고정 문구를 지운 뒤 남은 체계 판정)·null 빈값 2(표 없는 문서 던짐·영어 표현 목록이 비었을 때 영어 글 위반 0)·화면 동작 0. 나머지 5개는 표 파싱·금지어·AI 투·예외 낱말·결정론 판정<br>테스트: guide-copy.test.ts ← V3 — 케이스 가변(글 수 + 3개; 현재 3개: 대상 수·ui ko·ui en) / 인수 TC-026·052 가 이름으로 집계하는 계약 테스트라 결함 종류 해당 없음<br>테스트 이름: 제목 11개 대조, 걸린 것 없음(`guide copy *` 이름은 인수 테스트 계약)<br>케이스 판단: 시나리오 11개 = 케이스 11개<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 일부 충족 · widget test/acceptance/seo-geo-aeo/guide-components.test.tsx 에서 TC-024·TC-029 통과. TC-017 은 red: `articleJsonLd` 가 `organizationRef` 안의 `absoluteUrl` 에서 `NEXT_PUBLIC_SITE_URL 이 없습니다` 를 던져 첫 단언(원문이 비어 있지 않다)에서 실패한다. 이 테스트와 CIC-0002 job 은 그 환경값을 두지 않는다. 컴포넌트 쪽 원인이 아니며 batch 범위(`server/seo`·인수 테스트) 밖이라 고치지 않고 notes 로 올림. `gate_verify.sh` 5단계 모두 ok. GATE_VERIFY_RESULT=green | skip: 스텁이던 컴포넌트 넷의 몸체를 채우고 props 를 인수 테스트 모양으로 바꿈(`GuideArticleView({article, copy})`, `GuideCompareBlock({copy, rows})`, `GuideIndexList({lang, articles, copy})`). caller 는 같은 batch 6 의 라우트와 인수 테스트뿐, 스텁 시절 caller 0. graphify-out 없음 | 새 로직 없는 렌더 컴포넌트라 안 돌림. 인수 테스트가 판별자 | 테스트: 새 테스트 없음. 판정은 batch 1·2 에 있고 이 batch 는 렌더만 한다. 인수 TC-017·024·029 가 게이트<br>테스트 이름: 새로 쓴 이름 없음<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V2 일부 충족 · integration guide-pages.test.ts TC-025 통과, canonical-alternates.test.ts TC-007 통과, guide-redirects.test.ts TC-044 통과. TC-043 은 사이트맵 항목 0(글 0편)이라 red, TC-040 은 en 판 글 없음 red, TC-020·023·027·013·005·050·016·051 도 글 0편 사유로 red(TASK-5·7 몫). V3 충족 · static: 시험 글(`v3-banned-probe`, shortAnswer 에 `체계`)을 articles.ko.ts 에 잠시 더해 `corepack pnpm exec vitest run apps/web/server/guides/__tests__/guide-copy.test.ts` 를 돌리자 `guide copy ko/v3-banned-probe` 실패(메시지 `shortAnswer: 금지어: 체계`)와 종료 코드 1, 나머지 세 개(target count·ui ko·ui en) 통과. 되돌린 뒤 `git status --porcelain` 에서 articles.ko.ts 가 빠짐. V4 충족 · static: 변경 파일에 result·match·invite·`i18n/*.json` 없음, `components/guides` 에 details·summary 없음. V5 충족 · static: `gate_verify.sh` 5단계 모두 ok(GATE_VERIFY_RESULT=green), 골든 TC-010(golden-private)·TC-015(golden-body-text) 통과 | skip: export 시그니처 변경 없음. 라우트 파일의 기본 export·`generateStaticParams`·`generateMetadata` 는 스텁과 같은 모양이고 홈은 import 와 조건 렌더만 더함. graphify-out 없음 | 판정 로직 없는 라우트 조립이라 안 돌림. 인수 테스트(TC-025·007)가 판별자 | 테스트: 새 테스트 없음. 판정은 batch 1·2 에 있다<br>테스트 이름: 새로 쓴 이름 없음<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |

| 5 후속 | V1 충족 · widget guide-components.test.tsx TC-017·024·029 모두 통과. batch 5 의 TC-017 red 를 메인이 고쳤다: `articleJsonLd` 가 받은 대표 주소의 origin 을 `organizationRef(origin)` 에 넘긴다(`server/seo/json-ld.ts`). 다른 호출은 인자 없이 예전처럼 환경값을 읽는다. 회귀: json-ld-pages TC-011·012·014 통과, `server/seo` 단위 68개 통과(013·016·051 은 글 0편·사이트맵 0 사유로 이전과 같은 red). `gate_verify.sh` 5단계 모두 ok. GATE_VERIFY_RESULT=green | skip 아님: `organizationRef` 시그니처에 선택 인자가 붙음. caller 는 단일 파일 Grep 으로 `json-ld.ts` 자신·`json-ld.test.ts`·`guides/[slug]/page.tsx` 셋, 모두 호환 | 고치기 전 상태가 곧 red 였다(TC-017 첫 단언 실패, 환경값 없음 오류) | 테스트: 새 테스트 없음. 인수 TC-017 이 판별자 |

### 6.1 오케스트레이터 후속 (2026-10-28, head `0b33a72`)

- 미결 사안 1행(영어 AI 투 규칙)을 (가)로 닫았다. 에픽 브랜치 `ad04159` 가 `docs/conventions.md` 7번 섹션에 영어 금지 구절 10개(`unlock your potential`·`embark on a journey`·`delve into`·`in today's fast-paced world`·`it's important to note`·`navigate the complexities`·`harness the power`·`rich tapestry`·`elevate your`·`the stars align`)를 더하고 인수 테스트 `EN_AITONE_PHRASES` 를 채웠다. 이 브랜치가 그것을 병합하고 `EN_AI_TONE_PHRASES` 를 같은 목록으로 채웠다.
- 단위 테스트 `guide-copy-check.test.ts` 의 "영어 목록이 빈 배열이면 위반 0" 가정을 고쳤다. 지금은 `Delve into` 가 `AI 투 표현: delve into` 로 지목되고 낱말 하나인 `unlock` 은 지목되지 않는지 본다.
- V2 충족 · integration: `corepack pnpm exec vitest run integration_test/acceptance/seo-geo-aeo/copy-check.test.ts` 에서 TC-seo-geo-aeo-026 통과. 같은 파일의 TC-052 는 글 20편이 없어 실패하고 TASK-5 몫이다(이 task 배정 TC 가 아니다).
- 게이트: install 0 · `corepack pnpm test --exclude '**/acceptance/**'` 0(116파일 1380건 통과) · typecheck 0 · lint 0(경고 2는 기존).

## N. Notes

- UI task 이다(UX-seo-geo-aeo-01·02·03). 시안 대조(화면 배치)는 코드로 닫히지 않는 부분이 있다: 가는 선·테두리·굵기·52/56px 높이는 클래스로만 지킨다.
- TC-seo-geo-aeo-031·040·043 은 TASK-7, 013·020·023·027·028·030·052 는 TASK-5 몫이다(task N절). 이 task 의 batch 6 은 043 의 렌더·규칙 단언이 픽스처로 통과하는지만 본다.
- 인수 테스트 TC-026 의 (나)(다) 단언(자식 vitest 두 번)은 `guide-copy.test.ts` 가 실제 글 위에 시험 글 둘을 얹었을 때 `guide copy ko/copy-fixture-violation` 하나만 실패해야 통과한다. 이 테스트는 기본 설정에서 getGuideArticles 가 0편이어도 `guide copy target count` 가 통과한다.
- 구현 문서는 task 명세 대비 분량 상한 안에서 썼고 영향 파일 표는 줄이지 않았다.
