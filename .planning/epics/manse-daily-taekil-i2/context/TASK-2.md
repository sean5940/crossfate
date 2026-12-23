# TASK-2 정본 사본

S4a 가 Product 정본에서 옮긴 사본이다. 정본이 바뀌면 이 사본이 낡는다. 아래 해시로 대조한다.

| 원본(Product) | git_blob |
|---|---|
| `decisions/adr/0081-date-tool-screens.md` 2.1·2.6·2.7·2.8절 | `0c013a0137cf4e37d4a935547a292478e60a6350` |
| `decisions/uxdr/0074-date-tool-screens-and-entries.md` 2절 | `0888d2dc10eb8d9f801c530ade41491230d7aff8` |
| `epics/manse-daily-taekil-i2/test-plan.md` 2절 TC-001·006·007·008·009·014·015 | `9d2871b44b0242a6b0d95b05f2149d023c88d90f` |
| `epics/manse-daily-taekil-i2/analytics-spec.md` 1·2절 | `2631969a0cf0672587321b6485958b501457363b` |
| `epics/manse-daily-taekil-i2/ux/screens/UX-manse-daily-taekil-i2-01.md`·`-02.md`·`-03.md` 1절 「검색」 | `0a51ffb6dce7e2ddd88a862ab78da680029db611`, `ac128df6676bf1410197836206d18a79ce1acae5`, `59e25d34d17619cf674a66632276d738c4e877da` |
| `epics/manse-daily-taekil-i2/release.json` | `ebf745ad51320b65a1e7338311803f3ef903e3fd` |

6절 시그니처와 CIC-0001 명령의 원문은 [TASK-0a.md](./TASK-0a.md) 1·4절이다. 시험의 공통 규칙과 표본 B1~B6 은 [TASK-0d.md](./TASK-0d.md) 1절이다.

## 1. ADR-0081 해당 절(원문)

### 2.1 주소와 언어

- 공개 주소는 `publicPath('ko', …)` 가 내는 `/manse`·`/iljin`·`/taekil` 이다(ADR-0009·0021). PRD 와 UX 의 `/ko/manse` 표기는 한국어판 화면을 뜻한다. `/ko/manse` 로 들어온 요청도 같은 화면을 그리고 대표 주소는 `/manse` 다. 입구·사이트맵·대표 주소는 모두 접두어 없는 주소를 쓴다.
- 영어를 비롯한 다른 언어의 라우트는 없다. `/en/manse` 는 404 다. 화면의 「English」 링크는 `/en` 이다.

### 2.6 입구

- 세 입구의 주소·이름·설명은 `DATE_TOOL_ENTRIES` 한 곳에 둔다. 첫 화면은 ADR-0078 `FEATURE_ENTRIES` 의 비어 있는 세 줄에 이 주소와 Key 를 채워 만세력·오늘의 일진·택일 순으로 그린다. `LOCALE_ROUTE_TABLE` 의 한국어에만 세 라우트를 더해 영어 첫 화면에는 나오지 않는다.
- 개인 결과에는 「이어서 보기」 제목 아래 `DateToolEntryList` 를 공유·다시 보기 줄보다 아래에 둔다. 한국어가 아니면 아무것도 그리지 않는다(UXDR-0074).
- 배포 순서: crossfate-s3-design-md 의 등록표와 부품이 이 에픽의 시작 커밋에 없으면 그때의 첫 화면에 `DateToolEntryList` 를 그대로 놓는다. 그 에픽이 뒤에 등록표를 들여올 때 이 목록을 지우고 세 줄을 채운다. 어느 순서든 기능마다 입구는 하나다.

### 2.7 지표

- 이벤트 여섯을 ADR-0024 이벤트 표에 더한다. 이름과 값은 analytics-spec 이 정본이다. 동의 전에는 GA4 를 부르지 않는다. 측정 ID 는 빌드 환경 변수 `GA4_MEASUREMENT_ID` 로 받는다.
- `date_tool_entry_view` 는 세 입구 가운데 하나라도 처음 보일 때 화면마다 한 번이다. 입구를 누르면 `date_tool_entry_click` 만 보내고 `home_card_click` 은 보내지 않는다. 입구는 `<a href>` 이고 ADR-0024 `trackEventThen` 으로 보낸 뒤 이동한다. 새 탭으로 여는 누름은 브라우저 기본 동작을 막지 않는다.
- ADR-0078 은 기능 입구가 이벤트를 보내지 않는다고 정했다. 이 결정은 만세력·일진·택일 세 입구에서만 그것을 바꾼다. 신년 입구는 그대로다.

### 2.8 검색 노출과 그림

- 세 주소는 요청 때 서버가 그리는 HTML 에 h1·한 문장·안내 글이 있어 검색 엔진이 본문을 읽는다.
- 공개 페이지 등록표(ADR-0009)에 종류 `date_tool` 을 더하고 `PAGE_KIND_LOCALES.date_tool` 은 `['ko']` 다(ADR-0076). 기존 라우트가 이 등록표로 `sitemap.xml` 과 `llms.txt` 를 만들고 `robots.txt` 는 바꾸지 않는다. 대표 주소도 등록표가 낸다. PRD 5절에 따라 hreflang 은 달지 않는다.
- 제목·설명·Open Graph 는 각 화면의 `generateMetadata` 가 UX 1절 글로 만들고 그림은 기존 기본 OG 그림이다. schema.org 는 기존 `webPageJsonLd` 의 WebPage 다. 화면에 묻고 답하기가 없어 FAQPage 는 넣지 않는다. 운영 주소는 빌드 때 `SDLC_SITE_URL` 에서 온다.

## 2. 입구의 자리와 문구(UXDR-0074 2절 원문)

- 한국어 첫 화면: 기존 기능 입구 목록 안에 만세력, 오늘의 일진, 택일 순서로 한 줄씩 더한다.
- 한국어 개인 결과 화면: 결과 글과 계산 기준 조각이 끝난 뒤 「이어서 보기」 제목 아래 같은 조각 셋을 둔다. 공유·다시 보기 줄보다 아래다.
- 조각 하나가 보통 링크(`<a href>`) 하나다. 높이 56, 이름 15px 굵게와 설명 13px, 배지·점·아이콘 없음.
- 영어 첫 화면과 영어 개인 결과 화면에는 두지 않는다.

| 기능 | 주소 | 이름 | 설명 | 첫 화면 Key | 개인 결과 Key |
|---|---|---|---|---|---|
| 만세력 | `/ko/manse` | 만세력 | 내 사주 네 기둥과 대운을 표로 봐요 | `feature_manseryeok` | `next_manseryeok` |
| 오늘의 일진 | `/ko/iljin` | 오늘의 일진 | 오늘이 내 일간과 어떤 날인지 봐요 | `feature_iljin` | `next_iljin` |
| 택일 | `/ko/taekil` | 택일 | 이사·혼인·개업·계약 날을 골라요 | `feature_taekil` | `next_taekil` |

- 입구 Key 는 그 요소가 놓인 화면의 Key 앞부분을 쓴다. 표에는 마지막 조각만 적었다. 이번 시안에 그 두 화면이 없어 화면 명세 4절에는 올리지 않는다. 구현 계획(S4a)이 앞부분을 붙인다.
- 입구를 볼 때와 누를 때 `date_tool_entry_view`·`date_tool_entry_click` 을 보낸다. `home_card_click` 은 보내지 않는다.

주소 칸의 `/ko/…` 는 한국어판 화면을 뜻한다. 실제 `href` 는 위 2.1 대로 `/manse`·`/iljin`·`/taekil` 이다.

## 3. 검색 글(화면 명세 1절 「검색」)

| 화면 | `<title>` | 설명 메타 |
|---|---|---|
| `/manse` | 만세력 · 교차운세 | 생년월일로 사주 네 기둥과 십신, 지장간, 오행 분포, 대운표를 쉬운 풀이와 함께 무료로 봐요. |
| `/iljin` | 오늘의 일진 · 교차운세 | 오늘의 일진과 음력 날짜를 보고, 내 일간과 어떤 관계인지 짧은 하루 글로 읽어요. 무료예요. |
| `/taekil` | 택일 · 교차운세 | 이사·혼인·개업·계약에 맞는 날을 내 생년월일로 고르고, 날마다 고른 까닭을 읽어요. 무료예요. |

셋 모두 자기 canonical 이고 noindex 가 없다. S6 스모크는 세 주소에서 차례로 「만세력」·「오늘의 일진」·「택일」 을 찾는다(release.json `smoke`).

## 4. 이벤트(analytics-spec 원문)

- EVT-manse-daily-taekil-i2-05 `date_tool_entry_view`. 매개변수: `place`. 세는 시점: 첫 화면이나 개인 결과 화면에서 세 입구 가운데 하나라도 뷰포트에 처음 보일 때 화면마다 한 번. 입구마다 따로 세지 않는다. 화면을 내려야 보일 수 있어 trigger 를 flow 로 둔다.
- EVT-manse-daily-taekil-i2-06 `date_tool_entry_click`. 매개변수: `place`, `tool`. 세는 시점: 입구를 누를 때마다. 이때 `home_card_click` 은 보내지 않는다. 세 화면 안에서 서로 오가는 링크는 입구가 아니라 보내지 않는다.
- 기존 동의 배너와 전송 장치(ADR-0024)를 그대로 쓴다. 동의 전에는 GA4 를 부르지 않고 거절하면 끝까지 보내지 않는다. 화면을 연 뒤 같은 화면에서 동의하면 기존 규칙대로 그 화면의 보기 이벤트가 한 번 나간다. 수락 버튼은 `[data-sdlc-consent=accept]` 다.

## 5. 이 task 의 TC(test-plan 2절 원문)

### TC-manse-daily-taekil-i2-001 한국어 첫 화면의 입구 셋이 각각 맞는 화면을 열고 영어 첫 화면에는 입구가 없다
verifies: AC-manse-daily-taekil-i2-001; oracle: integration

- 전제: 로그인하지 않은 새 문맥이다. 폭은 390x844 와 1280x800 이다.
- 동작: 폭마다 한국어 첫 화면을 열고 `[data-date-tool-entry]` 를 모은다. 기능마다 첫 화면을 다시 열어 그 입구를 누른다. 영어 첫 화면 `/en` 도 연다.
- 관측 결과:
  - 한국어 첫 화면에 `manse`·`iljin`·`taekil` 입구가 정확히 하나씩 보인다. 셋 모두 `<a>` 이고 `href` 경로가 `/manse`·`/iljin`·`/taekil` 이며 `target` 이 없다.
  - 누르면 같은 탭에서 그 주소가 열리고 `[data-date-tool]` 값이 누른 기능과 같다. 로그인 화면으로 가지 않는다.
  - 영어 첫 화면은 200 이고 `[data-date-tool-entry]` 와 세 주소로 가는 링크가 0개다.

### TC-manse-daily-taekil-i2-006 한 번 넣은 출생 입력으로 세 결과를 보고 주소·분석 요청·서버 저장소에 그 값이 없으며 새 탭은 비어 있다
verifies: AC-manse-daily-taekil-i2-006; oracle: integration

- 전제: 기준 시계, 폭 390x844, 분석 쿠키에 동의한 새 문맥이다. 이 TC 만 쓰는 로컬 D1 사본을 붙인 서버를 띄운다. 시작할 때 모든 테이블의 행 수를 적는다. 모든 요청의 메서드·주소·본문과 쪽 주소를 모은다.
- 동작:
  - `/manse` 에서 B1 을 넣고 결과를 본다. `01.link_iljin` 을 누르고, 그 화면에서 `02.link_taekil` 을 누른다. 택일에서 이사와 2027-01 을 골라 `03.submit` 을 누르고 까닭 하나를 펼친다.
  - `03.edit_input` 을 눌러 출생 입력을 B6 으로 고치고 결과를 본다. `03.link_manse` 를 누른다.
  - 같은 문맥에서 새 탭을 열어 세 주소를 차례로 연다.
- 관측 결과:
  - 일진 화면은 출생 입력을 다시 묻지 않고 바로 B1 의 결과를 보인다. 택일 화면은 `03.input_summary` 에 B1 이 채워져 있고 목적과 달만 고르면 결과가 나온다. 값은 엔진을 직접 부른 값과 같다.
  - 고친 뒤에는 택일과 만세력이 모두 B6 의 값이다.
  - 열린 쪽 주소에 질의와 조각이 없다.
  - 자기 서버로 간 GET 이 아닌 요청이 0건이다. 자기 서버 요청의 주소(`/_next/static/` 파일 이름은 뺀다)에 출생 입력과 고른 날짜가 0건이다.
  - gtag 기록이 하나 이상 있고 그 매개변수와 GA 요청의 쪽 주소·제목·이벤트 매개변수에 출생 입력과 고른 날짜가 0건이다. 찾는 꼴은 출생 해 네 자리, `YYYY-MM-DD`, `YYYYMMDD`, 시각 `14:00`·`11:30`, 성별 값, 출생지 이름, 고른 날의 세 꼴(`YYYY-MM-DD`·`YYYYMMDD`·「1월 17일」 꼴)이고 URL 인코딩을 푼 글에서도 찾는다. GA 가 스스로 만드는 난수·시각 칸은 뺀다.
  - 끝난 뒤 D1 의 모든 테이블 행 수가 시작할 때와 같다.
  - 새 탭의 세 화면은 `data-status` 가 `input` 이고 년·월·일·시각·출생지 칸이 비었으며 성별이 골라져 있지 않다.

### TC-manse-daily-taekil-i2-007 만세력과 일진 화면이 열 때와 결과를 볼 때 이벤트를 한 번씩 보내고 동의가 없으면 보내지 않는다
verifies: AC-manse-daily-taekil-i2-007; oracle: integration; observes: EVT-manse-daily-taekil-i2-01, EVT-manse-daily-taekil-i2-02

- 전제: 기준 시계, 폭 390x844. 동의한 문맥과 거절한 문맥이 있다. 화면마다 새 문맥이다.
- 동작: `/manse` 와 `/iljin` 마다 빈 생년월일로 「결과 보기」 를 누르고 이벤트를 센다. 그 뒤 B1 을 넣어 결과를 보고, 다시 B6 으로 고쳐 결과를 본다. 거절한 문맥에서도 같은 일을 한다.
- 관측 결과:
  - 동의한 문맥: 화면을 열면 `date_tool_open` 이 1건이고 매개변수가 `tool` 하나(`manse` 나 `iljin`)다. 입력 오류만 본 때는 `date_tool_result` 가 0건이다. B1 의 결과에서 `date_tool_result` 가 같은 `tool` 로 1건이고 B6 으로 고친 뒤에도 합이 1건이다.
  - 거절한 문맥: 결과는 똑같이 보이고 여섯 이벤트의 gtag 호출과 GA 수집 요청이 0건이다.

### TC-manse-daily-taekil-i2-008 세 주소가 자바스크립트 없이도 서로 다른 제목과 안내를 내고 색인과 사이트맵에 열려 있다
verifies: AC-manse-daily-taekil-i2-008; oracle: integration

- 전제: Node `fetch` 로 받는다. 쿠키가 없고 이동을 따라가지 않는다.
- 동작: `/manse`·`/iljin`·`/taekil` 과 사이트맵, robots.txt 를 받는다. `/ko/manse`·`/ko/iljin`·`/ko/taekil` 도 받는다.
- 관측 결과:
  - 세 주소가 200 이다. `<title>` 이 차례로 「만세력 · 교차운세」, 「오늘의 일진 · 교차운세」, 「택일 · 교차운세」 다.
  - 설명 메타와 `<h1>` 이 비어 있지 않고 셋이 서로 다르다. `<h1>` 은 쪽마다 하나다.
  - 본문의 `page_lead` 와 안내 항목이 비어 있지 않다. 안내 항목은 만세력 `guide_pillars`·`guide_luck`·`guide_words`, 일진 `guide_day`·`guide_relation`·`guide_text`, 택일 `guide_pick`·`guide_reason`·`guide_rule` 이다. 본문에 release.json 스모크가 찾는 「만세력」·「오늘의 일진」·「택일」 이 각각 있다.
  - robots 메타와 `X-Robots-Tag` 에 `noindex` 가 없고 robots.txt 가 세 주소를 막지 않는다.
  - canonical 이 하나이고 자기 주소다. `/ko/` 가 붙은 주소가 200 을 내면 canonical 은 접두어 없는 주소다.
  - `<link rel="alternate" hreflang>` 이 0개다.
  - 사이트맵에 세 주소가 한 번씩 있고 canonical 과 글자까지 같다.

### TC-manse-daily-taekil-i2-009 한국어 개인 결과 화면의 입구 셋이 각각 맞는 화면을 열고 영어 개인 결과에는 입구가 없다
verifies: AC-manse-daily-taekil-i2-001; oracle: integration

- 전제: 한국어와 영어 개인 결과가 하나씩 열리도록 시험용 D1 에 고정 기록을 넣었다. 로그인하지 않은 새 문맥이고 폭은 390x844 와 1280x800 이다.
- 동작: 폭마다 한국어 개인 결과를 열어 `[data-date-tool-entry]` 를 모은다. 기능마다 결과를 다시 열어 그 입구를 누른다. 영어 개인 결과도 연다.
- 관측 결과:
  - 한국어 결과에 세 기능의 입구가 정확히 하나씩 보인다. 셋 모두 `<a>` 이고 `href` 경로가 `/manse`·`/iljin`·`/taekil` 이며 질의가 없다.
  - 누르면 그 화면이 로그인 요구 없이 열리고 `data-status` 가 `input` 이며 출생 입력 칸이 비어 있다. 개인 결과의 생년월일을 옮겨 오지 않는다(PRD N절).
  - 영어 결과는 결과 본문이 보이고 `[data-date-tool-entry]` 와 세 주소로 가는 링크가 0개다.

### TC-manse-daily-taekil-i2-014 첫 화면과 개인 결과의 입구가 보일 때와 누를 때 이벤트를 한 번씩 보내고 home_card_click 과 동의 없는 전송이 없다
verifies: AC-manse-daily-taekil-i2-007; oracle: integration; observes: EVT-manse-daily-taekil-i2-05, EVT-manse-daily-taekil-i2-06

- 전제: 폭 390x844. 한국어 첫 화면과 한국어 개인 결과(TC-009 의 고정 기록)를 쓴다. 화면과 기능의 짝마다 새 문맥이고 동의한 문맥과 거절한 문맥이 있다.
- 동작: 화면을 열어 입구 셋을 뷰포트에 들였다가 벗어나고 다시 들인다. 기능 하나의 입구를 누르고 새 화면이 뜰 때까지 기다린다. 기능 셋을 되풀이한다.
- 관측 결과:
  - 동의한 문맥: `date_tool_entry_view` 가 `{ place }` 로 1건이다. `place` 는 첫 화면 `home`, 개인 결과 `result` 다. 누르면 `date_tool_entry_click` 이 `{ place, tool }` 로 1건이고 `tool` 이 누른 기능이다. `home_card_click` 은 0건이다. 옮겨 간 화면의 `date_tool_open` 이 같은 `tool` 로 1건이다.
  - 거절한 문맥: 이동은 똑같이 되고 여섯 이벤트의 gtag 호출과 GA 수집 요청이 0건이다.

### TC-manse-daily-taekil-i2-015 영어를 쓰는 브라우저와 로봇이 세 주소를 열어도 다른 주소로 옮기지 않고 한국어 화면을 받는다
verifies: AC-manse-daily-taekil-i2-008; oracle: integration

- 전제: Node `fetch` 로 받고 이동을 따라가지 않는다. 요청 갈래는 둘이다. 하나는 `Accept-Language: en-US,en;q=0.9` 이고 쿠키가 없다. 다른 하나는 앱의 언어 고르기로 영어를 골라 얻은 쿠키를 싣는다.
- 동작: 갈래마다 `/manse`·`/iljin`·`/taekil` 을 받는다. `/en/manse`·`/en/iljin`·`/en/taekil` 도 받는다.
- 관측 결과:
  - 두 갈래 모두 세 주소가 200 이고 `Location` 머리글이 없다. `<html lang>` 이 `ko` 이고 `<title>` 이 TC-008 과 같다.
  - 세 화면의 `lang_en` 링크가 `/en` 을 가리킨다.
  - `/en/` 이 붙은 세 주소는 404 다.
