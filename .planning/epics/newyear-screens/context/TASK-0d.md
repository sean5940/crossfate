# context TASK-0d — 정본 사본

S4b 워커는 Product 를 읽지 못한다. 그래서 테스트 계획과 AC 원문을 옮겨 둔다. 원문과 다르면 원문이 이긴다. 화면 문구의 정본은 brief.md 4.1~4.3(UX-01~03 3절 사본)이다. 진입점 시그니처는 `context/TASK-0a.md` 1절(ADR-0077 6절)이다.

## 1. AC 원문

원본: Product `epics/newyear-screens/prd.md`, git_blob `22836ec81123544a9cb69d485ee905a6d44ef7c2`

- AC-newyear-screens-001: 로그인하지 않은 브라우저로 /ko 와 /en 첫 화면마다 신년 운세 입구를 클릭하면 입력 화면이 열리고, 그 화면에서 태어난 해 하나만 넣고 결과 보기를 실행하면 다른 칸을 채우라는 요구 없이 결과 화면이 그려진다.
- AC-newyear-screens-002: 빈 입력, 없는 날짜(양력 2월 30일·음력 13월), 2027년보다 늦은 출생, 신년 계산이 지원하지 않는 해를 두 언어의 입력 화면에서 하나씩 넣고 결과 보기를 실행하면 예외·빈 화면 없이 입력 화면에 머물고, 넣은 값이 그대로 남은 채 고칠 칸 옆에 그 언어로 된 까닭 문구가 보인다.
- AC-newyear-screens-003: 기준 표본(양력 생년월일, 음력·윤달 생년월일, 입춘 앞뒤 출생, 태어난 해만 넣은 입력, 2027 삼재띠 셋)을 두 언어의 입력 화면에 하나씩 넣어 결과 보기를 실행하면 결과 화면의 총평·열두 달 글·띠·삼재 단계·띠 글·기준 설명·참고용 문장이 같은 입력으로 신년 계산을 직접 부른 값과 글자까지 같고, 태어난 해만 넣은 표본에는 총평·열두 달 칸 없이 토정비결 안내 문구가 보이며, 입력 화면과 결과 화면 머리의 그림은 양(zodiac-sheep), 결과 띠 칸의 그림은 그 표본 띠의 동물(zodiac-<띠>), 생년월일 전체 표본의 토정비결 풀이 자리 그림은 옛 책(book-tojeong)의 소재 정지 그림이다.
- AC-newyear-screens-004: 기준 표본마다 결과 화면에서 공유 주소를 만들어 쿠키 없는 새 브라우저로 접속하면 주소 문자열과 미리보기 그림 주소와 그림 속 글자에 넣은 생년월일·태어난 해의 숫자가 없고, 화면에는 공유한 사람이 본 총평(태어난 해만이면 띠 글)·띠·삼재 단계가 글자까지 같게 그려지며, 페이지의 미리보기 그림 표시(og:image)가 띠 이름과 한 줄 총평이 든 그림을 가리킨다.
- AC-newyear-screens-005: 카카오 JavaScript SDK 를 불러오지 못하게 막은 브라우저와 웹 공유를 지원하지 않는 브라우저에서 결과 화면의 공유 버튼을 클릭하면 예외 없이 주소 복사 수단이 보이고, 그것을 실행하면 클립보드에 AC-newyear-screens-004 꼴의 공유 주소가 들고 복사됐다는 문구가 그 언어로 보인다.
- AC-newyear-screens-006: 띠 12개와 두 언어의 공개 쪽 주소 24개마다 로그인 없이 자바스크립트를 끈 요청을 하면 응답이 200 이고 본문에 그 띠 이름·「2027」·삼재 단계(토끼·양·돼지띠만 날삼재)·그 띠의 출생 해 목록과 그 띠 동물의 소재 정지 그림이 있으며, noindex 가 없고 다른 언어 쪽을 가리키는 hreflang 이 있고 사이트맵에 24개 주소가 모두 있으며, 쪽의 「내 신년 운세 보기」 입구를 클릭하면 같은 언어의 입력 화면이 열리고, 이 24개 쪽과 두 언어의 입력·결과 화면을 그림·로띠 요청을 막은 브라우저와 동작 줄이기를 켠 브라우저로 열면 글과 입구·버튼이 모두 보이고 그림 자리마다 미리 정한 너비·높이와 그 언어로 된 비어 있지 않은 대체 글이 있으며 로띠 자리에는 정지 그림이 보이고 3D 모델 파일(.glb) 요청이 0건이다.
- AC-newyear-screens-007: 영어 결과 화면(생년월일 입력과 태어난 해 입력 하나씩)과 영어 공개 쪽 12개를 요청하면 화면마다 「Tojeong Bigyeol」 을 설명하는 문장(결과 화면), 「samjae」 를 민속으로 설명하는 문장, 「February 7, 2027」 을 한국 설로, 「February 6, 2027」 을 중국 설로 적은 문장이 있고, 띠·괘의 한국어 이름 표기를 뺀 화면 글에 한글 문장이 0개다.
- AC-newyear-screens-008: 두 언어의 결과 화면(생년월일 입력과 태어난 해 입력, 공유 주소로 연 결과)마다 결과 아래의 개인 운세 입구를 클릭하면 같은 언어의 개인 운세 화면(/ko/birth 나 /en/birth)이 열린다.

## 2. 테스트 계획 1절(범위와 전략·공통 규칙·기준 표본) 원문

원본: Product `epics/newyear-screens/test-plan.md`, git_blob `93a333e6d2ef72618c303f027cde9404caa13a63`

수준과 도구(웹 칸):

- widget: Vitest + Testing Library(jsdom). 클라이언트 부품(`NewyearForm`·`NewyearMyResult`·`NewyearResultSheet`·`NewyearShareActions`)과 순수 함수(`buildNewyearView`·`shareTokenOf`·`oneLineSummary`·`pickShareMethod`)를 ADR-0077 6절 진입점(`renderNewyearResultForTest`·`renderNewyearMyResultForTest`·`submitNewyearForTest`·`newyearOgElementForTest`)으로 부른다. GA4 는 `installGtagProbe`(ADR-0024), 카카오는 `captureOutgoingShares`·`KAKAO_TEST_JS_KEY`·`withKakaoKeyForTest`(ADR-0060)로 흉내 낸다.
- integration: 서버 렌더 응답을 `fetchNewyearPageForTest(path, { javascript: false, cookie: null })` 로 받아 상태·HTML·머리글을 본다. 자바스크립트를 끈 요청과 쿠키 없는 새 브라우저(AC-004·006)를 이 진입점이 대신한다. 사이트맵은 `buildSitemap`·`listPublicPages`(ADR-0009)로 본다.
- golden: 두지 않는다. 조각보 짜임·자개 띠·띠 패·미리보기 그림 모양과 `kr-*` 색·서체는 UXDR-0069 의 모양 결정이라 AC 가 아니고 S5 화면 검토가 시안 PNG 와 견준다. 밝은 판과 어두운 판을 기기 밝기 설정으로 고르는 것도 UXDR-0070 의 모양 결정이고 두 판의 기능·문구·Key·순서가 같아(UX-02 dark 상태) 이 계획의 TC 는 판과 상관없이 같은 결과를 본다. 두 판의 시안 대조와 대비는 S5 화면 검토 몫이다. 색 값이 DESIGN.md 「한국 판」 과 같은지는 ADR-0077 7절의 단위 시험 몫이다.
- 그림(REQ-newyear-screens-007): 어느 키트 그림이 어느 자리에 있는지, 자리 크기·대체 글이 미리 있는지, `.glb` 가 없는지를 본다. 그림 모양은 S5 화면 검토 몫이다. 「그림 요청을 막은 브라우저」 는 두 길로 본다. integration 은 그림을 받기 전의 서버 HTML 을 그대로 읽고(`newyearKitSlotsForTest`·`newyearAssetUrlsForTest`), widget 은 jsdom 에서 모든 `<img>` 에 `error` 이벤트를 일으켜 그림이 오지 않은 화면을 만든다(TC-022~024).
- 움직임(REQ-newyear-screens-007 끝 마디, ADR-0077 2.14): 로띠 자리는 내 결과 `loading` 의 GFX-06 하나다. 동작 줄이기·로띠 실패·로띠 멈춤에서 정지 그림이 남는지, 재생기를 언제 받는지, 결과가 로띠를 기다리지 않는지를 widget 으로 보고(`renderNewyearLoadingForTest`, TC-025), 첫 응답에 로띠 주소가 없는지와 용량 상한을 integration 으로 본다(`NEWYEAR_MOTION_URL_PATTERN`·`newyearMotionBudgetForTest`, TC-026). 로띠 그림 모양·길이(2.8초)·낙관 찍힘(CSS 0.4초)의 겉모습은 S5 화면 검토 몫이고, 낙관 CSS 규칙이 동작 줄이기 미디어 안에만 있는지와 `lottie-web` 가져오기가 `LottieWait.tsx` 한 곳뿐인지는 ADR-0077 7절 단위 시험 몫이다.
- device_manual: 실제 카카오톡 말풍선의 미리보기 그림 하나(TC-017, `phase: post_deploy`)다.

공통 규칙:

- 기대 글은 시험이 ADR-0072 함수(`computeTojeongGua`·`computeDdi`·`samjaeStage`·`yearGanji`)와 `newyearTexts(locale)` 를 직접 불러 만든다(ADR-0077 2.11). 띠·삼재·출생 해는 그와 따로 손셈 규칙으로도 견준다: 태어난 해 y 의 띠 지지 번호는 `(y - 4) mod 12`(0 자 ~ 11 해), 2027 날삼재 띠는 토끼(3)·양(7)·돼지(11)뿐이고 나머지는 「삼재 아님」 이다.
- 시험은 네트워크·카카오·GA4·D1 을 부르지 않고 시계를 읽지 않는다(ADR-0077 7절 전제). 운영 주소는 `NEXT_PUBLIC_SITE_URL` 을 시험 값 `https://crossfate.test` 로 준다.
- 「보이는 글」 은 `<script>`·`<style>`·`<head>` 를 뺀 본문 글이다. 영어판 한글 판정은 정규식 `/[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF]/` 이 한 번도 맞지 않는 것이고, `lang="ko"` 를 단 요소(기존 언어 바꾸기 링크 「한국어」)는 뺀다.
- 「던지지 않는다」 는 호출을 `expect(...).not.toThrow()`(비동기는 `resolves`)로 보고 시험 동안 `console.error` 호출이 0번인지 함께 본다.
- 한국어 주소는 접두어가 없다(`/newyear…`), 영어는 `/en/newyear…` 다(ADR-0077 1절, ADR-0021).
- 띠와 키트 그림 짝(손셈): 지지 번호 0~11 이 `zodiac-rat`·`zodiac-ox`·`zodiac-tiger`·`zodiac-rabbit`·`zodiac-dragon`·`zodiac-snake`·`zodiac-horse`·`zodiac-sheep`·`zodiac-monkey`·`zodiac-rooster`·`zodiac-dog`·`zodiac-pig` 다. 양띠만 slug(`goat`)와 키트 이름(`zodiac-sheep`)이 다르다(ADR-0077 1절·2.11). 시험은 이 표를 고정 파일에 글자로 적고 `kitAssetOfBranch` 결과를 기대값으로 쓰지 않는다. 띠 이름 글자: ko 쥐·소·호랑이·토끼·용·뱀·말·양·원숭이·닭·개·돼지, en rat·ox·tiger·rabbit·dragon·snake·horse·goat·monkey·rooster·dog·pig.
- 그림 자리 판정: 「그림 자리」 는 `[data-kit-slot]` 요소와 그 안의 `<img data-kit-asset>` 하나다(ADR-0077 6절 `KitFigure`). 자리 크기가 미리 있다는 것은 자리의 `style` 에 `width`·`height` 가 양의 정수 px 로 있고 안 `<img>` 의 `width`·`height` 속성이 같은 수라는 뜻이다. 대체 글이 있다는 것은 `alt` 가 앞뒤 공백을 뺀 뒤 비지 않고, en 쪽이면 한글 정규식이 맞지 않고 ko 쪽이면 한글이 하나 이상 있다는 뜻이다. 그림 주소는 정규식 `^/newyear/kit/(zodiac-(rat|ox|tiger|rabbit|dragon|snake|horse|sheep|monkey|rooster|dog|pig)|book-tojeong)-(384|160|192)\.webp\?v=[^&#]+$` 에 맞는다.
- `.glb` 0건 판정: 서버 HTML 은 `newyearAssetUrlsForTest(html)` 의 모든 주소에서, jsdom 화면은 시험이 갈아 끼운 전역 `fetch` 대역과 문서의 모든 `src`·`href`·`srcset` 에서 쿼리·조각을 뗀 경로가 대소문자 없이 `.glb` 로 끝나거나 `.glb` 를 품는 것이 0개다.
- 「출생 해 글자 없음」 대조: 표본의 네 자리 출생 해를 글자로 찾는다. 다만 보려는 해 「2027」 은 그림 제목(ko 「2027 신년 운세」)·띠 글(ADR-0077 2.3)·한 줄 총평에 바르게 들어가므로, 출생 해가 2027 인 Y-2027 은 보려는 해 글이 함께 실리는 곳(미리보기 그림 글·서버 로그)에서 글자 대조를 하지 않는다. 대신 같은 띠의 태어난 해 표본 Y-1991(둘 다 양, 토큰 `goat`)과 견준다: 그 곳의 글이 Y-1991 의 것과 같으면 출생 해가 실리지 않은 것이다. 보려는 해 글이 실리지 않는 곳(공유 주소·og:image 주소·클립보드 값)은 Y-2027 도 「2027」 이 없어야 한다.

기준 표본(고정 파일 `test/acceptance/newyear-screens/fixtures/samples.ts`):

| 이름 | 입력 | 고른 까닭 |
|---|---|---|
| S-solar | 생년월일 양력 1984-04-15 | 양력 생년월일 |
| S-lunar | 생년월일 음력 1984-03-15(평달) | 음력 생년월일(UX-02 시안 예시) |
| S-leap | 생년월일 음력 2020-04-10 윤달 | 윤달 생년월일(2020 은 윤4월이 있다) |
| S-before-ipchun | 생년월일 양력 1990-02-03 | 입춘(1990-02-04) 앞, 설(1990-01-27) 뒤라 두 기준 띠가 갈린다(입춘 기준 뱀, 설 기준 말) |
| S-ipchun-day | 생년월일 양력 1990-02-04 | 입춘 당일, 시각 확인 표지 |
| S-after-ipchun | 생년월일 양력 1990-02-05 | 입춘 뒤, 두 기준 모두 말 |
| S-rabbit / S-goat / S-pig | 생년월일 양력 1987-06-01 / 1991-06-01 / 1983-06-01 | 2027 삼재띠 셋(날삼재) |
| Y-1984 | 태어난 해 1984 | 태어난 해만(쥐, 삼재 아님) |
| Y-1987 / Y-1991 / Y-1983 | 태어난 해 | 태어난 해만의 삼재띠 셋 |
| Y-1940 / Y-2027 | 태어난 해 | 받는 해의 두 끝(ADR-0077 2.2) |

TC 와 구현 task 의 짝(원문): 계산·화면 값 TC(003·012)는 `server/newyear/*` task, 입력 폼 TC(002·009)는 `NewyearForm` task, 결과 화면 TC(008·010·019·020)는 `NewyearResultSheet`·`NewyearMyResult` task, 공유 TC(004·005·011)는 `share.ts`·`NewyearShareActions`·`opengraph-image` task, 공개 쪽 TC(006·018)는 공개 쪽 라우트·등록표 task, 첫 화면 입구 TC(001)는 `NewyearEntryBand` task, 영어 글 묶음 TC(021)는 `readings.en.ts` task, 이벤트 TC(013~016)는 이벤트 배선 task, 그림 TC(022~024)는 키트 반입·`kit.ts`·`KitFigure` task(그 task 가 결과 화면·공개 쪽·입력 화면 task 뒤에 그림 자리를 다는 꼴이면 그 task)다. 움직임 TC(025·026)는 로띠 반입·`motion.ts`·`LottieWait` task 다. 그 task 는 결과 화면·공개 쪽·입력 화면·공유 쪽 task 뒤에 둔다(TC-026 이 그 쪽들의 첫 응답을 받는다). 한 TC 의 머리 단언은 그 TC 를 소유한 task 의 심볼만 견준다. 다른 task 가 채울 값(영어 글 묶음의 본문)은 `newyearTexts(locale)` 를 불러 기대값으로 쓰고 상수로 적지 않는다.

이 계획의 실제 배정(INDEX 덮기 표):

- TASK-1: 003·021
- TASK-2: 002·004·005·008·009·010·011·012·013·014·016·019·020·022·025
- TASK-3: 001·006·007·015·018·023·024·026(·017 배포 뒤)

TC-012 는 공유 쪽·미리보기 그림을 받아서, TC-022 는 결과 화면 그림 자리를 봐서 화면 task 에 두었다.

## 3. 테스트 계획 2절 TC 원문

원본: 같은 파일, git_blob `93a333e6d2ef72618c303f027cde9404caa13a63`. 각 TC 의 원문은 그 TC 를 green 으로 만드는 task 의 context 파일에도 그대로 있다.

- TC-003·021: `context/TASK-1.md` 2절
- TC-002·004·005·008·009·010·011·012·013·014·016·019·020·022·025: `context/TASK-2.md` 2절
- TC-001·006·007·015·017·018·023·024·026: `context/TASK-3.md` 2절

세 파일의 TC 절을 합치면 테스트 계획 2절 전부(TC-001~026)다. 시험은 그 문장을 그대로 옮긴다.

## 4. 테스트 계획 4절 실행 환경 원문

원본: 같은 파일, git_blob `93a333e6d2ef72618c303f027cde9404caa13a63`

- 테스트 루트: widget TC(002·003·005·008·009·010·011·013~016·019·020·021·022·024·025)는 `test/acceptance/newyear-screens/`, integration TC(001·004·006·007·012·018·023·026)는 `integration_test/acceptance/newyear-screens/` 에 둔다. 고정 표본은 `test/acceptance/newyear-screens/fixtures/samples.ts` 다. 두 루트는 Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`)와 QA 소스 쓰기 범위(`test/acceptance/**`·`integration_test/acceptance/**`) 안이고 경로에 `acceptance` 가 들어 ADR-0077 7절 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance …`)에서 돌고 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다.
- 실행기: vitest(Source lockfile 의 고정 판). widget 파일은 머리에 `// @vitest-environment jsdom`, integration 파일은 `// @vitest-environment node` 를 둔다. 시험 이름은 `it('TC-newyear-screens-NNN <시나리오>', …)` 꼴로 TC-ID 를 앞머리에 둔다.
- jsdom 대역: `matchMedia('(prefers-reduced-motion: reduce)')`(TC-025 는 `renderNewyearLoadingForTest` 의 `reducedMotion` 으로 준다), 가짜 시계(`vi.useFakeTimers`, TC-025 만), `IntersectionObserver`(첫 보임 이벤트), `navigator.share`·`navigator.clipboard.writeText`, `navigator.onLine`, `next/navigation` 의 `useRouter`. 카카오 SDK 는 `captureOutgoingShares`·`withKakaoKeyForTest`(ADR-0060), GA4 는 `installGtagProbe`(ADR-0024) 그대로다.
- 환경값: `NEXT_PUBLIC_SITE_URL=https://crossfate.test` 를 시험이 준다. CI job env 에 카카오 키·측정 ID 를 두지 않는다.
- 시간대: 시험은 `TZ` 를 정하지 않고 `Date` 로 생일을 만들지 않는다. 입력은 문자열 칸으로만 준다.
- 외부 호출: 없다. 전역 `fetch` 는 `fetchNewyearPageForTest`·`fetchNewyearOgImageForTest` 안의 서버 렌더만 탄다. TC-024·025 는 전역 `fetch` 를 주소를 적어 두는 대역으로 갈아 끼우고(TC-025 는 `newyearMotionSrc()` 에 작은 로띠 JSON 을 준다) 바깥으로 나가지 않는다.
- golden: 없다.
- device_manual(TC-017): 카카오톡 최신판이 깔린 안드로이드나 iOS 휴대폰 한 대, 운영 crossfate.app. 서명은 배포 뒤에 남긴다.

## 5. 테스트 계획 N절에서 이 task 가 따를 줄(원문 요지)

- 설 날짜: 2027년 음력 1월 1일의 합삭이 2027-02-06 15:56 UTC 무렵이라 한국 표준시로는 2월 7일 00시대, 중국 표준시로는 2월 6일 23시대다. 그래서 한국 설 2027-02-07(일), 중국 설 2027-02-06(토)이다. S4b 의 QA 작성 task 가 고정 파일 머리에 한국천문연구원 음양력 2027 쪽 주소와 옮긴 날짜를 적는다. 다르면 TC-007·019 의 날짜 문장과 UX 문구를 함께 고칠 일이라 상류로 올린다.
- 맞출 곳 1: UX-01 3절의 지원 밖 문구가 「1900년부터 2027년」 이다. TC-002 는 「1940」 문구를 기대한다.
- 맞출 곳 4: TC-015·016·024 는 공개 쪽과 공유 쪽을 기본 내보내기(`NewyearDdiPage`·`NewyearSharedPage`)를 불러 jsdom 에 그린다. 서버 전용 API 때문에 jsdom 에서 그릴 수 없으면 TASK-0a 가 `renderNewyearDdiPageForTest`·`renderNewyearSharedPageForTest` 같은 진입점을 6절 꼴로 더해야 한다.
- `baseline: green`: 없다. 모든 자동 TC 가 새 라우트·새 부품·새 함수에 기대어 작성 직후 red 다.
- `phase: post_deploy`: TC-017 하나다.

## 6. 지표 이벤트(analytics-spec) 요지

원본: Product `epics/newyear-screens/analytics-spec.md`, git_blob `12af0d8040eff98cb3e4d0594d1163cb346ad175`. 이벤트 TC(013~016)의 원문은 `context/TASK-2.md`·`context/TASK-3.md` 에 있다. 세는 시점 원문은 `context/TASK-2.md` 4절이다.
