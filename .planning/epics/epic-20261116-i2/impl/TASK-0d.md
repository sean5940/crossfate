<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-20
last-reviewed: 2026-11-20
status: draft
epic-key: epic-20261116-i2
task-id: TASK-0d
input-docs:
  - .planning/epics/epic-20261116-i2/brief.md
  - .planning/epics/epic-20261116-i2/tasks/TASK-0d.md
  - .planning/epics/epic-20261116-i2/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 테스트 계획의 TC 아홉을 인수 테스트로 쓰고 기존 인수 시험을 새 규칙을 받는 꼴로 미리 고친다

## 판정 요약

- 만드는 것: 사용자에게 보이는 변화 없이 인수 시험만 바꾼다. (1) 자동 TC 아홉 파일. (2) env 시험 둘. (3) 두 루트의 `epic-20261116-i2/support/` 도움. (4) 변경 목록 파일. (5) 앞 에픽·앞 증분 인수 시험 일곱 파일의 기대값 고치기.
- 지금 판정할 것(task·ADR 과 다르게 가는 결정 포함):
  - `typePageUxKey` 가 아직 없다. 유형 페이지 구현 task 가 `apps/web/server/type-pages/ux-key.ts` 에 만든다(`context/TASK-2.md` 36행). 그래서 TC-005 의 「Key 상수 일치」 단언을 머리가 아니라 본문 첫 묶음(`uxKey`)에 두었다. 머리에 두면 그 함수가 생기기 전에 파일이 머리에서 멈추고 V2 의 「TC-005 머리는 통과한다」 가 서지 않는다. env 시험도 `typePageUxKey` import 는 보지 않는다. 원문 위치: task 2절 env 줄, V2, QA 역할 규칙 「공통 머리 단언은 이 task 가 채우는 값만」.
  - TC-002 머리에 있던 「`selectReactionItemsFor` 가 세부형 항목 1개를 낸다」 는 본문으로 옮겼다. 그 값은 반응 고르기 task 가 채운다. 머리에는 `a1`·`a2` 가 서로 다른 axis-only 결과이고 `others` 에 후보 `c` 가 있는 것만 둔다.
  - TC-005 거짓 통과 방지: 계획은 「한 문장을 다른 유형 문장으로 바꾸면 묶음이 1 늘어난다」 였다. 기준 파일의 겹침 묶음은 56개가 모두 16곳짜리(ko 28·en 28)라 그 방식은 묶음 수를 바꾸지 못한다. 서로 다른 두 묶음에서 한 위치씩 골라 같은 새 문장으로 바꾸면 묶음이 정확히 1 늘어난다. 이 방식으로 단언한다.
  - TC-006 에서 「유형 페이지의 주소·제목·설명 메타를 기준과 견준다」 는 하지 못했다. 기준 파일에 메타 칸이 없고 기준 파일은 엔지니어 소유다. 본문(두 절 밖)만 견주고 `diffOutsideSubtype` 가 그 일을 한다.
  - F 결과는 `createResult` 가 아니라 앞 에픽과 같이 `readings` 표에 `fx-<inputId>` 행을 바로 넣어 만든다(같은 행이다).
  - 기존 인수 시험을 TASK-0a 머지 뒤 상태에서 돌리니 계획에 없던 red 둘이 더 있었다: `TC-epic-20261116-006`(`diffUnchangedReactions` 규칙이 바뀌어 머리가 거짓 통과 방지를 못 함)와 `TC-epic-20261116-002`(기준 B 가 이미 세부형 문장을 담아 판정 자리 수가 0). 둘 다 같은 증분이 일으킨 것이라 이 task 가 같이 고쳤다. 앞 에픽 알려진 red 여섯(`TC-epic-20261104-034`·`20261115-i2-002/003/004/007`·`result-expectation-gap-035`)은 그대로 둔다.
- 남은 위험: TC-001·006 은 604명 표본을 여러 번 계산해 파일마다 20~25초가 든다. 시간 제한은 파일 안에서 900초로 올렸다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 해당 없음 | - | - |

## 1. 가정·전제

- A1: `readSubtypeRegressionBase()`·`currentSubtypeRegression(renderer)` 의 렌더러는 앞 에픽 `support/regression-after.ts` 를 다시 내보내 쓴다. 이 에픽이 바꾼 규칙은 렌더러 밖(`currentSubtypeRegression` 안)에 있다.
- A2: 집계 결과 칸 이름은 TASK-0a 스텁(`subtype-tally.ts`)을 따른다(`variant`·`items`·`unclassified`). TASK-0a 의 가정 A5 는 `subtype` 이라 적었지만 코드는 `variant` 다. 코드를 따랐다.
- A3: 「다른 브라우저(S)」 는 `useOtherBrowser` 와 `setFixtureCookieHeader("")` 로, 「만든 브라우저(C)」 는 `OWNER_SECRET` 을 세우고 `creatorCookieHeader` 로 만든다.
- A4: 실행 환경은 Node 22.23.4 다(`.nvmrc`). 기준 파일의 `platform`·`arch` 와 이 실행기가 같아 공유 그림 해시가 같다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/epic-20261116-i2/reaction-slot.test.ts` | 신규 | TC-001 | read |
| `integration_test/acceptance/epic-20261116-i2/reaction-save.test.ts` | 신규 | TC-002 | read |
| `integration_test/acceptance/epic-20261116-i2/tally-by-subtype.test.ts` | 신규 | TC-004 | read |
| `integration_test/acceptance/epic-20261116-i2/type-page-overlap.test.ts` | 신규 | TC-005 | read |
| `integration_test/acceptance/epic-20261116-i2/changed-expectations.test.ts` | 신규 | TC-008 | read |
| `integration_test/acceptance/epic-20261116-i2/env.test.ts` | 신규 | env(node) | read |
| `integration_test/acceptance/epic-20261116-i2/support/{heads,fixture-results,candidates,overlap,reaction-html,regression-after}.ts` | 신규 | 공통 도움 | read |
| `test/acceptance/epic-20261116-i2/reaction-view-events.test.tsx` | 신규 | TC-003 | read |
| `test/acceptance/epic-20261116-i2/regression.test.ts` | 신규 | TC-006 | read |
| `test/acceptance/epic-20261116-i2/node-pin-and-share-hash.test.ts` | 신규 | TC-007 | read |
| `test/acceptance/epic-20261116-i2/result-checkout-events.test.tsx` | 신규 | TC-009 | read |
| `test/acceptance/epic-20261116-i2/env.test.tsx` | 신규 | env(jsdom) | read |
| `test/acceptance/epic-20261116-i2/support/{jsdom-support.ts,changed-expectations.json}` | 신규 | jsdom 대체 모듈·변경 목록 | read |
| `integration_test/acceptance/epic-20261116/{reaction-items,subtype-screen}.test.ts` | 수정 | 반응 항목·기준 파일 견줌 기대값 | read |
| `integration_test/acceptance/result-expectation-gap/{page-content,page-order,reaction-api}.test.ts` | 수정 | 반응 항목 기대값 | read |
| `test/acceptance/epic-20261115-i2/trait-feedback.test.tsx` | 수정 | 반응 항목 고르는 함수 | read |
| `test/acceptance/epic-20261116/trait-feedback-variant.test.tsx` | 수정 | `variant` 기대값 | read |
| `.planning/epics/epic-20261116-i2/impl/TASK-0d.md` | 신규 | 이 문서 | read |

**손대지 말 것**: `apps/`·`packages/`·`.github/`·`ultra.config.json`, 기준 파일, 앞 에픽 시험 가운데 이 문서 2절에 없는 파일.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 공통 도움과 env 시험 | `support/*`, `env.test.ts`, `env.test.tsx` | env 8건 통과 |
| 2 | baseline TC 넷 | `regression.test.ts`, `node-pin-and-share-hash.test.ts`, `changed-expectations.test.ts`, `result-checkout-events.test.tsx` | 넷 통과 |
| 3 | red TC 다섯 | `reaction-slot.test.ts`, `reaction-save.test.ts`, `reaction-view-events.test.tsx`, `tally-by-subtype.test.ts`, `type-page-overlap.test.ts` | 다섯이 assertion 으로 실패 |
| 4 | 기존 인수 시험 고치기와 변경 목록 | 2절의 수정 일곱 파일, `changed-expectations.json` | 스텁·임시 규칙 두 쪽에서 통과 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~3 | integration·widget | `corepack pnpm test test/acceptance/epic-20261116-i2 integration_test/acceptance/epic-20261116-i2` | TC 다섯 실패 사유가 모두 `AssertionError`, env 8건 통과, baseline 4건 통과 |
| V2 | 3 | integration·widget | 머리 단언이 서고 본문에서 어긋난 곳이 한 단언으로 모인다 | PR 본문의 TC 별 첫 실패 단언 |
| V3 | 2·3 | integration | 거짓 통과 방지 머리와 갈래별 견준 픽스처 수 | PR 본문의 갈래별 수 |
| V4 | 4 | integration | `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261116-i2/**'` | 6절 고치기 전후 표 |
| V5 | 4 | static | `git diff --stat epic/epic-20261116-i2 -- apps packages .github` 가 빈 출력 | 게이트 래퍼 green |

## 5. 리스크·트레이드오프

- 리스크 1(오라클이 실제 구현과 어긋남): 구현이 없는 동안 TC-001~005 의 본문은 한 번도 green 이 되지 못한다. 대응: 임시로 규칙을 흉내 낸 코드를 `apps/web` 에 얹어(커밋하지 않았다) TC-004 가 통과하는 것과 고친 기존 시험이 통과하는 것을 확인하고 지웠다. TC-001·002·003·005 의 green 확인은 구현 task 몫이다.
- 리스크 2(TC-005): 유형 페이지 구현 task 가 `typePageUxKey` 를 `server/type-pages/ux-key.ts` 가 아닌 곳에 두면 본문 첫 묶음이 실패한다. 대응: 위치는 `context/TASK-2.md` 36행이 정했다.
- 리스크 3(기존 시험 고치기): 새 규칙이 들어오면 그 규칙이 일으킬 다른 기존 시험 실패는 지금 못 본다. 대응: 임시 규칙으로 전체를 돌려 반응 항목 쪽을 모두 잡았다. 유형 페이지 문장 쪽은 위치 문장을 글자로 단언한 시험을 찾지 못했다(6절).

## 6. 자가검증 기록

### batch 1~3 테스트(새로 쓴 파일)

- 테스트: `env.test.ts`·`env.test.tsx`(env 8건), `regression.test.ts`(TC-006), `node-pin-and-share-hash.test.ts`(TC-007), `changed-expectations.test.ts`(TC-008), `result-checkout-events.test.tsx`(TC-009), `reaction-slot.test.ts`(TC-001), `reaction-save.test.ts`(TC-002), `reaction-view-events.test.tsx`(TC-003), `tally-by-subtype.test.ts`(TC-004), `type-page-overlap.test.ts`(TC-005).
- 명령: `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json`(스텁 상태).
- 결과: 전체 1753건 중 통과 1742·실패 11·건너뜀 0. 실패는 새 TC 다섯과 앞 에픽 알려진 red 여섯(`TC-epic-20261104-034`·`TC-epic-20261115-i2-002`·`TC-epic-20261115-i2-003`·`TC-epic-20261115-i2-004`·`TC-epic-20261115-i2-007`·`TC-result-expectation-gap-035`)이다.
- TC 별 첫 실패 단언: TC-001 묶음별 어긋난 곳 수 합계 0 기대(count 311·axisOnlyLast 311·axisOnlyKey 311·afterAxisOnly 46) / TC-002 어긋난 곳 18개(저장 응답 `unknown_item`·자리를 내준 키가 `saved`) / TC-003 어긋난 곳 10개(`reaction_view` 0건) / TC-004 `subtypes` 가 빈 목록(기대 코드 둘) / TC-005 묶음별 어긋난 곳(uxKey 1·pageElements 128·overlapPairs 56·overlapsFn 6720·oneKept 56).
- 갈래별로 견준 픽스처 수(TC-001): subtype-trait 35·axis-only 23·undivided 3. 표본 갈래 290·311·3.

### batch 4 기존 인수 시험 고치기

- 테스트: `reaction-items.test.ts`·`subtype-screen.test.ts`·`page-content.test.ts`·`page-order.test.ts`·`reaction-api.test.ts`·`trait-feedback.test.tsx`·`trait-feedback-variant.test.tsx`.
- 고치기 전후(스텁 위): 앞 에픽 알려진 red 여섯과 `TC-epic-20261116-006`·`TC-epic-20261116-002` 가 red 였고 고친 뒤 뒤의 둘이 green 이다. 나머지는 모두 같은 통과 결과다.
- 임시 규칙 위(커밋하지 않은 `selectReactionItemsFor` 흉내): 고치기 전에 `TC-result-expectation-gap-009`·`TC-result-expectation-gap-013`·`TC-epic-20261116-007`·`TC-epic-20261116-006`·`TC-epic-20261116-002` 가 red 였고 고친 뒤 모두 green 이다.
- 항목별: (1) 반응 항목은 7파일. (2) `variant` 는 `trait-feedback-variant.test.tsx` 하나이고 `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_PARAM_VALUES` 를 통째로 견주는 시험은 없어(이벤트·값을 하나씩 거르는 시험뿐) 해당 없음. (3) 유형 페이지 문장을 위치 글자로 단언한 시험은 찾지 못해 해당 없음. (4) 공유 그림 해시 단언은 새 기준과 견주는 꼴이라 바꿀 것이 없었고 TC-007 이 통과한다.
- `changed-expectations.json` 의 `path` 집합이 `git diff --name-only epic/epic-20261116-i2 -- test/acceptance integration_test/acceptance` 에서 이 에픽 디렉터리를 뺀 목록(일곱 파일)과 같다. TC-008 이 그것을 지킨다.

## N. Notes

- 발견(`discoveries`):
  - `typePageUxKey` 가 TASK-0a 뒤에도 없다. 유형 페이지 구현 task 가 만든다. TC-005 본문 `uxKey` 묶음이 그 존재를 단언한다.
  - 기준 파일 `typePageSentences` 의 겹침이 56묶음 모두 16곳이다(ko·en 각 28). 겹치지 않던 위치가 없어 TC-005 `unchanged` 묶음은 지금 기준에서 비어 있다. 이후 task 가 겹침을 없앤 뒤에도 그 묶음은 「before 에서 겹치지 않던 위치」 가 없어 아무것도 견주지 않는다.
  - 공유 그림 해시는 같은 Node 판·같은 플랫폼(macOS·arm64)에서 기준과 같았다. Linux CI 에서 갈리면 TC-006·007 이 실패하고 task 가 멈춰야 한다(테스트 계획 4절).
  - `TC-epic-20261116-002` 는 기준 파일이 새 판(B)으로 바뀐 뒤 「기준 판정 자리 0개」 로 red 였다. 판정 자리 수를 세부형 출처로도 세도록 고쳤다.
- 착수 지점: `28b6859d`(epic root 끝).
