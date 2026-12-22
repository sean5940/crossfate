# TASK-4 정본 사본

워커는 Product 를 읽지 못한다. 이 task 가 따르는 원문은 아래에 있다.

- 테스트 계획 원본: product/epics/reading-accuracy-fix/test-plan.md (git_blob e7fd55b334c04dc8c49ace91f33c3420a875b949). 이 판에서 바뀐 1절 비교 규칙과 TC-002·010 은 아래 1절에 그대로 옮겼다. 나머지 TC(009·016 포함)는 `context/TASK-0d.md` 2절 사본과 같다. 테스트 계획 5절 회귀 보존은 `context/TASK-0d.md` 3절이다.
- ADR-0073 원본: product/decisions/adr/0073-timing-sign-and-calc-fixes.md (git_blob 08620107623ea5c062ffb1bf5c7f9aeeb211fd6f). 새 2.12 는 아래 2절에 옮겼다. 다른 절은 `context/TASK-0a.md` 2절이다.
- 질문 원본: product/epics/reading-accuracy-fix/questions.md (git_blob c68432d2f63df070ab6b0972a5280ab44ff3fcc1). Q-02·Q-03 은 아래 3절이다.
- 실제 이름: 태국 요일 키(`wedNight` 등)·천간 한글·CLI 꼴은 `context/TASK-0d.md` 0절이다.

## 1. 테스트 계획 사본(바뀐 곳)

### 1절 「덤프와 견주는 비교 규칙」(Q-reading-accuracy-fix-02 답대로, ADR-0073 2.12)

- 덤프는 맥(arm64)에서 뽑고 CI 는 Linux x64 에서 돈다. 그래서 덤프의 부동소수 값(`samples[].e2`·`subAxes`, `moonTimes[].sun`·`moon`·`asc`)은 차이의 절댓값이 `1e-9` 이하이면 같은 값으로 본다. `Object.is` 로 견주지 않는다. 한도 `1e-9` 는 시험 파일에 숫자 상수로 적는다. 각도는 원 위의 거리 `min(|a − b|, 360 − |a − b|)` 로 잰다.
- 정수·글자 값(유형 키, 태국 요일 키, 십신, 시기 제목 방향, 문장 코드, 유형 페이지 주소, 별자리 번호)은 덤프와 완전 일치로 견준다.
- 같은 기계 안의 비교(TC-reading-accuracy-fix-012 두 프로세스, TC-reading-accuracy-fix-013 재생성 두 번)는 바이트 비교를 유지한다.
- 실패 메시지에는 한도를 넘은 첫 표본(시각)과 두 값, 차이를 적는다.

### TC-reading-accuracy-fix-002 표본마다 E2 축 값이 바꾸기 전과 같다
verifies: AC-reading-accuracy-fix-001; oracle: integration; baseline: green

- 전제: 점검 표본과 바꾸기 전 덤프의 `samples[].e2`.
- 동작: 표본마다 새 빌드로 E2 원값(`judgeE2(...).value`, 결과 `subAxes.E2`)을 얻는다.
- 관측 결과: 1,200건 모두 새 빌드 E2 원값과 바꾸기 전 덤프 `e2` 의 차이 절댓값이 `1e-9` 이하다(1절 비교 규칙). 부호(양·0·음)도 1,200건 모두 같다.

### TC-reading-accuracy-fix-010 기준 시각의 태양 황경과 상승궁이 바꾸기 전과 같다
verifies: AC-reading-accuracy-fix-005; oracle: integration; baseline: green

- 전제: 2.2 의 기준 시각과 바꾸기 전 덤프의 `moonTimes[].sun`·`asc`.
- 동작: 시각마다 `sunLongitudeAt(utc)`·`ascendantAt(utc, 37.5665, 126.978)` 를 부른다.
- 관측 결과:
  - 모든 시각에서 태양 황경과 상승궁 황경이 덤프 `sun`·`asc` 와 원 위의 거리로 `1e-9` 도 이하로 차이 난다(1절 비교 규칙).
  - 맥 arm64 와 Linux x64(CIC-0002) 두 환경에서 모두 통과한다. 실측 끝자리 차이(1936-09-19T12:12Z 상승궁 약 1e-14 도, Q-reading-accuracy-fix-02)는 한도 안이다.

### 지금 시험의 자리(Source 에서 확인, 2026-12-22)

- TC-002: `test/acceptance/reading-accuracy-fix/timing.test.ts` 96행. `Object.is(judged, base) && Object.is(E2, base)` 를 한도 비교와 부호 비교로 바꾼다. 「덤프의 시각이 기준 시각과 같다」 같은 다른 단언은 그대로 둔다.
- TC-010: `test/acceptance/reading-accuracy-fix/sky.test.ts` 62행. `Object.is(actual.sun, sun) && Object.is(actual.asc, asc)` 를 원 위의 거리 한도 비교로 바꾼다. 56~58행의 시각 목록 비교(정수 ms)는 그대로 둔다.

## 2. ADR-0073 2.12 사본(그대로)

### 2.12 바꾸기 전 덤프와 견주는 값의 비교 규칙(Q-reading-accuracy-fix-02 답대로)

- 바꾸기 전 덤프(2.7)는 한 기계(맥 arm64)에서 뽑고 CI 는 다른 CPU(Linux x64)에서 돈다. 같은 계산식·상수라도 부동소수 끝자리가 갈린다. 실측 차이는 상승궁 한 시각에서 약 1e-14 도였다(Q-reading-accuracy-fix-02).
- 그래서 덤프의 부동소수 값은 차이의 절댓값이 1e-9 이하이면 같은 값으로 본다. `Object.is` 로 견주지 않는다. 대상은 덤프의 `moonTimes[].sun`·`moon`·`asc`(도), `samples[].e2`·`subAxes`(축 값)다. 한도 1e-9 는 시험 파일에 숫자로 적는다. 6절에 새 도움 함수를 더하지 않는다.
- 계산식·상수가 바뀌면 차이가 이 한도를 크게 넘는다(달 황경 고침은 평균 1.12도, 부호 뜻 표는 축 값의 부호를 바꾼다). 그래서 회귀는 그대로 잡는다.
- 정수·글자 값은 완전 일치를 유지한다. 유형 키, 태국 요일 키, 십신, 시기 제목 방향, 문장 코드, 유형 페이지 주소, 별자리 번호가 그렇다.
- 이것은 PRD 의 「바꾸기 전 빌드와 같다」(AC-reading-accuracy-fix-001·005)를 부동소수 표현의 정밀도 안에서 읽은 것이다. 시험할 기준이나 PRD 문장을 바꾸지 않는다.
- 같은 기계에서 도는 비교는 바이트 비교를 유지한다. 두 프로세스 결정성(2.9, AC-reading-accuracy-fix-006)과 재생성 두 번 비교(2.6, AC-reading-accuracy-fix-007)가 그렇다. 커밋된 생성 파일과 CI 의 `--check` 비교는 기계가 다르다. 그 위험은 3절 Risks 표가 다룬다.

## 3. 질문 원문 요지

- Q-reading-accuracy-fix-02 [S3:qa]: TC-010 이 맥에서는 통과하고 CI(Linux x64, PR #1042 실행 50970062506)에서는 실패한다. 1936-09-19T12:12Z 상승궁이 덤프 56.13365974727046, CI 56.13365974727045 다. 답(2026-12-22T13:30:07 선조치, 추천안): 차이 1e-9 이하로 견주고 같은 덤프와 부동소수를 `Object.is` 로 견주는 다른 TC 도 함께 고친다. 정수·글자 값은 완전 일치를 유지한다.
- Q-reading-accuracy-fix-03 [S4a] (나)와 추천안 가운데 이 task 몫(그대로): 「TASK-2 V1 은 전체 인수 시험 실패 0 을 요구하는데 에픽 시작 커밋 `1d9abb11` 에서 이미 68건이 실패한다. main CI(실행 50964316715)도 68건 실패다. … TASK-2 V1 은 「`1d9abb11` 에서 통과하던 시험의 새 실패 0, 건너뜀이 늘지 않음, 그 커밋에서도 실패하던 시험은 이름과 앞뒤 실패 이유를 PR 에 목록으로 남김」 으로 고친다. 원래 실패하던 시험은 지우거나 건너뛰지 않고 discoveries.md 에 다음 증분 일감으로 적는다. 그 가운데 epic-20261116 TC-004·i2 TC-006·i3 TC-003 은 이번 변경으로 더 앞 단언에서 멈추므로 기준 파일을 다시 뽑은 뒤 실패 자리가 `1d9abb11` 과 같은지 본다. Q-reading-accuracy-fix-02 로 바뀌는 TC-010 시험 파일도 TASK-2 가 고치게 하고 V3 의 막는 경로에서 그 파일만 뺀다」
- 이 계획의 읽기: TASK-2 는 본문이 박제라 고치지 않고 dropped 로 두었다. 이 task(TASK-4)가 그 자리다. discoveries.md 대신 구현 문서 `impl/TASK-4.md` 의 실패 표에 적는다. Product 와 다른 에픽 파일은 워커 쓰기 범위 밖이다. Q-02 답의 「다른 TC」 는 TC-002 하나다. TC-005·007·009·011 은 십신·요일 키·주소·유형 키라 완전 일치를 유지한다(테스트 계획 N절).

## 4. 바뀌어도 되는 값과 바뀌면 회귀인 값

`context/TASK-3.md` 2절 표와 같다.
