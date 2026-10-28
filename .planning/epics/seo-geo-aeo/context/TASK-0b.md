---
doc-type: task-context
created: 2026-10-28
last-reviewed: 2026-10-28
status: active
epic-key: seo-geo-aeo
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
related:
  - .planning/epics/seo-geo-aeo/tasks/TASK-0b.md
  - .planning/epics/seo-geo-aeo/tasks/TASK-0d.md
  - .planning/epics/seo-geo-aeo/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# seo-geo-aeo 테스트 계획 사본 — 공통 규칙과 TC 배정

정본은 S3 승인 테스트 계획 Product `epics/seo-geo-aeo/test-plan.md`(입력 sha256 `0221a91bc4c4e54308253910e8fcce120deeed3dabb67bf0c7d36fce843788ed`, brief.md 4절 blob `1c565ff857fbb92c1cee306e0f7a8cb19068676f`)다. 이 사본은 1절 공통 규칙·4절·5절 원문과 TC 머리(ID·제목·링크 줄)와 S4a 배정만 옮긴다. TC 본문(전제·동작·관측 결과)은 옮기지 않았다. TASK-0b·0d 워커는 정본 원문을 입력으로 받아야 하고 받지 못하면 task 를 blocked 로 둔다(INDEX N절 5).

## 1. 공통 규칙 원문(테스트 계획 1절)

- 코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-seo-geo-aeo-001 사이트맵에 공개 페이지의 모든 켜진 언어판이 운영 주소로 있다', ...)`. 테스트 태그에는 두지 않는다. oracle 이 device_manual 인 TC 는 테스트 이름 대신 사람이 남기는 서명(SGN)이 앵커다.
- 지금 동작이 그대로인지 보는 새 TC 는 링크 줄 끝에 `; baseline: green` 이 붙는다. 이 계획에서는 TC-seo-geo-aeo-010·015 둘뿐이다.
- 운영 주소: 테스트 파일마다 `process.env.NEXT_PUBLIC_SITE_URL` 을 `PROD_ORIGIN = 'https://crossfate.example'` 로 정하고 끝에서 되돌린다. 운영 밖 호스트는 `OTHER_ORIGIN = 'https://preview.crossfate-staging.example'` 이다. 요청 호스트를 흉내 내야 하는 TC 는 `next/headers` 의 `headers()` 를 모듈 대체해 `Host`·`X-Forwarded-Host` 를 그 호스트로 준다.
- 켜진 언어: 따로 적지 않은 TC 는 운영 언어 설정 `ENV_OPS = { ENABLED_LOCALES: 'ko,en' }` 으로 돈다. 일본어 시험 설정은 `ENV_JA = { ENABLED_LOCALES: 'ko,en,ja' }`, 이 에픽 전과 같은 설정은 `ENV_KO = {}` 다. 함수가 `env` 인자를 받으면 그 객체를 넘기고, 페이지·라우트처럼 `process.env` 를 읽는 것은 `vi.stubEnv('ENABLED_LOCALES', ...)` 로 정하고 `vi.unstubAllEnvs()` 로 되돌린다. CI job 환경에는 이 값이 없다.
- 언어 상수: `SUPPORTED_LOCALES` 가 9개이고 `ko`·`en`·`ja` 를 담으며 `DEFAULT_LOCALE` 이 `ko` 인지 먼저 본다. `OFF_LOCALES` 는 `SUPPORTED_LOCALES` 에서 `ko`·`en` 을 뺀 7개, `OFF_LOCALES_JA` 는 거기서 `ja` 까지 뺀 6개다.
- 공개 경로 도우미 `pp(l, rest)`: 테스트 안에 둔다. `l` 이 `ko` 면 `rest`(빈 문자열이면 `/`), 아니면 `'/' + l + rest` 다. 구현의 `publicPath` 를 쓰지 않는 독립 값이다.
- 글 출처: 실제 글로 충분한 TC 는 대체하지 않는다. 픽스처가 필요한 TC 는 `vi.mock('…/server/guides/guide-source')` 로 `getGuideArticles()` 가 아래 픽스처를 내게 한다. 픽스처 글은 `validateGuideArticles` 가 빈 배열을 내는지 먼저 확인한다.
  - `G_PAIR`: slug `fixture-pair`, ko·en 두 판. 본문은 `heading` → `paragraph` → `compare`(행 둘: `{ system: '사주', basedOn: '생년월일과 태어난 시각', looksAt: '타고난 기질' }`, `{ system: '별자리', basedOn: '태어난 날의 태양 위치', looksAt: '성향' }`, en 판은 같은 뜻의 영어) → `paragraph`. `datePublished` `2026-11-02`, `dateModified` `2026-11-09`.
  - `G_KO_ONLY`: slug `fixture-ko-only`, ko 판만. `G_EN_ONLY`: slug `fixture-en-only`, en 판만. 둘 다 `compare` 가 없다.
  - 픽스처마다 `title`·`summary`·`shortAnswer` 가 서로 다르고 `title` 이 `targetQuery` 를 담는다.
- 표지: 색인 장치가 열린 동작을 보는 TC 는 `vi.mock('…/server/seo/release')` 로 `isIndexingReleased` 가 참을 내게 한다. baseline TC(TC-seo-geo-aeo-010·015)는 모듈 대체 대신 `process.env.SEO_GEO_AEO_INDEXING = 'on'` 을 정하고 끝에서 되돌린다.
- 기대 주소 집합 `expectedPublicUrls(locales)`: 등록표와 `publicPath` 를 읽지 않고 만든다. `locales` 의 언어 `l` 마다 `pp(l, '')`·`pp(l, '/system')`·`pp(l, '/compare')`, 기존 유형 목록(길이가 32 인지 먼저 본다)의 slug 마다 `pp(l, '/type/' + slug)`, 언어별 약관 경로 목록 `LEGAL_PATHS[l]`, 그리고 `l` 이 `ko`·`en` 일 때만 `pp(l, '/guides')` 와 글 출처의 그 언어 글마다 `pp(l, '/guides/' + slug)` 를 담고 모두 앞에 `PROD_ORIGIN` 을 붙인다. 기본 인자는 `['ko', 'en']` 이다. 경로 모양은 ADR-0009·0010 6절의 가정이고 TASK-0a 가 고치면 이 도우미만 고친다.
- 페이지 부르기 도우미 `pageCall(url)`: 주소의 경로를 테스트 표로 페이지 모듈과 `params` 에 잇는다. 첫 조각이 `en`·`ja` 면 그 언어, 아니면 `ko` 다.
- 메타데이터 라우트 직렬화: 사이트맵 XML 과 robots.txt 글은 Next 의 `resolveSitemap`·`resolveRobots`(경로는 TASK-0a 가 확인)로 만든다.
- robots 판정: 테스트 도우미 `robotsAllows(text, userAgent, path)` 를 RFC 9309 대로 테스트 안에 둔다(이름이 맞는 묶음, 없으면 `*`. 가장 긴 접두가 이기고 같은 길이면 Allow). 판정할 user-agent 는 `ROBOTS_UAS = ['*', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'CCBot', 'Googlebot', 'Yeti']` 다.
- 페이지 렌더: 페이지 기본 export 를 `await Page({ params: Promise.resolve({ ... }), searchParams: Promise.resolve({ ... }) })` 로 부르고 `react-dom/server` 의 `renderToStaticMarkup` 으로 HTML 을 만든다. HTML 은 jsdom 의 `JSDOM` 으로 파싱한다. 페이지가 `notFound()` 를 던지면 404, 던지지 않으면 200 으로 본다. 꺼진 언어의 404 는 `[locale]` 레이아웃 기본 export 를 같은 방법으로 불러 본다. `<html lang>` 은 루트 레이아웃을 그 `locale` 로 렌더해 읽는다.
- JSON-LD 모으기: 렌더 HTML 의 `script[type="application/ld+json"]` 마다 `textContent` 를 원문 그대로 두고 `JSON.parse` 한 값과 함께 모은다.
- Key 표기: `<NN>.<element>` 는 머리 `ux.seo_geo_aeo.` 를 붙인 문자열이다. 테스트는 레지스트리 Key 를 상수로 두고 `SEO_GEO_AEO_UX_KEYS` 와 같은지 먼저 확인한다.
- 고정 문구: 테스트는 `context/TASK-0a.md` 2.3 의 고정 문구를 상수로 두고 `GUIDE_UI_COPY` 와 글자 그대로 같은지 먼저 확인한다.
- 비공개 페이지 픽스처: 결과 `r-seo`·궁합 `m-seo`·초대 `i-seo` 를 기존 시험 대역 저장소에 하나씩 둔다. 결과 `r-seo` 는 결제 확인된 구매가 없는 대상이고, 구매가 있는 대상 `r-paid` 를 하나 더 둔다.
- 결제 시험 대역: 구매 저장소와 결제 대행사 호출은 open-to-unlock 테스트 계획 1절과 같은 대역을 쓴다. 대역은 저장한 구매 기록 수와 결제 요청 값 생성 횟수를 센다.
- 운영 기록 픽스처 `RECORDS_OK`(날짜는 KST, 2026-10-12 가 월요일):
  - 검색어 조사 20행: ko·en 각 slug `q01`~`q10`, `targetQuery` 는 행마다 다른 질문, `source` 비지 않음, `researchedOn` `2026-10-26`. `firstCommitOf` 는 모든 글에 `2026-10-27` 을 낸다.
  - 배포: A `finishedAt` `2026-11-02T15:00:00+09:00`·`indexing: 'off'`·`locales: 'ko'`, B `2026-12-09T14:00:00+09:00`·`'on'`·`'ko,en'`.
  - 검색 도구: 서치 콘솔 `verifiedOn` `2026-11-03`, 서치어드바이저 `2026-11-04`, 둘 다 `확인됨`, `origin` `PROD_ORIGIN`, `sitemapUrl` `PROD_ORIGIN + '/sitemap.xml'`, `sitemapStatus` `성공`, `submittedOn` `2026-12-09`.
  - 기준 주(`baselineWeeks('2026-11-04')`): 2026-11-09·11-16·11-23·11-30 시작. 배포 뒤 주(`afterWeeks('2026-12-09')`): 2027-02-08·02-15·02-22·03-01 시작.
  - 주별 값: `METRIC_ROWS` 여섯 쌍마다 기준 `[3, 4, 4, 4]`(주 평균 `3.75`), 배포 뒤 `[10, 12, 12, 14]`(주 평균 `12`). 단 `ai_cited_queries` 는 기준 `[1, 2, 2, 3]`(`2`)·배포 뒤 `[4, 5, 5, 6]`(`5`)이고 그 주 AI 인용 행에서 "예" 인 검색어 수가 그 값과 같다. `measuredOn` 은 그 주 다음 날. 「주 평균」 표에 phase·쌍마다 한 행씩 둔다.
  - AI 인용: 여덟 주 각각 20 검색어 × `chatgpt`·`perplexity` = 40행, `askedOn` 은 그 주 수요일, "예" 행의 `citedRef` 는 `PROD_ORIGIN + '/guides/q01'` 같은 주소.
  - 이어짐: 배포 뒤 네 주 각 한 행. 셋째 주의 `resultFromBirthInput` 만 `볼 수 없음` 이고 `screens` 가 `Web Analytics › Referrers` 다.
  - 판정: 여섯 쌍 모두 `성공`, `judgedOn` `2027-03-09`.
  - 영어 유입: 배포 뒤 네 주 값 `[0, 1, 2, 1]`, `measuredOn` 은 그 주 다음 날. 영어 판정: `afterAverage` `1`, `성공`, `judgedOn` `2027-03-09`.
  - `checkSeoRecords(RECORDS_OK, { stage: 'judged', firstCommitOf })` 가 빈 배열인지 먼저 본다.

## 2. TC 머리와 배정

`authors` 는 TASK-0b, 아래 "맡는 task" 는 그 TC 를 `tested-by` 로 갖는 task 다.

| TC | oracle | verifies | 맡는 task |
|---|---|---|---|
| 001 사이트맵 켜진 언어판 운영 주소 | integration | AC-001 | TASK-7 |
| 002 세 라우트가 이동·rewrite 를 거치지 않음 | integration | AC-001·003·013 | TASK-7 |
| 003 사이트맵에 비공개·꺼진 언어·운영 밖 주소 없음 | integration | AC-002 | TASK-7 |
| 004 robots 열 개 user-agent 허용·사이트맵 한 줄 | integration | AC-003 | TASK-7 |
| 005 대표 주소는 쿼리와 상관없이 하나 | integration | AC-004 | TASK-7 |
| 006 유형 페이지 대체 주소 | integration | AC-005 | TASK-2 |
| 007 한쪽 언어판 글의 대체 주소 | integration | AC-005 | TASK-4 |
| 008 운영 밖 호스트에도 운영 주소 | integration | AC-006 | TASK-7 |
| 009 비공개 페이지 막기 | integration | AC-007 | TASK-7 |
| 010 한국어 개인 결과·궁합·초대 HTML 골든 | golden, baseline: green | AC-007·018 | TASK-6 |
| 011 홈 WebSite·Organization | integration | AC-008 | TASK-3 |
| 012 FAQ 구조화 데이터 | integration | AC-009 | TASK-3 |
| 013 해설 글 Article | integration | AC-010 | TASK-5 |
| 014 유형·체계 해설·비교 WebPage | integration | AC-011 | TASK-3 |
| 015 본문 텍스트 골든 | golden, baseline: green | AC-011 | TASK-3 |
| 016 JSON-LD 결정적 직렬화 | integration | AC-012 | TASK-7 |
| 017 하이드레이트 경고 없음 | widget | AC-012 | TASK-4 |
| 018 llms.txt | integration | AC-013 | TASK-7 |
| 019 운영 AI 크롤러·앞단 설정 기록 | device_manual | AC-014 | TASK-8 |
| 020 해설 글 각 10편 | integration | AC-015 | TASK-5 |
| 021 검색어 조사 기록과 글 대응 | integration | AC-016·017 | TASK-8 |
| 022 검사기 AC-016 | integration | AC-016 | TASK-8 |
| 023 첫 h1 과 짧은 답 | integration | AC-017 | TASK-5 |
| 024 해설 글 컴포넌트 Key·순서·문구 | widget | AC-017·018·022 | TASK-4 |
| 025 체계 비교 펼침 | integration | AC-018 | TASK-4 |
| 026 문구 테스트 지목 | integration | AC-019 | TASK-4 |
| 027 제목·설명 메타 | integration | AC-020 | TASK-5 |
| 028 목록과 홈 링크 | integration | AC-021 | TASK-5 |
| 029 목록·홈 링크 컴포넌트 | widget | AC-021 | TASK-4 |
| 030 생년월일 입력 링크 | integration | AC-022 | TASK-5 |
| 031 없는 글 404 | integration | AC-023 | TASK-7 |
| 032 소유 확인 메타 | integration | AC-024 | TASK-2 |
| 033 배포 A 설정 | integration | AC-024·025 | TASK-7 |
| 034 검사기 AC-025 | integration | AC-025 | TASK-8 |
| 035 측정 주·평균·판정 함수 | integration | AC-026·028·035·043 | TASK-8 |
| 036 검사기 AC-026 | integration | AC-026 | TASK-8 |
| 037 검사기 AC-027 | integration | AC-027 | TASK-8 |
| 038 검사기 AC-028 | integration | AC-028 | TASK-8 |
| 039 검사기 AC-033 | integration | AC-033 | TASK-8 |
| 040 일본어 경로 308 | integration | AC-034 | TASK-7 |
| 041 검사기 AC-035 | integration | AC-035 | TASK-8 |
| 042 검사기 AC-036 | integration | AC-036 | TASK-8 |
| 043 한쪽 언어판 308 | integration | AC-037 | TASK-7 |
| 044 언어판 판정 함수 전체 조합 | integration | AC-023·034·037·040 | TASK-4 |
| 045 로컬 운영 빌드 HTTP·콘솔 | device_manual | AC-001·003·004·012·013·022·023·034·037~041 | TASK-7 |
| 046 기준값 단계 기록 | device_manual | AC-016·025·026·027 | TASK-8 |
| 047 배포 B 뒤 기록 | device_manual | AC-025·033 | TASK-8 |
| 048 판정 단계 기록 | device_manual | AC-027·028·035·036·043 | TASK-8 |
| 049 사이트맵 주소 200·noindex·대표 주소 | integration | NFR-01, AC-029 | TASK-7 |
| 050 대체 주소 집합 | integration | NFR-02, AC-030 | TASK-7 |
| 051 JSON-LD 오류 0 | integration | NFR-03, AC-031 | TASK-7 |
| 052 문구 테스트 보고 20·0 | integration | NFR-04, AC-032 | TASK-5 |
| 053 운영 밖 호스트 noindex 헤더 | device_manual | AC-006 | TASK-7 |
| 054 켜진 언어·공개 경로 함수 | integration | AC-039·040 | TASK-1 |
| 055 `/ko` 접두어 없음 | integration | AC-039 | TASK-7 |
| 056 꺼진 언어 404·주소 목록 없음 | integration | AC-040 | TASK-7 |
| 057 영어 공개 페이지 | integration | AC-038 | TASK-7 |
| 058 운영 영어 확인 | device_manual | AC-038·041·042 | TASK-8 |
| 059 영어 무료 결과·궁합·초대 | integration | AC-041 | TASK-6 |
| 060 영어 구매 진입점·결제 페이지·결제 시작 | integration | AC-042 | TASK-6 |
| 061 유료 결제 판정 함수 | integration | AC-042 | TASK-6 |
| 062 영어 운영 확인 대상 목록 | integration | AC-038·042 | TASK-8 |
| 063 검사기 AC-043 | integration | AC-043 | TASK-8 |

표의 AC·NFR 번호는 `AC-seo-geo-aeo-NNN`·`NFR-seo-geo-aeo-NN` 을 줄여 적었다. 자동 TC 는 56개, device_manual 은 7개(019·045·046·047·048·053·058)다.

## 3. 실행 환경 원문(테스트 계획 4절 요지)

- 테스트 루트: widget·golden TC 는 `test/acceptance/seo-geo-aeo/`, integration TC 는 `integration_test/acceptance/seo-geo-aeo/` 에 둔다. 골든 파일은 `test/acceptance/seo-geo-aeo/__golden__/`, 픽스처 글·운영 기록 픽스처·픽스처 vitest 설정은 `integration_test/acceptance/seo-geo-aeo/fixtures/` 에 둔다(파일 이름이 `*.test.ts` 가 아니다).
- CIC-0002 가 두 경로를 돌리고 CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다.
- 골든 리포트: CIC-0002 의 JSON 리포트 artifact `ultra-acceptance-report` 로 S4b task 검증과 S5 가 골든 TC(TC-seo-geo-aeo-010·015)를 판정한다(TASK-0c 가 단계를 더한다).
- widget TC 파일 머리에 `// @vitest-environment jsdom`, integration·golden TC 파일 머리에 `// @vitest-environment node` 를 둔다.
- `server-only`: 테스트 파일에서 `vi.mock('server-only', () => ({}))` 로 빈 모듈로 바꾼다.
- 환경값은 테스트가 정하고 되돌린다. 모듈을 불러올 때 값을 굳히면 `vi.resetModules()` 뒤 다시 불러온다.
- 시간대: `TZ` 를 정하지 않는다. 시각은 오프셋을 붙인 ISO 문자열로 만든다.
- 자식 프로세스: TC-seo-geo-aeo-026·052 는 저장소 뿌리에서 `corepack pnpm --filter @crossfate/web exec vitest run ...` 을 부르고 JSON 보고를 임시 디렉터리에 쓴다. 제한 시간 120초.
- 새 의존성을 들이지 않는다. CI 는 시험 서버를 띄우지 않는다. 자동 시험은 운영 주소·검색 도구·AI 엔진·Cloudflare·결제 대행사에 닿지 않는다.

## 4. 회귀 보존 원문 요지(테스트 계획 5절)

- 개인 결과·궁합·초대 페이지의 기존 시험과 결과 페이지 체계 비교 접힘 시험이 기존 기대값 그대로 통과한다.
- 한국어 결제(open-to-unlock·fortune-calendar·result-expectation-gap 의 결제·열어보기·기간 상품 시험)가 기존 기대값 그대로 통과한다.
- 기간 상품 `not_korean` 거절 시험이 영어 요청 반환을 `not_korean` 으로 단언하면 이 에픽이 바꾸는 동작이라 TASK-6 이 기대값을 고친다.
- 비공개 페이지 noindex 메타와 `hostPolicy` 의 `X-Robots-Tag` 시험, 켜진 언어 판정 기존 시험, 기존 렌더·문구 시험, 메시지 사전 키 누락 시험, fortune-calendar 그룹 페이지 noindex TC 가 그대로다.

## N. Notes

- TC 본문 원문을 이 사본에 옮기지 않은 까닭: 테스트 계획이 594줄이라 사본이 정본과 어긋날 위험이 크다. 정본 blob 을 워커 입력에 싣는 것이 낫다(INDEX N절 5).
