<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: newyear-tojeong-ddi
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
implements: []
tested-by: []
authors: []
decided-by: [ADR-0072]
input-docs:
  - .planning/epics/newyear-tojeong-ddi/brief.md
  - .planning/epics/newyear-tojeong-ddi/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: 토정비결·띠 계산과 신년 글의 인터페이스 스텁, 세 수 표, Source 확인

## 1. 목적

ADR-0072 6절의 새 심볼을 스텁으로 세운다. 그래야 인수 시험(TASK-0d)이 컴파일되고 assertion 으로 실패한다. ADR-0072 N절이 첫 task 에 넘긴 Source 확인 셋과 세 수 표(태세수·월건수·일진수) 맞추기도 이 task 가 한다. 인수 시험의 고정값(TASK-0d)과 엔진 셈(TASK-1)이 같은 표를 쓰게 하려는 것이다.

- 연결되는 brief 능력: REQ-newyear-tojeong-ddi-001~005 의 인터페이스 바닥.
- 끝나면: 인수 시험이 새 심볼을 import 해도 타입 검사와 CIC-0001 이 green 이다. 셈 함수와 글 조회 함수는 아직 스텁이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정)
  - `packages/engines/src/calendar/lunar.ts`: ADR 6절의 타입과 `SUPPORTED_YEAR_RANGE`(1940~2030 실제값), `LunarMonthInfo`, `LUNAR_YEAR_TABLE`(빈 표 스텁), `solarToLunar`·`lunarToSolar`·`lunarMonthDays`(null 을 돌려주는 스텁). `LunarDate`·`SolarDate` 는 기존 `packages/engines/src/lunar/index.ts` 의 같은 꼴 타입을 다시 내보낸다.
  - `packages/engines/src/calendar/ganji.ts`: `Ganji` 타입, `yearGanji`·`monthGanji`·`dayGanji` 스텁.
  - `packages/engines/src/newyear/tojeong.ts`: ADR 6절 타입 전부, `ALL_GUA_KEYS`(144개 실제값), `TAESE_NUMBER`·`WOLGEON_NUMBER`·`ILJIN_NUMBER`(아래 세 수 표 실제값), `computeTojeongGua` 스텁(`{ ok: false, error: 'invalid_date' }`).
  - `packages/engines/src/newyear/ddi.ts`: ADR 6절 타입 전부, `DDI_NAMES`(쥐·소·호랑이·토끼·용·뱀·말·양·원숭이·닭·개·돼지 실제값), `SAMJAE_TABLE`(빈 표 스텁), `samjaeStage` 스텁(`'none'`), `computeDdi` 스텁(`{ ok: false, error: 'invalid_date' }`).
  - `packages/engines/src/index.ts`: 새 모듈 내보내기. 이름 겹침 처리는 N절 기본 갈래를 따른다.
  - `packages/narrate/src/newyear/`: `readings.ts`(ADR 6절 타입·상수·함수 스텁), 상괘별 `tojeong-1.ts`~`tojeong-8.ts`(빈 기록 스텁). `readings.ts` 가 여덟 파일을 모아 `TOJEONG_READINGS` 를 만들게 미리 엮는다. 뒤 task 가 자기 상괘 파일만 채우면 되게 하려는 것이다. `TojeongReading` 타입은 순환 import 를 피해 `newyear/types.ts` 같은 따로 된 파일에 두어도 된다.
  - `packages/narrate/src/index.ts`: `export * from './newyear/readings'`.
  - export 존재 시험 `apps/web/test-support/__tests__/adr-0072-exports.test.ts`(선례 `adr-0033-exports.test.ts` 꼴).
  - 확인 기록 `.planning/epics/newyear-tojeong-ddi/impl/TASK-0a.md`.
- 세 수 표: ADR-0072 2절 3 대로 두 출처 이상으로 맞춰 60 간지 키 상수로 펼쳐 커밋한다. 출처가 어긋나는 간지는 테스트 계획 1절 「세 수 표」 규칙 2·3(세계일보 공개 예시와 맞는 쪽, 그다음 출처 가운데 많은 쪽)으로 고른다. 출처 이름·URL, 어긋난 간지, 고른 쪽을 `tojeong.ts` 머리 주석과 `impl/TASK-0a.md` 에 적는다. `impl/TASK-0a.md` 에는 세 표의 60 간지 값도 표로 적는다. TASK-0d 가 그 출처에서 고정값을 옮길 때 같은 판단을 쓰게 하려는 것이다.
- 스텁 규칙: 셈 함수·글 조회 함수·`SAMJAE_TABLE`·`LUNAR_YEAR_TABLE`·글 상수는 타입 기본값(빈 표·빈 문자열·오류 결과)이다. 실제값을 넣는 상수는 `SUPPORTED_YEAR_RANGE`·`ALL_GUA_KEYS`·`DDI_NAMES`·세 수 표 넷뿐이다. 스텁 함수도 던지지 않는다.
- 명시적 제외: 인수 시험(`test/acceptance/`, QA 소유, TASK-0d). 음력 표·간지·괘·띠·삼재 셈(TASK-1). 신년 글(TASK-2·3). 화면·이벤트(PRD 6절 다음 증분).
- 건드리면 회귀 나는 것: 기존 `packages/engines/src/lunar/`(사주·음력 입력이 쓴다), `SOLAR_TERM_TABLE` 과 그 시험, `listYearFortuneTexts` 와 fortune-calendar 시험. 이 task 는 이것들의 동작을 바꾸지 않는다.

## 3. 의존성

- 선행 task: 없음.
- 외부 자원·결정: 세 수 표의 공개 출처 둘 이상과 세계일보 공개 예시(https://www.segye.com/newsView/20060927000592). 네트워크로 읽는다.

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다. 테스트 명령은 `corepack pnpm test --exclude '**/acceptance/**'` 로 인수 시험을 CI 필수 체크에서 뺀다(plan-infra-07).
- [ ] V2: `apps/web/test-support/__tests__/adr-0072-exports.test.ts` 가 green 이다. ADR-0072 6절의 값 심볼이 `@crossfate/engines`·`@crossfate/narrate` 에서 모두 export 되는지 본다. null 을 돌려주는 음력 변환 셋은 모듈 경로 `packages/engines/src/calendar/lunar.ts` 에서 본다(N절). 같은 시험이 `SUPPORTED_YEAR_RANGE` 가 `{ min: 1940, max: 2030 }` 이고 `ALL_GUA_KEYS` 가 겹치지 않는 144개이며 `DDI_NAMES` 가 위 열두 이름 순서인지 본다.
- [ ] V3: 같은 시험이 `TAESE_NUMBER`·`WOLGEON_NUMBER`·`ILJIN_NUMBER` 의 키가 각각 60 간지 label(갑자~계해) 60개와 같고 값이 모두 양의 정수인지 본다. `tojeong.ts` 머리 주석에 출처 둘 이상의 이름과 URL 이 있다.
- [ ] V4: `impl/TASK-0a.md` 에 다섯 가지가 있다. ADR-0072 N절 확인 (1)·(2)·(3)의 답(파일 경로·범위 포함), 세 수 표의 출처와 60 간지 값 표, 어긋난 간지와 고른 쪽, 기존 심볼과 이름이 겹친 곳과 처리, ADR 6절과 다른 경로의 실제 경로 표.
- [ ] V5: `git diff --stat epic/newyear-tojeong-ddi...HEAD` 에 `test/acceptance/`·`integration_test/acceptance/`·`.github/`·`apps/web/app/`·`apps/web/components/` 경로가 0개다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- 기본 갈래(이름 겹침): `packages/engines/src/index.ts` 는 이미 `export * from "./lunar"` 로 던지는 `solarToLunar`·`lunarToSolar` 와 `LunarDate`·`SolarDate` 를 내보낸다. 그래서 `calendar/lunar.ts` 를 `export *` 하지 않는다. 새 이름(`SUPPORTED_YEAR_RANGE`·`LUNAR_YEAR_TABLE`·`lunarMonthDays`·`LunarMonthInfo`)만 이름을 들어 내보낸다. null 을 돌려주는 두 변환은 모듈 안에 ADR 이름 그대로 두고 `newyear/` 가 상대 경로로 import 한다. 인수 시험은 두 변환을 부르지 않는다(테스트 계획 2절). 처리는 `impl/TASK-0a.md` 「판정 요약」 에 적는다(ADR-0072 N절 (1)).
- 기본 갈래(ganji 이름): 기존 `saju/ganzhi` 의 `Stem`·`Branch` 와 이름이 겹치면 새 모듈 쪽은 ADR 이름(`Ganji`·`yearGanji` 등)을 지키고 index 에서 겹치는 이름만 뺀다. 그 사실을 「판정 요약」 에 적는다.
- 기본 갈래(세 수 표 출처): 출처가 둘 이하의 간지에서만 갈리면 규칙 2·3 으로 고르고 적는다(테스트 계획 1절). 같은 수로 갈려 고를 수 없는 간지가 셋 이상이면 ADR-0072 N절 「상류 확인 요청」 1 이라 `spec_gap` 으로 멈춘다. 공개 출처에 하나도 닿지 못해도 값을 지어내지 않고 `spec_gap` 으로 멈춘다(sdlc-plan 처리 절차 6, 워커는 값을 지어내지 않는다).
- 기본 갈래(비인수 시험 위치): ADR 6절은 `packages/engines/test/` 를 적었지만 이 저장소 engines 시험은 `src/**/__tests__/` 에 있다. 이 task 와 TASK-1 은 `src/**/__tests__/` 를 쓴다.
- Source 확인 (1)~(3) 의 계획 시점 답은 `context/TASK-0a.md` 5절에 있다. 워커는 그 답이 지금 Source 와 같은지 다시 보고 적는다.
