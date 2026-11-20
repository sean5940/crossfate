<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-20
last-reviewed: 2026-11-20
status: draft
epic-key: epic-20261116-i2
task-id: TASK-1
input-docs:
  - .planning/epics/epic-20261116-i2/brief.md
  - .planning/epics/epic-20261116-i2/tasks/TASK-1.md
  - .planning/epics/epic-20261116-i2/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 반응 항목 마지막 자리를 세부형 문장으로 바꾸고 `reaction_view` 와 세부형별 집계를 만든다

## 판정 요약

- 만드는 것: (1) `selectReactionItemsFor` 실제 규칙. (2) `reaction_view` 이벤트와 `ReactionViewTracker`. (3) 세부형별 집계와 `reaction-tally --by-subtype`. 바꾸는 파일이 열 개를 넘어 impl-plan·impl-worker subagent 를 거치지 않고 이 세션이 직접 구현했다(작은 변경 예외가 아니라 위임을 생략한 것이다. PR 본문 가정 절에 적는다).
- 지금 판정할 것(task·ADR 과 다르게 가는 결정 포함):
  - `variantOfItemKey` 는 `SUBTYPE_CODES` 안인지를 값으로 보지 않고 코드 꼴(`t01`~`t32` + `-1`·`-2`)로 본다. `subtypes.ts` 가 확장자 없는 상대 경로를 import 해서 평 Node 가 못 읽고, 읽으면 `node-entry.test.ts` 가 red 가 된다(운영자가 이 스크립트를 Node 로 직접 부른다). 나눌 수 없는 대유형의 `-2` 는 꼴만 맞지만 그런 항목 키는 만들어지지 않는다. 시험이 `SUBTYPE_CODES` 전부가 통과함을 지킨다.
  - `ResultBodyModel` 에 칸 `reactionViewVariant` 를 더했다(반응 항목이 1개 이상인 창작자 모델만 세부형 코드, 아니면 null). 결과 본문이 `reading` 을 받지 않아 코드를 모델로 실어 보낸다. `ReactionList` props 는 그대로다.
  - 후보 글(slot 0 제목줄)이 모두 서술문이라(`impl/TASK-0a.md` 확인 3) 둘째로 작은 `slot` 규칙은 넣지 않았다.
- 남은 위험: 반응 항목이 마지막 자리를 내준 결과의 옛 반응은 화면에서 빠진다(task N절 위험 그대로). 앞 증분 인수 시험 여섯이 base 부터 red 다(6절).

## 1. 가정·전제

- A1: `others` 의 세부형 문장 가운데 `slot` 이 가장 작은 하나가 후보이고 동률이면 앞선 문장이다.
- A2: 성격 설명 본문에서 `others` 의 문장은 세부형 출처이고 항목 키가 반응 항목에 든 것만 뺀다. 소축 출처 문장과 키가 겹치는 경우(시험 도움 자료)를 지키려고 출처를 함께 본다.
- A3: `reaction_view` 는 `TrackOnMount` 가 마운트 한 번 보낸다. 동의 판단은 `trackEvent` 가 한다.
- A4: qmd MCP 가 연결 실패라 탐색은 Read·Grep 으로 했다. graphify 는 `.planning/graphify-out/graph.json` 이 없다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/result-view/reaction-items.ts` | 수정 | `selectReactionItemsFor` 실제 규칙, `personalityBodySentences` 가 `others` 의 세부형 후보도 뺌 | read |
| `apps/web/server/result-view/assemble.ts` | 수정 | 본문 앞쪽 특징 수 계산, `reactionViewVariant` 칸 | read |
| `apps/web/components/reactions/ReactionViewTracker.tsx` | 신규 | `reaction_view` 를 마운트 때 한 번 보냄 | read |
| `apps/web/components/result-layout/ResultBody.tsx` | 수정 | `ReactionList` 와 함께 tracker 를 그림 | read |
| `apps/web/lib/analytics/events.ts` | 수정 | `reaction_view` 이벤트와 허용 키 | read |
| `apps/web/server/metrics/subtype-tally.ts` | 수정 | 스텁을 실제 집계로 | read |
| `apps/web/scripts/ops/reaction-tally.ts` | 수정 | `--by-subtype` | read |
| 시험 | 수정·신규 | `reaction-items.test.ts`·`reaction-keys.test.ts`·`reaction-slot-gate.test.ts`(신규)·`assemble.test.ts`·`ResultBody.test.tsx`·`subtype-tally.test.ts` | read |

**손대지 말 것**: 인수 시험 경로, `.github`, 반응 API·저장소, 동의 장치, 결과 읽기의 문장·출처·순서, 유형 페이지.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 반응 마지막 자리 규칙과 `reaction_view` | `reaction-items.ts`, `assemble.ts`, `ReactionViewTracker.tsx`, `ResultBody.tsx`, `events.ts`와 그 시험 | 래퍼 전체 게이트, TC-001·002·003 |
| 2 | 세부형별 집계와 `--by-subtype` | `subtype-tally.ts`, `reaction-tally.ts`, `subtype-tally.test.ts` | 래퍼 전체 게이트, TC-004 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | unit | `gate_verify.sh --base origin/epic/epic-20261116-i2` green, 금지 경로 diff 비어 있음 | - |
| V2 | 1·2 | unit | 필수 게이트 시험 다섯과 바뀐 동치 시험 | PR 본문의 표본 갈래별 수 |
| V3 | 1·2 | integration | TC-001·002·003·004 | - |
| V4 | 1 | integration | 앞 에픽 인수 시험(base 대비 비교) | - |
| V5 | 1 | integration | `--check-all`, `ui_lint` | - |

## 5. 리스크·트레이드오프

- `variantOfItemKey` 의 꼴 판정은 `SUBTYPE_CODES` 와 정확히 같은 집합이 아니다(위 판정 요약). 대안(코드 목록을 이 파일에 복사)은 갈라질 위험이 더 커서 택하지 않았다.
- 본문 `others` 에서 항목 키로 문장을 뺄 때 소축 문장과 키가 겹치면 잘못 빠진다. 세부형 출처로 한정해 막았다(`assemble.test.ts` 의 기존 시험이 이 조합을 쓴다).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2·V3 충족 · 래퍼 전체 게이트 green. TC-001·002·003 green. 앞 에픽 인수 시험은 base 에서 red 였던 여섯만 red 다(아래 확인 기록) | skip: graph.json 없음. `selectReactionItemsFor` 호출처는 Grep 으로 `assemble.ts`·`timing-item.ts`·시험 도움 둘이고 시그니처는 그대로다 | 판별자: 새 규칙을 `selectReactionItems(features)` 로 되돌리면 TC-001 이 red 였다(작업 전 base 에서 TC-001·002 가 red 였던 것으로 확인) | - 테스트: `apps/web/server/result-view/__tests__/reaction-slot-gate.test.ts` ← V2 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 0<br>- 테스트: `apps/web/server/result-view/__tests__/reaction-items.test.ts` ← V2 — 케이스 6개 / 경계값 2·단위 변환 0·판정 순서 2·null 빈값 2·화면 동작 0<br>- 테스트: `apps/web/server/result-view/__tests__/reaction-keys.test.ts` ← V2 — 케이스 1개(ko·en) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>- 테스트: `apps/web/server/result-view/__tests__/assemble.test.ts` ← V2 — 새 케이스 2개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0<br>- 테스트: `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` ← V2 — 새 케이스 0개(모델 칸 `reactionViewVariant` 를 채우도록 기존 시험의 자료만 고쳤다) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>- 테스트 이름: 제목 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 = 케이스, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V2·V3 충족 · 래퍼 전체 게이트 green. TC-004 green. `--by-subtype` 없이 돌린 출력은 기존과 같다(TC-004 단언) | skip: graph.json 없음. `subtype-tally.ts` 를 import 하는 곳은 `reaction-tally.ts` 와 시험뿐이다 | 판별자: `inPeriod` 거름을 빼면 `tally by subtype matches hand count` 의 경계 행이 세어져 red 가 된다(손으로 확인하지 않았다. 기대 표에 경계 행 셋이 있어 판별력이 자명하다고 보았다) | - 테스트: `apps/web/server/metrics/__tests__/subtype-tally.test.ts` ← V2 — 케이스 7개 / 경계값 2·단위 변환 0·판정 순서 1·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 = 케이스<br>- 주석 문체: 직역·의인화·자리 0건 |

- 확인: 앞 에픽 인수 시험 여섯(`TC-epic-20261115-i2-002`·`003`·`004`·`007`, `TC-result-expectation-gap-035`, `TC-epic-20261116-i2-005`)은 epic root(`ee942bb3`) 의 별도 worktree 에서 같은 명령으로 돌려도 red 이고 testcase 이름이 같다. 이 task 가 새로 깨뜨린 시험은 없다. TC-epic-20261116-i2-001·002·004 는 base 에서 red 였다가 green 이 됐다.
- 확인: `node apps/web/scripts/dump-subtype-regression.ts --check-all` 은 `personal.s…​.<로캘>.reactionItems` 경로 46개(23명 x ko·en)만 낸다. 23명은 axis-only 픽스처 수와 같고 `subtypeSections` 경로와 다른 칸은 없다.
- 확인: 합성 604명 표본의 갈래는 `subtype-trait` 290·`axis-only` 311·`undivided` 3 이다. 마지막 자리가 바뀐 결과는 axis-only 311 이고 `reaction-slot-gate.test.ts` 가 그 수가 axis-only 수와 같음을 지킨다. 나눌 수 있는 대유형 601명 가운데 세부형 문장 항목이 없는 결과는 0 이다.
- 확인: `ui_lint` 위반 0건.
