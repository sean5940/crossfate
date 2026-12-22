# TASK-0a 정본 사본

워커는 Product 를 읽지 못한다. 아래는 이 에픽 task 가 따르는 원문 사본이다. TASK-1·TASK-2 의 context 도 ADR 본문은 이 파일 2절을 가리킨다. TC 원문은 `context/TASK-0d.md` 2절에 있다.

## 1. 실제 이름 대응표(S4a 엔지니어가 Source 에서 확인, 2026-12-22)

ADR-0073 은 Source 를 읽지 못한 세션이 썼다. 아래는 S4a 가 worktree 의 Source 를 읽어 확인한 실제 이름이다. ADR 6절 꼴(인자·반환)과 다른 곳은 실제 코드를 따르고 ADR 이름은 새로 더하는 심볼에만 쓴다. 기존 함수 시그니처는 바꾸지 않는다(ADR 6절 머리말).

| ADR 이름 | 실제 Source | 처리 |
|---|---|---|
| `typeKeyOf(subAxes)` (`packages/axes/src/keys.ts`) | `typeKeyOf(verdicts: readonly AxisVerdict[]): TypeKey`. `domainAverage` 가 `v.axis.domain === domain` 인 `v.average` 를 부호 맞춤 없이 평균한다. 시기 글자는 `side("E","만기","조기")`, 0 은 양수 쪽 | 시그니처 그대로. 시기 영역만 `timingDirectionOf(alignedTimingValue(...))` 로 바꾼다(TASK-1). verdicts 에서 소축 레코드를 만드는 도우미를 `sign.ts` 에 둔다 |
| 시기 글자 `'late'`/`'early'` | 유형 키 글자 「만기」/「조기」 | `'late'` ↔ 「만기」, `'early'` ↔ 「조기」 |
| E 영역 소축 | `packages/axes/src/definitions.ts`: E1(negative 「조기형」, positive 「만기형」), E2(negative 「늦게 핌」, positive 「일찍 핌」), E3(negative 「일찍 다진 것을 지킴」, positive 「갈수록 넓어짐」) | ADR 2.1 표 `{E1:+1, E2:-1, E3:+1}` 와 `TIMING_DOMAIN_SUB_AXES=['E1','E2','E3']` 가 실제 정의와 맞다 |
| `TIMING_BAND_CUTS`·`E2_E3_SCALE` | `packages/axes/src/timing/spec.ts`: `TIMING_BAND_CUTS = { withGender: [0.2, 0.356] }`, `E2_E3_SCALE = 0.5`(calibrate-timing CLI 가 고른 값) | `calibration.generated.ts` 로 옮기고 `spec.ts` 가 다시 내보낸다 |
| 시기 문장 | `packages/narrate/src/timing.ts`: `TIMING_SENTENCES[locale][band]`(ko·en, early/mid/late), `E2_MID_SENTENCES`(ko 4·en 4), `E2_E3_TRAIT_SENTENCES[locale]`(e2 early=E2.positive, mid, late=E2.negative 의 headline+points, e3 positive·negative), `TIMING_TYPE_NAME_KEYS`, `CURRENT_PHASE_WORDS`·`findCurrentPhaseWords`. E1 문장은 `locales/<lang>/axes.json` 의 "E1" | **문장 코드가 없다.** TASK-0a 가 코드 체계를 정한다(2절 확인 항목 2) |
| 시기 관련 조립 | `apps/web/server/results/timing-reading.ts`, `apps/web/server/result-view/timing-item.ts`, `result-reading-source.ts`, `assemble.ts`, `packages/narrate/src/emblem.ts`(`timing === "만기"`), `packages/narrate/src/profile.ts` | TASK-0a 가 제목 방향을 정하는 곳을 모두 적는다 |
| `Stem`·`Branch` 한자(甲…, 子…) | `packages/engines/src/saju/ganzhi.ts`: `STEMS` 한글 「갑」…「계」, `BRANCHES` 한글 「자」…「해」 | 한글을 쓴다. `BRANCH_MAIN_STEM = { 자:"계", 축:"기", 인:"갑", 묘:"을", 진:"무", 사:"병", 오:"정", 미:"기", 신:"경", 유:"신", 술:"무", 해:"임" }` |
| `branchPolarity(): 'yang'\|'yin'` | `Polarity = "양" \| "음"`. 지금 `BRANCHES.indexOf(b) % 2 === 0 ? "양" : "음"`. `stemPolarity`·`stemElement`·`branchElement` 가 있다. `saju/index.ts` 99·142행이 `branchPolarity(pillar.branch)` 를 쓴다 | 반환은 「양」/「음」 그대로 |
| `branchTenGod(dayMaster, branch)` | **없다.** `packages/engines/src/saju/tenGods.ts` 의 `tenGod(dayElement, dayPolarity, targetElement, targetPolarity): TenGod` 가 있다. `TenGod` 값은 한국어 「비견」·「겁재」·「식신」·「상관」·「정재」·「편재」·「정관」·「편관」·「정인」·「편인」 | 새로 만든다: `tenGod(stemElement(dm), stemPolarity(dm), branchElement(b), branchPolarity(b))` |
| 태국 키 `wednesday_night` 등 | `packages/engines/src/thai/data.ts`: `"sun"\|"mon"\|"tue"\|"wed"\|"wedNight"\|"thu"\|"fri"\|"sat"`. `thai/index.ts` 의 `thaiBirthDay(input: BirthInput): ThaiDayKey` 가 수요일이고 시각이 있고 `hour >= 18 \|\| hour < 6` 이면 `"wedNight"` | 실제 키를 쓴다. 대응: sunday→sun, monday→mon, tuesday→tue, wednesday→wed, wednesday_night→wedNight, thursday→thu, friday→fri, saturday→sat |
| `thaiDayKeyOf(date, time?)` | 없다. `computeThai(input).raw.day.key` 는 있다 | 새로 만든다. `thaiBirthDay` 가 이것을 부른다 |
| `moonLongitude(jdUt)`·`sunLongitude`·`ascendantLongitude`·`julianDayUt` | `packages/engines/src/western/astro.ts`: `sunLongitude(jd)`, `moonLongitude(jd)`, `ascendant(jd, lat, lon)`, `greenwichSiderealTime`, `obliquity`. `julian.ts`: `julianDayUtc(input)`, `daysSinceJ2000`, `normalizeDegrees`, `julianDayNumber`, `parseBirth`, `standardCivil` | 이름 그대로. `test-support` 의 `moonLongitudeAt(utc)` 등이 이것을 감싼다 |
| 달 식의 고칠 자리 | `meanLon + 6.289*sin(M') - 1.274*sin(M' - 2*argLat) + 0.658*sin(2*argLat) - 0.186*sin(M)`. `argLat` 은 F(위도 인수)다 | 두 항의 `argLat` 자리를 이각 D(Meeus: 297.8502 + 12.190749·n)로 바꾼다(TASK-1) |
| CLI `tsx apps/web/scripts/…` | 저장소에 tsx 가 없다(pnpm-lock 0건). 기존 스크립트는 `node apps/web/scripts/<이름>.ts` 로 돈다 | 모든 CLI 를 `node apps/web/scripts/<이름>.ts` 로 부른다. tsx 를 더하지 않는다 |
| 골든 | `apps/web/server/results/__fixtures__/selection-base.json`(ADR-0019, `node apps/web/scripts/ops/dump-selection.ts --out <경로>`), `apps/web/test-support/__fixtures__/judgment-regression-base.json`(`node apps/web/scripts/dump-judgment-regression.ts --out <경로>`) | 재생성 스크립트가 같은 셈을 함수로 부른다 |
| 세부형 표·유형 페이지 자료 | `packages/axes/src/subtypes.ts`, `apps/web/scripts/calibrate-subtypes.ts`(`--out`·`--check`), `packages/narrate/src/subtypes/`, `apps/web/server/type-pages/` | 생성 파일인지 손 상수인지 TASK-0a 가 확인한다(2절 확인 항목 4) |
| 시험 도움 | `apps/web/test-support/`: `timing-sample.ts`, `seeded-random.ts`, `legacy-results.ts`, `opposite-sentence-scan.ts`, `result-app-server.ts`, `judgment-golden.ts` | 새 `reading-accuracy.ts` 가 이것들을 다시 쓴다 |
| 엔진 단위 시험 | `packages/engines/src/__tests__/engines.test.ts` 135행 `thaiBirthDay({date:"2000-01-05",time:"03:00"})` → `"wedNight"` | 새 관례에서 `"tue"` 다. TASK-1 이 고친다(엔지니어 소유 단위 시험) |
| 유형 페이지 체계 값 | `apps/web/server/type-pages/system-values.ts` 141행이 wedNight 를 wed 로 접는다 | 그대로 둔다 |

## 2. ADR-0073 사본

원본: product/decisions/adr/0073-timing-sign-and-calc-fixes.md (git_blob 3ea4cf114e7f9b29631c80e87db440068a8e807d). 2절 결정과 6·7절을 그대로 옮겼다.

**결정**: 시기 영역 값은 `packages/axes` 의 부호 뜻 표 `TIMING_SIGN_TABLE` 로 소축마다 부호를 한 뜻(양수 = 만기형)으로 바꾼 뒤 평균한 값 하나(`alignedTimingValue`)로 정한다. 유형 키와 결과·상세 리포트 문장은 이 값과 그 방향(`timingDirectionOf`)만 읽는다. 지지 음양·태국 요일·달 황경은 기존 함수 안에서 고치고 옛 판을 남기지 않는다. 유형 페이지 자료·세부형 표·시기 보정·골든은 재생성 스크립트 `regenerate-reading-data` 하나로 다시 만든다. 이 스크립트가 바꾸기 전 덤프와 견준 영향 보고를 낸다.

### 2.1 시기 영역 부호 뜻 표(REQ-reading-accuracy-fix-001)

| 소축 | 양수의 뜻 | 근거 | 맞출 때 곱하는 수 |
|---|---|---|---|
| E1 | 만기형 | idea.md 1절 | +1 |
| E2 | 일찍 핌(「이른」) | ADR-0026 2.2 | −1 |
| E3 | 갈수록 넓어지는 흐름(뒤가 더 셈 = 만기형 쪽) | ADR-0026 2.3 | +1 |

- 영역 E 를 이루는 소축은 `TIMING_DOMAIN_SUB_AXES = ['E1', 'E2', 'E3']` 다. 지금 `keys.ts` 가 E1 을 영역 값에 넣는지는 TASK-0a 가 확인한다. 넣지 않으면 이 상수에서 E1 을 빼고 표의 E1 줄은 남긴다. 그때 E1 은 문장 분류에만 쓰인다.
- TASK-0a 는 Source 의 E1·E3 판정 함수와 특징 문장에서 이 뜻을 확인한다. 다르면 표의 곱하는 수만 바꾼다.
- `alignedTimingValue(subAxes)` 는 `TIMING_DOMAIN_SUB_AXES` 마다 `TIMING_SIGN_TABLE[id] × subAxes[id]` 의 산술 평균이다. `timingDirectionOf(v)` 는 `v ≥ 0` 이면 `'late'`(만기형)이고 그 밖은 `'early'`(일찍 핌)다.
- 평균이라 맞춘 소축이 모두 0 이상이면 값도 0 이상이고 모두 0 미만이면 값도 0 미만이다.
- 유형 키 다섯째 영역 글자는 `timingDirectionOf(alignedTimingValue(subAxes))` 로 정한다. 글자 문자열과 유형 키 집합 32 는 바꾸지 않는다(ADR-0026 2.5). 다른 네 영역의 셈은 건드리지 않는다.
- E2 원값(`judgeE2(...).value`)과 E2 판정·구간(`band`)은 그대로다.

### 2.2 시기 문장 묶기(REQ-reading-accuracy-fix-001, AC-reading-accuracy-fix-002)

- 결과와 상세 리포트의 시기 제목(유형 이름의 시기 조각과 시기 영역 머리말)은 2.1 의 방향을 쓴다. 지금 `profile.ts` 가 제목 방향을 원값 부호로 따로 정하는 곳은 `timingDirectionOf(alignedTimingValue(...))` 하나로 바꾼다.
- 시기 영역 안의 문장(E1·E2·E3 특징 문장, ADR-0026 의 시기 특징 문장 `TIMING_SENTENCES[band]`, 상세 리포트의 시기 문단)은 문장 코드마다 시기 뜻을 `TIMING_SENTENCE_DIRECTION` 표(`'late' | 'early' | 'neutral'`)에 적는다. 결과를 만들 때 그 문장의 뜻이 제목 방향과 반대이면 같은 소축의 중립 문장으로 바꾼다(`reconcileTimingSentence`). 가지 넷은 다음과 같다.
  - E2 시기 특징 문장: 제목이 만기형인데 `band` 가 `early` 이거나, 제목이 일찍 핌인데 `band` 가 `late` 이면 `mid` 문장을 쓴다. E2 의 `band` 값은 바꾸지 않고 고르는 문장만 바꾼다.
  - E2 특징 문장(`E2_E3_TRAIT_SENTENCES.e2[band]`)도 같은 규칙으로 `mid` 쪽 문장을 쓴다.
  - E1·E3 특징 문장에 중립 문장이 없으면 소축마다 중립 문장 하나(ko·en)를 새로 둔다(`TIMING_NEUTRAL_SENTENCES`). 새 문장은 ADR-0019 문체 검사와 ADR-0026 `CURRENT_PHASE_WORDS` 를 받는다.
  - 뜻이 `neutral` 인 문장과 제목과 같은 뜻인 문장은 그대로 둔다.
- 이 판정은 코드 쪽 표(`TIMING_SENTENCE_DIRECTION`)로 한다. 시험의 오라클은 S3 QA 가 시험 계획에 사람 손으로 붙인 시기 문장 분류표다. 두 표가 다르면 시험이 빨갛게 된다.
- 시기 특징 반응 항목(`trait_feedback` 의 `axis`)과 그 판정 소축 E2(ADR-0026 2.2)는 바꾸지 않는다.

### 2.3 지지 십신 음양(REQ-reading-accuracy-fix-002)

- `branchPolarity(branch)` 는 순번 대신 지장간 정기 표 `BRANCH_MAIN_STEM`(자 癸, 축 己, 인 甲, 묘 乙, 진 戊, 사 丙, 오 丁, 미 己, 신 庚, 유 辛, 술 戊, 해 壬)의 천간 음양으로 정한다. 표가 순번과 다른 지지는 자·사·오·해 넷뿐이다.
- 지지 십신 `branchTenGod(dayMaster, branch)` 는 일간과 정기의 오행 생극과 이 음양으로 정한다. 기존 십신 계산 함수가 지지 음양만 `branchPolarity` 에서 받으면 함수 하나만 고친다. 사주 점수(`saju.raw.tenGods`·`stages[].tenGod`)는 이 값을 따라 바뀐다. 그 결과 소축과 유형 키가 바뀌는 몫은 2.6 재생성이 받는다.
- 확인 결과가 PRD N절 표와 다르면 PRD 가 CR 로 돈다. 그때 이 ADR 은 표 상수만 바꾼다.

### 2.4 태국 요일(REQ-reading-accuracy-fix-003)

- 출생 시각을 아는 입력의 태국 요일은 「태국의 하루는 06:00 에 바뀐다」 는 관례로 정한다(`THAI_DAY_START_HOUR = 6`). 시각이 06:00 전이면 달력 날짜의 전날 요일이다. 그 요일이 수요일이고 시각이 18:00 이후이거나 다음 날 06:00 전이면 수요일 밤(라후)이다.

  | 입력 | 태국 요일 |
  |---|---|
  | 수 17:59 | 수요일(낮) |
  | 수 18:00 | 수요일 밤 |
  | 목 00:00 | 수요일 밤 |
  | 목 05:59 | 수요일 밤 |
  | 목 06:00 | 목요일 |
  | 수 00:00·수 05:59 | 화요일 |
  | 그 밖 요일 X 의 05:59 | X 의 전날 요일 |
  | 그 밖 요일 X 의 06:00 | X |

- QA 가 찾은 출처가 「다른 요일은 자정에 바뀐다」 를 지지하면 `THAI_DAY_START_HOUR` 를 쓰는 갈래를 수요일 밤 판정에만 남긴다. 그때 표의 「수 00:00·05:59」 는 수요일(낮)이 되고 목 00:00~05:59 는 수요일 밤으로 남는다. 엔지니어 쪽은 상수 하나와 분기 하나만 바꾼다.
- 시각은 입력한 출생 시각 그대로이고 시간대 처리는 바꾸지 않는다. 출생 시각이 없으면 지금처럼 달력 날짜의 요일이다.
- 요일에 딸린 값(색·피할 색·방향·칼라키니)은 새 요일 키를 따라 그대로 바뀐다. 표 값 자체를 고치는 일은 다음 증분이다.

### 2.5 달 황경(REQ-reading-accuracy-fix-004)

- `western/astro.ts` 의 달 황경 섭동 항에서 이각(D) 인수 자리에 들어간 위도 인수(F)를 이각 인수로 바꾼다. 식의 다른 항, 태양 황경, 상승궁 계산은 고치지 않는다.
- 허용 오차는 0.5도다. 지금 식이 잘린 항 때문에 1920~2030 시각에서 이 선을 넘으면 S4 가 멈춘다. 그때 엔지니어가 근거(최대 오차와 시각)와 함께 CR 을 올린다. 항을 더하는 것은 이 ADR 의 결정 밖이다.

### 2.6 재생성 스크립트와 영향 보고(REQ-reading-accuracy-fix-006)

- `apps/web/scripts/regenerate-reading-data.ts` 하나가 아래를 정해진 순서로 다시 만든다.
  1. 시기 보정: ADR-0026 2.6 `calibrate-timing` 의 셈을 함수로 불러 `TIMING_BAND_CUTS`·`E2_E3_SCALE` 을 정한다. 생성 파일 `packages/axes/src/timing/calibration.generated.ts` 에 쓴다. `spec.ts` 는 이 파일을 다시 내보낸다. 설계 스펙 문서의 `timing-axis-spec` 표지 블록도 같은 값으로 다시 쓴다.
  2. 세부형 표: ADR-0039 `calibrate-subtypes` 의 셈을 불러 세부형 표 생성 파일을 쓴다.
  3. 유형 페이지 자료: ADR-0032 유형 페이지 자료 생성 파일을 쓴다.
  4. 골든: ADR-0019 `selection-base.json` 과 판정 회귀 골든(`dump-judgment-regression`)을 쓴다.
- 결정성: 스크립트는 시계·난수·네트워크·git 을 읽지 않는다. 출력 JSON 은 키를 정렬하고 끝 줄바꿈 하나로 쓴다. 그래서 두 번 돌리면 바이트가 같다.
  - 골든의 `baseCommit` 칸은 git 에서 읽지 않는다. 상수 `READING_REGEN_GOLDEN_BASE` 를 그대로 옮긴다. 이 상수는 재생성 task 가 한 번 박는다.
  - ADR-0019 다시 쓰기 가드가 이 칸을 어떻게 쓰는지는 TASK-0a 가 확인한다. 고르는 규칙이 바뀐 것은 이 에픽의 정의 변경이다(ADR-0026 2.8 과 같은 판단).
- `--check` 는 생성 파일을 임시 디렉토리에 쓴다. 그다음 커밋된 파일과 바이트로 견주고 다른 파일 목록을 내며 종료 코드 1 로 끝난다.
- 영향 보고: 점검 표본마다 바꾸기 전 덤프와 새 계산을 견준다. 결과는 표준 출력 한 줄과 JSON 파일(`--report <경로>`, 기본 `apps/web/test-results/reading-regen-impact.json`)로 낸다.
  - 줄 꼴: `READING_REGEN_IMPACT sample=<n> typeKeyChanged=<비율> axisFlipped=<소축>:<비율>,…`
  - 비율은 소수 넷째 자리까지 쓴다.
  - 「축 방향이 바뀐 비율」 은 소축마다 부호(양·0·음)가 바꾸기 전과 다른 표본의 비율이다. 시기 영역은 2.1 의 방향이 바뀐 비율을 `E` 로 함께 낸다.
- 유형 페이지 주소 목록은 유형 키 집합 32 와 유형 이름 slug 에서 나온다. 시험은 바꾸기 전 덤프의 주소 목록과 견준다.
- 시기 보정이 32 유형을 모두 내는 값을 찾지 못하면 ADR-0026 2.6 절차 4대로 S4 를 멈춘다.

### 2.7 바꾸기 전 덤프

- 「바꾸기 전 빌드」 의 값은 덤프 스크립트 `apps/web/scripts/dump-reading-base.ts` 가 만든다. 이 에픽 epic root 커밋의 main worktree 에서 한 번 돌린다. 결과 `test/acceptance/reading-accuracy-fix/fixtures/base-dump.json` 을 커밋하고 `baseCommit` 칸에 그 커밋을 적는다. 덤프 스크립트는 epic root 커밋에 없으므로 TASK-0a 가 스크립트를 먼저 머지한다. 스크립트는 공개 계산 함수만 부른다.
- 담는 것: 점검 표본마다 유형 키, 소축 19개, E2 원값, 태국 요일 키, 시기 제목 방향, 개인 결과·상세 리포트의 문장 코드. 지지 십신 120칸. 달 기준 시각마다 태양 황경, 달 황경, 상승궁 황경. 유형 페이지 주소 목록. 개인·그룹·궁합 공유 표본: 바꾸기 전 빌드의 만들기 경로가 결과 저장소에 쓴 행 그대로.

### 2.8 점검 표본

- `auditSample()` 은 고정 규칙으로 1,200건을 만든다. 날짜: i = 0…1199 마다 `1920-01-01 + floor(i × 40177 / 1200)` 일. 성별: i 짝수 `male`, 홀수 `female`. 출생 시각: i mod 4 가 3 이면 없음, 아니면 `((i × 7) mod 24)` 시 `((i × 13) mod 60)` 분. 출생지: 서울(위도 37.5665, 경도 126.978, `tzOffsetMinutes` 540).
- 크기를 바꾸려면 `AUDIT_SAMPLE_SIZE` 하나만 바꾼다(1,000 이상).

### 2.9 공유 결과와 결정성(REQ-reading-accuracy-fix-005)

- 결과 페이지는 저장된 출생 입력으로 결과 읽기를 다시 만든다(ADR-0016, ADR-0026 2.7). 옛 계산 판·판 번호·이관은 두지 않는다.
- 결과 행이나 그룹·궁합 표, OG 이미지 캐시가 유형 키·유형 이름·문장을 저장해 화면이 그 값을 읽는 곳이 남아 있으면 그 읽기를 다시 계산으로 바꾼다. TASK-0a 가 그런 저장 칸이 남았는지 확인한다.
  - 열람한 유료 본문 스냅숏(ADR-0006)과 굳힌 그룹 판(ADR-0007)은 그때 산 본문이라 바꾸지 않는다.
  - OG 이미지 캐시가 유형 이름을 담으면 TASK-0a 가 캐시 키에 계산 값이 드는지 확인한다.
- 새로 고치는 계산 셋과 2.1·2.2 의 셈은 시계·난수·환경 변수를 읽지 않는다. ADR-0026 의 `findClockReads` 검사가 그대로 적용된다.
- 두 프로세스 결정성은 덤프 CLI `apps/web/scripts/dump-readings.ts` 를 자식 프로세스 둘로 돌려 확인한다.

### 2.10 기준값 시험(REQ-reading-accuracy-fix-007)

- 기준값 묶음은 셋이다. `test/acceptance/reading-accuracy-fix/fixtures/` 아래 JSON 으로 두고 묶음마다 `source`(출처 이름)와 `extractedAt`(YYYY-MM-DD)을 적는다. 지지 십신 120칸(공개 만세력), 태국 경계 표(태국 출처), 달 황경(Swiss Ephemeris 나 다른 공개 천체력, 1920~2030 시각 200개 이상, 30도 배수에서 0.5도 안쪽 시각 몇 개 포함).
- 기준값을 뽑는 도구는 Source 저장소 밖에 둔다. Source 의 `package.json`·`pnpm-lock.yaml`·소스에 `swisseph`·`sweph`·`libswe`·`swe_` 를 이름에 담은 의존성이나 파일을 두지 않는다. 시험 `findEphemerisArtifacts` 가 이것을 훑어 0개를 본다.
- 이 에픽의 인수 시험 파일은 `blockNetwork()` 를 먼저 부른다. 이 함수는 `fetch`·`net.connect`·`tls.connect`·`dns.lookup` 을 던지는 함수로 바꾼다.

### 2.11 지표 이벤트와 배포(요지)

- 새 이벤트는 없다. `trait_feedback`·`result_view`·`result_section_open` 은 앞 에픽 코드 그대로다. 동의 배너와 `trackEvent`(ADR-0024)를 그대로 쓴다.
- 배포 대상은 Cloudflare Workers + OpenNext 그대로다. 빌드 명령 `corepack pnpm --filter @crossfate/web release:build`, 출력 `apps/web/.open-next`. 검색 노출(메타·OG·JSON-LD·sitemap·robots·llms.txt)과 주소 목록은 그대로다.

### 6절 공개 API 시그니처

```text
packages/axes/src/timing/sign.ts   // 새 파일. 순수 함수
  export type TimingDirection = 'late' | 'early'
  export type TimingSubAxisId = 'E1' | 'E2' | 'E3'
  export const TIMING_SIGN_TABLE: Readonly<Record<TimingSubAxisId, 1 | -1>>   // { E1: 1, E2: -1, E3: 1 }
  export const TIMING_SIGN_MEANING: Readonly<Record<TimingSubAxisId, { positive: TimingDirection | 'widening'; source: string }>>
  export const TIMING_DOMAIN_SUB_AXES: readonly TimingSubAxisId[]   // ['E1','E2','E3']
  export function alignedSubAxis(id: TimingSubAxisId, value: number): number
  export function alignedTimingValue(subAxes: Readonly<Record<SubAxisId, number>>): number
  export function timingDirectionOf(aligned: number): TimingDirection   // aligned >= 0 이면 'late'

packages/axes/src/keys.ts   // 유형 키 시기 글자를 timingDirectionOf(alignedTimingValue(subAxes)) 로. 시그니처 그대로
packages/axes/src/index.ts  // export * from './timing/sign'. computeAxes 그대로
packages/axes/src/timing/calibration.generated.ts   // 재생성 스크립트만 쓴다
  export const TIMING_BAND_CUTS: Readonly<{ withGender: readonly [number, number] }>
  export const E2_E3_SCALE: number
packages/axes/src/timing/spec.ts   // 위 두 상수를 다시 내보낸다. TIMING_AXIS_SPEC 꼴 그대로

packages/narrate/src/timing-reconcile.ts   // 새 파일
  export type TimingSentenceDirection = TimingDirection | 'neutral'
  export const TIMING_SENTENCE_DIRECTION: Readonly<Record<string, TimingSentenceDirection>>
  export const TIMING_NEUTRAL_SENTENCES: Readonly<Record<NarrateLocale, Readonly<Record<TimingSubAxisId, { code: string; text: string }>>>>
  export function reconcileTimingBand(band: TimingBand, title: TimingDirection): TimingBand   // early↔late 반대면 'mid'
  export function reconcileTimingSentence(code: string, axis: TimingSubAxisId, title: TimingDirection, locale: NarrateLocale): { code: string; text: string }
  export function timingTitleDirection(axes: AxesResult): TimingDirection
packages/narrate/src/profile.ts   // buildProfile 시그니처 그대로. 시기 제목과 문장이 timing-reconcile 를 거친다

packages/engines/src/saju/ganzhi.ts
  export const BRANCH_MAIN_STEM: Readonly<Record<Branch, Stem>>
  export function branchPolarity(branch: Branch): Polarity   // 시그니처 그대로. 정기의 천간 음양
  export function branchTenGod(dayMaster: Stem, branch: Branch): TenGod
packages/engines/src/thai/index.ts
  export const THAI_DAY_START_HOUR = 6
  export function thaiDayKeyOf(date: string, time?: string): ThaiDayKey   // 'YYYY-MM-DD', 'HH:MM'
  export function computeThai(...)   // 시그니처 그대로. raw.day.key 가 thaiDayKeyOf 값
packages/engines/src/western/astro.ts
  moonLongitude(jd)  // 이각 인수 고침. sunLongitude·ascendant 그대로
packages/engines/src/index.ts   // computeBirthReadings 시그니처 그대로

apps/web/scripts/regenerate-reading-data.ts
  CLI: node apps/web/scripts/regenerate-reading-data.ts [--check] [--report <json 경로>] [--out-dir <디렉토리>]
    // 종료 코드 0 성공, 1 --check 불일치, 2 시기 보정 32 조건 실패
    // 표준 출력: 'READING_REGEN_IMPACT sample=<n> typeKeyChanged=<r> axisFlipped=<id>:<r>,…'
  export const READING_REGEN_OUTPUTS: readonly string[]
  export const READING_REGEN_GOLDEN_BASE: string
  export interface ReadingRegenImpact { sampleSize: number; typeKeyChangedRatio: number; axisFlippedRatio: Readonly<Record<SubAxisId | 'E', number>>; typePagePathsUnchanged: boolean }
  export function regenerateReadingData(options: { outDir?: string; baseDump: ReadingBaseDump }): Promise<{ files: readonly { path: string; bytes: Uint8Array }[]; impact: ReadingRegenImpact }>
  export function formatImpactLine(impact: ReadingRegenImpact): string

apps/web/scripts/dump-reading-base.ts
  CLI: node apps/web/scripts/dump-reading-base.ts --out test/acceptance/reading-accuracy-fix/fixtures/base-dump.json --base-commit <sha>
apps/web/scripts/dump-readings.ts
  CLI: node apps/web/scripts/dump-readings.ts --sample audit --out <json 경로>   // auditSample() 마다 readingFingerprint 를 정렬 JSON 으로

apps/web/test-support/reading-accuracy.ts
  export const AUDIT_SAMPLE_SIZE = 1200
  export function auditSample(): readonly { id: string; input: BirthInput }[]
  export interface ReadingBaseDump {
    baseCommit: string
    samples: readonly { id: string; typeKey: TypeKey; subAxes: Readonly<Record<SubAxisId, number>>; e2: number; thaiDayKey: ThaiDayKey; timingTitle: TimingDirection; sentenceCodes: readonly string[] }[]
    branchTenGods: readonly { dayMaster: Stem; branch: Branch; tenGod: TenGod }[]   // 120
    moonTimes: readonly { utc: string; sun: number; moon: number; asc: number; lat: number; lon: number }[]
    typePagePaths: readonly string[]
    legacyShares: readonly { kind: 'personal' | 'group' | 'compat'; id: string; rows: Readonly<Record<string, unknown>>[] }[]
  }
  export function loadBaseDump(): Promise<ReadingBaseDump>
  export interface ResultSentences { timingTitle: TimingDirection; codes: readonly string[] }
  export function resultSentences(input: BirthInput, locale: AppLocale): Promise<ResultSentences>   // 운영 결과 읽기 경로를 그대로 돈다
  export function readingFingerprint(input: BirthInput): Promise<string>
  export function moonLongitudeAt(utc: Date): number
  export function sunLongitudeAt(utc: Date): number
  export function ascendantAt(utc: Date, lat: number, lon: number): number
  export function zodiacIndexOf(longitude: number): number   // floor(longitude / 30)
  export interface ReferenceSet<T> { source: string; extractedAt: string; values: readonly T[] }
  export function loadReferenceSet<T>(name: 'saju-branch-ten-gods' | 'thai-day-boundaries' | 'moon-longitudes'): Promise<ReferenceSet<T>>
  export function blockNetwork(): () => void
  export function findEphemerisArtifacts(rootDir: string): Promise<readonly { file: string; match: string }[]>
  export function seedLegacyShares(shares: ReadingBaseDump['legacyShares']): Promise<void>
  export function openSharedResult(kind: 'personal' | 'group' | 'compat', id: string, locale: AppLocale): Promise<{ typeKeys: readonly TypeKey[]; sentenceCodes: readonly string[] }>
  export function regenerateTwice(outDirA: string, outDirB: string): Promise<{ identical: boolean; diff: readonly string[] }>

test/acceptance/reading-accuracy-fix/fixtures/
  base-dump.json, saju-branch-ten-gods.json, thai-day-boundaries.json, moon-longitudes.json
```

### 7절 CI 체크

- CIC-0001 로컬 게이트(job `.github/workflows/ci.yml#cic-0001-local-gates`), 필수. 명령(로컬 게이트 `gates` 와 같은 순서·문자열):
  1. `corepack pnpm install --frozen-lockfile --prefer-offline`
  2. `corepack pnpm test --exclude '**/acceptance/**'`
  3. `corepack pnpm typecheck`
  4. `corepack pnpm --filter @crossfate/web lint`
  5. `corepack pnpm build`
- CIC-0002 인수 테스트(job `.github/workflows/ci.yml#cic-0002-acceptance`), 비필수. 명령: `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`. artifact `ultra-acceptance-report`. ADR 은 같은 job 이 `apps/web/test-results/reading-regen-impact.json` 도 artifact `reading-regen-impact` 로 올린다고 적었다. 지금 workflow 에는 그 단계가 없다(INDEX N절).
- 이 에픽은 새 CI 체크를 만들지 않고 workflow 도 바꾸지 않는다.

## 3. TASK-0a 가 지금 동작 그대로 두는 까닭

TASK-0a 는 새 심볼을 만들되 결과 값을 바꾸지 않는다. 그래야 TASK-0d 가 같은 트리에서 바꾸기 전 덤프를 뽑을 수 있고(ADR 2.7 의 epic root 값과 같다는 증거는 골든 두 파일 diff 0), `baseline: green` TC 가 처음부터 통과한다. 동작을 바꾸는 일은 모두 TASK-1 이다.
