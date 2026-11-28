<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-28
last-reviewed: 2026-11-28
status: draft
epic-key: result-expectation-gap-2
task-id: TASK-0d
input-docs:
  - .planning/epics/result-expectation-gap-2/brief.md
  - .planning/epics/result-expectation-gap-2/tasks/TASK-0d.md
  - .planning/epics/result-expectation-gap-2/context/TASK-0d.md
  - .planning/epics/result-expectation-gap-2/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 자동 TC 일곱과 기존 인수 시험 맞추기

## 판정 요약

- 만드는 것: TC-001·002·003·004·005·007·009 인수 시험 일곱 파일, env 시험 둘, 기존 인수 시험 넷 고치기와 `legacy-rewrites.md`.
- 지금 판정할 것: 아래 「task 와 다르게 간 결정」 가운데 첫째(TC-005 이름 세기)·셋째(P1·P2 갈음)·넷째(TC-003 은 P1·결과를 만든 브라우저 하나만 렌더).
- 남은 위험: 시험용 앱 서버(`next dev`)를 띄우면 `apps/web/tsconfig.json` 이 다시 쓰인다(TASK-0a 도움 몫, 로컬에서만 보이는 변화). 이 task 는 되돌리고 커밋하지 않았다.

task 와 다르게 간 결정:

- TC-005 의 「서비스 이름 글자를 담은 요소」 를 「직접 글자가 이름과 같은 요소」 로 센다. 원문대로 문장 속 언급까지 세면 지금 결과 페이지의 출처 문장(「… 교차운세 자체 해석 …」)이 10~11개 잡힌다. 그러면 어떤 구현으로도 「정확히 1개」 가 될 수 없다. 실패 메시지에 문장 속 언급 수를 따로 싣는다.
- 시험용 앱 서버를 쓰는 integration 파일 셋(env·TC-004·TC-009)은 임시 폴더 잠금(`support/server-lock.ts`)으로 차례를 맞춘다. 같은 `apps/web` 에 `next dev` 를 둘 띄우면 둘째가 종료 1 로 끝나는 것을 이 task 에서 확인했다. CIC-0002 명령은 바꾸지 않았다.
- 출생 입력 픽스처 P1·P2 는 시험마다 이미 있는 길로 갈음했다. TC-001·002·003 은 앞 에픽 렌더 도움의 대표 결과 `R_MAIN`·`R_SECOND`(골든이 `R_MAIN` 으로 뽑혀서 같은 길이어야 정규화 밖 치환이 없다), TC-005·007 은 epic-20261104 도움의 `createResult(P1·P2)`, TC-004·009 는 시험용 앱 서버 픽스처의 사지 않은 결과 `p2ResultId`(`p1ResultId` 는 결제 뒤 열기 전이라 전제와 다르다). 구매 상태는 `seedPurchaseForTest` 대신 각 도움의 구매 저장소 대체(`purchaseStoreFor`·`seedBoughtResult`)로 만든다.
- TC-003 은 P1(대표 결과 `R_MAIN`) 하나를 결과를 만든 브라우저 문맥 하나로만 렌더한다. 렌더 수는 언어 판 2 × 상태 3 = 6 이다. task V3 의 「TC-002·003 이 P1·P2 와 두 문맥을 실제로 렌더한다」 가운데 P2·두 문맥은 TC-002 에만 해당한다고 읽었다. 근거는 셋이다.
  - 승인된 테스트 계획의 TC-003 「동작」 줄(`context/TASK-0d.md` 81줄)이 「P1 결과를 결과를 만든 브라우저 문맥으로 상태마다 … 렌더한다」 로 정했다. P2·다른 브라우저를 말하는 것은 TC-002 전제(같은 파일 66줄)다. <!-- style-exempt: 원문 인용 -->
  - 골든은 (상태, 언어 판)마다 한 장이고 한 결과로 뽑혔다. 다섯 장 모두 첫 줄이 `resultId: r-reg-t01` 이고 마크업 안에도 그 id 가 한 번 든다(예: `pre_open.ko.html` 의 `payment-luck-deep-r-reg-t01`). P2 를 같은 골든에 견주면 id 글자에서 늘 갈린다. 정규화로 id 를 지우면 골든 대조가 느슨해진다.
  - 다른 브라우저 문맥의 골든은 B 에서 뽑지 않았다(`impl/TASK-0a.md` 골든 길: 대표 결과·결과를 만든 브라우저 문맥). 골든 없이 그 문맥을 견주면 계획에 없는 기대값을 시험이 지어내게 된다.
  - 그래서 P2·다른 브라우저 문맥에서 유료 안내 자리 안쪽이 바뀌는 회귀는 이 TC 가 잡지 못한다. 그 두 축의 안내 카드 존재와 결제 화면 연결은 TC-002 가 렌더 4번으로 본다. 안쪽 마크업까지 그 축으로 넓히려면 TASK-0a 가 골든을 더 뽑고 테스트 계획을 고쳐야 한다(사람 판단).
- TC-007 의 처음 접힌 구획 키 `k` 는 화면에 구획 키가 없어 `buildSectionGroups` 로 다시 계산하지 않았다. `section` 값이 처음 펼친 키(`initiallyOpenSectionKeys`)가 아니고 1건이며 키 집합이 `section` 하나인지를 본다.
- 기존 시험 가운데 주석이 AC-epic-20261104-001 의 「유형 덩어리 먼저」 를 근거로 든 순서 단언(page-order TC-001, TC-036 순서 줄, TC-034)은 고치지 않았다. 주석이 `RESULT_BODY_CHILD_ORDER` 상수만 근거로 든 TC-006 영어 줄은 상수에서 읽게 고쳤다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 앞 에픽 AC 의 유형 먼저 문장(page-order TC-001·TC-036 순서 줄·TC-034) | PO(INDEX 사람 대기 3) | ADR-0054 N절 상류 확인 요청 (a)·(b) 가운데 고른다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 (baseline TC·env) cf27690e | V1·V3 일부: TC-002(렌더 4·결제 화면 4)·TC-003(렌더 6, 골든 B 대조·정규화 둘·`git cat-file -e`)·TC-007(GA4 대역 머리 단언 1건) green. env 셋 통과 | 쓰지 않음(qmd MCP 연결 실패) | baseline TC 라 red 단계 없음. TC-002 는 첫 판이 결제 화면 폼 값 단언에서 실패해 관측을 `observeGuideEntryForTest` 로 바꿈 | 테스트: `test/acceptance/result-expectation-gap-2/paid-slot-entry.test.ts`(1), `test/acceptance/result-expectation-gap-2/paid-slot-golden.test.ts`(1), `test/acceptance/result-expectation-gap-2/events.test.tsx`(1), `test/acceptance/result-expectation-gap-2/env.test.tsx`(2), `integration_test/acceptance/result-expectation-gap-2/env.test.ts`(1)<br>케이스 판단: 테스트 계획 TC 하나에 파일 하나 |
| 2 (red TC) 928c71e8 | V1·V2: TC-001·004·005·009 모두 AssertionError 로 red. 머리 단언(Key 상수 일치, 서비스 이름 두 판, 첫 조각 loading_indicator, 첫 측정 rect)은 통과 | 쓰지 않음 | TC-001 손 조각(type_block 첫째)이 판정 함수에서 위반을 냄 | 테스트: `test/acceptance/result-expectation-gap-2/body-order.test.ts`(1), `test/acceptance/result-expectation-gap-2/service-name-line.test.ts`(1), `integration_test/acceptance/result-expectation-gap-2/wide-layout.test.ts`(1), `integration_test/acceptance/result-expectation-gap-2/fortune-top.test.ts`(1) |
| 3 (기존 시험 맞추기) 9fbf0e99 | V4: 고친 넷(TC-036·006·035·global-launch-023) 지금 판 green. 인수 시험 전체 2019건 가운데 실패 28 = 이 에픽 red TC 4 + base 실패 24(이름까지 `baseline-red.json` 과 같음). 새로 red 인 기존 시험 0 | 쓰지 않음 | 해당 없음(지금 판에서 뜻이 같아야 하는 고치기) | 고친 시험: `integration_test/acceptance/result-expectation-gap/wide-layout.test.ts`, `integration_test/acceptance/result-expectation-gap/page-paid-slot.test.ts`, `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts`, `integration_test/acceptance/global-launch/offer-area.test.ts` |
| 리뷰 반영 | 독립 리뷰 지적 넷 반영: TC-036 틀 Key 줄이 배치 틀 Key 하나를 허용(TASK-2 뒤 새 red 막기, legacy-rewrites 행 추가), TC-001 양성 대조와 상수 칸 중복 제거, TC-005 유출 대조값 빈 값 막이·`result_title` 없음을 실패로, TC-003 문장 대조에 풀어 읽은 글 더함, 잠금 이름을 경로 해시로·afterAll 을 try/finally 로. 반영 뒤 이 에픽 시험과 TC-036: 11건 가운데 통과 7(TC-002·003·007·env 셋·TC-036), assertion red 4(TC-001·004·005·009) | 쓰지 않음 | 해당 없음 | 남긴 지적: TC-007 의 `k` 계산 생략(판정 요약), TC-036 기대값이 판정 함수 자신에서 나와 `opened` 판정의 독립 확인은 TASK-2 단위 시험 몫 |
| 검토 지적 재작업 1 (F1) | V3: 독립 검토가 「TC-003 이 P2·두 문맥을 렌더하지 않는데 그 이유가 기록에 없다」 고 지적했다. 시험 `paid-slot-golden.test.ts` 119·126·162줄(`p1` 하나, `"creator"` 하나, 렌더 6)은 테스트 계획 TC-003 동작 줄(`context/TASK-0d.md` 81줄)과 같다. 시험 코드는 바꾸지 않고 판정 요약 「task 와 다르게 간 결정」 넷째에 범위와 근거(계획 원문, 골든 다섯 장의 `resultId: r-reg-t01`, 다른 문맥 골든 없음)를 적었다 | 쓰지 않음(qmd MCP 연결 실패) | 해당 없음(기록만 고침) | 시험 변경 없음 |
| 막힘 재작업 (red_first_missing, 2026-11-28) | V1: 검증이 head f0c37881 에서 `red_first_missing` 으로 막았다. 같은 head 를 세 번 다시 돌렸고 셋 다 조건을 채웠다. (1) 이 에픽 두 경로만: 10건 중 통과 6(TC-002·003·007·env 셋), 실패 4(TC-001·004·005·009) 모두 `AssertionError`. (2) `tc_preview.py`: `TC_PREVIEW=green`, `load_errors` 없음, TC 넷 `assertion_red`, 셋 `green`. (3) CIC-0002 전체 명령: 실패 28 = 이 에픽 red TC 4 + `baseline-red.json` 24(이름까지 같음), 이 에픽 TC 판정은 (1)과 같다 | 쓰지 않음(qmd MCP 연결 실패) | 해당 없음(시험 변경 없음) | 시험 변경 없음. 검증 때 무엇이 assertion 이 아닌 red 였는지는 기록에 TC 별 판정이 없어 확정하지 못했다. 그 판에서 예외로 떨어질 수 있는 곳은 TC-004·009 의 실제 브라우저 측정(앱 서버·Chromium 기동)뿐이다. TC-009 어긋남 수가 단독 6·전체 7 로 달랐지만 둘 다 assertion 이다 |
| 게이트 | V5: 게이트 래퍼 `GATE_VERIFY_RESULT=green`(task 모드, sha 9fbf0e99, 막힘 재작업 뒤 sha f0c37881 에서도 green). `git diff --stat origin/epic/result-expectation-gap-2 -- apps packages .github` 빈 출력. `.planning` 은 이 문서 한 장 | - | - | - |

TC 별 첫 실패 단언(이 task 판):

- TC-001: 「렌더별 순서 위반」 — 8개 렌더 모두 앞쪽 직계 자식이 `type_block` 먼저.
- TC-004: 「폭·문맥별 배치 어긋남」 — 폭 1023·375 위에서 아래 순서, 네 폭 배치 틀 Key 없음.
- TC-005: 「화면별 서비스 이름 줄 어긋남」 — 결과 16렌더·불러오는 중 2판 모두 이름 줄 0개.
- TC-009: 「폭·언어 판·문맥별 위쪽 끝 어긋남」 — 폭 375(ko·en)와 폭 1280 en 에서 유형 이름이 위.

## N. Notes

- 인수 시험 전체 실행 리포트는 저장소 밖 `../wt-0d-acc-head.json` 에 받았다(커밋하지 않음).
- 실행하는 동안 `next dev` 가 `apps/web/tsconfig.json` 의 배열 줄바꿈과 `include` 한 줄을 고친다. 이 task 는 원래 판으로 되돌렸다. CI 는 매번 새로 받아 영향이 없다.
