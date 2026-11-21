<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: epic-20261115
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261115-001]
tested-by: [TC-epic-20261115-001, TC-epic-20261115-005, TC-epic-20261115-006]
decided-by: [ADR-0033]
input-docs:
  - .planning/epics/epic-20261115/brief.md
  - .planning/epics/epic-20261115/context/TASK-1.md
  - .planning/epics/epic-20261115/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261115-TASK-1-3f3a80134c49
---

# TASK-1: KASI 절입 시각 표를 받아 커밋하고, 모든 기둥 계산을 `computePillars` 하나로 모아 연주·월주를 그 표의 분 단위 절입 시각에서 바꾼다

## 1. 목적

REQ-epic-20261115-001 을 구현한다(ADR-0033 2.1·2.3). 지금 엔진은 절기를 날짜 단위로만 가른다(`packages/engines/src/solarTerms.ts` 의 `termJdn` 이 율리우스일을 돌려준다). 그래서 절입일에 태어난 사람은 시각과 상관없이 같은 기둥을 받는다.

- 연결되는 brief 능력 (Capability): 사주 기둥의 해·달 경계를 공인 절기 시각에 맞춘다. 성격 판정과 개인 운세 판정이 같은 기둥 값을 읽는다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 절입일에 태어난 사용자가 절입 시각 앞이면 앞 달·앞 해, 그 시각부터면 다음 달·다음 해 기둥으로 결과를 받는다. 출생 시각이 없거나 절입일이 아닌 사용자의 결과는 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `packages/engines/src/solar-term-table.generated.ts`: `apps/web/scripts/fetch-kasi-solar-terms.ts`(TASK-0a)로 출생 입력 폼의 해 범위 전체를 받아 쓴 파일. 손으로 고치지 않는다.
  - `packages/engines/src/solarTerms.ts`: `jieEntry`·`solarTermDriftMinutes` 를 6절대로 채운다. 기존 `termJdn`·`solarTermIndexAt`·`sajuYearAt`·`daysToTerm` 은 표 범위 밖 해의 계산과 대운 날수에 그대로 쓴다.
  - `packages/engines/src/pillars.ts`: `computePillars`·`pillarBasisOf` 를 채운다. `packages/engines/src/saju/index.ts` 의 `computeSajuBirth` 가 기둥 넷을 `computePillars` 에서 받게 바꾼다. 그 밖에 기둥을 따로 셈하는 자리가 있으면(`packages/engines/src/saju/luck.ts`·`apps/web` 의 운세 판정) 같은 함수를 부르게 바꾼다. 일주·시주 결과 값은 바꾸지 않는다(`ZI_HOUR_RULE`).
  - `apps/web/test-support/pillar-golden.ts` 의 `pillarsSeenByJudgments`(성격 판정 경로 `computeAxes` 와 개인 운세 판정 경로에 감시 대역을 끼운다), `apps/web/test-support/__fixtures__/pillar-golden.json`(TC-001 머리 단언 (가)~(마)를 채우는 케이스. 표 시각·60갑자 순환·`ZI_HOUR_RULE` 로 손으로 셈하고 `handComputation` 에 과정을 적는다).
  - 단위 시험(CIC-0001): `packages/engines/src/__tests__/solar-term-table.test.ts`(6절 `solar term table is well formed`: 해마다 12 절, 시각 오름차순, `fromYear..toYear` 밖 항목 없음). 날짜 단위 절기 경계를 박아 둔 기존 엔진 시험(`packages/engines/src/__tests__/solarTerms.test.ts`·`engines.test.ts`)이 표와 어긋나면 그 기대값만 표 값으로 고치고 PR 본문에 차이를 적는다.
  - 앞 에픽 골든: 기둥이 바뀐 입력 때문에 `apps/web/server/results/__fixtures__/selection-base.json`(ADR-0019, 엔지니어 소유)이 달라지면 이 PR 에서 다시 뽑고 차이가 기둥이 바뀐 입력에만 있는지 PR 본문에 적는다.
- 명시적 제외 (non-goals): 성격·재물·사업 판정 규칙과 문장 데이터, 대조표(`packages/narrate/src/audit/`), 결과 화면(TASK-2). 서머타임·경도·UTC+8:30 보정(PRD 6절). 지금 엔진이 서머타임을 걷어 내는 `standardCivil` 동작은 바꾸지 않는다. 인수 시험 파일(QA 소유).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 출생 시각이 없는 입력의 기둥, 일주·시주, 대운 시작 나이(`daysToTerm`), 결정성(기준 시각과 상관없음, 시계를 읽지 않음), 다른 체계 엔진(서양·생명수·태국).

## 3. 의존성

- 선행 task: TASK-0m(대조표의 기둥 행, `ZI_HOUR_RULE`, 스텁, 인수 테스트 TC-001·005·006 이 epic root 에 있어야 한다).
- 외부 자원·결정: KASI 특일 정보 API 공용 키 Keychain `KASI_SERVICE_KEY`(등록부 `integrations.md` 2절). 스크립트는 환경 변수로만 키를 받는다. 워커 환경에 키가 없으면 아래 N절대로 멈춘다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test packages/engines` 가 통과하고 건너뜀이 0 이다. 그 안의 `solar term table is well formed` 가 돌고, 표의 `source` 가 `kasi-special-day-24divisions`, `fromYear..toYear` 가 출생 입력 폼의 해 범위(`impl/TASK-0a.md` 기록)를 덮는다. PR 본문에 `missingYears` 와 범위별 `solarTermDriftMinutes` 최대값을 적는다. 1950~2010 가운데 1948~1961·1987·1988 을 뺀 해에서 입춘과 다른 절의 분 단위 시각이 있는 해가 10개 미만이면 `BLOCK_REASON=spec_gap` 으로 멈추고 ADR-0033 N절 상류 확인 요청 둘째(KASI 범위)를 적는다.
- [ ] V2: `corepack pnpm test test/acceptance/epic-20261115/pillars.test.ts` 에서 TC-epic-20261115-001 이 통과한다. `pillar-golden.json` 은 엔진을 바꾸는 커밋보다 앞 커밋에 들고(`git log --oneline epic/epic-20261115..HEAD -- apps/web/test-support/__fixtures__/pillar-golden.json` 이 엔진 커밋보다 아래에 있다), 케이스마다 `handComputation` 이 표 시각과 60갑자 순번을 적는다.
- [ ] V3: `corepack pnpm test test/acceptance/epic-20261115/regression.test.ts integration_test/acceptance/epic-20261115/structure.test.ts` 에서 TC-epic-20261115-005·006 이 통과한다(기둥이 같은 입력의 판정이 그대로이고 결정성·32 유형이 선다).
- [ ] V4: 기둥 계산 자리가 하나다. `rg -n "yearPillar\(|monthPillar\(" packages apps --glob '!**/__tests__/**' --glob '!**/*.test.*'` 가 `packages/engines/src/pillars.ts` 와 `packages/engines/src/saju/ganzhi.ts`(정의) 밖을 내지 않는다. PR 본문에 바꾸기 전 기둥 계산 자리 목록을 적는다.
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `git diff --stat epic/epic-20261115 -- packages/narrate packages/axes test integration_test` 출력이 비어 있다.

## N. Notes

- stack_references: `~/.ai-config/references/infra/kr-public-data-api.md`
- 절기 표를 이 task 에 둔 까닭: ADR-0033 N절은 대조 task(TASK-0a)가 표를 커밋한다고 적었지만 표를 받으려면 KASI 키가 있어야 하고 무인 워커가 Keychain 을 읽는다는 보장이 없다. 표가 진입 웨이브를 막지 않게 표·기둥 골든을 그 값을 쓰는 이 task 로 옮겼다. TC-001 의 머리 단언은 이 task 가 채우는 값만 견준다.
- 키가 없을 때: 워커 환경에 `KASI_SERVICE_KEY` 가 없고 표가 비어 있으면 표를 지어 넣지 않고 `BLOCK_REASON=needs_human` 으로 멈춘다. 재개 조건: 사람이 이 task 브랜치(또는 epic root)에서 `fetch-kasi-solar-terms` 를 돌려 `solar-term-table.generated.ts` 를 커밋한다. INDEX 「사람 대기」 가 TASK-0a 머지 직후 먼저 돌리기를 권한다.
- 남은 위험: KASI 응답이 분 단위가 아니면 1분 앞뒤 픽스처를 세울 수 없다(V1 의 spec_gap).

### blocked 사유 (2026-11-16)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: KASI 키 유무를 확인할 수 없고 절입 시각 표가 비어 있다. 수집 스크립트 실행이 권한에 막혀 표를 채울 수 없어 task 메모의 멈춤 조건대로 사람이 표를 커밋하기를 기다린다. · 세션 d19604bf-379b-47f2-9c25-8d948de9e010 · 기록: ultra_run_one (2026-11-16)
