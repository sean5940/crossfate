<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: manse-daily-taekil
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0071]
input-docs:
  - .planning/epics/manse-daily-taekil/brief.md
  - .planning/epics/manse-daily-taekil/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: 만세력·일진·택일 인터페이스 스텁과 KASI 음력 수집 스크립트

## 1. 목적

ADR-0071 6절의 공개 시그니처를 스텁으로 먼저 머지한다. QA 가 이 스텁만 보고 인수 시험(TASK-0d)을 쓴다. ADR N절이 TASK-0a 에 넘긴 확인 항목을 Source 에서 확인해 기록한다. 공개 기준값 고정 파일을 사람이 받을 스크립트도 둔다.

- 연결되는 brief 능력 (Capability): REQ-manse-daily-taekil-001~004 의 계산 입구(만세력·오늘의 일진·택일·글 표)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: QA 가 `packages/engines/src/date-tools` 의 이름으로 인수 시험을 컴파일할 수 있다. 사람이 Keychain 키로 2027년과 기준 표본 달의 천문연 음력 날짜를 받아 고정 파일로 올릴 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 파일 `packages/engines/src/lunar/types.ts`·`lunar/solar-to-lunar.ts`(기존 `lunar/index.ts` 를 감싸는 층. `context/TASK-0a.md` 3절)
  - 새 파일 `packages/engines/src/manse/types.ts`·`manse/table.ts`·`iljin/daily.ts`·`taekil/pick.ts`·`manse-texts/index.ts`·`date-tools.ts`
  - 새 시험 `packages/engines/src/manse/__tests__/date-tools-exports.test.ts`
  - `packages/engines/package.json` 의 `exports` 에 `"./date-tools": "./src/date-tools.ts"` 한 줄(ADR-0071 2절 7 의 유일한 예외)
  - 새 스크립트 `apps/web/scripts/fetch-kasi-lunar-days.ts` 와 그 파서 시험(`context/TASK-0a.md` 4절)
  - 구현 문서 `.planning/epics/manse-daily-taekil/impl/TASK-0a.md`
- 스텁 규칙: 시그니처는 ADR 6절을 Source 의 실제 타입에 맞춘다(한글 `Stem`·`Branch`·`TenGod`·`Element`, 기존 `LunarDate` 재내보내기, 새 `DateKey`). 함수와 글은 `context/TASK-0a.md` 6절 기본값을 돌려준다. ADR 이 값을 정한 상수(`TAEKIL_MAX_PICKS`·`TAEKIL_RULES`·`HIDDEN_STEMS`·`TEN_GOD_LABEL_KO`·`LUNAR_TABLE_RANGE`)는 처음부터 그 값이다.
- 확인 기록: `impl/TASK-0a.md` 에 확인 표를 둔다. ADR-0071 N절 확인 다섯 줄과 테스트 계획 N절 「엔지니어 확인 요청」 1~6 마다 한 줄씩 epic root 에서 본 값을 적는다. 출발점은 `context/TASK-0a.md` 3절 표다. 다르면 다른 값과 근거 파일·행을 적는다.
- 명시적 제외 (non-goals):
  - 계산 몸통과 글 짓기(TASK-1).
  - 인수 시험과 고정 파일(`test/acceptance/manse-daily-taekil/`, TASK-0d).
  - KASI 스크립트를 실제로 돌려 자료 받기. 키는 사람이 쓴다.
  - `lunar-table.generated.ts`·`scripts/gen-lunar-table.mjs`. 기존 음력 변환이 있어 만들지 않는다(ADR-0071 2절 1).
  - CI workflow·`ultra.config.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `packages/engines/src/` 의 기존 파일 전부(`index.ts`·`lunar/index.ts`·`pillars.ts`·`saju/*`·`julian.ts`·`types.ts` 등). `package.json` 은 `exports` 한 줄만 더한다. `apps/web/scripts/fetch-kasi-solar-terms.ts` 와 그 시험.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: ADR-0071 6절(사본 `context/TASK-0a.md` 1절). KASI 응답 칸 이름은 이 task 에서 정하지 않는다. 문서로 알려진 이름으로 파서를 쓰고 실제 응답으로 다른 이름이 나오면 사람 실행 때 고친다(INDEX N절).

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 green 이다. 게이트의 테스트 명령은 CIC-0001 과 같은 `corepack pnpm test --exclude '**/acceptance/**'` 라 인수 시험을 CI 필수 체크에서 뺀다(plan-infra-07). 층: static·unit.
- [ ] V2: `packages/engines/src/manse/__tests__/date-tools-exports.test.ts` 가 `packages/engines/src/date-tools` 에서 ADR-0071 6절 이름(`solarToLunar`·`isSonFreeDay`·`LUNAR_TABLE_RANGE`·`computeManseTable`·`HIDDEN_STEMS`·`dailyIljin`·`todayKst`·`TEN_GOD_LABEL_KO`·`pickTaekil`·`TAEKIL_MAX_PICKS`·`TAEKIL_RULES`·`listAllTextTemplates`·`MANSE_DAILY_TAEKIL_NEW_PATHS`)이 모두 정의돼 있는지 본다. 상수 값도 단언한다: `TAEKIL_MAX_PICKS === 5`, `TAEKIL_RULES` 가 ADR 2절 4 표와 같음, `HIDDEN_STEMS` 가 `context/TASK-0a.md` 6절 표와 같음, `LUNAR_TABLE_RANGE` 가 `{ from: '1900-01-31', to: '2100-12-31' }`. `MANSE_DAILY_TAEKIL_NEW_PATHS` 의 경로가 모두 실제 파일로 있다. 이 시험은 `aic-gate-verify run` 안에서 green 이다. 층: unit.
- [ ] V3: `packages/engines/package.json` 의 `exports` 에 `"./date-tools": "./src/date-tools.ts"` 가 있고 `"."` 줄은 그대로다. `git diff epic/manse-daily-taekil...HEAD -- packages/engines/package.json` 이 그 한 줄 추가만 보인다. 층: static.
- [ ] V4: `apps/web/scripts/fetch-kasi-lunar-days.ts` 가 응답 본문을 줄로 바꾸는 파서를 내보내고, 네트워크 없이 그 파서를 시험하는 파일이 고정 응답 셋(평달 하나, 윤달 하나, `갑자(甲子)` 꼴 한자 괄호)을 단언한다. 스크립트는 `--months`·`--out` 을 받고 키는 환경 변수 `KASI_SERVICE_KEY` 로만 읽는다. 파서 시험은 루트 vitest 가 모으는 자리에 둔다. 스크립트 옆이 모이지 않으면 모이는 자리로 옮기고 `impl/TASK-0a.md` 판정 요약에 적는다. 층: unit.
- [ ] V5: `.planning/epics/manse-daily-taekil/impl/TASK-0a.md` 의 확인 표가 ADR-0071 N절 확인 다섯 줄과 테스트 계획 확인 요청 1~6 을 모두 한 줄씩 담고 줄마다 근거 파일 경로가 있다. 층: static.
- [ ] V6: `git diff --name-only epic/manse-daily-taekil...HEAD` 가 2절 「영향 모듈·디렉토리」 의 경로만 보인다. `test/acceptance/`·`.github/`·기존 `packages/engines/src/` 파일이 0줄이다. 기존 엔진 시험은 V1 게이트 안에서 기대값 그대로 통과한다. 층: static.

## N. Notes

- 기본 갈래: 기존 이름·경로가 `context/TASK-0a.md` 3절과 다르면 실제 이름을 쓰고 확인 표에 적는다(ADR-0071 6절 첫 문단 「이름을 그대로 둔 채 경로만 맞춘다」).
- 기본 갈래: 루트에서 `@crossfate/engines/date-tools` 를 풀 수 없으면(루트 `package.json` 에 그 의존이 없다) 소비 쪽은 상대 경로로 부른다고 확인 표 5번 줄에 적는다(ADR-0071 2절 7 끝 문장). 루트 의존을 더하지 않는다.
- 기본 갈래: `@vitest-environment` 머리 주석은 node 로 둔다. 루트 vitest 기본 환경이 node 다.
- 스텁 기본값 때문에 V2 가 상수 밖 함수 결과를 단언하지 않는다. 함수 결과는 TASK-1 몫이다.
- stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/references/infra/kr-public-data-api.md
