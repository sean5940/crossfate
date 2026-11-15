# TASK-2 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-2 가 따르는 승인본 원문을 옮긴 사본이다. 6절 시그니처·고정 문구·S4a 가 본 Source 값은 `context/TASK-0a.md` 2·4·5절에 있다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0032-type-pages-systems-hub.md | 13e6939b3aa8d175990f0e6d4f59817ee75fb156 |
| epics/type-intro-pages-32/test-plan.md | 149b143478b8a21cba54b2ba685ff7c82d27c520 |

## 1. ADR-0032 2.4·2.5 허브와 홈 링크

원본: ADR-0032 2.4 (git_blob `13e6939b3aa8d175990f0e6d4f59817ee75fb156`)

> - 경로는 한국어 공개 경로 `/type` 이다(UXDR-0025 N절 확인 요청 (4)의 답). 새 라우트 `app/[locale]/type/page.tsx` 는 `locale !== 'ko'` 면 `notFound()` 다. 영어 허브는 없다.
> - 등록표. ADR-0009 `PublicPageKind` 에 `'type_index'` 를 더하고 `listPublicPages()` 가 유형 32개 바로 앞에 항목 `{ key: 'type_index', kind: 'type_index', slug: null, paths: { ko → '/type' }, lastModified: null }` 을 낸다. 한국어가 꺼진 빌드에서는 담지 않는다. 그래서 사이트맵(`<운영 주소>/type` 하나, 대체 주소는 `ko` 와 `x-default`), 대표 주소(`getSiteOrigin() + '/type'`), 대체 주소가 ADR-0009 장치에서 그대로 나온다. robots.txt 는 `*` 묶음 하나의 `Allow: /` 라 Googlebot·Yeti 를 포함해 허용이다(AC-type-intro-pages-32-005). llms.txt 는 ADR-0009 2절의 종류 목록을 그대로 두어 허브를 담지 않는다(N절).
> - 다른 에픽 항목과의 자리. ADR-0035 는 한국어 `omikuji` 항목을 유형 항목 바로 뒤에 둔다. 허브는 유형 32개 바로 앞이라 두 항목이 같은 자리를 다투지 않는다. 두 에픽이 모두 main 에 들어가면 등록표 순서는 `type_index` → 유형 32개 → `omikuji` 다. 늦게 들어가는 쪽이 `PublicPageKind` 합 타입과 seo-geo-aeo 기대 목록의 충돌을 풀고 두 값을 다 남긴다. ADR-0034 의 착지 경로 묶음은 첫 마디 `type` 을 `type` 으로 묶어 허브 `/type` 도 유형 페이지와 같은 `type` 묶음이다. 이 에픽은 그 표를 고치지 않는다.
> - JSON-LD 는 ADR-0009 의 `WebPage` 블록 하나(`name` 은 `h1` 글, `description` 은 설명 메타)다. FAQ 는 없다(`faqItemsFor` 가 null).
> - 화면: `h1`(`02.page_title`) → 안내 `p` → `ul`(`02.type_list`) 안 `TYPE_KEYS` 순서로 32줄. 줄마다 `a`(`02.type_link`, `href` 는 `typePagePath(typeKey)` = `publicPath('ko', '/type/' + slug)`) 하나이고 그 안에 유형 이름(`02.type_name`, `typePageHeading`)·한 줄 소개(지금 유형 페이지의 한 줄 소개와 같은 값, `typeTagline(typeKey, 'ko')`)·장식 꺾쇠 SVG(`aria-hidden`)다. 주 버튼은 없다. 메타 `title` 은 허브 제목, `description` 은 허브 안내 문장이다.
> - 유형 페이지마다 `TypeIndexLink`(`01.hub_link`, 글 「32가지 유형 모두 보기」, `href` 는 `typeIndexPath()` = `publicPath('ko', '/type')`)가 하나다(AC-type-intro-pages-32-005).

원본: ADR-0032 2.5 (같은 git_blob)

> - 한국어 홈에서 ADR-0010 `GuideIndexLink`(`ux.seo_geo_aeo.03.guide_index_link`) 바로 다음 형제로 `TypeIndexLink`(`03.hub_link`)를 같은 클래스로 둔다. 영어 홈에는 두지 않는다. 홈의 다른 요소와 순서, epic-20261102·epic-20261104 의 Key 는 그대로다(UXDR-0025 N절 확인 요청 (2)). TASK-0a 가 홈에 `GuideIndexLink` 가 없거나 꼴이 다르다고 확인하면 화면 명세의 대체 규칙(결과 수 줄·기능 줄 셋 묶음 뒤, FAQ 앞, 그 링크의 꼴)을 따르고 N절에 적는다. 어느 자리든 epic-20261102·epic-20261104 홈 시험이 대조하지 않는 곳이어야 하고 그 시험의 기대값은 고치지 않는다(2.7).

원본: ADR-0032 2.7 홈 시험 줄 (같은 git_blob)

> - 홈 시험(epic-20261102·epic-20261104 가 더한 것 포함, 이 에픽 분기점 main 의 판)은 기대값을 하나도 고치지 않는다. AC-type-intro-pages-32-006 이 그 시험이 바꾸지 않은 채 통과하는 것을 판정 근거로 삼고 REQ-type-intro-pages-32-006 이 그 시험이 대조하는 요소를 바꾸지 말라고 정했기 때문이다. 그래서 허브 링크는 그 시험이 대조하지 않는 자리에 둔다.
>   - TASK-0a 확인. main 의 홈 시험 파일(위 TC 와 epic-20261104 가 더한 것)에서 (ㄱ) 한국어 홈 렌더의 `a`·포커스 가능 요소 수나 HTML 전체·스냅샷을 견주는 단언, (ㄴ) Tab 횟수를 세어 특정 요소에 닿았다고 보는 단언(030 의 「배너 앞 요소들은 Tab 으로 지나간다」 가 횟수를 고정했는지)이 있는지 찾아 N절에 적는다. 있으면 그 단언이 대조하지 않는 다른 자리를 화면 명세 대체 규칙 범위(기능 줄·결과 수 줄 묶음 뒤, FAQ 앞, 같은 꼴) 안에서 고른다. 어느 자리에 두어도 그 단언이 빨개지면 기대값을 고치지 않고 S4 를 멈춰 CR 로 상류(AC-type-intro-pages-32-006·REQ-type-intro-pages-32-006)에 올린다.
>   - 홈 링크를 더하는 task 의 범위에 홈 시험 파일을 넣지 않는다. 그 task 의 PR 은 홈 시험 파일 diff 가 0 이고 CIC-0001·CIC-0002 에서 그 시험이 green 이어야 한다.

S4a 주: S4a 가 본 홈 자리는 `apps/web/app/[locale]/page.tsx:101` 의 `GuideIndexLink`(`HomeDashboard` 바로 뒤, 첫 `section` 앞)다. 허브 화면의 문구·시각 값은 `brief.md` 4.2·4.4·4.5절(화면 명세·UXDR·DESIGN.md 사본)을 따른다.

## 2. 테스트 계획 5절 가운데 이 task 와 닿는 것

원본: test-plan.md 5절 (git_blob `149b143478b8a21cba54b2ba685ff7c82d27c520`)

> - epic-20261102·epic-20261104 홈 시험: 기대값을 하나도 고치지 않는다(ADR-0032 2.7). TC-type-intro-pages-32-006 이 파일이 바뀌지 않았고 통과하는지 본다. 홈 허브 링크를 넣는 task 의 PR 은 그 파일 diff 가 0 이다.
> - seo-geo-aeo 공개 주소 도우미(TC-seo-geo-aeo-001·003·005 가 쓰는 `expectedPublicUrls`·`expectedCount`·`pageCall`): 허브를 등록표에 넣는 task 가 같은 커밋에서 한국어에만 `pp('ko', '/type')` 하나를 더하고 `pageCall` 표에 `/type` → 허브 라우트를 더한다(AC-seo-geo-aeo-001 목록 문장에 허브가 더해진다, PRD N절). 영어 수와 다른 종류의 기대값은 그대로다. ADR-0035 가 같은 도우미에 한국어 `omikuji` 를 더했거나 더할 예정이면 두 값을 모두 남긴다(늦게 들어가는 쪽이 충돌을 푼다, ADR-0032 2.4). 한쪽 값을 지워 green 을 만들지 않는다.

S4a 주: 둘째 줄의 도우미 맞춤은 QA 소유 시험이라 TASK-0d 가 진입 웨이브에서 먼저 했다. 이 task 는 그 시험 파일을 고치지 않고 등록표에 허브를 넣어 green 으로 돌린다.

## 3. TC 원문

원본: test-plan.md 2절 (같은 git_blob). 1절 공통 규칙은 `context/TASK-0a.md` 6절.

> ### TC-type-intro-pages-32-005 허브가 200 이고 32 유형 페이지로 이으며 대표 주소·사이트맵·robots 에 들고 유형 페이지마다 허브로 잇는다
> verifies: AC-type-intro-pages-32-005; oracle: integration
>
> - 전제: 1절 「운영 주소」·「유형 목록」. 기대 경로 집합 `TYPE_PATHS` = `TYPE_SLUGS` 마다 `'/type/' + slug`(테스트가 따로 만든다). robots 판정은 seo-geo-aeo 테스트 계획 1절의 독립 도우미 `robotsAllows(text, userAgent, path)`(RFC 9309)를 쓰고, 사이트맵·robots 글은 같은 절의 `resolveSitemap`·`resolveRobots` 로 만든다. `robotsAllows` 가 대조 글 `User-agent: *\nDisallow: /type\n` 에서 `/type` 을 차단으로 판정하는지 먼저 본다.
> - 동작: 허브를 `ko` 로 렌더하고 `generateMetadata` 를 부른다. 대조로 허브를 `en` 으로 부른다(켜진 언어 `ko,en`). `app/sitemap.ts`·`app/robots.ts` 기본 export 를 불러 글로 만든다. 32 slug 마다 한국어 유형 페이지를 렌더한다.
> - 다른 에픽 등록표 항목: 이 TC 는 사이트맵 전체 주소 수나 등록표 순서를 견주지 않는다. 허브 주소 1건과 32 유형 경로 집합만 본다. 그래서 ADR-0035 의 한국어 `omikuji` 항목이 먼저나 뒤에 들어와도(ADR-0032 2.4) 이 TC 의 기대값은 그대로다.
> - 관측 결과: 허브 `ko` 가 200 이고 `02.page_title` 글이 허브 제목 상수와 같다. `02.type_list` 안의 `02.type_link` 가 32개이고 그 `href` 의 `pathOf` 집합이 `TYPE_PATHS` 와 같으며 겹치는 것이 없다. 링크마다 그 안에 `02.type_name` 이 1개다. `alternates.canonical` 이 `PROD_ORIGIN + '/type'` 이다. 허브 `en` 은 404 다. 사이트맵의 `loc` 가운데 `PROD_ORIGIN + '/type'` 이 정확히 1건이다. robots 글로 `robotsAllows` 를 user-agent `*`·`Googlebot`·`Yeti` 와 경로 `/type` 으로 부르면 셋 다 허용이다. 유형 페이지마다 `pathOf(href)` 가 `/type` 인 `a` 가 1개 이상이고 그 가운데 하나가 `01.hub_link` 이며 그 글이 허브 링크 글 상수다.
>
> ### TC-type-intro-pages-32-006 한국어 홈에 허브 링크가 있어 허브가 열리고 이 에픽 전 main 의 홈 시험 파일이 바뀌지 않은 채 통과한다
> verifies: AC-type-intro-pages-32-006; oracle: integration
>
> - 전제: 1절 「운영 주소」. 홈 시험 목록 `HOME_TEST_FILES` 와 그 git blob sha `HOME_TEST_BLOBS` 는 TASK-0b 가 이 에픽 epic root 가 갈라진 main 커밋에서 epic-20261102·epic-20261104 테스트 계획이 홈을 보는 TC 의 시험 파일을 모아 테스트 상수로 커밋한다(ADR-0032 2.7). 목록이 비지 않았는지 먼저 본다. blob sha 는 테스트 안에서 `sha1('blob ' + 바이트 길이 + '\0' + 파일 바이트)` 로 계산한다(git 이력이 없는 CI checkout 에서도 돈다). 앞 에픽 홈 Key `ux.epic_20261102.01.card_list` 를 상수로 둔다.
> - 동작: (1) 한국어 홈 기본 export 를 렌더한다. (2) 그 링크의 `pathOf(href)` 로 허브를 렌더한다. (3) `HOME_TEST_FILES` 마다 지금 파일의 blob sha 를 계산한다. (4) 같은 파일들을 자식 프로세스로 돌린다: `process.execPath <vitest CLI> run <HOME_TEST_FILES> --reporter=json --outputFile=<임시 파일>`, 작업 디렉터리는 저장소 뿌리, 환경은 지금 환경 그대로, 제한 시간 300초.
> - 관측 결과: (1) `03.hub_link` 가 1개이고 `pathOf(href)` 가 `/type` 이며 글이 허브 링크 글 상수다. `03.hub_link` 의 조상에 `ux.epic_20261102.01.card_list` 가 없다. (2) 허브가 200 이고 `02.page_title` 이 있다. (3) 모든 파일의 blob sha 가 `HOME_TEST_BLOBS` 와 같다(기대값을 고치지 않았다). (4) 종료 코드가 0 이고 JSON 리포트의 실패 시험 수가 0, 건너뛴 시험 수가 0, 통과 시험 수가 1 이상이다.

S4a 주: TC 원문의 「TASK-0b」 는 이 계획에서 TASK-0d(QA)다(인수 시험 경로가 QA 소유라 lite 의 TASK-0a 대신 옮겼다). TC-005 의 「유형 페이지마다 `01.hub_link`」 는 TASK-0a 가 이미 유형 페이지에 두었다. 이 task 는 유형 페이지 파일을 고치지 않는다.
