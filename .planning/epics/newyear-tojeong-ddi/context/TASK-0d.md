# TASK-0d 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-0d 가 옮겨 쓸 테스트 계획 원문의 사본이다. 공개 API 시그니처는 `context/TASK-0a.md` 2절(ADR-0072 6절 사본)을 함께 읽는다.

원본: product/epics/newyear-tojeong-ddi/test-plan.md (git_blob 7359b36357d1044f3952ffe0093cc1d27171fd05)

## 1. 테스트 계획 1절 범위와 전략 원문

이번 증분은 packages 의 순수 함수(`computeTojeongGua`·`computeDdi`·`samjaeStage`)와 글 상수(`TOJEONG_READINGS` 등)만 만든다. 그래서 자동 TC 는 모두 oracle widget 이다. 웹 칸의 도구 가운데 Vitest 만 쓰고 화면이 없어 Testing Library 와 jsdom 은 쓰지 않는다(파일 머리 `// @vitest-environment node`). 함수에 입력을 넣고 반환 값을 단언한다. integration(실제 빌드 위 Playwright)과 golden 은 볼 화면이 없어 두지 않는다.

지표 이벤트 여덟(EVT-newyear-tojeong-ddi-01~08)은 이번 증분이 보내지 않는다(PRD 4절, analytics-spec 머리말). 보내는 배선은 취합 디자인 에픽이 화면과 함께 단다. 이 에픽 안에서는 이벤트가 나는지 자동으로 볼 대상이 없어, 화면이 운영에 나간 뒤 운영 GA4 에서 사람이 보는 TC 하나(TC-newyear-tojeong-ddi-017, `phase: post_deploy`)로 `observes` 를 잇는다.

공통 규칙:

- 시험은 네트워크·KASI·GA4·D1 을 부르지 않고 시계를 읽지 않는다. 보려는 해는 늘 인자로 준다(ADR-0072 7절 전제).
- 「던지지 않는다」 는 함수 호출을 `expect(() => f(x)).not.toThrow()` 로 감싸 보고, 같은 호출의 반환 값을 따로 단언한다.
- 글자 수는 공백(공백·줄바꿈·탭)을 뺀 유니코드 코드 포인트 수(`[...s.replace(/\s/g, '')].length`)다. 하한 판정에서 더 엄격한 쪽으로 읽었다.
- 「달 이름 N월이 든다」 는 앞에 숫자가 붙지 않은 `N월`(정규식 `(?<![0-9])N월`)이 있다는 뜻이다. 「11월」 안의 「1월」 은 1월로 세지 않는다.
- 「설」 이 든다는 것은 「설명·설정·설계·설득·설치·설문·설립」 의 일부가 아닌 「설」(정규식 `설(?![명정계득치문립])`)이 한 번 이상 있다는 뜻이다.
- 기준 표본 고정값은 `test/acceptance/newyear-tojeong-ddi/fixtures/newyear-reference.ts` 한 파일에 상수로 커밋한다. 공개 기준값(한국천문연구원 음양력의 간지·음력 날짜·달 크기, 국립천문대 입춘 시각, 설 날짜)과 손으로 셈한 기대값을 함께 담고, 파일 머리에 옮긴 날짜와 출처 URL 을 적는다. 기대값을 시험 대상 함수로 만들지 않는다.

세 수 표(태세수·월건수·일진수)의 기준 자료와 출처가 어긋날 때 고르는 쪽(PRD N절, ADR-0072 2절 3):

1. 고정값 파일의 세 수는 출처 둘 이상에서 옮기고 출처 이름을 파일 머리에 적는다. 엔진 표(`TAESE_NUMBER` 등)를 만드는 구현 task 도 같은 규칙으로 고른다. 두 쪽이 같은 규칙을 따라 같은 값에 닿게 하려는 것이다.
2. 출처가 어긋나는 간지는 세계일보 공개 예시(https://www.segye.com/newsView/20060927000592)의 셈과 맞는 쪽을 고른다.
3. 공개 예시가 그 간지를 쓰지 않아 가를 수 없으면 출처 가운데 많은 쪽을 고른다.
4. 같은 수로 갈려 고를 수 없는 간지가 셋 이상이면 ADR-0072 N절 「상류 확인 요청」 1 로 멈춘다. 둘 이하면 고른 쪽과 그 까닭을 고정값 파일 머리 주석에 적는다.

TC 와 구현 task 의 짝(S4a 가 나눌 때 참고): 계산 TC(001·002·003)는 음력 표·간지·괘 셈 task, 띠 TC(005·006)는 띠·삼재 task, 글 TC 는 상괘 파일마다 하나(009~016)와 모두 모인 뒤 보는 전역 TC(004·007·008)다. 004·008 은 144괘 글이 모두 있어야 green 이라 마지막 글 task 가 소유한다.

계획 메모: 세 수 표는 TASK-0a 가 이미 정해 `packages/engines/src/newyear/tojeong.ts` 머리 주석과 `impl/TASK-0a.md` 에 출처·고른 쪽을 남겼다. 고정값의 세 수는 그 기록과 같은 출처·같은 고른 쪽을 쓰되 값은 엔진 모듈에서 import 하지 않고 고정값 파일에 따로 적는다(TASK-0d V4).

## 2. 테스트 계획 2절 TC 원문

### TC-newyear-tojeong-ddi-001 기준 표본 30개 이상의 괘 번호와 셈 근거가 손으로 셈한 고정값과 표본마다 모두 같다
verifies: AC-newyear-tojeong-ddi-001; oracle: widget

- 전제: 고정값 파일의 `TOJEONG_REFERENCE_SAMPLES` 가 30개 이상이다. 표본은 아래를 모두 담는다. 세계일보 공개 예시 하나(그 기사의 보려는 해로, 지원하는 해 1940~2030 안), 양력 입력 10개 이상, 음력 입력 10개 이상, 보려는 해 달력에서 생월이 큰달(30일)인 표본 5개 이상과 작은달(29일)인 표본 5개 이상, 상괘 나머지가 0 인 표본·중괘 나머지가 0 인 표본·하괘 나머지가 0 인 표본 하나 이상씩. 표본 대부분은 보려는 해 2027 이고 2027 밖의 해를 둘 이상 담는다. 표본마다 입력과, 손으로 셈한 기대값(괘 상·중·하와 `key`, 세는 나이, 음력 출생 날짜, 양력에서 바꿨는지, 태세·월건·일진 간지 이름과 수, 일진의 양력 날짜, 생월 날수, 생일)을 담는다.
- 동작: 표본마다 `computeTojeongGua(input)` 을 부른다. 따로, 표본마다 기대값의 셈 근거 수로 PRD 2절 식(상 (나이+태세수) mod 8, 중 (생월 날수+월건수) mod 6, 하 (생일+일진수) mod 3, 0 은 8·6·3)을 시험 안에서 다시 셈한다.
- 관측 결과: 모든 표본이 `ok: true` 이고 `gua.upper`·`gua.middle`·`gua.lower`·`gua.key` 가 기대값과 같다. `basis.koreanAge`, `basis.lunarBirth`(year·month·day·leap), `basis.convertedFromSolar`, `basis.taese.ganji.label`·`basis.taese.number`, `basis.wolgeon.ganji.label`·`basis.wolgeon.number`, `basis.iljin.ganji.label`·`basis.iljin.number`·`basis.iljin.solarDate`, `basis.birthMonthDays`, `basis.birthDay` 가 표본마다 기대값과 같다. 다시 셈한 괘가 기대값의 괘와 같다(고정값 자체의 손셈 오류를 잡는다). 어긋난 표본은 표본 이름과 칸 이름을 실패 메시지에 낸다.

### TC-newyear-tojeong-ddi-002 출생일 2,000개 이상을 2027 로 두 번씩 셈하면 결과가 글자까지 같고 괘가 늘 144괘 안이며 셈 근거 칸이 비지 않는다
verifies: AC-newyear-tojeong-ddi-002; oracle: widget

- 전제: 출생일 두 묶음을 시험 안에서 정해진 규칙으로 만든다. 양력 묶음은 1941-01-01 부터 27일 간격으로 2026-12-31 이하인 날 전부(1,100개 남짓)다. 음력 묶음은 음력 해 1941~2026, 평달 1~12, 날 1~29 의 조합(29,928개)을 해·달·날 순으로 늘어놓고 첫 조합부터 29개마다 하나씩 고른 1,032개다. 날을 29 이하로 두어 모든 음력 달에 있는 날만 고른다. 난수를 쓰지 않는다.
- 동작: 출생일마다 `computeTojeongGua({ calendar, birth, targetYear: 2027 })` 을 두 번 부른다.
- 관측 결과: 두 결과의 `JSON.stringify` 가 출생일마다 같다. 모든 결과가 `ok: true` 다. `gua.upper` 는 1~8, `gua.middle` 은 1~6, `gua.lower` 는 1~3 의 정수이고 `gua.key` 는 `${upper}${middle}${lower}` 와 같으며 `ALL_GUA_KEYS` 에 든다. `ALL_GUA_KEYS` 는 겹치지 않는 144개이고 상 1~8·중 1~6·하 1~3 조합 전부와 같다. 결과마다 `basis` 의 모든 칸이 `null`·`undefined` 가 아니고, 수 칸은 유한한 정수이며, 간지 `label` 은 빈 문자열이 아니다.

### TC-newyear-tojeong-ddi-003 윤달 출생·없는 30일·없는 날짜·늦은 출생·범위 밖 해에 예외 없이 대신 쓴 값 표지나 입력 오류 표지가 나온다
verifies: AC-newyear-tojeong-ddi-003; oracle: widget

- 전제: 고정값 파일에 공개 기준값으로 고른 두 표본이 있다(AC-newyear-tojeong-ddi-003, ADR-0072 2절 4). 윤달 표본은 실제로 윤달이 있던 해(예: 2020 윤4월, 2023 윤2월)의 윤달 날 출생이다. 없는 30일 표본은 출생 해에는 큰달이고 2027 에는 작은달인 음력 달의 30일 출생이다. 두 표본 모두 음력 입력 하나와, 같은 날을 양력으로 넣은 입력 하나를 둔다.
- 동작: 아래 다섯 묶음의 입력마다 `computeTojeongGua` 를 부른다(보려는 해는 따로 적지 않으면 2027, AC-newyear-tojeong-ddi-003, ADR-0072 2절 5). (가) 윤달 표본의 음력·양력 입력. (나) 없는 30일 표본의 음력·양력 입력. (다) 양력 2월 30일, 음력 13월 1일, 출생 해의 그 달이 작은달인데 30일로 넣은 음력 출생, 그해에 없는 윤달 번호로 넣은 음력 출생, 달 0·날 0. (라) 보려는 해보다 늦은 출생인 양력 2028-03-01 과 음력 2028-01-01. (마) 지원하는 해 밖인 보려는 해 2031 과 1939(출생은 1990-05-05), 출생 해 1930(양력 1930-05-05).
- 관측 결과(AC-newyear-tojeong-ddi-003, ADR-0072 6절 `TojeongResult`): 어느 호출도 던지지 않는다. (가)는 `ok: true` 이고 `substitutions` 에 `{ kind: 'leap_month_as_regular', month: <그 달 번호> }` 가 있으며 `basis.birthMonthDays` 가 2027 의 같은 번호 평달 날수다. (나)는 `ok: true` 이고 `substitutions` 에 `{ kind: 'missing_day_as_last_day', month: <그 달>, from: 30, to: 29 }` 가 있으며 하괘가 29일과 그 날의 일진수로 셈한 값이다. (다)는 `{ ok: false, error: 'invalid_date' }`, (라)는 `{ ok: false, error: 'birth_after_target' }`, (마)는 `{ ok: false, error: 'year_out_of_range' }` 이고 (다)~(마)의 결과에는 `gua` 칸이 없다. 오류가 없는 표본(TC-001 의 표본 하나)은 `substitutions` 가 빈 배열이다.

### TC-newyear-tojeong-ddi-004 144괘 모두에 총평과 열두 달 글이 있고 1,872 조각 가운데 글자까지 같은 조각이 없다
verifies: AC-newyear-tojeong-ddi-004; oracle: widget

- 전제: 144괘의 글이 모두 들어간 판이다(상괘 파일 여덟이 다 있다).
- 동작: `ALL_GUA_KEYS` 의 키마다 `tojeongReading(key)` 을 부르고 총평 하나와 달 글 열둘을 모은다. 없는 키 `'999'`·`'000'`·`''` 로도 부른다.
- 관측 결과: 144개 모두 `ok: true` 이고 `TOJEONG_READINGS` 의 키 집합이 `ALL_GUA_KEYS` 와 같다. 괘마다 총평은 150자 이상, `months` 는 길이 12 이고 i 번째(0 부터) 글은 80자 이상이며 `(i+1)월` 이 든다. 모은 1,872 조각을 `Set` 에 넣으면 크기가 1,872 다. 겹치면 겹친 두 조각의 괘 키와 자리를 실패 메시지에 낸다. 없는 키는 `{ ok: false, error: 'unknown_gua' }` 이고 던지지 않는다.

### TC-newyear-tojeong-ddi-005 1950~2027 해마다 입춘·설 앞뒤 출생의 두 기준 띠가 공개 기준값으로 정한 띠와 같고 갈림·시각 확인 표지가 맞는 표본에만 붙는다
verifies: AC-newyear-tojeong-ddi-005; oracle: widget

- 전제: 고정값 파일의 `IPCHUN_SEOL_REFERENCE` 가 1950~2027 해마다 입춘 날짜와 절입 시각(한국 시각, 분 단위)과 설의 양력 날짜를 담는다. 입춘 시각의 시간대 규칙은 ADR-0033 `SOLAR_TERM_TABLE` 과 같게 옮기고 그 규칙을 파일 머리에 적는다.
- 동작: 해마다 아래 표본을 만들어 `computeDdi({ birth, birthTime?, targetYear: 2027 })` 을 부른다. 입춘 전날·입춘 다음 날(시각 없음), 입춘 당일 시각 없음, 입춘 당일 절입 시각 1분 전, 입춘 당일 절입 시각 그대로, 설 전날, 설 당일(양력 입력). 설 전날과 설 당일은 음력 입력(전해 12월 마지막 날, 1월 1일)으로도 한 번씩 넣는다. 2027 은 위 표본에 더해 2027-02-04·2027-02-05·2027-02-06 출생을 시각 없음으로 넣는다. 기대 띠는 시험 안에서 고정값으로만 정한다. 입춘 기준은 출생 시각(시각이 없고 입춘 당일이면 입춘 날짜)이 절입 시각 이상이면 그 해, 아니면 전해의 지지다. 설 기준은 출생 양력 날짜가 설 이상이면 그 해, 아니면 전해의 지지다. 지지는 `(해 − 4) mod 12` 다.
- 관측 결과: 모든 표본이 `ok: true` 이고 `ipchun.ddi.branch`·`seol.ddi.branch` 가 기대 띠와 같으며 `ddi.name` 이 `DDI_NAMES[branch]` 와 같다. `split` 은 두 기대 띠가 다른 표본에서만 `true` 다. `timeCheckNeeded` 는 입춘 당일이고 시각이 없는 표본에서만 `true` 다. 2027-02-04~2027-02-06 출생은 입춘 기준 양띠(지지 7), 설 기준 말띠(지지 6), `split: true` 다(입춘 2027-02-04, 설 2027-02-07, A-newyear-tojeong-ddi-04). 입춘 당일 1분 전 표본은 전해 띠, 절입 시각 그대로인 표본은 그 해 띠다.

### TC-newyear-tojeong-ddi-006 띠 12개와 해 지지 12개 조합 144개의 삼재 단계가 삼합 규칙 표와 같고 2027 에는 토끼·양·돼지띠만 날삼재다
verifies: AC-newyear-tojeong-ddi-006; oracle: widget

- 전제: 시험 안에 삼합 규칙 표를 따로 적는다(지지 번호 자 0 ~ 해 11). 신자진(8·0·4) 띠는 인(2) 들·묘(3) 눌·진(4) 날, 사유축(5·9·1) 띠는 해(11) 들·자(0) 눌·축(1) 날, 인오술(2·6·10) 띠는 신(8) 들·유(9) 눌·술(10) 날, 해묘미(11·3·7) 띠는 사(5) 들·오(6) 눌·미(7) 날이고 나머지는 `none` 이다.
- 동작: 띠 지지 0~11 과 해 지지 0~11 의 144 조합마다 `samjaeStage(d, y)` 와 `SAMJAE_TABLE[d][y]` 를 읽는다. 따로, 양력 2015-07-01 ~ 2026-07-01 해마다 7월 1일 출생(띠 열둘이 한 번씩, 입춘·설 기준 띠가 같다)을 `computeDdi({ birth, targetYear: 2027 })` 에 넣는다.
- 관측 결과: 144 조합 모두 두 값이 시험 안 표와 같다. 2027 계산에서는 띠 지지 3(토끼)·7(양)·11(돼지)만 `ipchun.samjae`·`seol.samjae` 가 `nal` 이고 나머지 아홉 띠는 `none` 이다. `DDI_NAMES[3]`·`DDI_NAMES[7]`·`DDI_NAMES[11]` 에 각각 「토끼」·「양」·「돼지」 가 든다.

### TC-newyear-tojeong-ddi-007 2027 띠 글 열둘이 서로 다르고 띠 이름과 「2027」 을 담으며 삼재 단계 글 넷과 갈림 설명 글이 정해진 낱말을 담는다
verifies: AC-newyear-tojeong-ddi-007; oracle: widget

- 동작: 띠 지지 0~11 마다 `ddiYearReading(b, 2027, stage, split)` 을 stage 넷 × split 둘로 부른다. `SAMJAE_STAGE_TEXTS` 와 `BASIS_SPLIT_TEXT` 를 읽는다. `ddiYearReading(0, 2028, 'none', false)` 와 `ddiYearReading(0, 2026, 'none', false)` 도 부른다.
- 관측 결과: 2027 호출은 모두 `ok: true` 다. 띠마다 `yearText` 는 stage·split 과 상관없이 같고 빈 문자열이 아니며 `DDI_NAMES[b]` 와 「2027」 이 들어 있다. 띠 열둘의 `yearText` 는 서로 다르다. `samjaeText` 는 `SAMJAE_STAGE_TEXTS[stage]` 와 같다. `SAMJAE_STAGE_TEXTS.deul` 에 「들삼재」, `.nul` 에 「눌삼재」, `.nal` 에 「날삼재」, `.none` 에 「삼재 아님」 이 든다(단계 이름은 REQ-newyear-tojeong-ddi-003). `split: true` 면 `splitText` 가 `BASIS_SPLIT_TEXT` 이고 `false` 면 `null` 이다. `BASIS_SPLIT_TEXT` 에 「입춘」 과 1절 규칙의 「설」 이 모두 든다. 2028·2026 호출은 `{ ok: false, error: 'no_text_for_year' }` 이고 던지지 않는다.

### TC-newyear-tojeong-ddi-008 모든 결과에 기준 설명 글과 오락·참고용 문장이 있고 금지 낱말과 fortune-calendar 올해 운세 글과의 겹침이 0건이다
verifies: AC-newyear-tojeong-ddi-008; oracle: widget

- 전제: 144괘 글과 2027 띠 글이 모두 들어간 판이다. 금지 낱말 목록은 이 TC 의 아래 목록이고 시험 파일에 같은 상수로 옮긴다. fortune-calendar 올해 운세 글은 ADR-0019 의 `listYearFortuneTexts('ko')` 로 꺼낸다(가져올 모듈 경로는 TASK-0a 가 확인한 Source 위치, ADR-0072 N절).
- 금지 낱말(부분 문자열로 찾는다): 죽음, 죽을, 죽는, 사망, 횡사, 객사, 사고, 질병, 병에 걸, 중병, 불치, 수술, 입원, 병원, 투자, 주식, 코인, 가상화폐, 부동산, 대출, 매수, 매도, 로또, 재앙, 저주, 파멸, 파산, 망한다, 큰일 난다, 피를 본, 흉사, 화를 당
- 동작: (1) `listNewyearTexts()` 를 부르고, 그 목록에 `TOJEONG_READINGS` 의 총평·달 글 1,872 조각, 2027 띠 글 열둘, `SAMJAE_STAGE_TEXTS` 넷, `BASIS_SPLIT_TEXT`, `TOJEONG_BASIS_TEXT`, `DDI_BASIS_TEXT`, `NEWYEAR_DISCLAIMER` 가 모두 드는지 본다. (2) `ALL_GUA_KEYS` 마다 `tojeongReading`, 띠 열둘 × stage 넷 × split 둘마다 `ddiYearReading(b, 2027, …)` 을 부른다. (3) `listNewyearTexts()` 의 글마다 금지 낱말을 찾는다. (4) 두 목록의 글에서 공백 덩어리를 공백 하나로 줄인 뒤, 문장(`.`·`!`·`?`·`。`·줄바꿈 뒤에서 자르고 앞뒤 공백을 뗀 빈 줄 아닌 조각)과 연속 20 코드 포인트 구간을 모두 만들어 견준다.
- 관측 결과: (1) 빠진 글이 없다. (2) 모든 토정비결 결과의 `basisText` 가 빈 문자열이 아니고 「상괘」·「중괘」·「하괘」·「태세」 가 들며, 모든 띠 결과의 `basisText` 가 빈 문자열이 아니고 「입춘」 과 1절 규칙의 「설」 이 든다. 두 결과 모두 `disclaimer` 에 「오락」 과 「참고」 가 든다. (3) 금지 낱말에 걸리는 곳이 0건이다. 걸리면 글의 자리와 낱말을 낸다. (4) 신년 글의 문장 가운데 올해 운세 글의 문장과 글자까지 같은 문장이 0건이고, 신년 글의 20 코드 포인트 구간 가운데 올해 운세 글에 나오는 구간이 0건이다. 걸리면 겹친 구간을 낸다. `listYearFortuneTexts('ko')` 가 빈 목록이면 겹침 검사가 빈 비교로 통과하지 않게 실패로 본다.

계획 메모: `listYearFortuneTexts` 는 `apps/web/server/results/korean-sentences.ts` 에 있고 `{ key, text }[]` 를 돌려준다(context/TASK-0a.md 5절). 시험은 `.text` 를 꺼내 견준다.

### TC-newyear-tojeong-ddi-009 상괘 1 의 18괘 글이 분량·달 이름 하한을 채우고 서로 겹치지 않는다
verifies: AC-newyear-tojeong-ddi-004; oracle: widget

- 동작: 상괘가 1 인 키 18개(중 1~6 × 하 1~3)마다 `tojeongReading(key)` 을 부른다.
- 관측 결과: 18개 모두 `ok: true` 이고 총평 150자 이상, 달 글 열둘이 저마다 80자 이상이며 i 번째 글에 `(i+1)월` 이 든다. 18괘의 234 조각 가운데 글자까지 같은 조각이 없다. 다른 상괘의 글은 보지 않는다(상괘 파일 `tojeong-1.ts` 를 쓰는 task 하나로 green 이 된다).

### TC-newyear-tojeong-ddi-010 ~ TC-newyear-tojeong-ddi-016 상괘 2~8 의 18괘 글이 분량·달 이름 하한을 채우고 서로 겹치지 않는다
verifies: AC-newyear-tojeong-ddi-004; oracle: widget

- 원문은 TC 마다 「동작과 관측 결과: TC-newyear-tojeong-ddi-009 와 같고 상괘 N(`tojeong-N.ts`)의 18괘를 본다.」 다. TC-010 은 상괘 2, 011 은 3, 012 는 4, 013 은 5, 014 는 6, 015 는 7, 016 은 8 이다. 시험 이름은 TC 마다 따로 둔다(`it('TC-newyear-tojeong-ddi-010 …')` 꼴).

### TC-newyear-tojeong-ddi-017 두 기능의 화면이 운영에 나간 뒤 동의하고 토정비결·띠 결과를 끝까지 보면 신년 이벤트 여덟이 운영 GA4 에 보이고 매개변수에 생년월일·괘·띠·글이 없다
oracle: device_manual; observes: EVT-newyear-tojeong-ddi-01 ~ 08; web-path: /ko; phase: post_deploy

- 사람이 운영 GA4 에서 보는 TC 다. 이 task 는 시험을 쓰지 않는다(authors 아님).

## 3. 테스트 계획 4절 실행 환경 원문

- 테스트 루트: 모든 자동 TC 는 `test/acceptance/newyear-tojeong-ddi/` 에 둔다. 파일은 `tojeong.test.ts`(TC-001~003), `ddi.test.ts`(TC-005·006), `readings.test.ts`(TC-004·007·008), `readings-upper.test.ts`(TC-009~016)이고 고정값은 `fixtures/newyear-reference.ts` 다. Product `pipeline.yaml` 의 `trace.test_roots`(`test/`, `integration_test/`)와 앞 에픽들(fortune-calendar 등)의 인수 루트 꼴에 맞췄다. ADR-0072 6절이 적은 `packages/engines/test/acceptance/`·`packages/narrate/test/acceptance/` 는 그 test_roots 밖이라 쓰지 않는다. 그 아래에 두면 앵커(anchored-by)를 못 찾을 수 있다.
- 인수 시험 가르기: 경로로 가른다. CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance …`)가 위 루트를 돌리고 CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다(ADR-0072 7절).
- 실행기: vitest. 파일 머리에 `// @vitest-environment node` 를 둔다. 시험 이름은 `it('TC-newyear-tojeong-ddi-NNN <시나리오>', …)` 꼴로 TC-ID 를 앞머리에 둔다.
- 시간대: 시험은 `TZ` 를 정하지 않는다. 날짜는 `SolarDate`·`LunarDate` 칸과 KST 시·분으로만 주고 `Date` 를 만들지 않는다. CI 실행기(UTC)와 로컬 게이트(KST)에서 결과가 같아야 한다.
- 도구 판: Node, vitest 판은 Source lockfile 의 기존 고정 판을 따른다. 새 의존성을 들이지 않는다.
- 외부 호출: 없다. 전역 `fetch` 를 부르지 않는다. 공개 기준값은 고정값 파일에만 있다.
- device_manual(TC-017): 데스크톱 Chrome 최신 안정판 한 대, 운영 GA4 속성의 DebugView. 서명은 화면 에픽 배포 뒤에 남긴다.

## 4. 테스트 계획 5절 회귀 보존 원문

- fortune-calendar 의 기존 시험(올해 운세 글과 `listYearFortuneTexts`)이 그대로 green 이어야 한다. TC-008 이 그 함수를 읽기만 하고 글을 바꾸지 않는다.
- ADR-0033 `SOLAR_TERM_TABLE` 을 쓰는 기존 시험이 그대로 green 이어야 한다. 입춘 범위를 1940~2030 으로 넓히면(ADR-0072 N절 (2)) 기존 칸의 값은 바꾸지 않는다.
- 기존 음력 변환이 Source 에 있어 `calendar/lunar.ts` 가 그것을 다시 내보내면(ADR-0072 2절 1), 그 함수의 기존 시험이 그대로 green 이어야 한다.
- 이번 증분은 화면을 바꾸지 않아 기존 화면 시험과 첫 화면 스모크(`/`)가 그대로다.

## 5. 인수 시험 작성 규칙(계획이 덧붙인 것)

- 공통 머리 단언(`beforeAll`·`afterEach`)에서 다른 task 몫 값을 견주지 않는다. TC 마다 자기 `it` 안에서만 단언해 TASK-1·2·3 이 저마다 자기 TC 만 green 으로 만들 수 있게 한다(plan-qa-07).
- `readings-upper.test.ts` 의 TC-009~016 은 상괘 하나의 키 18개만 본다. 다른 상괘 파일이 비어 있어도 그 TC 는 자기 상괘 글만으로 green 이 되어야 한다.
- 모든 자동 TC 는 작성 직후 스텁 대상으로 컴파일되고 assertion 으로 red 다. `baseline: green` 인 TC 는 없다.
