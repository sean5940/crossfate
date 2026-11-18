# TASK-1 설계 사본

TASK-1(문구 풀·미리보기·결과별 공유 페이지·처리방침 새 판·이벤트 값 확장)이 따르는 ADR-0041 절과 TC 원문이다. 6절 시그니처 전문은 `context/TASK-0a.md` 3절, 시험 공통 규칙은 `context/TASK-0d.md` 1절이다. 화면 문구 표·Key 는 `brief.md` 4.3(UX-omikuji-draw-i2-03)과 4.2(재 상태 문구)다. 인용(`> `)은 원문 그대로이고 S4a 주는 따로 적는다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0041-share-page-burn-sound.md | 4c64d4307e6efb22e3644bcee59e61b80f4b9a43 |
| epics/omikuji-draw-i2/test-plan.md | 4339566a0a04670440d4e088f6aacbc4aa861f20 |
| epics/omikuji-draw-i2/analytics-spec.md | f237285f6ae552ac30f4b5f19c01c3f6942de39d |

## 1. ADR 절 사본

### 2.1 가운데 문구 풀

> - 문구 풀: 단계마다 뽑을 수 있는 글을 5편 이상으로 늘린다(`OMIKUJI_MIN_VERSES_PER_GRADE = 5`, `validateOmikujiVerses` 가 이 상수로 센다). 앞 증분 3편과 그 `no` 는 그대로 두고 `no` 를 이어 붙인다(130일 안의 옛 기록이 같은 글을 읽는다). 문구 규칙·흉 금지 표현·해요체 검사는 ADR-0035 2.5 그대로다. 흉 금지 표현에는 UX-omikuji-draw-i2-02 1절 첫 목록(불안 표현 열둘, 결제로 모는 표현 일곱과 「원」 앞 숫자)을 쓴다. 앞 증분 목록과 글자가 다르면 이 목록으로 맞춘다.

S4a 주: 첫 목록 원문은 `context/TASK-0d.md` 1절 「흉 문구 기준」 의 `ANXIETY_TERMS`(12)·`PUSH_TERMS`(7)·`PRICE_RE` 와 같다.

### 2.3 결과별 공유 페이지와 공유 주소(전문)

> - 주소: `omikujiSharePath(shareId)` = `publicPath('ko', '/omikuji/s/' + shareId)` = `/omikuji/s/<공유 ID>`. 라우트 `app/[locale]/omikuji/s/[shareId]/page.tsx` 는 `locale !== 'ko'` 면 `notFound()` 이고 동적 렌더(`force-dynamic`)다.
> - 공유 주소: `omikujiShareUrl(siteOrigin, shareId)` = `<운영 주소>/omikuji/s/<공유 ID>?utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i2`. (이하 `context/TASK-0a.md` 2.2)
> - 페이지가 하는 일: `loadSharedView(shareId)` 가 꼴을 보고 `findByShareId` 로 읽는다. 쿠키를 읽지도 쓰지도 않고 발급·`ensureShareId` 를 부르지 않는다. 그래서 페이지를 열어도 뽑기 기록 행 수와 연 사람의 남은 횟수가 그대로이고 새 브라우저는 「나도 뽑아 보기」 로 간 `/omikuji` 에서 3번으로 시작한다(AC-004). 보기 타입 `OmikujiSharedView` 에 뽑기 ID·토큰·소원 칸이 없어 HTML 에 그 값이 들어갈 길이 없다.
> - 그리는 것은 UX-omikuji-draw-i2-03 그대로다: 날짜 줄(`formatDrawDateKo(kstDay)` = 「2026년 11월 17일에 뽑은 운세」), 단계 이름, 화선지 판(시조 세 줄·낙관·수묵화), 풀이 요약(`readingSummary`), 안내 한 줄과 「나도 뽑아 보기」(`omikujiPath()`, utm 없음). 태운 뽑기(2.6)는 재 상태 꼴이고 단계 이름·시조·풀이·수묵화가 0개다.
> - 없는 ID(꼴이 틀림, 기록 없음, 130일 뒤 지움): `notFound()` 로 응답 404 이고 같은 디렉터리의 `not-found.tsx`(`OmikujiShareNotFound`)가 제목·안내·뽑기 화면 링크를 그린다. 메타는 `robots: { index: false }` 다.
> - 메타(`generateMetadata`): `title`·`description` 은 화면 명세 3절 꼴에 단계 이름(재 상태는 재 상태 줄), 앞부분만 정하고 사이트 공통 제목 틀은 그대로다. `alternates.canonical` 과 `openGraph.url` 은 `getSiteOrigin() + omikujiSharePath(shareId)`(utm 없음), `openGraph.images` 는 `[{ url: <절대 주소 미리보기>, width: 800, height: 400 }]`, `twitter.card` 는 `summary_large_image` 다. 색인을 막지 않는다(`robots` 를 두지 않는다).
> - 색인 방침(PRD N절이 S3 에 넘긴 것): AC-004 가 대표 주소를 utm 없는 그 공유 주소로 정해 자기 대표 주소를 둔다. 같은 단계·시조의 공유 페이지가 여럿이면 날짜 줄만 다른 내용이 겹친다. 이 증분은 PRD 5절대로 색인을 막지 않고 사이트맵·llms.txt 에 넣지 않는다(등록표에 넣지 않으면 두 생성기가 싣지 않는다). JSON-LD 는 두지 않는다. 겹침이 검색 품질 문제로 드러나면(2.11 판정 기간 중 (마)) 대표 주소를 조합 하나로 모으는 일은 AC-004 를 바꾸는 일이라 CR 로 돌린다.
> - 이벤트 `omikuji_shared_view`(`grade`)는 페이지 안 ADR-0024 `TrackOnMount` 가 페이지 보기마다 한 번 보낸다. 재 상태도 그 기록의 단계로 보내고 찾을 수 없음에서는 그 컴포넌트가 없다.
> - 공유 페이지는 응답 헤더 `Cache-Control: private, no-store` 를 쓴다(Next 동적 렌더 기본). 태운 뒤 바로 재 상태가 보이게 캐시하지 않는다.

### 2.4 미리보기 이미지(전문)

> - 꼴은 UX-omikuji-draw-i2-03 1절 「메타와 미리보기 이미지」: 흰 화선지 한 장, 왼쪽 수묵화, 오른쪽 단계 이름·시조 세 줄·낙관·작은 표기 「교차운세 crossfate.app」. 날짜·생년월일·소원·토큰·ID 가 없다.
> - 주소: `omikujiPreviewPath(grade, verseNo)` = `/omikuji/og/v1/<grade>-<verseNo>.png`, 재 상태는 `/omikuji/og/v1/burned.png`. 단계×문구 조합마다 주소가 달라 같은 조합이면 같은 주소, 다르면 다른 주소다(AC-004). `v1` 은 `OMIKUJI_PREVIEW_VERSION` 이고 그림을 다시 그리면 올려 카카오톡의 이미지 주소 캐시를 피한다.
> - 만드는 방식: 운영 요청 때 만들지 않는다(4절 A). 개발 스크립트 `corepack pnpm --filter @crossfate/web omikuji:previews` 가 Node 에서 `satori`·`@resvg/resvg-js`(개발 의존)로 문구 풀의 모든 글(retired 포함)과 재 상태 한 장을 그려 `apps/web/public/omikuji/og/v1/` 에 PNG 와 `manifest.json`(파일 이름 → 입력 해시 sha256)을 쓰고 그 결과를 커밋한다. 입력 해시는 `previewSpec(grade, verse)`(단계 이름·시조 세 줄·수묵화 파일 이름·표기·판)를 JSON 으로 이어 만든 값이다. 글꼴 파일(붓글씨 Nanum Brush Script 와 DESIGN.md 제목 서체, 모두 OFL)과 라이선스 글은 `apps/web/scripts/omikuji-preview/fonts/` 에 둔다. satori 가 webp 수묵화를 읽지 못하면 스크립트는 같은 그림의 PNG 원본(`apps/web/scripts/omikuji-preview/ink/<grade>.png`)을 쓴다. 빌드(CIC-0001 5)와 Worker 는 이 스크립트를 부르지 않는다. 운영 응답은 정적 자산이다.
> - 막는 시험(필수 게이트): `omikuji preview assets match pool` 이 문구 풀의 모든 (단계, 문구 번호)와 재 상태에 PNG 가 있고 PNG IHDR 이 800×400 이며 `manifest.json` 의 입력 해시가 지금 풀에서 다시 계산한 값과 같은지 본다. 문구를 고치고 그림을 다시 그리지 않으면 이 시험이 막는다.
> - 재 상태 공유 페이지는 재 그림(2.6)과 「태워 보낸 뽑기」 로 된 `burned.png` 하나를 쓴다. 태우기 전에 받은 사람의 메신저에 남은 미리보기는 그 조합 이미지로 남는다(UXDR-0033 Negative).
> - 저장 이미지(결과 화면 「이미지로 저장」)는 ADR-0035 2.7 그대로 브라우저 캔버스 1080×1350 이고 공유 ID 를 담지 않는다(`ShareImageSpec` 칸 그대로).

S4a 주: 수묵화 원본이 epic root 에 없으면 TASK-1 2·3절대로 수묵화 자리를 빈 화선지로 두고 그린다. 그때도 `inkFile` 칸에 그 단계 파일 이름을 그대로 넣어 입력 해시 꼴이 바뀌지 않게 한다(자산이 오면 같은 판 `v1` 으로 다시 그린다. 아직 운영에 나간 적이 없어 카카오톡 캐시 문제가 없다). 재 그림(`ashes.webp`)이 없을 때 `burned.png` 도 같다.

### 2.8 처리방침 새 판(전문)

> ADR-0035 2.9 의 결정(시행 중인 판에 바로 넣은 뽑기 문단을 새 판으로 옮긴다)을 이 증분에서 끝낸다.
>
> - 앞 증분 TASK-1(PR #635)이 뽑기 문단을 넣은 한국어 판 파일(`apps/web/i18n/legal/KR.ko.json` 과 같은 문단이 든 다른 `<국가>.ko` 판, TASK-0a 가 N절에 적는다)의 개인정보처리방침을 이렇게 바꾼다. 지금 판 본문은 새 판이 되고 시행일(`updatedAt`)은 배포일 D 의 KST 날짜다. 2026-11-06 판은 뽑기 문단을 뺀 글로 기존 「이전 판」 목록(ADR-0020 2절 방식)에 더한다.
> - 새 판에 더하는 것: 첫머리 「바뀐 점」 묶음(`changeSummary`: 「흔들어 뽑는 운세의 뽑기 쿠키와 뽑기 기록, 130일 보관을 수집 항목과 보유 기간에 적었어요.」 와 이전 판 링크 「이전 판(2026년 11월 6일 시행) 보기」), 수집 항목 절에 한 줄(뽑기 토큰 쿠키 `omikuji_token` 과 뽑은 날짜·회차·결과·발급 시각), 보유 기간 절에 한 줄(뽑기 기록은 발급 뒤 130일, 쿠키는 마지막 뽑기 뒤 130일). 「쿠키와 방문 통계」 절의 문단은 ADR-0035 2.9 글 그대로다. 공유 ID 는 뽑기 기록의 일부라 같은 줄에 「결과 공유 주소에 쓰는 무작위 공유 ID」 를 더한다. 영어 판은 바꾸지 않는다.
> - 이전 판 링크: 새 라우트 `app/[locale]/legal/[slug]/editions/[date]/page.tsx` 가 그 slug 의 지난 판 가운데 시행일이 `date` 인 판 글만 그린다(`noindex`, 없으면 404). 링크 주소는 `legalEditionHref(locale, slug, date)` = `legalHref(locale, slug) + '/editions/' + date` 다. 지난 판 글은 기존 「이전 판」 접힘이 쓰는 데이터를 그대로 읽는다. 그래서 2026-11-06 판 화면에 뽑기 토큰 문단이 0개다(AC-007).
> - 시행일 값: 배포 PR 이 `updatedAt` 에 배포 예정일(KST)을 적는다. 배포 체크리스트가 실제 배포 시각 D 의 KST 날짜와 같은지 보고 다르면 그날 안에 값을 고친 커밋을 다시 낸다(2.11 배포 전 5). 문구가 법적으로 충분한지는 배포 뒤 사람이 확인한다(venture-brief N절).
> - 같은 판 파일을 age-limit-off(ADR-0036)도 고친다. 그 에픽은 시행일·이전 판을 올리지 않기로 했다. 이 증분은 그 결정을 바꾸지 않고 뽑기 문단만 옮긴다. 두 에픽이 같은 파일을 고치면 늦게 머지하는 task 가 앞 머지본 위에서 다시 맞춘다.

S4a 주: age-limit-off 는 main 에 머지됐다(PR #636). epic root 위에서 그대로 고친다.

### 2.9 가운데 `reward_*` 확장

> - ad-open-global 셋의 값 표를 넓힌다: `reward_offer_view`·`reward_ad_start` 의 `product` 에 `'omikuji_burn'`, `surface` 에 `'omikuji_result'` 를 더한다. `reward_ad_granted` 는 허용 매개변수에 `surface` 를 더하고(값 `'omikuji_result'` 하나) 타입을 상세 풀이 갈래(`{ product; locale }`)와 불태우기 갈래(`{ product: 'omikuji_burn'; surface: 'omikuji_result'; locale: 'ko' }`)의 합으로 둔다. 상세 풀이 이벤트는 지금 그대로 나간다.
> - 모든 값이 정해진 셋 안의 글이라 뽑기 토큰·뽑기 ID·공유 ID·시조·풀이·센서 값이 실릴 자리가 없다. 셋 밖 값은 `sanitizeEventParams` 가 보내지 않는다.

S4a 주: Source `sanitizeEventParams` 는 허용 키마다 값이 있어야 보낸다. `reward_ad_granted` 의 허용 키에 `surface` 를 더하면 상세 풀이 갈래(`surface` 없음)가 버려진다. 「상세 풀이 이벤트는 지금 그대로 나간다」 를 지키도록 그 이벤트의 `surface` 를 선택 키로 다루는 꼴로 고친다(TASK-0a 기록 (아)). ad-open-global TC-009 가 지킨다.

## 2. TC 원문

원본: 테스트 계획 2절 (git_blob `4339566a0a04670440d4e088f6aacbc4aa861f20`). 공통 규칙은 `context/TASK-0d.md` 1절.

> ### TC-omikuji-draw-i2-004 문구 풀은 단계마다 서로 다른 시조·풀이 5편 이상이고 앞 증분 글 번호를 지키며 흉 글에 금지 표현이 없다
> verifies: AC-omikuji-draw-i2-002; oracle: integration
>
> - 전제: 1절 「단계」·「흉 문구 기준」. `OMIKUJI_MIN_VERSES_PER_GRADE` 가 5 인지, `HYUNG_FORBIDDEN_TERMS` 가 `ANXIETY_TERMS`·`PUSH_TERMS` 열아홉을 모두 담는지 먼저 본다.
> - 동작: `validateOmikujiVerses()` 를 부른다. 단계마다 `OMIKUJI_VERSES_KO[g]` 를 읽고 그 글마다 `verseFor(g, v.no)` 를 부른다.
> - 관측 결과: `validateOmikujiVerses()` 가 빈 배열이다. 단계마다 `retired` 가 아닌 글이 5편 이상이고, 그 글들의 `[chojang, jungjang, jongjang].join('|')` 가 모두 서로 다르고 `reading` 도 모두 서로 다르며 다섯 글 칸(`chojang`·`jungjang`·`jongjang`·`reading`·`todo`)이 비지 않았다. 단계 안의 `no` 가 겹치지 않고 글마다 `verseFor` 가 null 이 아니다. 흉 셋의 풀 전체(`retired` 포함) 다섯 글 칸에서 `ANXIETY_TERMS`·`PUSH_TERMS` 낱말과 `PRICE_RE` 일치가 0개다.

> ### TC-omikuji-draw-i2-007 공유 페이지는 그 결과와 「나도 뽑아 보기」, 결과별 800×400 미리보기·utm 없는 대표 주소를 보이고 기록과 횟수를 바꾸지 않으며 없는 ID 는 404 다
> verifies: AC-omikuji-draw-i2-004; oracle: integration
>
> - 전제: 1절 「시험 세계」(sqlite·file)·「페이지 deps」·「공유 주소 꼴」·「개인정보 대조」. 문구 상수 `나도 뽑아 보기`·`이 뽑기를 찾을 수 없어요`·`주소가 잘못됐거나 보관 기간이 지나 지워진 뽑기예요.`·`오늘의 운세 뽑으러 가기` 가 `OMIKUJI_SHARED_COPY_KO.tryButton`·`.notFoundTitle`·`.notFoundMessage`·`.notFoundLink` 와 같은지, `formatDrawDateKo(DAY0)` 가 `DAY0_KO` 인지, `OMIKUJI_PREVIEW_SIZE` 가 `{ width: 800, height: 400 }` 인지 먼저 본다. 기록: `ra = seed(TOKEN_A, drawIndex 1, 'daeun', 글 n1)`, `rb = seed(TOKEN_A, drawIndex 2, 'daeun', 글 n1)`(같은 단계·같은 글), `rc = seed(TOKEN_A, drawIndex 3, 'daeun', 글 n2)`(같은 단계·다른 글), `rd = seed(TOKEN_B, drawIndex 1, 'sohyung')`. `n1`·`n2` 는 대운의 `retired` 가 아닌 첫 두 글 번호다. 각 기록의 공유 ID 는 `ensureShareId(drawId, newShareId)` 로 얻는다(`sa`·`sb`·`sc`·`sd`). PNG 크기 읽기 `pngSize(file)` 는 그 파일의 16~23바이트를 큰 끝 정수 둘로 읽은 값이고 첫 8바이트가 PNG 서명인지 함께 본다.
> - 동작: (1) 행 수 `before = listDrawRows().length` 를 적는다. (2) 공유 페이지를 `sa` 로 렌더한다(토큰 null, 모드 `'pay'`). 같은 `sa` 를 토큰 `TOKEN_A` 를 준 deps 로도 한 번 렌더한다. (3) 「뽑기 화면 렌더(null)」 과 「뽑기 화면 렌더(TOKEN_A)」 를 한다. (4) 공유 페이지 `generateMetadata({ params: Promise.resolve({ locale: 'ko', shareId }) })` 를 `sa`·`sb`·`sc`·`sd` 로 부른다. (5) `og:image` 주소의 경로마다 `apps/web/public` 아래 같은 경로의 파일을 읽는다. (6) 없는 ID 셋(`'ZZZZZZZZZZZZ'` 기록 없음, `'bad'` 꼴 틀림, `sa` 의 `locale: 'en'`)으로 `renderOmikujiSharedPage` 를 부르고, 같은 디렉터리 `not-found.tsx` 기본 export 를 렌더한다. 없는 ID 로 `generateMetadata` 도 부른다.
> - 관측 결과: (2) 날짜 줄 글 `DAY0_KO` 가 있고, `03.grade_name` 이 1개 `h1` 이며 글이 `대운`, `03.result_art` 안에 `03.ink_art`(`img`, `alt` 가 `INK_ALT.daeun`)와 `03.sijo_chojang`·`03.sijo_jungjang`·`03.sijo_jongjang` 이 이 차례로 각 1개이고 글이 `verseFor('daeun', n1)` 의 세 줄이다. `03.reading_summary` 글이 그 글 `reading` 의 `firstSentence` 다. `03.try_draw` 가 1개 `a` 이고 글이 「나도 뽑아 보기」 상수, `href` 를 `new URL` 로 읽으면 `pathname` 이 `DRAW_PATH` 이고 `search` 가 빈 글이다. 저장·공유·다시 뽑기·본편 길 Key(`02.*`)와 `03.burned_title` 이 0개다. 두 렌더 HTML 에 `leaks(ra)` 이 새지 않는다. (1)·(2) 뒤 행 수가 `before` 그대로이고 `TOKEN_A` 의 `DAY0` 행이 3개 그대로다. (3) 토큰 없는 뽑기 화면의 `old01.remaining` 글이 `오늘 남은 뽑기 3번`, `TOKEN_A` 는 `오늘 남은 뽑기 0번` 이고 (2) 를 한 뒤에도 행 수가 같다. (4) 네 메타 모두 `openGraph.images` 가 1개이고 `width` 800·`height` 400 이며 주소가 `PROD_ORIGIN` 으로 시작한다. `sa`·`sb` 의 `og:image` 주소가 같고 `sa`·`sc`, `sa`·`sd` 의 주소가 서로 다르다. `sa` 의 `alternates.canonical` 과 `openGraph.url` 이 둘 다 `PROD_ORIGIN + '/omikuji/s/' + sa` 이고 `?`·`utm_` 를 담지 않는다. `robots` 가 없거나 `index` 가 거짓이 아니다. `title` 에 `대운` 이 든다. 메타를 `JSON.stringify` 한 글에 `leaks(ra)` 이 새지 않는다. (5) 네 파일이 모두 있고 `pngSize` 가 800×400 이다. (6) 세 경우 모두 Next 의 not-found 오류가 던져진다(`isNotFoundError` 나 그 `digest` 로 판정, Next 가 응답 상태 404 로 바꾸는 오류다). `not-found.tsx` 렌더에서 `03.not_found_title` 이 `h1` 이고 글이 제목 상수, `03.not_found_message` 글이 안내 상수, `03.not_found_link` 의 `pathOf` 가 `DRAW_PATH` 이고 글이 버튼 상수다. 없는 ID 메타의 `robots.index` 가 거짓이다.

> ### TC-omikuji-draw-i2-013 처리방침 지금 판에 바뀐 점 요약·이전 판 링크·뽑기 토큰과 130일 보관이 있고 이전 판에는 뽑기 문단이 없다
> verifies: AC-omikuji-draw-i2-007; oracle: integration
>
> - 전제: 1절 「경로」. 이전 판 시행일 `PREV = '2026-11-06'`, 이전 판 경로 `PREV_PATH = pathOf(legalHref('ko', PRIVACY_SLUG)) + '/editions/' + PREV`(테스트가 따로 이은 값), 뽑기 표지 `DRAW_MARKS = ['뽑기', 'omikuji_token']`. 절 글 `sectionText(doc, re)` 는 `h2`·`h3` 가운데 글이 `re` 에 맞는 첫 제목부터 같은 수준 이상의 다음 제목 앞까지의 글이다. 수집 항목 절 `COLLECT_RE = /수집.*(항목|정보)/`, 보유 기간 절 `KEEP_RE = /(보유|보관).*기간/`. `legalEditionHref('ko', PRIVACY_SLUG, PREV)` 의 `pathOf` 가 `PREV_PATH` 인지 먼저 본다.
> - 동작: (1) 기존 약관 페이지(ADR-0014 `app/[locale]/legal/[slug]/page.tsx` 기본 export)를 `{ locale: 'ko', slug: PRIVACY_SLUG }` 로 렌더하고 그 판 데이터(`pickLegalEdition`)의 시행일을 읽는다. (2) `LegalEditionPage({ params: Promise.resolve({ locale: 'ko', slug: PRIVACY_SLUG, date: PREV }) })` 를 렌더하고 그 `generateMetadata()` 를 부른다. (3) `findPastEdition({ locale: 'ko', country: 'KR', slug: PRIVACY_SLUG, effectiveDate: PREV })` 를 부른다. (4) 같은 페이지를 없는 날짜 `'2020-01-01'` 로 부른다.
> - 관측 결과: (1) 지금 판 시행일이 `YYYY-MM-DD` 꼴이고 `PREV` 보다 늦으며 화면에 그 시행일이 보인다. 첫 `h2` 앞(첫머리)에 바뀐 점 요약 글이 있고 그 안에 `뽑기` 와 `130일` 이 든다. 첫머리에 `pathOf(href)` 가 `PREV_PATH` 인 링크가 1개 있다. `sectionText(doc, COLLECT_RE)` 에 `DRAW_MARKS` 가운데 하나 이상이 들고, `sectionText(doc, KEEP_RE)` 에 `뽑기` 와 `130일` 이 함께 든다. (2) 화면에 `2026년 11월 6일` 이나 `2026-11-06` 이 보이고 `DRAW_MARKS` 가 0번 나온다. 메타의 `robots.index` 가 거짓이다. (3) null 이 아니고 `effectiveDate` 가 `PREV` 이며 `JSON.stringify(body)` 에 `DRAW_MARKS` 가 0번 나온다. (4) Next 의 not-found 오류가 던져진다.

> ### TC-omikuji-draw-i2-016 결과별 공유 페이지를 열면 omikuji_shared_view 가 그 단계로 1건 나가고 찾을 수 없음과 동의 전에는 나가지 않는다
> verifies: AC-omikuji-draw-i2-008; oracle: widget; observes: EVT-omikuji-draw-i2-04
>
> - 전제: 1절 「GA4 대역」·「시험 세계」(memory)·「페이지 deps」. `ANALYTICS_EVENT_PARAMS.omikuji_shared_view` 가 `['grade']` 인지 먼저 본다. 기록 `rs = seed(TOKEN_A, drawIndex 1, 'soun')`, 공유 ID `ss`. 태운 기록 `rb = seed(TOKEN_A, drawIndex 2, 'daehyung')` 에 `seedOmikujiBurn(world, { drawId: rb.drawId, burnedAt: new Date(T0) })`, 공유 ID `sb`.
> - 동작: granted 문맥에서 (1) `ss` 로 공유 페이지를 렌더한다. 지우고 다시 렌더한다(다시 열기). (2) `sb` 로 렌더한다. (3) `not-found.tsx` 기본 export 를 렌더한다. (4) 거부 문맥에서 `ss` 로 렌더한다.
> - 관측 결과: (1) 첫 렌더 뒤 `omikuji_shared_view` 1건이고 사용자 정의 매개변수가 `{ grade: 'soun' }` 하나다. 다시 연 렌더 뒤 1건 더 는다(페이지 보기마다 한 번, 누적 2건). 매개변수 값에 `ss`·`TOKEN_A`·`rs.drawId` 가 0번 나온다. (2) 1건 더 `{ grade: 'daehyung' }`. (3) 늘지 않는다. (4) GA4 요청 합이 0 이고 `window.dataLayer` 에 `omikuji_shared_view` 항목이 0건이다.

> ### TC-omikuji-draw-i2-017 판정 기준과 이 증분 이벤트의 매개변수가 정한 셋 밖이거나 정해진 키 밖이면 보내지 않는다
> verifies: AC-omikuji-draw-i2-008; oracle: widget; observes: EVT-omikuji-draw-i2-01, EVT-omikuji-draw-i2-03, EVT-omikuji-draw-i2-04, EVT-omikuji-draw-i2-08
>
> - 전제: 1절 「GA4 대역」(granted). `ANALYTICS_EVENT_PARAM_VALUES` 가 `omikuji_shared_view.grade`·`omikuji_burn_done.grade` → `GRADES` 집합, `reward_offer_view.product`·`reward_ad_start.product`·`reward_ad_granted.product` 에 `'omikuji_burn'`, 세 이벤트의 `surface` 에 `'omikuji_result'` 를 담고 `reward_ad_granted.surface` 가 `{'omikuji_result'}` 하나인지, `omikuji_draw.visit` → `{'first','return','repeat'}`, `omikuji_share.method` → `{'image','link','native'}` 인지 먼저 본다. 샘플 공유 ID `SID = 'k7Qm2xPa9cZZ'`.
> - 동작: `trackEvent` 를 아래로 한 번씩 부른다: `omikuji_shared_view` 에 `grade: SID` 와 맞는 하나, `omikuji_burn_done` 에 `grade: TOKEN_A` 와 맞는 하나, `reward_ad_granted` 에 `{ product: 'omikuji_burn', surface: 'x', locale: 'ko' }` 와 맞는 하나, 정해진 키 밖의 키 `requestId: 'burn-' + 'c'.repeat(32)` 를 더한 `reward_offer_view` 하나, `omikuji_draw` 에 `visit: TOKEN_A` 와 맞는 하나, `omikuji_share` 에 `method: 'download'` 와 맞는 하나, 정해진 키 밖의 키 `shareId: SID` 를 더한 `omikuji_share_view` 하나.
> - 관측 결과: 셋 밖 값을 단 호출의 사용자 정의 매개변수에 그 값이 0번 나온다(그 이벤트가 나가지 않거나 그 칸이 빠진다, ADR-0024 `sanitizeEventParams` 규칙). 모두 맞는 호출은 각 1건이 그대로 나간다. `requestId`·`shareId` 키는 어떤 기록에도 없다. 전체 GA4 기록에 `TOKEN_A`·`SID`·`'c'.repeat(32)` 가 0번 나온다.

> ### TC-omikuji-draw-i2-019 판정 기준이 쓰는 결제 화면 이벤트가 앞 에픽 정의 그대로 나간다
> verifies: AC-omikuji-draw-i2-008; oracle: widget; observes: EVT-omikuji-draw-i2-11, EVT-omikuji-draw-i2-12; baseline: green
>
> - 전제: 본편 길이 연 생년월일 입력 뒤의 길(결과 → 결제 화면)에서 MET-omikuji-draw-i2-05 의 분자(criteria.json 의 `purchase_button_click`)와 해석 값(`checkout_view`)이 기대는 이벤트가 그대로 나는지 본다. 이 에픽은 두 이벤트를 바꾸지 않아 쓰자마자 green 이다. GA4 대역(granted, `callbackDelayMs: 0`). 결제 화면은 앞 증분 TC-omikuji-draw-015 와 같은 진입점(epic-20261102 테스트 계획 1절 「결제 흐름」 의 `checkoutFlowScreenElement`, luck-deep, `opener` 는 `{ kind: 'paid', paymentId }`)을 쓴다.
> - 동작: 결제 화면을 렌더한 뒤 `ux.open_to_unlock.04.consent_checkbox` 를 체크하고 `ux.open_to_unlock.04.pay_button` 을 누른다.
> - 관측 결과: 렌더 뒤 `checkout_view` 가 정확히 1건이고 사용자 정의 매개변수가 `{ product: 'luck-deep' }` 다. 결제 버튼 누름 뒤 `purchase_button_click` 이 1건 `{ product: 'luck-deep' }` 이고 그 기록이 `opener.open` 기록보다 앞이다. 두 이벤트 어디에도 `grade`·`draw_index`·`visit`·`method`·`surface` 키가 섞이지 않는다.

> ### TC-omikuji-draw-i2-020 공유 페이지는 쿠키를 읽지도 쓰지도 않아 연 브라우저와 상관없이 같은 화면을 그린다
> verifies: AC-omikuji-draw-i2-004; oracle: integration
>
> - 전제: 1절 「시험 세계」(sqlite·file)·「페이지 deps」. 기록 `ra = seed(TOKEN_A, drawIndex 1, 'botong')`, 공유 ID `sa`.
> - 동작: `loadSharedView(sa, deps)` 를 deps 의 `cookieHeader` 가 `null`·`'omikuji_token=' + TOKEN_A`·`'omikuji_token=' + TOKEN_B` 인 셋으로 부른다. 같은 셋으로 공유 페이지를 렌더한다. 부르기 전후 `listDrawRows()`·`listShareRows()` 를 적는다.
> - 관측 결과: 세 `view` 가 깊게 같고 키 집합이 `kstDay`·`grade`·`gradeName`·`sijo`·`readingSummary`·`inkSrc`·`inkAlt`·`burned`·`previewPath` 아홉이다(뽑기 ID·토큰·소원·남은 횟수 칸 없음). 세 렌더 HTML 이 같고 `02.*` Key(남은 횟수·다시 뽑기·저장·불태우기)가 0개다. 두 목록이 전후로 같다(공유 페이지가 `ensureShareId`·발급을 부르지 않는다).

> ### TC-omikuji-draw-i2-022 실기기에서 저장 이미지가 제대로 찍히고 카카오톡으로 보낸 공유 주소의 미리보기가 그 결과의 이미지로 뜬다
> verifies: AC-omikuji-draw-i2-003, AC-omikuji-draw-i2-004; oracle: device_manual; web-path: /omikuji
>
> - 전제: TC-021 과 같은 배포와 두 기기. 배포 주소가 인터넷에서 열려 카카오 스크랩 서버가 읽을 수 있다. 카카오톡이 깔려 있고 나에게 보내기나 시험용 대화방을 쓴다. 서명에 저장한 이미지 두 장과 카카오톡 미리보기 화면 캡처를 붙인다.
> - 동작: (1) 한 번 뽑아 결과 화면에서 「이미지로 저장」 을 누른다(iOS 는 공유 시트에서 「이미지 저장」). 저장한 이미지를 사진 앱에서 연다. (2) 「링크 복사」 를 눌러 카카오톡에 붙여 보낸다. (3) 다른 결과(같은 날 다른 회차)의 링크를 같은 대화방에 보낸다. (4) 첫 링크를 눌러 연다. (5) 「나도 뽑아 보기」 를 누른다.
> - 관측 결과: (1) 이미지에 단계 이름, 붓글씨 꼴로 찍힌 시조 세 줄, 그 단계의 수묵화, 풀이 첫 문장, 「교차운세 crossfate.app」 이 보이고 잘리거나 겹친 글이 없다. 생년월일·소원·긴 영숫자 문자열이 없다. (2) 미리보기 카드가 뜨고 그림이 흰 화선지에 그 결과의 수묵화·단계 이름·시조가 든 2:1 이미지이며 제목에 단계 이름이 든다. (3) 둘째 카드의 그림이 그 결과의 것이다(단계나 시조가 다르면 첫 카드와 다른 그림이고 같은 조합이면 같은 그림이다). (4) 결과별 공유 페이지가 열리고 그 결과의 단계·시조·수묵화가 보이며 주소창에 긴 영숫자 식별자는 공유 ID(12자) 하나뿐이다. (5) 뽑기 화면이 열린다.

> ### TC-omikuji-draw-i2-023 운영 배포 뒤 처리방침 새 판의 시행일이 실제 배포일(KST)이다
> verifies: AC-omikuji-draw-i2-007; oracle: device_manual; phase: post_deploy
>
> - 전제: 이 에픽을 운영에 배포했고 ADR-0041 2.11 배포 체크리스트에 배포를 마친 시각 D 가 적혀 있다. 운영 주소의 개인정보 처리방침 화면(`legalHref('ko', PRIVACY_SLUG)`)을 데스크톱 브라우저 하나로 연다. 서명에 D 와 화면에 보인 시행일, 확인 시각을 적는다.
> - 동작: (1) 처리방침 화면을 연다. (2) 첫머리의 이전 판 링크를 누른다.
> - 관측 결과: (1) 시행일이 D 의 KST 날짜와 같다. 첫머리에 바뀐 점 요약과 이전 판 링크가 있고 수집 항목·보유 기간 절에 뽑기 토큰과 130일이 보인다. (2) 시행일 2026년 11월 6일 판이 열리고 뽑기 문단이 없다. 시행일이 D 와 다르면 체크리스트 2.11 배포 전 5 대로 그날 고치고 다시 확인한다.

## 3. 지표 이벤트 원문(EVT-omikuji-draw-i2-04)

원본: analytics-spec.md 1절 (git_blob `f237285f6ae552ac30f4b5f19c01c3f6942de39d`)

> ### EVT-omikuji-draw-i2-04 결과별 공유 페이지가 그려졌다
> instruments: MET-omikuji-draw-i2-03; event-name: omikuji_shared_view; trigger-path: /omikuji/s; trigger: flow; conversion: false; collects: ga4_cookie
>
> 매개변수: `grade` = 그 뽑기의 단계(재 상태도 기록의 단계).
> 세는 시점: 결과별 공유 페이지가 그려질 때 페이지 보기마다 한 번(ADR-0024 `TrackOnMount`, ADR-0041 2.3). 없는 공유 ID 의 찾을 수 없음 화면에서는 나지 않는다. 앞 단계(누군가 뽑고 링크를 보냄)가 있어야 공유 ID 가 생겨 trigger 는 `flow` 다.
