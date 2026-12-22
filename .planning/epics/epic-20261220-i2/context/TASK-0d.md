# TASK-0d 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 테스트 계획의 공통 규칙과 TC 원문이다. TASK-1·2 도 TC 원문을 여기서 읽는다.

## 1. 테스트 계획 1절 범위와 전략

원본: product/epics/epic-20261220-i2/test-plan.md (git_blob 279561c126d721439832ecf989ec6a2165dacf7e)

코드 앵커: Vitest `it('TC-epic-20261220-i2-NNN <시나리오>', ...)`, Playwright `test('TC-epic-20261220-i2-NNN <시나리오>', ...)` 꼴이다. TC-ID 를 테스트 이름 문자열 앞머리에 둔다.
`baseline: green` 은 지금 동작이 그대로인지 보는 보존 TC 넷(013·014·015·021)에만 단다.

| oracle | 이 계획에서의 뜻 | 쓰는 심볼(ADR-0075 6절) |
|---|---|---|
| widget | Vitest(node)로 순수 함수와 내용 모듈을 직접 부른다. 빌드·브라우저·D1 이 없다. | `stickNumberLabel`·`stickFaceLabel`·`OMIKUJI_KO_VISIBLE_STRING_KEYS`, `OMIKUJI_SLIP_GRADES`·`OMIKUJI_SLIP_GRADE_WEIGHTS`·`OMIKUJI_SLIP_GRADE_LABELS_V2`·`OMIKUJI_FORTUNE_ITEMS_V2`·`OMIKUJI_EXTRA_ITEMS_V2`·`OMIKUJI_FORTUNE_ITEM_LABELS_V2`, `OMIKUJI_SLIP_POOL_KO_V2`(`lines`·`poems`)·`validateOmikujiSlipsV2`·`OMIKUJI_HIDDEN_TERMS`·`GUSEOL_FORBIDDEN_TERMS`·`MOVE_FORBIDDEN_TERMS`·`MOVE_FORBIDDEN_PATTERNS`·`HEALTH_FORBIDDEN_TERMS_V2`, 1판 `OMIKUJI_SLIP_POOL_KO`·`validateOmikujiSlips`·`HYUNG_SLIP_FORBIDDEN_TERMS` |
| integration | 두 갈래다. ① 실제 운영 빌드(`next build && next start`) 위 Playwright chromium. ② 시험용 D1(로컬 miniflare)이나 `DrawStore` 시험용 구현을 태우는 Vitest. | `POST /api/omikuji/draws`(`DrawIssuedResponse`), 결과 주소 `/omikuji/result/<KST 날짜>/<회차>`, 시험용 D1 `omikuji_slips`(`OMIKUJI_SLIP_COLUMNS`, 새 칸 `copy_edition`·`extra_item_lines`)·`omikuji_draws`, `drawSlipOutcomeV2`·`SlipOutcomeV2`·`RandomSource`(ADR-0069), `DrawStore.issueSlip`·`SlipRecord`, `slipContent`·`SlipContentView`·`SlipItemView`·`SlipContentError`·`slipItemUxKey`, `isFreeOpen`, 시험 지원 `LEGAL_DRAFT_PATH` |
| golden | Vitest 파일 스냅샷 하나. 궁합 공유 상자 골든(ADR-0075 2.5)이다. | `ShareBar`(경로는 ADR-0075 N절 확인 5) |
| device_manual | 사람이 미리보기 배포나 운영에서 보고 서명한다. | |

공통 규칙:

- Key: 화면 요소는 `data-ux-key` 로만 찾는다. 값은 레지스트리 표기에서 `uxkey:` 를 뺀 문자열이다(예: `ux.epic_20261220_i2.02.item_gossip`). 시험 파일 안 상수 한 곳에 모은다. 첫 화면 `/ko` 의 뽑기 입구는 이 에픽이 화면 명세를 두지 않아(UX-epic-20261220-i2-01 1절) Key 가 없다. `/ko` 안에서 `/omikuji` 로 끝나는 주소를 가리키는 링크로 찾는다.
- 기대값 표: 아래 값은 PRD N절 표와 화면 명세 표를 시험 파일 안 표로 옮겨 견준다. 구현 상수를 기대값으로 쓰지 않는다. 구현 상수를 기대값으로 쓰면 표가 틀려도 시험이 통과한다.
  - 등급 표(2판): `daikichi` 대길 大吉, `kichi` 길 吉, `chukichi` 중길 中吉, `shokichi` 소길 小吉, `hankichi` 길흉상반 吉凶相半, `suekichi` 선흉후길 先凶後吉, `sueshokichi` 평 平, `shokyo` 소흉 小凶, `kyo` 흉 凶, `daikyo` 대흉 大凶. 만분율 1000·1600·1400·1400·800·1000·800·1000·700·300.
  - 등급 표(1판): 위와 같되 `hankichi` 반길 半吉, `suekichi` 말길 末吉, `sueshokichi` 말소길 末小吉(앞 증분 이름).
  - 항목 표(2판 보이는 차례): `wish` 소망, `business` 재물, `love` 인연, `waiting` 귀인, `study` 학업, `travel` 출행, `move` 이사, `lost` 실물, `gossip` 구설, `health` 건강.
  - 항목 표(1판 보이는 차례): `wish` 소원, `waiting` 기다리는 사람, `lost` 잃은 물건, `travel` 여행, `business` 장사, `study` 학업, `love` 연애, `health` 건강. 저장 차례(`item_lines`)도 이 차례다(ADR-0075 2.2).
  - 항목 Key 표: `move` → `ux.epic_20261220_i2.02.item_move`, `gossip` → `ux.epic_20261220_i2.02.item_gossip`, 나머지 여덟 → `ux.epic_20261220.02.item_<key>`(keys.md).
  - 숨길 낱말: 「오미쿠지」·「おみくじ」·「御神籤」·「신사」(PRD AC-002). 낱말 속 부분 문자열도 센다.
  - 금지 표현표: 구설·이사는 UX-epic-20261220-i2-02 N절 기준표, 흉·건강은 앞 증분 UX-epic-20261220-02 N절 기준표를 옮긴다(TC-012).
- 문구 기대값: 결과 화면의 항목 문구·시조 기대값은 넣은 기록의 줄 번호·시조 번호로 문구 판(1판 `OMIKUJI_SLIP_POOL_KO`, 2판 `OMIKUJI_SLIP_POOL_KO_V2`)에서 꺼낸다. 문구 판은 자료라 기대값으로 쓴다. 등급 이름·항목 이름·차례는 위 표에서만 온다.
- 기록 넣기: 「발급을 고정한 시험 문맥」(AC-001·003)은 시험이 시험용 D1 `omikuji_slips` 에 행을 직접 넣어 만든다. 2판 행은 `copy_edition = 2` 와 길이 2 의 `extra_item_lines` 를 넣고, 1판 행은 두 새 칸을 적지 않아 기본값(1판)이 되게 넣는다. 운영 코드에 시험 강제 스위치를 두지 않는다(ADR-0075 7절). 실제 발급 경로는 TC-006(브라우저)과 TC-008(고정 난수 대역)이 따로 본다.
- 이벤트 읽기: 동의 띠의 수락 버튼(`[data-sdlc-consent=accept]`)을 누른 뒤 init script 로 `window.gtag` 호출을 기록하는 탐침(앞 에픽의 `installGtagProbe` 꼴)을 단다. 측정 ID 는 시험용 가짜 값이다. 운영 GA4·운영 D1·외부 네트워크에 닿지 않는다.
- 매개변수 검사: 이벤트마다 매개변수 키와 값 어디에도 그 화면의 항목 문구·시조 줄·막대 번호(숫자 그대로와 「산가지 N번」)·뽑기 토큰·뽑기 ID 가 없는지 하나씩 견준다(AC-003).
- 보이는 글 모으기(AC-002): 문서의 `innerText` 와 모든 요소의 `alt`·`aria-label`·`title`·`placeholder` 속성 값, `document.title`, `meta[name=description]` 의 `content` 를 모은다. 등급 그림 파일 안·결과 저장 이미지·공유 미리보기 그림(`og:image` 파일)은 모으지 않는다(AC-002 범위 밖).
- 머리 단언: 시험마다 공통 머리 단언은 그 TC 가 관측하는 요소의 Key 가 화면에 있는지까지만 본다. 다른 task 가 채울 상수·스위치·함수 값을 머리에서 견주지 않는다. 예를 들어 `isFreeOpen()` 값은 TC-018·019 본문에서만 보고, 2판 문구 판의 칸 수는 TC-012 본문에서만 본다.
- 시험 위치: `test/acceptance/epic-20261220-i2/` 아래다. 이 위치는 `trace.test_roots` 의 `test/` 안이다. CIC-0002(job `cic-0002-acceptance`)의 인수 명령이 돌리고 CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다.

## 2. TC 원문(TC-001~021)

원본: product/epics/epic-20261220-i2/test-plan.md (git_blob 279561c126d721439832ecf989ec6a2165dacf7e)

### TC-epic-20261220-i2-001 뽑기 화면이 두 주소에서 200 으로 열리고 모든 상태의 보이는 글·제목·설명에 숨길 낱말이 0개다
verifies: AC-epic-20261220-i2-002; oracle: integration

- 전제: 운영과 같은 빌드다. 그날 기록이 없는 새 브라우저 토큰이다.
- 동작:
  - `/omikuji` 와 `/ko/omikuji` 를 폭 1280 과 폭 375 문맥에서 각각 연다.
  - 상태마다 화면을 만들어 1절 규칙대로 보이는 글을 모은다.
    - default: 그대로 연다.
    - denied: init script 로 `DeviceMotionEvent.requestPermission` 이 `denied` 를 돌려주게 두고 폭 375 에서 `ux.omikuji_draw.01.shake_start` 를 누른다.
    - fallback: `prefers-reduced-motion: reduce` 문맥으로 연다.
    - loading: `POST /api/omikuji/draws` 를 `page.route` 로 붙잡아 두고 `ux.omikuji_draw.01.hold_button` 을 게이지가 찰 때까지 누른다.
    - error: 같은 요청에 500 을 돌려준다.
    - empty: 시험용 D1 에 그 토큰의 오늘(KST) 1판 기록 셋을 넣고 연다.
- 관측 결과:
  - 두 주소 모두 응답 상태가 200 이다. 리디렉트 뒤 마지막 주소의 경로가 `/omikuji` 나 `/ko/omikuji` 다.
  - `ux.omikuji_draw.01.page_title` 의 글이 「흔들어 뽑는 오늘의 운세」 다. `document.title` 이 「흔들어 뽑는 오늘의 운세 | 교차운세」 다(UX-epic-20261220-i2-01 3절).
  - 메타 설명이 비지 않고 「산통」 과 「산가지」 를 담는다(PRD 5절). `document.title` 에는 「산통점」 이 없다.
  - 여섯 상태 모두 모은 글에 숨길 낱말 넷이 0개다. 상태마다 그 상태의 Key(`denied_notice`·`fallback_box`·`waiting_message`·`fail_message`·`exhausted_message`)가 실제로 보였는지 먼저 본다. 보이지 않으면 그 갈래는 실패다(빈 화면에서 0개를 세지 않는다).
  - 상자 칸의 대체 텍스트(`ux.three_js_bucket.01.bucket_slot` 안 `alt`·`aria-label`)가 「육각 나무 산통」 을 담는다.
- 비고: release.json 스모크 `tc` 다. 스모크는 운영에서 같은 두 경로를 열어 「흔들어 뽑는 오늘의 운세」 를 찾는다.

### TC-epic-20261220-i2-002 첫 화면 뽑기 입구와 새 결과 화면의 보이는 글·문서 제목에 숨길 낱말이 0개다
verifies: AC-epic-20261220-i2-002; oracle: integration

- 전제: 운영과 같은 빌드다. 시험용 D1 에 열 등급마다 2판 기록 하나씩을 서로 다른 날로 넣었다(1절 「기록 넣기」). 그 토큰 쿠키를 맞춘다.
- 동작:
  - `/ko` 를 열고 1절 규칙대로 찾은 뽑기 입구 링크의 글과 속성 값을 모은다. 문서 전체의 보이는 글도 모은다.
  - 열 결과 주소를 차례로 열어 보이는 글을 모은다. 결과 화면은 공유 묶음까지 스크롤해 늦게 그려지는 요소도 모은다.
- 관측 결과:
  - 뽑기 입구 링크가 하나 이상 있고 그 글이 「흔들어 뽑는 오늘의 운세도 하루 세 번 무료예요」 다.
  - `/ko` 의 모은 글과 입구 글에 숨길 낱말이 0개다.
  - 열 결과 화면 모두 모은 글에 숨길 낱말이 0개다. 모은 글에 등급 그림 `alt`, 저장 버튼(`ux.omikuji_draw.02.save_image`)·공유 버튼(`native_share`)·링크 복사(`copy_link`) 글이 들어 있는지 먼저 본다.
  - 결과 화면 `document.title` 이 「오늘의 운세 결과 | 교차운세」 다. 결과 화면 `meta[name=robots]` 에 `noindex` 가 있다(PRD 5절, 지금 그대로).

### TC-epic-20261220-i2-003 ko 뽑기 문자열 묶음 전체에 숨길 낱말이 0개다
verifies: AC-epic-20261220-i2-002; oracle: widget

- 전제: Vitest(node). `apps/web/i18n/ko/ui.json` 과 `OMIKUJI_KO_VISIBLE_STRING_KEYS`·`OMIKUJI_HIDDEN_TERMS` 를 불러온다.
- 동작: 키 목록마다 ui.json 의 값을 읽어 숨길 낱말을 센다. 숨길 낱말 하나를 넣은 ui.json 사본으로 같은 검사를 한 번 더 돌린다(양성 대조).
- 관측 결과:
  - `OMIKUJI_HIDDEN_TERMS` 가 1절 숨길 낱말 넷과 같은 집합이다.
  - `OMIKUJI_KO_VISIBLE_STRING_KEYS` 가 비지 않았고 키마다 ui.json 에 값이 있다(없는 키가 0개).
  - 원본의 모든 값에 숨길 낱말이 0개다. 양성 대조 사본에는 1개 이상이 걸린다.
- 비고: 화면에 실제로 모이는 글은 TC-001·002 가 본다. 이 TC 는 문자열 묶음이 빨리 깨지는지 보는 필수 게이트 몫이다.

(S4a 주: 뽑기 문자열은 ui.json 밖에도 있다. 값 읽기는 `resolveOmikujiKoString` 으로 한다. `context/TASK-0a.md` 5절과 `tasks/TASK-0d.md` N절 기본 갈래.)

### TC-epic-20261220-i2-004 산가지 번호 표기가 1번부터 100번까지 「산가지 N번」 꼴이고 일본식 표기가 없다
verifies: AC-epic-20261220-i2-001; oracle: widget

- 전제: Vitest(node). `stickNumberLabel`·`stickFaceLabel` 을 불러온다.
- 동작: n = 1..100 마다 두 함수를 부른다(번호 범위는 ADR-0075 2.2 `uniformInt(random, 100) + 1`).
- 관측 결과:
  - `stickNumberLabel(n)` 이 정확히 `산가지 ${n}번` 이다(아라비아 숫자, 앞 0 없음).
  - `stickFaceLabel(n)` 이 정확히 `${n}` 이다.
  - 두 함수의 모든 결과에 「第」·「番」 과 한자 숫자(〇一二三四五六七八九十百)가 0개다.

### TC-epic-20261220-i2-005 열 등급 새 결과 화면마다 2판 등급 이름·한자와 「산가지 N번」 번호 줄이 보인다
verifies: AC-epic-20261220-i2-001; oracle: integration

- 전제: 운영 빌드, 폭 375. 시험용 D1 에 열 등급마다 2판 기록 하나씩을 서로 다른 날로 넣었다. 막대 번호는 등급마다 다르게 고정하고 1·9·10·99·100 을 하나씩 포함한다. 그 토큰 쿠키를 맞춘다.
- 동작: 열 결과 주소를 차례로 연다.
- 관측 결과(등급마다):
  - `ux.omikuji_draw.02.grade_name` 의 글이 1절 등급 표(2판)의 한글 이름과 같다. `ux.epic_20261220.02.grade_hanja` 의 글이 같은 표의 한자와 같다. 길흉상반·선흉후길·평 세 등급에서 반길·말길·말소길 글자가 화면에 0개다.
  - `ux.epic_20261220.02.stick_line` 의 글이 `산가지 ${넣은 번호}번` 과 정확히 같다. 그 줄에 「第」·「番」·한자 숫자가 0개다.
  - `ux.epic_20261220_i2.02.open_fail` 이 0개다.

### TC-epic-20261220-i2-006 실제 뽑기의 결과 화면이 2판으로 그려지고 `omikuji_draw` 의 `grade` 가 발급 행 등급과 같다
verifies: AC-epic-20261220-i2-001, AC-epic-20261220-i2-003; oracle: integration; observes: EVT-epic-20261220-i2-01

- 전제: 운영 빌드, 폭 1280. 분석 쿠키에 동의했고 gtag 탐침을 달았다. 그날 기록이 없는 새 브라우저 토큰이다.
- 동작: `/ko/omikuji` 를 열고 `ux.omikuji_draw.01.hold_button` 을 게이지가 찰 때까지 누른다. 응답(`DrawIssuedResponse`)의 `stickNo`·`kstDay`·`drawIndex` 를 `page.waitForResponse` 로 잡는다. 결과 화면으로 넘어갈 때까지 기다린 뒤 결과 화면을 새로고침한다.
- 관측 결과:
  - 시험용 D1 `omikuji_slips` 에서 그 토큰과 응답 `kstDay`·`drawIndex` 로 찾은 발급 행이 정확히 1개다. 그 행의 `copy_edition` 이 2 이고 `extra_item_lines` 가 길이 2 의 JSON 배열이며 `item_lines` 는 길이 8 이다. `stick_no` 가 응답 `stickNo` 와 같다.
  - `ux.epic_20261220.01.stick_number` 의 글이 `산가지 ${stickNo}번` 이다.
  - 결과 화면의 `grade_name`·`grade_hanja` 가 행 `grade` 에 대한 1절 등급 표(2판) 값이고 `stick_line` 이 `산가지 ${stickNo}번` 이다. `ux.epic_20261220.02.item_list` 안의 항목 Key 가 열 개다.
  - 새로고침 전까지 gtag 기록에 `omikuji_draw` 가 정확히 1건이고 `grade` 값이 행 `grade` 와 같으며 열 이벤트 값 가운데 하나다. 새로고침 뒤에도 `omikuji_draw` 는 1건 그대로다(EVT-01 세는 시점).
  - `omikuji_draw` 매개변수가 1절 「매개변수 검사」 를 통과한다(응답 `stickNo`, 행 `draw_id`, 브라우저 토큰, 화면의 항목 문구 열 줄과 시조 세 줄을 하나씩 견줘 0개).

### TC-epic-20261220-i2-007 등급 이벤트 값·확률은 그대로이고 2판 등급 이름·항목 차례가 PRD 표와 같다
verifies: AC-epic-20261220-i2-001, AC-epic-20261220-i2-003; oracle: widget

- 전제: Vitest(node). 1판·2판 내용 모듈의 등급·항목 상수를 불러온다.
- 동작: 상수를 1절 표와 견준다.
- 관측 결과:
  - `OMIKUJI_SLIP_GRADES` 가 열 이벤트 값을 1절 차례로 담는다. `OMIKUJI_SLIP_GRADE_WEIGHTS` 가 1절 만분율과 같고 합이 10000 이다.
  - `OMIKUJI_SLIP_GRADE_LABELS_V2` 가 열 등급 모두 1절 등급 표(2판)의 `ko`·`hanja` 와 같다.
  - `OMIKUJI_FORTUNE_ITEMS_V2` 가 1절 항목 표(2판) 차례와 같다. `OMIKUJI_FORTUNE_ITEM_LABELS_V2` 가 같은 표의 이름과 같다. `OMIKUJI_EXTRA_ITEMS_V2` 가 `['move', 'gossip']` 이다.
  - `slipItemUxKey` 가 열 항목 모두 1절 항목 Key 표와 같다.

### TC-epic-20261220-i2-008 고정 난수로 열 등급을 하나씩 발급하면 2판 기록이 저장되고 열 항목 보기가 정한 차례로 나온다
verifies: AC-epic-20261220-i2-001, AC-epic-20261220-i2-003; oracle: integration

- 전제: Vitest(node). `DrawStore` 시험용 구현 셋(메모리·파일·로컬 D1)을 차례로 쓴다. 난수는 ADR-0069 `RandomSource` 꼴의 고정 수열 대역이다. 등급 자리의 값은 1절 만분율 띠마다 그 띠 안에 떨어지는 값으로 고른다.
- 동작: 열 등급마다 `drawSlipOutcomeV2(고정 난수)` 로 결과를 만들고 `issueSlip` 으로 저장한 뒤 돌려받은 `SlipRecord` 를 `slipContent` 에 넣는다.
- 관측 결과(등급마다, 저장소 셋 모두):
  - `drawSlipOutcomeV2` 의 등급이 고른 띠의 등급이다. `copyEdition` 이 2 다. `itemLines` 가 8개, `extraItemLines` 가 2개이고 모든 줄 번호가 1 이상이며 2판 그 칸(`OMIKUJI_SLIP_POOL_KO_V2.lines[grade][item]`)의 길이 이하다. 막대 번호가 1..100 안이다.
  - 돌려받은 `SlipRecord` 의 `copyEdition` 이 2 이고 `extraItemLines` 가 발급 값과 같다.
  - `slipContent` 의 `edition` 이 2, `gradeName`·`gradeHanja` 가 1절 등급 표(2판) 값, `stickLine` 이 `산가지 ${stickNo}번` 이다.
  - `items` 가 10개이고 `item` 차례가 1절 항목 표(2판)와 같다. 각 `label` 이 같은 표의 이름, `uxKey` 가 1절 항목 Key 표 값이다. 각 `line` 이 저장 줄 번호로 2판 칸에서 꺼낸 문구다. `move`·`gossip` 줄은 `extraItemLines` 의 두 번호로, 나머지 여덟은 `itemLines` 의 1판 키 차례 자리 번호로 꺼낸다(ADR-0075 2.2).
  - `poem` 이 세 줄이고 모두 비지 않았다.

### TC-epic-20261220-i2-009 열 등급 새 결과 화면마다 시조 세 줄 아래 열 항목이 정한 차례로 보이고 본편 길이 있다
verifies: AC-epic-20261220-i2-003; oracle: integration

- 전제: TC-005 와 같은 시험 D1 과 문맥이다. 기록의 시조 번호·줄 번호는 고정이다.
- 동작: 열 결과 주소를 차례로 연다.
- 관측 결과(등급마다):
  - 아래 요소가 문서 순서대로 있다. `ux.omikuji_draw.02.sijo_chojang` → `sijo_jungjang` → `sijo_jongjang` → `ux.epic_20261220.02.item_list` → `ux.omikuji_draw.02.saju_cta`. 시조 세 줄이 기록의 시조 번호로 2판 `poems` 에서 꺼낸 세 줄과 같다.
  - `item_list` 안의 항목 Key 가 정확히 열 개이고 문서 차례가 1절 항목 Key 표를 1절 항목 표(2판) 차례로 놓은 것과 같다.
  - 각 항목 줄에 1절 항목 표(2판)의 이름과 문구 한 줄이 보인다. 문구는 1절 「문구 기대값」 규칙으로 꺼낸 값과 같다.
  - 소흉·흉·대흉 결과도 같은 배치이고 `saju_cta` 가 있다.
  - 1판 항목 이름(소원·기다리는 사람·잃은 물건·여행·장사·연애)이 항목 줄 이름 자리에 0개다.

### TC-epic-20261220-i2-010 2판 결과 화면에서 저장·공유 묶음을 보면 노출 이벤트가, 링크를 복사하면 공유 이벤트가 나가고 매개변수에 문구가 없다
verifies: AC-epic-20261220-i2-003; oracle: integration; observes: EVT-epic-20261220-i2-02, EVT-epic-20261220-i2-03

- 전제: TC-005 의 시험 D1 과 같다. 분석 쿠키 동의, gtag 탐침이다. 클립보드 권한을 허용했다.
- 동작: 길흉상반 2판 결과 주소를 연다. `ux.omikuji_draw.02.share_box` 가 보이도록 스크롤한 뒤 `ux.omikuji_draw.02.copy_link` 를 누른다.
- 관측 결과:
  - 스크롤 전에는 `omikuji_share_view` 가 0건이고 공유 묶음이 화면에 든 뒤 정확히 1건이다(앞 증분과 같은 조건).
  - 누른 뒤 `omikuji_share` 가 1건이고 `method` 가 링크 복사 값이다(앞 증분 정의).
  - 두 이벤트 모두 1절 「매개변수 검사」 를 통과한다. 견줄 값은 기록의 막대 번호, 화면의 항목 문구 열 줄(구설·이사 포함)과 시조 세 줄, 브라우저 토큰, 기록 `draw_id` 다.

### TC-epic-20261220-i2-011 2판 결과 화면은 대길·대흉 모두 본편 길을 보이고 노출·누름 이벤트가 나가며 매개변수에 문구가 없다
verifies: AC-epic-20261220-i2-003; oracle: integration; observes: EVT-epic-20261220-i2-04, EVT-epic-20261220-i2-05

- 전제: TC-010 과 같다.
- 동작: 대길 2판 결과 주소와 대흉 2판 결과 주소를 각각 열고 `ux.omikuji_draw.02.saju_cta` 가 보이도록 스크롤한다. 대흉 화면에서 `saju_cta` 를 누른다.
- 관측 결과:
  - 두 화면 모두 `omikuji_saju_cta_view` 가 정확히 1건씩 있다.
  - 누른 뒤 `omikuji_saju_cta_click` 이 1건 있고 본편 길 도착지(생년월일 입력)로 이동한다.
  - 세 이벤트 모두 1절 「매개변수 검사」 를 통과한다.

### TC-epic-20261220-i2-012 2판 문구 판이 100칸마다 3줄 이상이고 구설·이사·흉·건강 기준표와 숨길 낱말 규칙을 지킨다
verifies: AC-epic-20261220-i2-004; oracle: widget

- 전제: Vitest(node). `apps/web/content/omikuji/slips-v2.ko.ts` 와 1판 `HYUNG_SLIP_FORBIDDEN_TERMS` 를 불러온다. 기대 금지표는 시험 파일에 옮겨 적은 아래 값이다(구현 상수를 기대값으로 쓰지 않는다).
  - 구설(UX-epic-20261220-i2-02 N절): 소송·고소·고발·재판·판결·승소·패소·변호사·법원·합의금.
  - 이사(같은 N절): 「손 없는 날」·「손없는날」·「방위」·「동쪽」·「서쪽」·「남쪽」·「북쪽」·「동북」·「동남」·「서북」·「서남」, 일곱 요일 이름(월요일…일요일), 「음력」·「양력」·「이사하면 안」, 날짜·달 꼴 `/\d+\s*(월|일)/`.
  - 흉: 앞 증분 UX-epic-20261220-02 N절 흉 문구 기준표의 표현.
  - 건강: 앞 증분 같은 N절 건강 문구 기준표의 표현(병명 판정 꼴·약 이름)과 「진료」·「치료」(ADR-0075 N절 판단 3).
- 동작:
  - `OMIKUJI_SLIP_POOL_KO_V2` 를 직접 훑고 `validateOmikujiSlipsV2(OMIKUJI_SLIP_POOL_KO_V2)` 를 부른다.
  - 양성 대조: 원본 사본을 규칙마다 하나씩 깨뜨린 풀 일곱(한 칸을 2줄로 줄임, 한 칸에 같은 줄 둘, 아무 칸에 「신사」, `gossip` 칸에 「소송」, `move` 칸에 「3월」, 소흉 칸에 흉 금지 표현 하나, `health` 칸에 「진료」)을 만들어 `validateOmikujiSlipsV2` 에 넣는다.
- 관측 결과:
  - 등급 10 × 항목 10 = 100칸이 모두 있다. 칸마다 문구가 3줄 이상이고 같은 칸 안 같은 문구가 0개다. 빈 문자열 줄이 0개다.
  - 등급마다 시조가 3편 이상이고 각 시조가 세 줄이다.
  - 모든 문구와 시조에 숨길 낱말 넷이 0개다.
  - 열 등급의 `gossip` 칸 모든 줄에 구설 금지표 표현이 0개다. `move` 칸 모든 줄에 이사 금지표 표현과 날짜·달 꼴이 0개다.
  - 소흉·흉·대흉의 모든 문구와 시조에 흉 금지표 표현이 0개다. 모든 등급의 `health` 칸에 건강 금지표 표현이 0개다.
  - `GUSEOL_FORBIDDEN_TERMS`·`MOVE_FORBIDDEN_TERMS`·`HEALTH_FORBIDDEN_TERMS_V2` 가 각 기대 금지표의 낱말을 모두 담는다. `MOVE_FORBIDDEN_PATTERNS` 가 「3월」·「15일」 에 걸리고 「한 달」·「하루」 에 걸리지 않는다.
  - `validateOmikujiSlipsV2` 가 원본에 빈 배열을 돌려준다. 양성 대조 일곱 풀에는 각각 위반 하나 이상을 돌려준다.

(S4a 주: 앞 증분 흉·건강 기준표 원문은 Source 의 1판 `HYUNG_SLIP_FORBIDDEN_TERMS`(`slips.ko.ts:588`)·`HEALTH_FORBIDDEN_TERMS`(614행)와 `.planning/epics/epic-20261220/context/` 사본에서 옮긴다. 1판 상수를 기대값으로 import 하지 말고 그 낱말을 시험 파일에 리터럴로 옮긴다.)

### TC-epic-20261220-i2-013 1판 문구 판이 배포 전과 같고 1판 검사가 그대로 통과한다
verifies: AC-epic-20261220-i2-005; oracle: widget; baseline: green

- 전제: Vitest(node). 1판 `OMIKUJI_SLIP_POOL_KO`·`OMIKUJI_SLIP_GRADE_LABELS`·`OMIKUJI_FORTUNE_ITEM_LABELS`·`validateOmikujiSlips` 를 불러온다. 기대 지문은 이 TC 를 쓰는 커밋(이 증분 시작 main)에서 1판의 등급 이름·항목 이름·`lines`·`poems` 를 정렬된 JSON 으로 만든 sha256 을 시험 파일에 고정값으로 적은 것이다.
- 동작: 같은 방법으로 지금 1판의 지문을 만든다. `validateOmikujiSlips(OMIKUJI_SLIP_POOL_KO)` 를 부른다.
- 관측 결과:
  - 지문이 고정값과 같다. 그림 대체 텍스트(`art[].alt`)는 지문에서 뺀다(ADR-0075 2.1 이 고쳐도 된다고 정했다).
  - `OMIKUJI_SLIP_GRADE_LABELS` 의 `hankichi`·`suekichi`·`sueshokichi` 가 반길·말길·말소길 그대로다. `OMIKUJI_FORTUNE_ITEM_LABELS` 가 1절 항목 표(1판) 이름과 같다.
  - `validateOmikujiSlips` 가 빈 배열을 돌려준다.
- 비고: 1판을 고치지 않는다는 결정(ADR-0075 2.1)을 지키는지 보는 보존 TC 라 쓰자마자 green 이다.

### TC-epic-20261220-i2-014 1판 쪽지 열 등급의 결과 주소가 처음 글 그대로 열리고 구설·이사 줄이 없으며 행 값이 바뀌지 않는다
verifies: AC-epic-20261220-i2-005; oracle: integration; baseline: green

- 전제: 운영 빌드, 폭 375. 시험용 D1 `omikuji_slips` 에 열 등급마다 1판 기록 하나씩을 서로 다른 날로 넣었다. 새 두 칸은 적지 않는다(1절 「기록 넣기」). 시조 번호·줄 번호는 고정이다. 그 토큰 쿠키를 맞춘다.
- 동작: 열 기록마다 열기 전 행의 모든 칸 값을 읽고, 결과 주소를 연 뒤 다시 읽는다.
- 관측 결과(등급마다):
  - 응답 상태가 200 이다. `ux.omikuji_draw.02.grade_name`·`ux.epic_20261220.02.grade_hanja` 가 1절 등급 표(1판) 값이다. 길흉상반·선흉후길·평 세 기록에는 반길 半吉·말길 末吉·말소길 末小吉 이 보인다.
  - 시조 세 줄이 기록의 시조 번호로 1판 `poems` 에서 꺼낸 세 줄과 같다.
  - `ux.epic_20261220.02.item_list` 안의 항목 Key 가 정확히 여덟 개이고 차례가 1절 항목 표(1판) 차례다. 각 줄의 이름이 같은 표의 이름, 문구가 기록 줄 번호로 1판 칸에서 꺼낸 문구다.
  - `ux.epic_20261220_i2.02.item_move`·`item_gossip` 이 0개다. 「이사」·「구설」 이름 줄이 0개다.
  - `ux.epic_20261220_i2.02.open_fail` 이 0개다.
  - 연 뒤 행의 모든 칸 값이 열기 전과 같다. `omikuji_slips` 행 수가 그대로다.
- 비고: 지금 운영이 이미 이렇게 그리는 동작의 보존 TC 다. 번호 줄과 버튼 같은 틀 글(PRD N절)은 이 TC 가 보지 않는다.

### TC-epic-20261220-i2-015 옛 일곱 단계 기록의 결과 주소가 처음 결과 그대로 열리고 기록 값이 바뀌지 않는다
verifies: AC-epic-20261220-i2-005; oracle: integration; baseline: green

- 전제: 운영 빌드. 시험용 D1 `omikuji_draws` 에 일곱 단계 값(`daeun`·`jungun`·`soun`·`botong`·`sohyung`·`junghyung`·`daehyung`)마다 기록 하나씩을 서로 다른 날로 넣었다. 기대 이름·시조·풀이는 시험 파일에 옛 문구 풀 번호로 적은 값이다(앞 증분 TC-epic-20261220-017 과 같은 표). `omikuji_slips` 에는 그 날짜 행이 없다.
- 동작: 일곱 결과 주소를 차례로 연다. 열기 전과 연 뒤에 그 행의 모든 칸 값을 읽는다.
- 관측 결과:
  - 일곱 경우 모두 응답 상태가 200 이고 옛 판이 보인다. `ux.omikuji_draw.02.grade_name` 이 처음 단계 이름이고 시조 세 줄과 `ux.omikuji_draw.02.reading` 이 처음 풀이다.
  - `ux.epic_20261220.02.item_list`·`ux.epic_20261220_i2.02.item_move`·`item_gossip`·`open_fail` 이 0개다.
  - 연 뒤 행 값이 열기 전과 같다. `omikuji_draws`·`omikuji_slips` 행 수가 그대로다.

### TC-epic-20261220-i2-016 이관 뒤 기존 쪽지 행은 1판이 되고 1판 기록 읽기와 보기 만들기가 처음 글을 돌려준다
verifies: AC-epic-20261220-i2-005; oracle: integration

- 전제: Vitest(node), 로컬 D1(miniflare). 이 증분 이관 직전까지 이관을 적용한 D1 에 열 등급 1판 쪽지 행을 넣었다. 그 뒤 이 증분 이관(`<다음 번호>_omikuji_slips_copy_edition.sql`)을 적용한다.
- 동작:
  - 이관 전후에 행마다 원래 열한 칸 값을 읽는다.
  - D1 `DrawStore` 로 같은 요청 키를 다시 보내(replay) `issueSlip` 을 부르고, 날짜로 기록을 읽는다.
  - 읽은 `SlipRecord` 를 `slipContent` 에 넣는다.
  - 범위 밖 대조: 2판 기록의 `extraItemLines` 한 자리를 그 칸 길이 + 1 로 바꾼 `SlipRecord` 와, 1판 기록의 시조 번호를 1판 그 등급 편 수 + 1 로 바꾼 `SlipRecord` 를 `slipContent` 에 넣는다.
- 관측 결과:
  - 이관 뒤 모든 기존 행의 `copy_edition` 이 1, `extra_item_lines` 가 null 이다. 원래 열한 칸 값이 이관 전과 같다. `OMIKUJI_SLIP_COLUMNS` 가 열셋이고 그 가운데 `copy_edition`·`extra_item_lines` 가 있다.
  - `copy_edition = 1` 이면서 `extra_item_lines` 가 비지 않은 행 넣기와 `copy_edition = 2` 이면서 `extra_item_lines` 가 null 이거나 길이 3 인 행 넣기가 둘 다 제약 위반으로 거절된다. ADR-0075 2.2 의 줄인 꼴 CHECK 로 정해졌으면 두 경우를 저장소 쓰기가 거절한다.
  - replay 응답은 처음 행 그대로이고 새 행이 생기지 않는다.
  - 1판 행을 읽은 `SlipRecord` 에 `copyEdition`·`extraItemLines` 키가 없다(`'copyEdition' in record` 가 거짓).
  - 1판 `slipContent` 의 `edition` 이 1, `gradeName` 이 1절 등급 표(1판) 값, `items` 가 8개이고 `item` 차례와 `label` 이 1절 항목 표(1판)다. `move`·`gossip` 항목이 0개다.
  - 범위 밖 대조 둘 모두 `SlipContentError` 를 던진다. 빈 줄이나 빠진 칸이 든 보기를 돌려주지 않는다.

### TC-epic-20261220-i2-017 없는 결과 주소를 열면 오류 상태가 그려지고 다시 열기와 뽑기 화면으로 가기가 동작한다
verifies: AC-epic-20261220-i2-005; oracle: integration

- 전제: 운영 빌드, 폭 375. 시험용 D1 에 그 토큰의 기록이 없는 날짜다.
- 동작: 그 날짜의 결과 주소(`/omikuji/result/<KST 날짜>/1`)를 연다. `ux.epic_20261220_i2.02.open_retry` 를 누른다. 다시 같은 주소에서 `ux.epic_20261220_i2.02.back_to_draw` 를 누른다.
- 관측 결과:
  - `ux.epic_20261220_i2.02.open_fail` 이 보이고 글이 「결과를 열지 못했어요. 잠시 뒤 다시 열어 주세요.」 다. `ux.omikuji_draw.02.grade_name`·`item_list` 가 0개다.
  - `open_retry` 를 누르면 같은 결과 주소가 다시 열린다(주소가 같다).
  - `back_to_draw` 를 누르면 뽑기 화면(`/omikuji` 나 `/ko/omikuji`)이 열린다.
  - 오늘 남은 횟수(`ux.omikuji_draw.01.remaining`)가 열기 전과 같다.
- 비고: TC-014·015 의 「`open_fail` 0개」 가 실제 오류 화면을 잡을 수 있는지 보는 양성 대조다.

### TC-epic-20261220-i2-018 무료 열기 빌드의 새 브라우저 궁합 공유 상자에 결제·가격 글이 없고 무료 안내 한 줄이 보인다
verifies: AC-epic-20261220-i2-006; oracle: integration

- 전제: 운영과 같은 빌드다. 구매 기록이 없는 새 브라우저 문맥이다. 궁합 결과는 앞 에픽 인수 시험 지원의 궁합 입력 흐름(생년월일 둘을 넣고 결과 주소를 받는 도우미)으로 만든다.
- 동작: 궁합 결과 화면을 열고 `ux.epic_20261104.07.share_box` 가 보이도록 스크롤한다. 상자 안 `innerText` 와 속성 값을 모은다.
- 관측 결과:
  - 본문에서 `isFreeOpen()` 이 참인지 먼저 확인한다(1절 머리 단언 규칙). 거짓이면 이 TC 는 실패로 끝나고 실패 이유에 전제 깨짐을 적는다.
  - 상자 안 글에 「결제」·「구매」 가 0개이고 가격 꼴 `/\d[\d,]*\s*원/` 이 0개다.
  - `ux.epic_20261220_i2.03.free_notice` 가 정확히 1개 보이고 글이 「생년월일을 다시 넣으면 새 궁합도 무료로 볼 수 있어요.」 다.
  - 공유 제목·카카오톡·링크 복사·다른 앱 Key(`share_title`·`share_kakao`·`share_copy`·`share_native`)가 그대로 있다.

### TC-epic-20261220-i2-019 궁합 공유 상자 골든이 무료 안내 한 줄만 바뀌었다
verifies: AC-epic-20261220-i2-006; oracle: golden

- 전제: Vitest(jsdom). 공유 상자 골든 파일은 앞 골든에서 결제 안내 문자열 한 곳만 새 문자열로 손으로 바꾼 것이다(ADR-0075 2.5, `vitest -u` 를 쓰지 않는다).
- 동작: `isFreeOpen()` 이 참인 기본 모듈로 공유 상자를 그려 `toMatchFileSnapshot` 으로 견준다.
- 관측 결과:
  - 골든과 같다.
  - 그린 결과에 「결제」·「구매」·가격 꼴이 0개이고 무료 안내 문자열이 정확히 한 번 있다.
- 비고: 골든 파일의 차이가 그 한 줄뿐인지는 그 task 의 PR diff 로 본다(ADR-0075 2.5, 다른 차이가 나면 task 가 멈춘다).

(S4a 주: 이 TC 의 골든은 TASK-0d 가 새 파일로 둔다. 지금 상자 렌더를 기준으로 결제 안내 `<p>` 줄 하나만 아래 꼴로 바꿔 손으로 쓴다. 그래서 TASK-1 전에는 red 다. 앞 에픽 골든 둘도 TASK-0e 가 같은 꼴로 바꾸고 TASK-1 이 이 꼴로 그린다.)

```html
<p data-ux-key="ux.epic_20261220_i2.03.free_notice" class="mt-1 text-[13px] leading-relaxed text-[var(--color-muted)]">생년월일을 다시 넣으면 새 궁합도 무료로 볼 수 있어요.</p>
```

### TC-epic-20261220-i2-020 약관·환불 개정 초안이 세 조건과 게시 전 머리말을 담는다
verifies: AC-epic-20261220-i2-007; oracle: integration

- 전제: 초안 파일은 Source 저장소 `docs/legal-drafts/terms-refund-free-open-draft.md` 다(ADR-0075 2.6). 시험은 시험 지원 모듈의 상수 `LEGAL_DRAFT_PATH`(저장소 루트 기준, ADR-0075 6절)로 그 파일을 읽는다. CIC-0002 가 도는 같은 Source checkout 안 파일이라 다른 저장소를 꺼내 오지 않는다.
- 동작: 저장소 루트와 `LEGAL_DRAFT_PATH` 를 이어 파일을 읽어 머리말·절 제목·표를 나눈다.
- 관측 결과:
  - `LEGAL_DRAFT_PATH` 가 `docs/legal-drafts/terms-refund-free-open-draft.md` 다. 파일이 있고 비지 않았다. 머리 열 줄 안에 「게시 전 초안」 과 「운영 약관이 아니다」 가 있다.
  - 초안이 운영 배포 경로 밖이다. 경로가 `apps/web/` 으로 시작하지 않는다. TC-021 과 같은 운영 빌드에서 `/docs/legal-drafts/terms-refund-free-open-draft.md` 를 열면 200 이 아니다. 같은 빌드의 `/sitemap.xml`·`/llms.txt` 본문에 「legal-drafts」·「terms-refund-free-open-draft」 가 0개다(REQ-005 「운영 배포 경로 밖」).
  - (1) 유료 상품 조항(제4조) 개정안 문장에 「무료」 가 있고 「모든 리포트」 를 담는다. 개정안 문장에 가격 꼴 `/\d[\d,]*\s*원/` 이 0개다.
  - (2) 이미 결제한 사람의 계속 열람과 환불을 다룬 조항(제8조·제9조와 환불 정책)이 개정안에 남아 있다. 「환불」 과 「열람」 이 개정안 쪽에 있다.
  - (3) 공지 문안 절이 있고 「7일」 을 담는다. 개정 전후 비교 표가 있고 머리 행에 「개정 전」·「개정 후」 가 있으며 행이 하나 이상이다.
- 비고: 낱말 검사는 세 조건이 빠지지 않았는지만 본다. 법 문구의 뜻이 맞는지는 운영자가 게시 전에 본다(PRD N절).

(S4a 주: `LEGAL_DRAFT_PATH` 는 `test/acceptance/epic-20261220-i2/support/` 의 시험 지원 모듈에 둔다(ADR-0075 6절). 이 task 의 base 에는 초안이 없으므로 첫 단언(파일이 있다)에서 assertion 실패로 red 다. 비교 표의 「개정 전」 칸은 현행 조항이라 가격이 들어도 된다. 가격 꼴 0개는 개정안 문장만 본다.)

### TC-epic-20261220-i2-021 운영 약관·환불 정책 화면 본문과 시행일이 이 증분 시작 전과 같다
verifies: AC-epic-20261220-i2-007; oracle: integration; baseline: green

- 전제: 운영과 같은 빌드다. 기대값은 이 TC 를 쓰는 커밋(이 증분 시작 main)의 같은 빌드에서 `/legal/terms`·`/legal/refund` 본문 영역 `innerText` 를 공백 정규화 없이 뜬 sha256 두 개와 시행일 문자열 「2026-10-23」 을 시험 파일에 고정값으로 적은 것이다.
- 동작: 두 화면을 열어 같은 방법으로 본문 지문을 만든다.
- 관측 결과:
  - 두 화면 모두 응답 상태가 200 이다.
  - 두 지문이 고정값과 같다.
  - 두 화면 본문에 시행일 「2026-10-23」 이 있다.
- 비고: 운영 약관을 고치지 않는다는 결정의 보존 TC 라 쓰자마자 green 이다.

## 3. 사람 서명 TC(참고, 이 task 는 쓰지 않는다)

TC-epic-20261220-i2-022(구설·이사·흉·건강 문구 말투, device_manual)와 TC-epic-20261220-i2-023(배포 뒤 배포 전 결과, device_manual, `phase: post_deploy`)은 TASK-1 의 tested-by 이고 사람 서명이 앵커다. 원문은 `context/TASK-1.md` 4절이다.

## 4. 테스트 계획 4절 실행 환경

원본: product/epics/epic-20261220-i2/test-plan.md (git_blob 279561c126d721439832ecf989ec6a2165dacf7e)

- 테스트 루트: `test/acceptance/epic-20261220-i2/`(Product `pipeline.yaml` `trace.test_roots` 의 `test/` 안).
- Node 와 pnpm 판은 Source 저장소 고정 판을 따른다(`corepack pnpm`). Vitest·Playwright 판도 Source `package.json` 고정 판 그대로다.
- Playwright 브라우저: chromium. 이 계획에는 실제 WebGL 장면이 필요한 TC 가 없다. TC-006 은 장면 판과 상관없이 결과까지 가므로 기본 chromium 으로 돈다. 장면 모듈이 늦게 오면 대체 상자 판으로 물러서도 같은 관측을 한다.
- 화면 크기: 폭 375(높이 812, `isMobile`·`hasTouch`)와 폭 1280(높이 800)이다.
- 시간대는 `Asia/Seoul` 이다. KST 날짜가 결과 주소에 들어가기 때문이다.
- 시험용 D1 은 로컬(wrangler·miniflare)이고 이 증분 이관까지 적용한 상태다(TC-016 만 이관 직전 상태에서 시작해 이 증분 이관을 직접 적용한다). `omikuji_draws` 와 `omikuji_slips` 둘 다 있다. 운영 D1·운영 GA4·외부 네트워크에는 닿지 않는다.
- golden TC-019 는 jsdom 에서 문자열 스냅샷이라 OS·브라우저 차이가 없다. 기준 파일은 이 증분 시작 커밋의 같은 골든에서 한 줄만 고친 것이다.
- 돌리는 명령: CIC-0002 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`. Playwright TC 는 같은 job 의 Playwright 단계에서 돈다(ADR-0075 7절).
