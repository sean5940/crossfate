# context TASK-2 — E2·E3 재정의와 경계 상수 절차, 그 TC 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-2 가 따르는 설계·테스트 계획 원문의 사본이다. 원문과 다르면 원문이 이긴다. 시그니처는 `context/TASK-0a.md` 2절, 공통 규칙(픽스처 P1~P6·구간 픽스처 B·기준 시각)은 `context/TASK-0d.md` 2절이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0026-birth-only-timing-axes.md | 7535d63be3fabdf057949a6b81c45fd45c1cfed7 | 2절(2절 결정·2.1·2.2·2.3·2.6·2.8) |
| decisions/adr/0028-deployment.md | 77dbe6f64809b452bab4b21d28f74d0b4b7d16c8 | 3절(7절 전제 일부) |
| epics/e2-e3-54-23/test-plan.md | 66ebdf2e754dd7841a4f5cb7e627923a9154e9fc | 4절(TC 원문) |

2026-11-06 S4a 재계획에서 위 셋의 새 판으로 고쳤다. 바뀐 것은 ADR-0026 2.1 사주 지표 줄(「성별 있음 → `saju` 가 null 이 아님」 계약, Q-e2-e3-54-23-01), ADR-0028 7절 PR 묶음 ④, TC-e2-e3-54-23-002 관측 결과(같은 계약의 단언)다. 나머지 발췌는 새 판과 글자가 같다.

## 2. ADR-0026 2절 (원문 발췌)

**결정**: `packages/axes` 에 출생 입력만 받는 `computeTimingIndicators` 와 그 지표만 받는 `judgeE2`·`judgeE3` 를 두어 E2 는 「언제 피는가」(이른·중간·늦은 구간과 그 원값), E3 는 「피는 흐름의 꼴」(갈수록 넓어지는가, 일찍 다진 것을 지키는가)로 다시 정의하고, 경계 상수는 604명 표본에 고정 절차를 돌려 한 번 정해 코드와 설계 스펙 문서의 같은 표에 박으며, 엔진·축·문장 패키지는 기준 시각 상수와 인자 없는 `new Date()`·`Date.now()` 를 모두 없애 그해 값이 필요한 함수만 `referenceTime: Date` 를 필수 인자로 받고 그 연도는 패키지의 `kstYear` 하나로 셈한다.

### 2.1 시기 지표(`computeTimingIndicators`, REQ-e2-e3-54-23-002~004)

입력은 출생 입력(`BirthInput`, 생년월일과 넣었다면 성별·출생 시각·출생지)뿐이다. 기준 시각·세운·개인년·지금 대운 인자가 없다(AC-e2-e3-54-23-002 의 인자 목록 확인).

- 사주 지표(`saju`). 성별을 넣은 입력에서만 만든다. 성별이 없으면 `null` 이다(지금 엔진이 대운 구획을 만들지 않는 것과 같다). 거꾸로 성별을 넣은 입력이면 출생 시각·출생지가 없어도 `saju` 는 늘 `null` 이 아니다. 이 「성별 있음 → `saju` 가 null 이 아님」 은 계약의 일부다(Q-e2-e3-54-23-01 답 「단언 더하기」대로). TASK-0a 스텁의 `computeTimingIndicators` 는 성별과 상관없이 `saju: null` 을 돌려주므로 이 단언을 담은 판정 함수 시험은 스텁에서 red 이고 구현 뒤 green 이 된다.
  - 대운 시작 나이(대운수) `a` 는 지금 엔진의 대운 계산이 내는 값 그대로다. 출생 시각이 없으면 지금 엔진의 기본 처리가 정하는 값 그대로다(AC-e2-e3-54-23-006).
  - 대운 시작 나이 구간 `luckStartBand`: `a` 가 0~3 이면 `early`, 4~6 이면 `mid`, 7 이상이면 `late` 다. 구간의 대표 나이는 `LUCK_START_BAND_AGE = { early: 2, mid: 5, late: 8 }` 이다. 정확한 나이 대신 구간을 써서 학파마다 1년 어긋나는 대운수가 판정을 덜 흔들게 한다.
  - 대운 순역행 `luckDirection`: 지금 엔진이 정하는 `forward`(순행)·`backward`(역행) 그대로다.
  - 대운 점수 `pillarScores`: 첫 대운부터 여덟 개(`LUCK_PILLAR_COUNT = 8`, 대략 80년)에 지금 E2·E3 규칙이 「지금 대운」 하나에 매기던 점수 함수(`saju.ts:179-214` 안, 이름은 N절 TASK-0a 가 적는다)를 그대로 매긴 값의 배열이다. 지금 몇 번째 대운인지는 계산하지 않는다.
  - 좋은 대운이 오는 생애 구간 `goodLuckIndex`: `pillarScores` 가운데 가장 큰 값의 순번(0~7)이다. 같으면 앞 순번이다. `goodLuckCount` 는 점수가 0 보다 큰 대운 수다.
- 수비학 생애 주기 수(`lifeCycles`). 성별과 상관없이 늘 만든다. 첫 주기 `reduce(생월)`, 둘째 `reduce(생일)`, 셋째 `reduce(생년)` 이고 `reduce` 는 한 자리(1~9)가 될 때까지 자릿수를 더한다. 마스터 수(11·22)를 두지 않는다(ADR-0005 개인 주 수와 같은 규칙). 지금 `numerology.ts:62-74` 의 개인년 계산은 E2·E3 에서 떼어 낸다. 개인년은 올해 운세 문장 쪽에만 남는다(2.4).
- 가장 센 생애 주기 `peakCycle`: 세 주기 수 가운데 가장 큰 값의 순번(0·1·2)이다. 같으면 앞 순번이다.

### 2.2 E2 「언제 피는가」(`judgeE2`)

- 시기 점수 `s`(0 이 가장 이르고 1 이 가장 늦다).
  - 수비학 몫 `sNum = peakCycle / 2`.
  - 사주 몫(성별 있음) `sSaju = (LUCK_START_BAND_AGE[luckStartBand] + 10 × goodLuckIndex + 5 − 5) / 80` 을 0~1 로 자른다. 좋은 대운의 가운데 나이를 0~80세 축에 놓은 값이다.
  - 성별 있음 `s = 0.75 × sSaju + 0.25 × sNum`, 성별 없음 `s = sNum`.
- 원값은 `value = clamp((1 − 2 × s) × 2 × E2_E3_SCALE, −2, 2)` 다. 소축 원값 범위 −2~+2(ADR-0005 6절 `SubAxisValues`)에 맞추고 양수가 「이른」 쪽이다. `E2_E3_SCALE` 은 2.6 의 보정 상수다.
- 구간 `band`(`TimingBand = 'early' | 'mid' | 'late'`, REQ-e2-e3-54-23-010):
  - 성별 있음: `s < TIMING_BAND_CUTS.withGender[0]` 이면 `early`, `s ≥ TIMING_BAND_CUTS.withGender[1]` 이면 `late`, 그 밖은 `mid`.
  - 성별 없음: `peakCycle` 0·1·2 가 그대로 `early`·`mid`·`late` 다. 표본으로 정할 경계가 없다.
- 판정 근거 `basis`: 성별 있음은 `{ luckStartBand, luckDirection, goodLuckIndex, lifeCycles }`, 성별 없음은 `{ lifeCycles }` 다(AC-e2-e3-54-23-003·005). 세운·개인년·지금 대운 칸은 타입에 없다.
- 시기 특징 문장 하나(UX-e2-e3-54-23-01 3절)를 고르는 것은 E2 의 `band` 다. 그래서 시기 특징 반응 항목의 판정 소축은 E2 다(UXDR-0021 이 맡긴 선택). E3 는 문장과 유형에는 들지만 시기 특징 문장을 고르지 않는다.

### 2.3 E3 「피는 흐름의 꼴」(`judgeE3`)

- 양수는 「갈수록 넓어지는 흐름」, 음수는 「일찍 다진 것을 지키는 흐름」 이다.
- 수비학 몫 `nNum = clamp((lifeCycles[2] − lifeCycles[0]) / 4, −2, 2)` 다. 뒤 주기가 셀수록 양수다.
- 사주 몫(성별 있음) `nSaju = clamp(0.5 × dir + 0.5 × (goodLuckCount − 4), −2, 2)` 이고 `dir` 은 순행 +1, 역행 −1 이다.
- 원값: 성별 있음 `clamp((0.75 × nSaju + 0.25 × nNum) × E2_E3_SCALE, −2, 2)`, 성별 없음 `clamp(nNum × E2_E3_SCALE, −2, 2)`.
- 판정 근거는 E2 와 같은 객체 하나를 함께 쓴다. AC-e2-e3-54-23-003 이 E2·E3 판정 근거에 네 지표가 모두 담기기를 요구해서다. E3 셈은 그 가운데 `luckStartBand` 를 쓰지 않는다.
- AC-e2-e3-54-23-004 (대운 시작 나이 구간만 다른 두 입력의 E2·E3 판정이 갈림)는 E2 원값이 `luckStartBand` 의 대표 나이로 움직여 선다. E2·E3 를 묶은 판정 쌍 `{ e2, e3 }` 이 다르면 AC 가 선다.

### 2.6 경계 상수 정하기(604명 표본, PRD 6절 timing_band)

이 세션은 Source 를 읽지 못해 표본을 돌리지 못했다. 그래서 값 대신 값을 정하는 절차를 결정으로 둔다. 절차가 결정적이라 누가 돌려도 같은 값이 나온다. S4a 는 이 절차를 TASK-0a 다음 첫 구현 task 로 두고 나온 값을 이 ADR N절과 설계 스펙 문서에 적는다.

1. 표본은 `SYNTHETIC_SAMPLE_604`(착상의 604명 합성 표본)다. Source 에 그 표본 파일이 있으면 그대로 쓰고, 없으면 `syntheticSample604()` 가 고정 규칙으로 만든다: 1950-01-01~2009-12-31 의 날짜 가운데 i = 0…603 마다 `1950-01-01 + floor(i × 21915 / 604)` 일, 성별은 i 짝수 `male`·홀수 `female`, 출생 시각은 i mod 4 가 3 이면 없음 아니면 `(i × 7) mod 24` 시 정각, 출생지는 서울. 「성별을 넣은 집단」 은 이 604명, 「성별을 지운 집단」 은 같은 604명에서 성별만 비운 것이다(AC-e2-e3-54-23-028).
2. `TIMING_BAND_CUTS.withGender = [q1, q2]` 는 성별을 넣은 집단의 시기 점수 `s` 를 오름차순으로 놓은 값의 1/3·2/3 분위수(아래쪽 순번 `floor(n/3)`·`floor(2n/3)` 의 값)를 소수 셋째 자리에서 반올림한 것이다.
3. `E2_E3_SCALE` 은 후보 `[1, 1.25, 1.5, 0.75, 0.5]` 를 차례로 넣어 두 집단 모두 서로 다른 유형 키가 32개 나오는 첫 값이다(NFR-e2-e3-54-23-02). 다른 소축의 규칙과 유형을 짜는 기존 경계는 건드리지 않는다.
4. 다섯 후보 모두 어느 집단에서 32개가 안 나오면 구조를 바꿔야 한다는 뜻이다. S4 를 멈추고 PRD 5절대로 범위 모드를 다시 정하는 질문으로 올린다. 유형별 쏠림은 배포 기준이 아니라 기록만 한다(PRD 5절): 절차를 돈 결과의 유형 키별 인원 표를 N절에 남긴다.
5. 정한 값은 `TIMING_AXIS_SPEC` 한 상수(판정 입력 목록과 경계 값)에 두고, 설계 스펙 문서의 E2·E3 절에 같은 JSON 을 `<!-- timing-axis-spec:begin -->`·`<!-- timing-axis-spec:end -->` 표지 사이 코드 블록으로 옮긴다. 시험은 두 값이 같은지 본다(AC-e2-e3-54-23-012, REQ-e2-e3-54-23-009). 그 절의 현재 국면·세운·개인년·지금 대운 문장은 지운다. 설계 스펙 문서의 자리는 TASK-0a 가 N절에 적는다.

### 2.8 다른 에픽 골든과 시험 (첫 줄)

- ADR-0019 `selection-base.json`(문장 고르기 골든)은 E2·E3 판정이 바뀌어 유형과 고른 문장이 달라진다. 이 에픽 task 가 이 에픽 변경 뒤 커밋에서 `dump-selection` 으로 다시 뽑고 그 커밋을 `baseCommit` 으로 적는다. 다시 쓰기 가드의 뜻(다시 쓰기는 고른 문장의 개수·순서를 바꾸지 않는다)은 그대로다. 고르는 규칙을 바꾼 것은 다시 쓰기가 아니라 이 에픽의 정의 변경이다.

## 3. ADR-0028 7절 「이 에픽이 지킬 전제」 가운데 이 task 에 닿는 줄 (원문)

- 정의 변경 PR 묶음. E2·E3 판정 규칙을 바꾸는 PR 은 그 PR 안에서 ① ADR-0019 `selection-base.json` 을 `dump-selection` 으로 다시 뽑고(ADR-0026 2.8) ② 고른 E2·E3 문장의 다시 쓰기를 담아 문체 시험이 green 이며 ③ 2026-09-06 고정에 기대던 비인수 단위 시험을 `REFERENCE_TIME_2026_09_06` 인자로 고쳐야 한다. 셋 가운데 하나라도 뒤 PR 로 미루면 CIC-0001 2 가 red 가 되어 그 뒤 모든 task PR 이 막힌다. 고정 기준 시각 상수를 지우는 PR 도 ③ 을 함께 담는다. 반환·모델 타입에 필수 칸을 더하는 PR(TASK-0a 스텁, ADR-0026 2.9 의 `AxesResult.e2`·`e3`, ADR-0027 2.7 의 `ResultReading.timing`·`typeKey`·`ResultBodyModel.timing`·`luckDeepEntryShown`, `ANALYTICS_EVENT_PARAMS` 넓힘)은 같은 PR 안에서 ④ 그 타입을 통째로 견주던 기존 비인수 시험(`toEqual`·`toStrictEqual`·스냅숏)을 기존 칸만 견주는 꼴로 고치고 시험 픽스처 생성 함수가 새 칸을 채우게 한다. ④ 를 뒤 PR 로 미루면 TASK-0a PR 부터 CIC-0001 2(또는 3 타입 검사)가 red 다. 같은 꼴의 기존 인수 시험은 CIC-0002 라 머지를 막지 않지만 같은 PR 에서 함께 고친다(ADR-0026 2.9·ADR-0027 2.7 이 칸을 더하는 task 에 맡겼다). 이 묶음은 S4a deps 로 적는다. 골든 시험은 git 을 부르지 않고 커밋된 골든만 읽는다(ADR-0020 7절). `dump-selection.ts` 와 `calibrate-timing.ts` 는 CI 에서 돌리지 않는다.
- 설계 스펙 문서는 Source 저장소 안에 있어야 한다. AC-e2-e3-54-23-012 의 TC 는 `readTimingSpecBlock(TIMING_SPEC_DOC_PATH)` 로 그 문서의 표지 블록을 읽는다(ADR-0026 6절). 문서가 Product 저장소에만 있으면 CI checkout 에 없어 그 TC 가 늘 red 다. TASK-0a 가 정하는 `TIMING_SPEC_DOC_PATH` 는 Source 저장소 상대 경로여야 한다.
- 배포 전제 시험의 실행 시간. AC-e2-e3-54-23-001·027·028 의 TC 는 604명을 운영 결과 읽기 경로(`typeSnapshot`)로 여러 번 돌린다. vitest 기본 시험 시간 제한(5초)을 넘을 수 있으면 그 시험 파일 안에서 시간 제한을 정한다. job 명령에 시간 제한 인자를 더하지 않는다. 실행기 속도로 흔들리면 기준을 늘리지 않고 S5 가 flaky 로 판정하게 둔다.

(이 계획은 ③ 의 고정 상수 삭제를 TASK-4 로 나눴다. TASK-2 는 옛 E2·E3 규칙에 기대던 단위 시험을 새 정의로 고치는 몫을 담는다. INDEX 3절.)

## 4. TC 원문 (테스트 계획 2·3절)

### TC-e2-e3-54-23-001 세 기준 시각에서 입력마다 유형 이름과 유형 키가 같다
verifies: AC-e2-e3-54-23-001; oracle: integration

- 전제: 픽스처 P1~P6. 로캘 `ko`·`en`(영어 문맥).
- 동작: 입력·로캘마다 `BOUNDARY_REFERENCE_TIMES` 세 값으로 `typeSnapshot(input, locale, t)` 를 부른다. P1·P4 는 결과를 만든 뒤 결과 페이지가 읽는 지금 시각을 세 값으로 바꿔 가며 `resultPageElement` 를 렌더한다.
- 관측 결과: 입력·로캘마다 세 스냅숏의 `typeKey`·`typeName` 이 모두 같고 `typeKey` 가 `TYPE_KEYS` 안에 있으며 `typeName` 이 `typeName(typeKey, locale)` 과 같다. 세 렌더의 `TYPE_NAME_KEY` 요소 텍스트가 모두 같다. 거짓 통과를 막으려고 같은 입력의 `buildResultReading(input, 'ko', t)` 의 올해 운세 칸이 세 시각 가운데 둘 이상에서 서로 다른 입력이 P1~P6 에 하나 이상 있는지 먼저 단언한다(기준 시각이 실제로 경로에 흘러간다).

### TC-e2-e3-54-23-002 E2·E3 판정 함수에 기준 시각 인자가 없고 세 기준 시각에서 판정이 같다
verifies: AC-e2-e3-54-23-002; oracle: integration

- 전제: 픽스처 P1~P6. 기준 시각 2026-09-06·2027-06-15·2040-01-01 각 00:00 KST.
- 동작: `judgeE2.length`·`judgeE3.length`·`computeTimingIndicators.length`·`computeAxes.length` 를 읽는다. 같은 파일에 `expectTypeOf(judgeE2).parameters.toEqualTypeOf<[TimingIndicators]>()`·`expectTypeOf(judgeE3).parameters.toEqualTypeOf<[TimingIndicators]>()`·`expectTypeOf(computeTimingIndicators).parameters.toEqualTypeOf<[BirthInput]>()` 를 둔다(typecheck 가 본다). 입력마다 `computeTimingIndicators(input)` 의 키 목록을 읽는다. 입력마다 세 기준 시각으로 `typeSnapshot(input, 'ko', t)` 를 부른다.
- 관측 결과: 네 함수의 인자 수가 1이다. 성별을 넣은 입력(P1·P3·P5·P6)은 `computeTimingIndicators(input).saju` 가 null 이 아니고, 성별을 넣지 않은 입력(P2·P4)은 null 이다(Q-e2-e3-54-23-01 답 「단언 더하기」, ADR-0026 2.1 계약. 늘 `saju: null` 을 내는 TASK-0a 스텁에서 이 TC 가 red 가 되게 하는 단언이다). 지표 객체의 키가 정확히 `saju`·`lifeCycles`·`peakCycle` 이고 `saju` 가 null 이 아니면 그 키가 정확히 `luckStartAge`·`luckStartBand`·`luckDirection`·`pillarScores`·`goodLuckIndex`·`goodLuckCount` 다(기준 시각·세운·개인년·지금 대운 칸이 없다). 입력마다 세 스냅숏의 `e2.value`·`e2.band`·`e2.score`·`e2.basis` 와 `e3.value`·`e3.basis` 가 깊은 비교로 같다.

### TC-e2-e3-54-23-003 성별을 넣은 입력의 E2·E3 근거에 대운 시기 지표와 생애 주기 수만 있다
verifies: AC-e2-e3-54-23-003; oracle: integration

- 전제: 성별 있는 입력 P1·P3·P5·P6 과 구간 픽스처 B 의 성별 있는 셋.
- 동작: 입력마다 `ind = computeTimingIndicators(input)`, `judgeE2(ind)`, `judgeE3(ind)`, `computeAxes(input)` 를 부른다.
- 관측 결과: `ind.saju` 가 null 이 아니다. E2·E3 판정의 `basis` 키 집합이 정확히 `luckStartBand`·`luckDirection`·`goodLuckIndex`·`goodLuckCount`·`lifeCycles` 이고 값이 `ind` 의 같은 칸과 같다(`luckStartBand` 는 `ind.saju.luckStartBand`). `basis` 의 어느 키도 `/year|seun|annual|personal|current|now|age/i` 에 맞지 않는다. `luckStartBand` 가 `luckStartBandOf(ind.saju.luckStartAge)` 와 같고 `lifeCycles` 가 `lifeCyclesOf(input 생년월일)` 과 같다. `computeAxes(input).e2`·`.e3` 가 `judgeE2(ind)`·`judgeE3(ind)` 와 깊은 비교로 같다.

### TC-e2-e3-54-23-004 대운 시작 나이 구간만 다른 두 입력은 E2·E3 판정이 갈린다
verifies: AC-e2-e3-54-23-004; oracle: integration

- 전제: 후보 입력 집합 C: 해 1950~2009, 성별 남·여, 달 1~12, 날 1·10·19·28(생애 주기 둘째 수가 모두 1), 출생 시각 `12:00`, 출생지 서울.
- 동작: C 의 입력마다 `computeTimingIndicators` 를 부르고 (해, 달, 성별)로 묶는다. 묶음 안에서 `luckStartBand` 가 `early` 인 입력 a 와 `late` 인 입력 b 가운데 `luckDirection`·`goodLuckIndex`·`goodLuckCount`·`lifeCycles` 가 모두 같은 첫 쌍을 찾는다. 찾은 쌍마다 `computeAxes` 를 부른다. 따로 `luckStartBandOf` 를 0·3·4·6·7·10 으로 부른다.
- 관측 결과: 그런 쌍이 하나 이상 있다(없으면 TC 실패, N절 5). 찾은 첫 쌍에서 `{ e2: computeAxes(a).e2.value, e3: computeAxes(a).e3.value }` 와 b 의 같은 쌍이 다르다. `luckStartBandOf` 가 차례로 `early`·`early`·`mid`·`mid`·`late`·`late` 다.

### TC-e2-e3-54-23-005 성별을 넣지 않은 입력의 E2·E3 근거는 생애 주기 수뿐이고 그 값만으로 판정이 정해진다
verifies: AC-e2-e3-54-23-005; oracle: integration

- 전제: 성별 없는 입력 P2·P4·`withoutGender(P5)`·`withoutGender(P6)` 와 구간 픽스처 B 의 성별 없는 셋.
- 동작: 입력마다 `ind = computeTimingIndicators(input)`, `computeAxes(input)` 를 부른다. 같은 생년월일의 생애 주기 수 `c = lifeCyclesOf(생년월일)` 로 테스트 안에서 ADR-0026 2.2·2.3 의 성별 없음 식을 다시 계산한다: `peak` = c 가운데 가장 큰 값의 첫 순번, 기대 구간 = `['early', 'mid', 'late'][peak]`, 기대 E3 원값 = `clamp(clamp((c[2] − c[0]) / 4, −2, 2) × E2_E3_SCALE, −2, 2)`, 기대 E2 원값 = `clamp((1 − 2 × (peak / 2)) × 2 × E2_E3_SCALE, −2, 2)`.
- 관측 결과: `ind.saju` 가 null 이고 `ind.lifeCycles` 가 c, `ind.peakCycle` 이 `peak` 다. `computeAxes(input).e2.basis`·`.e3.basis` 의 키가 정확히 `lifeCycles` 하나다. E2 구간·E2 원값·E3 원값이 기대값과 같다(부동소수는 1e-9 안). `lifeCyclesOf('1990-05-17')` 이 `[5, 8, 1]` 이고 P2 의 E2 구간이 `mid` 다. P2 의 E2·E3 판정 값이 P1(성별만 다른 같은 생년월일)의 판정 값과 상관없이 위 식의 값이다.

### TC-e2-e3-54-23-006 출생 시각이 없는 입력도 오류 없이 판정되고 기본 처리 값이 바꾸기 전과 같다
verifies: AC-e2-e3-54-23-006; oracle: golden

- 전제: 골든 `birth-time-default.json`. 그 파일의 입력 목록이 비어 있지 않고 성별 있음·없음을 모두 담는지 먼저 단언한다.
- 동작: 골든의 입력마다 `computeTimingIndicators(input)`·`computeAxes(input)`·`typeSnapshot(input, 'ko', R0)` 를 부른다.
- 관측 결과: 어느 호출도 throw 하지 않고 E2·E3 원값이 −2~+2 의 유한한 수이며 E2 구간이 셋 가운데 하나다. 성별 있는 입력의 `ind.saju.luckStartAge`·`ind.saju.luckDirection` 이 골든의 대운수·순역행과 같다(순역행 표기가 다르면 골든 쪽 값을 `forward`·`backward` 로 옮기는 대응을 테스트 안에 적는다). 성별 없는 입력은 골든이 `null` 이고 `ind.saju` 도 null 이다.

### TC-e2-e3-54-23-007 소축 ID 19개와 유형 키 32개가 바꾸기 전과 같다
verifies: AC-e2-e3-54-23-007; oracle: golden; baseline: green

- 전제: 골든 `axes-keys.json`.
- 동작: 지금 판의 `SUB_AXIS_IDS`·`TYPE_KEYS` 를 읽어 골든 목록과 집합으로 견준다.
- 관측 결과: `SUB_AXIS_IDS` 길이가 19 이고 중복이 없으며 집합이 골든과 같다(더한 것·빠진 것 0). `TYPE_KEYS` 길이가 32 이고 중복이 없으며 집합이 골든과 같다. `SUB_AXIS_IDS` 가 `E2`·`E3` 를 담는다. 골든 머리의 `source_commit` 이 epic root 가 갈라진 main 커밋이다.

### TC-e2-e3-54-23-013 설계 스펙 문서의 E2·E3 정의 블록이 코드와 같고 그 절에 현재 국면 입력 문장이 없다
verifies: AC-e2-e3-54-23-012; oracle: integration

- 전제: `TIMING_SPEC_DOC_PATH` 가 Source 저장소 상대 경로이고 그 파일이 checkout 에 있다(먼저 단언, ADR-0028 7절 전제). 「그 절」 은 표지 `<!-- timing-axis-spec:begin -->` 을 담은 절이고 범위는 표지 바로 앞 마크다운 제목줄부터 같거나 높은 단계의 다음 제목줄 앞까지다.
- 동작: `readTimingSpecBlock(TIMING_SPEC_DOC_PATH)` 를 부른다. 그 절의 텍스트(코드 블록 포함)를 읽는다. 성별 있는 입력 P1 과 성별 없는 입력 P2 로 `judgeE2(computeTimingIndicators(x)).basis` 를 부른다. `luckStartBandOf` 를 각 구간 경계 양옆 값으로 부른다. 성별 있는 지표에서 `timingScore` 가 `TIMING_BAND_CUTS.withGender[0]` 바로 아래·같음, `[1]` 바로 아래·같음이 되게 만든 지표 넷(테스트가 `goodLuckIndex`·`luckStartBand`·`lifeCycles` 를 골라 만든다. 정확히 같은 값을 만들 수 없으면 경계 양옆에서 가장 가까운 둘)으로 `judgeE2` 를 부른다.
- 관측 결과: 블록이 null 이 아니고 `TIMING_AXIS_SPEC` 와 깊은 비교로 같다. `TIMING_AXIS_SPEC.bandCutsWithGender` 가 `TIMING_BAND_CUTS.withGender` 와, `.scale` 이 `E2_E3_SCALE` 와 같다. `inputs.withGender` 집합이 P1 basis 의 키 집합과, `inputs.withoutGender` 가 P2 basis 의 키 집합과 같다. `luckStartBandOf` 결과가 `luckStartBandAges` 범위와 맞다. 경계 아래 지표는 아래 구간, 경계 이상 지표는 위 구간이다. 그 절의 텍스트에 `현재 국면`·`세운`·`개인년`·`개인 년`·`지금 대운`·`현재 대운` 이 0번 나온다.

### TC-e2-e3-54-23-033 604명 표본을 세 기준 시각으로 돌리면 유형이 바뀐 사람이 0명이다
verifies: AC-e2-e3-54-23-027, NFR-e2-e3-54-23-01; oracle: integration

- 측정 방법: `sample = syntheticSample604()` 의 길이가 604 이고 id 가 서로 다른지 먼저 단언한다. `countTypeChanges(sample, BOUNDARY_REFERENCE_TIMES)` 와 `countTypeChanges(sample.map(s => ({ id: s.id, input: withoutGender(s.input) })), BOUNDARY_REFERENCE_TIMES)` 를 부른다. 거짓 통과를 막으려고 표본 앞 20명의 `buildResultReading(input, 'ko', t)` 올해 운세 칸이 세 시각 가운데 둘 이상에서 다른 사람이 하나 이상 있는지 먼저 단언한다. 따로 `typeSnapshot(sample[0].input, 'ko', t)` 의 `typeKey` 가 `TYPE_KEYS` 안에 있는지 본다. 이 파일은 `test/acceptance`·`integration_test/acceptance` 아래에 있어 CIC-0002 에서 돈다.
- 기준값: 두 호출 모두 `changed` 가 빈 목록(0명)이다. 0이 아니면 실패 메시지에 바뀐 id 와 세 시각의 유형 키를 싣는다. 시험 시간 제한은 파일 안에서 정한다(4절).

### TC-e2-e3-54-23-034 성별을 넣은 집단과 지운 집단에서 각각 유형 키 32개가 나온다
verifies: AC-e2-e3-54-23-028, NFR-e2-e3-54-23-02; oracle: integration

- 측정 방법: `sample = syntheticSample604()`. 모든 입력에 성별이 있는지, `withoutGender` 를 거친 입력에 성별이 없고 생년월일·출생 시각·출생지가 그대로인지 먼저 단언한다. `distinctTypeKeys(sample)` 와 `distinctTypeKeys(sample.map(s => ({ input: withoutGender(s.input) })))` 를 부른다. 이 파일은 CIC-0002 에서 돈다.
- 기준값: 두 집합 모두 크기가 32 이고 `TYPE_KEYS` 와 같은 집합이다. 모자라면 실패 메시지에 빠진 유형 키를 싣는다. 유형 키별 인원은 실패 여부와 상관없이 시험 출력에 남긴다(PRD 5절, 쏠림은 기준이 아니다).
