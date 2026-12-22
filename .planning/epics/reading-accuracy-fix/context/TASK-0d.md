# TASK-0d 정본 사본

워커는 Product 를 읽지 못한다. 아래는 테스트 계획 원문 사본이다. TASK-1·TASK-2 의 context 도 TC 본문은 이 파일 2절을 가리킨다. ADR-0073 사본과 실제 이름 대응표는 `context/TASK-0a.md` 다.

원본: product/epics/reading-accuracy-fix/test-plan.md (git_blob 46387f1efcd5251198f7112348ff43ac5149ad5f).

## 0. 실제 이름으로 바꿔 읽기(S4a 확인)

테스트 계획은 Source 를 읽지 못한 세션이 썼다. 시험은 아래 실제 이름을 쓴다(`context/TASK-0a.md` 1절).

- 태국 요일 키: sunday→`sun`, monday→`mon`, tuesday→`tue`, wednesday→`wed`, wednesday_night→`wedNight`, thursday→`thu`, friday→`fri`, saturday→`sat`.
- 십신 값은 `TenGod` 한국어 문자열 그대로(「비견」 등). 천간·지지는 한글(「갑」…「계」, 「자」…「해」)이다. 2.1 표의 한자는 한글로 옮긴다(甲 갑, 乙 을, 丙 병, 丁 정, 戊 무, 己 기, 庚 경, 辛 신, 壬 임, 癸 계).
- 음양 값은 「양」/「음」 이다.
- 상승궁 함수는 `ascendant(jd, lat, lon)` 이다. 시험은 `test-support` 의 `ascendantAt` 을 쓴다.
- CLI 는 `tsx …` 가 아니라 `node apps/web/scripts/<이름>.ts …` 로 부른다(저장소에 tsx 가 없다).
- 유형 키 시기 글자는 「만기」(late)·「조기」(early)다.
- 문장 코드 체계와 시기 문장 목록은 TASK-0a 가 `impl/TASK-0a.md` 확인 항목 2 와 시험 도움 `timingSentenceCatalog(locale)` 으로 남긴다.

## 1. 테스트 계획 1절 공통 규칙

- 대상은 PRD AC 여덟과 analytics-spec EVT 넷이다. NFR 은 없다.
- 모든 TC 는 자동이다. device_manual TC 와 `phase: post_deploy` TC 는 없다.
- 모든 TC 는 `test/acceptance/reading-accuracy-fix/` 아래 Vitest `it()` 로 둔다. 코드 앵커: `it('TC-reading-accuracy-fix-NNN <시나리오>', ...)`.
- oracle: `integration` 은 계산 경로 전체를 실제 모듈로 태운다(엔진 → 축 → 유형 키 → 문장 → 결과 읽기, 재생성 스크립트, 덤프 CLI). 가짜로 바꾸는 것은 네트워크 차단(`blockNetwork()`)과 시험용 로컬 결과 저장소뿐이다. `widget` 은 Vitest + Testing Library(jsdom)로 결과 화면 컴포넌트를 그리고 `trackEvent`(ADR-0024)에 들어간 호출을 본다. golden 은 쓰지 않는다.
- 「바꾸기 전 빌드」 의 값은 바꾸기 전 덤프 `test/acceptance/reading-accuracy-fix/fixtures/base-dump.json` 에서만 읽는다. 시험이 옛 코드를 따로 돌리지 않는다.
- 모든 TC 파일은 맨 앞에서 `blockNetwork()` 를 부르고 끝에서 되돌린다.
- `baseline: green` 은 TC-002·005·007·009·010·016·017·018·019·020 이다. 나머지(001·003·004·006·008·011·012·013·014·015)는 스텁 대상으로 assertion 실패(red)여야 한다.

### 1.1 점검 표본

ADR-0073 2.8 규칙 그대로 1,200건이다. 시험 도움 `auditSample()` 이 만들고 `AUDIT_SAMPLE_SIZE = 1200` 이다. 번호 i = 0…1199, 표본 id 는 `audit-<i 네 자리>`. 날짜 `1920-01-01` 에 `floor(i × 40177 / 1200)` 일. 성별 i 짝수 `male`, 홀수 `female`. 출생 시각 `i mod 4 = 3` 이면 없음(300건), 아니면 `((i × 7) mod 24)` 시 `((i × 13) mod 60)` 분(900건). 출생지 서울(37.5665, 126.978, `tzOffsetMinutes` 540).

### 1.2 시기 문장 분류표(AC-002 의 오라클)

작성 task 는 아래 출처 칸의 실제 문장 코드를 모두 `fixtures/timing-sentence-classes.json` 에 옮기고 줄의 뜻을 붙인다. 이 표가 오라클이다. 코드 쪽 `TIMING_SENTENCE_DIRECTION` 을 오라클로 쓰지 않는다.

| 문장 출처 | 뜻 | 근거 |
|---|---|---|
| `TIMING_SENTENCES[locale].late` | 만기형 | ADR-0026 2.2 E2 구간 late |
| `TIMING_SENTENCES[locale].early` | 일찍 핌 | ADR-0026 2.2 E2 구간 early |
| `TIMING_SENTENCES[locale].mid` | 중립 | 구간 가운데 |
| `E2_E3_TRAIT_SENTENCES[locale].e2.late[*]` | 만기형 | E2 late 구간 |
| `E2_E3_TRAIT_SENTENCES[locale].e2.early[*]` | 일찍 핌 | E2 early 구간 |
| `E2_E3_TRAIT_SENTENCES[locale].e2.mid[*]` | 중립 | 구간 가운데 |
| `E2_E3_TRAIT_SENTENCES[locale].e3.positive[*]` | 만기형 | ADR-0073 2.1 E3 양수 = 갈수록 넓어짐 |
| `E2_E3_TRAIT_SENTENCES[locale].e3.negative[*]` | 일찍 핌 | 위의 반대 |
| E1 특징 문장 가운데 양수 쪽 | 만기형 | ADR-0073 2.1 E1 양수 = 만기형 |
| E1 특징 문장 가운데 음수 쪽 | 일찍 핌 | 위의 반대 |
| `TIMING_NEUTRAL_SENTENCES[locale][E1·E2·E3]` | 중립 | ADR-0073 2.2 새 중립 문장 |
| 상세 리포트 시기 문단 문장 | 그 문단을 고른 소축과 부호로 위 줄의 뜻을 따른다 | ADR-0073 2.2 |
| 시기 영역 밖 문장 | 분류하지 않는다 | |

- 시기 제목 방향은 `resultSentences(...).timingTitle` 로 읽는다.
- 문장 글이 그 줄의 뜻과 반대로 읽히면(예: E3 양수 문장이 「일찍」 을 말한다) 짓지 말고 멈춘다. ADR-0073 2.1 부호 뜻이 틀렸다는 뜻이라 S3 로 되돌릴 일이다(테스트 계획 원문).
- 분류표에 없는 시기 영역 문장 코드가 결과에 나오면 TC-003 이 실패한다. TASK-0a 가 만든 중립 문장 코드도 이 표에 든다.

## 2. TC 원문(테스트 계획 2절·2a절)

### TC-reading-accuracy-fix-001 유형 키의 시기 글자가 부호를 맞춘 E 값의 부호를 따른다
verifies: AC-reading-accuracy-fix-001; oracle: integration

- 전제: 점검 표본 1,200건. 새 빌드의 `computeAxes`·`alignedTimingValue`·`timingDirectionOf`·`TIMING_SIGN_TABLE`.
- 동작: 표본마다 `computeAxes(input)` 으로 유형 키와 소축을 얻는다. 맞춘 값 `v = alignedTimingValue(subAxes)` 를 시험 안에서 따로 셈한다. 따로 셈할 때는 `TIMING_SIGN_TABLE` 대신 ADR-0073 2.1 표의 곱하는 수(E1 +1, E2 −1, E3 +1)를 시험 파일에 숫자로 적어 쓴다.
- 관측 결과:
  - 표본마다 유형 키 다섯째 영역 글자가 `v ≥ 0` 이면 만기형 글자이고 그 밖은 일찍 핌 글자다.
  - 맞춘 시기 소축(E1 원값, E2 원값의 반대, E3 원값)이 모두 0 이상인 표본은 모두 만기형 글자다. 모두 0 미만인 표본은 모두 일찍 핌 글자다.
  - 두 묶음 가운데 하나라도 표본이 0건이면 실패로 본다.
  - 시험 파일의 곱하는 수와 `TIMING_SIGN_TABLE` 이 같다.

### TC-reading-accuracy-fix-002 표본마다 E2 축 값이 바꾸기 전과 같다
verifies: AC-reading-accuracy-fix-001; oracle: integration; baseline: green

- 전제: 점검 표본과 바꾸기 전 덤프의 `samples[].e2`.
- 동작: 표본마다 새 빌드로 E2 원값(`judgeE2(...).value`, 결과 `subAxes.E2`)을 얻는다.
- 관측 결과: 1,200건 모두 바꾸기 전 덤프의 `e2` 와 같다(`Object.is`).

### TC-reading-accuracy-fix-003 시기 제목과 반대 뜻의 시기 문장을 함께 받는 결과가 새 빌드 0건, 바꾸기 전 0건 초과다
verifies: AC-reading-accuracy-fix-002; oracle: integration

- 전제: 점검 표본, 1.2 분류표(`fixtures/timing-sentence-classes.json`), 바꾸기 전 덤프의 `samples[].timingTitle`·`sentenceCodes`. 로캘은 `ko` 와 `en` 둘이다.
- 동작: 표본마다 `resultSentences(input, locale)` 로 문장 코드와 시기 제목 방향을 얻는다. 문장 코드마다 분류표의 뜻을 찾는다. 제목이 만기형인데 일찍 핌 문장이 든 결과와 제목이 일찍 핌인데 만기형 문장이 든 결과를 센다. 바꾸기 전 덤프에도 같은 셈을 한다.
- 관측 결과:
  - 새 빌드는 두 로캘 모두 0건이다.
  - 바꾸기 전 덤프는 1건 이상이다.
  - 새 빌드 결과에 나온 시기 영역 문장 코드가 모두 분류표에 있다.
  - 코드 쪽 `TIMING_SENTENCE_DIRECTION` 의 모든 항목이 분류표의 뜻과 같다.

### TC-reading-accuracy-fix-004 지지 열둘의 음양이 정기 표와 같고 120칸 십신이 기준값과 같다
verifies: AC-reading-accuracy-fix-003; oracle: integration

- 전제: 기준값 묶음 `fixtures/saju-branch-ten-gods.json`(`ReferenceSet`, `source`·`extractedAt` 포함).
- 동작: 지지 열둘마다 `branchPolarity(branch)`, 일간 열 × 지지 열둘마다 `branchTenGod(dayMaster, branch)` 를 부른다.
- 관측 결과:
  - 음양이 PRD N절 정기 표와 열둘 모두 같다: 자 음, 축 음, 인 양, 묘 음, 진 양, 사 양, 오 음, 미 음, 신 양, 유 음, 술 양, 해 양.
  - 120칸 십신이 아래 2.1 표와 모두 같다.
  - 묶음의 `source` 와 `extractedAt` 이 비어 있지 않다.

#### 2.1 지지 십신 120칸 기준값

정기 표(자 癸, 축 己, 인 甲, 묘 乙, 진 戊, 사 丙, 오 丁, 미 己, 신 庚, 유 辛, 술 戊, 해 壬)와 십신 생극 규칙(같은 오행 비견·겁재, 일간이 낳으면 식신·상관, 일간이 이기면 편재·정재, 일간을 이기면 편관·정관, 일간을 낳으면 편인·정인, 각 쌍에서 음양이 같으면 앞, 다르면 뒤)으로 셈한 값이다.

| 일간 \ 지지 | 자 | 축 | 인 | 묘 | 진 | 사 | 오 | 미 | 신 | 유 | 술 | 해 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 甲 | 정인 | 정재 | 비견 | 겁재 | 편재 | 식신 | 상관 | 정재 | 편관 | 정관 | 편재 | 편인 |
| 乙 | 편인 | 편재 | 겁재 | 비견 | 정재 | 상관 | 식신 | 편재 | 정관 | 편관 | 정재 | 정인 |
| 丙 | 정관 | 상관 | 편인 | 정인 | 식신 | 비견 | 겁재 | 상관 | 편재 | 정재 | 식신 | 편관 |
| 丁 | 편관 | 식신 | 정인 | 편인 | 상관 | 겁재 | 비견 | 식신 | 정재 | 편재 | 상관 | 정관 |
| 戊 | 정재 | 겁재 | 편관 | 정관 | 비견 | 편인 | 정인 | 겁재 | 식신 | 상관 | 비견 | 편재 |
| 己 | 편재 | 비견 | 정관 | 편관 | 겁재 | 정인 | 편인 | 비견 | 상관 | 식신 | 겁재 | 정재 |
| 庚 | 상관 | 정인 | 편재 | 정재 | 편인 | 편관 | 정관 | 정인 | 비견 | 겁재 | 편인 | 식신 |
| 辛 | 식신 | 편인 | 정재 | 편재 | 정인 | 정관 | 편관 | 편인 | 겁재 | 비견 | 정인 | 상관 |
| 壬 | 겁재 | 정관 | 식신 | 상관 | 편관 | 편재 | 정재 | 정관 | 편인 | 정인 | 편관 | 비견 |
| 癸 | 비견 | 편관 | 상관 | 식신 | 정관 | 정재 | 편재 | 편관 | 정인 | 편인 | 정관 | 겁재 |

- 출처 확인: 작성 task 가 공개 만세력 한 곳(첫 후보: 만세력 천을귀인, https://apps.apple.com/KR/app/id1506536946)에서 대조하고 `source` 에 이름과 주소, `extractedAt` 에 대조 날짜를 적는다. 한 칸이라도 다르면 짓지 말고 멈춘다(CR 로 돌 일). 대조할 길이 없을 때의 기본 갈래는 TASK-0d N절이다.
- fixture 는 십신을 코드의 `TenGod` 값으로 적는다. 한국어 이름과 `TenGod` 값의 대응을 fixture 머리에 적는다(이 저장소는 둘이 같다).

### TC-reading-accuracy-fix-005 자·사·오·해를 뺀 여덟 지지가 든 칸은 바꾸기 전과 같다
verifies: AC-reading-accuracy-fix-003; oracle: integration; baseline: green

- 전제: 바꾸기 전 덤프의 `branchTenGods`(120칸).
- 동작: 축·인·묘·진·미·신·유·술 여덟 지지 × 일간 열의 80칸을 새 빌드 `branchTenGod` 로 뽑는다.
- 관측 결과: 80칸 모두 덤프와 같다.

### TC-reading-accuracy-fix-006 태국 요일 경계 표의 모든 행이 정한 요일로 나온다
verifies: AC-reading-accuracy-fix-004; oracle: integration

- 전제: 아래 경계 표를 담은 기준값 묶음 `fixtures/thai-day-boundaries.json`(`source`·`extractedAt` 포함). 관례는 ADR-0073 2.4 의 「태국의 하루는 06:00 에 바뀐다」(`THAI_DAY_START_HOUR = 6`). 2025-01-01 은 수요일이다.
- 동작: 행마다 `thaiDayKeyOf(date, time)` 와 `computeThai({ date, time }).raw.day.key` 를 부른다(`computeThai` 의 실제 입력 꼴은 `BirthInput` 이다).
- 관측 결과: 두 값이 행마다 같고 표의 요일 키와 같다.

| 날짜(달력 요일) | 시각 | 태국 요일 키(계획 표기 → 실제 키) | 보는 것 |
|---|---|---|---|
| 2025-01-01(수) | 17:59 | `wednesday` → `wed` | 수요일 밤 시작 직전 |
| 2025-01-01(수) | 18:00 | `wednesday_night` → `wedNight` | 수요일 밤 시작 |
| 2025-01-02(목) | 00:00 | `wednesday_night` → `wedNight` | 자정을 넘어도 수요일 밤 |
| 2025-01-02(목) | 05:59 | `wednesday_night` → `wedNight` | 수요일 밤 끝 직전 |
| 2025-01-02(목) | 06:00 | `thursday` → `thu` | 목요일 시작 |
| 2025-01-01(수) | 00:00 | `tuesday` → `tue` | 수요일 새벽은 수요일 밤이 아니다 |
| 2025-01-01(수) | 05:59 | `tuesday` → `tue` | 같은 것 |
| 2025-01-01(수) | 06:00 | `wednesday` → `wed` | 수요일 낮 시작 |
| 2025-01-02(목) | 18:00 | `thursday` → `thu` | 밤 갈래는 수요일뿐 |
| 2025-01-03(금) | 05:59 | `thursday` → `thu` | 다른 요일 6시 경계 |
| 2025-01-03(금) | 06:00 | `friday` → `fri` | 같은 것 |
| 2025-01-04(토) | 05:59 | `friday` → `fri` | 같은 것 |
| 2025-01-04(토) | 06:00 | `saturday` → `sat` | 같은 것 |
| 2025-01-05(일) | 05:59 | `saturday` → `sat` | 같은 것 |
| 2025-01-05(일) | 06:00 | `sunday` → `sun` | 같은 것 |
| 2025-01-06(월) | 05:59 | `sunday` → `sun` | 같은 것 |
| 2025-01-06(월) | 06:00 | `monday` → `mon` | 같은 것 |
| 2024-12-31(화) | 05:59 | `monday` → `mon` | 같은 것 |
| 2024-12-31(화) | 06:00 | `tuesday` → `tue` | 같은 것 |
| 2024-12-31(화) | 23:59 | `tuesday` → `tue` | 자정 전 |

- 출처: 작성 task 는 태국 출처(첫 후보 https://en.thairath.co.th/horoscope/horoscope-seer/2898118)에서 수요일 밤의 시작·끝 시각과 다른 요일도 6시에 날이 바뀌는지 확인하고 이름·주소·날짜를 `source`·`extractedAt` 에 적는다. 출처가 「다른 요일은 자정에 바뀐다」 를 지지하면 테스트 계획 N절 상류 확인 요청 2 의 (나) 표로 바꾼다: 수 00:00·05:59·06:00 은 `wed`, 금 05:59 `fri`, 토 05:59 `sat`, 일 05:59 `sun`, 월 05:59 `mon`, 화 05:59 `tue`. 06:00 행과 수요일 밤 다섯 행은 그대로다.

### TC-reading-accuracy-fix-007 출생 시각을 모르는 표본은 태국 요일이 바꾸기 전과 같다
verifies: AC-reading-accuracy-fix-004; oracle: integration; baseline: green

- 전제: 점검 표본 가운데 출생 시각이 없는 300건과 바꾸기 전 덤프의 `samples[].thaiDayKey`.
- 동작: 표본마다 새 빌드 `computeBirthReadings(input).thai.raw.day.key` 를 얻는다.
- 관측 결과: 300건 모두 덤프와 같고 모두 달력 날짜의 요일이다(`wedNight` 가 없다).

### TC-reading-accuracy-fix-008 달 황경이 기준값과 0.5도 안에서 맞고 경계에서 먼 달 별자리가 모두 같다
verifies: AC-reading-accuracy-fix-005; oracle: integration

- 전제: 아래 2.2 의 기준 시각 목록과 그 시각의 달 황경 기준값 묶음 `fixtures/moon-longitudes.json`(`source`·`extractedAt` 포함).
- 동작: 시각마다 `moonLongitudeAt(utc)` 를 부른다.
- 관측 결과:
  - 차이는 원 위의 거리 `min(|a − b|, 360 − |a − b|)` 로 잰다. 모든 시각에서 0.5도 이하다.
  - 기준값이 30도 배수에서 0.5도 넘게 떨어진 시각은 `zodiacIndexOf` 가 기준값의 별자리와 같다.
  - 시험은 최대 오차와 그 시각을 출력에 적는다.

#### 2.2 달 기준 시각 목록

- 고른 시각 240개: i = 0…239 마다 `1920-01-01T00:00Z` 에 `floor(i × 40542 / 239)` 일과 `((i × 5) mod 24)` 시 `((i × 17) mod 60)` 분을 더한다.
- 경계 근처 시각 12개 이상: 1920~2030 사이 달 황경이 30도 배수에서 0.5도 안쪽인 시각을 별자리 경계 열둘마다 하나씩 고른다. 이 시각은 0.5도 오차만 보고 별자리 비교에서는 빠진다.
- 상승궁 계산 위치는 서울(37.5665, 126.978)이다.
- 기준값은 Swiss Ephemeris 로 뽑는다. 저장소 밖 Product `references/accuracy-audit-20261222/tools/ref.py` 에서 한 번 돌리고 숫자만 옮긴다. `source` 에는 도구 이름과 판을 적는다. 다른 공개 천체력으로 바꿔도 이 TC 는 그대로다.

### TC-reading-accuracy-fix-009 배포 첫 화면에 서비스 이름이, 유형 페이지에 유형 이름이 보이고 유형 페이지 주소 목록이 바꾸기 전과 같다
verifies: AC-reading-accuracy-fix-007; oracle: integration; baseline: green

- 전제: release.json 스모크 두 주소(`/` 와 `/type/%EA%B5%AC%EB%A6%84%EC%9D%84-%EB%94%9B%EB%8A%94-%EB%A7%A4`). 바꾸기 전 덤프의 `typePagePaths`.
- 동작: 시험 안에서 앱의 `/` 와 위 유형 페이지 라우트를 서버 렌더한 HTML 을 얻는다(기존 시험이 쓰는 앱 라우트 렌더 도움, 이름은 작성 task 가 고른다). 새 빌드의 유형 페이지 주소 목록을 얻는다(ADR-0032 공개 페이지 등록).
- 관측 결과: `/` HTML 에 「교차운세」 가 있다. 유형 페이지 HTML 에 「구름을 딛는 매」 가 있다. 주소 목록이 덤프의 `typePagePaths` 와 순서를 무시하고 같고 개수는 32 다.

### TC-reading-accuracy-fix-010 기준 시각의 태양 황경과 상승궁이 바꾸기 전과 같다
verifies: AC-reading-accuracy-fix-005; oracle: integration; baseline: green

- 전제: 2.2 의 기준 시각과 바꾸기 전 덤프의 `moonTimes[].sun`·`asc`.
- 동작: 시각마다 `sunLongitudeAt(utc)`·`ascendantAt(utc, 37.5665, 126.978)` 를 부른다.
- 관측 결과: 모든 시각에서 두 값이 덤프와 같다(`Object.is`).

### TC-reading-accuracy-fix-011 바꾸기 전에 만든 공유 링크가 새 계산으로 열린다
verifies: AC-reading-accuracy-fix-006; oracle: integration

- 전제: 바꾸기 전 덤프의 `legacyShares` 를 `seedLegacyShares` 로 시험용 로컬 결과 저장소에 넣는다. 공유 표본:
  - 개인: 「모순 후보」 를 번호 순으로 셋, 나머지 표본에서 번호 순으로 아홉. 모두 12건. 모순 후보는 바꾸기 전 덤프에서 E 원값 평균이 0 이상이면서 E2 원값이 양수인 표본이다.
  - 그룹: 4인 그룹 10개. 그룹 k(0…9)는 `audit-(40k)`~`audit-(40k+3)` 이고 그룹 0·1·2 의 첫 사람을 모순 후보 셋으로 바꾼다.
  - 궁합: 쌍 10개. 쌍 k 는 `audit-(100k+1)`·`audit-(100k+2)` 이고 쌍 0·1·2 의 첫 사람을 모순 후보 셋으로 바꾼다.
  - 열람한 유료 본문 스냅숏(ADR-0006)과 굳힌 그룹 판(ADR-0007)이 없는 링크만 쓴다.
- 동작: 링크마다 `openSharedResult(kind, id, 'ko')` 로 결과 페이지 읽기 경로를 돈다. 같은 입력을 새 빌드로 바로 계산해 유형 키와 문장 코드를 얻는다.
- 관측 결과:
  - 링크마다 보이는 유형 키 목록과 결과 문장 코드가 바로 계산한 값과 모두 같다.
  - 종류마다 유형 키가 바꾸기 전 덤프와 다른 링크가 1건 이상 있다. 없으면 실패다.

### TC-reading-accuracy-fix-012 같은 입력을 서로 다른 프로세스에서 두 번 계산하면 결과 전체가 같다
verifies: AC-reading-accuracy-fix-006; oracle: integration

- 전제: 점검 표본. 덤프 CLI `apps/web/scripts/dump-readings.ts`.
- 동작: `node apps/web/scripts/dump-readings.ts --sample audit --out <임시 A>` 와 같은 명령의 `--out <임시 B>` 를 자식 프로세스 둘로 차례로 돌린다. 두 번째는 자식 프로세스 환경에 `TZ=America/New_York` 를 준다.
- 관측 결과: 두 자식 모두 종료 코드 0. 두 출력 파일의 바이트가 같다. 출력의 표본 수가 1,200 이다. 표본마다 `readingFingerprint` 에 유형 키·소축·문장 코드·체계별 raw 가 들어 있다.

### TC-reading-accuracy-fix-013 재생성을 두 번 돌리면 바이트가 같고 커밋된 자료와 같다
verifies: AC-reading-accuracy-fix-007; oracle: integration

- 전제: 작업 트리에 커밋되지 않은 변경이 없다. `READING_REGEN_OUTPUTS` 가 유형 페이지 자료·세부형 표·시기 보정(`calibration.generated.ts`)·골든 파일을 모두 담는다.
- 동작: `regenerateTwice(<임시 A>, <임시 B>)` 를 부른다. `node apps/web/scripts/regenerate-reading-data.ts --check` 를 자식 프로세스로 돌린다.
- 관측 결과: `identical` 이 true 이고 `diff` 가 비어 있다. A 의 파일마다 저장소의 같은 경로 파일과 바이트가 같다. `--check` 종료 코드가 0 이다. `READING_REGEN_OUTPUTS` 에 위 네 갈래가 저마다 한 파일 이상 있다.

### TC-reading-accuracy-fix-014 재생성 출력에 영향 보고가 숫자로 나온다
verifies: AC-reading-accuracy-fix-007; oracle: integration

- 전제: 바꾸기 전 덤프와 점검 표본.
- 동작: `node apps/web/scripts/regenerate-reading-data.ts --out-dir <임시> --report <임시>/impact.json` 을 자식 프로세스로 돌린다.
- 관측 결과:
  - 표준 출력에 `READING_REGEN_IMPACT sample=1200 typeKeyChanged=<수> axisFlipped=<소축>:<수>,…` 꼴의 줄이 한 줄 있다. `<수>` 는 0 이상 1 이하의 소수 넷째 자리까지의 수다.
  - `axisFlipped` 에 소축 19개와 `E` 가 모두 있다.
  - `impact.json` 의 `sampleSize` 는 1200, `typeKeyChangedRatio` 와 `axisFlippedRatio` 는 표준 출력 줄과 같은 값이다.
  - `typePagePathsUnchanged` 가 true 다.
  - `typeKeyChangedRatio` 는 0 보다 크다.

### TC-reading-accuracy-fix-015 세 기준값 시험이 네트워크 없이 통과하고 묶음마다 출처와 날짜가 있다
verifies: AC-reading-accuracy-fix-008; oracle: integration

- 전제: `blockNetwork()` 를 부른 시험 문맥.
- 동작: `fetch('https://example.com')`·`net.connect`·`dns.lookup` 을 불러 본다. `loadReferenceSet` 으로 세 묶음을 읽는다. 세 묶음의 기준값을 TC-004·006·008 과 같은 비교 함수로 새 빌드와 대조한다.
- 관측 결과: 네트워크 호출 셋이 모두 오류로 끝난다. 세 대조가 모두 통과한다. 묶음마다 `source` 가 비어 있지 않고 `extractedAt` 이 `YYYY-MM-DD` 꼴이다. 묶음 값의 개수가 저마다 120, 20 이상, 252 이상이다.

### TC-reading-accuracy-fix-016 저장소에 기준 도구의 의존성과 소스 파일이 0개다
verifies: AC-reading-accuracy-fix-008; oracle: integration; baseline: green

- 전제: Source 저장소 루트.
- 동작: `findEphemerisArtifacts(<저장소 루트>)` 를 부른다. 시험 안에서도 따로 훑는다. 대상은 모든 `package.json` 의 의존성 이름 넷(`dependencies`·`devDependencies`·`optionalDependencies`·`peerDependencies`), `pnpm-lock.yaml` 의 패키지 이름, 추적되는 파일과 디렉토리 이름이다. 정규식 `/swisseph|sweph|libswe|swe_/i`, `node_modules`·`.git` 은 건너뛴다.
- 관측 결과: 두 결과가 모두 빈 목록이다. 이 시험 파일 자신은 패턴을 문자열로만 담고 이름에 담지 않는다.

### TC-reading-accuracy-fix-017 결과 항목 반응 저장이 성공하면 trait_feedback 이 한 번 난다
verifies: AC-reading-accuracy-fix-006; oracle: widget; baseline: green; observes: EVT-reading-accuracy-fix-01

- 전제: 표본 `audit-0000` 입력으로 새 계산의 개인 결과 화면을 jsdom 에 그린다. 반응 저장 요청은 성공으로 돌려주는 가짜다.
- 동작: 동의 전에 시기 항목(`axis` E2)의 맞다를 누른다. 동의 수락 뒤 같은 항목의 아니다를 누른다.
- 관측 결과: 동의 전에는 `trackEvent` 호출이 없다. 동의 뒤 `trait_feedback` 이 한 번 `{ axis: 'E2', value: 'no' }` 로 난다. 매개변수에 생년월일·성별·출생 시각·출생지가 없다.

### TC-reading-accuracy-fix-018 같은 세션에서 아니다 뒤 맞다로 바꾸면 마지막 trait_feedback 의 value 가 yes 다
verifies: AC-reading-accuracy-fix-006; oracle: widget; baseline: green; observes: EVT-reading-accuracy-fix-02

- 전제: TC-017 과 같은 화면, 동의 수락 상태.
- 동작: 한 항목에서 아니다를 누르고 저장이 끝난 뒤 맞다로 바꾼다.
- 관측 결과: `trait_feedback` 이 두 번, 순서대로 `value` 가 `no`, `yes`. 저장이 실패로 돌아오게 한 경우에는 그 누름에 이벤트가 나지 않는다.

### TC-reading-accuracy-fix-019 개인 결과 화면이 그려지면 result_view 가 한 번 난다
verifies: AC-reading-accuracy-fix-006; oracle: widget; baseline: green; observes: EVT-reading-accuracy-fix-03

- 전제: 동의 수락 상태에서 표본 `audit-0000` 입력의 개인 결과 화면.
- 동작: 화면을 그리고 같은 화면 안에서 다시 렌더를 한 번 일으킨다.
- 관측 결과: `result_view` 가 한 번만 난다. 동의 전에 그리면 나지 않는다.

### TC-reading-accuracy-fix-020 접힌 구획을 펼치면 구획마다 처음 한 번 result_section_open 이 난다
verifies: AC-reading-accuracy-fix-006; oracle: widget; baseline: green; observes: EVT-reading-accuracy-fix-04

- 전제: 동의 수락 상태의 개인 결과 화면. 접힌 구획이 둘 이상이다.
- 동작: 구획 하나를 펼치고, 접고, 다시 펼친다. 다른 구획 하나를 펼친다.
- 관측 결과: `result_section_open` 이 두 번, 두 호출의 `section` 은 서로 다른 구획 이름이다.

## 3. 테스트 계획 4·5절

- 테스트 루트 `test/`(이 에픽 파일은 `test/acceptance/reading-accuracy-fix/`). 시험 도움 `apps/web/test-support/reading-accuracy.ts`. fixture 다섯: `base-dump.json`, `saju-branch-ten-gods.json`, `thai-day-boundaries.json`, `moon-longitudes.json`, `timing-sentence-classes.json`.
- 실행: CIC-0002 명령. 로컬은 `corepack pnpm exec vitest run test/acceptance/reading-accuracy-fix` 다.
- widget TC: Vitest jsdom + Testing Library, 앞 에픽 결과 화면 시험과 같은 설정.
- 계산 TC 는 시험 프로세스의 `TZ` 에 기대지 않는다.
- 회귀 보존(5절): ADR-0026 시기 축 시험(E2 판정·구간·`findClockReads`), ADR-0019 다시 쓰기 가드와 골든(가드를 끄지 않는다), ADR-0032 유형 페이지·sitemap 시험(주소 목록 그대로), ADR-0071 만세력·운세 달력 시험(지지 십신이 바뀌어 기대값이 바뀔 수 있다. 자·사·오·해 밖 지지 칸의 기대값이 바뀌면 회귀), 앞 에픽 이벤트 시험(그대로 green).
