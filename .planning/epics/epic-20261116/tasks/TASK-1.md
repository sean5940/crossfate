<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261116
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-epic-20261116-002, REQ-epic-20261116-003]
tested-by: [TC-epic-20261116-004]
decided-by: [ADR-0039, UXDR-0031]
input-docs:
  - .planning/epics/epic-20261116/brief.md
  - .planning/epics/epic-20261116/context/TASK-1.md
  - .planning/epics/epic-20261116/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: `TYPE_KEYS` 앞 16개 유형 가운데 나눌 수 있는 대유형의 세부형 성격·재물 문장 묶음(세부형 둘 × 절 둘 × ko·en)을 쓴다

## 1. 목적

REQ-epic-20261116-002·003 의 문장 자료 가운데 앞 반쪽이다(ADR-0039 2.3). 화면에 넣는 일은 TASK-3 이 한다. 이 task 뒤에도 결과 화면은 바뀌지 않는다.

- 연결되는 brief 능력 (Capability): 나눌 수 있는 대유형의 세부형마다 성격·재물운 문장 묶음이 한국어·영어로 있고 세부형끼리도, 나눌 수 없는 대유형의 공용 문장과도 겹치지 않는다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. `subtypeSentences(typeKey, n, section, locale)` 가 앞 16개 유형 가운데 나눌 수 있는 대유형에 길이 7 인 목록을 내고 나눌 수 없는 대유형에는 빈 목록을 낸다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `packages/narrate/src/subtypes/data/types-01-16.ts`: `TYPE_KEYS` 앞 16개(첫 칸이 `발산`) 가운데 `SUBTYPE_SPEC` 칸이 `null` 이 아닌 유형마다 세부형 1·2 의 `personality`·`wealth` 목록을 `ko`·`en` 로 채운다. `null` 인 유형에는 자료를 넣지 않는다. 쓰는 규칙은 `context/TASK-1.md` 2절이다(slot 0 제목줄, 1 설명, 2~6 짚을 점. 공용 목록과 같은 길이. 세부형 1 은 가르는 소축 값이 낮은 쪽, 2 는 높은 쪽). 제목줄·설명 자리는 나눌 수 있는 대유형의 모든 결과에 보이고(성격 특징이 모두 소축 문장인 결과는 성격 절에서 이 두 자리만 세부형 문장이다) 짚을 점 자리는 성격 특징에 그 자리가 든 결과에만 보인다.
  - 단위 시험 `packages/narrate/src/__tests__/subtype-sentences-01-16.test.ts`(CIC-0001 에서 돈다): 이 반쪽의 나눌 수 있는 유형·세부형·절마다 ko·en 길이가 `sharedTypeSentences` 와 같고 빈 문장이 없음, 이 반쪽에서 자료가 있는 유형 집합이 `SUBTYPE_SPEC` 이 `null` 이 아닌 유형 집합과 같음, 세부형 문장이 같은 유형 공용 목록의 어느 문장과도 정규화 뒤 같지 않음, `subtypeSentenceOverlaps()` 가 빈 목록(지금 자료 전체. 세부형 쌍과 `against: 'shared'` 둘 다. 다른 반쪽이 이미 머지돼 있으면 그쪽과의 겹침도 잡힌다).
- 명시적 제외 (non-goals): `types-17-32.ts`(TASK-2), `subtype-sentences.ts` 의 함수, 대유형 공용 문장(`packages/narrate/src/locales/`), `SUBTYPE_SPEC`, 결과 읽기·화면·이벤트(TASK-3), 인수 시험 파일(QA 소유).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 대유형 공용 문장과 유형 페이지 본문, ADR-0019 문체 검사(한국어 세부형 문장이 `listKoreanResultSentences()` 에 들어간다), 재물 문장 투자 권유 검사(`apps/web/lib/copy/investment-advice.ts`), `apps/web/server/results/__fixtures__/selection-base.json`.

## 3. 의존성

- 선행 task: TASK-0m(`SUBTYPE_SPEC`, 빈 자료 파일, `subtypeSentences`·`sharedTypeSentences`·`subtypeSentenceOverlaps`, `listKoreanResultSentences()` 이음, TC-004 인수 시험이 epic root 에 있어야 한다).
- 외부 자원·결정: ADR-0039 2.3(사본 `context/TASK-0a.md` 2절), `.planning/epics/epic-20261116/impl/calibrate-subtypes.json`(유형마다 가르는 소축·자르는 값, `undivided`), `packages/narrate/src/locales/<로캘>/axes.json`·`domains.json`.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test packages/narrate/src/__tests__/subtype-sentences-01-16.test.ts` 가 통과하고 건너뜀이 0 이다. PR 을 올리기 전에 `epic/epic-20261116` 을 합친 상태에서 다시 돌려 통과한다(TASK-2 반쪽이 먼저 머지됐으면 그쪽과 겹치는 문장도 0개).
- [ ] V2: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 그 안에서 한국어 세부형 문장이 ADR-0019 문체 검사와 해요체 검사를 지난다. 그 검사를 도는 시험 파일 이름과 검사한 세부형 문장 수(0 보다 큼)를 PR 본문에 적는다. `corepack pnpm test apps/web/server/results` 가 `selection-base.json` 을 고치지 않고 통과한다.
- [ ] V3: `corepack pnpm test test/acceptance/epic-20261116/regression.test.ts` 에서 TC-epic-20261116-004 가 통과한다(`baseline: green` 보존. 유형 페이지·궁합·공유 그림·다른 절과 소축 ID·유형 키 목록이 그대로다).
- [ ] V4: `git diff --stat epic/epic-20261116 -- packages apps` 에 `packages/narrate/src/subtypes/data/types-01-16.ts` 와 `packages/narrate/src/__tests__/subtype-sentences-01-16.test.ts` 만 나온다. PR 본문에 유형마다 가르는 소축과 세부형 1·2 가 말하는 쪽을 한 줄씩, 자료를 넣지 않은 나눌 수 없는 대유형을 한 줄로 적는다.

## N. Notes

- 문장 수: 앞 판 셈대로 이 반쪽의 나눌 수 있는 대유형이 15개면 15 유형 × 세부형 2 × 절 2 × 7 문장 × 로캘 2 = 840 문장이다. 한 워커 세션(3600초)에 다 못 쓰면 유형 단위로 끊어 커밋하고 `needs_human` 으로 보고한다. 길이를 맞추려고 같은 문장을 되풀이하거나 공용 문장을 베끼지 않는다.
- 유형 단위로 끊어 커밋한 중간 상태에서는 「자료가 있는 유형 집합 = 나눌 수 있는 유형 집합」 단언이 red 다. 그 단언은 이 task 를 끝내는 커밋에서 green 이면 된다.
- TC-epic-20261116-003(세부형 쌍 겹침 0, 나눌 수 없는 대유형 공용 문장과 겹침 0)은 두 반쪽이 모두 있어야 green 이라 TASK-3 의 `tested-by` 에 두었다. 이 task 는 자기 반쪽을 단위 시험으로 본다.
- 문장의 뜻이 그 세부형에 맞는지(가르는 소축 쪽을 바르게 담았는지)는 시험이 보지 못한다. PR 의 S4b 검토와 배포 체크리스트 3(운영자 재확인)이 본다(ADR-0039 3절 Negative).
