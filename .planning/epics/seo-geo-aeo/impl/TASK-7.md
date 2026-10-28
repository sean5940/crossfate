<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: active
epic-key: seo-geo-aeo
task-id: TASK-7
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/tasks/TASK-7.md
  - .planning/epics/seo-geo-aeo/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-7 사이트맵·robots.txt·llms.txt 를 등록표에서 만들고 세 라우트가 한국어 rewrite 를 거치지 않게 하며 전체 공개 페이지에 대한 통합 흐름을 확인한다

## 판정 요약

- 만드는 것: TASK-0a 스텁이던 `sitemap-entries`·`robots-rules`·`llms-txt` 몸체와 세 라우트(`app/sitemap.ts`·`app/robots.ts`·`app/llms.txt/route.ts`)의 표지 분기를 채웁니다. 표지가 켜지면 등록표의 켜진 언어판 공개 주소만 운영 주소로 사이트맵과 llms.txt 에 싣습니다. robots 는 한 묶음(`*`)으로 비공개 경로를 막습니다. 표지가 꺼지면 `LEGACY_*`·404 로 지금 동작 그대로입니다. 표지 `release.ts` 몸체도 이 task 가 채웁니다.
- 이 판은 웨이브 2 재시도입니다. 웨이브 1 시도(PR #172, 브랜치 `feat/seo-geo-aeo-TASK-7`)는 인수 시험 두 파일을 고쳐 `scope_violation` 으로 막혔습니다. 그 PR 은 아직 열려 있어 같은 브랜치 이름을 쓰지 않고 `feat/seo-geo-aeo-TASK-7-r2` 로 다시 했습니다. 옛 시도의 소스 변경은 지금 base(TASK-0b-r2·TASK-9 머지 뒤) 위에 batch 별로 다시 옮겼고 시험 파일 수정 batch 는 뺐습니다.
- 지금 판정할 것(task 원문·청사진과 다르게 가는 결정 포함):
  1. 표지 몸체를 이 task 에 넣습니다. task 「3. 의존성」은 표지를 TASK-2 산출로 적었으나 TASK-2 가 스텁으로 남겼습니다. 읽는 값은 `SEO_GEO_AEO_INDEXING` 의 `on`(앞뒤 공백·대소문자 무시)만 켬입니다. Workers 런타임 `process.env` 에는 이 값이 없으므로 `next.config.ts` 의 `env` 에 빌드 때 박습니다(task 「2. 범위」에 없던 `next.config.ts` 수정).
  2. www·workers.dev 호스트 이동 규칙의 `/:path+` 를 세 경로를 뺀 `/:first(...)/:rest*` 꼴로 바꿉니다. TC-seo-geo-aeo-002 가 `redirects()` 규칙의 `source` 만 보고(`has` 는 안 봄) 세 경로에 맞으면 실패시키기 때문입니다. 그 두 호스트에서 `/robots.txt` 등은 본 주소로 이동하지 않고 그 자리에서 응답합니다. task 「건드리면 회귀 나는 것」의 "기존 www·workers.dev 이동 규칙"을 의도적으로 한 칸 바꾸는 결정입니다. 다른 경로의 목적지와 규칙 개수 넷은 그대로입니다(단위 시험 `seoRoutes.test.ts` 가 Next 의 `prepareDestination` 으로 목적지를 확인).
  3. 홈 `<h1>` 에서 부제 `<span>` 을 꺼내 형제 `<p>` 로 옮깁니다(TC-seo-geo-aeo-057). 한국어 홈도 같은 컴포넌트라 DOM 이 바뀝니다. 부제 `p` 에 `font-display` 와 기존 클래스를 그대로 주어 모양을 유지했습니다(눈 확인은 못 함).
  4. 사이트맵 항목에 언어별 대체 주소(`alternates.languages`)를 답니다. 웨이브 1 판은 넣지 않았으나 웨이브 2 TC-seo-geo-aeo-043 이 한쪽 언어판만 있는 글의 사이트맵 항목 `languages` 에 그 주소가 하나 있기를 봅니다. 값은 head 와 같은 `pageAlternates` 에서 받습니다.
  5. 등록표 밖에 켜진 언어(일본어 등)는 사이트맵에 홈 주소만 더합니다(TC-seo-geo-aeo-056 이 `ENV_JA` 사이트맵에 `/ja` 를 요구). llms.txt 는 ko·en 절만 냅니다.
- 남은 위험:
  - TC-seo-geo-aeo-033·049 는 이 브랜치에서 red 입니다. 원인은 시험 파일 쪽입니다. `integration_test/acceptance/seo-geo-aeo/private-release.test.ts`·`sitemap.test.ts` 두 파일만 홈이 부르는 `connection()` 대체 한 줄(`vi.mock("@/node_modules/next/server.js", …)`)이 없어 홈 렌더가 "`connection` was called outside a request scope" 로 던집니다. 같은 디렉토리의 다른 인수 시험 8개 파일에는 그 줄이 있습니다. 홈의 `await connection()` 은 단위 시험 `homeDynamic.test.ts` 가 고정해 소스에서 뺄 수 없습니다. task 가 시험 파일 수정을 금지하므로(웨이브 1 이 이 때문에 막힘) 고치지 않았습니다. TC-049 의 `200 아님 2` 는 그 홈 두 주소(`/`·`/en`)입니다.
  - V3 의 표지 켠 빌드 두 판과 V4 의 로컬 실행·curl 은 이 무인 세션에서 돌리지 못했습니다. 환경값을 앞에 붙인 명령과 서버 띄우기가 허용 목록 밖입니다. 래퍼 안 값 없는 빌드(CIC-0001)는 green 입니다. 아래 「N. Notes」 절차를 S5 서명자나 사람이 돌립니다.
  - 래퍼(`gate_verify.sh`)는 인수 시험을 뺍니다. V1·V2 의 TC 는 이 세션이 인수 시험 파일을 직접 돌려 확인했고 최종 판정은 CI 의 CIC-0002 입니다.
  - TC-seo-geo-aeo-045·053 의 "동작 칸" 원문(Product 테스트 계획)을 이 세션이 읽지 못했습니다. V4 가 적은 주소 순서를 썼고 기대 상태는 TC-001·040·056 에서 추론했습니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-seo-geo-aeo-033·049 시험 파일의 `connection` 대체 누락 | QA(인수 시험 소유) | `private-release.test.ts`·`sitemap.test.ts` 머리에 형제 파일과 같은 `vi.mock("@/node_modules/next/server.js", …)` 한 줄을 더한다. 웨이브 1 시도에서 이 한 줄로 두 TC 가 green 이 된 것을 확인했다 |
| V3 표지 켠 빌드 두 판·V4 로컬 curl | 사람·S5 서명자 | 「N. Notes」 1~5번을 돌리고 응답 머리 줄을 PR 에 붙인다 |
| TC-seo-geo-aeo-045·053 동작 칸과 아래 curl 목록의 순서·기대 상태 일치 | S5 서명자·PO | 원문 동작 칸과 「N. Notes」 표를 한 줄씩 대조한다 |

## 1. 가정·전제

- A1: 인수 시험(`integration_test/acceptance/seo-geo-aeo/`)이 정본입니다. 구현을 시험에 맞추고 시험 파일은 고치지 않습니다.
- A2: 세 라우트는 파일 시스템 라우트라 `afterFiles` rewrite 보다 먼저 걸립니다. 그래도 TC-002 가 규칙 `source` 만 보고 판정하므로 keep 목록에 `robots\.txt`·`sitemap\.xml`·`llms\.txt` 를 더합니다(task 의 "더한다" 갈래).
- A3: `release.ts` 는 `next.config.ts` 가 불러오는 모듈이라 상대 import 만 쓰고 `server-only` 를 붙이지 않습니다. `process.env.SEO_GEO_AEO_INDEXING` 을 글자 그대로 호출할 때마다 읽습니다.
- A4: 표지가 꺼진 동안은 `getSiteOrigin()` 을 부르지 않습니다. 운영 주소 환경값이 없는 CIC-0001 빌드가 던지지 않게 하려는 것입니다.
- A5: `isPrivatePath` 는 TC-seo-geo-aeo-009 의 `privateLike` 와 어긋나지 않아(TC-009 green) 고치지 않습니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/seo/release.ts` | 수정 | 표지 판정 몸체 | read |
| `apps/web/next.config.ts` | 수정 | `env` 에 표지 값을 박고 호스트 이동 규칙을 세 경로 제외 꼴로 바꿈 | read |
| `apps/web/i18n/config.ts` | 수정 | rewrite keep 목록에 세 이름 추가 | read |
| `apps/web/server/seo/sitemap-entries.ts` | 수정 | `buildSitemap()` 몸체. 대체 주소·해설 글 수정일·등록표 밖 켜진 언어 홈 | read |
| `apps/web/app/sitemap.ts` | 수정 | 표지 분기 | read |
| `apps/web/server/seo/robots-rules.ts` | 수정 | `privateDisallowPaths(env)`·`buildRobots()` 몸체 | read |
| `apps/web/app/robots.ts` | 수정 | 표지 분기 | read |
| `apps/web/server/seo/page-seo.ts` | 수정 | `publicPageTitle` 이 `guide_index`·`guide` 를 받음 | read |
| `apps/web/server/seo/llms-txt.ts` | 수정 | `buildLlmsTxt()` 몸체 | read |
| `apps/web/app/llms.txt/route.ts` | 수정 | 표지가 켜지면 200, 꺼지면 404 | read |
| `apps/web/app/[locale]/page.tsx` | 수정 | 홈 h1 에서 부제를 형제 문단으로 | read |
| `apps/web/server/seo/__tests__/release.test.ts` | 신규 | 표지 판정 | read |
| `apps/web/lib/__tests__/seoRoutes.test.ts` | 신규 | rewrite·호스트 이동 규칙 | read |
| `apps/web/server/seo/__tests__/sitemap-entries.test.ts` | 신규 | 사이트맵 항목 | read |
| `apps/web/server/seo/__tests__/robots-rules.test.ts` | 신규 | robots 규칙 | read |
| `apps/web/server/seo/__tests__/page-seo.test.ts` | 수정 | 목록·글 제목 | read |
| `apps/web/server/seo/__tests__/llms-txt.test.ts` | 신규 | llms.txt 본문·라우트 | read |

**손대지 말 것**: 인수 시험 파일 전부(`integration_test/`·`test/`). 비공개 페이지 noindex 메타. `lib/hostPolicy.ts`·`worker.ts` 의 `X-Robots-Tag`. 한국어 rewrite 의 첫 규칙(`source: "/"`). 홈 `await connection()`. `public-pages.ts`·`alternates.ts`. `.github/workflows/`.

graphify skip 사유: 이 worktree 에 `graphify-out/graph.json` 이 없습니다. 바뀐 공용 심볼은 시그니처가 그대로입니다. `publicPageTitle` 은 분기만 더했고 호출처는 `page-json-ld.ts`·`llms-txt.ts`·시험입니다. `isIndexingReleased` 는 몸체가 거짓 고정에서 환경값 판정으로 바뀌는 것이 의도된 효과입니다.

## 3. Commit 로드맵

모든 batch 의 게이트는 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/seo-geo-aeo` 하나입니다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 표지 몸체와 빌드 박기 | `release.ts` `next.config.ts` `release.test.ts` | 단위 `release.test.ts` |
| 2 | 세 라우트가 rewrite·호스트 이동에 안 걸림 | `i18n/config.ts` `next.config.ts` `seoRoutes.test.ts` | 단위 `seoRoutes.test.ts`. 인수 TC-002 |
| 3 | 사이트맵 | `sitemap-entries.ts` `app/sitemap.ts` `sitemap-entries.test.ts` | 단위. 인수 TC-001·003·050·055·056 |
| 4 | robots.txt | `robots-rules.ts` `app/robots.ts` `robots-rules.test.ts` | 단위. 인수 TC-004·009 |
| 5 | 해설 글 목록·글의 페이지 제목 | `page-seo.ts` `page-seo.test.ts` | 단위 |
| 6 | llms.txt | `llms-txt.ts` `app/llms.txt/route.ts` `llms-txt.test.ts` | 단위. 인수 TC-018·008·031·040 |
| 7 | 사이트맵 대체 주소 | `sitemap-entries.ts` `sitemap-entries.test.ts` | 단위. 인수 TC-043·050 |
| 8 | 홈 h1 | `app/[locale]/page.tsx` | 인수 TC-057. 단위 `homeDynamic.test.ts` 회귀 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~8 | integration | 인수 TC-001·002·003·004·005·008·009·016·018·031·040·043·055·056·057 green. TC-033 은 시험 파일 결함으로 red | TC-033 이 시험 파일 한 줄 보완 뒤 green 인지 |
| V2 | 3·7 | integration | TC-050·051 green 과 출력 줄. TC-049 는 홈 두 주소가 시험 파일 결함으로 200 아님 2 | TC-049 가 시험 파일 보완 뒤 `200 아님 0` 인지 |
| V3 | 1 | static | 래퍼 안 값 없는 CIC-0001 다섯 명령 green. 표지 켠 두 빌드는 미실행 | 「N. Notes」 1·2번 빌드가 종료 코드 0 인지 |
| V3 | 전체 | static | `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 에 `test/`·`integration_test/` 경로 0개 | |
| V4 | - | device | 「N. Notes」 절차 문서. 응답 머리 줄은 미실행 | 절차를 돌려 머리 줄을 PR 에 붙임 |

## 5. 리스크·트레이드오프

- 리스크 1(표지가 Workers 에서 안 읽힘): `next.config.ts` 의 `env` 로 빌드 때 치환합니다. 켜지 않은 빌드는 `"off"` 가 박혀 지금 동작과 같습니다.
- 리스크 2(호스트 이동 규칙을 OpenNext 가 못 읽음): 단일 매개변수에 `(?!…)` 를 쓰면 두 칸 이상 경로에서 500 이 난 이력이 있어 rewrite 와 같은 `:first/:rest*` 분리 꼴을 씁니다. 「N. Notes」 6번 curl 로 확인합니다.
- 리스크 3(홈 h1 마크업 이동): 한국어 홈 시각이 미세하게 달라질 수 있습니다. 배포 전 미리보기에서 눈으로 비교합니다.
- 트레이드오프: 사이트맵에 대체 주소를 넣어 항목이 커집니다(공개 주소 111개 기준). head 와 같은 함수에서 받아 두 곳이 어긋나지 않습니다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1(batch 1 몫) 충족 · unit apps/web/server/seo/__tests__/release.test.ts 7건 통과 | skip: graph.json 없음. 시그니처 그대로 | 안 돌림: 단위 시험의 켜짐·꺼짐 표가 판별자를 직접 가른다 | 테스트: apps/web/server/seo/__tests__/release.test.ts ← V1 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 7·화면 동작 0<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 7개(it.each), 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1(batch 2 몫) 충족 · unit apps/web/lib/__tests__/seoRoutes.test.ts 6건 통과. 기존 i18n·enabledLocales·guide-redirects 단위 시험 회귀 없음. 인수 TC-002 통과(batch 6 뒤) | skip: graph.json 없음. `defaultLocaleRewrites` 시그니처 그대로 | 안 돌림: 세 주소 맞음 단언이 직접 가른다 | 테스트: apps/web/lib/__tests__/seoRoutes.test.ts ← V1 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 6·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1(batch 3 몫) 충족 · unit apps/web/server/seo/__tests__/sitemap-entries.test.ts 통과. 인수 TC-001·003·050(ENV_OPS 어긋남 0·사이트맵 밖 0·검사 111, ENV_JA 어긋남 0·사이트맵 밖 0·검사 112)·055·056 통과 | skip: graph.json 없음. `buildSitemap` 시그니처 그대로 | 안 돌림: "다른 항목에 lastModified 키 없음" 단언이 직접 가른다 | 테스트: apps/web/server/seo/__tests__/sitemap-entries.test.ts ← V1 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 4·화면 동작 0<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1(batch 4 몫) 충족 · unit apps/web/server/seo/__tests__/robots-rules.test.ts 5건 통과. 인수 TC-004·009 통과 | skip: graph.json 없음 | 안 돌림: 여섯·아홉 경로 단언이 직접 가른다 | 테스트: apps/web/server/seo/__tests__/robots-rules.test.ts ← V1 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 3·null 빈값 2·화면 동작 0<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1(batch 5 몫) 충족 · unit apps/web/server/seo/__tests__/page-seo.test.ts 5건 통과. page-json-ld.test.ts 회귀 없음 | skip: graph.json 없음. 분기만 추가 | 안 돌림: 두 종류 값과 없는 글 던짐 단언이 직접 가른다 | 테스트: apps/web/server/seo/__tests__/page-seo.test.ts ← V1 — 케이스 3개 추가 / 경계값 0·단위 변환 0·판정 순서 3·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1(batch 6 몫) 충족 · unit apps/web/server/seo/__tests__/llms-txt.test.ts 6건 통과. 인수 TC-002·004·018(robots-llms 3건)·008·031·040 통과 | skip: graph.json 없음 | 안 돌림: 영어 꺼짐 케이스와 약관·비공개 단언이 직접 가른다 | 테스트: apps/web/server/seo/__tests__/llms-txt.test.ts ← V1 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 4·null 빈값 2·화면 동작 0<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1(batch 7 몫) 충족 · 인수 TC-043 통과(이전 red: languages 0개). TC-050·001·003·055 회귀 없음 | skip: graph.json 없음. `pageAlternates` 재사용 | 돌림: 대체 주소를 넣기 전 TC-043 이 `languages 안 … expected length 1 got 0` 으로 red 였다 | 테스트: apps/web/server/seo/__tests__/sitemap-entries.test.ts ← V1 — 케이스 1개 추가 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개. 짝 없는 글 케이스는 실제 글 20편이 모두 짝이 있어 단위로 두지 않고 인수 TC-043 대역 글에 맡김<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1(batch 8 몫) 충족 · 인수 TC-057 통과(이전 red: h1 이 publicPageHeading 과 다름 2건). 단위 homeDynamic.test.ts 회귀 없음. 래퍼 green(sha ef49c49) | skip: graph.json 없음. 화면 파일 마크업만 | 돌림: 옮기기 전 TC-057 이 `/en: h1 … CrossfateA free reading…` 으로 red 였다 | 테스트: 없음 — 마크업 이동이라 새 단위 시험을 두지 않고 인수 TC-057 이 받음<br>주석 문체: 직역·의인화·자리 0건 |

전체 인수 시험 실행(이 세션, `integration_test/acceptance/seo-geo-aeo`·`test/acceptance/seo-geo-aeo`): 이 task 몫 red 는 TC-033·049 둘이고 원인은 「판정 요약」 남은 위험 1번입니다. 그 밖의 red 는 TC-021·022·034~039·041·042·063(TASK-8 몫)·059·060·061(TASK-6 몫)입니다.

## N. Notes

착수 지점: 0a16f22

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

- 길 1(Next 서버): 빌드 직후 같은 환경값을 붙여 `NEXT_PUBLIC_SITE_URL=https://crossfate.app SEO_GEO_AEO_INDEXING=on ENABLED_LOCALES=ko,en corepack pnpm --filter @crossfate/web start` 를 돌립니다(빌드 B 때는 `ENABLED_LOCALES=ko,en,ja`). 주소는 `http://localhost:3000` 입니다. 이 길은 `worker.ts` 를 거치지 않아 `X-Robots-Tag` 가 붙지 않습니다. TC-053 은 길 2 로만 봅니다.
- 길 2(운영과 같은 Worker. TC-053 필수): `cd apps/web && NEXT_PUBLIC_SITE_URL=https://crossfate.app SEO_GEO_AEO_INDEXING=on ENABLED_LOCALES=ko,en corepack pnpm cf:preview` 를 돌립니다. 주소는 `http://localhost:8787` 입니다. 빌드 B 때는 `ENABLED_LOCALES=ko,en,ja` 로 다시 띄웁니다.

**4. TC-seo-geo-aeo-045 curl 목록** (`$BASE` 는 길 1 이면 `http://localhost:3000` 길 2 면 `http://localhost:8787`. 각 줄은 `curl -s -o /dev/null -D - "$BASE<경로>" | head -n 1`)

| 순서 | 경로 | 빌드 A(ko,en) 기대 | 빌드 B(ko,en,ja) 기대 |
|---|---|---|---|
| 1 | `/sitemap.xml` | 200 | 200 |
| 2 | `/robots.txt` | 200 | 200 |
| 3 | `/llms.txt` | 200 과 `content-type: text/markdown; charset=utf-8` | 200 과 같음 |
| 4 | `/` | 200 | 200 |
| 5 | `/en` | 200 | 200 |
| 6 | `/guides/no-such-guide` | 404 | 404 |
| 7 | `/ja` | 404 | 200 (사이트맵에는 홈 주소만, llms.txt 에는 없음) |

본문 확인:

- `curl -s "$BASE/sitemap.xml" | grep -c '<loc>'` 이 0 이 아닙니다. `grep -c '<loc>https://crossfate.app/ko'` 는 0 입니다. 빌드 A 에서 `grep -c '/ja'` 는 0 입니다. `grep -c '/result/\|/match/\|/invite/'` 는 0 입니다. 항목마다 `xhtml:link rel="alternate"` 가 있습니다.
- `curl -s "$BASE/robots.txt"` 에 `User-agent: *` 한 묶음과 `Allow: /` 가 있습니다. 켜진 언어 × `result`·`match`·`invite` 의 `Disallow` 가 빌드 A 는 여섯 줄 빌드 B 는 아홉 줄입니다. `Sitemap: https://crossfate.app/sitemap.xml` 한 줄이 있습니다.
- `curl -s "$BASE/llms.txt"` 는 첫 줄이 `# crossfate` 이고 `## 한국어` 와 `## English` 절이 있습니다(빌드 B 도 두 절뿐). 링크는 모두 `https://crossfate.app` 로 시작합니다. 약관 주소와 `/result/` 는 없습니다.
- 위 1~3 이 200 이면 세 라우트가 한국어 rewrite 를 안 탄 것입니다.

**5. TC-seo-geo-aeo-053 curl 목록** (길 2 에서만)

| 순서 | 명령 | 기대 |
|---|---|---|
| 1 | `curl -sI "http://localhost:8787/"` | 운영 밖 호스트라 `x-robots-tag: noindex, nofollow` |
| 2 | `curl -sI "http://localhost:8787/sitemap.xml"` | 같은 헤더 |
| 3 | `curl -sI "http://localhost:8787/robots.txt"` | 같은 헤더 |
| 4 | `curl -sI "http://localhost:8787/llms.txt"` | 같은 헤더 |
| 5 | `curl -sI -H 'Host: crossfate.app' "http://localhost:8787/"` | 헤더 없음(운영 호스트). 로컬 Worker 가 `Host` 를 반영하지 않으면 관측값을 그대로 적습니다 |

**6. 이 task 가 더하는 확인**

- 호스트 이동 규칙(길 2): `curl -sI -H 'Host: www.crossfate.app' "http://localhost:8787/system/saju"` 가 `308` 이고 `location: https://crossfate.app/system/saju` 입니다. `/robots.txt` 는 이동 없이 `200` 입니다.
- 표지를 켜지 않은 기본 빌드(환경값 없는 `corepack pnpm build`)에서 `/sitemap.xml` 은 `<loc>` 0 개, `/robots.txt` 는 `User-agent: *` 와 `Allow: /` 뿐, `/llms.txt` 는 404 입니다.

### 그 밖

- 인수 시험 실행 형식: `corepack pnpm exec vitest run <파일> --exclude '.worktrees/**'`.
- robots.txt 로 막힌 비공개 주소가 외부 링크로 주소만 색인될 위험과 링크 미리보기 봇 영향은 ADR-0009 3절에서 받아들였습니다. 그룹 경로를 막을지는 ADR-0009 N절 상류 확인 요청의 답을 기다립니다.

## 오케스트레이터 후속 (2026-10-29, TC-033·049 닫힘)

- 워커가 찾은 인수 시험 결함(`sitemap.test.ts`·`private-release.test.ts` 에만 `next/server` 의 `connection` 대체 줄이 없음)은 QA 몫으로 에픽 브랜치에서 고쳤다(PR #182 머지). 에픽 브랜치(이 task 전)에서 두 파일은 여전히 실패한다.
- 에픽 브랜치를 이 브랜치에 병합했다(병합 커밋 373d7cf). 이 head 에서 `corepack pnpm exec vitest run test/acceptance integration_test/acceptance --exclude '**/node_modules/**'` 결과 318건 중 304건 통과 14건 실패다. 실패 TC 는 021·022·034·035·036·037·038·039·041·042·062·063 이고 모두 TASK-8 배정 TC 다. 이 task 의 V1·V2 TC(001·002·003·004·005·008·009·016·018·031·033·040·043·049·050·051·055·056·057)는 모두 통과한다.
- 호스트 이동 규칙 판정(오케스트레이터): www·workers.dev 호스트에서 `/robots.txt`·`/sitemap.xml`·`/llms.txt` 를 본 주소로 옮기지 않고 그 자리에서 응답하게 바뀐 것은 TC-002(테스트 계획 107행 "언어판 이동과 한국어 rewrite 를 거치지 않는다")가 요구하는 동작이다. 다른 경로의 이동 목적지는 옛 규칙과 같다(워커가 Next 목적지 함수로 시험함). 의도한 변경으로 승인한다.
- 옛 PR #172 는 이 PR(#180)이 대신해 닫았다.
- 색인 표지를 켠 두 빌드와 curl 확인은 S5 전 배포 체크리스트 단계에서 오케스트레이터가 돌린다.

## 오케스트레이터 V2·V3·V4 실측 (2026-10-29, head 26fbb71)

앞 절의 "표지 켠 두 빌드·curl 은 S5 전으로 미룬다" 는 거두고 이 PR 안에서 돌렸다. 오케스트레이터가 이 worktree 에서 직접 실행했다.

- V3 표지 켠 빌드
  - `NEXT_PUBLIC_SITE_URL=https://crossfate.app SEO_GEO_AEO_INDEXING=on ENABLED_LOCALES=ko,en corepack pnpm build` 종료 코드 0
  - `NEXT_PUBLIC_SITE_URL=https://crossfate.app SEO_GEO_AEO_INDEXING=on ENABLED_LOCALES=ko,en,ja corepack pnpm build` 종료 코드 0
  - 값 없는 CIC-0001 다섯 명령은 워커 게이트(green)와 검증기 게이트가 돌렸다.
- V4 로컬 실행 응답 머리 줄(`ko,en` 빌드를 `next start -p 4391` 로 띄우고 `curl -w '%{http_code} %{content_type}'`)

| 경로 | 응답 |
|---|---|
| `/sitemap.xml` | 200 application/xml |
| `/robots.txt` | 200 text/plain |
| `/llms.txt` | 200 text/markdown; charset=utf-8 |
| `/` | 200 text/html; charset=utf-8 |
| `/en` | 200 text/html; charset=utf-8 |
| `/guides/no-such-guide` | 404 text/html; charset=utf-8 |
| `/ja` | 404 text/html; charset=utf-8 |

- V2 출력 줄(최신 head)
  - `사이트맵 주소 111: 200 아님 0, noindex 0, 대표 주소 다름 0`
  - `ENV_OPS 대체 주소 어긋남 0, 사이트맵 밖 0, 검사 111`
  - `ENV_JA 대체 주소 어긋남 0, 사이트맵 밖 0, 검사 112`
  - `JSON-LD 블록 110: 파싱 실패 0, context 다름 0, 필수 속성 빠짐 0`
  - 앞 절 103행의 "200 아님 2" 는 PR #182 전 기록이다.
- 검토 제안 F5(끝 슬래시 `/robots.txt/` 가 호스트 이동에 걸림)는 고치지 않는다. 세 주소는 끝 슬래시 꼴을 내지 않고 TC-002·045 가 그 꼴을 보지 않는다. 일관성 정리는 S5 뒤 후속으로 남긴다.
- Refs: PR 본문 58행 `Refs: TASK-seo-geo-aeo-7`.
