# context/TASK-1: TC-002·003·004·011 원문과 ADR-0078 2.1·2.2·2.3·2.5·2.6 사본

원본과 해시(입력 매니페스트의 `git_blob`):

- Product `epics/crossfate-s3-design-md/test-plan.md` `83c2f7cc17b4849fe8dfe3892916fcd919a901a2`
- Product `decisions/adr/0078-jogakbo-tokens-santong-scene.md` `33a85b0ff929cdaf07698d6ec0819c12932d6224`
- Product `epics/crossfate-s3-design-md/ux/screens/UX-crossfate-s3-design-md-01.md` `6bd371284c1830de609165b02aed1271fbebe126`(요지는 `../brief.md` 4.1)
- Product `DESIGN.md` `d99660b09f5e640c61c77ba922583ada84d5db70`(사본은 `../brief.md` 4.5)

6절 시그니처와 2.4(말 길이 시험 판)는 `TASK-0a.md` 에 있다.

## TC 원문

### TC-crossfate-s3-design-md-002 두 판의 토큰 색이 DESIGN.md v5 와 같고 대비 쌍이 기준을 넘으며 대비 계산 함수가 WCAG 식과 같다
verifies: AC-crossfate-s3-design-md-001; oracle: widget

- 전제:
  - Vitest(node)다. `apps/web/lib/design/kr-tokens.ts` 의 `KR_TOKENS`·`KR_RADIUS`·`KR_FONT`·`CONTRAST_PAIRS`·`contrastRatio`·`krCssVariables` 와 신년 `apps/web/lib/newyear/kr-tokens.ts` 의 `KR_COLORS` 를 불러온다.
  - 시험 파일에 셋을 따로 둔다. WCAG 2.2 상대 휘도 식을 적은 `expectedRatio`, DESIGN.md v5 「한국 판」 색 역할 표와 「한국 판 다크 쌍」 표를 옮긴 판별 색 표, 대비 쌍 기대표 A·B(N절 판단 2)다.
- 동작: 다섯을 한다.
  - `contrastRatio` 를 알려진 값으로 부른다.
  - `KR_TOKENS.light`·`KR_TOKENS.dark` 를 판별 색 표와 견준다.
  - `CONTRAST_PAIRS` 와 기대표 B 의 쌍을 그 판의 `KR_TOKENS` 값으로 잰다.
  - `krCssVariables('light')`·`krCssVariables('dark')` 의 결과를 읽는다.
  - `KR_RADIUS`·`KR_FONT`·`KR_COLORS` 를 읽는다.
- 관측 결과:
  - `contrastRatio('#000000', '#ffffff')` 가 21(소수 둘째 자리까지)이고 같은 색끼리 1 이다. 인자 순서를 바꿔도 같은 값이다. 무작위 색 쌍 100개에서 `expectedRatio` 와의 차가 0.01 이하다.
  - 두 판 각각 `KR_TOKENS` 의 색이 모두 판별 색 표의 hex 와 같다(대소문자 무시). 표에 없는 키가 없고 표의 키가 모두 있다. `kr-hongwha` 는 두 판 모두 `#b8546a` 다.
  - 두 판 모두 기대표 A 의 쌍이 `CONTRAST_PAIRS` 에 같은 `min`·`role` 로 있다.
  - `CONTRAST_PAIRS` 의 모든 쌍과 기대표 B 의 모든 쌍을 그 판 값으로 `expectedRatio` 로 재면 `min` 이상이다. 글자 쌍(`role: text`)의 `min` 은 4.5, 경계·포커스·오류 쌍은 3 이상이다.
  - `KR_RADIUS.button` 이 4 이고 `KR_RADIUS.patch` 가 0 이다. `KR_FONT.heading` 이 `Hahmlet`, `KR_FONT.body` 가 `Gothic A1` 이다.
  - `krCssVariables(theme)` 이 그 판 `KR_TOKENS` 의 색마다 `--kr-<이름>` 변수를 같은 값으로 낸다. 브라우저가 그리는 색과 시험이 잰 색이 갈라지지 않게 하려는 것이다.
  - 신년 `KR_COLORS` 의 키와 값이 `KR_TOKENS.light` 와 같다(ADR-0078 2.1 재수출).

대비 쌍 기대표의 뜻은 `TASK-0d.md` 의 「판단 2」 에 있다.

### TC-crossfate-s3-design-md-003 한국어·영어 첫 화면 390x844 에서 진입 조각 셋이 첫 뷰 안에 있고 가로 넘침과 가격·결제·환불 문구가 0이다
verifies: AC-crossfate-s3-design-md-003; oracle: integration

- 전제: 운영 빌드다. 분석 쿠키 동의 뒤 동의 띠가 닫혔다. 문맥은 폭 390x844 와 폭 375(높이 812) 둘이고 밝은 판이다.
- 동작: 두 문맥에서 `/ko` 와 `/en` 을 각각 연다.
- 관측 결과(언어마다):
  - 390x844 에서 스크롤하지 않은 채 `ux.epic_20261102.01.card_personal`·`card_group`·`card_match` 가 모두 있다. 각 `getBoundingClientRect().bottom + scrollY` 가 844 이하다.
  - 세 조각 모두 계산된 `position` 이 `absolute`·`fixed` 가 아니다. 조각을 띄워 측정을 속이지 않았는지 본다.
  - 375 문맥에서 뷰포트 높이씩 맨 아래까지 내려가는 동안 매번 `document.documentElement.scrollWidth <= innerWidth` 다.
  - 응답 HTML 과 그려진 DOM 양쪽에서 문자열을 모은다. 대상은 `body` 의 `textContent`(`script`·`style`·`noscript` 제외, 접힌 질문 답 포함)와 모든 요소의 `alt`·`aria-label`·`title`·`content` 속성 값이다.
  - 모은 문자열에 가격 표시가 0개다. 가격 표시는 숫자 뒤 「원」(`[0-9][0-9,]*\s*원`) 꼴과, 통화 기호(`₩`·`$`·`€`·`£`·`¥`) 앞이나 뒤에 숫자가 붙은 꼴이다.
  - 같은 문자열에 「결제」·「환불」 이 0개다. 영어 판은 같은 규칙(화면 명세 3절)에 따라 `payment`·`refund`·`checkout`(대소문자 무시)도 0개다.
  - 바닥 링크 「취소 정책」(영어 판은 운영 영어 라벨)이 있고 대상이 `/legal/refund` 로 끝난다. 이 주소 문자열은 낱말 검사 대상에서 뺀다. 링크 대상은 TC-004 가 본다.
- 비고: release.json 스모크 `tc` 다. 스모크는 운영에서 `/ko` 를 열고 제목 「생년월일로 보는 내 성격, 연애, 돈 이야기」 를 찾는다.

### TC-crossfate-s3-design-md-004 첫 화면 링크 대상이 배포 전과 같은 보통 링크이고 열린 새 기능마다 입구가 있으며 첫 화면 보기와 조각 누름이 새 layout 값으로 1건씩 나간다
verifies: AC-crossfate-s3-design-md-004; oracle: integration; observes: EVT-crossfate-s3-design-md-01, EVT-crossfate-s3-design-md-02

- 전제: 운영 빌드와 배포 전 빌드(1절)를 나란히 띄웠다. 폭 390x844 문맥에서 분석 쿠키에 동의했고 gtag 탐침을 달았다. 언어마다 새 문맥이다.
- 동작:
  - 링크: 두 빌드에서 `/ko` 와 `/en` 의 응답 HTML 을 자바스크립트 없이(Node `fetch`) 받아 `linkTargets` 로 `a[href]` 대상을 모은다. 배포 전 쪽 목록에서 두 가지를 뺀다. 결제·구매 화면 경로로 가는 링크와 배포 전 가격 절 안의 링크다. 가격 절은 AC 가 남기라는 링크 범주 밖이다(ADR-0078 2.5). 가격 절 Key 와 결제 경로는 TASK-0a 가 앞 레지스트리에서 찾아 시험 지원 표에 적는다. 남은 목록이 「배포 전 링크」 다.
  - 기능 입구: 새 빌드 응답 HTML 의 `ux.crossfate_s3_design_md.01.feature_list` 안 `<a href>` 를 모은다. 기대 집합은 `openFeatureEntries(locale, open)` 에 그 빌드가 실제로 쓰는 열림 판정을 넣은 결과다. 이 결과를 시험 파일의 기능 입구 기대표와 견주어 함수가 표의 주소·Key 를 내는지 먼저 본다.
  - 이벤트: `/ko` 를 열고 gtag 기록이 안정될 때까지(1초) 기다린다. 이어서 조각마다 새 쪽으로 `/ko` 를 다시 열어 그 조각을 한 번 누르고 이동을 기다린다. 열린 기능 입구가 있으면 그 입구도 새 쪽에서 한 번 누른다. `/en` 도 같다.
- 관측 결과(언어마다):
  - 「배포 전 링크」 의 대상마다 새 빌드 응답 HTML 에 같은 대상의 `<a href>` 가 하나 이상 있다. 대상은 경로와 질의이고 언어 접두는 두 빌드에 같은 규칙으로 맞춘다. 목록이 비어 있지 않다.
  - 화면 명세 1절 표의 대상이 새 빌드에 `<a href>` 로 있다. `/birth`, `/birth?start=group`, `/birth?start=match`, `/guides`, `/type`, `/system/saju`·`western`·`numerology`·`thai` 다. 한국어 판은 `/omikuji` 도 있다. 영어 판은 배포 전에 뽑기 입구가 있었을 때만 본다.
  - 세 조각 Key 요소가 `<a>` 이고 `href` 가 위 대상이다. 뽑기 입구·해설·유형 Key 도 `<a href>` 다(`ux.ko_omikuji_2026_11.01.omikuji_entry`·`ux.crossfate_s3_design_md.01.guides_link`·`types_link`).
  - 기능 입구: 열린 기능마다 그 기능 주소로 가는 `<a href>` 가 정확히 하나이고 Key 가 기대표의 Key 다. 열리지 않은 기능의 주소·Key 를 가진 요소가 0개다. 열린 기능이 하나도 없으면 `feature_list` 가 없다(빈 줄을 남기지 않는다, UX-01 empty). 신년 운세 화면이 빌드에 없으면 입구 0, 있으면 언어마다 하나다(ADR-0078 2.6).
  - 첫 화면을 연 뒤 gtag 기록에 `home_view` 가 정확히 1건이고 `layout` 이 `jogakbo` 다. 기대값은 시험 표의 문자열이다. `HOME_LAYOUT` 상수가 이 문자열과 같은지도 본다.
  - 조각을 누른 쪽마다 `home_card_click` 이 정확히 1건이고 `card` 가 각각 `personal`·`group`·`match` 다.
  - 기능 입구와 뽑기 입구를 누른 쪽에서는 `home_card_click` 이 0건이다.
  - 매개변수 키는 `home_view` 가 `layout` 하나, `home_card_click` 이 `card` 하나다. 값 어디에도 날짜 꼴(`\d{4}[-./]?\d{1,2}[-./]?\d{1,2}`)이나 여덟 자리 숫자가 없다.
  - `home_view.layout` 의 허용 값 목록에 `dashboard` 와 `jogakbo` 가 있고 `design_v3` 가 없다(ADR-0078 2.5). 값 검증기가 새 값을 버리지 않는지 본다.

### TC-crossfate-s3-design-md-011 분석 쿠키에 동의하지 않으면 첫 화면을 보고 조각을 눌러도 gtag 호출과 GA 수집 요청이 0건이다
verifies: AC-crossfate-s3-design-md-004; oracle: integration; baseline: green

- 전제: 운영 빌드, 폭 390x844, 새 문맥이다. 동의 배너에서 거절을 눌렀다. gtag 탐침을 달고 GA 수집 주소 요청을 가로채 센다.
- 동작: `/ko` 를 열고 개인 운세 조각을 누른다. `/en` 도 같다.
- 관측 결과: 두 언어 모두 조각 대상으로 이동한다. gtag 호출과 GA 수집 주소 요청이 둘 다 0건이다.
- 비고: ADR-0024 의 동의 갈래를 보는 보존 TC 다. ADR-0078 이 이 갈래를 바꾸지 않는다. 개인 운세 Key(`ux.epic_20261102.01.card_personal`)와 대상(`/birth`)이 배포 전과 같아 지금 동작 그대로 쓰자마자 green 이다.

## ADR-0078 2.1 토큰과 두 판(REQ-001, AC-001)

- 정본은 Product `DESIGN.md` v5 frontmatter 다. 앱 쪽 정본은 `apps/web/lib/design/kr-tokens.ts` 하나이고 `KR_TOKENS.light`·`KR_TOKENS.dark` 두 벌의 색 값을 담는다. 신년 라우트의 `apps/web/lib/newyear/kr-tokens.ts` `KR_COLORS` 는 이 모듈을 다시 내보내는 얇은 파일로 바꾼다(값이 두 곳에 적히지 않게). 형제 에픽이 아직 그 파일을 만들지 않았으면 이 에픽이 만들고, 이미 있으면 값을 옮긴다.
- 루트 레이아웃이 `kr-tokens.ts` 에서 만든 CSS 변수(`--kr-<이름>`)를 `:root`(밝은 판)와 `@media (prefers-color-scheme: dark) { :root { … } }`(어두운 판)에 한 번 낸다. 설정을 모르면 밝은 판이다. 판을 고르는 스크립트·쿠키는 두지 않는다. 그래서 서버 HTML 이 한 벌이고 깜빡임이 없다.
- Tailwind 설정은 색 이름을 이 변수로만 잇는다(`kr-changho: 'var(--kr-changho)'` 꼴). 부품과 화면은 변수 이름만 쓰고 색 값을 적지 않는다(S4b `ui_lint` 가 DESIGN.md 밖의 색을 막는다).
- 반경은 조각 0, 버튼 4px 하나다. 그림자 토큰을 두지 않는다. 조각 사이는 2px 솔기(`kr-seam-day`·`kr-seam-night`)이고 질감은 `kr-mosi-weave` 9% 층 하나다(UXDR-0073).
- 대비는 `CONTRAST_PAIRS` 표가 판마다 DESIGN.md 「색 역할」 의 잰 대비 칸을 옮긴다. 글자 쌍은 min 4.5, 버튼·입력칸 경계·포커스 고리·오류 테두리 쌍은 min 3 이다. 단위 시험이 `contrastRatio` 로 두 판의 모든 쌍을 재고(CIC-0001 안에서 돈다), 화면 전체 대비는 인수 시험이 브라우저의 `prefers-color-scheme` 를 light·dark 로 흉내 내 자동 대비 검사로 본다(AC-001, 도구는 S3 QA 가 고른다).
- 서체는 제목 Hahmlet, 본문·버튼 Gothic A1(둘 다 SIL OFL 1.1)이고 `next/font/google` 로 빌드 때 받아 자체 호스팅한다. 운영 중 바깥 글꼴 서버를 부르지 않는다. 낙관 한자 Noto Serif KR 은 ADR-0077 의 부분집합 그대로다. 앞 판 서체(Gowun Batang·Noto Sans KR·Nanum Brush Script)는 공통 부품에서 뺀다.

## ADR-0078 2.2 공통 부품과 calm 부품 제거(REQ-001·006, AC-002)

- 공통 부품은 `apps/web/components/ui/` 의 `Button`·`Patch`·`Field`·`ScreenFrame`·`LanguageLinks` 다(6절). 모든 화면이 이 부품으로 주 행동 버튼과 카드(조각)를 그린다. 그래서 「주 행동 버튼과 카드의 배경색·글자색·모서리 반경·글꼴이 한국어 첫 화면과 같다」(AC-002)는 부품이 하나라서 성립하고, 인수 시험은 화면마다 `data-ui="button-primary"`·`data-ui="patch"` 표지를 단 요소의 계산된 스타일을 첫 화면 것과 견준다. 이 표지는 UX Key 가 아니라 시험 표지다.
- `Button` 의 variant 는 `primary`(`kr-hongwha` 바탕, 화면마다 하나)·`secondary`(테두리)·`link` 셋이다. `href` 를 받으면 보통 링크 `<a href>` 로 그린다.
- `Patch` 는 조각보 한 조각이다. 바탕 토큰(`tone`)을 받고 반경 0·그림자 없음·솔기는 부모 `PatchGrid` 의 2px 틈이 만든다. 진입 카드·기능 입구·결과 칸이 모두 `Patch` 다.
- calm 부품(UXDR-0039 의 `Calm*`)과 paywall 상자·고정 구매 줄 부품을 지운다. 지운 뒤 남은 import 는 typecheck 가 잡고, 단위 시험 하나가 `apps/web` 아래 원본에서 `Calm` 접두 부품 import 가 0개인지 본다. (이 줄은 TASK-4 몫이다)

## ADR-0078 2.3 화면 틀과 언어 고르기(REQ-006, AC-002)

- `ScreenFrame` 이 머리줄(390 폭 64px, 1280 폭 72px)·본문·바닥을 그린다. 1280 폭은 왼쪽 서랍 280px 와 본문 920px(x=304 에서 시작, 두 단 560|336, 틈 24)이고, 390 폭은 바닥 내비게이션 80px 다(UXDR-0073). 공개 화면 열둘 모두 이 틀을 쓴다.
- `LanguageLinks` 는 머리줄 안에 지금 언어 표시(`lang_current`)와 열린 다른 언어마다 보통 링크(`<a href hreflang>`)를 둔다. 열린 언어는 ADR-0074 `openLocales(env)` 를 루트 레이아웃이 셈해 넘긴다. 링크 대상은 `languageAlternateHref(pathname, locale, target)` 이 정한다. 그 화면이 공개 페이지 등록표에서 대상 언어 판을 가지면 그 주소, 없으면 대상 언어의 첫 화면(`publicPath(target, '/')`)이다. 그래서 영어 뽑기 화면이 없는 지금 뽑기·결과 화면의 English 링크는 `/en` 이다(UX-02·03). 등록표 밖 화면(입력·결과·공유)은 라우트가 그 언어에 있으면 같은 경로, 없으면 첫 화면이다. 라우트가 있는지는 `LOCALE_ROUTE_TABLE`(언어마다 열린 라우트 머리 목록, 6절)이 정한다.
- 고른 언어 쿠키는 ADR-0074 그대로다. 문서 이동은 Worker 가, 화면 안 이동은 `LocaleSignalBeacon` 이 쓴다. 언어 고르기 링크는 `next/link` 를 쓰지 않고 `<a href>` 로 둔다(검색 로봇이 읽는 보통 링크, 5절 SEO). 그래서 이 링크를 누르면 문서 이동이 되어 ADR-0074 의 Worker 갈래로 센다.
- 언어 고르기 묶음에 `data-language-links` 표지를 단다. AC-008 의 본문 글자 비교가 이 묶음을 빼는 기준이다.

## ADR-0078 2.5 첫 화면(REQ-002, AC-003·004)

- 배치는 UX-01 대로다. 진입 조각 셋: 개인 `/birth`(유일한 채운 버튼), 그룹 `/birth?start=group`, 궁합 `/birth?start=match`. 기존 Key(`ux.epic_20261102.01.card_personal`·`card_group`·`card_match`)를 그대로 단다. 390x844 에서 세 조각의 아래 끝이 844px 안에 들게 머리 영역 높이를 UX-01 값으로 고정한다.
- 가격 절(1,000원 상품 줄)과 결제·환불 문구를 첫 화면 화면 트리에서 지운다. 바닥의 환불 안내 링크는 「취소 정책」 글로 `/legal/refund` 를 그대로 가리킨다(배포 전 링크 대상을 남기는 AC-004 와 「환불」 낱말 0개 AC-003 을 함께 지킨다. 주소 글자는 낱말 검사 대상이 아니라 보이는 글만 본다).
- 배포 전 첫 화면의 링크 대상은 그대로 남긴다. 인수 시험은 epic root 빌드의 첫 화면에서 `<a href>` 대상 집합을 뽑아 새 빌드의 대상 집합이 그것을 모두 포함하는지 본다. 지운 요소(까치 그림·`primary_cta`·`primary_note`·풀이 수·가격 절) 가운데 링크였던 것의 대상은 다른 요소(진입 조각·바닥 링크)가 같은 대상을 가리켜 남긴다. TASK-0a 가 epic root 의 링크 목록을 펼쳐 빠지는 대상이 없는지 확인한다.
- `home_view` 는 `TrackOnMount` 로 `layout: 'jogakbo'` 를 보낸다(새 값, analytics-spec EVT-01). 배포 전 값(`dashboard`, ADR-0055)은 허용 값에 남긴다. ADR-0070 의 `design_v3` 는 배포되지 않아 허용 값에서 뺀다(TASK-0a 가 운영에 그 값이 나간 적 없는지 확인한다).
- 진입 조각 셋은 누르면 `trackEvent('home_card_click', { card })` 를 한 번 부르고 보통 링크로 옮긴다(ADR-0024 의 `trackEventThen`). 기능 입구는 이벤트를 보내지 않는다.

## ADR-0078 2.6 기능 입구 등록표(REQ-002, AC-004)

- 「S3 엔지니어가 적은 기능 입구 목록」 은 아래 표이고 코드의 `FEATURE_ENTRIES` 가 같은 값을 담는다.

| 입구 key | 덮는 기능(PRD 「새 기능 다섯」) | 주소 | 그 주소를 내는 에픽 | UX Key |
|---|---|---|---|---|
| newyear | 토정비결 방식 신년 운세, 띠별 신년 운세와 삼재 확인 | `publicPath(locale, '/newyear')` | newyear-screens(ADR-0077 2.1) | `ux.crossfate_s3_design_md.01.feature_newyear` |
| manseryeok | 만세력 | 화면 에픽이 정한다(지금 없음) | 다음 증분(PRD 6절) | 화면 에픽이 더한다 |
| iljin | 오늘의 일진 운세 | 화면 에픽이 정한다(지금 없음) | 다음 증분 | 화면 에픽이 더한다 |
| taekil | 택일 | 화면 에픽이 정한다(지금 없음) | 다음 증분 | 화면 에픽이 더한다 |

- 열림 판정은 `openFeatureEntries(locale, registry)` 하나다. 입구의 `path` 가 있고, 그 언어가 열려 있고(`openLocales`), 그 주소가 그 언어의 라우트로 빌드에 있을 때(`LOCALE_ROUTE_TABLE` 에 그 머리가 있을 때) 열렸다. 신년 화면 셋은 공개 쪽만 등록표에 들고 입력 화면 `/newyear` 는 noindex 라 공개 페이지 등록표만으로는 판정할 수 없어서 라우트 표를 본다. 그래서 newyear-screens 가 배포되지 않은 빌드에서는 입구가 0개이고, 배포된 빌드에서는 한국어·영어 첫 화면에 하나씩 있다.
- 토정비결과 띠별 신년 운세는 한 화면(`/newyear`)이 함께 받는다(ADR-0077 2.1). 그래서 한 입구 링크가 두 기능의 주소를 가리킨다. 이 읽기는 N절 상류 확인 요청 1 에 남긴다.
- 기능 입구의 이름·소개 글은 한국어는 `messages/ko.json`, 영어는 ADR-0074 의 `featureExpressions('en')` 의 `name`·`intro` 를 쓴다.

## ADR-0078 2.8 가운데 소재 반입

- 소재는 반입 스크립트(`apps/web/scripts/import-korean-kit.ts`)가 Product `references/korean-3d-kit/` 에서 `santong.glb`·`santong.webp`·`santong-top.webp`·`sangaji.webp` 를 `apps/web/public/omikuji/santong/` 으로 복사한다. ADR-0077 의 신년 반입과 같은 스크립트에 대상만 더한다. GLTFLoader 에 MeshoptDecoder 를 붙인다(README 2절).

그림 원본: Product `epics/crossfate-s3-design-md/ux/assets/gfx-01.svg`, `gfx-02.lottie`(1.2초, 한 번).
