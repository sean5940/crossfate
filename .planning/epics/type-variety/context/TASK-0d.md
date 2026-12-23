# TASK-0d 문맥 사본

- 테스트 계획: `product/epics/type-variety/test-plan.md`, git_blob `8c0e7541f67edbc4f0f45d83df98a48730d3f64b`(1절·2절·2a절·4절·5절 원문)
- 함께 읽는 사본: `context/TASK-0a.md`(실제 이름 대응표, ADR-0079 2.1·2.2·2.7·2.8·6절). TC 017개의 원문은 이 파일에만 있다. TASK-1·TASK-2 도 여기서 읽는다.
- 원문의 `tsx <경로>` 는 저장소에서 `node <경로>` 로 부른다(`context/TASK-0a.md` 1절).

## 1. 범위와 전략 원문

- 대상은 PRD AC 일곱과 analytics-spec EVT 넷이다. 이 에픽에 NFR 은 없다.
- 모든 TC 는 자동이다. device_manual TC 와 `phase: post_deploy` TC 는 없다. 유형 분포, 칸 글, 재생성 바이트, 결과 페이지 HTML, 덤프 비교는 모두 명령으로 관측할 수 있다(design-engineer-14). 운영 배포 전 운영자 확인은 배포 절차라 TC 로 두지 않는다(PRD N절). 그 자료는 TC-type-variety-004 가 보는 영향 보고다.
- 모든 TC 는 `test/acceptance/type-variety/` 아래 Vitest `it()` 로 둔다. ADR-0079 7절 CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance ...`)이 이것을 돌린다.
- oracle 고르기:
  - `integration`: 계산 경로 전체를 실제 모듈로 태운다(엔진 → 축 → 유형 키 → 문장 → 결과 읽기, 자기 칸 계산과 글 엮기, 재생성 스크립트, 덤프 CLI, 결과 페이지 서버 렌더). 가짜로 바꾸는 것은 네트워크 차단(`blockNetwork()`)과 시험용 로컬 결과 저장소뿐이다.
  - `widget`: 앞 에픽이 이미 보내는 지표 이벤트 넷이 자기 칸 글이 든 결과 화면에서도 그대로 나는지 본다. Vitest + Testing Library(jsdom)로 결과 화면 컴포넌트를 그리고 `trackEvent`(ADR-0024)에 들어간 호출을 본다.
  - golden 은 쓰지 않는다. 다시 뽑는 한국어 결과 HTML 골든과 세부형 표 골든은 CIC-0001 의 기존 골든 시험이 맡는다(ADR-0079 2.5·2.6). 이 에픽 TC 는 재생성 결과의 바이트 동일성을 본다(TC-type-variety-003).
- 오라클은 코드의 상수를 그대로 믿지 않는다. 기준 문장 글자, 금지 낱말, 경계 표의 띠와 칸 번호, 닿지 않는 칸 번호, 가르는 값 규칙의 셈(1.4), 실효 유형 수 셈, 20자 겹침 셈은 이 계획의 값을 시험 파일에 글자·숫자로 적고 코드 쪽 값(`CELL_BASIS_TEXT`·`BIRTH_CELL_FORBIDDEN_WORDS`·`effectiveTypeCount`·`longestCommonRun` 등)과도 견준다.
- 글자 수는 `Array.from(text).length`(공백·문장부호 포함)로 센다(ADR-0079 2.4).
- 「바꾸기 전 빌드」 의 값은 ADR-0079 2.7 의 바꾸기 전 덤프 `test/acceptance/type-variety/fixtures/base-dump.json` 에서만 읽는다. 시험이 옛 코드를 따로 돌리지 않는다. 덤프와 견주는 값은 유형 키·주소·구획 이름·매개변수 이름 같은 글자 값이라 완전 일치로 견준다. 부동소수 값은 덤프와 견주지 않는다.
- 모든 TC 파일은 맨 앞에서 `blockNetwork()` 를 부르고 끝에서 되돌린다(ADR-0073 2.10).
- `baseline: green` 은 지금 동작이 그대로인지 보는 TC 에만 단다. 공개 주소 목록과 서비스·유형 이름(TC-type-variety-008), 앞 에픽 이벤트가 그대로인지 보는 TC(TC-type-variety-014~017)가 여기에 든다. 가르는 값·자기 칸·칸 글·영향 보고를 보는 TC 에는 달지 않는다.
- 합격선(AC-type-variety-001)을 시험이 못 넘으면 시험 기준을 낮추지 않는다. 작성 task 는 시험 출력의 수(실효 유형 수·가장 큰 유형 비율·영역별 작은 글자 비율)를 근거로 멈추고 ADR-0079 2.9 대로 CR 을 올린다.
- 이 합격선은 여유가 거의 없다. 미리 잰 가장 큰 유형은 점검 표본 B 에서 11.75%(12% 는 1,200건 중 144건)이고 1920~2029년을 고르게 뽑은 12,000건에서는 12.01% 다. 규칙을 고를 때 점검 표본 B 결과도 보았다. 그래서 TC-type-variety-001 의 통과는 점검 표본 B 에서 지켰다는 뜻일 뿐이고 새 표본에서도 지킨다는 증거로 읽지 않는다. 12,000건 표본은 PRD 의 판정 대상이 아니라 TC 로 두지 않는다.

### 1.1 점검 표본(PRD 용어집 audit_sample)

ADR-0079 2.8 규칙 그대로 둘이다. 두 표본은 저마다 1,200건이고 출생 시각을 아는 것 900건·모르는 것 300건을 담는다. 출생지는 모두 서울(위도 37.5665, 경도 126.978, `tzOffsetMinutes` 540)이다.

- 점검 표본 B(판정·영향 보고용): ADR-0073 2.8 의 `auditSample()` 그대로다.
  - 번호 i = 0…1199, 표본 id 는 `audit-<i 네 자리>`(예 `audit-0007`).
  - 날짜: `1920-01-01` 에 `floor(i × 40177 / 1200)` 일을 더한다.
  - 성별: i 짝수 `male`, 홀수 `female`.
  - 출생 시각: `i mod 4 = 3` 이면 없음. 아니면 `((i × 7) mod 24)` 시 `((i × 13) mod 60)` 분.
- 점검 표본 A(가르는 값을 정하는 데만 쓴다): 새 도움 `auditSampleA()`, `AUDIT_SAMPLE_A_SIZE = 1200`.
  - 번호 j = 0…1199, 표본 id 는 `audit-a-<j 네 자리>`.
  - 날짜: `1920-01-01` 에 `floor(j × 40177 / 1200) + 17` 일을 더한다.
  - 성별: j 짝수 `female`, 홀수 `male`.
  - 출생 시각: `j mod 4 = 1` 이면 없음. 아니면 `((j × 11 + 5) mod 24)` 시 `((j × 17 + 3) mod 60)` 분.
- A 와 B 는 날짜가 하나도 겹치지 않는다(TC-type-variety-002 가 본다).

### 1.2 기준 문장(AC-type-variety-005 의 오라클)

ADR-0079 2.4 의 글자 그대로다. 글을 고치면 ADR 과 이 표를 함께 고친다.

| 이름 | 글자 | 내는 때 |
|---|---|---|
| 기준 문장 | `이 유형은 태어난 날과 띠만으로 정한 것입니다.` | 모든 자기 칸 출력 |
| 입춘 문장 | `1월·2월에 태어난 분의 띠는 입춘을 기준으로 셈했습니다.` | 결과 생년월일의 달이 1·2 일 때만 |

- 금지 낱말(칸 이름·핵심 글): `사주`·`태국`·`별자리`·`수비학`·`네 체계`·`교차`. PRD AC 의 여섯이다. ADR-0079 2.4 가 칸 글에 더한 `입춘` 은 TC-type-variety-010 이 따로 본다.

### 1.3 띠 번호

자 0(쥐), 축 1(소), 인 2(호랑이), 묘 3(토끼), 진 4(용), 사 5(뱀), 오 6(말), 미 7(양), 신 8(원숭이), 유 9(닭), 술 10(개), 해 11(돼지). 칸 번호는 `dateIndex × 12 + ddiBranch` 이고 `dateIndex` 는 윤년 달력의 1월 1일 0 부터 12월 31일 365 까지다(2월 28일 58, 2월 29일 59, 3월 1일 60)(ADR-0079 2.3).

### 1.4 가르는 값 규칙의 셈(TC-type-variety-002 의 오라클)

PRD 2절 「가르는 값 규칙」 과 ADR-0079 2.1·2.2 그대로다. 점검 표본 A 1,200건만 읽는다. 점검 표본 B 는 이 셈에 넣지 않는다.

1. 출발: 영역마다 값을 정렬해 가운데 둘의 산술 평균을 소수 열째 자리에서 반올림한 값이 `cut` 이다. `tieTo` 는 두 쪽으로 저마다 글자를 세어 작은 글자 비율이 0.5 에 더 가까운 쪽이고 같으면 `positive` 다. 다섯 영역의 출발값을 모두 정한 뒤 2 로 간다.
2. 차례: A→B→C→D→E 로 한 영역씩 본다. 다른 네 영역은 그 시점의 값이다(같은 바퀴에서 이미 옮긴 영역은 옮긴 값).
3. 후보: 그 영역에서 이웃한 두 값의 차이가 `1e-9` 보다 클 때마다 두 값의 가운데를 소수 열째 자리에서 반올림한 값이다. 후보의 `tieTo` 는 1 과 같은 방법으로 정한다.
4. 거르기: 후보를 넣었을 때 다섯 영역 모두 작은 쪽 글자가 540건(1,200 의 45%) 이상인 것만 남긴다.
5. 고르기: 지금 실효 유형 수를 `best` 로 두고 후보를 작은 값부터 본다. 후보의 실효 유형 수가 `best + 1e-9` 보다 크면 그 후보로 바꾸고 `best` 를 올린다. 고른 후보가 없으면 옮기지 않는다.
6. 끝: 한 바퀴 동안 옮긴 영역이 없으면 끝낸다.

- E 글자는 늘 ADR-0079 2.2 순서 전체로 센다(맞춘 소축이 모두 0 이상이면 만기형, 모두 0 미만이면 일찍 핌, 섞이면 `cut`·`tieTo`).
- 실효 유형 수는 다섯 글자의 짝마다 센 비율 p 로 `2^(−Σ p log2 p)` 이고 유형 키를 정렬한 차례로 더한다.
- 미리 잰 값(Q-type-variety-01 에 적힌 값, 이 세션이 다시 재지 않았다): A 0.34375, B 0.1666666667, C 0.1770833333, D 0.28125, E -0.1232638889. 점검 표본 B 에서 가장 큰 유형 11.75%, 실효 유형 수 23.10, 작은 글자 비율 최저 42.7%. 시험의 기대값으로 박지 않고 출력에서 견주기만 한다.

## 2. 테스트 케이스 원문

### TC-type-variety-001 판정 표본에서 32유형이 모두 나오고 실효 유형 수 20 이상, 가장 큰 유형 12% 이하, 영역마다 작은 글자 40% 이상이며 바꾸기 전은 20 미만이다
verifies: AC-type-variety-001; oracle: integration

- 전제: 점검 표본 B 1,200건. 바꾸기 전 덤프의 `sampleB[].typeKey`.
- 동작:
  - 표본마다 새 빌드 `computeAxes(input).typeKey` 를 얻어 유형 키별 수를 센다.
  - 시험 안에서 실효 유형 수를 따로 셈한다. 비율 p 마다 `H = −Σ p log2 p`, 값은 `2^H` 다.
  - 유형 키의 다섯 영역 글자 자리(ADR-0026 유형 키 꼴, 영역 순서 A·B·C·D·E)마다 두 글자의 수를 센다.
  - 바꾸기 전 덤프 `sampleB` 의 유형 키로 같은 셈을 한다.
- 관측 결과:
  - 새 빌드에서 서로 다른 유형 키가 32 개다.
  - 새 빌드 실효 유형 수가 20 이상이다.
  - 가장 많은 유형의 비율이 0.12 이하다.
  - 다섯 영역마다 작은 쪽 글자의 비율이 0.40 이상이다.
  - 바꾸기 전 덤프의 실효 유형 수가 20 미만이다. 덤프의 표본 수는 1,200 이고 id 가 표본 B 와 같다.
  - 시험이 셈한 실효 유형 수와 `effectiveTypeCount(keys)` 의 차이가 `1e-9` 이하다.
  - 시험은 다섯 수(실효 유형 수 전후, 가장 큰 유형 비율, 영역별 작은 글자 비율)를 출력에 적는다. 1절대로 못 넘으면 CR 근거로 쓴다.

### TC-type-variety-002 가르는 값이 점검 표본 A 에 가르는 값 규칙을 돌린 값으로 고정돼 있고 A·B 가 겹치지 않는다
verifies: AC-type-variety-001; oracle: integration

- 전제: 점검 표본 A 1,200건. 새 빌드의 `TYPE_DOMAIN_CUTS`·`domainValuesOf`·`deriveDomainCuts`·`domainSideOf`·`timingLetterDirection`·`auditSamplesDisjoint`.
- 동작:
  - 표본 A 마다 `computeAxes(input).subAxes` 를 얻고 `domainValuesOf` 로 다섯 영역 값을 낸다.
  - 시험 안에서 1.4 의 셈을 따로 짜서 돌려 영역마다 기대 `cut`·`tieTo` 를 얻는다. 이 셈은 `deriveDomainCuts`·`medianOf`·`roundCut`·`effectiveTypeCount`·`domainLetterShares` 와 `CUT_*` 상수를 부르지 않는다. 한 사람의 글자를 정할 때만 `domainSideOf`(A~D)와 `timingLetterDirection`(E)을 쓴다.
  - `TYPE_DOMAIN_CUTS` 상태에서 영역마다 1.4 의 후보를 모두 다시 넣어 본다.
  - A·B 두 표본의 (날짜, 시각) 쌍을 시험 안에서 따로 견준다.
- 관측 결과:
  - 영역마다 `TYPE_DOMAIN_CUTS[d].cut` 과 기대 `cut` 의 차이가 `1e-9` 이하이고 `tieTo` 가 기대값과 같다.
  - `deriveDomainCuts(표본 A 의 subAxes)` 가 `TYPE_DOMAIN_CUTS` 와 같다.
  - 한 영역 이상에서 `cut` 이 1.4 의 출발 중앙값과 `1e-9` 넘게 다르다(중앙값에 머문 구현을 잡는다). 출발값에서 옮긴 영역의 `tieTo` 는 `positive` 다.
  - `TYPE_DOMAIN_CUTS` 로 센 표본 A 의 작은 쪽 글자가 다섯 영역 모두 540건(45%) 이상이다.
  - `TYPE_DOMAIN_CUTS` 에서 한 영역만 바꾸는 후보 가운데, 다섯 영역 모두 540건 이상을 지키면서 표본 A 의 실효 유형 수를 `1e-9` 넘게 늘리는 것이 0 개다(규칙이 끝까지 돌았다).
  - `TYPE_DOMAIN_CUTS` 가 `ZERO_DOMAIN_CUTS` 와 다르다(한 영역 이상 `cut` 이 0 이 아니다).
  - 시험은 영역마다 출발 중앙값·끝난 `cut`·`tieTo`·작은 글자 비율과 표본 A 의 실효 유형 수 전후를 출력에 적는다. 미리 잰 값(1.4)과 다르면 그 차이도 적는다. 미리 잰 값과 같은지는 합격 조건이 아니다.
  - `packages/axes/src` 아래 생성 파일이 아닌 파일이 `test-support`·`auditSample`·`auditSampleA` 를 가져오지 않는다. `type-cuts.generated.ts` 에는 숫자와 `positive`·`negative` 글자 말고 함수 호출이 없다(실행 때 다시 재지 않는다).
  - `auditSamplesDisjoint()` 가 0 이고 시험이 따로 견준 같은 쌍도 0 개다.

### TC-type-variety-003 재생성을 두 번 돌리면 바이트가 같고 커밋된 자료와 같다
verifies: AC-type-variety-002; oracle: integration

- 전제: 깨끗한 체크아웃(작업 트리에 커밋되지 않은 변경이 없다). `READING_REGEN_OUTPUTS` 가 유형 페이지 자료·세부형 표·골든과 `packages/axes/src/type-cuts.generated.ts` 를 담는다.
- 동작:
  - `regenerateTwice(<임시 A>, <임시 B>)` 를 부른다.
  - `tsx apps/web/scripts/regenerate-reading-data.ts --check` 를 자식 프로세스로 돌린다.
- 관측 결과:
  - `identical` 이 true 이고 `diff` 가 비어 있다.
  - A 의 파일마다 저장소의 같은 경로 파일과 바이트가 같다.
  - `--check` 종료 코드가 0 이다.
  - `READING_REGEN_OUTPUTS` 에 유형 페이지 자료·세부형 표·골든·`type-cuts.generated.ts` 네 갈래가 저마다 한 파일 이상 있다.

### TC-type-variety-004 재생성 출력에 유형 다양화 영향 보고가 숫자로 나온다
verifies: AC-type-variety-002; oracle: integration

- 전제: 바꾸기 전 덤프와 점검 표본 B.
- 동작: `tsx apps/web/scripts/regenerate-reading-data.ts --out-dir <임시> --type-variety-report <임시>/type-variety-impact.json` 을 자식 프로세스로 돌린다.
- 관측 결과:
  - 표준 출력에 `TYPE_VARIETY_IMPACT sample=1200 typeKeyChanged=<r> letterChanged=A:<r>,B:<r>,C:<r>,D:<r>,E:<r> effectiveBefore=<x> effectiveAfter=<y> unreachableCells=9` 꼴의 줄이 한 줄 있다. `<r>` 는 0 이상 1 이하, `<x>`·`<y>` 는 1 이상 32 이하이고 모두 소수 넷째 자리까지의 수다.
  - JSON 의 `sampleSize` 는 1200, `typeKeyChangedRatio`·`letterChangedRatio`·`effectiveBefore`·`effectiveAfter` 는 표준 출력 줄과 같은 값(소수 넷째 자리 반올림 기준)이다. `unreachableCells` 는 9 다.
  - `effectiveBefore` 는 시험이 덤프 `sampleB` 로 셈한 실효 유형 수와, `effectiveAfter` 는 새 빌드 표본 B 로 셈한 값과 차이 `1e-4` 이하다.
  - `typeKeyChanged` 를 시험이 덤프와 새 빌드 유형 키를 견주어 센 비율과 차이 `1e-4` 이하다. 그 값이 0 보다 크다.
  - `sitemapPathsUnchanged`·`typePagePathsUnchanged` 가 true 다.
  - 종료 코드가 0 이다.

### TC-type-variety-005 경계 표의 행마다 자기 칸이 표와 같고 띠가 입춘 기준 띠 계산과 같다
verifies: AC-type-variety-003; oracle: integration

- 전제: 아래 경계 표. 출생지 서울, 성별 `female`. 시각은 한국 시각(ADR-0079 2.3).
- 동작: 행마다 `birthCellOf(birth, time)` 와 `ipchunDdiOf(birth, time)` 와 `computeDdi(...)` 의 `ipchun.ddi`(ADR-0072)를 부른다.
- 관측 결과:
  - 행마다 `birthCellOf` 의 `month`·`day`·`dateIndex`·`ddiBranch`·`index` 가 표와 같다.
  - 행마다 `ipchunDdiOf` 와 `computeDdi` 의 입춘 기준 띠가 서로 같고 표의 띠 번호와 같다.

| 생년월일 | 시각 | 보는 것 | 띠 | dateIndex | 칸 번호 |
|---|---|---|---|---|---|
| 2000-01-01 | 없음 | 1월 1일, 입춘 전이라 앞 해(기묘) 띠 | 토끼 3 | 0 | 3 |
| 2000-12-31 | 없음 | 12월 31일 | 용 4 | 365 | 4384 |
| 2023-02-28 | 없음 | 2월 28일 | 토끼 3 | 58 | 699 |
| 2024-02-29 | 없음 | 2월 29일(용) | 용 4 | 59 | 712 |
| 1996-02-29 | 12:00 | 2월 29일(쥐) | 쥐 0 | 59 | 708 |
| 2024-03-01 | 없음 | 3월 1일 | 용 4 | 60 | 724 |
| 2018-02-03 | 없음 | 입춘 전날(입춘 2018-02-04 06시대) | 닭 9 | 33 | 405 |
| 2018-02-04 | 05:00 | 입춘 당일, 입춘 시각 전 | 닭 9 | 34 | 417 |
| 2018-02-04 | 10:00 | 입춘 당일, 입춘 시각 뒤 | 개 10 | 34 | 418 |
| 2018-02-04 | 없음 | 입춘 당일 시각 없음은 새 해 띠 | 개 10 | 34 | 418 |
| 2018-02-05 | 없음 | 입춘 다음 날 | 개 10 | 35 | 430 |
| 2020-02-03 | 없음 | 입춘 전날(입춘 2020-02-04 18시대) | 돼지 11 | 33 | 407 |
| 2020-02-04 | 15:00 | 입춘 당일, 시각 전 | 돼지 11 | 34 | 419 |
| 2020-02-04 | 21:00 | 입춘 당일, 시각 뒤 | 쥐 0 | 34 | 408 |
| 2020-02-04 | 없음 | 입춘 당일 시각 없음 | 쥐 0 | 34 | 408 |
| 2020-02-05 | 없음 | 입춘 다음 날 | 쥐 0 | 35 | 420 |
| 2022-02-03 | 없음 | 입춘 전날(입춘 2022-02-04 05시대) | 소 1 | 33 | 397 |
| 2022-02-04 | 03:00 | 입춘 당일, 시각 전 | 소 1 | 34 | 409 |
| 2022-02-04 | 09:00 | 입춘 당일, 시각 뒤 | 호랑이 2 | 34 | 410 |
| 2022-02-04 | 없음 | 입춘 당일 시각 없음 | 호랑이 2 | 34 | 410 |
| 2022-02-05 | 없음 | 입춘 다음 날 | 호랑이 2 | 35 | 422 |
| 2024-02-03 | 없음 | 입춘 전날(입춘 2024-02-04 17시대) | 토끼 3 | 33 | 399 |
| 2024-02-04 | 14:00 | 입춘 당일, 시각 전 | 토끼 3 | 34 | 411 |
| 2024-02-04 | 20:00 | 입춘 당일, 시각 뒤 | 용 4 | 34 | 412 |
| 2024-02-04 | 없음 | 입춘 당일 시각 없음 | 용 4 | 34 | 412 |
| 2024-02-05 | 없음 | 입춘 다음 날 | 용 4 | 35 | 424 |
| 2025-02-02 | 없음 | 입춘 전날(입춘 2025-02-03 23시대) | 용 4 | 32 | 388 |
| 2025-02-03 | 20:00 | 입춘 당일, 시각 전 | 용 4 | 33 | 400 |
| 2025-02-03 | 23:50 | 입춘 당일, 시각 뒤 | 뱀 5 | 33 | 401 |
| 2025-02-03 | 없음 | 입춘 당일 시각 없음 | 뱀 5 | 33 | 401 |
| 2025-02-04 | 없음 | 입춘 다음 날 | 뱀 5 | 34 | 413 |
| 2026-02-03 | 없음 | 입춘 전날(입춘 2026-02-04 05시대) | 뱀 5 | 33 | 401 |
| 2026-02-04 | 02:00 | 입춘 당일, 시각 전 | 뱀 5 | 34 | 413 |
| 2026-02-04 | 08:00 | 입춘 당일, 시각 뒤 | 말 6 | 34 | 414 |
| 2026-02-04 | 없음 | 입춘 당일 시각 없음 | 말 6 | 34 | 414 |
| 2026-02-05 | 없음 | 입춘 다음 날 | 말 6 | 35 | 426 |

- 입춘 해 여섯(2018·2020·2022·2024·2025·2026)은 PRD 가 정한 1950~2027년 안이다. 입춘 당일 시각 행은 입춘 시각에서 한 시간 이상 떨어뜨렸다(2025 시각 뒤 행만 약 40분).
- 출처 확인: 이 세션은 외부 조회를 하지 못해 표의 입춘 날짜·시각대를 공개 출처와 대조하지 못했다. 작성 task 가 한국천문연구원 천문우주정보(astro.kasi.re.kr)의 24절기 표에서 여섯 해의 입춘 날짜와 시각을 확인하고 시험 파일 머리에 출처와 확인 날짜를 적는다. 날짜가 다르거나 시각 행이 입춘 시각의 반대쪽에 놓이면 짓지 말고 멈춘다(N절 상류 확인 요청 1). 시험 오라클은 이 표의 숫자이고 코드의 `SOLAR_TERM_TABLE` 이 아니다.

### TC-type-variety-006 같은 입력을 두 번 부르면 같은 칸이고 유형 키가 자기 칸 계산과 따로 정해진다
verifies: AC-type-variety-003; oracle: integration

- 전제: 점검 표본 B 1,200건.
- 동작:
  - 표본마다 `birthCellOf(birth, time)` 를 두 번 부른다.
  - 표본마다 `ipchunDdiOf` 와 `computeDdi(...).ipchun.ddi` 를 부른다.
  - 표본마다 `typeKeyFromResult(input)`(운영 결과 읽기 경로)와 `typeKeyWithoutBirthCell(input)`(`computeAxes(input).typeKey`)를 얻는다.
  - `findAxesImportsOfBirthCell(<저장소 루트>)` 를 부른다. 시험 안에서도 `packages/axes/src` 의 import·require·동적 import 문자열에서 `birth-cell` 과 `@crossfate/engines` 의 `birthCellOf` 를 따로 찾는다.
- 관측 결과:
  - 1,200건 모두 두 칸이 깊은 비교로 같고 `null` 이 0 건이다. `index` 는 0 이상 4391 이하이고 `dateIndex × 12 + ddiBranch` 와 같다.
  - 1,200건 모두 `ipchunDdiOf` 와 `computeDdi` 의 입춘 기준 띠가 같다(1920~2029년 출생을 덮는다).
  - 1,200건 모두 두 유형 키가 같다.
  - 두 import 찾기 결과가 모두 빈 목록이다.

### TC-type-variety-007 4,392칸을 모두 돌면 이름과 핵심 글이 모두 다르고 날짜 문장끼리 20자 넘게 겹치지 않는다
verifies: AC-type-variety-004; oracle: integration

- 전제: 새 빌드의 `allBirthCells`·`birthCellText`·`DATE_PROFILES`·`DDI_PROFILES`·`CELL_BRIDGES`·`UNREACHABLE_BIRTH_CELLS`·`longestCommonRun`.
- 동작:
  - `allBirthCells()` 의 칸마다 `birthCellText(cell)` 로 이름과 핵심 글을 얻는다.
  - 날짜 문장 366 의 모든 쌍(66,795쌍)에 대해 시험 안에서 따로 짠 가장 긴 같은 연속 구간 셈(`Array.from` 글자 단위 동적 계획법)을 돌린다.
- 관측 결과:
  - 칸이 4,392 개이고 `index` 가 0 부터 4391 까지 차례로 한 번씩이다. `BIRTH_CELL_COUNT` 가 4392 다.
  - `UNREACHABLE_BIRTH_CELLS` 가 정확히 `[709, 710, 711, 713, 714, 715, 717, 718, 719]` 다(2월 29일의 쥐·용·원숭이 밖 아홉 칸). 이 칸들도 이름과 핵심 글이 있다.
  - 칸마다 이름은 1자 이상 20자 이하, 핵심 글은 120자 이상이다.
  - 이름 4,392 가 모두 서로 다르고 핵심 글 4,392 가 모두 서로 다르다(글자까지 같은 쌍 0).
  - `DATE_PROFILES` 는 366 개, `DDI_PROFILES` 는 12 개다. 날짜 문장 366 이 서로 다르고 띠 문장 12 가 서로 다르다.
  - 날짜 문장 두 개 사이의 가장 긴 같은 연속 구간이 모든 쌍에서 19자 이하다. 가장 긴 값과 그 쌍을 출력에 적는다. 시험 셈과 `longestCommonRun` 이 무작위로 고르지 않은 앞 200쌍(번호 순)에서 같은 값이다.
  - 날짜마다 그 날짜의 12칸 핵심 글에 든 잇는 문장 12 개가 서로 다르다. 잇는 문장은 칸의 `CELL_BRIDGES[month − 1][ddiBranch]` 이고 그 칸 핵심 글에 그 문장이 들어 있다.
  - 이름과 핵심 글이 한글을 담는다(한글 음절 1자 이상).

### TC-type-variety-008 배포 첫 화면에 서비스 이름이, 유형 페이지에 유형 이름이 보이고 사이트맵·유형 페이지 주소 목록이 바꾸기 전과 같다
verifies: AC-type-variety-002; oracle: integration; baseline: green

- 전제: release.json 스모크 두 주소가 이 TC 를 가리킨다(`/` 와 「구름을 딛는 매」 유형 페이지 `/type/%EA%B5%AC%EB%A6%84%EC%9D%84-%EB%94%9B%EB%8A%94-%EB%A7%A4`). 바꾸기 전 덤프의 `sitemapPaths`·`typePagePaths`.
- 동작:
  - 시험 안에서 앱의 `/` 와 위 유형 페이지 라우트를 서버 렌더한 HTML 을 얻는다. 기존 시험이 쓰는 앱 라우트 렌더 도움을 쓰고(TC-reading-accuracy-fix-009 와 같은 것), 이름은 작성 task 가 고른다.
  - 새 빌드의 `sitemapPaths()`·`typePagePaths()` 를 얻는다.
- 관측 결과:
  - `/` HTML 에 「교차운세」 가 있다.
  - 유형 페이지 HTML 에 「구름을 딛는 매」 가 있다.
  - 사이트맵 주소 목록이 덤프 `sitemapPaths` 와 순서를 무시하고 같다(더한 것·지운 것 0).
  - 유형 페이지 주소 목록이 덤프 `typePagePaths` 와 순서를 무시하고 같고 개수가 32 다.
  - 두 목록 어디에도 자기 칸 이름이나 칸 번호를 담은 주소가 없다.
  - S6 는 같은 두 주소를 배포 화면에서 다시 연다(스모크).

### TC-type-variety-009 모든 날짜 두 해의 출력에 기준 문장이 있고 1·2월생에게만 입춘 문장이 있다
verifies: AC-type-variety-005; oracle: integration

- 전제: 366 날짜마다 2000년과 2024년(둘 다 윤년이라 2월 29일이 있다)의 결과 생년월일 두 개, 모두 732 입력. 출생 시각은 없음, 출생지 서울, 성별 `female`. 1.2 의 두 글자.
- 동작: 입력마다 `birthCellOutput(input)`(`birthCellView(input, 'ko')`)를 얻는다. `birthCellView(input, 'en')` 도 한 번씩 부른다.
- 관측 결과:
  - 732 출력 모두 `null` 이 아니고 `basis` 에 1.2 기준 문장이 글자까지 같은 꼴로 있다.
  - 1월·2월 출생 출력(120 개)은 `basis` 에 1.2 입춘 문장이 있다. 3월~12월 출생 출력(612 개)은 `basis`·`name`·`text` 어디에도 「입춘」 이 없다.
  - `CELL_BASIS_TEXT`·`CELL_IPCHUN_TEXT` 가 1.2 의 두 글자와 같다.
  - `en` 출력은 모두 `null` 이다(ADR-0079 2.4, 다른 언어는 다음 증분).

### TC-type-variety-010 4,392칸의 이름과 핵심 글에 체계 이름과 교차 판정 낱말이 0건이다
verifies: AC-type-variety-005; oracle: integration

- 전제: 1.2 금지 낱말 여섯. 새 빌드의 `allBirthCells`·`birthCellText`·`BIRTH_CELL_FORBIDDEN_WORDS`.
- 동작: 칸마다 이름과 핵심 글에서 금지 낱말 여섯과 「입춘」 을 부분 문자열로 찾는다.
- 관측 결과:
  - 4,392칸 이름과 핵심 글에서 여섯 낱말이 모두 0 건이다.
  - 칸 이름과 핵심 글에서 「입춘」 도 0 건이다(입춘 말은 1.2 입춘 문장에만 나온다).
  - `BIRTH_CELL_FORBIDDEN_WORDS` 가 여섯 낱말과 「입춘」 을 모두 담는다.
  - 걸린 칸이 있으면 칸 번호와 낱말을 출력에 적는다.

### TC-type-variety-011 개인 결과 페이지에 자기 칸 글이 보이고 구획 목록과 이벤트 매개변수 이름은 바꾸기 전과 같다
verifies: AC-type-variety-006; oracle: integration

- 전제: 아래 결과 페이지 표본 34건(1월·2월·2월 29일 출생을 담는다). 바꾸기 전 덤프의 `resultPages`(같은 id 로 뽑는다). 동의 수락 상태(`[data-sdlc-consent=accept]`).
  - k = 0…29: id `page-<k 두 자리>`, 생년월일 `(1950 + 2k)-(k mod 12 + 1)-(k mod 28 + 1)`, 출생 시각은 `k mod 3 = 0` 이면 없음 아니면 `((k × 5) mod 24)` 시 `((k × 7) mod 60)` 분, 성별 k 짝수 `female` 홀수 `male`.
  - `page-30`: 1996-02-29 시각 없음 `male`. `page-31`: 2024-02-29 10:30 `female`. `page-32`: 2025-02-03 시각 없음 `female`(입춘 당일). `page-33`: 2025-01-15 07:20 `male`.
  - 출생지는 모두 서울, 로캘 `ko`.
- 동작: 표본마다 `resultPageObservation(input, 'ko')` 로 개인 결과 페이지를 그리고, 모든 구획을 펼치고 반응 하나를 저장하며 `trackEvent` 호출을 모은다. `birthCellOutput(input)` 으로 기대 칸을 얻는다.
- 관측 결과:
  - 페이지마다 `type_block`(ADR-0016) 안에 `[data-birth-cell=name]`·`[data-birth-cell=text]`·`[data-birth-cell=basis]` 가 하나씩 있고 글이 기대 칸의 `name`·`text`·1.2 기준 문장과 같다. 이 요소들은 기존 유형 이름 요소 뒤에 있다.
  - 1월·2월 출생 페이지(page-00·01·12·13·24·25·30·31·32·33)에는 `[data-birth-cell=ipchun]` 이 1.2 입춘 문장으로 있고 다른 페이지에는 없다.
  - 페이지마다 구획 이름 목록(순서대로)이 덤프의 같은 id 의 `sections` 와 같다(이름·개수·순서).
  - 페이지마다 이벤트마다 이름과 매개변수 이름 묶음이 덤프 `events` 와 같다(`result_view`·`result_section_open`·`trait_feedback` 셋이 모두 나온다).
  - 모든 매개변수 값에서 0 건이다: 그 입력의 생년월일 글(`YYYY-MM-DD`·`YYYYMMDD`·`YYYY.MM.DD` 꼴), 칸 이름(부분 문자열), 칸 번호(숫자나 숫자 글자로 같은 값).

### TC-type-variety-012 바꾸기 전에 만든 공유 링크가 새 계산과 새 자기 칸으로 열린다
verifies: AC-type-variety-007; oracle: integration

- 전제: 바꾸기 전 덤프의 `legacyShares` 를 `seedLegacyShares` 로 시험용 로컬 결과 저장소에 넣는다. 공유 표본은 점검 표본 B 에서 아래와 같이 고른다. 「바뀌는 입력」 은 덤프 `sampleB` 의 유형 키와 새 빌드 유형 키가 다른 표본이고 작성 task 가 덤프를 뽑을 때 번호 순으로 정해 덤프에 적는다.
  - 개인: 바뀌는 입력을 번호 순으로 셋, 나머지 표본에서 번호 순으로 아홉, 모두 12건.
  - 그룹: 4인 그룹 10개. 그룹 k(0…9)는 `audit-(40k)`~`audit-(40k+3)` 이고 그룹 0·1·2 의 첫 사람을 바뀌는 입력 셋으로 바꾼다.
  - 궁합: 두 사람 쌍 10개. 쌍 k 는 `audit-(100k+1)`·`audit-(100k+2)` 이고 쌍 0·1·2 의 첫 사람을 바뀌는 입력 셋으로 바꾼다.
  - 열람한 유료 본문 스냅숏(ADR-0006)과 굳힌 그룹 판(ADR-0007)이 없는 링크만 쓴다(ADR-0079 2.9).
- 동작: 링크마다 `openSharedResult(kind, id, 'ko')` 로 결과 페이지 읽기 경로를 돈다. 같은 사람 입력을 새 빌드로 바로 계산해 유형 키·문장 코드(`resultSentences`)·자기 칸(`birthCellOutput`)을 얻는다.
- 관측 결과:
  - 링크마다 보이는 유형 키 목록과 결과 문장 코드가 바로 계산한 값과 모두 같다.
  - 개인 링크마다 `birthCell` 이 바로 계산한 자기 칸과 깊은 비교로 같다. 그룹·궁합 링크의 `birthCell` 은 `null` 이다(PRD N절).
  - 종류마다 유형 키가 바꾸기 전 덤프와 다른 링크가 1건 이상 있다. 없으면 표본이 「유형이 바뀌는 입력」 을 담지 못한 것이라 실패로 본다.

### TC-type-variety-013 같은 입력을 서로 다른 프로세스에서 두 번 계산하면 유형 키·문장 코드·자기 칸이 모두 같다
verifies: AC-type-variety-007; oracle: integration

- 전제: 점검 표본 B. 덤프 CLI `apps/web/scripts/dump-readings.ts`.
- 동작: `tsx apps/web/scripts/dump-readings.ts --sample type-variety-b --out <임시 A>` 와 같은 명령의 `--out <임시 B>` 를 자식 프로세스 둘로 차례로 돌린다. 두 번째는 `TZ=America/New_York` 로 돌린다.
- 관측 결과:
  - 두 자식 모두 종료 코드 0 이다.
  - 두 출력 파일의 바이트가 같다.
  - 출력의 표본 수가 1,200 이다.
  - 표본마다 지문에 유형 키·결과 문장 코드·자기 칸 번호·칸 이름·칸 핵심 글이 들어 있고, 표본 하나를 골라 같은 프로세스에서 `typeVarietyFingerprint(input)` 로 낸 값과 같다.

## 2a. 지표 이벤트 관측 원문

새 이벤트는 없다. 앞 에픽이 보내는 이벤트가 자기 칸 글이 더해진 결과 화면에서도 이름·매개변수·세는 시점 그대로 나는지 본다(REQ-type-variety-006). 결과 화면 컴포넌트와 `trackEvent`·동의 상태 도움의 실제 이름은 앞 에픽 시험(ADR-0024, TC-reading-accuracy-fix-017~020) 것을 따른다. 동의는 수락 버튼 `[data-sdlc-consent=accept]` 로 한다. 화면은 표본 `page-01`(2월 출생, 입춘 문장까지 나오는 입력)로 그리고 유형 묶음에 `birthCell` prop 을 넘긴다.

### TC-type-variety-014 개인 결과 화면이 그려지면 result_view 가 한 번 난다
verifies: AC-type-variety-006; oracle: widget; baseline: green; observes: EVT-type-variety-01

- 전제: 동의 수락 상태의 `page-01` 개인 결과 화면.
- 동작: 화면을 그리고 같은 화면 안에서 다시 렌더를 한 번 일으킨다. 동의 전 상태로도 한 번 그린다.
- 관측 결과: 동의 뒤 `result_view` 가 한 번만 난다. 동의 전에 그리면 나지 않는다. 매개변수 이름 묶음이 바꾸기 전 덤프의 `result_view` 것과 같다.

### TC-type-variety-015 같은 세션에서 아니다 뒤 맞다로 바꾸면 마지막 trait_feedback 의 value 가 yes 다
verifies: AC-type-variety-006; oracle: widget; baseline: green; observes: EVT-type-variety-02

- 전제: TC-type-variety-014 와 같은 화면, 동의 수락 상태. 반응 저장 요청은 성공으로 돌려주는 가짜다.
- 동작: 한 항목에서 아니다를 누르고 저장이 끝난 뒤 맞다로 바꾼다. 저장이 실패로 돌아오게 한 누름도 한 번 한다.
- 관측 결과: 성공한 두 누름에 `trait_feedback` 이 두 번 난다. 순서대로 `value` 가 `no`, `yes` 이고 마지막 호출의 `value` 가 `yes` 다. 실패한 누름에는 이벤트가 나지 않는다.

### TC-type-variety-016 결과 항목 반응 저장이 성공하면 trait_feedback 이 한 번 나고 매개변수에 개인 값과 칸 값이 없다
verifies: AC-type-variety-006; oracle: widget; baseline: green; observes: EVT-type-variety-03

- 전제: `page-01` 화면. 반응 저장 요청은 성공으로 돌려주는 가짜다.
- 동작: 동의 전에 시기 항목(`axis` E2)의 맞다를 누른다. 동의 수락 뒤 같은 항목의 아니다를 누른다.
- 관측 결과:
  - 동의 전에는 `trackEvent` 호출이 없다.
  - 동의 뒤 `trait_feedback` 이 한 번 `{ axis: 'E2', value: 'no' }` 를 담아 난다(세부형 문장 항목이 아니면 `variant` 없음).
  - 매개변수 값에 생년월일·성별·출생 시각·출생지와 그 화면의 칸 이름·칸 번호가 없다.

### TC-type-variety-017 접힌 구획을 펼치면 구획마다 처음 한 번 result_section_open 이 난다
verifies: AC-type-variety-006; oracle: widget; baseline: green; observes: EVT-type-variety-04

- 전제: 동의 수락 상태의 `page-01` 개인 결과 화면. 접힌 구획이 둘 이상이다.
- 동작: 구획 하나를 펼치고, 접고, 다시 펼친다. 다른 구획 하나를 펼친다.
- 관측 결과: `result_section_open` 이 두 번 난다. 두 호출의 `section` 은 서로 다른 구획 이름이고 바꾸기 전 덤프 `page-01` 의 `sections` 에 있는 이름이다.

## 4. 실행 환경 원문

- 테스트 루트: `test/`(이 에픽 파일은 `test/acceptance/type-variety/`). Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 안이다.
- 시험 도움: `apps/web/test-support/type-variety.ts`·`apps/web/test-support/type-variety-base.ts`(ADR-0079 6절)와 ADR-0073 의 `apps/web/test-support/reading-accuracy.ts`(`auditSample`·`seedLegacyShares`·`blockNetwork`·`regenerateTwice`).
- fixture: `test/acceptance/type-variety/fixtures/base-dump.json`(`TypeVarietyBaseDump`). 이 에픽 epic root 커밋에서 `TYPE_VARIETY_CAPTURE_BASE=1` 로 한 번 뽑는다(ADR-0079 2.7). 덤프 도움이 읽는 표본 목록(점검 표본 B, 결과 페이지 표본 34건, 공유 표본)은 1.1 과 TC-type-variety-011·012 의 규칙이다.
- 실행: ADR-0079 7절 CIC-0002 명령. 로컬은 `corepack pnpm test test/acceptance/type-variety` 다.
- Node·pnpm·Vitest 판: Source 저장소 설정 그대로다(`packageManager`·`engines`). 이 에픽이 판을 바꾸지 않는다.
- widget TC: Vitest jsdom 환경과 Testing Library. 앞 에픽 결과 화면 시험과 같은 설정이다.
- 시간대: 계산 TC 는 시험 프로세스의 `TZ` 에 기대지 않는다. TC-type-variety-013 은 일부러 두 번째 자식의 `TZ` 를 바꾼다.
- 시간: TC-type-variety-002 는 후보마다 표본 A 전체를 다시 세므로 시험별 제한 시간을 120초로 둔다. 표본의 영역 값은 한 번만 셈해 다시 쓴다. TC-type-variety-007 의 날짜 문장 66,795쌍 비교는 시험 하나 안에서 끝나게 시험별 제한 시간을 넉넉히(120초) 둔다.

## 5. 회귀 보존 원문

- reading-accuracy-fix 인수 시험(ADR-0073):
  - TC-reading-accuracy-fix-001 의 첫 관측(「유형 키 다섯째 글자가 `v ≥ 0` 이면 만기형」)은 ADR-0079 2.2 로 바뀐다. 부호가 섞인 표본은 `TYPE_DOMAIN_CUTS.E` 로 갈리므로 그 관측의 기준을 `timingLetterDirection(subAxes, TYPE_DOMAIN_CUTS.E)` 로 바꾸는 것이 이 에픽 몫이다(ADR-0079 3절 Risks). 같은 TC 의 「맞춘 소축이 모두 0 이상이면 만기형, 모두 0 미만이면 일찍 핌, 두 묶음 모두 1건 이상」 관측은 그대로 green 이어야 한다(AC-reading-accuracy-fix-001).
  - TC-reading-accuracy-fix-003(시기 제목과 반대 뜻 문장 0건)은 그대로 green 이어야 한다. 시기 제목이 새 함수로 바뀌어도 제목과 문장이 같은 값을 읽기 때문이다(ADR-0079 2.2).
  - 유형 키를 박은 기대값(TC-reading-accuracy-fix-011 의 「바꾸기 전 덤프와 다른 링크」 같은 것)은 이 에픽의 재생성 뒤 다시 본다. 그 에픽 덤프는 바꾸지 않는다.
- ADR-0072 띠 시험(newyear-tojeong-ddi): `computeDdi` 의 입춘·설 기준 띠 값이 그대로여야 한다. `ipchun.ddi` 가 `ipchunDdiOf` 를 부르게 바뀌어도 기대값은 바뀌지 않는다.
- ADR-0026 시계 읽기 검사(`findClockReads`): 새 파일(`birth-cell.ts`·`type-cuts.ts`·`birth-cell/` 자료)에도 걸리고 green 이어야 한다.
- ADR-0019 다시 쓰기 가드와 문체 검사·골든: 새 칸 글도 문체 검사를 받는다. 한국어 결과 HTML 골든은 다시 뽑은 값으로 green 이어야 한다. 가드를 끄지 않는다.
- ADR-0032 유형 페이지·sitemap 시험: 주소 목록이 그대로라 green 이어야 한다(TC-type-variety-008 과 같은 판단).
- 앞 에픽 이벤트 시험(epic-20261116-i4·result-expectation-gap-2·reading-accuracy-fix 2a): 이벤트 이름·매개변수·세는 시점이 그대로라 green 이어야 한다.

## 6. 테스트 계획 N절 상류 확인 요청 1 원문

경계 표(TC-type-variety-005)의 입춘 날짜와 시각대를 이 세션이 공개 출처와 대조하지 못했다. 고를 것은 둘이다.

- (가) 작성 task 가 한국천문연구원 24절기 표에서 여섯 해를 확인하고 출처·날짜를 시험 파일에 적는다. 다르면 멈추고 표의 그 해 행을 확인한 날짜·시각에 맞춰 고친다.
- (나) 사람이 다른 출처를 지정한다.
- 제안 표지: `[S3]`. 두 선택지 모두 AC-type-variety-003 이 요구한 행 종류(입춘 전날·당일 시각 있음·당일 시각 없음·다음 날, 다섯 해 이상)를 지키고 이 계획의 표 숫자만 바꾼다. PRD 문장과 S0 산출물은 바뀌지 않는다.

## 7. 테스트 계획 N절 2026-12-23 재개 줄에서 이 task 가 따르는 것(원문)

- TC-type-variety-005 표의 2018년 입춘 시각 설명을 07시대에서 06시대로 고쳤다. 공개 출처를 열지 못해 모델이 아는 값(06시 28분쯤)으로 고친 것이라 아래 상류 확인 요청 1 의 대조 대상에 그대로 든다. 기대 띠와 칸 번호는 바뀌지 않는다.
- 하류에서 함께 고칠 것(이 트랙의 소유가 아니다): TC-type-variety-002 의 시험이 이미 짜여 있으면 중앙값 관측을 1.4 와 새 관측으로 바꾼다. 바꾸기 전 덤프를 중앙값 판 유형 키로 이미 뽑았으면 TC-type-variety-012 의 「바뀌는 입력」 셋이 새 유형 키에서도 바뀌는지 본다. 다르면 그 규칙대로 다시 골라 epic root 커밋에서 `legacyShares` 를 다시 뽑는다. 덤프의 `sampleB`·주소·구획·이벤트 값은 옛 빌드 값이라 그대로다.
