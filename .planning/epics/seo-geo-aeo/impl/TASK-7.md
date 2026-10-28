<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: active
epic-key: seo-geo-aeo
task-id: TASK-7
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/tasks/TASK-7.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-7 사이트맵·robots.txt·llms.txt 를 등록표에서 만들고 세 라우트가 한국어 rewrite 를 거치지 않게 하며 전체 공개 페이지에 대한 통합 흐름을 확인한다

## 판정 요약

- 만드는 것: TASK-0a 스텁이던 `sitemap-entries`·`robots-rules`·`llms-txt` 몸체와 세 라우트(`app/sitemap.ts`·`app/robots.ts`·`app/llms.txt/route.ts`)의 표지 분기를 채웁니다. 표지가 켜지면 등록표가 낸 켜진 언어판 공개 주소만 운영 주소로 사이트맵과 llms.txt 에 싣습니다. robots 는 한 묶음(`*`)에 비공개 경로를 막습니다. 표지가 꺼지면 `LEGACY_*`·404 로 지금 동작 그대로입니다. 실측에서 이 세 라우트가 이동·rewrite 에 걸리는 곳(한국어 rewrite 와 호스트 이동 규칙)이 확인돼 둘 다 고칩니다. 표지 `release.ts` 몸체도 이 task 가 채웁니다.
- 지금 판정할 것(task 원문·청사진과 다르게 가는 결정 포함):
  1. 표지 몸체를 이 task 에 넣습니다. task 「3. 의존성」은 표지를 TASK-2 산출로 적었습니다. 그러나 TASK-2 는 `release.ts` 를 스텁으로 남겼습니다(스텁 머리말이 "TASK-7 이 채운다"이고 TASK-2 impl 리스크 1 이 같은 말을 합니다). 실물도 `isIndexingReleased()` 가 늘 `false` 입니다. 그대로 두면 세 라우트가 늘 `LEGACY_*` 입니다. 읽는 값은 `SEO_GEO_AEO_INDEXING` 의 `on`(앞뒤 공백·대소문자 무시)만 켬이고 그 밖과 없음은 끔입니다. Workers 런타임 `process.env` 에는 이 값이 없으므로 `next.config.ts` 의 `env` 에 빌드 때 박습니다(`ENABLED_LOCALES` 와 같은 방식이며 task 「2. 범위」에 없던 `next.config.ts` 수정입니다).
  2. 호스트 이동 규칙의 `/:path+` 를 바꿉니다. TC-seo-geo-aeo-002 는 규칙의 `source` 만 보고(`has` 는 안 봅니다) 세 경로에 맞으면 실패시킵니다. 지금 `www.crossfate.app`·`crossfate.green5940.workers.dev` 용 `/:path+` 두 규칙이 맞습니다. 세 경로를 뺀 `/:first(...)/:rest*` 꼴로 바꾸면 그 두 호스트에서 `/robots.txt` 등은 본 주소로 이동하지 않고 그 호스트에서 바로 응답합니다. task 「건드리면 회귀 나는 것」의 "기존 www·workers.dev 이동 규칙"을 의도적으로 한 칸 바꾸는 결정입니다. 다른 경로의 이동과 규칙 개수 4 는 그대로입니다.
  3. TC-seo-geo-aeo-057 을 맞추려고 홈 `<h1>` 에서 부제 `<span>` 을 꺼내 형제 `<p>` 로 옮깁니다. 시험은 `/en` 의 첫 `<h1>` 글이 `home.title`("Crossfate")과 같기를 요구합니다. 지금은 부제까지 `h1` 안에 있어 "CrossfateA free reading…" 으로 읽힙니다. 한국어 홈도 같은 컴포넌트라 DOM 이 바뀝니다(보이는 모양은 같게 유지). 홈 본문 골든은 없습니다(`__golden__` 은 유형·체계·비교만 있음).
  4. TC-seo-geo-aeo-033 은 시험 파일 쪽 결함이라 구현만으로는 통과하지 못합니다. `integration_test/acceptance/seo-geo-aeo/private-release.test.ts` 만 홈이 부르는 `connection()` 대체가 없어 홈 렌더에서 던집니다(다른 인수 시험 8개 파일에는 같은 한 줄이 있습니다). TASK-0b 소유 파일에 그 한 줄을 더합니다(batch 8).
  5. `page-seo.ts` 의 `publicPageTitle` 은 해설 글 목록과 글 종류를 지금 던집니다. TC-seo-geo-aeo-018 이 llms.txt 의 모든 링크 글을 `publicPageTitle` 과 비교하므로 두 종류를 받게 늘립니다. 목록은 `GUIDE_UI_COPY[lang].indexTitle` 이고 글은 글의 `title` 입니다(각 페이지 `generateMetadata` 의 `title` 과 같은 값).
  6. 사이트맵 항목에 `alternates`(xhtml:link)를 넣지 않습니다. 대체 주소는 각 페이지 head 가 낸다는 TC-seo-geo-aeo-050 의 읽는 길과 TC-001 의 loc 집합 단언에 맞춘 선택입니다. ADR-0009 원문은 이 세션이 읽지 못했습니다(기본값: 넣지 않음).
- 남은 위험:
  - 래퍼(`gate_verify.sh`)는 인수 테스트를 뺍니다(`--exclude '**/acceptance/**'`). V1·V2 의 TC 는 래퍼가 돌리지 않습니다. 워커가 batch 마다 해당 인수 시험 파일을 `corepack pnpm exec vitest run <파일>` 로 돌려 결과를 「6. 자가검증 기록」에 적습니다. 최종 판정은 CI 의 CIC-0002 입니다. 게이트는 래퍼 하나이고 인수 시험 실행은 보조 확인입니다.
  - 호스트 이동 규칙 변경이 OpenNext 라우팅에서 도는지는 단위 시험으로 닫히지 않습니다. 같은 `:first/:rest*` 꼴은 rewrite 에서 smoke 로 검증된 이력이 있으나 절대 주소 목적지 redirect 는 처음입니다. 「N. Notes」 6번의 `Host: www.crossfate.app` curl 이 이를 봅니다.
  - TC-seo-geo-aeo-045·053 의 "동작 칸" 원문(Product 테스트 계획)을 이 세션이 읽지 못했습니다. V4 가 적은 주소 순서를 썼고 기대 상태는 TC-001·040·056 에서 추론했습니다. S5 서명자가 원문과 대조합니다.
  - `verify_gate_mapping.py seo-geo-aeo TASK-7` 가 `GATE_MAPPING=skipped`(사유: 「검증 기준」에서 V{n} 항목을 못 읽음) 를 냈습니다. 판정을 안 한 것이라 통과로 세지 않습니다. 손으로 확인했습니다. task 의 V1~V4 가 모두 4번 표에 있고 게이트 칸은 unit·integration·static·device 뿐입니다.
  - 운영 AI 크롤러 앞단 설정(TC-019)과 ADR-0009 N절 상류 확인(미리보기 봇·그룹 경로)은 범위 밖입니다. task Notes 대로 답을 기다립니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-seo-geo-aeo-045·053 동작 칸과 아래 curl 목록의 순서·기대 상태 일치 | S5 서명자·PO(Product 테스트 계획 원문) | 원문 동작 칸을 열어 「N. Notes」 절차 표와 한 줄씩 대조하고 다르면 표를 원문 순서로 고친다 |
| ADR-0009 2절 llms.txt 꼴의 세부(머리말 인용문 문장·절 안 목록 줄 꼴) | PO(Product ADR-0009 원문) | 시험이 정한 꼴(`# crossfate` → `> ` 영어 홈 설명 → `## 한국어`·`## English` → `- [글](주소)`)이 원문과 같은지 확인한다 |

## 1. 가정·전제

- A1: 시험(`integration_test/acceptance/seo-geo-aeo/` 의 TC-001·002·003·004·008·009·018·033·049·050·051·055·056·057 등)이 정본입니다. 시험이 정한 꼴과 구현이 어긋나면 구현을 시험에 맞춥니다. 시험 파일은 batch 8 의 한 줄 외에는 고치지 않습니다.
- A2: `epic/seo-geo-aeo` 기준 `integration_test/acceptance/seo-geo-aeo/` 에서 32건이 red 입니다(이 세션이 실행해 확인). 이 task 의 TC 중 사이트맵이 빈 목록이라 실패하는 것은 001·003·008·009·018·031·040·043·049·050·051·055·056 입니다. 구현 밖 원인으로 실패하는 것은 002(규칙 두 곳)·033(시험 파일 결함)·057(홈 h1)입니다. 005·016 은 지금 green 이라 회귀로만 봅니다. 나머지 red(021·022·034~039·041·042·063 은 TASK-8, 059~062 는 TASK-6)는 이 task 몫이 아닙니다.
- A3: 한국어 접두어 없는 주소의 rewrite 는 그대로 둡니다. 세 라우트는 파일 시스템 라우트라 `afterFiles` 보다 먼저 걸립니다. 그래도 TC-002 가 규칙 `source` 만 보고 판정하므로 keep 목록에 `robots\.txt`·`sitemap\.xml`·`llms\.txt` 를 더합니다(task 의 "바꿀 것이 없으면 PR 본문에 근거만" 갈래가 아니라 "더한다" 갈래). PR 본문에는 파일 라우트가 먼저 걸리는지 로컬 응답으로 한 줄 적습니다.
- A4: `release.ts` 와 `guide-redirects.ts` 는 `next.config.ts` 가 불러오는 모듈입니다. 상대 import 만 쓰고 `server-only`·`@/` 별칭을 쓰지 않습니다. `release.ts` 는 `process.env.SEO_GEO_AEO_INDEXING` 을 글자 그대로 호출할 때마다 읽습니다(모듈 최상위 캐시 금지. 시험이 값을 바꿔 가며 부릅니다).
- A5: 표지가 꺼진 동안은 `getSiteOrigin()` 을 부르지 않습니다. 운영 주소 환경값이 없는 CIC-0001 빌드가 던지지 않게 하려는 것입니다. 세 라우트는 표지를 먼저 보고 꺼짐이면 즉시 `LEGACY_*`·404 를 냅니다.
- A6: 구현 전에 워커가 `apps/web/node_modules/next/dist/docs/` 에서 메타데이터 파일 규약(sitemap·robots 반환 꼴)과 라우트 핸들러의 `dynamic = "force-static"` 안내를 읽습니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/seo/release.ts` | 수정 | 스텁 몸체를 채움. `isIndexingReleased()` 가 `SEO_GEO_AEO_INDEXING` 이 `on` 일 때만 참. 빌드 박기 값 `indexingBuildEnv()` 추가 | read |
| `apps/web/next.config.ts` | 수정 | `env` 에 표지 값을 박고(batch 1) 호스트 이동 규칙 `/:path+` 를 세 경로 제외 꼴로 바꿈(batch 2) | read |
| `apps/web/i18n/config.ts` | 수정 | `defaultLocaleRewrites()` 의 keep 목록에 `robots\.txt`·`sitemap\.xml`·`llms\.txt` 를 더함 | read |
| `apps/web/server/seo/sitemap-entries.ts` | 수정 | `buildSitemap()` 몸체. 등록표 → 언어판 경로마다 운영 주소 항목. 해설 글만 `lastModified` | read |
| `apps/web/app/sitemap.ts` | 수정 | 표지가 꺼지면 `LEGACY_SITEMAP` 켜지면 `buildSitemap()` | read |
| `apps/web/server/seo/robots-rules.ts` | 수정 | `privateDisallowPaths(env)`·`buildRobots()` 몸체 | read |
| `apps/web/app/robots.ts` | 수정 | 표지가 꺼지면 `LEGACY_ROBOTS` 켜지면 `buildRobots()` | read |
| `apps/web/server/seo/page-seo.ts` | 수정 | `publicPageTitle` 이 `guide_index`·`guide` 종류를 받음(llms.txt 링크 글) | read |
| `apps/web/server/seo/llms-txt.ts` | 수정 | `buildLlmsTxt()` 몸체. 켜진 ko·en 절만. 약관 제외 | read |
| `apps/web/app/llms.txt/route.ts` | 수정 | 표지가 켜지면 200 과 `LLMS_TXT_CONTENT_TYPE` 꺼지면 404 | read |
| `apps/web/app/[locale]/page.tsx` | 수정 | 홈 `h1` 에서 부제 `span` 을 형제 `p` 로 꺼냄(TC-057) | read |
| `integration_test/acceptance/seo-geo-aeo/private-release.test.ts` | 수정 | TC-033 이 홈 렌더에서 던지지 않도록 `next/server` 의 `connection` 대체 한 줄(형제 8개 파일과 같은 줄) | read |
| `apps/web/server/seo/__tests__/release.test.ts` | 신규 | 표지 판정과 빌드 박기 값 | read |
| `apps/web/lib/__tests__/seoRoutes.test.ts` | 신규 | 세 경로가 rewrite·호스트 이동 규칙에 안 걸리고 다른 경로는 그대로 걸림 | read |
| `apps/web/server/seo/__tests__/sitemap-entries.test.ts` | 신규 | 항목·`lastModified`·표지 꺼짐·켜진 언어 | read |
| `apps/web/server/seo/__tests__/robots-rules.test.ts` | 신규 | 비공개 Disallow 집합·묶음·Sitemap 줄 | read |
| `apps/web/server/seo/__tests__/page-seo.test.ts` | 수정 | 목록·글 제목 케이스 추가 | read |
| `apps/web/server/seo/__tests__/llms-txt.test.ts` | 신규 | 절·링크 순서·약관 제외·ENV_KO 에 영어 절 없음 | read |

읽기만 하고 고치지 않는 의존: `server/seo/public-pages.ts`(`listPublicPages`·`PRIVATE_PATH_SEGMENTS`)·`server/seo/site-origin.ts`(`absoluteUrl`)·`server/seo/legacy.ts`(`LEGACY_*`)·`server/seo/locales.ts`·`i18n/public-path.ts`(`publicPath`)·`server/guides/guide-source.ts`·`guide-routing.ts`·`guide-ui-copy.ts`·`server/guides/guide-redirects.ts`(`release.ts` 의 호출자)·`lib/hostPolicy.ts`(qmd 로 찾음)·`worker.ts`(TC-053 헤더의 근원이며 이 task 는 손대지 않음).

**손대지 말 것**: 비공개 페이지 noindex 메타(`robots: { index: false, follow: false }`). `lib/hostPolicy.ts`·`worker.ts` 의 `X-Robots-Tag`. 한국어 rewrite 의 첫 규칙(`source: "/"`). 호스트 이동 규칙의 홈(`/`) 규칙과 규칙 개수 4. `legacy.ts` 값. `public-pages.ts`·`alternates.ts`(TASK-2 산출). 인수 시험 파일은 batch 8 한 줄 외 전부. `.github/workflows/`(인프라 소유). 봇 이름별 robots 묶음·와일드카드·그룹 경로(`/group/…`·`/join`) 막기.

graphify skip 사유: 이 worktree 에 `graphify-out/graph.json` 이 없습니다(`graphify explain` 이 "graph file not found"). 공용 심볼 호출처는 Grep 으로 대신 셌습니다. `publicPageTitle` 은 `page-seo.ts` 정의와 `page-json-ld.ts` 사용에 시험 2개를 더해 호출 파일 4개(5 이하)입니다. 시그니처는 그대로이고 분기만 더합니다. `isIndexingReleased` 는 이미 홈·글·목록 페이지와 `public-pages`·`alternates`·`guide-redirects` 가 씁니다. 몸체가 거짓 고정에서 환경값 판정으로 바뀌는 것이 이 task 의 의도된 효과이고 시그니처 변경은 없습니다. 대조군 질의는 graph 가 없어 못 돌렸습니다.

## 3. Commit 로드맵

한 batch 는 한 책임입니다. 순서는 의존 순입니다(1 표지 → 2 이동 규칙 → 3~6 세 라우트 → 7~8 시험이 요구하는 나머지). 모든 batch 의 게이트는 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/seo-geo-aeo` 하나입니다. 인수 시험 파일 실행은 보조 확인입니다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 표지 몸체와 빌드 박기 | `apps/web/server/seo/release.ts` `apps/web/next.config.ts` `apps/web/server/seo/__tests__/release.test.ts` | 판정 순서와 null 빈값(`on`·` ON `·`off`·빈 값·없음)을 새로 씁니다. 새 단위 시험 `release.test.ts` 가 받습니다. 래퍼. 커밋 메시지 초안: `feat: 색인 표지를 환경값으로 판정하고 빌드에 박는다` |
| 2 | 세 라우트가 한국어 rewrite·호스트 이동에 안 걸리게 한다 | `apps/web/i18n/config.ts` `apps/web/next.config.ts` `apps/web/lib/__tests__/seoRoutes.test.ts` | 판정 순서(세 경로 제외 나머지 경로는 그대로)를 새로 씁니다. 새 단위 시험 `seoRoutes.test.ts` 가 받습니다. 기존 `i18n.test.ts`·`enabledLocales.test.ts`·`guide-redirects.test.ts` 의 "규칙 넷" 단언은 그대로 통과해야 합니다. 래퍼. 인수 `robots-llms.test.ts` TC-002 의 규칙 부분. 커밋 메시지 초안: `fix: 사이트맵·robots·llms.txt 가 언어 rewrite 와 호스트 이동에 걸리지 않게 한다` |
| 3 | 사이트맵 | `apps/web/server/seo/sitemap-entries.ts` `apps/web/app/sitemap.ts` `apps/web/server/seo/__tests__/sitemap-entries.test.ts` | 판정 순서(표지 꺼짐이 먼저)와 null 빈값(`lastModified` 는 해설 글에만 있고 다른 항목에는 키 자체가 없음)을 새로 씁니다. 새 단위 시험 `sitemap-entries.test.ts` 가 받습니다. 래퍼. 인수 `sitemap.test.ts`(001·003·049)·`canonical-alternates.test.ts`(050)·`json-ld-quality.test.ts`(051)·`guide-links.test.ts`(031)·`guide-redirects.test.ts`(040·043)·`locale-paths.test.ts`(055·056). 커밋 메시지 초안: `feat: 사이트맵을 공개 페이지 등록표에서 만든다` |
| 4 | robots.txt | `apps/web/server/seo/robots-rules.ts` `apps/web/app/robots.ts` `apps/web/server/seo/__tests__/robots-rules.test.ts` | 판정 순서(켜진 언어 × 비공개 세 마디 조합과 표지 꺼짐 분기)를 새로 씁니다. 새 단위 시험 `robots-rules.test.ts` 가 받습니다. 래퍼. 인수 `robots-llms.test.ts` TC-004 와 `private-release.test.ts` TC-009 의 robots 부분. 커밋 메시지 초안: `feat: robots.txt 가 비공개 페이지를 막고 사이트맵 주소를 알린다` |
| 5 | 해설 글 목록·글의 페이지 제목 | `apps/web/server/seo/page-seo.ts` `apps/web/server/seo/__tests__/page-seo.test.ts` | 판정 순서(종류별 분기에 두 종류 추가)를 새로 씁니다. `page-seo.test.ts` 가 받습니다. 래퍼. 커밋 메시지 초안: `feat: 공개 페이지 제목 함수가 해설 글 목록과 글도 받는다` |
| 6 | llms.txt | `apps/web/server/seo/llms-txt.ts` `apps/web/app/llms.txt/route.ts` `apps/web/server/seo/__tests__/llms-txt.test.ts` | 판정 순서(표지 꺼짐 404·켜진 언어만 절·약관 제외)와 null 빈값(켜진 언어 글 0편이면 목록 줄 없음)을 새로 씁니다. 새 단위 시험 `llms-txt.test.ts` 가 받습니다. 래퍼. 인수 `robots-llms.test.ts` TC-018·TC-002 의 상태 부분과 `origin-verification.test.ts` TC-008 과 `private-release.test.ts` TC-009 의 llms 부분. 커밋 메시지 초안: `feat: llms.txt 를 켜진 언어판 공개 페이지 목록으로 만든다` |
| 7 | 홈 제목에서 부제를 꺼낸다 | `apps/web/app/[locale]/page.tsx` | 마크업 이동이라 새 단위 시험은 두지 않고 인수 `english-public.test.ts` TC-057 이 받습니다. 한국어·영어 홈 모양은 같게 유지합니다(부제 `p` 에 `font-display` 를 직접 줌). 래퍼. 커밋 메시지 초안: `fix: 홈 h1 이 제목만 담도록 부제를 형제 문단으로 옮긴다` |
| 8 | TC-033 시험 파일의 connection 대체 | `integration_test/acceptance/seo-geo-aeo/private-release.test.ts` | 형제 파일 8곳과 같은 `vi.mock("@/node_modules/next/server.js", ...)` 한 줄. 인수 `private-release.test.ts` TC-033·009 가 받습니다. 이 batch 끝에서 `integration_test/acceptance/seo-geo-aeo/` 와 `test/acceptance/seo-geo-aeo/` 를 돌려 이 task 몫 TC 가 모두 green 인지 봅니다. 래퍼. 커밋 메시지 초안: `test: 배포 A 설정 시험이 홈 렌더에서 던지지 않게 connection 을 대체한다` |

Batch 9(커밋 없음): 「N. Notes」 절차로 로컬 운영 빌드 확인을 한 번 돌려 응답 머리 줄과 V2 출력 줄 셋을 PR 본문에 옮깁니다.

구현 메모(워커용):

- `buildSitemap()` 은 `listPublicPages()` 의 페이지마다 `paths` 의 (언어 → 경로)를 `{ url: absoluteUrl(경로) }` 로 냅니다. `kind === "guide"` 는 `getGuideArticles()` 에서 (언어·slug)로 찾은 `dateModified` 를 `lastModified` 로 더합니다. 다른 종류에는 `lastModified` 키를 두지 않습니다.
- `privateDisallowPaths(env)` 는 `enabledLocales(env)` 의 언어마다 `PRIVATE_PATH_SEGMENTS` 를 `publicPath(l, "/" + 마디 + "/")` 로 만든 목록입니다(ko 는 `/result/` en 은 `/en/result/`). `buildRobots()` 는 `{ rules: [{ userAgent: "*", allow: "/", disallow: [...] }], sitemap: absoluteUrl("/sitemap.xml") }` 입니다.
- `buildLlmsTxt()` 는 `# crossfate` 빈 줄 `> ` + `homeDescription("en")` 빈 줄 로 시작합니다. `LLMS_TXT_SECTIONS` 에서 켜진 언어의 절만 `## 한국어`·`## English` 제목과 `- [publicPageTitle(page, lang)](absoluteUrl(경로))` 줄로 냅니다. 등록표 순서를 지키고 `kind === "legal"` 은 뺍니다. 끝은 줄바꿈 하나입니다.
- `indexingBuildEnv()` 는 `{ SEO_GEO_AEO_INDEXING: isIndexingReleased() ? "on" : "off" }` 를 냅니다. `next.config.ts` 는 `env: { ...enabledLocalesBuildEnv(), ...indexingBuildEnv() }` 로 받습니다. 키 이름은 `SEO_INDEXING_ENV` 상수를 씁니다.
- 호스트 이동 규칙 새 source 는 `/:first((?!(?:robots\\.txt|sitemap\\.xml|llms\\.txt)$)[^/]+)/:rest*` 이고 목적지는 `https://crossfate.app/:first/:rest*` 입니다. 홈 규칙(`/`)은 그대로 둡니다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `release.test.ts`: 값 `on`·` ON ` 은 참. `off`·빈 값·없음·`1` 은 거짓. 호출할 때마다 읽음 | TC-seo-geo-aeo-001·002·003·004·005·008·009·016·018·031·033·040·043·055·056·057 이 CIC-0002 명령에서 통과한다. |
| V1 | 2 | unit | `seoRoutes.test.ts`: 세 경로가 rewrite 규칙 첫 칸과 호스트 이동 규칙 `source` 에 안 맞고 `/system/saju`·`/birth` 는 계속 맞음. 규칙 개수 4 | TC-seo-geo-aeo-001·002·003·004·005·008·009·016·018·031·033·040·043·055·056·057 이 CIC-0002 명령에서 통과한다. |
| V1 | 2 | integration | `robots-llms.test.ts` TC-002 의 이동·rewrite 단언(ENV_OPS·ENV_JA) | TC-seo-geo-aeo-001·002·003·004·005·008·009·016·018·031·033·040·043·055·056·057 이 CIC-0002 명령에서 통과한다. |
| V1 | 3 | unit | `sitemap-entries.test.ts`: 켜진 언어별 항목 수. 해설 글만 `lastModified`(=`dateModified`). 표지 꺼짐이면 해설 글 없음 | TC-seo-geo-aeo-001·002·003·004·005·008·009·016·018·031·033·040·043·055·056·057 이 CIC-0002 명령에서 통과한다. |
| V1 | 3 | integration | `sitemap.test.ts` TC-001·003. `guide-links.test.ts` TC-031. `guide-redirects.test.ts` TC-040·043. `locale-paths.test.ts` TC-055·056 | TC-seo-geo-aeo-001·002·003·004·005·008·009·016·018·031·033·040·043·055·056·057 이 CIC-0002 명령에서 통과한다. |
| V1 | 4 | unit | `robots-rules.test.ts`: ENV_OPS 는 여섯 경로. ENV_JA 는 아홉 경로. 규칙 값에 `*`·`$`·`/ko/` 없음 | TC-seo-geo-aeo-001·002·003·004·005·008·009·016·018·031·033·040·043·055·056·057 이 CIC-0002 명령에서 통과한다. |
| V1 | 4 | integration | `robots-llms.test.ts` TC-004(열 개 user-agent 허용·Sitemap 한 줄). `private-release.test.ts` TC-009 | TC-seo-geo-aeo-001·002·003·004·005·008·009·016·018·031·033·040·043·055·056·057 이 CIC-0002 명령에서 통과한다. |
| V1 | 5 | unit | `page-seo.test.ts`: `guide_index` 는 `GUIDE_UI_COPY[lang].indexTitle`. `guide` 는 글 `title` | TC-seo-geo-aeo-001·002·003·004·005·008·009·016·018·031·033·040·043·055·056·057 이 CIC-0002 명령에서 통과한다. |
| V1 | 6 | unit | `llms-txt.test.ts`: 머리 두 줄. 절 순서. 링크 순서(홈 → 체계 → 비교 → 유형 → 목록 → 글). 약관·비공개 없음. ENV_KO 에 `## English` 없음 | TC-seo-geo-aeo-001·002·003·004·005·008·009·016·018·031·033·040·043·055·056·057 이 CIC-0002 명령에서 통과한다. |
| V1 | 6 | integration | `robots-llms.test.ts` TC-018. `origin-verification.test.ts` TC-008 | TC-seo-geo-aeo-001·002·003·004·005·008·009·016·018·031·033·040·043·055·056·057 이 CIC-0002 명령에서 통과한다. |
| V1 | 7 | integration | `english-public.test.ts` TC-057: `/en` 첫 `h1` 이 `home.title` 이자 `publicPageHeading` | TC-seo-geo-aeo-001·002·003·004·005·008·009·016·018·031·033·040·043·055·056·057 이 CIC-0002 명령에서 통과한다. |
| V1 | 8 | integration | `private-release.test.ts` TC-033. 이미 green 인 TC-005·016 의 회귀(`canonical-alternates.test.ts`·`json-ld-pages.test.ts`) | TC-seo-geo-aeo-001·002·003·004·005·008·009·016·018·031·033·040·043·055·056·057 이 CIC-0002 명령에서 통과한다. |
| V2 | 3 | integration | `sitemap.test.ts` TC-049. `canonical-alternates.test.ts` TC-050. `json-ld-quality.test.ts` TC-051 이 통과하고 출력 줄을 PR 본문에 옮김 | TC-seo-geo-aeo-049·050·051 이 통과하고 출력 줄 `사이트맵 주소 <n>: 200 아님 0, noindex 0, 대표 주소 다름 0`, `대체 주소 어긋남 0, 사이트맵 밖 0, 검사 <n>`(`ENV_OPS`·`ENV_JA` 두 줄), `JSON-LD 블록 <n>: 파싱 실패 0, context 다름 0, 필수 속성 빠짐 0` 을 PR 본문에 옮긴다. |
| V3 | 1 | static | 래퍼 안의 CIC-0001 다섯 명령이 종료 코드 0(표지 끔·`NEXT_PUBLIC_SITE_URL` 없는 환경의 빌드 포함. 표지 박기 `env` 가 값 없음에도 빌드를 안 깨는지) | `NEXT_PUBLIC_SITE_URL=https://crossfate.app SEO_GEO_AEO_INDEXING=on ENABLED_LOCALES=ko,en corepack pnpm build` 와 `ENABLED_LOCALES=ko,en,ja` 판이 종료 코드 0 이다(ADR-0011 7절의 켠 빌드 확인). 값 없는 CIC-0001 다섯 명령도 종료 코드 0 이다. |
| V3 | 8 | static | 「N. Notes」 1·2번의 두 켠 빌드(`ko,en`·`ko,en,ja`)가 종료 코드 0. 그리고 래퍼 green | `NEXT_PUBLIC_SITE_URL=https://crossfate.app SEO_GEO_AEO_INDEXING=on ENABLED_LOCALES=ko,en corepack pnpm build` 와 `ENABLED_LOCALES=ko,en,ja` 판이 종료 코드 0 이다(ADR-0011 7절의 켠 빌드 확인). 값 없는 CIC-0001 다섯 명령도 종료 코드 0 이다. |
| V4 | 8 | device | 「N. Notes」 로컬 절차: 두 빌드·실행 명령과 curl 목록이 이 문서에 있고 이 PR 세션이 목록을 한 번 돌린 응답 머리 줄을 PR 본문에 붙임. 기계 게이트가 아니라 PR 본문 몫(`measurements/` 기록 없음) | TC-seo-geo-aeo-045·053 서명 준비. `impl/TASK-7.md` 에 두 빌드·실행 명령과 `curl` 대상 목록이 테스트 계획 TC 동작 칸과 같은 순서로 있고 이 PR 의 세션이 로컬에서 그 목록을 한 번 돌린 응답 머리 줄(`/sitemap.xml`·`/robots.txt`·`/llms.txt`·`/`·`/en`·`/guides/no-such-guide`·`/ja` 각 상태)을 PR 본문에 붙인다. |

V4 를 `device` 로 두는 근거: 서명(045·053)은 사람이 S5 에서 하는 일입니다. 이 task 의 몫은 절차 문서와 응답 머리 줄 첨부까지입니다. 첨부는 PR 본문에 있어 기계 게이트가 아닙니다.

## 5. 리스크·트레이드오프

- 리스크 1(표지 켜짐이 Workers 에서 안 읽힘): `process.env.SEO_GEO_AEO_INDEXING` 은 Workers 런타임에 없습니다. 대응: `next.config.ts` 의 `env` 에 `indexingBuildEnv()` 를 펼쳐 빌드 때 치환합니다(`release.ts` 가 글자 그대로 `process.env.SEO_GEO_AEO_INDEXING` 을 적음). 로컬 확인은 `cf:preview` 길로도 봅니다(Notes 3번 길 2). 켜지 않은 빌드는 `"off"` 가 박혀 지금 동작과 같습니다.
- 리스크 2(호스트 이동 규칙을 OpenNext 가 못 읽음): 단일 매개변수에 `(?!…)` 를 쓰면 두 칸 이상 경로에서 500 이 난 이력이 `i18n/config.ts` 주석에 있습니다. 대응: rewrite 와 같은 `:first(...)/:rest*` 분리 꼴을 쓰고 preview 에서 `Host: www.crossfate.app` 로 `/system/saju`(308 본 주소)와 `/robots.txt`(200)를 확인합니다. 안 되면 batch 2 를 되돌리고 TC-002 의 이동 규칙 쪽을 시험 정정 요청으로 PO 에게 올립니다.
- 리스크 3(홈 h1 마크업 이동): 한국어 홈 시각이 미세하게 달라질 수 있습니다. 대응: 부제 `p` 에 `font-display` 와 기존 `mt-3 block text-lg font-medium leading-snug text-[var(--color-muted)] sm:text-xl` 를 그대로 옮깁니다. 배포 전 `cf:preview` 에서 홈을 이전 모습과 눈으로 비교합니다. 홈을 보는 기존 시험이 `h1` 글 전체를 단언하면 CIC-0001 에서 드러납니다.
- 리스크 4(시험 파일 수정): batch 8 이 TASK-0b 소유 시험 파일을 고칩니다. 한 줄이고 형제 8곳과 같지만 소유권 규칙과 부딪힙니다. 대응: 판정 요약 4번에 올렸습니다. 승인자가 거절하면 TC-033 은 시험 정정 요청으로 PO 에게 보내고 이 task 는 033 을 제외한 채 닫습니다.
- 리스크 5(`publicPageTitle` 확장): 지금 두 종류에서 던지던 것이 값을 냅니다. 호출처는 `page-json-ld.ts` 와 시험뿐이라 영향이 작습니다. 대응: 래퍼의 기존 시험(`page-json-ld.test.ts`)이 통과해야 합니다.
- 리스크 6(래퍼가 인수 시험을 못 봄): 판정 요약 남은 위험과 같습니다. 대응: batch 마다 인수 시험 파일 실행 결과를 6절에 적고 batch 8 에서 전체를 돌립니다.
- 트레이드오프: 사이트맵에 `alternates` 를 넣으면 검색엔진이 언어판 짝을 한 번 더 받습니다. 대신 항목 구조가 복잡해집니다. TC-001 의 `loc` 집합에는 영향이 없습니다. 지금은 페이지 head 의 `hreflang` 한 곳에 맡깁니다(판정 요약 6번).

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
| 1 | V1(batch 1 몫) 충족 · unit apps/web/server/seo/__tests__/release.test.ts, 래퍼 green. V3(batch 1) 충족 · static 래퍼 안의 build 가 표지·사이트 주소 없는 환경에서 종료 코드 0. 재조정: 계획의 `indexingBuildEnv()` 는 두지 않고 next.config.ts 가 `isIndexingReleased()` 로 `SEO_GEO_AEO_INDEXING` 을 "on"/"off" 로 박는다(guide-redirects.test.ts 가 release 모듈을 `isIndexingReleased` 만 담아 대체하는데 next.config 를 불러와, 새 export 를 쓰면 그 시험이 깨진다) | skip: worktree 에 graph.json 없음. `isIndexingReleased` 는 시그니처 그대로 몸체만 바뀜(호출처는 계획 2절의 Grep 집계 그대로). export 는 `SEO_INDEXING_ENV` 유지 | 안 돌림: 판별자는 `.trim().toLowerCase() === "on"` 인데 단위 시험의 ` ON `·`off`·`1`·빈 값·없음 케이스가 직접 가른다. 되돌림 실험은 생략 | 테스트: apps/web/server/seo/__tests__/release.test.ts ← V1 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 7·화면 동작 0 (it.each 켜짐 2·꺼짐 4·호출마다 읽기 1)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 7개(표 케이스는 it.each 로 한 시나리오씩), 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1(batch 2 몫) 충족 · unit apps/web/lib/__tests__/seoRoutes.test.ts, 래퍼 green. integration robots-llms.test.ts TC-002: 규칙 부분(problems 배열)은 통과, 마지막 단언인 llms.txt GET 200 은 batch 6 몫이라 아직 404 로 실패(TC-004·018 도 batch 4·6 몫) — 규칙 부분만 satisfied, 전체 TC-002 는 not-yet | skip: worktree 에 graph.json 없음. `defaultLocaleRewrites` 는 시그니처 그대로 keep 목록에 세 이름만 더함 | 안 돌림: 판별자는 rewrite keep 목록과 이동 규칙 source 의 `(?!…)` 인데 seoRoutes.test.ts 의 세 주소 맞음 단언이 직접 가른다. 되돌림 실험은 생략 | 테스트: apps/web/lib/__tests__/seoRoutes.test.ts ← V1 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 5·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건<br>리뷰 반영: 새 이동 규칙의 목적지를 Next 의 prepareDestination 으로 직접 만들어 `/birth`·`/system/saju`·`/en/result/abc`·`/en` 이 옛 규칙과 같은 `https://crossfate.app{경로}`(끝 슬래시·`:rest*` 글자 없음)가 되는지 보는 케이스를 더했다(판정 순서 6개째). 규칙은 고치지 않았고 래퍼 green |
| 3 | V1(batch 3 몫) 충족 · unit apps/web/server/seo/__tests__/sitemap-entries.test.ts, 래퍼 green. integration: sitemap.test.ts TC-001·003 통과, canonical-alternates TC-050·005 통과, json-ld-quality TC-051·016 통과, locale-paths TC-055 통과. TC-031·040·043·056 은 실패하는데 단언이 llms.txt 본문 길이/링크 수 > 0 이라 batch 6 몫(사이트맵 부분은 그 앞 단언까지 통과). V2 미충족 · TC-049 실패(notOk 2, 출력 `사이트맵 주소 111: 200 아님 2, noindex 0, 대표 주소 다름 0`): 홈 두 주소(`/`·`/en`)가 `connection` was called outside a request scope 로 렌더에서 던진다. sitemap.test.ts 에 `next/server` connection 대체가 없는 시험 파일 결함(TC-033 과 같은 원인)이며 사이트맵 구현으로는 풀리지 않는다. 시험 파일은 고치지 않았다. 대표 주소·noindex 는 0. 보정(조각 A): `buildSitemap` 이 등록표 밖 켜진 언어(일본어)의 홈 주소만 더하도록 고쳐 TC-056 통과, TC-050 ENV_JA(어긋남 0·사이트맵 밖 0·검사 112)·TC-049·051·055·001 회귀 없음, 등록표(public-pages.ts)는 건드리지 않음. 래퍼 green | skip: worktree 에 graph.json 없음. `buildSitemap` 은 시그니처 그대로 몸체만 채움, 호출처는 app/sitemap.ts 하나 | 안 돌림: 판별자는 `page.kind === "guide"` 일 때만 lastModified 를 다는 분기인데 단위 시험의 "다른 항목에 키 자체가 없음" 단언이 직접 가른다. 되돌림 실험은 생략 | 테스트: apps/web/server/seo/__tests__/sitemap-entries.test.ts ← V1 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 3·화면 동작 0<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1(batch 4 몫) 충족 · unit apps/web/server/seo/__tests__/robots-rules.test.ts, 래퍼 green. integration robots-llms.test.ts TC-004 통과(열 개 user-agent 허용·Disallow 여섯 경로·Sitemap 한 줄). TC-009 의 robots 부분은 llms.txt 길이 단언(batch 6 몫)에서 막혀 TC-009 전체는 not-yet | skip: worktree 에 graph.json 없음. `privateDisallowPaths`·`buildRobots` 는 시그니처 그대로 몸체만 채움, 호출처는 app/robots.ts 하나 | 안 돌림: 판별자는 켜진 언어 × 비공개 마디 조합과 표지 꺼짐 분기인데 단위 시험의 여섯·아홉 경로 단언과 꺼짐 케이스가 직접 가른다. 되돌림 실험은 생략 | 테스트: apps/web/server/seo/__tests__/robots-rules.test.ts ← V1 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 3·null 빈값 2·화면 동작 0<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1(batch 5 몫) 충족 · unit apps/web/server/seo/__tests__/page-seo.test.ts, 래퍼 green(첫 회차는 `GUIDE_UI_COPY[locale]` 인덱싱 타입 오류로 red 였고 `isGuideLang` 가드로 고쳐 green). 기존 page-json-ld.test.ts 회귀 없음(래퍼 통과) | skip: worktree 에 graph.json 없음. `publicPageTitle` 은 시그니처 그대로 분기만 더함(호출 파일 4개, 5 이하, 계획 2절 Grep 집계) | 안 돌림: 판별자는 종류별 분기(guide_index·guide)인데 단위 시험이 두 종류의 값과 없는 글의 던짐을 직접 가른다. 되돌림 실험은 생략 | 테스트: apps/web/server/seo/__tests__/page-seo.test.ts ← V1 — 케이스 3개 추가 / 경계값 0·단위 변환 0·판정 순서 3·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1(batch 6 몫) 충족 · unit apps/web/server/seo/__tests__/llms-txt.test.ts, 래퍼 green. integration: robots-llms.test.ts TC-018·TC-002(전체, llms.txt 200 포함)·TC-004 통과, origin-verification.test.ts TC-008 통과, private-release.test.ts TC-009 통과, guide-links.test.ts TC-031·guide-redirects.test.ts TC-040 도 이제 통과(batch 3 에서 막혔던 llms.txt 단언). 아직 실패 3건: TC-033(connection 대체 없는 시험 파일 결함, batch 8 몫), TC-043(`llms.includes("/guides/fixture-en-only")` 가 정상 링크 `/en/guides/fixture-en-only` 의 부분 문자열에 걸려, en 판 글을 llms.txt 에 싣는 한 어떤 구현도 통과할 수 없는 시험 파일 쪽 단언), TC-056(ENV_JA 사이트맵에 `/ja` 홈을 요구하는 마지막 단언. 등록표가 ko·en 교집합만 내고 TC-050·040 은 ja 판 주소가 없기를 요구해 계획의 사이트맵 설계와 충돌 — PO 판단 필요, 구현은 건드리지 않음) | skip: worktree 에 graph.json 없음. `buildLlmsTxt` 는 시그니처 그대로 몸체만 채움, 호출처는 app/llms.txt/route.ts 하나. route.ts 는 `GET` 몸체만 바뀜 | 안 돌림: 판별자는 켜진 언어 절 생략과 `kind === "legal"` 제외인데 단위 시험의 영어 꺼짐 케이스와 약관·비공개 단언이 직접 가른다. 되돌림 실험은 생략 | 테스트: apps/web/server/seo/__tests__/llms-txt.test.ts ← V1 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 4·null 빈값 2·화면 동작 0<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응. 계획의 "켜진 언어 글 0편이면 목록 줄 없음" 케이스는 글 출처 모킹이 필요하고 실제 글 20편이 있어 두지 않음<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1(batch 7 몫) 부분 충족 · integration english-public.test.ts TC-057: 첫 `h1` 글이 `home.title`·`publicPageHeading` 과 같아야 하는 단언은 통과(problems 0건). 같은 TC 의 마지막 단언 `렌더 수 45` 가 실제 54 로 실패(시험 상수와 등록표 쪽 렌더 대상 수가 어긋남, 이 batch 로는 풀리지 않음). 래퍼 green. 부제 `p` 에 `font-display` 와 기존 클래스를 그대로 옮겨 모양 유지(눈 확인은 못 함) | skip: worktree 에 graph.json 없음. 화면 파일 내부 마크업 변경이라 export 없음 | 안 돌림: 마크업 이동이라 TC-057 의 h1 단언이 직접 가른다 | 테스트: 없음 — 마크업 이동이라 계획대로 새 단위 시험을 두지 않고 인수 TC-057 이 받음<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1(batch 8 몫) 충족 · integration private-release.test.ts TC-009·TC-033 통과(메인이 `--reporter=verbose` 로 두 이름을 확인), sitemap.test.ts TC-001·049 통과(`connection` 대체 한 줄을 같이 더함). 전체 인수 시험: 통과 TC-001·002·005·008·009·010·011·014·015·016·017·020·023·028·030·031·033·040·044·049·050·051·055·056, 실패 TC-043(시험 결함)·057(렌더 수 45 단언)·059·060·061·062 와 기록 시험 021·022·034~039·041·042·063(TASK-6·8 몫). 래퍼 green | skip: worktree 에 graph.json 없음. 시험 파일 변경뿐 | 안 돌림: 시험 파일 한 줄 추가라 해당 없음 | 테스트: 시험 파일 `vi.mock` 한 줄 추가뿐이라 새 케이스 없음<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

착수 지점: ca5c921

### 로컬 운영 빌드 확인 절차 (TC-seo-geo-aeo-045·053, S5 서명자도 그대로 따른다)

모든 명령은 저장소 루트에서 합니다. 두 빌드는 같은 커밋에서 차례로 돌립니다. 두 번째 빌드가 `apps/web/.next` 를 덮어쓰므로 한 빌드를 확인하고 서버를 끈 뒤 다음 빌드로 갑니다. 로컬 서버 주소가 달라도 사이트맵·robots·llms.txt 안의 주소는 운영 주소 `https://crossfate.app` 이어야 합니다.

**1. 빌드 A (운영 언어 설정)**

```text
NEXT_PUBLIC_SITE_URL=https://crossfate.app SEO_GEO_AEO_INDEXING=on ENABLED_LOCALES=ko,en corepack pnpm build
```

**2. 빌드 B (일본어 시험 설정)** 빌드 A 확인을 끝내고 서버를 끈 뒤 돌립니다.

```text
NEXT_PUBLIC_SITE_URL=https://crossfate.app SEO_GEO_AEO_INDEXING=on ENABLED_LOCALES=ko,en,ja corepack pnpm build
```

**3. 실행 길 두 가지**

- 길 1(Next 서버): 빌드 직후 같은 환경값을 붙여 `NEXT_PUBLIC_SITE_URL=https://crossfate.app SEO_GEO_AEO_INDEXING=on ENABLED_LOCALES=ko,en corepack pnpm --filter @crossfate/web start` 를 돌립니다(빌드 B 확인 때는 `ENABLED_LOCALES=ko,en,ja`). 주소는 `http://localhost:3000` 입니다. 이 길은 `worker.ts` 를 거치지 않으므로 `X-Robots-Tag` 가 붙지 않습니다. TC-053 은 길 2 로만 봅니다.
- 길 2(운영과 같은 Worker. TC-053 필수): `cd apps/web && NEXT_PUBLIC_SITE_URL=https://crossfate.app SEO_GEO_AEO_INDEXING=on ENABLED_LOCALES=ko,en corepack pnpm cf:preview` 를 돌립니다(`d1:local` → OpenNext 빌드 → 미리보기). 주소는 `http://localhost:8787` 입니다. 빌드 B 확인 때는 `ENABLED_LOCALES=ko,en,ja` 로 다시 띄웁니다. `cf:preview` 는 `--local-upstream localhost:8787` 이 고정돼 있어 자기 주소 fetch 가 운영 도메인으로 나가지 않습니다.

**4. TC-seo-geo-aeo-045 curl 목록** (V4 가 적은 순서. `$BASE` 는 길 1 이면 `http://localhost:3000` 길 2 면 `http://localhost:8787`. 각 줄은 `curl -s -o /dev/null -D - "$BASE<경로>" | head -n 1` 로 응답 머리 줄만 봅니다)

| 순서 | 경로 | 빌드 A(ko,en) 기대 | 빌드 B(ko,en,ja) 기대 |
|---|---|---|---|
| 1 | `/sitemap.xml` | 200 | 200 |
| 2 | `/robots.txt` | 200 | 200 |
| 3 | `/llms.txt` | 200 과 `content-type: text/markdown; charset=utf-8` | 200 과 같음 |
| 4 | `/` | 200 | 200 |
| 5 | `/en` | 200 | 200 |
| 6 | `/guides/no-such-guide` | 404 | 404 |
| 7 | `/ja` | 404 | 200 (켜진 언어라 열립니다. 사이트맵·llms.txt 에는 없음) |

본문 확인(같은 순서에서 이어서 합니다. 길 1 이든 2 든 같습니다):

- `curl -s "$BASE/sitemap.xml" | grep -c '<loc>'` 이 0 이 아닙니다. `grep -c '<loc>https://crossfate.app/ko'` 는 0 입니다. `grep -c '/ja'` 는 0 입니다. `grep -c '/result/\|/match/\|/invite/'` 는 0 입니다.
- `curl -s "$BASE/robots.txt"` 에 `User-agent: *` 한 묶음과 `Allow: /` 가 있습니다. 켜진 언어 × `result`·`match`·`invite` 의 `Disallow` 가 빌드 A 는 여섯 줄 빌드 B 는 아홉 줄입니다. `Sitemap: https://crossfate.app/sitemap.xml` 한 줄이 있습니다.
- `curl -s "$BASE/llms.txt"` 는 첫 줄이 `# crossfate` 이고 `## 한국어` 와 `## English` 절이 있습니다(빌드 B 도 두 절뿐). 링크는 모두 `https://crossfate.app` 로 시작합니다. 약관 주소와 `/result/` 는 없습니다.
- 세 라우트가 파일 시스템 라우트로 먼저 걸리는지: 위 1~3 이 200 이면 한국어 rewrite 를 안 탄 것입니다. 이 근거를 PR 본문에 한 줄 적습니다.

**5. TC-seo-geo-aeo-053 curl 목록** (길 2 에서만. 운영 밖 호스트와 운영 호스트의 `X-Robots-Tag` 비교)

| 순서 | 명령 | 기대 |
|---|---|---|
| 1 | `curl -sI "http://localhost:8787/"` | 운영 밖 호스트(localhost)라 `x-robots-tag: noindex, nofollow` |
| 2 | `curl -sI "http://localhost:8787/sitemap.xml"` | 같은 헤더 |
| 3 | `curl -sI "http://localhost:8787/robots.txt"` | 같은 헤더 |
| 4 | `curl -sI "http://localhost:8787/llms.txt"` | 같은 헤더 |
| 5 | `curl -sI -H 'Host: crossfate.app' "http://localhost:8787/"` | 헤더 없음(운영 호스트). 로컬 Worker 가 `Host` 를 `request.url` 에 반영하지 않으면 이 줄은 확인할 수 없으므로 관측값을 PR 본문에 그대로 적습니다 |

**6. 이 task 가 더하는 확인** (045·053 목록 뒤에 따로 합니다)

- 호스트 이동 규칙 변경 확인(길 2): `curl -sI -H 'Host: www.crossfate.app' "http://localhost:8787/system/saju"` 가 `308` 이고 `location: https://crossfate.app/system/saju` 입니다. `curl -sI -H 'Host: www.crossfate.app' "http://localhost:8787/robots.txt"` 는 이동 없이 `200` 입니다. 로컬 Worker 가 `Host` 를 반영하지 않으면 확인 불가로 적고 개발 서버(`workers.dev`) 배포 뒤에 보도록 PO 에게 남깁니다.
- 표지를 켜지 않은 기본 빌드(환경값 없는 `corepack pnpm build`)에서 `/sitemap.xml` 은 `<loc>` 0 개 `/robots.txt` 는 `User-agent: *` 와 `Allow: /` 뿐 `/llms.txt` 는 404 임을 한 번 봅니다(지금 동작 그대로라는 증거).

PR 본문에 붙일 것: 위 4·5·6 의 각 응답 머리 줄(빌드 A·B), V2 출력 줄 셋(`ENV_OPS`·`ENV_JA` 두 줄 포함), 래퍼 결과 줄 `GATE_VERIFY_RESULT=…`.

### 그 밖

- 인수 시험 실행 형식: `corepack pnpm exec vitest run <파일> --exclude '.worktrees/**'`.
- task Notes: robots.txt 로 막힌 비공개 주소가 외부 링크로 주소만 색인될 위험과 링크 미리보기 봇 영향은 ADR-0009 3절에서 받아들였습니다. 그룹 경로를 막을지는 ADR-0009 N절 상류 확인 요청의 답을 기다립니다. TC-049 의 HTTP 상태·`X-Robots-Tag` 부분은 TC-045 가 같은 사이트맵 주소로 사람 확인을 덧붙입니다(위 4번 사이트맵 주소 중 표본 몇 개를 길 2 에서 `curl -sI` 로 봅니다).
