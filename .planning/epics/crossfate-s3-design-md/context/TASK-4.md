# context/TASK-4: TC-001·008·009·010·014·015 원문과 ADR-0078 2.2·2.7·2.10·2.11 사본

원본과 해시(입력 매니페스트의 `git_blob`):

- Product `epics/crossfate-s3-design-md/test-plan.md` `83c2f7cc17b4849fe8dfe3892916fcd919a901a2`
- Product `decisions/adr/0078-jogakbo-tokens-santong-scene.md` `33a85b0ff929cdaf07698d6ec0819c12932d6224`

6절 시그니처와 2.4 는 `TASK-0a.md`, 2.1·2.3 은 `TASK-1.md`, 공통 규칙과 판단 1~3 은 `TASK-0d.md` 에 있다.

## TC 원문

### TC-crossfate-s3-design-md-001 공개 화면 목록을 두 판과 390x844·1280x800 에서 열면 글자 대비 4.5:1 미달과 버튼·입력칸 경계·포커스·오류 테두리 3:1 미달이 0건이다
verifies: AC-crossfate-s3-design-md-001; oracle: integration

- 전제:
  - 운영 빌드에 시험용 D1 고정 기록을 넣었고, 분석 쿠키에 동의해 동의 띠가 닫힌 상태다.
  - 문맥은 폭 390x844·1280x800 과 판 light·dark 를 곱한 네 갈래다.
  - axe-core 는 브라우저 안에서 돈다.
- 동작: `PUBLIC_SCREENS` 의 화면을 갈래마다 하나씩 연다. 뽑기 화면은 장면이 그려진 뒤(`ux.epic_20261220.01.box_scene` 이나 `fallback_box` 가 보인 뒤) 잰다.
  - 판 확인: 갈래마다 `body` 의 계산된 `background-color` 를 시험 표의 그 판 바탕색(밝은 판 `kr-changho`, 어두운 판 `kr-ottchil`)과 견준다. 어두운 갈래가 실제로 어두운 판으로 그려졌는지 먼저 본다.
  - 글자: axe-core 의 `color-contrast` 규칙만 켜서 돌린다(`runOnly: ['color-contrast']`). 위반(violations)과 확인 필요(incomplete)를 둘 다 받는다.
  - 확인 필요 글자: axe 가 배경을 정하지 못한 노드는 모시 결 층·겹친 조각·자개 그림 때문이다. 이런 노드마다 시험 쪽에서 직접 잰다.
    - 전경은 계산된 `color` 다.
    - 배경은 그 노드에서 위로 올라가며 처음 만나는 불투명 단색 `background-color` 를 가진 조상이다. `aria-hidden` 결 층과 `background-image` 는 보지 않는다. DESIGN.md 「색 역할」 은 결 없는 바탕값으로 잰다.
    - 비교는 시험 쪽 WCAG 2.2 상대 휘도 식으로 한다. 큰 글자(24px 이상, 또는 굵기 700 이상이고 18.66px 이상)는 3:1, 나머지는 4.5:1 이다. 큰 글자 예외를 쓸지는 DESIGN.md 를 따르고, DESIGN.md 가 예외를 쓰지 않는다고 적으면 모두 4.5:1 로 잰다(TASK-0a 가 시험 표에 적는다).
    - 불투명 단색 조상을 끝까지 찾지 못하면 실패로 센다.
  - 버튼·입력칸 경계: 대상은 보이는 `button`·`input`·`select`·`textarea`·`[role=button]` 과 `[data-ui^=button-]` 요소다.
    - 요소마다 네 변의 테두리 색(폭이 0 보다 큰 변만)과 채움 배경색을 모은다.
    - 위 색마다 바로 바깥 배경과 대비를 잰다. 바깥 배경은 투명이 아닌 가장 가까운 조상의 배경색이다.
    - 요소의 값은 「테두리 대비의 최솟값」 과 「채움 대비」 가운데 큰 쪽이다.
  - 포커스: 같은 요소마다 키보드 Tab 으로 포커스를 옮긴다. 계산된 `outline-color` 를 바로 바깥 배경과 잰다. `outline-style` 이 none 이면 `box-shadow` 가운데 흐림이 0 인 첫 색을 쓴다. 조각 링크(`[data-ui=patch]` 인 `<a>`)와 언어 고르기 링크도 포커스 대상에 넣는다.
  - 오류 테두리: `PUBLIC_SCREENS` 에 오류 방법이 적힌 화면(생년월일 입력 등)에서 그 방법(빈 값이나 범위 밖 날짜로 제출)으로 오류 상태를 만든다. 그 뒤 `aria-invalid="true"` 인 입력칸의 테두리 색을 바로 바깥 배경과 잰다.
- 관측 결과(갈래·화면마다):
  - 바탕색이 그 판의 시험 표 값이다.
  - axe `color-contrast` 위반이 0건이다.
  - 확인 필요 노드를 위 방법으로 잰 미달이 0건이다.
  - 버튼·입력칸 경계 3:1 미달이 0건이다. 비활성(`disabled`·`aria-disabled="true"`) 부품은 WCAG 예외라 세지 않는다.
  - 포커스 표시가 없거나(`outline` 이 none 이고 `box-shadow` 도 없음) 3:1 미달인 부품이 0건이다.
  - 오류 상태 입력칸 테두리 3:1 미달이 0건이다. 오류 상태를 만든 입력칸이 화면마다 하나 이상이다(오류를 못 만들면 실패로 본다).
  - 장면 캔버스(`canvas`) 안과 그림(`img`) 속은 재지 않는다.
- 비고: 실패 메시지에 화면 이름·갈래·요소의 Key(없으면 CSS 경로)·두 색·잰 값을 적는다.

### TC-crossfate-s3-design-md-008 색인 대상 공개 페이지마다 두 빌드 모두 200 이고 제목·첫 제목·본문 글자가 같다
verifies: AC-crossfate-s3-design-md-008; oracle: integration; baseline: green

- 전제: 운영 빌드와 배포 전 빌드(1절)를 나란히 띄웠다. 검색 엔진이 받는 꼴처럼 자바스크립트 없이 HTTP 로 받는다.
- 동작: 배포 전 빌드의 `sitemap.xml` 에서 유형 페이지(한국어·영어)·체계 허브·해설 글 주소를 뽑아 대상 목록을 만든다. 주소마다 두 빌드에 같은 경로로 요청하고 응답 HTML 을 `extractIndexedText` 로 읽는다.
- 관측 결과:
  - 대상 목록에 한국어 유형 페이지 32개와 영어 유형 페이지 32개가 있고 체계 허브와 해설 글이 하나 이상씩 있다.
  - 주소마다 두 빌드 응답이 200 이다. 새 빌드가 3xx 로 돌리지 않는다.
  - `title` 이 같다.
  - `h1` 이 하나이고 같다.
  - `body` 가 같다. `extractIndexedText` 는 `data-language-links`·`data-frame-chrome`·`script`·`style` 을 빼고 공백을 하나로 접는다(ADR-0078 2.7, N절 판단 3).
  - 다르면 실패 메시지에 주소와 처음 달라지는 자리의 앞뒤 40자를 적는다.
- 비고: 지금 동작을 보존하는 TC 라 쓰자마자 green 이다. `extractIndexedText` 가 언어 고르기와 공통 틀을 빼는지는 도우미 시험으로 따로 본다(이 TC 의 앞 단언: 두 표지를 단 조각을 넣은 HTML 을 주면 그 글이 `body` 에 없다).

### TC-crossfate-s3-design-md-009 공개 화면 목록의 주 행동 버튼과 조각이 한국어 첫 화면의 같은 부품과 같은 모양이다
verifies: AC-crossfate-s3-design-md-002; oracle: integration

- 전제: 운영 빌드에 시험용 D1 고정 기록을 넣었다. 폭 390x844 이고 판 light·dark 두 갈래다. 동의 띠가 닫힌 상태다.
- 동작:
  - 판마다 기준을 잰다(N절 판단 1).
    - 주 행동 기준: `/ko` 의 개인 운세 조각 `ux.epic_20261102.01.card_personal` 의 배경색·글자색·글꼴이다. 첫 화면의 유일한 채운 주 행동이다(UX-01).
    - 버튼 반경 기준: `/ko` 의 `[data-ui^=button-]` 요소(뽑기 입구 등)의 모서리 반경이다. 시험 표의 4px 와도 같아야 한다.
    - 조각 기준: `/ko` 의 `[data-ui=patch]` 요소들이다. 테두리·반경 한 벌과 바탕색 집합을 모은다.
  - `PUBLIC_SCREENS` 의 화면마다 `[data-ui=button-primary]` 요소, 그 화면 주 행동 Key 요소, `[data-ui=patch]` 요소의 계산된 스타일을 잰다. 뽑기 화면 주 행동은 `ux.omikuji_draw.01.shake_start`, 뽑기 결과 주 행동은 `ux.omikuji_draw.02.saju_cta` 이고 나머지 화면은 표의 Key 다.
- 관측 결과(판·화면마다):
  - 주 행동 Key 요소와 `[data-ui=button-primary]` 요소의 `background-color`·`color`·`font-family` 가 주 행동 기준과 같다. `border-*-radius` 네 값은 버튼 반경 기준과 같다. 첫 화면은 주 행동이 조각이라 반경 대신 조각 반경 0 을 본다.
  - 화면마다 `[data-ui=button-primary]` 요소가 하나 이하다(채운 버튼은 화면마다 하나, ADR-0078 2.2).
  - `[data-ui=patch]` 요소마다 `border-*-radius` 가 0 이고 `border-*-width`·`border-*-style`·`border-*-color` 가 조각 기준과 같다. `background-color` 가 조각 기준 바탕색 집합이나 주 행동 기준 배경색 가운데 하나다. `box-shadow` 가 none 이다.
  - `[data-ui=patch]` 가 없는 화면은 조각 검사를 건너뛰고 그 사실을 시험 이름 아래 주석으로 남긴다.
- 비고: 색 문자열은 `rgb()` 로 맞춰 견준다.

### TC-crossfate-s3-design-md-010 뽑기·뽑기 결과·공유 페이지와 앱 코드에 calm 부품이 0개다
verifies: AC-crossfate-s3-design-md-002; oracle: integration

- 전제: 운영 빌드와 Source 저장소 `apps/web/` 원본이다. 시험 지원 표 `CALM_MARKERS` 에 TASK-0a 가 calm 부품(UXDR-0039)의 표지를 epic root 에서 찾아 적는다. 표지는 모듈 경로, 내보낸 이름, DOM 표지(클래스 이름이나 `data-*` 값)다.
- 동작:
  - `/ko/omikuji`, 뽑기 결과 하나, 결과별 공유 페이지 하나를 390x844 로 연다. 공유 페이지는 `PUBLIC_SCREENS` 의 것이다.
  - `apps/web/` 아래 `.ts`·`.tsx`·`.css` 파일에서 `CALM_MARKERS` 의 모듈 경로·내보낸 이름을 찾는다. `test/` 아래는 뺀다.
- 관측 결과:
  - 세 화면 DOM 에 `CALM_MARKERS` 의 DOM 표지가 0개이고, 클래스·`data-*` 값에 `calm` 이 든 요소도 0개다.
  - 앱 원본에 calm 모듈 import 와 내보낸 이름(`Calm` 으로 시작하는 이름 포함) 사용이 0곳이다.
  - `CALM_MARKERS` 가 비어 있지 않다. TASK-0a 가 epic root 에서 실제로 찾은 표지가 있어야 이 검사가 뜻이 있다.

### TC-crossfate-s3-design-md-014 공개 화면 목록마다 언어 고르기가 있어 열린 다른 언어의 같은 화면이나 그 언어 첫 화면으로 가는 보통 링크다
verifies: AC-crossfate-s3-design-md-002; oracle: integration

- 전제: 운영 빌드다. 자바스크립트 없이 HTTP 로 받는다. `PUBLIC_SCREENS` 의 「언어 고르기 기대 대상」 칸은 TASK-0a 가 epic root 빌드의 라우트로 채운다. 예: `/ko` → `/en`, `/en` → `/ko`, 뽑기 화면·뽑기 결과·뽑기 공유 → `/en`(영어 뽑기 화면이 없다, UX-02·03 3절).
- 동작:
  - 화면마다 응답 HTML 에서 `[data-language-links]` 를 찾는다.
  - 같은 표의 (주소, 지금 언어, 다른 언어) 마다 `languageAlternateHref(pathname, from, to)` 를 부른다.
- 관측 결과(화면마다):
  - `[data-language-links]` 가 하나 있다. 그 안에 지금 언어 표시가 있고 `aria-current="true"` 이며 `<a>` 가 아니다.
  - 열린 다른 언어마다 `<a href hreflang="<언어>">` 가 정확히 하나이고 `href` 의 경로와 질의가 기대 대상과 같다. 첫 화면·뽑기·뽑기 결과는 Key(`ux.crossfate_s3_design_md.0N.lang_current`·`lang_en`)로도 찾아 같은 요소인지 본다.
  - 그 `href` 를 요청하면 200 이다.
  - `languageAlternateHref` 가 같은 표의 기대 대상을 돌려준다.

### TC-crossfate-s3-design-md-015 화면 글을 1.5배로 늘린 시험 빌드의 375px 폭에서 가로 넘침과 버튼·조각 글 넘침이 0개다
verifies: AC-crossfate-s3-design-md-002; oracle: integration

- 전제:
  - 시험 빌드 `build:stretch`(`CF_TEXT_STRETCH=1.5`)를 운영 빌드와 다른 포트로 띄웠다. 운영 빌드도 함께 띄웠다. 시험용 D1 고정 기록은 같다.
  - 문맥은 폭 375(높이 812), 밝은 판이다. 동의 띠가 닫혔다.
- 동작:
  - 늘림 확인: `TEXT_STRETCH_ENV` 가 `CF_TEXT_STRETCH` 인지 본다. `stretchMessages` 에 짧은 메시지 표를 넣어 1.5 로 부른다. 두 빌드의 `/ko` 에서 `ux.crossfate_s3_design_md.01.lead` 글 길이를 잰다.
  - `PUBLIC_SCREENS` 의 화면마다 시험 빌드를 연다. 뷰포트 높이씩 맨 아래까지 내린다.
- 관측 결과:
  - `stretchMessages` 결과의 글마다 길이가 원래 길이 × 1.5 이상이고 키 집합이 같다.
  - 시험 빌드 `lead` 글 길이가 운영 빌드의 1.45배 이상이다. 늘림이 실제로 들어갔는지 본다.
  - 화면마다 내리는 동안 매번 `document.documentElement.scrollWidth <= innerWidth` 다.
  - 화면마다 `[data-ui^=button-]`·`[data-ui=patch]` 요소와 그 안에서 글자 노드를 바로 가진 요소 가운데 `scrollWidth > clientWidth` 인 것이 0개다. 실패 메시지에 화면·요소 Key(없으면 CSS 경로)·두 값을 적는다.
- 비고: 서버 결과 글·색인 본문은 늘리지 않는다(ADR-0078 2.4). 결과 화면의 항목 문구는 늘지 않아도 버튼·조각 글은 늘어난다.

## ADR-0078 2.2 가운데 이 task 몫

- calm 부품(UXDR-0039 의 `Calm*`)과 paywall 상자·고정 구매 줄 부품을 지운다. 지운 뒤 남은 import 는 typecheck 가 잡고, 단위 시험 하나가 `apps/web` 아래 원본에서 `Calm` 접두 부품 import 가 0개인지 본다.
- 열둘 공개 화면(PRD 2절 「공개 화면 목록」)은 배치를 이번 증분에 다시 그리지 않는 화면(입력·개인 결과·그룹·궁합·리포트·유형·허브·해설·공유)도 부품과 색만 새 것으로 바꾼다. 배치(요소 차례·자리)는 그대로 둔다. 본문 글자는 손대지 않는다(2.7).

## ADR-0078 2.7 색인 페이지 글자 보존(REQ-005, AC-008)

- 유형 32개·체계 허브·해설 글은 서버 렌더 그대로다. `generateMetadata`(제목·설명·alternates)와 본문 문구 원본(`messages`·`content/`)을 이 에픽이 고치지 않는다. 바뀌는 것은 부품의 class 와 감싸는 요소다.
- 시험 도우미 `extractIndexedText(html)` 이 `<title>`·첫 `<h1>`·본문 글자(태그를 뺀 문자열, `data-language-links` 묶음과 `<script>`·`<style>` 을 뺀다, 연속 공백은 하나로)를 낸다. 인수 시험은 epic root 커밋 빌드와 이 에픽 빌드를 나란히 띄워 등록표의 색인 대상 주소마다 두 결과와 응답 200 을 견준다. 바닥·머리의 꾸밈 글(새 서랍·바닥 내비게이션 글)이 본문 비교를 흔들지 않게 그 둘에도 `data-frame-chrome` 표지를 달고 비교에서 뺀다. 머리·바닥 안의 원래 글(서비스 이름 등)이 있던 화면은 배포 전 빌드에서도 같은 표지 자리로 빠지지 않으므로, TASK-0a 가 배포 전 머리·바닥 글을 확인해 빼는 범위를 시험 계획의 비교 규칙과 맞춘다.
- 사이트맵·hreflang·llms.txt 는 등록표 장치 그대로라 바뀌지 않는다(ADR-0009).

## ADR-0078 2.10 응답 타입과 기존 시험(design-engineer-03)

- 서버 응답·화면 값 타입에 필수 칸을 더하지 않는다. 새 것은 상수·순수 함수·부품과 선택 속성뿐이다.
- 앞 에픽들의 화면 시험·골든·UX Key·이벤트 trigger 선택자는 새 배치에 맞춰 고친다. 옛 육각 상자를 단언하던 시험(모델 파일 이름·노드 이름·벽 여섯)과 calm 부품 스냅숏, 첫 화면 가격 절을 단언하던 시험은 고칠 대상이다. 고칠지 새 TC 로 대신할지는 S3 QA 가 시험 계획에 정하고, 고치는 일은 그 화면을 바꾸는 구현 task 가 같은 커밋에서 한다. 응답을 통째로 견주는 인수 시험은 응답이 바뀌지 않아 영향이 없다.

이 계획에서는 인수 시험 단언을 TASK-0d(QA)가 먼저 고친다. 구현 task 는 단위 시험과 렌더 스냅숏만 고친다.

## ADR-0078 2.11 가운데 지표와 검색 노출

- 지표: 측정 ID 는 release.json `analytics.measurement_env`(`GA4_MEASUREMENT_ID`)로 빌드 때 받고 코드에 값을 적지 않는다. 동의 전에는 GA4 를 부르지 않는다(ADR-0024). 동의 배너 수락 버튼의 `data-sdlc-consent="accept"` 는 그대로 둔다. 새 수집이 없다.
- 검색 노출: 모든 공개 화면은 서버 렌더(SSR·SSG)라 검색 엔진이 본문을 HTML 로 읽는다. 메타·Open Graph·schema.org(`WebPage`·`FAQPage`)·sitemap.xml·robots.txt·llms.txt 는 ADR-0009 등록표 장치가 빌드 때 만들고 이 에픽이 바꾸지 않는다. 운영 주소는 빌드 변수 `SDLC_SITE_URL` 로 받는다(`getSiteOrigin`). 새 배치의 글자는 그림 속 글자로 넣지 않는다(PRD 5절).
