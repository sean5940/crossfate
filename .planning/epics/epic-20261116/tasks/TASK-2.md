<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261116
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-epic-20261116-002, REQ-epic-20261116-003]
tested-by: [TC-epic-20261116-004]
decided-by: [ADR-0039, UXDR-0031]
input-docs:
  - .planning/epics/epic-20261116/brief.md
  - .planning/epics/epic-20261116/context/TASK-2.md
  - .planning/epics/epic-20261116/context/TASK-1.md
  - .planning/epics/epic-20261116/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: `TYPE_KEYS` 뒤 16개 유형 가운데 나눌 수 있는 대유형의 세부형 성격·재물 문장 묶음(세부형 둘 × 절 둘 × ko·en)을 쓴다

## 1. 목적

REQ-epic-20261116-002·003 의 문장 자료 가운데 뒤 반쪽이다(ADR-0039 2.3). TASK-1 과 같은 일을 다른 유형에 하고 서로 기대지 않는다. 화면에 넣는 일은 TASK-3 이 한다.

- 연결되는 brief 능력 (Capability): 나눌 수 있는 대유형의 세부형마다 성격·재물운 문장 묶음이 한국어·영어로 있고 세부형끼리도, 나눌 수 없는 대유형의 공용 문장과도 겹치지 않는다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. `subtypeSentences(typeKey, n, section, locale)` 가 뒤 16개 유형 가운데 나눌 수 있는 대유형에 길이 7 인 목록을 내고 나눌 수 없는 대유형에는 빈 목록을 낸다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `packages/narrate/src/subtypes/data/types-17-32.ts`: `TYPE_KEYS` 뒤 16개(첫 칸이 `축적`. 목록은 `context/TASK-2.md` 1절) 가운데 `SUBTYPE_SPEC` 칸이 `null` 이 아닌 유형마다 세부형 1·2 의 `personality`·`wealth` 목록을 `ko`·`en` 로 채운다. `null` 인 유형에는 자료를 넣지 않는다. 쓰는 규칙은 `context/TASK-1.md` 2절이다(제목줄·설명 자리는 나눌 수 있는 대유형의 모든 결과에 보이고 짚을 점 자리는 성격 특징에 그 자리가 든 결과에만 보인다).
  - 단위 시험 `packages/narrate/src/__tests__/subtype-sentences-17-32.test.ts`(CIC-0001 에서 돈다): 이 반쪽의 나눌 수 있는 유형·세부형·절마다 ko·en 길이가 `sharedTypeSentences` 와 같고 빈 문장이 없음, 이 반쪽에서 자료가 있는 유형 집합이 `SUBTYPE_SPEC` 이 `null` 이 아닌 유형 집합과 같음, 세부형 문장이 같은 유형 공용 목록의 어느 문장과도 정규화 뒤 같지 않음, `subtypeSentenceOverlaps()` 가 빈 목록(지금 자료 전체. 세부형 쌍과 `against: 'shared'` 둘 다).
- 명시적 제외 (non-goals): `types-01-16.ts`(TASK-1), `subtype-sentences.ts` 의 함수, 대유형 공용 문장(`packages/narrate/src/locales/`), `SUBTYPE_SPEC`, 결과 읽기·화면·이벤트(TASK-3), 인수 시험 파일(QA 소유).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 대유형 공용 문장과 유형 페이지 본문, ADR-0019 문체 검사, 재물 문장 투자 권유 검사(`apps/web/lib/copy/investment-advice.ts`), `apps/web/server/results/__fixtures__/selection-base.json`.

## 3. 의존성

- 선행 task: TASK-0m(`SUBTYPE_SPEC`, 빈 자료 파일, `subtypeSentences`·`sharedTypeSentences`·`subtypeSentenceOverlaps`, `listKoreanResultSentences()` 이음, TC-004 인수 시험이 epic root 에 있어야 한다).
- 외부 자원·결정: ADR-0039 2.3(사본 `context/TASK-0a.md` 2절), `.planning/epics/epic-20261116/impl/calibrate-subtypes.json`(유형마다 가르는 소축·자르는 값, `undivided`), `packages/narrate/src/locales/<로캘>/axes.json`·`domains.json`.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test packages/narrate/src/__tests__/subtype-sentences-17-32.test.ts` 가 통과하고 건너뜀이 0 이다. PR 을 올리기 전에 `epic/epic-20261116` 을 합친 상태에서 다시 돌려 통과한다(TASK-1 반쪽이 먼저 머지됐으면 그쪽과 겹치는 문장도 0개).
- [ ] V2: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 그 안에서 한국어 세부형 문장이 ADR-0019 문체 검사와 해요체 검사를 지난다. 그 검사를 도는 시험 파일 이름과 검사한 세부형 문장 수(0 보다 큼)를 PR 본문에 적는다. `corepack pnpm test apps/web/server/results` 가 `selection-base.json` 을 고치지 않고 통과한다.
- [ ] V3: `corepack pnpm test test/acceptance/epic-20261116/regression.test.ts` 에서 TC-epic-20261116-004 가 통과한다(`baseline: green` 보존. 유형 페이지·궁합·공유 그림·다른 절과 소축 ID·유형 키 목록이 그대로다).
- [ ] V4: `git diff --stat epic/epic-20261116 -- packages apps` 에 `packages/narrate/src/subtypes/data/types-17-32.ts` 와 `packages/narrate/src/__tests__/subtype-sentences-17-32.test.ts` 만 나온다. PR 본문에 유형마다 가르는 소축과 세부형 1·2 가 말하는 쪽을 한 줄씩, 자료를 넣지 않은 나눌 수 없는 대유형을 한 줄로 적는다.

## N. Notes

- 문장 수: 앞 판 셈대로 이 반쪽의 나눌 수 있는 대유형이 14개면 14 × 2 × 2 × 7 × 2 = 784 문장이다. 한 워커 세션에 다 못 쓰면 유형 단위로 끊어 커밋하고 `needs_human` 으로 보고한다. 중간 상태에서는 「자료가 있는 유형 집합 = 나눌 수 있는 유형 집합」 단언이 red 이고 이 task 를 끝내는 커밋에서 green 이면 된다.
- 이 반쪽의 나눌 수 없는 대유형(앞 판 셈 둘)은 결과 화면에 `copy.A.negative` 성격 문장과 `copy.B` 재물 문장을 그대로 보인다. 같은 큰 성향을 잇는 세부형 문장이 그 공용 문장과 정규화 뒤 같아지지 않게 쓴다(`against: 'shared'`).
- TASK-1 과 나란히 도는 까닭: 두 task 는 다른 파일만 고치고 서로의 심볼을 import 하지 않는다. 뒤에 머지되는 쪽이 V1 의 「epic root 를 합친 상태」 에서 두 반쪽 사이 겹침을 잡는다.
- TC-epic-20261116-003 은 두 반쪽이 모두 있어야 green 이라 TASK-3 의 `tested-by` 에 두었다.
