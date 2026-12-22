# context TASK-1 — 정본 사본

S4b 워커는 Product 를 읽지 못한다. 그래서 이 task 가 따르는 설계 원문을 옮겨 둔다. 원문과 다르면 원문이 이긴다.

- 시그니처: `context/TASK-0a.md` 1절(ADR-0077 6절)
- Source 와 다른 곳: `impl/TASK-0a.md` 확인표
- 색 값: brief.md 4.8 DESIGN.md 사본 「한국 판」 색 표(`kr-*` 스물일곱)
- 그림 대체 글: brief.md 4.1~4.3 의 3절 문구표

## 1. AC 원문

원본: Product `epics/newyear-screens/prd.md`, git_blob `22836ec81123544a9cb69d485ee905a6d44ef7c2`

- AC-newyear-screens-003: 기준 표본(양력 생년월일, 음력·윤달 생년월일, 입춘 앞뒤 출생, 태어난 해만 넣은 입력, 2027 삼재띠 셋)을 두 언어의 입력 화면에 하나씩 넣어 결과 보기를 실행하면 결과 화면의 총평·열두 달 글·띠·삼재 단계·띠 글·기준 설명·참고용 문장이 같은 입력으로 신년 계산을 직접 부른 값과 글자까지 같고, 태어난 해만 넣은 표본에는 총평·열두 달 칸 없이 토정비결 안내 문구가 보이며, 입력 화면과 결과 화면 머리의 그림은 양(zodiac-sheep), 결과 띠 칸의 그림은 그 표본 띠의 동물(zodiac-<띠>), 생년월일 전체 표본의 토정비결 풀이 자리 그림은 옛 책(book-tojeong)의 소재 정지 그림이다.
- AC-newyear-screens-007: 영어 결과 화면(생년월일 입력과 태어난 해 입력 하나씩)과 영어 공개 쪽 12개를 요청하면 화면마다 「Tojeong Bigyeol」 을 설명하는 문장(결과 화면), 「samjae」 를 민속으로 설명하는 문장, 「February 7, 2027」 을 한국 설로, 「February 6, 2027」 을 중국 설로 적은 문장이 있고, 띠·괘의 한국어 이름 표기를 뺀 화면 글에 한글 문장이 0개다.

## 2. TC 원문

원본: Product `epics/newyear-screens/test-plan.md`, git_blob `93a333e6d2ef72618c303f027cde9404caa13a63`. 공통 규칙·기준 표본은 `context/TASK-0d.md` 2절이다.

### TC-newyear-screens-003 기준 표본마다 화면 값이 같은 입력으로 신년 계산을 직접 부른 값과 글자까지 같고 입력에 맞는 칸만 있다
verifies: AC-newyear-screens-003; oracle: widget

- 전제: 1절 기준 표본 전부, 두 언어.
- 동작: 표본마다 `submitNewyearForTest(locale, input)` 을 부른다. 생년월일 표본은 같은 입력과 `targetYear: 2027` 로 `computeTojeongGua`·`computeDdi` 를 직접 부르고 `newyearTexts(locale).tojeongReading(gua.key)`·`ddiYearReading(branch, 2027, stage, split)` 으로 기대 글을 만든다. 태어난 해 표본은 `computeDdi({ birth: { year, month: 3, day: 1 }, targetYear: 2027 })` 와 같은 글 함수로 만든다.
- 관측 결과: 모든 표본이 `ok: true` 다. 생년월일 표본은 `view.input === 'birth_date'`, `view.tojeong.guaKey` 가 직접 셈한 괘 키, `view.tojeong.overview`·`months`(12개)·`basisText` 가 기대 글과 `===` 로 같다. `view.ddi.ipchun`·`seol` 의 지지·단계, `view.ddi.split`·`timeCheckNeeded` 가 `computeDdi` 결과와 같고 `ddiText`·`samjaeText`·`splitText`·`basisText`·`disclaimer` 가 기대 글과 같다. S-before-ipchun 은 `split: true` 이고 `seol` 이 null 이 아니다. `split` 이 false 인 생년월일 표본(S-solar·S-lunar·S-leap·S-after-ipchun·삼재띠 셋 등)은 `view.ddi.seol` 이 null 이다(ADR-0077 6절 「seol 은 split 일 때만」, UXDR-0070 띠 하나 규칙). S-ipchun-day 의 `timeCheckNeeded` 는 `computeDdi` 가 낸 값 그대로다. 태어난 해 표본은 `view.input === 'birth_year'`, `view.tojeong === null`, `view.ddi.seol === null`, `split === false` 이고 띠 지지 번호가 `(year - 4) mod 12` 다. 삼재띠 표본 여섯(S-rabbit·S-goat·S-pig·Y-1987·Y-1991·Y-1983)은 단계가 날삼재이고 나머지는 「삼재 아님」 단계다. Y-1940·Y-2027 은 `ok: true` 다.

### TC-newyear-screens-021 영어 글 묶음이 144괘·열두 띠·삼재 단계를 모두 덮고 한글이 하나도 없다
verifies: AC-newyear-screens-007; oracle: widget

- 전제: `apps/web/content/newyear/readings.en.ts` 의 내보낸 값(ADR-0077 6절).
- 동작: `listNewyearTextsEn()` 과 `TOJEONG_READINGS_EN`·`DDI_YEAR_READINGS_EN`·`SAMJAE_STAGE_TEXTS_EN` 을 읽는다. `newyearTexts('en')` 으로 144괘 키마다 `tojeongReading`, 지지 0~11 과 단계마다 `ddiYearReading(branch, 2027, stage, false)` 를 부른다.
- 관측 결과: `listNewyearTextsEn()` 의 모든 글이 빈 문자열이 아니고 한글 정규식이 한 번도 맞지 않는다. `TOJEONG_READINGS_EN` 의 키 집합이 `ALL_GUA_KEYS` 144개와 같고 괘마다 열두 달 글이 12개다. `DDI_YEAR_READINGS_EN[2027]` 이 12개이고 i 번째 글에 `DDI_NAMES_EN[i]` 의 영어 이름과 「2027」 이 든다. `SAMJAE_STAGE_TEXTS_EN` 이 단계 넷을 모두 덮는다. `newyearTexts('en')` 호출이 모두 `ok: true` 다. `NEWYEAR_DISCLAIMER_EN` 이 「For entertainment and reference only. Make important decisions on your own.」 이다.

## 3. ADR-0077 해당 절 원문

원본: Product `decisions/adr/0077-newyear-screens-routes-share-og.md`, git_blob `7dded9209cf37d238bfc841cb893040dc2ee5ce6`

### 2.2 입력과 계산(서버 액션, 저장 없음)

- 입력 폼은 두 꼴이다. 생년월일(`{ mode: 'date', calendar: 'solar'|'lunar', year, month, day, leap }`)과 태어난 해(`{ mode: 'year', year }`). 칸 값은 문자열로 받아 서버 액션이 정수로 읽는다.
- 서버 액션 `submitNewyearInput(locale, input)` 이 검사와 계산을 함께 한다. 오류면 `{ ok: false, errors }` 를 돌려주고 폼은 넣은 값을 그대로 둔 채 칸 옆에 그 언어의 까닭을 보인다(AC-newyear-screens-002). 예외를 밖으로 던지지 않는다. 오류 꼴은 `empty`(빈 칸), `invalid_date`(없는 날짜), `birth_after_target`(2027 보다 늦은 출생), `year_out_of_range`(지원 밖)다. 앞 셋은 ADR-0072 의 `TojeongError`·`DdiError` 를 그대로 옮긴다.
- 받는 해는 1940~2027 이다. 아래 끝은 ADR-0072 `SUPPORTED_YEAR_RANGE.min`, 위 끝은 보려는 해 `NEWYEAR_TARGET_YEAR = 2027` 이다. UX-01 의 「1900년부터 2027년」 문구는 「1940년부터 2027년」 으로 숫자만 바꾼다(UX-01 106줄의 지시대로, 디자이너 몫. N절).
- 생년월일 입력은 `computeTojeongGua` 와 `computeDdi` 를 같은 입력과 `targetYear: 2027` 로 부르고 `tojeongReading(gua.key)`, 두 기준 띠마다 `ddiYearReading(branch, 2027, stage, split)` 을 불러 `NewyearView` 로 묶는다. 출생 시각은 받지 않는다(`birthTime` 없음). `timeCheckNeeded` 는 화면에 시각 확인 표지로 그대로 보인다.
- 태어난 해 입력은 새 계산을 만들지 않고 그해 양력 3월 1일을 생일로 `computeDdi({ birth: { year, month: 3, day: 1 }, targetYear: 2027 })` 를 부른다. 3월 1일은 어느 해든 입춘(2월 3~5일)과 설(1월 21일~2월 20일) 뒤라 두 기준 띠가 같고(`split: false`) 그 띠는 `yearGanji(year).branch` 와 같다. 화면은 그 띠 하나와 「1~2월 초에 태어났다면 앞 해 띠일 수 있어요.」 를 보이고 총평·열두 달 칸 없이 토정비결 안내를 둔다(AC-newyear-screens-003, PRD N절 「태어난 해만」). 2027 은 3월 1일 출생이 보려는 해 안이라 `birth_after_target` 이 아니다. 이 두 성질(띠 일치, 2027 통과)은 단위 시험이 1940~2027 모든 해에 대해 본다.
- 서버 액션은 입력을 D1·KV·로그·GA4 어디에도 쓰지 않는다. 오류 보고(기존 `console.error` 경로)에 입력 값을 싣지 않는다. 그래서 생년월일이 서버에 남지 않는다(REQ-newyear-screens-003).

### 2.3 화면 값과 글(언어별 글 묶음)

- `NewyearView` 는 화면이 보이는 값만 담는다(6절). 글은 함수가 낸 문자열을 손대지 않고 담는다(AC-newyear-screens-003 「글자까지 같다」).
- 한국어 글은 ADR-0072 의 `tojeongReading`·`ddiYearReading`·`NEWYEAR_DISCLAIMER` 를 그대로 쓴다.
- 영어 글은 형제 에픽에 없다. AC-newyear-screens-007(영어 화면에 한글 문장 0개)과 AC-newyear-screens-003(결과 글이 계산의 글과 같다)을 함께 지키려고 같은 키 꼴의 영어 글 묶음을 `apps/web/content/newyear/readings.en.ts` 에 새로 둔다. 144괘 총평·열두 달, 2027 띠 열두 글, 삼재 단계 넷, 기준 설명·참고용 문장이다. `packages/narrate` 는 고치지 않는다. 화면은 `newyearTexts(locale)` 하나로 언어의 글 묶음을 고른다. ko 는 narrate 함수에 넘기고 en 은 이 파일을 같은 규칙(키 144개, 달 열둘, 띠 글에 띠 이름과 「2027」)으로 읽는다. 영어 글 묶음이 이 에픽의 범위인지는 PRD 문장(「새로 쓰는 것은 화면 문구와 영어 설명뿐」)과 엇갈려 N절 상류 확인 요청 1 에 올린다. 답이 오기 전까지 이 설계로 간다. 답이 「영어 결과 본문은 짧은 영어 요약」 이어도 바뀌는 것은 이 파일의 글뿐이다.
- 영어 띠 이름은 `Rat (Jwi)` 꼴로 영어 이름과 로마자 한국어 이름을 함께 쓴다(UX-02 128줄). 띠 slug 는 영어 소문자 `rat, ox, tiger, rabbit, dragon, snake, horse, goat, monkey, rooster, dog, pig` 이고 순서는 ADR-0072 지지 번호(0 자 ~ 11 해)다(`DDI_SLUGS`).

### 2.4 공유 주소(이 task 몫: 토큰·주소 함수)

- 토큰은 생년월일 입력이면 `<괘 키>-<띠 slug>`(예 `811-goat`), 태어난 해 입력이면 `<띠 slug>`(예 `goat`)다. 두 기준 띠가 갈리면 결과 화면이 먼저 보이는 입춘 기준 띠를 싣는다. 주소는 `publicPath(locale, '/newyear/r/' + token)` 이고 절대 주소는 `getSiteOrigin()` 을 앞에 붙인다(ADR-0009). 쿼리·UTM 을 붙이지 않는다.
- 괘 키는 세 자리(상 1~8, 중 1~6, 하 1~3)라 생년월일 숫자가 들지 않는다. 태어난 해도 싣지 않는다(AC-newyear-screens-004).
- `parseShareToken(token)` 은 괘 키가 `ALL_GUA_KEYS` 에 있고 slug 가 `DDI_SLUGS` 에 있을 때만 값을 낸다. 아니면 null 이다.
- 공유로 연 결과는 토큰만으로 `buildSharedNewyearView(locale, token)` 이 그린다. 총평·열두 달은 `tojeongReading(guaKey)`, 띠는 토큰의 띠 하나, 삼재 단계는 `samjaeStage(branch, yearGanji(2027).branch)`, 띠 글은 `ddiYearReading(branch, 2027, stage, false)` 다. 그래서 공유한 사람이 본 총평(태어난 해만이면 띠 글)·띠·삼재 단계가 글자까지 같다(AC-newyear-screens-004). 셈 근거는 생년월일에서 나온 값(바꾼 음력 날짜)을 빼고 기준 설명 글만 보인다.

### 2.5 미리보기 그림(이 task 몫: 한 줄 총평·OG 그림 사본)

- 그림은 webp 가 아니라 반입 스크립트가 만든 PNG 사본(`zodiac-<키트 이름>-og.png`, 긴 변 320)을 `kitOgDataUri(asset)` 의 data URI `img` 로 넣는다. 읽는 길은 ADR-0051 `typeArtDataUri` 와 같은 장치다(TASK-0a 가 그 장치를 확인해 그대로 쓴다). 바깥 주소로 그림을 받으러 가지 않는다.
- 한 줄 총평은 `oneLineSummary(text, max)` 가 총평(태어난 해만이면 띠 글)의 첫 문장(첫 `.`·`?`·`!` 까지)을 내고 `max` 자를 넘으면 `max` 자에서 자르고 `…` 을 붙인다. ko 는 34자(UX-02), en 은 60자다.
- 글꼴: 낙관 한자는 2.13 의 Noto Serif KR 700 지지 12자 부분집합 파일(ttf)을 `ImageResponse` 의 `fonts` 로 넘긴다. Satori 는 woff2 를 읽지 못하므로 화면용 Hahmlet·Gothic A1 woff2 를 OG 에 넣지 않는다. 제목 「2027 신년 운세」 를 Hahmlet 으로 그릴 수 있으면(ttf 를 얻을 수 있으면) 그렇게 하고 아니면 기존 OG 글꼴로 둔다. 바깥 글꼴 서버를 부르지 않는다.
- 색은 DESIGN.md 「한국 판」 절의 `kr-*` 토큰을 앱 토큰 모듈(`apps/web/lib/newyear/kr-tokens.ts` 의 `KR_COLORS`)에서 읽어 쓰고 OG 파일에 색 값을 글자로 적지 않는다. 같은 값을 신년 라우트의 CSS 변수(`--kr-*`)도 쓴다. DESIGN.md 에 없는 색은 쓰지 않는다(S4b `ui_lint`).

### 2.11 그림 소재(korean-3d-kit 정지 그림)

- 반입: `scripts/import-newyear-kit.mjs <키트 render 디렉토리>` 가 Product `references/korean-3d-kit/render/` 의 `zodiac-{rat,ox,tiger,rabbit,dragon,snake,horse,sheep,monkey,rooster,dog,pig}.webp` 열둘과 `book-tojeong.webp` 하나를 읽어 `apps/web/public/newyear/kit/` 에 크기별 사본을 쓴다. 원본 바이트는 고치지 않고 sha256 을 매니페스트 `apps/web/public/newyear/kit/manifest.json` 에 적는다. 책력(`book-chaekryeok*`)·소나무(`element-wood`)·산통·`.glb` 는 옮기지 않는다.
- 크기별 사본은 자리의 두 배 폭 이상이다. 예외는 폭 1280 결과 머리 판의 양(240 자리)이고 `-384.webp`(1.6배)로 덮는다. 띠 동물과 양은 `<이름>-384.webp`(머리 판 120~240·띠 패 88·현판 120·192·예시 카드 96 자리), `<이름>-160.webp`(「다른 띠 보기」 칸 52·72 자리), 옛 책은 `book-tojeong-384.webp`(88·152 자리, 5차 책 칸 UXDR-0071)다. 크기 묶음(384·160·192)과 사본 수(37장)는 그대로다. 192 크기는 이제 쓰는 자리가 없지만 `KitSize` 에 남겨 둔다(반입 스크립트는 192 사본을 만들지 않는다). OG 용으로 띠 동물 열둘의 `<이름>-og.png`(긴 변 320)를 더한다. 줄이기와 PNG 바꾸기는 `sharp` 로 한다. `next` 의 선택 의존이라 저장소에 있으면 그것을 쓰고 없으면 루트 devDependency 로 더한다(TASK-0a 확인). 스크립트의 `--check` 는 원본 sha256 이 매니페스트와 같은지와 사본 서른일곱 장(동물 열둘 × 셋, 책 하나)이 있는지만 본다. 이 확인은 단위 시험이 같은 함수로 해서 CI 명령을 늘리지 않는다(7절).
- 이름 대응: `kitAssetOfBranch(branch)` 가 지지 번호를 키트 이름으로 바꾼다. 영어 slug 는 `goat` 이고 키트 이름은 `zodiac-sheep` 이다. 다른 열하나는 `zodiac-<slug>` 다. 화면 코드에서 `/newyear/kit/` 주소를 글자로 만드는 곳은 `kitImageSrc(asset, size)` 하나다. 주소에는 매니페스트 해시에서 낸 `?v=<KIT_VERSION>` 을 붙인다(캐시 무효화).
- 그리기: 모든 그림 자리는 `KitFigure` 한 부품이다. 바깥 `span` 이 `width`·`height` 를 미리 잡고 자리 바탕 조각을 깐다(`surface` prop 은 자리 역할 `head`·`ddi`·`book` 이고 바탕 색은 판이 정한다. `data-kit-surface=<역할>` 에 신년 레이아웃 CSS 가 `var(--kr-surface-<역할>)` 를 깔고 그 변수는 밝은 판 `kr-chija`·`kr-yeonchija`·`kr-saemosi`, 어두운 판 `kr-jagae-hero` 자리(`JagaeHero` 가 깔린다)·`kr-mosi-muted`·`kr-mosi-muted` 다. 판은 CSS `prefers-color-scheme` 으로만 갈려 서버 HTML 과 그림 자리 크기는 두 판이 같다. 옻칠·쪽 바탕은 고를 수 없다). 안의 `<img>` 가 같은 `width`·`height` 속성, `alt`(그 언어 문구, UX-01~03 3절), `decoding="async"`, `data-kit-asset=<키트 이름>` 을 단다. 머리 판과 현판 그림은 `loading="eager"`, 나머지는 `loading="lazy"` 다. `next/image` 는 쓰지 않는다. 그림이 막히거나 늦어도 자리 크기가 그대로라 글과 버튼이 밀리지 않고 처음부터 보인다(AC-newyear-screens-006). 그림 미리 불러오기(`link rel="preload"`)는 두지 않는다.
- 자리와 그림: 입력·결과 머리 판은 `zodiac-sheep`(입력 120·192, 결과 160·240), 결과 띠 패는 그 기준 띠의 동물(88·88, 두 기준 띠가 같으면 한 번만, 갈릴 때만 패 둘), 생년월일 결과의 한 해 총평 옆은 `book-tojeong`(88·152, 책 칸 폭 104·176 에 맞춤), 공개 쪽 현판은 그 띠 동물(120·192), 「다른 띠 보기」 는 열두 동물(52·72, 폭 390 은 4×3, 폭 1280 은 3×4), 입력 화면 폭 1280 예시 칸은 `zodiac-rat`(96)이다. 앞 숫자가 폭 390, 뒤 숫자가 폭 1280 의 그림 크기다. 크기는 두 판이 같다. 태어난 해 결과와 공유로 연 `ddi` 토큰 결과에는 책 그림이 없다.
- 대체 글은 `newyear.kit.alt.<자리>.<키트 이름>` 이다(Source 에서는 `apps/web/i18n/{ko,en}/newyear-kit.json`, TASK-0a 확인표). 자리는 `head`·`book`·`ddi`·`grid` 넷이다. UX 명세가 자리마다 문구를 달리 적었기 때문이다(띠 패 「받침 위의 점토 쥐」, 다른 띠 칸 「점토 쥐」). 문구는 UX 명세 3절 그대로이고 비지 않는다. 낙관 한자는 `aria-hidden` 이다.
- 3D 없음: `apps/web/app/[locale]/newyear/` 와 `components/newyear/` 아래 파일은 `three`·`@react-three/*`·ADR-0057 장면 모듈을 가져오지 않고 `.glb` 를 가리키지 않는다. 단위 시험이 두 디렉토리 소스에서 그 가져오기와 `.glb` 글자가 0개인지 본다.

### 2.13 한국 판 토큰과 서체

- 색: `apps/web/lib/newyear/kr-tokens.ts` 가 DESIGN.md 「한국 판」 의 색 스물일곱(5차에 `kr-chija-mid` 가 더해졌다)을 `KR_COLORS` 로 낸다. 신년 라우트 레이아웃과 첫 화면 입구 줄이 이 값으로 `--kr-*` CSS 변수를 단다. 다른 화면의 지금 토큰은 그대로 둔다. Tailwind 는 `var(--kr-*)` 를 가리키는 이름으로만 쓴다.
- 판: 역할 변수(`--kr-bg`·`--kr-piece-*`·`--kr-seam-line`·`--kr-text`·`--kr-surface-*` 등)는 `KR_THEMES.day`·`KR_THEMES.night` 두 표에서 나온다. 신년 레이아웃이 밝은 판 값을 기본으로 달고 `@media (prefers-color-scheme: dark)` 안에서 어두운 판 값으로 덮는 스타일 한 덩이(`krThemeCss()`)를 서버 HTML 에 넣는다. 판을 서버가 고르지 않으므로 같은 HTML 이 두 판을 다 그리고 깜박임·쿠키·스크립트가 없다. 설정을 모르는 브라우저는 미디어 질의가 맞지 않아 밝은 판이다. 판을 바꾸는 단추는 두지 않는다.
- 자개 그림: 자개 띠(GFX-02, 높이 12px)와 자개 머리 판(GFX-03)은 그림 파일이 아니라 인라인 SVG 부품 `JagaeBand`·`JagaeHero` 다. 색은 `kr-jagae`·`kr-jagae-deep`·`kr-jagae-teal`·`kr-jagae-pink`·`kr-jagae-violet` 변수만 쓴다. 두 부품은 늘 HTML 에 있고 밝은 판에서는 CSS 로 숨긴다(`[data-kr-night-only]`). 장식이라 `aria-hidden` 이다. 조각보 짜임 결은 CSS 배경(선형 그라데이션)으로 그리고 그림 파일을 더하지 않는다.
- 5차 주인공 조각: 어두운 판의 `JagaeHero` 는 `kr-ottchil` 바탕 위에 귀갑 자개 조각 두 줄·끊음질 상사 선·여섯 쪽 메달을 인라인 SVG `<path>`·`<rect>` 로 박는다(kr-najeon-hero). 조각마다 색은 `var(--kr-jagae*)` 다섯 가운데 하나, opacity 0.78~1 의 고정 표에서 고르고 그라데이션·무작위를 쓰지 않는다. 자리 크기는 결과 168×146·252×219, 입력·공개 쪽 132×114·196×170 이고 부품이 `width`·`height` prop 으로 받는다. 밝은 판에는 `JogakHeroDay` 를 둔다(kr-jogak-hero-day). 가운데 `kr-chija` 한 장과 양옆 크기가 다른 조각 셋씩(`kr-yeonchija`·`kr-chija-mid`·`kr-yeonjjok`·`kr-yeonssuk`, 옆 조각 폭 44·64)을 `kr-seam-day` 솔기로 잇는 HTML 격자이고 안쪽 시접 3px 띠는 CSS `box-shadow: inset` 이 아니라 안쪽 테두리 요소다. 두 부품은 늘 HTML 에 있고 판에 맞지 않는 쪽을 `[data-kr-night-only]`·`[data-kr-day-only]` CSS 로 숨긴다. 둘 다 `aria-hidden` 이고 `<img>`·바깥 주소가 없다.
- 5차 천 결(kr-mosi-weave): 고르지 않은 올 간격(1.1~1.7px)과 13.7px 마디는 CSS `repeating-linear-gradient` 두 겹(가로·세로)의 고정 값으로 그린다. 읽기 조각은 같은 결을 opacity 반으로 깐다.
- 아래 내비게이션과 고름 표시는 56×32 네모 조각이고 알약 꼴을 쓰지 않는다. 기존 공통 내비게이션 부품을 신년 라우트에서만 `kr-*` 변수로 칠한다.
- 서체: Hahmlet(kr-display·headline·brand·reading)과 Gothic A1(kr-body·label·caption)은 `next/font/local` 로 저장소 안 파일(OFL 1.1, 기존 의존인 @fontsource 계열이 있으면 그 woff2, 없으면 커밋한 woff2)을 자체 호스팅하고 `display: 'swap'` 으로 둔다. 낙관(kr-seal)은 Noto Serif KR 700 에서 지지 12자 `子丑寅卯辰巳午未申酉戌亥` 만 자른 부분집합 파일 하나(`apps/web/assets/fonts/noto-serif-kr-700-branches.ttf`)를 커밋해 화면은 `next/font/local`, OG 는 같은 ttf 를 쓴다. 라이선스 글은 `apps/web/assets/fonts/OFL-*.txt` 로 함께 둔다. `next/font/google` 은 쓰지 않는다.
- 세 서체는 신년 라우트 레이아웃에서만 불러 다른 화면의 첫 그리기 무게를 늘리지 않는다.

### 2.14 움직임(이 task 몫: 반입·상한·레이아웃 낙관 CSS)

- `.lottie` 다루기: `ux/assets/gfx-06.lottie` 는 dotLottie(zip) 꼴이다. 반입 스크립트 `scripts/import-newyear-motion.mjs <gfx-06.lottie 경로>` 가 zip 안의 애니메이션 JSON 하나를 꺼내 `apps/web/public/newyear/motion/gfx-06.json` 으로 쓰고 원본 sha256 과 JSON 바이트를 `apps/web/public/newyear/motion/manifest.json` 에 적는다. JSON 에 바깥 그림(`assets[].p` 가 주소인 것)이나 글꼴(`fonts`)이 있으면 실패한다. 색은 로띠 안에 굳은 값이라 DESIGN.md 「한국 판」 값과 같은지를 단위 시험이 본다. 주소는 `?v=<MOTION_VERSION>` 을 붙인다. `--check` 는 단위 시험이 같은 함수(`checkMotionOutputs`)로 해서 CI 명령을 늘리지 않는다.
- 용량 상한: 재생기 청크 gzip 60KB 이하, `gfx-06.json` 원본 40KB 이하. 재생기 크기는 설치된 `lottie_light.js` 의 gzip 크기로 단위 시험이 본다.
- 낙관 CSS: 신년 레이아웃의 스타일에 `@media (prefers-reduced-motion: no-preference) { [data-seal-stamp] { animation: kr-seal-stamp 400ms 1 both } }` 한 덩이를 둔다. 동작 줄이기면 규칙이 맞지 않아 처음부터 찍힌 낙관이다. easing 은 CSS 기본값(`ease`)을 쓴다. 움직임은 `scale(1.15)→scale(1)`·`opacity 0→1` 이다.

### 7절 단위 시험(이 task 몫, CIC-0001 이 돈다)

- 토큰 파싱, 태어난 해 1940~2027 띠 일치, `oneLineSummary`, 영어 글 한글 0개와 키 대응, `checkKitOutputs` 의 사본 37장·매니페스트, `kitAssetOfBranch` 열두 대응, 신년 디렉토리 소스의 3D 가져오기·`.glb` 글자 0개, 대체 글 키가 두 언어에 다 있고 비지 않음.
- `checkMotionOutputs` 의 JSON 존재·상한·바깥 그림/글꼴 0, 로띠 JSON 채움 색이 모두 `KR_COLORS` 값인지, 신년 레이아웃 스타일의 낙관 움직임이 `prefers-reduced-motion: no-preference` 안에만 있는지.
- `KR_COLORS` 스물일곱이 DESIGN.md 「한국 판」 값과 같은지, `KR_THEMES.day`·`KR_THEMES.night` 의 키가 같고 값이 모두 `KR_COLORS` 키나 `transparent` 인지, `krThemeCss` 가 어두운 판을 `prefers-color-scheme: dark` 안에만 두는지, `JagaeBand`·`JagaeHero` 소스에 `#` 색 값과 바깥 주소가 0개인지, 낙관 부분집합 ttf 가 지지 12자를 모두 담는지, 신년 디렉토리 소스에 `next/font/google`·바깥 글꼴 주소가 0개인지.
- 키트 반입 확인은 이 시험이 키트 경로가 있는 기계에서만 원본을 보고 CI 에서는 사본과 매니페스트만 본다.

### N절 원본 경로

- 키트 원본 경로: Product `references/korean-3d-kit/render/`(이 기계에서는 `~/Product/crossfate/references/korean-3d-kit/render/`). 원본 열셋 가운데 `zodiac-sheep.webp` 이 양띠다. 원본 픽셀 크기는 매니페스트가 적는다.
- 로띠 원본 경로: Product `epics/newyear-screens/ux/assets/gfx-06.lottie`(lock sha256 `7952d63f…`). 원본 JSON 이 가벼운 판이 못 그리는 기능을 쓰는지는 `checkMotionOutputs` 가 본다.
