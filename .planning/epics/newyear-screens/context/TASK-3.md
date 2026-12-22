# context TASK-3 — 정본 사본

S4b 워커는 Product 를 읽지 못한다. 그래서 이 task 가 따르는 설계 원문을 옮겨 둔다. 원문과 다르면 원문이 이긴다.

- 시그니처: `context/TASK-0a.md` 1절(ADR-0077 6절)
- Source 와 다른 곳: `impl/TASK-0a.md` 확인표
- 화면 문구·Key·배치: brief.md 4.1(UX-01 첫 화면 입구)·4.3(UX-03)
- 공통 규칙·기준 표본: `context/TASK-0d.md` 2절
- 앞 task 의 TC 원문: `context/TASK-1.md`·`context/TASK-2.md` 2절. 이 task 는 통합 흐름 task 라 인수 시험 25개가 모두 green 이어야 끝난다.

## 1. AC 원문

원본: Product `epics/newyear-screens/prd.md`, git_blob `22836ec81123544a9cb69d485ee905a6d44ef7c2`

- AC-newyear-screens-001: 로그인하지 않은 브라우저로 /ko 와 /en 첫 화면마다 신년 운세 입구를 클릭하면 입력 화면이 열리고, 그 화면에서 태어난 해 하나만 넣고 결과 보기를 실행하면 다른 칸을 채우라는 요구 없이 결과 화면이 그려진다.
- AC-newyear-screens-003: 기준 표본(양력 생년월일, 음력·윤달 생년월일, 입춘 앞뒤 출생, 태어난 해만 넣은 입력, 2027 삼재띠 셋)을 두 언어의 입력 화면에 하나씩 넣어 결과 보기를 실행하면 결과 화면의 총평·열두 달 글·띠·삼재 단계·띠 글·기준 설명·참고용 문장이 같은 입력으로 신년 계산을 직접 부른 값과 글자까지 같고, 태어난 해만 넣은 표본에는 총평·열두 달 칸 없이 토정비결 안내 문구가 보이며, 입력 화면과 결과 화면 머리의 그림은 양(zodiac-sheep), 결과 띠 칸의 그림은 그 표본 띠의 동물(zodiac-<띠>), 생년월일 전체 표본의 토정비결 풀이 자리 그림은 옛 책(book-tojeong)의 소재 정지 그림이다.
- AC-newyear-screens-004: 기준 표본마다 결과 화면에서 공유 주소를 만들어 쿠키 없는 새 브라우저로 접속하면 주소 문자열과 미리보기 그림 주소와 그림 속 글자에 넣은 생년월일·태어난 해의 숫자가 없고, 화면에는 공유한 사람이 본 총평(태어난 해만이면 띠 글)·띠·삼재 단계가 글자까지 같게 그려지며, 페이지의 미리보기 그림 표시(og:image)가 띠 이름과 한 줄 총평이 든 그림을 가리킨다.
- AC-newyear-screens-006: 띠 12개와 두 언어의 공개 쪽 주소 24개마다 로그인 없이 자바스크립트를 끈 요청을 하면 응답이 200 이고 본문에 그 띠 이름·「2027」·삼재 단계(토끼·양·돼지띠만 날삼재)·그 띠의 출생 해 목록과 그 띠 동물의 소재 정지 그림이 있으며, noindex 가 없고 다른 언어 쪽을 가리키는 hreflang 이 있고 사이트맵에 24개 주소가 모두 있으며, 쪽의 「내 신년 운세 보기」 입구를 클릭하면 같은 언어의 입력 화면이 열리고, 이 24개 쪽과 두 언어의 입력·결과 화면을 그림·로띠 요청을 막은 브라우저와 동작 줄이기를 켠 브라우저로 열면 글과 입구·버튼이 모두 보이고 그림 자리마다 미리 정한 너비·높이와 그 언어로 된 비어 있지 않은 대체 글이 있으며 로띠 자리에는 정지 그림이 보이고 3D 모델 파일(.glb) 요청이 0건이다.
- AC-newyear-screens-007: 영어 결과 화면(생년월일 입력과 태어난 해 입력 하나씩)과 영어 공개 쪽 12개를 요청하면 화면마다 「Tojeong Bigyeol」 을 설명하는 문장(결과 화면), 「samjae」 를 민속으로 설명하는 문장, 「February 7, 2027」 을 한국 설로, 「February 6, 2027」 을 중국 설로 적은 문장이 있고, 띠·괘의 한국어 이름 표기를 뺀 화면 글에 한글 문장이 0개다.

## 2. TC 원문

원본: Product `epics/newyear-screens/test-plan.md`, git_blob `93a333e6d2ef72618c303f027cde9404caa13a63`

### TC-newyear-screens-001 두 언어 첫 화면의 신년 운세 입구가 로그인 없이 같은 언어의 입력 화면으로 간다
verifies: AC-newyear-screens-001; oracle: integration

- 전제: 쿠키 없는 요청(`cookie: null`). 로그인 정보가 없다.
- 동작: `fetchNewyearPageForTest('/')` 와 `fetchNewyearPageForTest('/en')` 을 받는다. 각 HTML 의 `[data-newyear-entry]` 요소의 `href` 로 다시 `fetchNewyearPageForTest(href)` 를 받는다.
- 관측 결과: 두 첫 화면이 200 이고 `[data-newyear-entry]` 가 하나씩 있다. 글은 ko 「2027 신년 운세 보기」, en 「See your 2027 New Year fortune」 이고 `href` 는 ko `/newyear`, en `/en/newyear` 다(release.json 스모크의 `expect_text` 와 같은 글). 그 주소의 응답이 200 이고 로그인 화면으로 가지 않으며(3xx 아님) HTML 에 `[data-ux-key="ux.newyear_screens.01.mode_year"]`·`[data-ux-key="ux.newyear_screens.01.year_field"]`·`[data-ux-key="ux.newyear_screens.01.submit"]` 가 있다. 입력 화면 HTML 에 `<meta name="robots" content="noindex…">` 가 있다(PRD 5절).

### TC-newyear-screens-006 띠별 공개 쪽 24개가 자바스크립트 없이 로그인 없이 200 으로 열리고 띠·2027·삼재·출생 해·hreflang·입구가 있다
verifies: AC-newyear-screens-006; oracle: integration

- 전제: slug 12개(`rat … pig`) × 경로 둘(`/newyear/ddi/<slug>`, `/en/newyear/ddi/<slug>`). 쿠키 없고 자바스크립트를 끈 요청.
- 동작: 24개마다 `fetchNewyearPageForTest(path, { javascript: false, cookie: null })` 를 받는다. 각 쪽의 `[data-ux-key="ux.newyear_screens.03.my_reading"]` 의 `href` 로 다시 받는다.
- 관측 결과: 24개 모두 200 이다. 보이는 글에 그 띠 이름(ko 「<띠>띠」, en 「<Animal> (<Romanized>)」, 예 「토끼띠」·「Rabbit (Tokki)」 꼴의 `newyearTexts(locale).ddiName`), 「2027」, 삼재 칩(`03.samjae_chip`)의 단계 글이 있다. 단계는 토끼·양·돼지만 ko 「날삼재」·en 「Nal-samjae (outgoing samjae)」 이고 나머지 아홉은 「삼재 아님」·「Not a samjae year」 다. `03.birth_years` 안의 숫자 목록이 1950~2027 가운데 `(y - 4) mod 12` 가 그 띠인 해를 오름차순으로 늘어놓은 것과 같다(쥐 1960·1972·1984·1996·2008·2020, 토끼 1951·1963·1975·1987·1999·2011·2023). HTML 과 `X-Robots-Tag` 머리글 어디에도 `noindex` 가 없다. ko 쪽에 `<link rel="alternate" hreflang="en" href="https://crossfate.test/en/newyear/ddi/<slug>">`, en 쪽에 `hreflang="ko"` 가 `https://crossfate.test/newyear/ddi/<slug>` 를 가리키는 줄이 있다. 입구 `href` 는 ko `/newyear`, en `/en/newyear` 이고 그 응답이 200 이며 `01.submit` 이 있다. 쪽마다 `newyearKitSlotsForTest(html)` 의 첫 자리(현판)가 1절 「띠와 키트 그림 짝」 의 그 띠 그림이다(`rabbit` 은 `zodiac-rabbit`, `goat` 는 `zodiac-sheep`). 없는 slug(`/newyear/ddi/cat`)는 404 다(ADR-0077 2.1). 그림을 막았을 때와 자리 크기·대체 글·`.glb` 는 TC-023 이 본다.

### TC-newyear-screens-007 영어 공유 결과 두 꼴과 영어 공개 쪽 12개에 세 설명이 있고 한글 문장이 없다
verifies: AC-newyear-screens-007; oracle: integration

- 전제: 영어 결과는 생년월일 토큰 `/en/newyear/r/811-goat` 와 태어난 해 토큰 `/en/newyear/r/goat` 의 서버 렌더(내 결과와 같은 부품, ADR-0077 2.4·2.9). 영어 공개 쪽 12개(`/en/newyear/ddi/<slug>`).
- 동작: 14개를 `fetchNewyearPageForTest(path, { javascript: false })` 로 받아 보이는 글을 모은다.
- 관측 결과: 결과 둘에는 「Tojeong Bigyeol is a Korean New Year fortune tradition」 으로 시작하는 문장이 있다. 14개 모두에 「Samjae is a Korean folk belief about three unlucky years.」 와 「Korean Seollal falls on February 7, 2027. Chinese New Year falls on February 6, 2027.」 이 있다(UX-02·03 3절). 14개 모두 보이는 글에서 한글 정규식이 한 번도 맞지 않는다(1절 공통 규칙, 띠·괘 이름은 로마자 표기라 뺄 것이 없다).

### TC-newyear-screens-015 띠별 공개 쪽이 그려질 때 공개 쪽·콘텐츠 보기 이벤트를, 입구를 누를 때 입구 이벤트를 보낸다
oracle: widget; observes: EVT-newyear-screens-01, EVT-newyear-screens-06, EVT-newyear-screens-07

- 전제: 동의한 상태의 `installGtagProbe`. 두 언어, slug `rabbit`·`rat`.
- 동작: `await NewyearDdiPage({ params: Promise.resolve({ locale, slug }) })` 가 낸 요소를 jsdom 에 그린다. `03.my_reading` 을 클릭한다.
- 관측 결과: 그릴 때 `ddi_page_view { lang }` 과 `newyear_content_view { surface: 'ddi_page', lang }` 이 한 번씩이다. 클릭에 `ddi_page_cta_click { lang }` 이 이동 전에 한 번 난다. 어느 매개변수에도 띠 slug·띠 이름이 없다. 동의하지 않은 상태로 다시 그리면 GA4 호출이 0번이다.

### TC-newyear-screens-017 운영 카카오톡 대화방에 보낸 공유 주소의 말풍선에 띠와 한 줄 총평 그림이 보인다
verifies: AC-newyear-screens-004; oracle: device_manual; web-path: /newyear/r/811-goat, /en/newyear/r/811-goat; phase: post_deploy

- 전제: 이 에픽이 운영(crossfate.app)에 배포됐다. 카카오 봇이 운영 주소의 og:image 를 긁어야 말풍선 그림이 생겨 미리보기 배포나 로컬 빌드로는 볼 수 없다(ADR-0077 Risks 둘째 줄).
- 동작: 휴대폰 카카오톡이 깔린 기기에서 운영 `/newyear` 에 생년월일(음력 1984-03-15)을 넣어 결과를 보고 「카카오톡으로 결과 보내기」 로 나와의 채팅에 보낸다. 같은 방에 `https://crossfate.app/en/newyear/r/811-goat` 를 붙여 넣어 보낸다.
- 관측 결과: 두 말풍선에 그림이 보이고 그림에 띠 한자·띠 이름·「2027 신년 운세」(en 「2027 New Year Fortune」)·한 줄 총평이 있으며 「1984」 가 없다. 말풍선을 눌러 연 쪽의 총평·띠가 보낸 사람 화면과 같다.

### TC-newyear-screens-018 공개 쪽 24개가 사이트맵에 모두 있고 입력·내 결과·공유 쪽은 사이트맵에 없이 noindex 다
verifies: AC-newyear-screens-006; oracle: integration

- 전제: 운영 주소 시험 값 `https://crossfate.test`.
- 동작: `listPublicPages()` 와 `buildSitemap()` 결과를 읽는다. `/newyear`·`/en/newyear`·`/newyear/me`·`/en/newyear/me`·`/newyear/r/811-goat`·`/en/newyear/r/goat` 를 `fetchNewyearPageForTest` 로 받는다. 24개 공개 쪽의 `<title>` 을 모은다.
- 관측 결과: `listPublicPages()` 에 `newyear_ddi:<slug>` 키가 12개, `DDI_SLUGS` 순서로 있다. 사이트맵에 `https://crossfate.test/newyear/ddi/<slug>` 와 `https://crossfate.test/en/newyear/ddi/<slug>` 24개가 모두 있다. 사이트맵에 `/newyear/me`·`/newyear/r/` 가 든 주소와 `/newyear`·`/en/newyear` 자체가 없다. 여섯 쪽 모두 robots meta 에 `noindex` 가 있다. 공개 쪽 제목 24개가 서로 모두 다르고 각 제목에 「2027」 과 그 띠 이름이 있다. ko 제목 12개는 정확히 「2027 <띠 이름>띠 운세와 삼재 · 교차운세」(예 「2027 쥐띠 운세와 삼재 · 교차운세」, UX-03 3절 검색 제목·ADR-0077 2.7)다. en 제목은 화면 명세에 꼴이 없어 정확한 글을 견주지 않는다.

### TC-newyear-screens-023 공개 쪽 24개와 두 언어의 입력·공유 결과 화면이 그림을 받기 전에도 글과 입구·버튼을 다 갖추고 그림 자리마다 크기·대체 글이 있으며 .glb 가 없다
verifies: AC-newyear-screens-003, AC-newyear-screens-006; oracle: integration

- 전제: 서른 쪽. 공개 쪽 24개(`/newyear/ddi/<slug>`, `/en/newyear/ddi/<slug>`), 입력 화면 둘(`/newyear`, `/en/newyear`), 공유로 연 결과 넷(`/newyear/r/811-goat`, `/en/newyear/r/811-goat`, `/newyear/r/goat`, `/en/newyear/r/goat`). 공유로 연 결과는 내 결과와 같은 결과 부품이고(ADR-0077 2.4·2.9) 서버 HTML 로 그려지는 결과 화면이라 이 TC 의 결과 화면 몫을 맡는다. 쿠키 없고 자바스크립트를 끈 요청.
- 동작: 쪽마다 `fetchNewyearPageForTest(path, { javascript: false, cookie: null })` 로 HTML 만 받고 그림은 받지 않는다(그림 요청을 막은 브라우저가 보는 문서). `newyearKitSlotsForTest(html)`·`newyearAssetUrlsForTest(html)` 을 읽는다. 따로 모든 자리의 `src` 를 `fetchNewyearAssetForTest(src)` 로 한 번씩 받는다.
- 관측 결과: 서른 쪽 모두 200 이고 그림 자리가 하나 이상이다. 모든 자리가 1절 「그림 자리 판정」 을 지난다(자리 크기와 `<img>` 의 `width`·`height` 가 같은 양의 정수, 그 언어로 된 비지 않은 `alt`, 그림 주소 꼴). 모든 쪽에서 1절 「`.glb` 0건 판정」 의 개수가 0 이다. 그림 주소는 모두 상태 200, `contentType` `image/webp` 이고 바이트가 비지 않는다. 글과 입구·버튼: 공개 쪽은 `h1`·`03.samjae_chip`·`03.birth_years`·`03.my_reading`, 입력 화면은 `01.year_field`·`01.submit`, 공유로 연 결과는 `02.summary`·`02.ddi_seal`·`02.samjae_chip`·`02.share_kakao`·`02.share_copy`·`02.cross_birth` 가 있고, 그 요소들은 어느 `[data-kit-slot]` 의 자손도 아니며 자신과 조상에 `hidden` 속성·`aria-hidden="true"` 가 없고 보이는 글이 비지 않는다. 자리 배치: 공개 쪽은 첫 자리가 그 띠 그림이고 `03.ddi_grid` 안 자리 12개의 `data-kit-asset` 이 띠 그림 12개를 하나씩 덮는다. 입력 화면 둘은 첫 자리가 `zodiac-sheep` 이고 `alt` 가 TC-022 의 머리 판 대체 글과 같다. 공유로 연 결과 넷은 첫 자리가 `zodiac-sheep`, `02.ddi_seal` 안 자리가 `zodiac-sheep`(토큰 띠 `goat`)이고, `811-goat` 는 `book-tojeong` 자리가 하나, `goat` 는 0개다.

### TC-newyear-screens-024 내 결과 화면과 공개 쪽에서 그림이 모두 실패해도 글과 버튼이 그대로이고 자리 크기가 바뀌지 않는다
verifies: AC-newyear-screens-006; oracle: widget

- 전제: 두 언어. 내 결과는 `renderNewyearMyResultForTest({ locale, stored })` 의 `default` 상태(S-lunar, Y-1984). 공개 쪽은 `await NewyearDdiPage({ params: Promise.resolve({ locale, slug: 'goat' }) })` 가 낸 요소(TC-015 와 같은 그리기, N절 다른 트랙과 맞출 곳 4). 전역 `fetch` 를 요청 주소를 적어 두는 대역으로 갈아 끼운다.
- 동작: 그린 뒤 `default` 를 기다리고, 문서의 모든 `<img>` 에 `error` 이벤트를 일으킨다(그림 요청이 막힌 경우). 그 뒤 화면을 다시 읽고 `02.months_more` 가 있으면 클릭한다.
- 관측 결과: `error` 이벤트 앞뒤로 `[data-kit-slot]` 의 수와 각 자리의 `style` `width`·`height`, `<img>` 의 `width`·`height`·`alt` 가 같고 1절 「그림 자리 판정」 을 지난다. 그림 실패 뒤에도 내 결과는 `data-newyear-state` 가 `default` 이고 `02.summary`·`02.ddi_seal`·`02.samjae_chip`·`02.share_kakao`·`02.share_copy`·`02.cross_birth` 가 있으며 글이 비지 않는다. S-lunar 는 `02.months_more` 클릭 뒤 달 글 12개가 보인다. 공개 쪽은 `03.my_reading`·`03.samjae_chip`·`03.birth_years` 가 그대로다. 어느 꼴이든 예외와 `console.error` 가 없고, 1절 「`.glb` 0건 판정」 의 개수(`fetch` 대역이 받은 주소와 문서의 주소)가 0 이다.

### TC-newyear-screens-026 첫 화면·입력·공개 쪽·공유 결과의 첫 응답에 로띠 주소가 없고 재생기와 로띠 파일이 용량 상한 안이다
verifies: AC-newyear-screens-006; oracle: integration

- 전제: 서른두 쪽. 첫 화면 둘(`/`, `/en`), 입력 화면 둘(`/newyear`, `/en/newyear`), 공개 쪽 24개, 공유로 연 결과 넷(`/newyear/r/811-goat`, `/en/newyear/r/811-goat`, `/newyear/r/goat`, `/en/newyear/r/goat`). 쿠키 없고 자바스크립트를 끈 요청.
- 동작: 쪽마다 `fetchNewyearPageForTest(path, { javascript: false, cookie: null })` 로 HTML 을 받고 `newyearAssetUrlsForTest(html)`·`newyearLottieSlotsForTest(html)` 을 읽는다. 따로 `newyearMotionBudgetForTest()` 와 `newyearMotionSrc()` 를 부른다.
- 관측 결과: 서른두 쪽 모두 200 이고, `newyearAssetUrlsForTest(html)` 의 주소 가운데 `NEWYEAR_MOTION_URL_PATTERN` 에 맞는 것이 0개이며 `newyearLottieSlotsForTest(html)` 이 빈 목록이다(로띠는 내 결과 `loading` 에서만 붙는다, ADR-0077 2.14). 1절 「`.glb` 0건 판정」 의 개수가 0 이다. `newyearMotionBudgetForTest()` 의 `budget` 이 `{ playerGzipBytes: 61440, animationBytes: 40960 }` 이고 `playerGzipBytes` 가 0 보다 크고 61440 이하, `animationBytes` 가 0 보다 크고 40960 이하다. `newyearMotionSrc()` 가 정규식 `^/newyear/motion/gfx-06\.json\?v=[^&#]+$` 에 맞는다.

## 3. ADR-0077 해당 절 원문

원본: Product `decisions/adr/0077-newyear-screens-routes-share-og.md`, git_blob `7dded9209cf37d238bfc841cb893040dc2ee5ce6`

### 2.1 라우트와 렌더(이 task 몫 행)

| 화면 | 앱 라우트 | 한국어 주소 | 영어 주소 | 렌더 | 색인 |
|---|---|---|---|---|---|
| 띠별 공개 쪽(UX-03) | `app/[locale]/newyear/ddi/[slug]/page.tsx` | `/newyear/ddi/<slug>` | `/en/newyear/ddi/<slug>` | 서버 렌더, `generateStaticParams` 12개 | 색인 |

- 켜지지 않은 언어와 띠별 공개 쪽의 모르는 slug 는 `notFound()` 로 404 다(UX-03 error 절 「없는 띠 주소는 사이트의 404 쪽으로 간다」).
- 공개 쪽 본문(띠 이름, 「2027」, 삼재 단계, 띠 글, 출생 해 목록, 「내 신년 운세 보기」 링크, 영어판 세 설명)은 서버 HTML 에 다 있다. 자바스크립트 없이 요청해도 본문이 있다(AC-newyear-screens-006). 클라이언트 부품은 이벤트 보내기(`TrackOnMount`) 뿐이다.

### 2.3 영어 설명(공개 쪽 몫)

- 영어 공개 쪽에는 삼재·설 둘과 토정비결 한 문장(입구 안내)을 둔다(AC-newyear-screens-007). 날짜 문구는 숫자를 코드에서 만들지 않고 문구에 적는다.

### 2.7 공개 쪽 24개와 색인

- ADR-0009 등록표에 종류 `newyear_ddi` 를 더한다. 항목 key 는 `newyear_ddi:<slug>`, `paths` 는 켜진 언어마다 `publicPath(locale, '/newyear/ddi/<slug>')` 다. 순서는 유형 32개 뒤, 약관 앞에 `DDI_SLUGS` 순서다. 이것으로 사이트맵 24개 주소, 언어판 서로 가리키는 hreflang 과 x-default(한국어판), 대표 주소, llms.txt 줄이 ADR-0009 장치에서 그대로 나온다(AC-newyear-screens-006). lastmod 는 내지 않는다(ADR-0009 규칙).
- 쪽마다 `generateMetadata` 가 `alternatesMetadata(page, locale)` 와 띠마다 다른 제목·설명(`newyearDdiPageTitle`·`newyearDdiPageDescription`)을 낸다. ko 제목 꼴은 UX-03 검색 제목대로 「2027 <띠 이름>띠 운세와 삼재 · 교차운세」, 설명은 「2027 정미년 <띠 이름>띠의 한 해 운세와 삼재 여부, <띠 이름>띠에 드는 해를 무료로 확인하세요.」 이고, en 은 「2027 <Rat (Jwi)> New Year Fortune and Samjae | Crossfate」 다. `publicPageTitle`·`publicPageHeading` 이 이 두 함수를 부른다.
- JSON-LD 는 ADR-0009 `webPageJsonLd` 하나(`WebPage`)를 단다. 이 쪽은 FAQ 를 보이지 않으므로 `faqItemsFor` 는 null 이고 `FAQPage` 를 달지 않는다.
- 출생 해 목록은 `ddiBirthYears(branch)` 가 1950~2027 가운데 `yearGanji(year).branch === branch` 인 해를 오름차순으로 낸다(PRD N절 「1950부터 2027까지」, 신년 계산 범위 안). 목록 아래에 「1~2월 초 출생은 입춘·설에 따라 앞 해 띠일 수 있어요」 문장을 붙인다. 삼재 단계는 `samjaeStage(branch, yearGanji(2027).branch)` 이고 토끼·양·돼지만 날삼재다.
- 「내 신년 운세 보기」 는 `publicPath(locale, '/newyear')` 링크다.
- 입력·내 결과·공유로 연 결과는 `metadata.robots = { index: false, follow: true }` 로 noindex 를 단다. 셋은 등록표 밖이라 사이트맵·llms.txt·hreflang 이 없다. robots.txt 의 Disallow 에는 더하지 않는다. 막으면 카카오 같은 링크 미리보기 봇이 공유 쪽의 og:image 를 읽지 못할 수 있어서다. 공유 쪽 주소가 noindex 를 읽혀 색인되지 않는 것으로 충분하다.

### 2.8 첫 화면 입구

- 기존 홈(`app/[locale]/page.tsx`)의 서비스 이름 아래에 `NewyearEntryBand` 한 줄을 더한다. 문구는 「2027 신년 운세 보기」·「See your 2027 New Year fortune」, 링크는 `publicPath(locale, '/newyear')` 다. UX 명세가 이 요소에 Key 를 두지 않아(UX-01 135줄) 시험 표지로 `data-newyear-entry=""` 를 단다(ADR-0009 `FAQ_DOM_ATTRS` 와 같은 꼴의 표지, UX Key 가 아니다). 기존 홈 문구와 순서는 바꾸지 않는다.
- 첫 화면 입구 줄(2.8)은 지금 홈 서체로 그리고 색만 `kr-*` 를 쓴다(2.13). 입구 줄에는 움직임이 없다(2.14).

### 2.10 지표 이벤트(공개 쪽 몫)

- 이 에픽 이벤트의 매개변수에 생년월일·태어난 해·괘 번호·띠 이름·운세 글을 넣지 않는다. 동의 전에는 어떤 이벤트도 보내지 않는다(ADR-0024).
- analytics-spec 세는 시점: EVT-01 `newyear_content_view` 는 띠별 공개 쪽이 그려질 때 `surface: ddi_page` 로 한 번. EVT-06 `ddi_page_view`(`lang`)는 공개 쪽 24개 가운데 하나가 그려질 때 한 번이고 띠는 매개변수에 넣지 않는다. EVT-07 `ddi_page_cta_click`(`lang`)은 입구(`[data-ux-key="ux.newyear_screens.03.my_reading"]`)를 누를 때 한 번이고 링크라 이동 전에 `trackEventThen` 으로 보낸다. 원본: `epics/newyear-screens/analytics-spec.md`, git_blob `12af0d8040eff98cb3e4d0594d1163cb346ad175`. 나머지 이벤트의 세는 시점은 `context/TASK-2.md` 4절이다.

### 2.11 그림 자리(공개 쪽 몫)

- 공개 쪽 현판은 그 띠 동물(120·192, `KitFigure(kitAssetOfBranch(branch), 384, eager)`), 「다른 띠 보기」 는 열두 동물(52·72, `KitFigure` × 12, 160, lazy. 폭 390 은 4×3, 폭 1280 은 3×4)이다. 앞 숫자가 폭 390, 뒤 숫자가 폭 1280 의 그림 크기다. 대체 글 자리는 현판 `ddi`, 다른 띠 칸 `grid` 다(`newyear.kit.alt.<자리>.<키트 이름>`). 낙관 한자는 `aria-hidden` 이다(UX-03 33줄).

### 7절 SEO 생성 책임과 운영

- 메타 제목·설명: 각 라우트의 `generateMetadata`(공개 쪽은 `newyearDdiPageTitle`·`newyearDdiPageDescription`).
- 대표 주소·hreflang: `alternatesMetadata`(ADR-0009), 공개 쪽만.
- OG: 공유 쪽은 `opengraph-image.tsx`, 공개 쪽은 사이트 기본 OG 그대로.
- schema.org: 공개 쪽은 `webPageJsonLd`(`WebPage`). FAQ 를 보이지 않아 `FAQPage` 는 없다.
- 사이트맵·robots.txt·llms.txt: `buildSitemap`·`buildRobots`·`buildLlmsTxt`(ADR-0009)가 등록표 `newyear_ddi` 항목에서 낸다. robots.txt 규칙은 바꾸지 않는다.
- noindex: 입력·내 결과·공유 쪽의 `metadata.robots`.
- 롤백: 이 에픽의 머지 커밋을 되돌린 뒤 S6 로 다시 배포한다(ADR-0043). D1 마이그레이션과 새 시크릿이 없어 되돌릴 데이터가 없다.
- 실패 관측: CIC-0001 실패는 PR 머지를 막는다. S6 스모크(release.json)가 첫 화면 입구 문구, 한국어·영어 띠별 공개 쪽이 열리는지 본다.
- 실행 환경: 기존 Cloudflare Workers + OpenNext 배포 그대로다. 환경값은 기존 `NEXT_PUBLIC_SITE_URL`, `GA4_MEASUREMENT_ID`(빌드), `KAKAO_JS_KEY`(Worker 시크릿)뿐이다.

## 4. release.json 스모크와 빌드

원본: Product `epics/newyear-screens/release.json`, git_blob `1f2d289dbf91cb34b534ad5a7d98589f019699b4`

```json
"build": {"command": "corepack pnpm --filter @crossfate/web release:build", "output_dir": "apps/web/.open-next", "cwd": "."},
"smoke": [
  {"path": "/", "tc": "TC-newyear-screens-001", "expect_text": "2027 신년 운세 보기"},
  {"path": "/newyear/ddi/rabbit", "tc": "TC-newyear-screens-006", "expect_text": "토끼"},
  {"path": "/en/newyear/ddi/rabbit", "tc": "TC-newyear-screens-006", "expect_text": "Rabbit"}
]
```

- 운영 빌드는 `release:build` 이고 `GA4_MEASUREMENT_ID` 를 빌드 때 받는다. 이 task 의 V 는 그 값이 없는 워커 머신에서도 도는 `corepack pnpm --filter @crossfate/web cf:build` 로 같은 OpenNext 산출물(`apps/web/.open-next`)을 만든다(task 4절).
- 웹 venture 검사: SEO 파일(메타·Open Graph·JSON-LD·sitemap·robots·llms.txt)과 바닥 법적 링크(`/privacy`·`/operator`)는 앞 에픽들이 이미 두었다. 이 task 는 등록표 항목을 더할 뿐이고, `aic-seo-static` 0건과 `aic-ui-lint` 0건으로 깨지지 않았음을 본다(INDEX N절 「웹 venture」 줄).
