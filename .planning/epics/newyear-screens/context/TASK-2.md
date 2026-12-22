# context TASK-2 — 정본 사본

S4b 워커는 Product 를 읽지 못한다. 그래서 이 task 가 따르는 설계 원문을 옮겨 둔다. 원문과 다르면 원문이 이긴다.

- 시그니처: `context/TASK-0a.md` 1절(ADR-0077 6절)
- Source 와 다른 곳: `impl/TASK-0a.md` 확인표
- 화면 문구·Key·배치: brief.md 4.1(UX-01)·4.2(UX-02)
- 한국 판 색·부품: 4.8(DESIGN.md 사본)
- 공통 규칙·기준 표본: `context/TASK-0d.md` 2절

## 1. AC 원문

원본: Product `epics/newyear-screens/prd.md`, git_blob `22836ec81123544a9cb69d485ee905a6d44ef7c2`

- AC-newyear-screens-001: 로그인하지 않은 브라우저로 /ko 와 /en 첫 화면마다 신년 운세 입구를 클릭하면 입력 화면이 열리고, 그 화면에서 태어난 해 하나만 넣고 결과 보기를 실행하면 다른 칸을 채우라는 요구 없이 결과 화면이 그려진다.
- AC-newyear-screens-002: 빈 입력, 없는 날짜(양력 2월 30일·음력 13월), 2027년보다 늦은 출생, 신년 계산이 지원하지 않는 해를 두 언어의 입력 화면에서 하나씩 넣고 결과 보기를 실행하면 예외·빈 화면 없이 입력 화면에 머물고, 넣은 값이 그대로 남은 채 고칠 칸 옆에 그 언어로 된 까닭 문구가 보인다.
- AC-newyear-screens-003: (원문은 `context/TASK-1.md` 1절) 결과 화면의 글이 신년 계산과 글자까지 같고 머리 양·띠 동물·옛 책 그림이 그 자리에 있다.
- AC-newyear-screens-004: 기준 표본마다 결과 화면에서 공유 주소를 만들어 쿠키 없는 새 브라우저로 접속하면 주소 문자열과 미리보기 그림 주소와 그림 속 글자에 넣은 생년월일·태어난 해의 숫자가 없고, 화면에는 공유한 사람이 본 총평(태어난 해만이면 띠 글)·띠·삼재 단계가 글자까지 같게 그려지며, 페이지의 미리보기 그림 표시(og:image)가 띠 이름과 한 줄 총평이 든 그림을 가리킨다.
- AC-newyear-screens-005: 카카오 JavaScript SDK 를 불러오지 못하게 막은 브라우저와 웹 공유를 지원하지 않는 브라우저에서 결과 화면의 공유 버튼을 클릭하면 예외 없이 주소 복사 수단이 보이고, 그것을 실행하면 클립보드에 AC-newyear-screens-004 꼴의 공유 주소가 들고 복사됐다는 문구가 그 언어로 보인다.
- AC-newyear-screens-006: (원문은 `context/TASK-0d.md` 1절) 그림·로띠 요청을 막은 브라우저와 동작 줄이기를 켠 브라우저에서 글과 버튼이 보이고 로띠 자리에 정지 그림이 보이며 `.glb` 요청이 0건이다.
- AC-newyear-screens-007: (원문은 `context/TASK-1.md` 1절) 영어 결과에 세 설명이 있고 한글 문장이 0개다.
- AC-newyear-screens-008: 두 언어의 결과 화면(생년월일 입력과 태어난 해 입력, 공유 주소로 연 결과)마다 결과 아래의 개인 운세 입구를 클릭하면 같은 언어의 개인 운세 화면(/ko/birth 나 /en/birth)이 열린다.

## 2. TC 원문

원본: Product `epics/newyear-screens/test-plan.md`, git_blob `93a333e6d2ef72618c303f027cde9404caa13a63`

### TC-newyear-screens-002 받을 수 없는 입력 넷이 두 언어 입력 화면에서 예외 없이 머물고 넣은 값을 둔 채 칸 옆에 까닭을 보인다
verifies: AC-newyear-screens-002; oracle: widget

- 전제: `NewyearForm` 을 ko·en 으로 그린다. `submit` 은 실제 `submitNewyearForTest` 이고 `next/navigation` 의 `useRouter().push` 를 대역으로 둔다.
- 동작: 언어마다 아래 여섯 입력을 하나씩 넣고 `01.submit` 을 클릭한다. (가) 태어난 해만 고르고 빈 칸 (나) 생년월일 모드에서 모든 칸 빈 칸 (다) 양력 2026년 2월 30일 (라) 음력 2000년 13월 1일 (마) 태어난 해 2028(태어난 해만 모드)과 양력 2028-01-01 (바) 태어난 해 1939. 같은 입력으로 `submitNewyearForTest` 도 직접 부른다.
- 관측 결과: 어느 경우든 `push` 가 불리지 않고 `console.error` 가 0번이며 폼이 그대로 남는다. 넣은 칸 값이 넣은 그대로다. `[data-ux-key="ux.newyear_screens.01.field_error"]` 가 고칠 칸의 `data-field` 로 보인다: (가)(나) `year`, (다) `day`, (라) `month`, (마)(바) `year`. 문구는 ko (가)(나) 「태어난 해를 넣어 주세요.」, (다)(라) 「이 달에는 그런 날이 없어요. 날짜를 다시 확인해 주세요.」, (마) 「2027년까지 태어난 분만 볼 수 있어요.」, (바) 「1940년부터 2027년 사이의 해만 볼 수 있어요.」 이고 en 은 「Please enter your birth year.」·「That date doesn't exist in this month. Please check the date.」·「Only birth years up to 2027 are supported.」·「Only years from 1940 to 2027 are supported.」 다(UX-01 3절, 지원 밖 숫자는 ADR-0077 2.2·6절). 직접 부른 `submitNewyearForTest` 는 던지지 않고 `{ ok: false }` 이며 `errors` 가 (가)(나) `empty`, (다)(라) `invalid_date`, (마) `birth_after_target`, (바) `year_out_of_range` 다.

### TC-newyear-screens-004 공유 주소와 미리보기 주소에 생년월일이 없고 쿠키 없는 새 요청이 같은 총평·띠·삼재와 띠·한 줄 총평 미리보기를 받는다
verifies: AC-newyear-screens-004; oracle: integration

- 전제: 1절 기준 표본 전부, 두 언어. 표본마다 `submitNewyearForTest` 의 `view` 를 「공유한 사람이 본 결과」 로 둔다.
- 동작: `view.shareToken` 으로 `newyearShareUrl(locale, token)`·`newyearOgImageUrl(locale, token)` 을 만든다. 공유 주소의 경로로 `fetchNewyearPageForTest(path, { cookie: null })` 를 받고, HTML 의 `<meta property="og:image">` 주소를 읽는다. `newyearOgElementForTest(locale, token)` 의 글을 모은다.
- 관측 결과: 토큰이 정규식 `^([1-8][1-6][1-3]-)?(rat|ox|tiger|rabbit|dragon|snake|horse|goat|monkey|rooster|dog|pig)$` 에 맞고, 생년월일 표본은 괘 키가 있고 태어난 해 표본은 없다. 띠 slug 는 `view.ddi.ipchun` 의 띠다. 공유 주소는 `https://crossfate.test` + (ko `/newyear/r/<token>`, en `/en/newyear/r/<token>`) 와 같고 `?`·`#` 가 없다. 공유 주소와 og:image 주소(쿼리 포함)에는 모든 표본(Y-2027 포함)의 네 자리 출생 해 글자가 없다. 미리보기 그림 글에는 출생 해가 2027 이 아닌 표본의 네 자리 출생 해 글자가 없다. Y-2027 은 1절 「출생 해 글자 없음」 대조대로 그림 글을 글자로 견주지 않고, 토큰이 Y-1991 의 토큰(`goat`)과 같고 `newyearOgElementForTest(locale, token)` 의 그림 글이 Y-1991 의 것과 같은지 본다. 응답이 200 이고 `noindex` 가 있다. `[data-ux-key="ux.newyear_screens.02.summary"]` 의 글이 생년월일 표본은 `view.tojeong.overview`, 태어난 해 표본은 `view.ddiText` 와 같다. `02.ddi_seal` 이 하나이고 `view.ddi.ipchun` 의 지지 한자와 띠 이름(`newyearTexts(locale).ddiName`)을 보이며 `02.samjae_chip` 의 글이 공유한 사람 화면의 입춘 기준 삼재 칩 글과 같다. og:image 주소의 경로가 `<공유 경로>/opengraph-image` 로 끝난다. 그림 글은 띠 한자·띠 이름, ko 「2027 신년 운세」(en 「2027 New Year Fortune」), `oneLineSummary(공유한 사람의 총평 또는 띠 글, ONE_LINE_SUMMARY_MAX[locale])`, ko 「교차운세」(en 「Crossfate」) 로만 이뤄진다.

### TC-newyear-screens-005 카카오 SDK 를 못 불러오고 웹 공유도 없는 브라우저에서 공유 버튼이 주소 복사로 바뀌고 복사하면 그 언어로 알린다
verifies: AC-newyear-screens-005; oracle: widget

- 전제: 두 언어, 생년월일 표본 S-lunar 와 태어난 해 표본 Y-1984 의 `view`. 두 환경을 둔다. (가) `kakaoKey` 는 `KAKAO_TEST_JS_KEY` 이지만 카카오 SDK `<script>` 가 error 이벤트로 끝나고 `window.Kakao` 가 없다. (나) `kakaoKey: null`. 두 환경 모두 `navigator.share` 가 없고 `navigator.clipboard.writeText` 는 받은 값을 적어 두는 대역이다.
- 동작: `renderNewyearResultForTest({ locale, view, kakaoKey })` 로 그린다. `02.share_kakao`(주 버튼)를 클릭한다. 다시 그려 `02.share_copy`(보조)를 클릭한다. 따로 `pickShareMethod` 를 `ready` 아닌 상태와 `hasWebShare` false·true, `ready` 상태로 부른다.
- 관측 결과: 주 버튼의 `data-share-method` 가 `copy` 이고 글이 ko 「결과 주소 복사하기」, en 「Copy result link」 다. 클릭에 예외와 `console.error` 가 없다. 두 클릭 모두 `writeText` 가 한 번 불리고 그 값이 `newyearShareUrl(locale, view.shareToken)` 이며 TC-004 의 토큰 정규식과 「출생 해 글자 없음」 을 지난다. `role="status"` 요소에 ko 「주소를 복사했어요」, en 「Link copied」 가 보인다. `pickShareMethod` 는 `ready` 아니고 웹 공유 없음이면 `copy`, `ready` 아니고 웹 공유 있음이면 `web_share`, `ready` 면 `kakao` 다.

### TC-newyear-screens-008 세 결과(생년월일·태어난 해·공유로 연 결과)의 개인 운세 입구가 두 언어마다 같은 언어의 /birth 로 간다
verifies: AC-newyear-screens-008; oracle: widget

- 전제: 두 언어, S-lunar·Y-1984 의 `view`. 공유로 연 결과는 `buildSharedNewyearView(locale, '811-goat')`·`buildSharedNewyearView(locale, 'goat')` 의 값.
- 동작: 여섯 꼴을 `renderNewyearResultForTest({ locale, view, shared })` 로 그리고 `[data-ux-key="ux.newyear_screens.02.cross_birth"]` 를 클릭한다.
- 관측 결과: 여섯 모두 결과 글(`02.summary`)보다 문서 순서가 뒤인 곳에 `02.cross_birth` 가 하나 있다. `href` 가 ko `/birth`, en `/en/birth` 이고 `birthPagePath(locale)` 와 같다. 클릭에 예외가 없고 기본 이동이 막히지 않는다(`defaultPrevented` 가 아니거나, 이벤트를 먼저 보낸 뒤 같은 `href` 로 옮긴다, ADR-0024 `trackEventThen`).

### TC-newyear-screens-009 태어난 해만 넣고 결과 보기를 누르면 다른 칸 요구 없이 내 결과가 그려진다
verifies: AC-newyear-screens-001; oracle: widget

- 전제: `NewyearForm` 을 ko·en 으로 그린다. `submit` 은 `submitNewyearForTest`, `router.push` 는 대역, `sessionStorage` 는 jsdom 기본.
- 동작: `01.mode_year` 를 클릭하고 `01.year_field` 에 「1984」 를 넣어 `01.submit` 을 클릭한다. 적힌 `sessionStorage[NEWYEAR_INPUT_STORAGE_KEY]` 를 읽어 `renderNewyearMyResultForTest({ locale, stored })` 로 결과를 그리고 기다린다.
- 관측 결과: 태어난 해만 모드에서 `01.month_field`·`01.day_field`·`01.calendar_solar`·`01.leap_month` 가 없다. 클릭 뒤 `01.field_error` 가 0개이고 `push` 가 `newyearMyResultPath(locale)`(ko `/newyear/me`, en `/en/newyear/me`)로 한 번 불린다. 저장 값이 `{ mode: 'year', year: '1984' }` 다. 결과의 최상위 `data-newyear-state` 가 `default` 이고 `02.summary` 가 `newyearTexts(locale).ddiYearReading(0, 2027, <단계>, false).yearText` 와 같다.

### TC-newyear-screens-010 결과 화면이 화면 값의 글을 그대로 그리고 태어난 해만이면 총평·열두 달 대신 토정비결 안내를 보인다
verifies: AC-newyear-screens-003; oracle: widget

- 전제: 두 언어, 표본 S-lunar·S-before-ipchun·S-rabbit·Y-1984·Y-1991 의 `view`(TC-003 과 같은 방법으로 만든다).
- 동작: `renderNewyearResultForTest({ locale, view })` 로 그리고 `02.months_more` 가 있으면 클릭해 열두 달을 편다.
- 관측 결과: 생년월일 표본: `02.summary` 글이 `view.tojeong.overview` 와 같고, 편 뒤 달 글 12개가 `view.tojeong.months` 와 순서대로 같다. `02.ddi_seal` 의 수는 두 기준 띠가 같으면 하나, 갈리면 둘이다(UXDR-0070, UX-02 1절·4절). S-lunar·S-rabbit 은 패가 하나이고 그 띠의 지지 한자와 띠 이름(`newyearTexts(locale).ddiName`)을 보이며 패 아래 글이 ko 「입춘·설 기준」, en 「By Ipchun and Seollal」 이고, 띠 같음 줄이 ko 「입춘 기준과 설 기준 모두 <띠 이름>띠예요.」(S-lunar 는 「입춘 기준과 설 기준 모두 쥐띠예요.」), en 「You are a <띠 이름> by both Ipchun and Seollal.」(S-lunar 는 「You are a Rat (Jwi) by both Ipchun and Seollal.」) 꼴로 보인다. S-before-ipchun 은 패가 둘이고 문서 순서대로 입춘 기준 뱀·설 기준 말의 지지 한자와 띠 이름을 보이며 패 아래 글이 ko 「입춘 기준」·「설 기준」, en 「By Ipchun (start of spring)」·「By Seollal」 이고 `view.splitText` 가 보이며 띠 같음 줄은 없다. `02.samjae_chip` 글이 단계 글이고 `view.samjaeText`·`ddiText`·`basisText`·`disclaimer` 가 보이는 글에 그대로 있다. 태어난 해 표본: `02.summary` 가 `view.ddiText` 와 같고 `02.ddi_seal` 이 하나이며 `02.months_more` 와 달 글이 없다. ko 「생년월일을 넣으면 토정비결로 한 해 총평과 열두 달도 볼 수 있어요.」·「1~2월 초에 태어났다면 앞 해 띠일 수 있어요.」, en 「Add your full birth date to see the Tojeong Bigyeol overview and all twelve months.」 가 보인다. 어느 표본이든 `view.disclaimer` 가 보인다.

### TC-newyear-screens-011 미리보기 그림이 1200×630 PNG 로 나오고 깨진 토큰은 페이지가 오류 상태, 그림이 404 다
verifies: AC-newyear-screens-004; oracle: widget

- 전제: 토큰 `811-goat`·`goat`·`143-rat` 와 깨진 토큰 `999-goat`(괘 키 밖)·`811-cat`(slug 밖)·`811`·`` (빈), 두 언어.
- 동작: `fetchNewyearOgImageForTest(locale, token)`, `newyearOgElementForTest(locale, token)` 을 부른다. 빈 토큰을 뺀 깨진 토큰 셋(`999-goat`·`811-cat`·`811`)은 `fetchNewyearPageForTest(newyearSharePath(locale, token))` 로 공유 쪽도 받는다. 빈 토큰은 `[token]` 구간과 맞지 않아 공유 쪽 라우트가 없으므로(ADR-0077 2.1 표) 페이지를 받지 않고 그림과 JSX 만 본다. 따로 `oneLineSummary` 에 「가. 나.」·마침표 없는 70자 글·첫 문장이 40자인 글을 `max` 34·60 으로 넣는다.
- 관측 결과: 맞는 토큰은 상태 200, `contentType` 이 `image/png`, 1200×630 이다. 그림 글에 띠 한자(`811-goat`·`goat` 는 「未」, `143-rat` 은 「子」)와 띠 이름이 있고, 그 밖의 숫자 덩어리는 「2027」 과 `oneLineSummary` 가 낸 한 줄 총평 안의 숫자뿐이다. 깨진 토큰 넷(빈 토큰 포함)의 그림은 404 이고 `newyearOgElementForTest` 는 null 이다. 빈 토큰을 뺀 깨진 토큰 셋의 공유 쪽은 404 가 아니라 200 이고 최상위 `data-newyear-state="error"`, 글 ko 「결과를 펼치지 못했어요」(en 「We couldn't open this result」), `[data-ux-key="ux.newyear_screens.02.retry_input"]` 의 `href` 가 `newyearInputPath(locale)` 이며 `noindex` 가 있다(ADR-0077 2.1). `oneLineSummary` 는 첫 문장(「가.」)까지만 내고, `max` 를 넘으면 앞 `max` 자 뒤에 「…」 하나를 붙인다. `ONE_LINE_SUMMARY_MAX` 는 `{ ko: 34, en: 60 }` 이다.

### TC-newyear-screens-012 결과를 셈하는 동안 서버가 입력을 어디에도 쓰지 않고 로그에 생년월일이 없다
verifies: AC-newyear-screens-004; oracle: integration

- 전제: 1절 기준 표본 전부와 TC-002 의 오류 입력 여섯, 두 언어.
- 동작: `newyearServerWritesForTest(async () => { 모든 입력으로 submitNewyearForTest 를 부르고, 나온 토큰마다 공유 쪽과 미리보기 그림을 받는다 })` 를 돈다. 따로 같은 언어마다 Y-2027 하나만 넣은 실행과 Y-1991 하나만 넣은 실행을 같은 꼴로 한 번씩 더 돈다.
- 관측 결과: 모든 실행에서 `storeWrites` 가 0 이다. 전체 실행의 `logLines` 어느 줄에도 출생 해가 2027 이 아닌 표본의 네 자리 출생 해와 `YYYY-MM-DD`·`YYYY/MM/DD`·`YYYYMMDD` 꼴의 출생일이 없다. Y-2027 은 1절 「출생 해 글자 없음」 대조대로 「2027」 을 글자로 찾지 않고, Y-2027 만 돈 실행의 `logLines` 에서 「2027」 이 나온 횟수가 Y-1991 만 돈 실행의 `logLines` 에서 나온 횟수와 같은지 본다(둘은 토큰 `goat` 가 같아 출생 해를 남기지 않으면 횟수가 같다). REQ-newyear-screens-003 「서버에 남기지 않는다」, ADR-0077 2.2.

### TC-newyear-screens-013 동의한 방문자의 입력·내 결과 화면이 입력·결과 이벤트를 한 번씩 정한 매개변수로 보내고 동의 전에는 보내지 않는다
oracle: widget; observes: EVT-newyear-screens-01, EVT-newyear-screens-02, EVT-newyear-screens-03

- 전제: `installGtagProbe` 로 GA4 호출을 모은다. 두 경우를 둔다. (가) 분석 쿠키 동의를 수락한 상태 (나) 동의하지 않은 상태. 두 언어, 표본 S-lunar·Y-1984.
- 동작: `NewyearForm` 을 그리고 칸에 글자를 넣어 다시 그려지게 한다. `renderNewyearMyResultForTest` 로 표본마다 `default` 상태를 그리고, `IntersectionObserver` 대역으로 열두 달 영역을 화면에 들인다. 따로 `stored: null`(error)·`online: false`(offline) 상태를 그린다.
- 관측 결과: (가) 입력 화면 첫 그리기에 `newyear_form_view { lang }` 과 `tojeong_form_view {}` 가 한 번씩이다. 내 결과 `default` 에 `newyear_result_view { lang, input }`(S-lunar `birth_date`, Y-1984 `birth_year`), `newyear_content_view { surface: 'result', lang }`, `ddi_result_view { samjae, basis_split }`(입춘 기준 단계, `'false'`)가 한 번씩이고 생년월일 표본만 `tojeong_result_view { year: 2027, calendar_input: 'lunar' }` 과 열두 달이 들어올 때 `tojeong_month_view {}` 가 한 번 더 난다. error·offline·loading 상태에서는 위 이벤트가 하나도 없다. 모든 이벤트의 매개변수 키가 ADR-0077 6절 `AnalyticsEventParamMap` 의 키와 같고, 값에 출생 해·괘 키·띠 slug·띠 이름·운세 글이 없다. (나) GA4 호출이 0번이다.

### TC-newyear-screens-014 공유 버튼과 개인 운세 입구가 보일 때와 누를 때 이벤트를 kind·method·lang 으로 한 번씩 보낸다
oracle: widget; observes: EVT-newyear-screens-04, EVT-newyear-screens-05, EVT-newyear-screens-09, EVT-newyear-screens-10

- 전제: 동의한 상태의 `installGtagProbe`. 두 언어, S-lunar(`kind: 'tojeong'`)와 Y-1984(`kind: 'ddi'`) 의 `view`. 공유 환경 셋: (가) `withKakaoKeyForTest` 와 `captureOutgoingShares(window, { kakao: true })` 로 카카오가 `ready` (나) 카카오 없음, `navigator.share` 가 끝나는 대역 (다) 카카오 없음, `navigator.share` 가 `AbortError` 로 거부되는 대역 (라) 둘 다 없음.
- 동작: `renderNewyearResultForTest` 로 그리고 `IntersectionObserver` 대역으로 `02.share_kakao`·`02.cross_birth` 를 화면에 들인다(두 번). 환경마다 `02.share_kakao` 를 클릭하고 `02.share_copy` 를 클릭한다. `02.cross_birth` 를 클릭한다.
- 관측 결과: `newyear_share_view { kind, lang }`·`newyear_cross_view { kind, lang }` 가 한 번씩이다. `newyear_share` 는 (가) 주 버튼 `method: 'kakao'` 이고 `captureOutgoingShares` 가 공유 주소 `newyearShareUrl(locale, token)` 을 받았다, (나) `web_share`, (다) 주 버튼 이벤트가 없고 복사로 넘어가지 않는다, (라) `copy` 다. 보조 버튼은 늘 `copy` 다. `newyear_cross_click { kind, lang }` 이 이동 전에 한 번 난다. `kind` 는 S-lunar `tojeong`, Y-1984 `ddi` 다. 매개변수 값에 출생 해·괘 키·띠 이름이 없다.

### TC-newyear-screens-016 공유 주소로 연 결과가 공유 열기·콘텐츠 보기 이벤트를 보내고 깨진 토큰과 형제 에픽 이벤트는 보내지 않는다
oracle: widget; observes: EVT-newyear-screens-08, EVT-newyear-screens-01

- 전제: 동의한 상태의 `installGtagProbe`. 두 언어, 토큰 `811-goat`·`goat`·`999-goat`.
- 동작: `await NewyearSharedPage({ params: Promise.resolve({ locale, token }) })` 가 낸 요소를 jsdom 에 그린다.
- 관측 결과: 맞는 토큰은 `newyear_shared_open { lang }` 과 `newyear_content_view { surface: 'result', lang }` 이 한 번씩이고 `newyear_result_view`·`tojeong_result_view`·`tojeong_month_view`·`ddi_result_view` 는 없다(analytics-spec EVT-03·N절). 매개변수에 토큰·괘 키·띠 slug 가 없다. `999-goat` 는 error 상태이고 이벤트가 하나도 없다.

### TC-newyear-screens-019 영어 내 결과(생년월일·태어난 해)에 세 설명이 있고 한글 문장이 없다
verifies: AC-newyear-screens-007; oracle: widget

- 전제: en, S-lunar·S-before-ipchun·Y-1984 의 `submitNewyearForTest('en', …)` `view`.
- 동작: `renderNewyearResultForTest({ locale: 'en', view })` 로 그리고 열두 달을 편다. 보이는 글을 모은다.
- 관측 결과: 세 꼴 모두 「Tojeong Bigyeol is a Korean New Year fortune tradition」 으로 시작하는 문장, 「Samjae is a Korean folk belief about three unlucky years.」, 「Korean Seollal falls on February 7, 2027. Chinese New Year falls on February 6, 2027.」 이 있다. 보이는 글에 한글 정규식이 한 번도 맞지 않는다. 띠 이름은 `Rat (Jwi)` 꼴(영어 이름 + 괄호 안 로마자)이다.

### TC-newyear-screens-020 내 결과 화면이 저장된 입력과 연결에 따라 loading·default·error·offline 을 내고 다시 입력·다시 시도로 이어진다
verifies: AC-newyear-screens-001; oracle: widget

- 전제: 두 언어. `renderNewyearMyResultForTest` 에 네 꼴을 준다. (가) `stored` 가 Y-1984, `submit` 이 풀리지 않는 약속 (나) `stored` 가 Y-1984, 실제 `submitNewyearForTest` (다) `stored: null` (라) `stored` 가 Y-1984, `online: false`. (마) `stored` 가 Y-1984, `submit` 이 `TypeError('Failed to fetch')` 로 거부.
- 동작: 그리고 기다린다. (라)(마)에서 `02.retry_load` 를 클릭한다(두 번째 `submit` 은 실제 함수, `online: true`).
- 관측 결과: 최상위 `data-newyear-state` 가 (가) `loading`, (나) `default`, (다) `error`, (라)(마) `offline` 이다. (가) 에 「운세를 펼치고 있어요」 가 스크린리더 알림(`role="status"` 나 `aria-live`)으로 있다. (다) 의 `02.retry_input` 이 `newyearInputPath(locale)` 로 간다. (라)(마) 에 ko 「연결되면 다시 시도해 주세요. 넣은 생년월일은 이 기기에만 남아 있어요.」(en 「Please try again once you're connected.」) 가 보이고 `02.retry_load` 클릭 뒤 `default` 가 된다. 어느 꼴이든 예외와 `console.error` 가 없다.

### TC-newyear-screens-022 기준 표본마다 결과 화면 머리는 양, 띠 패는 그 표본 띠 동물, 생년월일 결과만 옛 책 그림이다
verifies: AC-newyear-screens-003; oracle: widget

- 전제: 1절 기준 표본 전부, 두 언어. 표본마다 `submitNewyearForTest(locale, input)` 의 `view`(TC-003 과 같다).
- 동작: `renderNewyearResultForTest({ locale, view })` 로 그리고 `[data-kit-slot]` 을 문서 순서대로 모은다.
- 관측 결과: 첫 자리(머리 판)의 `data-kit-asset` 이 `zodiac-sheep` 이고 `alt` 가 ko 「받침 위에 선 점토 양, 2027 양의 해」, en 「A clay goat standing on a round base, for the 2027 Year of the Goat」 다(UX-02 3절). `02.ddi_seal` 마다 그 안에 그림 자리가 하나 있고 그 `data-kit-asset` 이 그 패가 보이는 띠(입춘·설 기준 카드의 지지 번호)를 1절 「띠와 키트 그림 짝」 으로 바꾼 값이다. S-goat·Y-1991 은 `zodiac-sheep`, S-rabbit·Y-1987 은 `zodiac-rabbit`, S-pig·Y-1983 은 `zodiac-pig`, Y-1984 는 `zodiac-rat` 이고, S-before-ipchun 은 두 패가 `zodiac-snake`·`zodiac-horse` 다. `view.ddi.split` 이 false 인 표본은 `02.ddi_seal` 이 하나라 띠 그림 자리도 하나다(UXDR-0070 띠 하나 규칙). 띠 패 그림의 `alt` 에 그 띠 이름 글자(1절 표, en 은 소문자 비교)가 든다. 생년월일 표본은 `book-tojeong` 자리가 정확히 하나이고 그 `alt` 가 ko 「노란 표지를 붉은 실로 엮은 토정비결 옛 책」, en 「An old Tojeong Bigyeol book with a yellow cover bound in red thread」 다. 태어난 해 표본은 `book-tojeong` 자리가 0개다. 어느 표본이든 키트 이름 13개 밖의 `data-kit-asset` 이 없다. 낙관(지지 한자)은 그림 자리가 아니라 `aria-hidden` 글이라 이 TC 가 세지 않는다.

### TC-newyear-screens-025 내 결과 기다림의 로띠 자리가 동작 줄이기·실패·멈춤에서 정지 그림으로 남고 결과는 로띠를 기다리지 않는다
verifies: AC-newyear-screens-006; oracle: widget

- 전제: 두 언어. `vi.useFakeTimers()` 로 시간을 시험이 민다. 전역 `fetch` 는 받은 주소를 적어 두는 대역이고 `newyearMotionSrc()` 주소에는 작은 로띠 JSON 을 준다. 다섯 꼴을 `renderNewyearLoadingForTest` 로 만든다. (가) `reducedMotion: true`, `player: 'ok'`, `resolveAfterMs: 3000` (나) `reducedMotion: false`, `player: 'ok'`, `resolveAfterMs: 500` (다) `player: 'ok'`, `resolveAfterMs: 3000` (라) `player: 'fail'`, `resolveAfterMs: 3000` (마) `player: 'hang'`, `resolveAfterMs: 8000`. 따로 (바) `player: 'hang'`, `resolveAfterMs: 3000`.
- 동작: `element` 를 그린다. 시간을 0ms, 400ms, 1500ms, 2900ms, 6500ms(마만), 결과 시각 + 50ms 에 멈춰 화면과 `playerImports()` 를 읽는다.
- 관측 결과: 결과가 오기 전 모든 꼴에서 최상위 `data-newyear-state` 가 `loading` 이고 기다림 문구(ko 「운세를 펼치고 있어요」, en 은 UX-02 3절 값)가 `role="status"` 나 `aria-live` 요소로 있다. 로띠 자리가 있으면 `[data-lottie-slot="GFX-06"]` 하나뿐이고 `style` 이 `width: 240px`·`height: 160px`, `aria-hidden="true"` 이며 그 안에 인라인 `<svg>` 가 있고 기다림 문구는 그 자리의 자손이 아니다. 꼴마다: (가) `data-lottie-state` 가 결과 전 내내 `reduced`, `<svg>` 가 보이고(`hidden`·`display: none` 아님) `playerImports()` 가 0, `fetch` 대역이 받은 `/newyear/motion/` 주소가 0 이다. (나) 400ms 에 `playerImports()` 0, 결과 뒤에도 0 이고 `/newyear/motion/` 요청이 0 이다(1초 안에 온 결과는 재생기를 받지 않는다). (다) 400ms 에 `playerImports()` 0, 1500ms 에 1, 2900ms 에 `data-lottie-state` 가 `playing` 이다. (라) 2900ms 에 `data-lottie-state` 가 `failed` 이고 `<svg>` 가 보이며 `playerImports()` 가 1 이다(다시 시도하지 않는다). (마) 6500ms 에 `data-lottie-state` 가 `failed` 이고 `<svg>` 가 보이며 `data-newyear-state` 는 아직 `loading` 이다. 모든 꼴에서 결과 시각 + 50ms 에 `data-newyear-state` 가 `default` 이고 `02.summary`·`02.share_kakao`·`02.cross_birth` 가 있으며 `[data-lottie-slot]` 이 0개다. (바) 재생기 약속이 끝나지 않았어도 3050ms 에 `default` 다(결과가 로띠를 기다리지 않는다). 어느 꼴이든 `playerImports()` 가 1 을 넘지 않고 예외가 없으며, 1절 「`.glb` 0건 판정」 의 개수가 0 이다.

## 3. ADR-0077 해당 절 원문

원본: Product `decisions/adr/0077-newyear-screens-routes-share-og.md`, git_blob `7dded9209cf37d238bfc841cb893040dc2ee5ce6`

### 2.1 라우트와 렌더(이 task 몫 행)

| 화면 | 앱 라우트 | 한국어 주소 | 영어 주소 | 렌더 | 색인 |
|---|---|---|---|---|---|
| 입력(UX-01) | `app/[locale]/newyear/page.tsx` | `/newyear` | `/en/newyear` | 서버 컴포넌트 틀 + 클라이언트 폼 `NewyearForm` | noindex |
| 내 결과(UX-02) | `app/[locale]/newyear/me/page.tsx` | `/newyear/me` | `/en/newyear/me` | 서버 컴포넌트 틀 + 클라이언트 `NewyearMyResult` | noindex |
| 공유로 연 결과(UX-02 같은 꼴) | `app/[locale]/newyear/r/[token]/page.tsx` | `/newyear/r/<token>` | `/en/newyear/r/<token>` | 서버 렌더(토큰만으로 그린다. 깨진 토큰은 UX-02 error 상태) | noindex |
| 공유 미리보기 | `app/[locale]/newyear/r/[token]/opengraph-image.tsx` | `/newyear/r/<token>/opengraph-image` | `/en/newyear/r/<token>/opengraph-image` | `ImageResponse` 1200×630 PNG | - |

- 켜지지 않은 언어는 `notFound()` 로 404 다.
- 공유로 연 결과의 토큰이 깨졌거나 그 토큰으로 결과를 그리지 못하면 404 로 보내지 않고 같은 라우트가 UX-02 error 상태를 그린다. 머리 판 아래 「결과를 펼치지 못했어요」 제목과 설명, 주 버튼 「다시 입력하기」(`02.retry_input`, 입력 화면으로 replace)다. 응답 상태는 200 이고 `robots noindex` 는 그대로라 색인되지 않는다. 404 로 두면 Next 의 `not-found` 경계가 그려 UX-02 머리 판과 언어별 문구를 받지 못한다. 이 상태에서는 지표 이벤트를 보내지 않는다(analytics-spec EVT-01·EVT-08).
- `/ko/newyear…` 로 들어온 요청은 ADR-0074 2.4 의 기존 처리를 그대로 따른다.

### 2.2 끝 두 항목(내 결과)

- 입력 성공 뒤 폼은 입력을 브라우저 `sessionStorage` 의 `NEWYEAR_INPUT_STORAGE_KEY` 에 두고 `/newyear/me` 로 옮긴다. 내 결과 화면은 그 값을 읽어 같은 서버 액션을 다시 부르고 상태를 넷으로 낸다. 부르는 동안 `loading`, 성공이면 `default`, 저장된 입력이 없거나 서버 오류면 `error`(「다시 입력하기」), `navigator.onLine === false` 이거나 요청이 네트워크 오류로 실패하면 `offline`(「다시 시도하기」, 「넣은 생년월일은 이 기기에만 남아 있어요」)이다(UX-02 상태 매트릭스). 입력은 주소에 싣지 않는다.

### 2.3 영어 설명(이 task 몫)

- 영어 세 설명(토정비결, 삼재가 민속이라는 것, 한국 설 February 7, 2027 과 중국 설 February 6, 2027)은 `newyear.explain.*` 세 문장이다(Source 에서는 `apps/web/i18n/en/newyear.json`). 영어 결과 화면에는 셋 다 둔다(AC-newyear-screens-007). 날짜 문구는 숫자를 코드에서 만들지 않고 문구에 적는다.
- 화면 문구는 `newyear.*` 아래다. 다른 언어 파일은 기존 규칙(ADR-0021)대로 채운다. 그 언어는 닫혀 있어 404 라 보이지 않는다.

### 2.4 공유로 연 결과

- 공유로 연 결과 아래에도 개인 운세 입구(`/birth`)와 공유 버튼이 있다(AC-newyear-screens-008).
- `parseShareToken` 이 null 이면 페이지는 `NewyearResultError` 로 UX-02 error 상태를 그린다(2.1). 미리보기 그림(`opengraph-image`)만 그릴 그림이 없어 404 다.

### 2.5 미리보기 그림(OG)

- `app/[locale]/newyear/r/[token]/opengraph-image.tsx` 가 `size = { width: 1200, height: 630 }`, `contentType = 'image/png'` 로 `newyearOgElement(...)` 를 `ImageResponse` 에 넘긴다. Next 가 공유 페이지의 `og:image` 를 이 경로로 단다. 모든 글자는 토큰에서 나오고 요청의 다른 값을 읽지 않는다.
- 그림 속 글은 띠 패(지지 한자 `子丑寅卯辰巳午未申酉戌亥` 가운데 하나 + 띠 이름), 「2027 신년 운세」(en 「2027 New Year Fortune」), 한 줄 총평, 서비스 이름 「교차운세」(en 「Crossfate」)다(UX-02 OG 절). 생년월일·태어난 해 숫자는 없다.
- 짜임은 밝은 판 조각보 하나다(UX-02 OG 절, UXDR-0070). 왼쪽 `kr-chija` 조각에 그 띠의 키트 동물과 낙관과 띠 이름, 오른쪽 위 `kr-yeonjjok` 조각에 「2027 신년 운세」(`kr-ottchil` 글), 그 아래 `kr-saemosi` 조각에 한 줄 총평(`kr-ottchil` 글), 맨 아래 `kr-changho` 줄에 「교차운세」(`kr-ottchil` 글)를 둔다. 조각 사이는 2px `kr-seam-day` 솔기이고 모서리는 0, 그림자는 없다. 자개 띠·자개 머리 판은 OG 에 넣지 않는다. 그림은 치자 조각 위에만 둔다.
- 그림은 `kitOgDataUri(asset)` 의 data URI `img` 로 넣는다. 그림 옆 낙관은 지지 한자 한 글자를 `kr-hongwha` 네모(모서리 2)에 `kr-mosi` 글로 그린다.
- 글꼴: 낙관 한자는 Noto Serif KR 700 지지 12자 부분집합 ttf(`KR_SEAL_TTF_PATH`)를 `ImageResponse` 의 `fonts` 로 넘긴다. 나머지 글은 기존 OG 그림(ADR-0029·0051)이 쓰는 글꼴을 그대로 쓴다. 색은 `KR_COLORS` 에서 읽고 OG 파일에 색 값을 글자로 적지 않는다.

### 2.6 공유 버튼(카카오 → 웹 공유 → 주소 복사)

- 결과 화면의 주 버튼은 새 클라이언트 부품 `NewyearShareActions` 다. `useKakaoShare(kakaoKey)` 가 `ready` 면 `kakaoShareArgs({ url, title, imageUrl })` 로 카카오톡 공유를 내고 `method: 'kakao'` 다. `ready` 가 아니면(키 없음, SDK 를 못 불러옴, `init` 실패) `navigator.share` 가 있으면 웹 공유(`web_share`), 그것도 없으면 주 버튼 문구를 「결과 주소 복사하기」 로 바꾸고 누르면 복사(`copy`)한다. 보조 버튼 「주소 복사하기」 는 늘 복사다. 복사 뒤 「주소를 복사했어요」(en 「Link copied」)를 `role="status"` 로 보인다(AC-newyear-screens-005, UX-02 33줄). 웹 공유를 사용자가 취소하면(`AbortError`) 이벤트를 보내지 않고 다른 수단으로 넘어가지 않는다.
- `kakaoKey` 는 서버 컴포넌트가 `kakaoJsKey()` 로 읽어 prop 으로 넘긴다.
- `title` 은 「2027 신년 운세 · <띠 이름>」(en 「2027 New Year Fortune · <띠 이름>」), `imageUrl` 은 공유 미리보기 절대 주소, `url` 은 공유 절대 주소다.

### 2.9 UX Key

UX Key 는 keys.md 의 26개 그대로 `data-ux-key` 속성으로 단다. 값은 `uxkey:` 를 뗀 `ux.newyear_screens.NN.<name>` 이다. 공유로 연 결과는 내 결과와 같은 부품이라 02 의 Key 를 그대로 단다. 오류 문구(`01.field_error`)는 칸마다 하나씩이고 `data-field` 에 `year`·`month`·`day` 를 단다.

### 2.10 지표 이벤트 보내기

- 이 에픽 열 이벤트는 analytics-spec 그대로다. 매개변수에 생년월일·태어난 해·괘 번호·띠 이름·운세 글을 넣지 않는다.
- 형제 에픽 이벤트 넷도 같은 화면이 보낸다. 입력 화면이 처음 그려질 때 `tojeong_form_view`, 생년월일 결과가 처음 그려질 때 `tojeong_result_view`(`year`, `calendar_input`), 열두 달 영역이 처음 화면에 들어올 때 `tojeong_month_view`(생년월일 결과만, ADR-0027 `TrackOnFirstView`), 결과(두 입력 모두)가 처음 그려질 때 `ddi_result_view`(`samjae` 입춘 기준 단계, `basis_split`).
- 동의 전에는 어떤 이벤트도 보내지 않는다(ADR-0024). 동의 배너 수락 버튼은 기존 `data-sdlc-consent="accept"` 다.

### 2.14 움직임(이 task 몫: LottieWait·NewyearMyResult)

- 자리: 로띠는 내 결과의 `loading` 상태 한 곳(GFX-06 「조각 잇기」, 240×160, 2.8초 되풀이)뿐이다. 공유로 연 결과는 서버가 바로 그려 `loading` 이 없다. 입력 화면(01)·공개 쪽(03)·첫 화면 입구 줄·OG 에는 움직임이 없다. 결과가 처음 그려질 때 낙관(그 결과의 지지 한자)이 찍히는 움직임은 CSS 한 번이다(TASK-1 레이아웃). 공유 버튼 보자기 싸기는 넣지 않는다. 한 화면에 동시에 도는 움직임은 하나다.
- 재생기: `lottie-web` 의 가벼운 판 `lottie-web/build/player/lottie_light`(SVG 그리기만 담은 판, MIT)를 쓴다. 크기 상한을 넘으면 다음 후보로 바꾸지 않고 이 ADR 을 고치는 확인 요청을 연다.
- 필요할 때만 받기: 재생기와 JSON 은 서버 HTML·첫 화면 번들에 들지 않는다. `LottieWait` 부품이 `loading` 상태로 붙은 뒤 `useEffect` 안에서만 `import('lottie-web/build/player/lottie_light')` 와 JSON `fetch` 를 시작한다. 이 동적 가져오기는 `components/newyear/LottieWait.tsx` 한 곳에만 있고 다른 신년 파일은 `lottie-web` 을 가져오지 않는다(단위 시험). 동작 줄이기(`matchMedia('(prefers-reduced-motion: reduce)')`)가 맞으면 가져오기를 시작하지 않는다. 결과가 1초 안에 오면 기다림 조각이 보이지 않고 재생기도 받지 않는다(가져오기를 `loading` 이 1초 넘게 이어질 때 시작한다).
- 용량 상한: 재생기 청크 gzip 60KB 이하, `gfx-06.json` 원본 40KB 이하. 첫 화면(`/`, `/en`)·입력 화면·공개 쪽·공유로 연 결과의 처음 응답과 그 HTML 이 가리키는 자산에 로띠 재생기·`gfx-06.json` 이 0건이다.
- 정지 그림과 실패: `LottieWait` 는 처음부터 240×160 자리를 잡고 정지 그림(다섯 조각이 다 이어진 끝 장면, 인라인 SVG)을 그린다. 재생기와 JSON 이 다 오고 첫 장면이 그려진 뒤에만 정지 그림을 숨긴다. 가져오기·`fetch`·`loadAnimation` 이 실패하거나 5초 안에 끝나지 않으면 정지 그림 그대로 두고 다시 시도하지 않는다. 결과가 오면 `NewyearMyResult` 가 `default` 로 바뀌면서 `LottieWait` 가 떨어지고 `destroy()` 로 멈춘다. 결과 그리기는 재생기·JSON 을 기다리지 않는다. 장식이라 `aria-hidden` 이다. 로띠 요청을 막은 브라우저도 정지 그림을 본다.
- 낙관 CSS: 결과 띠 패의 낙관에 `data-seal-stamp=""` 를 단다. 공유로 연 결과(서버가 그림)도 처음 그려질 때 한 번 돈다.

### 7절 단위 시험(이 task 몫)

- `pickShareMethod`, `lottie-web` 가져오기가 신년 소스에서 `LottieWait.tsx` 한 곳뿐이고 그것이 동적 `import()` 인지, `renderNewyearLoadingForTest` 로 동작 줄이기·재생기 실패·멈춤에서 정지 그림이 남고 재생기 가져오기 수가 0(동작 줄이기)인지, 결과가 `startAfterMs` 안에 오면 가져오기 수가 0 인지, 결과가 온 순간 상태가 `default` 로 바뀌는지, `newyearMotionBudgetForTest` 가 상한 안인지. CIC-0001 은 test 가 build 앞이라 재생기 크기는 설치된 `lottie-web/build/player/lottie_light.js` 를 gzip 해 잰다. `startAfterMs`·5초 넘김은 vitest 가짜 타이머로 일으킨다.

## 4. 지표 이벤트 세는 시점 원문(analytics-spec)

원본: Product `epics/newyear-screens/analytics-spec.md`, git_blob `12af0d8040eff98cb3e4d0594d1163cb346ad175`

- EVT-01 `newyear_content_view`(`surface`·`lang`): 내 결과(`/newyear/me`)가 `default` 상태로 처음 그려질 때, 공유 주소로 연 결과(`/newyear/r/<token>`)가 처음 그려질 때(둘 다 `surface: result`), 띠별 공개 쪽이 그려질 때(`surface: ddi_page`) 한 번씩. 입력 오류·`error`(공유 주소의 깨진 토큰 포함)·`offline` 상태에서는 보내지 않는다. GA4 전환이다.
- EVT-02 `newyear_form_view`(`lang`): 입력 화면이 처음 그려질 때 한 번. 같은 때 형제 에픽 `tojeong_form_view`(매개변수 없음)도 보낸다.
- EVT-03 `newyear_result_view`(`lang`, `input`): 입력 화면에서 넘어온 내 결과가 `default` 상태로 처음 그려질 때 한 번. 공유 주소로 연 결과에서는 보내지 않는다.
- EVT-04 `newyear_share_view`(`kind`, `lang`): 공유 주 버튼(`[data-ux-key="ux.newyear_screens.02.share_kakao"]`)이 화면에 처음 들어올 때 한 번(ADR-0027 `TrackOnFirstView`). 내 결과와 공유로 연 결과 모두에서 난다. `kind` 는 생년월일 결과와 괘 키가 있는 공유 쪽은 `tojeong`, 태어난 해 결과와 띠만 있는 공유 쪽은 `ddi` 다.
- EVT-05 `newyear_share`(`kind`, `method`, `lang`): 카카오톡 공유를 부른 때, 웹 공유가 끝난 때(사용자가 취소한 `AbortError` 는 빼고), 클립보드 복사가 된 때마다. 주 버튼이 주소 복사로 바뀐 경우와 보조 「주소 복사하기」 는 `copy` 다.
- EVT-08 `newyear_shared_open`(`lang`): 공유로 연 결과(토큰이 맞아 결과가 `default` 로 그려질 때. 깨진 토큰의 error 상태에서는 보내지 않는다)가 처음 그려질 때 한 번. 토큰은 매개변수에 넣지 않는다. 같은 때 EVT-01(`surface: result`)도 난다.
- EVT-09 `newyear_cross_view`(`kind`, `lang`): 개인 운세 입구(`[data-ux-key="ux.newyear_screens.02.cross_birth"]`)가 화면에 처음 들어올 때 한 번. 내 결과와 공유로 연 결과 모두에서 난다.
- EVT-10 `newyear_cross_click`(`kind`, `lang`): 입구를 누를 때 한 번. 같은 언어의 `/birth` 로 가는 링크라 이동 전에 `trackEventThen` 으로 보낸다.
- 형제 에픽 넷: `tojeong_form_view`(입력 화면 첫 그리기), `tojeong_result_view`(생년월일 결과 첫 그리기, `year`·`calendar_input`), `tojeong_month_view`(열두 달 영역이 처음 화면에 들어올 때, 생년월일 결과만), `ddi_result_view`(두 입력의 결과 첫 그리기, `samjae` 는 입춘 기준 단계, `basis_split`). 공유로 연 결과에서는 넷 다 보내지 않는다.
- 동의: GA4 는 분석 쿠키 동의 뒤에만 부르고 거절하면 끝까지 부르지 않는다(ADR-0024). 동의 전에 그려진 화면의 load 이벤트는 동의 뒤 다시 보내지 않는다(기존 `TrackOnMount` 동작 그대로).

## 5. 카카오 도우미를 Source 에 처음 두는 길

계획 세션이 Source 에서 확인했다. ADR-0077 2.6 은 ADR-0060 이 들였다고 적었지만 Source 에 없다(`context/TASK-0a.md` 3절).

- 지금 있는 것: `components/ShareBar.tsx` 가 `window.Kakao` 가 있을 때만 카카오 버튼을 그리고 `Kakao.Share.sendScrap({ requestUrl })` 을 부른다. SDK 를 부르는 코드와 키가 없다. 시험 대역 `captureOutgoingShares` 는 `Kakao.Share.sendScrap/sendDefault` 를 가로챈다(TASK-0a 가 선택 인자 `{ kakao }` 를 더했다).
- 이 task 가 둘 것:
  - `useKakaoShare(kakaoKey)`: 키가 없으면 SDK 를 부르지 않고 `ready` 가 아니다. 키가 있으면 SDK 2.7.9 를 한 번만 부르고 `Kakao.init(key)` 가 되면 `ready` 다. 스크립트 error·`init` 실패는 `ready` 아님이다.
  - `kakaoShareArgs({ url, title, imageUrl })`: `Kakao.Share` 에 넘길 인자.
  - `kakaoJsKey()`: 서버에서 Worker 키(`KAKAO_JS_KEY`)를 읽고, 없으면 `null` 이다.
- 키는 Source·Worker 설정에 아직 없다. 키 등록과 Worker 시크릿 설정은 S6·운영자 몫이다. 시험은 `KAKAO_TEST_JS_KEY` 와 대역만 쓴다.
