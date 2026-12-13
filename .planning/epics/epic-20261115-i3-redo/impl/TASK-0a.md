# impl/TASK-0a — 사주 규칙 대조표, ADR-0063 심볼, 바꾸기 전 기준

## 판정 요약

- 결과: 대조표와 바꾸기 전 기준을 커밋했다. task 멈춤 조건 (1)에 걸려 `spec_gap` 으로 멈춘다. PR 은 열지 않는다.
- 멈춘 까닭: 고칠 판정으로 정한 `axis:B2` 를 궁합 M5 축이 읽는다.
  - `packages/match` 의 `MATCH_AXES` 에서 M5 의 sources 는 B1·B2·B3 이다.
  - 그래서 B2 사주 규칙을 고치면 궁합 판정 값도 바뀐다. REQ-005(궁합은 바뀌지 않는다)와 맞지 않는다.
  - 기계 신호: `judgment-fixtures.test.ts` 「지금 대조표에서 고친 소축은 궁합 6축 sources 와 겹치지 않는다」 가 `['B2']` 로 실패한다. 이 시험은 일부러 고치지 않았다.
- 사람이 정할 것(셋 중 하나):
  1. 궁합 변화를 허용하고 REQ-005 를 고친다.
  2. 다른 방법을 고른다(예: B2 를 대상에서 빼고 이 증분을 대상 0개로 닫는다).
  3. 궁합이 읽지 않는 B4·D3 만 고친다. 다만 지금 두 행은 문헌이 없다.
- 판정 코드 diff 는 없다. `packages/engines`·`axes`·`match`, narrate 의 `src/audit` 밖은 건드리지 않았다.

## 6. 자가검증 기록

### 대조표 요약 (ADR-0063 2.1·context 4절)

- 범위 안 15행: `axis:A1`~`A4`·`domain:A`, `axis:B1`~`B4`·`domain:B`, `axis:D1`~`D4`·`domain:D`.
- 판정 값의 정의:
  - 소축 행은 `packages/axes/src/verdict.ts` 의 `judge(axis, [사주 점수]).direction` 이다. 점수 0 이면 null.
  - 영역 행은 그 영역 사주 소축 점수의 평균이다. 0 이상이면 positive. 화면 쪽 대응은 `profile.ts` 의 `domainAverage` 와 `domainCopy` 다.
  - 계산 함수는 `packages/narrate/src/audit/saju-judgment.ts` 의 `sajuScoresOf`·`sajuJudgmentValueOf` 다.
- `codeRule`: 모든 행이 `packages/axes/src/rules/saju.ts` 를 가리킨다.
  - 소축 행 심볼은 `["SAJU_RULES.<id>", "diff"]` 다.
  - 영역 행은 그 영역 소축 넷의 `SAJU_RULES.<id>` 와 `diff` 를 모두 적는다.
- 문헌: `axis:B2` 한 행만 정했다.
  - 『연해자평』 위키문헌 판(淵海子平大全, 2026-12-13 읽음, 판에 미완성·출처 미확인 표지 있음).
  - 근거 구절: 「偏財主人慷慨、不甚吝財」, 「蓋印綬畏財，主人括囊」.
  - 규칙(세는 방법은 자체 해석): 연간·월간·시간과 네 지지, 일곱 자리에서 편재와 정인을 센다. 편재가 많으면 positive, 정인이 많으면 negative, 같으면 판정 없음.
  - 판정: `mismatch`. 지금 코드는 편재+식상 대 정재+인성으로 가른다.
- 나머지 14행은 `none` 이다.
  - 재물: 자평진전 위키문헌 404. 연해자평 B4 구절 「日下時中有財官，先貧後富」 는 견줄 수 없다. 적천수는 부와 빈만 가른다.
  - 성격: koreascholar 논문은 유료 벽, koreascience PDF 는 풀리지 않았다. 연해자평 상관 「傲物氣高」 는 A 행에 맞지 않는다.
  - 사업: 자평진전 404, 연해자평에 맞는 대목이 없다.
- 개수: `mismatch` 1, `match` 0, `none` 14. 반대로 표시한 문장 0.
- 목록:
  - `TARGET_SYSTEMS` = `FIXED_SYSTEMS` = `["axis:B2"]`.
  - `DEPENDENT_SYSTEMS` = `["domain:B"]`.
  - `TARGET_TRAIT_AXES` = `[]`. 성격 대상이 없어 AC-001·AC-007 은 서지 않는다. `fixtureWithTargetReaction()` 은 null 을 낸다.
- `fixedSystems` 를 넓혔다. `mismatch` 행과, 문헌 행 가운데 반대 문장이 하나라도 있는 행이 고정 대상이다.

### 범위 밖 판정의 `inputsFrom` (멈춤 근거)

- 궁합: M5 가 B1·B2·B3 을 읽는다. 고칠 판정 B2 가 든다. 멈춤 조건 (1).
- 연·주 운세와 다른 칸: B2 를 읽는 곳을 찾지 못했다.

### 이름 대응 (ADR 이름 → 코드 이름)

- 골든: ADR 의 `inputId`·`expected` 는 `JudgmentGoldenCase` 의 `id`·`expectedValue` 다. 기존 이름을 두고 doc 주석으로 잇는다. `basis: "saju"` 칸을 더했다.
- 회귀 기준: ADR 의 `fixtures`·`compat` 는 파일의 `snapshots`·`compat`(언어별) 다. `readRegressionBase` 가 `RegressionBase` 로 풀며 ko 쪽을 `fixtures`·`compat` 로 낸다.

### 기준 커밋과 기준 시각

- `JUDGMENT_BASE_COMMIT` = `92f6902adac9c825443cafd48a1276a97faa33e2`(40자).
- 기준 시각을 둘로 나눴다.
  - `REGRESSION_REFERENCE_TEXT` 는 `2026-11-17T00:00:00+09:00` 그대로다. 소유형 기준과 다른 에픽 인수 시험이 함께 쓴다.
  - 새 `JUDGMENT_REFERENCE_TEXT`·`JUDGMENT_REFERENCE_TIME` = `2026-12-13T00:00:00+09:00`. 이 에픽 판정 기준이 쓴다.

### 골든 4건 (모두 `axis:B2`, 손 계산과 엔진 기둥 일치)

| id | 입력 | 편재·정인 | 기대 |
|---|---|---|---|
| `b2-pos-above-1990-0520` | 1990-05-20 14:00 | 1·0 | positive, 경계 위 |
| `b2-pos-1990-0519-0800` | 1990-05-19 08:00 | 2·0 | positive |
| `b2-neg-below-1990-0519-2200` | 1990-05-19 22:00 | 0·1 | negative, 경계 아래 |
| `b2-neg-1990-0115-0200` | 1990-01-15 02:00 | 0·3 | negative |

- 날짜는 12절 절입일에서 하루 넘게 떨어지게 골랐다. 기존 시험이 절입 근처 입력을 막는다.

### 옛 결과 L (`legacy-judgment-results.json`)

- `legacy-judgment-1`: `b2-neg-below-1990-0519-2200`, 바꾸기 전 `B2_positive`. 사주 값이 기대와 달라 (가) 로 골랐다.
- `legacy-judgment-2`: `b2-pos-above-1990-0520`, 바꾸기 전 `B2_positive`. (다) 경우다.

### ADR-0063 심볼 상태

- 모두 실물이다. 스텁 없음. `adr-0063-exports.test.ts` 가 표로 고정한다.
- `saju-judgment` 는 narrate `index.ts` 로 내보내지 않는다. index 를 고치면 덤프 가드가 판정 코드 변경으로 본다. apps/web 은 상대 경로로 가져온다(`subtype-regression.ts` 선례).

### V 확인

- V1: 보호 경로(`test/acceptance`·`integration_test/acceptance`·`.github`) diff 없음.
- V2: 판정 코드 diff 없음. 결과 시험과 `adr-0063-exports` 시험 통과.
- V3: `judgment-audit`·test-support 시험 통과, 건너뜀 0. 예외는 위 궁합 겹침 시험 1건(멈춤 신호).
- V4:
  - 덤프를 두 번 돌려 같은 출력을 얻었다. 다시 덤프한 뒤 `git status` 가 깨끗했다.
  - `packages/match` 를 고치면 가드가 1 로 끝났다. 그 편집은 되돌렸다.
  - `referenceTime` 2026-12-13, `compat` 키는 짝 아이디와 같고 각 6축, L 은 2행.
- V5: 이 기록.

### 게이트 (`aic-gate-verify run`, 트리 8c49cea0)

- typecheck·lint 통과.
- 실패 2건:
  1. 궁합 겹침 시험 `['B2']`. 멈춤 조건 (1)의 신호라 의도한 실패다.
  2. `release:build` 가 「빌드 실패: GA4_MEASUREMENT_ID 가 비었다」 로 실패. 환경 문제다. three-js-bucket TASK-0a 에도 같은 기록이 있다.

### ci.yml 질문

- `.github/workflows/ci.yml` 45~55행 CIC-0001 `run` 단계는 install·test·typecheck·lint·build 다. `release:build` 는 없다.
- `scripts/release/build-env.mjs` 와 `measurement-id-check.ts` 는 있다. 로컬 `release:build` 만 GA4 값이 비어 실패한다.
- ci.yml 은 고치지 않았다.

## N. Notes

- TASK-1 주의: `domain:B` 의 codeRule 에 `SAJU_RULES.B2` 가 든다.
  - 규칙 원문 시험(`rule source of unverifiable rows equals base`)은 FIXED 행만 뺀다.
  - B2 를 고치면 `domain:B` 원문도 달라져 이 시험이 실패한다.
  - ADR 2.5 는 의존 행도 규칙 원문이 같아야 한다고 적는다. 의존 행을 어떻게 다룰지 TASK-1 전에 정해야 한다.
- 시험 도구 제약 기록: 이 세션에서 vitest 직접 실행·`diff`·`cmp` 가 막혀 모든 시험은 `aic-gate-verify --only` 로 돌렸다.
