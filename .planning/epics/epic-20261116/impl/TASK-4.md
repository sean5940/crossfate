<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: draft
epic-key: epic-20261116
task-id: TASK-4
input-docs:
  - .planning/epics/epic-20261116/brief.md
  - .planning/epics/epic-20261116/tasks/TASK-4.md
  - .planning/epics/epic-20261116/context/TASK-3.md
  - .planning/epics/epic-20261116/context/TASK-0a.md
related:
  - .planning/epics/epic-20261116/impl/TASK-3.md
supersedes: null
superseded-by: null
---

# Impl: TASK-4 TASK-3 을 막은 QA 소유 시험 여섯을 테스트 계획대로 고친다

## 판정 요약

- 만드는 것: (1) 렌더 스냅숏 셋(`__golden__`)을 이 worktree 에서 `-u` 로 다시 뽑는다. (2) 본문 단언이 낡은 시험 둘(TC-result-expectation-gap-013·026)을 고친다. (3) TC-fortune-calendar-051 은 시험 코드를 고치지 않는다. 같은 `en.result.html` 골든을 읽으므로 (1)이 풀어 준다.
- 지금 판정할 것: 없음. 고친 줄마다 따른 계획 원문은 6절에 적었다.
- 남은 위험: TC-026 은 세부형 출처 문장을 골든 글 대조에서 뺐다. 세부형 문장이 엉뚱한 자리에 들어가는 회귀는 이 시험이 아니라 TC-epic-20261116-002 가 잡는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: worktree 는 TASK-3 PR 가지 끝(`0344bfc9`)에서 잘랐다(task 3절). PR base 도 그 가지다.
- A2: 구현 코드는 읽지 않았다. 심볼은 `context/TASK-0a.md` 의 시그니처 절(`SUBTYPE_SYSTEM`·`isTypeSentenceSource`)만 따랐다.
- A3: 스냅숏 소유 glob(`owns.qa.snapshots`)은 이 세션이 읽지 못한다. 2절 목록의 시험이 읽는 `__golden__` 파일이라 이 task 범위로 본다.

## 2. 영향 파일

| 파일 | 변경 |
|---|---|
| `test/acceptance/fortune-calendar/__golden__/result-r-x.closed.html` | `-u` 로 다시 뽑음 (TC-fortune-calendar-025) |
| `test/acceptance/fortune-calendar/__golden__/en.result.html` | `-u` 로 다시 뽑음 (TC-fortune-calendar-050, 051 이 같은 파일을 읽음) |
| `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html` | `-u` 로 다시 뽑음 (TC-seo-geo-aeo-010) |
| `test/acceptance/result-expectation-gap/selection-golden.test.ts` | TC-026 의 읽기 문장 대조에서 세부형 출처 문장을 뺌 |
| `integration_test/acceptance/result-expectation-gap/reaction-api.test.ts` | TC-013 의 구획 sources 대조에서 세부형 항목을 같은 자리의 판정 출처와 견줌 |

## 6. 자가검증 기록

### V1 계획 원문 대조

| 시험 | 고친 줄 | 따른 계획 원문 |
|---|---|---|
| 스냅숏 셋 | 파일 전체(`-u`) | `context/TASK-3.md` 1절 UXDR-0031: 묶음 요소 둘(`subtype_personality`·`subtype_wealth`)을 더하고 세부형 문장이 판정 자리 글을 바꾼다. 3절: 「결과 화면 HTML 시험은 묶음 `div`(`contents`) 밖이 그대로」 이므로 스냅숏 변화는 묶음 `div` 와 판정 자리 문장에만 있어야 한다 |
| TC-026 `selection-golden.test.ts` | `outsiders` 필터에 `sentence.source.system !== SUBTYPE_SYSTEM` | `context/TASK-3.md` 2절 TC-epic-20261116-002: 나눌 수 있는 대유형은 ko·en 모두 성격 절·재물 구획의 대유형 판정 자리가 세부형 문장이고 공용 글이 0개다. 3절: 「ADR-0019 골든(`selection-base.json`)은 구획의 대유형 판정 자리 밖에 차이가 없어야 한다」. 그래서 판정 자리(세부형 출처)만 골든 글 대조에서 빼고 나머지 글은 계속 골든과 같아야 한다. `differentSentences` 단언(`dumpSelection` 쪽)은 바꾸지 않았다 |
| TC-013 `reaction-api.test.ts` | 구획 sources 대조 한 줄 | `context/TASK-0a.md` 2.6: 세부형 항목 키는 `subtype32:<세부형 코드>:<순번>` 이고 그 문장 자리에 바꾸기 전 규칙이 주던 출처는 대유형 판정 출처다. `context/TASK-3.md` 3절: 「반응 항목 시험: 항목 수와 묶음 모양 단언은 바꾸지 않는다」. 항목 수·키 꼴·키 하나가 (system, verdict, slot) 하나에 대응한다는 단언은 그대로 두고 구획 sources 와의 견줌만 같은 slot 의 판정 출처로 바꿨다 |
| TC-051 `non-korean-hidden.test.ts` | 시험 코드 변경 없음 | 이 시험은 `__golden__/en.result.html` 을 읽는다. 위 스냅숏 다시 뽑기가 원인을 푼다. 시험이 단언하는 것(새 자리 없음·금지 목록 0건·본문을 만드는 길 0회)은 그대로다 |

### 스냅숏 diff 확인

세 파일 모두 한 줄 HTML 이라 `git diff --word-diff=porcelain -U0` 로 조각을 읽었다. 바뀐 곳은 아래 둘뿐이고 둘 다 이 에픽이 의도한 변화다.

- `<div data-ux-key="ux.epic_20261116.01.subtype_personality" class="contents">` 와 `…subtype_wealth` 묶음 요소가 성격 설명·재물 구획에 더해졌다.
- 묶음 안의 문장이 공용 판정 문장에서 세부형 문장으로 바뀌었다(성격 구획 3문장 안팎, 재물 구획 3문장 안팎). 나머지 문장·요소·속성은 같다.

### V2 통과 확인

- 명령: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261116-TASK-3 --only <시험 파일 여섯>`
- 결과 줄: `GATE_PARTIAL_RESULT=green checks=1 sha=0344bfc9 files=6`
- 처음(고치기 전) 같은 명령은 `GATE_PARTIAL_RESULT=red` 였고 여섯 시험이 모두 실패했다.
- 골든은 `corepack pnpm test <세 파일> -u` 로 이 worktree 에서 다시 뽑았다(`Snapshots 3 updated`, 세 파일 통과).

### V3 변경 범위

`git status --short` 기준 변경은 2절 표의 다섯 파일과 이 문서뿐이다.

## N. Notes

- 임시 비교 스크립트(`/tmp/task4-htmldiff.mjs`)는 `node` 가 허용 목록 밖이라 돌리지 못했다. 저장소 밖 파일이라 커밋에 없다.
